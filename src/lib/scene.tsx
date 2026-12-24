// Hàm & thành phần dùng chung cho mọi video (tránh chép lại trong từng file).
import React from "react";
import { Audio, Sequence, staticFile } from "remotion";
import { Timeline, makeT } from "./kit";

/** lò xo thuần — dùng được trong điều kiện */
/** chế độ xuất hiện "mềm" (quy chuẩn v3): phóng 60% → 100% trong 0,5s thay cho lò xo */
let SOFT_POP = false;
export const setSoftPop = (v: boolean) => {
  SOFT_POP = v;
};
export const pop = (t: number, at: number) => {
  const k = t - at;
  if (k <= 0) return 0;
  if (SOFT_POP) {
    const u = Math.min(1, k / 0.5);
    return 0.6 + 0.4 * (1 - Math.pow(1 - u, 3));
  }
  return 1 - Math.exp(-k * 9) * Math.cos(k * 14);
};
/** rung màn hình tắt dần (px) — dùng cho cú "đập" ở từ khoá của hook */
export const shake = (t: number, at: number, amp = 16, dur = 0.45) => {
  const k = t - at;
  if (k <= 0 || k > dur) return 0;
  return Math.sin(k * 70) * amp * (1 - k / dur);
};
export const idle = (t: number, seed: number, amp = 1.5) => Math.sin(t * 2.2 + seed * 1.7) * amp;

/** T + cueOr: mốc theo phụ đề, không tìm thấy thì lùi về đầu beat + off (render không bao giờ lỗi) */
export const timing = (tl: Timeline) => {
  const T = makeT(tl);
  const cueOr = (s: string, beat: string, off = 0.3) => {
    try {
      return T.cue(s, T.start(beat));
    } catch {
      return T.start(beat, off);
    }
  };
  return { T, cueOr };
};

export const Sfx: React.FC<{ at: number; src: string; volume?: number; dur?: number }> = ({ at, src, volume = 0.5, dur = 90 }) => (
  <Sequence from={Math.max(0, Math.round(at * 30))} durationInFrames={dur} layout="none">
    <Audio src={staticFile(`sfx/${src}.wav`)} volume={volume} />
  </Sequence>
);

export const Svg: React.FC<{ children: React.ReactNode; opacity?: number }> = ({ children, opacity = 1 }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", opacity }}>
    {children}
  </svg>
);

