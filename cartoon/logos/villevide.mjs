// node cartoon/logos/villevide.mjs <sortie.png> ['{"nuit":true,"cropY":520,"zoom":1}']
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const inputProps = JSON.parse(process.argv[3] || '{}');
const serveUrl = await bundle({ entryPoint: path.join(here, 'villevide.tsx'), publicDir: path.join(here, '..', 'public') });
const composition = await selectComposition({ serveUrl, id: 'LogoVillevide', inputProps });
await renderStill({ composition, serveUrl, inputProps, output: process.argv[2], imageFormat: 'png' });
console.log('ok');
