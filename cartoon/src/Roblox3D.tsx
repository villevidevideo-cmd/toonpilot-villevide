// 24/11/2026 : LE NOUVEAU MOTEUR ROBLOX, « un plan = un lieu meublé + des personnages qui FONT quelque chose + une caméra placée ».
// Demande de l'utilisateur : copier de A à Z la recette des Shorts de référence (voir styles/histoires-roblox/RECETTE.md).
// L'ancien moteur (World3D) posait des persos debout de face devant un fond ; ici chaque plan est mis en scène :
//   plan.lieu    → un décor 3D meublé (école, magasin, salle de bain, chambre, cuisine, jardin…), avec ses pancartes
//   plan.persos  → des avatars Roblox détaillés (cheveux, barbe, bonnet, lunettes, tenues à motifs), une POSE et un objet en main
//   plan.cam     → une vraie caméra : position, cible, focale (grand-angle), inclinaison
import React, { useMemo } from 'react';
import * as THREE from 'three';
import { ThreeCanvas } from '@remotion/three';
import { continueRender, delayRender, staticFile } from 'remotion';
import { useFrame, useThree } from '@react-three/fiber';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { FXAAShader } from 'three/examples/jsm/shaders/FXAAShader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { fabriqueVille, reglerNuit } from './RobloxVille';

type V3 = [number, number, number];
export type Expr = 'neutre' | 'sourire' | 'joie' | 'choc' | 'triste' | 'colere' | 'dort' | 'peur' | 'cri' | 'plisse' | 'mefiant' | 'rire' | 'nerveux' | 'smirk' | 'pleure';
export type Pose = 'sursaut' | 'tremble' | 'penaud' | 'crie' | 'non' | 'oui' | 'rit' | 'danse' | 'hausse' | 'croise' | 'reflechit' | 'court' | 'salue' | 'frotte' | 'debout' | 'marche' | 'brasLeves' | 'porte' | 'assis' | 'tient' | 'rateau' | 'canne' | 'deambulateur' | 'supplie' | 'pointe';
export type Perso = {
  look?: string; x: number; z: number; rot?: number; taille?: number; pose?: Pose; expr?: Expr; tag?: string; tagRouge?: boolean; prix?: string;
  objet?: string | Objet; mainG?: boolean; accessoires?: (string | Acc)[]; y?: number; va?: [number, number];
  // le JEU pendant le plan : à la fraction « a » du plan (0 à 1), le perso change de pose, d'expression ou tourne la tête
  jeu?: { a: number; pose?: Pose; expr?: Expr; teteY?: number; regard?: [number, number] }[]; parle?: boolean; tags?: string[];
  regard?: [number, number]; sueur?: boolean; larmes?: boolean; cheveux2?: string; peau2?: string; cou?: number; cou2?: number; /* cou : longueur de cou en plus (unités du perso) ; cou2 : sa longueur à la fin du plan (le cou qui pousse) */      /* regard : où vont les yeux (-1 à 1) ; cheveux2/peau2 : la couleur à la fin du plan (cheveux qui blanchissent, peau qui pâlit) */ teteY?: number; teteX?: number;
  // surcharges du look
  peau?: string; haut?: string; bas?: string; cheveux?: string; coupe?: Coupe; motif?: Motif; motifC?: string; lunettes?: boolean; barbe?: string | boolean;
};
type Coupe = 'court' | 'pics' | 'carre' | 'long' | 'chignon' | 'papi' | 'volume' | 'bonnet' | 'chauve';
type Motif = 'gilet' | 'uni' | 'rayuresV' | 'rayuresH' | 'etoile' | 'noel' | 'carreaux' | 'capuche' | 'tablier' | 'coeur';
type Look = { peau: string; haut: string; bas: string; cheveux: string; coupe: Coupe; motif?: Motif; motifC?: string; manches?: 'courtes' | 'longues'; chaussures?: string; lunettes?: boolean; barbe?: string; cils?: boolean; bonnet?: string; pompon?: string; texte?: string; veste?: string; evase?: boolean; yeux?: 'grands' | 'points'; iris?: string };
export type Foule = { n: number; zone: [number, number, number, number]; qui?: string[]; ages?: [number, number]; rot?: number; vers?: [number, number]; graine?: string; poses?: Pose[] };
export type Plan3D = { lieu: string | Decor; persos: Perso[]; foule?: Foule | Foule[]; cam: { pos: V3; to: V3; fov?: number; roulis?: number; pos2?: V3; to2?: V3; suit?: number; secousse?: number }; flash?: string; impact?: string; duree?: number; mots?: string[]; pancartes?: Record<string, string>; sousTitre?: string; sousTitreC?: string };

// ── les looks prêts à l'emploi ────────────────────────────────────────────────────────────────
const PEAU = '#f3c9a2', BLANC = '#f4f4f6';
export const LOOKS_R: Record<string, Look> = {
  eli: { iris: '#6a9fd8', yeux: 'grands', peau: PEAU, haut: '#1f8fe8', bas: '#243a78', cheveux: '#8a4a26', coupe: 'pics', motif: 'etoile', motifC: '#ffd23f', manches: 'courtes', chaussures: '#d62828' },
  eliPyjama: { yeux: 'grands', peau: PEAU, haut: '#bfe3f7', bas: '#bfe3f7', cheveux: '#8a4a26', coupe: 'pics', motif: 'rayuresV', motifC: '#ffffff', manches: 'longues', chaussures: '#6f8fd6' },
  maman: { iris: '#8ab84a', yeux: 'grands', peau: PEAU, haut: '#e23d2e', bas: '#3d4f8f', cheveux: '#d9571e', coupe: 'carre', motif: 'tablier', motifC: '#f4c21f', cils: true, chaussures: '#f4f4f6' },
  noob: { peau: '#f5cd30', haut: '#d7281f', bas: '#d7281f', cheveux: '#a9743c', coupe: 'bonnet', bonnet: '#d7281f', pompon: '#f5cd30', motif: 'capuche', motifC: '#f5cd30', lunettes: true, chaussures: '#f4f4f6', texte: 'robloxtown' },
  papi: { peau: '#e8b98f', haut: '#a8323a', bas: '#6b5a4a', cheveux: BLANC, coupe: 'papi', barbe: BLANC, motif: 'noel', motifC: '#f4f4f6' },
  mamie: { peau: PEAU, haut: '#f4f4f6', bas: '#4f7fc4', cheveux: BLANC, coupe: 'volume', motif: 'rayuresH', motifC: '#20242e', veste: '#e0a24a', evase: true, lunettes: true, cils: true, chaussures: '#f4f4f6' },
  mamie2: { peau: '#b97a56', haut: '#6fb58c', bas: '#3f6fb5', cheveux: BLANC, coupe: 'chignon', cils: true, evase: true },
  mamie3: { peau: '#c98e68', haut: '#f1efe9', bas: '#23252c', cheveux: BLANC, coupe: 'long', cils: true, evase: true },
  dame: { peau: '#c98e68', haut: '#f4f4f6', bas: '#6f9fd8', cheveux: '#d9c58a', coupe: 'long', motif: 'rayuresH', motifC: '#20242e', veste: '#8a4fc4', evase: true, cils: true, chaussures: '#f4f4f6' },
  dame2: { peau: '#8a5a3c', haut: '#f08ab0', bas: '#3f5fa5', cheveux: '#6b4a3a', coupe: 'long', evase: true, cils: true },
  papi2: { peau: PEAU, haut: '#7a4a2e', bas: '#d8d2c4', cheveux: BLANC, coupe: 'papi', barbe: BLANC, motif: 'carreaux', motifC: '#3a2a20' },
  papa: { peau: PEAU, haut: '#3f6fb5', bas: '#4a4f5c', cheveux: '#4a3324', coupe: 'court', motif: 'carreaux', motifC: '#ffffff' },
  rival: { yeux: 'grands', peau: PEAU, haut: '#3fae5a', bas: '#2f3a4a', cheveux: '#e8c35a', coupe: 'pics', motif: 'capuche', motifC: '#ffffff', chaussures: '#f4f4f6' },
  fille: { yeux: 'grands', peau: '#c98e68', haut: '#f08ab0', bas: '#5b6fb5', cheveux: '#3a2a20', coupe: 'long', motif: 'coeur', motifC: '#ffffff', cils: true },
  garcon: { yeux: 'grands', peau: '#8a5a3c', haut: '#f59a23', bas: '#2f3a4a', cheveux: '#1b1b22', coupe: 'court', motif: 'rayuresH', motifC: '#ffffff' },
  enfant: { yeux: 'grands', peau: PEAU, haut: '#3fae5a', bas: '#2f3a4a', cheveux: '#3a2a20', coupe: 'court' },
};

// ── textures dessinées ────────────────────────────────────────────────────────────────────────
const CACHE = new Map<string, THREE.CanvasTexture>();
const tex = (cle: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep?: [number, number]) => {
  const k = cle + (rep ? rep.join('x') : '');
  if (CACHE.has(k)) return CACHE.get(k)!;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  t.needsUpdate = true; CACHE.set(k, t); return t;
};
const damier = (a: string, b: string, rep: [number, number]) => tex('dam' + a + b, 64, 64, (g) => { g.fillStyle = a; g.fillRect(0, 0, 64, 64); g.fillStyle = b; g.fillRect(0, 0, 32, 32); g.fillRect(32, 32, 32, 32); }, rep);
const rayures = (a: string, b: string, rep: [number, number], horiz = false) => tex('ray' + a + b + horiz, 64, 64, (g) => { g.fillStyle = a; g.fillRect(0, 0, 64, 64); g.fillStyle = b; if (horiz) g.fillRect(0, 0, 64, 32); else g.fillRect(0, 0, 32, 64); }, rep);
const dalles = (c: string, joint: string, rep: [number, number]) => tex('dal' + c + joint, 128, 128, (g) => { g.fillStyle = c; g.fillRect(0, 0, 128, 128); g.strokeStyle = joint; g.lineWidth = 3; g.strokeRect(0, 0, 128, 128); }, rep);
const parquet = (rep: [number, number]) => tex('parquet', 256, 256, (g) => { const cs = ['#e3ae6e', '#dba562', '#e8b578', '#d99f5a']; for (let i = 0; i < 8; i++) { g.fillStyle = cs[i % 4]; g.fillRect(0, i * 32, 256, 32); g.fillStyle = 'rgba(90,50,10,.28)'; g.fillRect(0, i * 32, 256, 2); g.fillRect((i * 97) % 256, i * 32, 2, 32); } }, rep);
const briques = (c: string, joint: string, rep: [number, number]) => tex('bri' + c + joint, 128, 64, (g) => { g.fillStyle = joint; g.fillRect(0, 0, 128, 64); g.fillStyle = c; g.fillRect(2, 2, 60, 28); g.fillRect(66, 2, 60, 28); g.fillRect(-30, 34, 60, 28); g.fillRect(34, 34, 60, 28); g.fillRect(98, 34, 60, 28); }, rep);
const anneaux = (a: string, b: string) => tex('ann' + a + b, 256, 256, (g) => { for (let i = 6; i > 0; i--) { g.fillStyle = i % 2 ? a : b; g.beginPath(); g.arc(128, 128, i * 21, 0, 7); g.fill(); } });
const pancarte = (txt: string, fond: string, encre: string, w = 512, h = 160, police = 96) => tex('pan' + txt + fond + encre + w + h, w, h, (g) => {
  g.fillStyle = fond; g.fillRect(0, 0, w, h); g.fillStyle = encre; g.textAlign = 'center'; g.textBaseline = 'middle';
  const lignes = txt.split('|'); let f = police; g.font = `900 ${f}px "Archivo Black", "Arial Black", sans-serif`;
  while (f > 20 && Math.max(...lignes.map((l) => g.measureText(l).width)) > w * 0.88) { f -= 4; g.font = `900 ${f}px "Archivo Black", "Arial Black", sans-serif`; }
  lignes.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lignes.length - 1) / 2) * f * 1.1));
});
const ciel = (haut: string, bas: string) => tex('ciel' + haut + bas, 4, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, haut); gr.addColorStop(1, bas); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); });

// ── visages ────────────────────────────────────────────────────────────────────────────────────
type Trait = { ouv: number; sG: number; sD: number; sH: number; bo: number; bouche: string; arc: number; plisse: number; paup: number; sueur?: number; larmes?: number };
const T0: Trait = { ouv: 1, sG: 0, sD: 0, sH: 0, bo: 0, bouche: 'ligne', arc: 0, plisse: 0, paup: 0 };
// sG / sD : inclinaison des sourcils (+ = air triste, - = air fâché) ; sH : hauteur ; paup : paupière qui descend ; arc : yeux fermés (1 = heureux, -1 = endormi)
const TRAITS: Record<Expr, Trait> = {
  neutre: T0,
  sourire: { ...T0, sH: 0.15, bouche: 'sourire' },
  joie: { ...T0, arc: 1, sH: 0.3, bouche: 'rire', bo: 0.55 },
  rire: { ...T0, arc: 1, sH: 0.45, bouche: 'rire', bo: 1 },
  choc: { ...T0, ouv: 1.35, sH: 0.75, bouche: 'o', bo: 0.6 },
  cri: { ...T0, ouv: 1.45, sH: 0.9, sG: 0.2, sD: 0.2, bouche: 'cri', bo: 1, sueur: 1 },
  peur: { ...T0, ouv: 1.3, sG: 0.45, sD: 0.45, sH: 0.45, bouche: 'ondule', bo: 0.3, sueur: 1 },
  nerveux: { ...T0, ouv: 1.1, sG: 0.3, sD: 0.3, sH: 0.2, bouche: 'ondule', sueur: 1 },
  triste: { ...T0, ouv: 0.9, sG: 0.5, sD: 0.5, bouche: 'triste', paup: 0.28 },
  pleure: { ...T0, plisse: 1, sG: 0.5, sD: 0.5, bouche: 'cri', bo: 0.5, larmes: 1 },
  colere: { ...T0, ouv: 0.9, sG: -0.6, sD: -0.6, sH: -0.35, bouche: 'dents', paup: 0.22 },
  mefiant: { ...T0, ouv: 0.85, sG: -0.4, sD: 0.3, sH: 0.1, bouche: 'ligne', paup: 0.5 },
  smirk: { ...T0, ouv: 0.9, sG: -0.25, sD: 0.25, sH: 0.15, bouche: 'smirk', paup: 0.35 },
  plisse: { ...T0, plisse: 1, sG: -0.2, sD: -0.2, sH: -0.2, bouche: 'triste' },
  dort: { ...T0, arc: -1, bouche: 'o', bo: 0.15 },
};
const melT = (a: Trait, b: Trait, k: number): Trait => ({ ouv: a.ouv + (b.ouv - a.ouv) * k, sG: a.sG + (b.sG - a.sG) * k, sD: a.sD + (b.sD - a.sD) * k, sH: a.sH + (b.sH - a.sH) * k, bo: a.bo + (b.bo - a.bo) * k,
  paup: a.paup + (b.paup - a.paup) * k, bouche: k > 0.5 ? b.bouche : a.bouche, arc: k > 0.5 ? b.arc : a.arc, plisse: k > 0.5 ? b.plisse : a.plisse, sueur: k > 0.5 ? b.sueur : a.sueur, larmes: k > 0.5 ? b.larmes : a.larmes });
const VIS = new Map<string, THREE.CanvasTexture>();
const q = (x: number, pas: number) => Math.round(x / pas) * pas;
const visage = (L: Look, peau: string, cheveux: string, T: Trait, regard: [number, number], clos: boolean, parle: number, sueur: boolean, larmes: boolean) => {
  const cle = [peau, cheveux, L.yeux, L.iris, !!L.cils, !!L.barbe, q(T.ouv, 0.1).toFixed(1), q(T.sG, 0.15).toFixed(2), q(T.sD, 0.15).toFixed(2), q(T.sH, 0.15).toFixed(2), q(T.bo, 0.25).toFixed(2), T.bouche, T.arc, T.plisse, q(T.paup, 0.12).toFixed(2),
    q(regard[0], 0.25).toFixed(2), q(regard[1], 0.25).toFixed(2), clos, parle, sueur || !!T.sueur, larmes || !!T.larmes].join('|');
  const deja = VIS.get(cle); if (deja) return deja;
  if (VIS.size > 600) { const k0 = VIS.keys().next().value as string; VIS.get(k0)!.dispose(); VIS.delete(k0); }
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')!;
  g.fillStyle = peau; g.fillRect(0, 0, 256, 256);
  const N = '#1b1b22', grands = L.yeux === 'grands'; g.lineCap = 'round'; g.lineJoin = 'round';
  const ouv = q(T.ouv, 0.1), rx = q(regard[0], 0.25), ry = q(regard[1], 0.25);
  for (const x of [94, 162]) {
    const cote = x < 128 ? -1 : 1;
    g.strokeStyle = N; g.fillStyle = N;
    if (T.plisse) { g.lineWidth = 8; g.beginPath(); g.moveTo(x + cote * 16, 108); g.lineTo(x - cote * 12, 124); g.lineTo(x + cote * 16, 140); g.stroke(); continue; }
    if (T.arc || clos) { g.lineWidth = 8; g.beginPath(); g.moveTo(x - 17, 126); g.quadraticCurveTo(x, T.arc > 0 ? 104 : clos && !T.arc ? 128 : 140, x + 17, 126); g.stroke(); continue; }
    if (grands) {
      const h = 25 * ouv;
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, 122, 21, h, 0, 0, 7); g.fill(); g.lineWidth = 4; g.stroke();
      g.save(); g.beginPath(); g.ellipse(x, 122, 19, h - 2, 0, 0, 7); g.clip();
      const ix = x + rx * 8, iy = 123 + ry * 7, ri = ouv > 1.2 ? 9 : 12;
      g.fillStyle = L.iris || '#3a2a20'; g.beginPath(); g.arc(ix, iy, ri, 0, 7); g.fill();
      g.fillStyle = N; g.beginPath(); g.arc(ix, iy, ri * 0.55, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(ix - 4, iy - 5, 3.6, 0, 7); g.fill();
      if (T.paup > 0.05) { g.fillStyle = peau; g.fillRect(x - 24, 122 - h - 2, 48, 2 * h * q(T.paup, 0.12) + 2); g.strokeStyle = N; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 22, 122 - h + 2 * h * q(T.paup, 0.12)); g.lineTo(x + 22, 122 - h + 2 * h * q(T.paup, 0.12)); g.stroke(); }
      g.restore();
    } else if (ouv > 1.15) {
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, 122, 16, 21, 0, 0, 7); g.fill(); g.lineWidth = 4; g.stroke();
      g.fillStyle = N; g.beginPath(); g.arc(x + rx * 6, 123 + ry * 6, 6, 0, 7); g.fill();
    } else {
      g.beginPath(); g.ellipse(x + rx * 4, 124 + ry * 3, 11, 16 * Math.max(0.35, ouv) * (1 - q(T.paup, 0.12) * 0.6), 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x + rx * 4 - 3, 118 + ry * 3, 4, 0, 7); g.fill();
    }
    if (L.cils) { g.strokeStyle = N; g.lineWidth = 4; g.beginPath(); g.moveTo(x + cote * 17, 108); g.lineTo(x + cote * 26, 100); g.moveTo(x + cote * 20, 118); g.lineTo(x + cote * 29, 115); g.stroke(); }
  }
  // sourcils : chacun son inclinaison
  g.strokeStyle = /^#(f|e)/i.test(cheveux) ? '#8a8078' : nuance(cheveux, 0.55); g.lineWidth = 9;
  const hs = 84 - q(T.sH, 0.15) * 15 - (grands ? 8 : 0);
  for (const [x, inc, cote] of [[94, q(T.sG, 0.15), -1], [162, q(T.sD, 0.15), 1]] as [number, number, number][]) { g.beginPath(); g.moveTo(x + cote * 17, hs + inc * 13 * 0.5 + 2); g.quadraticCurveTo(x, hs - 4, x - cote * 17, hs - inc * 13); g.stroke(); }
  g.fillStyle = 'rgba(235,110,95,.26)'; g.beginPath(); g.arc(62, 166, 15, 0, 7); g.arc(194, 166, 15, 0, 7); g.fill();
  if (!L.barbe) {
    const bo = q(T.bo, 0.25), R1 = '#6b1f2a';
    g.strokeStyle = N; g.fillStyle = N; g.lineWidth = 7; g.beginPath();
    const ferme = T.bouche === 'ligne' || T.bouche === 'sourire' || T.bouche === 'triste' || T.bouche === 'smirk' || T.bouche === 'ondule';
    if (parle > 0 && ferme) { const h = 5 + parle * 6, w = 15 - parle * 2; g.fillStyle = R1; g.ellipse(128, 190, w, h, 0, 0, 7); g.fill(); g.lineWidth = 4; g.stroke(); if (parle > 1) { g.fillStyle = '#f08a9b'; g.beginPath(); g.ellipse(128, 190 + h * 0.45, w * 0.6, h * 0.45, 0, 0, 7); g.fill(); } }
    else if (T.bouche === 'cri') { const h = 16 + bo * 20; g.fillStyle = R1; g.ellipse(128, 194, 24, h, 0, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); g.save(); g.beginPath(); g.ellipse(128, 194, 22, h - 2, 0, 0, 7); g.clip(); g.fillStyle = '#fff'; g.fillRect(100, 194 - h, 56, 11); g.fillStyle = '#f08a9b'; g.beginPath(); g.ellipse(128, 194 + h * 0.7, 17, h * 0.55, 0, 0, 7); g.fill(); g.restore(); }
    else if (T.bouche === 'o') { g.fillStyle = R1; g.ellipse(128, 190, 9 + bo * 4, 8 + bo * 10, 0, 0, 7); g.fill(); g.lineWidth = 4; g.stroke(); }
    else if (T.bouche === 'rire') { const h = 14 + bo * 22; g.fillStyle = R1; g.moveTo(98, 176); g.quadraticCurveTo(128, 176 + h * 2, 158, 176); g.closePath(); g.fill(); g.lineWidth = 5; g.stroke(); g.save(); g.clip(); g.fillStyle = '#fff'; g.fillRect(100, 176, 56, 9); g.fillStyle = '#f08a9b'; g.beginPath(); g.ellipse(128, 176 + h * 0.95, 16, h * 0.4, 0, 0, 7); g.fill(); g.restore(); }
    else if (T.bouche === 'dents') { g.fillStyle = '#fff'; g.roundRect(104, 180, 48, 20, 7); g.fill(); g.lineWidth = 5; g.stroke(); g.lineWidth = 3; g.beginPath(); for (const x of [116, 128, 140]) { g.moveTo(x, 181); g.lineTo(x, 199); } g.moveTo(105, 190); g.lineTo(151, 190); g.stroke(); }
    else if (T.bouche === 'ondule') { g.moveTo(104, 190); g.bezierCurveTo(112, 180, 120, 200, 128, 190); g.bezierCurveTo(136, 180, 144, 200, 152, 190); g.stroke(); }
    else if (T.bouche === 'triste') { g.moveTo(110, 196); g.quadraticCurveTo(128, 180, 146, 196); g.stroke(); }
    else if (T.bouche === 'sourire') { g.moveTo(104, 180); g.quadraticCurveTo(128, 206, 152, 180); g.stroke(); }
    else if (T.bouche === 'smirk') { g.moveTo(108, 190); g.quadraticCurveTo(134, 198, 152, 176); g.stroke(); }
    else { g.moveTo(116, 188); g.lineTo(140, 188); g.stroke(); }
  }
  const goutte = (x: number, y: number, e: number) => { g.fillStyle = '#8fd0f5'; g.strokeStyle = '#4a9fd0'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y - 13 * e); g.quadraticCurveTo(x + 10 * e, y + 3 * e, x, y + 8 * e); g.quadraticCurveTo(x - 10 * e, y + 3 * e, x, y - 13 * e); g.fill(); g.stroke(); };
  if (sueur || T.sueur) { goutte(212, 96, 1.1); goutte(226, 128, 0.8); goutte(40, 84, 0.9); }
  if (larmes || T.larmes) { g.fillStyle = '#8fd0f5'; g.fillRect(84, 138, 13, 60); g.fillRect(159, 138, 13, 60); goutte(90, 204, 0.9); goutte(166, 204, 0.9); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; VIS.set(cle, t); return t;
};

// ── tenues ────────────────────────────────────────────────────────────────────────────────────
const torse = (L: Look, devant: boolean) => tex('tor' + L.haut + L.motif + L.motifC + devant + (L.texte || ''), 256, 256, (g) => {
  const c2 = L.motifC || '#fff';
  g.fillStyle = L.haut; g.fillRect(0, 0, 256, 256);
  if (L.motif === 'rayuresV') { g.fillStyle = c2; for (let x = 10; x < 256; x += 40) g.fillRect(x, 0, 16, 256); }
  if (L.motif === 'rayuresH') { g.fillStyle = c2; for (let y = 14; y < 256; y += 44) g.fillRect(0, y, 256, 18); }
  if (L.motif === 'carreaux') { g.fillStyle = c2; g.globalAlpha = 0.45; for (let i = 0; i < 256; i += 52) { g.fillRect(i, 0, 14, 256); g.fillRect(0, i, 256, 14); } g.globalAlpha = 1; }
  if (L.motif === 'noel') { g.fillStyle = c2; for (let x = 0; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 150); g.lineTo(x + 16, 124); g.lineTo(x + 32, 150); g.lineTo(x + 16, 176); g.closePath(); g.fill(); } g.fillRect(0, 96, 256, 8); g.fillRect(0, 198, 256, 8); for (let x = 8; x < 256; x += 24) g.fillRect(x, 60, 8, 8); }
  if (!devant) return;
  if (L.motif === 'gilet') { g.fillStyle = '#f4f4f6'; g.fillRect(84, 0, 88, 256); g.fillStyle = c2; for (let y = 12; y < 256; y += 30) g.fillRect(84, y, 88, 11); }
  if (L.motif === 'etoile') { g.fillStyle = c2; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 26 : 62, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(128 + Math.cos(a) * r, 136 + Math.sin(a) * r); } g.closePath(); g.fill(); }
  if (L.motif === 'coeur') { g.fillStyle = c2; g.beginPath(); g.arc(104, 112, 30, 0, 7); g.arc(152, 112, 30, 0, 7); g.moveTo(76, 124); g.lineTo(128, 190); g.lineTo(180, 124); g.fill(); }
  if (L.motif === 'tablier') { g.fillStyle = c2; g.fillRect(52, 70, 152, 186); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(96, 0); g.lineTo(128, 44); g.lineTo(160, 0); g.fill(); g.fillStyle = '#e23d2e'; g.fillRect(112, 150, 32, 26); }
  if (L.motif === 'capuche') { g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.moveTo(108, 0); g.lineTo(108, 74); g.moveTo(148, 0); g.lineTo(148, 74); g.stroke(); g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(70, 170, 116, 50); }
  if (L.texte) { g.fillStyle = L.motifC || '#fff'; g.font = '800 34px "Archivo Black", "Arial Black", sans-serif'; g.textAlign = 'center'; g.fillText(L.texte, 128, 150); }
});

// ── petites briques de construction ────────────────────────────────────────────────────────────
const GEO = new Map<string, THREE.BufferGeometry>();
const rbox = (w: number, h: number, d: number, r: number) => { const k = [w, h, d, r].join(); if (!GEO.has(k)) GEO.set(k, new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2, h / 2, d / 2))); return GEO.get(k)!; };
type MP = { c?: string; map?: THREE.Texture | null; rug?: number; emi?: string; emiI?: number; op?: number; met?: number };
const Mat: React.FC<MP> = ({ c = '#fff', map, rug = 0.62, emi, emiI = 0, op, met = 0 }) => <meshStandardMaterial color={c} map={map || null} roughness={rug} metalness={met} emissive={emi || '#000'} emissiveIntensity={emiI} transparent={op !== undefined} opacity={op ?? 1} />;
const B: React.FC<MP & { p: V3; s: V3; r?: number; rot?: V3; ombre?: boolean }> = ({ p, s, r = 0.03, rot, ombre = true, ...m }) => (
  <mesh position={p} rotation={rot} geometry={rbox(s[0], s[1], s[2], r)} castShadow={ombre} receiveShadow><Mat {...m} /></mesh>
);
const Cy: React.FC<MP & { p: V3; r: number; r2?: number; h: number; rot?: V3; seg?: number }> = ({ p, r, r2, h, rot, seg = 24, ...m }) => (
  <mesh position={p} rotation={rot} castShadow receiveShadow><cylinderGeometry args={[r2 ?? r, r, h, seg]} /><Mat {...m} /></mesh>
);
const Sp: React.FC<MP & { p: V3; r: number; s?: V3 }> = ({ p, r, s, ...m }) => (
  <mesh position={p} scale={s} castShadow receiveShadow><sphereGeometry args={[r, 20, 14]} /><Mat {...m} /></mesh>
);
const Plan: React.FC<MP & { p: V3; s: [number, number]; rot?: V3 }> = ({ p, s, rot = [0, 0, 0], ...m }) => (
  <mesh position={p} rotation={rot} receiveShadow userData={{ sansAO: m.op !== undefined }}><planeGeometry args={s} /><Mat {...m} /></mesh>
);
const Sol: React.FC<MP & { s: [number, number]; p?: V3 }> = ({ s, p = [0, 0, 0], ...m }) => <Plan p={p} s={s} rot={[-Math.PI / 2, 0, 0]} {...m} />;
const Pancarte: React.FC<{ p: V3; s: [number, number]; txt: string; fond?: string; encre?: string; rot?: V3; police?: number; cadre?: string }> = ({ p, s, txt, fond = '#22262e', encre = '#ffd23f', rot, police, cadre }) => (
  <group position={p} rotation={rot}>
    {cadre && <mesh position={[0, 0, -0.03]} castShadow><boxGeometry args={[s[0] + 0.1, s[1] + 0.1, 0.05]} /><Mat c={cadre} /></mesh>}
    <mesh><planeGeometry args={s} /><meshStandardMaterial map={pancarte(txt, fond, encre, 512, Math.round(512 * s[1] / s[0]), police)} roughness={0.7} /></mesh>
  </group>
);
const hasard = (k: string) => { let h = 2166136261; for (let i = 0; i < k.length; i++) { h ^= k.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 100000) / 100000; };

// ── étiquettes en 3D : compteur au-dessus d'une tête, prix ───────────────────────────────────
const etiquette = (txt: string, rouge: boolean) => tex('eti' + txt + rouge, 512, 200, (g) => {
  const [main, plus] = txt.split('|');
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = '900 128px "Archivo Black", "Arial Black", sans-serif';
  const cx = plus ? 216 : 256, wM = g.measureText(main).width;
  g.lineWidth = 24; g.strokeStyle = '#1b1b22'; g.strokeText(main, cx, 112); g.fillStyle = rouge || plus ? '#ff3b30' : '#fff'; g.fillText(main, cx, 112);
  if (plus) { g.font = '900 70px "Archivo Black", "Arial Black", sans-serif'; const px = cx + wM / 2 + 54; g.lineWidth = 15; g.strokeText(plus, px, 60); g.fillStyle = '#ff3b30'; g.fillText(plus, px, 60); }
});
const prixTex = (txt: string) => tex('prix' + txt, 512, 200, (g) => {
  g.font = '900 104px "Archivo Black", "Arial Black", sans-serif'; const w = Math.min(490, g.measureText(txt).width + 90);
  const rr = (x: number, y: number, ww: number, hh: number, r: number, c: string) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, ww, hh, r); g.fill(); };
  rr(256 - w / 2, 22, w, 156, 36, '#0f3d22'); rr(256 - w / 2 + 9, 31, w - 18, 138, 28, '#17552f');
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#35e07a'; g.fillText(txt, 256, 104);
});
const Etiquette: React.FC<{ map: THREE.Texture; y: number; e?: number }> = ({ map, y, e = 1 }) => (
  <sprite position={[0, y, 0]} scale={[1.5 * e, 0.586 * e, 1]} renderOrder={20}><spriteMaterial map={map} transparent depthWrite={false} /></sprite>
);

// ── l'avatar ───────────────────────────────────────────────────────────────────────────────────
// Le squelette : épaules (bG, bD), COUDES (cG, cD), hanches (jG, jD), GENOUX (gG, gD), torse qui se penche, tourne et s'incline.
type Art = { bG: V3; bD: V3; cG: number; cD: number; jG: number; jD: number; gG: number; gD: number; penche: number; tors: number; roul: number; y: number; tete: V3; saut: number; outil: number };
// Chaque pose BOUGE toute seule : jamais de statue. « ph » = où en est le pas (calé sur la distance vraiment parcourue).
const pose = (p: Pose, t: number, g: number, ph?: number): Art => {
  const r = Math.sin(t * 1.6 + g) * 0.04, bat = Math.sin(t * 9 + g), lent = Math.sin(t * 2.1 + g);
  const base: Art = { bG: [r, 0, 0.06], bD: [-r, 0, -0.06], cG: -0.12, cD: -0.12, jG: 0, jD: 0, gG: 0.02, gD: 0.02, penche: 0, tors: lent * 0.02, roul: 0, y: 0, tete: [0, 0, 0], saut: 0, outil: 0 };
  const pas = (ampl: number, pencheC: number, coude: number, hop: number): Art => {
    const f = ph ?? t * 6 + g, a = Math.sin(f);
    return { ...base, bG: [a * ampl, 0, 0.08], bD: [-a * ampl, 0, -0.08], cG: coude - Math.max(0, a) * 0.35, cD: coude - Math.max(0, -a) * 0.35, jG: -a * ampl * 0.85, jD: a * ampl * 0.85,
      gG: 0.12 + Math.max(0, Math.cos(f)) * ampl * 1.3, gD: 0.12 + Math.max(0, -Math.cos(f)) * ampl * 1.3, penche: pencheC, tors: a * 0.14, roul: Math.cos(f) * 0.035, saut: Math.abs(Math.cos(f)) * hop };
  };
  if (p === 'marche') return pas(0.6, 0.05, -0.3, 0.045);
  if (p === 'court') return pas(1.05, 0.3, -1.35, 0.1);
  if (p === 'porte') return { ...pas(0.45, 0.02, 0, 0.03), bG: [-0.5, 0, -0.12], bD: [-0.5, 0, 0.12], cG: -1.25, cD: -1.25 };
  if (p === 'brasLeves') return { ...base, bG: [-2.6, 0, -0.32 + bat * 0.2], bD: [-2.6, 0, 0.32 - bat * 0.2], cG: -0.35 - Math.abs(bat) * 0.3, cD: -0.35 - Math.abs(bat) * 0.3, gG: 0.2, gD: 0.2, jG: -0.1, jD: -0.1, tete: [-0.18, 0, 0], saut: Math.abs(Math.sin(t * 7 + g)) * 0.11, roul: bat * 0.04 };
  if (p === 'supplie') return { ...base, bG: [-0.95 + bat * 0.1, 0, 0.34], bD: [-0.95 + bat * 0.1, 0, -0.34], cG: -1.7 + bat * 0.22, cD: -1.7 + bat * 0.22, penche: 0.16 + bat * 0.03, gG: 0.3, gD: 0.3, jG: -0.16, jD: -0.16, tete: [-0.25, 0, bat * 0.05], saut: Math.abs(Math.sin(t * 7 + g)) * 0.05 };
  if (p === 'crie') return { ...base, bG: [0.55, 0, -0.3], bD: [0.55, 0, 0.3], cG: -0.5, cD: -0.5, penche: 0.3, gG: 0.25, gD: 0.25, jG: -0.2, jD: -0.2, tete: [-0.32, 0, 0], saut: Math.abs(Math.sin(t * 10 + g)) * 0.03, roul: bat * 0.02 };
  if (p === 'sursaut') return { ...base, bG: [-0.7, 0, -0.95], bD: [-0.7, 0, 0.95], cG: -1.1, cD: -1.1, penche: -0.14, gG: 0.25, gD: 0.25, jG: -0.05, jD: -0.18, tete: [-0.15, 0, 0], saut: Math.abs(Math.sin(t * 14 + g)) * 0.05 };
  if (p === 'tremble') { const j = Math.sin(t * 41 + g) * 0.035; return { ...base, bG: [-1.0 + j, 0, 0.3], bD: [-1.0 - j, 0, -0.3], cG: -1.85, cD: -1.85, penche: 0.12, roul: j * 0.5, gG: 0.34, gD: 0.34, jG: -0.2, jD: -0.2, tete: [0.05, j, j * 0.6] }; }
  if (p === 'penaud') return { ...base, bG: [0.08, 0, 0.02], bD: [0.08, 0, -0.02], cG: -0.05, cD: -0.05, penche: 0.2, tete: [0.45, lent * 0.08, 0], roul: lent * 0.02 };
  if (p === 'non') return { ...base, tete: [0.03, Math.sin(t * 9 + g) * 0.48, 0], bG: [0, 0, 0.1], bD: [0, 0, -0.1] };
  if (p === 'oui') return { ...base, tete: [0.08 + Math.sin(t * 8.5 + g) * 0.24, 0, 0] };
  if (p === 'rit') return { ...base, bG: [-0.25, 0, 0.2], bD: [-0.25, 0, -0.2], cG: -1.3, cD: -1.3, penche: -0.08 + Math.abs(bat) * 0.08, tete: [-0.3, 0, bat * 0.05], saut: Math.abs(Math.sin(t * 12 + g)) * 0.04 };
  if (p === 'danse') { const d = Math.sin(t * 8 + g); return { ...base, bG: [-2.3 - d * 0.5, 0, -0.3], bD: [-2.3 + d * 0.5, 0, 0.3], cG: -0.9, cD: -0.9, tors: d * 0.32, roul: d * 0.08, gG: 0.25 + Math.max(0, d) * 0.4, gD: 0.25 + Math.max(0, -d) * 0.4, jG: -0.15, jD: -0.15, saut: Math.abs(d) * 0.09, tete: [-0.1, -d * 0.2, 0] }; }
  if (p === 'hausse') return { ...base, bG: [-0.3, 0, -0.55], bD: [-0.3, 0, 0.55], cG: -1.5, cD: -1.5, tete: [0, 0, 0.14], y: 0.03 };
  if (p === 'croise') return { ...base, bG: [-0.55, 0, 0.6], bD: [-0.5, 0, -0.6], cG: -1.5, cD: -1.55, penche: -0.05, tete: [-0.05, 0.12, 0.06] };
  if (p === 'reflechit') return { ...base, bG: [-0.5, 0, 0.5], bD: [-0.95, 0, -0.32], cG: -1.4, cD: -2.1, tete: [0.08, 0.22, 0.08] };
  if (p === 'salue') return { ...base, bD: [-2.35, 0, 0.5], cD: -0.65 + bat * 0.5, roul: -0.03 };
  if (p === 'frotte') return { ...base, bG: [-1.3, 0, 0.42], bD: [-1.3, 0, -0.42], cG: -1.9 + bat * 0.22, cD: -1.9 - bat * 0.22, penche: 0.12, tete: [0.14, 0, 0] };
  if (p === 'tient') return { ...base, bD: [-0.45 + r, 0, 0.1], cD: -1.25 };
  if (p === 'pointe') return { ...base, bD: [-1.45 + bat * 0.04, 0, -0.15], cD: -0.05, tors: -0.12, penche: 0.06 };
  if (p === 'assis') return { ...base, jG: -1.5, jD: -1.5, gG: 1.45 + lent * 0.05, gD: 1.45 - lent * 0.05, y: -0.42, bG: [-0.5, 0, -0.1], bD: [-0.5, 0, 0.1], cG: -0.75, cD: -0.75 };
  if (p === 'rateau') { const k = Math.sin(t * 3.4 + g); return { ...base, bG: [-0.55 + k * 0.16, 0, 0.5], bD: [-0.55 + k * 0.16, 0, -0.5], cG: -0.8 - k * 0.15, cD: -0.8 - k * 0.15, penche: 0.12 + k * 0.06, tors: k * 0.1, gG: 0.16, gD: 0.16, jG: -0.08, jD: -0.08, outil: k }; }
  if (p === 'canne') { const k = Math.sin(t * 3 + g); return { ...base, bD: [-0.35, 0, -0.08], cD: -0.5, bG: [0.1, 0, 0.05], jG: k * 0.14, jD: -k * 0.14, gG: 0.22, gD: 0.22, penche: 0.24, tete: [-0.16, 0, 0], roul: k * 0.02 }; }
  if (p === 'deambulateur') { const k = Math.sin(t * 3 + g); return { ...base, bG: [-0.45, 0, 0.1], bD: [-0.45, 0, -0.1], cG: -0.62, cD: -0.62, jG: k * 0.12, jD: -k * 0.12, gG: 0.2, gD: 0.2, penche: 0.28, tete: [-0.22, 0, 0] }; }
  return base;
};
const mel = (a: number, b: number, k: number) => a + (b - a) * k;
const melV = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const melArt = (a: Art, b: Art, k: number): Art => ({ bG: melV(a.bG, b.bG, k), bD: melV(a.bD, b.bD, k), cG: mel(a.cG, b.cG, k), cD: mel(a.cD, b.cD, k), gG: mel(a.gG, b.gG, k), gD: mel(a.gD, b.gD, k), tors: mel(a.tors, b.tors, k), roul: mel(a.roul, b.roul, k), jG: mel(a.jG, b.jG, k), jD: mel(a.jD, b.jD, k), penche: mel(a.penche, b.penche, k), y: mel(a.y, b.y, k), tete: melV(a.tete, b.tete, k), saut: mel(a.saut, b.saut, k), outil: mel(a.outil, b.outil, k) });
const melC = (a: string, b: string, k: number) => '#' + [1, 3, 5].map((i) => Math.round(mel(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), k)).toString(16).padStart(2, '0')).join('');
const nuance = (hex: string, k: number) => '#' + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');

const Cheveux: React.FC<{ L: Look; graine: string; plat?: boolean }> = ({ L, graine, plat }) => {
  const c = L.cheveux, rug = 0.48;
  const pics = useMemo(() => Array.from({ length: 74 }, (_, i) => {
    const a = hasard(graine + 'a' + i) * Math.PI * 2, e = 0.1 + hasard(graine + 'e' + i) * 1.75;        // e = écart depuis le sommet
    const d = new THREE.Vector3(Math.sin(e) * Math.cos(a), Math.cos(e), Math.sin(e) * Math.sin(a) - 0.1);
    if (d.z > 0.25 && d.y < 0.55) { d.y = 0.7; d.z *= 0.6; }                                              // jamais devant le visage
    d.normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
    return { p: [d.x * 0.47, 0.36 + d.y * 0.26, d.z * 0.45 - 0.04] as V3, q, h: 0.36 + hasard(graine + 'h' + i) * 0.26 };
  }), [graine]);
  const touffesPics = useMemo(() => {
    const out: { p: V3; q: THREE.Quaternion; h: number; r: number }[] = [];
    const pose1 = (x: number, y: number, z: number, d: THREE.Vector3, h: number, r: number) => out.push({ p: [x, y, z], q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), h, r });
    for (const [n, y, ray, incl, h, r] of [[6, 0.5, 0.2, 0.55, 0.27, 0.17], [9, 0.36, 0.4, 1.15, 0.3, 0.17], [8, 0.16, 0.44, 1.75, 0.27, 0.15]] as number[][])
      for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2 + hasard(graine + 'k' + y + k) * 0.5; const dz = Math.cos(a), dx = Math.sin(a); if (dz > 0.45 && y < 0.3) continue;          // rien devant le visage
        pose1(dx * ray, y + hasard(graine + 'y' + y + k) * 0.05, dz * ray * 0.95 - 0.05, new THREE.Vector3(dx * Math.sin(incl) + 0.25, Math.cos(incl) + 0.15, dz * Math.sin(incl) + 0.2), h * (0.85 + hasard(graine + 'h' + y + k) * 0.4), r); }
    for (const x of [-0.3, -0.1, 0.12, 0.32]) pose1(x, 0.4, 0.3, new THREE.Vector3(x * 0.8 + 0.2, -0.28, 1), 0.2 + hasard(graine + 'f' + x) * 0.06, 0.14);                                  // la frange, vers l'avant
    return out;
  }, [graine]);
  if (L.coupe === 'chauve') return null;
  const calotte = <B p={[0, 0.25, -0.03]} s={[0.84, 0.3, 0.82]} r={0.14} c={c} rug={rug} />;
  const nuque = (bas: number) => <B p={[0, 0.34 - (0.34 - bas) / 2 - 0.02, -0.36]} s={[0.84, 0.34 - bas + 0.1, 0.16]} r={0.07} c={c} rug={rug} />;
  const casque = <Sp p={[0, 0.3, -0.04]} r={0.52} s={[1, 0.72, 0.96]} c={c} rug={rug} />;
  // des mèches sculptées tout autour de la tête (jamais devant le visage), de longueurs et de teintes un peu différentes
  const meches = (bas: number, n = 11) => Array.from({ length: n }, (_, k) => {
    const th = (40 + (280 * k) / (n - 1)) * Math.PI / 180, l = (0.36 - bas) * (0.8 + 0.2 * hasard(graine + 'm' + k));
    return <mesh key={k} position={[Math.sin(th) * 0.43, 0.38 - l / 2, Math.cos(th) * 0.4 - 0.04]} rotation={[0, th, 0]} scale={[1.25, 1, 0.85]} castShadow><capsuleGeometry args={[0.105, Math.max(0.02, l - 0.2), 6, 12]} /><Mat c={nuance(c, k % 2 ? 0.97 : 1)} rug={rug} /></mesh>;
  });
  const frange = [-0.33, -0.11, 0.11, 0.33].map((x, i) => <mesh key={x} position={[x, 0.25 - (i % 2) * 0.02, 0.36]} rotation={[0, 0, (i - 1.5) * 0.07]} scale={[1.15, 1, 0.6]} castShadow><capsuleGeometry args={[0.1, 0.08, 6, 12]} /><Mat c={c} rug={rug} /></mesh>);
  const cote = <><mesh position={[-0.18, 0.26, 0.36]} rotation={[0, 0, Math.PI / 2 + 0.22]} scale={[1, 1, 0.6]} castShadow><capsuleGeometry args={[0.1, 0.36, 6, 12]} /><Mat c={c} rug={rug} /></mesh><mesh position={[0.27, 0.28, 0.36]} rotation={[0, 0, Math.PI / 2 - 0.28]} scale={[1, 1, 0.6]} castShadow><capsuleGeometry args={[0.085, 0.2, 6, 12]} /><Mat c={c} rug={rug} /></mesh></>;
  if (L.coupe === 'pics') return <group><Sp p={[0, 0.3, -0.05]} r={0.5} s={[1, 0.7, 0.96]} c={c} rug={rug} /><Sp p={[0, 0.08, -0.26]} r={0.36} s={[1.15, 0.9, 0.6]} c={c} rug={rug} />{touffesPics.filter((k) => !plat || k.p[1] < 0.3).map((k, i) => <group key={i} position={k.p} quaternion={k.q}>
      <mesh position={[0, k.h / 2, 0]} castShadow><coneGeometry args={[k.r, k.h, 14]} /><Mat c={c} rug={rug} /></mesh><Sp p={[0, 0, 0]} r={k.r} c={c} rug={rug} /></group>)}</group>;
  if (L.coupe === 'carre') return <group>{casque}{meches(-0.42)}{frange}</group>;
  if (L.coupe === 'long') return <group>{casque}{meches(-1.05, 13)}{cote}</group>;
  if (L.coupe === 'volume') return <group><Sp p={[0, 0.32, -0.04]} r={0.57} s={[1, 0.74, 0.96]} c={c} rug={rug} />{meches(-0.62, 13)}{cote}</group>;
  if (L.coupe === 'chignon') return <group>{casque}{meches(-0.16, 9)}{cote}<Sp p={[0, 0.7, -0.14]} r={0.23} c={c} rug={rug} /></group>;
  if (L.coupe === 'papi') return <group>{[[-0.3, 0.3, 0], [0.3, 0.3, 0], [0, 0.36, -0.12], [-0.38, 0.1, -0.12], [0.38, 0.1, -0.12], [0, 0.2, -0.34], [-0.2, 0.38, 0.14], [0.2, 0.38, 0.14]].map((q, i) => <Sp key={i} p={q as V3} r={0.21} c={c} rug={rug} />)}</group>;
  if (L.coupe === 'bonnet') return <group>
    <Cy p={[0, 0.2, -0.01]} r={0.45} h={0.16} c={L.bonnet} rug={0.9} /><Cy p={[0, 0.36, -0.01]} r={0.43} r2={0.36} h={0.22} c={L.bonnet} rug={0.9} /><Sp p={[0, 0.46, -0.01]} r={0.36} s={[1, 0.55, 1]} c={L.bonnet} rug={0.9} />
    <Sp p={[0, 0.72, -0.01]} r={0.13} c={L.pompon || '#fff'} rug={0.9} />
    {[-0.28, -0.14, 0, 0.14, 0.28].map((x) => <Sp key={x} p={[x, 0.15, 0.35]} r={0.075} c={c} rug={rug} />)}
  </group>;
  return <group>{calotte}{nuque(-0.12)}<B p={[0, 0.2, 0.36]} s={[0.8, 0.14, 0.1]} r={0.05} c={c} rug={rug} /></group>;
};

export const Avatar: React.FC<{ P: Perso; t: number; i: number; av?: number; dur?: number }> = ({ P, t, i, av = 0, dur = 1.6 }) => {
  const L0: Look = { ...(LOOKS_R[P.look || 'enfant'] || LOOKS_R.enfant), ...(P.peau ? { peau: P.peau } : {}), ...(P.haut ? { haut: P.haut } : {}), ...(P.bas ? { bas: P.bas } : {}), ...(P.cheveux ? { cheveux: P.cheveux } : {}), ...(P.coupe ? { coupe: P.coupe } : {}), ...(P.motif ? { motif: P.motif } : {}), ...(P.motifC ? { motifC: P.motifC } : {}), ...(P.lunettes !== undefined ? { lunettes: P.lunettes } : {}), ...(P.barbe ? { barbe: typeof P.barbe === 'string' && P.barbe.startsWith('#') ? P.barbe : (LOOKS_R[P.look || 'enfant'] || LOOKS_R.enfant).barbe || P.cheveux || BLANC } : {}) };
  // des cheveux qui blanchissent, une peau qui pâlit pendant le plan
  const L: Look = { ...L0, cheveux: P.cheveux2 ? melC(L0.cheveux, P.cheveux2, q(av, 0.1)) : L0.cheveux, peau: P.peau2 ? melC(L0.peau, P.peau2, q(av, 0.1)) : L0.peau };
  const g = i * 1.7, tl = av * dur;
  const cou = Math.max(0, (P.cou ?? 0) + ((P.cou2 ?? P.cou ?? 0) - (P.cou ?? 0)) * av);
  // LE JEU : la pose, l'expression et le regard du moment, avec un passage en souplesse de l'un à l'autre
  let poseC: Pose = P.pose || 'debout', poseA: Pose = poseC, expr: Expr = P.expr || 'neutre', exprA: Expr = expr, teteY = P.teteY ?? 0, depuis = 9, depuisE = 9, regard: [number, number] = P.regard || [0, 0];
  for (const j of P.jeu || []) if (tl >= j.a * dur) {
    if (j.pose) { poseA = poseC; poseC = j.pose; depuis = tl - j.a * dur; }
    if (j.expr) { exprA = expr; expr = j.expr; depuisE = tl - j.a * dur; }
    if (j.teteY !== undefined) teteY = j.teteY; if (j.regard) regard = j.regard;
  }
  // la marche est calée sur la distance vraiment parcourue : le pied ne glisse plus
  const dist = P.va ? Math.hypot(P.va[0] - P.x, P.va[1] - P.z) : 0;
  const ph = P.va && dist > 0.05 ? (dist * av / (poseC === 'court' ? 0.95 : 0.62)) * Math.PI + g : undefined;
  const k = Math.min(1, depuis / 0.2);
  const a1 = k < 1 ? melArt(pose(poseA, t, g, ph), pose(poseC, t, g, ph), k * k * (3 - 2 * k)) : pose(poseC, t, g, ph);
  // un perso assis reste assis : s'il change de geste, seul le haut du corps bouge
  const sis = P.pose === 'assis' ? pose('assis', t, g) : null;
  const a0 = sis ? { ...a1, jG: sis.jG, jD: sis.jD, gG: sis.gG, gD: sis.gD, y: sis.y, saut: 0 } : a1;
  const px = P.va ? P.x + (P.va[0] - P.x) * av : P.x, pz = P.va ? P.z + (P.va[1] - P.z) * av : P.z;
  const kE = Math.min(1, depuisE / 0.14);
  const trait = kE < 1 ? melT(TRAITS[exprA], TRAITS[expr], kE) : TRAITS[expr];
  const clos = ((t * 0.9 + i * 1.37) % 3.1) > 2.96;
  // la bouche articule (3 ouvertures), les yeux font de petits sauts
  const voix = Math.sin(t * 21 + i * 2.3) * 0.6 + Math.sin(t * 8.3 + i) * 0.6;
  const parle = P.parle ? (voix > 0.7 ? 2 : voix > 0.05 ? 1 : 0) : 0;
  const saut = Math.floor(t / 0.85 + i);
  const yeux: [number, number] = [Math.max(-1, Math.min(1, regard[0] + (hasard('rx' + saut + i) - 0.5) * 0.5)), Math.max(-1, Math.min(1, regard[1] + (hasard('ry' + saut + i) - 0.5) * 0.3))];
  const souffle = Math.sin(t * 2.2 + i * 2.1) * 0.012, balance = Math.sin(t * 1.1 + i * 1.9) * 0.05, hoche = P.parle ? Math.sin(t * 7.5 + i) * 0.035 : 0;
  // objet dans la main gauche : on retourne les bras
  const a = P.mainG ? { ...a0, bG: [a0.bD[0], a0.bD[1], -a0.bD[2]] as V3, bD: [a0.bG[0], a0.bG[1], -a0.bG[2]] as V3, cG: a0.cD, cD: a0.cG } : a0;
  const e = P.taille ?? 1;
  const tDev = torse(L, true), tCote = torse(L, false);
  const courtes = L.manches === 'courtes';
  const rayee = !L.veste && (L.motif === 'rayuresV' || L.motif === 'rayuresH');
  const cManche = rayee ? '#fff' : L.veste || L.haut;
  const tientOutil = ['rateau', 'canne', 'deambulateur', 'porte', 'tient', 'supplie', 'croise'].includes(poseC);
  const bras = (s: number, rot: V3, coude: number, objet?: React.ReactNode, serre?: boolean) => (
    <group position={[s * 0.57, 1.56, 0]} rotation={rot}>
      <B p={[0, -0.19, 0]} s={[0.35, 0.44, 0.37]} r={0.06} c={cManche} map={rayee ? tCote : null} />
      <group position={[0, -0.39, 0]} rotation={[coude, 0, 0]}>
        <B p={[0, -0.15, 0]} s={[0.335, 0.36, 0.355]} r={0.06} c={courtes ? L.peau : cManche} map={!courtes && rayee ? tCote : null} />
        {/* 25/11/2026 : des mains SANS détails, comme les vrais persos Roblox (un simple bloc, pas de doigts ni de pouce) */}
        <B p={[0, -0.41, 0]} s={[0.315, 0.2, 0.335]} r={0.07} c={L.peau} />
        {objet && <group position={[0, -0.44, 0.04]} rotation={[-(rot[0] + coude) - a.penche, 0, -rot[2]]}>{objet}</group>}
      </group>
    </group>
  );
  const objets: Record<string, React.ReactNode> = {
    bougie: <group scale={0.72}><Cy p={[0, 0.03, 0]} r={0.24} h={0.04} c="#e2b23a" rug={0.3} /><Cy p={[0, 0.22, 0]} r={0.075} h={0.36} c="#fbf3df" />
      <mesh position={[0, 0.5, 0]} scale={[1, 1 + Math.sin(t * 13) * 0.12, 1]}><coneGeometry args={[0.055, 0.2, 10]} /><meshBasicMaterial color="#ffd76a" /></mesh><pointLight position={[0, 0.6, 0.1]} color="#ffb04a" intensity={7 + Math.sin(t * 11) * 0.6} distance={7} decay={1.6} /></group>,
    cadeau: <group><B p={[0, 0.2, 0.1]} s={[0.5, 0.4, 0.5]} c="#e3342b" /><B p={[0, 0.2, 0.1]} s={[0.52, 0.42, 0.1]} c="#fff" /></group>,
    bocal: <group><Cy p={[0, 0.2, 0.06]} r={0.19} h={0.36} c="#9fd6b0" op={0.75} rug={0.15} /><Cy p={[0, 0.41, 0.06]} r={0.2} h={0.07} c="#f08a7b" /></group>,
    sacs: <group><B p={[0, -0.22, 0]} s={[0.42, 0.46, 0.2]} c="#e3342b" /><B p={[0.05, -0.2, 0.2]} s={[0.36, 0.4, 0.16]} c="#f2c230" /></group>,
  };
  // les accessoires, rangés par point d'accroche (un accessoire prêt connaît le sien ; un objet libre dit « sur »)
  const accs = (P.accessoires || []).map((x) => (typeof x === 'string' ? ({ t: x } as Acc) : x));
  const acc = (pt: string) => accs.filter((x) => (x.sur || (ACC[x.t] ? ACC[x.t].sur : 'torse')) === pt).map((x, n) => (
    <group key={pt + n} position={x.p || [0, 0, 0]} rotation={rad(x.rot)} scale={tri(x.s, [1, 1, 1])}>{ACC[x.t] ? ACC[x.t].el(x, t, L) : <Obj o={{ ...x, p: undefined, rot: undefined, s: undefined }} t={t} />}</group>));
  // ce que la main tient : un des 4 objets d'origine, un accessoire de main, ou n'importe quel objet (prêt ou sur mesure)
  const tenu = !P.objet ? undefined : typeof P.objet === 'string' ? objets[P.objet] || (ACC[P.objet] ? ACC[P.objet].el({ t: P.objet }, t, L) : <Obj o={{ t: P.objet, p: [0, 0, 0.12] }} t={t} />) : <Obj o={P.objet} t={t} />;
  const coiffe = accs.some((x) => ['casquette', 'chapeau', 'chapeauPaille', 'casqueChantier'].includes(x.t));
  const tags = P.tags && P.tags.length ? P.tags : P.tag ? [P.tag] : [];
  const it = Math.min(tags.length - 1, Math.floor(tl / (dur / Math.max(1, tags.length))));
  const bond = tags.length > 1 ? 1 + 0.4 * Math.max(0, 1 - (tl - it * (dur / tags.length)) / 0.16) : 1;
  const jambe = (s: number, hanche: number, genou: number) => (
    <group key={s} position={[s * 0.2, 0.8, 0]} rotation={[hanche, 0, 0]}>
      <B p={[0, -0.18, 0]} s={[0.39, 0.44, 0.4]} r={0.06} c={L.bas} map={L.motif === 'rayuresV' && L.bas === L.haut ? tCote : null} />
      <group position={[0, -0.38, 0]} rotation={[genou, 0, 0]}>
        <B p={[0, -0.15, 0]} s={[0.385, 0.36, 0.395]} r={0.06} c={L.bas} map={L.motif === 'rayuresV' && L.bas === L.haut ? tCote : null} />
        {L.evase && <B p={[0, -0.2, 0]} s={[0.45, 0.28, 0.47]} r={0.08} c={L.bas} />}
        <B p={[0, -0.36, 0.04]} s={[0.41, 0.1, 0.5]} r={0.05} c={L.chaussures || L.bas} />
        {L.chaussures && <B p={[0, -0.405, 0.04]} s={[0.42, 0.035, 0.51]} r={0.015} c="#f4f4f6" />}
      </group>
    </group>
  );
  return (
    <group position={[px, (P.y ?? 0) + a.saut, pz]} rotation={[0, ((P.rot ?? 0) * Math.PI) / 180, 0]} scale={e}>
      <group position={[0, a.y, 0]}>
        {jambe(-1, a.jG, a.gG)}{jambe(1, a.jD, a.gD)}
        <group position={[0, 0.8 + souffle, 0]} rotation={[a.penche, a.tors, a.roul]}>
          <group position={[0, -0.8, 0]}>
            <mesh position={[0, 1.2, 0]} geometry={rbox(0.78, 0.8, 0.4, 0.06)} castShadow receiveShadow>
              {[0, 1, 2, 3, 4, 5].map((n) => <meshStandardMaterial key={n} attach={`material-${n}`} map={n === 4 ? tDev : tCote} roughness={0.62} />)}
            </mesh>
            {L.veste && <group>{[-1, 1].map((s) => <B key={s} p={[s * 0.275, 1.2, 0.2]} s={[0.25, 0.84, 0.06]} r={0.03} c={L.veste} />)}<B p={[0, 1.2, -0.205]} s={[0.82, 0.84, 0.05]} r={0.02} c={L.veste} />{[-1, 1].map((s) => <B key={s} p={[s * 0.4, 1.2, 0]} s={[0.05, 0.84, 0.44]} r={0.02} c={L.veste} />)}</group>}
            {bras(-1, a.bG, a.cG, <>{P.mainG ? tenu : null}{acc('mainG')}</>, !!(P.mainG && tenu) || accs.some((x) => (x.sur || (ACC[x.t] && ACC[x.t].sur)) === 'mainG' && x.t !== 'montre'))}
            {bras(1, a.bD, a.cD, <>{!P.mainG ? tenu : null}{acc('mainD')}</>, !!(!P.mainG && tenu) || accs.some((x) => (x.sur || (ACC[x.t] && ACC[x.t].sur)) === 'mainD'))}
            <group position={[0, 1.6, 0]}>{acc('cou')}</group><group position={[0, 1.2, 0.21]}>{acc('torse')}</group><group position={[0, 1.2, -0.21]}>{acc('dos')}</group><group position={[0, 0.82, 0]}>{acc('taille')}</group>
            <Cy p={[0, 1.62 + cou / 2, 0]} r={0.15} h={0.08 + cou} c={L.peau} />
            <group position={[0, 1.95 + cou, 0]} rotation={[a.tete[0] + (P.teteX ?? 0) + hoche, (teteY * Math.PI) / 180 + balance + a.tete[1], balance * 0.4 + a.tete[2]]}>
              <mesh geometry={rbox(0.72, 0.64, 0.68, 0.24)} castShadow>
                {[0, 1, 2, 3, 4, 5].map((n) => <meshStandardMaterial key={n} attach={`material-${n}`} color={n === 4 ? '#fff' : L.peau} map={n === 4 ? visage(L, L.peau, L.cheveux, trait, yeux, clos, parle, !!P.sueur, !!P.larmes) : null} roughness={0.5} />)}
              </mesh>
              {L.lunettes && <group position={[0, 0.02, 0.345]}>{[-0.096, 0.096].map((x) => <mesh key={x} position={[x, 0, 0]} castShadow><torusGeometry args={[0.088, 0.017, 8, 24]} /><Mat c="#20222a" rug={0.3} /></mesh>)}<B p={[0, 0.01, 0]} s={[0.05, 0.022, 0.022]} r={0.008} c="#20222a" />{[-1, 1].map((s2) => <B key={s2} p={[s2 * 0.27, 0.01, -0.14]} s={[0.02, 0.02, 0.3]} r={0.008} c="#20222a" />)}</group>}
              <group position={[0, coiffe ? 0.05 : ['pics', 'volume', 'papi'].includes(L.coupe) ? 0.16 : 0.05, 0]}>{acc('tete')}</group>{acc('visage')}
              <group scale={coiffe && L.coupe !== 'pics' ? [0.92, 0.84, 0.92] : 0.92}>
                <Cheveux L={L} graine={(P.look || 'x') + i} plat={coiffe} />
                {L.barbe && <group><B p={[0, -0.32, 0.3]} s={[0.62, 0.62, 0.26]} r={0.12} c={L.barbe} rug={0.8} /><B p={[0, -0.1, 0.4]} s={[0.5, 0.14, 0.1]} r={0.05} c={L.barbe} rug={0.8} /></group>}
              </group>
            </group>
            {poseC === 'rateau' && <group position={[0, 0, a.outil * 0.2]}>
              <Cy p={[0, 0.6, 1.5]} r={0.035} h={2.0} rot={[-1.0, 0, 0]} c="#e6c08a" seg={10} />
              <B p={[0, 0.07, 2.32]} s={[1.0, 0.07, 0.12]} c="#f08a7b" />{[-0.42, -0.28, -0.14, 0, 0.14, 0.28, 0.42].map((x) => <B key={x} p={[x, 0.03, 2.42]} s={[0.035, 0.035, 0.2]} r={0.01} c="#8a8f99" />)}
            </group>}
          </group>
        </group>
        {poseC === 'canne' && <Cy p={[0.57, 0.46, 0.62]} r={0.03} h={0.96} c="#8a5a2e" seg={8} />}
        {poseC === 'deambulateur' && <group position={[0, 0, 0.66]}>{[[-0.36, -0.2], [0.36, -0.2], [-0.36, 0.2], [0.36, 0.2]].map(([x, z], n) => <Cy key={n} p={[x, 0.46, z]} r={0.025} h={0.92} c="#aeb4bf" seg={8} rug={0.3} />)}<B p={[0, 0.9, -0.2]} s={[0.76, 0.04, 0.04]} c="#aeb4bf" rug={0.3} /><B p={[0, 0.55, 0.2]} s={[0.76, 0.04, 0.04]} c="#aeb4bf" rug={0.3} /></group>}
      </group>
      {tags.length > 0 && <Etiquette map={etiquette(tags[it], !!P.tagRouge)} y={2.95 + a.y + cou} e={bond} />}
      {P.prix && <Etiquette map={prixTex(P.prix)} y={(tags.length ? 3.5 : 3.3) + a.y + cou} e={0.95} />}
    </group>
  );
};

// ══ LES ACCESSOIRES ════════════════════════════════════════════════════════════════════════════════════════════════
// 25/11/2026 : des accessoires détaillés, quand l'histoire ou le contexte en a besoin. Chacun s'accroche à un point du
// corps (« sur ») : tete, visage, cou, torse, dos, taille, mainD, mainG. Un accessoire peut aussi être N'IMPORTE QUEL objet
// (forme de base, objet prêt, objet sur mesure) : il suffit de dire où l'accrocher.
const OR = '#f6c21f';
const ACC: Record<string, { sur: string; el: (o: Acc, t: number, L: Look) => React.ReactNode }> = {
  collier: { sur: 'cou', el: (o) => <><mesh position={[0, -0.13, 0.1]} rotation={[Math.PI / 2 - 0.55, 0, 0]}><torusGeometry args={[0.21, 0.018, 8, 28]} /><Mat c={o.c || OR} met={0.9} rug={0.25} /></mesh><Sp p={[0, -0.26, 0.24]} r={0.045} c={o.c2 || '#7ae0ff'} met={0.6} rug={0.2} /></> },
  echarpe: { sur: 'cou', el: (o) => <><mesh position={[0, -0.03, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.85, 1]} castShadow><torusGeometry args={[0.24, 0.085, 10, 24]} /><Mat c={o.c || '#e3342b'} rug={0.9} /></mesh><B p={[0.16, -0.32, 0.22]} s={[0.15, 0.5, 0.06]} r={0.03} c={o.c || '#e3342b'} rug={0.9} /><B p={[0.16, -0.56, 0.22]} s={[0.15, 0.05, 0.065]} r={0.01} c={o.c2 || '#ffffff'} /></> },
  cravate: { sur: 'torse', el: (o) => <><B p={[0, 0.02, 0.01]} s={[0.11, 0.5, 0.03]} r={0.02} c={o.c || '#e3342b'} /><B p={[0, 0.31, 0.02]} s={[0.13, 0.1, 0.04]} r={0.03} c={o.c || '#e3342b'} /></> },
  noeud: { sur: 'torse', el: (o) => <group position={[0, 0.33, 0.03]}>{[-1, 1].map((k) => <mesh key={k} position={[k * 0.1, 0, 0]} rotation={[0, 0, (k * Math.PI) / 2]} scale={[1, 1, 0.5]} castShadow><coneGeometry args={[0.1, 0.18, 4]} /><Mat c={o.c || '#e3342b'} /></mesh>)}<Sp p={[0, 0, 0.01]} r={0.045} c={o.c || '#e3342b'} /></group> },
  badge: { sur: 'torse', el: (o) => <><Cy p={[-0.2, 0.2, 0.02]} r={0.085} h={0.03} rot={[Math.PI / 2, 0, 0]} c={o.c || OR} met={0.9} rug={0.25} /><mesh position={[-0.2, 0.2, 0.04]} scale={[0.05, 0.05, 0.04]} geometry={forme('etoile')}><Mat c={o.c2 || '#ffffff'} /></mesh></> },
  sacADos: { sur: 'dos', el: (o) => <><B p={[0, 0.02, -0.15]} s={[0.58, 0.64, 0.28]} r={0.1} c={o.c || '#2f7fd0'} rug={0.8} /><B p={[0, -0.12, -0.3]} s={[0.4, 0.26, 0.08]} r={0.04} c={o.c2 || nuance(o.c || '#2f7fd0', 0.8)} rug={0.8} />{[-1, 1].map((k) => <B key={k} p={[k * 0.22, 0.06, 0.44]} s={[0.09, 0.74, 0.03]} r={0.015} c={nuance(o.c || '#2f7fd0', 0.75)} />)}<B p={[0, 0.36, -0.14]} s={[0.2, 0.06, 0.06]} r={0.02} c="#20222a" /></> },
  sac: { sur: 'torse', el: (o) => <><B p={[0, 0, 0.012]} s={[0.07, 1.05, 0.02]} r={0.01} rot={[0, 0, 0.75]} c={nuance(o.c || '#8a5a2e', 0.8)} /><B p={[0.46, -0.46, -0.16]} s={[0.36, 0.3, 0.16]} r={0.05} c={o.c || '#8a5a2e'} rug={0.8} /><B p={[0.46, -0.36, -0.075]} s={[0.36, 0.12, 0.02]} r={0.01} c={nuance(o.c || '#8a5a2e', 0.8)} /><Sp p={[0.46, -0.42, -0.06]} r={0.025} c={OR} met={0.9} rug={0.25} /></> },
  cape: { sur: 'dos', el: (o, t) => <><B p={[0, -0.3, -0.06]} s={[0.9, 1.3, 0.04]} r={0.02} rot={[0.14 + Math.sin(t * 3) * 0.05, 0, 0]} c={o.c || '#e3342b'} rug={0.85} /><B p={[0, 0.36, 0.2]} s={[0.84, 0.1, 0.46]} r={0.04} c={o.c || '#e3342b'} rug={0.85} /><Sp p={[0, 0.34, 0.44]} r={0.05} c={OR} met={0.9} rug={0.25} /></> },
  ailes: { sur: 'dos', el: (o, t) => <>{[-1, 1].map((k) => <group key={k} position={[k * 0.12, 0.2, -0.04]} rotation={[0, k * (0.12 + Math.sin(t * 6) * 0.22), 0]}>{[[0.86, 0.5, 1.0, 0.48], [0.8, 0.08, 0.86, 0.38], [0.62, -0.3, 0.62, 0.3]].map(([x, y, w, h], n) => <mesh key={n} position={[k * x, y, -0.02]} rotation={[0, 0, k * (0.5 - n * 0.3)]} scale={[w, h, 0.05]} castShadow><sphereGeometry args={[1, 12, 8]} /><Mat c={o.c || '#ffffff'} rug={0.7} /></mesh>)}</group>)}</> },
  couronne: { sur: 'tete', el: (o) => <><Cy p={[0, 0.4, 0]} r={0.3} h={0.14} c={o.c || OR} met={0.9} rug={0.22} seg={20} />{[0, 1, 2, 3, 4, 5].map((i) => <mesh key={i} position={[Math.cos(i * 1.047) * 0.28, 0.54, Math.sin(i * 1.047) * 0.28]} castShadow><coneGeometry args={[0.07, 0.18, 4]} /><Mat c={o.c || OR} met={0.9} rug={0.22} /></mesh>)}{[0, 1, 2].map((i) => <Sp key={i} p={[Math.sin((i - 1) * 0.7) * 0.3, 0.4, Math.cos((i - 1) * 0.7) * 0.3]} r={0.04} c={o.c2 || ['#e3342b', '#7ae0ff', '#35e07a'][i]} rug={0.15} />)}</> },
  casquette: { sur: 'tete', el: (o) => <><mesh position={[0, 0.2, -0.02]} scale={[1, 0.72, 1]} castShadow><sphereGeometry args={[0.42, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><Mat c={o.c || '#e3342b'} rug={0.8} /></mesh><B p={[0, 0.22, 0.44]} s={[0.54, 0.04, 0.34]} r={0.02} c={o.c2 || o.c || '#e3342b'} rug={0.8} /><Sp p={[0, 0.5, -0.02]} r={0.04} c={o.c2 || '#ffffff'} /></> },
  chapeau: { sur: 'tete', el: (o) => <><Cy p={[0, 0.33, 0]} r={0.56} h={0.045} c={o.c || '#20222a'} seg={24} /><Cy p={[0, 0.57, 0]} r={0.32} h={0.46} c={o.c || '#20222a'} seg={24} /><Cy p={[0, 0.39, 0]} r={0.33} h={0.09} c={o.c2 || '#e3342b'} seg={24} /></> },
  chapeauPaille: { sur: 'tete', el: (o) => <><Cy p={[0, 0.3, 0]} r={0.7} h={0.04} c={o.c || '#e9c97a'} seg={24} rug={0.9} /><mesh position={[0, 0.3, 0]} scale={[1, 0.7, 1]} castShadow><sphereGeometry args={[0.4, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><Mat c={o.c || '#e9c97a'} rug={0.9} /></mesh><Cy p={[0, 0.35, 0]} r={0.405} h={0.08} c={o.c2 || '#e3342b'} seg={24} /></> },
  casqueAudio: { sur: 'tete', el: (o) => <><mesh position={[0, 0.06, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.41, 0.035, 8, 24, Math.PI]} /><Mat c={o.c || '#20222a'} rug={0.4} /></mesh>{[-1, 1].map((k) => <group key={k} position={[k * 0.41, 0.02, 0]}><Cy p={[0, 0, 0]} r={0.15} h={0.1} rot={[0, 0, Math.PI / 2]} c={o.c || '#20222a'} rug={0.4} /><Cy p={[k * 0.055, 0, 0]} r={0.1} h={0.02} rot={[0, 0, Math.PI / 2]} c={o.c2 || '#e3342b'} /></group>)}</> },
  casqueChantier: { sur: 'tete', el: (o) => <><mesh position={[0, 0.2, 0]} scale={[1, 0.78, 1]} castShadow><sphereGeometry args={[0.43, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><Mat c={o.c || '#f6c21f'} rug={0.35} /></mesh><Cy p={[0, 0.21, 0.04]} r={0.5} h={0.04} c={o.c || '#f6c21f'} rug={0.35} seg={24} /><B p={[0, 0.5, 0]} s={[0.1, 0.07, 0.6]} r={0.03} c={o.c || '#f6c21f'} rug={0.35} /></> },
  bandeau: { sur: 'tete', el: (o) => <><B p={[0, 0.17, 0]} s={[0.75, 0.1, 0.71]} r={0.05} c={o.c || '#e3342b'} rug={0.9} /><B p={[0.12, 0.1, -0.4]} s={[0.1, 0.26, 0.03]} r={0.02} rot={[0, 0, -0.3]} c={o.c || '#e3342b'} /></> },
  aureole: { sur: 'tete', el: (o, t) => <mesh position={[0, 0.66 + Math.sin(t * 2.4) * 0.03, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.27, 0.035, 8, 28]} /><meshStandardMaterial color={o.c || '#ffe04a'} emissive={o.c || '#ffe04a'} emissiveIntensity={1.6} /></mesh> },
  cornes: { sur: 'tete', el: (o) => <>{[-1, 1].map((k) => <mesh key={k} position={[k * 0.24, 0.44, 0.04]} rotation={[0, 0, -k * 0.35]} castShadow><coneGeometry args={[0.08, 0.3, 10]} /><Mat c={o.c || '#e3342b'} rug={0.4} /></mesh>)}</> },
  oreillesChat: { sur: 'tete', el: (o, _t, L) => <>{[-1, 1].map((k) => <group key={k} position={[k * 0.25, 0.42, 0]} rotation={[0, 0, -k * 0.2]}><mesh castShadow><coneGeometry args={[0.13, 0.24, 4]} /><Mat c={o.c || L.cheveux} /></mesh><mesh position={[0, -0.02, 0.05]} scale={[0.6, 0.7, 0.4]}><coneGeometry args={[0.13, 0.24, 4]} /><Mat c={o.c2 || '#f08ab0'} /></mesh></group>)}</> },
  masque: { sur: 'visage', el: (o) => <><B p={[0, -0.15, 0.345]} s={[0.56, 0.26, 0.04]} r={0.04} c={o.c || '#bfe3f7'} rug={0.9} />{[-1, 1].map((k) => <B key={k} p={[k * 0.33, -0.1, 0.18]} s={[0.02, 0.02, 0.36]} r={0.008} c="#ffffff" />)}</> },
  lunettesSoleil: { sur: 'visage', el: (o) => <>{[-1, 1].map((k) => <B key={k} p={[k * 0.15, 0.03, 0.355]} s={[0.25, 0.15, 0.03]} r={0.04} c={o.c || '#16161c'} rug={0.15} met={0.4} />)}<B p={[0, 0.06, 0.355]} s={[0.08, 0.03, 0.03]} r={0.01} c={o.c || '#16161c'} />{[-1, 1].map((k) => <B key={k} p={[k * 0.3, 0.05, 0.2]} s={[0.02, 0.03, 0.34]} r={0.008} c={o.c || '#16161c'} />)}</> },
  moustache: { sur: 'visage', el: (o, _t, L) => <>{[-1, 1].map((k) => <mesh key={k} position={[k * 0.1, -0.13, 0.36]} rotation={[0, 0, Math.PI / 2 + k * 0.35]} scale={[1, 1, 0.6]}><capsuleGeometry args={[0.04, 0.12, 6, 10]} /><Mat c={o.c || nuance(L.cheveux, 0.6)} rug={0.8} /></mesh>)}</> },
  nezRouge: { sur: 'visage', el: (o) => <Sp p={[0, -0.04, 0.38]} r={0.075} c={o.c || '#e3342b'} rug={0.3} /> },
  montre: { sur: 'mainG', el: (o) => <><B p={[0, 0.2, -0.04]} s={[0.36, 0.07, 0.38]} r={0.03} c={o.c || '#20222a'} /><Cy p={[0, 0.2, 0.17]} r={0.08} h={0.03} rot={[Math.PI / 2, 0, 0]} c={o.c2 || '#f4f4f6'} met={0.5} rug={0.2} /></> },
  ceinture: { sur: 'taille', el: (o) => <><B p={[0, 0, 0]} s={[0.81, 0.1, 0.43]} r={0.03} c={o.c || '#6b4a2e'} /><B p={[0, 0, 0.215]} s={[0.15, 0.13, 0.03]} r={0.02} c={o.c2 || OR} met={0.9} rug={0.25} /></> },
  bouclier: { sur: 'mainG', el: (o) => <group position={[0, 0.25, 0.24]}><Cy p={[0, 0, 0]} r={0.48} h={0.07} rot={[Math.PI / 2, 0, 0]} c={o.c || '#2f7fd0'} seg={24} /><mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.48, 0.04, 8, 28]} /><Mat c={o.c2 || '#c9ccd3'} met={0.9} rug={0.25} /></mesh><Sp p={[0, 0, 0.05]} r={0.1} c={o.c2 || '#c9ccd3'} met={0.9} rug={0.25} /></group> },
  epee: { sur: 'mainD', el: (o) => <group position={[0, 0.05, 0.12]}><B p={[0, 0.85, 0]} s={[0.1, 1.15, 0.03]} r={0.012} c={o.c || '#dfe7ea'} met={0.9} rug={0.2} /><B p={[0, 0.26, 0]} s={[0.42, 0.07, 0.08]} r={0.03} c={o.c2 || OR} met={0.9} rug={0.25} /><Cy p={[0, 0.1, 0]} r={0.04} h={0.28} c="#6b4a2e" seg={10} /><Sp p={[0, -0.06, 0]} r={0.06} c={o.c2 || OR} met={0.9} rug={0.25} /></group> },
  baguette: { sur: 'mainD', el: (o, t) => <group position={[0, 0.05, 0.12]} rotation={[0.3, 0, 0]}><Cy p={[0, 0.38, 0]} r={0.025} h={0.8} c="#6b4a2e" seg={8} /><mesh position={[0, 0.86, 0]} rotation={[0, t * 2, 0]} scale={[0.13, 0.13, 0.1]} geometry={forme('etoile')}><meshStandardMaterial color={o.c || '#ffe04a'} emissive={o.c || '#ffe04a'} emissiveIntensity={2} /></mesh><pointLight position={[0, 0.86, 0.1]} color={o.c || '#ffe04a'} intensity={4} distance={5} decay={1.6} /></group> },
  ballon: { sur: 'mainD', el: (o, t) => <group position={[0, 0.05, 0.1]} rotation={[0, 0, Math.sin(t * 1.8) * 0.1]}><Cy p={[0, 0.75, 0]} r={0.008} h={1.4} c="#f4f4f6" seg={5} /><Sp p={[0, 1.75, 0]} r={0.36} s={[1, 1.18, 1]} c={o.c || '#e3342b'} rug={0.25} /><mesh position={[0, 1.31, 0]}><coneGeometry args={[0.05, 0.08, 8]} /><Mat c={o.c || '#e3342b'} /></mesh></group> },
  telephone: { sur: 'mainD', el: (o) => <group position={[0, 0.24, 0.14]} rotation={[-0.25, 0, 0]}><B p={[0, 0, 0]} s={[0.22, 0.42, 0.035]} r={0.03} c={o.c || '#20222a'} rug={0.3} /><B p={[0, 0, 0.02]} s={[0.19, 0.37, 0.01]} r={0.02} c={o.c2 || '#7ad0ff'} emi={o.c2 || '#7ad0ff'} emiI={0.9} ombre={false} /></group> },
  livre: { sur: 'mainD', el: (o) => <group position={[0, 0.24, 0.14]} rotation={[-0.3, 0, 0]}><B p={[0, 0, 0]} s={[0.36, 0.46, 0.09]} r={0.015} c={o.c || '#2f7fd0'} /><B p={[0.01, 0, 0]} s={[0.33, 0.43, 0.07]} r={0.01} c="#fbf6ea" /><B p={[0, 0, 0.046]} s={[0.36, 0.46, 0.01]} r={0.005} c={o.c || '#2f7fd0'} /></group> },
  lampeTorche: { sur: 'mainD', el: (o) => <group position={[0, 0.06, 0.2]} rotation={[Math.PI / 2, 0, 0]}><Cy p={[0, 0, 0]} r={0.06} h={0.34} c={o.c || '#20222a'} /><Cy p={[0, 0.2, 0]} r={0.09} r2={0.06} h={0.1} c={o.c || '#20222a'} /><Cy p={[0, 0.26, 0]} r={0.085} h={0.02} c="#fff6d0" emi="#fff6d0" emiI={2} />
    <mesh position={[0, 2.3, 0]} rotation={[Math.PI, 0, 0]} userData={{ sansAO: true }}><coneGeometry args={[1.1, 4, 20, 1, true]} /><meshBasicMaterial color="#fff3c4" transparent opacity={0.16} side={THREE.DoubleSide} depthWrite={false} /></mesh><pointLight position={[0, 1.6, 0]} color="#fff0c4" intensity={o.lum ?? 12} distance={9} decay={1.6} /></group> },
  parapluie: { sur: 'mainD', el: (o) => <group position={[0, 0.05, 0.1]}><Cy p={[0, 0.85, 0]} r={0.02} h={1.7} c="#5a6072" seg={8} /><mesh position={[0, 1.78, 0]} castShadow><coneGeometry args={[1.0, 0.38, 8]} /><meshStandardMaterial color={o.c || '#e3342b'} roughness={0.7} side={THREE.DoubleSide} flatShading /></mesh><Sp p={[0, 1.99, 0]} r={0.04} c="#5a6072" /></group> },
  micro: { sur: 'mainD', el: (o) => <group position={[0, 0.1, 0.12]} rotation={[-0.5, 0, 0]}><Cy p={[0, 0.14, 0]} r={0.035} h={0.34} c={o.c || '#20222a'} seg={10} /><Sp p={[0, 0.36, 0]} r={0.075} c={o.c2 || '#aeb4bf'} met={0.7} rug={0.3} /></group> },
  valise: { sur: 'mainD', el: (o) => <group position={[0, -0.32, 0.02]}><B p={[0, 0, 0]} s={[0.24, 0.5, 0.7]} r={0.06} c={o.c || '#8a5a2e'} rug={0.7} /><B p={[0, 0.29, 0]} s={[0.05, 0.1, 0.24]} r={0.02} c="#20222a" />{[-0.2, 0.2].map((z) => <B key={z} p={[0, 0, z]} s={[0.25, 0.51, 0.05]} r={0.01} c={nuance(o.c || '#8a5a2e', 0.75)} />)}</group> },
  trophee: { sur: 'mainD', el: (o) => <group position={[0, 0.12, 0.12]}><Cy p={[0, 0.04, 0]} r={0.12} h={0.07} c="#6b4a2e" /><Cy p={[0, 0.16, 0]} r={0.03} h={0.18} c={o.c || OR} met={0.9} rug={0.22} /><Cy p={[0, 0.36, 0]} r={0.09} r2={0.17} h={0.24} c={o.c || OR} met={0.9} rug={0.22} />{[-1, 1].map((k) => <mesh key={k} position={[k * 0.19, 0.38, 0]} rotation={[0, 0, 0]}><torusGeometry args={[0.07, 0.018, 6, 14]} /><Mat c={o.c || OR} met={0.9} rug={0.22} /></mesh>)}</group> },
  drapeau: { sur: 'mainD', el: (o, t) => <group position={[0, 0.05, 0.1]}><Cy p={[0, 0.8, 0]} r={0.022} h={1.6} c="#c9ccd3" seg={8} /><B p={[0.34, 1.36, 0]} s={[0.66, 0.42, 0.02]} r={0.01} rot={[0, Math.sin(t * 4) * 0.2, 0]} c={o.c || '#e3342b'} /></group> },
  billets: { sur: 'mainD', el: (o) => <group position={[0, 0.18, 0.14]} rotation={[-0.4, 0, 0]}>{[-0.2, 0, 0.2].map((a, i) => <B key={i} p={[a * 0.5, 0.12, i * 0.012]} s={[0.2, 0.36, 0.01]} r={0.005} rot={[0, 0, -a]} c={o.c || '#35c06a'} />)}</group> },
};
export const ACCESSOIRES_PRETS = Object.keys(ACC);

// Une FOULE : des figurants tirés au sort (toujours les mêmes pour un même plan), qui ne se marchent pas dessus.
const figurants = (F: Foule, n0: number): Perso[] => {
  const qui = F.qui || ['mamie', 'mamie2', 'mamie3', 'papi', 'papi2', 'dame', 'dame2', 'papa', 'fille', 'garcon', 'rival', 'enfant'];
  const out: Perso[] = [], gr = F.graine || 'foule';
  for (let k = 0, essais = 0; out.length < F.n && essais < F.n * 30; essais++, k++) {
    const x = F.zone[0] + hasard(gr + 'x' + k) * (F.zone[2] - F.zone[0]), z = F.zone[1] + hasard(gr + 'z' + k) * (F.zone[3] - F.zone[1]);
    if (out.some((o) => (o.x - x) ** 2 + (o.z - z) ** 2 < 0.95)) continue;
    const look = qui[Math.floor(hasard(gr + 'q' + k) * qui.length)], pz = F.poses || ['debout', 'marche', 'debout', 'canne'];
    const vieux = /mamie|papi/.test(look);
    const p: Perso = { look, x, z, rot: (F.rot ?? 0) + (hasard(gr + 'r' + k) - 0.5) * 70, pose: vieux && !F.poses ? (hasard(gr + 'p' + k) > 0.5 ? 'canne' : 'deambulateur') : pz[Math.floor(hasard(gr + 'p' + k) * pz.length)],
      expr: (['neutre', 'sourire', 'triste', 'neutre', 'colere'] as Expr[])[Math.floor(hasard(gr + 'e' + k) * 5)] };
    if (F.ages) p.tag = String(Math.round(F.ages[0] + hasard(gr + 'a' + k) * (F.ages[1] - F.ages[0])));
    if (F.vers) p.va = [x + F.vers[0], z + F.vers[1]];
    out.push(p);
  }
  return out;
};

// ── les lieux ───────────────────────────────────────────────────────────────────────────────────
type LP = { txt: Record<string, string>; avatars: React.ReactNode };
const Piece: React.FC<{ l: number; p: number; h: number; mur: MP; mur2?: MP; sol: MP; plafond?: string; plinthe?: string; sansFond?: boolean }> = ({ l, p, h, mur, mur2, sol, plafond = '#efece4', plinthe = '#ffffff', sansFond }) => (
  <group>
    <Sol s={[l, p]} {...sol} />
    {!sansFond && <Plan p={[0, h / 2, -p / 2]} s={[l, h]} {...mur} />}
    <Plan p={[-l / 2, h / 2, 0]} s={[p, h]} rot={[0, Math.PI / 2, 0]} {...(mur2 || mur)} />
    <Plan p={[l / 2, h / 2, 0]} s={[p, h]} rot={[0, -Math.PI / 2, 0]} {...(mur2 || mur)} />
    <Plan p={[0, h / 2, p / 2]} s={[l, h]} rot={[0, Math.PI, 0]} {...mur} />
    <Plan p={[0, h, 0]} s={[l, p]} rot={[Math.PI / 2, 0, 0]} c={plafond} />
    {!sansFond && <B p={[0, 0.07, -p / 2 + 0.03]} s={[l, 0.14, 0.06]} c={plinthe} />}
    <B p={[-l / 2 + 0.03, 0.07, 0]} s={[0.06, 0.14, p]} c={plinthe} /><B p={[l / 2 - 0.03, 0.07, 0]} s={[0.06, 0.14, p]} c={plinthe} />
    {!sansFond && <B p={[0, h - 0.08, -p / 2 + 0.05]} s={[l, 0.16, 0.1]} c={plinthe} />}
    <B p={[-l / 2 + 0.05, h - 0.08, 0]} s={[0.1, 0.16, p]} c={plinthe} /><B p={[l / 2 - 0.05, h - 0.08, 0]} s={[0.1, 0.16, p]} c={plinthe} />
  </group>
);
const Plante: React.FC<{ p: V3; e?: number }> = ({ p, e = 1 }) => <group position={p} scale={e}><Cy p={[0, 0.11, 0]} r={0.11} r2={0.14} h={0.22} c="#f2c230" />{[[0, 0.36, 0], [0.1, 0.3, 0.05], [-0.1, 0.3, -0.04], [0, 0.3, 0.1]].map((q, i) => <Sp key={i} p={q as V3} r={0.13} c="#4caf50" rug={0.8} />)}</group>;
const Horloge: React.FC<{ p: V3; rot?: V3; c?: string }> = ({ p, rot, c = '#e3342b' }) => <group position={p} rotation={rot}><Cy p={[0, 0, 0]} r={0.3} h={0.06} rot={[Math.PI / 2, 0, 0]} c={c} /><Cy p={[0, 0, 0.035]} r={0.24} h={0.02} rot={[Math.PI / 2, 0, 0]} c="#fff" /><B p={[0, 0.08, 0.05]} s={[0.025, 0.18, 0.01]} r={0.005} c="#222" ombre={false} /><B p={[0.07, 0, 0.05]} s={[0.14, 0.025, 0.01]} r={0.005} c="#222" ombre={false} /></group>;
const Plafonnier: React.FC<{ p: V3; lum?: number }> = ({ p, lum = 14 }) => <group position={p}><Cy p={[0, -0.04, 0]} r={0.55} h={0.08} c="#f1efe8" /><Sp p={[0, -0.1, 0]} r={0.4} s={[1, 0.35, 1]} c="#fff" emi="#fff6dd" emiI={0.9} /><pointLight position={[0, -1.1, 0]} intensity={lum} distance={12} decay={1.7} color="#fff3dc" /></group>;

const Nuages: React.FC<{ y?: number }> = ({ y = 16 }) => <group>{[[-14, y, -34, 3], [6, y + 3, -40, 4], [22, y - 1, -30, 2.6], [-30, y + 2, -22, 3.2], [34, y + 4, -44, 3.6]].map(([x, yy, z, r], i) => <group key={i} position={[x, yy, z]}>{[[0, 0, 0, 1], [1.1, -0.2, 0, 0.8], [-1.1, -0.25, 0, 0.75], [0.4, 0.45, 0, 0.7]].map(([a, b, c, k], j) => <mesh key={j} position={[a * r, b * r, c]} scale={[1, 0.62, 0.7]}><sphereGeometry args={[r * k, 14, 10]} /><meshBasicMaterial color="#ffffff" fog={false} /></mesh>)}</group>)}</group>;
const Banc3: React.FC<{ p: V3; rot?: number }> = ({ p, rot = 0 }) => <group position={p} rotation={[0, rot, 0]}><B p={[0, 0.45, 0]} s={[1.8, 0.08, 0.5]} c="#c98d50" /><B p={[0, 0.8, -0.22]} s={[1.8, 0.4, 0.07]} c="#c98d50" />{[-0.75, 0.75].map((x) => <B key={x} p={[x, 0.22, 0]} s={[0.1, 0.44, 0.46]} c="#5a6072" />)}</group>;
const Cadeaux: React.FC<{ p: V3; n?: number; g?: string }> = ({ p, n = 6, g = 'c' }) => <group position={p}>{Array.from({ length: n }, (_, i) => { const t = 0.3 + hasard(g + 't' + i) * 0.3, c = ['#e3342b', '#2f7fd0', '#3fae5a', '#f6c21f', '#a55eea', '#f08ab0'][i % 6]; const x = (hasard(g + 'x' + i) - 0.5) * 1.6, z = (hasard(g + 'z' + i) - 0.5) * 1.2; return <group key={i} position={[x, t / 2, z]} rotation={[0, hasard(g + 'r' + i) * 3, 0]}><B p={[0, 0, 0]} s={[t, t, t]} c={c} /><B p={[0, 0, 0]} s={[t + 0.02, t + 0.02, t * 0.2]} c="#fff" /></group>; })}</group>;
const Sapin: React.FC<{ p: V3 }> = ({ p }) => <group position={p}><Cy p={[0, 0.25, 0]} r={0.16} h={0.5} c="#8a5a2e" />{[[0.95, 0.9, 1.0], [0.75, 1.6, 0.9], [0.52, 2.25, 0.8]].map(([r, y, h], i) => <mesh key={i} position={[0, y, 0]} castShadow><coneGeometry args={[r, h, 14]} /><Mat c={i % 2 ? '#2f9d4f' : '#3fae5a'} rug={0.85} /></mesh>)}
  {Array.from({ length: 14 }, (_, i) => { const a = i * 2.4, y = 0.7 + (i % 7) * 0.24, r = 0.85 - (y - 0.6) * 0.33; return <Sp key={i} p={[Math.cos(a) * r, y, Math.sin(a) * r]} r={0.07} c={['#e3342b', '#f6c21f', '#2f7fd0'][i % 3]} rug={0.3} />; })}<Sp p={[0, 2.72, 0]} r={0.12} c="#f6c21f" emi="#f6c21f" emiI={0.6} /></group>;
const Boutique: React.FC<{ p: V3; rot?: number; c: string; nom: string; l?: number }> = ({ p, rot = 0, c, nom, l = 2.6 }) => (
  <group position={p} rotation={[0, rot, 0]}>
    <B p={[0, 1.55, 0]} s={[l, 3.1, 0.16]} c={c} /><B p={[0, 1.25, 0.06]} s={[l - 0.5, 1.9, 0.08]} c="#cfeaf8" rug={0.2} /><B p={[0, 0.2, 0.1]} s={[l - 0.4, 0.4, 0.12]} c={nuance(c, 0.8)} />
    <B p={[0, 2.7, 0.12]} s={[l - 0.3, 0.5, 0.08]} c="#ffffff" /><Pancarte p={[0, 2.7, 0.17]} s={[l - 0.5, 0.38]} txt={nom} fond="#ffffff" encre={nuance(c, 0.75)} />
    {Array.from({ length: 5 }, (_, i) => <B key={i} p={[-l / 2 + 0.6 + i * (l - 1.2) / 4, 0.62 + (i % 2) * 0.12, 0.2]} s={[0.26, 0.4 + (i % 3) * 0.12, 0.2]} c={['#e3342b', '#f6c21f', '#3fae5a', '#a55eea', '#2f7fd0'][(i + nom.length) % 5]} />)}
  </group>
);
const Rayon: React.FC<{ p: V3; rot?: number; g: string }> = ({ p, rot = 0, g }) => <group position={p} rotation={[0, rot, 0]}>{[-1.1, 1.1].map((x) => <B key={x} p={[x, 1.1, 0]} s={[0.08, 2.2, 0.6]} c="#f4f4f6" />)}{[0.12, 0.75, 1.4, 2.05].map((y) => <B key={y} p={[0, y, 0]} s={[2.2, 0.06, 0.6]} c="#f4f4f6" />)}<B p={[0, 1.1, -0.29]} s={[2.2, 2.2, 0.04]} c="#dcdcd8" />
  {[0.15, 0.78, 1.43].map((y, r) => Array.from({ length: 6 }, (_, i) => <B key={r + '-' + i} p={[-0.85 + i * 0.34, y + 0.2 + hasard(g + r + i) * 0.06, 0.05]} s={[0.26, 0.34 + hasard(g + 'h' + r + i) * 0.12, 0.3]} c={['#e3342b', '#f6c21f', '#3fae5a', '#a55eea', '#2f7fd0', '#f08a3c'][Math.floor(hasard(g + 'c' + r + i) * 6)]} />))}</group>;
const Cloture: React.FC<{ p: V3; n: number; rot?: number }> = ({ p, n, rot = 0 }) => <group position={p} rotation={[0, rot, 0]}>{Array.from({ length: n }, (_, i) => <B key={i} p={[i * 0.34, 0.42, 0]} s={[0.2, 0.84, 0.06]} r={0.03} c="#fbfbfb" />)}<B p={[(n - 1) * 0.17, 0.32, -0.04]} s={[n * 0.34, 0.08, 0.04]} c="#fbfbfb" /><B p={[(n - 1) * 0.17, 0.62, -0.04]} s={[n * 0.34, 0.08, 0.04]} c="#fbfbfb" /></group>;
const Fleurs: React.FC<{ p: V3; n?: number; g?: string }> = ({ p, n = 7, g = 'f' }) => <group position={p}>{Array.from({ length: n }, (_, i) => { const x = (hasard(g + 'x' + i) - 0.5) * 2.2, z = (hasard(g + 'z' + i) - 0.5) * 0.7; return <group key={i} position={[x, 0, z]}><Cy p={[0, 0.14, 0]} r={0.02} h={0.28} c="#3f9d48" seg={6} /><Sp p={[0, 0.32, 0]} r={0.09} c={['#f08ab0', '#f6c21f', '#e3342b', '#a55eea', '#ffffff'][i % 5]} /></group>; })}</group>;

// 1. La sortie de l'école : une place dallée, l'école en briques, de la brume bleue au loin.
const Ecole: React.FC<LP> = ({ txt }) => (
  <group>
    <Sol s={[60, 60]} c="#aab4c6" map={dalles('#b9c2d2', '#8e99ad', [20, 20])} />
    {[0, 1, 2, 3, 4, 5].map((i) => <Sol key={i} p={[-2.2 + i * 0.9, 0.01, -1.2]} s={[0.5, 2.4]} c="#f4f4f6" />)}
    <Sol p={[0, 0.008, -1.2]} s={[14, 3]} c="#5b6272" />
    <group position={[7.5, 0, -9]} rotation={[0, -0.5, 0]}>
      <B p={[0, 2.4, 0]} s={[11, 4.8, 5]} r={0.02} map={briques('#c9694b', '#e9d9cd', [9, 7])} />
      <B p={[0, 4.95, 0]} s={[11.4, 0.3, 5.4]} c="#e9e4da" />
      <B p={[-1, 1.2, 2.52]} s={[1.9, 2.4, 0.1]} c="#2f7fd0" /><B p={[-1, 2.9, 2.56]} s={[3.2, 0.9, 0.1]} c="#fff" />
      <Pancarte p={[-1, 2.9, 2.63]} s={[2.9, 0.7]} txt={txt.ecole || 'SCHOOL'} fond="#ffffff" encre="#2f7fd0" />
      {[-4, 2.2, 4.2].map((x) => <B key={x} p={[x, 2.5, 2.52]} s={[1.3, 1.5, 0.08]} c="#bfe3f7" rug={0.2} />)}
    </group>
    <Nuages />
    <group position={[7.5, 0, -9]} rotation={[0, -0.5, 0]}>{[0, 1, 2].map((i) => <B key={i} p={[-1, 0.1 + i * 0.16, 3.4 - i * 0.3]} s={[3.4, 0.16, 0.9]} c="#d9d4ca" />)}<Cy p={[-4.6, 2.6, 3.6]} r={0.05} h={5.2} c="#c9ccd3" rug={0.3} seg={8} /><B p={[-4.1, 4.8, 3.6]} s={[0.9, 0.55, 0.03]} c="#e3342b" /></group>
    <Banc3 p={[-5.2, 0, -4.2]} rot={0.4} /><Banc3 p={[5.4, 0, -2.4]} rot={-0.9} />
    <Cloture p={[-12, 0, -7.5]} n={26} rot={0.25} />
    {[[-6.5, -6.2], [-3.6, -7.4], [3.0, -6.6]].map(([x, z], i) => <Sp key={i} p={[x, 0.45, z]} r={0.8} s={[1.2, 0.7, 1]} c="#4caf50" rug={0.9} />)}
    <group position={[-9.5, 0, -14]} rotation={[0, 0.5, 0]}><B p={[0, 2.2, 0]} s={[9, 4.4, 5]} r={0.02} c="#f2d98c" /><B p={[0, 4.6, 0]} s={[9.4, 0.3, 5.4]} c="#e9e4da" />{[-3, -1, 1, 3].map((x) => <B key={x} p={[x, 2.4, 2.52]} s={[1.2, 1.5, 0.08]} c="#bfe3f7" rug={0.2} />)}</group>
    {[[-9, -12], [-13, -6], [12, -16]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Cy p={[0, 0.9, 0]} r={0.2} h={1.8} c="#8a5a2e" /><Sp p={[0, 2.5, 0]} r={1.3} c="#5cb85c" rug={0.9} /></group>)}
  </group>
);

// 2. Le magasin (centre commercial) : carrelage, étagère vide « ÉPUISÉ », pancartes de soldes.
const Magasin: React.FC<LP> = ({ txt }) => (
  <group>
    <Piece l={12} p={14} h={4.2} sol={{ c: '#fff', map: dalles('#ead9c2', '#b89f84', [8, 9]) }} mur={{ c: '#eeeeea' }} plafond="#f6f6f3" />
    <Sol p={[0, 0.006, 0.5]} s={[2.6, 12]} c="#d8c2a4" />
    <Boutique p={[-5.9, 0, -4.4]} rot={Math.PI / 2} c="#3fae5a" nom={txt.b1 || 'GAMES'} /><Boutique p={[-5.9, 0, -1.4]} rot={Math.PI / 2} c="#f08ab0" nom={txt.b2 || 'CANDY'} /><Boutique p={[-5.9, 0, 1.6]} rot={Math.PI / 2} c="#f6a21f" nom={txt.b3 || 'SHOES'} /><Boutique p={[-5.9, 0, 4.6]} rot={Math.PI / 2} c="#2f7fd0" nom={txt.b4 || 'BOOKS'} />
    <Boutique p={[5.9, 0, -3.6]} rot={-Math.PI / 2} c="#a55eea" nom={txt.b5 || 'SPORT'} /><Boutique p={[5.9, 0, -0.6]} rot={-Math.PI / 2} c="#e3342b" nom={txt.b6 || 'HATS'} /><Boutique p={[5.9, 0, 2.4]} rot={-Math.PI / 2} c="#2fb5b5" nom={txt.b7 || 'PETS'} /><Boutique p={[5.9, 0, 5.4]} rot={-Math.PI / 2} c="#f6c21f" nom={txt.b8 || 'FOOD'} />
    <Boutique p={[0.2, 0, -6.9]} c="#e98a3c" nom={txt.b9 || 'GIFTS'} l={3.4} />
    <Rayon p={[-3.4, 0, -3.3]} g="r1" /><Rayon p={[3.5, 0, -3.3]} g="r2" />
    <Sapin p={[-3.9, 0, 0.4]} /><Cadeaux p={[-3.7, 0, 1.5]} n={7} g="k1" /><Cadeaux p={[3.9, 0, -1.4]} n={5} g="k2" />
    <Banc3 p={[2.9, 0, 2.6]} rot={-0.3} /><Banc3 p={[-2.6, 0, 4.2]} rot={0.3} />
    <Plante p={[4.9, 0, 1.2]} e={2.4} /><Plante p={[-4.9, 0, 3.2]} e={2.4} />
    <B p={[0, 3.3, -6.96]} s={[12, 0.5, 0.05]} c="#2f7fd0" /><B p={[-5.96, 3.3, 0]} s={[0.05, 0.5, 14]} c="#2f7fd0" /><B p={[5.96, 3.3, 0]} s={[0.05, 0.5, 14]} c="#2f7fd0" />
    {[[-2.5, -2], [2.5, -2], [-2.5, 3], [2.5, 3]].map(([x, z], i) => <group key={i}><B p={[x, 4.17, z]} s={[1.6, 0.05, 1.6]} c="#fff" emi="#fff" emiI={1} ombre={false} /><pointLight position={[x, 3.3, z]} intensity={3} distance={11} decay={1.7} color="#fffaf0" /></group>)}
    {/* l'étagère vide */}
    <group position={[0, 0, -3.2]}>
      {[-1.5, 1.5].map((x) => <B key={x} p={[x, 1.2, 0]} s={[0.08, 2.4, 0.7]} c="#f4f4f6" />)}
      {[0.12, 0.75, 1.4, 2.05].map((y) => <B key={y} p={[0, y, 0]} s={[3, 0.06, 0.7]} c="#f4f4f6" />)}
      <B p={[0, 1.2, -0.34]} s={[3, 2.4, 0.04]} c="#dcdcd8" />
      {[0.75, 1.4, 2.05].map((y) => [-1.0, 0, 1.0].map((x) => <B key={x + '-' + y} p={[x + (y > 1 ? 0.2 : 0), y - 0.05, 0.36]} s={[0.24, 0.07, 0.02]} r={0.005} c="#f6d21f" ombre={false} />))}
      <B p={[0, 2.75, 0]} s={[2.9, 0.55, 0.12]} c="#b08a63" /><Pancarte p={[0, 2.75, 0.07]} s={[2.7, 0.42]} txt={txt.rayon || 'CANES'} fond="#b08a63" encre="#f3e6d2" />
      <group position={[0.15, 1.15, 0.42]} rotation={[0, 0, 0.19]}><B p={[0, 0, -0.02]} s={[2.5, 0.52, 0.03]} c="#e3342b" /><Pancarte p={[0, 0, 0.005]} s={[2.4, 0.44]} txt={txt.bandeau || 'SOLD OUT'} fond="#e3342b" encre="#ffffff" /></group>
      <Cy p={[1.2, 0.5, 0.75]} r={0.03} h={1.0} rot={[0, 0, 0.5]} c="#8a5a2e" seg={8} />
    </group>
    <group position={[-4.6, 2.6, -6.9]}><B p={[0, 0, 0]} s={[2.4, 1.5, 0.08]} c="#7b3fd0" /><Pancarte p={[0, 0, 0.05]} s={[2.2, 1.3]} txt={txt.promo || 'SOLDES|-50%'} fond="#7b3fd0" encre="#ffffff" police={120} /></group>
    <group position={[3.4, 3.55, -1.2]} rotation={[0, -0.25, 0]}><B p={[0, 0, 0]} s={[3.2, 0.8, 0.1]} c="#22262e" /><Pancarte p={[0, 0, 0.06]} s={[3.0, 0.62]} txt={txt.enseigne || 'BLACK FRIDAY'} fond="#22262e" encre="#ffd23f" /><Cy p={[-1.2, 0.5, 0]} r={0.02} h={0.6} c="#333" seg={6} /><Cy p={[1.2, 0.5, 0]} r={0.02} h={0.6} c="#333" seg={6} /></group>
    <group position={[4.4, 0, -6.6]}><B p={[0, 1.5, 0]} s={[2.6, 3.0, 0.5]} c="#f08a3c" /><B p={[0, 2.6, 0.27]} s={[2.4, 0.5, 0.05]} c="#e3342b" /><Pancarte p={[0, 2.6, 0.3]} s={[2.2, 0.4]} txt={txt.boutique || 'TOYS'} fond="#e3342b" encre="#fff" /></group>
    {[-3.2, 3.6].map((x, i) => <group key={x} position={[x, 0, -0.6 + i]}><Cy p={[0, 0.5, 0]} r={0.05} h={1.0} c="#c9ccd3" rug={0.3} seg={10} /><Cy p={[0, 0.03, 0]} r={0.2} h={0.06} c="#c9ccd3" rug={0.3} /></group>)}
    
  </group>
);

// 3. La salle de bain : damier bleu, meuble bleu, grand miroir (un vrai reflet : la pièce est doublée derrière le mur).
const Bain: React.FC<LP> = ({ txt, avatars }) => {
  const zm = -2.2;
  const meuble = (
    <group>
      <B p={[0.4, 0.45, zm + 0.36]} s={[4.4, 0.9, 0.7]} c="#49a6e8" />
      <B p={[0.4, 0.93, zm + 0.38]} s={[4.5, 0.08, 0.78]} c="#fbfbfb" rug={0.25} />
      {[-1.2, -0.1, 1.0, 2.1].map((x) => <group key={x}><B p={[x, 0.45, zm + 0.72]} s={[0.92, 0.7, 0.03]} c="#6bbcf5" /><B p={[x, 0.66, zm + 0.75]} s={[0.26, 0.04, 0.03]} c="#e2b23a" rug={0.3} /></group>)}
      <Cy p={[-0.2, 0.98, zm + 0.4]} r={0.34} h={0.06} c="#fff" rug={0.2} /><Cy p={[-0.2, 1.14, zm + 0.14]} r={0.03} h={0.32} c="#c9ccd3" rug={0.2} seg={8} /><B p={[-0.2, 1.3, zm + 0.24]} s={[0.05, 0.05, 0.24]} c="#c9ccd3" rug={0.2} />
      <Cy p={[0.75, 1.12, zm + 0.3]} r={0.08} h={0.3} c="#7fd6b0" /><Cy p={[0.4, 1.0, zm + 0.5]} r={0.12} h={0.05} c="#f08a9b" />
      <group position={[1.6, 0.97, zm + 0.42]}><Sp p={[0, 0.1, 0]} r={0.12} s={[1.2, 0.9, 1]} c="#ffd23f" /><Sp p={[0.09, 0.22, 0]} r={0.08} c="#ffd23f" /><B p={[0.18, 0.21, 0]} s={[0.07, 0.03, 0.06]} r={0.01} c="#f08a3c" /></group>
      <Plante p={[2.25, 0.97, zm + 0.4]} />
    </group>
  );
  return (
    <group>
      <group position={[0, 0, 2]}><Piece l={7} p={8.4} h={3.5} sansFond sol={{ c: '#fff', map: damier('#ffffff', '#5ab0ea', [7, 8.4]) }} mur={{ c: '#f7dc8c' }} /></group>
      <B p={[0, 3.42, zm - 0.02]} s={[7, 0.16, 0.1]} c="#fff" />
      {/* le mur du miroir, percé */}
      <B p={[0, 0.66, zm - 0.06]} s={[7, 1.32, 0.1]} c="#f7dc8c" r={0.01} /><B p={[0, 1.18, zm - 0.02]} s={[7, 0.3, 0.06]} map={dalles('#f4fbf6', '#b9dcc6', [22, 1])} r={0.01} />
      <B p={[0, 3.14, zm - 0.06]} s={[7, 0.72, 0.1]} c="#f7dc8c" r={0.01} />
      <B p={[-2.9, 2.06, zm - 0.06]} s={[1.2, 1.46, 0.1]} c="#f7dc8c" r={0.01} /><B p={[3.15, 2.06, zm - 0.06]} s={[0.7, 1.46, 0.1]} c="#f7dc8c" r={0.01} />
      {[[0.25, 2.8, 5.24, 0.1], [0.25, 1.33, 5.24, 0.1]].map(([x, y, w, h], i) => <B key={i} p={[x, y, zm]} s={[w, h, 0.12]} c="#fff" />)}
      {[-2.33, 2.83].map((x) => <B key={x} p={[x, 2.06, zm]} s={[0.1, 1.56, 0.12]} c="#fff" />)}
      <Plan p={[0.25, 2.06, zm - 0.02]} s={[5.1, 1.4]} c="#dff1ff" op={0.1} rug={0.05} />
      <B p={[0.3, 3.05, zm + 0.08]} s={[2.6, 0.12, 0.12]} c="#fff" emi="#fffbe8" emiI={1.2} ombre={false} />
      <group position={[2.2, 2.62, zm + 0.02]}><B p={[0, 0, 0]} s={[0.9, 0.3, 0.04]} c="#2a2f3a" /><Pancarte p={[0, 0, 0.03]} s={[0.82, 0.24]} txt={txt.plaque || '+1 HOUR'} fond="#2a2f3a" encre="#ffffff" /></group>
      {meuble}
      {/* le reflet : tout ce qui est devant le miroir, retourné derrière le mur */}
      <group position={[0, 0, 2 * zm]} scale={[1, 1, -1]}>
        {meuble}{avatars}
        <Sol p={[0, 0, 2]} s={[7, 8.4]} c="#fff" map={damier('#ffffff', '#5ab0ea', [7, 8.4])} />
        <Plan p={[0, 1.75, 6.2]} s={[7, 3.5]} rot={[0, Math.PI, 0]} c="#f7dc8c" /><Plan p={[-3.5, 1.75, 2]} s={[8.4, 3.5]} rot={[0, Math.PI / 2, 0]} c="#f7dc8c" /><Plan p={[3.5, 1.75, 2]} s={[8.4, 3.5]} rot={[0, -Math.PI / 2, 0]} c="#f7dc8c" />
        <Plan p={[0, 3.5, 2]} s={[7, 8.4]} rot={[Math.PI / 2, 0, 0]} c="#efece4" />
        <B p={[2.2, 1.1, 6.14]} s={[1.1, 2.2, 0.08]} c="#fff" /><Sp p={[1.8, 1.05, 6.06]} r={0.05} c="#e2b23a" />
        <B p={[-0.9, 1.9, 6.1]} s={[1.3, 0.06, 0.3]} c="#fff" />{['#f08a9b', '#7fd6b0', '#ffd23f'].map((c, i) => <B key={c} p={[-1.25 + i * 0.36, 2.0, 6.1]} s={[0.3, 0.14, 0.26]} c={c} />)}
        <B p={[-1.0, 2.55, 6.16]} s={[0.6, 0.5, 0.04]} c="#49a6e8" /><B p={[-1.0, 2.55, 6.13]} s={[0.48, 0.38, 0.04]} c="#bfe3f7" />
        <Plafonnier p={[0.3, 3.5, 1.4]} lum={0} />
      </group>
      {/* le reste de la pièce */}
      <group position={[-3.44, 0, 0.6]} rotation={[0, Math.PI / 2, 0]}><Cy p={[0, 1.7, 0.08]} r={0.025} h={1.3} rot={[0, 0, Math.PI / 2]} c="#c9ccd3" rug={0.3} seg={8} /><B p={[-0.3, 1.38, 0.1]} s={[0.46, 0.66, 0.06]} r={0.03} c="#f08a9b" /><B p={[0.3, 1.42, 0.1]} s={[0.46, 0.58, 0.06]} r={0.03} c="#7fd6c8" /></group>
      <group position={[-3.38, 0.9, -1.75]}><Cy p={[0, 0, 0]} r={0.09} h={0.14} rot={[0, 0, Math.PI / 2]} c="#fbfbfb" /></group>
      <Horloge p={[-3.44, 2.5, 2.4]} rot={[0, Math.PI / 2, 0]} c="#49a6e8" />
      <group position={[2.9, 0, 1.6]}><B p={[0, 0.35, 0]} s={[1.0, 0.7, 2.4]} r={0.16} c="#fbfbfb" rug={0.25} /><B p={[0, 0.62, 0]} s={[0.78, 0.2, 2.1]} r={0.08} c="#bfe3f7" rug={0.1} /></group>
      <Cy p={[-2.2, 0.2, 2.6]} r={0.18} r2={0.22} h={0.4} c="#a55eea" />
      <group position={[-2.75, 0, -1.2]}><B p={[0, 0.25, 0]} s={[0.55, 0.5, 0.7]} r={0.12} c="#7fd6c8" /><B p={[0, 0.75, -0.28]} s={[0.6, 0.6, 0.2]} r={0.06} c="#7fd6c8" /><B p={[0, 0.53, 0.04]} s={[0.58, 0.06, 0.66]} r={0.03} c="#9fe6d8" /></group>
      <group position={[-0.5, 0, 0.5]}><B p={[0, 0.02, 0]} s={[1.9, 0.04, 1.2]} r={0.02} c="#f6a9c0" ombre={false} /><B p={[0, 0.045, 0]} s={[1.6, 0.01, 0.92]} r={0.005} map={damier('#f9bfd0', '#f6a9c0', [8, 5])} ombre={false} /></group>
      <Plafonnier p={[0.3, 3.5, 1.4]} lum={6} />
    </group>
  );
};

// 4. La chambre d'enfant : papier peint rayé, lit, tapis rond, fenêtre aux rideaux jaunes, bureau.
const Chambre: React.FC<LP> = () => (
  <group>
    <Piece l={8} p={8} h={3.6} sol={{ c: '#fff', map: parquet([4, 4]) }} mur={{ c: '#fff', map: rayures('#8cc6f2', '#6fb1e8', [14, 1]) }} mur2={{ c: '#fff', map: rayures('#8cc6f2', '#6fb1e8', [14, 1]) }} plafond="#f3f6fb" />
    <B p={[3.94, 0.55, 0]} s={[0.06, 1.1, 8]} c="#1d49c4" /><B p={[1.9, 0.55, -3.94]} s={[4.2, 1.1, 0.06]} c="#1d49c4" /><B p={[1.9, 1.12, -3.92]} s={[4.2, 0.06, 0.1]} c="#fff" /><B p={[3.92, 1.12, 0]} s={[0.1, 0.06, 8]} c="#fff" />
    {/* la fenêtre et son jardin */}
    <group position={[0.3, 1.9, -3.97]}>
      <Plan p={[0, 0, -0.5]} s={[3, 2]} c="#bfe6ff" emi="#bfe6ff" emiI={0.5} /><Plan p={[0, -0.6, -0.45]} s={[3, 0.8]} c="#69c35a" emi="#69c35a" emiI={0.25} />
      <Cy p={[0.5, -0.2, -0.4]} r={0.06} h={0.7} c="#8a5a2e" seg={8} /><Sp p={[0.5, 0.25, -0.4]} r={0.34} c="#3f9d48" emi="#3f9d48" emiI={0.2} />
      {[[0, 0.72, 2.0, 0.1], [0, -0.72, 2.0, 0.1], [0, 0, 2.0, 0.06]].map(([x, y, w, h], i) => <B key={i} p={[x, y, 0.02]} s={[w, h, 0.08]} c="#fff" />)}{[-1, 0, 1].map((x) => <B key={x} p={[x, 0, 0.02]} s={[x ? 0.1 : 0.06, 1.5, 0.08]} c="#fff" />)}
      <B p={[0, -0.82, 0.12]} s={[2.3, 0.07, 0.3]} c="#fff" />
      <Cy p={[0, 0.98, 0.14]} r={0.03} h={3.0} rot={[0, 0, Math.PI / 2]} c="#e2b23a" seg={8} />
      {[-1.25, 1.25].map((x) => <B key={x} p={[x, 0.1, 0.14]} s={[0.46, 1.8, 0.08]} r={0.03} map={rayures('#f6b91f', '#eaa90f', [5, 1])} />)}
    </group>
    <Horloge p={[2.4, 2.55, -3.9]} /><B p={[2.9, 1.75, -3.93]} s={[1.0, 0.8, 0.04]} c="#f6c91f" />
    <group position={[-3.93, 2.1, -1.2]} rotation={[0, Math.PI / 2, 0]}><B p={[0, 0, 0]} s={[1.2, 0.9, 0.05]} c="#e3342b" /><B p={[0, 0, 0.03]} s={[1.05, 0.75, 0.02]} c="#3fa7f0" /><B p={[0, -0.2, 0.045]} s={[1.05, 0.34, 0.02]} c="#3fae5a" /></group>
    {/* le lit */}
    <group position={[-2.75, 0, -1.6]}>
      <B p={[0, 0.3, 0]} s={[2.2, 0.36, 4.0]} r={0.08} c="#1f5fd6" /><B p={[0, 0.56, 0]} s={[2.0, 0.22, 3.8]} r={0.08} c="#fbfbfb" />
      <B p={[0, 0.62, 0.7]} s={[2.04, 0.2, 2.3]} r={0.08} map={rayures('#f59a23', '#f6b04a', [1, 7], true)} />
      <B p={[0, 0.7, -1.9]} s={[2.2, 1.1, 0.16]} r={0.06} c="#1f5fd6" /><B p={[0, 0.76, -1.4]} s={[1.3, 0.2, 0.7]} r={0.09} c="#fff" />
    </group>
    {/* le bureau, la lampe, la chaise */}
    <group position={[2.9, 0, -3.3]}><B p={[0, 0.86, 0]} s={[1.5, 0.07, 0.8]} c="#fbfbfb" />{[[-0.68, -0.33], [0.68, -0.33], [-0.68, 0.33], [0.68, 0.33]].map(([x, z], i) => <B key={i} p={[x, 0.42, z]} s={[0.07, 0.84, 0.07]} c="#fbfbfb" />)}
      <Cy p={[-0.3, 0.92, 0]} r={0.1} h={0.04} c="#3fae5a" /><Cy p={[-0.3, 1.06, 0]} r={0.02} h={0.26} c="#3fae5a" seg={8} /><Cy p={[-0.3, 1.26, 0]} r={0.2} r2={0.1} h={0.18} c="#5cd65c" emi="#caffb0" emiI={0.5} /></group>
    <group position={[3.0, 0, -2.0]} rotation={[0, -0.5, 0]}><B p={[0, 0.5, 0]} s={[0.62, 0.08, 0.6]} c="#e3342b" /><B p={[0, 0.9, -0.27]} s={[0.62, 0.7, 0.07]} c="#e3342b" /><Cy p={[0, 0.25, 0]} r={0.04} h={0.5} c="#333" seg={8} /><Cy p={[0, 0.03, 0]} r={0.3} h={0.05} c="#333" /></group>
    {/* la bibliothèque, la table de nuit, les jouets */}
    <group position={[-3.72, 0, 1.9]} rotation={[0, Math.PI / 2, 0]}>{[0.05, 0.75, 1.45, 2.1].map((y) => <B key={y} p={[0, y, 0]} s={[1.6, 0.06, 0.42]} c="#fbfbfb" />)}{[-0.8, 0.8].map((x) => <B key={x} p={[x, 1.07, 0]} s={[0.06, 2.14, 0.42]} c="#fbfbfb" />)}
      {[0.08, 0.78, 1.48].map((y, r) => Array.from({ length: 7 }, (_, i) => <B key={r + '-' + i} p={[-0.66 + i * 0.2, y + 0.2 + hasard('liv' + r + i) * 0.05, 0]} s={[0.15, 0.36 + hasard('lh' + r + i) * 0.1, 0.3]} r={0.02} c={['#e3342b', '#f6c21f', '#3fae5a', '#a55eea', '#2f7fd0', '#f08a3c'][Math.floor(hasard('lc' + r + i) * 6)]} />))}</group>
    <group position={[-1.3, 0, -3.5]}><B p={[0, 0.3, 0]} s={[0.7, 0.6, 0.6]} c="#fbfbfb" /><Cy p={[0, 0.66, 0]} r={0.1} h={0.1} c="#f6c21f" /><Cy p={[0, 0.85, 0]} r={0.2} r2={0.12} h={0.26} c="#fff3c4" emi="#ffe08a" emiI={0.6} /></group>
    {[[2.4, 0.15, 1.6, '#e3342b'], [2.75, 0.15, 1.9, '#2f7fd0'], [2.5, 0.45, 1.75, '#f6c21f'], [-1.2, 0.15, 2.6, '#3fae5a']].map(([x, y, z, c], i) => <B key={i} p={[x as number, y as number, z as number]} s={[0.3, 0.3, 0.3]} c={c as string} rot={[0, i * 0.5, 0]} />)}
    <group position={[-3.93, 2.25, 0.6]} rotation={[0, Math.PI / 2, 0]}><B p={[0, 0, 0]} s={[0.9, 1.2, 0.04]} c="#fbfbfb" /><B p={[0, 0, 0.025]} s={[0.76, 1.06, 0.02]} c="#a55eea" /><Sp p={[0, 0.1, 0.05]} r={0.22} s={[1, 1, 0.2]} c="#f6c21f" /></group>
    {/* le tapis rond, les jouets */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.5, 0.02, 1.2]} receiveShadow><circleGeometry args={[1.75, 48]} /><meshStandardMaterial map={anneaux('#ffe04a', '#fff6c4')} roughness={0.9} /></mesh>
    <group position={[1.6, 0, -0.4]} rotation={[0, 0.6, 0]}><B p={[0, 0.12, 0]} s={[0.5, 0.14, 0.26]} r={0.05} c="#e3342b" /><B p={[-0.03, 0.22, 0]} s={[0.26, 0.12, 0.24]} r={0.04} c="#bfe3f7" />{[[-0.16, 0.13], [0.16, 0.13], [-0.16, -0.13], [0.16, -0.13]].map(([x, z], i) => <Cy key={i} p={[x, 0.06, z]} r={0.06} h={0.05} rot={[Math.PI / 2, 0, 0]} c="#222" />)}</group>
    <B p={[0.4, 0.05, -0.9]} s={[0.26, 0.09, 0.14]} c="#f4f4f6" /><Sp p={[-0.9, 0.2, 3.0]} r={0.2} c="#a55eea" />
    {[[1.2, 3.58, 1.5], [-2, 3.58, 0.5], [2.6, 3.58, -1.2], [-0.6, 3.58, 2.6]].map((q, i) => <B key={i} p={q as V3} s={[0.14, 0.02, 0.14]} r={0.005} rot={[0, 0.7, 0]} c="#ffd23f" emi="#ffd23f" emiI={0.6} ombre={false} />)}
    <Plafonnier p={[0, 3.6, 0]} lum={7} />
  </group>
);

// 5. La cuisine le soir : meubles verts, crédence en carreaux, table en bois, la bougie fait la lumière.
const Cuisine: React.FC<LP> = () => (
  <group>
    <Piece l={8} p={8} h={3.4} sol={{ c: '#fff', map: damier('#efe6d2', '#d9cdb4', [8, 8]) }} mur={{ c: '#fff', map: briques('#e8c9c2', '#f6e9e4', [9, 7]) }} mur2={{ c: '#e8d9c9' }} />
    {[-2.6, -0.87, 0.87, 2.6].map((x) => <B key={x} p={[x, 2.75, -3.72]} s={[1.66, 1.1, 0.56]} r={0.05} c="#3f9d8f" />)}
    {[-2.6, 2.6].map((x) => <B key={x} p={[x + 0.6, 2.75, -3.42]} s={[0.05, 0.3, 0.04]} c="#e2b23a" rug={0.3} />)}
    <B p={[0, 0.45, -3.66]} s={[8, 0.9, 0.68]} c="#3f9d8f" /><B p={[0, 0.93, -3.64]} s={[8, 0.07, 0.74]} c="#f1ece2" rug={0.3} />
    <B p={[0, 1.75, -3.9]} s={[1.5, 0.9, 0.3]} r={0.05} c="#5a6072" /><B p={[0, 1.75, -3.74]} s={[1.3, 0.72, 0.03]} c="#7c86c8" rug={0.2} />
    <Plante p={[2.9, 0.97, -3.6]} /><Cy p={[-2.9, 1.1, -3.6]} r={0.16} h={0.3} c="#e3342b" />
    <group position={[3.3, 0, -3.4]}><B p={[0, 1.1, 0]} s={[1.1, 2.2, 0.9]} r={0.06} c="#dfe7ea" rug={0.3} /><B p={[0.42, 1.5, 0.47]} s={[0.05, 0.5, 0.04]} c="#9aa3ad" rug={0.3} /><B p={[0, 0.78, 0.455]} s={[1.06, 0.02, 0.02]} c="#b9c2c9" /></group>
    <group position={[-2.2, 0.97, -3.6]}><B p={[0, 0.02, 0]} s={[0.9, 0.04, 0.6]} c="#2a2f3a" /><Cy p={[-0.2, 0.14, 0]} r={0.17} h={0.2} c="#e3342b" /><Cy p={[0.24, 0.1, 0.05]} r={0.14} h={0.12} c="#8a8f99" rug={0.3} /></group>
    <group position={[-3.95, 2.1, 0.4]} rotation={[0, Math.PI / 2, 0]}><B p={[0, 0, 0]} s={[1.6, 1.3, 0.08]} c="#fbfbfb" /><B p={[0, 0, 0.03]} s={[1.4, 1.1, 0.04]} c="#1b2550" emi="#27357a" emiI={0.6} /><Sp p={[0.35, 0.25, 0.06]} r={0.14} s={[1, 1, 0.2]} c="#fff6d0" emi="#fff6d0" emiI={1} /><B p={[0, 0, 0.06]} s={[0.05, 1.1, 0.03]} c="#fbfbfb" /></group>
    <group position={[0, 3.4, 1.0]}><Cy p={[0, -0.4, 0]} r={0.015} h={0.8} c="#333" seg={6} /><Cy p={[0, -0.9, 0]} r={0.42} r2={0.14} h={0.3} c="#f6c21f" /></group>
    {/* la table */}
    <group position={[0, 0, 1.0]}>
      <B p={[0, 0.92, 0]} s={[2.9, 0.1, 1.5]} r={0.04} c="#d99f62" rug={0.5} />{[[-1.3, -0.6], [1.3, -0.6], [-1.3, 0.6], [1.3, 0.6]].map(([x, z], i) => <B key={i} p={[x, 0.44, z]} s={[0.12, 0.88, 0.12]} c="#c98d50" />)}
      <B p={[0.35, 0.975, 0.25]} s={[1.3, 0.012, 0.8]} r={0.005} map={rayures('#e3342b', '#ffffff', [7, 1])} ombre={false} />
      <group position={[-0.85, 0.97, 0.1]}><Cy p={[0, 0.08, 0]} r={0.2} r2={0.34} h={0.16} c="#2f6fd0" /><Sp p={[-0.08, 0.2, 0]} r={0.12} c="#e3342b" /><Sp p={[0.1, 0.2, 0.05]} r={0.12} c="#f59a23" /><Sp p={[0, 0.2, -0.1]} r={0.11} c="#7ac043" /></group>
    </group>
    {[[-0.9, 2.15, 0], [0.9, 2.15, 0], [-1.9, 0.9, Math.PI / 2]].map(([x, z, r], i) => <group key={i} position={[x, 0, z]} rotation={[0, Math.PI + r, 0]}><B p={[0, 0.5, 0]} s={[0.7, 0.08, 0.66]} c="#f6c21f" /><B p={[0, 0.95, -0.3]} s={[0.7, 0.9, 0.08]} c="#f6c21f" />{[[-0.3, -0.28], [0.3, -0.28], [-0.3, 0.28], [0.3, 0.28]].map(([a, b], k) => <B key={k} p={[a, 0.24, b]} s={[0.07, 0.48, 0.07]} c="#e0ad10" />)}</group>)}
  </group>
);

// 6. Le jardin devant la maison : pelouse, allée, feuilles mortes, maisons pastel.
const Jardin: React.FC<LP> = () => {
  const feuilles = useMemo(() => Array.from({ length: 70 }, (_, i) => ({ x: -7 + hasard('fx' + i) * 12, z: -6 + hasard('fz' + i) * 11, r: hasard('fr' + i) * 3, c: ['#f59a23', '#e0752a', '#f6b84a', '#d9632a'][i % 4] })), []);
  return (
    <group>
      <Sol s={[70, 70]} c="#6fcf58" />
      <Sol p={[1.4, 0.01, 0]} s={[3.6, 40]} c="#b9bfca" /><Sol p={[5.2, 0.012, -5.2]} s={[4.4, 2.2]} c="#c9a877" />
      {feuilles.map((f, i) => <mesh key={i} position={[f.x, 0.03, f.z]} rotation={[-Math.PI / 2, 0, f.r]}><planeGeometry args={[0.22, 0.14]} /><meshStandardMaterial color={f.c} side={THREE.DoubleSide} roughness={0.9} /></mesh>)}
      <group position={[-1.6, 0, -2.6]}><Sp p={[0, 0.25, 0]} r={0.9} s={[1, 0.45, 1]} c="#d9a04a" rug={0.95} /></group>
      <Nuages />
      <Sol p={[0, 0.006, 9]} s={[70, 7]} c="#5b6272" />{[-9, -5, -1, 3, 7].map((x) => <Sol key={x} p={[x, 0.012, 9]} s={[1.6, 0.16]} c="#f4f4f6" />)}<Sol p={[0, 0.008, 5.2]} s={[70, 1.2]} c="#c9ced8" />
      <Cloture p={[-8.6, 0, -1.2]} n={22} /><Cloture p={[3.5, 0, -3.3]} n={14} />
      <Fleurs p={[-4.2, 0, -1.7]} g="f1" /><Fleurs p={[5.4, 0, -3.9]} g="f2" n={9} />
      <group position={[3.6, 0, 3.4]}><Cy p={[0, 0.5, 0]} r={0.05} h={1.0} c="#8a5a2e" seg={8} /><B p={[0, 1.1, 0]} s={[0.34, 0.26, 0.5]} r={0.08} c="#2f7fd0" /><B p={[0.19, 1.2, 0.1]} s={[0.03, 0.2, 0.06]} c="#e3342b" /></group>
      <group position={[-1.4, 0, 3.6]}><Cy p={[0, 1.6, 0]} r={0.06} h={3.2} c="#3a3f4a" seg={8} /><Sp p={[0, 3.3, 0]} r={0.2} c="#fff6d0" emi="#fff6d0" emiI={0.4} /></group>
      <group position={[-6.5, 0, -8]} rotation={[0, 0.35, 0]}><B p={[0, 6.4, 0.3]} s={[8.8, 0.5, 6.8]} r={0.05} c="#c96a86" /><B p={[0, 7.0, 0]} s={[7.2, 0.9, 5]} r={0.05} c="#c96a86" /><B p={[-0.4, 1.2, 3.03]} s={[1.2, 2.4, 0.08]} c="#fbfbfb" /><Sp p={[-0.05, 1.2, 3.1]} r={0.06} c="#e2b23a" /><B p={[2.9, 7.6, -1]} s={[0.8, 1.6, 0.8]} c="#b9566f" /></group>
      {/* la maison rose, à gauche */}
      <group position={[-6.5, 0, -8]} rotation={[0, 0.35, 0]}>
        <B p={[0, 3, 0]} s={[8, 6, 6]} r={0.02} c="#f2b8c6" />{[-2, 1.2].map((x) => [1.6, 4].map((y) => <group key={x + '-' + y}><B p={[x, y, 3.02]} s={[1.3, 1.5, 0.08]} c="#fff" /><B p={[x, y, 3.05]} s={[1.1, 1.3, 0.06]} c="#bfe3f7" rug={0.2} /></group>))}
      </group>
      {/* la maison au toit bleu, à droite, avec son perron */}
      <group position={[6.2, 0, -8.2]} rotation={[0, -0.3, 0]}>
        <B p={[0, 2.2, 0]} s={[8, 4.4, 5]} r={0.02} c="#b9c6d6" /><B p={[0, 4.75, 0.6]} s={[8.8, 0.4, 6.6]} r={0.05} c="#3f6fb5" /><B p={[0, 5.3, 0]} s={[7.4, 0.8, 4.4]} r={0.05} c="#3f6fb5" />
        <B p={[1.2, 1.3, 2.53]} s={[1.2, 2.5, 0.08]} c="#e98a7b" /><Sp p={[0.8, 1.25, 2.6]} r={0.06} c="#e2b23a" />
        {[-2.4].map((x) => <group key={x}><B p={[x, 2.4, 2.53]} s={[1.5, 1.6, 0.08]} c="#fff" /><B p={[x, 2.4, 2.56]} s={[1.3, 1.4, 0.06]} c="#bfe3f7" rug={0.2} /></group>)}
        <B p={[1.2, 0.2, 3.6]} s={[3.4, 0.4, 2.2]} c="#e9e4da" /><B p={[1.2, 0.72, 4.6]} s={[3.4, 0.6, 0.1]} map={rayures('#d9a877', '#f1e2c9', [9, 1])} />
        {[-0.4, 2.8].map((x) => <B key={x} p={[x, 2.3, 4.6]} s={[0.14, 4.2, 0.14]} c="#e9e4da" />)}
      </group>
      <group position={[-2.6, 0, -5.4]}><Cy p={[0, 1.0, 0]} r={0.22} h={2.0} c="#8a5a2e" /><Sp p={[0, 2.9, 0]} r={1.5} c="#5cb85c" rug={0.9} /></group>
      <Sp p={[3.6, 0.5, -4.6]} r={0.9} s={[1.1, 0.8, 1]} c="#4caf50" rug={0.9} />
    </group>
  );
};

// ══ LES DÉCORS LIBRES ═══════════════════════════════════════════════════════════════════════════════════════════════
// 25/11/2026, demande de l'utilisateur : « le moteur doit être capable d'inventer des décors en pleine génération, si
// l'histoire l'impose, tout type de décor, même les plus fous ». Un décor n'est donc plus du code : c'est une FICHE
// (ciel, sol ou pièce, lumière, liste d'objets) que Claude écrit dans l'épisode. Mode d'emploi : styles/histoires-roblox/DECORS.md
export type Acc = Objet & { sur?: 'tete' | 'visage' | 'cou' | 'torse' | 'dos' | 'taille' | 'mainD' | 'mainG' };
export type Objet = { t: string; metal?: boolean; verre?: boolean; miroir?: boolean; p?: V3; s?: V3 | number; c?: string; c2?: string; rot?: V3; r?: number; r2?: number; h?: number; txt?: string; encre?: string; motif?: string; rep?: [number, number];
  emi?: number; op?: number; rug?: number; n?: number; zone?: [number, number, number, number]; graine?: string; ech?: [number, number]; de?: Objet; pas?: V3; lum?: number; portee?: number; anim?: 'flotte' | 'tourne' | 'pulse'; enfants?: Objet[] };
export type Decor = { ciel?: [string, string]; brume?: [string, number, number]; sol?: { c?: string; motif?: string; c2?: string; rep?: number } | false;
  piece?: { l: number; p: number; h: number; mur?: string; motif?: string; mur2?: string; sol?: string; solMotif?: string; sol2?: string; plafond?: string };
  lumiere?: string; nuages?: boolean; etoiles?: boolean; objets?: Objet[] };

const motifTex = (m: string | undefined, c: string, c2: string, rep: [number, number]): THREE.Texture | null =>
  m === 'damier' ? damier(c, c2, rep) : m === 'rayures' ? rayures(c, c2, rep) : m === 'rayuresH' ? rayures(c, c2, rep, true) : m === 'briques' ? briques(c, c2, rep) : m === 'dalles' ? dalles(c, c2, rep) : m === 'parquet' ? parquet(rep)
  : m === 'pois' ? tex('pois' + c + c2, 64, 64, (g) => { g.fillStyle = c; g.fillRect(0, 0, 64, 64); g.fillStyle = c2; for (const [x, y] of [[16, 16], [48, 48]]) { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); } }, rep) : null;
const rad = (r?: V3): V3 => (r ? [(r[0] * Math.PI) / 180, (r[1] * Math.PI) / 180, (r[2] * Math.PI) / 180] : [0, 0, 0]);
const tri = (v: V3 | number | undefined, d: V3): V3 => (v === undefined ? d : typeof v === 'number' ? [v, v, v] : v);
const E = (c: string, i = 1) => ({ emi: c, emiI: i });

// La bibliothèque : des objets prêts, posés à l'origine, à taille réelle. « c » = couleur principale, « c2 » = couleur secondaire.
// LA VILLE (25/11/2026) : vrais bâtiments, rue complète, mobilier, intérieur de café. Tout est dans RobloxVille.tsx.
const VILLE = fabriqueVille({ Cy, Sp, tex, pancarte, nuance, hasard, rayures, dalles, briques, objet: (o: Objet, t: number) => (BIB[o.t] ? BIB[o.t](o, t) : null) });
const BIB: Record<string, (o: Objet, t: number) => React.ReactNode> = {
  boutique: (o, t) => VILLE.boutique(o, t),
  cafe: (o, t) => VILLE.cafe(o, t),
  restaurant: (o, t) => VILLE.restaurant(o, t),
  boulangerie: (o, t) => VILLE.boulangerie(o, t),
  epicerie: (o, t) => VILLE.epicerie(o, t),
  banque: (o, t) => VILLE.banque(o, t),
  mairie: (o, t) => VILLE.mairie(o, t),
  bibliotheque: (o, t) => VILLE.bibliotheque(o, t),
  hopital: (o, t) => VILLE.hopital(o, t),
  police: (o, t) => VILLE.police(o, t),
  ecoleBat: (o, t) => VILLE.ecoleBat(o, t),
  cinema: (o, t) => VILLE.cinema(o, t),
  hotel: (o, t) => VILLE.hotel(o, t),
  usine: (o, t) => VILLE.usine(o, t),
  immeuble: (o, t) => VILLE.immeuble(o, t),
  gratteCiel: (o, t) => VILLE.gratteCiel(o, t),
  maison: (o, t) => VILLE.maison(o, t),
  rue: (o, t) => VILLE.rue(o, t),
  horizon: (o, t) => VILLE.horizon(o, t),
  route: (o, t) => VILLE.route(o, t),
  trottoir: (o, t) => VILLE.trottoir(o, t),
  passage: (o, t) => VILLE.passage(o, t),
  lampadaire: (o, t) => VILLE.lampadaire(o, t),
  arbreVille: (o, t) => VILLE.arbreVille(o, t),
  bouche: (o, t) => VILLE.bouche(o, t),
  poubelle: (o, t) => VILLE.poubelle(o, t),
  boiteLettres: (o, t) => VILLE.boiteLettres(o, t),
  feuRouge: (o, t) => VILLE.feuRouge(o, t),
  stop: (o, t) => VILLE.stop(o, t),
  plot: (o, t) => VILLE.plot(o, t),
  arretBus: (o, t) => VILLE.arretBus(o, t),
  fontaine: (o, t) => VILLE.fontaine(o, t),
  jardiniere: (o, t) => VILLE.jardiniere(o, t),
  bistro: (o, t) => VILLE.bistro(o, t),
  parasol: (o, t) => VILLE.parasol(o, t),
  ardoise: (o, t) => VILLE.ardoise(o, t),
  comptoir: (o, t) => VILLE.comptoir(o, t),
  machineCafe: (o, t) => VILLE.machineCafe(o, t),
  vitrine: (o, t) => VILLE.vitrine(o, t),
  tabouret: (o, t) => VILLE.tabouret(o, t),
  banquette: (o, t) => VILLE.banquette(o, t),
  suspension: (o, t) => VILLE.suspension(o, t),
  cadre: (o, t) => VILLE.cadre(o, t),
  menu: (o, t) => VILLE.menu(o, t),
  etagereMurale: (o, t) => VILLE.etagereMurale(o, t),
  fenetre: (o, t) => VILLE.fenetre(o, t),
  porte: (o, t) => VILLE.porte(o, t),
  plafonnier: (o) => <Plafonnier p={[0, 0, 0]} lum={o.lum} />,
  stand: (o, t) => VILLE.stand(o, t),
  chapiteau: (o, t) => VILLE.chapiteau(o, t),
  grandeRoue: (o, t) => VILLE.grandeRoue(o, t),
  fanions: (o, t) => VILLE.fanions(o, t),
  arbre: (o) => <><Cy p={[0, 0.9, 0]} r={0.2} h={1.8} c="#8a5a2e" /><Sp p={[0, 2.6, 0]} r={1.25} c={o.c || '#5cb85c'} rug={0.9} /><Sp p={[0.7, 2.2, 0.2]} r={0.8} c={o.c || '#5cb85c'} rug={0.9} /><Sp p={[-0.6, 2.3, -0.3]} r={0.85} c={o.c || '#5cb85c'} rug={0.9} /></>,
  sapinVert: (o) => <><Cy p={[0, 0.35, 0]} r={0.18} h={0.7} c="#8a5a2e" />{[[1.1, 1.2, 1.4], [0.85, 2.1, 1.2], [0.55, 2.9, 1.0]].map(([r, y, h], i) => <mesh key={i} position={[0, y, 0]} castShadow><coneGeometry args={[r, h, 12]} /><Mat c={o.c || '#2f8f4f'} rug={0.9} /></mesh>)}</>,
  palmier: (o) => <>{[0, 1, 2, 3, 4].map((i) => <Cy key={i} p={[i * 0.12, 0.45 + i * 0.85, 0]} r={0.19 - i * 0.015} h={0.95} rot={[0, 0, -0.12]} c="#b98a55" seg={10} />)}{[0, 1, 2, 3, 4, 5, 6].map((i) => <mesh key={i} position={[0.6 + Math.cos(i * 0.9) * 0.9, 4.2, Math.sin(i * 0.9) * 0.9]} rotation={[0, -i * 0.9, -0.5]} scale={[1.2, 0.08, 0.34]} castShadow><sphereGeometry args={[1, 10, 8]} /><Mat c={o.c || '#3fae5a'} rug={0.8} /></mesh>)}</>,
  buisson: (o) => <Sp p={[0, 0.45, 0]} r={0.8} s={[1.2, 0.7, 1]} c={o.c || '#4caf50'} rug={0.9} />,
  rocher: (o) => <mesh position={[0, 0.45, 0]} scale={[1.2, 0.8, 1]} castShadow receiveShadow><dodecahedronGeometry args={[0.7, 0]} /><meshStandardMaterial color={o.c || '#8f97a3'} roughness={0.9} flatShading /></mesh>,
  montagne: (o) => <><mesh position={[0, 4.5, 0]} castShadow><coneGeometry args={[6, 9, 7]} /><meshStandardMaterial color={o.c || '#8a93a6'} roughness={0.95} flatShading /></mesh><mesh position={[0, 7.9, 0]}><coneGeometry args={[1.55, 2.3, 7]} /><meshStandardMaterial color={o.c2 || '#ffffff'} roughness={0.8} flatShading /></mesh></>,
  colline: (o) => <Sp p={[0, 0, 0]} r={6} s={[1, 0.35, 1]} c={o.c || '#6fcf58'} rug={0.95} />,
  volcan: (o, t) => <><mesh position={[0, 3, 0]} castShadow><cylinderGeometry args={[1.7, 5.5, 6, 9]} /><meshStandardMaterial color={o.c || '#5a4a44'} roughness={0.95} flatShading /></mesh><Cy p={[0, 6.02, 0]} r={1.55} h={0.1} c="#ff5a1f" {...E('#ff5a1f', 2 + Math.sin(t * 5) * 0.4)} />
    {[0, 1, 2, 3].map((i) => <B key={i} p={[Math.cos(i * 1.7) * 3.55, 3.0, Math.sin(i * 1.7) * 3.55]} s={[0.5, 6.4, 0.5]} r={0.2} rot={[-Math.sin(i * 1.7) * 0.565, 0, Math.cos(i * 1.7) * 0.565]} c="#ff7a1f" {...E('#ff5a1f', 1.6)} ombre={false} />)}<pointLight position={[0, 7, 0]} color="#ff6a2a" intensity={40} distance={30} decay={1.5} /></>,
  nuage: (o) => <>{[[0, 0, 0, 1], [1.1, -0.2, 0, 0.8], [-1.1, -0.25, 0, 0.75], [0.4, 0.45, 0, 0.7]].map(([a, b, c, k], j) => <Sp key={j} p={[a, b, c]} r={k} s={[1, 0.7, 0.8]} c={o.c || '#ffffff'} rug={1} />)}</>,
  ile: (o) => <><mesh position={[0, -1.2, 0]} rotation={[Math.PI, 0, 0]} castShadow><coneGeometry args={[2.3, 2.4, 9]} /><meshStandardMaterial color={o.c2 || '#8a6a4a'} roughness={0.95} flatShading /></mesh><Cy p={[0, 0.1, 0]} r={2.4} h={0.3} c={o.c || '#6fcf58'} seg={18} /></>,
  tour: (o) => <><Cy p={[0, 3.5, 0]} r={1.4} h={7} c={o.c || '#c9ccd3'} seg={14} /><mesh position={[0, 8, 0]} castShadow><coneGeometry args={[1.8, 2.2, 14]} /><Mat c={o.c2 || '#7b3fd0'} /></mesh><B p={[0, 4.6, 1.38]} s={[0.5, 0.9, 0.08]} c="#2a2f3a" /></>,
  chateau: (o) => <><B p={[0, 2, 0]} s={[7, 4, 5]} r={0.03} c={o.c || '#c9ccd3'} map={briques(o.c || '#c9ccd3', '#aeb4bf', [7, 5])} />{[[-3.6, 2.6], [3.6, 2.6], [-3.6, -2.6], [3.6, -2.6]].map(([x, z], i) => <group key={i} position={[x, 0, z]}><Cy p={[0, 3, 0]} r={1} h={6} c={o.c || '#c9ccd3'} seg={12} /><mesh position={[0, 6.9, 0]} castShadow><coneGeometry args={[1.3, 1.9, 12]} /><Mat c={o.c2 || '#e3342b'} /></mesh></group>)}
    <B p={[0, 1.3, 2.52]} s={[1.6, 2.6, 0.1]} r={0.2} c="#6b4a2e" /></>,
  tente: (o) => <mesh position={[0, 1.1, 0]} rotation={[0, Math.PI / 4, 0]} castShadow><coneGeometry args={[1.8, 2.2, 4]} /><Mat c={o.c || '#f59a23'} /></mesh>,
  banc: () => <Banc3 p={[0, 0, 0]} />,
  table: (o) => <><B p={[0, 0.92, 0]} s={[2.4, 0.1, 1.3]} r={0.04} c={o.c || '#d99f62'} />{[[-1.05, -0.5], [1.05, -0.5], [-1.05, 0.5], [1.05, 0.5]].map(([x, z], i) => <B key={i} p={[x, 0.44, z]} s={[0.12, 0.88, 0.12]} c={nuance(o.c || '#d99f62', 0.85)} />)}</>,
  chaise: (o) => <><B p={[0, 0.5, 0]} s={[0.7, 0.08, 0.66]} c={o.c || '#f6c21f'} /><B p={[0, 0.95, -0.3]} s={[0.7, 0.9, 0.08]} c={o.c || '#f6c21f'} />{[[-0.3, -0.28], [0.3, -0.28], [-0.3, 0.28], [0.3, 0.28]].map(([a, b], k) => <B key={k} p={[a, 0.24, b]} s={[0.07, 0.48, 0.07]} c={nuance(o.c || '#f6c21f', 0.85)} />)}</>,
  lit: (o) => <><B p={[0, 0.3, 0]} s={[2.2, 0.36, 4.0]} r={0.08} c={o.c || '#1f5fd6'} /><B p={[0, 0.56, 0]} s={[2.0, 0.22, 3.8]} r={0.08} c="#fbfbfb" /><B p={[0, 0.62, 0.7]} s={[2.04, 0.2, 2.3]} r={0.08} c={o.c2 || '#f59a23'} /><B p={[0, 0.7, -1.9]} s={[2.2, 1.1, 0.16]} r={0.06} c={o.c || '#1f5fd6'} /><B p={[0, 0.76, -1.4]} s={[1.3, 0.2, 0.7]} r={0.09} c="#fff" /></>,
  canape: (o) => <><B p={[0, 0.35, 0]} s={[3.2, 0.7, 1.1]} c={o.c || '#c0392b'} rug={0.8} /><B p={[0, 0.95, -0.42]} s={[3.2, 0.9, 0.3]} c={o.c || '#c0392b'} rug={0.8} />{[-1.7, 1.7].map((x) => <B key={x} p={[x, 0.55, 0]} s={[0.32, 1.1, 1.1]} c={o.c2 || nuance(o.c || '#c0392b', 0.8)} rug={0.8} />)}</>,
  bureau: (o) => <><B p={[0, 0.86, 0]} s={[1.5, 0.07, 0.8]} c={o.c || '#fbfbfb'} />{[[-0.68, -0.33], [0.68, -0.33], [-0.68, 0.33], [0.68, 0.33]].map(([x, z], i) => <B key={i} p={[x, 0.42, z]} s={[0.07, 0.84, 0.07]} c={o.c || '#fbfbfb'} />)}</>,
  pupitre: (o) => <><B p={[0, 0.72, 0]} s={[1.0, 0.06, 0.6]} c={o.c || '#e3ae6e'} />{[-0.44, 0.44].map((x) => <B key={x} p={[x, 0.36, 0]} s={[0.05, 0.72, 0.5]} c="#7a8292" />)}<B p={[0, 0.42, 0.75]} s={[0.5, 0.06, 0.46]} c={o.c2 || '#3fae5a'} /><B p={[0, 0.74, 0.96]} s={[0.5, 0.6, 0.05]} c={o.c2 || '#3fae5a'} /><Cy p={[0, 0.2, 0.75]} r={0.03} h={0.4} c="#7a8292" seg={6} /></>,
  tableau: (o) => <><B p={[0, 0, 0]} s={[4.4, 2.2, 0.08]} c="#c98d50" /><B p={[0, 0, 0.03]} s={[4.1, 1.9, 0.06]} c={o.c || '#2f6b4a'} rug={0.9} />{o.txt && <Pancarte p={[0, 0, 0.07]} s={[3.6, 1.4]} txt={o.txt} fond={o.c || '#2f6b4a'} encre={o.encre || '#f4f4f6'} />}<B p={[0, -1.14, 0.12]} s={[4.4, 0.06, 0.16]} c="#c98d50" /></>,
  casier: (o) => <>{[0, 1, 2, 3, 4].map((i) => <group key={i} position={[(i - 2) * 0.62, 0, 0]}><B p={[0, 1.1, 0]} s={[0.58, 2.2, 0.5]} r={0.03} c={i % 2 ? o.c2 || nuance(o.c || '#2f7fd0', 0.85) : o.c || '#2f7fd0'} /><B p={[0.18, 1.2, 0.26]} s={[0.05, 0.18, 0.03]} c="#d9dde6" rug={0.3} /><B p={[0, 1.8, 0.26]} s={[0.3, 0.04, 0.02]} c="#20222a" /></group>)}</>,
  etagere: (o) => <Rayon p={[0, 0, 0]} g={o.graine || 'e'} />,
  sapin: () => <Sapin p={[0, 0, 0]} />,
  cadeaux: (o) => <Cadeaux p={[0, 0, 0]} n={o.n || 6} g={o.graine || 'c'} />,
  cloture: (o) => <Cloture p={[0, 0, 0]} n={o.n || 10} />,
  fleurs: (o) => <Fleurs p={[0, 0, 0]} n={o.n || 7} g={o.graine || 'f'} />,
  plante: () => <Plante p={[0, 0, 0]} />,
  horloge: (o) => <Horloge p={[0, 0, 0]} c={o.c} />,
  lampe: (o) => <><Cy p={[0, 0.9, 0]} r={0.04} h={1.8} c="#222" seg={8} /><Cy p={[0, 1.9, 0]} r={0.34} r2={0.22} h={0.4} c={o.c || '#fff3d0'} {...E('#ffd88a', 1)} /><pointLight position={[0, 1.7, 0.2]} color="#ffd29a" intensity={o.lum ?? 6} distance={7} decay={1.6} /></>,
  tapis: (o) => <B p={[0, 0.02, 0]} s={[3, 0.03, 2]} r={0.01} c={o.motif ? '#fff' : o.c || '#f6a9c0'} map={motifTex(o.motif, o.c || '#f6a9c0', o.c2 || '#ffffff', o.rep || [6, 4])} ombre={false} />,
  coffre: (o) => <><B p={[0, 0.3, 0]} s={[1.1, 0.6, 0.7]} r={0.05} c={o.c || '#8a5a2e'} /><Cy p={[0, 0.6, 0]} r={0.35} h={1.1} rot={[0, 0, Math.PI / 2]} c={o.c || '#8a5a2e'} seg={12} /><B p={[0, 0.5, 0.36]} s={[0.2, 0.24, 0.04]} c="#f6c21f" rug={0.3} />{[-0.4, 0.4].map((x) => <B key={x} p={[x, 0.45, 0]} s={[0.1, 0.95, 0.74]} r={0.04} c="#f6c21f" rug={0.3} />)}</>,
  tonneau: (o) => <><Cy p={[0, 0.5, 0]} r={0.36} h={1.0} c={o.c || '#a8743c'} seg={14} />{[0.2, 0.8].map((y) => <Cy key={y} p={[0, y, 0]} r={0.375} h={0.06} c="#5a6072" seg={14} rug={0.3} />)}</>,
  caisse: (o) => <B p={[0, 0.4, 0]} s={[0.8, 0.8, 0.8]} r={0.03} c={o.c || '#c98d50'} map={dalles(o.c || '#c98d50', '#8a5a2e', [1, 1])} />,
  cristal: (o, t) => <><mesh position={[0, 0.9, 0]} scale={[0.5, 0.9, 0.5]} rotation={[0, t * 0.6, 0]} castShadow><octahedronGeometry args={[1, 0]} /><meshStandardMaterial color={o.c || '#7ae0ff'} emissive={o.c || '#7ae0ff'} emissiveIntensity={1.4} roughness={0.2} flatShading /></mesh><pointLight position={[0, 1, 0]} color={o.c || '#7ae0ff'} intensity={o.lum ?? 6} distance={7} decay={1.6} /></>,
  champignon: (o) => <><Cy p={[0, 0.45, 0]} r={0.22} r2={0.16} h={0.9} c="#f6efe0" /><Sp p={[0, 0.9, 0]} r={0.7} s={[1, 0.55, 1]} c={o.c || '#e3342b'} />{[[0.3, 1.2, 0.2], [-0.3, 1.18, 0.1], [0, 1.26, -0.25], [0.1, 1.1, 0.5], [-0.4, 1.05, -0.3]].map((q, i) => <Sp key={i} p={q as V3} r={0.1} c={o.c2 || '#ffffff'} />)}</>,
  corail: (o) => <>{[[0, 0, 0], [0.5, 0.4, 0.2], [-0.5, -0.5, 0.3], [0.2, 0.6, -0.4], [-0.3, 0.3, -0.5]].map(([a, b, c], i) => <Cy key={i} p={[a * 0.5, 0.5 + i * 0.08, c * 0.6]} r={0.09} r2={0.15} h={1 + i * 0.15} rot={[c * 0.6, 0, -a * 0.7]} c={o.c || '#ff6f91'} seg={8} />)}<Sp p={[0, 0.1, 0]} r={0.35} s={[1.2, 0.5, 1.2]} c={nuance(o.c || '#ff6f91', 0.8)} /></>,
  algue: (o, t) => <>{[0, 1, 2].map((i) => <B key={i} p={[i * 0.2 - 0.2 + Math.sin(t * 1.6 + i) * 0.06, 0.9 + i * 0.15, 0]} s={[0.12, 1.8 + i * 0.3, 0.05]} r={0.04} rot={[0, 0, Math.sin(t * 1.6 + i) * 0.12]} c={o.c || '#2f9d6a'} ombre={false} />)}</>,
  bulles: (o, t) => <>{Array.from({ length: o.n || 12 }, (_, i) => { const k = (t * (0.5 + hasard('bv' + i) * 0.6) + hasard('b' + i) * 7) % 7; return <Sp key={i} p={[(hasard('bx' + i) - 0.5) * 6 + Math.sin(t * 2 + i) * 0.1, k, (hasard('bz' + i) - 0.5) * 6]} r={0.07 + hasard('br' + i) * 0.1} c="#d9f6ff" op={0.55} rug={0.1} />; })}</>,
  poisson: (o, t) => <group position={[Math.sin(t * 0.7) * 2.2, Math.sin(t * 1.3) * 0.2, 0]} rotation={[0, Math.cos(t * 0.7) > 0 ? 0 : Math.PI, 0]}><Sp p={[0, 0, 0]} r={0.3} s={[1.5, 0.9, 0.6]} c={o.c || '#f59a23'} /><mesh position={[-0.5, 0, 0]} rotation={[0, Math.sin(t * 9) * 0.4, Math.PI / 2]} scale={[1, 1, 0.3]}><coneGeometry args={[0.24, 0.36, 6]} /><Mat c={o.c2 || '#ffffff'} /></mesh><Sp p={[0.28, 0.06, 0.15]} r={0.05} c="#16161c" /></group>,
  planete: (o, t) => <><Sp p={[0, 0, 0]} r={2} c={o.c || '#f08a3c'} rug={0.8} /><mesh rotation={[1.2, 0, 0.3 + t * 0.05]}><torusGeometry args={[3, 0.22, 6, 40]} /><Mat c={o.c2 || '#f6d98c'} /></mesh></>,
  lune: (o) => <><Sp p={[0, 0, 0]} r={2} c={o.c || '#d9dde6'} rug={1} />{[[0.9, 0.8, 1.5, 0.4], [-0.8, -0.3, 1.7, 0.3], [0.2, -1.1, 1.6, 0.35]].map(([x, y, z, r], i) => <Sp key={i} p={[x, y, z]} r={r} s={[1, 1, 0.3]} c="#b9c0cc" />)}</>,
  soleil: (o) => <><mesh><sphereGeometry args={[2, 20, 14]} /><meshBasicMaterial color={o.c || '#ffe04a'} fog={false} /></mesh></>,
  fusee: (o) => <><Cy p={[0, 2.2, 0]} r={0.7} h={3.2} c={o.c || '#f4f4f6'} seg={16} /><mesh position={[0, 4.5, 0]} castShadow><coneGeometry args={[0.7, 1.4, 16]} /><Mat c={o.c2 || '#e3342b'} /></mesh><Sp p={[0, 2.9, 0.62]} r={0.3} s={[1, 1, 0.4]} c="#7ad0ff" rug={0.15} />{[0, 1, 2].map((i) => <B key={i} p={[Math.cos(i * 2.09) * 0.8, 0.7, Math.sin(i * 2.09) * 0.8]} s={[0.12, 1.2, 0.7]} rot={[0, -i * 2.09, 0]} c={o.c2 || '#e3342b'} />)}<Cy p={[0, 0.45, 0]} r={0.45} r2={0.6} h={0.4} c="#5a6072" /></>,
  ovni: (o, t) => <group position={[0, Math.sin(t * 2) * 0.15, 0]}><Sp p={[0, 0, 0]} r={1.6} s={[1, 0.25, 1]} c={o.c || '#aeb4bf'} rug={0.3} /><Sp p={[0, 0.3, 0]} r={0.7} s={[1, 0.8, 1]} c="#7ae0ff" op={0.7} rug={0.1} />{Array.from({ length: 8 }, (_, i) => <Sp key={i} p={[Math.cos(i * 0.785) * 1.3, -0.08, Math.sin(i * 0.785) * 1.3]} r={0.1} c="#fff36a" {...E('#fff36a', Math.sin(t * 6 + i) > 0 ? 2 : 0.2)} />)}</group>,
  arcenciel: () => <>{['#e3342b', '#f59a23', '#f6d21f', '#3fae5a', '#2f7fd0', '#a55eea'].map((c, i) => <mesh key={c}><torusGeometry args={[6 - i * 0.42, 0.21, 6, 40, Math.PI]} /><meshBasicMaterial color={c} fog={false} /></mesh>)}</>,
  sucette: (o) => <><Cy p={[0, 0.9, 0]} r={0.05} h={1.8} c="#fbfbfb" seg={8} /><mesh position={[0, 2.2, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.6, 0.6, 0.16, 24]} /><meshStandardMaterial map={anneaux(o.c || '#f08ab0', o.c2 || '#ffffff')} roughness={0.35} /></mesh></>,
  bonbon: (o) => <group position={[0, 0.4, 0]}><Sp p={[0, 0, 0]} r={0.4} c={o.c || '#e3342b'} rug={0.3} />{[-1, 1].map((s2) => <mesh key={s2} position={[s2 * 0.55, 0, 0]} rotation={[0, 0, s2 * Math.PI / 2]} castShadow><coneGeometry args={[0.3, 0.4, 10]} /><Mat c={o.c2 || '#ffffff'} rug={0.4} /></mesh>)}</group>,
  gateau: (o) => <><Cy p={[0, 0.3, 0]} r={1} h={0.6} c={o.c || '#f6d9b8'} /><Cy p={[0, 0.63, 0]} r={1.02} h={0.1} c={o.c2 || '#f08ab0'} /><Cy p={[0, 0.95, 0]} r={0.65} h={0.55} c={o.c || '#f6d9b8'} /><Cy p={[0, 1.25, 0]} r={0.67} h={0.1} c={o.c2 || '#f08ab0'} />{[0, 1, 2, 3, 4].map((i) => <group key={i} position={[Math.cos(i * 1.26) * 0.4, 1.3, Math.sin(i * 1.26) * 0.4]}><Cy p={[0, 0.15, 0]} r={0.03} h={0.3} c="#7ad0ff" seg={6} /><Sp p={[0, 0.36, 0]} r={0.05} c="#ffd76a" {...E('#ffd76a', 2)} /></group>)}</>,
  glace: (o) => <><mesh position={[0, 0.7, 0]} rotation={[Math.PI, 0, 0]} castShadow><coneGeometry args={[0.45, 1.4, 14]} /><Mat c="#e3ae6e" /></mesh><Sp p={[0, 1.55, 0]} r={0.5} c={o.c || '#f08ab0'} /><Sp p={[0, 2.15, 0]} r={0.42} c={o.c2 || '#fff6d0'} /><Sp p={[0, 2.62, 0]} r={0.12} c="#e3342b" /></>,
  donut: (o) => <group position={[0, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}><mesh castShadow><torusGeometry args={[0.6, 0.28, 12, 28]} /><Mat c="#e3ae6e" /></mesh><mesh position={[0, 0, -0.08]} scale={[1, 1, 0.7]}><torusGeometry args={[0.6, 0.27, 12, 28]} /><Mat c={o.c || '#f08ab0'} rug={0.3} /></mesh></group>,
  ecran: (o) => <><B p={[0, 0, 0]} s={[2.2, 1.3, 0.1]} r={0.04} c="#20222a" /><B p={[0, 0, 0.04]} s={[2.0, 1.1, 0.06]} c={o.c || '#3f8ae0'} {...E(o.c || '#3f8ae0', 0.9)} ombre={false} />{o.txt && <Pancarte p={[0, 0, 0.08]} s={[1.8, 0.8]} txt={o.txt} fond={o.c || '#3f8ae0'} encre={o.encre || '#ffffff'} />}</>,
  frigo: (o) => <><B p={[0, 1.1, 0]} s={[1.1, 2.2, 0.9]} r={0.06} c={o.c || '#dfe7ea'} rug={0.3} /><B p={[0.42, 1.5, 0.47]} s={[0.05, 0.5, 0.04]} c="#9aa3ad" rug={0.3} /></>,
  baignoire: (o) => <><B p={[0, 0.35, 0]} s={[1.0, 0.7, 2.4]} r={0.16} c={o.c || '#fbfbfb'} rug={0.25} /><B p={[0, 0.62, 0]} s={[0.78, 0.2, 2.1]} r={0.08} c="#bfe3f7" rug={0.1} /></>,
  voiture: (o) => <><B p={[0, 0.55, 0]} s={[1.9, 0.6, 4.0]} r={0.14} c={o.c || '#e3342b'} rug={0.35} /><B p={[0, 1.1, -0.2]} s={[1.7, 0.6, 2.1]} r={0.16} c={o.c || '#e3342b'} rug={0.35} /><B p={[0, 1.12, -0.2]} s={[1.72, 0.44, 1.9]} r={0.1} c="#bfe3f7" rug={0.15} />{[[-0.95, 1.3], [0.95, 1.3], [-0.95, -1.3], [0.95, -1.3]].map(([x, z], i) => <Cy key={i} p={[x, 0.36, z]} r={0.36} h={0.26} rot={[0, 0, Math.PI / 2]} c="#20222a" seg={16} />)}{[-0.6, 0.6].map((x) => <Sp key={x} p={[x, 0.6, 2.0]} r={0.13} c="#fff6d0" {...E('#fff6d0', 1)} />)}</>,
  bus: (o) => <><B p={[0, 1.4, 0]} s={[2.4, 2.4, 7]} r={0.2} c={o.c || '#f6c21f'} rug={0.4} />{[-2.4, -0.8, 0.8, 2.4].map((z) => [-1.21, 1.21].map((x) => <B key={z + '-' + x} p={[x, 1.75, z]} s={[0.04, 0.9, 1.2]} c="#bfe3f7" rug={0.15} />))}{[[-1.2, 2.2], [1.2, 2.2], [-1.2, -2.2], [1.2, -2.2]].map(([x, z], i) => <Cy key={i} p={[x, 0.45, z]} r={0.45} h={0.3} rot={[0, 0, Math.PI / 2]} c="#20222a" seg={16} />)}</>,
  feu: (o, t) => <>{[0, 1, 2].map((i) => <mesh key={i} position={[(i - 1) * 0.22, 0.45 + Math.sin(t * 11 + i) * 0.06, 0]} scale={[1, 1 + Math.sin(t * 13 + i * 2) * 0.2, 1]}><coneGeometry args={[0.26 - Math.abs(i - 1) * 0.06, 0.9, 8]} /><meshBasicMaterial color={['#ff7a1f', '#ffd23f', '#ff5a1f'][i]} /></mesh>)}<pointLight position={[0, 0.7, 0]} color="#ff8a3a" intensity={(o.lum ?? 14) + Math.sin(t * 12) * 2} distance={12} decay={1.6} />{[-0.3, 0.3].map((x) => <Cy key={x} p={[x * 0.6, 0.08, 0]} r={0.08} h={0.9} rot={[0, x * 3, Math.PI / 2]} c="#6b4a2e" seg={8} />)}</>,
  lave: (o, t) => <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}><planeGeometry args={[tri(o.s, [10, 1, 10])[0], tri(o.s, [10, 1, 10])[2]]} /><meshStandardMaterial color={o.c || '#ff5a1f'} emissive={o.c || '#ff5a1f'} emissiveIntensity={1.6 + Math.sin(t * 3) * 0.3} roughness={0.6} /></mesh>,
  eau: (o, t) => <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04 + Math.sin(t * 1.4) * 0.02, 0]} userData={{ sansAO: true }}><planeGeometry args={[tri(o.s, [10, 1, 10])[0], tri(o.s, [10, 1, 10])[2]]} /><meshStandardMaterial color={o.c || '#3fa7f0'} roughness={0.12} transparent opacity={o.op ?? 0.82} /></mesh>,
  pont: (o) => <>{Array.from({ length: 9 }, (_, i) => <B key={i} p={[0, 0.5, (i - 4) * 0.62]} s={[2.2, 0.1, 0.55]} c={o.c || '#c98d50'} />)}{[-1.1, 1.1].map((x) => <B key={x} p={[x, 1.1, 0]} s={[0.1, 0.1, 5.8]} c={nuance(o.c || '#c98d50', 0.8)} />)}{[-1.1, 1.1].map((x) => [-2.6, 0, 2.6].map((z) => <B key={x + '-' + z} p={[x, 0.8, z]} s={[0.12, 0.7, 0.12]} c={nuance(o.c || '#c98d50', 0.8)} />))}</>,
  escalier: (o) => <>{Array.from({ length: o.n || 8 }, (_, i) => <B key={i} p={[0, 0.11 + i * 0.22, -i * 0.32]} s={[2.2, 0.22, 0.34]} r={0.02} c={i % 2 ? nuance(o.c || '#c9ccd3', 0.93) : o.c || '#c9ccd3'} />)}</>,
  colonne: (o) => <><Cy p={[0, 2, 0]} r={0.34} h={4} c={o.c || '#f1ece2'} seg={14} /><B p={[0, 0.12, 0]} s={[0.95, 0.24, 0.95]} c={o.c || '#f1ece2'} /><B p={[0, 3.95, 0]} s={[0.95, 0.24, 0.95]} c={o.c || '#f1ece2'} /></>,
  arche: (o) => <>{[-1.6, 1.6].map((x) => <B key={x} p={[x, 1.6, 0]} s={[0.6, 3.2, 0.6]} c={o.c || '#c9ccd3'} />)}<B p={[0, 3.45, 0]} s={[3.9, 0.6, 0.7]} c={o.c || '#c9ccd3'} />{o.txt && <Pancarte p={[0, 3.45, 0.37]} s={[3.3, 0.44]} txt={o.txt} fond={o.c || '#c9ccd3'} encre={o.encre || '#20222a'} />}</>,
  portail: (o, t) => <><mesh position={[0, 1.7, 0]} rotation={[0, 0, t * 0.8]}><torusGeometry args={[1.4, 0.16, 10, 36]} /><meshStandardMaterial color={o.c || '#a55eea'} emissive={o.c || '#a55eea'} emissiveIntensity={2} /></mesh><mesh position={[0, 1.7, 0]} userData={{ sansAO: true }}><circleGeometry args={[1.3, 36]} /><meshBasicMaterial color={o.c2 || '#e9d6ff'} transparent opacity={0.55 + Math.sin(t * 4) * 0.12} side={THREE.DoubleSide} /></mesh><pointLight position={[0, 1.7, 0.6]} color={o.c || '#a55eea'} intensity={o.lum ?? 16} distance={12} decay={1.6} /></>,
  trone: (o) => <><B p={[0, 0.5, 0]} s={[1.3, 0.3, 1.1]} c={o.c2 || '#c0392b'} /><B p={[0, 1.5, -0.5]} s={[1.3, 2.4, 0.2]} r={0.08} c={o.c || '#f6c21f'} rug={0.3} />{[-0.7, 0.7].map((x) => <B key={x} p={[x, 0.75, 0]} s={[0.2, 0.9, 1.1]} c={o.c || '#f6c21f'} rug={0.3} />)}<Sp p={[0, 2.85, -0.5]} r={0.2} c={o.c || '#f6c21f'} rug={0.3} /></>,
  panneau: (o) => <><Cy p={[0, 0.9, 0]} r={0.05} h={1.8} c="#8a5a2e" seg={8} /><B p={[0, 1.7, 0.02]} s={[1.5, 0.62, 0.06]} c={o.c || '#f4f4f6'} /><Pancarte p={[0, 1.7, 0.06]} s={[1.4, 0.5]} txt={o.txt || '?'} fond={o.c || '#f4f4f6'} encre={o.encre || '#20222a'} /></>,
  neige: (o, t) => <>{Array.from({ length: o.n || 60 }, (_, i) => { const k = 9 - ((t * (0.8 + hasard('nv' + i) * 0.7) + hasard('n' + i) * 9) % 9); return <mesh key={i} position={[(hasard('nx' + i) - 0.5) * 16 + Math.sin(t + i) * 0.2, k, (hasard('nz' + i) - 0.5) * 14]}><sphereGeometry args={[0.05, 6, 5]} /><meshBasicMaterial color="#ffffff" /></mesh>; })}</>,
  feuilles: (o) => <>{Array.from({ length: o.n || 40 }, (_, i) => <mesh key={i} position={[(hasard((o.graine || 'fe') + 'x' + i) - 0.5) * 10, 0.03, (hasard((o.graine || 'fe') + 'z' + i) - 0.5) * 10]} rotation={[-Math.PI / 2, 0, hasard('fr' + i) * 3]}><planeGeometry args={[0.22, 0.14]} /><meshStandardMaterial color={['#f59a23', '#e0752a', '#f6b84a', '#d9632a'][i % 4]} side={THREE.DoubleSide} roughness={0.9} /></mesh>)}</>,
};
export const OBJETS_PRETS = Object.keys(BIB);

// Les formes plates découpées (étoile, cœur), épaissies.
const FORMES = new Map<string, THREE.BufferGeometry>();
const forme = (nom: string) => {
  if (FORMES.has(nom)) return FORMES.get(nom)!;
  const f = new THREE.Shape();
  if (nom === 'etoile') { for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.42 : 1, a = -Math.PI / 2 + (i * Math.PI) / 5; i ? f.lineTo(Math.cos(a) * r, -Math.sin(a) * r) : f.moveTo(Math.cos(a) * r, -Math.sin(a) * r); } f.closePath(); }
  else { f.moveTo(0, -0.9); f.bezierCurveTo(-1.5, 0.2, -0.8, 1.2, 0, 0.45); f.bezierCurveTo(0.8, 1.2, 1.5, 0.2, 0, -0.9); }
  const g = new THREE.ExtrudeGeometry(f, { depth: 0.3, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3 }); g.translate(0, 0, -0.15);
  FORMES.set(nom, g); return g;
};
// Les objets sur mesure de l'épisode (« modeles ») : décrits une fois, réutilisables partout par leur nom.
let MODELES: Record<string, Objet> = {};

const Obj: React.FC<{ o: Objet; t: number; prof?: number }> = ({ o, t, prof = 0 }) => {
  if (o.miroir) { const p0: V3 = o.p || [0, 0, 0], r0: V3 = o.rot || [0, 0, 0]; return <><Obj o={{ ...o, miroir: false }} t={t} prof={prof} /><Obj o={{ ...o, miroir: false, p: [-p0[0], p0[1], p0[2]], rot: [r0[0], -r0[1], -r0[2]] }} t={t} prof={prof} /></>; }
  const p: V3 = o.p || [0, 0, 0], r = rad(o.rot);
  const flotte = o.anim === 'flotte' ? Math.sin(t * 1.6 + p[0]) * 0.18 : 0, tourne = o.anim === 'tourne' ? t * 0.9 : 0;
  const pos: V3 = [p[0], p[1] + flotte, p[2]], rot: V3 = [r[0], r[1] + tourne, r[2]];
  const emi = o.emi ? { emi: o.c || '#ffffff', emiI: o.emi * (o.anim === 'pulse' ? 0.7 + Math.sin(t * 5) * 0.3 : 1) } : {};
  const mat = { c: o.motif ? '#ffffff' : o.c || '#c9ccd3', map: motifTex(o.motif, o.c || '#c9ccd3', o.c2 || '#ffffff', o.rep || [4, 4]), rug: o.metal ? 0.22 : o.verre ? 0.05 : o.rug, op: o.verre ? o.op ?? 0.35 : o.op, met: o.metal ? 0.9 : 0, ...emi };
  if (o.t === 'boite') return <B p={pos} s={tri(o.s, [1, 1, 1])} r={o.r ?? 0.04} rot={rot} {...mat} />;
  if (o.t === 'cylindre') return <Cy p={pos} r={o.r ?? 0.5} r2={o.r2} h={o.h ?? 1} rot={rot} {...mat} />;
  if (o.t === 'sphere') return <Sp p={pos} r={o.r ?? 0.5} s={typeof o.s === 'object' ? o.s : undefined} {...mat} />;
  if (o.t === 'cone') return <mesh position={pos} rotation={rot} castShadow receiveShadow><coneGeometry args={[o.r ?? 0.5, o.h ?? 1, 16]} /><Mat {...mat} /></mesh>;
  if (o.t === 'capsule') return <mesh position={pos} rotation={rot} castShadow receiveShadow><capsuleGeometry args={[o.r ?? 0.25, o.h ?? 0.6, 8, 16]} /><Mat {...mat} /></mesh>;
  if (o.t === 'pyramide') return <mesh position={pos} rotation={[rot[0], rot[1] + Math.PI / 4, rot[2]]} castShadow receiveShadow><coneGeometry args={[o.r ?? 0.6, o.h ?? 1, 4]} /><Mat {...mat} /></mesh>;
  if (o.t === 'demisphere') return <mesh position={pos} rotation={rot} scale={typeof o.s === 'object' ? o.s : undefined} castShadow receiveShadow><sphereGeometry args={[o.r ?? 0.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={mat.c} roughness={mat.rug ?? 0.62} metalness={mat.met} side={THREE.DoubleSide} transparent={mat.op !== undefined} opacity={mat.op ?? 1} /></mesh>;
  if (o.t === 'disque') return <Cy p={pos} r={o.r ?? 0.5} h={o.h ?? 0.06} rot={rot} seg={32} {...mat} />;
  if (o.t === 'etoile' || o.t === 'coeur') return <mesh position={pos} rotation={rot} scale={tri(o.s, [0.5, 0.5, 0.5])} geometry={forme(o.t)} castShadow receiveShadow><Mat {...mat} c={o.c || (o.t === 'coeur' ? '#e3342b' : '#ffd23f')} /></mesh>;
  if (o.t === 'tore') return <mesh position={pos} rotation={rot} castShadow receiveShadow><torusGeometry args={[o.r ?? 1, o.r2 ?? 0.2, 10, 32]} /><Mat {...mat} /></mesh>;
  if (o.t === 'sol') return <Sol p={[pos[0], pos[1] + 0.012, pos[2]]} s={[tri(o.s, [4, 1, 4])[0], tri(o.s, [4, 1, 4])[2]]} {...mat} />;
  if (o.t === 'pancarte') return <group position={pos} rotation={rot}><Pancarte p={[0, 0, 0]} s={[tri(o.s, [2, 0.6, 1])[0], tri(o.s, [2, 0.6, 1])[1]]} txt={o.txt || ''} fond={o.c || '#22262e'} encre={o.encre || '#ffd23f'} cadre={o.c2} /></group>;
  if (o.t === 'lumiere') return <pointLight position={pos} color={o.c || '#ffffff'} intensity={o.lum ?? 10} distance={o.portee ?? 12} decay={1.6} />;
  if (o.t === 'groupe') return <group position={pos} rotation={rot} scale={tri(o.s, [1, 1, 1])}>{(o.enfants || []).map((e, i) => <Obj key={i} o={e} t={t} prof={prof} />)}</group>;
  // semis : n copies de « de » jetées dans une zone [x1, z1, x2, z2] ; rangee : n copies espacées de « pas » ; cercle : n copies sur un cercle de rayon r
  if (o.t === 'semis' && o.de && o.zone) { const g = o.graine || 'semis' + o.de.t, z = o.zone, ech = o.ech || [0.8, 1.25];
    return <group position={pos}>{Array.from({ length: o.n || 8 }, (_, i) => { const e = ech[0] + hasard(g + 's' + i) * (ech[1] - ech[0]); return <group key={i} position={[z[0] + hasard(g + 'x' + i) * (z[2] - z[0]), 0, z[1] + hasard(g + 'z' + i) * (z[3] - z[1])]} rotation={[0, hasard(g + 'r' + i) * 6.28, 0]} scale={e}><Obj t={t} prof={prof} o={{ ...o.de!, p: [0, (o.de!.p || [0, 0, 0])[1], 0] }} /></group>; })}</group>; }
  if (o.t === 'rangee' && o.de) { const d = o.pas || [1, 0, 0]; return <group position={pos} rotation={rot}>{Array.from({ length: o.n || 5 }, (_, i) => <Obj key={i} t={t} o={{ ...o.de!, p: [i * d[0], (o.de!.p || [0, 0, 0])[1] + i * d[1], i * d[2]] }} />)}</group>; }
  if (o.t === 'cercle' && o.de) { const n = o.n || 8; return <group position={pos}>{Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return <group key={i} position={[Math.cos(a) * (o.r ?? 4), 0, Math.sin(a) * (o.r ?? 4)]} rotation={[0, Math.PI / 2 - a, 0]}><Obj t={t} prof={prof} o={{ ...o.de!, p: [0, (o.de!.p || [0, 0, 0])[1], 0] }} /></group>; })}</group>; }
  const f = BIB[o.t];
  const modele = !f && prof < 4 ? MODELES[o.t] : null;      // un objet inventé pour l'épisode
  if (modele) return <group position={pos} rotation={rot} scale={tri(o.s, [1, 1, 1])}><Obj o={{ ...modele, c: o.c || modele.c }} t={t} prof={prof + 1} /></group>;
  if (!f) return null;            // un objet inconnu est simplement ignoré : la vidéo sort quand même
  return <group position={pos} rotation={rot} scale={['lave', 'eau', 'route', 'trottoir', 'passage'].includes(o.t) ? [1, 1, 1] : tri(o.s, [1, 1, 1])}>{f(o, t)}</group>;
};

const Etoiles: React.FC = () => { const pts = useMemo(() => Array.from({ length: 160 }, (_, i) => { const a = hasard('ea' + i) * Math.PI * 2, e = 0.15 + hasard('ee' + i) * 1.3; return [Math.cos(a) * Math.sin(e) * 70, Math.cos(e) * 70 + 4, Math.sin(a) * Math.sin(e) * 70, 0.12 + hasard('es' + i) * 0.25]; }), []);
  return <>{pts.map(([x, y, z, r], i) => <mesh key={i} position={[x, y, z]}><sphereGeometry args={[r, 5, 4]} /><meshBasicMaterial color="#ffffff" fog={false} /></mesh>)}</>; };

const DecorLibre: React.FC<{ D: Decor; t: number }> = ({ D, t }) => (
  <group>
    {D.piece ? <Piece l={D.piece.l} p={D.piece.p} h={D.piece.h} plafond={D.piece.plafond}
        mur={{ c: D.piece.motif ? '#fff' : D.piece.mur || '#f1f1ee', map: motifTex(D.piece.motif, D.piece.mur || '#8cc6f2', D.piece.mur2 || '#6fb1e8', [Math.round(D.piece.l * 1.6), D.piece.motif === 'briques' ? 7 : 1]) }}
        sol={{ c: D.piece.solMotif ? '#fff' : D.piece.sol || '#e9dfd0', map: motifTex(D.piece.solMotif, D.piece.sol || '#e9dfd0', D.piece.sol2 || '#cdbfae', [Math.round(D.piece.l), Math.round(D.piece.p)]) }} />
      : D.sol !== false && <Sol s={[90, 90]} c={D.sol && D.sol.motif ? '#fff' : (D.sol && D.sol.c) || '#6fcf58'} map={D.sol ? motifTex(D.sol.motif, D.sol.c || '#6fcf58', D.sol.c2 || '#5bbf48', [D.sol.rep || 30, D.sol.rep || 30]) : null} />}
    {D.nuages && <Nuages />}
    {D.etoiles && <Etoiles />}
    {(D.objets || []).map((o, i) => <Obj key={i} o={o} t={t} />)}
  </group>
);

// Les ambiances de lumière : jour, aube, soir (bougie), nuit, intérieur, néon, lave, sous l'eau, espace.
type Lum = { amb: [string, number]; hemi?: [string, string, number]; sol?: [string, number, V3]; appoint?: [string, number, V3]; env: number; expo: number; halo?: boolean; portee?: number };
const LUMS: Record<string, Lum> = {
  jour: { amb: ['#f3f7ff', 0.3], hemi: ['#ffffff', '#cfe6b8', 0.55], sol: ['#fff3dc', 2.9, [-6, 10, 7]], env: 0.38, expo: 1.05, portee: 14 },
  aube: { amb: ['#ffd9c2', 0.34], hemi: ['#ffc9a8', '#c9b0d8', 0.5], sol: ['#ff9f6a', 2.3, [-9, 4, 5]], env: 0.3, expo: 1.05, portee: 14 },
  interieur: { amb: ['#fff6ea', 0.3], hemi: ['#ffffff', '#e3cfae', 0.4], sol: ['#fff4e2', 1.6, [2.5, 6, 5]], env: 0.38, expo: 1.05, portee: 9 },
  soir: { amb: ['#8f8ed0', 0.5], sol: ['#9fb0ff', 0.5, [-3, 5, 6]], appoint: ['#ffc98a', 2.2, [0, 2.2, 3]], env: 0.06, expo: 1.0, halo: true },
  nuit: { amb: ['#6a78c8', 0.42], hemi: ['#5a6ab8', '#1b2a3a', 0.4], sol: ['#9fb4ff', 1.1, [-4, 8, 5]], env: 0.05, expo: 1.05, halo: true, portee: 14 },
  neon: { amb: ['#7a5ad0', 0.34], hemi: ['#a55eea', '#2a1f4a', 0.3], sol: ['#ff8ad8', 0.5, [3, 6, 5]], env: 0.08, expo: 1.05, halo: true },
  lave: { amb: ['#ff8a5a', 0.3], hemi: ['#5a2a2a', '#ff5a1f', 0.75], sol: ['#ffb07a', 0.9, [-5, 8, 6]], env: 0.08, expo: 1.05, halo: true, portee: 14 },
  eau: { amb: ['#5ad0e8', 0.5], hemi: ['#bff3ff', '#1f6f8f', 0.6], sol: ['#dffaff', 1.3, [1, 10, 2]], env: 0.2, expo: 1.0, portee: 14 },
  espace: { amb: ['#7a86c8', 0.3], hemi: ['#9fb0ff', '#20203a', 0.3], sol: ['#ffffff', 2.4, [8, 6, 6]], env: 0.05, expo: 1.05, halo: true, portee: 14 },
};

type Reglage = { El: React.FC<LP>; fond: [string, string]; brume?: [string, number, number]; lum: string };
const LIEUX: Record<string, Reglage> = {
  ecole: { El: Ecole, fond: ['#7fb6ee', '#dfeeff'], brume: ['#c5d8f2', 9, 34], lum: 'jour' },
  magasin: { El: Magasin, fond: ['#f1f1ee', '#f1f1ee'], lum: 'interieur' },
  bain: { El: Bain, fond: ['#f7dc8c', '#f7dc8c'], lum: 'interieur' },
  chambre: { El: Chambre, fond: ['#8cc6f2', '#8cc6f2'], lum: 'interieur' },
  cuisine: { El: Cuisine, fond: ['#1b1d2e', '#1b1d2e'], lum: 'soir' },
  jardin: { El: Jardin, fond: ['#6fb1ee', '#e3f1ff'], brume: ['#d5e6f7', 16, 60], lum: 'jour' },
};
export const LIEUX_PRETS = ['ecole', 'magasin', 'bain', 'chambre', 'cuisine', 'jardin'];
const _fin = {
};

// LE RENDU « façon Blender » des références : lumière d'ambiance qui enveloppe (environnement), coins et contacts
// qui s'assombrissent (occlusion ambiante), couleurs qui restent vives (tone mapping neutre), halo autour des flammes.
// « leger » (cloud, machine sans carte graphique) : pas d'occlusion ambiante ni d'anticrénelage multiple, le reste est identique.
const Rendu: React.FC<{ L: Lum; leger?: boolean }> = ({ L, leger }) => {
  const soir = !!L.halo;
  const { gl, scene, camera } = useThree();
  const composer = useMemo(() => {
    gl.toneMapping = THREE.NeutralToneMapping;
    const pm = new THREE.PMREMGenerator(gl);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    const d = gl.getDrawingBufferSize(new THREE.Vector2());
    const c = new EffectComposer(gl, new THREE.WebGLRenderTarget(d.x, d.y, { type: THREE.HalfFloatType, samples: leger ? 0 : 4 }));
    c.addPass(new RenderPass(scene, camera));
    const ao = new (GTAOPass as any)(scene, camera, d.x, d.y, undefined, { radius: 0.6, distanceExponent: 1.6, thickness: 0.9, scale: 1.9, samples: 16, distanceFallOff: 1, screenSpaceRadius: false } as any, { lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, radiusExponent: 1.4, rings: 2, samples: 16 } as any);
    // les étiquettes, les vitres et les ombres peintes ne comptent pas dans l'occlusion
    // (le fond de ciel non plus : three le dessine avec un carré posé au centre de la scène, qui laissait un rectangle noir)
    const base = ao.overrideVisibility.bind(ao), fin = ao.restoreVisibility.bind(ao);
    let fondGarde: any = null;
    ao.overrideVisibility = function () { base(); fondGarde = scene.background; scene.background = null; scene.traverse((o: any) => { if (o.isSprite || o.userData.sansAO) o.visible = false; }); };
    ao.restoreVisibility = function () { fin(); scene.background = fondGarde; };
    if (!leger) c.addPass(ao);
    if (soir) c.addPass(new UnrealBloomPass(new THREE.Vector2(d.x, d.y), 0.22, 0.5, 0.92));
    c.addPass(new OutputPass());
    if (leger) { const fx = new ShaderPass(FXAAShader); (fx.material as any).uniforms.resolution.value.set(1 / d.x, 1 / d.y); c.addPass(fx); }   // contours lissés à moindre coût
    return c;
  }, [gl, scene, camera, soir, leger]);
  gl.toneMappingExposure = L.expo; (scene as any).environmentIntensity = L.env;
  useFrame(() => { composer.render(); }, 1);
  return null;
};

// cam.fov = angle de vue HORIZONTAL (60 = grand-angle de téléphone) ; three attend l'angle vertical.
const focaleV = (h: number, aspect: number) => (2 * Math.atan(Math.tan((h * Math.PI) / 360) / aspect) * 180) / Math.PI;
const Camera: React.FC<{ cam: Plan3D['cam']; av: number; t: number; suivi?: Perso }> = ({ cam, av, t, suivi }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const e = av * av * (3 - 2 * av);
  const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  // sans 2e cadrage : la caméra avance doucement vers sa cible, avec un léger flottement « à la main »
  const pos = cam.pos2 ? mix(cam.pos, cam.pos2, e) : mix(cam.pos, cam.to, 0.07 * av);
  const to = cam.to2 ? mix(cam.to, cam.to2, e) : cam.to;
  // « suit » : la caméra accompagne le perso qui marche ; « secousse » : elle tremble au début du plan (un cri, un choc)
  const dx = suivi && suivi.va ? (suivi.va[0] - suivi.x) * av : 0, dz = suivi && suivi.va ? (suivi.va[1] - suivi.z) * av : 0;
  const sec = (cam.secousse || 0) * Math.max(0, 1 - av * 2.2);
  camera.position.set(pos[0] + dx + Math.sin(t * 0.9) * 0.012 + Math.sin(t * 61) * sec, pos[1] + Math.sin(t * 1.3) * 0.01 + Math.sin(t * 53) * sec, pos[2] + dz); camera.up.set(0, 1, 0); camera.lookAt(to[0] + dx, to[1], to[2] + dz);
  if (cam.roulis) camera.rotateZ((cam.roulis * Math.PI) / 180);
  const fv = focaleV(cam.fov ?? 60, camera.aspect);
  if (Math.abs(camera.fov - fv) > 0.01) { camera.fov = fv; camera.updateProjectionMatrix(); }
  return null;
};

// La police des pancartes et des compteurs doit être chargée AVANT de dessiner les textures (même rendu sur Mac et dans le cloud).
let policePrete = false;
const usePolice = () => {
  const [ok, setOk] = React.useState(policePrete);
  React.useEffect(() => {
    if (policePrete) return;
    const h = delayRender('police Roblox');
    const fin = () => { policePrete = true; setOk(true); continueRender(h); };
    new FontFace('Archivo Black', `url(${staticFile('fonts/ArchivoBlack.woff2')}) format('woff2')`, { weight: '400 900' }).load()
      .then((f) => { (document as any).fonts.add(f); fin(); }).catch(fin);
  }, []);
  return ok;
};

export const Scene3D: React.FC<{ plan: Plan3D; t: number; width: number; height: number; av?: number; decors?: Record<string, Decor>; modeles?: Record<string, Objet>; leger?: boolean }> = ({ plan, t, width, height, av = 0, decors, modeles, leger }) => {
  const pret = usePolice();
  MODELES = modeles || {};
  // le lieu : un décor de l'épisode (inventé par l'histoire), sinon un des lieux prêts
  const libre: Decor | null = typeof plan.lieu === 'object' ? plan.lieu : (decors && decors[plan.lieu]) || null;
  const R = libre ? null : LIEUX[plan.lieu as string] || LIEUX.jardin;
  const nomLum = libre ? libre.lumiere || (libre.piece ? 'interieur' : 'jour') : R!.lum;
  reglerNuit(['nuit', 'soir', 'neon', 'espace'].includes(nomLum));      // la nuit, fenêtres, vitrines et enseignes s'allument
  const L = LUMS[nomLum] || LUMS.jour;
  const dur = plan.duree ?? 1.6;
  const fig = useMemo(() => (plan.foule ? (Array.isArray(plan.foule) ? plan.foule : [plan.foule]).flatMap((F, k) => figurants(F, k)) : []), [JSON.stringify(plan.foule || null)]);
  const avatars = <>{[...plan.persos, ...fig].map((P, i) => <Avatar key={i} P={P} t={t} i={i} av={av} dur={dur} />)}</>;
  const cf = libre ? libre.ciel || (libre.piece ? [libre.piece.mur || '#f1f1ee', libre.piece.mur || '#f1f1ee'] : ['#6fb1ee', '#e3f1ff']) : R!.fond;
  const fond = ciel(cf[0], cf[1]);
  const brume = libre ? libre.brume : R!.brume;
  const po = L.portee || 9;
  if (!pret) return null;
  return (
    <ThreeCanvas width={width} height={height} camera={{ fov: focaleV(plan.cam.fov ?? 60, width / height), position: plan.cam.pos, near: 0.08, far: 160 }} shadows={{ type: THREE.PCFSoftShadowMap }}
      gl={{ antialias: true }}>
      <Camera cam={plan.cam} av={av} t={t} suivi={plan.cam.suit !== undefined ? plan.persos[plan.cam.suit] : undefined} />
      <Rendu L={L} leger={leger} />
      <primitive attach="background" object={fond} />
      {brume && <fog attach="fog" args={brume} />}
      <ambientLight intensity={L.amb[1]} color={L.amb[0]} />
      {L.hemi && <hemisphereLight args={L.hemi} />}
      {L.sol && <directionalLight position={L.sol[2]} intensity={L.sol[1]} color={L.sol[0]} castShadow={!!L.portee} shadow-mapSize={leger ? [1024, 1024] : [2048, 2048]} shadow-camera-left={-po} shadow-camera-right={po} shadow-camera-top={po} shadow-camera-bottom={-po} shadow-bias={-0.0005} />}
      {L.appoint && <pointLight position={L.appoint[2]} intensity={L.appoint[1]} distance={8} decay={1.6} color={L.appoint[0]} />}
      {libre ? <DecorLibre D={libre} t={t} /> : React.createElement(R!.El, { txt: plan.pancartes || {}, avatars })}
      {avatars}
    </ThreeCanvas>
  );
};
