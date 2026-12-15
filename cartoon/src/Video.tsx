import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate } from 'remotion';
import { Bg } from './Bg';
import { Char, LOOKS, Face } from './Char';
import { Item } from './Items';
import { ensureWebFonts } from './Fonts';
import { RichCtx } from './Rich';
import { StyleCtx, StyleDefs, StyleFrame, StylePaper, styleOf } from './Styles';
import { World3D, ORBS, Actor, Orb3 } from './World3D';
import { Scene3D, Plan3D, Decor, Objet } from './Roblox3D';
import { RecitFilm, PlanR, Mot } from './Recit2D';

// Une scène = un décor, des personnages, des objets. Tout ce qui bouge est accroché
// à un MOT prononcé ("on": "urine"), jamais à un temps tapé à la main.
type Word = { w: string; start: number; end: number };
type Cast = { look: string; x: number; y?: number; scale?: number; face?: Face; flip?: boolean; seated?: boolean; lying?: boolean; armUp?: boolean; lookDir?: number; on?: string; off?: string; faces?: { on: string; face: Face }[]; from?: 'left' | 'right';
  tag?: string; tags?: { on: string; text: string }[] };   // compteur au-dessus de la tête : "38|+1", qui change sur un mot
type Thing = { type: string; x: number; y: number; scale?: number; on?: string; off?: string; text?: string; anim?: 'pop' | 'drop' | 'roll' | 'grow' | 'shake' | 'fly' | 'drift'; rot?: number };
type Title = { text: string; on?: string; y?: number; color?: string };
export type Scene = { start: number; end: number; words: Word[]; shot: { bg: string; cast?: Cast[]; items?: Thing[]; titles?: Title[]; zoom?: number } };
// Roblox « plans mis en scène » : le moteur (engine.py) a déjà calé chaque plan sur son mot (start, end, en secondes de la voix).
export type PlanMonte = Plan3D & { start: number; end: number; n?: number; mot?: string };
export type Props = { fps: number; width: number; height: number; duration: number; scenes: Scene[]; webfonts?: boolean; look?: string;
  plans3d?: PlanMonte[]; decors?: Record<string, Decor>; modeles?: Record<string, Objet>; leger?: boolean; etiquettes?: boolean;
  plans2d?: PlanR[]; mots?: Mot[]; titre?: PlanR['titre']; titreFin?: number; part?: string; choix?: PlanR['choix']; choixDebut?: number };

// Rendu « ciné » : même dessin, mais étalonné et éclairé comme un plan de film
// (profondeur de champ sur le décor, lumière chaude, vignettage, grain, titres sobres).
const CineDefs: React.FC<{ seed: number }> = ({ seed }) => (
  <defs>
    <filter id="dof" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="2.4" /></filter>
    <filter id="grade" colorInterpolationFilters="sRGB">
      <feColorMatrix type="saturate" values="0.92" />
      <feComponentTransfer>
        <feFuncR type="linear" slope="1.16" intercept="-0.07" />
        <feFuncG type="linear" slope="1.12" intercept="-0.075" />
        <feFuncB type="linear" slope="1.1" intercept="-0.06" />
      </feComponentTransfer>
    </filter>
    <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
    <filter id="glow" x="-20%" y="-50%" width="140%" height="200%">
      <feGaussianBlur in="SourceAlpha" stdDeviation="10" result="b" />
      <feFlood floodColor="#000" floodOpacity="0.55" /><feComposite in2="b" operator="in" result="s" />
      <feMerge><feMergeNode in="s" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
    <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={seed} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
    <linearGradient id="rLimb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0.16" /><stop offset="0.45" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.3" /></linearGradient>
    <linearGradient id="rBody" x1="0" y1="0" x2="1" y2="0.25"><stop offset="0" stopColor="#fff" stopOpacity="0.1" /><stop offset="0.5" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.34" /></linearGradient>
    <radialGradient id="rHead" cx="0.36" cy="0.3" r="0.78"><stop offset="0" stopColor="#fff" stopOpacity="0.3" /><stop offset="0.45" stopColor="#fff" stopOpacity="0" /><stop offset="0.8" stopColor="#000" stopOpacity="0.08" /><stop offset="1" stopColor="#000" stopOpacity="0.26" /></radialGradient>
    <linearGradient id="rWall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0.1" /><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.32" /></linearGradient>
    <linearGradient id="rGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.55" /><stop offset="0.35" stopColor="#fff" stopOpacity="0.05" /><stop offset="0.5" stopColor="#fff" stopOpacity="0.3" /><stop offset="0.62" stopColor="#fff" stopOpacity="0" /></linearGradient>
    <linearGradient id="rGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0.05" /><stop offset="1" stopColor="#000" stopOpacity="0.45" /></linearGradient>
    <linearGradient id="rRoom" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0.3" /><stop offset="0.35" stopColor="#000" stopOpacity="0" /><stop offset="0.78" stopColor="#000" stopOpacity="0.1" /></linearGradient>
    <radialGradient id="rFoliage" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#e9ff9a" stopOpacity="0.4" /><stop offset="0.5" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#0b2a10" stopOpacity="0.4" /></radialGradient>
    <radialGradient id="rGlow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffd98a" stopOpacity="0.75" /><stop offset="0.4" stopColor="#ffb04d" stopOpacity="0.25" /><stop offset="1" stopColor="#ffb04d" stopOpacity="0" /></radialGradient>
    <radialGradient id="rMoon" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#dfe8ff" stopOpacity="0.55" /><stop offset="0.45" stopColor="#9fb4ff" stopOpacity="0.15" /><stop offset="1" stopColor="#9fb4ff" stopOpacity="0" /></radialGradient>
    <linearGradient id="rBeam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#cfdcff" stopOpacity="0.22" /><stop offset="1" stopColor="#cfdcff" stopOpacity="0" /></linearGradient>
    <filter id="bloom" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feColorMatrix type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 1 0" result="lum" />
      <feComponentTransfer in="lum" result="hi"><feFuncR type="linear" slope="4" intercept="-2.9" /><feFuncG type="linear" slope="4" intercept="-2.9" /><feFuncB type="linear" slope="4" intercept="-2.9" /></feComponentTransfer>
      <feComposite in="SourceGraphic" in2="hi" operator="arithmetic" k1="1" k2="0" k3="0" k4="0" result="bright" />
      <feGaussianBlur in="bright" stdDeviation="22" result="b" />
      <feComposite in="SourceGraphic" in2="b" operator="arithmetic" k1="0" k2="1" k3="0.6" k4="0" />
    </filter>
    <radialGradient id="key" cx="0.78" cy="0.12" r="0.75"><stop offset="0" stopColor="#ffc27a" stopOpacity="0.32" /><stop offset="0.45" stopColor="#ff9a4d" stopOpacity="0.08" /><stop offset="1" stopColor="#ff9a4d" stopOpacity="0" /></radialGradient>
    <radialGradient id="vig" cx="0.5" cy="0.47" r="0.72"><stop offset="0.62" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.62" /></radialGradient>
    <linearGradient id="cool" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b2a4a" stopOpacity="0.06" /><stop offset="0.6" stopColor="#1b2a4a" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.4" /></linearGradient>
  </defs>
);

// Décors de nuit : seuls eux reçoivent le halo des lumières (fenêtres, lampes, étoiles).
const NIGHT = new Set(['bedroom', 'citynight', 'space', 'islandnight', 'night', 'hold', 'tavern']);

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');

// Instant (en secondes) où un mot de la scène est prononcé. "mot#2" = sa deuxième occurrence.
const cue = (sc: Scene, key?: string, end = false): number | null => {
  if (!key) return null;
  if (key === '@start') return sc.start;
  const [k, nth] = key.split('#');
  const want = norm(k);
  let seen = 0;
  for (const w of sc.words) {
    const n = norm(w.w);
    // « l'urine », « dis-le » : on regarde aussi chaque morceau du mot
    const parts = w.w.split(/['\u2019-]/).map(norm);
    if (n === want || parts.includes(want) || (want.length >= 4 && (n.startsWith(want) || parts.some((p) => p.startsWith(want))))) {
      seen += 1;
      if (seen === (nth ? parseInt(nth, 10) : 1)) return end ? w.end : w.start;
    }
  }
  return sc.start;
};

// Roblox : un plan = un lieu meublé, des personnages qui jouent, une caméra placée. Les sous-titres sont posés ensuite par le moteur.
const Plans3D: React.FC<Props> = ({ plans3d = [], decors, modeles, leger, etiquettes }) => {
  const { fps, width, height } = useVideoConfig();
  const T = useCurrentFrame() / fps;
  let p = plans3d[plans3d.length - 1];
  for (const q of plans3d) if (T < q.end) { p = q; break; }
  const d = Math.max(0.1, p.end - p.start), tl = Math.max(0, T - p.start);
  const police = '"Archivo Black", "Arial Black", sans-serif';
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Scene3D plan={p} decors={decors} modeles={modeles} leger={leger} t={T} av={Math.min(1, tl / d)} width={width} height={height} />
      {p.flash && tl < 0.2 && <AbsoluteFill style={{ background: p.flash === 'rouge' ? '#ff2a2a' : p.flash, opacity: 0.42 * (1 - tl / 0.2) }} />}
      {p.impact && <div style={{ position: 'absolute', left: 0, right: 0, top: 1480, textAlign: 'center', fontFamily: police, fontWeight: 900, fontSize: Math.min(132, 1500 / Math.max(6, p.impact.length)), color: '#ff3b30',
        WebkitTextStroke: '26px #ffffff', paintOrder: 'stroke fill', letterSpacing: -3, transform: `rotate(-8deg) scale(${tl < 0.12 ? 0.6 + (tl / 0.12) * 0.55 : 1.15 - Math.min(0.15, (tl - 0.12) * 1.5) + Math.sin(tl * 40) * 0.012})`, filter: 'drop-shadow(0 8px 0 #16161c)' }}>{p.impact}</div>}
      {/* images de contrôle : le numéro du plan et le mot sur lequel il commence */}
      {etiquettes && <div style={{ position: 'absolute', left: 24, top: 24, padding: '10px 26px', borderRadius: 18, background: 'rgba(0,0,0,0.78)', color: '#fff', fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 700, fontSize: 64 }}>{`${p.n ?? ''} · ${p.mot ?? ''}`}</div>}
    </AbsoluteFill>
  );
};

export const Video: React.FC<Props> = (props) => (props.plans2d && props.plans2d.length ? <RecitFilm {...(props as any)} />
  : props.plans3d && props.plans3d.length ? <Plans3D {...props} /> : <Dessin {...props} />);

const Dessin: React.FC<Props> = ({ scenes, webfonts, look }) => {
  const st = styleOf(look);
  const cine = st.rich;
  const stick = st.char === 'stick';
  ensureWebFonts(webfonts || cine);
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const T = frame / fps;
  let sc = scenes[scenes.length - 1];
  for (const s of scenes) if (T >= s.start && T < s.end) { sc = s; break; }
  const t = T - sc.start;
  const dur = Math.max(sc.end - sc.start, 0.1);
  const pop = (at: number | null) => (at === null ? 1 : spring({ frame: (T - at) * fps, fps, config: { damping: 11, stiffness: 190, mass: 0.6 } }));
  const zoom = interpolate(t, [0, dur], [1, sc.shot.zoom ?? 1.05]);
  const enter = interpolate(t, [0, 0.18], [1.06, 1], { extrapolateRight: 'clamp' });
  const three = st.three;
  // Styles 3D (Roblox, Lego) : les personnages et les astres passent dans le monde 3D.
  const actors: Actor[] = [];
  const orbs: Orb3[] = [];
  if (three) {
    for (const c of sc.shot.cast || []) {
      const at = cue(sc, c.on), off = cue(sc, c.off);
      if ((at !== null && T < at) || (off !== null && c.off && T >= off)) continue;
      let face: Face = c.face || 'neutral';
      for (const f of c.faces || []) { const ft = cue(sc, f.on); if (ft !== null && T >= ft) face = f.face; }
      let tag = c.tag;
      for (const g of c.tags || []) { const gt = cue(sc, g.on); if (gt !== null && T >= gt) tag = g.text; }
      const k = pop(c.on ? at : null);
      actors.push({ ...c, face, tag, k: c.from ? 1 : k, slide: c.from ? (1 - k) * (c.from === 'left' ? -3 : 3) : 0 });
    }
    for (const it of sc.shot.items || []) {
      if (!ORBS[it.type]) continue;
      const at = cue(sc, it.on), off = cue(sc, it.off);
      if ((at !== null && T < at) || (off !== null && it.off && T >= off)) continue;
      orbs.push({ type: it.type, x: it.x, y: it.y, scale: it.scale, k: pop(it.on ? at : null) });
    }
  }

  return (
    <AbsoluteFill style={{ backgroundColor: st.paper || '#111' }}>
      <StyleCtx.Provider value={st}>
      {three && <AbsoluteFill><World3D kind={three} bg={sc.shot.bg} T={T} t={t} dur={dur} zoom={sc.shot.zoom ?? 1.05} actors={actors} orbs={orbs} width={width} height={height} words={sc.words} debut={sc.start} /></AbsoluteFill>}
      <svg width={width} height={height} viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
        {cine && <CineDefs seed={frame % 12} />}
        <StyleDefs seed={frame % 7} />
        <StylePaper st={st} />
        <RichCtx.Provider value={cine}>
        <g filter={!stick ? st.sceneFilter : undefined}>
        <g filter={cine && NIGHT.has(sc.shot.bg) ? 'url(#bloom)' : undefined}>
        <g filter={cine ? 'url(#grade)' : undefined}>
        <g transform={three ? '' : `translate(${540 + (cine ? Math.sin(T * 0.35) * 14 : 0)} 1100) scale(${zoom * enter * (cine ? 1.04 : 1)}) translate(-540 -1100)`}>
          {!three && <g filter={stick ? st.sceneFilter : undefined}><g filter={cine ? 'url(#dof)' : undefined}><Bg id={sc.shot.bg} t={T} /></g></g>}
          {cine && (sc.shot.cast || []).map((c, i) => (
            <ellipse key={`sh${i}`} cx={c.x} cy={(c.y ?? 1560) + 8} rx={150 * (c.scale ?? 1.25) / 1.25} ry={26} fill="#000" opacity={0.42} filter="url(#soft)" />
          ))}
          {!three && (sc.shot.cast || []).map((c, i) => {
            const at = cue(sc, c.on);
            const off = cue(sc, c.off);
            if ((at !== null && T < at) || (off !== null && c.off && T >= off)) return null;
            let face: Face = c.face || 'neutral';
            for (const f of c.faces || []) { const ft = cue(sc, f.on); if (ft !== null && T >= ft) face = f.face; }
            const k = pop(c.on ? at : null);
            const slide = c.from ? (1 - k) * (c.from === 'left' ? -500 : 500) : 0;
            const sY = c.from ? 1 : 0.6 + 0.4 * k;
            return (
              <g key={i} transform={`translate(${slide} ${(c.y ?? 1560) * (1 - sY)}) scale(1 ${sY})`}>
                <Char x={c.x} y={c.y ?? 1560} scale={(c.scale ?? 1.25) * 1.12} look={LOOKS[c.look] || LOOKS.citizen} face={face} t={t} flip={c.flip} seated={c.seated} lying={c.lying} armUp={c.armUp} lookDir={c.lookDir ?? 0} seed={i * 1.3} />
              </g>
            );
          })}
          <g filter={stick ? st.sceneFilter : undefined}>
          {(sc.shot.items || []).map((it, i) => {
            if (three && ORBS[it.type]) return null;
            const at = cue(sc, it.on);
            const off = cue(sc, it.off);
            if ((at !== null && T < at) || (off !== null && it.off && T >= off)) return null;
            if (it.type === 'pouf' && !it.off && T - (at ?? sc.start) > 0.9) return null;
            const k = pop(it.on ? at : null);
            const since = at === null ? t : T - at;
            let dx = 0, dy = 0, s = k;
            if (it.anim === 'drop') { dy = (1 - Math.min(1, since / 0.45)) * -900; s = 1; }
            if (it.anim === 'roll') { dx = interpolate(since, [0, 3.2], [-900, 900], { extrapolateRight: 'clamp' }); s = 1; }
            if (it.anim === 'grow') { s = interpolate(since, [0, 2.2], [0.3, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }); }
            if (it.anim === 'shake') { dx = Math.sin(T * 70) * 9; s = k; }
            if (it.anim === 'fly') { dy = interpolate(since, [0, 2.6], [-620, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }); s = 1; }
            if (it.anim === 'drift') { dx = interpolate(since, [0, 8], [-330, 330], { extrapolateRight: 'clamp' }); dy = since * -14; s = 1; }
            const wob = it.anim ? 0 : Math.sin(T * 3 + i) * 3;
            return (
              <g key={i} transform={`translate(${it.x + dx} ${it.y + dy + wob}) rotate(${it.rot ?? 0}) scale(${(it.scale ?? 1) * s})`}>
                <Item type={it.type} t={T} text={it.text} />
              </g>
            );
          })}
          </g>
        </g>
        {cine && <>
          <rect width={1080} height={1920} fill="url(#key)" opacity={NIGHT.has(sc.shot.bg) ? 1 : 0.45} style={{ mixBlendMode: 'screen' }} />
          <rect width={1080} height={1920} fill="url(#cool)" />
          <rect width={1080} height={1920} fill="url(#vig)" />
        </>}
        </g>
        </g>
        </g>
        </RichCtx.Provider>
        <StyleFrame st={st} />
        {(sc.shot.titles || []).map((ti, i) => {
          const at = cue(sc, ti.on);
          if (at !== null && T < at) return null;
          const k = pop(ti.on ? at : null);
          if (st.id !== 'flat' && st.id !== 'cine') {
            const ft = st.title;
            const fs = Math.min(st.id === 'pixel' ? 140 : 120, 900 / (ti.text.length * 0.68));
            const w = Math.min(1000, ti.text.length * fs * 0.66 + 80);
            return (
              <g key={i} transform={`translate(540 ${ti.y ?? 330}) scale(${0.6 + 0.4 * k})`} opacity={Math.min(1, k * 1.5)}>
                {ft.box && <rect x={-w / 2} y={-fs * 1.05} width={w} height={fs * 1.45} fill={ft.box} stroke={ft.boxStroke} strokeWidth={8} transform="rotate(-2)" />}
                {ft.strokeWidth > 0 && <text x={0} y={0} textAnchor="middle" fontSize={fs} fontFamily={ft.font} fontWeight={900} fill="none" stroke={ft.stroke} strokeWidth={ft.strokeWidth} strokeLinejoin="round">{ti.text}</text>}
                <text x={0} y={0} textAnchor="middle" fontSize={fs} fontFamily={ft.font} fontWeight={900} fill={ti.color && ti.color !== '#fff' && !ft.box && !st.paper ? ti.color : ft.fill} filter={st.id === 'neon' ? 'url(#sx-tglow)' : undefined}>{ti.text}</text>
              </g>
            );
          }
          if (cine) {
            const fs = Math.min(112, 900 / (ti.text.length * 0.7));
            return (
              <g key={i} transform={`translate(540 ${(ti.y ?? 330) + (1 - k) * 30})`} opacity={Math.min(1, k * 1.6)} filter="url(#glow)">
                <text x={0} y={0} textAnchor="middle" fontSize={fs} fontFamily="'Archivo Black', 'Helvetica Neue', Arial, sans-serif" fill={ti.color && ti.color !== '#fff' ? ti.color : '#ffffff'} letterSpacing={-1}>{ti.text}</text>
              </g>
            );
          }
          const fs = Math.min(150, 940 / (ti.text.length * 0.74));
          return (
            <g key={i} transform={`translate(540 ${ti.y ?? 330}) scale(${0.5 + 0.5 * k}) rotate(${(1 - k) * -6})`} opacity={Math.min(1, k * 1.4)}>
              <text x={0} y={0} textAnchor="middle" fontSize={fs} fontFamily="Georgia, 'Playfair Display', 'Times New Roman', serif" fontWeight={700} fill="none" stroke="#1a1208" strokeWidth={26} strokeLinejoin="round" letterSpacing={2}>{ti.text}</text>
              <text x={0} y={0} textAnchor="middle" fontSize={fs} fontFamily="Georgia, 'Playfair Display', 'Times New Roman', serif" fontWeight={700} fill={ti.color || '#f2c230'} stroke="#8a5a12" strokeWidth={4} letterSpacing={2}>{ti.text}</text>
            </g>
          );
        })}
        {/* léger assombrissement en bas, pour que les sous-titres restent lisibles */}
        <defs><linearGradient id="foot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.45" /></linearGradient></defs>
        {(!st.paper || st.id === 'neon') && three !== 'roblox' && <rect x={0} y={1500} width={1080} height={420} fill="url(#foot)" />}
        {cine && <rect width={1080} height={1920} filter="url(#grain)" opacity={0.07} style={{ mixBlendMode: 'overlay' }} />}
      </svg>
      </StyleCtx.Provider>
    </AbsoluteFill>
  );
};
