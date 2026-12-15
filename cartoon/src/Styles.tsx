import React from 'react';

// 22/11/2026 : LES STYLES GRAPHIQUES. Un seul réglage, "look" (bible ou épisode), change tout le rendu,
// sans toucher aux scripts : la même mise en scène sort en Lego, en craie, en BD, en pixel art…
//
//   flat      2D plat (le style d'origine)          cine      3D ciné (lumière, profondeur, grain)
//   lego      figurines Lego, monde plastique        roblox    personnages en blocs, façon jeu vidéo
//   baton     bonhommes bâton sur page de cahier     neon      croquis lumineux (traits dorés sur noir)
//   craie     tableau noir à la craie                bd        bande dessinée (encre, trame, cases)
//   pixel     pixel art rétro                        minimal   trait minimaliste (noir sur blanc, 1 couleur)
//
// Les styles « trait » (neon, craie, minimal, bd) redessinent N'IMPORTE QUEL décor existant :
// un filtre extrait les contours de l'image, puis les recolore (craie, or, encre). Rien à redessiner.

export type StyleId = 'flat' | 'cine' | 'lego' | 'roblox' | 'baton' | 'neon' | 'craie' | 'bd' | 'pixel' | 'minimal';
export type CharKind = 'default' | 'lego' | 'roblox' | 'stick';

export type StyleDef = {
  id: StyleId;
  name: string;            // nom affiché (prompts clients)
  rich: boolean;           // ombres, reflets, lumières sur les dessins
  three?: 'lego' | 'roblox'; // monde en vraie 3D (World3D.tsx)
  char: CharKind;          // quel personnage
  stickInk?: string;       // couleur du bonhomme bâton
  paper?: string;          // couleur de fond sous les traits
  sceneFilter?: string;    // filtre appliqué au décor (+ personnages sauf bâton)
  charFilter?: string;     // filtre appliqué aux personnages seulement
  title: { font: string; fill: string; stroke: string; strokeWidth: number; box?: string; boxStroke?: string };
};

const ARCHIVO = "'Archivo Black', 'Helvetica Neue', Arial, sans-serif";
const HAND = "'Comic Sans MS', 'Chalkboard SE', 'Marker Felt', 'Archivo Black', sans-serif";

export const STYLES: Record<StyleId, StyleDef> = {
  flat: { id: 'flat', name: '2D plat', rich: false, char: 'default', title: { font: "Georgia, 'Playfair Display', serif", fill: '#f2c230', stroke: '#1a1208', strokeWidth: 26 } },
  cine: { id: 'cine', name: '3D ciné', rich: true, char: 'default', title: { font: ARCHIVO, fill: '#fff', stroke: 'none', strokeWidth: 0 } },
  lego: { id: 'lego', name: 'Lego', rich: false, three: 'lego', char: 'lego', sceneFilter: 'url(#sx-sticker)', title: { font: ARCHIVO, fill: '#ffd400', stroke: '#1b1b1f', strokeWidth: 22 } },
  roblox: { id: 'roblox', name: 'Roblox', rich: false, three: 'roblox', char: 'roblox', sceneFilter: 'url(#sx-sticker)', title: { font: ARCHIVO, fill: '#fff', stroke: '#1b1b1f', strokeWidth: 22 } },
  baton: { id: 'baton', name: 'Bonhomme bâton', rich: false, char: 'stick', paper: '#fbfaf4', sceneFilter: 'url(#sx-pencil)', title: { font: HAND, fill: '#1b1b1f', stroke: 'none', strokeWidth: 0 } },
  neon: { id: 'neon', name: 'Croquis lumineux', rich: false, char: 'default', paper: '#07070a', sceneFilter: 'url(#sx-neon)', title: { font: ARCHIVO, fill: '#ffd77a', stroke: 'none', strokeWidth: 0 } },
  craie: { id: 'craie', name: 'Tableau noir', rich: false, char: 'default', paper: '#1f3b2d', sceneFilter: 'url(#sx-chalk)', title: { font: HAND, fill: '#f4f1e4', stroke: 'none', strokeWidth: 0 } },
  bd: { id: 'bd', name: 'Bande dessinée', rich: false, char: 'default', sceneFilter: 'url(#sx-comic)', title: { font: ARCHIVO, fill: '#1b1b1f', stroke: 'none', strokeWidth: 0, box: '#ffe14d', boxStroke: '#1b1b1f' } },
  pixel: { id: 'pixel', name: 'Pixel art', rich: false, char: 'default', sceneFilter: 'url(#sx-pixel)', title: { font: "'Courier New', monospace", fill: '#fff', stroke: '#1b1b1f', strokeWidth: 18 } },
  minimal: { id: 'minimal', name: 'Trait minimaliste', rich: false, char: 'default', paper: '#f6f4ee', sceneFilter: 'url(#sx-line)', title: { font: "'Helvetica Neue', Arial, sans-serif", fill: '#1b1b1f', stroke: 'none', strokeWidth: 0 } },
};

export const styleOf = (look?: string): StyleDef => STYLES[(look || 'flat') as StyleId] || STYLES.flat;
export const StyleCtx = React.createContext<StyleDef>(STYLES.flat);
export const useStyle = () => React.useContext(StyleCtx);

// Contours de l'image : niveaux de gris → détection des bords (Laplacien) → renforcés.
// Sortie : `edges` = blanc là où il y a un trait, noir ailleurs.
const Edges: React.FC<{ boost?: number; thick?: number }> = ({ boost = 9, thick = 0 }) => (
  <>
    <feColorMatrix in="SourceGraphic" type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 0 1" result="gray" />
    {/* léger flou d'abord : les dégradés (ciel) ne doivent pas faire de fausses rayures */}
    <feGaussianBlur in="gray" stdDeviation="1.1" result="grayb" />
    <feConvolveMatrix in="grayb" order="3" kernelMatrix="-1 -1 -1 -1 8 -1 -1 -1 -1" preserveAlpha="true" result="lap" />
    <feComponentTransfer in="lap" result="edges0"><feFuncR type="linear" slope={boost} intercept={-0.32} /><feFuncG type="linear" slope={boost} intercept={-0.32} /><feFuncB type="linear" slope={boost} intercept={-0.32} /></feComponentTransfer>
    {thick > 0 ? <feMorphology in="edges0" operator="dilate" radius={thick} result="edges" /> : <feMerge result="edges"><feMergeNode in="edges0" /></feMerge>}
  </>
);
// Recolore `edges` en traits d'une couleur (alpha = intensité du bord).
const Ink: React.FC<{ c: [number, number, number]; result: string; in_?: string; a?: number }> = ({ c, result, in_ = 'edges', a = 1 }) => (
  <feColorMatrix in={in_} type="matrix" values={`0 0 0 0 ${c[0]}  0 0 0 0 ${c[1]}  0 0 0 0 ${c[2]}  ${a} 0 0 0 0`} result={result} />
);

export const StyleDefs: React.FC<{ seed: number }> = ({ seed }) => (
  <defs>
    {/* Jouet (Lego, Roblox) : couleurs plus franches, comme du plastique */}
    <filter id="sx-toy" colorInterpolationFilters="sRGB">
      <feColorMatrix type="saturate" values="1.3" />
      <feComponentTransfer><feFuncR type="linear" slope="1.06" intercept="0.01" /><feFuncG type="linear" slope="1.06" intercept="0.01" /><feFuncB type="linear" slope="1.06" intercept="0.01" /></feComponentTransfer>
    </filter>
    {/* Autocollant (objets posés sur la 3D) : contour blanc épais + ombre portée */}
    <filter id="sx-sticker" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
      <feMorphology in="SourceAlpha" operator="dilate" radius="7" result="d" />
      <feFlood floodColor="#ffffff" /><feComposite in2="d" operator="in" result="white" />
      <feGaussianBlur in="d" stdDeviation="8" result="sb" /><feOffset in="sb" dy="10" result="so" />
      <feFlood floodColor="#000" floodOpacity="0.35" /><feComposite in2="so" operator="in" result="shadow" />
      <feMerge><feMergeNode in="shadow" /><feMergeNode in="white" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
    {/* Crayon (décor des bonshommes bâton) : traits gris fins sur la page */}
    <filter id="sx-pencil" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <Edges boost={9} />
      <Ink c={[0.35, 0.35, 0.38]} result="ink" a={0.75} />
    </filter>
    {/* Croquis lumineux : traits dorés + halo */}
    <filter id="sx-neon" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <Edges boost={12} thick={1} />
      <Ink c={[1, 0.82, 0.42]} result="ink" />
      <feGaussianBlur in="ink" stdDeviation="7" result="halo" />
      <feMerge><feMergeNode in="halo" /><feMergeNode in="halo" /><feMergeNode in="ink" /></feMerge>
    </filter>
    {/* Craie : traits blanc cassé, grain de craie (bruit) qui mange un peu le trait */}
    <filter id="sx-chalk" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <Edges boost={10} thick={1} />
      <Ink c={[0.96, 0.95, 0.9]} result="ink" a={0.92} />
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={1} seed={3} result="n" />
      <feComponentTransfer in="n" result="mask"><feFuncA type="discrete" tableValues="0 1 1 1" /></feComponentTransfer>
      <feComposite in="ink" in2="mask" operator="in" />
    </filter>
    {/* Trait minimaliste : encre fine sur blanc */}
    <filter id="sx-line" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <Edges boost={10} />
      <Ink c={[0.1, 0.1, 0.12]} result="ink" />
    </filter>
    {/* BD : couleurs en aplats (postérisées) + contours encre épais par-dessus */}
    <filter id="sx-comic" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feColorMatrix in="SourceGraphic" type="saturate" values="1.35" result="sat" />
      <feComponentTransfer in="sat" result="post"><feFuncR type="discrete" tableValues="0.08 0.32 0.6 0.85 1" /><feFuncG type="discrete" tableValues="0.08 0.32 0.6 0.85 1" /><feFuncB type="discrete" tableValues="0.08 0.32 0.6 0.85 1" /></feComponentTransfer>
      <Edges boost={12} thick={1.2} />
      <Ink c={[0.06, 0.06, 0.07]} result="ink" />
      <feMerge><feMergeNode in="post" /><feMergeNode in="ink" /></feMerge>
    </filter>
    {/* Pixel art : l'image est découpée en gros pixels de 12 px, couleurs réduites */}
    <filter id="sx-pixel" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feFlood x="5" y="5" width="2" height="2" />
      <feComposite width="12" height="12" />
      <feTile result="grid" />
      <feComposite in="SourceGraphic" in2="grid" operator="in" />
      <feMorphology operator="dilate" radius="6" result="px" />
      <feComponentTransfer in="px"><feFuncR type="discrete" tableValues="0 0.2 0.4 0.6 0.8 1" /><feFuncG type="discrete" tableValues="0 0.2 0.4 0.6 0.8 1" /><feFuncB type="discrete" tableValues="0 0.2 0.4 0.6 0.8 1" /></feComponentTransfer>
    </filter>
    <filter id="sx-tglow" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur in="SourceGraphic" stdDeviation="9" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
    {/* trame de points BD */}
    <pattern id="sx-dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="2.6" fill="#000" /></pattern>
    {/* lignes du cahier */}
    <pattern id="sx-rule" width="1080" height="64" patternUnits="userSpaceOnUse"><path d="M0 63 L1080 63" stroke="#9fc3e6" strokeWidth="2" /></pattern>
    <radialGradient id="sx-spot" cx="0.5" cy="0.35" r="0.7"><stop offset="0" stopColor="#3a3020" stopOpacity="0.55" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
    <radialGradient id="sx-smudge" cx="0.5" cy="0.5" r="0.6"><stop offset="0" stopColor="#fff" stopOpacity="0.05" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
  </defs>
);

// Fond posé SOUS la scène (les styles « trait » dessinent leurs traits par-dessus).
export const StylePaper: React.FC<{ st: StyleDef }> = ({ st }) => {
  if (!st.paper) return null;
  if (st.id === 'baton') return (<g><rect width={1080} height={1920} fill={st.paper} /><rect width={1080} height={1920} fill="url(#sx-rule)" /><path d="M120 0 L120 1920" stroke="#f08a8a" strokeWidth={3} /></g>);
  if (st.id === 'neon') return (<g><rect width={1080} height={1920} fill={st.paper} /><rect width={1080} height={1920} fill="url(#sx-spot)" /></g>);
  if (st.id === 'craie') return (<g><rect width={1080} height={1920} fill={st.paper} /><ellipse cx={380} cy={700} rx={600} ry={420} fill="url(#sx-smudge)" /><ellipse cx={760} cy={1350} rx={520} ry={360} fill="url(#sx-smudge)" /></g>);
  return <rect width={1080} height={1920} fill={st.paper} />;
};

// Habillage posé PAR-DESSUS la scène (cadre du tableau, case de BD…), sous les titres.
export const StyleFrame: React.FC<{ st: StyleDef }> = ({ st }) => {
  if (st.id === 'craie') return (
    <g>
      <rect x={0} y={0} width={1080} height={1920} fill="none" stroke="#6b4a2a" strokeWidth={56} />
      <rect x={28} y={28} width={1024} height={1864} fill="none" stroke="#3e2a16" strokeWidth={6} />
      <rect x={300} y={1858} width={180} height={18} rx={6} fill="#f4f1e4" opacity={0.85} />
      <rect x={520} y={1860} width={90} height={14} rx={6} fill="#e8a9b4" opacity={0.85} />
    </g>
  );
  if (st.id === 'bd') return (
    <g>
      <rect width={1080} height={1920} fill="url(#sx-dots)" opacity={0.09} />
      <rect x={14} y={14} width={1052} height={1892} fill="none" stroke="#fff" strokeWidth={28} />
      <rect x={28} y={28} width={1024} height={1864} fill="none" stroke="#111" strokeWidth={10} />
    </g>
  );
  return null;
};
