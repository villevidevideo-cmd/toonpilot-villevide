import React from 'react';
import { useRich } from './Rich';
import { useStyle } from './Styles';
import { BlockChar, LegoChar, StickChar } from './Toys';

// Personnage plat, dessiné par code. Origine = entre les pieds. Hauteur ~560 px à l'échelle 1.
export type Look = {
  skin?: string; hair?: string; hairStyle?: 'short' | 'long' | 'bald' | 'bun' | 'curly';
  top?: string; bottom?: string; kind?: 'modern' | 'tunic' | 'toga' | 'soldier' | 'cloak';
  beard?: boolean; laurel?: boolean; trim?: string; hat?: 'tricorn' | 'bandana' | 'straw' | 'hood' | 'nemes' | 'wig';
};
export type Face = 'neutral' | 'shock' | 'sad' | 'cry' | 'angry' | 'happy' | 'disgust' | 'scared' | 'sleep' | 'smug' | 'yawn';

const INK = '#2b2118';

export const LOOKS: Record<string, Look> = {
  hero: { skin: '#f2c9a0', hair: '#3a2a20', hairStyle: 'short', top: '#2f6fd6', bottom: '#33415c', kind: 'modern' },
  citizen: { skin: '#e8b98a', hair: '#5a3d28', hairStyle: 'short', top: '#e9e2d0', bottom: '#b7412e', kind: 'toga', trim: '#b7412e' },
  woman: { skin: '#f0c39c', hair: '#6b3f22', hairStyle: 'bun', top: '#c9a25a', bottom: '#8c6a3a', kind: 'tunic' },
  worker: { skin: '#d9a273', hair: '#2e2018', hairStyle: 'curly', top: '#9b7b52', bottom: '#6e5536', kind: 'tunic', beard: true },
  soldier: { skin: '#e2b088', hair: '#3a2a20', hairStyle: 'short', top: '#a8322a', bottom: '#8f8f95', kind: 'soldier' },
  emperor: { skin: '#eac09a', hair: '#8a8078', hairStyle: 'short', top: '#6b2f8a', bottom: '#f1e6c8', kind: 'toga', trim: '#d9a62b', laurel: true },
  thief: { skin: '#cfa07a', hair: '#1d1712', hairStyle: 'short', top: '#3b3a45', bottom: '#26252e', kind: 'cloak', beard: true },
  ex: { skin: '#f3c9a8', hair: '#8a4b2a', hairStyle: 'long', top: '#e0527a', bottom: '#3a3550', kind: 'modern' },
  friend: { skin: '#c98f62', hair: '#1d1712', hairStyle: 'curly', top: '#3aa66b', bottom: '#2f3a4a', kind: 'modern' },
  passerby: { skin: '#eac09a', hair: '#d9a62b', hairStyle: 'bun', top: '#f2a03a', bottom: '#4a4f6a', kind: 'modern' },
  pirate: { skin: '#d9a273', hair: '#2e2018', hairStyle: 'short', top: '#f4efd8', bottom: '#7a2b2b', kind: 'tunic', beard: true, hat: 'bandana' },
  captain: { skin: '#e2b088', hair: '#1d1712', hairStyle: 'long', top: '#7a2b2b', bottom: '#1b1b1f', kind: 'cloak', beard: true, hat: 'tricorn' },
  sailor: { skin: '#f0c39c', hair: '#a8713f', hairStyle: 'short', top: '#9fb4c9', bottom: '#33415c', kind: 'tunic', hat: 'bandana' },
  peasant: { skin: '#e8b98a', hair: '#6b3f22', hairStyle: 'short', top: '#8a7a4a', bottom: '#5a4a2a', kind: 'tunic', hat: 'straw' },
  peasantw: { skin: '#f0c39c', hair: '#8a4b2a', hairStyle: 'bun', top: '#a8684a', bottom: '#f4efd8', kind: 'tunic' },
  lord: { skin: '#eac09a', hair: '#3a2a20', hairStyle: 'long', top: '#3f5fa8', bottom: '#d9a62b', kind: 'tunic', beard: true },
  monk: { skin: '#e6bd97', hair: '#5a3d28', hairStyle: 'bald', top: '#6b4a2f', bottom: '#4a3220', kind: 'cloak', hat: 'hood' },
  oldpirate: { skin: '#d9a273', hair: '#cfc8bd', hairStyle: 'short', top: '#f4efd8', bottom: '#7a2b2b', kind: 'tunic', beard: true, hat: 'bandana' },
  egyptian: { skin: '#c98f62', hair: '#1d1712', hairStyle: 'bald', top: '#f4efd8', bottom: '#c9713f', kind: 'tunic' },
  egyptw: { skin: '#d09a6a', hair: '#1d1712', hairStyle: 'bald', top: '#f4efd8', bottom: '#3f8ae0', kind: 'tunic', hat: 'wig' },
  scribe: { skin: '#c98f62', hair: '#1d1712', hairStyle: 'bald', top: '#f4efd8', bottom: '#d9a62b', kind: 'tunic', hat: 'wig' },
  pharaoh: { skin: '#c98f62', hair: '#1d1712', hairStyle: 'bald', top: '#f4efd8', bottom: '#d9a62b', kind: 'toga', trim: '#3f8ae0', hat: 'nemes' },
  viking: { skin: '#f0c39c', hair: '#d9b25a', hairStyle: 'long', top: '#4f6f8a', bottom: '#5a4a3a', kind: 'tunic', beard: true },
  vikingred: { skin: '#eac09a', hair: '#b5532a', hairStyle: 'short', top: '#5f7a4a', bottom: '#4a3a2a', kind: 'tunic', beard: true },
  jarl: { skin: '#e2b088', hair: '#8a6a3a', hairStyle: 'long', top: '#7a3a2e', bottom: '#3a3028', kind: 'cloak', beard: true },
  caveman: { skin: '#c98f62', hair: '#2e2018', hairStyle: 'long', top: '#8a5a3a', bottom: '#6e4a2e', kind: 'tunic', beard: true },
  grandpa: { skin: '#e6bd97', hair: '#cfc8bd', hairStyle: 'bald', top: '#8a6a9a', bottom: '#4a4f6a', kind: 'modern', beard: true },
  ranger: { skin: '#e8b98a', hair: '#5a3d28', hairStyle: 'short', top: '#5a7a4a', bottom: '#6b5236', kind: 'modern', hat: 'straw' },
  old: { skin: '#e6bd97', hair: '#cfc8bd', hairStyle: 'bald', top: '#d8d0bd', bottom: '#7d6a55', kind: 'toga', trim: '#7d6a55', beard: true },
};

const Eyes: React.FC<{ face: Face; blink: number; look: number }> = ({ face, blink, look }) => {
  const rich = useRich();
  const closed = face === 'sleep' || face === 'happy' || face === 'yawn';
  const r = face === 'shock' || face === 'scared' ? 30 : 24;
  const p = face === 'shock' || face === 'scared' ? 7 : 10;
  return (
    <g>
      {[-32, 32].map((x) =>
        closed ? (
          <path key={x} d={`M${x - 18} -478 Q${x} ${face === 'happy' ? -496 : -466} ${x + 18} -478`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
        ) : (
          <g key={x} transform={`translate(${x} -480) scale(1 ${blink})`}>
            <circle r={r} fill="#fff" stroke={INK} strokeWidth={4} />
            <circle cx={look * 8} cy={face === 'sad' || face === 'cry' ? 5 : 0} r={p} fill={face === 'angry' ? '#b3261e' : INK} />
            {rich && <circle cx={look * 8 + p * 0.45} cy={(face === 'sad' || face === 'cry' ? 5 : 0) - p * 0.5} r={Math.max(2.5, p * 0.38)} fill="#fff" />}
            {rich && <path d={`M${-r * 0.8} ${-r * 0.35} A${r} ${r} 0 0 1 ${r * 0.8} ${-r * 0.35}`} fill="none" stroke="#000" strokeOpacity={0.12} strokeWidth={5} />}
          </g>
        ),
      )}
      {face === 'angry' && (<><path d="M-58 -520 L-12 -502" stroke={INK} strokeWidth={8} strokeLinecap="round" /><path d="M58 -520 L12 -502" stroke={INK} strokeWidth={8} strokeLinecap="round" /></>)}
      {(face === 'sad' || face === 'cry' || face === 'scared') && (<><path d="M-58 -508 L-14 -520" stroke={INK} strokeWidth={6} strokeLinecap="round" /><path d="M58 -508 L14 -520" stroke={INK} strokeWidth={6} strokeLinecap="round" /></>)}
      {face === 'smug' && (<path d="M-58 -516 L-12 -510 M12 -520 L58 -508" stroke={INK} strokeWidth={6} strokeLinecap="round" />)}
      {face === 'disgust' && (<path d="M-58 -512 L-12 -506 M58 -512 L12 -506" stroke={INK} strokeWidth={6} strokeLinecap="round" />)}
    </g>
  );
};

const Mouth: React.FC<{ face: Face; t: number }> = ({ face, t }) => {
  const s = { stroke: INK, strokeWidth: 5, strokeLinecap: 'round' as const };
  if (face === 'yawn') return <g><ellipse cx={0} cy={-420} rx={26} ry={30 + Math.sin(t * 2.2) * 6} fill="#7a2b2b" {...s} /><ellipse cx={0} cy={-402} rx={14} ry={9} fill="#e8747a" /></g>;
  if (face === 'shock') return <ellipse cx={0} cy={-425} rx={17} ry={22 + Math.sin(t * 9) * 2} fill="#7a2b2b" {...s} />;
  if (face === 'scared') return <path d="M-24 -420 Q-12 -434 0 -420 Q12 -406 24 -420" fill="none" {...s} />;
  if (face === 'happy') return <path d="M-26 -434 Q0 -398 26 -434 Z" fill="#7a2b2b" {...s} />;
  if (face === 'smug') return <path d="M-20 -424 Q4 -410 26 -430" fill="none" {...s} />;
  if (face === 'sad' || face === 'cry') return <path d="M-22 -414 Q0 -436 22 -414" fill="none" {...s} />;
  if (face === 'angry') return <path d="M-22 -418 L22 -418" fill="none" {...s} strokeWidth={7} />;
  if (face === 'disgust') return <path d="M-24 -416 Q-8 -432 4 -418 Q14 -408 26 -422" fill="none" {...s} />;
  if (face === 'sleep') return <ellipse cx={0} cy={-422} rx={9} ry={7} fill="#7a2b2b" {...s} />;
  return <path d="M-16 -422 Q0 -414 16 -422" fill="none" {...s} />;
};

const Hair: React.FC<{ l: Look }> = ({ l }) => {
  const c = l.hair || '#3a2a20';
  const s = { fill: c, stroke: INK, strokeWidth: 4 };
  switch (l.hairStyle) {
    case 'bald': return <path d="M-80 -486 Q-92 -452 -74 -440 M80 -486 Q92 -452 74 -440" fill="none" stroke={c} strokeWidth={16} strokeLinecap="round" />;
    case 'bun': return (<g><circle cx={0} cy={-582} r={30} {...s} /><path d="M-82 -470 Q-96 -560 0 -566 Q96 -560 82 -470 Q60 -530 0 -528 Q-60 -530 -82 -470 Z" {...s} /></g>);
    case 'long': return <path d="M-84 -380 Q-104 -560 0 -568 Q104 -560 84 -380 L62 -380 Q76 -520 0 -526 Q-76 -520 -62 -380 Z" {...s} />;
    case 'curly': return (<g>{[-62, -32, 0, 32, 62].map((x, i) => <circle key={x} cx={x} cy={-540 + Math.abs(i - 2) * 12} r={30} {...s} />)}</g>);
    default: return <path d="M-82 -476 Q-94 -562 0 -568 Q94 -562 82 -476 Q70 -520 20 -524 Q-40 -500 -82 -476 Z" {...s} />;
  }
};

export const Char: React.FC<{
  x: number; y: number; scale?: number; look: Look; face?: Face; t: number; flip?: boolean;
  seated?: boolean; lying?: boolean; lookDir?: number; seed?: number; armUp?: boolean;
}> = ({ x, y, scale = 1, look, face = 'neutral', t, flip, seated, lying, lookDir = 0, seed = 0, armUp }) => {
  const st = useStyle();
  if (st.char !== 'default') {
    // Styles « jouet » et « bâton » (22/11) : autre personnage, même placement.
    const p = { look, face, t, seated, lying, armUp, lookDir, seed };
    return (
      <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * scale} ${scale})`}>
        {st.char === 'lego' ? <LegoChar {...p} /> : st.char === 'roblox' ? <BlockChar {...p} /> : <StickChar {...p} ink={st.stickInk} />}
      </g>
    );
  }
  const l = look;
  const bob = lying ? 0 : Math.sin(t * 2.2 + seed) * 4;
  const ph = (t + seed * 1.7) % 3.4;
  const blink = ph > 3.25 ? 0.12 : 1;
  const shake = face === 'scared' || face === 'cry' ? Math.sin(t * 38) * 2.5 : 0;
  const robe = l.kind === 'toga' || l.kind === 'tunic' || l.kind === 'cloak';
  const legH = seated ? 60 : 130;
  const bodyBottom = robe ? (seated ? -70 : -40) : -150;
  const rich = useRich();
  const tr = `translate(${x + shake} ${y}) scale(${(flip ? -1 : 1) * scale} ${scale})${lying ? ' rotate(-90) translate(280 0)' : ''}`;
  return (
    <g transform={tr}>
      {!lying && <ellipse cx={0} cy={4} rx={105} ry={16} fill="#000" opacity={0.18} />}
      <g transform={`translate(0 ${bob})`}>
        {/* jambes */}
        {!robe || seated ? (
          <g>
            <rect x={-52} y={-legH - 20} width={40} height={legH} rx={10} fill={l.kind === 'modern' ? l.bottom : l.skin} stroke={INK} strokeWidth={4} />
            <rect x={12} y={-legH - 20} width={40} height={legH} rx={10} fill={l.kind === 'modern' ? l.bottom : l.skin} stroke={INK} strokeWidth={4} />
          </g>
        ) : (
          <g>
            <rect x={-40} y={-60} width={26} height={44} fill={l.skin} stroke={INK} strokeWidth={4} />
            <rect x={14} y={-60} width={26} height={44} fill={l.skin} stroke={INK} strokeWidth={4} />
          </g>
        )}
        <ellipse cx={-36} cy={-12} rx={34} ry={15} fill={l.kind === 'modern' ? '#f4f1ea' : '#6b4a2f'} stroke={INK} strokeWidth={4} />
        <ellipse cx={36} cy={-12} rx={34} ry={15} fill={l.kind === 'modern' ? '#f4f1ea' : '#6b4a2f'} stroke={INK} strokeWidth={4} />
        {rich && (!robe || seated) && (<g><rect x={-52} y={-legH - 20} width={40} height={legH} rx={10} fill="url(#rLimb)" /><rect x={12} y={-legH - 20} width={40} height={legH} rx={10} fill="url(#rLimb)" /></g>)}
        {/* bras */}
        <rect x={-104} y={-378} width={34} height={170} rx={16} fill={l.kind === 'modern' ? l.top : l.skin} stroke={INK} strokeWidth={4} />
        <g transform={armUp ? 'rotate(-150 87 -366)' : ''}>
          <rect x={70} y={-378} width={34} height={170} rx={16} fill={l.kind === 'modern' ? l.top : l.skin} stroke={INK} strokeWidth={4} />
          <circle cx={87} cy={-206} r={19} fill={l.skin} stroke={INK} strokeWidth={4} />
        </g>
        <circle cx={-87} cy={-206} r={19} fill={l.skin} stroke={INK} strokeWidth={4} />
        {rich && <rect x={-104} y={-378} width={34} height={170} rx={16} fill="url(#rLimb)" />}
        {/* corps */}
        <path d={`M-78 -392 Q-82 -400 -60 -402 L60 -402 Q82 -400 78 -392 L${robe ? 92 : 74} ${bodyBottom} L${robe ? -92 : -74} ${bodyBottom} Z`} fill={l.top} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        {l.kind === 'toga' && (<path d={`M-70 -398 L78 -230 L84 ${bodyBottom} L40 ${bodyBottom} L-78 -330 Z`} fill={l.bottom} stroke={INK} strokeWidth={4} strokeLinejoin="round" opacity={0.96} />)}
        {l.kind === 'toga' && l.trim && (<path d={`M-70 -398 L78 -230`} stroke={l.trim} strokeWidth={12} />)}
        {l.kind === 'tunic' && (<rect x={-80} y={-262} width={160} height={20} fill={l.bottom} stroke={INK} strokeWidth={4} />)}
        {l.kind === 'cloak' && (<path d={`M-78 -400 L-112 ${bodyBottom + 10} L-70 ${bodyBottom} Z M78 -400 L112 ${bodyBottom + 10} L70 ${bodyBottom} Z`} fill={l.bottom} stroke={INK} strokeWidth={4} />)}
        {l.kind === 'soldier' && (<g><rect x={-76} y={-392} width={152} height={150} rx={8} fill={l.bottom} stroke={INK} strokeWidth={4} />{[-340, -300, -260].map((yy) => <path key={yy} d={`M-76 ${yy} L76 ${yy}`} stroke={INK} strokeWidth={3} />)}<path d="M-74 -244 L74 -244 L84 -150 L-84 -150 Z" fill={l.top} stroke={INK} strokeWidth={4} /></g>)}
        {l.kind === 'modern' && (<path d="M-22 -402 L0 -372 L22 -402" fill="none" stroke={INK} strokeWidth={4} />)}
        {rich && (<g>
          <path d={`M-78 -392 Q-82 -400 -60 -402 L60 -402 Q82 -400 78 -392 L${robe ? 92 : 74} ${bodyBottom} L${robe ? -92 : -74} ${bodyBottom} Z`} fill="url(#rBody)" />
          <path d={`M-60 -398 L-64 ${bodyBottom + 20}`} stroke="#fff" strokeOpacity={0.14} strokeWidth={14} strokeLinecap="round" />
          {!robe && <path d={`M-70 -300 Q0 -286 70 -300 M-66 -220 Q0 -206 66 -220`} stroke="#000" strokeOpacity={0.08} strokeWidth={4} fill="none" />}
        </g>)}
        {/* tête */}
        <rect x={-18} y={-420} width={36} height={30} fill={l.skin} stroke={INK} strokeWidth={4} />
        {rich && <rect x={-18} y={-420} width={36} height={22} fill="#000" opacity={0.22} />}
        <circle cx={0} cy={-476} r={84} fill={l.skin} stroke={INK} strokeWidth={4} />
        {rich && (<g>
          <circle cx={0} cy={-476} r={82} fill="url(#rHead)" />
          <ellipse cx={-52} cy={-438} rx={17} ry={10} fill="#ff6f7d" opacity={0.28} />
          <ellipse cx={52} cy={-438} rx={17} ry={10} fill="#ff6f7d" opacity={0.28} />
        </g>)}
        <Hair l={l} />
        {rich && l.hairStyle !== 'bald' && <path d="M-46 -546 Q-6 -566 36 -552" stroke="#fff" strokeOpacity={0.28} strokeWidth={9} fill="none" strokeLinecap="round" />}
        {l.kind === 'soldier' && (<g><path d="M-90 -486 Q-96 -584 0 -590 Q96 -584 90 -486 Z" fill="#a9a9b2" stroke={INK} strokeWidth={4} /><path d="M-10 -590 Q0 -650 10 -590 Z" fill="#b3261e" stroke={INK} strokeWidth={4} /><rect x={-96} y={-494} width={192} height={16} rx={6} fill="#8a8a93" stroke={INK} strokeWidth={4} /></g>)}
        {l.kind === 'cloak' && (<path d="M-96 -452 Q-108 -590 0 -596 Q108 -590 96 -452 Q84 -540 0 -544 Q-84 -540 -96 -452 Z" fill={l.bottom} stroke={INK} strokeWidth={4} />)}
        {l.hat === 'wig' && (<path d="M-98 -400 L-98 -500 Q-96 -574 0 -578 Q96 -574 98 -500 L98 -400 L62 -400 L62 -510 Q0 -540 -62 -510 L-62 -400 Z" fill="#1d1712" stroke={INK} strokeWidth={4} strokeLinejoin="round" />)}
        {l.hat === 'nemes' && (<g><path d="M-110 -380 L-104 -510 Q-96 -590 0 -594 Q96 -590 104 -510 L110 -380 L60 -380 L64 -510 Q0 -540 -64 -510 L-60 -380 Z" fill="#f2c230" stroke={INK} strokeWidth={4} strokeLinejoin="round" />{[-440, -410].map((y) => <path key={y} d={`M-106 ${y} L-62 ${y} M62 ${y} L106 ${y}`} stroke="#3f8ae0" strokeWidth={12} />)}<path d="M-84 -540 Q0 -566 84 -540" stroke="#3f8ae0" strokeWidth={12} fill="none" /><circle cx={0} cy={-580} r={14} fill="#e02b20" stroke={INK} strokeWidth={4} /></g>)}
        {l.hat === 'bandana' && (<g><path d="M-86 -492 Q-94 -566 0 -572 Q94 -566 86 -492 Q0 -530 -86 -492 Z" fill="#c92b2b" stroke={INK} strokeWidth={4} /><path d="M84 -500 l40 -10 l-10 34 l-26 -6 Z" fill="#c92b2b" stroke={INK} strokeWidth={4} /></g>)}
        {l.hat === 'tricorn' && (<g><path d="M-140 -520 Q-70 -548 -40 -610 Q0 -640 40 -610 Q70 -548 140 -520 Q0 -496 -140 -520 Z" fill="#1b1b1f" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><path d="M-136 -520 Q0 -498 136 -520" stroke="#e8b93a" strokeWidth={8} fill="none" /></g>)}
        {l.hat === 'straw' && (<g><ellipse cx={0} cy={-534} rx={136} ry={26} fill="#e6c96a" stroke={INK} strokeWidth={4} /><path d="M-70 -540 Q-66 -610 0 -612 Q66 -610 70 -540 Z" fill="#e6c96a" stroke={INK} strokeWidth={4} /></g>)}
        {l.hat === 'hood' && (<path d="M-96 -452 Q-108 -590 0 -596 Q108 -590 96 -452 Q84 -540 0 -544 Q-84 -540 -96 -452 Z" fill={l.top} stroke={INK} strokeWidth={4} />)}
        {l.laurel && (<g>{[-70, -48, -24, 24, 48, 70].map((xx) => <ellipse key={xx} cx={xx} cy={-552 + Math.abs(xx) * 0.28} rx={15} ry={8} transform={`rotate(${xx > 0 ? 40 : -40} ${xx} ${-552 + Math.abs(xx) * 0.28})`} fill="#5f8f3a" stroke={INK} strokeWidth={3} />)}</g>)}
        {l.beard && (<path d="M-70 -452 Q-66 -386 0 -380 Q66 -386 70 -452 Q40 -428 0 -430 Q-40 -428 -70 -452 Z" fill={l.hair} stroke={INK} strokeWidth={4} />)}
        <Eyes face={face} blink={blink} look={lookDir} />
        <Mouth face={face} t={t} />
        {face === 'cry' && (<g>{[-34, 34].map((xx, i) => { const k = ((t * 1.6 + i * 0.5) % 1); return <ellipse key={xx} cx={xx} cy={-452 + k * 70} rx={7} ry={11} fill="#5ab4f0" opacity={1 - k} />; })}</g>)}
        {face === 'sleep' && (<g fill="#fff" fontFamily="Arial Black, 'Archivo Black', sans-serif" fontWeight={900} stroke={INK} strokeWidth={2}>{[0, 1, 2].map((i) => { const k = ((t * 0.6 + i / 3) % 1); return <text key={i} x={90 + k * 60} y={-560 - k * 90} fontSize={30 + k * 26} opacity={1 - k}>z</text>; })}</g>)}
        {face === 'scared' && (<path d="M92 -520 q10 20 0 30 q-10 -10 0 -30" fill="#8fd0ff" stroke={INK} strokeWidth={3} />)}
      </g>
    </g>
  );
};
