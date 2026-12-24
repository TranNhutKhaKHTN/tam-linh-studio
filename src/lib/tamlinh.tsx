// Bộ dựng cảnh tâm linh (tông tối, theo series video-tam-linh): trời đêm, làng, rừng, sương, tiêu đề Anton, phụ đề, ma, tà khí.
import React from "react";
import { Audio, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";
import { SANS, Timeline, kf } from "./kit";
import { Svg, pop } from "./scene";

loadFont({ family: "Anton", url: staticFile("fonts/Anton-Regular.ttf"), weight: "400" });
export const ANTON = "Anton, Impact, sans-serif";

export const TC = {
  cream: "#efe8dc",
  red: "#e0141e",
  warm: "#ffb347",
  spirit: "#9fd0ff",
  gold: "#ffd27a",
  black: "#03050a",
};

export const win = (t: number, a: number, b: number, f = 0.35) => Math.min(kf(t, [a - f, a], [0, 1]), kf(t, [b - f, b], [1, 0]));

/** trời đêm: gradient theo hue, sao, trăng, mây trôi, phủ đỏ */
export const NightSky: React.FC<{ t: number; hue: number; red?: number; moon?: boolean }> = ({ t, hue, red = 0, moon = true }) => (
  <Svg>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={`hsl(${hue},45%,5%)`} />
        <stop offset="0.45" stopColor={`hsl(${hue},40%,15%)`} />
        <stop offset="1" stopColor={`hsl(${hue},30%,6%)`} />
      </linearGradient>
      <radialGradient id="moonGlow">
        <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
        <stop offset="0.35" stopColor="#cfe0ff" stopOpacity="0.18" />
        <stop offset="1" stopColor="#9fb8ff" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="moon" cx=".4" cy=".4">
        <stop offset="0" stopColor="#fbfbf5" />
        <stop offset="1" stopColor="#b9bcc4" />
      </radialGradient>
      <filter id="blur"><feGaussianBlur stdDeviation="30" /></filter>
      <filter id="blur8"><feGaussianBlur stdDeviation="8" /></filter>
      <radialGradient id="gh" cx=".5" cy=".3"><stop offset="0" stopColor="#e8f0ff" stopOpacity=".95" /><stop offset="1" stopColor="#9fb4d8" stopOpacity="0.15" /></radialGradient>
      <radialGradient id="warm"><stop offset="0" stopColor="#ffcf6b" stopOpacity="0.9" /><stop offset="1" stopColor="#ff7a00" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#sky)" />
    {Array.from({ length: 40 }, (_, i) => (
      <circle key={i} cx={(i * 137) % 1080} cy={(i * 251) % 900} r={i % 3 ? 1.5 : 2.5} fill="#fff" opacity={0.25 + 0.25 * Math.sin(t * 2 + i)} />
    ))}
    {moon && <circle cx={880} cy={230} r={260} fill="url(#moonGlow)" />}
    {moon && <circle cx={880} cy={230} r={95} fill="url(#moon)" />}
    {[0, 1, 2].map((i) => (
      <ellipse key={i} cx={((t * (18 + i * 9) + i * 400) % 1600) - 260} cy={260 + i * 170} rx={340} ry={55} fill="#a9b8d6" opacity={0.1} filter="url(#blur)" />
    ))}
    {red > 0 && <rect width={1080} height={1920} fill="#5a0006" opacity={red} />}
  </Svg>
);

/** làng đêm: cây, mái nhà, cửa sổ ấm, lối đi */
export const Village: React.FC<{ t: number; opacity: number }> = ({ t, opacity }) => {
  if (opacity <= 0) return null;
  const flick = 0.8 + 0.15 * Math.sin(t * 13) * Math.sin(t * 5.3);
  return (
    <Svg opacity={opacity}>
      <g fill={TC.black}>
        <path d="M0 1180 Q60 1120 130 1150 Q190 1090 260 1140 Q330 1100 400 1150 L1080 1150 L1080 1560 L0 1560Z" opacity={0.85} />
        <ellipse cx={870} cy={1010} rx={260} ry={110} />
        <ellipse cx={760} cy={1060} rx={170} ry={90} />
        <ellipse cx={990} cy={1070} rx={150} ry={100} />
        <path d="M850 1100 L830 1420 L900 1420 L885 1100Z" />
        <path d="M-20 1180 L250 1080 L360 1200 L360 1560 L-20 1560Z" fill="#06080d" />
      </g>
      <circle cx={135} cy={1340} r={140} fill="url(#warm)" opacity={0.35 * flick} />
      <rect x={80} y={1270} width={110} height={140} fill={TC.warm} opacity={0.85 * flick} />
      <rect x={80} y={1270} width={110} height={140} fill="none" stroke="#1a1208" strokeWidth={10} />
      <line x1={135} y1={1270} x2={135} y2={1410} stroke="#1a1208" strokeWidth={7} />
      <path d="M0 1500 Q540 1440 1080 1500 V1920 H0Z" fill="#05060a" />
    </Svg>
  );
};

/** rừng đêm: thân cây đen hai bên, tán che kín */
export const Forest: React.FC<{ t: number; opacity: number }> = ({ t, opacity }) => {
  if (opacity <= 0) return null;
  const trees = [[60, 1.2], [210, 0.9], [330, 0.7], [760, 0.75], [880, 0.95], [1020, 1.25], [470, 0.55], [620, 0.5]];
  return (
    <Svg opacity={opacity}>
      {trees.sort((a, b) => a[1] - b[1]).map(([x, s], i) => {
        const sw = Math.sin(t * 0.8 + i) * 4 * s;
        const shade = s < 0.8 ? "#0a0e16" : TC.black;
        return (
          <g key={i} transform={`translate(${x},${1500}) scale(${s})`} fill={shade}>
            <path d={`M-28 0 L-18 -700 L18 -700 L28 0Z`} />
            <path d={`M-18 -420 L-120 -560 L-110 -570 L-14 -470Z M18 -520 L120 -660 L128 -650 L20 -570Z`} />
            <ellipse cx={sw} cy={-760} rx={200} ry={170} />
            <ellipse cx={-110 + sw} cy={-660} rx={120} ry={100} />
            <ellipse cx={110 + sw} cy={-680} rx={130} ry={110} />
          </g>
        );
      })}
      <path d="M0 1480 Q540 1430 1080 1480 V1920 H0Z" fill="#05060a" />
    </Svg>
  );
};

export const Fog: React.FC<{ t: number }> = ({ t }) => (
  <Svg>
    <ellipse cx={300 + Math.sin(t * 0.4) * 80} cy={1330} rx={600} ry={110} fill="#c8d4ea" opacity={0.1} filter="url(#blur)" />
    <ellipse cx={850 - Math.sin(t * 0.3) * 80} cy={1400} rx={500} ry={100} fill="#c8d4ea" opacity={0.09} filter="url(#blur)" />
    <defs>
      <radialGradient id="vig" cx=".5" cy=".5" r=".75"><stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".85" /></radialGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#vig)" />
  </Svg>
);

// ---------- hình ----------
export const PERSON_D =
  "M-40,-475 Q0,-492 40,-475 L95,-445 Q122,-425 126,-385 L142,-205 Q144,-182 124,-180 L110,-182 L96,-360 L82,-360 L88,-205 L82,0 L18,0 L8,-200 L-8,-200 L-18,0 L-82,0 L-88,-205 L-82,-360 L-96,-360 L-110,-182 L-124,-180 Q-144,-182 -142,-205 L-126,-385 Q-122,-425 -95,-445Z";

export const Person: React.FC<{ x: number; y: number; s: number; fill?: string; rot?: number; rim?: boolean }> = ({ x, y, s, fill = TC.black, rot = 0, rim }) => (
  <g transform={`translate(${x},${y}) scale(${s}) rotate(${rot})`}>
    <circle cx={0} cy={-545} r={58} fill={fill} />
    <path d={PERSON_D} fill={fill} />
    {rim && <circle cx={0} cy={-545} r={58} fill="none" stroke={TC.spirit} strokeWidth={3 / Math.max(s, 0.3)} opacity={0.5} />}
    {rim && <path d={PERSON_D} fill="none" stroke={TC.spirit} strokeWidth={3 / Math.max(s, 0.3)} opacity={0.35} />}
  </g>
);

const GHOST_D = "M-22 -270 Q0 -300 22 -270 L34 -210 Q60 -170 62 0 Q30 -20 0 5 Q-30 -20 -62 0 Q-60 -170 -34 -210Z";
export const Ghost: React.FC<{ x: number; y: number; s: number; o: number; t: number; arm?: boolean }> = ({ x, y, s, o, t, arm }) => {
  if (o <= 0) return null;
  return (
    <g transform={`translate(${x},${y + Math.sin(t * 2) * 10}) scale(${s})`} opacity={o}>
      <ellipse cx={0} cy={-130} rx={110} ry={200} fill="#cfe0ff" opacity={0.12} filter="url(#blur8)" />
      {arm && <path d="M-40 -170 Q-110 -150 -150 -120" stroke="#c9d6ee" strokeWidth={14} strokeLinecap="round" fill="none" opacity={0.7} />}
      <path d={GHOST_D} fill="url(#gh)" />
      <path d="M-24 -275 Q0 -310 24 -275 L28 -140 Q0 -170 -28 -140Z" fill="#0a0c12" opacity={0.75} />
    </g>
  );
};

export const Wisp: React.FC<{ x: number; y: number; s: number; o: number; t: number; seed: number }> = ({ x, y, s, o, t, seed }) => {
  if (o <= 0) return null;
  const w = Math.sin(t * 3 + seed) * 8;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
      <path d={`M-50 40 Q-70 -30 -30 -70 Q0 -100 30 -70 Q70 -30 50 40 Q${30 + w} 20 20 60 Q0 30 -20 60 Q${-30 - w} 20 -50 40Z`} fill="#0b0b10" />
      <ellipse cx={-16} cy={-30} rx={9} ry={6} fill="#ff3b30" />
      <ellipse cx={16} cy={-30} rx={9} ry={6} fill="#ff3b30" />
      <ellipse cx={0} cy={-30} rx={45} ry={20} fill="#ff3b30" opacity={0.15} filter="url(#blur8)" />
    </g>
  );
};

/** khung tròn có biểu tượng (dùng cho danh sách nguyên nhân/lời khuyên) */
export const IconBadge: React.FC<{ t: number; at: number; x: number; y: number; label: string; color?: string; children: React.ReactNode; until?: number }> = ({ t, at, x, y, label, color = TC.gold, children, until = 1e9 }) => {
  if (t < at || t > until) return null;
  const p = pop(t, at) * kf(t, [until - 0.25, until], [1, 0]);
  return (
    <div style={{ position: "absolute", left: x - 150, top: y - 70, width: 300, textAlign: "center", transform: `scale(${p})` }}>
      <svg width={150} height={130} viewBox="-60 -55 120 110" style={{ display: "block", margin: "0 auto", overflow: "visible" }}>
        <circle r={52} fill="#120e08" stroke={color} strokeWidth={5} />
        <g fill={color} stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">{children}</g>
      </svg>
      <div style={{ fontFamily: ANTON, fontSize: 50, color, textShadow: "0 4px 0 #000, 0 0 20px rgba(0,0,0,.9)" }}>{label}</div>
    </div>
  );
};

// ---------- chữ ----------
export type Line = { s: string; red?: boolean; size?: number };
export const Title: React.FC<{ t: number; lines: Line[]; at: number; until: number; top?: number; force?: boolean }> = ({ t, lines, at, until, top = 120, force }) => {
  if (!force && (t < at || t > until)) return null;
  const p = force ? 1 : pop(t, at);
  const o = force ? 1 : kf(t, [until - 0.25, until], [1, 0]);
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, textAlign: "center", fontFamily: ANTON, lineHeight: 1.04, opacity: o, transform: `scale(${0.85 + 0.15 * p})` }}>
      {lines.map((l, i) => (
        <div
          key={i}
          style={{
            fontSize: l.size ?? (l.red ? 150 : 96),
            color: l.red ? TC.red : TC.cream,
            transform: l.red ? "skew(-8deg)" : undefined,
            textShadow: l.red ? "0 6px 0 #2a0003, 0 0 40px rgba(255,0,0,.45), 0 0 4px #000" : "0 6px 0 #000, 0 0 30px rgba(0,0,0,.9)",
            margin: l.red ? "4px 0" : 0,
          }}
        >
          {l.s}
        </div>
      ))}
    </div>
  );
};

export const Tag: React.FC<{ t: number; at: number; x: number; y: number; text: string; color?: string; size?: number; until?: number }> = ({ t, at, x, y, text, color = TC.cream, size = 64, until = 1e9 }) => {
  if (t < at || t > until) return null;
  const p = pop(t, at);
  return (
    <div style={{ position: "absolute", left: x - 450, width: 900, top: y - size * 0.6, textAlign: "center", fontFamily: ANTON, fontSize: size, color, whiteSpace: "pre-line", lineHeight: 1.05, transform: `scale(${p})`, opacity: kf(t, [until - 0.25, until], [1, 0]), textShadow: "0 5px 0 #000, 0 0 24px rgba(0,0,0,.95)" }}>
      {text}
    </div>
  );
};

export const DarkCaptions: React.FC<{ t: number; tl: Timeline }> = ({ t, tl }) => {
  const cue = tl.cues.find((c) => t >= c.start && t < c.end);
  if (!cue) return null;
  const p = pop(t, cue.start);
  return (
    <div style={{ position: "absolute", top: 1420, left: 60, right: 60, textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: 58, lineHeight: 1.18, color: "#fff", transform: `scale(${0.9 + 0.1 * Math.min(p, 1)})`, WebkitTextStroke: "10px #000", paintOrder: "stroke fill", textShadow: "0 4px 18px rgba(0,0,0,.9)" }}>
      {cue.text.split(" ").map((w, i) => (
        <span key={i} style={{ color: /\d/.test(w) ? "#ffd35a" : "#fff" }}>{(i ? " " : "") + w}</span>
      ))}
    </div>
  );
};

export const DarkSources: React.FC<{ t: number; at: number; text: string }> = ({ t, at, text }) => (
  <div style={{ position: "absolute", top: 1590, left: 60, right: 60, textAlign: "center", fontFamily: SANS, fontWeight: 600, fontSize: 19, color: TC.cream, opacity: 0.75 * kf(t, [at, at + 0.4], [0, 1]), textShadow: "0 2px 4px #000" }}>
    Nguồn: {text}
  </div>
);

/** giọng + nhạc nền của series */
export const TamLinhAudio: React.FC<{ slug: string }> = ({ slug }) => (
  <>
    <Audio src={staticFile(`${slug}/voice.wav`)} />
    <Audio src={staticFile(`${slug}/music.mp3`)} volume={0.13} loop />
  </>
);

/** bát nhang 3 nén, đầu đỏ, khói bay (gốc tại đáy bát) */
export const Incense: React.FC<{ x: number; y: number; s: number; t: number; o?: number }> = ({ x, y, s, t, o = 1 }) => {
  if (o <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
      {[-24, 0, 24].map((dx, i) => {
        const tipX = dx * 1.6, tipY = -190;
        return (
          <g key={i}>
            <line x1={dx * 0.4} y1={-40} x2={tipX} y2={tipY} stroke="#c9a46a" strokeWidth={6} />
            <circle cx={tipX} cy={tipY} r={7} fill="#ff4a1c" />
            <circle cx={tipX} cy={tipY} r={20} fill="#ff4a1c" opacity={0.3 + 0.15 * Math.sin(t * 6 + i)} filter="url(#blur8)" />
            {[0, 1, 2].map((k) => {
              const u = (t * 0.35 + k / 3 + i * 0.17) % 1;
              return <circle key={k} cx={tipX + Math.sin(u * 7 + i) * 22 * u} cy={tipY - 20 - u * 220} r={10 + u * 26} fill="#d9dde6" opacity={(1 - u) * 0.18} />;
            })}
          </g>
        );
      })}
      <path d="M-70 -50 L70 -50 L55 0 L-55 0Z" fill="#6b4a2b" stroke="#2b1a0c" strokeWidth={5} />
      <rect x={-78} y={-62} width={156} height={16} rx={6} fill="#8a6136" />
    </g>
  );
};

/** bàn tay trắng bệch vươn lên (gốc tại cổ tay) */
export const PaleHand: React.FC<{ x: number; y: number; s: number; o: number; rot?: number }> = ({ x, y, s, o, rot = 0 }) => {
  if (o <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={o}>
      <ellipse cx={0} cy={-80} rx={70} ry={90} fill="#bfe6d8" opacity={0.15} filter="url(#blur8)" />
      <path d="M-22 60 L-26 -40 L-40 -110 Q-42 -122 -32 -122 Q-24 -122 -22 -110 L-14 -60 L-14 -140 Q-14 -152 -4 -152 Q6 -152 6 -140 L8 -64 L14 -146 Q16 -158 26 -156 Q36 -154 34 -142 L28 -60 L40 -122 Q44 -132 52 -128 Q60 -124 56 -112 L40 -30 L52 -46 Q62 -56 70 -48 Q76 -40 66 -28 L30 20 L26 60Z" fill="#cfe7df" stroke="#5f8f86" strokeWidth={3} />
    </g>
  );
};
