import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Char, LOOKS, Face } from './Char';
import { ensureWebFonts } from './Fonts';

// Photo de profil de la chaîne : le héros des vidéos, en gros plan. Tout tient dans le cercle de recadrage.
export const Logo: React.FC<{ face?: Face; bg?: string; bg2?: string; badge?: boolean; webfonts?: boolean }> = ({ face = 'shock', bg = '#ffcf3a', bg2 = '#f58a1f', badge = true, webfonts }) => (ensureWebFonts(webfonts),
  <AbsoluteFill>
    <svg width={1024} height={1024} viewBox="0 0 1024 1024">
      <defs>
        <radialGradient id="g" cx="50%" cy="42%" r="70%"><stop offset="0" stopColor={bg} /><stop offset="1" stopColor={bg2} /></radialGradient>
        <clipPath id="c"><rect width={1024} height={1024} /></clipPath>
      </defs>
      <rect width={1024} height={1024} fill="url(#g)" />
      <g clipPath="url(#c)" opacity={0.16}>
        {Array.from({ length: 12 }).map((_, i) => <path key={i} d="M512 480 L440 -900 L584 -900 Z" fill="#fff" transform={`rotate(${i * 30} 512 480)`} />)}
      </g>
      <Char x={512} y={2110} scale={3.3} look={LOOKS.hero} face={face} t={0.4} />
      {badge && (
        <g transform="translate(748 770) rotate(-8)">
          <rect x={-150} y={-78} width={300} height={156} rx={40} fill="#e02b20" stroke="#2b2118" strokeWidth={12} />
          <text x={0} y={42} textAnchor="middle" fontSize={124} fontFamily="Arial Black, 'Archivo Black', Arial, sans-serif" fontWeight={900} fill="#fff">24H</text>
        </g>
      )}
    </svg>
  </AbsoluteFill>
);
