// Rend l'image animée (sans son) d'un épisode « cartoon ».
//   node render.mjs <props.json> <sortie.mp4>            la vidéo entière
//   node render.mjs <props.json> <dossier> --stills 1.5,8,20   des images fixes de contrôle
import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const [propsFile, out, flag, list] = process.argv.slice(2);
const inputProps = JSON.parse(fs.readFileSync(propsFile, 'utf8'));
const serveUrl = await bundle({ entryPoint: path.join(here, 'src', 'index.tsx'), publicDir: path.join(here, 'public') });
// 22/11 : les styles en vraie 3D (Roblox, Lego) ont besoin de WebGL. Même réglage que toonpilot/render.mjs :
// 'angle' sur le Mac, rien dans le cloud (plus rapide que 'swangle'), CARTOON_GL pour forcer un mode.
const chromiumOptions = process.env.CARTOON_GL ? { gl: process.env.CARTOON_GL } : process.platform === 'darwin' ? { gl: 'angle' } : {};

// 30/11 : une carte graphique de 4 Go peut manquer de mémoire (« Target closed », puis « timeout ») : on refait alors le rendu
// avec un seul navigateur et un délai plus long, puis en dernier recours sans la carte graphique. Le 1er essai ne change pas.
// Le mode qui a marché est retenu pour les prochains rendus (cartoon/.mode-rendu) ; supprimer ce fichier pour repartir de zéro.
const normal = Math.max(2, Math.min(8, os.cpus().length - 2));
const ESSAIS_RENDU = [
  { nom: 'normal', chromiumOptions, concurrency: normal, attente: 30000 },
  // 12/12/2026 : une marche intermédiaire avant le mode à 1 navigateur (qui rendait une vidéo en 1 à 2 h sur les PC modestes)
  { nom: 'moyen', chromiumOptions, concurrency: Math.max(2, Math.floor(normal / 2)), attente: 90000 },
  { nom: 'léger', chromiumOptions: process.env.CARTOON_GL ? chromiumOptions : { gl: 'angle' }, concurrency: 1, attente: 180000 },
  { nom: 'logiciel, sans carte graphique (lent)', chromiumOptions: { gl: 'swangle' }, concurrency: 1, attente: 420000 },
];
const MODE = path.join(here, '.mode-rendu');
const PLANTAGE = /Target closed|Timeout|timeout|crash|Session closed|WebGL|context lost|Protocol error|ProtocolError|disconnected|ECONNRESET/i;
const avecEssais = async (faire) => {
  let i = 0;
  try { i = Math.min(ESSAIS_RENDU.length - 1, Math.max(0, parseInt(fs.readFileSync(MODE, 'utf8'), 10) || 0)); } catch {}
  // un mode lent retenu il y a plus de 3 jours : on retente une marche plus rapide (pilote mis à jour, mémoire libérée…)
  try { if (i > 0 && Date.now() - fs.statSync(MODE).mtimeMs > 3 * 86400000) { i -= 1; fs.utimesSync(MODE, new Date(), new Date()); } } catch {}
  for (; ; i++) {
    try {
      if (process.env.TP_SIMULE_PLANTAGE && i < Number(process.env.TP_SIMULE_PLANTAGE)) throw new Error('ProtocolError: Target closed (test)');
      const r = await faire(ESSAIS_RENDU[i]);
      try { if (i > 0) fs.writeFileSync(MODE, String(i)); else if (fs.existsSync(MODE)) fs.rmSync(MODE); } catch {}
      return r;
    } catch (e) {
      const m = String((e && e.message) || e);
      if (i + 1 >= ESSAIS_RENDU.length || !PLANTAGE.test(m)) throw e;
      console.log('Le rendu a planté (%s). Nouvel essai en mode %s…'.replace('%s', m.split('\n')[0].slice(0, 90)).replace('%s', ESSAIS_RENDU[i + 1].nom));
    }
  }
};
const composer = (e) => selectComposition({ serveUrl, id: 'Cartoon', inputProps, chromiumOptions: e.chromiumOptions, timeoutInMilliseconds: e.attente });

if (flag === '--stills') {
  fs.mkdirSync(out, { recursive: true });
  await avecEssais(async (e) => {
    const composition = await composer(e);
    for (const s of list.split(',')) {
      const t = parseFloat(s);
      const file = path.join(out, `t_${t.toFixed(2).padStart(6, '0')}.jpg`);
      await renderStill({ composition, serveUrl, inputProps, chromiumOptions: e.chromiumOptions, timeoutInMilliseconds: e.attente, output: file, frame: Math.min(composition.durationInFrames - 1, Math.round(t * composition.fps)), imageFormat: 'jpeg', jpegQuality: 85 });
      console.log(file);
    }
  });
} else {
  // Options : --range 8.8,15.8 (un passage, en secondes)   --scale 2 (rendu en 4K)
  const args = process.argv.slice(4);
  const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
  const range = opt('--range');
  const scale = parseFloat(opt('--scale') || '1');
  await avecEssais(async (e) => {
    const composition = await composer(e);
    const frameRange = range ? range.split(',').map((s, i) => Math.min(composition.durationInFrames - 1, Math.round(parseFloat(s) * composition.fps) - i)) : undefined;
    let last = -1;
    await renderMedia({
      composition, serveUrl, inputProps, chromiumOptions: e.chromiumOptions, timeoutInMilliseconds: e.attente, codec: 'h264', outputLocation: out, crf: 16, muted: true, frameRange, scale,
      concurrency: e.concurrency,
      onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== last) { last = p; console.log(`rendu ${p * 10} %`); } },
    });
  });
  console.log('ok ' + out);
}
