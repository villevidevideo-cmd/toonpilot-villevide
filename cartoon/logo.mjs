// node logo.mjs <sortie.png> ['{"face":"shock"}']   photo de profil de la chaîne
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const inputProps = JSON.parse(process.argv[3] || '{}');
const serveUrl = await bundle({ entryPoint: path.join(here, 'src', 'index.tsx'), publicDir: path.join(here, 'public') });
const composition = await selectComposition({ serveUrl, id: 'Logo', inputProps });
await renderStill({ composition, serveUrl, inputProps, output: process.argv[2], imageFormat: 'png' });
console.log('ok');
