import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import fs from 'node:fs'; import path from 'node:path';
const [propsFile, outDir, ...ts] = process.argv.slice(2);
const inputProps = JSON.parse(fs.readFileSync(propsFile, 'utf8'));
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.tsx'), publicDir: path.resolve('public') });
const composition = await selectComposition({ serveUrl, id: 'Recit', inputProps });
fs.mkdirSync(outDir, { recursive: true });
for (const s of ts) { const f = Math.round(parseFloat(s) * 30); const o = path.join(outDir, `r_${s}.jpg`); await renderStill({ composition, serveUrl, inputProps, output: o, frame: Math.min(f, composition.durationInFrames - 1), imageFormat: 'jpeg', jpegQuality: 88 }); console.log(o); }
