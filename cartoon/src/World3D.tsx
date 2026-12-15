// 22/11/2026 : LES STYLES EN VRAIE 3D (Roblox, Lego). Demande de l'utilisateur : « si tu fais du Roblox, tu fais
// du VRAI Roblox, DA complètement différente, comme si c'était un nouveau compte ». Référence : les Shorts « histoire
// Roblox » (maisons de banlieue, pelouse, clôture blanche, arbres en boules, salon avec canapé, lampadaires la nuit).
//
// Même mise en scène que le dessin plat (episode.json inchangé) :
//   shot.bg    → un MONDE 3D (WORLD_OF : banlieue, intérieur, ville, espace, neige, désert, mer ; jour ou nuit)
//   shot.cast  → des personnages 3D (blocs Roblox ou figurines Lego), placés selon x, avec leur expression
//   shot.items → astres en 3D (soleil, Terre, Lune, planètes) ; le reste en autocollants 2D par-dessus (rendu dans Video)
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Face, Look } from './Char';
import { LOOKS } from './Char';

export type Kind3D = 'roblox' | 'lego';
type World = 'suburb' | 'room' | 'city' | 'space' | 'snow' | 'desert' | 'sea';

// Décor 2D → monde 3D. Ce qui n'est pas listé tombe dans la banlieue.
const WORLD_OF: Record<string, World> = {
  room: 'room', bedroom: 'room', desk: 'room', kitchen: 'room', mudroom: 'room', cafe: 'room', tavern: 'room', hut: 'room',
  shop: 'room', stage: 'room', baths: 'room', latrine: 'room', hold: 'room',
  city: 'city', citynight: 'city', crowd: 'city', forum: 'city',
  space: 'space', sky: 'space', venusclouds: 'space',
  snowfield: 'snow', blizzard: 'snow', fjord: 'snow',
  scorch: 'desert', marsland: 'desert', venusland: 'desert', egypt: 'desert', nile: 'desert', flash: 'desert', storm: 'desert',
  sea: 'sea', seadeep: 'sea', island: 'sea', islandnight: 'sea', ship: 'sea', drakkar: 'sea', drakkarnight: 'sea',
};
const NIGHT3D = new Set(['bedroom', 'citynight', 'night', 'islandnight', 'drakkarnight', 'hold', 'tavern']);

// Graine fixe : un décor identique d'une image à l'autre.
const rnd = (k: string) => { let h = 2166136261; for (let i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 100000) / 100000; };

const tex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
};
const skyTex = (top: string, bottom: string) => tex(4, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); });

// ── visages (texture dessinée, un par expression) ───────────────────────────────────────────
const FACES = new Map<string, THREE.CanvasTexture>();
const faceTex = (face: Face, closed: boolean, kind: Kind3D, skin: string) => {
  const key = face + closed + kind + skin;
  if (FACES.has(key)) return FACES.get(key)!;
  const W = kind === 'lego' ? 1024 : 256;   // Lego : la texture fait le tour de la tête, le visage est au centre
  const t = tex(W, 256, (g) => {
    g.fillStyle = skin; g.fillRect(0, 0, W, 256);
    g.translate((W - 256) / 2, 0);
    g.fillStyle = '#141414'; g.strokeStyle = '#141414'; g.lineCap = 'round'; g.lineWidth = 10;
    const shut = closed || face === 'sleep' || face === 'happy' || face === 'yawn';
    const big = face === 'shock' || face === 'scared';
    for (const x of [92, 164]) {
      if (shut) { g.beginPath(); g.moveTo(x - 16, 112); g.quadraticCurveTo(x, face === 'happy' ? 96 : 124, x + 16, 112); g.stroke(); }
      else { g.beginPath(); g.ellipse(x, 110, big ? 15 : 11, big ? 22 : 17, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 3, 103, 4, 0, Math.PI * 2); g.fill(); g.fillStyle = '#141414'; }
    }
    if (face === 'angry') { g.beginPath(); g.moveTo(66, 80); g.lineTo(108, 92); g.moveTo(190, 80); g.lineTo(148, 92); g.stroke(); }
    if (face === 'sad' || face === 'cry' || face === 'scared') { g.beginPath(); g.moveTo(68, 88); g.lineTo(108, 78); g.moveTo(188, 88); g.lineTo(148, 78); g.stroke(); }
    g.beginPath();
    if (face === 'shock' || face === 'yawn') { g.ellipse(128, 178, 18, 24, 0, 0, Math.PI * 2); g.fill(); }
    else if (face === 'happy') { g.moveTo(84, 158); g.quadraticCurveTo(128, 214, 172, 158); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(96, 160, 64, 10); }
    else if (face === 'sad' || face === 'cry' || face === 'scared') { g.moveTo(98, 186); g.quadraticCurveTo(128, 160, 158, 186); g.stroke(); }
    else if (face === 'angry') { g.moveTo(100, 176); g.lineTo(156, 176); g.stroke(); }
    else if (face === 'smug') { g.moveTo(100, 172); g.quadraticCurveTo(136, 190, 162, 160); g.stroke(); }
    else if (face === 'disgust') { g.moveTo(96, 178); g.quadraticCurveTo(116, 160, 130, 176); g.quadraticCurveTo(144, 190, 162, 170); g.stroke(); }
    else if (face === 'sleep') { g.ellipse(128, 176, 9, 8, 0, 0, Math.PI * 2); g.fill(); }
    else { g.moveTo(94, 164); g.quadraticCurveTo(128, 196, 162, 164); g.stroke(); }
    if (face === 'cry') { g.fillStyle = '#5ab4f0'; g.fillRect(84, 130, 12, 40); g.fillRect(160, 130, 12, 40); }
    if (kind === 'roblox' && face !== 'happy') { g.fillStyle = 'rgba(200,90,70,.18)'; g.beginPath(); g.arc(70, 150, 16, 0, Math.PI * 2); g.arc(186, 150, 16, 0, Math.PI * 2); g.fill(); }
  });
  FACES.set(key, t);
  return t;
};

// 24/11/2026 : compteur au-dessus de la tête (âge, nombre de demandes…), comme les Shorts de référence.
// "38|+1" → « 38 » en blanc, « +1 » plus petit en rouge. Il fait toujours face à la caméra.
const TAGS = new Map<string, THREE.CanvasTexture>();
const tagTex = (txt: string) => {
  if (TAGS.has(txt)) return TAGS.get(txt)!;
  const [main, plus] = txt.split('|');
  const t = tex(512, 200, (g) => {
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.font = '900 132px "Poppins", "Arial Black", sans-serif';
    const wMain = g.measureText(main).width;
    const cx = plus ? 256 - 40 : 256;
    g.lineWidth = 22; g.strokeStyle = '#1b1b22'; g.strokeText(main, cx, 112);
    g.fillStyle = '#ffffff'; g.fillText(main, cx, 112);
    if (plus) {
      g.font = '900 70px "Poppins", "Arial Black", sans-serif';
      const px = cx + wMain / 2 + 52;
      g.lineWidth = 14; g.strokeStyle = '#1b1b22'; g.strokeText(plus, px, 58);
      g.fillStyle = '#ff3b30'; g.fillText(plus, px, 58);
    }
  });
  TAGS.set(txt, t); return t;
};
const Tag: React.FC<{ text: string; y: number }> = ({ text, y }) => (
  <sprite position={[0, y, 0]} scale={[1.7, 0.66, 1]} renderOrder={10}>
    <spriteMaterial map={tagTex(text)} transparent depthTest={false} />
  </sprite>
);

const Plastic: React.FC<{ c: string; r?: number }> = ({ c, r = 0.42 }) => <meshStandardMaterial color={c} roughness={r} metalness={0.02} />;

// ── personnage Roblox (« R6 ») ──────────────────────────────────────────────────────────────
type CP = { look: Look; face: Face; t: number; seed: number; seated?: boolean; lying?: boolean; armUp?: boolean; talk?: boolean };
const Robloxian: React.FC<CP> = ({ look, face, t, seed, seated, armUp }) => {
  const skin = look.skin || '#f2c9a0', top = look.top || '#3a7bd5', bot = look.bottom || '#2f3a4a', hair = look.hair || '#3a2a20';
  const head = useMemo(() => new RoundedBoxGeometry(0.62, 0.62, 0.62, 4, 0.14), []);
  const closed = ((t + seed * 1.7) % 3.4) > 3.25;
  const ft = faceTex(face, closed, 'roblox', skin);
  const sw = Math.sin(t * 2.4 + seed) * 0.08;
  const legRot = seated ? -Math.PI / 2 : 0;
  return (
    <group position={[0, seated ? -0.5 : 0, 0]}>
      {[-0.2, 0.2].map((x, i) => (
        <group key={x} position={[x, 0.8, 0]} rotation={[legRot + (seated ? 0 : (i ? sw : -sw) * 0.4), 0, 0]}>
          <mesh position={[0, -0.4, 0]} castShadow><boxGeometry args={[0.39, 0.8, 0.4]} /><Plastic c={bot} /></mesh>
        </group>
      ))}
      <mesh position={[0, 1.2, 0]} castShadow><boxGeometry args={[0.8, 0.8, 0.4]} /><Plastic c={top} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.6, 1.58, 0]} rotation={[s > 0 && armUp ? -2.8 : (s > 0 ? sw : -sw), 0, s * 0.04]}>
          <mesh position={[0, -0.33, 0]} castShadow><boxGeometry args={[0.38, 0.7, 0.4]} /><Plastic c={top} /></mesh>
          <mesh position={[0, -0.74, 0]} castShadow><boxGeometry args={[0.38, 0.12, 0.4]} /><Plastic c={skin} /></mesh>
        </group>
      ))}
      <group position={[0, 1.93, 0]} rotation={[0, Math.sin(t * 0.9 + seed) * 0.12, 0]}>
        <mesh geometry={head} castShadow>
          {[0, 1, 2, 3, 4, 5].map((i) => <meshStandardMaterial key={i} attach={`material-${i}`} color={i === 4 ? '#fff' : skin} map={i === 4 ? ft : null} roughness={0.5} />)}
        </mesh>
        {look.hairStyle !== 'bald' && (
          <group>
            <mesh position={[0, 0.28, -0.03]} castShadow><boxGeometry args={[0.68, 0.16, 0.66]} /><Plastic c={hair} r={0.7} /></mesh>
            <mesh position={[0, 0.06, -0.3]} castShadow><boxGeometry args={[0.66, 0.42, 0.1]} /><Plastic c={hair} r={0.7} /></mesh>
            {look.hairStyle === 'long' && <mesh position={[0, -0.2, -0.3]} castShadow><boxGeometry args={[0.7, 0.6, 0.12]} /><Plastic c={hair} r={0.7} /></mesh>}
            {look.hairStyle === 'bun' && <mesh position={[0, 0.42, -0.12]} castShadow><sphereGeometry args={[0.16, 16, 12]} /><Plastic c={hair} r={0.7} /></mesh>}
            {look.hairStyle === 'curly' && [-0.22, 0, 0.22].map((x) => <mesh key={x} position={[x, 0.36, 0]} castShadow><sphereGeometry args={[0.14, 12, 10]} /><Plastic c={hair} r={0.8} /></mesh>)}
          </group>
        )}
      </group>
    </group>
  );
};

// ── figurine Lego ───────────────────────────────────────────────────────────────────────────
const LEGO_YELLOW = '#f6c624';
const Minifig: React.FC<CP> = ({ look, face, t, seed, seated, armUp }) => {
  const top = look.top || '#c92b2b', bot = look.bottom || '#1f4fa8', hair = look.hair || '#3a2a20';
  const closed = ((t + seed * 1.7) % 3.4) > 3.25;
  const ft = faceTex(face, closed, 'lego', LEGO_YELLOW);
  const sw = Math.sin(t * 2.4 + seed) * 0.08;
  const torso = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.34, 0.44, 0.78, 4, 1); g.rotateY(Math.PI / 4); g.scale(1, 1, 0.55); return g;
  }, []);
  return (
    <group position={[0, seated ? -0.42 : 0, 0]}>
      {[-0.2, 0.2].map((x) => (
        <group key={x} position={[x, 0.72, 0]} rotation={[seated ? -Math.PI / 2 : 0, 0, 0]}>
          <mesh position={[0, -0.34, 0]} castShadow><boxGeometry args={[0.38, 0.7, 0.42]} /><Plastic c={bot} r={0.25} /></mesh>
          <mesh position={[0, -0.66, 0.06]} castShadow><boxGeometry args={[0.38, 0.1, 0.54]} /><Plastic c={bot} r={0.25} /></mesh>
        </group>
      ))}
      <mesh position={[0, 0.8, 0]} castShadow><boxGeometry args={[0.8, 0.16, 0.42]} /><Plastic c={bot} r={0.25} /></mesh>
      <mesh geometry={torso} position={[0, 1.27, 0]} castShadow><Plastic c={top} r={0.25} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.4, 1.56, 0]} rotation={[s > 0 && armUp ? -2.7 : -0.25 + (s > 0 ? sw : -sw), 0, s * 0.18]}>
          <mesh position={[0, -0.24, 0.02]} castShadow><cylinderGeometry args={[0.11, 0.13, 0.52, 14]} /><Plastic c={top} r={0.25} /></mesh>
          <mesh position={[0, -0.56, 0.06]} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[0.09, 0.045, 10, 18, Math.PI * 1.5]} /><Plastic c={LEGO_YELLOW} r={0.25} /></mesh>
        </group>
      ))}
      <mesh position={[0, 1.71, 0]} castShadow><cylinderGeometry args={[0.13, 0.13, 0.08, 16]} /><Plastic c={LEGO_YELLOW} r={0.25} /></mesh>
      <group position={[0, 1.95, 0]} rotation={[0, Math.sin(t * 0.9 + seed) * 0.12, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.27, 0.27, 0.42, 40, 1, false, -Math.PI, Math.PI * 2]} />
          <meshStandardMaterial color="#fff" map={ft} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.25, 0]} castShadow><cylinderGeometry args={[0.15, 0.15, 0.1, 20]} /><Plastic c={LEGO_YELLOW} r={0.25} /></mesh>
        {look.hairStyle !== 'bald' && (
          <mesh position={[0, 0.14, -0.02]} castShadow scale={[1, 0.8, 1]}>
            <sphereGeometry args={[0.31, 24, 16, 0, Math.PI * 2, 0, Math.PI * (look.hairStyle === 'long' ? 0.72 : 0.55)]} />
            <Plastic c={hair} r={0.3} />
          </mesh>
        )}
      </group>
    </group>
  );
};

// Mur en briques Lego : rangées décalées, joints sombres, reflet du plastique.
const BRICKS = new Map<string, THREE.CanvasTexture>();
const brickTex = (c: string) => {
  if (BRICKS.has(c)) return BRICKS.get(c)!;
  const t = tex(256, 256, (g) => {
    g.fillStyle = c; g.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 8; r++) {
      const off = r % 2 ? 32 : 0;
      for (let k = -1; k < 4; k++) {
        const x = k * 64 + off;
        g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(x + 3, r * 32 + 3, 58, 6);
        g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x, r * 32 + 29, 64, 3); g.fillRect(x + 62, r * 32, 2, 32);
      }
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2);
  BRICKS.set(c, t); return t;
};

// ── petits éléments de décor ────────────────────────────────────────────────────────────────
const Tree: React.FC<{ x: number; z: number; s?: number; c?: string; snow?: boolean }> = ({ x, z, s = 1, c = '#4f9a3a', snow }) => snow ? (
  <group position={[x, 0, z]} scale={s}>
    <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.1, 0.12, 0.6, 8]} /><meshStandardMaterial color="#5a3d28" /></mesh>
    {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.9 + i * 0.55, 0]} castShadow><coneGeometry args={[0.9 - i * 0.25, 0.9, 10]} /><meshStandardMaterial color={i === 2 ? '#f4f8ff' : '#2f6b45'} roughness={0.9} /></mesh>)}
  </group>
) : (
  <group position={[x, 0, z]} scale={s}>
    <mesh position={[0, 0.6, 0]} castShadow><cylinderGeometry args={[0.12, 0.16, 1.2, 8]} /><meshStandardMaterial color="#6b4a2f" roughness={0.9} /></mesh>
    {[[0, 1.6, 0, 0.75], [-0.45, 1.3, 0.1, 0.5], [0.45, 1.35, -0.05, 0.55], [0.1, 2.1, 0, 0.5]].map(([a, b, cz, r], i) => (
      <mesh key={i} position={[a, b, cz]} castShadow><sphereGeometry args={[r, 18, 14]} /><meshStandardMaterial color={c} roughness={0.85} /></mesh>
    ))}
  </group>
);

const House: React.FC<{ x: number; z: number; wall: string; roof: string; door: string; night: boolean; rot?: number; lego?: boolean }> = ({ x, z, wall, roof, door, night, rot = 0, lego }) => {
  const prism = useMemo(() => { const g = new THREE.CylinderGeometry(1, 1, 4.4, 3, 1); g.rotateZ(Math.PI / 2); g.scale(1, 0.7, 1.55); return g; }, []);
  const lit = night ? '#ffd27a' : '#bfe3ff';
  return (
    <group position={[x, 0, z]} rotation={[0, rot, 0]}>
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow><boxGeometry args={[4, 2.2, 2.8]} /><meshStandardMaterial color={lego ? '#fff' : wall} map={lego ? brickTex(wall) : null} roughness={lego ? 0.3 : 0.8} /></mesh>
      {!lego && [0.55, 1.05, 1.55].map((y) => <mesh key={y} position={[0, y * 1.2, 1.41]}><boxGeometry args={[4.02, 0.04, 0.02]} /><meshStandardMaterial color="#000" transparent opacity={0.12} /></mesh>)}
      <mesh geometry={prism} position={[0, 2.55, 0]} castShadow><meshStandardMaterial color={roof} roughness={0.7} /></mesh>
      <mesh position={[0.2, 0.62, 1.41]}><boxGeometry args={[0.62, 1.24, 0.06]} /><meshStandardMaterial color={door} roughness={0.6} /></mesh>
      {[-1.2, 1.25].map((wx) => (
        <group key={wx} position={[wx, 1.35, 1.42]}>
          <mesh><boxGeometry args={[0.78, 0.7, 0.05]} /><meshStandardMaterial color={lit} emissive={night ? lit : '#000'} emissiveIntensity={night ? 0.9 : 0} roughness={0.2} /></mesh>
          <mesh position={[0, 0, 0.03]}><boxGeometry args={[0.06, 0.7, 0.02]} /><meshStandardMaterial color="#fff" /></mesh>
          <mesh position={[0, 0, 0.03]}><boxGeometry args={[0.78, 0.06, 0.02]} /><meshStandardMaterial color="#fff" /></mesh>
          {[-0.48, 0.48].map((sx) => <mesh key={sx} position={[sx, 0, 0.02]}><boxGeometry args={[0.16, 0.74, 0.04]} /><meshStandardMaterial color="#f2c230" /></mesh>)}
        </group>
      ))}
      <mesh position={[1.2, 3.1, -0.4]}><boxGeometry args={[0.36, 0.8, 0.36]} /><meshStandardMaterial color="#8a3a2a" /></mesh>
    </group>
  );
};

const Fence: React.FC<{ z: number; from: number; to: number }> = ({ z, from, to }) => (
  <group>
    {Array.from({ length: Math.round((to - from) / 0.28) }).map((_, i) => <mesh key={i} position={[from + i * 0.28, 0.32, z]} castShadow><boxGeometry args={[0.12, 0.64, 0.05]} /><meshStandardMaterial color="#fafafa" roughness={0.6} /></mesh>)}
    {[0.2, 0.48].map((y) => <mesh key={y} position={[(from + to) / 2, y, z - 0.04]}><boxGeometry args={[to - from, 0.07, 0.04]} /><meshStandardMaterial color="#f4f4f4" /></mesh>)}
  </group>
);

const Lamp: React.FC<{ x: number; z: number; on: boolean }> = ({ x, z, on }) => (
  <group position={[x, 0, z]}>
    <mesh position={[0, 1.6, 0]}><cylinderGeometry args={[0.05, 0.07, 3.2, 8]} /><meshStandardMaterial color="#2b2b30" /></mesh>
    <mesh position={[0, 3.25, 0]}><boxGeometry args={[0.32, 0.34, 0.32]} /><meshStandardMaterial color="#fff6d8" emissive={on ? '#ffd88a' : '#000'} emissiveIntensity={on ? 1.6 : 0} /></mesh>
    {on && <pointLight position={[0, 3.0, 0.2]} intensity={6} distance={6} color="#ffd38a" />}
  </group>
);

// Plaque Lego : le sol couvert de plots.
const Studs: React.FC<{ color: string; w: number; d: number; z0?: number }> = ({ color, w, d, z0 = 0 }) => {
  const inst = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.07, 0.07, 0.05, 12);
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.3 });
    const nx = Math.round(w / 0.25), nz = Math.round(d / 0.25);
    const im = new THREE.InstancedMesh(g, m, nx * nz);
    const o = new THREE.Object3D(); let k = 0;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { o.position.set(-w / 2 + i * 0.25, 0.025, z0 - j * 0.25); o.updateMatrix(); im.setMatrixAt(k++, o.matrix); }
    im.receiveShadow = true; return im;
  }, [color, w, d, z0]);
  return <primitive object={inst} />;
};

// ── les mondes ──────────────────────────────────────────────────────────────────────────────
const Suburb: React.FC<{ night: boolean; kind: Kind3D }> = ({ night, kind }) => {
  const grass = night ? '#2f5a2c' : kind === 'roblox' ? '#6ccf4c' : '#5fbf3f';
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, -6]}><planeGeometry args={[60, 40]} /><meshStandardMaterial color={grass} roughness={0.95} /></mesh>
      {kind === 'lego' && <Studs color={grass} w={14} d={9} z0={0.5} />}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 1.4]} receiveShadow><planeGeometry args={[60, 1.6]} /><meshStandardMaterial color="#c9c9cf" roughness={0.9} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 4]} receiveShadow><planeGeometry args={[60, 3.6]} /><meshStandardMaterial color="#4b4d55" roughness={0.95} /></mesh>
      <Fence z={-1.2} from={-6} to={-0.9} />
      <Fence z={-1.2} from={0.9} to={6} />
      <House lego={kind === 'lego'} x={-2.6} z={-4.4} wall="#4b7fe0" roof="#5b5f6b" door="#f2c230" night={night} />
      <House lego={kind === 'lego'} x={3.4} z={-5.2} wall="#f2e6c8" roof="#8a3a2a" door="#3f8a5a" night={night} rot={-0.15} />
      <House lego={kind === 'lego'} x={-8} z={-6} wall="#e07a5f" roof="#4a4f5a" door="#fff" night={night} rot={0.2} />
      <Tree x={-5} z={-2} c={night ? '#b86a2a' : '#e8892a'} />
      <Tree x={0.4} z={-3} s={0.9} c={night ? '#3f7a32' : '#4fa83a'} />
      <Tree x={5.6} z={-2.4} s={1.1} c={night ? '#8a7a2a' : '#d9b42a'} />
      <Tree x={-1.8} z={-9} s={1.3} />
      {[-3, 3].map((x) => <Lamp key={x} x={x} z={2.3} on={night} />)}
      {!night && [[-4, 9, -18], [3, 10.5, -20], [8, 8.5, -16]].map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]}>{[[0, 0, 1.2], [1.2, 0.2, 0.9], [-1.1, 0.1, 0.8]].map(([a, b, r], j) => <mesh key={j} position={[a, b, 0]} scale={[1, 0.6, 0.6]}><sphereGeometry args={[r, 16, 12]} /><meshStandardMaterial color="#ffffff" roughness={1} /></mesh>)}</group>
      ))}
    </group>
  );
};

const Room: React.FC<{ night: boolean; kind: Kind3D }> = ({ night, kind }) => {
  const pastel = kind === 'roblox' && !night;     // intérieur de jour : murs clairs et chauds, comme les références
  const rug = useMemo(() => tex(256, 256, (g) => { const c = ['#c0392b', '#f4efe2', '#2c5aa0', '#f4efe2']; for (let i = 0; i < 16; i++) { g.fillStyle = c[i % 4]; g.fillRect(i * 16, 0, 16, 256); } }), []);
  const floor = useMemo(() => tex(256, 256, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#8a5a3a' : '#7a4e32'; g.fillRect(0, i * 32, 256, 32); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, i * 32, 256, 2); } }), []);
  floor.wrapS = floor.wrapT = THREE.RepeatWrapping; floor.repeat.set(4, 4);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, -1]}><planeGeometry args={[14, 12]} /><meshStandardMaterial map={floor} roughness={0.7} /></mesh>
      <mesh position={[0, 2.6, -4]} receiveShadow><boxGeometry args={[14, 5.2, 0.2]} /><meshStandardMaterial color={night ? '#2a3550' : pastel ? '#f8e7b5' : '#cfe0ea'} roughness={0.9} /></mesh>
      <mesh position={[-5.2, 2.6, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow><boxGeometry args={[10, 5.2, 0.2]} /><meshStandardMaterial color={night ? '#26304a' : pastel ? '#cfeaf6' : '#bdd2de'} /></mesh>
      {pastel && <mesh position={[0, 5.15, -3.85]}><boxGeometry args={[14, 0.18, 0.12]} /><meshStandardMaterial color="#ffffff" /></mesh>}
      <group position={[0.4, 2.6, -3.88]}>
        <mesh position={[0, 0, 0]}><boxGeometry args={[2.8, 2, 0.03]} /><meshStandardMaterial color={pastel ? '#ffffff' : '#2a2a32'} /></mesh>
        <mesh position={[0, 0, 0.03]}><boxGeometry args={[2.6, 1.8, 0.03]} /><meshStandardMaterial color={night ? '#0d1636' : '#9fd8ff'} emissive={night ? '#0d1636' : '#6fc4ff'} emissiveIntensity={0.4} /></mesh>
        <mesh position={[0, 0, 0.06]}><boxGeometry args={[2.7, 0.1, 0.04]} /><meshStandardMaterial color={pastel ? '#ffffff' : '#2a2a32'} /></mesh>
        <mesh position={[0, 0, 0.06]}><boxGeometry args={[0.1, 1.9, 0.04]} /><meshStandardMaterial color={pastel ? '#ffffff' : '#2a2a32'} /></mesh>
        {night && <mesh position={[0.7, 0.5, 0.06]}><circleGeometry args={[0.16, 20]} /><meshBasicMaterial color="#fff6d0" /></mesh>}
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, -0.6]} receiveShadow><planeGeometry args={[4.6, 2.8]} /><meshStandardMaterial map={rug} roughness={1} /></mesh>
      <group position={[-1.6, 0, -2.9]}>
        <mesh position={[0, 0.35, 0]} castShadow receiveShadow><boxGeometry args={[3.2, 0.7, 1.1]} /><meshStandardMaterial color="#c0392b" roughness={0.8} /></mesh>
        <mesh position={[0, 0.95, -0.42]} castShadow><boxGeometry args={[3.2, 0.9, 0.3]} /><meshStandardMaterial color="#c0392b" roughness={0.8} /></mesh>
        {[-1.7, 1.7].map((x) => <mesh key={x} position={[x, 0.55, 0]} castShadow><boxGeometry args={[0.32, 1.1, 1.1]} /><meshStandardMaterial color="#2c5aa0" roughness={0.8} /></mesh>)}
        {[-0.8, 0.8].map((x) => <mesh key={x} position={[x, 0.78, 0.05]} castShadow><boxGeometry args={[1.4, 0.16, 0.9]} /><meshStandardMaterial color="#2c5aa0" roughness={0.8} /></mesh>)}
      </group>
      <group position={[2.6, 0, -3.1]}>
        <mesh position={[0, 0.9, 0]}><cylinderGeometry args={[0.04, 0.06, 1.8, 8]} /><meshStandardMaterial color="#222" /></mesh>
        <mesh position={[0, 1.9, 0]}><cylinderGeometry args={[0.22, 0.34, 0.4, 16, 1, true]} /><meshStandardMaterial color="#fff3d0" emissive="#ffd88a" emissiveIntensity={night ? 1.4 : 0.3} side={THREE.DoubleSide} /></mesh>
        <pointLight position={[0, 1.7, 0.3]} intensity={night ? 9 : 2} distance={7} color="#ffd29a" />
      </group>
      <mesh position={[-3.4, 2.7, -3.85]}><boxGeometry args={[1, 1.2, 0.04]} /><meshStandardMaterial color="#e9b949" /></mesh>
      <mesh position={[-3.4, 2.7, -3.82]}><boxGeometry args={[0.8, 1, 0.04]} /><meshStandardMaterial color="#5fa8d3" /></mesh>
    </group>
  );
};

const City: React.FC<{ night: boolean; kind: Kind3D }> = ({ night, kind }) => {
  const win = useMemo(() => tex(128, 256, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 128, 256); for (let y = 8; y < 256; y += 32) for (let x = 10; x < 128; x += 30) { g.fillStyle = rnd(`w${x}-${y}`) > 0.45 ? '#fff' : '#333'; g.fillRect(x, y, 18, 20); } }), []);
  const blds = useMemo(() => Array.from({ length: 9 }).map((_, i) => ({ x: -9 + i * 2.3, h: 4 + rnd('h' + i) * 6, c: ['#8fa3c7', '#c7a58f', '#a7c7a0', '#d6d0c4', '#9b8fc7'][i % 5], z: -5 - rnd('z' + i) * 3 })), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, -4]}><planeGeometry args={[60, 30]} /><meshStandardMaterial color="#c4c4cc" roughness={0.9} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 3.4]} receiveShadow><planeGeometry args={[60, 3.6]} /><meshStandardMaterial color="#3d3f47" /></mesh>
      {[-4, -1.5, 1, 3.5, 6].map((x) => <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.01, 3.4]}><planeGeometry args={[1.2, 0.12]} /><meshStandardMaterial color="#f2f2f2" /></mesh>)}
      {blds.map((b, i) => (
        <mesh key={i} position={[b.x, b.h / 2, b.z]} castShadow receiveShadow>
          <boxGeometry args={[2, b.h, 2]} />
          <meshStandardMaterial color={kind === 'lego' ? '#fff' : b.c} map={kind === 'lego' ? brickTex(b.c) : null} roughness={kind === 'lego' ? 0.3 : 0.8} emissiveMap={win} emissive={night ? '#ffd27a' : '#000'} emissiveIntensity={night ? 0.9 : 0} />
        </mesh>
      ))}
      <Tree x={-2.6} z={-1.6} s={0.8} />
      <Tree x={3} z={-1.8} s={0.9} c="#3f8a3a" />
      {[-3.2, 3.2].map((x) => <Lamp key={x} x={x} z={1.6} on={night} />)}
    </group>
  );
};

const Space: React.FC = () => {
  const stars = useMemo(() => {
    const g = new THREE.BufferGeometry(); const p: number[] = [];
    for (let i = 0; i < 900; i++) { const a = rnd('sa' + i) * Math.PI * 2, b = (rnd('sb' + i) - 0.5) * Math.PI, r = 30; p.push(Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r + 4, Math.sin(a) * Math.cos(b) * r - 10); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g;
  }, []);
  return <points geometry={stars}><pointsMaterial color="#ffffff" size={0.12} sizeAttenuation /></points>;
};

const Snow: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, -6]}><planeGeometry args={[60, 40]} /><meshStandardMaterial color="#f2f6ff" roughness={1} /></mesh>
    {[[-4, -3, 1.2], [-1.5, -6, 1.6], [2.5, -4, 1.3], [5, -7, 1.8], [-6.5, -8, 2]].map(([x, z, s], i) => <Tree key={i} x={x} z={z} s={s} snow />)}
    {Array.from({ length: 80 }).map((_, i) => {
      const x = (rnd('fx' + i) - 0.5) * 10, z = -rnd('fz' + i) * 6 + 2, y = 5 - ((t * 0.6 + rnd('fy' + i) * 5) % 5);
      return <mesh key={i} position={[x + Math.sin(t + i) * 0.1, y, z]}><sphereGeometry args={[0.035, 6, 5]} /><meshBasicMaterial color="#fff" /></mesh>;
    })}
  </group>
);

const Desert: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, -6]}><planeGeometry args={[60, 40]} /><meshStandardMaterial color="#d9893f" roughness={1} /></mesh>
    {[[-3, -3, 0.8], [3.5, -5, 1.2], [-6, -7, 1.6], [1, -9, 2.2], [6, -2.5, 0.6]].map(([x, z, s], i) => (
      <mesh key={i} position={[x, s * 0.35, z]} scale={[s, s * 0.7, s]} rotation={[0, i, 0]} castShadow><dodecahedronGeometry args={[0.8, 0]} /><meshStandardMaterial color="#a8582a" roughness={0.9} flatShading /></mesh>
    ))}
  </group>
);

const Sea: React.FC<{ t: number }> = ({ t }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05 + Math.sin(t) * 0.03, -6]}><planeGeometry args={[80, 60]} /><meshStandardMaterial color="#1f8fc9" roughness={0.25} metalness={0.1} /></mesh>
    <mesh position={[0, -0.6, 0]} receiveShadow scale={[1, 0.25, 0.7]}><sphereGeometry args={[4, 32, 16]} /><meshStandardMaterial color="#f0d79a" roughness={1} /></mesh>
    <group position={[-2.2, 0.3, -1.6]}>
      <mesh position={[0, 1.2, 0]} rotation={[0, 0, 0.15]}><cylinderGeometry args={[0.08, 0.13, 2.4, 8]} /><meshStandardMaterial color="#8a6a3a" /></mesh>
      {[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[0.2 + Math.cos(i * 1.25) * 0.5, 2.4, Math.sin(i * 1.25) * 0.5]} rotation={[Math.sin(i * 1.25) * 0.6, i * 1.25, -Math.cos(i * 1.25) * 0.6]} scale={[1, 0.15, 0.35]}><sphereGeometry args={[0.7, 10, 8]} /><meshStandardMaterial color="#3fa83a" /></mesh>)}
    </group>
  </group>
);

// ── astres en 3D (le reste des objets reste en autocollants 2D) ─────────────────────────────
export const ORBS: Record<string, { c: string; r: number; glow?: boolean; ring?: boolean }> = {
  sun: { c: '#ffcf3a', r: 0.9, glow: true }, earth: { c: '#2f7fd9', r: 0.7 }, earthburnt: { c: '#b8542a', r: 0.7 },
  moon: { c: '#d8d8d0', r: 0.4 }, venus: { c: '#e6b86a', r: 0.6 }, mars: { c: '#c8562f', r: 0.55 }, planet: { c: '#9b6ad9', r: 0.7, ring: true },
};
const Orb: React.FC<{ type: string; pos: [number, number, number]; s: number; t: number }> = ({ type, pos, s, t }) => {
  const o = ORBS[type];
  const map = useMemo(() => type.startsWith('earth') ? tex(256, 128, (g) => {
    g.fillStyle = type === 'earth' ? '#2f7fd9' : '#7a2e1a'; g.fillRect(0, 0, 256, 128);
    g.fillStyle = type === 'earth' ? '#4fb84a' : '#d9792a';
    for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(rnd('cx' + i) * 256, 20 + rnd('cy' + i) * 88, 18 + rnd('cr' + i) * 26, 10 + rnd('cq' + i) * 16, rnd('ca' + i) * 3, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(0, 0, 256, 8); g.fillRect(0, 120, 256, 8);
  }) : null, [type]);
  return (
    <group position={pos} scale={s}>
      <mesh rotation={[0.3, t * 0.3, 0]} castShadow>
        <sphereGeometry args={[o.r, 40, 28]} />
        <meshStandardMaterial color={map ? '#fff' : o.c} map={map} emissive={o.glow ? o.c : '#000'} emissiveIntensity={o.glow ? 1.2 : 0} roughness={0.6} />
      </mesh>
      {o.glow && <mesh><sphereGeometry args={[o.r * 1.35, 24, 16]} /><meshBasicMaterial color="#ffb03a" transparent opacity={0.25} /></mesh>}
      {o.glow && <pointLight intensity={30} distance={14} color="#ffd27a" />}
      {o.ring && <mesh rotation={[1.2, 0, 0.3]}><torusGeometry args={[o.r * 1.6, 0.06, 8, 48]} /><meshStandardMaterial color="#d9c9a0" /></mesh>}
    </group>
  );
};

const CamRig: React.FC<{ pos: [number, number, number]; to: [number, number, number]; fov?: number }> = ({ pos, to, fov }) => {
  const camera = useThree((s: any) => s.camera);
  if (fov && camera.fov !== fov) camera.fov = fov;
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(to[0], to[1], to[2]);
  camera.updateProjectionMatrix();
  return null;
};

// Position écran (repère 1080 × 1920 de la mise en scène) → position dans le monde.
export const toWorldX = (x: number) => ((x - 540) / 540) * 3;

export type Actor = { look: string; x: number; y?: number; scale?: number; face: Face; flip?: boolean; seated?: boolean; lying?: boolean; armUp?: boolean; k: number; slide: number; tag?: string };
type Mot = { w: string; start: number; end: number };

// 24/11/2026 : LA CAMÉRA DES SHORTS ROBLOX. Un nouveau plan toutes les 1,3 à 2 s, coupé sur un mot prononcé, avec des
// cadrages qui changent (large, moyen, gros plan, contre-plongée, plongée, de côté, par-dessus l'épaule).
type Plan = 'large' | 'moyen' | 'gros' | 'contre' | 'plonge' | 'cote' | 'epaule';
const PLANS: Record<number, Plan[]> = {
  0: ['large', 'plonge', 'contre', 'cote'],
  1: ['moyen', 'gros', 'contre', 'large', 'cote', 'plonge', 'gros'],
  2: ['large', 'gros', 'epaule', 'moyen', 'contre', 'gros', 'epaule', 'cote'],
};
const decoupe = (words: Mot[], debut: number, dur: number) => {
  const cuts = [0];
  let last = 0;
  for (const w of words) {
    const r = w.start - debut;
    while (r - last > 2.6 && dur - (last + 1.8) > 0.7) { last += 1.8; cuts.push(last); }
    if (r - last >= 1.35 && dur - r > 0.7) { cuts.push(r); last = r; }
  }
  while (dur - last > 2.6) { last += 1.8; cuts.push(last); }
  return cuts;
};
const plans = (n: number, graine: string, combien: number) => {
  const liste = PLANS[Math.min(n, 2)];
  const out: { type: Plan; qui: number; cote: number }[] = [];
  for (let k = 0; k < combien; k++) {
    let type: Plan = k === 0 ? (n === 0 ? 'large' : n === 1 ? 'moyen' : 'large') : liste[Math.floor(rnd(graine + 'p' + k) * liste.length)];
    if (k > 0 && type === out[k - 1].type) type = liste[(liste.indexOf(type) + 1) % liste.length];
    out.push({ type, qui: n ? Math.floor(rnd(graine + 'q' + k) * n) : 0, cote: rnd(graine + 's' + k) > 0.5 ? 1 : -1 });
  }
  return out;
};
export type Orb3 = { type: string; x: number; y: number; scale?: number; k: number };

export const World3D: React.FC<{ kind: Kind3D; bg: string; T: number; t: number; dur: number; zoom: number; actors: Actor[]; orbs: Orb3[]; width: number; height: number; words?: Mot[]; debut?: number }> = ({ kind, bg, T, t, dur, zoom, actors, orbs, width, height, words, debut }) => {
  const world: World = WORLD_OF[bg] || 'suburb';
  const rob = kind === 'roblox';
  // Roblox : plein jour pastel par défaut ; la nuit seulement quand le décor le dit (« citynight », « night »…)
  const night = (rob ? /night/.test(bg) : NIGHT3D.has(bg)) || world === 'space';
  const sky = useMemo(() => {
    if (world === 'space') return skyTex('#03030c', '#0b1030');
    if (night) return skyTex('#0b1236', '#2a3a78');
    if (world === 'desert') return skyTex('#e9a35a', '#f6d7a0');
    if (world === 'snow') return skyTex('#9cc4ec', '#e6f0fb');
    if (world === 'room') return rob && !night ? skyTex('#fff7e4', '#fdf0d2') : skyTex('#1d2030', '#1d2030');
    if (rob) return skyTex('#78c5ff', '#e8f6ff');
    return skyTex('#4aa3f0', '#bfe4ff');
  }, [world, night, rob]);
  // Caméra : on cadre les personnages (plus près quand il est seul), on avance doucement pendant la scène.
  const n = actors.length;
  // Écart minimum entre deux personnages (ils ne doivent jamais se rentrer dedans).
  const gap = kind === 'roblox' ? 2 : 1.5;
  const xs = actors.map((a) => toWorldX(a.x));
  const order = xs.map((x, i) => [x, i] as [number, number]).sort((a, b) => a[0] - b[0]);
  for (let j = 1; j < order.length; j++) if (order[j][0] - order[j - 1][0] < gap) order[j][0] = order[j - 1][0] + gap;
  if (order.length > 1) { const mid = (order[0][0] + order[order.length - 1][0]) / 2, want = order.reduce((a, o) => a + xs[o[1]], 0) / order.length; for (const o of order) o[0] += want - mid; }
  for (const [x, i] of order) xs[i] = x;
  const focusX = n ? xs.reduce((a, x) => a + x, 0) / n : 0;
  const prog = Math.min(1, t / Math.max(dur, 0.1));
  const push = (zoom - 1) * 8 * prog;
  const dist = (n === 0 ? (world === 'space' ? 7 : 9.5) : n === 1 ? 6.2 : 8.6) - push;
  const camY = n === 0 ? (world === 'space' ? 1.5 : 2.8) : 2.05;
  const sway = Math.sin(T * 0.35) * 0.25;
  let pos: [number, number, number] = [focusX * (n > 1 ? 0.3 : 0.5) + sway, camY + Math.sin(T * 0.5) * 0.05, dist];
  let to: [number, number, number] = [focusX * (n > 1 ? 0.4 : 0.6), n ? 1.2 : 1.6, 0];
  let fov = 52;
  const tourne: Record<number, number> = {};          // personnages tournés l'un vers l'autre (plan par-dessus l'épaule)
  if (rob && world !== 'space') {
    const cuts = decoupe(words || [], debut ?? 0, dur);
    let si = 0;
    for (let k = 0; k < cuts.length; k++) if (t >= cuts[k]) si = k;
    const p = Math.min(1, (t - cuts[si]) / Math.max(0.3, (si + 1 < cuts.length ? cuts[si + 1] : dur) - cuts[si]));
    const pl = plans(n, bg + (debut ?? 0).toFixed(2), si + 1)[si];
    const a = pl.qui, s = pl.cote;
    const xa = n ? xs[a] : focusX;
    const ech = n ? (actors[a].scale ?? 1.25) / 1.25 : 1;
    const H = n ? 1.95 * ech : 1.6;
    const h = n && actors[a].tag ? 0.5 * ech : 0;      // un compteur au-dessus de la tête : on remonte le cadre pour le garder entier
    if (pl.type === 'moyen') { pos = [xa + 0.5 * s, 1.9 + h, 4.0 + h]; to = [xa, 1.5 + h, 0.4]; fov = 48; }
    if (pl.type === 'gros') { pos = [xa + 0.35 * s, H + 0.1 + h * 0.7, 0.4 + (2.5 + h * 1.6) * ech]; to = [xa, H - 0.1 + h * 0.7, 0.4]; fov = 42; }
    if (pl.type === 'contre') { pos = [xa + 0.6 * s, 0.5, 3.2 + h]; to = [xa, H + h * 0.6, 0.4]; fov = 55; }
    if (pl.type === 'plonge') { pos = [focusX + s, 5.6, 6.4]; to = [focusX, 0.8, 0]; fov = 50; }
    if (pl.type === 'cote') { pos = [focusX + 4.4 * s, 2.1, 3.6]; to = [focusX, 1.4, 0.4]; fov = 48; }
    if (pl.type === 'epaule' && n >= 2) {
      const b = (a + 1) % n, dir = xs[b] >= xa ? 1 : -1;
      const hb = actors[b].tag ? 0.4 : 0;
      pos = [xa - dir * 0.95, 2.3 + hb * 0.5, 1.25 + hb]; to = [xs[b], 1.9 * ((actors[b].scale ?? 1.25) / 1.25) + hb, 0.4]; fov = 46;
      tourne[a] = dir * 1.15; tourne[b] = -dir * 1.15;
    }
    // poussée lente pendant le plan + léger mouvement « caméra à l'épaule »
    const k = 1 - 0.07 * p;
    pos = [to[0] + (pos[0] - to[0]) * k + Math.sin(T * 0.9) * 0.03, to[1] + (pos[1] - to[1]) * k + Math.sin(T * 1.3) * 0.02, to[2] + (pos[2] - to[2]) * k];
  }
  const Fig = kind === 'lego' ? Minifig : Robloxian;
  const fogC = world === 'space' ? '#03030c' : night ? '#1a2350' : world === 'desert' ? '#f0c88a' : world === 'snow' ? '#e6f0fb' : world === 'room' ? '#1d2030' : '#cfe8fb';
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: 52, position: pos, near: 0.1, far: 120 }} shadows={rob ? { type: THREE.PCFSoftShadowMap } : true} gl={{ antialias: true }}>
      <CamRig pos={pos} to={to} fov={fov} />
      <primitive attach="background" object={sky} />
      {world !== 'room' && world !== 'space' && <fog attach="fog" args={[fogC, 14, 42]} />}
      <hemisphereLight args={[night ? '#7d8cff' : rob ? '#ffffff' : '#eaf4ff', night ? '#1b2a22' : rob ? '#d9e8c2' : '#7aa05a', night ? 0.55 : rob ? 1.45 : 1.1]} />
      <ambientLight intensity={world === 'room' ? (rob && !night ? 0.62 : 0.45) : night ? 0.18 : rob ? 0.5 : 0.35} />
      <directionalLight position={night ? [-4, 7, 5] : [-5, 8, 6]} intensity={world === 'space' ? 0.5 : night ? 0.8 : rob ? 2.4 : 3.1} color={night ? '#aab8ff' : rob ? '#fff1dc' : '#fff4e0'} castShadow
        shadow-mapSize={[2048, 2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-bias={-0.0004} shadow-radius={rob ? 6 : 1} />
      <directionalLight position={[4, 3, 6]} intensity={night ? 0.25 : rob ? 0.9 : 0.6} color={rob ? '#e6efff' : '#c9d6ff'} />
      {world === 'suburb' && <Suburb night={night} kind={kind} />}
      {world === 'room' && <Room night={night} kind={kind} />}
      {world === 'city' && <City night={night} kind={kind} />}
      {world === 'space' && <Space />}
      {world === 'snow' && <Snow t={T} />}
      {world === 'desert' && <Desert />}
      {world === 'sea' && <Sea t={T} />}
      {actors.map((a, i) => (
        <group key={i} position={[xs[i] + a.slide, 0, 0.4 - i * 0.05]} rotation={[0, tourne[i] ?? (a.flip ? -0.35 : 0.35) * (xs[i] > focusX ? -1 : 1) * (n > 1 ? 1 : 0.3), a.lying ? Math.PI / 2 : 0]}
          scale={((a.scale ?? 1.25) / 1.25) * (0.6 + 0.4 * a.k)}>
          <group position={[a.lying ? 0.9 : 0, 0, 0]}>
            <Fig look={LOOKS[a.look] || LOOKS.hero} face={a.face} t={T} seed={i * 1.3} seated={a.seated} armUp={a.armUp} />
          </group>
          {a.tag && <Tag text={a.tag} y={a.seated ? 2.4 : 2.85} />}
        </group>
      ))}
      {orbs.map((o, i) => (
        <Orb key={i} type={o.type} t={T} s={(o.scale ?? 1) * o.k * (world === 'space' ? 1 : 3)}
          pos={world === 'space' ? [toWorldX(o.x) * 1.3, 1.6 + ((960 - o.y) / 960) * 2.6, -1.5]
            : [toWorldX(o.x) * 6, 9 + ((960 - o.y) / 960) * 6, -30]} />
      ))}
    </ThreeCanvas>
  );
};
