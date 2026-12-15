// LA VILLE (mise à jour du 25/11/2026). Chaque bâtiment est un VRAI bâtiment : un volume, des étages à fenêtres (rideaux,
// stores, allumées la nuit), une devanture en retrait avec vitrine garnie, porte, store banne rayé, enseigne, appliques, toit
// équipé. Et la rue est une vraie rue : chaussée marquée, trottoirs, bordures, lampadaires, arbres, mobilier, voitures, ville
// au loin. Tout est branché dans la bibliothèque d'objets de Roblox3D.tsx (BIB) : une fiche de décor écrit juste { "t": "cafe" }.
import React from 'react';

type V3 = [number, number, number];
type Fab = (o: any, t: number, lod?: boolean) => React.ReactNode;

// La nuit (lumières « nuit », « soir », « neon », « espace ») : les fenêtres, vitrines et enseignes s'allument toutes seules.
let NUIT = false;
export const reglerNuit = (n: boolean) => { NUIT = n; };

export const fabriqueVille = (h: any): Record<string, (o: any, t: number) => React.ReactNode> => {
  const { Cy, Sp, tex, pancarte, nuance, hasard, rayures, dalles, objet } = h;
  const VITRE = '#cfeaf8', CHAUD = '#ffd28a', GH = 3.7, EH = 2.9, PD = 5;
  const MURS = ['#f2d9b8', '#e8c9a8', '#dcb7a2', '#cddbe8', '#e6dcc8', '#dcc6dc', '#cfe0cc', '#f0e0c0', '#c98d70', '#d9c7b0'];
  const VIFS = ['#f6a21f', '#e3342b', '#3fae5a', '#2f7fd0', '#a55eea', '#f08ab0', '#1fb5a8', '#e0b020'];
  const PASTELS = ['#f6c7c7', '#c7e3f6', '#f6e7b0', '#d3f0c8', '#e4d0f5'];
  const pick = (l: string[], g: string) => l[Math.floor(hasard(g) * l.length) % l.length];

  // ── briques ────────────────────────────────────────────────────────────────────────────────
  // Boîte à arêtes vives (12 triangles) : les détails d'un bâtiment sont nombreux, ils doivent rester légers à calculer.
  const Bx: React.FC<any> = ({ p, s, c = '#ffffff', rot, rug = 0.72, emi, emiI = 0, map, ombre = true, op }) => (
    <mesh position={p} rotation={rot} castShadow={ombre && op === undefined} receiveShadow userData={{ sansAO: op !== undefined }}>
      <boxGeometry args={s} />
      <meshStandardMaterial color={c} map={map || null} roughness={rug} emissive={emi || '#000000'} emissiveIntensity={emiI} transparent={op !== undefined} opacity={op ?? 1} />
    </mesh>
  );
  // Prisme triangulaire couché (fronton, toit à deux pentes) : posé sur p, largeur l, hauteur ht, longueur d (le long de z).
  const Prisme: React.FC<any> = ({ p, l, ht, d, c, rug = 0.78 }) => { const r = l / 1.732;
    return <mesh position={[p[0], p[1] + ht / 3, p[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 1, ht / (1.5 * r)]} castShadow receiveShadow><cylinderGeometry args={[r, r, d, 3]} /><meshStandardMaterial color={c} roughness={rug} flatShading /></mesh>; };
  // Une enseigne : son texte s'éclaire la nuit.
  const Enseigne: React.FC<any> = ({ p, s, txt, fond = '#22262e', encre = '#ffffff', rot }) => { const hp = Math.max(48, Math.round((512 * s[1]) / s[0])), m = pancarte(txt, fond, encre, 512, hp, Math.round(hp * 0.66));
    return <mesh position={p} rotation={rot}><planeGeometry args={s} /><meshStandardMaterial map={m} emissiveMap={NUIT ? m : null} emissive={NUIT ? '#ffffff' : '#000000'} emissiveIntensity={NUIT ? 0.85 : 0} roughness={0.7} /></mesh>; };
  // Une façade peinte : une texture de mur à fenêtres (et sa jumelle « lumière » la nuit).
  const Peau: React.FC<any> = ({ p, s, rot, map, emi }) => (
    <mesh position={p} rotation={rot} receiveShadow><planeGeometry args={s} />
      <meshStandardMaterial map={map} emissiveMap={NUIT ? emi : null} emissive={NUIT ? '#ffffff' : '#000000'} emissiveIntensity={NUIT ? 0.95 : 0} roughness={0.85} /></mesh>
  );

  // Mur d'étages : des fenêtres à cadre blanc, avec stores, rideaux, plantes ; la nuit, une sur deux est allumée.
  const fac = (mur: string, cols: number, rows: number, g: string, emi = false) => tex('fac' + mur + cols + 'x' + rows + g + NUIT + emi, cols * 96, rows * 96, (x: CanvasRenderingContext2D) => {
    x.fillStyle = emi ? '#000000' : mur; x.fillRect(0, 0, cols * 96, rows * 96);
    if (!emi) { x.fillStyle = 'rgba(0,0,0,.055)'; for (let y = 0; y < rows * 96; y += 12) x.fillRect(0, y, cols * 96, 1.5); }
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const wx = c * 96 + 22, wy = r * 96 + 16, ww = 52, wh = 58, k = hasard(g + 'k' + r + '.' + c), allume = NUIT && hasard(g + 'l' + r + '.' + c) < 0.55;
      if (emi) { if (allume) { x.fillStyle = '#ffc870'; x.fillRect(wx, wy, ww, wh); } continue; }
      x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(wx - 9, wy + wh + 5, ww + 18, 6);
      x.fillStyle = '#f6f3ec'; x.fillRect(wx - 5, wy - 5, ww + 10, wh + 10);
      if (allume) x.fillStyle = '#ffd98a'; else if (NUIT) x.fillStyle = '#18213f';
      else { const gr = x.createLinearGradient(wx, wy, wx + ww, wy + wh); gr.addColorStop(0, '#7fbbe6'); gr.addColorStop(0.5, '#d2ecfa'); gr.addColorStop(1, '#8fc6ec'); x.fillStyle = gr; }
      x.fillRect(wx, wy, ww, wh);
      if (k < 0.28) { x.fillStyle = 'rgba(255,255,255,.62)'; x.fillRect(wx, wy, ww, wh * 0.42); }
      else if (k < 0.55) { x.fillStyle = PASTELS[Math.floor(k * 97) % 5]; x.globalAlpha = 0.82; x.fillRect(wx, wy, 11, wh); x.fillRect(wx + ww - 11, wy, 11, wh); x.globalAlpha = 1; }
      else if (k < 0.68) { x.fillStyle = '#b5673a'; x.fillRect(wx + 18, wy + wh - 12, 16, 12); x.fillStyle = '#3f9d48'; x.beginPath(); x.arc(wx + 26, wy + wh - 18, 11, 0, 7); x.fill(); }
      x.fillStyle = '#f6f3ec'; x.fillRect(wx + ww / 2 - 2, wy, 4, wh); x.fillRect(wx, wy + wh / 2 - 2, ww, 4);
    }
  });
  // Mur-rideau en verre d'un gratte-ciel.
  const verre = (c: string, cols: number, rows: number, g: string, emi = false) => tex('ver' + c + cols + 'x' + rows + g + NUIT + emi, cols * 40, rows * 40, (x: CanvasRenderingContext2D) => {
    x.fillStyle = emi ? '#000000' : nuance(c, 0.55); x.fillRect(0, 0, cols * 40, rows * 40);
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) { const a = hasard(g + r + '.' + k), allume = NUIT && a < 0.38;
      if (emi) { if (allume) { x.fillStyle = '#ffd590'; x.fillRect(k * 40 + 3, r * 40 + 3, 34, 34); } continue; }
      x.fillStyle = allume ? '#ffe0a0' : NUIT ? nuance(c, 0.3 + a * 0.15) : nuance(c, 0.85 + a * 0.45); x.fillRect(k * 40 + 3, r * 40 + 3, 34, 34);
      if (!NUIT) { x.fillStyle = 'rgba(255,255,255,.16)'; x.fillRect(k * 40 + 3, r * 40 + 3, 34, 10); } }
  });
  const asphalte = (rep: [number, number]) => tex('asphalte', 256, 256, (x: CanvasRenderingContext2D) => {
    x.fillStyle = '#4a4e5a'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 500; i++) { x.fillStyle = hasard('as' + i) < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.09)'; x.fillRect(hasard('ax' + i) * 256, hasard('ay' + i) * 256, 3, 3); }
    x.fillStyle = '#f4f4f6'; x.fillRect(0, 10, 256, 5); x.fillRect(0, 241, 256, 5);
    x.fillStyle = '#f6c21f'; x.fillRect(20, 125, 120, 6);
  }, rep);
  const zebra = () => tex('zebra', 128, 64, (x: CanvasRenderingContext2D) => { x.fillStyle = '#4a4e5a'; x.fillRect(0, 0, 128, 64); x.fillStyle = '#f4f4f6'; x.fillRect(0, 12, 128, 40); }, [1, 6]);
  const vue = () => tex('vue' + NUIT, 128, 128, (x: CanvasRenderingContext2D) => {
    const gr = x.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, NUIT ? '#0a0f2e' : '#6fb1ee'); gr.addColorStop(1, NUIT ? '#2a3a78' : '#dff0ff'); x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
    if (NUIT) { x.fillStyle = '#fff6d0'; x.beginPath(); x.arc(92, 30, 12, 0, 7); x.fill(); } else { x.fillStyle = '#ffffff'; for (const [a, b, r] of [[30, 34, 13], [46, 30, 16], [62, 36, 12]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } }
    x.fillStyle = NUIT ? '#1b2444' : '#9fb7d0'; for (const [a, w, hh] of [[0, 26, 50], [24, 20, 70], [48, 30, 42], [80, 22, 62], [104, 24, 48]]) x.fillRect(a, 128 - hh, w, hh);
    if (NUIT) { x.fillStyle = '#ffd98a'; for (let i = 0; i < 26; i++) x.fillRect(4 + (i * 37) % 120, 70 + (i * 23) % 52, 4, 5); }
  });
  const art = (c: string, g: string) => tex('art' + c + g, 96, 96, (x: CanvasRenderingContext2D) => { x.fillStyle = c; x.fillRect(0, 0, 96, 96); x.fillStyle = '#fff6d0'; x.beginPath(); x.arc(66, 30, 13, 0, 7); x.fill();
    x.fillStyle = nuance(c, 0.6); x.beginPath(); x.moveTo(0, 96); x.lineTo(34, 44); x.lineTo(60, 96); x.fill(); x.fillStyle = nuance(c, 0.45); x.beginPath(); x.moveTo(36, 96); x.lineTo(70, 56); x.lineTo(96, 96); x.fill(); });

  // ── morceaux de bâtiment ──────────────────────────────────────────────────────────────────
  // Un corps : murs peints, fenêtres sur les 4 faces, corniche et dalle de toit. Origine : centre, au sol.
  const Corps: React.FC<any> = ({ l, d, y0, H, c, g, etages, toit = true }) => { const cl = Math.max(1, Math.round(l / 1.75)), cd = Math.max(1, Math.round(d / 1.75)), y = y0 + H / 2;
    return <group>
      <Bx p={[0, y, 0]} s={[l, H, d]} c={c} />
      {etages > 0 && <>
        <Peau p={[0, y, d / 2 + 0.012]} s={[l, H]} map={fac(c, cl, etages, g + 'a')} emi={NUIT ? fac(c, cl, etages, g + 'a', true) : null} />
        <Peau p={[0, y, -d / 2 - 0.012]} s={[l, H]} rot={[0, Math.PI, 0]} map={fac(c, cl, etages, g + 'b')} emi={NUIT ? fac(c, cl, etages, g + 'b', true) : null} />
        <Peau p={[l / 2 + 0.012, y, 0]} s={[d, H]} rot={[0, Math.PI / 2, 0]} map={fac(c, cd, etages, g + 'c')} emi={NUIT ? fac(c, cd, etages, g + 'c', true) : null} />
        <Peau p={[-l / 2 - 0.012, y, 0]} s={[d, H]} rot={[0, -Math.PI / 2, 0]} map={fac(c, cd, etages, g + 'd')} emi={NUIT ? fac(c, cd, etages, g + 'd', true) : null} />
      </>}
      {toit && <><Bx p={[0, y0 + H + 0.12, 0]} s={[l + 0.3, 0.24, d + 0.3]} c={nuance(c, 0.8)} /><Bx p={[0, y0 + H + 0.42, 0]} s={[l, 0.4, d]} c={nuance(c, 0.9)} /></>}
    </group>; };
  // Ce qui traîne sur un toit : un bloc de clim, une cheminée d'aération, parfois une citerne en bois.
  const Toiture: React.FC<any> = ({ l, d, y, citerne }) => <group position={[0, y, 0]}>
    <Bx p={[-l * 0.22, 0.3, -d * 0.15]} s={[1.1, 0.6, 0.8]} c="#c9ccd3" rug={0.5} /><Bx p={[-l * 0.22, 0.3, -d * 0.15 + 0.41]} s={[0.8, 0.36, 0.02]} c="#5a6072" />
    <Cy p={[l * 0.26, 0.35, d * 0.12]} r={0.14} h={0.7} c="#8f97a3" seg={10} /><Cy p={[l * 0.26, 0.74, d * 0.12]} r={0.22} h={0.1} c="#5a6072" seg={10} />
    {citerne && <group position={[l * 0.16, 0, -d * 0.2]}>{[[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]].map(([x, z], i) => <Bx key={i} p={[x, 0.5, z]} s={[0.1, 1, 0.1]} c="#5a4a3a" />)}
      <Cy p={[0, 1.7, 0]} r={0.75} h={1.5} c="#a8743c" seg={14} /><mesh position={[0, 2.75, 0]} castShadow><coneGeometry args={[0.85, 0.6, 14]} /><meshStandardMaterial color="#6b4a2e" roughness={0.8} /></mesh></group>}
  </group>;
  // Une fenêtre en relief : cadre, vitre (allumée la nuit), croisillons, appui, volets, jardinière.
  const Fenetre: React.FC<any> = ({ p, volets, fleurs = true, g = 'f' }) => <group position={p}>
    <Bx p={[0, 0, 0]} s={[1.06, 1.16, 0.08]} c="#fbfbfb" /><Bx p={[0, 0, 0.03]} s={[0.9, 1.0, 0.06]} c={NUIT ? '#ffe2a8' : '#a9d6f2'} rug={0.15} emi={CHAUD} emiI={NUIT ? 0.9 : 0} ombre={false} />
    <Bx p={[0, 0, 0.07]} s={[0.05, 1.0, 0.03]} c="#fbfbfb" ombre={false} /><Bx p={[0, 0, 0.07]} s={[0.9, 0.05, 0.03]} c="#fbfbfb" ombre={false} />
    <Bx p={[0, -0.62, 0.08]} s={[1.2, 0.08, 0.2]} c="#e9e4d8" />
    {volets && [-1, 1].map((k) => <Bx key={k} p={[k * 0.74, 0, 0.03]} s={[0.36, 1.12, 0.05]} c={volets} />)}
    {fleurs && <><Bx p={[0, -0.76, 0.2]} s={[1.0, 0.2, 0.22]} c="#8a5a2e" />{[-0.32, 0, 0.32].map((x, i) => <Sp key={x} p={[x, -0.6, 0.22]} r={0.13} c={['#e3342b', '#f6c21f', '#f08ab0'][(i + g.length) % 3]} />)}</>}
  </group>;
  const Marches: React.FC<any> = ({ l, z = 0 }) => <>{[0, 1, 2].map((i) => <Bx key={i} p={[0, 0.075 + i * 0.15, z + 0.78 - i * 0.2]} s={[l - i * 0.4, 0.15, 1.56 - i * 0.4]} c={i % 2 ? '#c9ccd3' : '#b9bcc4'} />)}</>;
  const Drapeau: React.FC<any> = ({ p, c = '#e3342b', t = 0, ht = 3 }) => <group position={p}><Cy p={[0, ht / 2, 0]} r={0.04} h={ht} c="#d9dde6" seg={8} rug={0.3} /><Sp p={[0, ht + 0.05, 0]} r={0.08} c="#e2b23a" rug={0.3} />
    <group position={[0, ht - 0.4, 0]} rotation={[0, Math.sin(t * 2.2) * 0.22, 0]}><Bx p={[0.55, 0, 0]} s={[1.1, 0.66, 0.03]} c={c} /><Bx p={[0.55, 0, 0.001]} s={[1.1, 0.2, 0.034]} c="#ffffff" /></group></group>;
  const Horloge: React.FC<any> = ({ p, r = 0.7, t = 0 }) => <group position={p}><Cy p={[0, 0, 0]} r={r} h={0.1} rot={[Math.PI / 2, 0, 0]} c="#3a3f4a" seg={24} /><Cy p={[0, 0, 0.04]} r={r * 0.86} h={0.06} rot={[Math.PI / 2, 0, 0]} c="#fbfbfb" seg={24} />
    <group position={[0, 0, 0.09]} rotation={[0, 0, -t * 0.4]}><Bx p={[0, r * 0.3, 0]} s={[0.05, r * 0.6, 0.02]} c="#20222a" ombre={false} /></group><Bx p={[r * 0.2, 0, 0.09]} s={[r * 0.4, 0.06, 0.02]} c="#20222a" ombre={false} /></group>;
  const Fumee: React.FC<any> = ({ p, t, c = '#c9ccd3', e = 1 }) => <group position={p}>{[0, 1, 2, 3].map((i) => { const k = (t * 0.22 + i * 0.25) % 1; return <Sp key={i} p={[Math.sin(k * 5 + i) * 0.35 * e + k * 1.2 * e, k * 3.4 * e, 0]} r={(0.35 + k * 0.6) * e} c={c} rug={1} op={0.75 * (1 - k)} />; })}</group>;
  const Bac: React.FC<any> = ({ p, e = 1 }) => <group position={p} scale={e}><Bx p={[0, 0.26, 0]} s={[0.56, 0.52, 0.56]} c="#7a5a3a" /><Sp p={[0, 0.72, 0]} r={0.36} c="#3f9d48" rug={0.9} /><Sp p={[0.12, 0.96, 0.05]} r={0.2} c="#4caf50" rug={0.9} /></group>;

  // ── le mobilier ───────────────────────────────────────────────────────────────────────────
  const Bistro: React.FC<any> = ({ p = [0, 0, 0], c = '#2f6b4a', rot = 0, tasse = true }) => <group position={p} rotation={[0, rot, 0]}>
    <Cy p={[0, 0.02, 0]} r={0.26} h={0.04} c="#3a3f4a" seg={14} /><Cy p={[0, 0.4, 0]} r={0.04} h={0.76} c="#3a3f4a" seg={8} /><Cy p={[0, 0.8, 0]} r={0.46} h={0.05} c="#f4f1ea" seg={20} />
    {tasse && <><Cy p={[0.15, 0.88, 0.05]} r={0.055} r2={0.07} h={0.11} c="#ffffff" seg={10} /><Cy p={[-0.14, 0.835, -0.08]} r={0.11} h={0.02} c="#ffffff" seg={12} /><Cy p={[-0.14, 0.87, -0.08]} r={0.07} h={0.06} c="#c98d50" seg={10} /></>}
    {[-1, 1].map((k) => <group key={k} position={[k * 0.8, 0, 0]} rotation={[0, (-k * Math.PI) / 2, 0]}><Bx p={[0, 0.48, 0]} s={[0.42, 0.05, 0.42]} c={c} /><Bx p={[0, 0.78, -0.2]} s={[0.42, 0.5, 0.04]} c={c} />{[-0.19, 0.19].map((x) => <Bx key={x} p={[x, 0.24, 0]} s={[0.04, 0.48, 0.4]} c="#3a3f4a" />)}</group>)}
  </group>;
  const Parasol: React.FC<any> = ({ p = [0, 0, 0], c = '#e3342b' }) => <group position={p}><Cy p={[0, 0.05, 0]} r={0.3} h={0.1} c="#5a6072" seg={12} /><Cy p={[0, 1.35, 0]} r={0.035} h={2.6} c="#d9dde6" seg={8} rug={0.3} />
    <mesh position={[0, 2.62, 0]} castShadow><coneGeometry args={[1.3, 0.5, 8]} /><meshStandardMaterial color={c} roughness={0.8} flatShading /></mesh><Sp p={[0, 2.9, 0]} r={0.06} c="#fbfbfb" /></group>;
  const Ardoise: React.FC<any> = ({ p = [0, 0, 0], rot = 0, txt = 'OPEN' }) => <group position={p} rotation={[0, rot, 0]}>
    <Bx p={[0, 0.55, 0.13]} s={[0.66, 1.12, 0.04]} rot={[-0.2, 0, 0]} c="#8a5a2e" /><Enseigne p={[0, 0.58, 0.16]} rot={[-0.2, 0, 0]} s={[0.54, 0.86]} txt={txt} fond="#262b28" encre="#f4f1e4" /><Bx p={[0, 0.55, -0.13]} s={[0.66, 1.12, 0.04]} rot={[0.2, 0, 0]} c="#8a5a2e" /></group>;
  const GrandeTasse: React.FC<any> = ({ p, c, t }) => <group position={p}><Cy p={[0, 0.06, 0]} r={0.95} h={0.12} c="#ffffff" seg={24} /><Cy p={[0, 0.58, 0]} r={0.5} r2={0.68} h={0.92} c="#ffffff" seg={24} /><Cy p={[0, 0.6, 0]} r={0.6} r2={0.62} h={0.2} c={c} seg={24} /><Cy p={[0, 1.03, 0]} r={0.6} h={0.03} c="#6b4a2e" seg={24} />
    <mesh position={[0.78, 0.6, 0]} castShadow><torusGeometry args={[0.26, 0.07, 8, 18]} /><meshStandardMaterial color="#ffffff" roughness={0.5} /></mesh><Fumee p={[0, 1.3, 0]} t={t} c="#ffffff" e={0.45} /></group>;
  const Cageots: React.FC<any> = ({ x, n = 3 }) => <>{Array.from({ length: n }, (_, i) => <group key={i} position={[x + (i - (n - 1) / 2) * 1.02, 0, 0.5]}><Bx p={[0, 0.3, 0]} s={[0.92, 0.6, 0.62]} c="#c98d50" /><Bx p={[0, 0.68, 0.03]} s={[0.92, 0.1, 0.66]} rot={[0.28, 0, 0]} c="#a8743c" />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => <Sp key={k} p={[-0.33 + (k % 4) * 0.22, 0.8 - Math.floor(k / 4) * 0.07, -0.08 + Math.floor(k / 4) * 0.25]} r={0.11} c={['#e3342b', '#f59a23', '#8fce3a'][i % 3]} rug={0.4} />)}</group>)}</>;
  const Produits: React.FC<any> = ({ x, l, genre, g }) => { const n = Math.max(3, Math.floor(l / 0.42));
    return <group position={[x, 0.56, -0.22]}>{Array.from({ length: n }, (_, i) => { const px = -l / 2 + 0.25 + (i * (l - 0.5)) / Math.max(1, n - 1), k = hasard(g + 'p' + i);
      if (genre === 'pains') return i % 3 === 0 ? <Cy key={i} p={[px, 0.32, 0]} r={0.06} h={0.62} rot={[0, 0, 0.25]} c="#c98d50" seg={8} /> : i % 3 === 1 ? <Sp key={i} p={[px, 0.12, 0]} r={0.17} s={[1, 0.65, 1]} c="#b97a3c" />
        : <group key={i}><Cy p={[px, 0.1, 0]} r={0.16} h={0.2} c="#f6d9b8" seg={14} /><Cy p={[px, 0.22, 0]} r={0.165} h={0.05} c="#f08ab0" seg={14} /></group>;
      if (genre === 'tasses') return i % 2 ? <group key={i}><Cy p={[px, 0.09, 0]} r={0.09} r2={0.11} h={0.18} c="#ffffff" seg={12} /><Cy p={[px, 0.185, 0]} r={0.095} h={0.02} c="#6b4a2e" seg={12} /></group>
        : <group key={i}><Cy p={[px, 0.02, 0]} r={0.2} h={0.04} c="#ffffff" seg={14} /><Cy p={[px, 0.12, 0]} r={0.16} h={0.16} c={['#f6d9b8', '#6b4a2e', '#f08ab0'][i % 3]} seg={14} /></group>;
      return <Bx key={i} p={[px, 0.2 + k * 0.1, 0]} s={[0.26, 0.4 + k * 0.2, 0.22]} c={VIFS[(i + g.length) % VIFS.length]} />; })}</group>; };

  // ── LE COMMERCE : une boutique en dur. Origine : milieu de la devanture, au sol ; le bâtiment part vers l'arrière. ──
  const Commerce: React.FC<any> = ({ o, t, opt = {}, lod }) => {
    const l = o.r || opt.l || 5.4, et = o.n ?? opt.et ?? 1, nom = String(o.txt || opt.nom || 'SHOP'), g = o.graine || nom + l, c = o.c || opt.c || pick(VIFS, g + 'c'), mur = o.c2 || pick(MURS, g + 'm');
    const xp = l / 2 - 1.0, lv = l - 2.5, xv = -l / 2 + 0.45 + lv / 2, la = l - 0.3, nb = Math.max(1, Math.round(lv / 1.5)), H = GH + et * EH;
    return <group>
      <group position={[0, 0, -PD / 2]}>
        {et > 0 ? <Corps l={l} d={PD} y0={GH} H={et * EH} c={mur} g={g} etages={et} /> : <><Bx p={[0, GH + 0.12, 0]} s={[l + 0.3, 0.24, PD + 0.3]} c={nuance(mur, 0.8)} /><Bx p={[0, GH + 0.42, 0]} s={[l, 0.4, PD]} c={nuance(mur, 0.9)} /></>}
        {!lod && <Toiture l={l} d={PD} y={H + 0.62} />}
      </group>
      {/* le rez-de-chaussée, en retrait : on devine l'intérieur éclairé derrière la vitrine */}
      <Bx p={[0, GH / 2, -(PD + 0.55) / 2]} s={[l - 0.02, GH, PD - 0.55]} c="#f6ead2" emi={CHAUD} emiI={NUIT ? 0.55 : 0.06} />
      {[-1, 1].map((k) => <Bx key={k} p={[k * (l / 2 - 0.2), GH / 2, -0.27]} s={[0.4, GH, 0.56]} c={mur} />)}
      <Bx p={[xp - 0.8, 1.42, -0.27]} s={[0.5, 2.84, 0.5]} c={mur} />
      <Bx p={[0, GH - 0.43, -0.27]} s={[l, 0.86, 0.56]} c={mur} />
      {/* la vitrine */}
      <Bx p={[xv, 0.28, -0.25]} s={[lv, 0.56, 0.5]} c={nuance(c, 0.72)} />
      {!lod && <Produits x={xv} l={lv} genre={opt.vitrine} g={g} />}
      <Bx p={[xv, 1.7, -0.03]} s={[lv, 2.28, 0.03]} c={VITRE} rug={0.05} op={NUIT ? 0.1 : 0.22} />
      <Bx p={[xv, 2.86, -0.03]} s={[lv + 0.06, 0.08, 0.1]} c="#fbfbfb" /><Bx p={[xv, 0.6, -0.03]} s={[lv + 0.06, 0.08, 0.12]} c="#fbfbfb" />
      {Array.from({ length: nb + 1 }, (_, i) => <Bx key={i} p={[xv - lv / 2 + (i * lv) / nb, 1.72, -0.03]} s={[0.07, 2.3, 0.09]} c="#fbfbfb" />)}
      {/* la porte */}
      <Bx p={[xp, 1.2, -0.34]} s={[1.1, 2.4, 0.08]} c={nuance(c, 0.8)} /><Bx p={[xp, 1.4, -0.3]} s={[0.74, 1.6, 0.03]} c={NUIT ? '#ffe2a8' : VITRE} rug={0.1} emi={CHAUD} emiI={NUIT ? 0.8 : 0} ombre={false} />
      <Cy p={[xp - 0.42, 1.15, -0.26]} r={0.03} h={0.4} c="#e2b23a" seg={8} rug={0.3} />
      <Bx p={[xp, 2.63, -0.34]} s={[1.1, 0.4, 0.06]} c={NUIT ? '#ffe2a8' : VITRE} rug={0.1} emi={CHAUD} emiI={NUIT ? 0.8 : 0} ombre={false} />
      {!lod && <Enseigne p={[xp, 1.78, -0.275]} s={[0.46, 0.2]} txt="OPEN" fond="#e3342b" />}
      <Bx p={[xp, 0.04, 0.12]} s={[1.4, 0.08, 0.6]} c="#b9bcc4" />
      {/* le bandeau et son enseigne, le store banne rayé, les appliques */}
      <Bx p={[0, 3.32, 0.06]} s={[l - 0.08, 0.74, 0.16]} c={c} /><Enseigne p={[0, 3.32, 0.145]} s={[Math.min(l - 0.7, Math.max(2.2, nom.length * 0.42)), 0.52]} txt={nom} fond={c} encre={opt.encre} />
      <Bx p={[0, 2.78, 0.52]} s={[la, 0.05, 1.12]} rot={[0.3, 0, 0]} c="#ffffff" map={rayures(c, '#ffffff', [Math.max(4, Math.round(la * 1.5)), 1])} /><Bx p={[0, 2.5, 1.05]} s={[la, 0.2, 0.04]} c={c} />
      {[-1, 1].map((k) => <group key={k} position={[k * (l / 2 - 0.2), 3.02, 0.08]}><Bx p={[0, 0, 0]} s={[0.1, 0.1, 0.16]} c="#2a2f3a" /><Sp p={[0, -0.02, 0.15]} r={0.1} c="#fff3d0" emi="#ffe2a0" emiI={NUIT ? 2 : 0.3} /></group>)}
      {!lod && <Bac p={[-l / 2 + 0.2, 0, 0.42]} />}
      {NUIT && !lod && <pointLight position={[0, 2.2, 1.9]} color="#ffdca0" intensity={5} distance={7} decay={1.6} />}
      {opt.extra && opt.extra({ l, c, mur, g, lod, t, xv, lv, xp, H })}
    </group>;
  };
  const terrasse = (txt: string, tasse: boolean) => (a: any) => <>
    {tasse && <GrandeTasse p={[-a.l / 2 + 1.2, a.H + 0.62, -1.2]} c={a.c} t={a.t} />}
    {!a.lod && <><Bistro p={[a.xv - a.lv / 4, 0, 1.75]} c={nuance(a.c, 0.8)} /><Bistro p={[a.xv + a.lv / 4 + 0.3, 0, 1.95]} c={nuance(a.c, 0.8)} rot={0.5} /><Parasol p={[a.xv - a.lv / 4, 0, 1.75]} c={a.c} /><Ardoise p={[a.xp + 0.1, 0, 1.3]} rot={-0.35} txt={txt} /></>}
  </>;

  // ── L'IMMEUBLE d'habitation. Origine : centre, au sol (5 x 5, « n » étages). ──────────────────────────────
  const Immeuble: React.FC<any> = ({ o, lod }) => { const l = 5, d = 5, et = o.n || 3, c = o.c || '#9fb0c8', g = o.graine || 'im' + c + et, RH = 3.3, H = et * EH;
    return <group>
      <Bx p={[0, 0.3, 0]} s={[l + 0.12, 0.6, d + 0.12]} c={nuance(c, 0.62)} />
      <Corps l={l} d={d} y0={0} H={RH} c={nuance(c, 0.86)} g={g + 'r'} etages={1} toit={false} />
      <Bx p={[0, RH, 0]} s={[l + 0.16, 0.16, d + 0.16]} c={nuance(c, 0.72)} />
      <Corps l={l} d={d} y0={RH} H={H} c={c} g={g} etages={et} />
      <Bx p={[0, 1.3, d / 2 + 0.03]} s={[1.6, 2.6, 0.1]} c={nuance(c, 0.55)} /><Bx p={[0, 1.2, d / 2 + 0.07]} s={[1.16, 2.3, 0.06]} c={o.c2 || '#7a4a2e'} />
      <Bx p={[0, 1.6, d / 2 + 0.1]} s={[0.7, 1.0, 0.03]} c={NUIT ? '#ffe2a8' : VITRE} rug={0.1} emi={CHAUD} emiI={NUIT ? 0.8 : 0} ombre={false} /><Sp p={[0.42, 1.1, d / 2 + 0.13]} r={0.05} c="#e2b23a" rug={0.3} />
      <Bx p={[0, 2.72, d / 2 + 0.5]} s={[2.0, 0.1, 1.0]} c={nuance(c, 0.55)} /><Bx p={[0, 0.06, d / 2 + 0.42]} s={[1.9, 0.12, 0.84]} c="#b9bcc4" />
      {!lod && Array.from({ length: et }, (_, r) => hasard(g + 'b' + r) < 0.55 ? <group key={r} position={[(hasard(g + 'x' + r) < 0.5 ? -1 : 1) * l * 0.24, RH + r * EH + 0.36, d / 2]}>
        <Bx p={[0, 0, 0.36]} s={[1.6, 0.08, 0.72]} c="#d9dde6" /><Bx p={[0, 0.3, 0.7]} s={[1.6, 0.52, 0.04]} c="#3a3f4a" />{[-0.78, 0.78].map((x) => <Bx key={x} p={[x, 0.3, 0.36]} s={[0.04, 0.52, 0.7]} c="#3a3f4a" />)}
        {hasard(g + 'p' + r) < 0.6 && <Bac p={[0.45, 0.04, 0.36]} e={0.55} />}</group> : null)}
      {!lod && <Toiture l={l} d={d} y={RH + H + 0.62} citerne={et >= 3} />}
    </group>; };
  const GratteCiel: React.FC<any> = ({ o, t, lod }) => { const l = 6, H = o.h || 26, c = o.c || '#5f8fc4', g = o.graine || 'gc' + c + H, rows = Math.round(H / 1.1), cols = 6, y = H / 2 + 1;
    return <group>
      <Bx p={[0, 0.5, 0]} s={[l + 0.3, 1, l + 0.3]} c="#3a3f4a" /><Bx p={[0, y, 0]} s={[l, H, l]} c={nuance(c, 0.6)} rug={0.3} />
      {[0, 1, 2, 3].map((k) => <Peau key={k} p={[Math.sin((k * Math.PI) / 2) * (l / 2 + 0.012), y, Math.cos((k * Math.PI) / 2) * (l / 2 + 0.012)]} s={[l, H]} rot={[0, (k * Math.PI) / 2, 0]} map={verre(c, cols, rows, g + k)} emi={NUIT ? verre(c, cols, rows, g + k, true) : null} />)}
      <Bx p={[0, H + 2.1, 0]} s={[l * 0.62, 2.2, l * 0.62]} c={nuance(c, 0.5)} rug={0.3} /><Cy p={[0, H + 5.2, 0]} r={0.07} h={4} c="#d9dde6" seg={8} rug={0.3} /><Sp p={[0, H + 7.25, 0]} r={0.16} c="#ff3b30" emi="#ff3b30" emiI={1.2 + Math.sin(t * 4) * 0.8} />
      {!lod && <><Bx p={[0, 2.9, l / 2 + 0.8]} s={[3, 0.14, 1.6]} c="#3a3f4a" /><Bx p={[0, 1.45, l / 2 + 0.03]} s={[2.2, 2.6, 0.06]} c={NUIT ? '#ffe2a8' : VITRE} rug={0.1} emi={CHAUD} emiI={NUIT ? 0.8 : 0} ombre={false} /></>}
    </group>; };

  // ── LA MAISON. Origine : centre, au sol. « c » = les murs, « c2 » = le toit et les volets. ───────────────────
  const Maison: React.FC<any> = ({ o, lod }) => { const l = 4.6, d = 4.2, c = o.c || '#f2d98c', c2 = o.c2 || '#c9694b', g = o.graine || 'ma' + c;
    return <group>
      <Bx p={[0, 0.2, 0]} s={[l + 0.14, 0.4, d + 0.14]} c="#b9b3a8" /><Bx p={[0, 1.6, 0]} s={[l, 3.2, d]} c="#ffffff" map={rayures(c, nuance(c, 0.93), [1, 11], true)} />
      <Prisme p={[0, 3.2, 0]} l={l + 1.0} ht={2.0} d={d + 0.7} c={c2} />
      <Cy p={[0, 4.05, d / 2 + 0.36]} r={0.34} h={0.06} rot={[Math.PI / 2, 0, 0]} c="#fbfbfb" seg={18} /><Cy p={[0, 4.05, d / 2 + 0.38]} r={0.26} h={0.06} rot={[Math.PI / 2, 0, 0]} c={NUIT ? '#ffe2a8' : '#a9d6f2'} seg={18} emi={CHAUD} emiI={NUIT ? 0.9 : 0} />
      <Bx p={[l * 0.26, 4.5, -d * 0.16]} s={[0.56, 1.5, 0.56]} c="#b5654a" /><Bx p={[l * 0.26, 5.3, -d * 0.16]} s={[0.7, 0.14, 0.7]} c="#8a4a36" />
      {/* la porte, son perron et son petit auvent */}
      <Bx p={[0, 1.42, d / 2 + 0.02]} s={[1.2, 2.44, 0.08]} c="#fbfbfb" /><Bx p={[0, 1.38, d / 2 + 0.05]} s={[0.98, 2.2, 0.08]} c={nuance(c2, 0.7)} /><Bx p={[0, 1.9, d / 2 + 0.095]} s={[0.5, 0.5, 0.02]} c={NUIT ? '#ffe2a8' : '#a9d6f2'} emi={CHAUD} emiI={NUIT ? 0.9 : 0} ombre={false} /><Sp p={[0.36, 1.3, d / 2 + 0.12]} r={0.055} c="#e2b23a" rug={0.3} />
      <Bx p={[0, 0.13, d / 2 + 0.5]} s={[1.8, 0.26, 1.0]} c="#c9ccd3" /><Bx p={[0, 0.05, d / 2 + 1.1]} s={[1.5, 0.1, 0.4]} c="#b9bcc4" />
      <Bx p={[0, 2.86, d / 2 + 0.52]} s={[2.0, 0.08, 1.14]} rot={[0.22, 0, 0]} c={c2} />{[-0.86, 0.86].map((x) => <Bx key={x} p={[x, 1.5, d / 2 + 0.92]} s={[0.1, 2.5, 0.1]} c="#fbfbfb" />)}
      <Sp p={[0.82, 2.2, d / 2 + 0.1]} r={0.09} c="#fff3d0" emi="#ffe2a0" emiI={NUIT ? 2 : 0.2} />
      {[-1, 1].map((k) => <Fenetre key={k} p={[k * 1.62, 1.95, d / 2 + 0.03]} volets={lod ? undefined : c2} fleurs={!lod} g={g + k} />)}
      <Peau p={[l / 2 + 0.012, 1.95, 0]} s={[d, 1.9]} rot={[0, Math.PI / 2, 0]} map={fac(c, 2, 1, g + 'c')} emi={NUIT ? fac(c, 2, 1, g + 'c', true) : null} />
      <Peau p={[-l / 2 - 0.012, 1.95, 0]} s={[d, 1.9]} rot={[0, -Math.PI / 2, 0]} map={fac(c, 2, 1, g + 'd')} emi={NUIT ? fac(c, 2, 1, g + 'd', true) : null} />
      {!lod && <><Bx p={[0, 0.02, d / 2 + 1.75]} s={[1.3, 0.04, 1.0]} c="#d9cfc0" ombre={false} /><group position={[1.45, 0, d / 2 + 1.5]}><Cy p={[0, 0.5, 0]} r={0.04} h={1} c="#8a5a2e" seg={8} /><Bx p={[0, 1.08, 0]} s={[0.28, 0.24, 0.46]} c="#e3342b" /><Bx p={[0.16, 1.2, 0.1]} s={[0.02, 0.2, 0.1]} c="#f6c21f" /></group>
        <Bac p={[-1.1, 0, d / 2 + 0.7]} e={0.8} /><Bac p={[1.1, 0, d / 2 + 0.7]} e={0.8} /></>}
    </group>; };

  // ── LE BÂTIMENT PUBLIC (banque, mairie, hôpital, police, école, cinéma, hôtel, bibliothèque). Origine : milieu de la façade. ──
  const Public: React.FC<any> = ({ o, t, opt, lod }) => { const l = o.r || opt.l, d = opt.d || 6.5, et = o.n ?? opt.et, c = o.c || opt.c, c2 = o.c2 || opt.c2, nom = String(o.txt || opt.nom), g = o.graine || nom + l, encre = opt.encre || '#ffffff', P = 0.45, RH = 3.5, H = P + RH + et * EH;
    const nc = opt.colonnes ? Math.max(4, Math.round(l / 2.2)) : 0;
    return <group>
      <group position={[0, 0, -d / 2]}>
        <Bx p={[0, P / 2, 0]} s={[l + 0.3, P, d + 0.3]} c={nuance(c, 0.66)} />
        <Corps l={l} d={d} y0={P} H={RH} c={et ? nuance(c, 0.9) : c} g={g + 'r'} etages={1} toit={!et} />
        {et > 0 && <><Bx p={[0, P + RH, 0]} s={[l + 0.16, 0.16, d + 0.16]} c={nuance(c, 0.74)} /><Corps l={l} d={d} y0={P + RH} H={et * EH} c={c} g={g} etages={et} /></>}
        {!lod && <Toiture l={l} d={d} y={H + 0.62} />}
        {opt.dome && <><Sp p={[0, H + 0.6, 0]} r={1.9} s={[1, 0.8, 1]} c={c2} rug={0.5} /><Cy p={[0, H + 2.3, 0]} r={0.3} h={0.7} c="#fbfbfb" seg={12} /><Sp p={[0, H + 2.8, 0]} r={0.2} c="#e2b23a" rug={0.3} /></>}
        {opt.croix && <group position={[l * 0.26, H + 2.0, d / 2 - 0.5]}><Bx p={[0, 0, 0]} s={[2.4, 2.4, 0.24]} c="#fbfbfb" emi="#ffffff" emiI={NUIT ? 0.5 : 0} /><Bx p={[0, 0, 0.14]} s={[1.6, 0.5, 0.06]} c="#e3342b" emi="#e3342b" emiI={NUIT ? 1.2 : 0} /><Bx p={[0, 0, 0.14]} s={[0.5, 1.6, 0.06]} c="#e3342b" emi="#e3342b" emiI={NUIT ? 1.2 : 0} /><Bx p={[0, -1.7, 0]} s={[0.2, 1.0, 0.2]} c="#8f97a3" /></group>}
        {opt.drapeau && <Drapeau p={[-l / 2 + 0.7, H + 0.62, d / 2 - 0.6]} c={opt.drapeau} t={t} />}
      </group>
      <Marches l={opt.colonnes ? l - 0.6 : 4.4} />
      {/* l'entrée : encadrement, doubles portes vitrées */}
      <Bx p={[0, P + 1.55, 0.06]} s={[2.7, 3.1, 0.24]} c={c2} />{[-1, 1].map((k) => <group key={k}><Bx p={[k * 0.56, P + 1.3, 0.2]} s={[1.02, 2.5, 0.06]} c={nuance(c2, 0.7)} /><Bx p={[k * 0.56, P + 1.45, 0.24]} s={[0.74, 1.8, 0.03]} c={NUIT ? '#ffe2a8' : VITRE} rug={0.1} emi={CHAUD} emiI={NUIT ? 0.8 : 0} ombre={false} /><Cy p={[k * 0.12, P + 1.2, 0.28]} r={0.03} h={0.5} c="#e2b23a" seg={8} rug={0.3} /></group>)}
      {opt.colonnes ? <>
        {Array.from({ length: nc }, (_, i) => { const x = -l / 2 + 0.7 + (i * (l - 1.4)) / (nc - 1); return Math.abs(x) < 1.2 && nc % 2 ? null : <group key={i} position={[x, P, 0.95]}><Bx p={[0, 0.1, 0]} s={[0.8, 0.2, 0.8]} c="#f1ece2" /><Cy p={[0, 1.85, 0]} r={0.3} r2={0.26} h={3.3} c="#f1ece2" seg={14} /><Bx p={[0, 3.58, 0]} s={[0.8, 0.2, 0.8]} c="#f1ece2" /></group>; })}
        <Bx p={[0, P + 4.1, 0.6]} s={[l, 0.84, 1.7]} c="#f1ece2" /><Enseigne p={[0, P + 4.1, 1.46]} s={[Math.min(l - 1, Math.max(3, nom.length * 0.5)), 0.6]} txt={nom} fond="#f1ece2" encre={c2} />
        <Prisme p={[0, P + 4.52, 0.6]} l={l + 0.4} ht={1.7} d={1.8} c="#e9e4d8" />
        {opt.horloge && <Horloge p={[0, P + 5.15, 1.52]} r={0.5} t={t} />}
      </> : opt.marquise ? <>
        <Bx p={[0, P + 3.75, 0.95]} s={[l * 0.8, 1.2, 1.9]} c={c2} /><Enseigne p={[0, P + 3.75, 1.91]} s={[l * 0.8 - 0.6, 0.86]} txt={nom} fond={c2} encre={encre} />
        {Array.from({ length: Math.round(l * 1.6) }, (_, i) => <Sp key={i} p={[-l * 0.4 + 0.2 + (i * (l * 0.8 - 0.4)) / (Math.round(l * 1.6) - 1), P + 3.1, 1.86]} r={0.08} c="#fff3b0" emi="#ffe07a" emiI={(i + Math.floor(t * 3)) % 2 ? 2.2 : 0.4} />)}
        {!lod && [-1, 1].map((k) => <group key={k} position={[k * (l / 2 - 1.3), P + 1.6, 0.03]}><Bx p={[0, 0, 0]} s={[1.3, 1.9, 0.08]} c="#e2b23a" rug={0.4} /><Bx p={[0, 0, 0.05]} s={[1.1, 1.7, 0.02]} c="#ffffff" map={art(k > 0 ? '#e3342b' : '#2f7fd0', 'af' + k)} emi="#ffffff" emiI={NUIT ? 0.25 : 0} /></group>)}
      </> : <>
        <Bx p={[0, P + 3.3, 0.85]} s={[3.4, 0.16, 1.7]} c={c2} />{[-1.5, 1.5].map((x) => <Cy key={x} p={[x, 1.85, 1.55]} r={0.07} h={3.7} c="#d9dde6" seg={10} rug={0.3} />)}
        <Bx p={[0, P + 3.72, 1.66]} s={[3.4, 0.66, 0.1]} c={c2} /><Enseigne p={[0, P + 3.72, 1.715]} s={[3.1, 0.5]} txt={nom} fond={c2} encre={encre} />
        {opt.horloge && <Horloge p={[0, et ? P + RH + (et * EH) / 2 : H + 1.3, et ? 0.06 : -0.4]} r={0.75} t={t} />}
        {opt.horloge && !et && <Bx p={[0, H + 1.2, -0.5]} s={[2.2, 2.0, 0.3]} c={c} />}
      </>}
      {opt.lampes && [-1, 1].map((k) => <group key={k} position={[k * 1.75, P + 2.5, 0.2]}><Bx p={[0, -0.16, 0]} s={[0.14, 0.14, 0.3]} c="#2a2f3a" /><Sp p={[0, 0.06, 0.1]} r={0.2} c={opt.lampes} emi={opt.lampes} emiI={1.4 + Math.sin(t * 5 + k) * 0.6} /></group>)}
      {!lod && <><Bac p={[-2.9, 0, 0.9]} /><Bac p={[2.9, 0, 0.9]} /></>}
      {NUIT && !lod && <pointLight position={[0, 2.6, 2.4]} color="#ffdca0" intensity={6} distance={8} decay={1.6} />}
    </group>; };

  // ── L'USINE : briques, toit en dents de scie, cheminées qui fument, grand portail, tuyaux, cuve. Origine : milieu de la façade. ──
  const Usine: React.FC<any> = ({ o, t, lod }) => { const l = o.r || 12, d = 8, H = 5.6, c = o.c || '#b5654a', c2 = o.c2 || '#f6c21f', nom = String(o.txt || 'FACTORY'), g = o.graine || nom, nd = Math.max(2, Math.round(l / 4));
    return <group>
      <group position={[0, 0, -d / 2]}>
        <Bx p={[0, 0.3, 0]} s={[l + 0.2, 0.6, d + 0.2]} c="#6b6f7a" /><Bx p={[0, H / 2, 0]} s={[l, H, d]} c="#ffffff" map={h.briques(c, nuance(c, 0.78), [Math.round(l * 1.2), 9])} />
        <Peau p={[0, 4.2, d / 2 + 0.012]} s={[l - 0.6, 1.5]} map={fac(nuance(c, 0.86), Math.round(l / 1.4), 1, g + 'h')} emi={NUIT ? fac(nuance(c, 0.86), Math.round(l / 1.4), 1, g + 'h', true) : null} />
        {Array.from({ length: nd }, (_, i) => { const w = l / nd, x = -l / 2 + w / 2 + i * w; return <group key={i} position={[x, H, 0]}><Bx p={[-w * 0.05, 0.62, 0]} s={[w * 1.02, 0.12, d]} rot={[0, 0, 0.42]} c="#7a8292" rug={0.5} /><Bx p={[w / 2 - 0.06, 0.62, 0]} s={[0.1, 1.3, d - 0.2]} c={NUIT ? '#ffe2a8' : '#a9d6f2'} rug={0.15} emi={CHAUD} emiI={NUIT ? 0.7 : 0} /></group>; })}
        {[[-l * 0.3, -1.2, 5.5], [-l * 0.3 + 1.7, -1.6, 7]].map(([x, z, ht], i) => <group key={i} position={[x, H, z]}><Cy p={[0, ht / 2, 0]} r={0.62} r2={0.46} h={ht} c="#8a5a4a" seg={16} /><Cy p={[0, ht - 0.5, 0]} r={0.5} h={0.4} c="#e3342b" seg={16} /><Cy p={[0, ht + 0.06, 0]} r={0.52} h={0.14} c="#3a3f4a" seg={16} /><Fumee p={[0, ht + 0.5, 0]} t={t + i * 1.7} c={NUIT ? '#6b7388' : '#d9dde6'} /></group>)}
        {!lod && <group position={[l / 2 + 1.5, 0, 1]}>{[[-0.7, -0.7], [0.7, -0.7], [-0.7, 0.7], [0.7, 0.7]].map(([x, z], i) => <Bx key={i} p={[x, 0.5, z]} s={[0.14, 1, 0.14]} c="#5a6072" />)}<Cy p={[0, 2.4, 0]} r={1.1} h={2.9} c="#c9ccd3" seg={18} rug={0.35} /><Sp p={[0, 3.85, 0]} r={1.1} s={[1, 0.35, 1]} c="#c9ccd3" rug={0.35} /><Cy p={[-1.3, 2.0, 0]} r={0.11} h={2.6} rot={[0, 0, Math.PI / 2]} c="#8f97a3" seg={8} rug={0.4} /></group>}
      </group>
      {/* le grand portail roulant, la porte du personnel, l'enseigne */}
      <Bx p={[-l * 0.2, 1.75, 0.03]} s={[3.6, 3.5, 0.1]} c="#5a6072" /><Bx p={[-l * 0.2, 1.7, 0.08]} s={[3.3, 3.3, 0.06]} c="#ffffff" map={rayures('#aeb4bf', '#8f97a3', [1, 12], true)} rug={0.5} />
      <Bx p={[-l * 0.2, 3.6, 0.08]} s={[3.7, 0.24, 0.22]} map={rayures('#f6c21f', '#20222a', [10, 1])} c="#ffffff" />
      <Bx p={[l * 0.12, 1.15, 0.05]} s={[1.05, 2.3, 0.08]} c="#3a5f8a" /><Bx p={[l * 0.12, 1.7, 0.1]} s={[0.5, 0.6, 0.02]} c={NUIT ? '#ffe2a8' : VITRE} emi={CHAUD} emiI={NUIT ? 0.8 : 0} ombre={false} /><Sp p={[l * 0.12, 2.65, 0.2]} r={0.12} c="#fff3d0" emi="#ffe2a0" emiI={NUIT ? 2 : 0.3} />
      <Bx p={[l * 0.26, 3.0, 0.09]} s={[Math.min(l * 0.42, 5.4) + 0.3, 1.5, 0.14]} c="#2a2f3a" /><Enseigne p={[l * 0.26, 3.0, 0.165]} s={[Math.min(l * 0.42, 5.4), 1.24]} txt={nom} fond={c2} encre="#20222a" />
      <Cy p={[0, 5.0, 0.16]} r={0.12} h={l - 0.6} rot={[0, 0, Math.PI / 2]} c="#8f97a3" seg={8} rug={0.4} /><Cy p={[l / 2 - 0.5, 2.6, 0.16]} r={0.12} h={4.8} c="#8f97a3" seg={8} rug={0.4} />
      {!lod && <><group position={[l * 0.36, 0, 1.0]}><Bx p={[0, 0.07, 0]} s={[1.5, 0.14, 1.1]} c="#a8743c" /><Bx p={[-0.35, 0.5, 0]} s={[0.7, 0.7, 0.7]} c="#c98d50" map={dalles('#c98d50', '#8a5a2e', [1, 1])} /><Bx p={[0.38, 0.5, 0.05]} s={[0.7, 0.7, 0.7]} c="#c98d50" map={dalles('#c98d50', '#8a5a2e', [1, 1])} /><Bx p={[0, 1.2, 0]} s={[0.7, 0.7, 0.7]} c="#d9a060" map={dalles('#d9a060', '#8a5a2e', [1, 1])} /></group>
        {[0, 1].map((i) => <group key={i} position={[l * 0.46 - i * 0.8, 0, 0.5 + i * 0.5]}><Cy p={[0, 0.5, 0]} r={0.34} h={1} c={i ? '#2f7fd0' : '#e3342b'} seg={14} rug={0.5} /><Cy p={[0, 0.75, 0]} r={0.355} h={0.05} c="#3a3f4a" seg={14} /></group>)}</>}
      {NUIT && !lod && <pointLight position={[l * 0.2, 3.2, 2.6]} color="#ffdca0" intensity={8} distance={10} decay={1.6} />}
    </group>; };

  // ── le mobilier de rue ────────────────────────────────────────────────────────────────────
  const Lampadaire: React.FC<any> = ({ o }) => <><Cy p={[0, 0.2, 0]} r={0.16} r2={0.09} h={0.4} c="#2a2f3a" seg={10} /><Cy p={[0, 1.9, 0]} r={0.06} h={3.4} c="#2a2f3a" seg={8} /><Bx p={[0.32, 3.6, 0]} s={[0.76, 0.07, 0.07]} c="#2a2f3a" /><Bx p={[0.62, 3.52, 0]} s={[0.4, 0.1, 0.24]} c="#2a2f3a" />
    <Sp p={[0.62, 3.44, 0]} r={0.16} s={[1.1, 0.5, 0.7]} c={o.c || '#fff6d0'} emi={o.c || '#fff6d0'} emiI={NUIT ? 2.2 : 0.5} />{(o.lum ?? 8) > 0 && <pointLight position={[0.62, 3.2, 0]} color={o.c || '#ffe2a8'} intensity={o.lum ?? 8} distance={9} decay={1.6} />}</>;
  const ArbreVille: React.FC<any> = ({ o }) => <><Bx p={[0, 0.03, 0]} s={[1.3, 0.06, 1.3]} c="#5a6072" /><Bx p={[0, 0.04, 0]} s={[1.0, 0.07, 1.0]} c="#6b4a2e" /><Cy p={[0, 1.2, 0]} r={0.16} r2={0.12} h={2.4} c="#8a5a2e" seg={10} />
    <Sp p={[0, 3.1, 0]} r={1.1} c={o.c || '#4caf50'} rug={0.9} /><Sp p={[0.6, 2.7, 0.2]} r={0.7} c={nuance(o.c || '#4caf50', 1.1)} rug={0.9} /><Sp p={[-0.55, 2.8, -0.25]} r={0.75} c={nuance(o.c || '#4caf50', 0.9)} rug={0.9} /><Sp p={[0.1, 3.7, -0.1]} r={0.6} c={nuance(o.c || '#4caf50', 1.08)} rug={0.9} /></>;
  const Bouche: Fab = (o) => <><Cy p={[0, 0.06, 0]} r={0.2} h={0.12} c={nuance(o.c || '#e3342b', 0.8)} seg={12} /><Cy p={[0, 0.42, 0]} r={0.14} h={0.6} c={o.c || '#e3342b'} seg={12} /><Sp p={[0, 0.74, 0]} r={0.15} c={o.c || '#e3342b'} /><Cy p={[0, 0.9, 0]} r={0.05} h={0.1} c="#d9dde6" seg={6} />
    <Cy p={[0, 0.48, 0]} r={0.07} h={0.46} rot={[0, 0, Math.PI / 2]} c="#d9dde6" seg={8} rug={0.4} /><Cy p={[0, 0.48, 0.14]} r={0.08} h={0.1} rot={[Math.PI / 2, 0, 0]} c="#d9dde6" seg={8} rug={0.4} /></>;
  const Poubelle: Fab = (o) => <><Cy p={[0, 0.45, 0]} r={0.26} r2={0.3} h={0.9} c={o.c || '#2f6b4a'} seg={14} /><Cy p={[0, 0.93, 0]} r={0.32} h={0.08} c={nuance(o.c || '#2f6b4a', 0.75)} seg={14} /><Sp p={[0, 0.96, 0]} r={0.3} s={[1, 0.4, 1]} c={nuance(o.c || '#2f6b4a', 0.85)} /><Bx p={[0, 0.6, 0.29]} s={[0.26, 0.2, 0.02]} c="#fbfbfb" /></>;
  const BoiteLettres: Fab = (o) => <>{[-0.2, 0.2].map((x) => <Bx key={x} p={[x, 0.2, 0]} s={[0.07, 0.4, 0.07]} c="#1f3f7a" />)}<Bx p={[0, 0.78, 0]} s={[0.6, 0.8, 0.5]} c={o.c || '#2f5fb0'} /><Cy p={[0, 1.18, 0]} r={0.3} h={0.5} rot={[Math.PI / 2, 0, 0]} c={o.c || '#2f5fb0'} seg={16} /><Bx p={[0, 1.05, 0.26]} s={[0.4, 0.07, 0.02]} c="#16161c" /><Enseigne p={[0, 0.7, 0.256]} s={[0.44, 0.2]} txt={o.txt || 'MAIL'} fond={o.c || '#2f5fb0'} /></>;
  const FeuRouge: Fab = (o, t) => { const k = Math.floor(t / 2.2) % 3; return <><Cy p={[0, 0.15, 0]} r={0.14} h={0.3} c="#2a2f3a" seg={10} /><Cy p={[0, 1.7, 0]} r={0.06} h={3.4} c="#2a2f3a" seg={8} /><Bx p={[0, 3.3, 0.06]} s={[0.36, 1.0, 0.3]} c="#20222a" />
    {['#ff3b30', '#ffcc00', '#34c759'].map((c, i) => <Sp key={c} p={[0, 3.6 - i * 0.3, 0.2]} r={0.11} c={c} emi={c} emiI={(o.n ?? k) === i ? 2.4 : 0.08} />)}</>; };
  const Stop: Fab = (o) => <><Cy p={[0, 1.2, 0]} r={0.04} h={2.4} c="#d9dde6" seg={8} rug={0.4} /><Cy p={[0, 2.5, 0]} r={0.46} h={0.05} rot={[Math.PI / 2, Math.PI / 8, 0]} c={o.c || '#e3342b'} seg={8} /><Enseigne p={[0, 2.5, 0.03]} s={[0.66, 0.3]} txt={o.txt || 'STOP'} fond={o.c || '#e3342b'} /></>;
  const Plot: Fab = (o) => <><Bx p={[0, 0.03, 0]} s={[0.46, 0.06, 0.46]} c={o.c || '#f5701f'} /><mesh position={[0, 0.4, 0]} castShadow><coneGeometry args={[0.17, 0.72, 12]} /><meshStandardMaterial color={o.c || '#f5701f'} roughness={0.6} /></mesh><Cy p={[0, 0.38, 0]} r={0.1} r2={0.075} h={0.12} c="#ffffff" seg={12} /></>;
  const ArretBus: Fab = (o) => <>{[-1.4, 1.4].map((x) => <Bx key={x} p={[x, 1.25, -0.4]} s={[0.08, 2.5, 0.08]} c="#3a3f4a" />)}<Bx p={[0, 2.55, 0]} s={[3.2, 0.1, 1.3]} c={o.c || '#2f7fd0'} /><Bx p={[0, 1.4, -0.42]} s={[2.8, 2.0, 0.03]} c={VITRE} rug={0.05} op={0.3} />
    <Bx p={[0, 0.5, -0.15]} s={[2.2, 0.08, 0.42]} c="#c98d50" />{[-0.9, 0.9].map((x) => <Bx key={x} p={[x, 0.25, -0.15]} s={[0.08, 0.5, 0.4]} c="#5a6072" />)}<Bx p={[1.52, 2.0, 0.4]} s={[0.06, 0.6, 0.7]} c="#fbfbfb" /><Enseigne p={[1.555, 2.0, 0.4]} rot={[0, Math.PI / 2, 0]} s={[0.6, 0.4]} txt={o.txt || 'BUS'} fond={o.c || '#2f7fd0'} /></>;
  const Fontaine: Fab = (o, t) => <><Cy p={[0, 0.3, 0]} r={2.2} h={0.6} c={o.c || '#d9dde6'} seg={28} /><Cy p={[0, 0.56, 0]} r={1.95} h={0.1} c="#5fc3f0" seg={28} rug={0.1} /><Cy p={[0, 1.1, 0]} r={0.3} h={1.6} c={o.c || '#d9dde6'} seg={14} /><Cy p={[0, 1.95, 0]} r={0.2} r2={0.9} h={0.3} c={o.c || '#d9dde6'} seg={20} /><Cy p={[0, 2.08, 0]} r={0.8} h={0.06} c="#5fc3f0" seg={20} rug={0.1} />
    {Array.from({ length: 8 }, (_, i) => { const k = (t * 0.9 + i / 8) % 1, a = i * 0.785; return <Sp key={i} p={[Math.cos(a) * k * 1.3, 2.2 + Math.sin(k * Math.PI) * 0.9 - k * 1.4, Math.sin(a) * k * 1.3]} r={0.09} c="#bfe9ff" rug={0.1} op={0.8} />; })}<Sp p={[0, 2.45, 0]} r={0.16} c="#bfe9ff" rug={0.1} op={0.8} /></>;
  const Jardiniere: Fab = (o) => <><Bx p={[0, 0.25, 0]} s={[1.8, 0.5, 0.6]} c={o.c || '#8a5a2e'} /><Bx p={[0, 0.5, 0]} s={[1.66, 0.06, 0.46]} c="#5a3a22" />{[-0.6, -0.2, 0.2, 0.6].map((x, i) => <group key={x}><Sp p={[x, 0.68, 0]} r={0.2} c="#3f9d48" rug={0.9} /><Sp p={[x + 0.05, 0.86, 0.04]} r={0.1} c={['#e3342b', '#f6c21f', '#f08ab0', '#ffffff'][i]} /></group>)}</>;

  // ── l'intérieur d'un café, d'un restaurant, d'une boutique ─────────────────────────────────────────
  const MachineCafe: React.FC<any> = ({ p = [0, 0, 0] }) => <group position={p}><Bx p={[0, 0.3, 0]} s={[0.8, 0.6, 0.5]} c="#c9ccd3" rug={0.25} /><Bx p={[0, 0.63, -0.03]} s={[0.84, 0.08, 0.5]} c="#e3342b" rug={0.3} /><Bx p={[0, 0.05, 0.2]} s={[0.76, 0.05, 0.3]} c="#3a3f4a" />
    {[-0.2, 0.2].map((x) => <group key={x}><Cy p={[x, 0.34, 0.27]} r={0.06} h={0.1} c="#3a3f4a" seg={10} /><Cy p={[x, 0.13, 0.27]} r={0.05} r2={0.06} h={0.1} c="#ffffff" seg={10} /></group>)}{[-0.22, 0, 0.22].map((x) => <Cy key={x} p={[x, 0.72, -0.03]} r={0.06} r2={0.075} h={0.1} c="#ffffff" seg={10} />)}<Sp p={[0.33, 0.45, 0.26]} r={0.03} c="#34c759" emi="#34c759" emiI={2} /></group>;
  const Vitrine: React.FC<any> = ({ p = [0, 0, 0], l = 1.3 }) => <group position={p}><Bx p={[0, 0.03, 0]} s={[l, 0.06, 0.5]} c="#fbfbfb" /><Bx p={[0, 0.3, 0]} s={[l, 0.03, 0.46]} c="#fbfbfb" /><Bx p={[0, 0.3, 0]} s={[l, 0.56, 0.5]} c={VITRE} rug={0.05} op={0.22} /><Bx p={[0, 0.6, 0]} s={[l + 0.04, 0.05, 0.54]} c="#d9dde6" rug={0.3} />
    {Array.from({ length: Math.floor(l / 0.3) }, (_, i) => <group key={i} position={[-l / 2 + 0.2 + i * 0.3, 0, 0]}><Cy p={[0, 0.1, 0]} r={0.1} h={0.1} c={['#f6d9b8', '#6b4a2e', '#f08ab0', '#f6c21f'][i % 4]} seg={12} /><Sp p={[0, 0.17, 0]} r={0.035} c="#e3342b" /><mesh position={[0, 0.38, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[0.07, 0.04, 8, 14]} /><meshStandardMaterial color={['#f08ab0', '#c98d50', '#8a5a2e'][i % 3]} roughness={0.5} /></mesh></group>)}</group>;
  const Comptoir: Fab = (o) => { const l = o.r || 4, c = o.c || '#8a5a2e'; return <>
    <Bx p={[0, 0.06, 0]} s={[l, 0.12, 0.7]} c="#2a2f3a" /><Bx p={[0, 0.6, 0]} s={[l, 0.96, 0.74]} c="#ffffff" map={rayures(c, nuance(c, 0.86), [Math.round(l * 3), 1])} /><Bx p={[0, 1.1, 0.03]} s={[l + 0.16, 0.08, 0.92]} c={o.c2 || '#f1ece2'} rug={0.35} />
    <MachineCafe p={[-l / 2 + 0.7, 1.14, -0.1]} /><Vitrine p={[l * 0.12, 1.14, 0]} l={Math.min(1.5, l * 0.36)} />
    <group position={[l / 2 - 0.55, 1.14, -0.05]}><Bx p={[0, 0.14, 0]} s={[0.5, 0.28, 0.42]} c="#3a3f4a" /><Bx p={[0, 0.42, -0.1]} s={[0.4, 0.3, 0.04]} rot={[-0.3, 0, 0]} c="#16161c" /><Bx p={[0, 0.42, -0.075]} s={[0.34, 0.22, 0.02]} rot={[-0.3, 0, 0]} c="#7ad0ff" emi="#7ad0ff" emiI={0.8} ombre={false} /></group>
    {[0, 1, 2].map((i) => <Cy key={i} p={[-l * 0.18 + i * 0.01, 1.2 + i * 0.07, 0.22]} r={0.07} r2={0.085} h={0.12} c="#ffffff" seg={10} />)}<Cy p={[-l * 0.3, 1.24, 0.25]} r={0.09} h={0.2} c="#c98d50" seg={10} op={0.9} /></>; };
  const Tabouret: Fab = (o) => <><Cy p={[0, 0.02, 0]} r={0.24} h={0.04} c="#3a3f4a" seg={14} /><Cy p={[0, 0.4, 0]} r={0.035} h={0.76} c="#d9dde6" seg={8} rug={0.3} /><mesh position={[0, 0.3, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.17, 0.02, 6, 16]} /><meshStandardMaterial color="#d9dde6" roughness={0.3} /></mesh><Cy p={[0, 0.82, 0]} r={0.23} h={0.1} c={o.c || '#e3342b'} seg={16} /></>;
  const Banquette: Fab = (o) => { const l = o.r || 2.4, c = o.c || '#c0392b'; return <><Bx p={[0, 0.2, 0]} s={[l, 0.4, 0.7]} c="#6b4a2e" /><Bx p={[0, 0.5, 0.04]} s={[l - 0.06, 0.2, 0.66]} c={c} rug={0.85} /><Bx p={[0, 0.98, -0.28]} s={[l, 1.16, 0.16]} c={c} rug={0.85} />{Array.from({ length: Math.round(l / 0.8) }, (_, i) => <Sp key={i} p={[-l / 2 + 0.4 + i * 0.8, 1.1, -0.19]} r={0.04} c={nuance(c, 0.7)} />)}</>; };
  const Suspension: Fab = (o) => <><Cy p={[0, 0.5, 0]} r={0.012} h={1.0} c="#20222a" seg={6} /><Cy p={[0, -0.12, 0]} r={0.3} r2={0.1} h={0.28} c={o.c || '#2a2f3a'} seg={16} /><Sp p={[0, -0.22, 0]} r={0.1} c="#fff3d0" emi="#ffe2a0" emiI={2} />{(o.lum ?? 5) > 0 && <pointLight position={[0, -0.5, 0]} color="#ffdca0" intensity={o.lum ?? 5} distance={7} decay={1.6} />}</>;
  const Cadre: Fab = (o) => <><Bx p={[0, 0, 0]} s={[1.0, 0.8, 0.06]} c={o.c2 || '#6b4a2e'} /><Bx p={[0, 0, 0.035]} s={[0.86, 0.66, 0.01]} c="#ffffff" map={art(o.c || '#f08a3c', o.graine || 'cadre')} ombre={false} /></>;
  const Menu: Fab = (o) => <><Bx p={[0, 0, 0]} s={[2.2, 1.3, 0.07]} c="#8a5a2e" /><Enseigne p={[0, 0, 0.04]} s={[2.04, 1.14]} txt={o.txt || 'MENU|COFFEE  $2|DONUT  $1'} fond={o.c || '#262b28'} encre={o.encre || '#f4f1e4'} /></>;
  const EtagereMurale: Fab = (o) => <><Bx p={[0, 0, 0.14]} s={[1.8, 0.06, 0.3]} c={o.c || '#8a5a2e'} />{[-0.7, 0.7].map((x) => <Bx key={x} p={[x, -0.1, 0.1]} s={[0.05, 0.2, 0.22]} c="#3a3f4a" />)}
    {[0, 1, 2, 3, 4].map((i) => i % 2 ? <Cy key={i} p={[-0.7 + i * 0.35, 0.17, 0.14]} r={0.08} h={0.28} c={['#f08ab0', '#3fae5a', '#f6c21f'][i % 3]} seg={10} rug={0.3} /> : <group key={i}><Cy p={[-0.7 + i * 0.35, 0.09, 0.14]} r={0.07} r2={0.085} h={0.12} c="#ffffff" seg={10} /><Cy p={[-0.7 + i * 0.35, 0.21, 0.14]} r={0.07} r2={0.085} h={0.12} c="#ffffff" seg={10} /></group>)}</>;
  // Sans couleur : on voit dehors (le ciel, la ville), avec des rideaux. Avec « c » : une vitre de cette couleur (allumée, éteinte), pour une façade.
  const FenetreInt: Fab = (o) => <><Bx p={[0, 0, 0]} s={[1.7, 1.5, 0.08]} c="#fbfbfb" />{o.c ? <Bx p={[0, 0, 0.03]} s={[1.5, 1.3, 0.04]} c={o.c} emi={o.c} emiI={0.4} rug={0.2} ombre={false} /> : <Bx p={[0, 0, 0.03]} s={[1.5, 1.3, 0.04]} c="#ffffff" map={vue()} emi="#ffffff" emiI={NUIT ? 0.12 : 0.3} rug={0.2} ombre={false} />}
    <Bx p={[0, 0, 0.06]} s={[0.06, 1.3, 0.03]} c="#fbfbfb" ombre={false} /><Bx p={[0, 0, 0.06]} s={[1.5, 0.06, 0.03]} c="#fbfbfb" ombre={false} /><Bx p={[0, -0.8, 0.12]} s={[1.9, 0.08, 0.28]} c="#f1ece2" />
    {!o.c && <><Cy p={[0, 0.9, 0.12]} r={0.03} h={2.3} rot={[0, 0, Math.PI / 2]} c="#8a5a2e" seg={8} />{[-1, 1].map((k) => <Bx key={k} p={[k * 0.92, 0.02, 0.12]} s={[0.36, 1.72, 0.06]} c={o.c2 || '#f6c7a0'} rug={0.9} />)}</>}</>;
  const Porte: Fab = (o) => <><Bx p={[0, 1.16, -0.02]} s={[1.32, 2.36, 0.1]} c="#fbfbfb" /><Bx p={[0, 1.1, 0.02]} s={[1.1, 2.2, 0.1]} c={o.c || '#8a5a2e'} />{[0.55, 1.55].map((y) => <Bx key={y} p={[0, y, 0.075]} s={[0.76, 0.76, 0.02]} c={nuance(o.c || '#8a5a2e', 0.86)} />)}<Sp p={[0.4, 1.05, 0.11]} r={0.06} c="#e2b23a" rug={0.3} /></>;

  // ── la fête foraine ───────────────────────────────────────────────────────────────────────
  const Toile: React.FC<any> = ({ p, r, ht, c, sx = 1, sz = 1, n = 10 }) => <group position={p} scale={[sx, 1, sz]}><mesh rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[r, ht, 4]} /><meshStandardMaterial color="#ffffff" map={rayures(c, '#ffffff', [n, 1])} roughness={0.8} flatShading /></mesh></group>;
  // Un stand de foire : comptoir rayé, toit de toile, lots accrochés au fond. « txt » = son enseigne, « r » = sa largeur.
  const Stand: Fab = (o) => { const c = o.c || '#e3342b', l = o.r || 3; return <>
    <Bx p={[0, 0.5, 0.5]} s={[l, 1.0, 0.5]} c="#ffffff" map={rayures(c, '#ffffff', [Math.round(l * 2.5), 1])} /><Bx p={[0, 1.03, 0.5]} s={[l + 0.14, 0.07, 0.62]} c="#8a5a2e" />
    <Bx p={[0, 1.3, -0.75]} s={[l, 2.6, 0.08]} c={nuance(c, 0.72)} /><Bx p={[0, 1.75, -0.6]} s={[l - 0.3, 0.06, 0.26]} c="#8a5a2e" /><Bx p={[0, 1.15, -0.6]} s={[l - 0.3, 0.06, 0.26]} c="#8a5a2e" />
    {Array.from({ length: Math.max(3, Math.round(l * 1.6)) }, (_, i) => { const x = -l / 2 + 0.4 + (i * (l - 0.8)) / (Math.max(3, Math.round(l * 1.6)) - 1); return <group key={i}><Sp p={[x, 1.98, -0.6]} r={0.17} c={VIFS[i % VIFS.length]} rug={0.4} /><Bx p={[x, 1.33, -0.6]} s={[0.26, 0.3, 0.2]} c={VIFS[(i + 3) % VIFS.length]} /></group>; })}
    {[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, k], i) => <Bx key={i} p={[a * (l / 2 - 0.05), 1.35, k * 0.72]} s={[0.1, 2.7, 0.1]} c="#fbfbfb" />)}
    <Toile p={[0, 3.25, 0]} r={1} ht={1.1} c={c} sx={(l + 0.6) / 1.414} sz={2.3 / 1.414} /><Bx p={[0, 2.62, 0.84]} s={[l + 0.4, 0.26, 0.05]} c={c} />
    <Bx p={[0, 3.05, 0.86]} s={[Math.min(l, 2.6) + 0.1, 0.5, 0.06]} c="#fbfbfb" /><Enseigne p={[0, 3.05, 0.895]} s={[Math.min(l, 2.6), 0.42]} txt={o.txt || 'PRIZES'} fond="#fbfbfb" encre={nuance(c, 0.8)} />
    {[-0.5, -0.36, -0.43].map((x, i) => <Cy key={i} p={[x, i === 2 ? 1.32 : 1.14, 0.5]} r={0.065} h={0.16} c={i === 2 ? '#2f7fd0' : '#f6c21f'} seg={10} rug={0.3} />)}<Sp p={[l / 2 - 0.5, 1.2, 0.5]} r={0.13} c="#ffffff" /></>; };
  // Le chapiteau : une grande tente de cirque rayée, son drapeau, son entrée.
  const Chapiteau: Fab = (o, t) => { const c = o.c || '#e3342b'; return <>
    <mesh position={[0, 1.4, 0]} castShadow receiveShadow><cylinderGeometry args={[4, 4, 2.8, 16]} /><meshStandardMaterial color="#ffffff" map={rayures(c, '#ffffff', [16, 1])} roughness={0.8} /></mesh>
    <mesh position={[0, 4.4, 0]} castShadow><coneGeometry args={[4.6, 3.4, 16]} /><meshStandardMaterial color="#ffffff" map={rayures(c, '#ffffff', [16, 1])} roughness={0.8} /></mesh>
    <Cy p={[0, 2.86, 0]} r={4.62} h={0.24} c={c} seg={16} /><Bx p={[0, 1.1, 3.96]} s={[1.5, 2.2, 0.14]} c="#2a1f3a" /><Bx p={[0, 2.4, 4.02]} s={[2.2, 0.5, 0.1]} c="#f6c21f" /><Enseigne p={[0, 2.4, 4.075]} s={[2.0, 0.4]} txt={o.txt || 'CIRCUS'} fond="#f6c21f" encre="#20222a" />
    <Drapeau p={[0, 6.0, 0]} c={o.c2 || '#f6c21f'} t={t} ht={1.8} /></>; };
  // La grande roue : elle tourne.
  const GrandeRoue: Fab = (o, t) => { const R = 6, a0 = t * 0.22, c = o.c || '#e3342b'; return <>
    {[-1, 1].map((k) => <group key={k}><Bx p={[k * 2.2, 3.9, 0]} s={[0.3, 8.4, 0.3]} rot={[0, 0, k * 0.28]} c="#d9dde6" rug={0.4} /></group>)}<Bx p={[0, 0.15, 0]} s={[6.4, 0.3, 2.4]} c="#5a6072" />
    <group position={[0, 7.6, 0]}><Cy p={[0, 0, 0]} r={0.5} h={1.3} rot={[Math.PI / 2, 0, 0]} c="#f6c21f" seg={14} />
      <group rotation={[0, 0, a0]}>{[-0.5, 0.5].map((z) => <mesh key={z} position={[0, 0, z]}><torusGeometry args={[R, 0.11, 8, 48]} /><meshStandardMaterial color={c} roughness={0.5} /></mesh>)}
        {Array.from({ length: 8 }, (_, i) => <Bx key={i} p={[0, 0, 0]} s={[R * 2, 0.08, 0.08]} rot={[0, 0, (i * Math.PI) / 8]} c="#fbfbfb" />)}</group>
      {Array.from({ length: 8 }, (_, i) => { const a = a0 + (i * Math.PI) / 4; return <group key={i} position={[Math.cos(a) * R, Math.sin(a) * R - 0.6, 0]}><Bx p={[0, 0, 0]} s={[1.0, 0.8, 0.9]} c={VIFS[i % VIFS.length]} /><Bx p={[0, 0.55, 0]} s={[1.1, 0.1, 1.0]} c="#fbfbfb" /><Bx p={[0, 0.3, 0]} s={[0.05, 0.6, 0.05]} c="#d9dde6" /></group>; })}
    </group></>; };
  // Une guirlande de fanions tendue sur « r » de long (le long de x), à la hauteur de « p ».
  const Fanions: Fab = (o) => { const l = o.r || 8, n = Math.round(l / 0.55); return <><Cy p={[0, 0, 0]} r={0.015} h={l} rot={[0, 0, Math.PI / 2]} c="#fbfbfb" seg={6} />
    {Array.from({ length: n }, (_, i) => <mesh key={i} position={[-l / 2 + 0.3 + (i * (l - 0.6)) / (n - 1), -0.2 - Math.sin((i / (n - 1)) * Math.PI) * 0.12, 0]} rotation={[Math.PI, 0, 0]} scale={[1, 1, 0.15]}><coneGeometry args={[0.17, 0.36, 3]} /><meshStandardMaterial color={VIFS[i % VIFS.length]} roughness={0.7} side={2} /></mesh>)}</>; };

  // ── la chaussée ─────────────────────────────────────────────────────────────────────────
  const Route: Fab = (o) => { const s = Array.isArray(o.s) ? o.s : [60, 1, 8]; return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 0]} receiveShadow><planeGeometry args={[s[0], s[2]]} /><meshStandardMaterial map={asphalte([Math.max(1, Math.round(s[0] / 4)), 1])} roughness={0.9} /></mesh>; };
  const Trottoir: Fab = (o) => { const s = Array.isArray(o.s) ? o.s : [60, 1, 5]; return <><mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow><planeGeometry args={[s[0], s[2]]} /><meshStandardMaterial map={dalles(o.c || '#d3d0c8', '#b3b0a8', [Math.round(s[0] / 1.2), Math.round(s[2] / 1.2)])} roughness={0.85} /></mesh>
    <Bx p={[0, 0.06, s[2] / 2 + 0.11]} s={[s[0], 0.12, 0.22]} c="#a9a79f" /></>; };
  const Passage: Fab = (o) => { const s = Array.isArray(o.s) ? o.s : [3, 1, 8]; return <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow><planeGeometry args={[s[0], s[2]]} /><meshStandardMaterial map={zebra()} roughness={0.9} /></mesh>; };

  // ── LES TYPES ───────────────────────────────────────────────────────────────────────────
  const T: Record<string, Fab> = {
    boutique: (o, t, lod) => <Commerce o={o} t={t} lod={lod} opt={{ vitrine: 'produits' }} />,
    cafe: (o, t, lod) => <Commerce o={o} t={t} lod={lod} opt={{ nom: 'COFFEE', c: '#2f6b4a', vitrine: 'tasses', extra: terrasse('FRESH|COFFEE|$2', true) }} />,
    restaurant: (o, t, lod) => <Commerce o={o} t={t} lod={lod} opt={{ nom: 'DINER', c: '#e3342b', vitrine: 'tasses', extra: terrasse('TODAY|BURGER|$5', false) }} />,
    boulangerie: (o, t, lod) => <Commerce o={o} t={t} lod={lod} opt={{ nom: 'BAKERY', c: '#d98a2b', vitrine: 'pains', extra: (a: any) => !a.lod && <Ardoise p={[a.xp + 0.1, 0, 1.3]} rot={-0.35} txt="FRESH|BREAD" /> }} />,
    epicerie: (o, t, lod) => <Commerce o={o} t={t} lod={lod} opt={{ nom: 'MARKET', c: '#3fae5a', vitrine: 'produits', extra: (a: any) => !a.lod && <Cageots x={a.xv} n={Math.max(2, Math.floor(a.lv / 1.05))} /> }} />,
    banque: (o, t, lod) => <Public o={o} t={t} lod={lod} opt={{ nom: 'BANK', l: 8.5, et: 1, c: '#ebe5d6', c2: '#3a4a5a', colonnes: true }} />,
    mairie: (o, t, lod) => <Public o={o} t={t} lod={lod} opt={{ nom: 'CITY HALL', l: 11, et: 1, c: '#f1ece2', c2: '#2f5f8a', colonnes: true, horloge: true, dome: true, drapeau: '#e3342b' }} />,
    bibliotheque: (o, t, lod) => <Public o={o} t={t} lod={lod} opt={{ nom: 'LIBRARY', l: 9.5, et: 1, c: '#e4d6c0', c2: '#7a4a2e', colonnes: true }} />,
    hopital: (o, t, lod) => <Public o={o} t={t} lod={lod} opt={{ nom: 'HOSPITAL', l: 10.5, d: 7, et: 3, c: '#f4f6f8', c2: '#e3342b', croix: true }} />,
    police: (o, t, lod) => <Public o={o} t={t} lod={lod} opt={{ nom: 'POLICE', l: 8, et: 1, c: '#cdd6e8', c2: '#2f4f9a', lampes: '#3f8aff', drapeau: '#2f4f9a' }} />,
    ecoleBat: (o, t, lod) => <Public o={o} t={t} lod={lod} opt={{ nom: 'SCHOOL', l: 12.5, et: 1, c: '#c9694b', c2: '#f6c21f', encre: '#20222a', horloge: true, drapeau: '#e3342b' }} />,
    cinema: (o, t, lod) => <Public o={o} t={t} lod={lod} opt={{ nom: 'CINEMA', l: 8.5, et: 1, c: '#4a3a6a', c2: '#e3342b', marquise: true }} />,
    hotel: (o, t, lod) => <Public o={o} t={t} lod={lod} opt={{ nom: 'HOTEL', l: 8.5, et: 4, c: '#e8c9a8', c2: '#7b3fd0' }} />,
    usine: (o, t, lod) => <Usine o={o} t={t} lod={lod} />,
    immeuble: (o, t, lod) => <Immeuble o={o} lod={lod} />,
    gratteCiel: (o, t, lod) => <GratteCiel o={o} t={t} lod={lod} />,
    maison: (o, t, lod) => <Maison o={o} lod={lod} />,
  };
  // Le nom d'une enseigne dit de quel commerce il s'agit.
  const GENRES: [RegExp, string][] = [[/COFFEE|CAF[EÉ]|ESPRESSO|TEA\b/, 'cafe'], [/BAK|BREAD|DONUT|CAKE|PASTRY/, 'boulangerie'], [/MARKET|GROCER|FRUIT|FOOD\b|VEG/, 'epicerie'], [/PIZZA|DINER|BURGER|RESTAURANT|GRILL|NOODLE|TACO|SUSHI/, 'restaurant'],
    [/BANK/, 'banque'], [/CITY HALL|TOWN HALL|MAYOR/, 'mairie'], [/LIBRARY/, 'bibliotheque'], [/HOSPITAL|CLINIC|DOCTOR/, 'hopital'], [/POLICE|SHERIFF|JAIL/, 'police'], [/SCHOOL|ACADEMY/, 'ecoleBat'], [/CINEMA|MOVIE|THEAT/, 'cinema'], [/HOTEL|MOTEL|\bINN\b/, 'hotel'], [/FACTORY|PLANT\b|WORKS\b|INDUSTR/, 'usine']];
  const genre = (nom: string) => { const n = nom.toUpperCase(); for (const [re, g] of GENRES) if (re.test(n)) return g; return 'boutique'; };
  const LARGES = new Set(['banque', 'mairie', 'bibliotheque', 'hopital', 'police', 'ecoleBat', 'cinema', 'hotel', 'usine']);
  const DEFAUT = ['BAKERY', 'BOOKS', 'TOYS', 'FLOWERS', 'PIZZA', 'MARKET', 'BARBER', 'MUSIC', 'PETS', 'COFFEE', 'GAMES', 'LAUNDRY', 'SHOES', 'CANDY'];

  // ── LA RUE COMPLÈTE. Elle court de gauche à droite. Le centre [0, 0, 0] est sur le trottoir, devant la 1re boutique :
  // les personnages jouent devant de vraies devantures. Derrière la caméra : la chaussée, puis le trottoir d'en face.
  // « txt » = les enseignes, dans l'ordre : "COFFEE|BANK|TOYS" (la 1re au centre, puis à droite, à gauche…). ──
  const Rue: React.FC<any> = ({ o, t }) => {
    const L = o.h || 64, W = 6.4, g = o.graine || 'rue', noms: string[] = String(o.txt || '').split('|').map((s) => s.trim()).filter(Boolean);
    const zF = -3.6, zB = 2.4, RW = 8, zF2 = zB + RW + 3.6, nS = Math.max(2, Math.floor(L / W / 2));
    const ordre: number[] = [0]; for (let i = 1; i <= nS; i++) ordre.push(i, -i);
    const rang = (cote: string, liste: string[]) => { const pris = new Set<number>(), out: React.ReactNode[] = []; let iNom = 0;
      for (const k of ordre) { if (pris.has(k)) continue; pris.add(k);
        const nomme = iNom < liste.length, nom = nomme ? liste[iNom++] : DEFAUT[Math.floor(hasard(g + cote + 'n' + k) * DEFAUT.length) % DEFAUT.length];
        let type = nomme ? genre(nom) : hasard(g + cote + 't' + k) < 0.36 ? 'logement' : genre(nom); if (!nomme && LARGES.has(type)) type = 'boutique';
        const voisin = k >= 0 ? k + 1 : k - 1, large = LARGES.has(type) && Math.abs(voisin) <= nS && !pris.has(voisin); if (large) pris.add(voisin);
        const x = (large ? (k + voisin) / 2 : k) * W, lod = cote === 'b' || Math.abs(k) >= 2, et = 1 + Math.floor(hasard(g + cote + 'e' + k) * 3);
        const pos: V3 = cote === 'a' ? [x, 0, zF] : [-x, 0, zF2];
        out.push(<group key={cote + k} position={pos} rotation={[0, cote === 'a' ? 0 : Math.PI, 0]}>
          {type === 'logement' ? <group position={[0, 0, -2.5]} scale={[(W - 0.1) / 5, 1, 1]}>{T.immeuble({ n: et + 1, c: pick(MURS, g + cote + 'c' + k), graine: g + cote + k }, t, lod)}</group>
            : LARGES.has(type) ? T[type]({ txt: nomme ? nom : undefined, r: large ? 2 * W - 0.1 : W - 0.1, graine: g + cote + k }, t, lod)
            : T[type]({ txt: nom, r: W - 0.1, n: et, c: pick(VIFS, g + cote + 'v' + k + nom), graine: g + cote + k }, t, lod)}
        </group>); }
      return out; };
    const proche = noms.slice(0, 5), face = noms.slice(5);
    const fond = (z: number, cote: string) => Array.from({ length: 9 }, (_, i) => { const x = (i - 4) * 9.5 + (hasard(g + cote + 'fx' + i) - 0.5) * 3, hh = hasard(g + cote + 'fh' + i);
      return <group key={cote + i} position={[x, 0, z - (cote === 'a' ? 1 : -1) * hasard(g + cote + 'fz' + i) * 5]} rotation={[0, cote === 'a' ? 0 : Math.PI, 0]}>{hh < 0.45 ? T.gratteCiel({ h: 18 + hh * 34, c: pick(['#5f8fc4', '#6fa8b8', '#7a86c8', '#5a9a8a'], g + 'gc' + cote + i), graine: g + cote + 'g' + i }, t, true) : <group scale={[1.5, 1, 1.3]}>{T.immeuble({ n: 4 + Math.floor(hh * 6), c: pick(MURS, g + 'fm' + cote + i), graine: g + cote + 'i' + i }, t, true)}</group>}</group>; });
    return <group>
      <group position={[0, 0, (zF + zB) / 2]}>{Trottoir({ s: [L + 24, 1, zB - zF] }, t)}</group>
      <group position={[0, 0, zB + RW / 2]}>{Route({ s: [L + 24, 1, RW] }, t)}</group>
      <group position={[0, 0, (zB + RW + zF2) / 2]} rotation={[0, Math.PI, 0]}>{Trottoir({ s: [L + 24, 1, zF2 - zB - RW] }, t)}</group>
      <group position={[-9.2, 0, zB + RW / 2]}>{Passage({ s: [3, 1, RW - 0.6] }, t)}</group>
      {rang('a', proche)}{rang('b', face)}
      {fond(zF - PD - 9, 'a')}{fond(zF2 + PD + 9, 'b')}
      {[-1, 1].map((k) => <group key={k} position={[k * (L / 2 + 9), 0, zB + RW / 2]} rotation={[0, (-k * Math.PI) / 2, 0]} scale={[2.2, 1, 1.4]}>{T.immeuble({ n: 6, c: pick(MURS, g + 'bout' + k), graine: g + 'bout' + k }, t, true)}</group>)}
      {/* le mobilier, le long de la bordure : jamais dans la zone où jouent les personnages */}
      {[-19.5, -6.6, 6.6, 19.5].map((x) => <group key={x} position={[x, 0, zB - 0.5]} rotation={[0, -Math.PI / 2, 0]}><Lampadaire o={{ lum: Math.abs(x) < 8 && NUIT ? 9 : 0 }} /></group>)}
      {[-19.5, -6.6, 6.6, 19.5].map((x) => <group key={x} position={[-x + 3, 0, zB + RW + 0.5]} rotation={[0, Math.PI / 2, 0]}><Lampadaire o={{ lum: 0 }} /></group>)}
      {[-26, -13, 13, 26].map((x) => <group key={x} position={[x, 0, zB - 0.8]}><ArbreVille o={{ c: x % 2 ? '#4caf50' : '#5cb85c' }} /></group>)}
      {[-22, -4, 16].map((x) => <group key={x} position={[x, 0, zB + RW + 0.9]}><ArbreVille o={{}} /></group>)}
      <group position={[4.4, 0, zB - 0.45]}>{Bouche({}, t)}</group><group position={[-4.6, 0, zB - 0.5]}>{Poubelle({}, t)}</group>
      <group position={[9.6, 0, zB - 0.6]} rotation={[0, Math.PI, 0]}>{BoiteLettres({}, t)}</group><group position={[-11.2, 0, zB - 0.4]}>{FeuRouge({}, t)}</group>
      <group position={[10, 0, zB + RW + 1.3]} rotation={[0, Math.PI, 0]}>{ArretBus({}, t)}</group>
      <group position={[-15.5, 0, zF + 0.5]}>{objet({ t: 'banc' }, t)}</group><group position={[15.8, 0, zF + 0.45]}>{Jardiniere({}, t)}</group>
      {[[-16, zB + 1.3, 90, '#2f7fd0'], [17.5, zB + 1.3, 90, '#f6c21f'], [-6, zB + RW - 1.3, -90, '#e3342b'], [8, zB + RW - 1.3, -90, '#fbfbfb'], [24, zB + RW - 1.3, -90, '#3fae5a']].map(([x, z, r, c], i) =>
        <group key={i} position={[x as number, 0, z as number]} rotation={[0, ((r as number) * Math.PI) / 180, 0]}>{objet({ t: 'voiture', c }, t)}</group>)}
    </group>;
  };
  // La ville au loin : un anneau de tours et d'immeubles tout autour, pour qu'aucun horizon ne soit vide.
  const Horizon: Fab = (o, t) => { const n = o.n || 22, r = o.r || 52, g = o.graine || 'hz';
    return <>{Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + hasard(g + 'a' + i) * 0.12, d = r + hasard(g + 'd' + i) * 14, hh = hasard(g + 'h' + i);
      return <group key={i} position={[Math.cos(a) * d, 0, Math.sin(a) * d]} rotation={[0, -a - Math.PI / 2, 0]}>{hh < 0.5 ? T.gratteCiel({ h: 16 + hh * 44, c: pick(['#5f8fc4', '#6fa8b8', '#7a86c8', '#5a9a8a'], g + 'c' + i), graine: g + i }, t, true) : <group scale={[1.6, 1, 1.4]}>{T.immeuble({ n: 3 + Math.floor(hh * 7), c: pick(MURS, g + 'm' + i), graine: g + i }, t, true)}</group>}</group>; })}</>; };

  const out: Record<string, (o: any, t: number) => React.ReactNode> = {};
  for (const k of Object.keys(T)) out[k] = (o, t) => T[k](o, t, false);
  Object.assign(out, {
    rue: (o: any, t: number) => <Rue o={o} t={t} />, horizon: Horizon, route: Route, trottoir: Trottoir, passage: Passage,
    lampadaire: (o: any) => <Lampadaire o={o} />, arbreVille: (o: any) => <ArbreVille o={o} />, bouche: Bouche, poubelle: Poubelle, boiteLettres: BoiteLettres, feuRouge: FeuRouge, stop: Stop, plot: Plot, arretBus: ArretBus, fontaine: Fontaine, jardiniere: Jardiniere,
    stand: Stand, chapiteau: Chapiteau, grandeRoue: GrandeRoue, fanions: Fanions,
    bistro: (o: any) => <Bistro c={o.c} />, parasol: (o: any) => <Parasol c={o.c} />, ardoise: (o: any) => <Ardoise txt={o.txt} />,
    comptoir: Comptoir, machineCafe: () => <MachineCafe />, vitrine: (o: any) => <Vitrine l={o.r} />, tabouret: Tabouret, banquette: Banquette, suspension: Suspension, cadre: Cadre, menu: Menu, etagereMurale: EtagereMurale, fenetre: FenetreInt, porte: Porte,
  });
  return out;
};
