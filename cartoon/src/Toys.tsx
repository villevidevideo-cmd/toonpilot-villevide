import React from 'react';
import type { Face, Look } from './Char';
import { shade } from './Rich';

// 22/11/2026 : les personnages des styles graphiques « jouet » et « trait ».
// Même origine que Char (entre les pieds), même hauteur (~560 px à l'échelle 1), tête centrée vers y = -476,
// pour que toutes les mises en scène existantes (x, y, scale, seated, lying, armUp) marchent telles quelles.

type P = {
  look: Look; face: Face; t: number; seated?: boolean; lying?: boolean; armUp?: boolean; lookDir?: number; seed?: number;
};
const INK = '#1b1b1f';

// Visage simple (Lego, Roblox, bâton) : deux yeux pleins et une bouche, selon l'expression.
export const SimpleFace: React.FC<{ face: Face; cx?: number; cy: number; s?: number; ink?: string; t: number; blink: number; lookDir?: number; brows?: boolean }> = ({ face, cx = 0, cy, s = 1, ink = INK, t, blink, lookDir = 0, brows = true }) => {
  const ex = 26 * s, ey = cy - 14 * s, my = cy + 30 * s;
  const w = 6 * s;
  const closed = face === 'sleep' || face === 'happy' || face === 'yawn';
  const big = face === 'shock' || face === 'scared';
  const eye = (x: number) => closed
    ? <path key={x} d={`M${x - 11 * s} ${ey} Q${x} ${ey + (face === 'happy' ? -12 : 8) * s} ${x + 11 * s} ${ey}`} stroke={ink} strokeWidth={w} fill="none" strokeLinecap="round" />
    : <ellipse key={x} cx={x + lookDir * 4 * s} cy={ey} rx={(big ? 11 : 8) * s} ry={(big ? 15 : 12) * s * blink} fill={ink} />;
  let mouth: React.ReactNode;
  const st = { stroke: ink, strokeWidth: w, strokeLinecap: 'round' as const, fill: 'none' };
  if (face === 'shock' || face === 'yawn') mouth = <ellipse cx={cx} cy={my + 4 * s} rx={12 * s} ry={(16 + (face === 'yawn' ? Math.sin(t * 2.2) * 4 : 0)) * s} fill={ink} />;
  else if (face === 'happy') mouth = <path d={`M${cx - 30 * s} ${my - 6 * s} Q${cx} ${my + 30 * s} ${cx + 30 * s} ${my - 6 * s} Z`} fill={ink} />;
  else if (face === 'sad' || face === 'cry' || face === 'scared') mouth = <path d={`M${cx - 22 * s} ${my + 10 * s} Q${cx} ${my - 10 * s} ${cx + 22 * s} ${my + 10 * s}`} {...st} />;
  else if (face === 'angry') mouth = <path d={`M${cx - 22 * s} ${my + 4 * s} L${cx + 22 * s} ${my + 4 * s}`} {...st} />;
  else if (face === 'smug') mouth = <path d={`M${cx - 20 * s} ${my + 2 * s} Q${cx + 4 * s} ${my + 16 * s} ${cx + 26 * s} ${my - 6 * s}`} {...st} />;
  else if (face === 'disgust') mouth = <path d={`M${cx - 24 * s} ${my + 4 * s} Q${cx - 8 * s} ${my - 10 * s} ${cx + 4 * s} ${my + 2 * s} Q${cx + 14 * s} ${my + 12 * s} ${cx + 26 * s} ${my - 2 * s}`} {...st} />;
  else if (face === 'sleep') mouth = <ellipse cx={cx} cy={my + 4 * s} rx={7 * s} ry={6 * s} fill={ink} />;
  else mouth = <path d={`M${cx - 24 * s} ${my - 2 * s} Q${cx} ${my + 18 * s} ${cx + 24 * s} ${my - 2 * s}`} {...st} />;
  return (
    <g>
      {eye(cx - ex)}{eye(cx + ex)}
      {brows && face === 'angry' && <path d={`M${cx - 44 * s} ${ey - 26 * s} L${cx - 12 * s} ${ey - 14 * s} M${cx + 44 * s} ${ey - 26 * s} L${cx + 12 * s} ${ey - 14 * s}`} {...st} />}
      {brows && (face === 'sad' || face === 'cry' || face === 'scared') && <path d={`M${cx - 42 * s} ${ey - 16 * s} L${cx - 12 * s} ${ey - 26 * s} M${cx + 42 * s} ${ey - 16 * s} L${cx + 12 * s} ${ey - 26 * s}`} {...st} />}
      {mouth}
      {face === 'cry' && [-1, 1].map((d, i) => { const k = (t * 1.6 + i * 0.5) % 1; return <ellipse key={d} cx={cx + d * ex} cy={ey + 20 * s + k * 60 * s} rx={6 * s} ry={9 * s} fill="#5ab4f0" opacity={1 - k} />; })}
    </g>
  );
};

const blinkOf = (t: number, seed = 0) => (((t + seed * 1.7) % 3.4) > 3.25 ? 0.12 : 1);
const wrap = (p: P, body: React.ReactNode, shadow = true) => {
  const bob = p.lying ? 0 : Math.sin(p.t * 2.2 + (p.seed || 0)) * 4;
  const shake = p.face === 'scared' || p.face === 'cry' ? Math.sin(p.t * 38) * 2.5 : 0;
  return (
    <g transform={`translate(${shake} 0)${p.lying ? ' rotate(-90) translate(280 0)' : ''}`}>
      {shadow && !p.lying && <ellipse cx={0} cy={4} rx={110} ry={16} fill="#000" opacity={0.2} />}
      <g transform={`translate(0 ${bob})`}>{body}</g>
    </g>
  );
};

// Une boîte vue légèrement de trois quarts : face avant + flanc droit + dessus (effet 3D façon jeu vidéo).
const Box: React.FC<{ x: number; y: number; w: number; h: number; c: string; d?: number; r?: number; top?: boolean; side?: boolean }> = ({ x, y, w, h, c, d = 16, r = 8, top = true, side = true }) => (
  <g>
    {side && <path d={`M${x + w} ${y + 2} l${d} ${-d * 0.7} l0 ${h} l${-d} ${d * 0.7} Z`} fill={shade(c, -0.32)} stroke={shade(c, -0.5)} strokeWidth={2} strokeLinejoin="round" />}
    {top && <path d={`M${x + 2} ${y} l${d} ${-d * 0.7} l${w} 0 l${-d} ${d * 0.7} Z`} fill={shade(c, 0.22)} stroke={shade(c, -0.4)} strokeWidth={2} strokeLinejoin="round" />}
    <rect x={x} y={y} width={w} height={h} rx={r} fill={c} stroke={shade(c, -0.45)} strokeWidth={3} />
    <rect x={x + 6} y={y + 6} width={w * 0.28} height={h - 12} rx={r} fill="#fff" opacity={0.13} />
  </g>
);

// ROBLOX : tête cube aux coins arrondis, corps et membres en blocs, visage simple.
export const BlockChar: React.FC<P> = (p) => {
  const l = p.look;
  const skin = l.skin || '#f2c9a0', top = l.top || '#3a7bd5', bot = l.bottom || '#2f3a4a';
  const legH = p.seated ? 70 : 175;
  const armRot = p.armUp ? 'rotate(-160 98 -390)' : `rotate(${Math.sin(p.t * 2.2 + (p.seed || 0)) * 3} 98 -390)`;
  const body = (
    <g>
      <Box x={-86} y={-20 - legH} w={84} h={legH} c={bot} />
      <Box x={2} y={-20 - legH} w={84} h={legH} c={bot} />
      <Box x={-92} y={-400} w={184} h={210} c={top} />
      <Box x={-160} y={-396} w={66} h={200} c={top} side={false} />
      <rect x={-158} y={-232} width={62} height={36} rx={8} fill={skin} stroke={shade(skin, -0.45)} strokeWidth={3} />
      <g transform={armRot}><Box x={96} y={-396} w={66} h={200} c={top} /><rect x={98} y={-232} width={62} height={36} rx={8} fill={skin} stroke={shade(skin, -0.45)} strokeWidth={3} /></g>
      <Box x={-90} y={-588} w={180} h={176} c={skin} d={20} r={34} />
      {l.hairStyle !== 'bald' && (
        <g>
          <path d={`M-96 -520 Q-100 -604 0 -606 Q100 -604 96 -520 L96 -548 Q60 -566 0 -566 Q-60 -566 -96 -548 Z`} fill={l.hair || '#3a2a20'} stroke={shade(l.hair || '#3a2a20', -0.5)} strokeWidth={3} />
          {l.hairStyle === 'long' && <rect x={-100} y={-560} width={26} height={150} rx={10} fill={l.hair} />}
          {l.hairStyle === 'bun' && <circle cx={0} cy={-618} r={30} fill={l.hair} stroke={shade(l.hair || '#000', -0.5)} strokeWidth={3} />}
        </g>
      )}
      <SimpleFace face={p.face} cy={-490} s={1.1} t={p.t} blink={blinkOf(p.t, p.seed)} lookDir={p.lookDir} />
    </g>
  );
  return wrap(p, body);
};

// LEGO : la figurine classique (tête cylindre jaune avec plot, torse trapèze, mains en C, jambes d'un bloc).
const LEGO_SKIN = '#f6c624';
export const LegoChar: React.FC<P> = (p) => {
  const l = p.look;
  const top = l.top || '#c92b2b', bot = l.bottom || '#1f4fa8';
  const legH = p.seated ? 64 : 160;
  const plastic = (c: string) => ({ fill: c, stroke: shade(c, -0.45), strokeWidth: 3, strokeLinejoin: 'round' as const });
  const armRot = p.armUp ? 'rotate(-155 84 -380)' : `rotate(${Math.sin(p.t * 2.2 + (p.seed || 0)) * 3} 84 -380)`;
  const hand = (cx: number, cy: number) => (
    <g><circle cx={cx} cy={cy} r={24} {...plastic(LEGO_SKIN)} /><circle cx={cx} cy={cy + 6} r={11} fill={shade(LEGO_SKIN, -0.35)} /></g>
  );
  const arm = (side: number) => (
    <g>
      <path d={`M${side * 70} -390 Q${side * 104} -386 ${side * 112} -350 L${side * 120} -250 Q${side * 118} -228 ${side * 96} -228 L${side * 82} -228 Z`} {...plastic(top)} />
      {hand(side * 104, -208)}
    </g>
  );
  const body = (
    <g>
      {/* jambes et hanches */}
      <rect x={-84} y={-22 - legH} width={80} height={legH + 4} rx={6} {...plastic(bot)} />
      <rect x={4} y={-22 - legH} width={80} height={legH + 4} rx={6} {...plastic(bot)} />
      <rect x={-88} y={-8} width={86} height={14} rx={4} {...plastic(shade(bot, -0.15))} />
      <rect x={2} y={-8} width={86} height={14} rx={4} {...plastic(shade(bot, -0.15))} />
      <rect x={-90} y={-28 - legH} width={180} height={34} rx={6} {...plastic(bot)} />
      {/* torse trapèze */}
      {arm(-1)}
      <path d={`M-70 -398 L70 -398 L92 ${-36 - legH} L-92 ${-36 - legH} Z`} {...plastic(top)} />
      <path d={`M-62 -390 L-40 -390 L-56 ${-44 - legH} L-82 ${-44 - legH} Z`} fill="#fff" opacity={0.14} />
      <g transform={armRot}>{arm(1)}</g>
      {/* cou + tête cylindre + plot */}
      <rect x={-34} y={-420} width={68} height={26} rx={6} {...plastic(LEGO_SKIN)} />
      <rect x={-78} y={-570} width={156} height={154} rx={34} {...plastic(LEGO_SKIN)} />
      <rect x={-66} y={-562} width={30} height={138} rx={14} fill="#fff" opacity={0.22} />
      <rect x={-36} y={-604} width={72} height={36} rx={8} {...plastic(LEGO_SKIN)} />
      <ellipse cx={0} cy={-604} rx={36} ry={9} fill={shade(LEGO_SKIN, 0.25)} stroke={shade(LEGO_SKIN, -0.45)} strokeWidth={3} />
      {l.hairStyle !== 'bald' && (
        <path d={`M-88 -470 Q-96 -622 0 -626 Q96 -622 88 -470 L74 -470 Q70 -548 0 -552 Q-70 -548 -74 -470 Z${l.hairStyle === 'long' ? ' M-88 -470 L-92 -380 L-70 -380 L-74 -470 Z M88 -470 L92 -380 L70 -380 L74 -470 Z' : ''}`} {...plastic(l.hair || '#3a2a20')} />
      )}
      <SimpleFace face={p.face} cy={-486} s={1} t={p.t} blink={blinkOf(p.t, p.seed)} lookDir={p.lookDir} />
    </g>
  );
  return wrap(p, body);
};

// BONHOMME BÂTON : tête ronde, corps et membres en traits. `ink` = couleur du trait (noir sur papier, craie, néon…).
export const StickChar: React.FC<P & { ink?: string }> = (p) => {
  const ink = p.ink || INK;
  const sw = 12;
  const s = { stroke: ink, strokeWidth: sw, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  const sway = Math.sin(p.t * 2.2 + (p.seed || 0)) * 6;
  const legs = p.seated ? `M0 -200 L-60 -190 L-70 -40 M0 -200 L60 -190 L70 -40` : `M0 -200 L-60 0 M0 -200 L60 0`;
  const armR = p.armUp ? `M0 -340 L70 -420 L110 -500` : `M0 -340 L80 ${-250 + sway}`;
  const body = (
    <g>
      <path d={legs} {...s} />
      <path d="M0 -392 L0 -200" {...s} />
      <path d={`M0 -340 L-80 ${-250 - sway}`} {...s} />
      <path d={armR} {...s} />
      <circle cx={0} cy={-476} r={84} fill={p.ink ? 'none' : '#fff'} stroke={ink} strokeWidth={sw} />
      <SimpleFace face={p.face} cy={-470} s={1} ink={ink} t={p.t} blink={blinkOf(p.t, p.seed)} lookDir={p.lookDir} />
    </g>
  );
  return wrap(p, body, !p.ink);
};
