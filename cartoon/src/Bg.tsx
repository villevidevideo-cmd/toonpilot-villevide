import React from 'react';
import { useRich } from './Rich';

// Décors plats 1080x1920. Le sol commence vers y = 1500 : les personnages s'y tiennent.
const INK = '#2b2118';
const W = 1080, H = 1920, GROUND = 1500;

const Sky: React.FC<{ a: string; b: string; id: string }> = ({ a, b, id }) => (
  <>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
    <rect width={W} height={H} fill={`url(#${id})`} />
    <SkyHaze id={id} />
  </>
);

const SkyHaze: React.FC<{ id: string }> = ({ id }) => {
  if (!useRich()) return null;
  return (<>
    <defs><linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1"><stop offset="0.35" stopColor="#fff" stopOpacity="0" /><stop offset="0.78" stopColor="#fff" stopOpacity="0.12" /><stop offset="0.8" stopColor="#fff" stopOpacity="0" /></linearGradient></defs>
    <rect width={W} height={GROUND} fill={`url(#${id}h)`} />
  </>);
};

const Cloud: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = '#fff' }) => {
  const rich = useRich();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={c} opacity={0.9}>
      <ellipse cx={0} cy={0} rx={90} ry={34} /><ellipse cx={-50} cy={-22} rx={50} ry={34} /><ellipse cx={34} cy={-30} rx={60} ry={40} />
      {rich && <ellipse cx={4} cy={14} rx={86} ry={18} fill="#8fa6c8" opacity={0.35} />}
    </g>
  );
};

// Immeuble romain (insula) : mur ocre, toit de tuiles, fenêtres à volets, arcades en bas.
const Insula: React.FC<{ x: number; w: number; h: number; wall: string; night?: boolean; lit?: number[] }> = ({ x, w, h, wall, night, lit = [] }) => {
  const top = GROUND - h;
  const cols = Math.max(2, Math.floor(w / 120));
  const rows = Math.max(2, Math.floor((h - 260) / 150));
  const wins: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const wx = x + (w / cols) * (c + 0.5) - 28, wy = top + 70 + r * 150;
    const on = lit.includes(r * cols + c);
    wins.push(<g key={`${r}-${c}`}><rect x={wx} y={wy} width={56} height={80} fill={night ? (on ? '#ffd76a' : '#141824') : '#3d2c22'} stroke={INK} strokeWidth={4} /><rect x={wx - 8} y={wy + 80} width={72} height={10} fill="#7b5a3c" stroke={INK} strokeWidth={3} /></g>);
  }
  const arches: React.ReactNode[] = [];
  const na = Math.max(1, Math.floor(w / 170));
  for (let i = 0; i < na; i++) {
    const ax = x + (w / na) * (i + 0.5);
    arches.push(<path key={i} d={`M${ax - 52} ${GROUND} L${ax - 52} ${GROUND - 110} Q${ax} ${GROUND - 190} ${ax + 52} ${GROUND - 110} L${ax + 52} ${GROUND} Z`} fill={night ? '#0d0f18' : '#3a2a20'} stroke={INK} strokeWidth={4} />);
  }
  return (
    <g>
      <rect x={x} y={top} width={w} height={h} fill={wall} stroke={INK} strokeWidth={5} />
      <path d={`M${x - 16} ${top} L${x + w + 16} ${top} L${x + w - 6} ${top - 46} L${x + 6} ${top - 46} Z`} fill={night ? '#5a2f2a' : '#c0573a'} stroke={INK} strokeWidth={5} />
      {Array.from({ length: Math.floor(w / 36) }).map((_, i) => <path key={i} d={`M${x + 12 + i * 36} ${top - 4} L${x + 20 + i * 36} ${top - 42}`} stroke={INK} strokeWidth={2} opacity={0.5} />)}
      {wins}{arches}
      <rect x={x} y={GROUND - 210} width={w} height={12} fill={night ? '#3a2f2a' : '#a8794f'} stroke={INK} strokeWidth={3} />
    </g>
  );
};

const Column: React.FC<{ x: number; top: number; bottom: number; c?: string }> = ({ x, top, bottom, c = '#efe8d8' }) => (
  <g>
    <rect x={x - 30} y={top + 26} width={60} height={bottom - top - 52} fill={c} stroke={INK} strokeWidth={4} />
    {[-14, 0, 14].map((d) => <path key={d} d={`M${x + d} ${top + 34} L${x + d} ${bottom - 30}`} stroke={INK} strokeWidth={2} opacity={0.35} />)}
    <rect x={x - 44} y={top} width={88} height={28} rx={6} fill={c} stroke={INK} strokeWidth={4} />
    <rect x={x - 44} y={bottom - 28} width={88} height={28} rx={6} fill={c} stroke={INK} strokeWidth={4} />
  </g>
);

const Paving: React.FC<{ c: string; d: string }> = ({ c, d }) => (
  <g>
    <rect x={0} y={GROUND} width={W} height={H - GROUND} fill={c} />
    {Array.from({ length: 5 }).map((_, r) => Array.from({ length: 7 }).map((__, i) => (
      <ellipse key={`${r}-${i}`} cx={i * 180 + (r % 2) * 90} cy={GROUND + 50 + r * 86} rx={78} ry={30} fill={d} opacity={0.35} />
    )))}
    <path d={`M0 ${GROUND} L${W} ${GROUND}`} stroke={INK} strokeWidth={5} />
    <GroundShade />
  </g>
);

const Interior: React.FC<{ wall: string; floor: string; children?: React.ReactNode }> = ({ wall, floor, children }) => (
  <g>
    <rect width={W} height={H} fill={wall} />
    {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M${60 + i * 120} ${180 + (i % 3) * 210} q24 -10 46 6`} stroke="#000" strokeWidth={4} fill="none" opacity={0.1} />)}
    <rect x={0} y={GROUND} width={W} height={H - GROUND} fill={floor} />
    {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M${i * 150} ${GROUND} L${i * 150 - 80} ${H}`} stroke={INK} strokeWidth={3} opacity={0.3} />)}
    <path d={`M0 ${GROUND} L${W} ${GROUND}`} stroke={INK} strokeWidth={5} />
    <InteriorShade />
    {children}
  </g>
);

const InteriorShade: React.FC = () => {
  if (!useRich()) return null;
  return (<g>
    <rect width={W} height={GROUND} fill="url(#rRoom)" />
    <rect x={0} y={GROUND - 26} width={W} height={26} fill="#000" opacity={0.16} />
    <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="url(#rGround)" />
  </g>);
};

// Immeuble moderne : façade unie, grille de fenêtres.
const Tower: React.FC<{ x: number; w: number; h: number; c: string; night?: boolean; lit?: number[]; burnt?: boolean }> = ({ x, w, h, c, night, lit = [], burnt }) => {
  const rich = useRich();
  const top = GROUND - h;
  const cols = Math.max(2, Math.floor(w / 90));
  const rows = Math.max(2, Math.floor((h - 60) / 110));
  const wins: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
    const on = lit.includes(r * cols + k);
    const wx = x + (w / cols) * (k + 0.5) - 24, wy = top + 40 + r * 110;
    wins.push(<g key={`${r}-${k}`}>
      {rich && night && on && <ellipse cx={wx + 24} cy={wy + 31} rx={70} ry={60} fill="url(#rGlow)" />}
      <rect x={wx} y={wy} width={48} height={62} rx={4} fill={burnt ? '#ff8a2a' : night ? (on ? '#ffd76a' : '#10142a') : '#bfe6fb'} stroke={INK} strokeWidth={3} />
      {rich && !night && !burnt && <rect x={wx} y={wy} width={48} height={62} rx={4} fill="url(#rGlass)" />}
      {rich && <rect x={wx - 4} y={wy + 62} width={56} height={6} fill="#000" opacity={0.18} />}
    </g>);
  }
  return (<g>
    <rect x={x} y={top} width={w} height={h} fill={c} stroke={INK} strokeWidth={5} />
    {rich && <rect x={x + 2} y={top + 8} width={w - 4} height={14} fill="#000" opacity={0.12} />}
    {wins}
    {rich && <rect x={x} y={top} width={w} height={h} fill="url(#rWall)" />}
  </g>);
};

const Stars: React.FC<{ t: number; n?: number; h?: number }> = ({ t, n = 60, h = 1900 }) => (
  <g>{Array.from({ length: n }).map((_, i) => <circle key={i} cx={(i * 197) % W} cy={(i * 331) % h + 20} r={i % 4 ? 2 : 4} fill="#fff" opacity={0.45 + 0.45 * Math.sin(t * 2 + i)} />)}</g>
);

const Grass: React.FC<{ c: string; d: string }> = ({ c, d }) => (
  <g>
    <rect x={0} y={GROUND} width={W} height={H - GROUND} fill={c} />
    {Array.from({ length: 26 }).map((_, i) => <path key={i} d={`M${(i * 173) % W} ${GROUND + 40 + (i * 67) % 340} l8 -22 l8 22`} stroke={d} strokeWidth={5} fill="none" strokeLinecap="round" />)}
    <path d={`M0 ${GROUND} L${W} ${GROUND}`} stroke={INK} strokeWidth={5} />
    <GroundShade />
  </g>
);

const GroundShade: React.FC = () => (useRich() ? <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="url(#rGround)" /> : null);

const Tree: React.FC<{ x: number; s?: number; burnt?: boolean }> = ({ x, s = 1, burnt }) => (
  <g transform={`translate(${x} ${GROUND}) scale(${s})`}>
    <rect x={-22} y={-260} width={44} height={260} fill={burnt ? '#1c1512' : '#8a5a2b'} stroke={INK} strokeWidth={5} />
    {!burnt && <g fill="#58a646" stroke={INK} strokeWidth={5}><circle cx={0} cy={-360} r={130} /><circle cx={-100} cy={-290} r={86} /><circle cx={100} cy={-290} r={86} /></g>}
    {!burnt && <TreeShade />}
    {burnt && <path d="M0 -260 L-70 -380 M0 -260 L60 -400 M0 -300 L10 -450" stroke="#1c1512" strokeWidth={16} strokeLinecap="round" />}
  </g>
);

const TreeShade: React.FC = () => {
  if (!useRich()) return null;
  return (<g>
    <rect x={-22} y={-260} width={44} height={260} fill="url(#rLimb)" />
    <circle cx={0} cy={-360} r={128} fill="url(#rFoliage)" /><circle cx={-100} cy={-290} r={84} fill="url(#rFoliage)" /><circle cx={100} cy={-290} r={84} fill="url(#rFoliage)" />
    {[[-40, -400], [30, -330], [-90, -300], [80, -300], [10, -420]].map(([a, b], i) => <path key={i} d={`M${a} ${b} q14 -12 28 0`} stroke="#2f6b25" strokeWidth={4} fill="none" opacity={0.5} />)}
  </g>);
};

export const Bg: React.FC<{ id: string; t: number }> = ({ id, t }) => {
  const rich = useRich();
  const drift = (t * 6) % 300;
  switch (id) {
    case 'forum':
      return (
        <g>
          <Sky a="#8fd3f4" b="#e9f5d8" id="skyF" />
          <circle cx={880} cy={260} r={70} fill="#ffe27a" />
          <Cloud x={220 + drift} y={300} /><Cloud x={760 - drift * 0.5} y={520} s={0.7} />
          <path d={`M120 ${GROUND - 620} L540 ${GROUND - 820} L960 ${GROUND - 620} Z`} fill="#efe8d8" stroke={INK} strokeWidth={5} />
          <rect x={120} y={GROUND - 620} width={840} height={40} fill="#e2d9c4" stroke={INK} strokeWidth={5} />
          {[200, 370, 540, 710, 880].map((x) => <Column key={x} x={x} top={GROUND - 580} bottom={GROUND - 40} />)}
          <rect x={90} y={GROUND - 40} width={900} height={40} fill="#d9cfb8" stroke={INK} strokeWidth={5} />
          <Paving c="#d8c7a4" d="#b9a57f" />
        </g>
      );
    case 'street':
      return (
        <g>
          <Sky a="#9ad7f5" b="#f3ecd2" id="skyS" />
          <Cloud x={300 + drift} y={240} s={0.8} />
          <Insula x={-40} w={420} h={1050} wall="#e2b877" />
          <Insula x={380} w={330} h={880} wall="#d99a63" />
          <Insula x={710} w={420} h={1120} wall="#e8c990" />
          <path d={`M330 ${GROUND - 640} Q540 ${GROUND - 600} 760 ${GROUND - 650}`} stroke={INK} strokeWidth={3} fill="none" />
          {[400, 470, 540, 610, 680].map((x, i) => <rect key={x} x={x} y={GROUND - 632 + Math.abs(i - 2) * -4} width={40} height={56} fill={['#f4f1ea', '#c9573f', '#f4f1ea', '#7fa3c7', '#f4f1ea'][i]} stroke={INK} strokeWidth={3} />)}
          <Paving c="#cdb48c" d="#a98d63" />
        </g>
      );
    case 'night':
      return (
        <g>
          <Sky a="#0b1026" b="#232a4a" id="skyN" />
          {Array.from({ length: 40 }).map((_, i) => <circle key={i} cx={(i * 197) % W} cy={(i * 131) % 700 + 40} r={i % 3 ? 2 : 3.5} fill="#fff" opacity={0.5 + 0.5 * Math.sin(t * 2 + i)} />)}
          <circle cx={860} cy={250} r={76} fill="#f4efd8" /><circle cx={836} cy={232} r={14} fill="#dcd6bd" /><circle cx={884} cy={276} r={20} fill="#dcd6bd" />
          <Insula x={-40} w={420} h={1050} wall="#2b2f45" night lit={[1, 6]} />
          <Insula x={380} w={330} h={880} wall="#242840" night lit={[2]} />
          <Insula x={710} w={420} h={1120} wall="#2e3350" night lit={[4, 8]} />
          <Paving c="#1b1f33" d="#0f1220" />
        </g>
      );
    case 'room':
      return (
        <Interior wall="#c9a57a" floor="#8a6846">
          <rect x={700} y={380} width={220} height={280} fill="#9fd6f2" stroke={INK} strokeWidth={6} />
          <path d="M810 380 L810 660 M700 520 L920 520" stroke={INK} strokeWidth={5} />
          <circle cx={870} cy={440} r={30} fill="#ffe27a" />
          {Array.from({ length: 7 }).map((_, i) => <rect key={i} x={0} y={120 + i * 0} width={0} height={0} />)}
          <path d="M0 150 L1080 150" stroke={INK} strokeWidth={22} opacity={0.5} />
          {[140, 420, 700, 980].map((x) => <path key={x} d={`M${x} 150 L${x} 0`} stroke={INK} strokeWidth={18} opacity={0.4} />)}
          <rect x={60} y={GROUND - 150} width={600} height={70} rx={10} fill="#e8d9a8" stroke={INK} strokeWidth={5} />
          {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M${90 + i * 40} ${GROUND - 150} l-10 -18`} stroke="#b89a4d" strokeWidth={5} strokeLinecap="round" />)}
          <rect x={50} y={GROUND - 90} width={620} height={40} fill="#7b5a3c" stroke={INK} strokeWidth={5} />
          <rect x={70} y={GROUND - 52} width={28} height={52} fill="#7b5a3c" stroke={INK} strokeWidth={4} /><rect x={620} y={GROUND - 52} width={28} height={52} fill="#7b5a3c" stroke={INK} strokeWidth={4} />
        </Interior>
      );
    case 'tavern':
      return (
        <Interior wall="#d7b385" floor="#9a7650">
          <rect x={120} y={300} width={840} height={24} fill="#7b5a3c" stroke={INK} strokeWidth={5} />
          {[180, 330, 480, 630, 780, 900].map((x, i) => <path key={x} d={`M${x - 28} 300 Q${x - 44} 230 ${x - 16} 190 L${x + 16} 190 Q${x + 44} 230 ${x + 28} 300 Z`} fill={['#b7623f', '#c98a4b', '#a5522f', '#c98a4b', '#b7623f', '#a5522f'][i]} stroke={INK} strokeWidth={4} />)}
          <rect x={60} y={GROUND - 300} width={960} height={300} fill="#b0876a" stroke={INK} strokeWidth={6} />
          <rect x={40} y={GROUND - 330} width={1000} height={46} fill="#e9dcc3" stroke={INK} strokeWidth={6} />
          {[220, 540, 860].map((x) => <ellipse key={x} cx={x} cy={GROUND - 308} rx={70} ry={16} fill="#3a2a20" stroke={INK} strokeWidth={4} />)}
          {[150, 400, 650, 900].map((x) => <rect key={x} x={x} y={GROUND - 250} width={90} height={90} fill="#c9a07c" stroke={INK} strokeWidth={3} opacity={0.6} />)}
        </Interior>
      );
    case 'latrine':
      return (
        <Interior wall="#bfb39b" floor="#9c9079">
          {Array.from({ length: 6 }).map((_, r) => <path key={r} d={`M0 ${240 + r * 190} L1080 ${240 + r * 190}`} stroke={INK} strokeWidth={3} opacity={0.25} />)}
          {Array.from({ length: 18 }).map((_, i) => <path key={i} d={`M${(i % 6) * 190 + (Math.floor(i / 6) % 2) * 95} ${240 + Math.floor(i / 6) * 190} l0 190`} stroke={INK} strokeWidth={3} opacity={0.25} />)}
          <rect x={0} y={GROUND - 250} width={W} height={250} fill="#d8cfbb" stroke={INK} strokeWidth={6} />
          <rect x={0} y={GROUND - 290} width={W} height={56} fill="#ece5d3" stroke={INK} strokeWidth={6} />
          {[150, 345, 540, 735, 930].map((x) => <g key={x}><ellipse cx={x} cy={GROUND - 262} rx={46} ry={13} fill="#2b2118" /><path d={`M${x - 20} ${GROUND - 234} L${x - 20} ${GROUND - 90} Q${x} ${GROUND - 66} ${x + 20} ${GROUND - 90} L${x + 20} ${GROUND - 234}`} fill="#2b2118" opacity={0.75} /></g>)}
          <rect x={0} y={GROUND + 60} width={W} height={46} fill="#7fb7d6" stroke={INK} strokeWidth={5} />
        </Interior>
      );
    case 'baths':
      return (
        <g>
          <rect width={W} height={H} fill="#e7dcc4" />
          {[90, 330, 750, 990].map((x) => <Column key={x} x={x} top={260} bottom={GROUND - 120} c="#f3ecdc" />)}
          <path d="M0 260 L1080 260" stroke={INK} strokeWidth={5} /><rect x={0} y={150} width={W} height={110} fill="#d9c9a6" stroke={INK} strokeWidth={5} />
          {Array.from({ length: 12 }).map((_, i) => <path key={i} d={`M${20 + i * 92} 206 l30 -30 l30 30 l-30 30 Z`} fill="#b7412e" stroke={INK} strokeWidth={3} />)}
          <path d="M440 620 Q540 460 640 620 L640 900 L440 900 Z" fill="#9fd6f2" stroke={INK} strokeWidth={6} />
          <rect x={0} y={GROUND - 120} width={W} height={120} fill="#cfc2a4" stroke={INK} strokeWidth={5} />
          <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#5fb6d9" />
          {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M${-60 + ((t * 30 + i * 220) % 1300)} ${GROUND + 70 + (i % 3) * 90} q40 -18 80 0 q40 18 80 0`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.6} />)}
          {[0, 1, 2].map((i) => { const k = (t * 0.25 + i / 3) % 1; return <ellipse key={i} cx={300 + i * 240} cy={GROUND - 40 - k * 500} rx={70 + k * 60} ry={30 + k * 20} fill="#fff" opacity={0.35 * (1 - k)} />; })}
        </g>
      );
    case 'desk':
      return (
        <Interior wall="#dfe9d8" floor="#b98a5e">
          <rect x={600} y={470} width={360} height={380} rx={8} fill="#bfe6fb" stroke={INK} strokeWidth={8} />
          <path d="M780 470 L780 850 M600 660 L960 660" stroke={INK} strokeWidth={6} />
          {rich && <ellipse cx={870} cy={560} rx={110} ry={110} fill="url(#rGlow)" opacity={0.5} />}
          <circle cx={870} cy={560} r={44} fill="#ffd23f" />
          {rich && <rect x={600} y={470} width={360} height={380} rx={8} fill="url(#rGlass)" />}
          {rich && <path d={`M600 850 L960 850 L760 ${H} L120 ${H} Z`} fill="#fff6d0" opacity={0.12} />}
          <rect x={120} y={520} width={330} height={250} rx={6} fill="#c9925a" stroke={INK} strokeWidth={6} />
          {[[150, 550, '#ffe27a'], [270, 560, '#ff9ab0'], [160, 660, '#9fe0a8'], [300, 670, '#ffe27a']].map(([x, y, c], i) => <rect key={i} x={x as number} y={y as number} width={90} height={80} fill={c as string} stroke={INK} strokeWidth={3} />)}
          <rect x={60} y={GROUND - 300} width={960} height={36} rx={8} fill="#8a5a2b" stroke={INK} strokeWidth={5} />
          <rect x={100} y={GROUND - 264} width={30} height={264} fill="#6b4a2f" stroke={INK} strokeWidth={5} /><rect x={950} y={GROUND - 264} width={30} height={264} fill="#6b4a2f" stroke={INK} strokeWidth={5} />
        </Interior>
      );
    case 'bedroom':
      return (
        <Interior wall="#2b3158" floor="#3c3552">
          <rect x={680} y={330} width={280} height={340} rx={8} fill="#0d1230" stroke={INK} strokeWidth={8} />
          {rich && <ellipse cx={870} cy={430} rx={150} ry={150} fill="url(#rMoon)" />}
          <circle cx={870} cy={430} r={46} fill="#f4efd8" /><circle cx={854} cy={418} r={10} fill="#dcd6bd" />
          {[[720, 380], [760, 560], [900, 600], [800, 470]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} fill="#fff" opacity={0.5 + 0.5 * Math.sin(t * 2 + i)} />)}
          <path d="M820 330 L820 670 M680 500 L960 500" stroke={INK} strokeWidth={6} />
          <rect x={120} y={420} width={300} height={210} fill="#e8d9a8" stroke={INK} strokeWidth={6} /><path d="M150 590 L230 500 L290 560 L330 520 L390 590 Z" fill="#7fa3c7" stroke={INK} strokeWidth={4} />
          <rect x={30} y={GROUND - 330} width={90} height={330} rx={16} fill="#6b4a2f" stroke={INK} strokeWidth={5} />
          <rect x={60} y={GROUND - 190} width={640} height={130} rx={24} fill="#f4f1ea" stroke={INK} strokeWidth={5} />
          <rect x={80} y={GROUND - 250} width={190} height={90} rx={30} fill="#fff" stroke={INK} strokeWidth={5} />
          <path d={`M330 ${GROUND - 196} L700 ${GROUND - 196} L700 ${GROUND - 60} L330 ${GROUND - 60} Z`} fill="#5b6fc4" stroke={INK} strokeWidth={5} />
          <rect x={50} y={GROUND - 70} width={670} height={50} fill="#6b4a2f" stroke={INK} strokeWidth={5} />
          <rect x={70} y={GROUND - 22} width={30} height={22} fill="#4a3220" /><rect x={670} y={GROUND - 22} width={30} height={22} fill="#4a3220" />
          {rich && <path d={`M680 670 L960 670 L760 ${H} L180 ${H} Z`} fill="url(#rBeam)" style={{ mixBlendMode: 'screen' }} />}
          {rich && <rect x={60} y={GROUND - 190} width={640} height={130} rx={24} fill="url(#rWall)" />}
        </Interior>
      );
    case 'city':
      return (
        <g>
          <Sky a="#8fd3f4" b="#eaf6ff" id="skyC" />
          <Cloud x={240 + drift} y={260} /><Cloud x={820 - drift * 0.5} y={420} s={0.7} />
          <Tower x={-30} w={330} h={980} c="#c9d3e6" /><Tower x={300} w={260} h={760} c="#e6c9b0" /><Tower x={560} w={250} h={1100} c="#b9c7d9" /><Tower x={810} w={300} h={860} c="#e9dcc3" />
          <Tree x={930} s={0.8} />
          <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#9aa0ad" /><rect x={0} y={GROUND} width={W} height={70} fill="#c6cad3" stroke={INK} strokeWidth={5} />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={60 + i * 280} y={GROUND + 230} width={150} height={16} fill="#fff" opacity={0.7} />)}
          {rich && <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="url(#rGround)" />}
          {rich && <ellipse cx={980} cy={80} rx={420} ry={360} fill="url(#rGlow)" opacity={0.22} />}
        </g>
      );
    case 'citynight':
      return (
        <g>
          <Sky a="#070b1f" b="#1c2346" id="skyCN" />
          <Stars t={t} n={50} h={760} />
          <Tower x={-30} w={330} h={980} c="#232846" night lit={[1, 5, 9, 14]} /><Tower x={300} w={260} h={760} c="#1c2140" night lit={[2, 3]} /><Tower x={560} w={250} h={1100} c="#262c4e" night lit={[0, 7, 12]} /><Tower x={810} w={300} h={860} c="#1f2443" night lit={[4, 8]} />
          <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#161a30" /><rect x={0} y={GROUND} width={W} height={70} fill="#272c48" stroke={INK} strokeWidth={5} />
          {rich && [170, 910].map((lx) => (<g key={lx}>
            <ellipse cx={lx} cy={GROUND + 60} rx={210} ry={60} fill="url(#rGlow)" />
            <rect x={lx - 7} y={GROUND - 430} width={14} height={430} fill="#14172a" stroke={INK} strokeWidth={3} />
            <path d={`M${lx - 7} ${GROUND - 430} q0 -40 40 -40 l20 0`} stroke="#14172a" strokeWidth={12} fill="none" />
            <ellipse cx={lx + 60} cy={GROUND - 456} rx={110} ry={110} fill="url(#rGlow)" />
            <rect x={lx + 44} y={GROUND - 470} width={34} height={18} rx={6} fill="#ffe7a6" />
            <path d={`M${lx + 44} ${GROUND - 452} L${lx - 60} ${GROUND + 40} L${lx + 180} ${GROUND + 40} L${lx + 78} ${GROUND - 452} Z`} fill="#ffd98a" opacity={0.1} />
          </g>))}
        </g>
      );
    case 'cafe':
      return (
        <Interior wall="#f0d9b5" floor="#b98a5e">
          <rect x={150} y={260} width={780} height={520} rx={10} fill="#bfe6fb" stroke={INK} strokeWidth={8} />
          <path d="M540 260 L540 780" stroke={INK} strokeWidth={6} />
          <rect x={170} y={560} width={150} height={220} fill="#c9d3e6" opacity={0.8} /><rect x={330} y={470} width={190} height={310} fill="#e6c9b0" opacity={0.8} /><rect x={560} y={520} width={170} height={260} fill="#b9c7d9" opacity={0.8} /><rect x={740} y={600} width={170} height={180} fill="#e9dcc3" opacity={0.8} />
          <path d="M130 240 L950 240 L990 330 L90 330 Z" fill="#c0392b" stroke={INK} strokeWidth={6} />
          {[190, 350, 510, 670, 830].map((x) => <path key={x} d={`M${x} 244 L${x - 18} 326 L${x + 62} 326 L${x + 80} 244 Z`} fill="#fff" opacity={0.85} />)}
          <path d="M540 60 L540 150" stroke={INK} strokeWidth={5} /><path d="M480 210 Q540 110 600 210 Z" fill="#ffd76a" stroke={INK} strokeWidth={5} />
        </Interior>
      );
    case 'park':
      return (
        <g>
          <Sky a="#7ecbf5" b="#e6f7df" id="skyP" />
          <Cloud x={200 + drift} y={520} s={0.8} /><Cloud x={700 - drift * 0.4} y={700} s={0.6} />
          <path d={`M-40 ${GROUND} Q260 ${GROUND - 300} 560 ${GROUND - 80} Q820 ${GROUND - 280} 1120 ${GROUND} Z`} fill="#8fcf74" stroke={INK} strokeWidth={5} />
          {rich && <path d={`M-40 ${GROUND} Q260 ${GROUND - 300} 560 ${GROUND - 80} Q820 ${GROUND - 280} 1120 ${GROUND} Z`} fill="url(#rFoliage)" opacity={0.6} />}
          {rich && <ellipse cx={900} cy={160} rx={460} ry={400} fill="url(#rGlow)" opacity={0.2} />}
          <Tree x={150} s={1.1} /><Tree x={960} s={0.85} />
          <Grass c="#6fbf5a" d="#4d9a3d" />
        </g>
      );
    case 'scorch':
      return (
        <g>
          <Sky a="#ffd24a" b="#d8361a" id="skySc" />
          <Tower x={-30} w={330} h={980} c="#2a1a14" burnt /><Tower x={560} w={250} h={1100} c="#33201a" burnt /><Tower x={810} w={300} h={860} c="#2a1a14" burnt />
          <Tree x={430} s={1} burnt />
          <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#3a1d14" />
          {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M${i * 130} ${GROUND + 60 + (i % 3) * 110} l60 40 l-30 50 l70 30`} stroke="#ff7a1a" strokeWidth={7} fill="none" />)}
          <path d={`M0 ${GROUND} L${W} ${GROUND}`} stroke={INK} strokeWidth={5} />
          {[0, 1, 2, 3, 4].map((i) => { const k = (t * 0.4 + i / 5) % 1; return <ellipse key={i} cx={120 + i * 220} cy={GROUND - k * 900} rx={60 + k * 80} ry={40 + k * 40} fill="#2a1a14" opacity={0.5 * (1 - k)} />; })}
        </g>
      );
    case 'flash':
      return (
        <g>
          <defs><radialGradient id="fl" cx="50%" cy="30%" r="90%"><stop offset="0" stopColor="#ffffff" /><stop offset="0.6" stopColor="#fffbe6" /><stop offset="1" stopColor="#ffe9a0" /></radialGradient></defs>
          <rect width={W} height={H} fill="url(#fl)" />
          <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#f3e6b8" /><path d={`M0 ${GROUND} L${W} ${GROUND}`} stroke="#d9c27a" strokeWidth={5} />
        </g>
      );
    case 'space':
      return (
        <g>
          <Sky a="#04061a" b="#141a3d" id="skySp" />
          {rich && <>
            <defs>
              <radialGradient id="neb1" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#7a3cff" stopOpacity="0.42" /><stop offset="1" stopColor="#7a3cff" stopOpacity="0" /></radialGradient>
              <radialGradient id="neb2" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ff6a3c" stopOpacity="0.32" /><stop offset="1" stopColor="#ff6a3c" stopOpacity="0" /></radialGradient>
              <radialGradient id="neb3" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#2ad0ff" stopOpacity="0.25" /><stop offset="1" stopColor="#2ad0ff" stopOpacity="0" /></radialGradient>
            </defs>
            <ellipse cx={260 + Math.sin(t * 0.1) * 20} cy={520} rx={520} ry={360} fill="url(#neb1)" />
            <ellipse cx={860} cy={1180} rx={480} ry={420} fill="url(#neb2)" />
            <ellipse cx={720} cy={320} rx={360} ry={260} fill="url(#neb3)" />
          </>}
          <Stars t={t} n={rich ? 160 : 90} />
        </g>
      );
    case 'drakkar':
    case 'drakkarnight': {
      const n = id === 'drakkarnight';
      const shields = ['#b23a2e', '#e8b93a', '#2f5f8a', '#f4efd8', '#3f7a4a', '#b23a2e', '#e8b93a'];
      return (
        <g>
          <Sky a={n ? '#0d1730' : '#7f9db3'} b={n ? '#2a456e' : '#e3ecef'} id={n ? 'skyDrkN' : 'skyDrk'} />
          {n ? <Stars t={t} n={70} h={1000} /> : <g><Cloud x={200 + drift} y={330} c="#eef2f4" /><Cloud x={860 - drift * 0.5} y={560} s={0.7} c="#eef2f4" /></g>}
          <rect x={0} y={1080} width={W} height={470} fill={n ? '#14304a' : '#2d6480'} /><path d={`M0 1080 L${W} 1080`} stroke={INK} strokeWidth={4} />
          {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M${(i * 190 + drift) % 1200 - 60} ${1120 + (i % 3) * 55} q30 -22 60 0 q30 22 60 0`} stroke={n ? '#6f93b5' : '#cfe6ee'} strokeWidth={7} fill="none" strokeLinecap="round" />)}
          <rect x={522} y={150} width={36} height={1350} fill="#7a5230" stroke={INK} strokeWidth={5} />
          <rect x={170} y={236} width={740} height={24} rx={10} fill="#5f4126" stroke={INK} strokeWidth={5} />
          <path d="M200 260 L880 260 L880 790 Q540 850 200 790 Z" fill="#f1e8d0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          {[0, 2, 4].map((i) => <path key={i} d={`M${200 + i * 136} 262 L${336 + i * 136} 262 L${336 + i * 136} ${793 + Math.sin((i + 1) * 0.62) * 34} Q${268 + i * 136} ${806 + Math.sin((i + 0.5) * 0.62) * 34} ${200 + i * 136} ${792 + Math.sin(i * 0.62) * 34} Z`} fill="#a8382c" opacity={0.92} />)}
          <path d="M200 260 L880 260 L880 790 Q540 850 200 790 Z" fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M200 790 L60 1290 M880 790 L1020 1290" stroke="#5f4126" strokeWidth={6} />
          <path d="M1020 1150 L1090 1150 L1090 1320 L1034 1320 Z" fill="#8a5a2b" stroke={INK} strokeWidth={6} />
          <g transform="translate(30 -130)">
          <path d="M1090 1320 Q960 1200 968 980 Q976 840 900 800 Q850 776 812 812 L770 850 Q800 870 846 862 Q900 880 896 980 Q890 1180 990 1330 Z" fill="#8a5a2b" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <circle cx={866} cy={826} r={10} fill="#ffd23f" stroke={INK} strokeWidth={3} /><path d="M776 850 l14 16 l12 -14 l12 14 l10 -12" stroke="#fff" strokeWidth={5} fill="none" strokeLinejoin="round" />
          <path d="M900 800 q10 -50 50 -60 q-14 36 0 70 M936 870 q40 -16 60 10 M950 960 q40 -10 56 16" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
          </g>
          <rect x={-10} y={1300} width={W + 20} height={200} fill="#8a5a2b" stroke={INK} strokeWidth={5} />
          {[1366, 1432].map((y) => <path key={y} d={`M0 ${y} L${W} ${y}`} stroke={INK} strokeWidth={3} opacity={0.4} />)}
          <rect x={-10} y={1284} width={W + 20} height={30} rx={8} fill="#a8713f" stroke={INK} strokeWidth={5} />
          {shields.map((c, i) => <g key={i} transform={`translate(${70 + i * 157} 1392)`}><circle r={74} fill={c} stroke={INK} strokeWidth={5} /><path d="M0 -74 L0 74" stroke={INK} strokeWidth={3} opacity={0.35} /><circle r={22} fill="#9aa0a8" stroke={INK} strokeWidth={4} /></g>)}
          <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#9a7449" />
          {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M0 ${GROUND + 70 + i * 70} L${W} ${GROUND + 70 + i * 70}`} stroke={INK} strokeWidth={3} opacity={0.35} />)}
          <path d={`M0 ${GROUND} L${W} ${GROUND}`} stroke={INK} strokeWidth={5} />
          {n && <rect x={0} y={0} width={W} height={H} fill="#0a1430" opacity={0.42} />}
        </g>
      );
    }
    case 'fjord':
      return (
        <g>
          <Sky a="#86bfe0" b="#eef4e6" id="skyFjord" />
          <Cloud x={240 + drift} y={280} /><Cloud x={820 - drift * 0.5} y={430} s={0.7} />
          <path d="M-40 1180 L180 560 L330 820 L470 640 L640 1180 Z" fill="#6f7f8f" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M180 560 L128 706 L176 680 L214 720 L246 676 Z M470 640 L424 700 L462 690 L498 730 L512 700 Z" fill="#fff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M560 1180 L800 600 L960 900 L1040 780 L1140 1180 Z" fill="#5f7385" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M800 600 L744 736 L790 712 L830 756 L866 724 Z" fill="#fff" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <rect x={0} y={1170} width={W} height={340} fill="#3f7fa6" /><path d={`M0 1170 L${W} 1170`} stroke={INK} strokeWidth={4} />
          {Array.from({ length: 7 }).map((_, i) => <path key={i} d={`M${(i * 200 + drift) % 1200 - 60} ${1215 + (i % 3) * 55} q30 -20 60 0 q30 20 60 0`} stroke="#cfe6ee" strokeWidth={7} fill="none" strokeLinecap="round" />)}
          <g transform="translate(556 1212) scale(0.55)">
            <path d="M-150 0 Q-170 -50 -190 -70 M150 0 Q176 -56 150 -96 l-24 14" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" /><path d="M-150 0 Q-170 -50 -190 -70 M150 0 Q176 -56 150 -96 l-24 14" stroke="#8a5a2b" strokeWidth={7} fill="none" strokeLinecap="round" />
            <path d="M-160 -6 Q0 60 160 -6 Q0 20 -160 -6 Z" fill="#8a5a2b" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <path d="M0 0 L0 -190" stroke={INK} strokeWidth={8} /><path d="M-80 -180 L80 -180 L74 -50 Q0 -36 -74 -50 Z" fill="#f1e8d0" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M-48 -178 L-16 -178 L-15 -44 L-46 -46 Z M16 -178 L48 -178 L46 -46 L15 -44 Z" fill="#a8382c" />
          </g>
          <Grass c="#8fb86a" d="#6f9a50" />
        </g>
      );
    case 'ship':
      return (
        <g>
          <Sky a="#6ec3f0" b="#e4f5ff" id="skyShip" />
          <Cloud x={220 + drift} y={300} /><Cloud x={860 - drift * 0.5} y={520} s={0.7} />
          <rect x={0} y={1150} width={W} height={400} fill="#2f7fc4" /><path d={`M0 1150 L${W} 1150`} stroke={INK} strokeWidth={4} />
          {Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M${(i * 190 + drift) % 1200 - 60} ${1190 + (i % 3) * 60} q30 -22 60 0 q30 22 60 0`} stroke="#bfe6fb" strokeWidth={7} fill="none" strokeLinecap="round" />)}
          <rect x={518} y={130} width={44} height={1370} fill="#8a5a2b" stroke={INK} strokeWidth={5} />
          <path d="M562 140 L730 178 L562 226 Z" fill="#1b1b1f" stroke={INK} strokeWidth={4} /><circle cx={616} cy={180} r={14} fill="#f4f1ea" />
          <rect x={150} y={250} width={780} height={26} rx={10} fill="#6b4a2f" stroke={INK} strokeWidth={5} />
          <path d="M190 276 L890 276 L860 800 Q540 880 220 800 Z" fill="#f4efd8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          <path d="M360 284 Q380 560 350 826 M720 284 Q700 560 730 826" stroke={INK} strokeWidth={3} opacity={0.3} fill="none" />
          <path d="M190 276 L40 1300 M890 276 L1040 1300" stroke="#6b4a2f" strokeWidth={6} />
          {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={i * 135 - 12} y={1310} width={28} height={190} fill="#8a5a2b" stroke={INK} strokeWidth={4} />)}
          <rect x={-10} y={1290} width={W + 20} height={34} rx={8} fill="#a8713f" stroke={INK} strokeWidth={5} />
          <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#b98a5e" />
          {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M0 ${GROUND + 70 + i * 70} L${W} ${GROUND + 70 + i * 70}`} stroke={INK} strokeWidth={3} opacity={0.35} />)}
          <path d={`M0 ${GROUND} L${W} ${GROUND}`} stroke={INK} strokeWidth={5} />
        </g>
      );
    case 'hold':
      return (
        <Interior wall="#5a4130" floor="#3f2c20">
          {[150, 450, 750, 1050].map((x) => <rect key={x} x={x - 20} y={0} width={40} height={GROUND} fill="#3f2c20" stroke={INK} strokeWidth={4} />)}
          {[300, 620, 940].map((y) => <path key={y} d={`M0 ${y} L${W} ${y}`} stroke={INK} strokeWidth={3} opacity={0.4} />)}
          <circle cx={540} cy={330} r={260} fill="#ffd76a" opacity={0.16} /><circle cx={540} cy={330} r={130} fill="#ffd76a" opacity={0.2} />
          <path d="M540 0 L540 250" stroke={INK} strokeWidth={5} /><rect x={505} y={250} width={70} height={110} rx={10} fill="#ffd76a" stroke={INK} strokeWidth={5} /><rect x={495} y={236} width={90} height={20} rx={6} fill="#55595f" stroke={INK} strokeWidth={4} />
          <path d="M170 860 Q450 1060 730 860" stroke="#d8cdb0" strokeWidth={46} fill="none" strokeLinecap="round" /><path d="M170 860 Q450 1060 730 860" stroke={INK} strokeWidth={4} fill="none" />
          {[[860, 1380], [980, 1400]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><path d="M-70 -110 L70 -110 Q100 0 70 110 L-70 110 Q-100 0 -70 -110 Z" fill="#a8713f" stroke={INK} strokeWidth={5} /><path d="M-80 -60 L80 -60 M-80 60 L80 60" stroke="#55595f" strokeWidth={16} /></g>)}
        </Interior>
      );
    case 'village':
      return (
        <g>
          <Sky a="#9ad0ee" b="#f3ecd8" id="skyVil" />
          <Cloud x={260 + drift} y={300} /><Cloud x={800 - drift * 0.5} y={470} s={0.7} />
          <path d={`M-40 ${GROUND} Q300 ${GROUND - 260} 620 ${GROUND - 120} Q860 ${GROUND - 240} 1120 ${GROUND} Z`} fill="#9cc47a" stroke={INK} strokeWidth={5} />
          <rect x={760} y={GROUND - 620} width={170} height={620} fill="#b9b3a6" stroke={INK} strokeWidth={5} /><path d={`M740 ${GROUND - 620} L845 ${GROUND - 860} L950 ${GROUND - 620} Z`} fill="#6b6f7a" stroke={INK} strokeWidth={5} /><path d={`M845 ${GROUND - 930} L845 ${GROUND - 860} M820 ${GROUND - 900} L870 ${GROUND - 900}`} stroke={INK} strokeWidth={8} /><path d={`M810 ${GROUND - 420} Q845 ${GROUND - 500} 880 ${GROUND - 420} L880 ${GROUND - 330} L810 ${GROUND - 330} Z`} fill="#3d2c22" stroke={INK} strokeWidth={4} />
          {[[40, 330, 300], [420, 300, 260]].map(([x, w, h], i) => <g key={i}><rect x={x} y={GROUND - h} width={w} height={h} fill="#efe3c4" stroke={INK} strokeWidth={5} /><path d={`M${x} ${GROUND - h} L${x + w} ${GROUND} M${x + w} ${GROUND - h} L${x} ${GROUND} M${x + w / 2} ${GROUND - h} L${x + w / 2} ${GROUND}`} stroke="#6b4a2f" strokeWidth={12} opacity={0.9} /><path d={`M${x - 30} ${GROUND - h} L${x + w / 2} ${GROUND - h - 220} L${x + w + 30} ${GROUND - h} Z`} fill="#c9a25a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />{[0.25, 0.5, 0.75].map((k) => <path key={k} d={`M${x + w * k} ${GROUND - h - 20} l-10 -70`} stroke="#8a6a2f" strokeWidth={4} />)}<rect x={x + w / 2 - 34} y={GROUND - 130} width={68} height={130} fill="#6b4a2f" stroke={INK} strokeWidth={5} /></g>)}
          <Paving c="#b08a5e" d="#8a6a44" />
        </g>
      );
    case 'island':
    case 'islandnight': {
      const n = id === 'islandnight';
      return (
        <g>
          {n ? <Sky a="#070b1f" b="#1c2a55" id="skyIsN" /> : <Sky a="#5cc0f5" b="#eaf9ff" id="skyIs" />}
          {n ? <Stars t={t} n={60} h={1100} /> : <><Cloud x={240 + drift} y={330} /><Cloud x={760 - drift * 0.5} y={560} s={0.7} /></>}
          <rect x={0} y={1200} width={W} height={320} fill={n ? '#12325a' : '#2f8fd0'} /><path d={`M0 1200 L${W} 1200`} stroke={INK} strokeWidth={4} />
          {Array.from({ length: 7 }).map((_, i) => <path key={i} d={`M${(i * 200 + drift) % 1200 - 60} ${1250 + (i % 3) * 70} q30 -22 60 0 q30 22 60 0`} stroke={n ? '#4a6fa0' : '#bfe6fb'} strokeWidth={7} fill="none" strokeLinecap="round" />)}
          <path d="M930 1500 Q860 1150 960 800" stroke={INK} strokeWidth={56} fill="none" strokeLinecap="round" /><path d="M930 1500 Q860 1150 960 800" stroke={n ? '#5a4030' : '#a8713f'} strokeWidth={44} fill="none" strokeLinecap="round" />
          {[-160, -125, -90, -40, 0, 35].map((r) => <path key={r} d="M0 0 Q130 -90 290 0 Q130 -30 0 0 Z" transform={`translate(960 800) rotate(${r})`} fill={n ? '#234a2a' : '#4f9a3a'} stroke={INK} strokeWidth={5} strokeLinejoin="round" />)}
          <path d={`M-20 ${GROUND + 10} Q300 ${GROUND - 70} 620 ${GROUND - 20} Q880 ${GROUND - 60} 1100 ${GROUND + 10} L1100 ${H} L-20 ${H} Z`} fill={n ? '#6b6046' : '#f0d890'} stroke={INK} strokeWidth={5} />
          {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={(i * 211) % W} cy={GROUND + 80 + (i * 97) % 320} r={6} fill={n ? '#4a4230' : '#d9bd6a'} />)}
        </g>
      );
    }
    case 'egypt':
      return (
        <g>
          <Sky a="#f6b04a" b="#fde9b8" id="skyEg" />
          <circle cx={830} cy={330} r={110} fill="#fff3c4" opacity={0.9} />
          <path d={`M-60 ${GROUND} L330 ${GROUND - 560} L720 ${GROUND} Z`} fill="#e3b866" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d={`M330 ${GROUND - 560} L470 ${GROUND} L720 ${GROUND} Z`} fill="#c99a4a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          {[1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${330 - i * 62} ${GROUND - 560 + i * 90} L${330 + i * 23} ${GROUND - 560 + i * 90}`} stroke={INK} strokeWidth={3} opacity={0.35} />)}
          <path d={`M620 ${GROUND} L880 ${GROUND - 370} L1140 ${GROUND} Z`} fill="#e9c47a" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d={`M880 ${GROUND - 370} L970 ${GROUND} L1140 ${GROUND} Z`} fill="#cfa257" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#edcf8a" /><path d={`M0 ${GROUND} L${W} ${GROUND}`} stroke={INK} strokeWidth={5} />
          {Array.from({ length: 16 }).map((_, i) => <path key={i} d={`M${(i * 173) % W} ${GROUND + 60 + (i * 89) % 330} q30 -14 60 0`} stroke="#c99a4a" strokeWidth={6} fill="none" strokeLinecap="round" />)}
        </g>
      );
    case 'nile':
      return (
        <g>
          <Sky a="#7cc8f0" b="#fdf0c8" id="skyNl" />
          <Cloud x={240 + drift} y={300} s={0.8} />
          <path d={`M-40 1210 L300 1010 L560 1210 Z`} fill="#e3b866" stroke={INK} strokeWidth={5} strokeLinejoin="round" opacity={0.9} />
          <rect x={0} y={1200} width={W} height={320} fill="#3f9ad0" /><path d={`M0 1200 L${W} 1200`} stroke={INK} strokeWidth={4} />
          {Array.from({ length: 7 }).map((_, i) => <path key={i} d={`M${(i * 200 + drift) % 1200 - 60} ${1250 + (i % 3) * 70} q30 -22 60 0 q30 22 60 0`} stroke="#bfe6fb" strokeWidth={7} fill="none" strokeLinecap="round" />)}
          <path d="M960 1500 Q900 1150 990 780" stroke={INK} strokeWidth={56} fill="none" strokeLinecap="round" /><path d="M960 1500 Q900 1150 990 780" stroke="#a8713f" strokeWidth={44} fill="none" strokeLinecap="round" />
          {[-160, -125, -90, -40, 0, 35].map((r) => <path key={r} d="M0 0 Q130 -90 290 0 Q130 -30 0 0 Z" transform={`translate(990 780) rotate(${r})`} fill="#4f9a3a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />)}
          {[40, 90, 140, 190].map((x, i) => <g key={x}><path d={`M${x} ${GROUND + 10} L${x + (i % 2 ? 14 : -10)} ${GROUND - 250 - i * 30}`} stroke="#4f9a3a" strokeWidth={12} strokeLinecap="round" /><ellipse cx={x + (i % 2 ? 14 : -10)} cy={GROUND - 270 - i * 30} rx={14} ry={40} fill="#8a5a2b" stroke={INK} strokeWidth={4} /></g>)}
          <path d={`M-20 ${GROUND + 10} Q300 ${GROUND - 50} 620 ${GROUND - 10} Q880 ${GROUND - 40} 1100 ${GROUND + 10} L1100 ${H} L-20 ${H} Z`} fill="#7a9a4a" stroke={INK} strokeWidth={5} />
          {Array.from({ length: 14 }).map((_, i) => <path key={i} d={`M${(i * 211) % W} ${GROUND + 90 + (i * 97) % 300} l10 -30 l10 30`} stroke="#4f7a2a" strokeWidth={6} fill="none" strokeLinecap="round" />)}
        </g>
      );
    case 'crowd': {
      const cols = ['#f2c9a0', '#c98f62', '#8a5a3a', '#eac09a', '#d9a273', '#f0c39c'];
      const tops = ['#e0527a', '#3aa66b', '#f2a03a', '#8a6a9a', '#e23b2e', '#3f8ae0', '#f4efd8'];
      const hairs = ['#3a2a20', '#1d1712', '#d9a62b', '#8a4b2a', '#cfc8bd'];
      return (
        <g>
          <Sky a="#6ec3f4" b="#eaf6ff" id="skyCr" />
          <Cloud x={220 + drift} y={300} /><Cloud x={800 - drift * 0.5} y={520} s={0.7} />
          <rect x={0} y={1040} width={W} height={H - 1040} fill="#9cc47a" /><path d={`M0 1040 L${W} 1040`} stroke={INK} strokeWidth={5} />
          {Array.from({ length: 6 }).map((_, r) => { const s = 0.28 + r * 0.075; const n = Math.ceil(W / (150 * s)) + 2; const y = 1080 + r * 76; return (
            <g key={r}>{Array.from({ length: n }).map((__, i) => { const k = r * 31 + i * 7; const x = i * 150 * s - (r % 2) * 60 * s; return (
              <g key={i} transform={`translate(${x} ${y + Math.sin(t * 2 + k) * 3}) scale(${s})`}>
                <rect x={-70} y={70} width={140} height={260} rx={30} fill={tops[k % tops.length]} stroke={INK} strokeWidth={6} />
                <circle r={80} fill={cols[k % cols.length]} stroke={INK} strokeWidth={6} />
                <path d="M-80 -6 Q-84 -86 0 -88 Q84 -86 80 -6 Q40 -50 -80 -6 Z" fill={hairs[k % hairs.length]} stroke={INK} strokeWidth={5} />
              </g>); })}</g>); })}
          <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#8ab868" /><path d={`M0 ${GROUND} L${W} ${GROUND}`} stroke={INK} strokeWidth={5} />
        </g>
      );
    }
    case 'stage':
      return (
        <g>
          <rect x={0} y={0} width={W} height={H} fill="#2a1f3d" />
          <path d={`M540 -40 L160 ${GROUND + 40} L920 ${GROUND + 40} Z`} fill="#fff3c4" opacity={0.22} />
          <rect x={470} y={0} width={140} height={70} rx={14} fill="#55595f" stroke={INK} strokeWidth={6} />
          {[0, 1].map((s) => <g key={s} transform={s ? `translate(${W} 0) scale(-1 1)` : undefined}>
            <path d={`M0 0 L250 0 Q230 500 170 900 Q150 1200 190 ${GROUND} L0 ${GROUND} Z`} fill="#a8242a" stroke={INK} strokeWidth={6} />
            {[50, 110, 170].map((x) => <path key={x} d={`M${x} 60 Q${x - 14} 700 ${x - 6} ${GROUND - 30}`} stroke="#7a161c" strokeWidth={8} fill="none" strokeLinecap="round" />)}
          </g>)}
          <path d={`M0 0 L${W} 0 L${W} 150 Q${W * 0.75} 230 ${W / 2} 150 Q${W * 0.25} 230 0 150 Z`} fill="#c22f36" stroke={INK} strokeWidth={6} />
          <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#8a5a2b" /><path d={`M0 ${GROUND} L${W} ${GROUND}`} stroke={INK} strokeWidth={6} />
          {[1, 2, 3, 4].map((i) => <path key={i} d={`M${i * 216} ${GROUND} L${i * 216 + (i - 2.5) * 60} ${H}`} stroke={INK} strokeWidth={3} opacity={0.3} />)}
          <ellipse cx={540} cy={GROUND + 70} rx={380} ry={60} fill="#fff3c4" opacity={0.25} />
        </g>
      );
    case 'shop':
      return (
        <Interior wall="#fbe3c8" floor="#c7b7a3">
          {[0, 1, 2].map((r) => <g key={r}><rect x={80} y={330 + r * 230} width={520} height={22} fill="#8a5a2b" stroke={INK} strokeWidth={5} />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={104 + i * 98} y={330 + r * 230 - 120 + ((i + r) % 2) * 26} width={72} height={120 - ((i + r) % 2) * 26} rx={8} fill={['#e23b2e', '#3f8ae0', '#f2c230', '#34c759', '#e0527a'][(i + r * 2) % 5]} stroke={INK} strokeWidth={5} />)}</g>)}
          <rect x={660} y={1130} width={380} height={370} fill="#e8eef2" stroke={INK} strokeWidth={6} /><rect x={640} y={1100} width={420} height={44} rx={8} fill="#5a6b7a" stroke={INK} strokeWidth={6} />
          <rect x={760} y={960} width={200} height={140} rx={10} fill="#33415c" stroke={INK} strokeWidth={6} /><rect x={782} y={982} width={156} height={56} rx={6} fill="#9ff0b0" stroke={INK} strokeWidth={4} />
          <rect x={700} y={300} width={300} height={130} rx={14} fill="#e02b20" stroke={INK} strokeWidth={6} /><text x={850} y={398} textAnchor="middle" fontSize={92} fontFamily="Arial Black, 'Archivo Black', sans-serif" fontWeight={900} fill="#fff">-50%</text>
        </Interior>
      );
    case 'mudroom':
      return (
        <Interior wall="#d9b98a" floor="#b8935a">
          {[0, 1, 2, 3, 4, 5, 6].map((r) => <path key={r} d={`M0 ${200 + r * 190} L${W} ${200 + r * 190}`} stroke={INK} strokeWidth={3} opacity={0.18} />)}
          <rect x={120} y={330} width={220} height={220} fill="#7cc8f0" stroke={INK} strokeWidth={8} /><circle cx={270} cy={400} r={34} fill="#fff3c4" />
          <path d={`M860 ${GROUND} L850 ${GROUND - 60} Q790 ${GROUND - 170} 850 ${GROUND - 260} L850 ${GROUND - 300} L950 ${GROUND - 300} L950 ${GROUND - 260} Q1010 ${GROUND - 170} 950 ${GROUND - 60} L940 ${GROUND} Z`} fill="#c9713f" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d={`M60 ${GROUND} L60 ${GROUND - 40} L420 ${GROUND - 40} L420 ${GROUND} Z`} fill="#e6c96a" stroke={INK} strokeWidth={5} />
        </Interior>
      );
    case 'kitchen':
      return (
        <Interior wall="#f6e6c6" floor="#c9a27a">
          <rect x={120} y={300} width={420} height={360} rx={8} fill="#bfe6fb" stroke={INK} strokeWidth={8} /><path d="M330 300 L330 660 M120 480 L540 480" stroke={INK} strokeWidth={6} /><circle cx={440} cy={390} r={40} fill="#ffd23f" />
          <rect x={700} y={520} width={300} height={980} rx={16} fill="#e8eef2" stroke={INK} strokeWidth={6} /><path d="M700 860 L1000 860" stroke={INK} strokeWidth={6} /><rect x={730} y={640} width={18} height={150} rx={8} fill="#8a8a93" stroke={INK} strokeWidth={3} /><rect x={730} y={920} width={18} height={220} rx={8} fill="#8a8a93" stroke={INK} strokeWidth={3} />
          <rect x={40} y={1130} width={620} height={370} fill="#8fb7c9" stroke={INK} strokeWidth={6} /><rect x={20} y={1100} width={660} height={40} rx={8} fill="#f4f1ea" stroke={INK} strokeWidth={5} />
          {[200, 500].map((x) => <g key={x}><rect x={x - 130} y={1180} width={260} height={280} rx={6} fill="#a3c6d6" stroke={INK} strokeWidth={4} /><circle cx={x + 90} cy={1320} r={10} fill="#55595f" /></g>)}
          <rect x={120} y={800} width={420} height={22} rx={6} fill="#8a5a2b" stroke={INK} strokeWidth={4} />
          {[[170, '#e8a3a3'], [270, '#9fe0a8'], [370, '#ffe27a'], [470, '#bfa3e8']].map(([x, c], i) => <g key={i}><rect x={(x as number) - 30} y={720} width={60} height={80} rx={8} fill={c as string} stroke={INK} strokeWidth={4} /><rect x={(x as number) - 34} y={706} width={68} height={18} rx={5} fill="#8a8a93" stroke={INK} strokeWidth={3} /></g>)}
        </Interior>
      );
    case 'hut':
      return (
        <Interior wall="#6b513a" floor="#7a5c3c">
          {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${i * 216} 0 L${i * 216} ${GROUND}`} stroke={INK} strokeWidth={4} opacity={0.35} />)}
          <path d={`M0 300 L540 60 L1080 300`} stroke="#4a3220" strokeWidth={46} fill="none" /><path d={`M0 300 L540 60 L1080 300`} stroke={INK} strokeWidth={4} fill="none" />
          <rect x={120} y={520} width={200} height={180} fill="#9ad0ee" stroke={INK} strokeWidth={8} /><path d="M220 520 L220 700 M120 610 L320 610" stroke={INK} strokeWidth={6} />
          <path d={`M40 ${GROUND} L40 ${GROUND - 90} Q200 ${GROUND - 130} 360 ${GROUND - 90} L360 ${GROUND} Z`} fill="#d9bd6a" stroke={INK} strokeWidth={5} />
          {[0, 1, 2].map((i) => { const k = (t * 0.2 + i / 3) % 1; return <ellipse key={i} cx={740 + Math.sin(k * 6 + i) * 40} cy={1000 - k * 700} rx={70 + k * 70} ry={34 + k * 30} fill="#d8d0c4" opacity={0.3 * (1 - k)} />; })}
        </Interior>
      );
    case 'field':
      return (
        <g>
          <Sky a="#8fd3f4" b="#fbf3d0" id="skyFd" />
          <Cloud x={260 + drift} y={320} /><Cloud x={820 - drift * 0.5} y={520} s={0.7} />
          <path d={`M-40 ${GROUND - 140} Q300 ${GROUND - 330} 620 ${GROUND - 200} Q860 ${GROUND - 300} 1120 ${GROUND - 160} L1120 ${GROUND} L-40 ${GROUND} Z`} fill="#9cc47a" stroke={INK} strokeWidth={5} />
          <rect x={0} y={GROUND - 190} width={W} height={200} fill="#e8c24a" /><path d={`M0 ${GROUND - 190} L${W} ${GROUND - 190}`} stroke={INK} strokeWidth={5} />
          {Array.from({ length: 28 }).map((_, i) => <g key={i}><path d={`M${i * 40 + 10} ${GROUND} L${i * 40 + 10 + Math.sin(t * 1.5 + i) * 6} ${GROUND - 170 - (i % 3) * 24}`} stroke="#b8902f" strokeWidth={7} strokeLinecap="round" /><ellipse cx={i * 40 + 10 + Math.sin(t * 1.5 + i) * 6} cy={GROUND - 180 - (i % 3) * 24} rx={9} ry={26} fill="#d9a62b" stroke={INK} strokeWidth={3} /></g>)}
          <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#b08a5e" />
          {Array.from({ length: 6 }).map((_, i) => <path key={i} d={`M0 ${GROUND + 60 + i * 70} Q540 ${GROUND + 40 + i * 70} ${W} ${GROUND + 60 + i * 70}`} stroke="#8a6a44" strokeWidth={6} fill="none" opacity={0.6} />)}
          <path d={`M0 ${GROUND} L${W} ${GROUND}`} stroke={INK} strokeWidth={5} />
        </g>
      );
    case 'snowfield':
    case 'blizzard': {
      const dark = id === 'blizzard';
      return (
        <g>
          <Sky a={dark ? '#3a4a66' : '#9fd0f2'} b={dark ? '#93a6bd' : '#eef7ff'} id={dark ? 'skyBz' : 'skySn'} />
          <path d={`M-40 ${GROUND} L220 ${GROUND - 620} L420 ${GROUND - 260} L640 ${GROUND - 760} L900 ${GROUND - 300} L1120 ${GROUND - 520} L1120 ${GROUND} Z`} fill={dark ? '#5d6f8a' : '#8fa6c8'} stroke={INK} strokeWidth={5} />
          <path d={`M220 ${GROUND - 620} L150 ${GROUND - 460} L210 ${GROUND - 490} L250 ${GROUND - 440} L300 ${GROUND - 476} Z M640 ${GROUND - 760} L540 ${GROUND - 530} L610 ${GROUND - 570} L660 ${GROUND - 510} L740 ${GROUND - 580} Z`} fill="#fff" stroke={INK} strokeWidth={4} />
          {[90, 930].map((x, i) => <g key={i}><rect x={x - 12} y={GROUND - 90} width={24} height={90} fill="#5a3d28" stroke={INK} strokeWidth={4} /><path d={`M${x} ${GROUND - 420} L${x - 90} ${GROUND - 250} L${x - 40} ${GROUND - 250} L${x - 110} ${GROUND - 90} L${x + 110} ${GROUND - 90} L${x + 40} ${GROUND - 250} L${x + 90} ${GROUND - 250} Z`} fill={dark ? '#2f5a4a' : '#3f7a5a'} stroke={INK} strokeWidth={5} /><path d={`M${x} ${GROUND - 420} L${x - 44} ${GROUND - 336} L${x + 44} ${GROUND - 336} Z`} fill="#fff" stroke={INK} strokeWidth={4} /></g>)}
          <rect x={0} y={GROUND} width={W} height={H - GROUND} fill={dark ? '#cfd9e6' : '#f4f9ff'} />
          <path d={`M0 ${GROUND} Q270 ${GROUND - 40} 540 ${GROUND} T${W} ${GROUND} L${W} ${GROUND + 40} L0 ${GROUND + 40} Z`} fill={dark ? '#cfd9e6' : '#f4f9ff'} stroke={INK} strokeWidth={5} />
          <rect x={0} y={GROUND + 4} width={W} height={60} fill={dark ? '#cfd9e6' : '#f4f9ff'} />
          {Array.from({ length: dark ? 70 : 34 }).map((_, i) => { const k = (t * (dark ? 0.5 : 0.22) + (i * 0.137) % 1) % 1; const x = ((i * 173) % W + (dark ? k * 400 : Math.sin(t + i) * 30)) % W; return <circle key={i} cx={x} cy={k * (GROUND + 100)} r={5 + (i % 3) * 3} fill="#fff" opacity={0.9} />; })}
        </g>
      );
    }
    case 'sky':
      return (
        <g>
          <Sky a="#3f9be8" b="#cfeaff" id="skyHi" />
          <Cloud x={160 + drift} y={420} s={0.9} /><Cloud x={760 - drift * 0.5} y={760} s={0.7} /><Cloud x={420 + drift * 0.3} y={1120} s={0.6} />
          <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#7d8794" />
          {Array.from({ length: 7 }).map((_, i) => <rect key={i} x={i * 170 + 20} y={GROUND + 150} width={100} height={18} fill="#fff" opacity={0.85} />)}
          <path d={`M0 ${GROUND} L${W} ${GROUND}`} stroke={INK} strokeWidth={5} />
        </g>
      );
    case 'marsland':
      return (
        <g>
          <Sky a="#c9865a" b="#f0c9a0" id="skyMa" />
          <circle cx={820} cy={330} r={46} fill="#fff6dc" opacity={0.9} />
          <path d={`M-40 ${GROUND} L160 ${GROUND - 380} L360 ${GROUND - 150} L600 ${GROUND - 470} L860 ${GROUND - 190} L1120 ${GROUND - 340} L1120 ${GROUND} Z`} fill="#a8492e" stroke={INK} strokeWidth={5} />
          <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#c9603a" />
          {[[120, 90, 60], [430, 200, 44], [760, 120, 70], [940, 280, 40], [260, 320, 50]].map((r, i) => <ellipse key={i} cx={r[0]} cy={GROUND + r[1]} rx={r[2]} ry={r[2] * 0.45} fill="#8a3a24" stroke={INK} strokeWidth={4} />)}
          <path d={`M0 ${GROUND} L${W} ${GROUND}`} stroke={INK} strokeWidth={5} />
        </g>
      );
    case 'venusland':
      return (
        <g>
          <Sky a="#8a4a12" b="#f0a83a" id="skyVe" />
          <ellipse cx={300 + drift * 0.3} cy={300} rx={420} ry={90} fill="#c9792a" opacity={0.6} /><ellipse cx={820 - drift * 0.2} cy={520} rx={380} ry={70} fill="#d98a30" opacity={0.5} /><ellipse cx={200} cy={760} rx={360} ry={60} fill="#e09a3a" opacity={0.45} />
          <path d={`M-40 ${GROUND} L120 ${GROUND - 300} L250 ${GROUND - 210} L330 ${GROUND - 520} L400 ${GROUND - 560} L470 ${GROUND - 520} L560 ${GROUND - 230} L760 ${GROUND - 330} L900 ${GROUND - 180} L1120 ${GROUND - 280} L1120 ${GROUND} Z`} fill="#5a2a14" stroke={INK} strokeWidth={5} />
          <path d={`M400 ${GROUND - 560} Q380 ${GROUND - 700} ${430 + Math.sin(t * 1.2) * 14} ${GROUND - 820}`} stroke="#3a2418" strokeWidth={40} fill="none" strokeLinecap="round" opacity={0.55} />
          <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#8a3f1c" />
          {[[90, 70, 120], [420, 150, 150], [800, 90, 130], [240, 290, 140], [700, 300, 160], [980, 230, 90]].map((r, i) => <path key={i} d={`M${r[0] - r[2]} ${GROUND + r[1]} l${r[2] * 0.5} -26 l${r[2]} 6 l${r[2] * 0.5} 26 l-${r[2] * 0.7} 22 l-${r[2] * 0.9} -4 Z`} fill="#6b2e14" stroke={INK} strokeWidth={4} />)}
          <path d={`M0 ${GROUND} L${W} ${GROUND}`} stroke={INK} strokeWidth={5} />
        </g>
      );
    case 'venusclouds':
      return (
        <g>
          <Sky a="#f6d98a" b="#f0b860" id="skyVc" />
          {[[200, 300, 1.6], [800, 520, 1.9], [300, 820, 2.1], [860, 1060, 1.7], [240, 1300, 2.2], [760, 1560, 2.4], [300, 1780, 2.2]].map((c, i) => <Cloud key={i} x={c[0] + (i % 2 ? -1 : 1) * drift * 0.4} y={c[1]} s={c[2]} c={i % 2 ? '#fff0c0' : '#f8e2a0'} />)}
        </g>
      );
    case 'storm':
      return (
        <g>
          <Sky a="#1d2233" b="#56607a" id="skySt" />
          {[[160, 250, 2.2], [620, 200, 2.6], [980, 300, 2.0], [380, 400, 1.8], [820, 460, 1.6]].map((c, i) => <Cloud key={i} x={c[0] + (i % 2 ? -1 : 1) * drift * 0.3} y={c[1]} s={c[2]} c={i % 2 ? '#3a4258' : '#2b3246'} />)}
          {Array.from({ length: 40 }).map((_, i) => { const k = (t * 1.8 + i * 0.137) % 1; return <path key={i} d={`M${(i * 173) % W} ${520 + k * 980} l-14 46`} stroke="#b8c8e8" strokeWidth={5} strokeLinecap="round" opacity={0.5} />; })}
          <path d={`M-40 ${GROUND - 90} Q300 ${GROUND - 240} 620 ${GROUND - 120} Q860 ${GROUND - 220} 1120 ${GROUND - 100} L1120 ${GROUND} L-40 ${GROUND} Z`} fill="#2f4a3a" stroke={INK} strokeWidth={5} />
          <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#3d5a44" />
          {Array.from({ length: 26 }).map((_, i) => <path key={i} d={`M${(i * 173) % W} ${GROUND + 40 + (i * 67) % 340} l8 -22 l8 22`} stroke="#2a4030" strokeWidth={5} fill="none" strokeLinecap="round" />)}
          <path d={`M0 ${GROUND} L${W} ${GROUND}`} stroke={INK} strokeWidth={5} />
        </g>
      );
    case 'romanroad':
      return (
        <g>
          <Sky a="#6fbdf0" b="#fbe9c0" id="skyRr" />
          <circle cx={860} cy={300} r={70} fill="#ffe27a" stroke="#fff" strokeWidth={8} />
          <Cloud x={220 + drift} y={360} /><Cloud x={640 - drift * 0.5} y={600} s={0.7} />
          <path d={`M-40 ${GROUND - 160} Q260 ${GROUND - 420} 560 ${GROUND - 220} Q820 ${GROUND - 400} 1120 ${GROUND - 200} L1120 ${GROUND} L-40 ${GROUND} Z`} fill="#a9c47a" stroke={INK} strokeWidth={5} />
          {[[150, 0.5], [330, 0.42], [900, 0.55]].map((c, i) => <g key={i} transform={`translate(${c[0]} ${GROUND - 60}) scale(${c[1]})`}><rect x={-12} y={-80} width={24} height={90} fill="#6b4a2b" stroke={INK} strokeWidth={5} /><path d="M0 -620 Q70 -340 50 -80 L-50 -80 Q-70 -340 0 -620 Z" fill="#2f6b3a" stroke={INK} strokeWidth={6} /></g>)}
          <rect x={0} y={GROUND - 60} width={W} height={60} fill="#8fae62" /><path d={`M0 ${GROUND - 60} L${W} ${GROUND - 60}`} stroke={INK} strokeWidth={4} />
          <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#b9b2a2" />
          {Array.from({ length: 5 }).map((_, r) => Array.from({ length: 8 }).map((__, i) => <path key={`${r}-${i}`} d={`M${i * 160 + (r % 2) * 80 - 70} ${GROUND + 24 + r * 84} l140 0 l10 60 l-160 0 Z`} fill={(i + r) % 3 ? '#a8a090' : '#948c7c'} stroke={INK} strokeWidth={3} />))}
          <path d={`M0 ${GROUND} L${W} ${GROUND}`} stroke={INK} strokeWidth={5} />
          <GroundShade />
        </g>
      );
    case 'romancamp':
      return (
        <g>
          <Sky a="#2a2f5a" b="#e8895a" id="skyRc" />
          <Stars t={t} n={24} h={600} />
          <path d={`M-40 ${GROUND - 200} Q300 ${GROUND - 380} 620 ${GROUND - 240} Q860 ${GROUND - 340} 1120 ${GROUND - 200} L1120 ${GROUND} L-40 ${GROUND} Z`} fill="#3d4a3a" stroke={INK} strokeWidth={5} />
          {Array.from({ length: 19 }).map((_, i) => <path key={i} d={`M${i * 60 - 10} ${GROUND - 60} L${i * 60 - 10} ${GROUND - 230} L${i * 60 + 18} ${GROUND - 280} L${i * 60 + 46} ${GROUND - 230} L${i * 60 + 46} ${GROUND - 60} Z`} fill={i % 2 ? '#8a5a2b' : '#7a4e24'} stroke={INK} strokeWidth={4} />)}
          <rect x={0} y={GROUND - 170} width={W} height={18} fill="#5a3a1c" stroke={INK} strokeWidth={3} />
          <path d={`M0 ${GROUND - 60} L${W} ${GROUND - 60} L${W} ${GROUND} L0 ${GROUND} Z`} fill="#6b5236" stroke={INK} strokeWidth={5} />
          {[[130, 1], [950, 1]].map((p, i) => <g key={i} transform={`translate(${p[0]} ${GROUND - 20})`}><path d="M-120 20 L0 -150 L120 20 Z" fill="#c9a27a" stroke={INK} strokeWidth={5} /><path d="M0 -150 L0 20 M-22 20 L0 -70 L22 20" stroke={INK} strokeWidth={4} fill="#4a3220" /></g>)}
          <rect x={0} y={GROUND} width={W} height={H - GROUND} fill="#7a6040" />
          {Array.from({ length: 14 }).map((_, i) => <ellipse key={i} cx={(i * 211) % W} cy={GROUND + 60 + (i * 97) % 330} rx={50} ry={12} fill="#6b5236" opacity={0.6} />)}
          <path d={`M0 ${GROUND} L${W} ${GROUND}`} stroke={INK} strokeWidth={5} />
          <GroundShade />
        </g>
      );
    case 'sea':
    case 'seadeep': {
      const deep = id === 'seadeep';
      return (
        <g>
          <Sky a={deep ? '#0a2a52' : '#3fb0e8'} b={deep ? '#030a1c' : '#0f4f8f'} id={deep ? 'skySd' : 'skySe'} />
          {!deep && [150, 420, 700, 940].map((x, i) => <path key={i} d={`M${x} 0 L${x + 120} 0 L${x - 80 + Math.sin(t + i) * 30} 1300 L${x - 260 + Math.sin(t + i) * 30} 1300 Z`} fill="#fff" opacity={0.09} />)}
          {!deep && <path d={`M0 150 ${Array.from({ length: 10 }).map((_, i) => `q60 ${-34 + Math.sin(t * 2 + i) * 8} 120 0`).join(' ')} L${W + 120} 0 L0 0 Z`} fill="#bfe9ff" opacity={0.8} />}
          {Array.from({ length: 14 }).map((_, i) => { const k = (t * 0.25 + i * 0.19) % 1; return <circle key={i} cx={(i * 263) % W + Math.sin(t * 2 + i) * 10} cy={1800 - k * 1700} r={6 + (i % 3) * 5} fill="none" stroke="#fff" strokeWidth={4} opacity={deep ? 0.25 : 0.5} />; })}
          <path d={`M0 ${GROUND + 60} Q200 ${GROUND - 20} 420 ${GROUND + 50} Q700 ${GROUND + 120} 1080 ${GROUND + 20} L1080 ${H} L0 ${H} Z`} fill={deep ? '#141c2e' : '#c9b27a'} stroke={INK} strokeWidth={5} />
          {!deep && [[140, 1], [900, 0.8]].map((p, i) => <path key={i} d={`M${p[0]} ${GROUND + 60} q${-30 + Math.sin(t * 2 + i) * 20} -120 0 -230 M${p[0] + 40} ${GROUND + 60} q${30 + Math.sin(t * 2 + i) * 20} -90 0 -170`} stroke="#2f8a4a" strokeWidth={18} fill="none" strokeLinecap="round" />)}
        </g>
      );
    }
    default:
      return <rect width={W} height={H} fill="#e9e2d0" />;
  }
};
