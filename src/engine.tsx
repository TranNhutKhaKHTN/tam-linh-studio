// Bộ dựng video Tâm Linh từ KỊCH BẢN JSON THUẦN (AI nào cũng viết được, không có code).
// Toạ độ: khung 1080x1920. Hình nên nằm trong y 380–1380 (trên là tiêu đề, dưới là phụ đề).
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, CalculateMetadataFunction, staticFile } from "remotion";
import { Timeline, kf, useTime } from "./lib/kit";
import { Sfx, Svg, pop, shake, timing } from "./lib/scene";
import { DarkCaptions, DarkSources, Fog, Forest, Incense, Line, NightSky, PaleHand, Tag, TC, Title, Village } from "./lib/tamlinh";
import { DimRoom, Field, TP, renderProp } from "./lib/props";
import * as D from "./lib/decor";
import catalog from "../studio/catalog.json";

export type At = number | string;
export type Item = { t: string; [k: string]: any };
export type Scene = { at: At; bg?: string; title?: string[]; items?: Item[]; red?: number; warm?: number; moon?: boolean; hue?: number; whoosh?: boolean };
export type VideoCfg = {
  hue?: number;
  thumb?: { title: string[]; badge?: string; badgeY?: number; scene?: number };
  note?: { text: string; at: At };
  sfx?: [At, string, number?][];
  shake?: At[];
  scenes: Scene[];
};
export type VideoProps = { slug: string; tl: Timeline; cfg: VideoCfg; brand: { music?: { file: string; volume?: number } | null } };

const THUMB_UNTIL = 1 / 30;
const COLORS: Record<string, string> = catalog.colors;
export const col = (c: any) => (typeof c === "string" && COLORS[c] ? COLORS[c] : c);
const SPEC: Record<string, any> = Object.fromEntries((catalog.items as any[]).map((x) => [x.t, x]));

/** tham số JSON của đạo cụ gốc → trường v của renderProp */
const V_KEY: Record<string, string> = { wisps: "count", woman: "drip", flame: "size", incense: "stub", altar: "burnt", feet: "cold", house: "dark", banana: "tattered", ricebin: "level", gate: "open", badge: "cross", pour: "length" };

type R = { t: number; A: number; x: number; y: number; s: number; o: number; p: number; key: number; v: Record<string, any> };
const at0 = (x: number, y: number, s: number, el: React.ReactNode) => <g transform={`translate(${x},${y}) scale(${s})`}>{el}</g>;
/** hình vẽ cố định theo toạ độ khung: x/y = dịch đi (mặc định 0), s = phóng quanh (540,1000) */
const fixed = (r: R, el: React.ReactNode) => <g transform={`translate(${r.x + 540},${r.y + 1000}) scale(${r.s}) translate(-540,-1000)`}>{el}</g>;
const n = (v: any, d = 0) => (typeof v === "number" ? v : typeof v === "boolean" ? Number(v) : d);

const DECOR: Record<string, (r: R) => React.ReactNode> = {
  bird: (r) => <><ellipse cx={r.x} cy={r.y - 30 * r.s} rx={130 * r.s} ry={90 * r.s} fill={TC.spirit} opacity={0.13} filter="url(#blur8)" /><D.Bird x={r.x} y={r.y} s={r.s} o={1} t={r.t + r.key * 0.7} kind={r.v.kind ?? "crow"} flying={!!r.v.flying} /></>,
  cat: (r) => <D.Cat x={r.x} y={r.y} s={r.s} t={r.t} bristle={n(r.v.bristle)} calm={n(r.v.calm)} />,
  watchdog: (r) => <><ellipse cx={r.x} cy={r.y - 90 * r.s} rx={180 * r.s} ry={140 * r.s} fill={TC.spirit} opacity={0.14} filter="url(#blur8)" /><D.WatchDog x={r.x} y={r.y} s={r.s} o={1} back={n(r.v.back)} bark={n(r.v.bark)} /></>,
  howldog: (r) => <D.HowlDog x={r.x} y={r.y} s={r.s} t={r.t} howl={n(r.v.howl, 1)} eye={n(r.v.eye)} wolf={!!r.v.wolf} sad={!!r.v.sad} />,
  waves: (r) => <D.Waves x={r.x} y={r.y} t={r.t} o={1} color={r.v.color} dir={r.v.dir} />,
  butterfly: (r) => <D.Butterfly x={r.x} y={r.y} s={r.s} t={r.t + r.key} slow={!!r.v.slow} />,
  squatter: (r) => <D.Squatter x={r.x} y={r.y} s={r.s} o={1} t={r.t} />,
  cornershadow: (r) => <D.CornerShadow x={r.x} y={r.y} s={r.s} o={1} t={r.t} />,
  gecko: (r) => <D.Gecko x={r.x} y={r.y} s={r.s} o={1} t={r.t} call={n(r.v.call)} rot={n(r.v.rot)} />,
  imp: (r) => <D.CornerImp x={r.x} y={r.y} s={r.s} o={1} t={r.t} peek={n(r.v.peek)} />,
  pot: (r) => at0(r.x, r.y, r.s, <D.Pot x={0} y={0} t={r.t + r.key} jig={n(r.v.jig)} lid={n(r.v.lid)} />),
  baby: (r) => at0(r.x, r.y, r.s, <D.Baby x={0} y={0} t={r.t} mood={r.v.mood ?? "stare"} />),
  walker: (r) => <D.Walker x={r.x} y={r.y} s={r.s} t={r.t} walk={n(r.v.walk, 1)} startle={n(r.v.startle)} glow={n(r.v.glow)} />,
  soul: (r) => at0(r.x, r.y, r.s, <D.Soul x={0} y={0} o={0.8} col={r.v.color} />),
  eye: (r) => <D.Eye x={r.x} y={r.y} s={r.s} t={r.t} lid={n(r.v.lid)} glow={r.v.color} fibers={n(r.v.fibers)} />,
  ear: (r) => at0(r.x, r.y, r.s, <D.Ear x={0} y={0} t={r.t} flip={!!r.v.flip} heat={n(r.v.heat)} color={r.v.color ?? TC.red} />),
  palm: (r) => <D.Palm x={r.x} y={r.y} s={r.s} t={r.t} flip={!!r.v.flip} glow={n(r.v.glow)} fist={n(r.v.fist)} itch={n(r.v.itch)} col={r.v.color} />,
  coin: (r) => <D.Coin x={r.x} y={r.y} s={r.s} />,
  mirror: (r) => <D.Mirror x={r.x} y={r.y} s={r.s} t={r.t} crack={n(r.v.crack)} ghost={n(r.v.ghost)} warp={n(r.v.warp)} wrap={n(r.v.wrap)} flash={n(r.v.flash)} />,
  wallclock: (r) => <D.WallClock x={r.x} y={r.y} s={r.s} t={r.t} stopped={n(r.v.stopped)} glow={n(r.v.glow)} />,
  nightclock: (r) => <D.NightClock x={r.x} y={r.y} s={r.s} t={r.t} />,
  oillamp: (r) => <D.OilLamp x={r.x} y={r.y} s={r.s} t={r.t} oil={n(r.v.oil, 1)} flame={n(r.v.flame, 1)} />,
  knife: (r) => <D.Knife x={r.x} y={r.y} s={r.s} glow={n(r.v.glow)} wrap={n(r.v.wrap)} />,
  scissors: (r) => <D.Scissors x={r.x} y={r.y} s={r.s} glow={n(r.v.glow)} />,
  willo: (r) => <D.WillO x={r.x} y={r.y} s={r.s} o={1} t={r.t} seed={r.key} />,
  grave: (r) => <D.Grave x={r.x} y={r.y} s={r.s} />,
  bamboo: (r) => at0(r.x, r.y, r.s, <D.Bamboo x={0} y={0} t={r.t} />),
  leaves: (r) => <D.Leaves t={r.t} x={r.x} o={1} />,
  sneeze: (r) => <D.Sneeze t={r.t} at={r.A} x={r.x} y={r.y} />,
  palehand: (r) => <PaleHand x={r.x} y={r.y} s={r.s} o={1} rot={n(r.v.rot)} />,
  smoke: (r) => <Incense x={r.x} y={r.y} s={r.s} t={r.t} />,
  banyan: (r) => fixed(r, <D.Banyan t={r.t} />),
  homedoor: (r) => fixed(r, <D.HomeDoor t={r.t} door={n(r.v.door)} lamp={n(r.v.lamp, 1)} />),
  altarroom: (r) => fixed(r, <D.AltarRoom t={r.t} door={n(r.v.door)} />),
  bedroom: (r) => fixed(r, <D.BedRoom t={r.t} eyes={n(r.v.eyes)} struggle={n(r.v.struggle)} finger={n(r.v.finger)} />),
  fallroom: (r) => fixed(r, <D.FallRoom t={r.t} jolt={n(r.v.jolt)} eyes={n(r.v.eyes)} />),
  soupbowl: (r) => at0(r.x, r.y, r.s, <D.SoupBowl t={r.t} />),
  incensebowl: (r) => fixed(r, <D.IncenseBowl t={r.t} len={[n(r.v.len1, 1), n(r.v.len2, 1), n(r.v.len3, 1)]} curl={n(r.v.curl)} glow={n(r.v.glow)} />),
  candle: (r) => at0(r.x, r.y, r.s, <D.Candle t={r.t} bloom={n(r.v.bloom)} flick={n(r.v.flick)} sparks={n(r.v.sparks)} dim={n(r.v.dim)} />),
  arm: (r) => fixed(r, <D.Arm t={r.t} bruise={n(r.v.bruise, 1)} pulse={n(r.v.pulse)} />),
  river: (r) => fixed(r, <><D.River t={r.t} /><D.Bank t={r.t} /></>),
};

/** "*CHỮ" = dòng đỏ to; cỡ chữ tự co theo độ dài */
const lines = (a: string[] = []): Line[] => a.map((raw) => {
  const red = raw.startsWith("*"), s = red ? raw.slice(1) : raw;
  return { s, red, size: red ? Math.min(180, Math.floor(1700 / Math.max(s.length, 1))) : Math.min(100, Math.floor(1900 / Math.max(s.length, 1))) };
});

const prepare = (tl: Timeline, cfg: VideoCfg) => {
  const { T } = timing(tl);
  const res = (a: At | undefined, base: number): number => {
    if (a === undefined || a === null) return base;
    if (typeof a === "number") return a;
    const s = String(a).trim();
    if (s.startsWith("cue:")) {
      const [w, fb] = s.slice(4).split("|");
      const from = fb ? res(fb.replace(/[+-][\d.]+$/, ""), base) : base;
      try {
        return T.cue(w.trim(), from);
      } catch {
        return fb ? res(fb, base) : base + 0.3;
      }
    }
    const m = s.match(/^([A-Za-z_][\w-]*?)?(\.end)?\s*([+-]\s*[\d.]+)?$/);
    if (!m) return base;
    const off = m[3] ? parseFloat(m[3].replace(/\s/g, "")) : 0;
    if (!m[1]) return base + off;
    try {
      return (m[2] ? T.end(m[1]) : T.start(m[1])) + off;
    } catch {
      return base + off;
    }
  };
  const starts = cfg.scenes.map((s, i) => (i === 0 ? 0 : res(s.at, 0)));
  const sc = cfg.scenes.map((s, i) => ({ ...s, A: starts[i], E: i + 1 < starts.length ? starts[i + 1] : tl.duration + 5 }));
  return { res, sc };
};

export const Video: React.FC<VideoProps> = ({ slug, tl, cfg, brand }) => {
  const { res, sc } = useMemo(() => prepare(tl, cfg), [tl, cfg]);
  const t = useTime();
  const thumb = t < THUMB_UNTIL;
  const ti = Math.min(cfg.thumb?.scene ?? 0, sc.length - 1);
  const cur = thumb ? sc[ti] : sc.filter((s) => t >= s.A - 0.01).pop() ?? sc[0];
  const sceneO = (i: number) => (thumb ? (i === ti ? 1 : 0) : Math.min(i === 0 ? 1 : kf(t, [sc[i].A - 0.35, sc[i].A], [0, 1]), kf(t, [sc[i].E - 0.35, sc[i].E], [1, 0])));
  const red = thumb ? 0.12 : sc.reduce((a, s, i) => a + sceneO(i) * (s.red ?? 0), 0);
  const warm = sc.reduce((a, s, i) => a + sceneO(i) * (s.warm ?? 0), 0);
  const shk = thumb ? 0 : (cfg.shake ?? []).reduce<number>((a, m) => a + shake(t, res(m, 0), 14), 0);

  /** mốc xuất hiện của 1 phần tử (mặc định đầu cảnh) */
  const appearAt = (it: Item, A: number) => res(it.at, A);

  const drawItem = (it: Item, s: (typeof sc)[number], key: number) => {
    const spec = SPEC[it.t];
    if (!spec || it.t === "tag") return null;
    const A = appearAt(it, s.A);
    const until = it.until !== undefined ? res(it.until, s.A) : 1e9;
    if (!thumb && (t < A || t > until)) return null;
    // tham số: mặc định trong catalog → JSON → set (đổi theo mốc) → anim (chạy số)
    const v: Record<string, any> = {};
    for (const [k, ps] of Object.entries<any>(spec.params)) if (ps.default !== undefined) v[k] = ps.default;
    for (const [k, val] of Object.entries(it)) if (!["t", "at", "until", "to", "anim", "set", "sfx"].includes(k)) v[k] = val;
    for (const [k, list] of Object.entries<any>(it.set ?? {})) for (const [m, val] of list) if (thumb || t >= res(m, s.A)) v[k] = val;
    for (const [k, a] of Object.entries<any>(it.anim ?? {})) {
      const ta = res(a[0], s.A), tb = Math.max(res(a[1], s.A), ta + 0.05);
      v[k] = thumb ? (a[2] + a[3]) / 2 : kf(t, [ta, tb], [a[2], a[3]]);
    }
    if (v.color !== undefined) v.color = col(v.color);
    let x = v.x ?? 540, y = v.y ?? 1340;
    if (it.to) {
      const k = thumb ? 0.5 : kf(t, [A, Math.max(A + 0.1, Math.min(s.E, tl.duration) - 0.3)], [0, 1]);
      x += (it.to[0] - x) * k;
      y += (it.to[1] - y) * k;
    }
    const o = (thumb ? 1 : Math.min(1, (t - A) / 0.3) * (until < 1e9 ? kf(t, [until - 0.25, until], [1, 0]) : 1)) * (v.o ?? 1);
    const size = v.s ?? 1;
    let el: React.ReactNode;
    if (DECOR[it.t]) {
      el = DECOR[it.t]({ t, A, x, y, s: size, o, p: thumb ? 1 : pop(t, A), key, v });
      if (v.flip && !["ear", "palm"].includes(it.t)) el = <g transform={`translate(${2 * x},0) scale(-1,1)`}>{el}</g>;
    } else {
      const vk = V_KEY[it.t];
      const tp: TP = { k: it.t, x, y, s: size, v: vk && v[vk] !== undefined ? Number(v[vk]) : undefined, c: it.t === "ricebin" && v.scrape ? "scrape" : v.color, icon: v.icon, label: v.label, flip: !!v.flip };
      if (it.t === "beam") Object.assign(tp, { x2: it.toX ?? 540, y2: it.toY ?? 1300 });
      const k = thumb ? 0.5 : kf(t, [A, Math.max(A + 0.1, Math.min(s.E, tl.duration) - 0.3)], [0, 1]);
      el = renderProp(tp, { t, A, E: Math.min(s.E, tl.duration), vis: 1, k, p: thumb ? 1 : pop(t, A) }, key);
    }
    return <g key={key} opacity={o}>{el}</g>;
  };

  return (
    <AbsoluteFill style={{ background: "#05070d" }}>
      {slug && <Audio src={staticFile(`${slug}/voice.wav`)} />}
      {brand.music && <Audio src={staticFile(brand.music.file)} volume={brand.music.volume ?? 0.13} loop />}
      <AbsoluteFill style={{ transform: `translate(${shk}px, ${shk * 0.4}px)` }}>
        <NightSky t={t} hue={cur.hue ?? cfg.hue ?? 225} red={0} moon={cur.moon ?? true} />
        {sc.map((s, i) => {
          const o = sceneO(i);
          if (o <= 0) return null;
          return (
            <React.Fragment key={i}>
              {s.bg === "village" && <Village t={t} opacity={o} />}
              {s.bg === "forest" && <Forest t={t} opacity={o} />}
              {(s.bg === "room" || s.bg === "field") && <Svg opacity={o}>{s.bg === "room" ? <DimRoom /> : <Field />}</Svg>}
              <Svg opacity={o}>{(s.items ?? []).map((it, j) => drawItem(it, s, j))}</Svg>
            </React.Fragment>
          );
        })}
        <Svg>
          {warm > 0 && <rect width={1080} height={1920} fill="#ff9a3a" opacity={0.08 * warm} />}
          {red > 0 && <rect width={1080} height={1920} fill="#5a0006" opacity={red} />}
        </Svg>
        <Fog t={t} />
      </AbsoluteFill>
      {thumb ? (
        <>
          <Title t={t} force at={0} until={1} top={200} lines={lines(cfg.thumb?.title ?? sc[0].title)} />
          {cfg.thumb?.badge && <Tag t={t} at={-1} x={540} y={cfg.thumb.badgeY ?? 1240} text={cfg.thumb.badge} color={TC.gold} size={64} />}
        </>
      ) : (
        sc.map((s, i) => (
          <React.Fragment key={i}>
            {s.title && <Title t={t} at={s.A} until={s.E} lines={lines(s.title)} />}
            {(s.items ?? []).filter((it) => it.t === "tag").map((g, j) => (
              <Tag key={j} t={t} at={res(g.at ?? "+0.3", s.A)} until={g.until !== undefined ? res(g.until, s.A) : s.E} x={g.x ?? 540} y={g.y ?? 700} text={g.text} color={col(g.color ?? "cream")} size={g.size ?? 62} />
            ))}
          </React.Fragment>
        ))
      )}
      {!thumb && <DarkCaptions t={t} tl={tl} />}
      {cfg.note && !thumb && <DarkSources t={t} at={res(cfg.note.at, 0)} text={cfg.note.text} />}
      {slug && <Sfx at={0.2} src="wind" volume={0.3} dur={150} />}
      {sc.slice(1).map((s, i) => (s.whoosh === false ? null : <Sfx key={i} at={s.A} src="whoosh" volume={0.3} />))}
      {sc.map((s, i) => (s.red ? <Sfx key={`r${i}`} at={s.A + 0.2} src="boom" volume={0.3} /> : null))}
      {sc.flatMap((s, i) => (s.items ?? []).map((it, j) => {
        const src = it.sfx ?? (it.t === "tag" ? "pop" : null);
        return src ? <Sfx key={`i${i}-${j}`} at={res(it.at ?? (it.t === "tag" ? "+0.3" : undefined), s.A)} src={src} volume={0.25} /> : null;
      }))}
      {cfg.sfx?.map(([m, src, vol], i) => <Sfx key={`x${i}`} at={res(m, 0)} src={src} volume={vol ?? 0.3} />)}
    </AbsoluteFill>
  );
};

const EMPTY_TL: Timeline = { duration: 3, beats: [{ id: "hook", text: "", start: 0.1, dur: 2.8 }], cues: [] };
export const videoDefaults: VideoProps = { slug: "", tl: EMPTY_TL, cfg: { scenes: [{ at: "hook", bg: "village", title: ["XEM THỬ"], items: [{ t: "ghost" }] }] }, brand: { music: null } };
export const calcMeta: CalculateMetadataFunction<VideoProps> = ({ props }) => ({ durationInFrames: Math.max(30, Math.ceil(props.tl.duration * 30)) });
