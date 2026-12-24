// Hình vẽ tâm linh gom từ các tập trong motion-video (trích tự động, mỗi khối ghi tập gốc).
import React from "react";
import { kf } from "./kit";
import { pop } from "./scene";
import { TC } from "./tamlinh";

// ---------- từ BongDe ----------
export const Squatter: React.FC<{ x: number; y: number; s: number; o: number; t: number }> = ({ x, y, s, o, t }) => {
  if (o <= 0) return null;
  const br = Math.sin(t * 2.4) * 4;
  return (
    <g transform={`translate(${x},${y + br}) scale(${s})`} opacity={o}>
      <ellipse cx={0} cy={-120} rx={190} ry={200} fill="#000" opacity={0.45} filter="url(#blur8)" />
      <path d="M-110 0 Q-140 -120 -80 -200 Q-30 -250 20 -235 Q90 -215 110 -130 Q125 -60 100 0 Q60 20 0 10 Q-60 20 -110 0Z" fill="#020306" />
      <circle cx={30} cy={-265} r={62} fill="#020306" />
      <path d="M-20 -150 Q-70 -60 -120 -20 M60 -150 Q120 -70 150 -20" stroke="#020306" strokeWidth={34} strokeLinecap="round" fill="none" />
      <ellipse cx={8} cy={-268} rx={13} ry={8} fill="#ff2a1f" />
      <ellipse cx={54} cy={-268} rx={13} ry={8} fill="#ff2a1f" />
      <ellipse cx={31} cy={-268} rx={60} ry={24} fill="#ff2a1f" opacity={0.25} filter="url(#blur8)" />
    </g>
  );
};
export const CornerShadow: React.FC<{ x: number; y: number; s: number; o: number; t: number }> = ({ x, y, s, o, t }) => {
  if (o <= 0) return null;
  return (
    <g transform={`translate(${x + Math.sin(t * 1.3) * 4},${y}) scale(${s})`} opacity={o}>
      <ellipse cx={0} cy={-300} rx={140} ry={330} fill="#000" opacity={0.5} filter="url(#blur8)" />
      <path d="M-30 -600 Q0 -630 30 -600 L60 -520 Q90 -480 95 -300 L85 0 L-85 0 L-95 -300 Q-90 -480 -60 -520Z" fill="#010204" />
      <ellipse cx={-16} cy={-560} rx={10} ry={6} fill="#ff2a1f" />
      <ellipse cx={16} cy={-560} rx={10} ry={6} fill="#ff2a1f" />
    </g>
  );
};
export const BedRoom: React.FC<{ t: number; eyes: number; struggle: number; finger: number }> = ({ t, eyes, struggle, finger }) => {
  const wob = Math.sin(t * 38) * 3 * struggle;
  return (
    <>
      {/* tường có lỗ cửa sổ */}
      <path fillRule="evenodd" d="M0 0 H1080 V1920 H0Z M680 470 H900 V780 H680Z" fill="#0b0d14" />
      <rect x={0} y={0} width={1080} height={1920} fill="url(#roomGlow)" />
      <rect x={672} y={462} width={236} height={326} fill="none" stroke="#1d150c" strokeWidth={16} />
      <line x1={790} y1={470} x2={790} y2={780} stroke="#1d150c" strokeWidth={10} />
      <line x1={680} y1={625} x2={900} y2={625} stroke="#1d150c" strokeWidth={10} />
      {/* vệt trăng rọi xuống giường */}
      <path d="M680 780 L900 780 L800 1250 L420 1250Z" fill="#9fc0ff" opacity={0.07} />
      {/* xà ngang */}
      <rect x={0} y={400} width={1080} height={40} fill="#16100a" />
      {/* sàn */}
      <rect x={0} y={1320} width={1080} height={600} fill="#07080c" />
      {/* giường */}
      <rect x={180} y={1140} width={720} height={70} rx={8} fill="#2a1d12" stroke="#000" strokeWidth={5} />
      <rect x={180} y={1060} width={26} height={250} fill="#2a1d12" />
      <rect x={874} y={1120} width={26} height={190} fill="#2a1d12" />
      <rect x={200} y={1208} width={18} height={110} fill="#1d140c" />
      <rect x={862} y={1208} width={18} height={110} fill="#1d140c" />
      {/* gối + người nằm */}
      <ellipse cx={285} cy={1125} rx={80} ry={28} fill="#c9c2b4" opacity={0.85} />
      <g transform={`translate(${wob},0)`}>
        <circle cx={300} cy={1080} r={46} fill="#d9b48c" />
        <path d="M262 1060 Q300 1020 345 1055" stroke="#1b120a" strokeWidth={22} fill="none" strokeLinecap="round" />
        {/* mắt mở trừng */}
        {eyes > 0 && (
          <g opacity={eyes}>
            <ellipse cx={296} cy={1074} rx={9} ry={8 * eyes} fill="#fff" />
            <ellipse cx={322} cy={1072} rx={9} ry={8 * eyes} fill="#fff" />
            <circle cx={297} cy={1074} r={3.5} fill="#000" />
            <circle cx={323} cy={1072} r={3.5} fill="#000" />
          </g>
        )}
        {eyes <= 0 && <path d="M287 1076 h18 M313 1073 h18" stroke="#3a2614" strokeWidth={4} />}
        {/* chăn */}
        <path d="M330 1110 Q360 1060 470 1068 Q620 1050 760 1080 Q860 1090 880 1140 L330 1140Z" fill="#5a3b52" stroke="#22121e" strokeWidth={5} />
        {/* bàn tay thò ra mép chăn, ngón tay cử động */}
        <g transform={`translate(520,1132) rotate(${finger * Math.sin(t * 14) * 18})`}>
          <ellipse cx={0} cy={0} rx={22} ry={13} fill="#d9b48c" />
          <rect x={14} y={-5} width={22} height={9} rx={4} fill="#d9b48c" />
        </g>
      </g>
    </>
  );
};

// ---------- từ BuomDen ----------
export const Butterfly: React.FC<{ x: number; y: number; s: number; t: number; o?: number; slow?: boolean }> = ({ x, y, s, t, o = 1, slow }) => {
  if (o <= 0) return null;
  const f = 0.25 + 0.75 * Math.abs(Math.sin(t * (slow ? 3 : 14)));
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
      <ellipse cx={0} cy={0} rx={150} ry={110} fill="#6a7cff" opacity={0.12} filter="url(#blur8)" />
      <g transform={`scale(${f},1)`}>
        <path d="M0 -10 Q-60 -110 -130 -80 Q-150 -20 -70 10 Q-120 40 -100 90 Q-40 100 0 20Z" fill="#06060a" stroke="#2c2f48" strokeWidth={4} />
        <path d="M0 -10 Q60 -110 130 -80 Q150 -20 70 10 Q120 40 100 90 Q40 100 0 20Z" fill="#06060a" stroke="#2c2f48" strokeWidth={4} />
        <circle cx={-80} cy={-50} r={14} fill="#3b2a6a" opacity={0.8} />
        <circle cx={80} cy={-50} r={14} fill="#3b2a6a" opacity={0.8} />
      </g>
      <ellipse cx={0} cy={10} rx={10} ry={42} fill="#000" />
      <path d="M-4 -30 Q-20 -70 -30 -80 M4 -30 Q20 -70 30 -80" stroke="#000" strokeWidth={4} fill="none" />
    </g>
  );
};
export const AltarRoom: React.FC<{ t: number; door: number }> = ({ t, door }) => {
  const flick = 0.85 + 0.1 * Math.sin(t * 9) * Math.sin(t * 3.7);
  return (
    <>
      <path fillRule="evenodd" d="M0 0 H1080 V1920 H0Z M870 640 H1050 V1330 H870Z" fill="#120d0a" />
      {/* cửa: cánh mở dần */}
      <rect x={870} y={640} width={180 * (1 - door * 0.85)} height={690} fill="#2a1b10" stroke="#000" strokeWidth={6} />
      <circle cx={870 + 180 * (1 - door * 0.85) - 24} cy={1000} r={8} fill="#8a6136" />
      <rect x={0} y={1330} width={1080} height={600} fill="#08070a" />
      {/* ánh nến */}
      <circle cx={540} cy={880} r={420} fill="url(#warm)" opacity={0.28 * flick} />
      {/* bàn thờ */}
      <rect x={300} y={960} width={480} height={36} fill="#6b1d14" stroke="#000" strokeWidth={5} />
      <rect x={330} y={996} width={420} height={334} fill="#3d120c" stroke="#000" strokeWidth={5} />
      <rect x={360} y={1030} width={360} height={60} fill="none" stroke="#b8862f" strokeWidth={4} />
      {/* di ảnh */}
      <rect x={455} y={700} width={170} height={220} fill="#1a1410" stroke="#b8862f" strokeWidth={10} />
      <circle cx={540} cy={790} r={40} fill="#5c5650" />
      <path d="M470 915 Q540 820 610 915Z" fill="#5c5650" />
      <path d="M455 700 L540 670 L625 700" fill="none" stroke="#111" strokeWidth={10} />
      {/* nến */}
      {[360, 720].map((x) => (
        <g key={x}>
          <rect x={x - 12} y={880} width={24} height={80} fill="#e8d9b8" />
          <ellipse cx={x} cy={868 + Math.sin(t * 12 + x) * 2} rx={9} ry={18} fill="#ffcf6b" opacity={flick} />
        </g>
      ))}
    </>
  );
};

// ---------- từ CayDaCoMa ----------
export const Banyan: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <path d="M470 1300 Q500 1000 480 700 L600 700 Q580 1000 620 1300Z" fill="#0a0806" />
    <ellipse cx={540} cy={560} rx={520} ry={300} fill="#07090a" />
    {Array.from({ length: 16 }).map((_, i) => {
      const x = 150 + i * 55;
      const l = 260 + ((i * 97) % 220);
      const sw = Math.sin(t * 1.2 + i) * 10;
      return <path key={i} d={`M${x} 700 Q${x + sw} ${700 + l / 2} ${x + sw * 1.5} ${700 + l}`} stroke="#0a0806" strokeWidth={9} fill="none" />;
    })}
  </g>
);

// ---------- từ ChangVang ----------
export const HomeDoor: React.FC<{ t: number; door: number; lamp: number }> = ({ t, door, lamp }) => {
  const flick = 0.85 + 0.1 * Math.sin(t * 11) * Math.sin(t * 4.3);
  return (
    <g>
      <path d="M560 860 L1100 860 L1100 1400 L560 1400Z" fill="#07090e" />
      <path d="M520 880 L830 700 L1120 880Z" fill="#05070b" />
      <rect x={680} y={1010} width={240} height={330} fill={TC.warm} opacity={0.9 * flick} />
      <circle cx={800} cy={1180} r={260} fill="url(#warm)" opacity={0.35 * flick * (1 - door * 0.8)} />
      {/* hai cánh cửa */}
      <rect x={680} y={1010} width={120 * door} height={330} fill="#1a120a" stroke="#000" strokeWidth={4} />
      <rect x={920 - 120 * door} y={1010} width={120 * door} height={330} fill="#1a120a" stroke="#000" strokeWidth={4} />
      <rect x={680} y={1010} width={240} height={330} fill="none" stroke="#0a0705" strokeWidth={14} />
      {/* đèn dầu treo hiên */}
      {lamp > 0 && (
        <g transform={`translate(620,${960}) scale(${lamp})`}>
          <circle r={120} fill="url(#warm)" opacity={0.9 * flick} />
          <line x1={0} y1={-70} x2={0} y2={-26} stroke="#333" strokeWidth={4} />
          <path d="M-20 -26 L20 -26 L26 20 L-26 20Z" fill="#ffdc8a" stroke="#3a2a12" strokeWidth={4} />
        </g>
      )}
    </g>
  );
};

// ---------- từ ChimLaVaoNha ----------
export type BirdKind = "swallow" | "sparrow" | "owl" | "crow";
export const BIRD: Record<BirdKind, { body: string; eye: string }> = {
  swallow: { body: "#0d1424", eye: "#ffffff" },
  sparrow: { body: "#5a3c22", eye: "#ffffff" },
  owl: { body: "#2a2018", eye: "#ffcc33" },
  crow: { body: "#030305", eye: "#e0141e" },
};
export const Bird: React.FC<{ x: number; y: number; s: number; o: number; t: number; kind: BirdKind; flying: boolean }> = ({ x, y, s, o, t, kind, flying }) => {
  if (o <= 0) return null;
  const c = BIRD[kind];
  const w = flying ? Math.sin(t * 18) * 40 : 0;
  if (kind === "owl") {
    return (
      <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
        <ellipse cx={0} cy={-80} rx={70} ry={95} fill={c.body} />
        <path d="M-60 -150 L-50 -200 L-20 -160 M60 -150 L50 -200 L20 -160" fill={c.body} stroke={c.body} strokeWidth={8} />
        <circle cx={-28} cy={-120} r={24} fill={c.eye} /><circle cx={28} cy={-120} r={24} fill={c.eye} />
        <circle cx={-28} cy={-120} r={10} fill="#000" /><circle cx={28} cy={-120} r={10} fill="#000" />
        <path d="M-8 -100 L0 -84 L8 -100Z" fill="#c8a040" />
        <ellipse cx={0} cy={-120} rx={90} ry={40} fill={c.eye} opacity={0.15} filter="url(#blur8)" />
      </g>
    );
  }
  const tail = kind === "swallow" ? "M-60 0 L-130 -10 L-90 10 L-130 30Z" : "M-60 0 L-110 -6 L-110 16Z";
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
      <path d={tail} fill={c.body} />
      <ellipse cx={0} cy={0} rx={70} ry={34} fill={c.body} />
      {kind === "swallow" && <ellipse cx={10} cy={14} rx={44} ry={16} fill="#f0e8dc" />}
      {kind === "sparrow" && <ellipse cx={10} cy={14} rx={44} ry={16} fill="#c8a880" />}
      <circle cx={64} cy={-20} r={30} fill={c.body} />
      <path d="M90 -24 L120 -16 L90 -10Z" fill={kind === "crow" ? "#111" : "#d8a030"} />
      <circle cx={72} cy={-26} r={6} fill={c.eye} />
      <path d={`M-10 -20 Q-40 ${-70 - w} -100 ${-60 - w * 1.4} Q-50 -30 -10 -10Z`} fill={c.body} />
    </g>
  );
};

// ---------- từ ChoTruDem ----------
export const HowlDog: React.FC<{ x: number; y: number; s: number; howl: number; fill?: string; t: number; eye?: number; wolf?: boolean; sad?: boolean }> = ({ x, y, s, howl, fill = TC.black, t, eye = 0, wolf, sad }) => {
  const head = sad ? 40 : -howl * 35; // độ xoay đầu
  const jaw = howl > 0.5 ? 10 + 6 * Math.sin(t * 9) : 0;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} style={{ filter: "drop-shadow(0 0 3px #9fd0ff) drop-shadow(0 0 16px rgba(159,208,255,0.55))" }}>
      <path d="M-150 -30 Q-215 -70 -200 -140" stroke={fill} strokeWidth={wolf ? 30 : 22} strokeLinecap="round" fill="none" />
      <ellipse cx={-70} cy={-55} rx={95} ry={62} fill={fill} />
      <ellipse cx={-20} cy={-130} rx={78} ry={115} fill={fill} transform="rotate(18 -20 -130)" />
      <rect x={10} y={-120} width={30} height={120} rx={12} fill={fill} />
      <rect x={-30} y={-90} width={28} height={90} rx={12} fill={fill} />
      <g transform={`translate(30,-225) rotate(${head})`}>
        <path d="M-40 30 L-20 -40 L30 -40 L40 30Z" fill={fill} />
        <ellipse cx={10} cy={-60} rx={52} ry={42} fill={fill} />
        <path d={wolf ? "M-20 -90 L-30 -150 L5 -100Z" : "M-25 -85 L-35 -135 L0 -95Z"} fill={fill} />
        <path d="M25 -95 L30 -145 L50 -92Z" fill={fill} />
        <g transform={`rotate(${-jaw / 2} 50 -60)`}><path d="M40 -80 L120 -72 L120 -56 L45 -52Z" fill={fill} /></g>
        <g transform={`rotate(${jaw} 50 -50)`}><path d="M45 -52 L112 -48 L110 -36 L40 -34Z" fill={fill} /></g>
        {eye > 0 && <ellipse cx={30} cy={-68} rx={9} ry={6} fill={TC.spirit} opacity={eye} />}
      </g>
    </g>
  );
};
export const Waves: React.FC<{ x: number; y: number; t: number; o: number; r0?: number; spread?: number; color?: string; dir?: number }> = ({ x, y, t, o, r0 = 40, spread = 260, color = TC.cream, dir = -50 }) => {
  if (o <= 0) return null;
  return (
    <g opacity={o}>
      {[0, 1, 2, 3].map((i) => {
        const k = (t * 0.9 + i / 4) % 1;
        const r = r0 + k * spread;
        const a0 = ((dir - 40) * Math.PI) / 180, a1 = ((dir + 40) * Math.PI) / 180;
        return <path key={i} d={`M${x + Math.cos(a0) * r} ${y + Math.sin(a0) * r} A${r} ${r} 0 0 1 ${x + Math.cos(a1) * r} ${y + Math.sin(a1) * r}`} stroke={color} strokeWidth={6} fill="none" opacity={1 - k} strokeLinecap="round" />;
      })}
    </g>
  );
};

// ---------- từ DaoKeoDuoiGoi ----------
export const BED_Y = 1180;
export const Knife: React.FC<{ x: number; y: number; s: number; glow: number; wrap: number }> = ({ x, y, s, glow, wrap }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {glow > 0 && <ellipse rx={200} ry={70} fill={TC.gold} opacity={0.35 * glow} filter="url(#blur8)" />}
    <path d="M-150 -14 L60 -14 L60 14 L-130 14 Q-160 6 -150 -14Z" fill="#d7dde6" stroke="#5a6170" strokeWidth={4} />
    <path d="M-150 -14 L60 -14" stroke="#fff" strokeWidth={4} opacity={0.8} />
    <rect x={60} y={-18} width={110} height={36} rx={10} fill="#5a3a20" stroke="#2a1a0c" strokeWidth={4} />
    {wrap > 0 && <rect x={-165} y={-28} width={240 * wrap} height={56} rx={14} fill="#b0212a" stroke="#5a0a10" strokeWidth={4} />}
  </g>
);
export const Scissors: React.FC<{ x: number; y: number; s: number; glow: number }> = ({ x, y, s, glow }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {glow > 0 && <ellipse rx={150} ry={70} fill={TC.gold} opacity={0.35 * glow} filter="url(#blur8)" />}
    <path d="M-110 -10 L60 6 L60 14 L-110 4Z" fill="#d7dde6" stroke="#5a6170" strokeWidth={3} />
    <path d="M-110 10 L60 -6 L60 -14 L-110 -4Z" fill="#c4cad4" stroke="#5a6170" strokeWidth={3} />
    <circle cx={85} cy={-22} r={22} fill="none" stroke="#2b5fa8" strokeWidth={10} />
    <circle cx={85} cy={22} r={22} fill="none" stroke="#2b5fa8" strokeWidth={10} />
  </g>
);

// ---------- từ DejaVuLaGi ----------
export const SoupBowl: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {[0, 1, 2].map((k) => {
      const u = (t * 0.4 + k / 3) % 1;
      return <path key={k} d={`M${-30 + k * 30} -40 q 12 -30 0 -60 q -12 -30 0 -60`} transform={`translate(0,${-u * 40})`} stroke="#d9dde6" strokeWidth={6} fill="none" opacity={(1 - u) * 0.5} />;
    })}
    <path d="M-110 -30 L110 -30 Q100 60 0 70 Q-100 60 -110 -30Z" fill="#3a2a1a" stroke="#c9a46a" strokeWidth={6} />
    <ellipse cx={0} cy={-30} rx={110} ry={22} fill="#6f8f6a" stroke="#c9a46a" strokeWidth={6} />
  </g>
);

// ---------- từ DongHoDung ----------
export const WallClock: React.FC<{ x: number; y: number; s: number; t: number; stopped: number; glow: number }> = ({ x, y, s, t, stopped, glow }) => {
  const live = 1 - stopped;
  // khi chạy: kim phút quay nhanh; khi dừng: 2:15
  const min = live > 0 ? (t * 40) % 360 : 90;
  const hr = live > 0 ? (t * 3.3 + 60) % 360 : 67.5;
  const sw = live > 0 ? Math.sin(t * 3.2) * 18 : 0;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {glow > 0 && <circle cx={0} cy={0} r={300} fill={TC.spirit} opacity={0.15 * glow} filter="url(#blur8)" />}
      <rect x={-170} y={-210} width={340} height={720} rx={30} fill="#3a2414" stroke="#1a0e06" strokeWidth={10} />
      <path d="M-170 -180 Q0 -300 170 -180" fill="#3a2414" stroke="#1a0e06" strokeWidth={10} />
      <circle cx={0} cy={0} r={150} fill="#e8dcc0" stroke={TC.gold} strokeWidth={10} />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * 30 * Math.PI) / 180;
        return <line key={i} x1={Math.sin(a) * 120} y1={-Math.cos(a) * 120} x2={Math.sin(a) * 138} y2={-Math.cos(a) * 138} stroke="#2a1a0c" strokeWidth={i % 3 === 0 ? 10 : 5} />;
      })}
      <line x1={0} y1={0} x2={0} y2={-80} stroke="#1a0e06" strokeWidth={12} strokeLinecap="round" transform={`rotate(${hr})`} />
      <line x1={0} y1={0} x2={0} y2={-118} stroke={stopped > 0.5 ? TC.red : "#1a0e06"} strokeWidth={7} strokeLinecap="round" transform={`rotate(${min})`} />
      <circle r={10} fill="#1a0e06" />
      {/* hộp quả lắc */}
      <rect x={-110} y={190} width={220} height={290} rx={10} fill="#140a04" />
      <g transform={`translate(0,200) rotate(${sw})`}>
        <line x1={0} y1={0} x2={0} y2={210} stroke={TC.gold} strokeWidth={6} />
        <circle cx={0} cy={220} r={36} fill={TC.gold} />
      </g>
    </g>
  );
};

// ---------- từ GiatMat ----------
export const Eye: React.FC<{ x: number; y: number; s: number; lid: number; t: number; glow?: string; fibers?: number; label?: string }> = ({ x, y, s, lid, t, glow = TC.spirit, fibers = 0 }) => {
  const look = Math.sin(t * 0.7) * 25;
  const top = -170 + 340 * lid; // điểm giữa mép mí trên
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse rx={420} ry={260} fill={glow} opacity={0.08} filter="url(#blur)" />
      {fibers > 0 &&
        [0, 1, 2, 3].map((i) => (
          <ellipse key={i} rx={(330 + i * 34) * (1 - 0.02 * fibers * Math.sin(t * 30 + i))} ry={(200 + i * 30) * (1 - 0.03 * fibers * Math.sin(t * 30 + i))} fill="none" stroke="#ff6b6b" strokeWidth={10} strokeDasharray="40 16" opacity={0.55 * fibers} />
        ))}
      <clipPath id={`eyeclip${x}`}>
        <path d="M-300 0 Q0 -200 300 0 Q0 200 -300 0Z" />
      </clipPath>
      <path d="M-300 0 Q0 -200 300 0 Q0 200 -300 0Z" fill="#dfe3ea" />
      <g clipPath={`url(#eyeclip${x})`}>
        <circle cx={look} cy={0} r={100} fill="#3a6f9a" />
        <circle cx={look} cy={0} r={100} fill="none" stroke="#1d3a55" strokeWidth={10} />
        <circle cx={look} cy={0} r={44} fill="#05070c" />
        <circle cx={look + 30} cy={-34} r={16} fill="#fff" opacity={0.85} />
        {/* mí trên */}
        <path d={`M-320 -260 L320 -260 L320 0 L300 0 Q0 ${top} -300 0 L-320 0Z`} fill="#141820" />
        <path d={`M-320 260 L320 260 L320 0 L300 0 Q0 ${200 - 40 * lid} -300 0 L-320 0Z`} fill="#141820" />
      </g>
      <path d={`M-300 0 Q0 ${top} 300 0`} fill="none" stroke="#05070c" strokeWidth={14} />
      {Array.from({ length: 7 }, (_, i) => {
        const u = (i + 1) / 8;
        const px = -300 + 600 * u;
        const py = 2 * (1 - u) * u * top; // điểm trên đường cong bậc 2
        return <line key={i} x1={px} y1={py} x2={px + (u - 0.5) * 60} y2={py - 40} stroke="#05070c" strokeWidth={9} strokeLinecap="round" />;
      })}
      <path d="M-300 0 Q0 200 300 0" fill="none" stroke="#05070c" strokeWidth={8} />
    </g>
  );
};
export const twitch = (t: number) => 0.18 + 0.2 * Math.abs(Math.sin(t * 38)) * (Math.sin(t * 3) > 0 ? 1 : 0.2);

// ---------- từ GiatMinhRoi ----------
export const FallRoom: React.FC<{ t: number; jolt: number; eyes: number }> = ({ t, jolt, eyes }) => {
  const jy = -jolt * 40;
  return (
    <>
      <path fillRule="evenodd" d="M0 0 H1080 V1920 H0Z M680 470 H900 V780 H680Z" fill="#0b0d14" />
      <rect x={672} y={462} width={236} height={326} fill="none" stroke="#1d150c" strokeWidth={16} />
      <line x1={790} y1={470} x2={790} y2={780} stroke="#1d150c" strokeWidth={10} />
      <line x1={680} y1={625} x2={900} y2={625} stroke="#1d150c" strokeWidth={10} />
      <path d="M680 780 L900 780 L800 1250 L420 1250Z" fill="#9fc0ff" opacity={0.07} />
      <rect x={0} y={1320} width={1080} height={600} fill="#07080c" />
      <rect x={180} y={1140} width={720} height={70} rx={8} fill="#2a1d12" stroke="#000" strokeWidth={5} />
      <rect x={180} y={1060} width={26} height={250} fill="#2a1d12" />
      <rect x={874} y={1120} width={26} height={190} fill="#2a1d12" />
      <ellipse cx={285} cy={1125} rx={80} ry={28} fill="#c9c2b4" opacity={0.85} />
      <g transform={`translate(0,${jy})`}>
        <circle cx={300} cy={1080} r={46} fill="#d9b48c" />
        <path d="M262 1060 Q300 1020 345 1055" stroke="#1b120a" strokeWidth={22} fill="none" strokeLinecap="round" />
        {eyes > 0 ? (
          <g opacity={eyes}>
            <ellipse cx={296} cy={1074} rx={9} ry={8} fill="#fff" />
            <ellipse cx={322} cy={1072} rx={9} ry={8} fill="#fff" />
            <circle cx={297} cy={1074} r={3.5} fill="#000" />
            <circle cx={323} cy={1072} r={3.5} fill="#000" />
          </g>
        ) : (
          <path d="M287 1076 h18 M313 1073 h18" stroke="#3a2614" strokeWidth={4} />
        )}
        <path d="M330 1110 Q360 1060 470 1068 Q620 1050 760 1080 Q860 1090 880 1140 L330 1140Z" fill="#3b4a6a" stroke="#141a28" strokeWidth={5} />
      </g>
      {jolt > 0.3 && [0, 1, 2].map((i) => <path key={i} d={`M${240 - i * 30} ${1020 - i * 20} l-30 -30`} stroke={TC.cream} strokeWidth={6} strokeLinecap="round" opacity={jolt} />)}
    </>
  );
};
export const Soul: React.FC<{ x: number; y: number; o: number; col?: string }> = ({ x, y, o, col = "#bfe0ff" }) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <circle cx={x} cy={y} r={80} fill={col} opacity={0.35} filter="url(#blur8)" />
      <circle cx={x} cy={y} r={28} fill="#eaf4ff" />
    </g>
  );

// ---------- từ GioLocXoay ----------
export const Leaves: React.FC<{ t: number; x: number; o: number }> = ({ t, x, o }) => (
  <g opacity={o}>
    {Array.from({ length: 26 }).map((_, i) => {
      const k = i / 26;
      const a = t * (3 + k * 2) + i * 1.7;
      const y = 1250 - k * 700;
      const r = 40 + k * 150;
      return <ellipse key={i} cx={x + Math.cos(a) * r} cy={y + Math.sin(a) * 18} rx={16} ry={7} fill={i % 3 ? "#7a5a2a" : "#b89040"} transform={`rotate(${a * 40} ${x + Math.cos(a) * r} ${y})`} />;
    })}
    <path d={`M${x - 30} 1260 Q${x + 60} 1000 ${x - 20} 760 Q${x + 80} 560 ${x} 540`} stroke="#d8d0c0" strokeWidth={26} fill="none" opacity={0.18} filter="url(#blur8)" />
  </g>
);

// ---------- từ GoCuaNuaDem ----------
export const NightClock: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <circle r={70} fill="#e8dfc8" stroke="#2a1d12" strokeWidth={10} />
    <line x1={0} y1={0} x2={0} y2={-48} stroke="#111" strokeWidth={8} strokeLinecap="round" />
    <line x1={0} y1={0} x2={2} y2={-58} stroke="#111" strokeWidth={5} strokeLinecap="round" transform={`rotate(${Math.floor(t) * 6})`} />
    <circle r={7} fill="#111" />
    <line x1={0} y1={70} x2={0} y2={170} stroke="#5a4020" strokeWidth={6} />
    <circle cx={Math.sin(t * 3) * 26} cy={180} r={18} fill="#b8862f" />
  </g>
);

// ---------- từ GuongTuNut ----------
export const CRACKS = [
  "M20 -60 L-30 -180 L10 -260 L-20 -380",
  "M20 -60 L110 -120 L170 -90 L240 -170",
  "M20 -60 L60 60 L30 180 L90 300 L60 380",
  "M20 -60 L-90 10 L-160 -20 L-240 40",
  "M60 60 L170 110 L230 220",
];
export const Mirror: React.FC<{ x: number; y: number; s: number; t: number; crack: number; ghost: number; warp: number; wrap: number; flash: number }> = ({ x, y, s, t, crack, ghost, warp, wrap, flash }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={300} ry={440} fill="#2a1a0c" stroke={TC.gold} strokeWidth={14} />
    <ellipse cx={0} cy={0} rx={260} ry={400} fill="url(#mirrorG)" />
    <defs>
      <linearGradient id="mirrorG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#5a6a8a" />
        <stop offset=".5" stopColor="#1e2638" />
        <stop offset="1" stopColor="#3a4660" />
      </linearGradient>
      <clipPath id="mirrorClip"><ellipse cx={0} cy={0} rx={260} ry={400} /></clipPath>
    </defs>
    <g clipPath="url(#mirrorClip)">
      {/* bóng người soi (có thể méo) */}
      <g transform={`translate(0,${120}) skewX(${warp * Math.sin(t * 3) * 14}) scale(${1 + warp * 0.15},${1 - warp * 0.1})`} opacity={0.7}>
        <circle cx={0} cy={-200} r={70} fill="#0a0c12" />
        <path d="M-110 -110 Q0 -150 110 -110 L140 300 L-140 300Z" fill="#0a0c12" />
      </g>
      {ghost > 0 && (
        <g opacity={ghost}>
          <ellipse cx={120} cy={-80} rx={90} ry={200} fill="#dfeaff" opacity={0.3} filter="url(#blur8)" />
          <circle cx={120} cy={-200} r={50} fill="#dfeaff" opacity={0.5} />
          <path d="M70 -150 Q120 -170 170 -150 L190 120 L50 120Z" fill="#dfeaff" opacity={0.35} />
        </g>
      )}
      <path d="M-200 -300 L-60 -400 M-220 -150 L40 -400" stroke="#fff" strokeWidth={10} opacity={0.08} />
      {CRACKS.map((d, i) => (
        <path key={i} d={d} stroke="#eef4ff" strokeWidth={6} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, Math.max(0, crack * 1.4 - i * 0.1))} />
      ))}
      {flash > 0 && <ellipse cx={20} cy={-60} rx={300} ry={300} fill="#fff" opacity={flash * 0.6} />}
    </g>
    {wrap > 0 && <ellipse cx={0} cy={0} rx={310} ry={450} fill="#c9b48a" stroke="#6a5432" strokeWidth={8} opacity={wrap} />}
    {wrap > 0.6 && <path d="M-300 0 L300 0 M0 -450 L0 450" stroke="#6a5432" strokeWidth={10} opacity={wrap} />}
  </g>
);

// ---------- từ HatHoiLaDiemGi ----------
export const Sneeze: React.FC<{ t: number; at: number; x: number; y: number }> = ({ t, at, x, y }) => {
  const u = kf(t, [at - 0.05, at + 0.5], [0, 1]);
  if (u <= 0 || u >= 1) return null;
  return (
    <g transform={`translate(${x},${y})`} opacity={1 - u}>
      {[-40, -20, 0, 20, 40].map((a, i) => {
        const r = (a * Math.PI) / 180;
        return <line key={i} x1={Math.cos(r) * 40} y1={Math.sin(r) * 40} x2={Math.cos(r) * (60 + u * 220)} y2={Math.sin(r) * (60 + u * 220)} stroke={TC.cream} strokeWidth={10} strokeLinecap="round" />;
      })}
    </g>
  );
};

// ---------- từ HoiQuang ----------
export const OilLamp: React.FC<{ x: number; y: number; s: number; oil: number; flame: number; t: number }> = ({ x, y, s, oil, flame, t }) => {
  const fl = flame * (0.92 + 0.08 * Math.sin(t * 13) * Math.sin(t * 5.1));
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {fl > 0.02 && <circle cx={0} cy={-170} r={90 + 120 * fl} fill="url(#warm)" opacity={Math.min(1, 0.5 + fl * 0.4)} />}
      <path d="M-60 0 Q-75 -60 -45 -90 L45 -90 Q75 -60 60 0Z" fill="#8a9aa6" opacity={0.45} stroke="#2a2f36" strokeWidth={4} />
      <path d={`M-62 -4 L62 -4 L${58} ${-4 - 80 * oil} L${-58} ${-4 - 80 * oil}Z`} fill="#c98a2b" opacity={0.75} />
      <rect x={-70} y={-6} width={140} height={14} rx={6} fill="#4a3a26" />
      <rect x={-14} y={-110} width={28} height={22} fill="#6b5a3c" />
      <path d="M-34 -108 Q-40 -200 -22 -250 L22 -250 Q40 -200 34 -108Z" fill="#dfe8ee" opacity={0.22} stroke="#9aa8b2" strokeWidth={3} />
      {fl > 0.02 && (
        <g transform={`translate(0,-115) scale(${fl})`}>
          <path d="M0 -90 Q26 -40 16 -8 Q0 6 -16 -8 Q-26 -40 0 -90Z" fill="#ffb347" />
          <path d="M0 -60 Q12 -30 8 -10 Q0 0 -8 -10 Q-12 -30 0 -60Z" fill="#fff2c4" />
        </g>
      )}
    </g>
  );
};

// ---------- từ HuongChayLech ----------
export const IncenseBowl: React.FC<{ t: number; len: number[]; curl: number; glow: number }> = ({ t, len, curl, glow }) => (
  <g transform="translate(540,1240)">
    <circle cx={0} cy={-420} r={420} fill="url(#warm)" opacity={0.22 + glow * 0.2} />
    {[-90, 0, 90].map((dx, i) => {
      const L = 520 * len[i];
      const tipY = -110 - L;
      const tipX = dx * 1.15;
      return (
        <g key={i}>
          <line x1={dx * 0.5} y1={-110} x2={tipX} y2={tipY} stroke="#c9a46a" strokeWidth={10} />
          <line x1={dx * 0.5} y1={-110} x2={dx * 0.55} y2={-150} stroke="#b02a1a" strokeWidth={12} />
          {/* tàn hương */}
          {i === 1 && curl > 0 ? (
            <path d={`M${tipX} ${tipY} q${30 * curl} ${-40} ${60 * curl} ${10 * curl} q${10 * curl} ${30 * curl} ${-10 * curl} ${50 * curl}`} stroke="#8d8a84" strokeWidth={9} fill="none" strokeLinecap="round" />
          ) : (
            <line x1={tipX} y1={tipY} x2={tipX} y2={tipY - 26} stroke="#8d8a84" strokeWidth={9} />
          )}
          <circle cx={tipX} cy={tipY} r={9} fill="#ff4a1c" />
          <circle cx={tipX} cy={tipY} r={26} fill="#ff4a1c" opacity={0.3 + 0.15 * Math.sin(t * 6 + i)} filter="url(#blur8)" />
          {[0, 1, 2, 3].map((k) => {
            const u = (t * 0.3 + k / 4 + i * 0.17) % 1;
            return <circle key={k} cx={tipX + Math.sin(u * 7 + i) * 30 * u} cy={tipY - 40 - u * 300} r={12 + u * 34} fill="#d9dde6" opacity={(1 - u) * 0.16} />;
          })}
        </g>
      );
    })}
    <path d="M-200 -110 L200 -110 L170 0 L-170 0Z" fill="#7a5530" stroke="#2b1a0c" strokeWidth={7} />
    <rect x={-215} y={-128} width={430} height={26} rx={10} fill="#9a6d3e" />
    <path d="M-120 -60 L120 -60" stroke="#c9a46a" strokeWidth={6} />
  </g>
);

// ---------- từ MaDa ----------
export const WATER_Y = 1120;
export const River: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => (
  <>
    {children}
    <defs>
      <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#0c2a2e" stopOpacity="0.88" />
        <stop offset="1" stopColor="#02090b" stopOpacity="0.97" />
      </linearGradient>
    </defs>
    <rect x={0} y={WATER_Y} width={1080} height={800} fill="url(#water)" />
    {Array.from({ length: 9 }, (_, i) => (
      <ellipse key={i} cx={880 + Math.sin(t * 2 + i) * 18} cy={WATER_Y + 20 + i * 34} rx={70 - i * 5} ry={5} fill="#e8eef8" opacity={0.45 - i * 0.04} />
    ))}
    {Array.from({ length: 7 }, (_, i) => (
      <line key={i} x1={((t * 40 + i * 170) % 1300) - 200} y1={WATER_Y + 30 + i * 55} x2={((t * 40 + i * 170) % 1300) - 60} y2={WATER_Y + 30 + i * 55} stroke="#5f8f96" strokeWidth={3} opacity={0.35} />
    ))}
    <path d={`M0 ${WATER_Y} Q270 ${WATER_Y - 6 + Math.sin(t * 2) * 4} 540 ${WATER_Y} T1080 ${WATER_Y}`} stroke="#7fb0b8" strokeWidth={3} fill="none" opacity={0.6} />
  </>
);
export const Bank: React.FC<{ t: number }> = ({ t }) => (
  <g fill={TC.black}>
    <path d="M-20 1010 Q160 990 300 1060 Q360 1100 380 1140 L-20 1140Z" />
    {Array.from({ length: 12 }, (_, i) => (
      <path key={i} d={`M${30 + i * 26} 1060 q${4 + Math.sin(t * 1.5 + i) * 6} -70 ${10 + Math.sin(t + i) * 8} -${110 + (i % 3) * 30}`} stroke={TC.black} strokeWidth={5} fill="none" />
    ))}
    <path d="M110 1020 L100 700 L130 700 L140 1020Z" />
    <ellipse cx={120} cy={640} rx={170} ry={130} />
    <ellipse cx={30} cy={720} rx={110} ry={90} />
  </g>
);

// ---------- từ MaGiau ----------
export const Bamboo: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x},${y})`}>
    {[-160, -100, -50, 0, 50, 110, 170].map((dx, i) => {
      const sw = Math.sin(t * 0.9 + i) * 10;
      const h = 700 + (i % 3) * 90;
      return (
        <g key={i}>
          <path d={`M${dx} 0 Q${dx + sw} ${-h / 2} ${dx * 1.6 + sw * 3} ${-h}`} stroke="#0b1410" strokeWidth={16} fill="none" />
          {[0.35, 0.55, 0.75, 0.92].map((k, j) => (
            <ellipse key={j} cx={dx + (dx * 0.6 + sw * 3) * k} cy={-h * k} rx={70} ry={20} fill="#08100c" transform={`rotate(${(j % 2 ? 30 : -30) + sw}, ${dx + (dx * 0.6 + sw * 3) * k}, ${-h * k})`} />
          ))}
        </g>
      );
    })}
    <ellipse cx={0} cy={0} rx={260} ry={50} fill="#050806" />
  </g>
);

// ---------- từ MaTroiLaGi ----------
export const WillO: React.FC<{ x: number; y: number; s: number; o: number; t: number; seed: number }> = ({ x, y, s, o, t, seed }) => {
  if (o <= 0) return null;
  const fl = 0.85 + 0.15 * Math.sin(t * 9 + seed * 2.1);
  const bob = Math.sin(t * 2.2 + seed) * 14;
  return (
    <g transform={`translate(${x},${y + bob}) scale(${s * fl})`} opacity={o}>
      <circle r={90} fill="#3cf0c8" opacity={0.18} filter="url(#blur8)" />
      <path d="M0 -60 Q30 -20 24 12 Q14 34 0 34 Q-14 34 -24 12 Q-30 -20 0 -60Z" fill="#5fffd8" opacity={0.85} />
      <path d="M0 -30 Q14 -6 10 12 Q4 22 0 22 Q-4 22 -10 12 Q-14 -6 0 -30Z" fill="#e8fff8" />
    </g>
  );
};
export const Grave: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={130} ry={46} fill="#0b0f16" />
    <path d="M-34 -4 L-34 -120 Q0 -150 34 -120 L34 -4Z" fill="#1a2030" stroke="#06080c" strokeWidth={5} />
    <line x1={-14} y1={-90} x2={14} y2={-90} stroke="#3a4458" strokeWidth={5} />
    <line x1={-14} y1={-66} x2={14} y2={-66} stroke="#3a4458" strokeWidth={5} />
  </g>
);

// ---------- từ MaXoLaGi ----------
export const CornerImp: React.FC<{ x: number; y: number; s: number; o: number; t: number; peek?: number }> = ({ x, y, s, o, t, peek = 0 }) => {
  if (o <= 0) return null;
  const b = Math.sin(t * 3) * 5;
  return (
    <g transform={`translate(${x},${y + b}) scale(${s})`} opacity={o}>
      <ellipse cx={0} cy={-90} rx={120} ry={130} fill="#000" opacity={0.5} filter="url(#blur8)" />
      <path d="M-70 0 Q-90 -90 -50 -140 Q0 -175 50 -140 Q90 -90 70 0 Q35 -12 0 0 Q-35 -12 -70 0Z" fill="#030406" />
      <circle cx={-6} cy={-175 + peek * 8} r={52} fill="#030406" />
      <path d="M-50 -210 L-62 -250 L-30 -220 M40 -210 L56 -250 L22 -220" fill="#030406" stroke="#030406" strokeWidth={8} />
      <ellipse cx={-24} cy={-180} rx={10} ry={8} fill="#ffcc33" />
      <ellipse cx={14} cy={-180} rx={10} ry={8} fill="#ffcc33" />
      <ellipse cx={-5} cy={-180} rx={50} ry={20} fill="#ffcc33" opacity={0.2} filter="url(#blur8)" />
    </g>
  );
};
export const Pot: React.FC<{ x: number; y: number; jig: number; t: number; lid?: number }> = ({ x, y, jig, t, lid = 0 }) => {
  const j = Math.sin(t * 40) * 5 * jig;
  return (
    <g transform={`translate(${x},${y})`}>
      <path d="M-80 -60 L80 -60 L70 20 Q0 40 -70 20Z" fill="#3a3a40" stroke="#141418" strokeWidth={6} />
      <rect x={-104} y={-50} width={24} height={14} rx={6} fill="#3a3a40" />
      <rect x={80} y={-50} width={24} height={14} rx={6} fill="#3a3a40" />
      <g transform={`translate(${j},${-lid * 30 + Math.abs(j) * -1}) rotate(${j * 2})`}>
        <path d="M-86 -60 Q0 -100 86 -60Z" fill="#4a4a52" stroke="#141418" strokeWidth={6} />
        <circle cx={0} cy={-88} r={10} fill="#141418" />
      </g>
    </g>
  );
};

// ---------- từ MeoNhinKhoangKhong ----------
export const Cat: React.FC<{ x: number; y: number; s: number; t: number; bristle: number; calm: number }> = ({ x, y, s, t, bristle, calm }) => {
  const tail = Math.sin(t * 2) * 10;
  const up = bristle * 30;
  const spikes = Array.from({ length: 9 }, (_, i) => {
    const a = Math.PI * (0.15 + (i / 8) * 0.7);
    const r = 120 + bristle * 26;
    return `${-10 - Math.cos(a) * r},${-120 - Math.sin(a) * r}`;
  }).join(" L");
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={150} ry={20} fill="#000" opacity={0.6} />
      {calm > 0.5 ? (
        <path d="M-150 0 Q-150 -110 -20 -110 Q120 -110 140 -40 L140 0Z" fill="#050507" />
      ) : (
        <>
          <path d={`M-130 0 Q-150 ${-170 - up} -10 ${-210 - up} Q90 -220 100 -90 L100 0Z`} fill="#050507" />
          {bristle > 0.05 && <path d={`M${spikes}`} fill="none" stroke="#050507" strokeWidth={14} strokeLinejoin="miter" />}
        </>
      )}
      <path d={`M-130 -10 Q-230 ${-60 + tail} -200 ${-200 - bristle * 40}`} fill="none" stroke="#050507" strokeWidth={22 + bristle * 12} strokeLinecap="round" />
      <g transform={`translate(${calm > 0.5 ? 110 : 70},${calm > 0.5 ? -120 : -240 - up})`}>
        <circle cx={0} cy={0} r={62} fill="#050507" />
        <path d="M-50 -30 L-44 -96 L-8 -54 M50 -30 L44 -96 L8 -54" fill="#050507" stroke="#050507" strokeWidth={6} />
        <ellipse cx={-4} cy={-6} rx={14} ry={calm > 0.5 ? 2 : 14 + bristle * 3} fill="#c8ff4a" />
        <ellipse cx={36} cy={-6} rx={14} ry={calm > 0.5 ? 2 : 14 + bristle * 3} fill="#c8ff4a" />
        {calm < 0.5 && <><rect x={-2} y={-16} width={4} height={20} fill="#000" /><rect x={38} y={-16} width={4} height={20} fill="#000" /></>}
        <ellipse cx={16} cy={-6} rx={60} ry={24} fill="#c8ff4a" opacity={0.15} filter="url(#blur8)" />
      </g>
    </g>
  );
};
export const WatchDog: React.FC<{ x: number; y: number; s: number; o: number; back: number; bark: number }> = ({ x, y, s, o, back, bark }) => {
  if (o <= 0) return null;
  return (
    <g transform={`translate(${x - back * 60},${y}) scale(${s})`} opacity={o}>
      <ellipse cx={0} cy={6} rx={140} ry={18} fill="#000" opacity={0.6} />
      <path d="M-110 0 Q-120 -150 -20 -170 Q60 -180 80 -100 L90 0Z" fill="#0a0806" />
      <path d={`M-110 -40 Q-170 ${-40 + back * 60} -150 ${-110 + back * 120}`} fill="none" stroke="#0a0806" strokeWidth={22} strokeLinecap="round" />
      <g transform={`translate(70,-200) rotate(${bark * -10})`}>
        <ellipse cx={0} cy={0} rx={60} ry={52} fill="#0a0806" />
        <path d={`M30 0 L110 ${-6 - bark * 8} L110 ${20 + bark * 16} L30 30Z`} fill="#0a0806" />
        <path d="M-30 -30 Q-60 20 -40 50 Q-20 10 -10 -30Z" fill="#0a0806" />
        <circle cx={30} cy={-12} r={8} fill="#ffcc66" />
      </g>
    </g>
  );
};

// ---------- từ MongDuLaGi ----------
export const Walker: React.FC<{ x: number; y: number; s: number; t: number; walk: number; startle: number; glow?: number }> = ({ x, y, s, t, walk, startle, glow = 0 }) => {
  const ph = t * 4 * walk;
  const bob = Math.abs(Math.sin(ph)) * 8 * walk;
  const leg = Math.sin(ph) * 16 * walk;
  return (
    <g transform={`translate(${x},${y - bob}) scale(${s})`}>
      {glow > 0 && <ellipse cx={0} cy={-300} rx={160} ry={340} fill={TC.spirit} opacity={0.18 * glow} filter="url(#blur8)" />}
      <path d={`M-20 -230 L${-30 - leg} 0`} stroke="#0a0c12" strokeWidth={40} strokeLinecap="round" />
      <path d={`M20 -230 L${30 + leg} 0`} stroke="#0a0c12" strokeWidth={40} strokeLinecap="round" />
      <path d="M-70 -470 Q0 -500 70 -470 L60 -220 L-60 -220Z" fill="#cfd6e4" stroke="#0a0c12" strokeWidth={6} />
      {/* tay duỗi ra trước (hoặc giơ lên khi giật mình) */}
      <path d={startle > 0.5 ? "M50 -450 L130 -560" : "M50 -450 L210 -440"} stroke="#cfd6e4" strokeWidth={34} strokeLinecap="round" />
      <path d={startle > 0.5 ? "M-50 -450 L-130 -560" : "M40 -420 L200 -400"} stroke="#b8c0d0" strokeWidth={34} strokeLinecap="round" />
      <circle cx={0} cy={-540} r={58} fill="#d9b48c" stroke="#0a0c12" strokeWidth={5} />
      <path d="M-55 -560 Q0 -620 55 -560" stroke="#1b120a" strokeWidth={24} fill="none" strokeLinecap="round" />
      {startle > 0.5 ? (
        <g>
          <circle cx={-18} cy={-540} r={10} fill="#fff" />
          <circle cx={18} cy={-540} r={10} fill="#fff" />
          <circle cx={-18} cy={-540} r={4} fill="#000" />
          <circle cx={18} cy={-540} r={4} fill="#000" />
        </g>
      ) : (
        <path d="M-28 -540 h18 M10 -540 h18" stroke="#3a2614" strokeWidth={5} />
      )}
    </g>
  );
};

// ---------- từ NenNoHoaDen ----------
export const Candle: React.FC<{ t: number; bloom: number; flick: number; sparks: number; dim: number }> = ({ t, bloom, flick, sparks, dim }) => {
  const H = 360;
  const fy = 1 + 0.06 * Math.sin(t * 9) + flick * 0.35 * Math.sin(t * 31) * Math.sin(t * 7);
  const fs = (1 - dim * 0.55) * fy;
  return (
    <g>
      <ellipse cx={0} cy={-H - 60} rx={260 * fs} ry={300 * fs} fill="url(#warm)" opacity={0.55} />
      <rect x={-48} y={-H} width={96} height={H} rx={10} fill="#c8231c" stroke="#3a0806" strokeWidth={5} />
      <rect x={-48} y={-H} width={22} height={H} fill="#e8564d" opacity={0.5} />
      <path d={`M-48 ${-H + 6} Q-30 ${-H + 40} -20 ${-H + 10} Q0 ${-H + 70} 14 ${-H + 12} Q30 ${-H + 34} 48 ${-H + 6}`} fill="#e8564d" />
      <text x={0} y={-H / 2 + 20} textAnchor="middle" fontFamily="Anton, Impact" fontSize={64} fill={TC.gold} opacity={0.8}>福</text>
      <line x1={0} y1={-H} x2={0} y2={-H - 26} stroke="#222" strokeWidth={5} />
      {/* ngọn lửa */}
      <g transform={`translate(0,${-H - 20}) scale(${0.9 + 0.1 * fs},${fs})`}>
        <path d="M0 -150 Q46 -70 34 -20 Q20 14 0 14 Q-20 14 -34 -20 Q-46 -70 0 -150Z" fill="#ffb347" />
        <path d="M0 -100 Q24 -50 18 -16 Q10 6 0 6 Q-10 6 -18 -16 Q-24 -50 0 -100Z" fill="#fff3c4" />
        <ellipse cx={0} cy={-6} rx={12} ry={18} fill="#5aa0ff" opacity={0.7} />
      </g>
      {/* hoa đèn: cục bấc đỏ nở cánh */}
      {bloom > 0 && (
        <g transform={`translate(0,${-H - 30}) scale(${bloom})`}>
          <circle r={46} fill="#ff2a10" opacity={0.35} filter="url(#blur8)" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <ellipse key={i} cx={0} cy={-16} rx={9} ry={18} fill="#ff4a1c" stroke="#7a0a00" strokeWidth={2} transform={`rotate(${i * 60 + t * 20})`} />
          ))}
          <circle r={12} fill="#ffd27a" stroke="#7a0a00" strokeWidth={3} />
        </g>
      )}
      {sparks > 0 &&
        [0, 1, 2, 3, 4, 5, 6].map((i) => {
          const u = (t * 2.2 + i / 7) % 1;
          const a = i * 0.9 + 0.4;
          return <circle key={i} cx={Math.cos(a) * u * 140} cy={-H - 40 - Math.abs(Math.sin(a)) * u * 160} r={6 * (1 - u) + 2} fill="#ffd27a" opacity={sparks * (1 - u)} />;
        })}
    </g>
  );
};

// ---------- từ NguaLongBanTay ----------
export const Palm: React.FC<{ x: number; y: number; s: number; flip?: boolean; glow?: number; fist?: number; t: number; itch?: number; col?: string }> = ({ x, y, s, flip, glow = 0, fist = 0, t, itch = 0, col = TC.gold }) => {
  const fingers = [[-70, -150, 0.85], [-25, -175, 1], [22, -170, 0.95], [64, -145, 0.8]];
  const jit = itch > 0 ? Math.sin(t * 60) * 4 * itch : 0;
  return (
    <g transform={`translate(${x + jit},${y}) scale(${flip ? -s : s},${s})`}>
      {glow > 0 && <ellipse cx={0} cy={-40} rx={210} ry={240} fill={col} opacity={0.25 * glow} filter="url(#blur8)" />}
      <path d="M-95 -110 Q-100 60 -40 120 L40 120 Q100 60 95 -110Z" fill="#1a1410" stroke={glow > 0 ? col : "#3a3028"} strokeWidth={8} />
      {fingers.map(([fx, fy, l], i) => (
        <rect key={i} x={fx - 20} y={-110 + (fy + 110) * (1 - fist) * l} width={40} height={(-(fy + 110) * (1 - fist) + 30) * l + 20} rx={20} fill="#1a1410" stroke={glow > 0 ? col : "#3a3028"} strokeWidth={8} />
      ))}
      <rect x={-150 + fist * 40} y={-40} width={40} height={110} rx={20} transform={`rotate(-30 -130 20)`} fill="#1a1410" stroke={glow > 0 ? col : "#3a3028"} strokeWidth={8} />
      {itch > 0 &&
        [0, 1, 2].map((i) => {
          const u = (t * 2 + i / 3) % 1;
          return <path key={i} d={`M${-40 + i * 40} ${-20 - u * 40} l10 -10 l10 10 l10 -10`} stroke={TC.red} strokeWidth={6} fill="none" opacity={itch * (1 - u)} />;
        })}
    </g>
  );
};
export const Coin: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    <circle r={30} fill="#c9962a" stroke={TC.gold} strokeWidth={5} />
    <rect x={-9} y={-9} width={18} height={18} fill="#3a2a10" />
  </g>
);

// ---------- từ NongTai ----------
export const Ear: React.FC<{ x: number; y: number; flip: boolean; heat: number; color: string; t: number }> = ({ x, y, flip, heat, color, t }) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -1 : 1},1)`}>
    {heat > 0 && <ellipse cx={10} cy={0} rx={110} ry={140} fill={color} opacity={0.35 * heat} filter="url(#blur8)" />}
    <path d="M0 -80 Q70 -90 70 -10 Q70 50 20 80 Q0 90 -6 60Z" fill="#0b0d14" stroke={TC.spirit} strokeWidth={3} strokeOpacity={0.35} />
    <path d="M0 -80 Q70 -90 70 -10 Q70 50 20 80 Q0 90 -6 60Z" fill={color} opacity={heat * 0.85} />
    {/* sóng nhiệt */}
    {heat > 0.3 &&
      [0, 1, 2].map((i) => {
        const u = (t * 0.9 + i / 3) % 1;
        return <path key={i} d={`M${80 + u * 20} ${-40 - u * 90} q12 -14 0 -28 q-12 -14 0 -28`} stroke={color} strokeWidth={6} fill="none" opacity={(1 - u) * heat} strokeLinecap="round" />;
      })}
  </g>
);

// ---------- từ TacKeKeu ----------
export const Gecko: React.FC<{ x: number; y: number; s: number; o: number; t: number; call: number; rot?: number }> = ({ x, y, s, o, t, call, rot = 0 }) => {
  if (o <= 0) return null;
  const sway = Math.sin(t * 1.3) * 6;
  const leg = (dx: number, dy: number, ex: number, ey: number) => (
    <g>
      <path d={`M${dx} ${dy} Q${(dx + ex) / 2} ${dy + (ey - dy) * 0.2} ${ex} ${ey}`} stroke="#4a5a74" strokeWidth={22} fill="none" strokeLinecap="round" />
      {[-1, 0, 1].map((k) => (
        <circle key={k} cx={ex + k * 16} cy={ey + (ey > dy ? 12 : -12) - Math.abs(k) * 6} r={9} fill="#6a7a94" />
      ))}
    </g>
  );
  return (
    <g transform={`translate(${x},${y}) scale(${s}) rotate(${rot + sway * 0.3})`} opacity={o}>
      <path d={`M0 120 Q${30 + sway * 3} 220 ${-20 + sway * 4} 300 Q${-60 + sway * 4} 360 ${-30 + sway * 5} 400`} stroke="#4a5a74" strokeWidth={34} fill="none" strokeLinecap="round" />
      {leg(-40, -60, -120, -130)}
      {leg(40, -60, 120, -130)}
      {leg(-40, 80, -120, 150)}
      {leg(40, 80, 120, 150)}
      <ellipse cx={0} cy={10} rx={58} ry={120} fill="#56688a" />
      {[[-20, -40], [22, 0], [-18, 50], [16, 80], [0, -80], [-26, 100]].map(([a, b], i) => (
        <circle key={i} cx={a} cy={b} r={10} fill="#e8783a" opacity={0.9} />
      ))}
      <ellipse cx={0} cy={-128} rx={46 + call * 14} ry={52 + call * 6} fill="#5a6c8e" />
      <circle cx={-30} cy={-150} r={13} fill="#ffcc33" />
      <circle cx={30} cy={-150} r={13} fill="#ffcc33" />
      <ellipse cx={-30} cy={-150} rx={3} ry={10} fill="#000" />
      <ellipse cx={30} cy={-150} rx={3} ry={10} fill="#000" />
      {call > 0.05 && <path d="M-20 -176 Q0 -186 20 -176" stroke="#1a1010" strokeWidth={6} fill="none" opacity={call} />}
    </g>
  );
};
export const Count: React.FC<{ n: number; o: number; color: string; pop: number }> = ({ n, o, color, pop }) =>
  o <= 0 || n <= 0 ? null : (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1240, textAlign: "center", opacity: o, fontFamily: "Anton", fontSize: 260, color, transform: `scale(${1 + pop * 0.25})`, textShadow: "0 0 40px rgba(0,0,0,.9), 0 0 24px " + color }}>
      {n}
    </div>
  );

// ---------- từ TreNhinGocNha ----------
export const Baby: React.FC<{ x: number; y: number; t: number; mood: "laugh" | "stare" | "cry" | "sleep" }> = ({ x, y, t, mood }) => (
  <g transform={`translate(${x},${y})`}>
    <circle r={62} fill="#e8c39c" />
    <path d="M-40 -40 Q0 -80 40 -40" stroke="#3a2614" strokeWidth={10} fill="none" />
    {mood === "sleep" ? (
      <path d="M-34 -6 q10 8 20 0 M2 -6 q10 8 20 0" stroke="#3a2614" strokeWidth={4} fill="none" />
    ) : (
      <>
        <ellipse cx={-24} cy={-6} rx={11} ry={12} fill="#fff" />
        <ellipse cx={10} cy={-6} rx={11} ry={12} fill="#fff" />
        <circle cx={-29} cy={-6} r={6} fill="#111" />
        <circle cx={5} cy={-6} r={6} fill="#111" />
      </>
    )}
    {mood === "laugh" && <path d="M-26 22 Q-8 44 12 22Z" fill="#7a2a20" />}
    {mood === "stare" && <ellipse cx={-8} cy={28} rx={8} ry={5} fill="#7a2a20" />}
    {mood === "cry" && (
      <>
        <ellipse cx={-8} cy={30} rx={18} ry={16 + Math.sin(t * 20) * 3} fill="#5a1a14" />
        <path d={`M-30 6 q-4 ${14 + (t * 40) % 20} 0 ${30}`} stroke="#9fd0ff" strokeWidth={5} fill="none" />
        <path d={`M12 6 q4 ${14 + (t * 40 + 10) % 20} 0 ${30}`} stroke="#9fd0ff" strokeWidth={5} fill="none" />
      </>
    )}
    <circle cx={-46} cy={14} r={10} fill="#f0a090" opacity={0.5} />
    <circle cx={30} cy={14} r={10} fill="#f0a090" opacity={0.5} />
  </g>
);

// ---------- từ VetBamMaCau ----------
export const Arm: React.FC<{ t: number; bruise: number; pulse: number }> = ({ t, bruise, pulse }) => (
  <g>
    <path d="M-40 1080 Q300 1040 620 1060 Q760 1068 820 1100 Q860 1130 820 1160 Q760 1190 620 1180 Q300 1190 -40 1170Z" fill="#c9a07c" stroke="#5a3e2a" strokeWidth={6} />
    {/* bàn tay */}
    <path d="M800 1090 Q900 1060 980 1080 Q1010 1100 980 1120 L900 1125 Q960 1150 930 1170 Q880 1185 820 1160Z" fill="#c9a07c" stroke="#5a3e2a" strokeWidth={6} />
    {bruise > 0 && (
      <g opacity={bruise}>
        <ellipse cx={420} cy={1115} rx={70 + pulse * 10} ry={42 + pulse * 6} fill="#4a2a6a" opacity={0.55} filter="url(#blur8)" />
        <ellipse cx={420} cy={1115} rx={46} ry={28} fill="#5b2d7a" opacity={0.85} />
        <ellipse cx={410} cy={1110} rx={22} ry={13} fill="#3a1650" opacity={0.9} />
        <ellipse cx={440} cy={1122} rx={14} ry={8} fill="#7a4a3a" opacity={0.6} />
      </g>
    )}
    {pulse > 0 && <ellipse cx={420} cy={1115} rx={110 + Math.sin(t * 6) * 10} ry={70} fill="none" stroke={TC.red} strokeWidth={5} opacity={0.6 * pulse} />}
  </g>
);
