import React from "react";
import { ACCENT, FONT, Fill, ICONS, INK, PAPER, Stroke } from "./icons";
import type { ArtName } from "./habitsScript";

type Draw = (p: number) => React.ReactNode;

const BUBBLE =
  "M70 120 Q70 80 110 80 L290 80 Q330 80 330 120 L330 240 Q330 280 290 280 L190 280 L130 330 L140 280 L110 280 Q70 280 70 240 Z";

const Dots: React.FC<{ p: number; color: string }> = ({ p, color }) => (
  <Fill p={p} delay={0.4}>
    <circle cx={150} cy={180} r={14} fill={color} />
    <circle cx={200} cy={180} r={14} fill={color} />
    <circle cx={250} cy={180} r={14} fill={color} />
  </Fill>
);

const LOOP_BOXES = [
  { x: 40, y: 80, label: "PEMICU" },
  { x: 220, y: 80, label: "KEINGINAN" },
  { x: 220, y: 240, label: "TINDAKAN" },
  { x: 40, y: 240, label: "HADIAH" },
];

// The connectors between the four boxes, chevrons included so the loop's
// direction reads: PEMICU -> KEINGINAN -> TINDAKAN -> HADIAH -> PEMICU turns
// clockwise, and the four laws run the same machine backwards.
const CLOCKWISE =
  "M186 120 L214 120 M204 112 L214 120 L204 128" +
  " M290 166 L290 234 M282 224 L290 234 L298 224" +
  " M214 280 L186 280 M196 272 L186 280 L196 288" +
  " M110 236 L110 164 M102 174 L110 164 L118 174";

const ANTICLOCKWISE =
  "M214 120 L186 120 M196 112 L186 120 L196 128" +
  " M290 234 L290 166 M282 176 L290 166 L298 176" +
  " M186 280 L214 280 M204 272 L214 280 L204 288" +
  " M110 164 L110 236 M102 226 L110 236 L118 226";

/** The four-box habit loop, with its first `lit` stages filled in. */
const loop = (lit: number, arrows = CLOCKWISE, arrowColor = INK): Draw => (p) => (
  <>
    <Stroke d={arrows} p={p} delay={0.6} w={8} color={arrowColor} />
    {LOOP_BOXES.map((box, i) => {
      const on = i < lit;
      return (
        <Fill key={box.label} p={p} delay={i * 0.18}>
          <rect x={box.x} y={box.y} width={140} height={80} rx={14} fill={on ? INK : PAPER} stroke={INK} strokeWidth={6} />
          <text
            x={box.x + 70}
            y={box.y + 49}
            textAnchor="middle"
            fontFamily={FONT}
            fontSize={20}
            fontWeight={800}
            fill={on ? PAPER : INK}
          >
            {box.label}
          </text>
        </Fill>
      );
    })}
  </>
);

export const HABIT_ART: Record<ArtName, Draw> = {
  tired: (p) => (
    <>
      <Stroke d="M70 200 a130 130 0 1 0 260 0 a130 130 0 1 0 -260 0" p={p} w={10} />
      <Stroke d="M140 190 L180 200 M260 190 L220 200" p={p} delay={0.2} w={10} />
      <Stroke d="M150 280 Q200 250 250 280" p={p} delay={0.35} w={10} />
      <Stroke d="M330 110 q18 34 0 48 q-18 -14 0 -48 Z" p={p} delay={0.5} w={8} color={ACCENT} />
    </>
  ),

  // The feed being scrolled: headlines that never resolve into words, so no
  // real article is reproduced on screen.
  feed: (p) => (
    <>
      <defs>
        <filter id="habit-news-blur" x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="3.4" />
        </filter>
      </defs>
      <Stroke d="M138 40 H262 Q290 40 290 68 V332 Q290 360 262 360 H138 Q110 360 110 332 V68 Q110 40 138 40 Z" p={p} w={10} />
      <g filter="url(#habit-news-blur)">
        {[0, 1, 2].map((k) => {
          const y = 82 + k * 96 - p * 48;
          return (
            <Fill key={k} p={p} delay={0.28 + k * 0.08}>
              <rect x={128} y={y} width={144} height={34} rx={8} fill={INK} opacity={0.34} />
              <rect x={128} y={y + 44} width={144} height={14} rx={6} fill={INK} opacity={0.2} />
              <rect x={128} y={y + 64} width={96} height={12} rx={5} fill={ACCENT} opacity={0.24} />
            </Fill>
          );
        })}
      </g>
    </>
  ),

  question: (p) => (
    <>
      <Stroke d="M150 140 Q150 60 200 60 Q250 60 250 120 Q250 170 200 200 L200 240" p={p} w={22} />
      <Fill p={p} delay={0.5}>
        <circle cx={200} cy={312} r={15} fill={INK} />
      </Fill>
    </>
  ),

  ab: (p) => (
    <>
      <Stroke d="M40 110 H180 V290 H40 Z" p={p} w={10} />
      <Stroke d="M220 110 H360 V290 H220 Z" p={p} delay={0.2} w={10} color={ACCENT} />
      <Fill p={p} delay={0.5}>
        <text x={110} y={250} textAnchor="middle" fontFamily={FONT} fontSize={130} fontWeight={800} fill={INK}>
          A
        </text>
        <text x={290} y={250} textAnchor="middle" fontFamily={FONT} fontSize={130} fontWeight={800} fill={ACCENT}>
          B
        </text>
      </Fill>
    </>
  ),

  cross: (p) => (
    <>
      <Stroke d="M50 200 a70 70 0 1 0 140 0 a70 70 0 1 0 -140 0" p={p} w={10} />
      <Stroke d="M210 200 a70 70 0 1 0 140 0 a70 70 0 1 0 -140 0" p={p} delay={0.2} w={10} />
      <Stroke d="M60 80 L340 320 M340 80 L60 320" p={p} delay={0.5} w={18} color={ACCENT} />
    </>
  ),

  whisper: (p) => (
    <>
      <Stroke d={BUBBLE} p={p} w={10} />
      <Dots p={p} color={INK} />
    </>
  ),

  book: (p) => ICONS.book(p),

  loop0: loop(0),
  loop1: loop(1),
  loop2: loop(2),
  loop3: loop(3),
  loop4: loop(4),

  loopback: (p) => (
    <>
      <Stroke d="M200 5 a195 195 0 1 1 -1 0" p={p} w={8} color={ACCENT} />
      {loop(4)(p)}
    </>
  ),

  fuel: (p) => (
    <Fill p={p}>
      <path d="M200 40 C270 130 300 180 300 240 A100 100 0 0 1 100 240 C100 180 130 130 200 40 Z" fill={INK} />
    </Fill>
  ),

  // Four fingers up, drawn as the hand it is: the script has the speaker raise
  // a hand to count the laws off.
  four: (p) => (
    <>
      <Stroke d="M124 250 V318 Q124 348 154 348 H270 Q300 348 300 318 V250" p={p} w={12} />
      <Stroke d="M150 254 V128" p={p} delay={0.2} w={26} />
      <Stroke d="M198 254 V104" p={p} delay={0.3} w={26} />
      <Stroke d="M246 254 V116" p={p} delay={0.4} w={26} />
      <Stroke d="M294 254 V146" p={p} delay={0.5} w={26} />
      <Stroke d="M124 292 Q86 278 78 240" p={p} delay={0.6} w={26} color={ACCENT} />
    </>
  ),

  // The same loop, run the other way: the four laws turn the machine backwards.
  reverse: loop(4, ANTICLOCKWISE, ACCENT),

  eyeoff: (p) => (
    <>
      <Stroke d="M40 200 Q200 60 360 200 Q200 340 40 200 Z" p={p} w={10} />
      <Fill p={p} delay={0.3}>
        <circle cx={200} cy={200} r={50} fill={INK} />
      </Fill>
      <Stroke d="M70 70 L330 330" p={p} delay={0.5} w={18} color={ACCENT} />
    </>
  ),

  folder: (p) => (
    <>
      <Fill p={p} delay={0.3}>
        <rect x={140} y={40 + p * 110} width={120} height={180} rx={18} fill={PAPER} stroke={INK} strokeWidth={8} />
      </Fill>
      <path
        d="M50 120 H160 L190 150 H350 V320 H50 Z"
        fill={PAPER}
        stroke={INK}
        strokeWidth={10}
        strokeLinejoin="round"
      />
    </>
  ),

  logout: (p) => (
    <>
      <Stroke d="M70 60 H230 V340 H70 Z" p={p} w={10} />
      <Fill p={p} delay={0.3}>
        <circle cx={206} cy={200} r={9} fill={INK} />
      </Fill>
      <Stroke d="M120 200 H330 M296 166 L330 200 L296 234" p={p} delay={0.4} w={12} color={ACCENT} />
    </>
  ),

  toggle: (p) => (
    <>
      <Stroke d="M80 160 H320 Q360 160 360 205 Q360 250 320 250 H80 Q40 250 40 205 Q40 160 80 160 Z" p={p} w={10} />
      <Fill p={p} delay={0.3}>
        <circle cx={110} cy={205} r={36} fill={INK} />
      </Fill>
    </>
  ),

  bell: (p) => (
    <>
      <Stroke d="M120 270 Q120 110 200 110 Q280 110 280 270 L310 300 H90 Z" p={p} w={10} />
      <Fill p={p} delay={0.3}>
        <circle cx={200} cy={328} r={20} fill={INK} />
      </Fill>
      <Stroke d="M60 70 L340 330" p={p} delay={0.5} w={18} color={ACCENT} />
    </>
  ),

  calm: (p) => (
    <>
      <Stroke d="M70 200 a130 130 0 1 0 260 0 a130 130 0 1 0 -260 0" p={p} w={10} />
      <Stroke d="M130 185 Q150 150 170 185 M230 185 Q250 150 270 185" p={p} delay={0.2} w={10} />
      <Stroke d="M135 235 Q200 310 265 235" p={p} delay={0.4} w={10} color={ACCENT} />
    </>
  ),

  padlock: (p) => (
    <>
      <Stroke d="M140 190 V140 Q140 70 200 70 Q260 70 260 140 V190" p={p} w={12} />
      <Stroke d="M100 190 H300 V340 H100 Z" p={p} delay={0.3} w={10} />
      <Fill p={p} delay={0.6}>
        <circle cx={200} cy={250} r={18} fill={INK} />
      </Fill>
    </>
  ),

  door: (p) => (
    <>
      <Stroke d="M190 60 H340 V340 H190 Z" p={p} w={10} />
      <Fill p={p} delay={0.3}>
        <circle cx={310} cy={200} r={9} fill={INK} />
      </Fill>
      <Stroke d="M40 150 H130 V300 H40 Z" p={p} delay={0.4} w={8} color={ACCENT} />
    </>
  ),

  sad: (p) => (
    <>
      <Stroke d="M70 200 a130 130 0 1 0 260 0 a130 130 0 1 0 -260 0" p={p} w={10} />
      <Fill p={p} delay={0.2}>
        <circle cx={150} cy={170} r={14} fill={INK} />
        <circle cx={250} cy={170} r={14} fill={INK} />
      </Fill>
      <Stroke d="M140 290 Q200 230 260 290" p={p} delay={0.4} w={10} color={ACCENT} />
    </>
  ),

  clock: (p) => (
    <>
      <Stroke d="M60 200 a140 140 0 1 0 280 0 a140 140 0 1 0 -280 0" p={p} w={10} />
      <Stroke d="M200 200 V100 M200 200 L270 240" p={p} delay={0.3} w={12} />
      <Stroke d="M200 60 V40 M340 200 H360 M200 340 V360 M40 200 H60" p={p} delay={0.5} w={8} color={ACCENT} />
    </>
  ),

  env: (p) => {
    const grow = Math.min(1, p * 1.6);
    return (
      <>
        <rect x={90} y={340 - 220 * grow} width={100} height={220 * grow} fill={INK} />
        <rect x={210} y={340 - 110 * grow} width={100} height={110 * grow} fill={ACCENT} />
        <Fill p={p} delay={0.5}>
          <text x={140} y={372} textAnchor="middle" fontFamily={FONT} fontSize={20} fontWeight={800} fill={INK}>
            LINGKUNGAN
          </text>
          <text x={260} y={372} textAnchor="middle" fontFamily={FONT} fontSize={20} fontWeight={800} fill={INK}>
            NIAT
          </text>
        </Fill>
      </>
    );
  },

  split: (p) => (
    <>
      <Stroke d="M40 60 H190 V340 H40 Z" p={p} w={10} />
      <Stroke d="M210 60 H360 V340 H210 Z" p={p} delay={0.2} w={10} />
      <Fill p={p} delay={0.4}>
        {[0, 1, 2, 3, 4].map((k) => (
          <rect key={k} x={62} y={96 + k * 46} width={106} height={28} rx={8} fill={ACCENT} />
        ))}
      </Fill>
      <Fill p={p} delay={0.6}>
        <path
          d="M250 200 L278 228 L330 170"
          fill="none"
          stroke={INK}
          strokeWidth={14}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Fill>
    </>
  ),

  battery: (p) => (
    <>
      <Stroke d="M60 140 H316 V270 H60 Z" p={p} w={10} />
      <Fill p={p} delay={0.3}>
        <rect x={326} y={186} width={18} height={38} fill={INK} />
        <rect x={76} y={156} width={228 * 0.22} height={98} fill={ACCENT} />
      </Fill>
    </>
  ),

  news: (p) => (
    <>
      <Stroke d="M60 60 H340 V340 H60 Z" p={p} w={10} />
      <Fill p={p} delay={0.2}>
        <rect x={90} y={90} width={220} height={60} fill={INK} />
      </Fill>
      <Stroke d="M90 180 H310 M90 215 H310 M90 250 H260 M90 285 H290" p={p} delay={0.4} w={8} />
    </>
  ),

  algo: (p) => (
    <Stroke
      d="M200 200 C240 140 320 140 320 200 C320 260 240 260 200 200 C160 140 80 140 80 200 C80 260 160 260 200 200 Z"
      p={p}
      w={14}
      color={ACCENT}
    />
  ),

  alert: (p) => (
    <>
      <Stroke d="M200 50 L370 340 H30 Z" p={p} w={12} color={ACCENT} />
      <Fill p={p} delay={0.4}>
        <rect x={186} y={140} width={28} height={120} rx={12} fill={INK} />
        <circle cx={200} cy={296} r={16} fill={INK} />
      </Fill>
    </>
  ),

  choose: (p) => (
    <>
      <Stroke d="M50 120 H190 V280 H50 Z" p={p} w={10} />
      <Stroke d="M210 120 H350 V280 H210 Z" p={p} delay={0.2} w={10} />
      <Stroke d="M240 200 L270 230 L330 170" p={p} delay={0.5} w={14} color={ACCENT} />
    </>
  ),

  recap: (p) => (
    <>
      {[
        { x: 80, label: "A", color: INK },
        { x: 200, label: "B", color: INK },
        { x: 320, label: "C", color: ACCENT },
      ].map((c, i) => (
        <Fill key={c.label} p={p} delay={i * 0.2}>
          <circle cx={c.x} cy={200} r={58} fill="none" stroke={c.color} strokeWidth={10} />
          <text x={c.x} y={218} textAnchor="middle" fontFamily={FONT} fontSize={62} fontWeight={800} fill={c.color}>
            {c.label}
          </text>
        </Fill>
      ))}
    </>
  ),

  // The book itself, held: four fingertips over the bottom edge and the thumb
  // up the spine, so it reads as a physical copy rather than an icon.
  answer: (p) => (
    <>
      {ICONS.book(p)}
      <Stroke d="M96 288 V236" p={p} delay={0.55} w={20} />
      <Stroke d="M136 296 V244" p={p} delay={0.62} w={20} />
      <Stroke d="M176 298 V250" p={p} delay={0.69} w={20} />
      <Stroke d="M252 298 V262" p={p} delay={0.76} w={20} />
      <Stroke d="M236 340 Q200 372 164 340" p={p} delay={0.83} w={20} color={ACCENT} />
    </>
  ),

  comment: (p) => (
    <>
      <Stroke d={BUBBLE} p={p} w={10} color={ACCENT} />
      <Dots p={p} color={ACCENT} />
      <Stroke d="M200 344 V382 M174 358 L200 384 L226 358" p={p} delay={0.55} w={10} />
    </>
  ),
};

export const HabitIcon: React.FC<{ art: ArtName; p: number }> = ({ art, p }) => (
  <svg viewBox="0 0 400 400" width={620} height={620}>
    {HABIT_ART[art](p)}
  </svg>
);
