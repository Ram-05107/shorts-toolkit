import React from "react";
import { interpolate } from "remotion";
import type { IconName } from "./script";

export const PAPER = "#f6f1e6";
export const INK = "#171512";
export const ACCENT = "#d8452f";
export const FONT = "Helvetica, Arial, sans-serif";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** A stroked path that draws itself on as `p` goes 0 -> 1. */
const Stroke: React.FC<{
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
const Fill: React.FC<{ p: number; delay?: number; children: React.ReactNode }> = ({
  p,
  delay = 0,
  children,
}) => {
  const t = interpolate(p, [delay, Math.min(1, delay + 0.4)], [0, 1], clamp);
  return <g opacity={t}>{children}</g>;
};

export const ICONS: Record<IconName, (p: number) => React.ReactNode> = {
  egg: (p) => (
    <>
      <Stroke
        d="M200 70 C 275 70 330 175 330 250 C 330 320 272 355 200 355 C 128 355 70 320 70 250 C 70 175 125 70 200 70 Z"
        p={p}
        w={10}
      />
      <Stroke d="M140 220 C 165 250 235 250 260 220" p={p} delay={0.4} w={8} />
    </>
  ),

  crack: (p) => (
    <>
      <Stroke
        d="M200 70 C 275 70 330 175 330 250 C 330 320 272 355 200 355 C 128 355 70 320 70 250 C 70 175 125 70 200 70 Z"
        p={p}
        w={10}
      />
      <Stroke d="M200 70 L176 130 L212 156 L180 214 L214 240 L186 300" p={p} delay={0.35} w={8} />
    </>
  ),

  drumstick: (p) => (
    <>
      <Fill p={p} delay={0.25}>
        <ellipse cx={248} cy={132} rx={86} ry={70} transform="rotate(-20 248 132)" fill={INK} />
      </Fill>
      <Stroke d="M196 186 L118 288" p={p} w={26} />
      <Fill p={p} delay={0.45}>
        <circle cx={104} cy={306} r={20} fill={INK} />
        <circle cx={132} cy={322} r={20} fill={INK} />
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

  feather: (p) => (
    <>
      <Stroke d="M200 342 L200 56" p={p} w={9} />
      <Stroke d="M200 300 C 152 272 92 212 62 132 C 132 152 192 212 200 272" p={p} delay={0.2} w={8} />
      <Stroke d="M200 300 C 248 272 308 212 338 132 C 268 152 208 212 200 272" p={p} delay={0.32} w={8} />
      <Stroke d="M200 220 L164 236 M200 220 L236 236 M200 168 L172 186 M200 168 L228 186" p={p} delay={0.5} w={6} />
    </>
  ),

  foot: (p) => (
    <>
      <Stroke d="M200 70 L200 220" p={p} w={14} />
      <Stroke d="M200 220 L124 328" p={p} delay={0.12} w={13} />
      <Stroke d="M200 220 L200 340" p={p} delay={0.22} w={13} />
      <Stroke d="M200 220 L276 328" p={p} delay={0.32} w={13} />
      <Stroke d="M124 328 L106 354 M200 340 L200 366 M276 328 L294 354" p={p} delay={0.45} w={10} />
      <Stroke d="M172 120 L186 150 M228 120 L214 150 M200 174 L200 200" p={p} delay={0.55} w={6} />
    </>
  ),

  cassowary: (p) => (
    <>
      <Fill p={p} delay={0.2}>
        <ellipse cx={200} cy={240} rx={100} ry={86} fill={INK} />
      </Fill>
      <Stroke d="M170 168 C 176 108 190 70 214 54" p={p} w={24} />
      <Fill p={p} delay={0.35}>
        <circle cx={222} cy={48} r={30} fill={INK} />
      </Fill>
      <Stroke d="M250 44 L316 58 L250 74" p={p} delay={0.45} w={9} />
      <Stroke d="M196 28 l14 -24 M220 20 l10 -26 M244 24 l18 -22" p={p} delay={0.55} w={9} />
      <Stroke d="M176 320 L176 366 M228 320 L228 366" p={p} delay={0.62} w={11} />
    </>
  ),

  ostrich: (p) => (
    <>
      <Fill p={p} delay={0.2}>
        <ellipse cx={186} cy={236} rx={96} ry={74} fill={INK} />
      </Fill>
      <Stroke d="M238 196 C 274 146 286 104 292 70" p={p} delay={0.3} w={18} />
      <Fill p={p} delay={0.4}>
        <circle cx={296} cy={54} r={22} fill={INK} />
      </Fill>
      <Stroke d="M316 52 L358 64 L316 76" p={p} delay={0.5} w={8} />
      <Stroke d="M156 300 L136 370 M200 300 L210 370" p={p} delay={0.56} w={10} />
      <Stroke d="M16 186 L96 186 M16 236 L86 236 M36 286 L106 286" p={p} delay={0.7} w={8} />
    </>
  ),

  wishbone: (p) => (
    <>
      <Stroke d="M112 92 C 112 242 200 282 200 352" p={p} w={15} />
      <Stroke d="M288 92 C 288 242 200 282 200 352" p={p} delay={0.15} w={15} />
      <Fill p={p} delay={0.5}>
        <circle cx={112} cy={88} r={19} fill={INK} />
        <circle cx={288} cy={88} r={19} fill={INK} />
      </Fill>
    </>
  ),

  dna: (p) => (
    <>
      <Stroke d="M132 62 C 252 142 132 242 252 342" p={p} w={11} />
      <Stroke d="M268 62 C 148 142 268 242 148 342" p={p} delay={0.15} w={11} />
      <Stroke
        d="M158 122 L246 122 M132 182 L272 182 M148 242 L252 242 M158 302 L246 302"
        p={p}
        delay={0.4}
        w={7}
      />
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
