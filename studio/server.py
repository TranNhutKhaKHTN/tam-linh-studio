"""Tâm Linh Studio — nội dung → kịch bản JSON (AI bất kỳ) → kiểm lỗi → giọng VoiceStudio + phụ đề → video Remotion → đưa vào series.

  python3 studio/server.py                                     → web http://127.0.0.1:3960
  python3 studio/server.py prompt  [--profile P] [--ep N] [nội dung | file]   → in prompt để dán vào ChatGPT/Gemini/Claude web
  python3 studio/server.py check   file.json [--profile P]     → kiểm lỗi kịch bản (0 token)
  python3 studio/server.py import  file.json [--profile P] [--ep N]   → tạo dự án
  python3 studio/server.py make    file.json [--profile P] [--ep N]   → tạo dự án + đọc giọng + render (trọn gói)
  python3 studio/server.py build   <slug>                      → đọc giọng + render out/<slug>.mp4 (+ -thumb.png)
  python3 studio/server.py publish <slug> [--ep N]             → đưa vào series (ln + videos.json + series_check)
  python3 studio/server.py guide                               → ghi HUONG-DAN-VIET-KICH-BAN.md (prompt cho AI ngoài)

Dữ liệu: projects/<slug>/project.json (nguồn gốc duy nhất: hồ sơ, số tập, kịch bản cfg, trạng thái),
         script.json (cho voice/build.py), props.json (cho Remotion), preview/ (ảnh xem trước).
Giọng + phụ đề: public/<slug>/voice.wav + timeline.json. Video: out/<slug>.mp4 + out/<slug>-thumb.png.
"""
import hashlib
import http.server
import json
import os
import re
import shutil
import subprocess
import sys
import threading
import time
import traceback
import unicodedata
import urllib.request
import uuid
from urllib.parse import parse_qs, unquote, urlparse

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import check  # noqa: E402
import series  # noqa: E402

ROOT = os.path.abspath(os.path.join(HERE, ".."))
DATA = os.path.join(ROOT, "projects")
BUNDLE = os.path.join(ROOT, "cache", "bundle")
SET = series.settings()
BROWSER = [f"--browser-executable={os.environ['BROWSER_EXECUTABLE']}"] if os.environ.get("BROWSER_EXECUTABLE") else []
KEEP_AWAKE = ["caffeinate", "-i"] if shutil.which("caffeinate") else []
VOICE_URL = os.environ.get("VOICESTUDIO_URL", "http://127.0.0.1:3900")
PORT = int(os.environ.get("PORT", SET.get("port", 3960)))
os.makedirs(DATA, exist_ok=True)
DEFAULT_PROFILE = next(iter(check.profiles()))
CLI = False


# ---------------------------------------------------------------- dự án
def slugify(s):
    s = unicodedata.normalize("NFD", (s or "").replace("đ", "d").replace("Đ", "D"))
    s = "".join(c for c in s if unicodedata.category(c) != "Mn").lower()
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return "-".join(s.split("-")[:7])[:48].strip("-") or "video-moi"


def taken_slugs():
    """slug đã dùng ở studio này VÀ ở motion-video (tránh ghi đè video khác khi link sang)"""
    names = set(os.listdir(DATA)) | set(os.listdir(os.path.join(ROOT, "public")))
    for d in ("out",):
        p = os.path.join(ROOT, d)
        if os.path.isdir(p):
            names |= {f[:-4] for f in os.listdir(p) if f.endswith(".mp4")}
    mv = os.path.dirname(series.abspath(SET.get("motionOut", "../motion-video/out")))
    for d in ("public", "out"):
        p = os.path.join(mv, d)
        if os.path.isdir(p):
            names |= {f[:-4] if f.endswith(".mp4") else f for f in os.listdir(p)}
    return names


def pdir(slug):
    assert re.fullmatch(r"[a-z0-9-]+", slug or ""), "slug không hợp lệ"
    return os.path.join(DATA, slug)


def load(slug):
    return json.load(open(os.path.join(pdir(slug), "project.json"), encoding="utf-8"))


def save(p):
    d = pdir(p["slug"])
    os.makedirs(d, exist_ok=True)
    p["updated"] = time.strftime("%Y-%m-%d %H:%M")
    tmp = os.path.join(d, "project.json.tmp")
    json.dump(p, open(tmp, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    os.replace(tmp, os.path.join(d, "project.json"))


def all_projects():
    out = []
    for s in sorted(os.listdir(DATA)):
        f = os.path.join(DATA, s, "project.json")
        if os.path.exists(f):
            try:
                out.append(json.load(open(f, encoding="utf-8")))
            except json.JSONDecodeError:
                pass
    return out


def profile_of(p):
    return check.profiles()[p.get("profile") or DEFAULT_PROFILE]


def ep_row(profile_id, ep):
    if ep in (None, ""):
        return None
    plan = series.load_plan(profile_id, check.profiles()[profile_id])
    return next((e for e in plan["episodes"] if e["ep"] == int(ep)), None)


def default_content(row):
    """chưa nhập nội dung: lấy tiêu đề chủ đề của tập đang chọn; không có tập thì để chỗ trống cho người dùng dán"""
    return row["title"] if row and row.get("title") else "<<< DÁN NỘI DUNG / Ý TƯỞNG / KỊCH BẢN CỦA BẠN VÀO ĐÂY >>>"


def create_project(cfg, profile_id, ep=None, content="", slug=None):
    profile_id = profile_id or DEFAULT_PROFILE
    prof = check.profiles()[profile_id]
    if ep in (None, "") and cfg.get("ep") is not None:
        ep = cfg["ep"]
    if ep not in (None, ""):
        ep = int(ep)
        cfg["ep"] = ep
    if not slug:
        base = prof.get("slugPrefix", "") + slugify(cfg.get("title") or " ".join((cfg.get("thumb") or {}).get("title") or []).replace("*", "") or "video mới")
        slug, k, taken = base, 2, taken_slugs()
        while slug in taken:
            slug, k = f"{base}-{k}", k + 1
    p = {"slug": slug, "profile": profile_id, "ep": ep, "title": cfg.get("title", ""), "content": content, "cfg": cfg,
         "approved": False, "created": time.strftime("%Y-%m-%d %H:%M")}
    save(p)
    sync_plans()
    return p


def report(p):
    return check.validate(p["cfg"], p.get("profile")).json()


def sync_plans():
    projs = all_projects()
    for pid, prof in check.profiles().items():
        series.sync_plan(pid, prof, projs)


# ---------------------------------------------------------------- props cho Remotion
def brand_for(p, for_preview=False):
    prof = profile_of(p)
    cfg = p["cfg"]
    music = None if cfg.get("music") is False else (cfg.get("music") if isinstance(cfg.get("music"), dict) else prof.get("music"))
    if music and not os.path.exists(os.path.join(ROOT, "public", music["file"])):
        music = None
    return {"music": None if for_preview else music}


def body_cfg(cfg):
    keep = ("hue", "thumb", "note", "sfx", "shake", "scenes")
    return {k: cfg[k] for k in keep if k in cfg}


def make_props(p, tl):
    return {"slug": p["slug"], "tl": tl, "cfg": body_cfg(p["cfg"]), "brand": brand_for(p)}


def tts_of(p):
    prof = profile_of(p)
    t = {**prof.get("tts", {}), **(p["cfg"].get("tts") or {})}
    t["voice"] = (p["cfg"].get("tts") or {}).get("voice") or prof["voice"]
    return t


def write_script(p):
    t = tts_of(p)
    cfg = p["cfg"]
    sc = {"slug": p["slug"], "title": cfg.get("title", p["slug"]), "voice": t["voice"], "speed": float(t.get("speed", 1.0)),
          "num_step": int(t.get("num_step", 32)), "takes": int(t.get("takes", 1)), "gap": float(t.get("gap", 0.25)),
          "lead": float(t.get("lead", 0.1)), "tail": float(t.get("tail", 0.6)), "no_break": cfg.get("no_break", []), "beats": []}
    if t.get("lead_in"):
        sc["lead_in"] = t["lead_in"]
    for b in cfg["beats"]:
        x = {"id": b["id"], "text": b["text"].strip()}
        for k in ("sub", "pause", "seed", "takes"):
            if b.get(k) not in (None, ""):
                x[k] = b[k]
        sc["beats"].append(x)
    path = os.path.join(pdir(p["slug"]), "script.json")
    json.dump(sc, open(path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    return path, sc


# ---------------------------------------------------------------- jobs + hàng đợi
JOBS = {}
RENDER_LOCK = threading.Lock()
QUEUE = []  # slug chờ tạo video
QLOCK = threading.Lock()


class Job:
    def __init__(self, kind, slug):
        self.id, self.kind, self.slug = uuid.uuid4().hex[:10], kind, slug
        self.status, self.step, self.log, self.result, self.progress, self.proc = "running", "Đang bắt đầu", [], None, 0, None
        self.t0, self.t1, self.cancel = time.time(), None, False
        JOBS[self.id] = self

    def say(self, line):
        line = str(line).rstrip()
        if line:
            self.log.append(line)
            del self.log[:-400]
            if CLI:
                print(line, flush=True)

    def json(self):
        return {"id": self.id, "kind": self.kind, "slug": self.slug, "status": self.status, "step": self.step,
                "progress": 100 if self.status == "done" else self.progress, "log": self.log[-150:], "result": self.result,
                "elapsed": round((self.t1 or time.time()) - self.t0), "started": time.strftime("%H:%M:%S", time.localtime(self.t0))}


def run_job(job, fn, sync=False):
    def go():
        try:
            job.result = fn(job)
            job.status, job.step = "done", "Xong"
        except Exception as e:  # noqa: BLE001
            job.status, job.step = "error", "Lỗi: " + str(e)[:160]
            job.say("✗ " + str(e))
            traceback.print_exc()
        job.t1 = time.time()
    if sync:
        go()
    else:
        threading.Thread(target=go, daemon=True).start()
    return job


def stream(job, cmd, env=None, on_line=None):
    job.say("$ " + " ".join(cmd)[:300])
    proc = subprocess.Popen(cmd, cwd=ROOT, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, env=env, bufsize=0)
    job.proc = proc
    buf = b""
    while True:
        ch = proc.stdout.read(1024)
        if not ch:
            break
        buf += ch
        parts = re.split(rb"[\r\n]", buf)
        buf = parts.pop()
        for raw in parts:
            line = raw.decode("utf-8", "replace")
            if not (on_line and on_line(line)):
                job.say(line)
    if buf:
        job.say(buf.decode("utf-8", "replace"))
    proc.wait()
    job.proc = None
    if job.cancel:
        raise RuntimeError("Đã huỷ")
    if proc.returncode != 0:
        raise RuntimeError(f"Lệnh lỗi (mã {proc.returncode}): {cmd[0] if cmd[0] != 'caffeinate' else cmd[2]}")


def building():
    return [j for j in JOBS.values() if j.kind == "build" and j.status == "running"]


def queue_worker():
    while True:
        time.sleep(2)
        if building():
            continue
        with QLOCK:
            slug = QUEUE.pop(0) if QUEUE else None
        if slug:
            run_job(Job("build", slug), lambda j, s=slug: job_build(j, {"slug": s}), sync=True)


def enqueue(slugs):
    with QLOCK:
        for s in slugs:
            if s not in QUEUE and not any(j.slug == s for j in building()):
                QUEUE.append(s)
    return list(QUEUE)


# ---------------------------------------------------------------- làm hàng loạt
BATCH = {"running": False, "stop": False, "profile": "", "start": 0, "end": 0, "cur": None, "step": "", "results": []}


def batch_run(prof_id, a, b):
    try:
        for ep in range(a, b + 1):
            if BATCH["stop"]:
                break
            BATCH["cur"], BATCH["step"] = ep, "Chuẩn bị"
            cands = [p for p in all_projects() if p.get("ep") == ep and (p.get("profile") or DEFAULT_PROFILE) == prof_id]
            if not cands:
                BATCH["results"].append({"ep": ep, "ok": True, "msg": "Bỏ qua (chưa có file config)", "skip": True})
                continue
            cands.sort(key=lambda p: p.get("created", ""))
            p = cands[-1]
            slug = p["slug"]
            if p.get("published") and not p["published"].get("stale"):
                BATCH["results"].append({"ep": ep, "ok": True, "slug": slug, "msg": "Bỏ qua (đã vào series)", "skip": True})
                continue
            try:
                if not p.get("output"):
                    while building():
                        time.sleep(3)
                    BATCH["step"] = "Đọc giọng + render"
                    bj = run_job(Job("build", slug), lambda j: job_build(j, {"slug": slug}), sync=True)
                    if bj.status != "done":
                        raise RuntimeError(bj.step)
                if BATCH["stop"]:
                    raise RuntimeError("Đã dừng")
                BATCH["step"] = "Đưa vào series"
                r = do_publish(slug)
                BATCH["results"].append({"ep": ep, "ok": True, "slug": slug, "msg": "Xong, đã vào series" if r.get("ok") else "Đã render, đưa series báo lỗi"})
            except Exception as e:  # noqa: BLE001
                traceback.print_exc()
                BATCH["results"].append({"ep": ep, "ok": False, "msg": str(e)[:200]})
    finally:
        BATCH.update(running=False, cur=None, step="")


def batch_start(prof_id, a, b):
    if BATCH["running"]:
        raise RuntimeError("Đang có lượt làm hàng loạt chạy")
    if a > b:
        a, b = b, a
    BATCH.update(running=True, stop=False, profile=prof_id, start=a, end=b, cur=None, step="", results=[])
    threading.Thread(target=batch_run, args=(prof_id, a, b), daemon=True).start()


# ---------------------------------------------------------------- AI trên máy (claude -p) — tuỳ chọn
def call_claude(job, prompt):
    claude = shutil.which("claude") or os.path.expanduser("~/.local/bin/claude")
    cmd = [claude, "-p", "--output-format", "json", "--disallowedTools", "Bash", "Edit", "Write", "Read", "WebSearch", "WebFetch", "Glob", "Grep", "Agent"]
    model = os.environ.get("STUDIO_MODEL") or SET.get("aiModel")
    if model:
        cmd += ["--model", model]
    job.say(f"AI ({model or 'mặc định'}) đang viết kịch bản (thường 1–3 phút)…")
    t0, base, done, step = time.time(), job.progress, threading.Event(), job.step

    def tick():
        while not done.wait(1):
            el = time.time() - t0
            job.progress = base + int((90 - base) * (1 - 0.5 ** (el / 50)))
            job.step = f"{step} — {int(el)}s"
    threading.Thread(target=tick, daemon=True).start()
    try:
        r = subprocess.run(cmd, input=prompt.encode("utf-8"), capture_output=True, cwd=DATA, timeout=900)
    finally:
        done.set()
        job.step = step
    if r.returncode != 0:
        raise RuntimeError("claude -p lỗi: " + (r.stderr or r.stdout).decode("utf-8", "replace")[-800:])
    res = json.loads(r.stdout.decode("utf-8"))
    job.say(f"AI trả lời sau {time.time() - t0:.0f}s" + (f" · chi phí ~${res.get('total_cost_usd', 0):.3f}" if res.get("total_cost_usd") else ""))
    return check.parse_json(res.get("result", ""))


def job_generate(job, body):
    prof_id = body.get("profile") or DEFAULT_PROFILE
    content = body["content"].strip()
    job.step = "AI viết kịch bản JSON"
    cfg = call_claude(job, check.build_prompt(prof_id, content, ep_row(prof_id, body.get("ep"))))
    rep = check.validate(cfg, prof_id)
    if rep.errors:  # cho AI sửa 1 lần
        job.step = "AI sửa lỗi kịch bản"
        job.say(f"Kịch bản có {len(rep.errors)} lỗi → nhờ AI sửa 1 lần")
        cfg = call_claude(job, check.build_prompt(prof_id, content, ep_row(prof_id, body.get("ep")))
                          + "\n\nBẢN NHÁP CỦA BẠN:\n" + json.dumps(cfg, ensure_ascii=False) + "\n\n" + check.fix_prompt(cfg, rep))
    p = create_project(cfg, prof_id, body.get("ep"), content)
    job.slug = p["slug"]
    r = report(p)
    job.say(f"✓ {p['slug']}: {len(cfg.get('beats', []))} câu · {len(cfg.get('scenes', []))} cảnh · {len(r['errors'])} lỗi · {len(r['warnings'])} gợi ý")
    if body.get("build") and not r["errors"]:
        enqueue([p["slug"]])
        job.say("→ đã thêm vào hàng đợi tạo video")
    return {"slug": p["slug"], "report": r}


def job_refine(job, body):
    p = load(body["slug"])
    job.step = "AI chỉnh theo yêu cầu"
    prompt = (check.build_prompt(p["profile"], p.get("content", ""), ep_row(p["profile"], p.get("ep"))).split("NỘI DUNG:")[0]
              + "\nĐÂY LÀ KỊCH BẢN JSON HIỆN TẠI:\n" + json.dumps(p["cfg"], ensure_ascii=False)
              + "\n\nYÊU CẦU CHỈNH:\n" + body["instruction"]
              + "\n\nTrả về TOÀN BỘ object JSON sau khi chỉnh (cùng định dạng), giữ nguyên phần không được nhắc tới.")
    p["cfg"] = call_claude(job, prompt)
    p["approved"] = False
    save(p)
    job.say("✓ Đã cập nhật kịch bản")
    return {"slug": p["slug"], "report": report(p)}


# ---------------------------------------------------------------- ảnh tĩnh (xem trước / thư viện)
def src_mtime():
    return max(os.path.getmtime(os.path.join(d, f)) for d, _, fs in os.walk(os.path.join(ROOT, "src")) for f in fs)


def ensure_bundle(log=print):
    stamp = os.path.join(BUNDLE, ".stamp")
    if os.path.exists(stamp) and float(open(stamp).read() or 0) >= src_mtime():
        return
    log("Đóng gói Remotion cho xem trước (lần đầu / khi code đổi)…")
    tmp = BUNDLE + ".tmp"
    shutil.rmtree(tmp, ignore_errors=True)
    r = subprocess.run(["npx", "remotion", "bundle", "src/index.ts", "--out-dir", tmp, "--log=error"], cwd=ROOT, capture_output=True)
    if r.returncode != 0:
        raise RuntimeError("bundle lỗi: " + r.stdout.decode()[-600:] + r.stderr.decode()[-600:])
    shutil.rmtree(BUNDLE, ignore_errors=True)
    os.replace(tmp, BUNDLE)
    open(stamp, "w").write(str(time.time()))


def render_stills(d, items, url_prefix, scale=0.35):
    """items: [{key, comp, props, frame}] → {key: url}; ảnh đặt tên theo hash nội dung (cache)."""
    os.makedirs(d, exist_ok=True)
    for it in items:
        it["hash"] = hashlib.sha1(json.dumps([it["comp"], it["props"], it["frame"], scale, src_mtime()], sort_keys=True).encode()).hexdigest()[:14]
    todo = [it for it in items if not os.path.exists(os.path.join(d, it["hash"] + ".jpg"))]
    if todo:
        with RENDER_LOCK:
            ensure_bundle()
            jobs = [{"comp": it["comp"], "props": it["props"], "frame": it["frame"], "out": os.path.join(d, it["hash"] + ".jpg"), "scale": scale} for it in todo]
            jf = os.path.join(d, f"jobs-{uuid.uuid4().hex[:6]}.json")
            json.dump(jobs, open(jf, "w"), ensure_ascii=False)
            r = subprocess.run(["node", os.path.join(HERE, "render-stills.mjs"), BUNDLE, jf], cwd=ROOT, capture_output=True, timeout=1800)
            os.remove(jf)
            if r.returncode != 0:
                raise RuntimeError("render ảnh lỗi: " + (r.stdout + r.stderr).decode()[-800:])
    return {it["key"]: f"{url_prefix}/{it['hash']}.jpg" for it in items if os.path.exists(os.path.join(d, it["hash"] + ".jpg"))}


def preview_project(slug):
    """mỗi cảnh 1 ảnh (lúc mọi phần tử đã hiện) + ảnh bìa; dùng timeline thật nếu đã đọc giọng, chưa thì ước lượng"""
    p = load(slug)
    cfg = p["cfg"]
    t = tts_of(p)
    real = os.path.join(ROOT, "public", slug, "timeline.json")
    tl = json.load(open(real, encoding="utf-8")) if os.path.exists(real) and p.get("voiced") == voice_key(p) else \
        check.fake_timeline(cfg, float(t.get("speed", 1)), float(t.get("lead", 0.1)), float(t.get("gap", 0.25)), float(t.get("tail", 0.6)))
    props = {"slug": "", "tl": tl, "cfg": body_cfg(cfg), "brand": brand_for(p, for_preview=True)}
    starts = {b["id"]: b["start"] for b in tl["beats"]}
    ends = {b["id"]: b["start"] + b["dur"] for b in tl["beats"]}
    sc_t = []
    for sc in cfg.get("scenes", []):
        m = check.AT_RE.match(str(sc.get("at"))) if isinstance(sc.get("at"), str) else None
        b = m.group(1) if m else None
        off = float(m.group(3).replace(" ", "")) if m and m.group(3) else 0
        sc_t.append((starts.get(b, sc_t[-1] if sc_t else 0) + off) if b else (sc.get("at") if isinstance(sc.get("at"), (int, float)) else 0))
    items = [{"key": "thumb", "comp": "tam-linh-body", "props": props, "frame": 0}]
    for i, t0 in enumerate(sc_t):
        t1 = sc_t[i + 1] if i + 1 < len(sc_t) else tl["duration"]
        f = max(1, int((t1 - 0.12) * 30))
        items.append({"key": f"s{i}", "comp": "tam-linh-body", "props": props, "frame": min(f, int(tl["duration"] * 30) - 1)})
    urls = render_stills(os.path.join(pdir(slug), "preview"), items, f"/files/projects/{slug}/preview")
    return {"urls": urls, "times": sc_t, "estimated": not (os.path.exists(real) and p.get("voiced") == voice_key(p)), "duration": tl["duration"], "ends": ends}


LIB_TL = {"duration": 3.0, "beats": [{"id": "hook", "text": "", "start": 0.0, "dur": 2.9}], "cues": []}


def item_props(item, title=""):
    cfg = {"thumb": {"title": [title or "THƯ VIỆN"]}, "scenes": [{"at": "hook", "bg": "field", "title": [title or item.get("t", "")], "items": [{**item, "sfx": False}]}]}
    return {"slug": "", "tl": LIB_TL, "cfg": cfg, "brand": {"music": None}}


def preview_library(items=None):
    cat = check.catalog()
    if items is None:
        items = [{"key": it["t"], "item": {"t": it["t"], "at": 0, **it.get("sample", {})}, "title": it["name"]} for it in cat["items"]]
    jobs = [{"key": x["key"], "comp": "tam-linh-body", "props": item_props(x["item"], x.get("title", "")), "frame": 60} for x in items]
    return render_stills(os.path.join(ROOT, "cache", "library"), jobs, "/files/cache/library", scale=0.3)


# ---------------------------------------------------------------- tạo video
def voice_up():
    try:
        with urllib.request.urlopen(VOICE_URL + "/health", timeout=5) as r:
            return r.status == 200
    except Exception:  # noqa: BLE001
        return False


def start_voice(job):
    if voice_up():
        return
    vs = os.environ.get("VOICESTUDIO_DIR") or series.abspath(SET.get("voiceStudioDir", "../VoiceStudio"))
    if not os.path.isdir(os.path.join(vs, "backend")):
        raise RuntimeError(f"VoiceStudio chưa chạy ở {VOICE_URL}. Mở app VoiceStudio (hoặc sửa voiceStudioDir trong studio/settings.json) rồi bấm lại.")
    job.say("VoiceStudio chưa chạy → khởi động…")
    log = open(os.path.join(DATA, "voicestudio.log"), "a")
    subprocess.Popen(["uv", "run", "--no-sync", "uvicorn", "main:app", "--app-dir", "backend", "--host", "127.0.0.1", "--port", "3900"],
                     cwd=vs, stdout=log, stderr=log, start_new_session=True)
    for _ in range(90):
        time.sleep(2)
        if voice_up():
            job.say("✓ VoiceStudio sẵn sàng")
            return
    raise RuntimeError("VoiceStudio không lên sau 3 phút (xem projects/voicestudio.log)")


def voice_key(p):
    _, sc = write_script(p) if os.path.isdir(pdir(p["slug"])) else (None, {})
    return hashlib.sha1(json.dumps(sc, sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:12]


def job_build(job, body):
    slug = body["slug"]
    p = load(slug)
    rep = check.validate(p["cfg"], p["profile"])
    if rep.errors:
        raise RuntimeError(f"Kịch bản còn {len(rep.errors)} lỗi, sửa trước khi tạo video: " + "; ".join(rep.errors[:3]))
    job.step, job.progress = "Ghi kịch bản giọng", 2
    script, sc = write_script(p)
    vk = voice_key(p)
    tl_path = os.path.join(ROOT, "public", slug, "timeline.json")
    if p.get("voiced") == vk and os.path.exists(tl_path) and not body.get("revoice"):
        job.say("✓ Lời đọc không đổi → dùng lại giọng đã đọc")
    else:
        job.say(f"✓ projects/{slug}/script.json ({len(sc['beats'])} câu, giọng {sc['voice']}, tốc độ {sc['speed']})")
        job.step, job.progress = "Đọc giọng (VoiceStudio)", 5
        start_voice(job)
        tts_dir = os.path.join(ROOT, "cache", slug, "tts")
        before = set(os.listdir(tts_dir)) if os.path.isdir(tts_dir) else set()

        def watch():
            while job.step.startswith("Đọc giọng") and job.status == "running":
                if os.path.isdir(tts_dir):
                    k = len([f for f in os.listdir(tts_dir) if f.endswith(".wav") and f not in before])
                    job.progress = 5 + min(40, int(40 * k / max(len(sc["beats"]) * max(1, sc["takes"]), 1)))
                    job.step = f"Đọc giọng (VoiceStudio) — {k} bản đọc mới"
                time.sleep(2)
        threading.Thread(target=watch, daemon=True).start()
        quiet = lambda line: bool(re.match(r"\s+\d+\.\d+s\s+\+", line) or re.match(r"\s+\d+\.\d+–", line))
        env = dict(os.environ, PYTHONUNBUFFERED="1")
        try:
            stream(job, KEEP_AWAKE + [sys.executable, "voice/build.py", script], env=env, on_line=quiet)
        except RuntimeError:
            if voice_up() or job.cancel:
                raise
            job.say("VoiceStudio treo → khởi động lại, chạy tiếp (câu đã đọc nằm trong cache)")
            start_voice(job)
            stream(job, KEEP_AWAKE + [sys.executable, "voice/build.py", script], env=env, on_line=quiet)
        p = load(slug)
        p["voiced"] = vk
        save(p)
    tl = json.load(open(tl_path, encoding="utf-8"))
    job.say(f"✓ Giọng đọc: {tl['duration']:.1f}s")

    job.step, job.progress = "Render video", 50
    pf = os.path.join(pdir(slug), "props.json")
    json.dump(make_props(p, tl), open(pf, "w", encoding="utf-8"), ensure_ascii=False)
    os.makedirs(os.path.join(ROOT, "out"), exist_ok=True)
    out = os.path.join(ROOT, "out", slug + ".mp4")

    def on_render(line):
        m = re.search(r"Rendered (\d+)/(\d+)", line)
        if m:
            job.progress = 50 + int(47 * int(m.group(1)) / max(int(m.group(2)), 1))
            job.step = f"Render {m.group(1)}/{m.group(2)} khung"
            return True
        return bool(re.search(r"Encoded \d+/\d+", line)) or "Bundl" in line
    tmp_out = out + ".part.mp4"
    stream(job, KEEP_AWAKE + ["npx", "remotion", "render", "src/index.ts", "tam-linh", tmp_out, f"--props={pf}", "--timeout=120000", "--gl=angle"] + BROWSER, on_line=on_render)
    os.replace(tmp_out, out)  # file mới (inode mới) → bản đã link vào series không bị ghi đè ngầm; series_check báo BẢN CŨ
    job.step, job.progress = "Ảnh bìa", 98
    thumb = os.path.join(ROOT, "out", slug + "-thumb.png")
    stream(job, ["npx", "remotion", "still", "src/index.ts", "tam-linh-body", thumb, "--frame=0", f"--props={pf}", "--log=error", "--gl=angle"] + BROWSER)
    v = int(time.time())
    p = load(slug)
    total = tl["duration"]
    p["output"] = {"video": f"/files/out/{slug}.mp4?v={v}", "thumb": f"/files/out/{slug}-thumb.png?v={v}", "path": out,
                   "duration": round(total, 1), "at": time.strftime("%Y-%m-%d %H:%M")}
    if p.get("published"):
        p["published"]["stale"] = True  # render lại sau khi đã đưa vào series → phải đưa lại
    save(p)
    sync_plans()
    job.progress = 100
    job.say(f"✓ Xong: out/{slug}.mp4 ({total:.0f}s)" + (" — video đã ở trong series: bấm \"Đưa vào series\" lại để cập nhật bản mới" if p.get("published") else ""))
    return p["output"]


def do_publish(slug, ep=None, meta=None, log=print):
    p = load(slug)
    prof = profile_of(p)
    ep = ep if ep not in (None, "") else p.get("ep")
    meta = meta or p["cfg"].get("meta") or series.draft_meta(p["cfg"], prof, ep)
    r = series.publish(slug, p, prof, ep, meta, log=log)
    p["ep"] = int(ep)
    p["cfg"]["meta"] = meta
    p["published"] = {"at": time.strftime("%Y-%m-%d %H:%M"), "file": r["file"], "dir": prof["upload"]["dir"], "ok": r["ok"]}
    save(p)
    sync_plans()
    return r


# ---------------------------------------------------------------- HTTP
def meta_json():
    profs = check.profiles()
    return {"profiles": {k: {"name": v["name"], "voice": v["voice"], "upload": v.get("upload", {}).get("dir")} for k, v in profs.items()},
            "defaultProfile": DEFAULT_PROFILE, "catalog": check.catalog(), "voiceUp": voice_up(), "statuses": series.STATUSES,
            "statusVi": series.STATUS_VI, "queue": list(QUEUE), "settings": {k: v for k, v in SET.items() if not k.startswith("_")}}


def project_summary(p):
    r = report(p)
    return {"slug": p["slug"], "title": p.get("title") or p["cfg"].get("title"), "profile": p.get("profile"), "ep": p.get("ep"),
            "updated": p.get("updated"), "approved": p.get("approved", False), "output": p.get("output"), "published": p.get("published"),
            "beats": len(p["cfg"].get("beats", [])), "scenes": len(p["cfg"].get("scenes", [])),
            "errors": len(r["errors"]), "warnings": len(r["warnings"]), "law": len(r["law"])}


def ep_key(x):
    ep = x.get("ep")
    try:
        ep = int(ep)
    except (TypeError, ValueError):
        ep = None
    return (x.get("profile") or "", ep is None, ep or 0, x.get("updated") or "")


class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def send_json(self, obj, code=200):
        data = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def body(self):
        n = int(self.headers.get("Content-Length") or 0)
        return json.loads(self.rfile.read(n).decode("utf-8")) if n else {}

    def do_GET(self):
        try:
            u = urlparse(self.path)
            path, q = unquote(u.path), {k: v[0] for k, v in parse_qs(u.query).items()}
            if path in ("/", "/index.html"):
                return self.send_file(os.path.join(HERE, "index.html"))
            if path == "/api/meta":
                return self.send_json(meta_json())
            if path == "/api/prompt":
                prof = q.get("profile") or DEFAULT_PROFILE
                row = ep_row(prof, q.get("ep"))
                return self.send_json({"prompt": check.build_prompt(prof, q.get("content") or default_content(row), row)})
            if path == "/api/projects":
                return self.send_json(sorted([project_summary(p) for p in all_projects()], key=ep_key))
            if path.startswith("/api/project/"):
                p = load(path.split("/")[-1])
                return self.send_json({"project": p, "report": report(p)})
            if path == "/api/plan":
                prof = q.get("profile") or DEFAULT_PROFILE
                plan = series.sync_plan(prof, check.profiles()[prof], all_projects())
                return self.send_json(plan)
            if path == "/api/batch":
                return self.send_json(BATCH)
            if path == "/api/outputs":
                outs = []
                for p in all_projects():
                    if p.get("output"):
                        s = project_summary(p)
                        s["meta"] = p["cfg"].get("meta") or series.draft_meta(p["cfg"], profile_of(p), p.get("ep"))
                        s["metaDraft"] = not p["cfg"].get("meta")
                        outs.append(s)
                return self.send_json(sorted(outs, key=ep_key))
            if path == "/api/jobs":
                return self.send_json({"jobs": [j.json() for j in list(JOBS.values())[-15:]][::-1], "queue": list(QUEUE)})
            if path.startswith("/api/job/"):
                j = JOBS.get(path.split("/")[-1])
                return self.send_json(j.json() if j else {"status": "missing"}, 200 if j else 404)
            if path.startswith("/files/"):
                rel = os.path.normpath(path[len("/files/"):])
                if rel.startswith("..") or not rel.startswith(("out/", "projects/", "cache/library/")):
                    return self.send_error(403)
                return self.send_file(os.path.join(ROOT, rel))
            self.send_error(404)
        except Exception as e:  # noqa: BLE001
            traceback.print_exc()
            self.send_json({"error": str(e)}, 500)

    def do_POST(self):
        try:
            path = urlparse(self.path).path
            b = self.body()
            if path == "/api/validate":
                try:
                    cfg = check.parse_json(b.get("json", ""))
                except ValueError as e:
                    return self.send_json({"ok": False, "errors": [str(e)], "warnings": [], "law": [], "fix": str(e)})
                rep = check.validate(cfg, b.get("profile"))
                return self.send_json({**rep.json(), "fix": check.fix_prompt(cfg, rep), "beats": len(cfg.get("beats") or []), "scenes": len(cfg.get("scenes") or [])})
            if path == "/api/import":
                try:
                    cfg = check.parse_json(b.get("json", ""))
                except ValueError as e:
                    return self.send_json({"error": str(e)}, 400)
                p = create_project(cfg, b.get("profile"), b.get("ep"), b.get("content", ""))
                if b.get("build") and not report(p)["errors"]:
                    enqueue([p["slug"]])
                return self.send_json({"slug": p["slug"], "report": report(p), "queued": p["slug"] in QUEUE})
            if path == "/api/generate":
                if not b.get("content", "").strip():
                    return self.send_json({"error": "Chưa có nội dung"}, 400)
                return self.send_json(run_job(Job("generate", None), lambda j: job_generate(j, b)).json())
            if path == "/api/refine":
                return self.send_json(run_job(Job("refine", b["slug"]), lambda j: job_refine(j, b)).json())
            if path.startswith("/api/project/"):
                slug = path.split("/")[-1]
                p = load(slug)
                if "cfg" in b:
                    cfg = check.parse_json(b["cfg"]) if isinstance(b["cfg"], str) else b["cfg"]
                    if cfg != p["cfg"]:
                        p["approved"] = False
                    p["cfg"] = cfg
                    p["title"] = cfg.get("title", p.get("title"))
                for k in ("ep", "profile", "approved", "content"):
                    if k in b:
                        p[k] = (int(b[k]) if b[k] not in (None, "") else None) if k == "ep" else b[k]
                if p.get("ep") is not None:
                    p["cfg"]["ep"] = p["ep"]
                save(p)
                sync_plans()
                return self.send_json({"project": p, "report": report(p)})
            if path == "/api/delete":
                slug = b["slug"]
                d = pdir(slug)
                trash = os.path.join(ROOT, "cache", "trash", f"{slug}-{int(time.time())}")
                os.makedirs(os.path.dirname(trash), exist_ok=True)
                shutil.move(d, trash)  # không xoá hẳn
                return self.send_json({"ok": True, "trash": trash})
            if path == "/api/preview":
                return self.send_json(preview_project(b["slug"]))
            if path == "/api/library":
                return self.send_json(preview_library())
            if path == "/api/item-preview":
                return self.send_json(preview_library([{"key": "one", "item": {"at": 0, **b["item"]}, "title": b.get("title", "")}]))
            if path == "/api/build":
                return self.send_json({"queue": enqueue([b["slug"]] if b.get("slug") else b.get("slugs", []))})
            if path == "/api/queue/remove":
                with QLOCK:
                    if b.get("slug") in QUEUE:
                        QUEUE.remove(b["slug"])
                return self.send_json({"queue": list(QUEUE)})
            if path.startswith("/api/cancel/"):
                j = JOBS.get(path.split("/")[-1])
                if j:
                    j.cancel = True
                    if j.proc:
                        j.proc.terminate()
                return self.send_json({"ok": True})
            if path == "/api/publish":
                if building() and building()[0].slug == b["slug"]:
                    return self.send_json({"error": "Video này đang render, đợi xong đã"}, 409)
                logs = []
                p = load(b["slug"])
                if b.get("meta"):
                    p["cfg"]["meta"] = b["meta"]
                    save(p)
                r = do_publish(b["slug"], b.get("ep"), b.get("meta"), log=logs.append)
                return self.send_json({**r, "log": logs})
            if path == "/api/batch/start":
                try:
                    batch_start(b.get("profile") or DEFAULT_PROFILE, int(b["start"]), int(b["end"]))
                except RuntimeError as e:
                    return self.send_json({"error": str(e)}, 409)
                return self.send_json(BATCH)
            if path == "/api/batch/stop":
                BATCH["stop"] = True
                return self.send_json(BATCH)
            if path == "/api/plan":
                prof_id = b.get("profile") or DEFAULT_PROFILE
                prof = check.profiles()[prof_id]
                plan = series.load_plan(prof_id, prof)
                row = next((e for e in plan["episodes"] if e["ep"] == int(b["ep"])), None)
                if row is None:
                    row = {"ep": int(b["ep"]), "title": "", "group": "", "hook": "", "shapes": "", "origin": "", "ending": "", "status": "idea", "slug": "", "notes": ""}
                    plan["episodes"].append(row)
                    plan["episodes"].sort(key=lambda e: e["ep"])
                for k, v in (b.get("patch") or {}).items():
                    if k in row or k in ("status", "notes", "slug"):
                        row[k] = v
                series.save_plan(prof_id, prof, plan)
                return self.send_json(plan)
            self.send_error(404)
        except Exception as e:  # noqa: BLE001
            traceback.print_exc()
            self.send_json({"error": str(e)}, 500)

    def send_file(self, f):
        if not os.path.isfile(f):
            return self.send_error(404)
        ctype = {".html": "text/html; charset=utf-8", ".jpg": "image/jpeg", ".png": "image/png", ".mp4": "video/mp4",
                 ".json": "application/json"}.get(os.path.splitext(f)[1].lower(), "application/octet-stream")
        size = os.path.getsize(f)
        start, end = 0, size - 1
        rng = self.headers.get("Range")
        if rng and (m := re.match(r"bytes=(\d*)-(\d*)", rng)):
            if m.group(1):
                start, end = int(m.group(1)), int(m.group(2)) if m.group(2) else size - 1
            else:
                start = size - int(m.group(2))
            end = min(end, size - 1)
            self.send_response(206)
            self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        else:
            self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Length", str(end - start + 1))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        with open(f, "rb") as fh:
            fh.seek(start)
            left = end - start + 1
            try:
                while left > 0:
                    chunk = fh.read(min(1 << 16, left))
                    if not chunk:
                        break
                    self.wfile.write(chunk)
                    left -= len(chunk)
            except (BrokenPipeError, ConnectionResetError):
                pass


GUIDE = os.path.join(ROOT, "HUONG-DAN-VIET-KICH-BAN.md")


def write_guide():
    txt = ("# Hướng dẫn viết kịch bản bằng AI ngoài (ChatGPT, Gemini, Claude web…)\n\n"
           "Copy toàn bộ khối dưới, thay dòng `<<< DÁN NỘI DUNG … >>>` bằng ý tưởng / kịch bản của bạn, gửi cho AI.\n"
           "AI trả về JSON → dán vào Studio (trang **Tạo video**) → **Kiểm tra** → **Tạo video**.\n"
           "File này tự sinh lại mỗi lần mở Studio, nên luôn khớp thư viện hình hiện tại.\n\n")
    for pid, prof in check.profiles().items():
        txt += f"## Series: {prof['name']} (`{pid}`)\n\n````text\n" + check.build_prompt(pid, "<<< DÁN NỘI DUNG / Ý TƯỞNG / KỊCH BẢN CỦA BẠN VÀO ĐÂY >>>").strip() + "\n````\n\n"
    open(GUIDE, "w", encoding="utf-8").write(txt)
    return GUIDE


def cli(argv):
    global CLI
    CLI = True

    def opt(name, default=None):
        return argv[argv.index(name) + 1] if name in argv and argv.index(name) + 1 < len(argv) else default
    args = [a for i, a in enumerate(argv) if not a.startswith("--") and (i == 0 or argv[i - 1] not in ("--profile", "--ep"))]
    prof, ep = opt("--profile"), opt("--ep")
    cmd = args[0] if args else ""
    if cmd == "prompt":
        row = ep_row(prof or DEFAULT_PROFILE, ep)
        src = args[1] if len(args) > 1 else default_content(row)
        content = open(src, encoding="utf-8").read() if os.path.isfile(src) else src
        print(check.build_prompt(prof or DEFAULT_PROFILE, content, row))
    elif cmd == "check":
        cfg = check.parse_json(open(args[1], encoding="utf-8").read())
        rep = check.validate(cfg, prof or DEFAULT_PROFILE)
        for x in rep.errors:
            print("✗ LỖI   ", x)
        for x in rep.law:
            print("⚠ LUẬT  ", x)
        for x in rep.warnings:
            print("· gợi ý ", x)
        print(f"{'✓ Dùng được' if not rep.errors else '✗ Phải sửa'}: {len(rep.errors)} lỗi, {len(rep.law)} cảnh báo luật, {len(rep.warnings)} gợi ý")
        sys.exit(1 if rep.errors else 0)
    elif cmd in ("import", "make"):
        cfg = check.parse_json(open(args[1], encoding="utf-8").read())
        p = create_project(cfg, prof, ep)
        r = report(p)
        print(f"→ projects/{p['slug']}/project.json · {len(r['errors'])} lỗi · {len(r['law'])} luật · {len(r['warnings'])} gợi ý")
        for x in r["errors"]:
            print("✗", x)
        if cmd == "make":
            if r["errors"]:
                sys.exit(1)
            j = run_job(Job("build", p["slug"]), lambda jb: job_build(jb, {"slug": p["slug"]}), sync=True)
            if j.status != "done":
                sys.exit(1)
            print("→", j.result["path"])
    elif cmd == "build":
        j = run_job(Job("build", args[1]), lambda jb: job_build(jb, {"slug": args[1], "revoice": "--revoice" in argv}), sync=True)
        if j.status != "done":
            sys.exit(1)
        print("→", j.result["path"])
    elif cmd == "publish":
        r = do_publish(args[1], ep)
        print("→", r["file"])
        sys.exit(0 if r["ok"] else 1)
    elif cmd == "guide":
        print("→", write_guide())
    elif cmd == "preview":
        print(json.dumps(preview_project(args[1]), ensure_ascii=False, indent=1))
    else:
        print(__doc__)


if __name__ == "__main__":
    if len(sys.argv) > 1:
        cli(sys.argv[1:])
    else:
        write_guide()
        sync_plans()
        threading.Thread(target=queue_worker, daemon=True).start()
        srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), H)
        print(f"Tâm Linh Studio → http://127.0.0.1:{PORT}")
        srv.serve_forever()
