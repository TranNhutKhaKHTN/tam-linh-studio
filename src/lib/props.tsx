// Đạo cụ gốc của series (trích từ motion-video/src/lib/tamlinhStory.tsx).
import React from "react";
import { kf } from "./kit";
import { idle } from "./scene";
import { ANTON, Ghost, Incense, Person, TC, Wisp } from "./tamlinh";

export type TP = {
  k: string; x?: number; y?: number; s?: number; x2?: number; y2?: number;
  at?: number; off?: number; v?: number; v2?: number; c?: string; label?: string; icon?: string; flip?: boolean;
};
export type Ctx = { t: number; A: number; E: number; vis: number; k: number; p: number };

// ---------- nền phụ ----------
export const DimRoom: React.FC = () => (
  <g>
    <path d="M0 0 H1080 V1920 H0Z M700 430 H1000 V820 H700Z" fillRule="evenodd" fill="#0b0d14" />
    <rect x={700} y={430} width={300} height={390} fill="none" stroke="#1b1f2a" strokeWidth={18} />
    <line x1={850} y1={430} x2={850} y2={820} stroke="#1b1f2a" strokeWidth={12} />
    <line x1={700} y1={625} x2={1000} y2={625} stroke="#1b1f2a" strokeWidth={12} />
    <path d="M700 820 L520 1400 L1080 1400 L1000 820Z" fill="#9fb8ff" opacity={0.05} />
    <rect x={0} y={1340} width={1080} height={600} fill="#07080c" />
  </g>
);
export const Field: React.FC = () => (
  <g fill={TC.black}>
    <path d="M0 1220 Q200 1150 420 1200 Q650 1140 860 1190 Q980 1170 1080 1200 V1920 H0Z" fill="#070a10" />
    <path d="M0 1330 Q540 1290 1080 1330 V1920 H0Z" />
    <ellipse cx={120} cy={1150} rx={140} ry={90} />
    <rect x={110} y={1150} width={22} height={120} />
    <ellipse cx={980} cy={1130} rx={120} ry={80} />
    <rect x={970} y={1130} width={20} height={120} />
  </g>
);

// ---------- huy hiệu biểu tượng (SVG) ----------
const ICONS: Record<string, (c: string) => React.ReactNode> = {
  sandal: (c) => <><ellipse cx={-14} cy={0} rx={16} ry={34} fill={c} /><ellipse cx={16} cy={4} rx={16} ry={34} fill={c} /><path d="M-26 -14 Q-14 -2 -2 -14 M4 -10 Q16 2 28 -10" stroke="#120e08" strokeWidth={5} fill="none" /></>,
  dryer: (c) => <><circle cx={-6} cy={-6} r={24} fill={c} /><rect x={-14} y={10} width={16} height={32} rx={4} fill={c} /><path d="M22 -14 h20 M22 -2 h24 M22 10 h18" stroke={c} strokeWidth={5} /></>,
  thorn: (c) => <path d="M-36 30 L-24 -10 L-12 30 L0 -34 L12 30 L24 -10 L36 30Z" fill={c} />,
  snake: (c) => <path d="M-36 20 Q-18 -10 0 14 Q18 38 30 4 Q36 -10 28 -22" stroke={c} strokeWidth={10} fill="none" strokeLinecap="round" />,
  shirt: (c) => <path d="M-30 -30 L-12 -36 Q0 -26 12 -36 L30 -30 L42 -10 L28 -2 L26 36 L-26 36 L-28 -2 L-42 -10Z" fill={c} stroke="#888" strokeWidth={2} />,
  eye: (c) => <><path d="M-40 0 Q0 -34 40 0 Q0 34 -40 0Z" fill={c} /><circle r={12} fill="#120e08" /></>,
  heart: (c) => <path d="M0 34 Q-40 6 -38 -14 Q-36 -36 -14 -34 Q-2 -32 0 -18 Q2 -32 14 -34 Q36 -36 38 -14 Q40 6 0 34Z" fill={c} />,
  rice: (c) => <><path d="M-34 -6 L34 -6 Q32 30 0 34 Q-32 30 -34 -6Z" fill={c} /><ellipse cx={0} cy={-8} rx={34} ry={12} fill="#fff" /></>,
  incense: (c) => <><path d="M-24 10 L24 10 L18 34 L-18 34Z" fill={c} /><path d="M-8 10 L-12 -34 M0 10 L0 -38 M8 10 L12 -34" stroke={c} strokeWidth={4} /></>,
  tree: (c) => <><path d="M0 -40 Q-36 -10 -20 6 Q-40 20 0 24 Q40 20 20 6 Q36 -10 0 -40Z" fill={c} /><rect x={-5} y={20} width={10} height={18} fill={c} /></>,
  x: () => null,
};
const Badge: React.FC<{ x: number; y: number; s: number; icon: string; c: string; label?: string; cross?: boolean }> = ({ x, y, s, icon, c, label, cross }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <circle r={58} fill="#120e08" stroke={TC.gold} strokeWidth={5} />
    {(ICONS[icon] ?? ICONS.x)(c)}
    {cross && <line x1={-44} y1={44} x2={44} y2={-44} stroke={TC.red} strokeWidth={9} strokeLinecap="round" />}
    {label && <text y={112} textAnchor="middle" fontFamily={ANTON} fontSize={46} fill={TC.gold} stroke="#000" strokeWidth={7} paintOrder="stroke">{label}</text>}
  </g>
);

// ---------- đạo cụ ----------
const Flame: React.FC<{ x: number; y: number; s: number; t: number; c?: string }> = ({ x, y, s, t, c = TC.warm }) => {
  const f = 1 + 0.12 * Math.sin(t * 9);
  return (
    <g transform={`translate(${x},${y}) scale(${s * f})`}>
      <circle r={34} fill={c} opacity={0.3} filter="url(#blur8)" />
      <path d="M0 -26 Q16 -6 12 10 Q8 22 0 22 Q-8 22 -12 10 Q-16 -6 0 -26Z" fill={c} />
      <path d="M0 -8 Q6 2 4 10 Q0 16 -4 10 Q-6 2 0 -8Z" fill="#fff" opacity={0.8} />
    </g>
  );
};

const STAR_PTS = Array.from({ length: 70 }, (_, i) => [(i * 157 + 40) % 1040 + 20, (i * 263) % 760 + 380]);

export const renderProp = (p: TP, c: Ctx, key: number): React.ReactNode => {
  const { t, vis, k } = c;
  if (vis <= 0) return null;
  const s = p.s ?? 1;
  const x = p.x2 !== undefined ? (p.x ?? 540) + (p.x2 - (p.x ?? 540)) * k : p.x ?? 540;
  const y = p.y2 !== undefined ? (p.y ?? 1340) + (p.y2 - (p.y ?? 1340)) * k : p.y ?? 1340;
  const v = p.v2 !== undefined ? (p.v ?? 0) + (p.v2 - (p.v ?? 0)) * k : p.v ?? 0;
  const moving = p.x2 !== undefined && k > 0 && k < 1;
  const flip = p.flip ? -1 : 1;
  const P = (inner: React.ReactNode) => <g key={key} opacity={vis}>{inner}</g>;
  switch (p.k) {
    case "ghost":
      return P(<Ghost x={x} y={y} s={s} o={0.85} t={t + key} />);
    case "wisps":
      return P(<>{Array.from({ length: p.v ?? 3 }, (_, i) => <Wisp key={i} x={x + (i - ((p.v ?? 3) - 1) / 2) * 260 + idle(t, i, 14)} y={y + (i % 2) * 80 + idle(t, i + 4, 10)} s={s} o={1} t={t} seed={i} />)}</>);
    case "person":
    case "kid": {
      const sc = p.k === "kid" ? s * 0.3 : s * 0.48;
      return P(
        <g>
          {p.c && <ellipse cx={x} cy={y - 280 * sc} rx={160 * sc} ry={330 * sc} fill={p.c} opacity={0.25} filter="url(#blur8)" />}
          <Person x={x} y={y} s={sc} rot={moving ? Math.sin(t * 8) * 3 : idle(t, key, 1.5)} rim={!p.c} fill={p.c ?? TC.black} />
        </g>,
      );
    }
    case "oldwoman": {
      const sc = s * 0.46;
      return P(
        <g>
          <Person x={x} y={y} s={sc} rim />
          <circle cx={x} cy={y - 610 * sc} r={34 * sc} fill={TC.black} stroke={TC.spirit} strokeWidth={2} opacity={0.95} />
          <line x1={x + 150 * sc * flip} y1={y - 200 * sc} x2={x + 190 * sc * flip} y2={y} stroke="#6b4a2b" strokeWidth={10 * sc + 3} />
        </g>,
      );
    }
    case "woman": {
      // tóc ướt xõa dài, nhỏ giọt
      const sc = s * 0.5;
      return P(
        <g>
          <g transform={`translate(${x},${y}) scale(${sc})`}>
            <path d="M-75 -560 Q-90 -400 -110 -220 Q-60 -240 0 -230 Q60 -240 110 -220 Q90 -400 75 -560 Q0 -640 -75 -560Z" fill="#05060a" />
          </g>
          <Person x={x} y={y} s={sc} rim />
          <g transform={`translate(${x},${y}) scale(${sc})`}>
            <path d="M-62 -590 Q0 -640 62 -590 Q70 -520 60 -470 L-60 -470 Q-70 -520 -62 -590Z" fill="#05060a" />
          </g>
          {v > 0 && [0, 1, 2, 3].map((i) => {
            const u = (t * 0.9 + i / 4) % 1;
            return <ellipse key={i} cx={x + (i - 1.5) * 60 * sc} cy={y - 220 * sc + u * 160} rx={5} ry={9} fill="#9fd0ff" opacity={(1 - u) * v} />;
          })}
        </g>,
      );
    }
    case "pointkid": {
      const sc = s * 0.32;
      const hx = x + 120 * sc, hy = y - 420 * sc;
      return P(
        <g>
          <Person x={x} y={y} s={sc} rim />
          <line x1={hx} y1={hy} x2={hx + 120 * sc + 60} y2={hy - 200 * sc - 90} stroke={TC.black} strokeWidth={36 * sc + 6} strokeLinecap="round" />
          <line x1={hx} y1={hy} x2={hx + 120 * sc + 60} y2={hy - 200 * sc - 90} stroke={TC.spirit} strokeWidth={2} opacity={0.4} />
        </g>,
      );
    }
    case "lyingkid":
      return P(
        <g>
          <rect x={x - 230 * s} y={y - 10} width={460 * s} height={26} rx={8} fill="#3a2f22" />
          <g transform={`translate(${x},${y}) rotate(-90)`}><Person x={0} y={-150 * s} s={0.3 * s} rim /></g>
          <line x1={x - 40 * s} y1={y - 30} x2={x + 10 * s} y2={y - 190 * s} stroke={TC.black} strokeWidth={14} strokeLinecap="round" />
        </g>,
      );
    case "family":
      return P(
        <g>
          {[[-200, 0.48], [0, 0.44], [180, 0.3]].map(([dx, sc], i) => <Person key={i} x={x + dx * s} y={y} s={sc * s} rim fill="#0a0806" />)}
          <ellipse cx={x} cy={y - 200} rx={420 * s} ry={260} fill={TC.warm} opacity={0.08} filter="url(#blur)" />
        </g>,
      );
    case "moonbig":
      return P(
        <g transform={`translate(${x},${y}) scale(${s})`}>
          <circle r={420} fill="#cfe0ff" opacity={0.15} filter="url(#blur)" />
          <circle r={280} fill="#eef1f6" />
          <circle cx={-90} cy={-60} r={50} fill="#d9dde6" />
          <circle cx={100} cy={80} r={36} fill="#d9dde6" />
          {/* cây đa & chú Cuội */}
          <g fill="#aab2c0" opacity={0.85}>
            <rect x={20} y={30} width={22} height={110} />
            <ellipse cx={30} cy={10} rx={95} ry={70} />
            <circle cx={-50} cy={120} r={16} />
            <path d="M-70 140 Q-50 100 -30 140Z" />
          </g>
        </g>,
      );
    case "beam": {
      const x2 = p.x2 ?? 540, y2 = p.y2 ?? 1300;
      return P(
        <g>
          <path d={`M${x - 60} ${y} L${x + 60} ${y} L${x2 + 160} ${y2} L${x2 - 160} ${y2}Z`} fill="#dfe8ff" opacity={0.14} />
          {[0, 1, 2].map((i) => {
            const u = (t * 0.25 + i / 3) % 1;
            return <Wisp key={i} x={x + (x2 - x) * u + idle(t, i, 20)} y={y + (y2 - y) * u} s={0.6 + 0.4 * u} o={Math.min(1, u * 4) * (1 - u * 0.3)} t={t} seed={i} />;
          })}
        </g>,
      );
    }
    case "flame":
      return P(<Flame x={x} y={y} s={s * (v || 1)} t={t} c={p.c} />);
    case "incense":
      return P(v >= 1 ? (
        <g transform={`translate(${x},${y}) scale(${s})`}>
          <path d="M-70 -50 L70 -50 L55 0 L-55 0Z" fill="#6b4a2b" stroke="#2b1a0c" strokeWidth={5} />
          <rect x={-78} y={-62} width={156} height={16} rx={6} fill="#8a6136" />
          {[-24, 0, 24].map((dx, i) => <line key={i} x1={dx * 0.4} y1={-60} x2={dx * 0.6} y2={-90} stroke="#c9a46a" strokeWidth={6} />)}
        </g>
      ) : <Incense x={x} y={y} s={s} t={t} />);
    case "altar": {
      const burnt = v >= 1;
      return P(
        <g transform={`translate(${x},${y}) scale(${s})`}>
          {/* ảnh thờ trên tường */}
          {[-150, 150].map((dx, i) => (
            <g key={i}><rect x={dx - 60} y={-470} width={120} height={150} fill="#2a1d10" stroke="#8a6136" strokeWidth={8} /><circle cx={dx} cy={-410} r={26} fill="#4a3a2a" /><path d={`M${dx - 40} -330 Q${dx} -380 ${dx + 40} -330Z`} fill="#4a3a2a" /></g>
          ))}
          <rect x={-300} y={0} width={600} height={30} fill="#5a2a14" />
          <rect x={-280} y={30} width={560} height={320} fill="#3a1a0c" />
          <rect x={-280} y={30} width={560} height={24} fill="#7a3a18" />
          {/* nến */}
          {[-250, 250].map((dx, i) => <g key={i}><rect x={dx - 10} y={-80} width={20} height={80} fill="#c0202a" /><Flame x={dx} y={-96} s={0.6} t={t + i} /></g>)}
          {/* mâm cỗ */}
          <ellipse cx={-90} cy={-6} rx={120} ry={22} fill="#b08a4a" />
          <ellipse cx={-90} cy={-40} rx={70} ry={42} fill="#d79a3a" />
          <path d="M-40 -70 q20 -30 34 -6" stroke="#d79a3a" strokeWidth={12} fill="none" />
          <ellipse cx={110} cy={-6} rx={90} ry={18} fill="#b08a4a" />
          {[[0, 0], [-1, 0], [1, 0], [-0.5, 1], [0.5, 1], [0, 2]].map(([cx, r], i) => <circle key={i} cx={110 + cx * 40} cy={-30 - r * 34} r={20} fill={["#e8442a", "#f4c430", "#7ac043", "#e8442a", "#f4c430", "#e8442a"][i]} />)}
          <g transform="translate(0,-4)">{burnt ? (
            <g><path d="M-50 -40 L50 -40 L40 0 L-40 0Z" fill="#6b4a2b" />{[-16, 0, 16].map((dx, i) => <line key={i} x1={dx} y1={-40} x2={dx} y2={-64} stroke="#c9a46a" strokeWidth={5} />)}</g>
          ) : <Incense x={0} y={0} s={0.7} t={t} />}</g>
        </g>,
      );
    }
    case "hand": {
      // tay đứa trẻ thò ra bốc đồ
      const reach = kf(c.t, [c.A, c.A + 0.8], [0, 1]);
      const hx = x - 260 + 260 * reach;
      return P(
        <g>
          <path d={`M-20 ${y + 10} L${hx - 30} ${y - 6} L${hx - 30} ${y + 26} L-20 ${y + 40}Z`} fill="#c9a88a" />
          <ellipse cx={hx} cy={y + 10} rx={36} ry={24} fill="#d6b394" />
        </g>,
      );
    }
    case "swirl":
      return P(
        <g transform={`translate(${x},${y}) rotate(${t * 200}) scale(${s})`}>
          <path d="M0 0 m-6 0 a6 6 0 1 1 12 0 a14 14 0 1 1 -28 0 a22 22 0 1 1 44 0 a30 30 0 1 1 -60 0" stroke="#ff4a4a" strokeWidth={6} fill="none" />
        </g>,
      );
    case "feet":
      return P(
        <g transform={`translate(${x},${y}) scale(${s})`}>
          {[-90, 90].map((dx, i) => {
            const lift = Math.max(0, Math.sin(t * 3 + i * Math.PI)) * 30;
            return (
              <g key={i} transform={`translate(${dx},${-lift}) scale(${i ? -1 : 1},1)`}>
                <path d="M-40 60 Q-60 -40 -30 -110 Q0 -150 30 -110 Q55 -50 40 60 Q0 90 -40 60Z" fill="#c9a88a" />
                {[-28, -12, 4, 18, 30].map((fx, j) => <ellipse key={j} cx={fx} cy={-138 + Math.abs(j - 1) * 5} rx={9 - j * 0.6} ry={12} fill="#d6b394" />)}
              </g>
            );
          })}
          {v > 0 && [0, 1, 2, 3, 4, 5].map((i) => {
            const u = (t * 0.5 + i / 6) % 1;
            return <path key={i} d={`M${(i - 2.5) * 70} ${140 - u * 160} l0 -40 m-12 14 l12 -14 l12 14`} stroke="#8f7cff" strokeWidth={6} fill="none" opacity={(1 - u) * v} />;
          })}
          <rect x={-260} y={70} width={520} height={14} fill="#0a0c12" />
        </g>,
      );
    case "mist":
      return P(<g>{Array.from({ length: 9 }, (_, i) => {
        const u = (t * 0.3 + i / 9) % 1;
        return <ellipse key={i} cx={(i * 131) % 1080} cy={y - u * 380} rx={70 + u * 60} ry={110} fill={p.c ?? "#7f6fd0"} opacity={(1 - u) * 0.2} filter="url(#blur8)" />;
      })}</g>);
    case "graves":
      return P(
        <g>{[-300, 0, 300].map((dx, i) => (
          <g key={i} transform={`translate(${x + dx * s},${y}) scale(${s * (i === 1 ? 1.1 : 0.9)})`}>
            <ellipse cx={0} cy={0} rx={150} ry={60} fill="#0d0f15" />
            <path d="M-50 -10 L-50 -170 Q0 -210 50 -170 L50 -10Z" fill="#2a2e38" stroke="#5a6070" strokeWidth={4} />
            <line x1={-24} y1={-120} x2={24} y2={-120} stroke="#5a6070" strokeWidth={5} />
            <line x1={-24} y1={-90} x2={24} y2={-90} stroke="#5a6070" strokeWidth={5} />
          </g>
        ))}</g>,
      );
    case "funeral":
      return P(
        <g transform={`translate(${x},${y}) scale(${s})`}>
          {[-330, -200, 200, 330].map((dx, i) => <rect key={i} x={dx - 22} y={-620 + idle(t, i, 4)} width={44} height={420} fill="#e8ecf3" opacity={0.85} />)}
          <rect x={-90} y={-560} width={180} height={220} fill="#2a1d10" stroke="#8a6136" strokeWidth={8} />
          <circle cx={0} cy={-470} r={40} fill="#4a3a2a" />
          <path d="M-56 -350 Q0 -420 56 -350Z" fill="#4a3a2a" />
          <path d="M-300 -150 L300 -150 L330 -40 L-330 -40Z" fill="#3a2414" stroke="#1a0e06" strokeWidth={6} />
          <path d="M-320 -170 Q0 -230 320 -170 L300 -150 L-300 -150Z" fill="#4a2e18" />
          <rect x={-260} y={-40} width={20} height={80} fill="#1a0e06" />
          <rect x={240} y={-40} width={20} height={80} fill="#1a0e06" />
          {[-150, 150].map((dx, i) => <g key={i}><rect x={dx - 10} y={-250} width={20} height={70} fill="#e8ecf3" /><Flame x={dx} y={-266} s={0.55} t={t + i} /></g>)}
        </g>,
      );
    case "mourners":
      return P(<g>{[-330, -110, 110, 330].map((dx, i) => <Person key={i} x={x + dx * s} y={y} s={0.42 * s} fill="#0c0d12" rim />)}</g>);
    case "stars":
      return P(<g>{STAR_PTS.map(([sx, sy], i) => <circle key={i} cx={sx} cy={sy - 200} r={i % 4 ? 3 : 5} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 1.7 + i))} />)}</g>);
    case "countstars": {
      const n = Math.floor(kf(t, [c.A, c.E], [0, 14]));
      return P(<g>{STAR_PTS.slice(0, n).map(([sx, sy], i) => <g key={i}><circle cx={sx} cy={sy - 200} r={16} fill="none" stroke={TC.gold} strokeWidth={3} /><text x={sx + 18} y={sy - 214} fontFamily={ANTON} fontSize={30} fill={TC.gold} stroke="#000" strokeWidth={5} paintOrder="stroke">{i + 1}</text></g>)}</g>);
    }
    case "starlines":
      return P(<g>{STAR_PTS.slice(0, 6).map(([sx, sy], i) => {
        const gx = 140 + i * 160;
        return <g key={i}><line x1={sx} y1={sy - 200} x2={gx} y2={y - 150} stroke={TC.gold} strokeWidth={2} strokeDasharray="8 8" opacity={0.6} /><Person x={gx} y={y} s={0.2} rim /></g>;
      })}</g>);
    case "redstar": {
      const pu = 1 + 0.2 * Math.sin(t * 6);
      return P(
        <g transform={`translate(${x},${y}) scale(${s * pu})`}>
          <circle r={70} fill="#ff2a2a" opacity={0.35} filter="url(#blur8)" />
          <path d="M0 -40 L10 -10 L40 0 L10 10 L0 40 L-10 10 L-40 0 L-10 -10Z" fill="#ff4a3a" />
        </g>,
      );
    }
    case "house":
      return P(
        <g transform={`translate(${x},${y}) scale(${s})`}>
          <rect x={-220} y={-300} width={440} height={300} fill="#0a0c12" />
          <path d="M-260 -290 L0 -460 L260 -290Z" fill="#06080c" />
          <rect x={-60} y={-200} width={120} height={200} fill={TC.warm} opacity={0.85 * (1 - v * 0.75)} />
          <rect x={-180} y={-220} width={80} height={80} fill={TC.warm} opacity={0.75 * (1 - v * 0.75)} />
          <rect x={100} y={-220} width={80} height={80} fill={TC.warm} opacity={0.75 * (1 - v * 0.75)} />
        </g>,
      );
    case "areca":
      return P(
        <g transform={`translate(${x},${y}) scale(${s})`} fill="#0a0c12">
          <rect x={-10} y={-640} width={20} height={640} />
          {[-60, -25, 15, 50, 80].map((a, i) => <path key={i} d="M0 -640 q60 -40 150 10 q-80 -20 -150 -4Z" transform={`rotate(${a + idle(t, i, 3)} 0 -640)`} />)}
        </g>,
      );
    case "banana": {
      const tattered = v >= 1;
      return P(
        <g transform={`translate(${x},${y}) scale(${s})`}>
          <path d="M-26 0 L-18 -360 L18 -360 L26 0Z" fill="#0c1a10" />
          {[-70, -30, 20, 60, 100, -110].map((a, i) => {
            const sway = Math.sin(t * (tattered ? 2.4 : 1) + i) * (tattered ? 14 : 4);
            return (
              <g key={i} transform={`rotate(${a + sway} 0 -360)`}>
                <path d="M0 -360 Q120 -420 300 -380 Q140 -340 0 -360Z" fill="#0f2416" stroke="#1d3a26" strokeWidth={3} />
                {tattered && [80, 140, 200, 250].map((lx, j) => <line key={j} x1={lx} y1={-395 + j * 4} x2={lx + 14} y2={-360} stroke="#05070c" strokeWidth={6} />)}
              </g>
            );
          })}
        </g>,
      );
    }
    case "ricebin": {
      const lvl = Math.max(0, Math.min(1, v));
      const scrape = p.c === "scrape";
      return P(
        <g transform={`translate(${x},${y}) scale(${s})`}>
          <ellipse cx={0} cy={-200} rx={330} ry={240} fill={TC.warm} opacity={0.06 + 0.1 * lvl} filter="url(#blur)" />
          <path d="M-170 -360 L170 -360 L150 0 L-150 0Z" fill="#3a2a1a" stroke="#1a1006" strokeWidth={8} />
          <clipPath id={`bin${key}`}><path d="M-166 -356 L166 -356 L148 -4 L-148 -4Z" /></clipPath>
          <g clipPath={`url(#bin${key})`}>
            <rect x={-200} y={-360 * lvl - 4} width={400} height={400} fill="#efe6cf" />
            <ellipse cx={0} cy={-360 * lvl - 4} rx={170} ry={22} fill="#fffaf0" />
          </g>
          {[-250, -120, 0].map((yy, i) => <line key={i} x1={-166 + (yy + 360) * 0.04} y1={yy - 100} x2={166 - (yy + 360) * 0.04} y2={yy - 100} stroke="#1a1006" strokeWidth={6} />)}
          <ellipse cx={0} cy={-360} rx={172} ry={24} fill="none" stroke="#1a1006" strokeWidth={8} />
          {scrape && (
            <g>
              <g transform={`translate(${Math.sin(t * 10) * 30},${-30}) rotate(${Math.sin(t * 10) * 10})`}><rect x={-34} y={-60} width={68} height={60} rx={6} fill="#9aa2ad" stroke="#4a5058" strokeWidth={4} /></g>
              {[0, 1, 2].map((i) => <path key={i} d={`M${200 + i * 26} ${-100 - i * 20} l30 -14 M${-200 - i * 26} ${-100 - i * 20} l-30 -14`} stroke={TC.red} strokeWidth={7} opacity={0.5 + 0.5 * Math.sin(t * 14 + i)} />)}
            </g>
          )}
        </g>,
      );
    }
    case "pour":
      return P(<g>{Array.from({ length: 24 }, (_, i) => {
        const u = (t * 1.6 + i / 24) % 1;
        return <ellipse key={i} cx={x + Math.sin(i * 7) * 30} cy={y + u * (p.v ?? 300)} rx={4} ry={7} fill="#fffaf0" opacity={0.9} />;
      })}</g>);
    case "coinman":
      return P(
        <g transform={`translate(${x},${y}) scale(${s})`}>
          {[-1, 1].map((d, i) => <line key={i} x1={d * 30} y1={60} x2={d * 30 + Math.sin(t * 10 + i * Math.PI) * 26} y2={130} stroke="#c9961a" strokeWidth={14} strokeLinecap="round" />)}
          <circle r={90} fill="#ffd35a" opacity={0.3} filter="url(#blur8)" />
          <circle r={74} fill="#f4c430" stroke="#a87410" strokeWidth={8} />
          <rect x={-18} y={-18} width={36} height={36} fill="#a87410" />
        </g>,
      );
    case "board": {
      const letters = "ABCDEGHIKLMNOPQRSTUVXY".split("");
      const u = (t - c.A) * 0.5;
      const cx = Math.sin(u * 2.3) * 220, cy = Math.cos(u * 1.7) * 90 - 20;
      return P(
        <g transform={`translate(${x},${y}) scale(${s})`}>
          <rect x={-400} y={-250} width={800} height={500} rx={30} fill="#d8c79a" stroke="#6b5530" strokeWidth={8} />
          {letters.map((l, i) => {
            const a = Math.PI * (0.1 + 0.8 * (i / (letters.length - 1)));
            return <text key={i} x={-Math.cos(a) * 320} y={-Math.sin(a) * 170 + 40} textAnchor="middle" fontFamily={ANTON} fontSize={44} fill="#3a2a12">{l}</text>;
          })}
          <text x={-280} y={190} fontFamily={ANTON} fontSize={50} fill="#3a2a12">CÓ</text>
          <text x={170} y={190} fontFamily={ANTON} fontSize={50} fill="#3a2a12">KHÔNG</text>
          <g transform={`translate(${cx},${cy})`}>
            <circle r={48} fill="#c9a24a" stroke="#6b5020" strokeWidth={6} />
            <rect x={-12} y={-12} width={24} height={24} fill="#6b5020" />
            {[0, 1, 2].map((i) => {
              const a = -Math.PI / 2 + (i - 1) * 0.8;
              return <path key={i} d={`M${Math.cos(a) * 30} ${Math.sin(a) * 30} L${Math.cos(a) * 260} ${Math.sin(a) * 260 + 120}`} stroke="#c9a88a" strokeWidth={34} strokeLinecap="round" />;
            })}
          </g>
        </g>,
      );
    }
    case "gate": {
      const open = Math.max(0.03, v);
      return P(
        <g transform={`translate(${x},${y}) scale(${s})`}>
          <rect x={-190} y={-300} width={380} height={560} fill="#0b0e18" stroke="#3a4a6a" strokeWidth={8} />
          <rect x={-190 * open} y={-290} width={380 * open} height={540} fill={p.c ?? "#bfe0ff"} opacity={0.85} />
          <ellipse cx={0} cy={-20} rx={260 * open + 60} ry={360} fill={p.c ?? "#9fd0ff"} opacity={0.2} filter="url(#blur)" />
          <rect x={-190} y={-290} width={190 * (1 - open)} height={540} fill="#141826" stroke="#000" strokeWidth={4} />
          <rect x={190 - 190 * (1 - open)} y={-290} width={190 * (1 - open)} height={540} fill="#141826" stroke="#000" strokeWidth={4} />
        </g>,
      );
    }
    case "possessed": {
      const sc = s * 0.48;
      const sh = Math.sin(t * 30) * 5;
      return P(
        <g transform={`translate(${sh},0)`}>
          <ellipse cx={x} cy={y - 300 * sc} rx={240 * sc} ry={400 * sc} fill="#000" opacity={0.6} filter="url(#blur8)" />
          <Person x={x} y={y} s={sc} rim />
          <ellipse cx={x - 20 * sc} cy={y - 555 * sc} rx={10} ry={6} fill="#ff3b30" />
          <ellipse cx={x + 20 * sc} cy={y - 555 * sc} rx={10} ry={6} fill="#ff3b30" />
        </g>,
      );
    }
    case "badge":
      return P(<Badge x={x} y={y} s={s * Math.max(0, c.p)} icon={p.icon ?? "x"} c={p.c ?? TC.gold} label={p.label} cross={p.v === 1} />);
    case "soundcall":
      return P(<g>{[0, 1, 2].map((i) => {
        const u = (t * 1.2 + i / 3) % 1;
        return <path key={i} d={`M${x + u * 80} ${y - 60 - u * 30} q36 60 0 120`} stroke={TC.cream} strokeWidth={6} fill="none" opacity={1 - u} />;
      })}</g>);
    default:
      return null;
  }
};
