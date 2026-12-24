"""Kiểm tra kịch bản JSON + dựng prompt cho AI + timeline ước lượng (xem trước khi chưa có giọng).

Mọi quy tắc đọc từ catalog.json / profiles.json, nên prompt, trình kiểm tra và trang Thư viện luôn khớp nhau.
"""
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, ".."))


def catalog():
    c = json.load(open(os.path.join(HERE, "catalog.json"), encoding="utf-8"))
    c["map"] = {x["t"]: x for x in c["items"]}
    return c


def profiles():
    p = json.load(open(os.path.join(HERE, "profiles.json"), encoding="utf-8"))
    p.pop("_doc", None)
    return p


# ------------------------------------------------------------------ luật nội dung của series
# (mẫu, lý do) — CẢNH BÁO, không chặn render.
LAW = [
    (r"\bma gà\b|\bma hời\b", "tránh ma gà / ma Hời"),
    (r"\b(người (mường|tày|thái|chăm|h'?mông|dao|khmer)|dân tộc)\b", "không gắn chuyện ma với một dân tộc cụ thể"),
    (r"khoa học (nói|giải thích|cho rằng|chứng minh)", "series không chèn phần khoa học"),
    (r"\b(gọi hồn|làm bùa|yểm bùa|luyện ngải)\b", "không hướng dẫn bùa ngải / gọi hồn"),
    (r"(chắc chắn|100\s?%) (chết|gặp nạn|có ma)|không làm (sẽ|là) chết", "khẳng định dọa người xem"),
    (r"\b(tự tử|tự sát|treo cổ)\b", "nội dung nhạy cảm, nền tảng dễ bóp tương tác"),
    (r"\b(comment|bình luận|follow|theo dõi|like|thả tim|chia sẻ) (để|ngay|nếu)", "video tâm linh không kêu gọi tương tác trong lời đọc"),
    (r"\bdroppii\b", "nhắc tên thương hiệu"),
]
BEAT_ID = re.compile(r"^[a-z][a-z0-9_]*$")
AT_RE = re.compile(r"^([A-Za-z_][\w-]*?)?(\.end)?\s*([+-]\s*[\d.]+)?$")
HEX = re.compile(r"^#[0-9a-fA-F]{3,8}$")


def syllables(text):
    return len(re.findall(r"[\wÀ-ỹ]+", text or ""))


def est_beat(text, speed):
    """giây đọc ước lượng (giọng 21c5900a, đo trên các tập cũ)"""
    return max(0.6, syllables(text) / (4.6 * speed) + 0.1)


def shown(b):
    return b.get("sub") or b.get("text") or ""


class Report:
    def __init__(self):
        self.errors, self.warnings, self.law = [], [], []

    def e(self, where, msg):
        self.errors.append(f"{where}: {msg}" if where else msg)

    def w(self, where, msg):
        self.warnings.append(f"{where}: {msg}" if where else msg)

    def json(self):
        return {"ok": not self.errors, "errors": self.errors, "warnings": self.warnings, "law": self.law}


def parse_json(text):
    """JSON do AI viết (có thể lẫn ```json … ``` hoặc lời dẫn) → dict."""
    if isinstance(text, dict):
        return text
    m = re.search(r"\{.*\}", text or "", re.S)
    if not m:
        raise ValueError("Không thấy JSON trong nội dung dán vào (cần một object { … } có \"beats\" và \"scenes\")")
    try:
        return json.loads(m.group(0))
    except json.JSONDecodeError as ex:
        raise ValueError(f"JSON lỗi ở dòng {ex.lineno}, cột {ex.colno}: {ex.msg}. Bảo AI: 'trả lại JSON hợp lệ, không chú thích'.") from ex


def validate(cfg, profile=None):
    """→ Report. errors = phải sửa mới render được; warnings = nên sửa; law = cảnh báo luật quảng cáo."""
    cat = catalog()
    R = Report()
    prof = profiles().get(profile or "", {})
    speed = float((cfg.get("tts") or {}).get("speed") or prof.get("tts", {}).get("speed", 1.0))

    th = cfg.get("thumb") or {}
    if not th.get("title"):
        R.e("thumb", "thiếu thumb.title (chữ ảnh bìa, vd [\"BÓNG ĐÈ\", \"*LÀ GÌ?\"])")

    beats = cfg.get("beats")
    if not isinstance(beats, list) or not beats:
        R.e("beats", "thiếu mảng beats (lời đọc)")
        beats = []
    ids, total = [], 0.1
    starts = {}
    for i, b in enumerate(beats):
        where = f"beats[{i}]"
        bid = b.get("id")
        if not bid or not BEAT_ID.match(str(bid)):
            R.e(where, f"id \"{bid}\" không hợp lệ (chữ thường không dấu, số, gạch dưới; vd hook, t1, ask)")
        elif bid in ids:
            R.e(where, f"id \"{bid}\" bị trùng")
        ids.append(bid)
        txt = (b.get("text") or "").strip()
        if not txt:
            R.e(where, "text trống")
            continue
        if re.search(r"\d", txt):
            R.w(f"beat {bid}", "text có chữ số → giọng đọc dễ sai; viết số bằng chữ trong text, để chữ số ở sub")
        if re.search(r"[A-Z]{2,}", txt) and not b.get("sub"):
            R.w(f"beat {bid}", "text có chữ viết tắt (vd BMI) → viết cách đọc trong text (\"bi em ai\"), giữ chữ gốc ở sub")
        if re.match(r"(?i)^(một|hai|ba|bốn|năm|sáu|bảy|tám|chín|mười)\s*[,.:]", txt):
            R.w(f"beat {bid}", "mở câu bằng 1 chữ số đứng riêng (\"Hai, …\"): giọng hay nuốt mất → viết \"Thói quen thứ hai là…\" / \"Việc thứ hai là…\"")
        n = syllables(txt)
        if n > 22:
            R.w(f"beat {bid}", f"câu dài {n} chữ, nên ≤ 18")
        d = est_beat(txt, speed)
        starts[bid] = total
        total += d + float(b.get("pause", 0.3))
    total += float(prof.get("tts", {}).get("tail", 2.5))
    if beats:
        h = (beats[0].get("text") or "").strip()
        if syllables(h) > 14:
            R.w("hook", f"câu mở {syllables(h)} chữ, nên ≤ 12 (đọc xong trong ~2–3 giây)")
        if not h.lower().startswith("bạn"):
            R.w("hook", "hook nên mở bằng \"Bạn…\" (trải nghiệm của chính người xem)")
        last = (beats[-1].get("text") or "").strip()
        if not last.lower().startswith("dù tin hay không"):
            R.w("câu kết", "câu cuối phải mở bằng \"Dù tin hay không, …\"")
        if last.endswith("?"):
            R.w("câu kết", "không kết bằng câu hỏi / thẻ tương tác")
    if beats and not (38 <= total <= 72):
        R.w("độ dài", f"ước lượng {total:.0f} giây (nên 40–65 giây)")

    # ---- mốc thời gian ----
    beat_set = set(ids)
    order = {b: i for i, b in enumerate(ids)}

    def chk_at(where, a, base_beat=None):
        if isinstance(a, (int, float)):
            return
        if not isinstance(a, str):
            R.e(where, f"mốc {a!r} phải là chuỗi hoặc số giây")
            return
        s = a.strip()
        if s.startswith("cue:"):
            w, _, fb = s[4:].partition("|")
            w = w.strip()
            from_beat = None
            if fb:
                m = AT_RE.match(fb.strip())
                if not m or (m.group(1) and m.group(1) not in beat_set):
                    R.e(where, f"mốc dự phòng \"{fb}\" trong \"{a}\" không trỏ tới beat có thật")
                    return
                from_beat = m.group(1)
            from_beat = from_beat or base_beat
            k0 = order.get(from_beat, 0)
            if w and not any(w in shown(b) for b in beats[k0:]):
                R.w(where, f"không thấy chữ \"{w}\" trong phụ đề từ beat {from_beat or ids[0]} trở đi (phân biệt hoa/thường) → sẽ dùng mốc dự phòng")
            return
        m = AT_RE.match(s)
        if not m:
            R.e(where, f"mốc \"{a}\" sai dạng (đúng: \"beat\", \"beat+0.5\", \"beat.end-0.2\", \"+0.4\", \"cue:chữ|beat+1\")")
        elif m.group(1) and m.group(1) not in beat_set:
            R.e(where, f"mốc \"{a}\" trỏ tới beat \"{m.group(1)}\" không có")

    def chk_color(where, v):
        if v is None or (isinstance(v, str) and (v in cat["colors"] or HEX.match(v))):
            return
        R.w(where, f"màu \"{v}\" lạ (dùng: {', '.join(cat['colors'])} hoặc #mã)")

    scenes = cfg.get("scenes")
    if not isinstance(scenes, list) or not scenes:
        R.e("scenes", "thiếu mảng scenes (hình)")
        scenes = []
    prev_t = -1
    scene_t = []
    for si, sc in enumerate(scenes):
        W = f"scenes[{si}]"
        at = sc.get("at")
        if at is None:
            R.e(W, "thiếu at (beat bắt đầu cảnh)")
            continue
        chk_at(W + ".at", at)
        m = AT_RE.match(str(at)) if isinstance(at, str) else None
        sb = m.group(1) if m else None
        t0 = starts.get(sb, prev_t) if sb else prev_t
        if si == 0 and sb and ids and sb != ids[0]:
            R.e(W, f"cảnh đầu phải bắt đầu ở beat đầu \"{ids[0]}\" (khung 0 = ảnh bìa)")
        if sb and t0 < prev_t:
            R.e(W, f"cảnh bắt đầu ở \"{at}\" sớm hơn cảnh trước: cảnh phải theo thứ tự lời đọc")
        prev_t = t0
        scene_t.append(t0)
        if sc.get("bg") not in cat["bg"]:
            R.e(W, f"bg \"{sc.get('bg')}\" không có (dùng: {', '.join(cat['bg'])})")
        title = sc.get("title")
        if title is not None:
            if not (isinstance(title, list) and all(isinstance(x, str) for x in title)):
                R.e(W + ".title", "phải là mảng chuỗi, vd [\"BÓNG ĐÈ\", \"*LÀ GÌ?\"]")
            else:
                for x in title:
                    if len(x.lstrip("*")) > 18:
                        R.w(W + ".title", f"\"{x}\" dài, nên ≤ 16 ký tự mỗi dòng")
        items = sc.get("items") or []
        if not [i for i in items if i.get("t") not in ("tag", "badge")]:
            R.w(W, "cảnh không có hình nào (chỉ có chữ)")
        if len(items) > 8:
            R.w(W, f"{len(items)} phần tử trong 1 cảnh: rối mắt, nên ≤ 6")
        for ii, it in enumerate(items):
            Wi = f"{W}.items[{ii}]"
            t = it.get("t")
            spec = cat["map"].get(t)
            if not spec:
                R.e(Wi, f"loại \"{t}\" không có trong thư viện")
                continue
            Wi = f"{Wi}({t})"
            P = spec["params"]
            for k, ps in P.items():
                if ps.get("required") and not it.get(k):
                    R.e(Wi, f"thiếu {k}")
            for k, v in it.items():
                if k in ("t", "at", "until", "to", "anim", "set", "sfx"):
                    continue
                ps = P.get(k)
                if not ps:
                    R.w(Wi, f"tham số \"{k}\" không dùng được, sẽ bị bỏ qua")
                    continue
                ty = ps["type"]
                if ty == "enum" and v not in ps["values"]:
                    R.e(Wi, f"{k} = \"{v}\" sai (chọn: {', '.join(ps['values'])})")
                elif ty == "number" and not isinstance(v, (int, float)):
                    R.e(Wi, f"{k} phải là số")
                elif ty == "number" and (v < ps.get("min", v) or v > ps.get("max", v)):
                    R.w(Wi, f"{k} = {v} ngoài khoảng {ps.get('min')}–{ps.get('max')}")
                elif ty == "color":
                    chk_color(f"{Wi}.{k}", v)
            if t == "tag" and any(len(x) > 26 for x in str(it.get("text", "")).split("\n")):
                R.w(Wi, "chữ nhấn dài, xuống dòng bằng \\n (≤ 24 ký tự/dòng)")
            for k in ("at", "until"):
                if it.get(k) is not None:
                    chk_at(f"{Wi}.{k}", it[k], sb)
            to = it.get("to")
            if to is not None and not (isinstance(to, list) and len(to) == 2 and all(isinstance(x, (int, float)) for x in to)):
                R.e(Wi, "to phải là [x, y]")
            for k, v in (it.get("anim") or {}).items():
                if k not in P or not P[k].get("anim"):
                    R.w(Wi, f"anim.{k}: tham số này không chạy số được")
                if not (isinstance(v, list) and len(v) == 4 and all(isinstance(x, (int, float)) for x in v[2:])):
                    R.e(Wi, f"anim.{k} phải là [mốc đầu, mốc cuối, giá trị đầu, giá trị cuối]")
                    continue
                chk_at(f"{Wi}.anim.{k}", v[0], sb)
                chk_at(f"{Wi}.anim.{k}", v[1], sb)
            for k, lst in (it.get("set") or {}).items():
                if not isinstance(lst, list) or not all(isinstance(x, list) and len(x) == 2 for x in lst):
                    R.e(Wi, f"set.{k} phải là [[mốc, giá trị], …]")
                    continue
                for a, _ in lst:
                    chk_at(f"{Wi}.set.{k}", a, sb)
            sfx = it.get("sfx")
            if sfx and sfx not in cat["sfx"]:
                R.e(Wi, f"sfx \"{sfx}\" không có (dùng: {', '.join(cat['sfx'])})")
    # đổi hình đủ nhanh
    for i, t0 in enumerate(scene_t):
        t1 = scene_t[i + 1] if i + 1 < len(scene_t) else total
        if t1 - t0 > 9:
            R.w(f"scenes[{i}]", f"cảnh dài ~{t1 - t0:.0f} giây: nên đổi hình hoặc thêm phần tử mỗi 3–5 giây")

    for i, m in enumerate(cfg.get("shake") or []):
        chk_at(f"shake[{i}]", m)
    note = cfg.get("note")
    if note:
        chk_at("note.at", note.get("at", 0))
    for i, s in enumerate(cfg.get("sfx") or []):
        if not (isinstance(s, list) and len(s) >= 2):
            R.e(f"sfx[{i}]", "phải là [mốc, tên tiếng, âm lượng?]")
            continue
        if s[1] not in cat["sfx"]:
            R.e(f"sfx[{i}]", f"tiếng \"{s[1]}\" không có (dùng: {', '.join(cat['sfx'])})")
        chk_at(f"sfx[{i}]", s[0])

    check_meta(cfg.get("meta"), R, prof)
    check_law(cfg, R)
    # ảnh bìa đa dạng: không trùng tổ hợp hình + bố cục với các tập gần đây
    parts, side = opening_sig(cfg)
    for ep_, slug_, parts_, side_ in recent_openings(profile, n=5):
        if ep_ == cfg.get("ep"):
            continue
        if parts and parts_ == parts and side_ == side:
            R.w("thumb", f"ảnh bìa giống hệt tập {ep_} ({' + '.join(parts)}, nền {side}): đổi hình chính hoặc nền")
            break
    return R


def check_meta(meta, R, prof):
    if not meta:
        R.w("meta", "chưa có meta (title, description, tags, fb_description): trang Output sẽ tự soạn bản nháp")
        return
    t = meta.get("title") or ""
    if len(t) > 100:
        R.w("meta.title", f"{len(t)} ký tự, phải ≤ 100")
    suf = (prof.get("upload") or {}).get("titleSuffix")
    if suf and suf not in t:
        R.w("meta.title", f"thiếu \"{suf}\" (dạng: Tiêu Đề Viết Hoa {suf} #ChuDe #TamLinh #YTShorts)")
    if t and "#YTShorts" not in t:
        R.w("meta.title", "thiếu #YTShorts ở cuối")
    tags = meta.get("tags") or []
    if tags and not (5 <= len(tags) <= 15):
        R.w("meta.tags", f"{len(tags)} thẻ, nên 5–15")
    for x in tags:
        if x.startswith("#") or (" " not in x and not re.search(r"[à-ỹđ]", x)):
            R.w("meta.tags", f"\"{x}\" không giống cụm từ khóa người xem gõ (có dấu, có khoảng trắng, không #)")
            break
    fb = meta.get("fb_description") or ""
    nh = len(re.findall(r"#\w+", fb))
    if fb and (len(fb) >= 400 or nh > 3):
        R.w("meta.fb_description", f"{len(fb)} ký tự, {nh} hashtag (cần < 400, ≤ 3)")


def check_law(cfg, R):
    texts = []
    for b in cfg.get("beats") or []:
        texts.append((f"beat {b.get('id')}", f"{b.get('text', '')} {b.get('sub', '')}"))
    for i, sc in enumerate(cfg.get("scenes") or []):
        bits = list(sc.get("title") or [])
        bits += [str(it.get("text") or it.get("label") or "") for it in sc.get("items") or []]
        texts.append((f"scenes[{i}]", " ".join(bits)))
    meta = cfg.get("meta") or {}
    texts.append(("meta", " ".join(str(meta.get(k, "")) for k in ("title", "description", "fb_description"))))
    for where, txt in texts:
        low = txt.lower()
        for pat, why in LAW:
            m = re.search(pat, low)
            if m:
                R.law.append(f"{where}: \"{m.group(0).strip()}\" — {why}")


def fix_prompt(cfg, rep):
    """đoạn văn gửi lại cho AI để sửa"""
    lines = ["Kịch bản JSON bạn vừa viết còn các lỗi sau. Sửa hết rồi trả lại TOÀN BỘ JSON (chỉ JSON, không giải thích):", ""]
    lines += [f"- [LỖI] {x}" for x in rep.errors]
    lines += [f"- [LUẬT QC] {x}" for x in rep.law]
    lines += [f"- [NÊN SỬA] {x}" for x in rep.warnings]
    return "\n".join(lines)


# ------------------------------------------------------------------ timeline ước lượng (xem trước, chưa đọc giọng)
def fake_timeline(cfg, speed=1.0, lead=0.1, gap=0.25, tail=0.6):
    t, beats, cues = lead, [], []
    for b in cfg.get("beats") or []:
        d = est_beat(b.get("text", ""), speed)
        beats.append({"id": b.get("id", "b"), "text": b.get("text", ""), "start": round(t, 3), "dur": round(d, 3)})
        words = shown(b).split()
        chunks = [words[i:i + 5] for i in range(0, len(words), 5)] or [[""]]
        tot = sum(len(" ".join(c)) for c in chunks) or 1
        ct = t
        for c in chunks:
            cd = d * len(" ".join(c)) / tot
            cues.append({"start": round(ct, 3), "end": round(ct + cd, 3), "text": " ".join(c)})
            ct += cd
        t += d + float(b.get("pause", gap))
    return {"duration": round(t + tail, 3), "beats": beats, "cues": cues}


# ------------------------------------------------------------------ prompt cho AI
def items_doc():
    cat = catalog()
    out = []
    for gk, gname in cat["groups"].items():
        out.append(f"\n[{gname}]")
        for it in cat["items"]:
            if it["group"] != gk:
                continue
            P = it["params"]
            ps = []
            for k, p in P.items():
                if k in ("x", "y", "s", "o", "flip"):
                    continue
                s = k + ("*" if p.get("required") else "")
                if p["type"] == "enum":
                    s += "=" + "|".join(p["values"])
                elif p["type"] in ("bool", "color"):
                    s += f"={p['type']}"
                elif p["type"] == "number" and "min" in p:
                    s += f"={p['min']}…{p['max']}"
                if p.get("anim"):
                    s += "~"
                ps.append(s)
            x, y = P["x"].get("default"), P["y"].get("default")
            pos = "vẽ cố định toàn khung (x,y = độ dịch, không cần ghi)" if x == 0 else f"mặc định x={x},y={y}"
            out.append(f"- {it['t']}: {it['name']}{' — ' + it['desc'] if it['desc'] else ''} ({pos})" + (f". Tham số: {', '.join(ps)}" if ps else ""))
    return "\n".join(out)


def episode_doc(ep_row):
    if not ep_row:
        return "(không gắn tập trong kế hoạch)"
    keys = [("ep", "Tập"), ("title", "Chủ đề"), ("group", "Nhóm"), ("hook", "Hook gợi ý"), ("shapes", "Hình chính gợi ý"), ("notes", "Ghi chú")]
    return "\n".join(f"- {n}: {ep_row[k]}" for k, n in keys if ep_row.get(k) not in (None, ""))



# ------------------------------------------------------------------ ảnh bìa đa dạng
def opening_sig(cfg):
    """chữ ký ảnh bìa: các hình chính + nền"""
    scs = cfg.get("scenes") or [{}]
    sc = scs[min((cfg.get("thumb") or {}).get("scene", 0), len(scs) - 1)]
    parts = [it.get("t", "") for it in sc.get("items", []) if it.get("t") not in ("tag", "badge")]
    return tuple(sorted(parts)), sc.get("bg", "")


def recent_openings(profile_id, exclude_slug=None, n=6):
    """ảnh bìa các tập đã có của hồ sơ (mới nhất trước)"""
    d = os.path.join(ROOT, "projects")
    rows = []
    for s in os.listdir(d) if os.path.isdir(d) else []:
        f = os.path.join(d, s, "project.json")
        if s.startswith("_") or s == exclude_slug or not os.path.exists(f):
            continue
        try:
            p = json.load(open(f, encoding="utf-8"))
        except Exception:  # noqa: BLE001
            continue
        if profile_id and p.get("profile") != profile_id:
            continue
        parts, side = opening_sig(p.get("cfg") or {})
        rows.append((p.get("ep") or 0, s, parts, side))
    rows.sort(key=lambda r: -r[0])
    return rows[:n]


def openings_doc(profile_id):
    rows = recent_openings(profile_id)
    if not rows:
        return "- (chưa có tập nào)"
    return "\n".join(f"- Tập {ep}: {' + '.join(parts) or '(không hình)'}, nền {side}" for ep, _, parts, side in rows)


def build_prompt(profile_id, content, ep_row=None):
    prof = profiles()[profile_id]
    cat = catalog()
    tpl = open(os.path.join(HERE, "prompt.md"), encoding="utf-8").read()
    ex = json.load(open(os.path.join(ROOT, "examples", "mau.json"), encoding="utf-8"))
    ex.pop("no_break", None)
    example = json.dumps(ex, ensure_ascii=False, separators=(",", ":"))
    up = prof.get("upload") or {}
    rep = {
        "{{SERIES}}": prof["name"],
        "{{PERSONA}}": prof.get("persona", ""),
        "{{TITLE_SUFFIX}}": up.get("titleSuffix", ""),
        "{{FB_SERIES}}": up.get("fbSeries", ""),
        "{{DESC_FOOTER}}": up.get("descFooter", ""),
        "{{ITEMS}}": items_doc(),
        "{{BG}}": "\n".join(f"- {k}: {v}" for k, v in cat["bg"].items()),
        "{{COLORS}}": ", ".join(cat["colors"]),
        "{{SFX}}": ", ".join(cat["sfx"]),
        "{{EPISODE}}": episode_doc(ep_row),
        "{{EP}}": str(ep_row["ep"]) if ep_row and ep_row.get("ep") is not None else "số tập",
        "{{EXAMPLE}}": example,
        "{{CONTENT}}": content,
        "{{RECENT_OPENINGS}}": openings_doc(profile_id),
    }
    for k, v in rep.items():
        tpl = tpl.replace(k, v)
    return tpl
