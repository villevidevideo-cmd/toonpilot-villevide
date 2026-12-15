// Hors du Mac (serveur Linux), Arial Black et Georgia n'existent pas : on charge deux polices
// libres très proches, rangées dans cartoon/public/fonts (aucun accès internet nécessaire).
// Sur le Mac, rien n'est chargé et le rendu ne change pas.
import { continueRender, delayRender, staticFile } from 'remotion';

let done = false;
export const ensureWebFonts = (on?: boolean) => {
  if (!on || done || typeof document === 'undefined') return;
  done = true;
  const fonts: [string, string, string][] = [
    ['Archivo Black', 'fonts/ArchivoBlack.woff2', '400 900'],
    ['Playfair Display', 'fonts/PlayfairDisplay.woff2', '400 900'],
  ];
  for (const [family, file, weight] of fonts) {
    const handle = delayRender('police ' + family);
    const face = new FontFace(family, `url(${staticFile(file)}) format('woff2')`, { weight });
    face.load().then((f) => { (document as any).fonts.add(f); continueRender(handle); })
      .catch(() => continueRender(handle));
  }
};
