"""Đọc giọng qua VoiceStudio + chia cụm phụ đề tiếng Việt (rút gọn từ yt-dub/vo.py).

Dùng bởi voice/build.py. Biến môi trường: VOICESTUDIO_URL (mặc định http://127.0.0.1:3900), FFMPEG (đường dẫn ffmpeg).
"""
import glob
import hashlib
import json
import os
import re
import subprocess
import sys
import urllib.request
import difflib
import unicodedata
import uuid
import wave

API = os.environ.get("VOICESTUDIO_URL", "http://127.0.0.1:3900").rstrip("/")


RATE = 24000


def ff(tool="ffmpeg"):
    env = os.environ.get("FFMPEG")
    if env:
        return env if tool == "ffmpeg" else os.path.join(os.path.dirname(env), tool)
    hits = sorted(glob.glob(os.path.expanduser(
        f"~/Library/Application Support/OmniVoice/media_tools/*/darwin_arm64/{tool}")))
    return hits[-1] if hits else tool


FF, FFPROBE = ff(), ff("ffprobe")


def run(cmd):
    subprocess.run(cmd, check=True, stdin=subprocess.DEVNULL)


def tts(text, cfg, speed, cache):
    os.makedirs(cache, exist_ok=True)
    key = hashlib.sha1(json.dumps([text, cfg["voice"], cfg.get("num_step", 32), speed, cfg.get("seed")],
                                  ensure_ascii=False).encode()).hexdigest()[:16]
    path = os.path.join(cache, key + ".wav")
    if os.path.exists(path) and os.path.getsize(path) > 1000:
        return path
    body = {"model": "omnivoice", "voice": cfg["voice"], "language": "vi", "response_format": "wav",
            "num_step": cfg.get("num_step", 32), "speed": speed, "input": text}
    if cfg.get("seed") is not None:
        body["seed"] = cfg["seed"]
    req = urllib.request.Request(API + "/v1/audio/speech", data=json.dumps(body, ensure_ascii=False).encode(),
                                 headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=900) as r:
            data = r.read()
    except Exception as e:
        sys.exit(f"✗ Không gọi được VoiceStudio ({API}): {e}")
    if data[:4] != b"RIFF":
        sys.exit(f"✗ TTS lỗi: {data[:300]!r}")
    raw = path + ".raw.wav"
    with open(raw, "wb") as fh:
        fh.write(data)
    # 24 kHz mono, cắt khoảng lặng đầu/cuối để xếp mốc chính xác
    run([FF, "-v", "error", "-y", "-i", raw, "-af",
         "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
         "silenceremove=start_periods=1:start_threshold=-45dB,areverse",
         "-ar", str(RATE), "-ac", "1", "-c:a", "pcm_s16le", path])
    os.remove(raw)
    return path


def transcribe(path, words=False):
    """Whisper (qua VoiceStudio) nghe lại một take. words=True → trả cả JSON có mốc từng từ."""
    boundary = uuid.uuid4().hex
    with open(path, "rb") as fh:
        audio = fh.read()
    parts = []
    fields = [("model", "whisper-1"), ("language", "vi")]
    if words:
        fields += [("response_format", "verbose_json"), ("timestamp_granularities[]", "word")]
    for k, v in fields:
        parts.append(f'--{boundary}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode())
    parts.append(f'--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="a.wav"\r\n'
                 f'Content-Type: audio/wav\r\n\r\n'.encode() + audio + b"\r\n")
    parts.append(f"--{boundary}--\r\n".encode())
    req = urllib.request.Request(API + "/v1/audio/transcriptions", data=b"".join(parts),
                                 headers={"Content-Type": f"multipart/form-data; boundary={boundary}"})
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            res = json.loads(r.read())
            return res if words else (res.get("text") or "")
    except Exception as e:  # QA là tuỳ chọn: lỗi thì bỏ qua chấm điểm
        print(f"   (không kiểm tra được bằng Whisper: {e})")
        return None


def words(t):
    t = unicodedata.normalize("NFC", t.lower())
    return re.findall(r"\w+", t, flags=re.UNICODE)


_FOLD = (("tr", "ch"), ("gi", "d"), ("r", "d"), ("s", "x"))


def fold(w):
    for a, b in _FOLD:
        if w.startswith(a):
            return b + w[len(a):]
    return w


NUMW = {"0": "không", "1": "một", "2": "hai", "3": "ba", "4": "bốn", "5": "năm", "6": "sáu", "7": "bảy", "8": "tám", "9": "chín", "10": "mười"}


def score(text, heard):
    """Whisper hay ghi số bằng chữ số ("thứ 2"): đổi về chữ trước khi so"""
    a = [fold(w) for w in words(text)]
    b = [fold(NUMW.get(w, w)) for w in words(heard)]
    a = ["bốn" if w == "tư" else w for w in a]
    b = ["bốn" if w == "tư" else w for w in b]
    return difflib.SequenceMatcher(None, a, b).ratio(), [w for w in a if w not in b]


def padded(w):
    """bản có 0,5 s im lặng phía trước: Whisper hay bỏ sót chữ đầu nếu file bắt đầu ngay bằng tiếng"""
    out = w + ".pad.wav"
    if not os.path.exists(out):
        subprocess.run([FF, "-v", "error", "-y", "-f", "lavfi", "-t", "0.5", "-i", f"anullsrc=r={RATE}:cl=mono", "-i", w,
                        "-filter_complex", "[0][1]concat=n=2:v=0:a=1", "-ar", str(RATE), "-ac", "1", out], check=True)
    return out


def lead_missing(text, heard):
    """giọng 3fd2f9e5 hay nuốt chữ đầu câu (nhất là "Hai," "Bốn," "Năm,"): chữ đầu không có trong 4 chữ đầu nghe được"""
    a = [fold(w) for w in words(text)]
    b = [fold(w) for w in words(heard)][:4]
    num = {"một": "1", "hai": "2", "ba": "3", "bốn": "4", "năm": "5", "sáu": "6", "bảy": "7", "tám": "8", "chín": "9", "mười": "10"}
    return bool(a) and a[0] not in b and num.get(a[0]) not in b


def best_take(line, cfg, speed, cache):
    """Tạo `takes` bản đọc (seed khác nhau), giữ bản Whisper nghe khớp kịch bản nhất.
    Bản nuốt chữ đầu câu bị trừ điểm nặng; nếu mọi bản đều nuốt thì đọc thêm tới 4 bản."""
    text = line["text"].strip()
    takes = int(line.get("takes", cfg.get("takes", 1)))
    base = int(line.get("seed", cfg.get("seed", 1000)))
    best = None
    k = 0
    limit = takes
    while k < limit:
        c = {**cfg, "seed": base + k * 7919}
        # lead_in (vd "Ừm, "): giọng 3fd2f9e5 hay nuốt chữ đầu → cho nó nuốt tiếng đệm thay cho chữ thật
        w = tts(cfg.get("lead_in", "") + text, c, speed, cache)
        k += 1
        if takes == 1 and limit == 1 and not cfg.get("qa_single"):
            return w
        qa = w + ".qa2.json"
        if os.path.exists(qa):
            heard = json.load(open(qa, encoding="utf-8"))["heard"]
        else:
            heard = transcribe(padded(w))
            if heard is None:
                return w
            json.dump({"heard": heard}, open(qa, "w", encoding="utf-8"), ensure_ascii=False)
        r, miss = score(text, heard)
        if line.get("sub"):  # Whisper ghi số bằng chữ số: chấm thêm theo phụ đề, lấy điểm cao hơn
            r2, miss2 = score(line["sub"], heard)
            if r2 > r:
                r, miss = r2, miss2
        lm = lead_missing(text, heard) and (not line.get("sub") or lead_missing(line["sub"], heard))
        if lm:
            r -= 0.3
        hw = words(heard)
        tw = {fold(NUMW.get(x, x)) for x in words(text) + words(line.get("sub", ""))}
        if cfg.get("lead_in") and hw and (hw[0] in ("ừm", "ừ", "um", "ờm", "hừm", "ơ", "ừn", "ưm") or fold(NUMW.get(hw[0], hw[0])) not in tw):
            r -= 0.3  # lộ tiếng đệm
            miss = ["(lộ tiếng đệm)"] + miss
        if best is None or r > best[0]:
            best = (r, w, miss, lm)
        if r >= 0.995:
            break
        if k == limit and best[3] and limit < 4:
            limit += 1  # mọi bản đều nuốt chữ đầu → đọc thêm
    r, w, miss, lm = best
    flag = (f"  ⚠ nghe chưa rõ: {', '.join(miss[:6])}" if miss else "") + ("  ✗ NUỐT CHỮ ĐẦU CÂU" if lm else "")
    print(f"   {max(r, 0) * 100:5.1f}%  {text[:40]}…{flag}  ({k} bản)")
    return w


def wav_len(p):
    with wave.open(p) as w:
        return w.getnframes() / w.getframerate()


def silences(wav, noise_db=-38, min_len=0.12):
    out = subprocess.run([FF, "-hide_banner", "-i", wav, "-af", f"silencedetect=noise={noise_db}dB:d={min_len}",
                          "-f", "null", "-"], capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", out)]
    en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", out)]
    return list(zip(st, en))


def word_times(wav, text):
    """Mốc (start, end) cho từng từ: khớp chỗ ngắt dấu câu với khoảng lặng thật trong audio,
    rồi chia đều thời gian trong mỗi cụm theo độ dài từ."""
    toks = text.split()
    total = wav_len(wav)
    phrases, cur = [], []
    for i, t in enumerate(toks):
        cur.append(i)
        if re.search(r"[,.;:!?…]$", t):
            phrases.append(cur)
            cur = []
    if cur:
        phrases.append(cur)
    weight = [len(t) + 2 for t in toks]
    wsum = sum(weight)
    sil = [x for x in silences(wav) if 0.05 < x[0] and x[1] < total - 0.05]
    bounds, used_from, acc = [], 0, 0
    for ph in phrases[:-1]:
        acc += sum(weight[i] for i in ph)
        est = total * acc / wsum
        cand = [(abs((s0 + s1) / 2 - est), k) for k, (s0, s1) in enumerate(sil) if k >= used_from]
        cand = [c for c in cand if c[0] < 1.5]
        if cand:
            _, k = min(cand)
            bounds.append(sil[k])
            used_from = k + 1
        else:
            bounds.append((est, est))
    edges = [0.0] + [x for bd in bounds for x in bd] + [total]
    times = [None] * len(toks)
    for n, ph in enumerate(phrases):
        lo, hi = edges[2 * n], edges[2 * n + 1]
        hi = max(hi, lo + 0.1)
        ws = sum(weight[i] for i in ph)
        t = lo
        for i in ph:
            dt = (hi - lo) * weight[i] / ws
            times[i] = (t, t + dt)
            t += dt
    return toks, times


NO_BREAK = {
    "chuẩn bị", "thị trường", "hàng trăm", "hàng nghìn", "thủ công", "cực kỳ", "thú vị", "quy trình",
    "người thợ", "hỗn hợp", "trực tiếp", "chuyên dụng", "dư thừa", "bề mặt", "đồng thời", "dứt khoát",
    "rỗng ruột", "định hình", "hoàn toàn", "cứng cáp", "cầm nắm", "gọn gàng", "sẵn sàng", "khéo léo",
    "nhịp độ", "quen thuộc", "viết bảng", "tò mò", "bao giờ", "tiếp theo", "đầu tiên", "cuối cùng",
    "kiểm tra", "lặp lại", "làm khô", "tách ra", "đưa ra", "tạo ra", "dỡ ra", "đều tay", "lỗ khuôn",
    "khay khuôn", "vệ sinh", "phơi khô", "lấp đầy", "thế nào", "không bị",
    "sô pha", "êm ái", "khổng lồ", "ra đời", "hóa chất", "trộn đều", "lót giấy", "kỳ diệu", "xảy ra",
    "nở phồng", "dâng cao", "đầy ắp", "vách khuôn", "trắng tinh", "ổn định", "bàn cắt", "lạng bỏ",
    "vỏ ngoài", "trắng mịn", "bên trong", "bàn xoay", "máy cắt", "vòng tròn", "lưỡi dao", "liên tục",
    "thành quả", "khối mút", "tấm mút", "đủ sức", "người lớn",
}


def _bad_break(toks, k):
    """True nếu ngắt dòng giữa toks[k-1] và toks[k] sẽ cắt đôi một từ ghép."""
    pair = " ".join(words(toks[k - 1] + " " + toks[k]))
    return pair in NO_BREAK


def _split_phrase(idx, toks, max_words, max_chars):
    """Chia một cụm (giữa 2 dấu câu) thành các dòng dài đều nhau, không để dòng lẻ 1 từ."""
    text_len = len(" ".join(toks[i] for i in idx))
    n = max(1, -(-len(idx) // max_words), -(-text_len // max_chars))
    if n == 1:
        return [idx]
    target = text_len / n
    out, start = [], 0
    for part in range(n - 1):
        best, best_cost = None, None
        acc = 0
        for k in range(start + 1, len(idx) - 1):
            acc = len(" ".join(toks[i] for i in idx[start:k]))
            if k - start < 2 or len(idx) - k < 2:
                continue
            cost = abs(acc - target) + (25 if _bad_break(toks, idx[k]) else 0)
            if best_cost is None or cost < best_cost:
                best, best_cost = k, cost
        if best is None:
            break
        out.append(idx[start:best])
        start = best
    out.append(idx[start:])
    return out


def cues_for(text, wav, offset, max_words=6, max_chars=22):
    """Cụm phụ đề ngắn kiểu Shorts: ngắt ở dấu câu, cụm dài thì chia đều; gộp cụm quá ngắn vào cụm kế."""
    toks, times = word_times(wav, text)
    phrases, cur = [], []
    for i, t in enumerate(toks):
        cur.append(i)
        if re.search(r"[,.;:!?…]$", t):
            phrases.append(cur)
            cur = []
    if cur:
        phrases.append(cur)
    # cụm 1–2 từ ("Đầu tiên,") gộp với cụm sau nếu vẫn vừa một dòng
    merged = []
    for ph in phrases:
        if merged and len(merged[-1]) <= 2 and len(" ".join(toks[i] for i in merged[-1] + ph)) <= max_chars \
                and not re.search(r"[.!?…]$", toks[merged[-1][-1]]):
            merged[-1] = merged[-1] + ph
        else:
            merged.append(ph)
    cues = []
    for ph in merged:
        for part in _split_phrase(ph, toks, max_words, max_chars):
            cues.append([offset + times[part[0]][0], offset + times[part[-1]][1],
                         " ".join(toks[i] for i in part)])
    return cues
