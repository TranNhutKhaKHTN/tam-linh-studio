// Bộ thành phần dùng chung cho video motion-graphics kiểu "bản đồ cổ".
import React from "react";
import { loadFont } from "@remotion/fonts";
import { Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

// ---------- font ----------
const fonts = [
  ["Be Vietnam Pro", "BeVietnamPro-Medium.ttf", "500"],
  ["Be Vietnam Pro", "BeVietnamPro-SemiBold.ttf", "600"],
  ["Oswald", "Oswald-VF.ttf", "200 700"],
  ["Be Vietnam Pro", "BeVietnamPro-Bold.ttf", "700"],
  ["Be Vietnam Pro", "BeVietnamPro-ExtraBold.ttf", "800"],
  ["Be Vietnam Pro", "BeVietnamPro-Black.ttf", "900"],
  ["Playfair Display", "PlayfairDisplay.ttf", "400 900"],
  ["Baloo 2", "Baloo2-VF.ttf", "400 800"],
] as const;
for (const [family, file, weight] of fonts) {
  loadFont({ family, url: staticFile(`fonts/${file}`), weight });
}
export const SANS = "'Be Vietnam Pro', sans-serif";
export const SERIF = "'Playfair Display', serif";
export const OSWALD = "'Oswald', 'Anton', sans-serif";

// ---------- bảng màu ----------
export const C = {
  sea: "#4d6577",
  seaDeep: "#3c5263",
  land: "#c9b58d",
  landEdge: "#8f7a55",
  vn: "#dccaa0",
  vnEdge: "#6b4f32",
  red: "#b5412f",
  redDark: "#7d2a1f",
  cream: "#fbf3df",
  ink: "#2b1d12",
  gold: "#ffd35a",
};

// ---------- thời gian ----------
export type Beat = { id: string; text: string; start: number; dur: number };
export type Cue = { start: number; end: number; text: string };
export type Timeline = { duration: number; beats: Beat[]; cues: Cue[] };

export const makeT = (tl: Timeline) => {
  const beat = (id: string) => {
    const b = tl.beats.find((x) => x.id === id);
    if (!b) throw new Error(`no beat ${id}`);
    return b;
  };
  return {
    start: (id: string, off = 0) => beat(id).start + off,
    end: (id: string, off = 0) => beat(id).start + beat(id).dur + off,
    /** mốc bắt đầu của cụm phụ đề đầu tiên chứa `s` (sau mốc `after`) */
    cue: (s: string, after = 0) => {
      const c = tl.cues.find((x) => x.start >= after - 0.01 && x.text.includes(s));
      if (!c) throw new Error(`no cue "${s}"`);
      return c.start;
    },
  };
};

export const useTime = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

const EASE = Easing.bezier(0.45, 0, 0.2, 1);

/** nội suy theo các mốc thời gian (giây), có easing */
export const kf = (t: number, times: number[], values: number[], ease = EASE) =>
  interpolate(t, times, values, { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

export const fadeWindow = (t: number, a: number, b: number, f = 0.25) =>
  Math.min(kf(t, [a, a + f], [0, 1]), kf(t, [b - f, b], [1, 0]));

/** lò xo bật lên bắt đầu từ mốc `at` (giây) */
export const usePop = (at: number, damping = 12) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - Math.round(at * fps), fps, config: { damping, stiffness: 170, mass: 0.7 } });
};

export const fmt = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

// ---------- camera ----------
export type Cam = { x: number; y: number; s: number };
export const SCREEN_CX = 540;
export const SCREEN_CY = 875;
export const camTransform = (c: Cam) =>
  `translate(${SCREEN_CX}px, ${SCREEN_CY}px) scale(${c.s}) translate(${-c.x}px, ${-c.y}px)`;
export const toScreen = (c: Cam, x: number, y: number) => [
  (x - c.x) * c.s + SCREEN_CX,
  (y - c.y) * c.s + SCREEN_CY,
];
export const lerpCam = (t: number, keys: [number, Cam][]) => {
  const times = keys.map((k) => k[0]);
  return {
    x: kf(t, times, keys.map((k) => k[1].x)),
    y: kf(t, times, keys.map((k) => k[1].y)),
    s: kf(t, times, keys.map((k) => k[1].s)),
  };
};

// ---------- Mercator (khớp tools/geo.py) ----------
const K = 1080 / (114.5 - 101.0);
const R = (K * 180) / Math.PI;
const merc = (lat: number) => R * Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const Y0 = merc(23.4) + 300;
export const latY = (lat: number) => Y0 - merc(lat);

// ---------- nền giấy ----------
export const Paper: React.FC<{ opacity?: number }> = ({ opacity = 0.32 }) => (
  <>
    <img
      src={staticFile("textures/paper.png")}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", mixBlendMode: "multiply", opacity }}
    />
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(30,18,8,0.45) 100%)",
      }}
    />
  </>
);

// ---------- chữ ----------
const outline = (w: number, color: string) => ({
  WebkitTextStroke: `${w}px ${color}`,
  paintOrder: "stroke fill" as const,
});

/** Băng rôn đỏ nhỏ phía trên (tên phần) */
export const Ribbon: React.FC<{ text: string; at: number; until: number; y?: number }> = ({ text, at, until, y = 96 }) => {
  const t = useTime();
  const p = usePop(at, 14);
  const o = fadeWindow(t, at, until, 0.2);
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        opacity: o,
        transform: `scaleX(${0.6 + 0.4 * p})`,
      }}
    >
      <div
        style={{
          background: C.red,
          color: C.cream,
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 27,
          letterSpacing: 4,
          padding: "10px 46px",
          clipPath: "polygon(0 0, 100% 0, 96% 50%, 100% 100%, 0 100%, 4% 50%)",
          boxShadow: "0 4px 0 rgba(0,0,0,0.25)",
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** Số to kiểu serif cổ, có viền đậm */
export const BigText: React.FC<{ text: string; y: number; size?: number; color?: string; opacity?: number; scale?: number }> = ({
  text,
  y,
  size = 124,
  color = C.cream,
  opacity = 1,
  scale = 1,
}) => (
  <div
    style={{
      position: "absolute",
      top: y,
      left: 0,
      right: 0,
      textAlign: "center",
      fontFamily: SERIF,
      fontWeight: 800,
      fontSize: size,
      lineHeight: 1,
      color,
      opacity,
      transform: `scale(${scale})`,
      fontVariantNumeric: "lining-nums",
      ...outline(size / 9, C.ink),
      textShadow: `0 ${size / 18}px 0 rgba(43,29,18,0.55)`,
    }}
  >
    {text}
  </div>
);

export const SmallCaps: React.FC<{ text: string; y: number; opacity?: number; size?: number; color?: string }> = ({
  text,
  y,
  opacity = 1,
  size = 26,
  color = C.cream,
}) => (
  <div
    style={{
      position: "absolute",
      top: y,
      left: 0,
      right: 0,
      textAlign: "center",
      fontFamily: SANS,
      fontWeight: 800,
      fontSize: size,
      letterSpacing: size * 0.22,
      color,
      opacity,
      ...outline(size / 5, C.ink),
    }}
  >
    {text}
  </div>
);

/** Phụ đề: cụm ngắn, số tô vàng, bật nhẹ khi đổi cụm */
export const Captions: React.FC<{ cues: Cue[]; y?: number }> = ({ cues, y = 1408 }) => {
  const t = useTime();
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const cue = cues.find((c) => t >= c.start && t < c.end);
  if (!cue) return null;
  const p = spring({ frame: frame - Math.round(cue.start * fps), fps, config: { damping: 14, stiffness: 260 } });
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        left: 50,
        right: 50,
        textAlign: "center",
        fontFamily: SANS,
        fontWeight: 800,
        fontSize: 64,
        lineHeight: 1.15,
        color: "#fff",
        transform: `scale(${0.88 + 0.12 * p})`,
        ...outline(12, C.ink),
        textShadow: "0 6px 14px rgba(0,0,0,0.45)",
      }}
    >
      {cue.text.split(" ").map((w, i) => (
        <span key={i} style={{ color: /\d/.test(w) ? C.gold : "#fff" }}>
          {(i ? " " : "") + w}
        </span>
      ))}
    </div>
  );
};

/** Nhãn địa danh kiểu thẻ giấy */
export const PlaceLabel: React.FC<{ text: string; x: number; y: number; at: number; until: number; big?: boolean }> = ({
  text,
  x,
  y,
  at,
  until,
  big,
}) => {
  const t = useTime();
  const p = usePop(at);
  const o = fadeWindow(t, at, until, 0.2);
  if (o <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${p})`,
        opacity: o,
        fontFamily: big ? SERIF : SANS,
        fontWeight: big ? 800 : 800,
        fontSize: big ? 58 : 24,
        letterSpacing: big ? 12 : 3,
        whiteSpace: "nowrap",
        ...(big
          ? { color: C.cream, ...outline(9, C.ink), textShadow: "0 5px 0 rgba(43,29,18,0.5)" }
          : {
              color: C.ink,
              background: C.cream,
              padding: "6px 14px",
              border: `3px solid ${C.ink}`,
              borderRadius: 6,
              boxShadow: "0 4px 0 rgba(0,0,0,0.3)",
            }),
      }}
    >
      {text}
    </div>
  );
};

/** Viền trắng + bóng đổ kiểu sticker cho SVG/ảnh */
export const STICKER_FILTER =
  "drop-shadow(5px 0 0 #fff) drop-shadow(-5px 0 0 #fff) drop-shadow(0 5px 0 #fff) drop-shadow(0 -5px 0 #fff) drop-shadow(0 12px 14px rgba(0,0,0,0.4))";
