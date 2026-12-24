"""Mốc từng từ bằng mlx_whisper (chạy bằng python của VoiceStudio/.venv).

  python voice/align.py <in.wav> <out.json> [<in2.wav> <out2.json> …]

Nhiều cặp trong 1 lần gọi → nạp model 1 lần (mỗi lần nạp ~5s; 18 câu gọi riêng tốn ~2 phút).
"""
import json
import sys

import mlx_whisper

args = sys.argv[1:]
for wav, out in zip(args[0::2], args[1::2]):
    r = mlx_whisper.transcribe(wav, path_or_hf_repo="mlx-community/whisper-large-v3-mlx",
                               language="vi", word_timestamps=True)
    words = [{"w": w["word"].strip(), "s": round(w["start"], 3), "e": round(w["end"], 3)}
             for seg in r["segments"] for w in seg["words"]]
    json.dump(words, open(out, "w", encoding="utf-8"), ensure_ascii=False)
