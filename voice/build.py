"""Kịch bản → giọng đọc + mốc thời gian cho Remotion.

  python3 voice/build.py projects/<slug>/script.json

- Đọc từng beat bằng VoiceStudio (voice/vo.py, cache trong cache/<slug>/tts).
  Beat có thể đặt "seed"/"takes" riêng để chốt một bản đọc.
- Ghép thành public/<slug>/voice.wav (nghỉ `gap` giữa các beat, hoặc "pause" riêng của beat; `lead` đầu, `tail` cuối).
- Mốc phụ đề: mlx_whisper (word timestamps, voice/align.py, chạy bằng WHISPER_PYTHON) trên từng beat, khớp với chữ hiển thị ("sub" nếu có, vd viết số
  bằng chữ số), rồi chia cụm bằng vo.cues_for.
- Xuất public/<slug>/timeline.json: mốc bắt đầu/độ dài từng beat + cụm phụ đề.
"""
import difflib
import glob
import json
import os
import subprocess
import sys
import wave

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import vo  # noqa: E402

RATE = vo.RATE
# python có cài mlx-whisper: biến WHISPER_PYTHON, hoặc venv của VoiceStudio nằm cạnh thư mục này, hoặc python3
_VS_PY = os.path.join(ROOT, "..", "VoiceStudio", ".venv", "bin", "python")
VENV_PY = os.environ.get("WHISPER_PYTHON") or (_VS_PY if os.path.exists(_VS_PY) else sys.executable)

vo.NO_BREAK |= {"hôm nay", "bao nhiêu", "triệu dân", "triệu người", "thành phố", "nửa đêm"}


def align_all(wavs):
    """Căn mốc từ cho mọi câu chưa có .words.json trong MỘT tiến trình (nạp Whisper 1 lần)."""
    todo = [w for w in dict.fromkeys(wavs) if not os.path.exists(w + ".words.json")]
    if not todo:
        return
    print(f"Căn phụ đề {len(todo)} câu (Whisper, nạp model 1 lần)…", flush=True)
    env = dict(os.environ,
               PATH=os.path.dirname(vo.FF) + os.pathsep + os.environ.get("PATH", ""))
    subprocess.run([VENV_PY, os.path.join(ROOT, "voice", "align.py")] + [x for w in todo for x in (w, w + ".words.json")],
                   check=True, env=env)


def whisper_words(wav):
    out = wav + ".words.json"
    if not os.path.exists(out):
        align_all([wav])
    return json.load(open(out, encoding="utf-8"))


def norm(t):
    w = vo.words(t)
    return vo.fold(w[0]) if w else ""


def aligned_times(wav, text):
    """(toks, [(start, end)]) cho chữ hiển thị, theo mốc Whisper; từ không khớp thì nội suy."""
    toks = text.split()
    ww = whisper_words(wav)
    total = vo.wav_len(wav)
    times = [None] * len(toks)
    sm = difflib.SequenceMatcher(None, [norm(t) for t in toks], [norm(w["w"]) for w in ww], autojunk=False)
    for a, b, n in sm.get_matching_blocks():
        for k in range(n):
            times[a + k] = (ww[b + k]["s"], ww[b + k]["e"])
    i = 0
    while i < len(toks):
        if times[i] is not None:
            i += 1
            continue
        j = i
        while j < len(toks) and times[j] is None:
            j += 1
        lo = times[i - 1][1] if i > 0 else 0.0
        hi = times[j][0] if j < len(toks) else total
        hi = max(hi, lo + 0.05 * (j - i))
        wsum = sum(len(toks[k]) + 2 for k in range(i, j))
        t = lo
        for k in range(i, j):
            dt = (hi - lo) * (len(toks[k]) + 2) / wsum
            times[k] = (t, t + dt)
            t += dt
        i = j
    # cụm phụ đề kéo tới đầu từ kế tiếp để không nháy trống
    return toks, times


def main(script):
    cfg = json.load(open(script, encoding="utf-8"))
    vo.NO_BREAK |= {" ".join(vo.words(x)) for x in cfg.get("no_break", [])}
    slug = cfg["slug"]
    cache = os.path.join(ROOT, "cache", slug, "tts")
    out_dir = os.path.join(ROOT, "public", slug)
    os.makedirs(out_dir, exist_ok=True)
    speed = float(cfg.get("speed", 1.0))
    gap, lead, tail = (float(cfg.get(k, d)) for k, d in (("gap", 0.25), ("lead", 0.4), ("tail", 1.5)))

    print(f"Đọc {len(cfg['beats'])} beat (giọng {cfg['voice']}, tốc độ {speed})…")
    wavs = [vo.best_take(b, cfg, speed, cache) for b in cfg["beats"]]
    align_all(wavs)

    beats, cues, frames, t = [], [], [], lead
    frames.append(b"\0\0" * int(lead * RATE))
    for b, w in zip(cfg["beats"], wavs):
        with wave.open(w) as fh:
            assert fh.getframerate() == RATE and fh.getnchannels() == 1
            pcm = fh.readframes(fh.getnframes())
        dur = len(pcm) / 2 / RATE
        beats.append({"id": b["id"], "text": b["text"], "start": round(t, 3), "dur": round(dur, 3)})
        shown = b.get("sub", b["text"])
        vo.word_times = lambda wav, text: aligned_times(wav, text)
        bc = vo.cues_for(shown, w, t)
        for k in range(len(bc) - 1):
            bc[k][1] = bc[k + 1][0]
        cues += [{"start": round(s, 3), "end": round(e, 3), "text": txt} for s, e, txt in bc]
        frames.append(pcm)
        pause = float(b.get("pause", gap))
        frames.append(b"\0\0" * int(pause * RATE))
        t += dur + pause
    frames.append(b"\0\0" * int(tail * RATE))
    total = t + tail

    with wave.open(os.path.join(out_dir, "voice.wav"), "wb") as fh:
        fh.setnchannels(1)
        fh.setsampwidth(2)
        fh.setframerate(RATE)
        fh.writeframes(b"".join(frames))
    json.dump({"slug": slug, "title": cfg.get("title", slug), "duration": round(total, 3),
               "beats": beats, "cues": cues},
              open(os.path.join(out_dir, "timeline.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for b in beats:
        print(f"  {b['start']:6.2f}s  +{b['dur']:.2f}s  {b['id']:7}  {b['text']}")
    for c in cues:
        print(f"     {c['start']:6.2f}–{c['end']:6.2f}  {c['text']}")
    print(f"Tổng {total:.1f}s → public/{slug}/voice.wav + timeline.json")


if __name__ == "__main__":
    main(sys.argv[1])
