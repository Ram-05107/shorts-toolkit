import React from "react";
import { interpolate } from "remotion";
import type { IconName } from "./script";

export const PAPER = "#f6f1e6";
export const INK = "#171512";
export const ACCENT = "#d8452f";
export const FONT = "Helvetica, Arial, sans-serif";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** A stroked path that draws itself on as `p` goes 0 -> 1. */
export const Stroke: React.FC<{
  d: string;
  p: number;
  delay?: number;
  w?: number;
  color?: string;
}> = ({ d, p, delay = 0, w = 10, color = INK }) => {
  const t = interpolate(p, [delay, Math.min(1, delay + 0.55)], [0, 1], clamp);
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray="1 1"
      strokeDashoffset={1 - t}
    />
  );
};

/** Filled art fades in instead of drawing itself. */
export const Fill: React.FC<{ p: number; delay?: number; children: React.ReactNode }> = ({
  p,
  delay = 0,
  children,
}) => {
  const t = interpolate(p, [delay, Math.min(1, delay + 0.4)], [0, 1], clamp);
  return <g opacity={t}>{children}</g>;
};

/** A small dinosaur: body, tail, neck, head and two legs. */
const DinoShape: React.FC<{
  x?: number;
  y?: number;
  s?: number;
  opacity?: number;
  color?: string;
}> = ({ x = 0, y = 0, s = 1, opacity = 1, color = INK }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
    <ellipse cx={0} cy={0} rx={34} ry={22} fill={color} />
    <path d="M-30 -6 q -28 -12 -46 -2" stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" />
    <path d="M20 -16 q 16 -30 8 -46" stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" />
    <circle cx={32} cy={-64} r={13} fill={color} />
    <path d="M-12 20 l-4 26 M14 20 l4 26" stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" />
  </g>
);

export const ICONS: Record<IconName, (p: number) => React.ReactNode> = {
  teeth: (p) => (
    <>
      <Stroke d="M60 140 Q 60 330 200 330 Q 340 330 340 140" p={p} w={11} />
      <Stroke
        d="M95 160 l20 52 l22 -52 l22 52 l22 -52 l22 52 l22 -52 l22 52 l22 -52 l22 52 l20 -52"
        p={p}
        delay={0.25}
        w={9}
      />
      <Fill p={p} delay={0.55}>
        <circle cx={150} cy={104} r={13} fill={INK} />
        <circle cx={250} cy={104} r={13} fill={INK} />
      </Fill>
    </>
  ),

  window: (p) => (
    <>
      <Stroke d="M70 60 H330 V340 H70 Z" p={p} w={11} />
      <Stroke d="M200 60 V340" p={p} delay={0.15} w={8} />
      <Stroke d="M70 200 H330" p={p} delay={0.22} w={8} />
      <Fill p={p} delay={0.45}>
        <ellipse cx={252} cy={276} rx={44} ry={32} fill={INK} />
        <path d="M292 266 L330 276 L292 286 Z" fill={INK} />
        <circle cx={234} cy={266} r={7} fill={PAPER} />
      </Fill>
    </>
  ),

  meteor: (p) => (
    <>
      <Fill p={p} delay={0.2}>
        <circle cx={162} cy={136} r={64} fill={INK} />
      </Fill>
      <Stroke d="M112 190 L42 268" p={p} w={16} />
      <Stroke d="M152 214 L94 302" p={p} delay={0.1} w={14} />
      <Stroke d="M70 168 L10 214" p={p} delay={0.15} w={12} />
      <Stroke d="M352 334 a 46 46 0 1 1 -92 0 a 46 46 0 1 1 92 0" p={p} delay={0.5} w={8} />
    </>
  ),

  impact: (p) => (
    <>
      <Stroke d="M200 80 a 120 120 0 1 1 -1 0" p={p} w={9} />
      <Stroke d="M200 80 L200 210 L286 262" p={p} delay={0.3} w={8} />
      <Stroke d="M200 210 L126 268" p={p} delay={0.38} w={8} />
      <Stroke d="M200 210 L206 320" p={p} delay={0.46} w={8} />
      <Stroke d="M320 96 L356 62" p={p} delay={0.52} w={8} />
      <Stroke d="M348 150 L384 140" p={p} delay={0.58} w={8} />
      <Stroke d="M300 44 L318 8" p={p} delay={0.64} w={8} />
    </>
  ),

  book: (p) => (
    <>
      <Stroke d="M200 110 C 160 78 100 74 60 88 L60 300 C 100 288 160 292 200 322" p={p} w={9} />
      <Stroke d="M200 110 C 240 78 300 74 340 88 L340 300 C 300 288 240 292 200 322" p={p} delay={0.12} w={9} />
      <Stroke d="M200 110 L200 322" p={p} delay={0.22} w={9} />
      <Stroke d="M92 140 L168 156 M92 190 L168 206 M92 240 L168 256" p={p} delay={0.4} w={6} />
      <Stroke d="M232 156 L308 140 M232 206 L308 190 M232 256 L308 240" p={p} delay={0.5} w={6} />
    </>
  ),

  strata: (p) => (
    <>
      <Stroke d="M30 108 C 110 88 290 128 370 106" p={p} w={9} />
      <Stroke d="M30 156 C 110 136 290 176 370 154" p={p} delay={0.1} w={9} />
      <Stroke d="M30 182 C 110 162 290 202 370 180" p={p} delay={0.16} w={18} color={ACCENT} />
      <Stroke d="M30 228 C 110 208 290 248 370 226" p={p} delay={0.22} w={9} />
      <Stroke d="M30 300 C 110 280 290 320 370 298" p={p} delay={0.3} w={9} />
    </>
  ),

  element: (p) => (
    <>
      <Stroke d="M110 78 H290 V322 H110 Z" p={p} w={10} />
      <Fill p={p} delay={0.35}>
        <text x={200} y={132} textAnchor="middle" fontFamily={FONT} fontSize={30} fontWeight={700} fill={ACCENT}>
          77
        </text>
        <text x={200} y={228} textAnchor="middle" fontFamily={FONT} fontSize={104} fontWeight={800} fill={INK}>
          Ir
        </text>
        <text x={200} y={284} textAnchor="middle" fontFamily={FONT} fontSize={24} fontWeight={700} fill={INK} opacity={0.55}>
          IRIDIUM
        </text>
      </Fill>
    </>
  ),

  silhouettes: (p) => {
    const gone = (delay: number) => interpolate(p, [delay, delay + 0.3], [0.9, 0], clamp);
    const stays = interpolate(p, [0.5, 0.85], [0, 1], clamp);
    return (
      <>
        <DinoShape x={110} y={140} s={0.6} opacity={gone(0.25)} />
        <DinoShape x={272} y={152} s={0.52} opacity={gone(0.35)} />
        <DinoShape x={186} y={224} s={0.46} opacity={gone(0.45)} />
        <DinoShape x={200} y={330} s={0.34} opacity={stays} color={ACCENT} />
      </>
    );
  },

  crater: (p) => (
    <>
      <Stroke d="M200 80 a 120 120 0 1 1 -1 0" p={p} w={10} />
      <Stroke d="M200 140 a 60 60 0 1 1 -1 0" p={p} delay={0.2} w={9} />
      <Stroke d="M200 190 a 10 10 0 1 1 -1 0" p={p} delay={0.35} w={9} />
      <Stroke d="M200 80 L200 22 M200 320 L200 378 M320 200 L378 200 M80 200 L22 200" p={p} delay={0.5} w={7} />
    </>
  ),

  map: (p) => (
    <>
      <Stroke d="M50 70 H350 V330 H50 Z" p={p} w={9} />
      <Stroke d="M50 156 H350 M50 242 H350 M156 70 V330 M244 70 V330" p={p} delay={0.18} w={5} />
      <Stroke d="M170 152 a 70 70 0 1 1 -1 0" p={p} delay={0.42} w={9} color={ACCENT} />
      <Stroke d="M238 218 L292 272 M238 272 L292 218" p={p} delay={0.55} w={9} color={ACCENT} />
    </>
  ),

  bird: (p) => (
    <>
      <Fill p={p} delay={0.15}>
        <ellipse cx={206} cy={206} rx={104} ry={80} fill={INK} />
        <path d="M300 190 L372 210 L300 232 Z" fill={INK} />
      </Fill>
      <Fill p={p} delay={0.4}>
        <circle cx={258} cy={176} r={12} fill={PAPER} />
      </Fill>
      <Stroke d="M180 284 L180 330 M180 330 L152 356 M180 330 L208 356" p={p} delay={0.5} w={9} />
      <Stroke d="M148 196 C 190 156 232 200 278 166" p={p} delay={0.6} w={9} color={PAPER} />
    </>
  ),

  feather: (p) => (
    <>
      <Stroke d="M200 342 L200 56" p={p} w={9} />
      <Stroke d="M200 300 C 152 272 92 212 62 132 C 132 152 192 212 200 272" p={p} delay={0.2} w={8} />
      <Stroke d="M200 300 C 248 272 308 212 338 132 C 268 152 208 212 200 272" p={p} delay={0.32} w={8} />
      <Stroke d="M200 220 L164 236 M200 220 L236 236 M200 168 L172 186 M200 168 L228 186" p={p} delay={0.5} w={6} />
    </>
  ),

  egg: (p) => (
    <>
      <Stroke
        d="M200 70 C 275 70 330 175 330 250 C 330 320 272 355 200 355 C 128 355 70 320 70 250 C 70 175 125 70 200 70 Z"
        p={p}
        w={10}
      />
      <Stroke d="M200 70 L176 130 L212 156 L180 214 L214 240 L186 300" p={p} delay={0.35} w={8} />
    </>
  ),

  runner: (p) => (
    <>
      <DinoShape x={214} y={230} s={0.82} opacity={interpolate(p, [0, 0.25], [0, 1], clamp)} />
      <Stroke d="M40 176 L112 176 M40 226 L96 226 M40 276 L112 276" p={p} delay={0.4} w={8} />
      <Stroke d="M300 140 q 24 -20 48 0 M312 108 q 24 -20 48 0" p={p} delay={0.5} w={7} color={ACCENT} />
    </>
  ),

  bone: (p) => (
    <>
      <Stroke d="M152 124 L248 276" p={p} w={26} />
      <Fill p={p} delay={0.3}>
        <circle cx={140} cy={108} r={26} fill={INK} />
        <circle cx={170} cy={134} r={26} fill={INK} />
        <circle cx={260} cy={292} r={26} fill={INK} />
        <circle cx={230} cy={266} r={26} fill={INK} />
      </Fill>
    </>
  ),

  chicken: (p) => (
    <>
      <Fill p={p} delay={0.15}>
        <ellipse cx={200} cy={222} rx={94} ry={78} fill={INK} />
        <path d="M290 206 L350 220 L290 236 Z" fill={INK} />
      </Fill>
      <Stroke d="M168 130 q 14 -34 30 0 q 14 -34 30 0 q 14 -34 30 0" p={p} delay={0.4} w={10} color={ACCENT} />
      <Fill p={p} delay={0.5}>
        <circle cx={252} cy={196} r={11} fill={PAPER} />
      </Fill>
      <Stroke d="M176 296 L176 342 M224 296 L224 342" p={p} delay={0.6} w={10} />
      <Stroke d="M176 342 L150 358 M176 342 L200 358 M224 342 L200 358 M224 342 L250 358" p={p} delay={0.7} w={7} />
    </>
  ),

  seed: (p) => (
    <>
      <Fill p={p} delay={0.2}>
        <ellipse cx={150} cy={192} rx={30} ry={22} transform="rotate(-25 150 192)" fill={INK} />
        <ellipse cx={228} cy={162} rx={28} ry={20} transform="rotate(18 228 162)" fill={INK} />
        <ellipse cx={202} cy={254} rx={32} ry={23} transform="rotate(-8 202 254)" fill={INK} />
        <ellipse cx={288} cy={238} rx={24} ry={18} transform="rotate(30 288 238)" fill={INK} />
      </Fill>
      <Stroke d="M60 322 C 120 300 300 300 350 320" p={p} delay={0.45} w={8} />
    </>
  ),

  flock: (p) => (
    <>
      <Stroke d="M62 158 q 34 -36 68 0 q 34 -36 68 0" p={p} w={9} />
      <Stroke d="M176 250 q 28 -30 56 0 q 28 -30 56 0" p={p} delay={0.2} w={9} />
      <Stroke d="M250 136 q 24 -26 48 0 q 24 -26 48 0" p={p} delay={0.34} w={9} />
      <Stroke d="M118 330 q 22 -24 44 0 q 22 -24 44 0" p={p} delay={0.48} w={9} />
      <Stroke d="M300 320 q 18 -20 36 0 q 18 -20 36 0" p={p} delay={0.6} w={7} />
    </>
  ),
};

export const Icon: React.FC<{ name: IconName; p: number }> = ({ name, p }) => {
  const draw = ICONS[name];
  if (!draw) return null;
  return (
    <svg viewBox="0 0 400 400" width={620} height={620}>
      {draw(p)}
    </svg>
  );
};

export const StickGuy: React.FC<{ p: number }> = ({ p }) => (
  <svg
    viewBox="0 0 200 260"
    width={150}
    height={195}
    style={{ position: "absolute", left: 46, top: 760 }}
  >
    <Stroke d="M100 78 a 30 30 0 1 1 -1 0" p={p} w={9} />
    <Stroke d="M100 112 L100 172" p={p} delay={0.12} w={9} />
    <Stroke d="M100 128 L56 104 M100 128 L146 96" p={p} delay={0.24} w={9} />
    <Stroke d="M100 172 L74 232 M100 172 L128 232" p={p} delay={0.34} w={9} />
    <Fill p={p} delay={0.5}>
      <circle cx={92} cy={44} r={4} fill={INK} />
      <circle cx={110} cy={44} r={4} fill={INK} />
    </Fill>
  </svg>
);
