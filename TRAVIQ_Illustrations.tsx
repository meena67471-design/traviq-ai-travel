/**
 * TRAVIQ illustration & motion system — single-file edition.
 * Original SVG characters animated with Framer Motion. Drop this file anywhere in your React app.
 *
 * npm i framer-motion
 *
 * Colours: edit the `c` palette below to match your exact Figma tokens.
 * Respects prefers-reduced-motion (static pose is shown instead of animation).
 * Success / found states must be mounted only AFTER the real operation succeeds (see useAsyncStatus).
 */
import { useCallback, useState } from 'react';
import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

// ───────────── tokens.ts ─────────────
/**
 * TRAVIQ illustration palette.
 * Values approximate the Figma screens (deep green, warm orange, cream).
 * To match exact Figma values, change them HERE ONLY — every illustration reads from this file.
 */
export const c = {
  green: '#1F4E3D',
  greenMid: '#2F7A5C',
  greenSoft: '#D3E7DB',
  orange: '#F2A25C',
  orangeDeep: '#E8833A',
  peach: '#FCE3D2',
  cream: '#F6F1E7',
  sand: '#EBDDC3',
  ink: '#23302B',
  white: '#FFFFFF',
  coral: '#E8705B',
  sky: '#C4E3E8',
  sun: '#F7D774',
  skin: ['#F3CDA6', '#D9A27A', '#A8714B', '#7A4B2E'],
  hair: ['#2A1A12', '#5B3A24', '#8A5A2B', '#1E1E1E'],
} as const;

// ───────────── parts/motion.tsx ─────────────

/** A looping keyframe track. */
export interface Loop {
  frames: number[];
  duration?: number;
  delay?: number;
  times?: number[];
  repeatDelay?: number;
  ease?: 'linear' | 'easeInOut' | 'easeOut' | 'easeIn';
}

interface MoveProps {
  x?: Loop;
  y?: Loop;
  rotate?: Loop;
  scale?: Loop;
  scaleX?: Loop;
  scaleY?: Loop;
  opacity?: Loop;
  /** Transform origin as a fraction of the element's own bounding box. */
  originX?: number;
  originY?: number;
  children: ReactNode;
}

/**
 * Continuous looping motion for an SVG group.
 * Renders a plain static <g> when the user prefers reduced motion,
 * so every illustration has a built-in static alternative.
 */
export function Move({ children, originX = 0.5, originY = 0.5, ...loops }: MoveProps) {
  const reduce = useReducedMotion();
  const animate: Record<string, number[]> = {};
  const transition: Record<string, unknown> = {};
  for (const [key, loop] of Object.entries(loops)) {
    if (!loop) continue;
    animate[key] = loop.frames;
    transition[key] = {
      duration: loop.duration ?? 3,
      delay: loop.delay ?? 0,
      times: loop.times,
      ease: loop.ease ?? 'easeInOut',
      repeat: Infinity,
      repeatDelay: loop.repeatDelay ?? 0,
    };
  }
  if (reduce || Object.keys(animate).length === 0) return <g>{children}</g>;
  return (
    <motion.g animate={animate} transition={transition} style={{ originX, originY }}>
      {children}
    </motion.g>
  );
}

interface PopProps {
  children: ReactNode;
  delay?: number;
  from?: number;
  y?: number;
  originX?: number;
  originY?: number;
}

/** One-shot spring entrance. Mount it only when the real app state is reached. */
export function Pop({ children, delay = 0, from = 0.6, y = 0, originX = 0.5, originY = 0.5 }: PopProps) {
  const reduce = useReducedMotion();
  if (reduce) return <g>{children}</g>;
  return (
    <motion.g
      initial={{ opacity: 0, scale: from, y }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18, delay }}
      style={{ originX, originY }}
    >
      {children}
    </motion.g>
  );
}

export const blink = (delay = 0): Loop => ({
  frames: [1, 1, 0.1, 1, 1],
  times: [0, 0.46, 0.5, 0.54, 1],
  duration: 4.6,
  delay,
});
export const bob = (amp = 2, duration = 3.2, delay = 0): Loop => ({ frames: [0, -amp, 0], duration, delay });
export const sway = (deg = 4, duration = 3.6, delay = 0): Loop => ({ frames: [-deg, deg, -deg], duration, delay });

// ───────────── parts/Frame.tsx ─────────────

export interface IllustrationProps {
  className?: string;
  /** Accessible description. Omit for purely decorative use (hidden from screen readers). */
  title?: string;
}

/** Responsive SVG wrapper. Fixed aspect ratio via viewBox, so it never shifts layout. */
export function Frame({
  viewBox = '0 0 400 300',
  title,
  className,
  children,
}: IllustrationProps & { viewBox?: string; children: ReactNode }) {
  return (
    <svg
      viewBox={viewBox}
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
      preserveAspectRatio="xMidYMid meet"
      style={{ display: 'block', width: '100%', height: 'auto', overflow: 'visible' }}
    >
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

// ───────────── parts/Figure.tsx ─────────────

export interface Pose {
  /** Resting angle in degrees. Left arm: + swings outward. Right arm: - swings outward. */
  base?: number;
  /** Optional looping motion, relative to base. */
  swing?: Loop;
}
export type HairStyle = 'short' | 'bun' | 'long' | 'curly' | 'cap';

export interface FigureProps {
  skin?: string;
  hair?: string;
  hairStyle?: HairStyle;
  hat?: string;
  shirt?: string;
  pants?: string;
  shoes?: string;
  x?: number;
  y?: number;
  scale?: number;
  flip?: boolean;
  left?: Pose;
  right?: Pose;
  leftHand?: ReactNode;
  rightHand?: ReactNode;
  /** Drawn behind the torso (backpacks, wings…). */
  behind?: ReactNode;
  /** Drawn over the torso (aprons, camera straps…). */
  front?: ReactNode;
  /** Drawn over the head (chef hat, headset…). */
  headwear?: ReactNode;
  mouth?: 'smile' | 'open' | 'o';
  blinkDelay?: number;
  breathe?: boolean;
}

function Arm({ side, pose, skin, sleeve, hand }: { side: 'left' | 'right'; pose?: Pose; skin: string; sleeve: string; hand?: ReactNode }) {
  const sx = side === 'left' ? 30 : 70;
  const base = pose?.base ?? (side === 'left' ? 6 : -6);
  return (
    <g transform={`translate(${sx} 57)`}>
      <g transform={`rotate(${base})`}>
        <Move rotate={pose?.swing} originX={0.5} originY={0}>
          {/* invisible symmetric box so the rotation origin is always the shoulder */}
          <rect x={-40} y={-2} width={80} height={1} fill="none" />
          <rect x={-6} y={0} width={12} height={36} rx={6} fill={skin} />
          <rect x={-6.5} y={-2} width={13} height={20} rx={6} fill={sleeve} />
          <circle cx={0} cy={38} r={6.5} fill={skin} />
          {hand ? <g transform="translate(0 38)">{hand}</g> : null}
        </Move>
      </g>
    </g>
  );
}

function Hair({ style, color }: { style: HairStyle; color: string }) {
  switch (style) {
    case 'bun':
      return (
        <g fill={color}>
          <path d="M32 29 C31 10 69 10 68 29 C62 20 40 20 32 29Z" />
          <circle cx={50} cy={10} r={8} />
        </g>
      );
    case 'long':
      return <path fill={color} d="M31 32 C27 6 73 6 69 32 L70 60 L61 60 L62 27 C54 21 46 21 38 27 L39 60 L30 60Z" />;
    case 'curly':
      return (
        <g fill={color}>
          {[34, 42, 50, 58, 66].map((cx, i) => (
            <circle key={cx} cx={cx} cy={i % 2 ? 14 : 17} r={9} />
          ))}
          <circle cx={31} cy={28} r={6} />
          <circle cx={69} cy={28} r={6} />
        </g>
      );
    case 'cap':
      return <path fill={color} d="M32 27 C30 6 70 6 68 27 C60 20 40 20 32 27Z" />;
    default:
      return <path fill={color} d="M32 28 C31 9 69 9 68 28 C62 19 40 19 32 28Z" />;
  }
}

/**
 * The TRAVIQ character: one body rig shared by every illustration so the whole
 * set reads as a single family. Vary skin, hair, clothing and props for variety.
 */
export function Figure({
  skin = c.skin[1],
  hair = c.hair[0],
  hairStyle = 'short',
  hat,
  shirt = c.orange,
  pants = c.green,
  shoes = c.ink,
  x = 0,
  y = 0,
  scale = 1,
  flip = false,
  left,
  right,
  leftHand,
  rightHand,
  behind,
  front,
  headwear,
  mouth = 'smile',
  blinkDelay = 0,
  breathe = true,
}: FigureProps) {
  const t = flip ? `translate(${x + 100 * scale} ${y}) scale(${-scale} ${scale})` : `translate(${x} ${y}) scale(${scale})`;
  return (
    <g transform={t}>
      <Move y={breathe ? bob(1.5, 3.4) : undefined}>
        {behind}
        {/* legs */}
        <rect x={34} y={104} width={14} height={56} rx={7} fill={pants} />
        <rect x={52} y={104} width={14} height={56} rx={7} fill={pants} />
        <ellipse cx={39} cy={163} rx={10} ry={5} fill={shoes} />
        <ellipse cx={61} cy={163} rx={10} ry={5} fill={shoes} />
        {/* neck + torso */}
        <rect x={45} y={42} width={10} height={14} rx={4} fill={skin} />
        <path d="M30 54 Q50 47 70 54 L72 110 Q50 116 28 110Z" fill={shirt} />
        {front}
        <Arm side="left" pose={left} skin={skin} sleeve={shirt} hand={leftHand} />
        <Arm side="right" pose={right} skin={skin} sleeve={shirt} hand={rightHand} />
        {/* head */}
        <circle cx={50} cy={30} r={17} fill={skin} />
        <Hair style={hairStyle} color={hair} />
        {hat ? <path d="M31 26 C30 7 70 7 69 26 Z M28 27 H72 V31 H28Z" fill={hat} /> : null}
        <Move scaleY={blink(blinkDelay)}>
          <ellipse cx={43} cy={32} rx={2.2} ry={2.8} fill={c.ink} />
          <ellipse cx={57} cy={32} rx={2.2} ry={2.8} fill={c.ink} />
        </Move>
        <circle cx={38} cy={37} r={3.2} fill={c.coral} opacity={0.3} />
        <circle cx={62} cy={37} r={3.2} fill={c.coral} opacity={0.3} />
        {mouth === 'smile' && <path d="M44 38 Q50 43.5 56 38" stroke={c.ink} strokeWidth={1.8} fill="none" strokeLinecap="round" />}
        {mouth === 'open' && <path d="M44 38 Q50 47 56 38Z" fill={c.ink} />}
        {mouth === 'o' && <ellipse cx={50} cy={40} rx={2.6} ry={3} fill={c.ink} />}
        {headwear}
      </Move>
    </g>
  );
}

// ───────────── parts/Props.tsx ─────────────

/* ───────── organic backgrounds ───────── */
export const BLOBS = {
  a: 'M60 150 C40 80 110 30 190 40 C270 50 350 70 360 150 C370 230 290 275 200 270 C110 265 80 220 60 150Z',
  b: 'M50 130 C60 60 140 25 215 45 C300 65 365 100 350 175 C335 250 240 280 160 265 C80 250 40 200 50 130Z',
  c: 'M70 170 C50 100 120 45 200 55 C285 65 345 110 340 175 C335 240 260 270 190 262 C120 255 85 225 70 170Z',
};
export const Blob = ({ d = BLOBS.a, fill = c.peach, opacity = 1 }: { d?: string; fill?: string; opacity?: number }) => (
  <path d={d} fill={fill} opacity={opacity} />
);

export const Sparkle = ({ x, y, s = 8, fill = c.sun }: { x: number; y: number; s?: number; fill?: string }) => (
  <path transform={`translate(${x} ${y})`} fill={fill} d={`M0 ${-s} Q${s * 0.2} ${-s * 0.2} ${s} 0 Q${s * 0.2} ${s * 0.2} 0 ${s} Q${-s * 0.2} ${s * 0.2} ${-s} 0 Q${-s * 0.2} ${-s * 0.2} 0 ${-s}Z`} />
);

export const Cloud = ({ x, y, s = 1, fill = c.white }: { x: number; y: number; s?: number; fill?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
    <ellipse cx={0} cy={0} rx={22} ry={9} />
    <circle cx={-8} cy={-7} r={9} />
    <circle cx={8} cy={-9} r={11} />
  </g>
);

export const Leaf = ({ x, y, r = 0, s = 1, fill = c.greenMid }: { x: number; y: number; r?: number; s?: number; fill?: string }) => (
  <path transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} fill={fill} d="M0 0 C10 -14 24 -10 26 -2 C18 8 6 10 0 0Z" />
);

export const Floor = ({ y = 262, w = 400 }: { y?: number; w?: number }) => (
  <ellipse cx={w / 2} cy={y} rx={w * 0.38} ry={9} fill={c.green} opacity={0.12} />
);

/* ───────── landmarks (original, simplified geometry) ───────── */
export const Temple = ({ x, y, s = 1, fill = c.orangeDeep }: { x: number; y: number; s?: number; fill?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* plinth */}
    <rect x={-40} y={-7} width={80} height={7} rx={2} fill={c.green} />
    {/* gateway base with pillars + doorway */}
    <rect x={-32} y={-34} width={64} height={27} fill={c.sand} />
    {[-28, -14, 14, 28].map((dx) => <rect key={dx} x={dx - 2.5} y={-34} width={5} height={27} fill={c.cream} />)}
    <path d="M-8 -7 V-22 Q0 -32 8 -22 V-7Z" fill={c.green} />
    {/* stepped gopuram tiers */}
    {[0, 1, 2, 3].map((i) => {
      const w = 28 - i * 5.5;
      const top = -34 - (i + 1) * 15;
      return (
        <g key={i}>
          <rect x={-w} y={top} width={w * 2} height={15} fill={i % 2 ? c.orange : fill} />
          <rect x={-w - 3} y={top + 13} width={w * 2 + 6} height={3} rx={1.5} fill={c.green} />
          {[-1, 0, 1].map((k) => (
            <rect key={k} x={k * (w * 0.55) - 2.5} y={top + 4} width={5} height={7} rx={2.5} fill={c.cream} opacity={0.9} />
          ))}
        </g>
      );
    })}
    {/* barrel roof + kalasa finials */}
    <path d="M-12 -94 Q0 -112 12 -94Z" fill={c.green} />
    {[-7, 0, 7].map((dx) => <circle key={dx} cx={dx} cy={-103 - (dx === 0 ? 5 : 0)} r={dx === 0 ? 3.6 : 2.6} fill={c.sun} />)}
  </g>
);

export const Pagoda = ({ x, y, s = 1, fill = c.coral }: { x: number; y: number; s?: number; fill?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 1, 2, 3].map((i) => (
      <g key={i} transform={`translate(0 ${-i * 20})`}>
        <rect x={-14 + i * 2.5} y={-16} width={28 - i * 5} height={16} fill={c.cream} />
        <path d={`M${-24 + i * 4} -16 Q0 ${-30 + i * 2} ${24 - i * 4} -16Z`} fill={i % 2 ? fill : c.green} />
      </g>
    ))}
    <rect x={-1.5} y={-98} width={3} height={14} fill={c.green} />
  </g>
);

export const Dome = ({ x, y, s = 1, fill = c.cream }: { x: number; y: number; s?: number; fill?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-40} y={-10} width={80} height={10} fill={c.sand} />
    <rect x={-26} y={-44} width={52} height={34} fill={fill} />
    <path d="M-26 -44 C-26 -80 26 -80 26 -44Z" fill={c.greenSoft} />
    <rect x={-1.5} y={-90} width={3} height={14} fill={c.green} />
    <path d="M-8 -10 V-26 Q0 -36 8 -26 V-10Z" fill={c.green} opacity={0.75} />
    {[-40, 40].map((dx) => (
      <g key={dx}>
        <rect x={dx - 4} y={-52} width={8} height={52} fill={fill} />
        <circle cx={dx} cy={-56} r={5} fill={c.greenSoft} />
      </g>
    ))}
  </g>
);

export const Gate = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-36} y={-50} width={72} height={50} fill={c.sand} />
    <path d="M-14 0 V-24 Q0 -42 14 -24 V0Z" fill={c.cream} />
    {[-30, -18, 18, 30].map((dx) => (
      <rect key={dx} x={dx - 3} y={-58} width={6} height={8} fill={c.sand} />
    ))}
  </g>
);

/* ───────── held / worn props ───────── */
export const Backpack = () => (
  <g>
    <rect x={22} y={52} width={56} height={54} rx={16} fill={c.orangeDeep} />
    <rect x={32} y={88} width={36} height={14} rx={6} fill={c.orange} />
    <rect x={28} y={44} width={44} height={14} rx={7} fill={c.orangeDeep} />
  </g>
);
export const CameraStrap = () => (
  <g>
    <path d="M38 52 L44 82 M62 52 L56 82" stroke={c.ink} strokeWidth={2.2} fill="none" strokeLinecap="round" />
    <rect x={38} y={80} width={24} height={16} rx={4} fill={c.ink} />
    <circle cx={50} cy={88} r={5.5} fill={c.sky} stroke={c.cream} strokeWidth={1.8} />
    <rect x={55} y={77} width={5} height={3} rx={1} fill={c.orange} />
  </g>
);
export const CameraHeld = () => (
  <g transform="translate(-4 -8)">
    <rect x={-14} y={-9} width={28} height={18} rx={5} fill={c.ink} />
    <circle cx={0} cy={0} r={6.5} fill={c.sky} stroke={c.cream} strokeWidth={2} />
    <rect x={5} y={-13} width={7} height={4} rx={1} fill={c.orange} />
  </g>
);
export const MapSheet = ({ rot = -8 }: { rot?: number }) => (
  <g transform={`rotate(${rot})`}>
    <rect x={-14} y={-4} width={30} height={22} rx={3} fill={c.cream} stroke={c.green} strokeWidth={1.5} />
    <path d="M-4 -4 V18 M6 -4 V18" stroke={c.greenSoft} strokeWidth={1.5} />
    <path d="M-10 12 Q0 0 12 8" stroke={c.coral} strokeWidth={1.5} strokeDasharray="2 2" fill="none" />
  </g>
);
export const Pin = ({ x, y, s = 1, fill = c.coral }: { x: number; y: number; s?: number; fill?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0 C-14 -16 -14 -34 0 -34 C14 -34 14 -16 0 0Z" fill={fill} />
    <circle cx={0} cy={-24} r={5} fill={c.white} />
  </g>
);
export const Suitcase = ({ x, y, s = 1, fill = c.coral }: { x: number; y: number; s?: number; fill?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-6} y={-70} width={12} height={14} rx={4} fill="none" stroke={c.ink} strokeWidth={3} />
    <rect x={-26} y={-58} width={52} height={54} rx={9} fill={fill} />
    <rect x={-26} y={-40} width={52} height={5} fill={c.white} opacity={0.35} />
    <rect x={-26} y={-24} width={52} height={5} fill={c.white} opacity={0.35} />
    <circle cx={-16} cy={-1} r={4} fill={c.ink} />
    <circle cx={16} cy={-1} r={4} fill={c.ink} />
  </g>
);
export const Bubble = ({
  x, y, w, h, fill = c.white, tail = 'left', children,
}: { x: number; y: number; w: number; h: number; fill?: string; tail?: 'left' | 'right'; children?: ReactNode }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width={w} height={h} rx={h / 2.6} fill={fill} />
    <path d={tail === 'left' ? `M14 ${h - 2} L8 ${h + 12} L28 ${h - 2}Z` : `M${w - 14} ${h - 2} L${w - 8} ${h + 12} L${w - 28} ${h - 2}Z`} fill={fill} />
    {children}
  </g>
);
export const Heart = ({ x, y, s = 1, fill = c.coral }: { x: number; y: number; s?: number; fill?: string }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} fill={fill} d="M0 10 C-18 -4 -10 -18 0 -8 C10 -18 18 -4 0 10Z" />
);
export const Check = ({ x, y, r = 16 }: { x: number; y: number; r?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={c.greenMid} />
    <path d={`M${-r * 0.45} 0 L${-r * 0.1} ${r * 0.38} L${r * 0.5} ${-r * 0.35}`} stroke={c.white} strokeWidth={r * 0.22} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

/** Slowly floating decorative group. Stagger `delay` so elements never move in lockstep. */
export const Float = ({ children, amp = 6, duration = 4, delay = 0 }: { children: ReactNode; amp?: number; duration?: number; delay?: number }) => (
  <Move y={{ frames: [0, -amp, 0], duration, delay }}>{children}</Move>
);

// ───────────── scenes/TravelGuideIllustration.tsx ─────────────

/** HOME — traveller with backpack, camera and map, gently waving. */
export function TravelGuideIllustration({ className, title }: IllustrationProps) {
  return (
    <Frame className={className} title={title}>
      <Blob d={BLOBS.a} fill={c.peach} />
      <circle cx={322} cy={76} r={26} fill={c.sun} />
      <Float amp={5} duration={5}><Cloud x={112} y={66} s={1.1} /></Float>
      <Float amp={4} duration={6} delay={1}><Cloud x={300} y={140} s={0.8} /></Float>
      <Temple x={82} y={238} s={0.85} />
      <Dome x={326} y={240} s={0.68} />
      <Floor />
      <Figure
        x={150} y={92} scale={1}
        skin={c.skin[1]} hairStyle="short" hat={c.green} shirt={c.orange} pants={c.green}
        behind={<Backpack />} front={<CameraStrap />}
        right={{ base: -150, swing: { frames: [0, -14, 6, -14, 0], duration: 1.8, repeatDelay: 1.6 } }}
        left={{ base: 28 }} leftHand={<MapSheet />}
      />
      <Float amp={7} duration={3.6}><Pin x={270} y={170} s={0.9} /></Float>
      <Float amp={3} duration={3} delay={0.5}><Sparkle x={90} y={130} /></Float>
      <Float amp={3} duration={3.4} delay={1}><Sparkle x={250} y={70} s={6} fill={c.orange} /></Float>
    </Frame>
  );
}

// ───────────── scenes/ExploreGuideIllustration.tsx ─────────────

/** DESTINATION EXPLORATION — local guide with a map, pointing to landmarks. */
export function ExploreGuideIllustration({ className, title }: IllustrationProps) {
  return (
    <Frame className={className} title={title}>
      <Blob d={BLOBS.b} fill={c.greenSoft} />
      <Float amp={4} duration={5.5}><Cloud x={300} y={64} s={1} /></Float>
      <Temple x={62} y={236} s={0.9} />
      <Pagoda x={150} y={236} s={0.55} />
      <Dome x={262} y={240} s={0.5} fill={c.cream} />
      <Floor />
      <path d="M205 150 Q170 118 124 112" stroke={c.orangeDeep} strokeWidth={3} strokeDasharray="2 7" strokeLinecap="round" fill="none" />
      <Figure
        x={258} y={90} scale={1}
        skin={c.skin[2]} hairStyle="long" hair={c.hair[3]} shirt={c.orange} pants={c.green}
        left={{ base: 112, swing: { frames: [0, 6, 0], duration: 2.6 } }}
        right={{ base: -34 }} rightHand={<MapSheet rot={10} />}
      />
    </Frame>
  );
}

// ───────────── scenes/HotelIllustration.tsx ─────────────

/** HOTEL DISCOVERY — traveller arriving with luggage at a welcoming hotel. */
export function HotelIllustration({ className, title }: IllustrationProps) {
  return (
    <Frame className={className} title={title}>
      <Blob d={BLOBS.c} fill={c.peach} />
      <g>
        <rect x={218} y={64} width={150} height={190} rx={10} fill={c.green} />
        <rect x={208} y={56} width={170} height={16} rx={6} fill={c.greenMid} />
        {[0, 1, 2].map((r) => [0, 1, 2].map((col) => (
          <rect key={`${r}${col}`} x={234 + col * 42} y={86 + r * 40} width={26} height={26} rx={5} fill={(r + col) % 3 === 0 ? c.sun : c.cream} opacity={0.95} />
        )))}
        <path d="M262 254 V216 Q293 196 324 216 V254Z" fill={c.cream} />
        <path d="M250 214 H336 L328 200 H258Z" fill={c.orange} />
        <Sparkle x={293} y={40} s={9} />
        <Sparkle x={272} y={44} s={6} fill={c.orange} />
        <Sparkle x={314} y={44} s={6} fill={c.orange} />
      </g>
      <Floor y={262} />
      <Figure
        x={52} y={92} scale={0.95}
        skin={c.skin[0]} hairStyle="curly" hair={c.hair[1]} shirt={c.coral} pants={c.green}
        right={{ base: -35, swing: { frames: [0, 3, 0], duration: 2.8 } }} left={{ base: 8 }}
      />
      <Move y={{ frames: [0, -2.5, 0], duration: 1.4 }} rotate={{ frames: [0, 1.2, -1.2, 0], duration: 2.8 }} originY={1}>
        <Suitcase x={148} y={247} s={0.9} />
      </Move>
      <Float amp={4} duration={4}><Sparkle x={168} y={72} s={7} /></Float>
    </Frame>
  );
}

// ───────────── scenes/FoodieIllustration.tsx ─────────────

const ChefHat = () => (
  <g fill={c.white}>
    <circle cx={40} cy={10} r={9} /><circle cx={50} cy={5} r={10} /><circle cx={60} cy={10} r={9} />
    <rect x={35} y={10} width={30} height={13} rx={3} />
  </g>
);
const Apron = () => (
  <g>
    <path d="M36 62 H64 L68 112 H32Z" fill={c.white} />
    <path d="M40 62 L44 52 M60 62 L56 52" stroke={c.white} strokeWidth={2.5} />
  </g>
);
const Spoon = () => (
  <g>
    <rect x={-1.5} y={-2} width={3} height={34} rx={1.5} fill={c.sand} transform="rotate(-14)" />
    <ellipse cx={-7} cy={32} rx={5} ry={3.5} fill={c.sand} transform="rotate(-14)" />
  </g>
);

/** FOOD & LOCAL EXPERIENCES — chef stirring a pot; steam and ingredients float. */
export function FoodieIllustration({ className, title }: IllustrationProps) {
  return (
    <Frame className={className} title={title}>
      <Blob d={BLOBS.b} fill={c.peach} />
      <Figure
        x={128} y={66} scale={1.05}
        skin={c.skin[1]} hairStyle="short" hair={c.hair[0]} shirt={c.green} pants={c.ink}
        headwear={<ChefHat />} front={<Apron />}
        left={{ base: 20 }}
        right={{ base: -62, swing: { frames: [0, 9, 0, -9, 0], duration: 1.3 } }}
        rightHand={<Spoon />}
      />
      {/* pot + steam */}
      <g>
        <rect x={236} y={160} width={66} height={32} rx={8} fill={c.ink} />
        <rect x={230} y={157} width={78} height={7} rx={3} fill={c.greenMid} />
        <rect x={304} y={168} width={14} height={5} rx={2.5} fill={c.ink} />
        {[248, 268, 288].map((x, i) => (
          <Move key={x} y={{ frames: [0, -22], duration: 2.4, delay: i * 0.7, ease: 'easeOut' }} opacity={{ frames: [0, 0.8, 0], duration: 2.4, delay: i * 0.7 }}>
            <circle cx={x} cy={148} r={6} fill={c.white} />
          </Move>
        ))}
      </g>
      {/* counter */}
      <rect x={36} y={192} width={328} height={70} rx={12} fill={c.orangeDeep} />
      <rect x={36} y={192} width={328} height={10} rx={5} fill={c.orange} />
      <ellipse cx={92} cy={192} rx={26} ry={6} fill={c.cream} />
      <path d="M72 190 Q92 170 112 190Z" fill={c.coral} />
      {/* floating ingredients */}
      <Float amp={8} duration={3.6}><circle cx={64} cy={96} r={11} fill={c.coral} /><Leaf x={60} y={84} r={-30} s={0.5} /></Float>
      <Float amp={6} duration={4.2} delay={0.6}><path d="M330 92 q18 -10 22 8 q-14 6 -22 -8z" fill={c.coral} /></Float>
      <Float amp={7} duration={3.9} delay={1.1}><Leaf x={320} y={128} r={20} s={1} fill={c.greenMid} /></Float>
      <Float amp={5} duration={4.6} delay={0.3}><circle cx={96} cy={60} r={7} fill={c.sun} /></Float>
    </Frame>
  );
}

// ───────────── scenes/CameraScanIllustration.tsx ─────────────

export type ScanState = 'idle' | 'scanning' | 'found' | 'error';

const SCAN_TITLES: Record<ScanState, string> = {
  idle: 'Traveller ready to scan a landmark',
  scanning: 'Scanning the landmark',
  found: 'Landmark recognised',
  error: 'Could not recognise the landmark',
};

/**
 * AI IMAGE RECOGNITION.
 * Drive `state` from the REAL recognition request:
 *   idle → (photo uploaded / request sent) scanning → (API resolved) found | error
 * The "found" celebration only renders once state === 'found'.
 */
export function CameraScanIllustration({ className, title, state = 'idle' }: IllustrationProps & { state?: ScanState }) {
  const tone = state === 'found' ? c.greenMid : state === 'error' ? c.coral : c.orange;
  const corners = 'M0 18 V6 Q0 0 6 0 H18';
  return (
    <Frame className={className} title={title ?? SCAN_TITLES[state]}>
      <Blob d={BLOBS.c} fill={c.greenSoft} />
      <Figure
        x={34} y={96} scale={0.95}
        skin={c.skin[3]} hairStyle="curly" hair={c.hair[3]} shirt={c.orange} pants={c.green}
        mouth={state === 'found' ? 'open' : 'smile'}
        left={{ base: -48 }} right={{ base: 46 }} leftHand={<CameraHeld />}
      />
      {/* viewfinder */}
      <g transform="translate(196 52)">
        <rect width={170} height={186} rx={18} fill={c.cream} opacity={0.85} />
        <g transform="translate(85 150)">
          <Move scale={state === 'found' ? { frames: [1, 1.04, 1], duration: 2.4 } : undefined} originY={1}>
            <Temple x={0} y={0} s={1.35} />
          </Move>
        </g>
        {[[10, 10, 0], [160, 10, 90], [160, 176, 180], [10, 176, 270]].map(([x, y, r]) => (
          <path key={`${x}${y}`} transform={`translate(${x} ${y}) rotate(${r})`} d={corners} stroke={tone} strokeWidth={4} strokeLinecap="round" fill="none" />
        ))}
        {state === 'scanning' && (
          <Move y={{ frames: [14, 168, 14], duration: 2.2, ease: 'linear' }}>
            <rect x={12} y={0} width={146} height={4} rx={2} fill={c.orange} />
            <rect x={12} y={4} width={146} height={16} fill={c.orange} opacity={0.18} />
          </Move>
        )}
        {state === 'idle' && (
          <Move opacity={{ frames: [0.5, 1, 0.5], duration: 2.4 }}>
            <circle cx={85} cy={93} r={5} fill={c.orange} />
          </Move>
        )}
        {state === 'found' && (
          <>
            <Pop delay={0.1} from={0.2}><Check x={146} y={32} r={17} /></Pop>
            <Pop delay={0.25}><Sparkle x={20} y={34} s={9} /></Pop>
            <Pop delay={0.35}><Sparkle x={150} y={118} s={7} fill={c.orange} /></Pop>
          </>
        )}
        {state === 'error' && (
          <Pop><g transform="translate(146 32)"><circle r={17} fill={c.coral} /><path d="M-6 -6 Q-6 -12 0 -12 Q7 -12 7 -6 Q7 -1 0 1 V4" stroke={c.white} strokeWidth={3} fill="none" strokeLinecap="round" /><circle cy={10} r={2} fill={c.white} /></g></Pop>
        )}
      </g>
    </Frame>
  );
}

// ───────────── scenes/TranslatorIllustration.tsx ─────────────

export type TranslateState = 'idle' | 'translating' | 'done';

/**
 * LANGUAGE TRANSLATOR.
 * Bubbles animate in on mount. Pass `status` from the real translate request:
 * 'translating' shows the swap spinner + typing dots, 'done' reveals the translated bubble.
 */
export function TranslatorIllustration({
  className, title = 'Two travellers talking in different languages', status = 'done', from = 'Hello!', to = 'வணக்கம்!',
}: IllustrationProps & { status?: TranslateState; from?: string; to?: string }) {
  return (
    <Frame className={className} title={title}>
      <Blob d={BLOBS.a} fill={c.peach} />
      <Floor />
      <Figure x={40} y={100} scale={0.88} skin={c.skin[0]} hairStyle="bun" hair={c.hair[1]} shirt={c.orange} pants={c.green}
        right={{ base: -28, swing: { frames: [0, -6, 0], duration: 2.4 } }} />
      <Figure x={262} y={100} scale={0.88} skin={c.skin[2]} hairStyle="short" hair={c.hair[0]} shirt={c.green} pants={c.orangeDeep}
        left={{ base: 28, swing: { frames: [0, 6, 0], duration: 2.4, delay: 0.6 } }} blinkDelay={1.4} />
      <Pop from={0.4} originX={0} originY={1}>
        <Bubble x={34} y={32} w={118} h={50} fill={c.white}>
          <text x={59} y={31} textAnchor="middle" fontSize={20} fontWeight={700} fill={c.green} fontFamily="inherit">{from}</text>
        </Bubble>
      </Pop>
      <g transform="translate(200 108)">
        <circle r={20} fill={c.green} />
        <Move rotate={status === 'translating' ? { frames: [0, 360], duration: 1.2, ease: 'linear' } : undefined}>
          <path d="M-8 -3 H8 L4 -7 M8 3 H-8 L-4 7" stroke={c.white} strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </Move>
      </g>
      {status === 'done' && (
        <Pop key="done" delay={0.25} from={0.4} originX={1} originY={1}>
          <Bubble x={226} y={20} w={140} h={54} fill={c.orange} tail="right">
            <text x={70} y={34} textAnchor="middle" fontSize={19} fontWeight={700} fill={c.white} fontFamily="inherit">{to}</text>
          </Bubble>
        </Pop>
      )}
      {status === 'translating' && (
        <Bubble x={226} y={20} w={140} h={54} fill={c.orange} tail="right">
          {[0, 1, 2].map((i) => (
            <Move key={i} y={{ frames: [0, -6, 0], duration: 0.9, delay: i * 0.15 }}><circle cx={50 + i * 20} cy={28} r={5} fill={c.white} /></Move>
          ))}
        </Bubble>
      )}
    </Frame>
  );
}

// ───────────── scenes/VoiceGuideIllustration.tsx ─────────────

export type VoiceState = 'idle' | 'listening' | 'speaking';

const Headset = () => (
  <g>
    <path d="M32 30 C30 8 70 8 68 30" stroke={c.green} strokeWidth={4} fill="none" strokeLinecap="round" />
    <rect x={27} y={27} width={8} height={14} rx={4} fill={c.green} />
    <rect x={65} y={27} width={8} height={14} rx={4} fill={c.green} />
    <path d="M31 40 Q36 50 46 48" stroke={c.green} strokeWidth={2.5} fill="none" strokeLinecap="round" />
    <circle cx={47} cy={48} r={2.8} fill={c.orange} />
  </g>
);

/** AI VOICE GUIDE — assistant with blinking eyes; rings pulse while listening. */
export function VoiceGuideIllustration({ className, title = 'Friendly AI voice guide', state = 'idle' }: IllustrationProps & { state?: VoiceState }) {
  return (
    <Frame className={className} title={title}>
      <Blob d={BLOBS.c} fill={c.greenSoft} />
      <Floor />
      {state === 'listening' &&
        [0, 0.6, 1.2].map((d) => (
          <Move key={d} scale={{ frames: [0.6, 1.5], duration: 1.8, delay: d, ease: 'easeOut' }} opacity={{ frames: [0.5, 0], duration: 1.8, delay: d, ease: 'easeOut' }}>
            <circle cx={200} cy={130} r={70} fill="none" stroke={c.orange} strokeWidth={3} />
          </Move>
        ))}
      <Figure
        x={140} y={78} scale={1.1}
        skin={c.skin[1]} hairStyle="long" hair={c.hair[0]} shirt={c.orange} pants={c.green}
        headwear={<Headset />} mouth={state === 'speaking' ? 'open' : 'smile'}
        left={{ base: 12 }} right={{ base: state === 'idle' ? -10 : -34 }}
      />
      {state === 'speaking' && (
        <g transform="translate(300 120)" fill={c.orange}>
          {[10, 22, 14, 26, 12].map((h, i) => (
            <Move key={i} scaleY={{ frames: [0.4, 1, 0.4], duration: 0.8, delay: i * 0.12 }}>
              <rect x={i * 11} y={-h / 2} width={6} height={h} rx={3} />
            </Move>
          ))}
        </g>
      )}
      <Float amp={4} duration={3.4}><Sparkle x={96} y={96} /></Float>
      <Float amp={4} duration={4} delay={1}><Sparkle x={316} y={70} s={7} fill={c.orange} /></Float>
    </Frame>
  );
}

// ───────────── scenes/MapGuideIllustration.tsx ─────────────

/** MAP & LOCATION — small guide pointing at a bouncing marker. */
export function MapGuideIllustration({ className, title }: IllustrationProps) {
  return (
    <Frame className={className} title={title}>
      <rect x={50} y={46} width={300} height={196} rx={22} fill={c.greenSoft} />
      <path d="M50 150 Q150 110 230 170 T350 140" stroke={c.sky} strokeWidth={22} fill="none" />
      <path d="M90 46 V242 M200 46 V242 M50 100 H350 M50 200 H350" stroke={c.white} strokeWidth={8} opacity={0.85} />
      {[[110, 60], [215, 60], [110, 112], [265, 210], [70, 210]].map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={46} height={30} rx={8} fill={c.cream} opacity={0.9} />
      ))}
      <ellipse cx={165} cy={178} rx={12} ry={4} fill={c.ink} opacity={0.2} />
      <Move y={{ frames: [0, -18, 0, -6, 0], duration: 1.6, repeatDelay: 1.2 }}>
        <Pin x={165} y={176} s={1.3} />
      </Move>
      <Figure
        x={252} y={60} scale={0.72} flip={false}
        skin={c.skin[2]} hairStyle="bun" hair={c.hair[0]} shirt={c.green} pants={c.orangeDeep}
        left={{ base: 98, swing: { frames: [0, 5, 0], duration: 2.4 } }}
        right={{ base: -8 }}
      />
    </Frame>
  );
}

// ───────────── scenes/TripPlannerIllustration.tsx ─────────────

/** TRIP PLANNER — traveller plotting a route on a map with a suitcase beside them. */
export function TripPlannerIllustration({ className, title = 'Traveller planning a trip on a map' }: IllustrationProps) {
  return (
    <Frame className={className} title={title}>
      <Blob d={BLOBS.b} fill={c.peach} />
      <rect x={150} y={62} width={216} height={160} rx={18} fill={c.greenSoft} />
      <path d="M150 150 Q230 120 290 170 T366 140" stroke={c.sky} strokeWidth={16} fill="none" />
      <path d="M178 190 C210 120 250 190 290 120 S340 110 346 96" stroke={c.orangeDeep} strokeWidth={3.5} strokeDasharray="2 8" strokeLinecap="round" fill="none" />
      <Pop delay={0.1} originY={1}><Pin x={178} y={196} s={0.9} fill={c.green} /></Pop>
      <Pop delay={0.4} originY={1}><Pin x={290} y={124} s={0.9} fill={c.orange} /></Pop>
      <Pop delay={0.7} originY={1}><Pin x={346} y={100} s={0.9} /></Pop>
      <Move x={{ frames: [0, 8, 0], duration: 3.4 }} y={{ frames: [0, -5, 0], duration: 3.4 }}>
        <path d="M250 84 l26 8 -26 8 6 -8z" fill={c.white} />
      </Move>
      <Floor />
      <Suitcase x={44} y={248} s={0.62} fill={c.green} />
      <Figure
        x={70} y={90} scale={0.95}
        skin={c.skin[0]} hairStyle="cap" hair={c.hair[1]} shirt={c.coral} pants={c.green}
        right={{ base: 112, swing: { frames: [0, 5, 0], duration: 2.6 } }}
        left={{ base: 4 }}
      />
    </Frame>
  );
}

// ───────────── scenes/HistoryIllustration.tsx ─────────────

const Book = () => (
  <g transform="translate(0 4) rotate(-6)">
    <path d="M-16 0 Q-8 -5 0 0 Q8 -5 16 0 V18 Q8 13 0 18 Q-8 13 -16 18Z" fill={c.cream} stroke={c.green} strokeWidth={1.5} />
    <path d="M0 0 V18" stroke={c.green} strokeWidth={1.2} />
  </g>
);

/** HISTORY EXPLANATION — storyteller with an open book before layered heritage landmarks. */
export function HistoryIllustration({ className, title = 'Storyteller sharing the history of a heritage site' }: IllustrationProps) {
  return (
    <Frame className={className} title={title}>
      <Blob d={BLOBS.a} fill={c.sand} opacity={0.8} />
      <circle cx={200} cy={110} r={64} fill={c.sun} opacity={0.5} />
      <Pagoda x={78} y={236} s={0.62} />
      <Dome x={362} y={238} s={0.52} />
      <Temple x={196} y={240} s={1.15} />
      <Floor />
      <Figure
        x={252} y={118} scale={0.78}
        skin={c.skin[1]} hairStyle="short" hair={c.hair[2]} shirt={c.green} pants={c.orangeDeep}
        left={{ base: -48 }} right={{ base: 48 }} leftHand={<Book />}
      />
      {[0, 1].map((i) => (
        <Move key={i} x={{ frames: [-30, 90], duration: 9, delay: i * 4.5, ease: 'linear' }} y={{ frames: [0, -6, 0, -6, 0], duration: 9, delay: i * 4.5, ease: 'linear' }}>
          <path transform={`translate(${60 + i * 60} ${48 + i * 16})`} d="M0 0 q6 -7 12 0 q6 -7 12 0" stroke={c.green} strokeWidth={2.2} fill="none" strokeLinecap="round" />
        </Move>
      ))}
      <Float amp={5} duration={3.6}><Sparkle x={150} y={70} /></Float>
      <Float amp={5} duration={4.2} delay={1}><Sparkle x={268} y={62} s={6} fill={c.orange} /></Float>
    </Frame>
  );
}

// ───────────── scenes/EmptyStateIllustration.tsx ─────────────

export type EmptyVariant = 'no-saved' | 'no-trips' | 'no-results' | 'offline' | 'no-images' | 'no-chat';

const EMPTY_TITLES: Record<EmptyVariant, string> = {
  'no-saved': 'No saved destinations yet',
  'no-trips': 'No trips yet',
  'no-results': 'No search results',
  offline: 'No internet connection',
  'no-images': 'No uploaded images',
  'no-chat': 'No chat messages yet',
};

interface Config { figure: Partial<FigureProps>; hero: ReactNode }

const CONFIG: Record<EmptyVariant, Config> = {
  'no-saved': {
    figure: { shirt: c.orange, hairStyle: 'bun', skin: c.skin[1], right: { base: -40 } },
    hero: (
      <Float amp={4} duration={3}>
        <rect x={150} y={50} width={46} height={58} rx={8} fill={c.white} />
        <path d="M160 58 H186 V98 L173 88 L160 98Z" fill="none" stroke={c.coral} strokeWidth={3} strokeDasharray="4 4" />
      </Float>
    ),
  },
  'no-trips': {
    figure: { shirt: c.coral, hairStyle: 'cap', skin: c.skin[0], left: { base: 30 } },
    hero: (
      <g>
        <Suitcase x={170} y={152} s={0.7} fill={c.green} />
        <Float amp={5} duration={3.4}><Sparkle x={196} y={60} s={8} /></Float>
      </g>
    ),
  },
  'no-results': {
    figure: { shirt: c.green, hairStyle: 'curly', skin: c.skin[2], hair: c.hair[3], left: { base: 60 } },
    hero: (
      <Move rotate={{ frames: [-8, 8, -8], duration: 3 }}>
        <circle cx={168} cy={80} r={22} fill={c.sky} stroke={c.green} strokeWidth={5} />
        <path d="M184 96 L202 114" stroke={c.green} strokeWidth={6} strokeLinecap="round" />
        <path d="M162 74 Q162 66 169 66 Q177 66 177 73 Q177 79 169 82 V86" stroke={c.green} strokeWidth={3} fill="none" strokeLinecap="round" />
      </Move>
    ),
  },
  offline: {
    figure: { shirt: c.orange, hairStyle: 'short', skin: c.skin[3], hair: c.hair[0], mouth: 'o', right: { base: -40 } },
    hero: (
      <Float amp={4} duration={3.4}>
        <path d="M144 84 Q170 56 196 84 M153 94 Q170 78 187 94" stroke={c.green} strokeWidth={5} fill="none" strokeLinecap="round" />
        <circle cx={170} cy={106} r={4.5} fill={c.green} />
        <path d="M146 112 L194 56" stroke={c.coral} strokeWidth={5} strokeLinecap="round" />
      </Float>
    ),
  },
  'no-images': {
    figure: { shirt: c.green, hairStyle: 'long', skin: c.skin[1], hair: c.hair[1], right: { base: -35 } },
    hero: (
      <Float amp={4} duration={3.2}>
        <rect x={146} y={52} width={56} height={46} rx={8} fill={c.white} stroke={c.orange} strokeWidth={3} strokeDasharray="5 4" />
        <path d="M154 90 L170 72 L180 84 L188 76 L196 90Z" fill={c.greenSoft} />
        <circle cx={184} cy={64} r={5} fill={c.sun} />
      </Float>
    ),
  },
  'no-chat': {
    figure: { shirt: c.coral, hairStyle: 'bun', skin: c.skin[0], hair: c.hair[1], left: { base: 25 } },
    hero: (
      <Float amp={4} duration={3.2}>
        <Bubble x={140} y={46} w={70} h={40} fill={c.white}>
          {[0, 1, 2].map((i) => <circle key={i} cx={20 + i * 15} cy={20} r={4} fill={c.sand} />)}
        </Bubble>
      </Float>
    ),
  },
};

/** EMPTY STATES — one family of six variants. */
export function EmptyStateIllustration({ className, title, variant }: IllustrationProps & { variant: EmptyVariant }) {
  const cfg = CONFIG[variant];
  return (
    <Frame className={className} viewBox="0 0 240 200" title={title ?? EMPTY_TITLES[variant]}>
      <g transform="translate(8 4) scale(0.58)"><Blob d={BLOBS.a} fill={c.peach} /></g>
      <Floor y={176} w={240} />
      <Figure x={62} y={42} scale={0.78} {...cfg.figure} />
      <g transform="translate(24 8) scale(0.86)">{cfg.hero}</g>
    </Frame>
  );
}

// ───────────── scenes/SuccessIllustration.tsx ─────────────

export type SuccessVariant = 'trip' | 'saved' | 'done';
const SUCCESS_TITLES: Record<SuccessVariant, string> = { trip: 'Trip created', saved: 'Destination saved', done: 'All done' };
const COLORS = [c.orange, c.coral, c.sun, c.greenMid, c.sky];

function Confetti() {
  const reduce = useReducedMotion();
  const bits = Array.from({ length: 16 }, (_, i) => ({
    a: (i / 16) * Math.PI * 2, d: 70 + (i % 3) * 22, col: COLORS[i % COLORS.length], r: i % 2 ? 4 : 3,
  }));
  return (
    <g transform="translate(150 96)">
      {bits.map((b, i) => (
        <motion.g
          key={i}
          initial={reduce ? false : { x: 0, y: 0, opacity: 1, scale: 0.2 }}
          animate={{ x: Math.cos(b.a) * b.d, y: Math.sin(b.a) * b.d * 0.8, opacity: reduce ? 0.9 : [1, 1, 0], scale: 1, rotate: reduce ? 0 : 200 }}
          transition={{ duration: 1.1, ease: 'easeOut', delay: 0.15 }}
        >
          {i % 2 ? <rect x={-b.r} y={-b.r} width={b.r * 2} height={b.r * 2.6} rx={1.5} fill={b.col} /> : <circle r={b.r} fill={b.col} />}
        </motion.g>
      ))}
    </g>
  );
}

/**
 * BOOKING & SUCCESS STATES.
 * IMPORTANT: mount this ONLY after the real operation resolved successfully
 * (e.g. `{status === 'success' && <SuccessIllustration variant="trip" />}`).
 */
export function SuccessIllustration({ className, title, variant = 'done' }: IllustrationProps & { variant?: SuccessVariant }) {
  return (
    <Frame className={className} viewBox="0 0 300 240" title={title ?? SUCCESS_TITLES[variant]}>
      <g transform="translate(20 6) scale(0.72)"><Blob d={BLOBS.c} fill={c.peach} /></g>
      <Floor y={214} w={300} />
      {variant !== 'done' && <Confetti />}
      <Figure
        x={100} y={46} scale={0.98}
        skin={c.skin[1]} hairStyle={variant === 'saved' ? 'bun' : 'short'} hat={variant === 'trip' ? c.green : undefined}
        shirt={variant === 'saved' ? c.coral : c.orange} pants={c.green} mouth="open"
        left={{ base: variant === 'done' ? 20 : 150, swing: variant === 'done' ? undefined : { frames: [0, 8, 0], duration: 1.2, repeatDelay: 1 } }}
        right={{ base: variant === 'done' ? -20 : -150, swing: variant === 'done' ? undefined : { frames: [0, -8, 0], duration: 1.2, repeatDelay: 1, delay: 0.2 } }}
      />
      {variant === 'trip' && <Suitcase x={56} y={212} s={0.7} />}
      {variant === 'saved' && <Pop delay={0.2} originY={1}><Heart x={236} y={90} s={2.2} /></Pop>}
      <Pop from={0.2} delay={0.05}><Check x={outX(variant)} y={40} r={20} /></Pop>
    </Frame>
  );
}
const outX = (v: SuccessVariant) => (v === 'done' ? 210 : 236);

// ───────────── useAsyncStatus.ts ─────────────

export type AsyncStatus = 'idle' | 'pending' | 'success' | 'error';

/**
 * Tiny helper that ties illustration state to a REAL async operation.
 * Success/found animations can only appear after `run` resolves.
 *
 *   const save = useAsyncStatus();
 *   <button onClick={() => save.run(() => api.saveDestination(id))}>Save</button>
 *   {save.status === 'success' && <SuccessIllustration variant="saved" />}
 */
export function useAsyncStatus() {
  const [status, setStatus] = useState<AsyncStatus>('idle');
  const run = useCallback(async <T,>(op: () => Promise<T>): Promise<T | undefined> => {
    setStatus('pending');
    try {
      const out = await op();
      setStatus('success');
      return out;
    } catch {
      setStatus('error');
      return undefined;
    }
  }, []);
  const reset = useCallback(() => setStatus('idle'), []);
  return { status, run, reset };
}
