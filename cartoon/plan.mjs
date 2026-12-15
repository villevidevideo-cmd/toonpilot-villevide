// Banc d'essai du moteur Roblox : rend une image par plan décrit dans un fichier.
//   node plan.mjs <plans.json> <dossier> [numéros séparés par des virgules]
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const [fichier, out, liste] = process.argv.slice(2);
const lu = JSON.parse(fs.readFileSync(fichier, 'utf8'));
// le fichier est une liste de plans, ou { decors: { nom: fiche du décor }, modeles: { nom: objet sur mesure }, plans: [...] }
const inputProps = Array.isArray(lu) ? { plans: lu, decors: {}, modeles: {} } : { plans: lu.plans, decors: lu.decors || {}, modeles: lu.modeles || {} };
const serveUrl = await bundle({ entryPoint: path.join(here, 'src', 'index.tsx'), publicDir: path.join(here, 'public') });
const chromiumOptions = process.env.CARTOON_GL ? { gl: process.env.CARTOON_GL } : process.platform === 'darwin' ? { gl: 'angle' } : {};
const composition = await selectComposition({ serveUrl, id: 'Banc', inputProps, chromiumOptions });
fs.mkdirSync(out, { recursive: true });
const lesquels = liste ? liste.split(',').map(Number) : inputProps.plans.map((_, i) => i);
for (const i of lesquels) {
  const file = path.join(out, `plan-${i + 1}.jpg`);
  await renderStill({ composition, serveUrl, inputProps, chromiumOptions, output: file, frame: i, imageFormat: 'jpeg', jpegQuality: 90 });
  console.log(file);
}
