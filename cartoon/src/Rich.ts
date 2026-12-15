import React from 'react';

// Rendu « riche » (activé avec le rendu ciné) : ombres, reflets, matières et lumières sur les
// mêmes dessins. Les composants lisent ce contexte ; en rendu plat, rien ne change.
export const RichCtx = React.createContext(false);
export const useRich = () => React.useContext(RichCtx);

// Assombrit ou éclaircit une couleur hexadécimale (k < 0 : plus sombre).
export const shade = (hex: string, k: number): string => {
  const m = hex.replace('#', '');
  if (m.length !== 6) return hex;
  const c = [0, 2, 4].map((i) => parseInt(m.slice(i, i + 2), 16));
  const out = c.map((v) => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k));
  return '#' + out.map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('');
};
