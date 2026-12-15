// Banc d'essai du moteur Roblox : les plans d'un fichier montés à la suite, animés, avec leurs sous-titres (sans son).
//   node film.mjs <plans.json> <sortie.mp4>
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
// --flou : rendu à 60 images/s, à mélanger ensuite 3 par 3 (flou de mouvement + vitesse x1,5) :
//   ffmpeg -i sortie.mp4 -vf "tmix=frames=3,select='not(mod(n-2\,3))',setpts=N/(30*TB)" -r 30 final.mp4
const [fichier, out, option] = process.argv.slice(2);
const lu = JSON.parse(fs.readFileSync(fichier, 'utf8'));
// le fichier est une liste de plans, ou { decors: { nom: fiche du décor }, modeles: { nom: objet sur mesure }, plans: [...] }
const inputProps = Array.isArray(lu) ? { plans: lu, decors: {}, modeles: {} } : { plans: lu.plans, decors: lu.decors || {}, modeles: lu.modeles || {} };
if (option === '--flou') inputProps.fps = 60;
if (option === '--leger' || process.env.CARTOON_LEGER) inputProps.leger = true;   // qualité allégée (machine sans carte graphique)
const serveUrl = await bundle({ entryPoint: path.join(here, 'src', 'index.tsx'), publicDir: path.join(here, 'public') });
const chromiumOptions = process.env.CARTOON_GL ? { gl: process.env.CARTOON_GL } : process.platform === 'darwin' ? { gl: 'angle' } : {};
const composition = await selectComposition({ serveUrl, id: 'Film', inputProps, chromiumOptions });
let dernier = -1;
await renderMedia({ composition, serveUrl, inputProps, chromiumOptions, codec: 'h264', outputLocation: out, crf: 17, muted: true,
  concurrency: Math.max(2, Math.min(6, os.cpus().length - 2)),
  onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== dernier) { dernier = p; console.log(`rendu ${p * 10} %`); } } });
console.log('ok ' + out);
