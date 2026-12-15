// Banc d'essai du moteur Roblox.
//   Banc : une image par plan (image 0 = plan 0…)            node plan.mjs <plans.json> <dossier>
//   Film : les plans à la suite, animés, avec les sous-titres  node film.mjs <plans.json> <sortie.mp4>
import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import { Scene3D, Plan3D, Decor, Objet } from './Roblox3D';

const COULEURS: Record<string, string> = { jaune: '#ffd23f', rouge: '#ff3b30', vert: '#35e07a', blanc: '#ffffff' };
const Mot: React.FC<{ texte: string; depuis: number }> = ({ texte, depuis }) => {
  const [mot, coul] = texte.split('|');
  const k = depuis < 0.09 ? 0.78 + (depuis / 0.09) * 0.28 : depuis < 0.16 ? 1.06 - ((depuis - 0.09) / 0.07) * 0.06 : 1;
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1190, textAlign: 'center', fontFamily: '"Archivo Black", "Arial Black", sans-serif', fontWeight: 900, fontSize: 108,
      color: COULEURS[coul] || coul || '#fff', WebkitTextStroke: '22px #16161c', paintOrder: 'stroke fill', letterSpacing: -2, transform: `scale(${k})` }}>{mot}</div>
  );
};

export const Banc: React.FC<{ plans: Plan3D[]; decors?: Record<string, Decor>; modeles?: Record<string, Objet> }> = ({ plans, decors, modeles }) => {
  const f = useCurrentFrame();
  const p = plans[Math.min(f, plans.length - 1)];
  if (!p) return null;
  const mot = p.sousTitre ? p.sousTitre + (p.sousTitreC ? '|' + p.sousTitreC : '') : p.mots && p.mots[0];
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Scene3D plan={p} decors={decors} modeles={modeles} t={0.35} av={0.4} width={1080} height={1920} />
      {mot && <Mot texte={mot} depuis={1} />}
    </AbsoluteFill>
  );
};

export const dureeFilm = (plans: Plan3D[]) => plans.reduce((a, p) => a + (p.duree ?? 1.6), 0);
export const Film: React.FC<{ plans: Plan3D[]; decors?: Record<string, Decor>; modeles?: Record<string, Objet>; leger?: boolean }> = ({ plans, decors, modeles, leger }) => {
  const { fps } = useVideoConfig();
  const T = useCurrentFrame() / fps;
  let debut = 0, i = 0;
  while (i < plans.length - 1 && T >= debut + (plans[i].duree ?? 1.6)) { debut += plans[i].duree ?? 1.6; i++; }
  const p = plans[i];
  if (!p) return null;
  const d = p.duree ?? 1.6, tl = T - debut;
  const mots = p.mots || [];
  const pas = d / Math.max(1, mots.length), k = Math.min(mots.length - 1, Math.floor(tl / pas));
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Scene3D plan={p} decors={decors} modeles={modeles} leger={leger} t={T} av={Math.min(1, tl / d)} width={1080} height={1920} />
      {p.flash && tl < 0.2 && <AbsoluteFill style={{ background: p.flash === 'rouge' ? '#ff2a2a' : p.flash, opacity: 0.42 * (1 - tl / 0.2) }} />}
      {p.impact && <div style={{ position: 'absolute', left: 0, right: 0, top: 1480, textAlign: 'center', fontFamily: '"Archivo Black", "Arial Black", sans-serif', fontWeight: 900, fontSize: 132, color: '#ff3b30',
        WebkitTextStroke: '26px #ffffff', paintOrder: 'stroke fill', letterSpacing: -3, transform: `rotate(-8deg) scale(${tl < 0.12 ? 0.6 + (tl / 0.12) * 0.55 : 1.15 - Math.min(0.15, (tl - 0.12) * 1.5) + Math.sin(tl * 40) * 0.012})`, filter: 'drop-shadow(0 8px 0 #16161c)' }}>{p.impact}</div>}
      {mots.length > 0 && <Mot texte={mots[k]} depuis={tl - k * pas} />}
    </AbsoluteFill>
  );
};
