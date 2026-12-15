// Photo de profil de la chaîne VilleVide (style Cartoon 2D « recit »).
// Rendu : node cartoon/logos/villevide.mjs logo.png
import React from 'react';
import { registerRoot, Composition, AbsoluteFill } from 'remotion';
import { PlanRecit, PlanR } from '../src/Recit2D';

const POLICE = "'Oswald','Avenir Next Condensed','DIN Condensed','Impact',sans-serif";
const S = 1024;

type P = { nuit?: boolean; cropY?: number; zoom?: number; rond?: boolean };

const scene = (nuit: boolean): PlanR => ({
  lieu: nuit ? 'rue-nuit' : 'rue',
  dur: 2,
  persos: [
    { look: 'heros', u: 0.5, d: 0.1, vue: 'dos' },
    { look: 'zombie', u: 0.3, d: 0.27, pose: 'marche', vue: 'face' },
    { look: 'zombie3', u: 0.72, d: 0.31, pose: 'marche', vue: 'face' },
    { look: 'zombie2', u: 0.42, d: 0.45, pose: 'marche', vue: 'face' },
    { look: 'zombie4', u: 0.6, d: 0.52, pose: 'marche', vue: 'face' },
    { look: 'zombie', u: 0.52, d: 0.7, pose: 'marche', vue: 'face' },
  ],
});

const Logo: React.FC<P> = ({ nuit = true, cropY = 520, zoom = 1, rond = false }) => {
  const k = (S / 1080) * zoom;
  const dx = (S - 1080 * k) / 2;
  return (
    <AbsoluteFill style={{ background: '#1c1512', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: dx, top: -cropY * k, width: 1080, height: 1920, transform: `scale(${k})`, transformOrigin: '0 0' }}>
        <PlanRecit plan={scene(nuit)} t={0.6} />
      </div>
      <svg width={S} height={S} viewBox={`0 0 ${S} ${S}`} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <linearGradient id="ombreHaut" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="rgba(12,9,8,0.55)" /><stop offset="1" stopColor="rgba(12,9,8,0)" />
          </linearGradient>
        </defs>
        <rect x={0} y={0} width={S} height={420} fill="url(#ombreHaut)" />
        <text x={S / 2} y={296} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={178}
          stroke="#120d0b" strokeWidth={26} strokeLinejoin="round" style={{ paintOrder: 'stroke', letterSpacing: -2 } as any}>
          <tspan fill="#fbf7f0">VILLE</tspan><tspan fill="#e8322c">VIDE</tspan>
        </text>
        <g transform={`translate(${S / 2} 356)`}>
          <rect x={-200} y={-40} width={400} height={68} rx={34} fill="#f6c945" stroke="#120d0b" strokeWidth={7} />
          <text x={0} y={14} textAnchor="middle" fontFamily={POLICE} fontWeight={700} fontSize={44} fill="#120d0b" style={{ letterSpacing: 1 } as any}>TU CHOISIS · 1 2 3</text>
        </g>
        {rond && <path d={`M0 0H${S}V${S}H0Z M${S / 2} 0 A${S / 2} ${S / 2} 0 1 0 ${S / 2} ${S} A${S / 2} ${S / 2} 0 1 0 ${S / 2} 0Z`} fill="#ffffff" fillRule="evenodd" />}
      </svg>
    </AbsoluteFill>
  );
};

const Root: React.FC = () => (
  <Composition id="LogoVillevide" component={Logo as React.FC<any>} width={S} height={S} fps={30} durationInFrames={1} defaultProps={{}} />
);
registerRoot(Root);
