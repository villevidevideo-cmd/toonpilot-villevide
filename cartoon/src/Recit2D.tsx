// Moteur « récit 2D » (25/11/2026) : dessin animé 2D façon série de survie à choix.
// Personnages chibi (grosse tête, contour épais, ombrage doux), décors en perspective à un point
// de fuite (couloir, rue, chambre), étalonnage par lieu, poussière, brume, HUD (jour, heure, lieu,
// partie, règles), texte au centre avec mots en couleur, carte de fin « TU FAIS QUOI ? » + 3 choix.
import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, staticFile, delayRender, continueRender } from 'remotion';

// Oswald (libre, rangée dans public/fonts) : la même police sur le Mac, sur Windows et dans le cloud.
if (typeof document !== 'undefined' && !(window as any).__oswald) {
  (window as any).__oswald = true;
  const h = delayRender('police Oswald');
  Promise.all([
    new FontFace('Oswald', `url(${staticFile('fonts/Oswald.ttf')})`, { weight: '200 700' }).load(),
    new FontFace('Permanent Marker', `url(${staticFile('fonts/PermanentMarker.ttf')})`).load(),
  ]).then((fs) => { fs.forEach((f) => (document as any).fonts.add(f)); continueRender(h); }).catch(() => continueRender(h));
}

const W = 1080, H = 1920;
const L = '#1c1512'; // contour
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const ease = (t: number) => t * t * (3 - 2 * t);
let LANG = 'fr';
const tr = (fr: string, en: string) => (LANG === 'en' ? en : fr);
const POLICE = "'Oswald','Avenir Next Condensed','DIN Condensed','Impact',sans-serif";

// ---------- perspective ----------
type Box = { x0: number; x1: number; y0: number; y1: number };
const K = 7;
const fz = (d: number) => (1 - 1 / (1 + K * d)) / (1 - 1 / (1 + K));
const sect = (N: Box, F: Box, d: number): Box => { const f = fz(d); return { x0: lerp(N.x0, F.x0, f), x1: lerp(N.x1, F.x1, f), y0: lerp(N.y0, F.y0, f), y1: lerp(N.y1, F.y1, f) }; };
const pts = (p: number[][]) => p.map((q) => q.join(',')).join(' ');
// point au sol : u = 0 (gauche) → 1 (droite), d = 0 (près) → 1 (fond)
const sol = (N: Box, F: Box, u: number, d: number) => { const s = sect(N, F, d); return { x: lerp(s.x0, s.x1, u), y: s.y1, k: (s.x1 - s.x0) / (N.x1 - N.x0) }; };

// ---------- ambiances ----------
type Amb = { haut: string; bas: string; brume: string; teinte: string; poussiere: string; vignette: number };
const AMB: Record<string, Amb> = {
  hopital: { haut: '#3d5e66', bas: '#203a40', brume: 'rgba(200,230,230,0.16)', teinte: 'rgba(30,80,90,0.16)', poussiere: 'rgba(235,250,250,0.55)', vignette: 0.55 },
  rue: { haut: '#e2bd92', bas: '#9a7a62', brume: 'rgba(240,200,160,0.5)', teinte: 'rgba(120,70,30,0.10)', poussiere: 'rgba(255,240,220,0.6)', vignette: 0.5 },
  nuit: { haut: '#1d2740', bas: '#0c1120', brume: 'rgba(120,140,190,0.18)', teinte: 'rgba(20,30,80,0.22)', poussiere: 'rgba(200,210,255,0.5)', vignette: 0.65 },
  magasin: { haut: '#e7e4d6', bas: '#9a9a8c', brume: 'rgba(240,240,220,0.2)', teinte: 'rgba(60,70,40,0.12)', poussiere: 'rgba(255,255,240,0.5)', vignette: 0.5 },
  maison: { haut: '#e9cfa6', bas: '#8a6a4c', brume: 'rgba(255,220,170,0.2)', teinte: 'rgba(110,60,20,0.12)', poussiere: 'rgba(255,240,210,0.55)', vignette: 0.55 },
  foret: { haut: '#9fb59a', bas: '#344a3a', brume: 'rgba(210,230,215,0.4)', teinte: 'rgba(20,60,40,0.16)', poussiere: 'rgba(240,255,240,0.5)', vignette: 0.6 },
};

// ---------- personnages ----------
export type Look = {
  peau?: string; cheveux?: string; coiffure?: 'court' | 'boucle' | 'long' | 'chignon' | 'chauve' | 'casquette';
  haut?: string; motif?: 'pois' | 'rayures' | 'aucun'; tenue?: 'blouse' | 'tshirt' | 'veste' | 'robe' | 'uniforme';
  bas?: string; bandage?: boolean; zombie?: boolean; taille?: number;
  casquette?: string; casque?: string; lunettes?: boolean; barbe?: string; sac?: string;
};
export type Perso = { look?: string | Look; u: number; d: number; vue?: 'face' | 'dos' | 'gauche' | 'droite'; pose?: 'debout' | 'marche' | 'assis' | 'court' | 'bras' | 'bouche' | 'telephone'; expr?: 'neutre' | 'peur' | 'triste' | 'colere' | 'surpris' | 'zombie'; chien?: boolean; vers?: [number, number]; x?: number; y?: number; s?: number };

const LOOKS: Record<string, Look> = {
  heros: { peau: '#b07a52', cheveux: '#231a16', coiffure: 'court', tenue: 'blouse', haut: '#cfe3ee', motif: 'pois', bas: '#b07a52', bandage: true },
  zombie: { peau: '#9fb38c', cheveux: '#2b2320', coiffure: 'court', tenue: 'tshirt', haut: '#5a8f8a', bas: '#3c4150', zombie: true },
  zombie2: { peau: '#a6b892', cheveux: '#7a2f2a', coiffure: 'long', tenue: 'robe', haut: '#c4587a', bas: '#a6b892', zombie: true },
  zombie3: { peau: '#93a983', cheveux: '#3b2c24', coiffure: 'chignon', tenue: 'veste', haut: '#2e3348', bas: '#262a36', zombie: true },
  zombie4: { peau: '#9aae88', cheveux: '#c9b48a', coiffure: 'chauve', tenue: 'veste', haut: '#8a6a4a', bas: '#3a3a40', zombie: true, barbe: '#6d6a5a' },
  soldat: { peau: '#c99a74', cheveux: '#3a2a20', coiffure: 'court', tenue: 'veste', haut: '#5c6b45', bas: '#4a5238', casque: '#4f5d3c' },
  medecin: { peau: '#e3b48f', cheveux: '#6b4a2e', coiffure: 'chignon', tenue: 'veste', haut: '#f2f4f5', bas: '#3d5a80', lunettes: true },
  policier: { peau: '#8d5a3b', cheveux: '#1f1714', coiffure: 'court', tenue: 'veste', haut: '#2d3e66', bas: '#1f2a44', casquette: '#1f2a44' },
  fille: { peau: '#f0c39b', cheveux: '#5a3420', coiffure: 'long', tenue: 'tshirt', haut: '#d9534f', bas: '#33415c', sac: '#3f6e8c' },
  garcon: { peau: '#d9a27a', cheveux: '#2b1d16', coiffure: 'boucle', tenue: 'tshirt', haut: '#3f8f6b', bas: '#2f3a4f', casquette: '#c0392b', sac: '#e0a227' },
  enfant: { peau: '#e8b48a', cheveux: '#e0b354', coiffure: 'boucle', tenue: 'tshirt', haut: '#f2c14e', bas: '#4d6fa8', taille: 0.78 },
  vieux: { peau: '#e2b896', cheveux: '#d8d8d8', coiffure: 'chauve', tenue: 'veste', haut: '#7a6a5a', bas: '#4a4a52', barbe: '#e6e6e6', lunettes: true },
  femme: { peau: '#b7805a', cheveux: '#1d1512', coiffure: 'chignon', tenue: 'veste', haut: '#6c4f8a', bas: '#2f2a3a' },
  homme: { peau: '#efc29c', cheveux: '#8a5a2b', coiffure: 'court', tenue: 'veste', haut: '#9a4a3a', bas: '#2f3a4f', barbe: '#8a5a2b' },
};

let gid = 0;
const Personnage: React.FC<{ p: Perso; t: number; x: number; y: number; k: number; i: number }> = ({ p, t, x, y, k, i }) => {
  const lk: Look = typeof p.look === 'string' ? (LOOKS[p.look] || LOOKS.heros) : { ...LOOKS.heros, ...(p.look || {}) };
  const vue = p.vue || 'face', pose = p.pose || 'debout';
  const id = `pp${i}_${gid++ % 1000}`;
  const marche = pose === 'marche' || pose === 'court';
  const v = pose === 'court' ? 11 : lk.zombie ? 4 : 7;
  const ph = Math.sin(t * v + i);
  const bob = marche ? Math.abs(ph) * -9 : Math.sin(t * 2 + i) * 2.2;
  const s = k * 1.55 * (lk.taille || 1);
  const peauS = `color-mix(in srgb, ${lk.peau} 74%, #000)`;
  const expr = p.expr || (lk.zombie ? 'zombie' : 'neutre');
  const dos = vue === 'dos', prof = vue === 'gauche' || vue === 'droite';
  const flip = vue === 'gauche' ? -1 : 1;
  const assis = pose === 'assis';
  const geste = (pose === 'bouche' || pose === 'telephone') && !dos ? pose : null;
  const coteGeste = prof ? flip : 1;
  const jamb = (side: number) => {
    const a = marche ? ph * side * 14 : 0;
    if (assis) return <g key={side}><rect x={side * 26 - 13} y={-92} width={26} height={30} rx={12} fill={lk.bas} stroke={L} strokeWidth={6} transform={`rotate(${-80 * flip} ${side * 26} -80)`} /></g>;
    return (
      <g key={side} transform={`rotate(${a} ${side * 20} -78)`}>
        <rect x={side * 20 - 12} y={-80} width={24} height={74} rx={10} fill={lk.tenue === 'robe' || lk.tenue === 'blouse' ? lk.peau : lk.bas} stroke={L} strokeWidth={6} />
        <ellipse cx={side * 20 + (prof ? 8 * flip : 0)} cy={-4} rx={prof ? 22 : 17} ry={10} fill={lk.zombie ? '#3a3030' : lk.peau} stroke={L} strokeWidth={6} />
      </g>
    );
  };
  const bras = (side: number) => {
    const sw = marche ? -ph * side * (pose === 'court' ? 40 : 22) : (pose === 'bras' ? -150 * side : 0);
    const zomb = lk.zombie && !dos ? -70 * side : 0;
    return (
      <g key={'b' + side} transform={`rotate(${sw + zomb + side * 8} ${side * 50} -192)`}>
        <path d={`M ${side * 50} -192 Q ${side * 62} -150 ${side * 60} -112`} stroke={L} strokeWidth={30} strokeLinecap="round" fill="none" />
        <path d={`M ${side * 50} -192 Q ${side * 62} -150 ${side * 60} -112`} stroke={lk.tenue === 'tshirt' || lk.tenue === 'robe' ? lk.peau : lk.haut} strokeWidth={18} strokeLinecap="round" fill="none" />
        <circle cx={side * 60} cy={-108} r={12} fill={lk.peau} stroke={L} strokeWidth={6} />
      </g>
    );
  };
  const corps = (
    <g>
      <path d={`M -48 -206 Q 0 -218 48 -206 L ${lk.tenue === 'robe' || lk.tenue === 'blouse' ? 66 : 54} -${lk.tenue === 'robe' || lk.tenue === 'blouse' ? 64 : 84} Q 0 ${lk.tenue === 'blouse' ? -54 : -76} -${lk.tenue === 'robe' || lk.tenue === 'blouse' ? 66 : 54} -${lk.tenue === 'robe' || lk.tenue === 'blouse' ? 64 : 84} Z`}
        fill={`url(#${id}h)`} stroke={L} strokeWidth={6} strokeLinejoin="round" />
      {lk.motif === 'pois' && Array.from({ length: 22 }, (_, j) => (
        <circle key={j} cx={-46 + (j % 5) * 23 + ((j / 5 | 0) % 2) * 11} cy={-190 + (j / 5 | 0) * 26} r={3.2} fill="#7d9bb3" opacity={0.8} />
      ))}
      {lk.zombie && <path d="M -30 -120 l 10 -14 l 8 12 l 9 -10" stroke="#5b2a24" strokeWidth={5} fill="none" opacity={0.8} />}
      {lk.zombie && <ellipse cx={18} cy={-150} rx={14} ry={9} fill="#6e2f28" opacity={0.6} />}
    </g>
  );
  // tête
  const R = 104;
  const yeux = () => {
    if (dos) return null;
    const ex = prof ? [24 * flip] : [-34, 34];
    return ex.map((cx, j) => {
      if (expr === 'zombie') return (<g key={j}><ellipse cx={cx} cy={-292} rx={15} ry={13} fill="#f2f0d8" stroke={L} strokeWidth={4} /><circle cx={cx} cy={-291} r={3.5} fill={L} /><path d={`M ${cx - 16} -276 q 16 8 32 0`} stroke="#4c5a45" strokeWidth={4} fill="none" /></g>);
      const ry = expr === 'surpris' || expr === 'peur' ? 13 : 10;
      return (<g key={j}><ellipse cx={cx} cy={-292} rx={8} ry={ry} fill={L} /><circle cx={cx + 2.5} cy={-296} r={2.6} fill="#fff" /></g>);
    });
  };
  const sourcils = () => {
    if (dos || expr === 'zombie') return null;
    const ex = prof ? [24 * flip] : [-34, 34];
    const tilt = expr === 'colere' ? 10 : expr === 'triste' || expr === 'peur' ? -9 : 0;
    return ex.map((cx, j) => { const sd = prof ? flip : (j ? 1 : -1); return <path key={j} d={`M ${cx - 13} ${-318 - tilt * -sd * 0.5} L ${cx + 13} ${-318 + tilt * -sd * 0.5}`} stroke={L} strokeWidth={6} strokeLinecap="round" />; });
  };
  const bouche = () => {
    if (dos) return null;
    const mx = prof ? 34 * flip : 0;
    if (expr === 'zombie') return <path d={`M ${mx - 18} -252 q 18 -12 36 0 q -18 18 -36 0 Z`} fill="#3a1e1c" stroke={L} strokeWidth={4} />;
    if (expr === 'peur' || expr === 'surpris') return <ellipse cx={mx} cy={-254} rx={9} ry={12} fill="#3a1e1c" stroke={L} strokeWidth={4} />;
    if (expr === 'triste') return <path d={`M ${mx - 12} -250 q 12 -9 24 0`} stroke={L} strokeWidth={5} fill="none" strokeLinecap="round" />;
    return <path d={`M ${mx - 10} -256 q 10 6 20 0`} stroke={L} strokeWidth={5} fill="none" strokeLinecap="round" />;
  };
  const cheveux = () => {
    const c = lk.cheveux || L;
    if (lk.coiffure === 'chauve') return null;
    if (dos) return <path d={`M ${-R - 4} -290 Q ${-R} -${300 + R} 0 -${300 + R + 6} Q ${R} -${300 + R} ${R + 4} -290 Q ${R - 6} -228 0 -222 Q ${-R + 6} -228 ${-R - 4} -290 Z`} fill={c} stroke={L} strokeWidth={6} />;
    const bumps = lk.coiffure === 'boucle' ? 9 : 6;
    let d = `M ${-R - 6} -284 `;
    for (let j = 0; j <= bumps; j++) { const a = Math.PI + (j / bumps) * Math.PI; const rr = R + 10 + (j % 2) * (lk.coiffure === 'boucle' ? 12 : 6); d += `L ${Math.cos(a) * rr} ${-300 + Math.sin(a) * rr} `; }
    d += `L ${R + 6} -284 Q ${R - 10} -330 ${prof ? 40 * flip : 30} -338 Q 0 -322 ${-R + 14} -318 Z`;
    return (<g>
      <path d={d} fill={c} stroke={L} strokeWidth={6} strokeLinejoin="round" />
      {lk.coiffure === 'long' && <path d={`M ${-R - 4} -300 Q ${-R - 18} -200 ${-R + 10} -170 L ${-R + 30} -280 Z M ${R + 4} -300 Q ${R + 18} -200 ${R - 10} -170 L ${R - 30} -280 Z`} fill={c} stroke={L} strokeWidth={6} />}
      {lk.coiffure === 'chignon' && <circle cx={0} cy={-300 - R - 18} r={30} fill={c} stroke={L} strokeWidth={6} />}
    </g>);
  };
  const bandage = () => !lk.bandage ? null : (
    <g>
      <path d={`M ${-R - 2} -330 Q 0 -350 ${R + 2} -330 L ${R} -306 Q 0 -326 ${-R} -306 Z`} fill="#f4f1ea" stroke={L} strokeWidth={5} />
      {!dos && <circle cx={prof ? 30 * flip : 16} cy={-326} r={6} fill="#c0392b" opacity={0.85} />}
      {dos && <path d="M -6 -320 l -22 26 l 14 4 Z M 6 -320 l 22 26 l -14 4 Z" fill="#f4f1ea" stroke={L} strokeWidth={4} />}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y + bob * s + (assis ? 70 * s : 0)}) scale(${s})`}>
      <defs>
        <radialGradient id={`${id}t`} cx="0.36" cy="0.3" r="0.85"><stop offset="0.55" stopColor={lk.peau} /><stop offset="1" stopColor={peauS} /></radialGradient>
        <linearGradient id={`${id}h`} x1="0" y1="0" x2="1" y2="1"><stop offset="0.35" stopColor={lk.haut} /><stop offset="1" stopColor={`color-mix(in srgb, ${lk.haut} 68%, #000)`} /></linearGradient>
      </defs>
      {!assis && <ellipse cx={0} cy={0} rx={78} ry={16} fill="rgba(0,0,0,0.28)" />}
      {!assis && [-1, 1].map(jamb)}
      {dos && [-1, 1].map(bras)}
      {lk.sac && dos && <rect x={-46} y={-200} width={92} height={110} rx={18} fill={lk.sac} stroke={L} strokeWidth={6} />}
      {corps}
      {lk.sac && dos && <rect x={-46} y={-196} width={92} height={104} rx={18} fill={lk.sac} stroke={L} strokeWidth={6} />}
      {lk.sac && !dos && !prof && <path d="M -40 -204 L -30 -120 M 40 -204 L 30 -120" stroke={lk.sac} strokeWidth={10} />}
      {!dos && !prof && [-1, 1].filter((sd) => !(geste && sd === coteGeste)).map(bras)}
      {prof && !geste && bras(flip)}
      <g transform={`rotate(${(marche ? ph * 2 : Math.sin(t * 1.3 + i) * 1.5) + (expr === 'zombie' ? 8 : 0)} 0 -210)`}>
        {!dos && <><circle cx={-R + 4} cy={-286} r={18} fill={lk.peau} stroke={L} strokeWidth={6} /><circle cx={R - 4} cy={-286} r={18} fill={lk.peau} stroke={L} strokeWidth={6} /></>}
        <ellipse cx={0} cy={-300} rx={R + 6} ry={R} fill={`url(#${id}t)`} stroke={L} strokeWidth={6} />
        {!dos && <ellipse cx={prof ? 10 * flip : 0} cy={-262} rx={64} ry={26} fill={peauS} opacity={0.18} />}
        {cheveux()}
        {bandage()}
        {lk.barbe && !dos && <path d={`M ${-R + 18} -278 Q ${-R + 30} -196 0 -188 Q ${R - 30} -196 ${R - 18} -278 Q ${R - 40} -238 ${prof ? 40 * flip : 0} -240 Q ${-R + 40} -238 ${-R + 18} -278 Z`} fill={lk.barbe} stroke={L} strokeWidth={5} />}
        {lk.lunettes && !dos && (prof ? [24 * flip] : [-34, 34]).map((cx, j) => <circle key={'l' + j} cx={cx} cy={-292} r={22} fill="rgba(255,255,255,0.15)" stroke={L} strokeWidth={5} />)}
        {lk.lunettes && !dos && !prof && <line x1={-12} y1={-294} x2={12} y2={-294} stroke={L} strokeWidth={5} />}
        {lk.casquette && <g>
          <path d={`M ${-R - 4} -322 Q 0 ${-300 - R - 30} ${R + 4} -322 Z`} fill={lk.casquette} stroke={L} strokeWidth={6} />
          {!dos && <path d={prof ? `M ${10 * flip} -326 L ${(R + 70) * flip} -318 L ${(R + 60) * flip} -306 L ${10 * flip} -312 Z` : `M -70 -326 Q 0 -300 70 -326 L 80 -306 Q 0 -280 -80 -306 Z`} fill={`color-mix(in srgb, ${lk.casquette} 75%, #000)`} stroke={L} strokeWidth={5} />}
        </g>}
        {lk.casque && <path d={`M ${-R - 12} -300 Q ${-R - 6} ${-300 - R - 34} 0 ${-300 - R - 30} Q ${R + 6} ${-300 - R - 34} ${R + 12} -300 L ${R + 18} -292 L ${-R - 18} -292 Z`} fill={lk.casque} stroke={L} strokeWidth={6} />}
        {yeux()}{sourcils()}{bouche()}
        {!dos && expr !== 'zombie' && <><ellipse cx={-56} cy={-268} rx={12} ry={7} fill="#e07a6a" opacity={0.25} /><ellipse cx={56} cy={-268} rx={12} ry={7} fill="#e07a6a" opacity={0.25} /></>}
      </g>
      {geste && (() => {
        const sd = coteGeste, manche = lk.tenue === 'tshirt' || lk.tenue === 'robe' ? lk.peau : lk.haut;
        const tremb = Math.sin(t * 9 + i) * 1.5;
        if (geste === 'bouche') {
          const mx = prof ? 34 * flip : 0;
          const d = `M ${sd * 50} -192 Q ${sd * 118} -196 ${mx + sd * 26} -248`;
          return (<g transform={`translate(0 ${tremb})`}>
            <path d={d} stroke={L} strokeWidth={30} strokeLinecap="round" fill="none" />
            <path d={d} stroke={manche} strokeWidth={18} strokeLinecap="round" fill="none" />
            <ellipse cx={mx + sd * 6} cy={-254} rx={34} ry={25} fill={lk.peau} stroke={L} strokeWidth={6} />
            {[-1, 0, 1].map((j) => <line key={j} x1={mx + sd * 6 - 18} y1={-254 + j * 10} x2={mx + sd * 6 + 18} y2={-254 + j * 10} stroke={peauS} strokeWidth={3} opacity={0.6} />)}
          </g>);
        }
        const ox = sd * (R - 2), oy = -282;
        const d = `M ${sd * 50} -192 Q ${sd * 138} -186 ${ox + sd * 6} ${oy + 14}`;
        return (<g>
          <path d={d} stroke={L} strokeWidth={30} strokeLinecap="round" fill="none" />
          <path d={d} stroke={manche} strokeWidth={18} strokeLinecap="round" fill="none" />
          <g transform={`rotate(${sd * 14} ${ox} ${oy})`}>
            <rect x={ox - 20} y={oy - 62} width={40} height={96} rx={9} fill="#1f2328" stroke={L} strokeWidth={5} />
            <rect x={ox - 13} y={oy - 52} width={26} height={74} rx={4} fill={Math.sin(t * 6) > 0 ? '#7fd3ff' : '#4aa8d8'} />
          </g>
          <circle cx={ox + sd * 6} cy={oy + 16} r={16} fill={lk.peau} stroke={L} strokeWidth={6} />
        </g>);
      })()}
    </g>
  );
};

const Chien: React.FC<{ x: number; y: number; k: number; t: number; vue?: string; marche?: boolean }> = ({ x, y, k, t, vue, marche }) => {
  const s = k * 1.5, f = vue === 'gauche' ? -1 : 1, ph = Math.sin(t * 9);
  const pel = '#a35f2c', pelS = '#7a4220';
  return (
    <g transform={`translate(${x} ${y + (marche ? Math.abs(ph) * -6 * s : 0)}) scale(${s * f} ${s})`}>
      <ellipse cx={0} cy={0} rx={70} ry={13} fill="rgba(0,0,0,0.28)" />
      {[-38, -16, 22, 44].map((lx, j) => <rect key={j} x={lx - 9} y={-58} width={18} height={56} rx={8} fill={j % 2 ? pelS : pel} stroke={L} strokeWidth={6} transform={marche ? `rotate(${ph * (j % 2 ? 14 : -14)} ${lx} -58)` : undefined} />)}
      <path d="M 46 -80 q 40 -30 30 -60" stroke={L} strokeWidth={18} strokeLinecap="round" fill="none" transform={`rotate(${Math.sin(t * 12) * 12} 46 -80)`} />
      <path d="M 46 -80 q 40 -30 30 -60" stroke={pel} strokeWidth={8} strokeLinecap="round" fill="none" transform={`rotate(${Math.sin(t * 12) * 12} 46 -80)`} />
      <ellipse cx={4} cy={-76} rx={58} ry={34} fill={pel} stroke={L} strokeWidth={6} />
      <ellipse cx={0} cy={-62} rx={40} ry={14} fill="#d9a36a" opacity={0.5} />
      <g transform="translate(-44 -112)">
        <path d="M -38 -30 L -50 -92 L -8 -52 Z M 26 -44 L 46 -96 L 50 -36 Z" fill={pel} stroke={L} strokeWidth={6} strokeLinejoin="round" />
        <path d="M -36 -42 L -44 -78 L -18 -54 Z" fill="#5e3015" />
        <ellipse cx={0} cy={0} rx={56} ry={50} fill={pel} stroke={L} strokeWidth={6} />
        <ellipse cx={-20} cy={22} rx={34} ry={24} fill="#d9a36a" stroke={L} strokeWidth={5} />
        <ellipse cx={-36} cy={12} rx={13} ry={10} fill={L} />
        <ellipse cx={-6} cy={-12} rx={7} ry={9} fill={L} /><ellipse cx={24} cy={-14} rx={7} ry={9} fill={L} />
        <circle cx={-4} cy={-15} r={2.2} fill="#fff" /><circle cx={26} cy={-17} r={2.2} fill="#fff" />
        <path d="M -40 42 Q 0 70 40 40 L 30 62 Q 0 80 -30 62 Z" fill="#c0392b" stroke={L} strokeWidth={5} />
      </g>
    </g>
  );
};

// ---------- décors ----------
const Couloir: React.FC<{ t: number; fond?: string; amb: Amb }> = ({ t, fond }) => {
  const N: Box = { x0: -80, x1: 1160, y0: -260, y1: 2060 }, F: Box = { x0: 400, x1: 680, y0: 700, y1: 1080 };
  const S = (d: number) => sect(N, F, d);
  const portes: React.ReactNode[] = [];
  [[0.04, 0.2], [0.3, 0.42], [0.52, 0.6], [0.68, 0.74], [0.79, 0.83]].forEach(([a, b], j) => {
    for (const side of [0, 1]) {
      const A = S(a), B = S(b); const xa = side ? A.x1 : A.x0, xb = side ? B.x1 : B.x0;
      const ha = A.y1 - (A.y1 - A.y0) * 0.62, hb = B.y1 - (B.y1 - B.y0) * 0.62;
      portes.push(<polygon key={`${j}${side}`} points={pts([[xa, A.y1], [xb, B.y1], [xb, hb], [xa, ha]])} fill={side ? '#2b4a54' : '#284650'} stroke="#13262b" strokeWidth={4} />);
      portes.push(<polygon key={`f${j}${side}`} points={pts([[lerp(xa, xb, 0.12), lerp(ha, hb, 0.12) + 20], [lerp(xa, xb, 0.88), lerp(ha, hb, 0.88) + 14], [lerp(xa, xb, 0.88), lerp(A.y1, B.y1, 0.88) - 30], [lerp(xa, xb, 0.12), lerp(A.y1, B.y1, 0.12) - 40]])} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={3} />);
    }
  });
  const lignesSol = [];
  for (let j = 1; j < 14; j++) { const d = (j / 14) ** 1.1; const s = S(d); lignesSol.push(<line key={'h' + j} x1={s.x0} y1={s.y1} x2={s.x1} y2={s.y1} stroke="rgba(30,50,55,0.35)" strokeWidth={3} />); }
  for (let j = 1; j < 8; j++) { const u = j / 8; lignesSol.push(<line key={'v' + j} x1={lerp(N.x0, N.x1, u)} y1={N.y1} x2={lerp(F.x0, F.x1, u)} y2={F.y1} stroke="rgba(30,50,55,0.35)" strokeWidth={3} />); }
  const lampes = [0.08, 0.38, 0.62, 0.8].map((d, j) => { const A = S(d), B = S(d + 0.07); const ua = 0.34, ub = 0.66; return <polygon key={j} points={pts([[lerp(A.x0, A.x1, ua), A.y0], [lerp(A.x0, A.x1, ub), A.y0], [lerp(B.x0, B.x1, ub), B.y0], [lerp(B.x0, B.x1, ua), B.y0]])} fill="#f4fbf9" opacity={j === 2 ? 0.5 + 0.5 * (Math.sin(t * 23) > -0.6 ? 1 : 0) : 1} />; });
  return (
    <g>
      <defs>
        <linearGradient id="cMurG" x1="0" x2="1"><stop offset="0" stopColor="#1d363c" /><stop offset="1" stopColor="#355a62" /></linearGradient>
        <linearGradient id="cMurD" x1="1" x2="0"><stop offset="0" stopColor="#1a3036" /><stop offset="1" stopColor="#30535b" /></linearGradient>
        <linearGradient id="cSol" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#9fb1b4" /><stop offset="1" stopColor="#5f777b" /></linearGradient>
        <linearGradient id="cPlaf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c9d6d6" /><stop offset="1" stopColor="#7d9396" /></linearGradient>
        <radialGradient id="cHalo" cx="0.5" cy="0.1" r="0.6"><stop offset="0" stopColor="rgba(240,255,250,0.35)" /><stop offset="1" stopColor="rgba(240,255,250,0)" /></radialGradient>
      </defs>
      <polygon points={pts([[N.x0, N.y0], [N.x1, N.y0], [F.x1, F.y0], [F.x0, F.y0]])} fill="url(#cPlaf)" />
      {lampes}
      <polygon points={pts([[N.x0, N.y0], [F.x0, F.y0], [F.x0, F.y1], [N.x0, N.y1]])} fill="url(#cMurG)" />
      <polygon points={pts([[N.x1, N.y0], [F.x1, F.y0], [F.x1, F.y1], [N.x1, N.y1]])} fill="url(#cMurD)" />
      <polygon points={pts([[N.x0, N.y1], [N.x1, N.y1], [F.x1, F.y1], [F.x0, F.y1]])} fill="url(#cSol)" />
      {lignesSol}
      {/* plinthes */}
      <polygon points={pts([[N.x0, N.y1 - 60], [F.x0, F.y1 - 10], [F.x0, F.y1], [N.x0, N.y1]])} fill="#16292e" />
      <polygon points={pts([[N.x1, N.y1 - 60], [F.x1, F.y1 - 10], [F.x1, F.y1], [N.x1, N.y1]])} fill="#16292e" />
      {portes}
      {/* mur du fond + double porte */}
      <rect x={F.x0} y={F.y0} width={F.x1 - F.x0} height={F.y1 - F.y0} fill="#3c5a60" />
      <rect x={F.x0 + 50} y={F.y0 + 110} width={F.x1 - F.x0 - 100} height={F.y1 - F.y0 - 110} fill="#5a7478" stroke="#1a2a2e" strokeWidth={4} />
      <line x1={(F.x0 + F.x1) / 2} y1={F.y0 + 110} x2={(F.x0 + F.x1) / 2} y2={F.y1} stroke="#1a2a2e" strokeWidth={4} />
      {fond === 'chaines' && <g>
        <text x={(F.x0 + F.x1) / 2} y={F.y0 + 170} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={44} fill="#a3201b" opacity={0.9}>KEEP OUT</text>
        {[0, 1, 2].map((j) => <ellipse key={j} cx={(F.x0 + F.x1) / 2 + Math.sin(t * 30) * (j === 1 ? 1.5 : 0)} cy={F.y0 + 220 + j * 22} rx={34} ry={7} fill="none" stroke="#8a8f8f" strokeWidth={6} />)}
        <rect x={(F.x0 + F.x1) / 2 - 10} y={F.y0 + 236} width={20} height={22} rx={3} fill="#7a5a2a" stroke={L} strokeWidth={3} />
      </g>}
      {/* panneau sortie */}
      <rect x={F.x1 + 40} y={F.y0 - 40} width={36} height={18} rx={3} fill="#3fe08a" opacity={0.9} />
      <circle cx={F.x1 + 58} cy={F.y0 - 31} r={40} fill="rgba(80,255,150,0.18)" />
      <rect x={0} y={0} width={W} height={H} fill="url(#cHalo)" />
      {/* fauteuil roulant */}
      <g transform={`translate(${S(0.12).x0 + 120} ${S(0.12).y1 - 10}) scale(0.9)`} opacity={0.95}>
        <circle cx={0} cy={-70} r={70} fill="none" stroke={L} strokeWidth={10} /><circle cx={0} cy={-70} r={56} fill="none" stroke="#3a4a4e" strokeWidth={5} />
        <path d="M 10 -150 L 90 -150 L 100 -60 M 40 -150 L 40 -230" stroke={L} strokeWidth={12} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};

const Rue: React.FC<{ t: number; amb: Amb; nuit?: boolean }> = ({ t, nuit }) => {
  const N: Box = { x0: -360, x1: 1440, y0: -1400, y1: 2140 }, F: Box = { x0: 450, x1: 630, y0: 690, y1: 900 };
  const S = (d: number) => sect(N, F, d);
  const enseignes = LANG === 'en' ? ['BOOKS', 'BANK', 'BARBER', 'HARDWARE', 'PHARMACY', 'DINER', 'BAKERY', 'TOYS', 'GROCERY', 'CAFE']
    : ['LIVRES', 'BANQUE', 'COIFFEUR', 'BRICO', 'PHARMACIE', 'BISTROT', 'BOULANGERIE', 'JOUETS', 'ÉPICERIE', 'CAFÉ'];
  const couleurs = ['#b4746a', '#8d7a78', '#a98a72', '#c08a62', '#7d6f72', '#b06352', '#a0806a'];
  const bats: React.ReactNode[] = [];
  const segs = [0, 0.16, 0.3, 0.44, 0.56, 0.66, 0.75, 0.82, 0.88, 0.93, 0.97];
  for (let side = 0; side < 2; side++) {
    for (let j = segs.length - 2; j >= 0; j--) {
      const a = segs[j], b = segs[j + 1]; const A = S(a), B = S(b);
      const hf = 0.3 + rnd(j * 3 + side) * 0.13;
      const xa = side ? A.x1 : A.x0, xb = side ? B.x1 : B.x0;
      const ya = A.y1 - (A.y1 - A.y0) * 0.012 * 0, yb = B.y1;
      const ta = A.y1 - (A.y1 - A.y0) * hf, tb = B.y1 - (B.y1 - B.y0) * hf;
      const c = couleurs[(j * 2 + side * 3) % couleurs.length];
      bats.push(<g key={`${side}-${j}`}>
        <polygon points={pts([[xa, ya], [xb, yb], [xb, tb], [xa, ta]])} fill={c} stroke="rgba(40,25,20,0.5)" strokeWidth={3} />
        <polygon points={pts([[xa, ta], [xb, tb], [xb, tb + (yb - tb) * 0.04], [xa, ta + (ya - ta) * 0.04]])} fill="rgba(50,30,25,0.45)" />
        {/* vitrine */}
        <polygon points={pts([[lerp(xa, xb, 0.1), lerp(ya, yb, 0.1) - (ya - ta) * 0.05], [lerp(xa, xb, 0.9), lerp(ya, yb, 0.9) - (yb - tb) * 0.05], [lerp(xa, xb, 0.9), lerp(yb, tb, 0.42) + (lerp(ya, yb, 0.9) - lerp(yb, yb, 0.9)) * 0], [lerp(xa, xb, 0.1), lerp(ya, ta, 0.42)]])} fill="rgba(40,30,35,0.55)" />
        {/* fenêtres étage */}
        {[0.25, 0.6].map((u, q) => <polygon key={q} points={pts([[lerp(xa, xb, u), lerp(lerp(ya, ta, 0.62), lerp(yb, tb, 0.62), u)], [lerp(xa, xb, u + 0.2), lerp(lerp(ya, ta, 0.62), lerp(yb, tb, 0.62), u + 0.2)], [lerp(xa, xb, u + 0.2), lerp(lerp(ya, ta, 0.86), lerp(yb, tb, 0.86), u + 0.2)], [lerp(xa, xb, u), lerp(lerp(ya, ta, 0.86), lerp(yb, tb, 0.86), u)]])} fill="rgba(60,45,50,0.5)" />)}
        {/* enseigne */}
        {(() => { const u = 0.5, xm = lerp(xa, xb, u), ym = lerp(lerp(ya, ta, 0.5), lerp(yb, tb, 0.5), u), hgt = Math.abs(lerp(ya - ta, yb - tb, u)); const fs = hgt * 0.085; return (
          <g transform={`translate(${xm} ${ym})`}>
            <rect x={-fs * Math.max(2.6, enseignes[(j + side * 5) % enseignes.length].length * 0.3)} y={-fs * 0.85} width={fs * Math.max(5.2, enseignes[(j + side * 5) % enseignes.length].length * 0.6)} height={fs * 1.3} fill="#efe2cc" stroke="#6b5040" strokeWidth={Math.max(1, fs * 0.08)} />
            <text x={0} y={fs * 0.18} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={fs * 0.95} fill="#5a4034">{enseignes[(j + side * 5) % enseignes.length]}</text>
          </g>); })()}
      </g>);
    }
  }
  const tirets = [];
  for (let j = 0; j < 22; j++) { const a = (j / 22) ** 1.25, b = a + 0.018; const A = sol(N, F, 0.5, a), B = sol(N, F, 0.5, b); const wa = 12 * A.k * 1.6, wb = 12 * B.k * 1.6; tirets.push(<polygon key={j} points={pts([[A.x - wa, A.y], [A.x + wa, A.y], [B.x + wb, B.y], [B.x - wb, B.y]])} fill="#d8b453" />); }
  const fumee = Array.from({ length: 14 }, (_, j) => { const p = ((t * 0.05 + j / 14) % 1); return <circle key={j} cx={600 + Math.sin(j * 2 + t * 0.3) * 20 + p * 60} cy={850 - p * 700} r={30 + p * 90} fill="#3a3330" opacity={0.42 * (1 - p)} />; });
  return (
    <g>
      <defs>
        {nuit ? <linearGradient id="rCiel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d1226" /><stop offset="0.45" stopColor="#26304f" /><stop offset="0.5" stopColor="#3a4566" /></linearGradient>
          : <linearGradient id="rCiel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8f7a6c" /><stop offset="0.45" stopColor="#d8b08a" /><stop offset="0.5" stopColor="#ead0ae" /></linearGradient>}
        <linearGradient id="rRoute" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#2e2a2c" /><stop offset="1" stopColor="#6e5f58" /></linearGradient>
        <linearGradient id="rTrot" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#6c625e" /><stop offset="1" stopColor="#a08c7c" /></linearGradient>
        <filter id="flou8"><feGaussianBlur stdDeviation="14" /></filter>
      </defs>
      <rect x={0} y={0} width={W} height={H} fill="url(#rCiel)" />
      <g filter="url(#flou8)">{fumee}</g>
      <polygon points={pts([[N.x0, N.y1], [N.x1, N.y1], [F.x1, F.y1], [F.x0, F.y1]])} fill="url(#rTrot)" />
      <polygon points={pts([[sol(N, F, 0.2, 0).x, N.y1], [sol(N, F, 0.8, 0).x, N.y1], [sol(N, F, 0.8, 1).x, F.y1], [sol(N, F, 0.2, 1).x, F.y1]])} fill="url(#rRoute)" />
      {tirets}
      {bats}
      {nuit && <rect x={0} y={0} width={W} height={H} fill="rgba(10,16,40,0.45)" />}
      {nuit && [0.12, 0.35, 0.55, 0.7].map((d, j) => [0.1, 0.9].map((u, q) => { const pp = sol(N, F, u, d); const k = pp.k * 2.2; return (
        <g key={`${j}${q}`} transform={`translate(${pp.x} ${pp.y}) scale(${k})`}>
          <circle cx={0} cy={-330} r={130} fill="rgba(255,210,120,0.22)" filter="url(#flou8)" />
          <path d={`M 0 0 L 0 -320 Q 0 -340 ${q ? -40 : 40} -340`} stroke="#22252e" strokeWidth={10} fill="none" />
          <ellipse cx={q ? -42 : 42} cy={-334} rx={18} ry={8} fill="#ffe2a0" />
          <ellipse cx={0} cy={0} rx={120} ry={26} fill="rgba(255,210,120,0.18)" />
        </g>); }))}
      <rect x={0} y={560} width={W} height={420} fill="url(#rBrume)" />
      <defs><linearGradient id="rBrume" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="rgba(235,205,170,0)" /><stop offset="0.55" stopColor="rgba(235,205,170,0.75)" /><stop offset="1" stopColor="rgba(235,205,170,0)" /></linearGradient></defs>
      {/* bus scolaire */}
      {(() => { const p = sol(N, F, 0.72, 0.62); const k = p.k * 1.9; return (
        <g transform={`translate(${p.x} ${p.y}) scale(${k})`}>
          <rect x={-150} y={-190} width={300} height={170} rx={14} fill="#e2a91e" stroke={L} strokeWidth={6} />
          {[0, 1, 2, 3, 4].map((q) => <rect key={q} x={-138 + q * 56} y={-176} width={46} height={50} fill="#2c2c34" stroke={L} strokeWidth={4} />)}
          <rect x={-150} y={-110} width={300} height={10} fill="#1d1d22" />
          <circle cx={-90} cy={-18} r={26} fill="#1d1d22" /><circle cx={90} cy={-18} r={26} fill="#1d1d22" />
        </g>); })()}
      {/* voiture de police */}
      {(() => { const p = sol(N, F, 0.06, 0.1); const k = p.k * 2.1; const on = Math.sin(t * 9) > 0; return (
        <g transform={`translate(${p.x} ${p.y}) scale(${k})`}>
          <circle cx={40} cy={-200} r={90} fill={on ? 'rgba(255,40,40,0.35)' : 'rgba(40,80,255,0.35)'} filter="url(#flou8)" />
          <path d="M -170 -40 L -170 -110 Q -120 -120 -90 -170 L 120 -170 Q 160 -120 230 -110 L 230 -40 Z" fill="#f2f2f2" stroke={L} strokeWidth={6} />
          <path d="M -70 -165 L 110 -165 L 140 -115 L -110 -115 Z" fill="#2d3442" stroke={L} strokeWidth={4} />
          <rect x={-170} y={-95} width={400} height={26} fill="#1e2a40" />
          <rect x={0} y={-188} width={36} height={18} rx={4} fill={on ? '#ff3b3b' : '#7a1f1f'} stroke={L} strokeWidth={3} />
          <rect x={40} y={-188} width={36} height={18} rx={4} fill={on ? '#2b3f8a' : '#3f6bff'} stroke={L} strokeWidth={3} />
          <circle cx={-90} cy={-36} r={34} fill="#1d1d22" /><circle cx={150} cy={-36} r={34} fill="#1d1d22" />
        </g>); })()}
    </g>
  );
};

const Chambre: React.FC<{ t: number; fond?: string; amb: Amb }> = ({ t, fond }) => {
  const yMur = 1240;
  const jour = parseInt(((fond || '').match(/jour:(\d+)/) || [])[1] || '0', 10);
  return (
    <g>
      <defs>
        <linearGradient id="chMur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2c4a52" /><stop offset="1" stopColor="#3c5e66" /></linearGradient>
        <linearGradient id="chSol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5f777b" /><stop offset="1" stopColor="#99abae" /></linearGradient>
        <linearGradient id="chRayon" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="rgba(255,250,225,0.32)" /><stop offset="1" stopColor="rgba(255,250,225,0)" /></linearGradient>
      </defs>
      <rect x={0} y={0} width={W} height={yMur} fill="url(#chMur)" />
      <rect x={0} y={yMur} width={W} height={H - yMur} fill="url(#chSol)" />
      {Array.from({ length: 9 }, (_, j) => <line key={j} x1={540 + (j - 4) * 120} y1={yMur} x2={540 + (j - 4) * 360} y2={H} stroke="rgba(30,50,55,0.3)" strokeWidth={3} />)}
      {[0, 1, 2, 3].map((j) => <line key={'h' + j} x1={0} y1={yMur + 60 + j * j * 55} x2={W} y2={yMur + 60 + j * j * 55} stroke="rgba(30,50,55,0.3)" strokeWidth={3} />)}
      <rect x={0} y={yMur - 30} width={W} height={30} fill="#1a3036" />
      {/* fenêtre + stores */}
      <rect x={-40} y={260} width={300} height={460} fill="#f3ead2" stroke={L} strokeWidth={6} />
      {Array.from({ length: 13 }, (_, j) => <rect key={j} x={-40} y={270 + j * 34} width={300} height={14} fill="#d9cfb5" />)}
      <polygon points="260,280 260,720 900,1640 1080,1300 1080,900" fill="url(#chRayon)" />
      {/* calendrier */}
      <g transform="translate(470 520)">
        <rect x={-80} y={-70} width={160} height={150} rx={6} fill="#f1efe9" stroke={L} strokeWidth={5} />
        <rect x={-80} y={-70} width={160} height={38} rx={6} fill="#b3231f" />
        <text x={0} y={-42} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={24} fill="#fff">{tr('MARS', 'MARCH')}</text>
        {Array.from({ length: 28 }, (_, j) => <text key={j} x={-62 + (j % 7) * 21} y={-10 + (j / 7 | 0) * 22} fontFamily={POLICE} fontSize={15} fill={j + 1 < jour ? '#555' : '#888'}>{j + 1 < jour ? '✕' : j + 1}</text>)}
        {jour > 0 && <circle cx={-62 + ((jour - 1) % 7) * 21 + 5} cy={-10 + ((jour - 1) / 7 | 0) * 22 - 5} r={12} fill="none" stroke="#b3231f" strokeWidth={4} />}
      </g>
      {/* porte avec mains */}
      <g transform="translate(820 1240)">
        <rect x={-120} y={-640} width={260} height={640} fill="#4d6f8c" stroke={L} strokeWidth={6} />
        <rect x={-70} y={-560} width={150} height={190} fill="#c6d6da" stroke={L} strokeWidth={5} />
        <g opacity={0.55 + 0.1 * Math.sin(t * 6)}>
          <ellipse cx={-20} cy={-470 + Math.sin(t * 5) * 4} rx={20} ry={28} fill="#7d8f92" /><ellipse cx={34} cy={-460 - Math.sin(t * 5) * 4} rx={20} ry={28} fill="#7d8f92" />
        </g>
        <circle cx={100} cy={-300} r={12} fill="#c9b37a" stroke={L} strokeWidth={4} />
      </g>
      {/* lit */}
      <g transform="translate(330 1500)">
        <rect x={-300} y={-120} width={560} height={60} rx={10} fill="#e9edf0" stroke={L} strokeWidth={6} />
        <rect x={-300} y={-150} width={420} height={50} rx={18} fill="#5d7d97" stroke={L} strokeWidth={6} />
        <path d="M -300 -190 L -300 120 M 260 -150 L 260 120 M -300 -60 L 260 -60" stroke="#46566a" strokeWidth={16} strokeLinecap="round" />
        <path d="M -300 -260 L -300 -100" stroke="#46566a" strokeWidth={16} strokeLinecap="round" />
        <rect x={-280} y={-178} width={110} height={40} rx={16} fill="#f4f6f8" stroke={L} strokeWidth={5} />
      </g>
    </g>
  );
};


// ---------- décors en plus ----------
const Magasin: React.FC<{ t: number }> = ({ t }) => {
  const [N, F] = BOITES.magasin; const S = (d: number) => sect(N, F, d);
  const prod = ['#d8392e', '#f2c14e', '#3f8f6b', '#2f6fd6', '#e0823a', '#f4f1ea', '#8a4fb0'];
  const rayons: React.ReactNode[] = [];
  for (let side = 0; side < 2; side++) {
    for (let j = 0; j < 12; j++) {
      const a = j / 12, b = (j + 1) / 12; const A = S(a), B = S(b);
      const xa = side ? A.x1 : A.x0, xb = side ? B.x1 : B.x0;
      for (let e = 0; e < 5; e++) {
        const f0 = 0.08 + e * 0.13, f1 = f0 + 0.1;
        const ya0 = A.y1 - (A.y1 - A.y0) * f0, ya1 = A.y1 - (A.y1 - A.y0) * f1, yb0 = B.y1 - (B.y1 - B.y0) * f0, yb1 = B.y1 - (B.y1 - B.y0) * f1;
        const vide = rnd(j * 11 + e * 3 + side) < 0.35;
        rayons.push(<polygon key={`${side}${j}${e}`} points={pts([[xa, ya0], [xb, yb0], [xb, yb1], [xa, ya1]])} fill={vide ? '#5d5a50' : prod[(j * 3 + e + side) % prod.length]} stroke="rgba(30,30,25,0.5)" strokeWidth={2} />);
      }
      rayons.push(<line key={`l${side}${j}`} x1={xa} y1={A.y1 - (A.y1 - A.y0) * 0.72} x2={xa} y2={A.y1} stroke="rgba(30,30,25,0.35)" strokeWidth={3} />);
    }
  }
  const caddie = sol(N, F, 0.62, 0.3);
  return (<g>
    <defs><linearGradient id="mSol" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#c9c6b8" /><stop offset="1" stopColor="#8c8a7e" /></linearGradient></defs>
    <polygon points={pts([[N.x0, N.y0], [N.x1, N.y0], [F.x1, F.y0], [F.x0, F.y0]])} fill="#d8d8cc" />
    {[0.1, 0.35, 0.6].map((d, j) => { const A = S(d), B = S(d + 0.05); return <polygon key={j} points={pts([[lerp(A.x0, A.x1, 0.3), A.y0], [lerp(A.x0, A.x1, 0.7), A.y0], [lerp(B.x0, B.x1, 0.7), B.y0], [lerp(B.x0, B.x1, 0.3), B.y0]])} fill="#fbfbf2" opacity={j === 1 && Math.sin(t * 19) < -0.7 ? 0.3 : 1} />; })}
    <polygon points={pts([[N.x0, N.y0], [F.x0, F.y0], [F.x0, F.y1], [N.x0, N.y1]])} fill="#6e6a5e" />
    <polygon points={pts([[N.x1, N.y0], [F.x1, F.y0], [F.x1, F.y1], [N.x1, N.y1]])} fill="#625e54" />
    {rayons}
    <polygon points={pts([[N.x0, N.y1], [N.x1, N.y1], [F.x1, F.y1], [F.x0, F.y1]])} fill="url(#mSol)" />
    <rect x={F.x0} y={F.y0} width={F.x1 - F.x0} height={F.y1 - F.y0} fill="#b9b6a6" />
    <rect x={F.x0 + 40} y={F.y0 + 40} width={F.x1 - F.x0 - 80} height={50} fill="#c0392b" />
    <text x={(F.x0 + F.x1) / 2} y={F.y0 + 76} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={30} fill="#fff">{tr('PROMO', 'SALE')}</text>
    <g transform={`translate(${caddie.x} ${caddie.y}) scale(${caddie.k * 1.7}) rotate(-8)`}>
      <path d="M -90 -150 L 90 -150 L 70 -40 L -70 -40 Z" fill="none" stroke="#9aa0a6" strokeWidth={9} />
      <path d="M -80 -120 L 80 -120 M -75 -90 L 75 -90 M -40 -150 L -35 -40 M 0 -150 L 0 -40 M 40 -150 L 35 -40" stroke="#9aa0a6" strokeWidth={5} />
      <path d="M 90 -150 L 120 -190" stroke="#9aa0a6" strokeWidth={9} /><circle cx={-55} cy={-16} r={14} fill="#333" /><circle cx={55} cy={-16} r={14} fill="#333" />
    </g>
  </g>);
};

const Maison: React.FC<{ t: number; fond?: string }> = ({ t }) => {
  const yMur = 1240;
  return (<g>
    <defs><linearGradient id="mzMur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b98a66" /><stop offset="1" stopColor="#d6a882" /></linearGradient>
      <linearGradient id="mzSol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6b4a32" /><stop offset="1" stopColor="#9a6c48" /></linearGradient></defs>
    <rect x={0} y={0} width={W} height={yMur} fill="url(#mzMur)" />
    {Array.from({ length: 9 }, (_, j) => <rect key={j} x={j * 130} y={0} width={60} height={yMur} fill="rgba(255,255,255,0.05)" />)}
    <rect x={0} y={yMur} width={W} height={H - yMur} fill="url(#mzSol)" />
    {Array.from({ length: 12 }, (_, j) => <line key={j} x1={540 + (j - 6) * 110} y1={yMur} x2={540 + (j - 6) * 330} y2={H} stroke="rgba(40,20,10,0.3)" strokeWidth={3} />)}
    <rect x={0} y={yMur - 26} width={W} height={26} fill="#5a3a26" />
    {/* fenêtre de nuit + planches */}
    <rect x={640} y={330} width={330} height={420} fill="#1c2440" stroke={L} strokeWidth={8} />
    <circle cx={880} cy={430} r={34} fill="#f0ead0" opacity={0.9} />
    {[0, 1, 2].map((j) => <rect key={j} x={610} y={400 + j * 120} width={390} height={44} fill="#8a5f3c" stroke={L} strokeWidth={5} transform={`rotate(${j % 2 ? -6 : 5} 805 ${420 + j * 120})`} />)}
    {/* cadre + horloge */}
    <rect x={120} y={360} width={200} height={150} fill="#e9dcc0" stroke={L} strokeWidth={6} />
    <path d="M 140 490 L 200 420 L 240 460 L 270 430 L 300 490 Z" fill="#7fa88a" />
    <circle cx={430} cy={300} r={60} fill="#f6f1e6" stroke={L} strokeWidth={6} />
    <line x1={430} y1={300} x2={430 + Math.cos(t) * 40} y2={300 + Math.sin(t) * 40} stroke={L} strokeWidth={5} />
    {/* canapé + télé */}
    <g transform="translate(330 1560)">
      <rect x={-300} y={-260} width={600} height={150} rx={40} fill="#4d6f8c" stroke={L} strokeWidth={7} />
      <rect x={-320} y={-140} width={640} height={130} rx={30} fill="#5d82a3" stroke={L} strokeWidth={7} />
      <rect x={-350} y={-220} width={80} height={220} rx={30} fill="#4d6f8c" stroke={L} strokeWidth={7} /><rect x={270} y={-220} width={80} height={220} rx={30} fill="#4d6f8c" stroke={L} strokeWidth={7} />
    </g>
    <g transform="translate(880 1330)">
      <rect x={-130} y={-40} width={260} height={130} fill="#6b4a32" stroke={L} strokeWidth={6} />
      <rect x={-150} y={-230} width={300} height={190} rx={10} fill="#1b1d22" stroke={L} strokeWidth={7} />
      <rect x={-136} y={-216} width={272} height={162} fill={Math.sin(t * 25) > 0 ? '#3a4a5a' : '#2a3a4a'} />
      {Array.from({ length: 30 }, (_, j) => <rect key={j} x={-136 + rnd(j + Math.floor(t * 12) * 31) * 262} y={-216 + rnd(j * 3 + Math.floor(t * 12)) * 152} width={10} height={4} fill="#c8d0d8" opacity={0.6} />)}
    </g>
  </g>);
};

const Foret: React.FC<{ t: number; nuit?: boolean }> = ({ t, nuit }) => {
  const [N, F] = BOITES.foret;
  const arbres: React.ReactNode[] = [];
  for (let j = 26; j >= 0; j--) {
    const d = (j / 27) ** 1.3, side = j % 2, u = side ? 1.02 + rnd(j) * 0.5 : -0.02 - rnd(j) * 0.5;
    const pp = sol(N, F, u, d); const k = pp.k * 2.4;
    const c = nuit ? '#1d2b2a' : ['#3f6b4a', '#4f7d55', '#365c40'][j % 3];
    arbres.push(<g key={j} transform={`translate(${pp.x} ${pp.y}) scale(${k})`}>
      <rect x={-22} y={-260} width={44} height={260} fill={nuit ? '#1a1512' : '#5a3d2a'} stroke={L} strokeWidth={5} />
      <path d="M 0 -760 L 150 -420 L 70 -430 L 190 -200 L -190 -200 L -70 -430 L -150 -420 Z" fill={c} stroke={L} strokeWidth={6} strokeLinejoin="round" />
    </g>);
  }
  return (<g>
    <defs><linearGradient id="fCiel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={nuit ? '#0e1622' : '#a9bfb0'} /><stop offset="0.5" stopColor={nuit ? '#24333a' : '#dfe8dc'} /></linearGradient>
      <linearGradient id="fSol" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor={nuit ? '#1c2620' : '#4d6a3e'} /><stop offset="1" stopColor={nuit ? '#36463e' : '#8fa47a'} /></linearGradient>
      <linearGradient id="fBrume" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="rgba(220,235,225,0)" /><stop offset="0.5" stopColor={nuit ? 'rgba(120,140,150,0.6)' : 'rgba(225,238,228,0.85)'} /><stop offset="1" stopColor="rgba(220,235,225,0)" /></linearGradient></defs>
    <rect x={0} y={0} width={W} height={H} fill="url(#fCiel)" />
    <polygon points={pts([[N.x0, N.y1], [N.x1, N.y1], [F.x1, F.y1], [F.x0, F.y1]])} fill="url(#fSol)" />
    <polygon points={pts([[sol(N, F, 0.32, 0).x, N.y1], [sol(N, F, 0.68, 0).x, N.y1], [sol(N, F, 0.56, 1).x, F.y1], [sol(N, F, 0.44, 1).x, F.y1]])} fill={nuit ? '#4a4438' : '#b49a72'} />
    <rect x={0} y={640} width={W} height={420} fill="url(#fBrume)" />
    {arbres}
    {nuit && <circle cx={820} cy={300} r={70} fill="#eef0e0" opacity={0.85} />}
  </g>);
};

const Toit: React.FC<{ t: number; nuit?: boolean }> = ({ t, nuit }) => {
  const [N, F] = BOITES.toit;
  const ville = Array.from({ length: 16 }, (_, j) => { const w = 60 + rnd(j) * 70, h = 120 + rnd(j + 3) * 300, x = j * 72 - 40;
    return <g key={j}><rect x={x} y={F.y1 - h} width={w} height={h} fill={nuit ? '#1b2238' : '#9a8a80'} />
      {Array.from({ length: 6 }, (_, q) => <rect key={q} x={x + 10 + (q % 2) * (w / 2 - 6)} y={F.y1 - h + 20 + (q / 2 | 0) * 50} width={14} height={20} fill={nuit ? (rnd(j * 9 + q) > 0.6 ? '#f3c56a' : '#2a3150') : '#7a6a62'} />)}</g>; });
  const fumee = Array.from({ length: 10 }, (_, j) => { const p = ((t * 0.05 + j / 10) % 1); return <circle key={j} cx={300 + p * 40} cy={F.y1 - 300 - p * 600} r={30 + p * 70} fill="#3a3330" opacity={0.4 * (1 - p)} />; });
  return (<g>
    <defs><linearGradient id="tCiel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={nuit ? '#0b1020' : '#c9a07a'} /><stop offset="0.55" stopColor={nuit ? '#2a3456' : '#efd0a8'} /></linearGradient></defs>
    <rect x={0} y={0} width={W} height={H} fill="url(#tCiel)" />
    <g filter="url(#flou8)">{fumee}</g>
    {ville}
    <rect x={0} y={F.y1 - 80} width={W} height={80} fill={nuit ? 'rgba(60,70,110,0.5)' : 'rgba(240,210,170,0.6)'} />
    <polygon points={pts([[N.x0, N.y1], [N.x1, N.y1], [F.x1, F.y1], [F.x0, F.y1]])} fill={nuit ? '#2b2f3a' : '#7d7670'} />
    {Array.from({ length: 8 }, (_, j) => { const A = sol(N, F, 0, (j / 8) ** 1.2), B = sol(N, F, 1, (j / 8) ** 1.2); return <line key={j} x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke="rgba(0,0,0,0.15)" strokeWidth={3} />; })}
    {/* rebord + château d'eau */}
    <polygon points={pts([[F.x0 - 10, F.y1], [F.x1 + 10, F.y1], [F.x1 + 10, F.y1 - 24], [F.x0 - 10, F.y1 - 24]])} fill="#5a544e" />
    {(() => { const pp = sol(N, F, 0.85, 0.5); const k = pp.k * 2; return <g transform={`translate(${pp.x} ${pp.y}) scale(${k})`}>
      <path d="M -80 0 L -60 -200 M 80 0 L 60 -200 M -70 -100 L 70 -100" stroke={L} strokeWidth={10} />
      <rect x={-100} y={-380} width={200} height={190} rx={20} fill="#8a5a3c" stroke={L} strokeWidth={7} />
      <path d="M -110 -380 L 0 -450 L 110 -380 Z" fill="#6b4430" stroke={L} strokeWidth={7} /></g>; })()}
    {(() => { const pp = sol(N, F, 0.12, 0.25); const k = pp.k * 2; return <g transform={`translate(${pp.x} ${pp.y}) scale(${k})`}>
      <rect x={-90} y={-160} width={180} height={160} fill="#9aa0a0" stroke={L} strokeWidth={6} /><rect x={-70} y={-140} width={140} height={20} fill="#6d7373" /><rect x={-70} y={-100} width={140} height={20} fill="#6d7373" /></g>; })()}
  </g>);
};


// vitrine : les portes vitrées d'un magasin vues de l'intérieur, la nuit ; les personnages au fond (d ≥ 0,5) sont dehors, derrière la vitre
const VitrineFond: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={0} y={0} width={W} height={H} fill="#0f1426" />
    <rect x={0} y={420} width={W} height={900} fill="#1a2340" />
    {Array.from({ length: 9 }, (_, j) => <rect key={j} x={j * 130 - 20} y={460 + rnd(j) * 200} width={90} height={700} fill="#141b33" />)}
    <circle cx={160} cy={560} r={160} fill="rgba(255,200,110,0.10)" filter="url(#flou8)" />
    <rect x={0} y={1180} width={W} height={140} fill="#232a3a" />
  </g>
);
const VitrineVerre: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <rect x={0} y={0} width={W} height={H} fill="rgba(150,190,220,0.13)" />
    {[0, 1].map((j) => <polygon key={j} points={pts([[120 + j * 470, 420], [330 + j * 470, 420], [180 + j * 470, 1320], [-30 + j * 470, 1320]])} fill="rgba(255,255,255,0.07)" />)}
    {/* cadre des portes automatiques */}
    <rect x={0} y={0} width={W} height={420} fill="#5b6270" />
    <rect x={0} y={400} width={W} height={26} fill="#3a404c" stroke={L} strokeWidth={5} />
    <rect x={526} y={420} width={28} height={900} fill="#3a404c" stroke={L} strokeWidth={5} />
    <rect x={0} y={420} width={30} height={900} fill="#3a404c" /><rect x={1050} y={420} width={30} height={900} fill="#3a404c" />
    <rect x={380} y={220} width={320} height={90} rx={10} fill="#1d1d22" stroke={L} strokeWidth={5} />
    <text x={540} y={282} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={50} fill={Math.sin(t * 6) > -0.3 ? '#e8322c' : '#5a1a18'}>{tr('FERMÉ', 'CLOSED')}</text>
    {/* sol intérieur */}
    <rect x={0} y={1320} width={W} height={600} fill="#6e6c62" />
    {Array.from({ length: 10 }, (_, j) => <line key={j} x1={540 + (j - 5) * 120} y1={1320} x2={540 + (j - 5) * 380} y2={H} stroke="rgba(30,30,25,0.3)" strokeWidth={3} />)}
    <rect x={0} y={1300} width={W} height={24} fill="#2a2e38" />
  </g>
);

// ---------- texte ----------
const Texte: React.FC<{ texte: string; t: number; y?: number; taille?: number }> = ({ texte, t, y = 900, taille = 92 }) => {
  // *mot* = jaune, !mot! = rouge, | = retour à la ligne
  const lignes = texte.split('|');
  let n = 0;
  return (
    <g>
      {lignes.map((li, j) => {
        const mots = li.trim().split(/\s+/);
        return (
          <text key={j} x={W / 2} y={y + j * taille * 1.02} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={taille}
            style={{ paintOrder: 'stroke', letterSpacing: -1 } as any} stroke="#120d0b" strokeWidth={taille * 0.13} strokeLinejoin="round">
            {(() => { let mode: string | null = null; return mots.map((m, q) => {
              const k = n++;
              const vis = t > k * 0.16;
              let w = m, col = mode;
              if (!mode && (w.startsWith('*') || w.startsWith('!')) && w.length > 1) { mode = w[0]; w = w.slice(1); col = mode; }
              const mm = w.match(/^(.*?)([*!])([.,!?…:;]*)$/);
              if (mode && mm && mm[2] === mode) { w = mm[1] + mm[3]; col = mode; mode = null; }
              const c = col === '*' ? '#f6c945' : col === '!' ? '#e8322c' : '#fbf7f0';
              return <tspan key={q} fill={c} opacity={vis ? 1 : 0}>{(q ? ' ' : '') + w.toUpperCase()}</tspan>;
            }); })()}
          </text>
        );
      })}
    </g>
  );
};

const Hud: React.FC<{ jour?: string; heure?: string; lieu?: string; part?: string; regles?: string[] }> = ({ jour, heure, lieu, part, regles }) => (
  <g>
    {jour && <g transform="translate(132 300)">
      <rect x={0} y={0} width={360} height={130} rx={18} fill="rgba(52,48,46,0.82)" stroke="rgba(255,255,255,0.08)" strokeWidth={2} />
      <text x={30} y={62} fontFamily={POLICE} fontWeight={700} fontSize={50}><tspan fill="#f6c945">{jour}</tspan><tspan fill="#fbf7f0">{'  ' + (heure || '')}</tspan></text>
      <text x={30} y={106} fontFamily={POLICE} fontWeight={600} fontSize={30} fill="#d7d0c6">{(lieu || '').toUpperCase()}</text>
    </g>}
    {part && <g transform="translate(948 300)">
      <rect x={-200} y={0} width={200} height={70} rx={35} fill="#d8443c" stroke="rgba(0,0,0,0.25)" strokeWidth={3} />
      <text x={-100} y={48} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={40} fill="#fbf7f0">{part}</text>
    </g>}
    {(regles || []).map((r, j) => <g key={j} transform={`translate(132 ${450 + j * 54})`}>
      <rect x={0} y={0} width={r.length * 17 + 40} height={44} rx={10} fill="#1d1e22" opacity={0.85} />
      <text x={20} y={31} fontFamily={POLICE} fontWeight={700} fontSize={26} fill="#f6c945">{r.toUpperCase()}</text>
    </g>)}
  </g>
);

const Choix: React.FC<{ question: string; choix: { titre: string; sous?: string }[]; t: number; cta?: string }> = ({ question, choix, t, cta }) => {
  const cols = ['#2f6fd6', '#e0a227', '#d8392e'];
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill="rgba(10,8,8,0.35)" />
      <text x={W / 2} y={1010} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={112} fill="#f6c945" stroke="#120d0b" strokeWidth={14} style={{ paintOrder: 'stroke' } as any}
        transform={`translate(${W / 2} 960) scale(${0.7 + 0.3 * ease(clamp(t / 0.3))}) translate(${-W / 2} -960)`}>{question.toUpperCase()}</text>
      {choix.slice(0, 3).map((c, j) => {
        const a = ease(clamp((t - 0.25 - j * 0.15) / 0.3));
        return (
          <g key={j} transform={`translate(${W / 2 + (1 - a) * 80} ${1060 + j * 150})`} opacity={a}>
            <rect x={-330} y={0} width={660} height={124} rx={62} fill={cols[j]} stroke="#120d0b" strokeWidth={6} />
            <rect x={-330} y={0} width={660} height={56} rx={28} fill="rgba(255,255,255,0.12)" />
            <circle cx={-262} cy={62} r={48} fill="#fbf7f0" stroke="#120d0b" strokeWidth={5} />
            <text x={-262} y={84} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={62} fill="#120d0b">{j + 1}</text>
            <text x={-190} y={c.sous ? 66 : 82} fontFamily={POLICE} fontWeight={700} fontSize={56} fill="#fbf7f0" stroke="#120d0b" strokeWidth={4} style={{ paintOrder: 'stroke' } as any}>{c.titre.toUpperCase()}</text>
            {c.sous && <text x={-190} y={104} fontFamily={POLICE} fontWeight={600} fontSize={28} fill="rgba(255,255,255,0.88)">{c.sous.toUpperCase()}</text>}
          </g>
        );
      })}
      <text x={W / 2} y={1560} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={84} stroke="#120d0b" strokeWidth={10} style={{ paintOrder: 'stroke' } as any} opacity={ease(clamp((t - 0.9) / 0.3))}>
        <tspan fill="#fbf7f0">{(cta || 'COMMENT') + ' '}</tspan><tspan fill="#f6c945">1 · 2 · 3</tspan>
      </text>
    </g>
  );
};

// ---------- plan ----------
export type Cam = { zoom?: number; zoom2?: number; x?: number; y?: number; focus?: number; tremble?: number };
export type Foule = number | { n: number; looks?: string[]; de?: number; a?: number; avance?: number };
export type PlanR = {
  foule?: Foule; dur?: number; start?: number; end?: number; n?: number; mot?: string;
  lieu: string; amb?: string; fond?: string; insert?: string;
  cam?: string | Cam; persos?: Perso[];
  texte?: string; texteY?: number | string; hud?: { jour?: string; heure?: string; lieu?: string } | null;
  part?: string; regles?: string[]; regle?: string; carton?: string; flash?: boolean;
  titre?: { haut: string; bas?: string; sous?: string }; choix?: { question: string; options: { titre: string; sous?: string }[]; cta?: string };
};

const Poussiere: React.FC<{ t: number; c: string }> = ({ t, c }) => (
  <g>{Array.from({ length: 46 }, (_, j) => { const x = (rnd(j) * W + t * (12 + rnd(j + 5) * 25)) % W; const y = (rnd(j + 9) * H + t * (20 + rnd(j + 3) * 30)) % H; const r = 2 + rnd(j + 7) * 4; return <circle key={j} cx={x} cy={y} r={r} fill={c} opacity={0.35 + 0.4 * Math.sin(t * 2 + j) ** 2} />; })}</g>
);

const PRESETS: Record<string, Cam> = {
  large: { zoom: 1, zoom2: 1.04 }, moyen: { zoom: 1.4, zoom2: 1.46 }, serre: { zoom: 2.1, zoom2: 2.2 },
  pousse: { zoom: 1, zoom2: 1.3 }, recule: { zoom: 1.3, zoom2: 1 }, tremble: { zoom: 1.08, zoom2: 1.1, tremble: 1 },
};
const camDe = (c?: string | Cam): Cam => {
  if (!c) return PRESETS.large;
  if (typeof c === 'string') { const [nom, f] = c.split(':'); return { ...(PRESETS[nom] || PRESETS.large), ...(f ? { focus: parseInt(f, 10) } : {}) }; }
  return c;
};
const BOITES: Record<string, [Box, Box]> = {
  rue: [{ x0: -360, x1: 1440, y0: -1400, y1: 2140 }, { x0: 450, x1: 630, y0: 690, y1: 900 }],
  couloir: [{ x0: -80, x1: 1160, y0: -260, y1: 2060 }, { x0: 400, x1: 680, y0: 700, y1: 1080 }],
  chambre: [{ x0: -200, x1: 1280, y0: 0, y1: 1980 }, { x0: 100, x1: 980, y0: 0, y1: 1240 }],
  magasin: [{ x0: -80, x1: 1160, y0: -260, y1: 2060 }, { x0: 410, x1: 670, y0: 720, y1: 1060 }],
  maison: [{ x0: -200, x1: 1280, y0: 0, y1: 1980 }, { x0: 100, x1: 980, y0: 0, y1: 1240 }],
  foret: [{ x0: -360, x1: 1440, y0: -1400, y1: 2140 }, { x0: 470, x1: 610, y0: 690, y1: 930 }],
  toit: [{ x0: -360, x1: 1440, y0: -1400, y1: 2140 }, { x0: 300, x1: 780, y0: 690, y1: 1080 }],
  vitrine: [{ x0: -200, x1: 1280, y0: 0, y1: 1980 }, { x0: 60, x1: 1020, y0: 0, y1: 1300 }],
};
BOITES['rue-nuit'] = BOITES.rue;
const AMB_LIEU: Record<string, string> = { rue: 'rue', 'rue-nuit': 'nuit', couloir: 'hopital', chambre: 'hopital', magasin: 'magasin', maison: 'maison', foret: 'foret', toit: 'rue', vitrine: 'nuit' };

export const geom = (plan: PlanR, t: number) => {
  const lieu = plan.lieu || 'rue';
  const dur = plan.dur ?? Math.max(0.1, (plan.end ?? 1) - (plan.start ?? 0));
  const p = clamp(t / dur);
  const cam = camDe(plan.cam);
  const [N, F] = BOITES[lieu] || BOITES.rue;
  const fl = typeof plan.foule === 'number' ? { n: plan.foule } : plan.foule;
  const foule: Perso[] = !fl ? [] : Array.from({ length: Math.min(40, fl.n) }, (_, j) => {
    const looks = fl.looks || ['zombie', 'zombie2', 'zombie3', 'zombie4'];
    const d0 = lerp(fl.de ?? 0.22, fl.a ?? 0.75, rnd(j * 7 + 1)), u0 = 0.3 + rnd(j * 3 + 2) * 0.4;
    return { look: looks[j % looks.length], u: u0, d: d0, pose: 'marche', vers: [u0 + (rnd(j) - 0.5) * 0.05, Math.max(0.02, d0 - (fl.avance ?? 0.06))] as [number, number] };
  });
  const persos = [...(plan.persos || []), ...foule].map((q, i) => {
    let u = q.u ?? 0.5, d = q.d ?? 0.1;
    if (q.vers) { u = lerp(u, q.vers[0], ease(p)); d = lerp(d, q.vers[1], ease(p)); }
    const s0 = sol(N, F, u, d);
    return { q, i, x: q.x ?? s0.x, y: q.y ?? s0.y, k: q.s ?? s0.k, d };
  });
  // caméra : zoom (zoom → zoom2 pendant le plan), centrée sur un personnage (focus) ou un point
  const z = lerp(cam.zoom || 1, cam.zoom2 ?? (cam.zoom || 1), ease(p));
  const foc = persos[cam.focus ?? 0];
  const fx = cam.x ?? (foc && !plan.insert ? foc.x : W / 2), fy = cam.y ?? (foc && !plan.insert ? foc.y - 300 * foc.k * 1.55 * (foc.q.chien ? 0.45 : 1) : H / 2);
  const m = clamp((z - 1) / 0.6);
  let Tx = lerp(fx, W / 2, m), Ty = lerp(fy, 1150, m);
  Tx = Math.min(z * fx, Math.max(W - z * (W - fx), Tx));
  Ty = Math.min(z * fy, Math.max(H - z * (H - fy), Ty));
  if (cam.tremble) { Tx += Math.sin(t * 37) * 9 * cam.tremble; Ty += Math.cos(t * 29) * 7 * cam.tremble; }
  // têtes à l'écran (pour poser le texte à côté, jamais dessus)
  const tetes = plan.insert ? [] : persos.map((q) => {
    const s = q.k * 1.55 * (q.q.chien ? 0.97 : 1), hy = q.q.chien ? q.y - 150 * s : q.y - 300 * s;
    return { x: Tx + z * (q.x - fx), y: Ty + z * (hy - fy), r: z * s * 115 };
  });
  return { lieu, p, cam, persos, z, fx, fy, Tx, Ty, tetes };
};

export const PlanRecit: React.FC<{ plan: PlanR; t: number; flou?: number }> = ({ plan, t, flou = 0 }) => {
  const { lieu, persos, z, fx, fy, Tx, Ty } = geom(plan, t);
  const amb = AMB[plan.amb || AMB_LIEU[lieu] || 'hopital'] || AMB.hopital;
  const tri = [...persos].sort((a, b) => b.d - a.d);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <radialGradient id="vign" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor="rgba(0,0,0,0)" /><stop offset="1" stopColor={`rgba(0,0,0,${amb.vignette})`} /></radialGradient>
        <filter id="flouFin"><feGaussianBlur stdDeviation={flou * 11} /></filter>
      </defs>
      <g filter={flou > 0 ? 'url(#flouFin)' : undefined}>
        <g transform={`translate(${Tx} ${Ty}) scale(${z}) translate(${-fx} ${-fy})`}>
          {plan.insert ? <Insert nom={plan.insert} t={t} /> : <>
            {lieu === 'couloir' && <Couloir t={t} fond={plan.fond} amb={amb} />}
            {lieu.startsWith('rue') && <Rue t={t} amb={amb} nuit={lieu === 'rue-nuit' || plan.amb === 'nuit'} />}
            {lieu === 'chambre' && <Chambre t={t} fond={plan.fond} amb={amb} />}
            {lieu === 'magasin' && <Magasin t={t} />}
            {lieu === 'maison' && <Maison t={t} fond={plan.fond} />}
            {lieu === 'foret' && <Foret t={t} nuit={plan.amb === 'nuit'} />}
            {lieu === 'toit' && <Toit t={t} nuit={plan.amb === 'nuit'} />}
            {lieu === 'vitrine' && <VitrineFond t={t} />}
            {tri.map(({ q, i, x, y, k, d }) => (lieu === 'vitrine' && d < 0.5) ? null : q.chien
              ? <Chien key={i} x={x} y={y} k={k} t={t} vue={q.vue} marche={q.pose === 'marche' || !!q.vers} />
              : <Personnage key={i} p={q} t={t} x={x} y={y} k={k} i={i} />)}
            {lieu === 'vitrine' && <VitrineVerre t={t} />}
            {lieu === 'vitrine' && tri.filter((o) => o.d < 0.5).map(({ q, i, x, y, k }) => q.chien
              ? <Chien key={i} x={x} y={y} k={k} t={t} vue={q.vue} marche={q.pose === 'marche' || !!q.vers} />
              : <Personnage key={i} p={q} t={t} x={x} y={y} k={k} i={i} />)}
          </>}
        </g>
        <rect x={0} y={0} width={W} height={H} fill={amb.teinte} />
        <Poussiere t={t + (plan.start || 0)} c={amb.poussiere} />
        <rect x={0} y={0} width={W} height={H} fill="url(#vign)" />
        {plan.flash && t < 0.25 && <rect x={0} y={0} width={W} height={H} fill="#fff" opacity={1 - t / 0.25} />}
      </g>
    </svg>
  );
};

// gros plans d'objets (inserts)
const Insert: React.FC<{ nom: string; t: number }> = ({ nom, t }) => {
  const [quoi, arg] = nom.split(':');
  if (quoi === 'calendrier') {
    const n = parseInt(arg || '23', 10);
    return (<g>
      <rect x={0} y={0} width={W} height={H} fill="#2c4a52" />
      <g transform="translate(540 900) scale(3.2)">
        <rect x={-80} y={-75} width={160} height={160} rx={6} fill="#f1efe9" stroke={L} strokeWidth={3} />
        <rect x={-80} y={-75} width={160} height={36} rx={6} fill="#b3231f" />
        <text x={0} y={-49} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={22} fill="#fff">{tr('MARS', 'MARCH')}</text>
        {Array.from({ length: 31 }, (_, j) => { const x = -66 + (j % 7) * 22, y = -18 + (j / 7 | 0) * 21; const barre = j + 1 < n && t > 0.15 + j * 0.035;
          return <g key={j}><text x={x} y={y} textAnchor="middle" fontFamily={POLICE} fontSize={13} fill="#555">{j + 1}</text>{barre && <path d={`M ${x - 6} ${y - 11} L ${x + 6} ${y + 2} M ${x + 6} ${y - 11} L ${x - 6} ${y + 2}`} stroke="#333" strokeWidth={1.8} />}</g>; })}
        {t > 0.15 + n * 0.035 && <circle cx={-66 + ((n - 1) % 7) * 22} cy={-18 + ((n - 1) / 7 | 0) * 21 - 4} r={10} fill="none" stroke="#b3231f" strokeWidth={2.5} />}
      </g>
    </g>);
  }
  if (quoi === 'porte') {
    return (<g>
      <rect x={0} y={0} width={W} height={H} fill="#2a4148" />
      <rect x={0} y={1500} width={W} height={420} fill="#7c9094" />
      <g transform={`translate(540 1500) translate(${Math.sin(t * 40) * (Math.sin(t * 3) > 0.3 ? 5 : 0)} 0)`}>
        <rect x={-380} y={-1050} width={760} height={1050} fill="#6d8488" stroke={L} strokeWidth={8} />
        <line x1={0} y1={-1050} x2={0} y2={0} stroke={L} strokeWidth={8} />
        <rect x={-300} y={-900} width={240} height={150} fill="#1c1c1c" /><rect x={60} y={-900} width={240} height={150} fill="#1c1c1c" />
        <text x={0} y={-800} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={130} fill="#b3201b">{(arg || 'KEEP OUT').toUpperCase()}</text>
        {[0, 1, 2, 3].map((j) => <ellipse key={j} cx={0} cy={-560 + j * 52} rx={90} ry={20} fill="none" stroke="#9aa0a0" strokeWidth={14} />)}
        <rect x={-34} y={-430} width={68} height={70} rx={8} fill="#8a6a2e" stroke={L} strokeWidth={6} />
        <path d="M -40 -700 L -40 -300 M 40 -700 L 40 -300" stroke="#c7cccc" strokeWidth={16} strokeLinecap="round" />
      </g>
    </g>);
  }
  if (quoi === 'note') {
    const lignes = (arg || '').split('/');
    return (<g>
      <rect x={0} y={0} width={W} height={H} fill="#6b4a32" />
      {Array.from({ length: 8 }, (_, j) => <line key={j} x1={0} y1={j * 260 + 60} x2={W} y2={j * 260 + 40} stroke="rgba(40,20,10,0.35)" strokeWidth={6} />)}
      <g transform="translate(540 900) rotate(-4)">
        <rect x={-380} y={-460} width={760} height={900} fill="#f6efd9" stroke={L} strokeWidth={8} />
        {Array.from({ length: 12 }, (_, j) => <line key={j} x1={-340} y1={-340 + j * 66} x2={340} y2={-340 + j * 66} stroke="#c9d6e6" strokeWidth={3} />)}
        {lignes.map((li, j) => <text key={j} x={0} y={-200 + j * 120} textAnchor="middle" fontFamily="'Permanent Marker','Marker Felt','Chalkboard SE',cursive" fontSize={84} fill="#1d2a6a" opacity={clamp((t - j * 0.5) / 0.4)}>{li}</text>)}
        <rect x={-120} y={-500} width={240} height={70} fill="rgba(240,230,170,0.75)" transform="rotate(3)" />
      </g>
    </g>);
  }
  if (quoi === 'cles') {
    const sw = Math.sin(t * 3) * 6;
    return (<g>
      <rect x={0} y={0} width={W} height={H} fill="#2b2f36" />
      <rect x={0} y={1200} width={W} height={720} fill="#3a3f47" />
      <g transform={`translate(540 760) rotate(${sw})`}>
        <circle cx={0} cy={0} r={90} fill="none" stroke="#c9c9c9" strokeWidth={22} />
        <g transform="rotate(20)"><rect x={-26} y={80} width={52} height={330} rx={10} fill="#d9b44a" stroke={L} strokeWidth={7} /><rect x={-26} y={330} width={80} height={26} fill="#d9b44a" stroke={L} strokeWidth={6} /><rect x={-26} y={380} width={60} height={26} fill="#d9b44a" stroke={L} strokeWidth={6} /></g>
        <g transform="rotate(-25)"><rect x={-22} y={80} width={44} height={260} rx={10} fill="#bfc5cc" stroke={L} strokeWidth={7} /><rect x={-22} y={280} width={66} height={22} fill="#bfc5cc" stroke={L} strokeWidth={6} /></g>
        <rect x={-110} y={60} width={120} height={190} rx={26} fill="#1f1f24" stroke={L} strokeWidth={7} transform="rotate(-60)" />
      </g>
    </g>);
  }
  if (quoi === 'radio') {
    const on = Math.sin(t * 8) > 0;
    return (<g>
      <rect x={0} y={0} width={W} height={H} fill="#3b342c" />
      <g transform="translate(540 950)">
        <line x1={260} y1={-300} x2={420} y2={-760} stroke="#888" strokeWidth={14} />
        <rect x={-420} y={-320} width={840} height={560} rx={50} fill="#7a3b2a" stroke={L} strokeWidth={10} />
        <rect x={-360} y={-260} width={420} height={440} rx={30} fill="#3a2a22" />
        {Array.from({ length: 9 }, (_, j) => <line key={j} x1={-340} y1={-220 + j * 46} x2={40} y2={-220 + j * 46} stroke="#5a463a" strokeWidth={14} />)}
        <rect x={120} y={-250} width={240} height={110} rx={10} fill={on ? '#c8f07a' : '#9cc060'} stroke={L} strokeWidth={6} />
        <line x1={160 + (t * 40) % 160} y1={-240} x2={160 + (t * 40) % 160} y2={-150} stroke="#c0392b" strokeWidth={6} />
        <circle cx={170} cy={40} r={60} fill="#d9c9a0" stroke={L} strokeWidth={7} /><circle cx={310} cy={40} r={44} fill="#d9c9a0" stroke={L} strokeWidth={7} />
      </g>
      {[1, 2, 3].map((j) => <path key={j} d={`M ${120 - j * 40} ${400 - j * 30} q ${-50} ${80} 0 ${160}`} stroke="#f6c945" strokeWidth={10} fill="none" opacity={on ? 0.9 - j * 0.2 : 0.2} />)}
    </g>);
  }
  if (quoi === 'telephone') {
    // « telephone:Inconnu|Appel entrant » ; « telephone:Maman|Tu rentres quand ? » ; « telephone:12 appels manqués »
    const [nomT, sousT] = (arg || tr('Inconnu|Appel entrant', 'Unknown|Incoming call')).split('|');
    const vib = Math.sin(t * 3) > 0.2 ? Math.sin(t * 55) * 7 : 0;
    return (<g>
      <rect x={0} y={0} width={W} height={H} fill="#24303a" />
      <rect x={0} y={1380} width={W} height={540} fill="#3b2f27" />
      {Array.from({ length: 5 }, (_, j) => <line key={j} x1={0} y1={1420 + j * 110} x2={W} y2={1400 + j * 110} stroke="rgba(0,0,0,0.25)" strokeWidth={5} />)}
      <g transform={`translate(${540 + vib} 860) rotate(${vib * 0.4})`}>
        {vib !== 0 && [-1, 1].map((sd) => <path key={sd} d={`M ${sd * 330} -200 q ${sd * 30} 60 0 120 M ${sd * 370} -240 q ${sd * 40} 100 0 200`} stroke="#f6c945" strokeWidth={10} fill="none" strokeLinecap="round" />)}
        <rect x={-250} y={-500} width={500} height={1000} rx={70} fill="#15181c" stroke={L} strokeWidth={10} />
        <rect x={-222} y={-462} width={444} height={924} rx={50} fill="#1d3b55" />
        <rect x={-60} y={-452} width={120} height={26} rx={13} fill="#15181c" />
        <circle cx={0} cy={-220} r={92} fill="#8fa3b5" stroke={L} strokeWidth={6} />
        <circle cx={0} cy={-248} r={36} fill="#cfd9e2" /><path d="M -62 -160 q 62 -80 124 0" fill="#cfd9e2" />
        <text x={0} y={-50} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={nomT.length > 12 ? 52 : 70} fill="#fff">{nomT}</text>
        {sousT && <text x={0} y={20} textAnchor="middle" fontFamily={POLICE} fontSize={40} fill="#b8cadb">{sousT}</text>}
        <circle cx={-110} cy={330} r={54} fill="#e8322c" /><circle cx={110} cy={330} r={54} fill="#2fb34a" opacity={0.75 + 0.25 * Math.sin(t * 8)} />
        <path d="M -136 338 q 26 -22 52 0" stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" />
        <path d="M 86 312 q 24 -10 48 0 q -4 30 -24 40 q -20 -10 -24 -40 Z" fill="#fff" />
      </g>
    </g>);
  }
  if (quoi === 'chaussures') {
    // « chaussures » : la paire posée devant la porte ; « chaussures:vide » : la place est vide, juste la trace
    const vide = arg === 'vide';
    return (<g>
      <rect x={0} y={0} width={W} height={H} fill="#5b4636" />
      <rect x={140} y={0} width={800} height={1180} fill="#6f5442" stroke={L} strokeWidth={8} />
      <rect x={200} y={60} width={300} height={500} fill="#7b5e4a" stroke={L} strokeWidth={5} /><rect x={580} y={60} width={300} height={500} fill="#7b5e4a" stroke={L} strokeWidth={5} />
      <circle cx={830} cy={680} r={22} fill="#c9a24a" stroke={L} strokeWidth={5} />
      <rect x={0} y={1180} width={W} height={740} fill="#8a7564" />
      <rect x={180} y={1280} width={720} height={330} rx={24} fill="#4e6b5a" stroke={L} strokeWidth={6} />
      {vide ? [-1, 1].map((sd) => <ellipse key={sd} cx={540 + sd * 150} cy={1450} rx={130} ry={46} fill="rgba(30,40,34,0.55)" />)
        : [-1, 1].map((sd) => (<g key={sd} transform={`translate(${540 + sd * 150} 1430) scale(${sd === -1 ? -1 : 1} 1)`}>
          <path d="M -140 40 Q -150 -40 -60 -60 L 10 -110 Q 60 -120 80 -70 L 140 -20 Q 160 30 120 46 Z" fill="#e8e4dc" stroke={L} strokeWidth={7} />
          <path d="M -150 30 L 130 30 Q 150 34 140 54 L -146 54 Z" fill="#c0392b" stroke={L} strokeWidth={6} />
          {[0, 1, 2].map((j) => <line key={j} x1={-10 + j * 26} y1={-86 + j * 14} x2={30 + j * 26} y2={-70 + j * 14} stroke={L} strokeWidth={5} />)}
        </g>))}
    </g>);
  }
  if (quoi === 'poignee') {
    // la poignée qu'on actionne… et la porte qui ne s'ouvre pas
    const k = Math.sin(t * 7);
    const bas = k > 0 ? k * 28 : 0;
    return (<g>
      <rect x={0} y={0} width={W} height={H} fill="#6e5240" />
      {Array.from({ length: 6 }, (_, j) => <line key={j} x1={j * 190 + 40} y1={0} x2={j * 190 + 60} y2={H} stroke="rgba(40,22,10,0.25)" strokeWidth={8} />)}
      <g transform={`translate(${k > 0.6 ? Math.sin(t * 60) * 4 : 0} 0)`}>
        <rect x={420} y={760} width={240} height={560} rx={40} fill="#b9a46a" stroke={L} strokeWidth={8} />
        <circle cx={540} cy={1180} r={34} fill="#2a2418" /><rect x={530} y={1180} width={20} height={70} fill="#2a2418" />
        <g transform={`rotate(${bas} 540 900)`}>
          <circle cx={540} cy={900} r={58} fill="#d8c27e" stroke={L} strokeWidth={8} />
          <rect x={540} y={872} width={330} height={60} rx={30} fill="#d8c27e" stroke={L} strokeWidth={8} />
        </g>
      </g>
      {k > 0.6 && <text x={250} y={600} fontFamily={POLICE} fontWeight={700} fontSize={90} fill="#f6c945" transform="rotate(-10 250 600)">{tr('CLAC', 'CLACK')}</text>}
    </g>);
  }
  if (quoi === 'feuille') {
    // feuille imprimée (affiche, consigne, lettre tapée) : « feuille:RÈGLES/1. Ne réponds pas »
    const lignes = (arg || '').split('/');
    return (<g>
      <rect x={0} y={0} width={W} height={H} fill="#3d4650" />
      <g transform={`translate(540 ${900 - 30 * clamp(1 - t / 0.5)}) rotate(2)`}>
        <rect x={-360} y={-500} width={720} height={1000} fill="#fbfaf6" stroke={L} strokeWidth={7} />
        <rect x={-360} y={-500} width={720} height={1000} fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth={30} />
        {lignes.map((li, j) => <text key={j} x={-300} y={-360 + j * 110} fontFamily={POLICE} fontWeight={j === 0 ? 700 : 400} fontSize={j === 0 ? 78 : 60} fill="#1b1b1b" opacity={clamp((t - j * 0.35) / 0.3)}>{li}</text>)}
        <circle cx={0} cy={-470} r={14} fill="#c0392b" stroke={L} strokeWidth={4} />
      </g>
    </g>);
  }
  if (quoi === 'lampe') {
    // lampe torche allumée dans le noir
    const fl = 0.85 + 0.15 * Math.sin(t * 23) * Math.sin(t * 7);
    return (<g>
      <rect x={0} y={0} width={W} height={H} fill="#0c0f14" />
      <defs><radialGradient id="faisceau" cx="0.5" cy="0.1" r="0.9"><stop offset="0" stopColor="#fff6c8" stopOpacity={0.85 * fl} /><stop offset="1" stopColor="#fff6c8" stopOpacity={0} /></radialGradient></defs>
      <path d="M 470 1500 L 130 300 L 950 300 L 610 1500 Z" fill="url(#faisceau)" />
      <g transform="translate(540 1600)">
        <rect x={-70} y={-120} width={140} height={300} rx={20} fill="#2b2f36" stroke={L} strokeWidth={8} />
        <rect x={-95} y={-170} width={190} height={70} rx={16} fill="#3a3f47" stroke={L} strokeWidth={8} />
        <ellipse cx={0} cy={-170} rx={88} ry={18} fill="#fff6c8" opacity={fl} />
      </g>
    </g>);
  }
  return <rect x={0} y={0} width={W} height={H} fill="#222" />;
};

// ---------- le texte au centre, mot à mot ----------
export type Mot = { w: string; start: number; end: number; c?: string };
const longueur = (c: Mot[]) => c.reduce((a, m) => a + m.w.length + 1, 0);
const couper = (c: Mot[]): Mot[][] => {
  // une phrase trop longue se coupe en deux morceaux équilibrés, de préférence après une virgule
  if (longueur(c) <= 34 || c.length < 4) return [c];
  let best = 1, score = 1e9;
  for (let k = 2; k <= c.length - 2; k++) {
    const a = longueur(c.slice(0, k)), b = longueur(c.slice(k));
    const sc = Math.abs(a - b) - (/[,;:]$/.test(c[k - 1].w) ? 14 : 0);
    if (sc < score) { score = sc; best = k; }
  }
  return [...couper(c.slice(0, best)), ...couper(c.slice(best))];
};
const cartons = (mots: Mot[]) => {
  const out: Mot[][] = []; let cur: Mot[] = [];
  for (const m of mots) {
    cur.push(m);
    if (/[.!?…]["”»]?$/.test(m.w)) { out.push(...couper(cur)); cur = []; }
  }
  if (cur.length) out.push(...couper(cur));
  return out;
};
const lignesDe = (c: Mot[], max = 17) => {
  const out: Mot[][] = []; let cur: Mot[] = [], len = 0;
  for (const m of c) { if (cur.length && len + m.w.length > max) { out.push(cur); cur = []; len = 0; } cur.push(m); len += m.w.length + 1; }
  if (cur.length) out.push(cur);
  return out;
};
const TexteMots: React.FC<{ mots: Mot[]; T: number; y: number; taille?: number }> = ({ mots, T, y, taille = 94 }) => {
  const cs = cartons(mots);
  let c: Mot[] | null = null;
  for (let k = 0; k < cs.length; k++) {
    const deb = cs[k][0].start - 0.05, fin = Math.min(k + 1 < cs.length ? cs[k + 1][0].start - 0.05 : 1e9, cs[k][cs[k].length - 1].end + 0.9);
    if (T >= deb && T < fin) { c = cs[k]; break; }
  }
  if (!c) return null;
  const ls = lignesDe(c);
  const y0 = y - (ls.length - 1) * taille * 0.5;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
      {ls.map((li, j) => (
        <text key={j} x={W / 2} y={y0 + j * taille * 1.0} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={taille}
          style={{ paintOrder: 'stroke' } as any} stroke="#120d0b" strokeWidth={taille * 0.13} strokeLinejoin="round">
          {li.map((m, q) => (
            <tspan key={q} fill={m.c === 'rouge' ? '#e8322c' : m.c === 'jaune' ? '#f6c945' : '#fbf7f0'} opacity={T >= m.start - 0.03 ? 1 : 0}>
              {(q ? ' ' : '') + m.w.replace(/[«»"“”]/g, '').toUpperCase()}
            </tspan>
          ))}
        </text>
      ))}
    </svg>
  );
};

const TexteY = (v?: number | string) => typeof v === 'number' ? v : v === 'haut' ? 680 : v === 'bas' ? 1330 : 860;
// sans consigne, le texte se pose là où il ne cache aucune tête
const texteAuto = (plan: PlanR, t: number) => {
  if (plan.texteY != null) return TexteY(plan.texteY);
  if (plan.insert) return plan.insert.startsWith('calendrier') ? 1440 : 1660;
  const tetes = geom(plan, t).tetes.filter((h) => h.x > -100 && h.x < W + 100 && h.y > 0 && h.y < H);
  const marge = (y: number) => Math.min(1e4, ...tetes.map((h) => Math.abs(h.y - y) - h.r - 110));
  if (marge(860) > 0) return 860;
  return [680, 1330, 860].reduce((a, b) => (marge(b) > marge(a) ? b : a), 680);
};

const Calques: React.FC<{ hud?: PlanR['hud']; part?: string; regles: string[]; regleGrande?: string; carton?: string; titre?: PlanR['titre'] }> = ({ hud, part, regles, regleGrande, carton, titre }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
    {hud && !carton && <Hud jour={hud.jour} heure={hud.heure} lieu={hud.lieu} part={part} regles={regles} />}
    {carton && <g>
      <rect x={W / 2 - carton.length * 11 - 30} y={300} width={carton.length * 22 + 60} height={66} rx={10} fill="rgba(25,25,28,0.85)" />
      <text x={W / 2} y={346} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={38} fill="#fbf7f0">{carton.toUpperCase()}</text>
    </g>}
    {regleGrande && <g>
      <rect x={W / 2 - regleGrande.length * 15 - 40} y={1010} width={regleGrande.length * 30 + 80} height={100} rx={16} fill="#1d1e22" opacity={0.92} />
      <text x={W / 2} y={1078} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={52} fill="#f6c945">{regleGrande.toUpperCase()}</text>
    </g>}
    {titre && <g>
      <text x={W / 2} y={330} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={98} fill="#fbf7f0" stroke="#120d0b" strokeWidth={12} style={{ paintOrder: 'stroke' } as any}>{titre.haut.toUpperCase()}</text>
      {titre.bas && <text x={W / 2} y={438} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={112} fill="#f6c945" stroke="#120d0b" strokeWidth={13} style={{ paintOrder: 'stroke' } as any}>{titre.bas.toUpperCase()}</text>}
      {titre.sous && <text x={W / 2} y={500} textAnchor="middle" fontFamily={POLICE} fontWeight={600} fontSize={40} fill="#fbf7f0" stroke="#120d0b" strokeWidth={6} style={{ paintOrder: 'stroke' } as any}>{titre.sous.toUpperCase()}</text>}
    </g>}
  </svg>
);

// ---------- la vidéo complète, calée sur la voix (engine.py) ----------
export type RecitProps = { plans2d: PlanR[]; mots?: Mot[]; titre?: PlanR['titre']; titreFin?: number; part?: string;
  choix?: PlanR['choix']; choixDebut?: number; etiquettes?: boolean; lang?: string };

export const RecitFilm: React.FC<RecitProps> = ({ plans2d, mots = [], titre, titreFin = 0, part, choix, choixDebut, etiquettes, lang }) => {
  LANG = lang || 'fr';
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const T = f / fps;
  let i = plans2d.length - 1;
  for (let k = 0; k < plans2d.length; k++) if (T < (plans2d[k].end ?? 1e9)) { i = k; break; }
  const plan = plans2d[i];
  const t = T - (plan.start || 0);
  const fin = choix && choixDebut != null && T >= choixDebut;
  const tf = fin ? T - choixDebut! : 0;
  const regles = plans2d.slice(0, i).map((q) => q.regle).filter(Boolean) as string[];
  const avecTitre = titre && T < titreFin;
  const carton = plan.carton && t < 1.6 ? plan.carton : undefined;
  return (
    <AbsoluteFill style={{ background: '#111' }}>
      <PlanRecit plan={plan} t={t} flou={fin ? ease(clamp(tf / 0.4)) : 0} />
      {!fin && <Calques hud={avecTitre ? null : plan.hud} part={part} regles={regles} regleGrande={plan.regle} carton={carton} titre={avecTitre ? titre : undefined} />}
      {!fin && mots.length > 0 && <TexteMots mots={mots.filter((m) => !choixDebut || m.start < choixDebut)} T={T} y={avecTitre ? 860 : texteAuto(plan, t)} />}
      {fin && <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}><Choix question={choix!.question} choix={choix!.options} t={tf} cta={choix!.cta} /></svg>}
      {etiquettes && <div style={{ position: 'absolute', left: 20, bottom: 20, background: 'rgba(0,0,0,0.75)', color: '#fff', fontFamily: 'Arial', fontSize: 38, padding: '6px 14px', borderRadius: 8 }}>{plan.n ?? i + 1} · {plan.mot || ''}</div>}
    </AbsoluteFill>
  );
};

// banc d'essai : plans avec une durée et un texte fixe
export const Recit: React.FC<{ plans: PlanR[] }> = ({ plans }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  let t = f / fps, i = 0;
  while (i < plans.length - 1 && t >= (plans[i].dur || 2)) { t -= plans[i].dur || 2; i++; }
  const plan = plans[i];
  if (!plan) return null;
  return (
    <AbsoluteFill style={{ background: '#111' }}>
      <PlanRecit plan={plan} t={t} flou={plan.choix ? ease(clamp(t / 0.4)) : 0} />
      {!plan.choix && <Calques hud={plan.hud} part={plan.part} regles={plan.regles || []} carton={plan.carton && t < 1.6 ? plan.carton : undefined} titre={plan.titre} />}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
        {plan.texte && !plan.choix && <Texte texte={plan.texte} t={t} y={TexteY(plan.texteY)} />}
        {plan.choix && <Choix question={plan.choix.question} choix={plan.choix.options} t={t} cta={plan.choix.cta} />}
      </svg>
    </AbsoluteFill>
  );
};
export const dureeRecit = (plans: PlanR[]) => plans.reduce((a, p) => a + (p.dur || 2), 0) || 2;
