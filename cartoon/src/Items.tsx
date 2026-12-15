import React from 'react';

// Objets posés dans une scène. Origine = centre de l'objet, taille ~200 px à l'échelle 1.
const INK = '#2b2118';
const S = { stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

export const Item: React.FC<{ type: string; t: number; text?: string }> = ({ type, t, text }) => {
  switch (type) {
    // 24/11/2026 (Shorts Roblox) : étiquette de prix verte, « POUF ! » de BD, compteur « 38|+1 »
    case 'price': {
      const s = text || '$20', w = Math.max(220, s.length * 62 + 70);
      return <g><rect x={-w / 2} y={-62} width={w} height={124} rx={34} fill="#0f6b34" /><rect x={-w / 2 + 7} y={-55} width={w - 14} height={110} rx={28} fill="#22b35a" />
        <text x={0} y={30} textAnchor="middle" fontSize={92} fontFamily="Poppins, 'Arial Black', sans-serif" fontWeight={900} fill="#fff" stroke="#0f6b34" strokeWidth={6} paintOrder="stroke">{s}</text></g>;
    }
    case 'pouf': {
      const s = text || 'POUF !', k = Math.min(1, t * 3 % 10);
      return <g>{[[-120, 20, 90], [-40, -50, 105], [70, -40, 95], [130, 30, 80], [10, 50, 110], [-150, -40, 60]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r * (0.9 + 0.1 * k)} fill="#ffffff" stroke="#d9dde6" strokeWidth={6} />)}
        <text x={0} y={36} textAnchor="middle" fontSize={124} fontFamily="Poppins, 'Arial Black', sans-serif" fontWeight={900} fill="#fff" stroke="#16161c" strokeWidth={18} paintOrder="stroke" transform="rotate(-8)">{s}</text></g>;
    }
    case 'counter': {
      const [m, p] = (text || '38|+1').split('|');
      return <g><text x={p ? -30 : 0} y={40} textAnchor="middle" fontSize={130} fontFamily="Poppins, 'Arial Black', sans-serif" fontWeight={900} fill="#fff" stroke="#16161c" strokeWidth={20} paintOrder="stroke">{m}</text>
        {p && <text x={m.length * 40 + 30} y={-20} textAnchor="middle" fontSize={72} fontFamily="Poppins, 'Arial Black', sans-serif" fontWeight={900} fill="#ff3b30" stroke="#16161c" strokeWidth={12} paintOrder="stroke">{p}</text>}</g>;
    }
    case 'cross':
      return <g><path d="M-90 -90 L90 90 M90 -90 L-90 90" stroke="#fff" strokeWidth={54} strokeLinecap="round" /><path d="M-90 -90 L90 90 M90 -90 L-90 90" stroke="#e02b20" strokeWidth={36} strokeLinecap="round" /></g>;
    case 'question':
      return <text x={0} y={70} textAnchor="middle" fontSize={230} fontFamily="Arial Black, 'Archivo Black', sans-serif" fontWeight={900} fill="#ffd23f" stroke={INK} strokeWidth={8}>?</text>;
    case 'toothbrush':
      return <g transform="rotate(-18)"><rect x={-150} y={-14} width={230} height={28} rx={14} fill="#3f8ae0" {...S} /><rect x={66} y={-18} width={90} height={36} rx={10} fill="#3f8ae0" {...S} />{[76, 92, 108, 124, 140].map((x) => <rect key={x} x={x} y={-52} width={10} height={36} fill="#fff" stroke={INK} strokeWidth={3} />)}</g>;
    case 'coffee':
      return <g><path d="M-70 -50 L70 -50 L56 70 L-56 70 Z" fill="#fff" {...S} /><path d="M70 -24 q56 6 46 50 q-10 30 -52 26" fill="none" {...S} strokeWidth={14} /><ellipse cx={0} cy={-50} rx={70} ry={16} fill="#5a3320" {...S} />{[-26, 10].map((x, i) => { const k = (t * 0.7 + i * 0.5) % 1; return <path key={x} d={`M${x} ${-80 - k * 70} q14 -18 0 -36 q-14 -18 0 -36`} stroke="#fff" strokeWidth={8} fill="none" opacity={0.8 * (1 - k)} />; })}</g>;
    case 'chocolate':
      return <g transform="rotate(-10)"><rect x={-90} y={-60} width={180} height={120} rx={10} fill="#5a3320" {...S} />{[-30, 30].map((x) => <path key={x} d={`M${x} -60 L${x} 60`} stroke={INK} strokeWidth={4} />)}<path d="M-90 0 L90 0" stroke={INK} strokeWidth={4} /><path d="M-90 -60 L-20 -60 L-90 10 Z" fill="#c9c9d2" {...S} /></g>;
    case 'tomato':
      return <g><circle r={78} fill="#e23b2e" {...S} /><path d="M0 -70 l-34 -14 l22 26 l-34 8 l40 8 l6 30 l12 -30 l38 -4 l-30 -14 l20 -28 Z" fill="#4f9a3a" {...S} strokeWidth={4} /><ellipse cx={-30} cy={-24} rx={16} ry={26} fill="#fff" opacity={0.35} /></g>;
    case 'bread':
      return <g><path d="M-110 30 Q-120 -60 0 -66 Q120 -60 110 30 Q0 60 -110 30 Z" fill="#c98a4b" {...S} />{[-56, -4, 48].map((x) => <path key={x} d={`M${x} -48 l22 60`} stroke="#8a5a2b" strokeWidth={8} strokeLinecap="round" />)}</g>;
    case 'cheese':
      return <g><path d="M-90 40 L90 40 L90 -10 L-60 -60 Z" fill="#f2c94c" {...S} /><circle cx={20} cy={8} r={14} fill="#d9a62b" /><circle cx={-30} cy={-10} r={10} fill="#d9a62b" /><circle cx={60} cy={20} r={8} fill="#d9a62b" /></g>;
    case 'olives':
      return <g>{[[-50, 10], [0, -20], [50, 14], [-10, 34]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx={30} ry={24} fill={i % 2 ? '#3d3a2a' : '#6b8e3a'} {...S} strokeWidth={4} /><circle cx={x + 10} cy={y - 6} r={6} fill="#fff" opacity={0.4} /></g>)}</g>;
    case 'amphora':
      return <g><path d="M-36 -110 L36 -110 L30 -70 Q96 -20 60 70 Q40 120 0 130 Q-40 120 -60 70 Q-96 -20 -30 -70 Z" fill="#c9713f" {...S} /><path d="M-34 -84 q-56 10 -40 66 M34 -84 q56 10 40 66" fill="none" {...S} strokeWidth={12} /><ellipse cx={0} cy={-110} rx={36} ry={10} fill="#e6d24a" {...S} /><path d="M-40 10 Q0 30 40 10" stroke={INK} strokeWidth={4} fill="none" /></g>;
    case 'sponge':
      return <g transform="rotate(24)"><rect x={-12} y={-170} width={24} height={300} rx={10} fill="#8a5a2b" {...S} /><path d="M-60 -180 q-10 -50 30 -60 q30 -24 60 0 q40 6 34 50 q10 40 -40 46 q-40 26 -70 -6 q-24 -6 -14 -30 Z" fill="#e8c95a" {...S} />{[[-20, -200], [20, -170], [-6, -230], [34, -214]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={7} fill="#b89a2f" />)}</g>;
    case 'coin':
      return <g><circle r={78} fill="#e8b93a" {...S} /><circle r={60} fill="none" stroke={INK} strokeWidth={4} /><text x={0} y={26} textAnchor="middle" fontSize={78} fontFamily="Georgia, 'Playfair Display', serif" fontWeight={700} fill={INK}>X</text></g>;
    case 'flame':
      return <g transform={`scale(${1 + Math.sin(t * 14) * 0.05})`}><path d="M0 -130 Q70 -40 56 40 Q46 110 0 120 Q-46 110 -56 40 Q-70 -20 -20 -60 Q-10 -20 10 -30 Q-10 -80 0 -130 Z" fill="#f2671f" {...S} /><path d="M0 -20 Q34 30 24 70 Q14 104 0 106 Q-22 98 -24 66 Q-26 30 0 -20 Z" fill="#ffd23f" /></g>;
    case 'drop':
      return <g><path d="M0 -100 Q70 10 56 50 Q40 104 0 104 Q-40 104 -56 50 Q-70 10 0 -100 Z" fill="#5ab4f0" {...S} /><ellipse cx={-20} cy={30} rx={12} ry={22} fill="#fff" opacity={0.5} /></g>;
    case 'splash':
      return <g><path d="M-30 -260 L30 -260 L60 -40 L-60 -40 Z" fill="#c8b24a" opacity={0.85} />{[-80, -30, 30, 80].map((x, i) => <ellipse key={x} cx={x} cy={10 + (i % 2) * 20} rx={34} ry={18} fill="#c8b24a" {...S} strokeWidth={4} />)}{[-110, 110].map((x) => <circle key={x} cx={x} cy={-30} r={12} fill="#c8b24a" />)}</g>;
    case 'pot':
      return <g transform="rotate(150)"><path d="M-60 -50 L60 -50 L46 60 L-46 60 Z" fill="#b0876a" {...S} /><ellipse cx={0} cy={-50} rx={60} ry={14} fill="#7b5a3c" {...S} /><path d="M60 -20 q40 4 30 40" fill="none" {...S} strokeWidth={12} /></g>;
    case 'soap':
      return <g><rect x={-80} y={-46} width={160} height={92} rx={26} fill="#f6b8d0" {...S} />{[[-96, -70, 22], [70, -80, 16], [100, -30, 12]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.8} stroke={INK} strokeWidth={3} />)}</g>;
    case 'oil':
      return <g><path d="M-18 -120 L18 -120 L18 -70 Q70 -30 60 50 Q50 110 0 114 Q-50 110 -60 50 Q-70 -30 -18 -70 Z" fill="#9bbf5a" {...S} /><rect x={-26} y={-136} width={52} height={22} rx={6} fill="#8a5a2b" {...S} /><ellipse cx={-22} cy={20} rx={10} ry={30} fill="#fff" opacity={0.4} /></g>;
    case 'strigil':
      return <g transform="rotate(-30)"><rect x={-16} y={10} width={32} height={150} rx={12} fill="#8a5a2b" {...S} /><path d="M-16 14 Q-30 -120 60 -150 Q90 -150 96 -130 Q20 -100 16 14 Z" fill="#c9c9d2" {...S} /></g>;
    case 'skull':
      return <g><path d="M-80 -20 Q-84 -110 0 -112 Q84 -110 80 -20 Q80 20 50 34 L50 70 L-50 70 L-50 34 Q-80 20 -80 -20 Z" fill="#f4f1ea" {...S} /><circle cx={-34} cy={-24} r={24} fill={INK} /><circle cx={34} cy={-24} r={24} fill={INK} /><path d="M0 4 l-12 24 l24 0 Z" fill={INK} />{[-24, 0, 24].map((x) => <path key={x} d={`M${x} 44 L${x} 70`} stroke={INK} strokeWidth={4} />)}</g>;
    case 'bandage':
      return <g transform="rotate(-20)"><rect x={-110} y={-36} width={220} height={72} rx={36} fill="#f1cfa6" {...S} /><rect x={-40} y={-36} width={80} height={72} fill="#fbe9cf" {...S} /><circle cx={-6} cy={-4} r={14} fill="#c92b2b" /></g>;
    case 'lamp':
      return <g><path d="M-90 20 Q-80 -30 0 -34 Q70 -30 110 0 L130 10 L110 24 Q60 60 0 60 Q-70 60 -90 20 Z" fill="#c9713f" {...S} /><path d="M-90 10 q-40 -30 -10 -50" fill="none" {...S} strokeWidth={12} /><g transform={`translate(124 -24) scale(${0.4 + Math.sin(t * 16) * 0.03})`}><path d="M0 -130 Q70 -40 56 40 Q46 110 0 120 Q-46 110 -56 40 Q-70 -20 0 -130 Z" fill="#ffb02e" stroke={INK} strokeWidth={8} /></g></g>;
    case 'cart':
      return <g><rect x={-170} y={-110} width={300} height={110} fill="#8a5a2b" {...S} />{[-110, -50, 10, 70].map((x) => <path key={x} d={`M${x} -110 L${x} 0`} stroke={INK} strokeWidth={4} />)}<path d="M130 -40 L250 -70" {...S} strokeWidth={12} /><ellipse cx={-30} cy={-130} rx={110} ry={40} fill="#c9a25a" {...S} />{[-110, 70].map((x) => <g key={x} transform={`translate(${x} 20) rotate(${t * 260})`}><circle r={62} fill="#6b4a2f" {...S} /><circle r={14} fill={INK} />{[0, 45, 90, 135].map((a) => <path key={a} d="M-58 0 L58 0" transform={`rotate(${a})`} stroke={INK} strokeWidth={5} />)}</g>)}</g>;
    case 'zzz':
      return <g fill="#fff" fontFamily="Arial Black, 'Archivo Black', sans-serif" fontWeight={900} stroke={INK} strokeWidth={5}><text x={-70} y={60} fontSize={90}>Z</text><text x={0} y={0} fontSize={120}>Z</text><text x={90} y={-80} fontSize={150}>Z</text></g>;
    case 'phone':
      return <g><rect x={-80} y={-150} width={160} height={300} rx={26} fill="#23262f" {...S} /><rect x={-66} y={-124} width={132} height={236} rx={8} fill="#dff1ff" /><circle cx={0} cy={130} r={9} fill="#555" />{text ? <g><rect x={-56} y={-90} width={112} height={56} rx={18} fill="#34c759" /><text x={0} y={-52} textAnchor="middle" fontSize={34} fontFamily="Arial Black, 'Archivo Black', sans-serif" fontWeight={900} fill="#fff">{text}</text></g> : <g><rect x={-54} y={-100} width={84} height={34} rx={14} fill="#c9ced8" /><rect x={-30} y={-52} width={84} height={34} rx={14} fill="#3f8ae0" /><rect x={-54} y={-4} width={64} height={34} rx={14} fill="#c9ced8" /></g>}</g>;
    case 'heart':
      return <g transform={`scale(${1 + Math.sin(t * 6) * 0.05})`}><path d="M0 90 C-150 -10 -110 -120 -50 -110 C-20 -106 0 -80 0 -60 C0 -80 20 -106 50 -110 C110 -120 150 -10 0 90 Z" fill="#e8314a" {...S} /><ellipse cx={-52} cy={-56} rx={14} ry={22} fill="#fff" opacity={0.45} /></g>;
    case 'brokenheart':
      return <g><g transform="translate(-14 0) rotate(-10)"><path d="M0 90 C-150 -10 -110 -120 -50 -110 C-20 -106 0 -80 0 -60 L-24 -20 L10 10 L-16 44 Z" fill="#e8314a" {...S} /></g><g transform="translate(14 0) rotate(10)"><path d="M0 90 C150 -10 110 -120 50 -110 C20 -106 0 -80 0 -60 L-24 -20 L10 10 L-16 44 Z" fill="#c4233a" {...S} /></g></g>;
    case 'brain':
      return <g><path d="M-20 -100 Q-90 -110 -100 -50 Q-140 -20 -110 30 Q-110 80 -50 86 Q-10 110 30 86 Q90 90 104 40 Q140 0 104 -44 Q96 -104 30 -100 Q4 -122 -20 -100 Z" fill="#f29bb5" {...S} /><path d="M0 -104 Q-14 -40 6 0 Q20 40 0 92 M-70 -50 Q-40 -30 -50 10 M-90 30 Q-50 20 -30 50 M60 -60 Q40 -20 70 0 M90 40 Q50 30 40 60" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />{[0, 1, 2].map((i) => <path key={i} d="M0 -150 l14 -40 l-26 6 l12 -40" transform={`rotate(${-40 + i * 40})`} stroke="#ffd23f" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(t * 12 + i * 2)} />)}</g>;
    case 'calendar':
      return <g><rect x={-110} y={-110} width={220} height={230} rx={18} fill="#fff" {...S} /><path d="M-110 -50 L-110 -92 Q-110 -110 -92 -110 L92 -110 Q110 -110 110 -92 L110 -50 Z" fill="#e02b20" {...S} />{[-56, 56].map((x) => <rect key={x} x={x - 9} y={-134} width={18} height={46} rx={8} fill="#555" stroke={INK} strokeWidth={4} />)}<text x={0} y={(text || '30').length > 2 ? 70 : 84} textAnchor="middle" fontSize={(text || '30').length > 2 ? Math.round(250 / (text || '30').length) : 130} fontFamily="Arial Black, 'Archivo Black', sans-serif" fontWeight={900} fill={INK}>{text || '30'}</text></g>;
    case 'dumbbell':
      return <g transform="rotate(-18)"><rect x={-80} y={-12} width={160} height={24} rx={8} fill="#8a8a93" {...S} />{[-1, 1].map((d) => <g key={d}><rect x={d * 96 - 22} y={-62} width={44} height={124} rx={12} fill="#33415c" {...S} /><rect x={d * 138 - 16} y={-44} width={32} height={88} rx={10} fill="#33415c" {...S} /></g>)}</g>;
    case 'check':
      return <g><circle r={96} fill="#34c759" {...S} /><path d="M-46 4 L-12 40 L50 -36" stroke="#fff" strokeWidth={26} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>;
    case 'sun':
      return <g><g transform={`rotate(${t * 20})`}>{Array.from({ length: 12 }).map((_, i) => <path key={i} d="M0 -124 L-16 -168 L16 -168 Z" transform={`rotate(${i * 30})`} fill="#ffb02e" stroke={INK} strokeWidth={4} strokeLinejoin="round" />)}</g><circle r={110} fill="#ffd23f" {...S} /><circle cx={-36} cy={-36} r={30} fill="#fff" opacity={0.35} /></g>;
    case 'redgiant':
      return <g><circle r={150} fill="#ff7a1a" opacity={0.35} /><circle r={118} fill="#e23b2e" {...S} /><path d="M-70 -30 q30 -30 60 0 q30 30 60 0 M-60 40 q30 -24 60 0 q24 20 50 0" stroke="#ff9a3a" strokeWidth={9} fill="none" strokeLinecap="round" /></g>;
    case 'boom':
      return <g transform={`scale(${1 + Math.sin(t * 18) * 0.04})`}><path d="M0 -190 L44 -86 L150 -130 L104 -30 L200 20 L100 56 L130 164 L30 106 L-20 200 L-56 96 L-166 130 L-110 34 L-200 -30 L-96 -60 L-120 -160 L-30 -96 Z" fill="#ff7a1a" {...S} /><path d="M0 -110 L26 -50 L90 -76 L62 -16 L118 14 L58 34 L76 98 L18 62 L-12 118 L-34 56 L-98 76 L-66 20 L-118 -18 L-56 -36 L-70 -94 L-18 -56 Z" fill="#ffd23f" /><circle r={34} fill="#fff" /></g>;
    case 'earth':
      return <g><circle r={100} fill="#3f8ae0" {...S} /><path d="M-70 -50 Q-30 -90 10 -64 Q30 -30 -6 -14 Q-20 30 -56 20 Q-90 0 -70 -50 Z M30 10 Q70 -6 84 30 Q70 76 34 70 Q10 44 30 10 Z" fill="#58a646" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><ellipse cx={-36} cy={-56} rx={20} ry={12} fill="#fff" opacity={0.4} /></g>;
    case 'earthburnt':
      return <g><circle r={118} fill="#ff6a1a" opacity={0.3} /><circle r={100} fill="#7a4028" stroke="#ff8a2a" strokeWidth={7} /><path d="M-70 -30 L-20 -10 L-40 40 L10 30 L40 70 M20 -80 L10 -30 L60 -10 L50 30" stroke="#ff6a1a" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />{[0, 1].map((i) => { const k = (t * 0.5 + i * 0.5) % 1; return <ellipse key={i} cx={-30 + i * 60} cy={-110 - k * 120} rx={30 + k * 30} ry={20 + k * 16} fill="#777" opacity={0.5 * (1 - k)} />; })}</g>;
    case 'moon':
      return <g><circle r={90} fill="#f4efd8" {...S} /><circle cx={-30} cy={-24} r={18} fill="#dcd6bd" /><circle cx={30} cy={30} r={24} fill="#dcd6bd" /><circle cx={34} cy={-44} r={10} fill="#dcd6bd" /></g>;
    case 'moonbright':
      return <g><circle r={260 + Math.sin(t * 10) * 14} fill="#fff" opacity={0.18} /><circle r={170} fill="#fff" opacity={0.35} />{Array.from({ length: 12 }).map((_, i) => <path key={i} d="M0 -110 L-12 -230 L12 -230 Z" transform={`rotate(${i * 30 + t * 14})`} fill="#fff" opacity={0.7} />)}<circle r={96} fill="#fff" stroke="#ffe27a" strokeWidth={8} /></g>;
    case 'label': {
      const w = Math.max(200, (text || '').length * 62 + 90);
      return <g><rect x={-w / 2} y={-70} width={w} height={140} rx={34} fill="#1b1f33" stroke="#fff" strokeWidth={8} /><text x={0} y={34} textAnchor="middle" fontSize={100} fontFamily="Arial Black, 'Archivo Black', sans-serif" fontWeight={900} fill="#ffd23f">{text}</text></g>;
    }
    case 'wave':
      return <g>{[0, 1, 2].map((i) => { const k = (t * 0.6 + i / 3) % 1; return <circle key={i} r={60 + k * 420} fill="none" stroke="#ffb02e" strokeWidth={22 * (1 - k) + 4} opacity={1 - k} />; })}</g>;
    case 'ray':
      return <g><path d="M-60 0 L60 0" stroke="#fff3b0" strokeWidth={28} strokeLinecap="round" /><path d="M10 -44 L70 0 L10 44" stroke="#fff3b0" strokeWidth={28} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>;
    case 'bubble': {
      const w = Math.max(220, (text || '').length * 30 + 80);
      return <g><rect x={-w / 2} y={-60} width={w} height={120} rx={50} fill="#fff" {...S} /><path d="M-30 56 L-60 110 L20 58 Z" fill="#fff" {...S} /><rect x={-34} y={50} width={60} height={12} fill="#fff" /><text x={0} y={18} textAnchor="middle" fontSize={50} fontFamily="Arial Black, 'Archivo Black', sans-serif" fontWeight={900} fill={INK}>{text}</text></g>;
    }
    case 'clock':
      return <g><circle r={100} fill="#fff" {...S} strokeWidth={8} /><circle r={84} fill="none" stroke="#e02b20" strokeWidth={6} />{Array.from({ length: 12 }).map((_, i) => <path key={i} d="M0 -78 L0 -64" transform={`rotate(${i * 30})`} stroke={INK} strokeWidth={6} strokeLinecap="round" />)}<path d="M0 0 L0 -46" transform={`rotate(${t * 40})`} stroke={INK} strokeWidth={10} strokeLinecap="round" /><path d="M0 0 L0 -66" transform={`rotate(${t * 480})`} stroke={INK} strokeWidth={6} strokeLinecap="round" /><circle r={9} fill="#e02b20" /></g>;
    case 'beer':
      return <g><path d="M-62 -70 L62 -70 L52 100 L-52 100 Z" fill="#f2b632" {...S} /><path d="M62 -36 q64 4 56 60 q-8 44 -62 40" fill="none" {...S} strokeWidth={16} /><path d="M-74 -70 q-6 -40 30 -40 q14 -30 46 -14 q40 -16 52 20 q24 6 18 34 Z" fill="#fff" {...S} />{[-26, 4, 30].map((x, i) => <circle key={x} cx={x} cy={40 - ((t * 60 + i * 40) % 90)} r={7} fill="#fff" opacity={0.7} />)}</g>;
    case 'dog':
      return <g><path d="M92 40 q70 -10 60 -90" fill="none" stroke="#c98f52" strokeWidth={22} strokeLinecap="round" /><path d="M92 40 q70 -10 60 -90" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" opacity={0} /><path d="M-50 -20 Q-70 110 -40 120 L100 120 Q130 60 80 -10 Q20 -50 -50 -20 Z" fill="#c98f52" {...S} /><rect x={-58} y={30} width={34} height={96} rx={14} fill="#c98f52" {...S} /><rect x={-10} y={40} width={34} height={86} rx={14} fill="#c98f52" {...S} /><circle cx={-50} cy={-80} r={66} fill="#d9a56a" {...S} /><path d="M-98 -70 L-170 -84 Q-176 -60 -150 -52 L-150 -30 Q-130 -8 -92 -30 Z" fill="#d9a56a" {...S} /><path d="M-150 -52 L-108 -50 L-150 -30 Z" fill="#7a2b2b" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><circle cx={-168} cy={-80} r={11} fill={INK} /><path d="M-78 -100 q14 -12 28 0" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" /><path d="M-18 -136 Q30 -150 30 -70 Q4 -60 -10 -96 Z" fill="#8a5a2b" {...S} /><rect x={-70} y={-24} width={70} height={16} rx={8} fill="#e23b2e" stroke={INK} strokeWidth={4} /></g>;
    case 'rat':
      return <g><path d="M96 30 q70 10 90 -40" fill="none" stroke="#e8a3a3" strokeWidth={10} strokeLinecap="round" /><ellipse cx={10} cy={10} rx={100} ry={62} fill="#a9a9b3" {...S} /><path d="M-70 -20 Q-130 -10 -150 30 Q-110 56 -60 44 Z" fill="#a9a9b3" {...S} /><circle cx={-66} cy={-44} r={28} fill="#e8a3a3" {...S} /><circle cx={-104} cy={10} r={8} fill={INK} /><circle cx={-150} cy={30} r={9} fill="#e8a3a3" stroke={INK} strokeWidth={4} />{[-40, 50].map((x) => <ellipse key={x} cx={x} cy={70} rx={22} ry={10} fill="#e8a3a3" stroke={INK} strokeWidth={4} />)}</g>;
    case 'ghost':
      return <g opacity={0.9} transform={`translate(0 ${Math.sin(t * 3) * 10})`}><path d="M-80 100 L-80 -30 Q-80 -120 0 -120 Q80 -120 80 -30 L80 100 L48 70 L16 100 L-16 70 L-48 100 Z" fill="#fff" {...S} /><ellipse cx={-28} cy={-40} rx={13} ry={20} fill={INK} /><ellipse cx={28} cy={-40} rx={13} ry={20} fill={INK} /><ellipse cx={0} cy={14} rx={16} ry={22} fill={INK} /></g>;
    case 'trophy':
      return <g><path d="M-66 -110 L66 -110 Q66 10 0 30 Q-66 10 -66 -110 Z" fill="#f2c230" {...S} /><path d="M-66 -86 q-56 0 -46 50 q8 30 56 34 M66 -86 q56 0 46 50 q-8 30 -56 34" fill="none" {...S} strokeWidth={12} /><rect x={-14} y={28} width={28} height={44} fill="#f2c230" {...S} /><rect x={-66} y={70} width={132} height={40} rx={8} fill="#8a5a2b" {...S} /><ellipse cx={-28} cy={-60} rx={10} ry={26} fill="#fff" opacity={0.5} /></g>;
    case 'laptop':
      return <g><rect x={-120} y={-100} width={240} height={160} rx={12} fill="#23262f" {...S} /><rect x={-104} y={-84} width={208} height={128} rx={4} fill="#dff1ff" />{[-56, -26, 4].map((y, i) => <rect key={y} x={-84} y={y} width={[150, 110, 130][i]} height={14} rx={7} fill="#9fb4c9" />)}<path d="M-150 60 L150 60 L130 96 L-130 96 Z" fill="#c9ced8" {...S} /></g>;
    case 'list':
      return <g transform="rotate(-6)"><rect x={-90} y={-120} width={180} height={240} rx={10} fill="#fffbe8" {...S} /><rect x={-34} y={-136} width={68} height={30} rx={8} fill="#8a8a93" {...S} strokeWidth={4} />{[-70, -20, 30, 80].map((y) => <g key={y}><rect x={-66} y={y - 12} width={24} height={24} rx={4} fill="#fff" stroke={INK} strokeWidth={4} /><path d={`M-26 ${y} L60 ${y}`} stroke={INK} strokeWidth={7} strokeLinecap="round" opacity={0.6} /></g>)}</g>;
    case 'car':
      return <g><path d="M-170 40 L-170 -10 Q-160 -30 -120 -34 L-80 -90 Q-70 -104 -50 -104 L60 -104 Q80 -104 92 -90 L130 -34 Q170 -28 172 0 L172 40 Z" fill="#e23b2e" {...S} /><path d="M-66 -40 L-36 -84 L-4 -84 L-4 -40 Z M14 -40 L14 -84 L56 -84 L92 -40 Z" fill="#bfe6fb" stroke={INK} strokeWidth={4} strokeLinejoin="round" />{[-100, 104].map((x) => <g key={x} transform={`translate(${x} 44) rotate(${t * 300})`}><circle r={40} fill="#23262f" {...S} /><circle r={14} fill="#c9ced8" /><path d="M-30 0 L30 0" stroke="#c9ced8" strokeWidth={5} /></g>)}<circle cx={164} cy={-4} r={10} fill="#ffd23f" stroke={INK} strokeWidth={3} /></g>;
    case 'blackhole':
      return <g><circle r={170} fill="#ff7a1a" opacity={0.22} /><g transform="rotate(-14)"><ellipse rx={200} ry={62} fill="none" stroke="#ff9a3a" strokeWidth={26} /></g><circle r={104} fill="#000" stroke="#ffd23f" strokeWidth={8} /><g transform="rotate(-14)"><path d="M-200 0 A200 62 0 0 0 200 0" stroke="#ffc04a" strokeWidth={26} fill="none" strokeLinecap="round" /></g></g>;
    case 'sugar':
      return <g>{[[-64, 34], [44, 44], [-8, -44]].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><path d="M-50 -30 L0 -52 L50 -30 L50 30 L0 52 L-50 30 Z" fill="#fff" {...S} /><path d="M-50 -30 L0 -8 L50 -30 M0 -8 L0 52" stroke={INK} strokeWidth={4} fill="none" /></g>)}</g>;
    case 'soda':
      return <g><rect x={-56} y={-104} width={112} height={208} rx={18} fill="#7a4fd6" {...S} /><ellipse cx={0} cy={-100} rx={52} ry={12} fill="#c9ced8" {...S} strokeWidth={4} />{[[-20, -30, 16], [18, 10, 22], [-14, 56, 12]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.85} />)}</g>;
    case 'donut':
      return <g><path d="M-92 0 a92 92 0 1 0 184 0 a92 92 0 1 0 -184 0 Z M-28 0 a28 28 0 1 0 56 0 a28 28 0 1 0 -56 0 Z" fillRule="evenodd" fill="#d99a5b" {...S} /><path d="M-74 0 a74 74 0 1 0 148 0 a74 74 0 1 0 -148 0 Z M-36 0 a36 36 0 1 0 72 0 a36 36 0 1 0 -72 0 Z" fillRule="evenodd" fill="#f58fb5" />{[[-50, -20, 30], [10, -56, -20], [52, 6, 60], [-10, 54, 10], [-44, 34, -50]].map(([x, y, r], i) => <rect key={i} x={x - 9} y={y - 3} width={18} height={6} rx={3} fill={['#fff', '#ffd23f', '#5ab4f0'][i % 3]} transform={`rotate(${r} ${x} ${y})`} />)}</g>;
    case 'fish':
      return <g><path d="M70 0 L140 -50 L140 50 Z" fill="#3f8ae0" {...S} /><ellipse rx={96} ry={50} fill="#5ab4f0" {...S} /><circle cx={-52} cy={-10} r={12} fill="#fff" stroke={INK} strokeWidth={3} /><circle cx={-54} cy={-10} r={5} fill={INK} /><path d="M-10 -20 q20 20 0 40" stroke={INK} strokeWidth={4} fill="none" /></g>;
    case 'coconut':
      return <g><circle r={78} fill="#7b4a26" {...S} />{[[-20, -14], [20, -14], [0, 18]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={9} fill={INK} />)}<path d="M-60 -40 q20 -20 40 -18" stroke="#a8713f" strokeWidth={6} fill="none" strokeLinecap="round" /></g>;
    case 'hornhelmet':
      return <g><path d="M-96 10 Q-190 -20 -170 -130 Q-130 -60 -80 -50 Z M96 10 Q190 -20 170 -130 Q130 -60 80 -50 Z" fill="#f4efd8" {...S} /><path d="M-110 60 Q-110 -110 0 -110 Q110 -110 110 60 Z" fill="#9aa0a8" {...S} /><rect x={-124} y={44} width={248} height={34} rx={10} fill="#6b7078" {...S} /><rect x={-14} y={44} width={28} height={90} rx={8} fill="#6b7078" {...S} /><path d="M0 -110 L0 44" stroke={INK} strokeWidth={4} opacity={0.5} /></g>;
    case 'vshield':
      return <g><circle r={110} fill="#b23a2e" {...S} strokeWidth={7} /><path d="M0 -110 L0 110 M-110 0 L110 0" stroke="#f4efd8" strokeWidth={30} /><circle r={110} fill="none" {...S} strokeWidth={7} /><circle r={34} fill="#9aa0a8" {...S} /></g>;
    case 'oar':
      return <g transform="rotate(-30)"><rect x={-190} y={-10} width={280} height={20} rx={10} fill="#a8713f" {...S} /><path d="M80 -14 L170 -34 Q210 0 170 34 L80 14 Z" fill="#c98f52" {...S} /></g>;
    case 'chest':
      return <g><rect x={-120} y={-30} width={240} height={120} rx={8} fill="#8a5a2b" {...S} strokeWidth={6} /><path d="M-128 -30 Q-128 -96 0 -96 Q128 -96 128 -30 Z" fill="#a8713f" {...S} strokeWidth={6} /><path d="M-70 -92 L-70 90 M70 -92 L70 90" stroke="#55595f" strokeWidth={16} /><rect x={-20} y={-44} width={40} height={46} rx={6} fill="#e8b93a" {...S} strokeWidth={4} /><circle cx={0} cy={-22} r={6} fill={INK} /></g>;
    case 'compass':
      return <g><circle r={110} fill="#e8b93a" {...S} strokeWidth={7} /><circle r={86} fill="#fffbe8" {...S} /><path d="M0 -74 L22 0 L0 74 L-22 0 Z" fill="#dfe3ea" {...S} strokeWidth={4} /><path d="M0 -74 L22 0 L-22 0 Z" fill="#e02b20" {...S} strokeWidth={4} /><circle r={8} fill={INK} /></g>;
    case 'dryfish':
      return <g transform="rotate(-12)"><path d="M70 0 L150 -46 L150 46 Z" fill="#b59a6a" {...S} /><ellipse rx={104} ry={40} fill="#d9c08a" {...S} /><path d="M-96 -6 l16 12 M-50 -30 L-50 30 M-10 -36 L-10 36 M30 -30 L30 30" stroke={INK} strokeWidth={4} opacity={0.55} strokeLinecap="round" /><path d="M-76 -14 l12 12 M-64 -14 l-12 12" stroke={INK} strokeWidth={4} strokeLinecap="round" /></g>;
    case 'saltmeat':
      return <g transform="rotate(10)"><path d="M-110 10 Q-120 -80 -20 -86 Q110 -90 120 0 Q124 80 10 84 Q-100 86 -110 10 Z" fill="#a8483a" {...S} strokeWidth={6} /><path d="M-70 0 Q-60 -50 0 -50 Q70 -50 78 0" stroke="#f1d8c8" strokeWidth={14} fill="none" strokeLinecap="round" /><circle cx={10} cy={20} r={22} fill="#fffbe8" {...S} strokeWidth={4} /><circle cx={10} cy={20} r={8} fill="#d9b0a0" /></g>;
    case 'skinbag':
      return <g><path d="M-200 60 Q-210 -50 -120 -56 L150 -60 Q210 -56 206 20 Q204 84 150 86 L-140 90 Q-196 90 -200 60 Z" fill="#9a6a3f" {...S} strokeWidth={6} /><path d="M-90 -54 Q-80 20 -96 88" stroke={INK} strokeWidth={4} fill="none" opacity={0.5} /><path d="M-60 -50 l16 18 M0 -52 l16 18 M60 -54 l16 18 M120 -56 l16 18" stroke="#f1e8d0" strokeWidth={6} strokeLinecap="round" /><circle cx={-150} cy={-50} r={34} fill="#f2c9a0" {...S} strokeWidth={4} /><circle cx={-106} cy={-74} r={34} fill="#e2b088" {...S} strokeWidth={4} /><path d="M-164 -52 q8 6 16 0 M-120 -76 q8 6 16 0" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" /></g>;
    case 'gull':
      return <g><path d="M-150 -30 Q-80 -90 0 0 Q80 -90 150 -30 Q80 -50 0 40 Q-80 -50 -150 -30 Z" fill="#fff" {...S} /><path d="M-150 -30 l30 -8 M150 -30 l-30 -8" stroke={INK} strokeWidth={8} strokeLinecap="round" /><path d="M-8 34 L0 60 L8 34 Z" fill="#f2a03a" {...S} strokeWidth={4} /></g>;
    case 'fog':
      return <g>{[[-60, -60, 300], [40, 0, 360], [-30, 60, 320]].map(([x, y, w], i) => <rect key={i} x={x - w / 2} y={y - 26} width={w} height={52} rx={26} fill="#e6eaee" stroke="#aab4be" strokeWidth={5} opacity={0.96} />)}</g>;
    case 'barrel':
      return <g><path d="M-70 -110 L70 -110 Q100 0 70 110 L-70 110 Q-100 0 -70 -110 Z" fill="#a8713f" {...S} />{[-34, 0, 34].map((x) => <path key={x} d={`M${x} -108 Q${x * 1.3} 0 ${x} 108`} stroke={INK} strokeWidth={3} fill="none" opacity={0.5} />)}<path d="M-80 -60 L80 -60 M-80 60 L80 60" stroke="#55595f" strokeWidth={16} /><ellipse cx={0} cy={-110} rx={70} ry={14} fill="#8a5a2b" {...S} /></g>;
    case 'sabre':
      return <g transform="rotate(-35)"><path d="M-30 -10 Q90 -40 190 -110 Q120 -10 -30 16 Z" fill="#dfe3ea" {...S} /><rect x={-110} y={-14} width={84} height={30} rx={10} fill="#8a5a2b" {...S} /><path d="M-34 -40 Q-10 0 -34 44" stroke="#e8b93a" strokeWidth={16} fill="none" strokeLinecap="round" /></g>;
    case 'biscuit':
      return <g transform="rotate(8)"><rect x={-90} y={-70} width={180} height={140} rx={14} fill="#d9b77a" {...S} />{[[-50, -30], [0, -30], [50, -30], [-50, 30], [50, 30]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={8} fill="#8a6a3a" />)}<path d="M-14 30 q14 -30 28 0 q14 30 28 0" stroke="#7fbf4a" strokeWidth={14} fill="none" strokeLinecap="round" /><circle cx={44} cy={28} r={4} fill={INK} /></g>;
    case 'pricetag':
      return <g transform="rotate(-6)"><path d="M-150 -70 L110 -70 L170 0 L110 70 L-150 70 Z" fill="#e02b20" {...S} strokeLinejoin="round" /><circle cx={122} cy={0} r={14} fill="#fff" stroke={INK} strokeWidth={4} /><text x={-26} y={30} textAnchor="middle" fontSize={84} fontFamily="Arial Black, 'Archivo Black', sans-serif" fontWeight={900} fill="#fff">{text}</text></g>;
    case 'oldprice':
      return <g transform="rotate(-6)"><path d="M-150 -70 L110 -70 L170 0 L110 70 L-150 70 Z" fill="#fffbe8" {...S} strokeLinejoin="round" /><circle cx={122} cy={0} r={14} fill="#c7b7a3" stroke={INK} strokeWidth={4} /><text x={-26} y={30} textAnchor="middle" fontSize={84} fontFamily="Arial Black, 'Archivo Black', sans-serif" fontWeight={900} fill="#6b6b75">{text}</text><path d="M-140 34 L96 -34" stroke="#e02b20" strokeWidth={14} strokeLinecap="round" /></g>;
    case 'bag':
      return <g><path d="M-44 -70 Q-44 -136 0 -136 Q44 -136 44 -70" fill="none" {...S} strokeWidth={12} /><path d="M-90 -80 L90 -80 L104 120 L-104 120 Z" fill="#f58fb5" {...S} strokeLinejoin="round" /><path d="M-90 -80 L90 -80 L93 -44 L-93 -44 Z" fill="#e0527a" {...S} strokeLinejoin="round" /><circle cx={-44} cy={-62} r={8} fill={INK} /><circle cx={44} cy={-62} r={8} fill={INK} /></g>;
    case 'sweater':
      return <g><path d="M-60 -100 L-130 -60 L-160 70 L-112 84 L-90 0 L-84 110 L84 110 L90 0 L112 84 L160 70 L130 -60 L60 -100 Q0 -60 -60 -100 Z" fill="#34a37a" {...S} strokeLinejoin="round" /><path d="M-60 -100 Q0 -50 60 -100" fill="none" {...S} strokeWidth={10} /><path d="M-84 84 L84 84" stroke={INK} strokeWidth={5} /><path d="M-70 -10 L-40 20 L-10 -10 L20 20 L50 -10 L70 10" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></g>;
    case 'ticket':
      return <g transform="rotate(-8)"><rect x={-130} y={-80} width={260} height={160} rx={12} fill="#fffbe8" {...S} /><rect x={-130} y={-80} width={260} height={44} rx={12} fill="#e02b20" {...S} />{[-84, -42, 0, 42, 84].map((x, i) => <circle key={x} cx={x} cy={20} r={18} fill={['#ffd23f', '#5ab4f0', '#34c759', '#ffd23f', '#f58fb5'][i]} stroke={INK} strokeWidth={3} />)}</g>;
    case 'bills':
      return <g>{[[-16, 26, -8], [8, 0, 4], [-4, -26, -3]].map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><rect x={-120} y={-56} width={240} height={112} rx={10} fill="#7fc97a" {...S} /><circle r={30} fill="#d8f0c8" stroke={INK} strokeWidth={4} /><rect x={-104} y={-40} width={22} height={22} fill="#d8f0c8" /><rect x={82} y={18} width={22} height={22} fill="#d8f0c8" /></g>)}</g>;
    case 'house':
      return <g><rect x={-100} y={-30} width={200} height={140} fill="#f4e3c1" {...S} /><path d="M-130 -30 L0 -130 L130 -30 Z" fill="#c0392b" {...S} /><rect x={-24} y={30} width={48} height={80} fill="#8a5a2b" {...S} /><rect x={44} y={0} width={40} height={40} fill="#bfe6fb" {...S} strokeWidth={4} /></g>;
    case 'battery':
      return <g><rect x={-110} y={-56} width={210} height={112} rx={16} fill="#fff" {...S} strokeWidth={8} /><rect x={100} y={-24} width={22} height={48} rx={6} fill={INK} /><rect x={-92} y={-38} width={46} height={76} rx={6} fill="#e02b20" /></g>;
    case 'batteryfull':
      return <g><rect x={-110} y={-56} width={210} height={112} rx={16} fill="#fff" {...S} strokeWidth={8} /><rect x={100} y={-24} width={22} height={48} rx={6} fill={INK} />{[0, 1, 2, 3].map((i) => <rect key={i} x={-94 + i * 46} y={-38} width={38} height={76} rx={6} fill="#34c759" />)}</g>;
    case 'hourglass':
      return <g><path d="M-70 -110 L70 -110 L70 -96 Q60 -30 12 0 Q60 30 70 96 L70 110 L-70 110 L-70 96 Q-60 30 -12 0 Q-60 -30 -70 -96 Z" fill="#dff1ff" {...S} /><path d="M-48 -70 L48 -70 Q30 -24 0 -6 Q-30 -24 -48 -70 Z" fill="#e8b93a" /><path d="M-56 100 Q0 30 56 100 Z" fill="#e8b93a" /><path d={`M0 -6 L0 ${40 + ((t * 60) % 40)}`} stroke="#e8b93a" strokeWidth={5} /><rect x={-86} y={-126} width={172} height={22} rx={8} fill="#8a5a2b" {...S} /><rect x={-86} y={104} width={172} height={22} rx={8} fill="#8a5a2b" {...S} /></g>;
    case 'bottle':
      return <g><path d="M-20 -130 L20 -130 L20 -70 Q60 -40 60 10 L60 110 Q60 126 44 126 L-44 126 Q-60 126 -60 110 L-60 10 Q-60 -40 -20 -70 Z" fill="#bfe6fb" {...S} /><path d="M-52 30 L52 30 L52 108 Q52 118 42 118 L-42 118 Q-52 118 -52 108 Z" fill="#5ab4f0" /><rect x={-26} y={-150} width={52} height={26} rx={6} fill="#3f8ae0" {...S} /></g>;
    case 'bowl':
      return <g><path d="M-110 -20 L110 -20 Q100 90 0 96 Q-100 90 -110 -20 Z" fill="#b0876a" {...S} /><ellipse cx={0} cy={-20} rx={110} ry={24} fill="#9a8a4a" {...S} />{[-30, 20].map((x, i) => { const k = (t * 0.7 + i * 0.5) % 1; return <path key={x} d={`M${x} ${-50 - k * 70} q14 -18 0 -36 q-14 -18 0 -36`} stroke="#fff" strokeWidth={8} fill="none" opacity={0.8 * (1 - k)} strokeLinecap="round" />; })}</g>;
    case 'wind':
      return <g fill="none" strokeLinecap="round">{[[-60, 0], [0, 60], [-30, -60]].map(([y, dx], i) => <g key={i}><path d={`M${-170 + dx} ${y} L${60 + dx} ${y} q60 0 60 -34 q0 -30 -34 -30`} stroke={INK} strokeWidth={26} /><path d={`M${-170 + dx} ${y} L${60 + dx} ${y} q60 0 60 -34 q0 -30 -34 -30`} stroke="#fff" strokeWidth={14} /></g>)}</g>;
    case 'mic':
      return <g><rect x={-12} y={-10} width={24} height={150} rx={6} fill="#55595f" stroke="#fff" strokeWidth={4} /><rect x={-46} y={-130} width={92} height={130} rx={46} fill="#8a8a93" stroke="#fff" strokeWidth={5} /><path d="M-40 -90 L40 -90 M-44 -60 L44 -60 M-40 -30 L40 -30" stroke={INK} strokeWidth={5} /><rect x={-60} y={130} width={120} height={22} rx={10} fill="#55595f" stroke="#fff" strokeWidth={4} /></g>;
    case 'eye':
      return <g><path d="M-130 0 Q0 -110 130 0 Q0 110 -130 0 Z" fill="#fff" {...S} strokeWidth={7} /><circle r={50} fill="#4a8fd6" stroke={INK} strokeWidth={5} /><circle r={22} fill={INK} /><circle cx={-16} cy={-16} r={9} fill="#fff" /></g>;
    case 'bigwave':
      return <g><path d="M-260 140 L-260 20 Q-180 -160 0 -150 Q130 -140 150 -40 Q110 -90 50 -70 Q-10 -40 20 30 Q60 90 260 60 L260 140 Z" fill="#2f8fd0" {...S} strokeWidth={7} /><path d="M150 -40 Q110 -90 50 -70 Q10 -50 14 -10" stroke="#fff" strokeWidth={16} fill="none" strokeLinecap="round" /><path d="M-200 80 q40 -30 80 0 M-40 100 q40 -30 80 0" stroke="#bfe6fb" strokeWidth={8} fill="none" strokeLinecap="round" /></g>;
    case 'crown':
      return <g><path d="M-110 70 L-130 -70 L-60 -10 L0 -100 L60 -10 L130 -70 L110 70 Z" fill="#f2c230" {...S} /><rect x={-110} y={50} width={220} height={34} rx={8} fill="#e8b93a" {...S} />{[-60, 0, 60].map((x, i) => <circle key={x} cx={x} cy={66} r={10} fill={['#e02b20', '#3f8ae0', '#34c759'][i]} stroke={INK} strokeWidth={3} />)}</g>;
    case 'candle':
      return <g><rect x={-30} y={-30} width={60} height={150} rx={8} fill="#f4efd8" {...S} /><path d="M0 -30 L0 -50" stroke={INK} strokeWidth={5} /><g transform={`translate(0 -84) scale(${0.34 + Math.sin(t * 16) * 0.03})`}><path d="M0 -130 Q70 -40 56 40 Q46 110 0 120 Q-46 110 -56 40 Q-70 -20 0 -130 Z" fill="#ffb02e" stroke={INK} strokeWidth={10} /></g><circle cy={-84} r={110} fill="#ffd76a" opacity={0.18} /></g>;
    case 'bug':
      return <g><g stroke={INK} strokeWidth={7} strokeLinecap="round" fill="none">{[-40, 0, 40].map((x) => <path key={x} d={`M${x} -30 l-14 -44 M${x} 30 l-14 44`} />)}</g><ellipse rx={78} ry={46} fill="#6b3a22" stroke="#fff" strokeWidth={5} /><circle cx={-80} cy={0} r={24} fill="#4a2616" stroke="#fff" strokeWidth={5} /><circle cx={-90} cy={-8} r={5} fill="#fff" /></g>;
    case 'up':
      return <g><path d="M0 -120 L100 0 L44 0 L44 120 L-44 120 L-44 0 L-100 0 Z" fill="#34c759" {...S} strokeWidth={7} /></g>;
    case 'down':
      return <g><path d="M0 120 L100 0 L44 0 L44 -120 L-44 -120 L-44 0 L-100 0 Z" fill="#e02b20" {...S} strokeWidth={7} /></g>;
    case 'bolt':
      return <g><path d="M30 -140 L-70 20 L-6 20 L-36 140 L76 -30 L10 -30 Z" fill="#ffd23f" {...S} strokeWidth={7} /></g>;
    case 'palm':
      return <g><path d="M0 130 Q-30 0 20 -90" stroke={INK} strokeWidth={46} fill="none" strokeLinecap="round" /><path d="M0 130 Q-30 0 20 -90" stroke="#a8713f" strokeWidth={34} fill="none" strokeLinecap="round" />{[-150, -110, -60, -20, 30].map((r) => <path key={r} d="M0 0 Q70 -50 150 0 Q70 -16 0 0 Z" transform={`translate(20 -90) rotate(${r})`} fill="#4f9a3a" {...S} strokeWidth={4} />)}</g>;
    case 'fire':
      return <g><path d="M-90 100 L90 60 M-90 60 L90 100" stroke={INK} strokeWidth={34} strokeLinecap="round" /><path d="M-90 100 L90 60 M-90 60 L90 100" stroke="#8a5a2b" strokeWidth={24} strokeLinecap="round" /><g transform={`translate(0 -10) scale(${0.8 + Math.sin(t * 14) * 0.04})`}><path d="M0 -130 Q70 -40 56 40 Q46 110 0 120 Q-46 110 -56 40 Q-70 -20 -20 -60 Q-10 -20 10 -30 Q-10 -80 0 -130 Z" fill="#f2671f" {...S} /><path d="M0 -20 Q34 30 24 70 Q14 104 0 106 Q-22 98 -24 66 Q-26 30 0 -20 Z" fill="#ffd23f" /></g></g>;
    case 'snow':
      return <g stroke="#fff" strokeWidth={14} strokeLinecap="round">{[0, 60, 120].map((r) => <g key={r} transform={`rotate(${r})`}><path d="M0 -100 L0 100 M-26 -70 L0 -44 L26 -70 M-26 70 L0 44 L26 70" fill="none" /></g>)}</g>;
    case 'apple':
      return <g><path d="M0 -50 Q-90 -90 -96 0 Q-96 90 -30 100 Q0 108 30 100 Q96 90 96 0 Q90 -90 0 -50 Z" fill="#e23b2e" {...S} /><path d="M0 -50 Q4 -90 26 -110" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" /><path d="M14 -84 Q60 -120 84 -84 Q50 -60 14 -84 Z" fill="#4f9a3a" {...S} strokeWidth={4} /><ellipse cx={-46} cy={-6} rx={14} ry={26} fill="#fff" opacity={0.35} /></g>;
    case 'strawberry':
      return <g><path d="M-80 -50 Q-100 30 0 110 Q100 30 80 -50 Q0 -90 -80 -50 Z" fill="#e8314a" {...S} />{[[-40, -10], [0, 20], [40, -10], [-20, 50], [22, 56], [0, -34]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={5} ry={8} fill="#ffe27a" />)}<path d="M-70 -56 L-30 -84 L0 -60 L30 -84 L70 -56 L30 -44 L0 -30 L-30 -44 Z" fill="#4f9a3a" {...S} strokeWidth={4} /></g>;
    case 'tooth':
      return <g><path d="M-70 -70 Q-90 -110 -40 -110 Q0 -110 0 -90 Q0 -110 40 -110 Q90 -110 70 -70 Q60 -10 56 60 Q50 110 30 100 Q14 90 12 30 Q8 0 0 0 Q-8 0 -12 30 Q-14 90 -30 100 Q-50 110 -56 60 Q-60 -10 -70 -70 Z" fill="#fff" {...S} strokeWidth={7} /><ellipse cx={-36} cy={-70} rx={10} ry={18} fill="#dff1ff" /></g>;
    case 'liver':
      return <g><path d="M-130 -30 Q-120 -90 -20 -84 Q90 -80 130 -40 Q150 -10 110 10 Q40 30 0 70 Q-60 110 -110 60 Q-140 20 -130 -30 Z" fill="#a8473a" {...S} /><path d="M10 -82 Q0 -10 -4 68" stroke={INK} strokeWidth={4} fill="none" opacity={0.5} /><ellipse cx={-70} cy={-30} rx={26} ry={12} fill="#fff" opacity={0.3} /></g>;
    case 'pig':
      return <g><ellipse cx={10} cy={0} rx={120} ry={76} fill="#f5a9b8" {...S} />{[-50, -10, 50, 90].map((x) => <rect key={x} x={x - 12} y={56} width={24} height={46} rx={8} fill="#f5a9b8" {...S} strokeWidth={4} />)}<circle cx={-96} cy={-14} r={56} fill="#f5a9b8" {...S} /><ellipse cx={-126} cy={-2} rx={24} ry={18} fill="#e88aa0" {...S} strokeWidth={4} /><circle cx={-132} cy={-2} r={4} fill={INK} /><circle cx={-120} cy={-2} r={4} fill={INK} /><circle cx={-96} cy={-34} r={7} fill={INK} /><path d="M-76 -62 L-56 -92 L-50 -54 Z" fill="#e88aa0" {...S} strokeWidth={4} /><path d="M128 -10 q26 -16 14 -34 q-12 -12 -18 4" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" /></g>;
    case 'wheat':
      return <g>{[-60, 0, 60].map((x, k) => <g key={x} transform={`translate(${x} 0) rotate(${(k - 1) * 10})`}><path d="M0 130 L0 -40" stroke="#b8902f" strokeWidth={10} strokeLinecap="round" />{[-110, -80, -50, -20].map((y) => <g key={y}><ellipse cx={-16} cy={y} rx={12} ry={22} transform={`rotate(-30 -16 ${y})`} fill="#e8b93a" stroke={INK} strokeWidth={4} /><ellipse cx={16} cy={y} rx={12} ry={22} transform={`rotate(30 16 ${y})`} fill="#e8b93a" stroke={INK} strokeWidth={4} /></g>)}<ellipse cx={0} cy={-134} rx={12} ry={22} fill="#e8b93a" stroke={INK} strokeWidth={4} /></g>)}</g>;
    case 'cloudrain':
      return <g><g fill="#7d8798" {...S}><ellipse cx={0} cy={-30} rx={120} ry={50} /><ellipse cx={-70} cy={-56} rx={60} ry={46} /><ellipse cx={50} cy={-70} rx={76} ry={56} /></g><ellipse cx={0} cy={-26} rx={112} ry={40} fill="#7d8798" />{[-70, -20, 30, 80].map((x, i) => { const k = (t * 1.4 + i * 0.27) % 1; return <path key={x} d={`M${x} ${30 + k * 90} l-10 34`} stroke="#5ab4f0" strokeWidth={10} strokeLinecap="round" opacity={1 - k * 0.6} />; })}</g>;
    case 'card':
      return <g transform="rotate(-8)"><rect x={-130} y={-82} width={260} height={164} rx={18} fill="#3f6fd6" {...S} strokeWidth={6} /><rect x={-130} y={-50} width={260} height={30} fill="#1b2a55" /><rect x={-104} y={-2} width={52} height={40} rx={8} fill="#f2c230" stroke={INK} strokeWidth={4} />{[-30, 10, 50, 90].map((x) => <rect key={x} x={x} y={46} width={30} height={10} rx={4} fill="#fff" />)}</g>;
    case 'wallet':
      return <g><path d="M-70 -70 L50 -110 L70 -60 Z" fill="#7fc97a" {...S} /><rect x={-120} y={-70} width={240} height={160} rx={20} fill="#8a5a2b" {...S} strokeWidth={6} /><path d="M-120 -30 L120 -30" stroke={INK} strokeWidth={5} /><rect x={50} y={-10} width={80} height={50} rx={14} fill="#6b4420" {...S} /><circle cx={78} cy={15} r={9} fill="#f2c230" stroke={INK} strokeWidth={3} /></g>;
    case 'wifi':
      return <g fill="none" stroke="#fff" strokeLinecap="round"><g stroke={INK} strokeWidth={36}><path d="M-120 -20 Q0 -130 120 -20" /><path d="M-76 30 Q0 -40 76 30" /></g><path d="M-120 -20 Q0 -130 120 -20" strokeWidth={24} /><path d="M-76 30 Q0 -40 76 30" strokeWidth={24} /><circle cy={84} r={24} fill="#fff" stroke={INK} strokeWidth={6} /></g>;
    case 'asteroid':
      return <g><path d="M-70 -40 Q-60 -260 0 -330 Q60 -260 70 -40 Z" fill="#ff7a1a" opacity={0.85} /><path d="M-40 -40 Q-30 -190 0 -250 Q30 -190 40 -40 Z" fill="#ffd23f" opacity={0.9} /><path d="M-90 -50 L-30 -100 L50 -96 L104 -40 L96 40 L40 100 L-50 96 L-104 30 Z" fill="#8a8078" stroke="#fff" strokeWidth={10} strokeLinejoin="round" /><path d="M-90 -50 L-30 -100 L50 -96 L104 -40 L96 40 L40 100 L-50 96 L-104 30 Z" fill="#8a8078" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><circle cx={-36} cy={-30} r={22} fill="#6a625c" stroke={INK} strokeWidth={4} /><circle cx={40} cy={20} r={28} fill="#6a625c" stroke={INK} strokeWidth={4} /><circle cx={-30} cy={50} r={14} fill="#6a625c" stroke={INK} strokeWidth={4} /><circle cx={36} cy={-56} r={10} fill="#6a625c" stroke={INK} strokeWidth={3} /></g>;
    case 'dino':
      return <g><path d="M-190 60 Q-120 20 -70 -10 Q-40 -60 20 -60 L40 -120 Q50 -170 110 -170 L170 -160 Q190 -150 186 -120 L120 -104 L176 -96 L170 -78 Q120 -66 100 -80 L96 -20 Q110 40 70 70 L70 130 L100 130 L100 150 L40 150 L36 80 L-10 84 L-10 130 L16 130 L16 150 L-44 150 L-44 70 Q-110 60 -190 60 Z" fill="#5f9a4a" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d="M96 -40 L130 -30 L126 -14 M100 -10 L128 0" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" /><circle cx={112} cy={-142} r={13} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={116} cy={-142} r={5} fill={INK} />{[130, 146, 162].map((x) => <path key={x} d={`M${x} -106 l6 10 l6 -11`} fill="#fff" stroke={INK} strokeWidth={3} />)}{[-120, -80, -40, 0].map((x, i) => <path key={x} d={`M${x} ${30 - i * 22} l10 -22 l14 16`} fill="#3f7a34" stroke={INK} strokeWidth={4} strokeLinejoin="round" />)}</g>;
    case 'probe':
      return <g transform="rotate(-20)"><rect x={-190} y={-34} width={120} height={68} fill="#3f8ae0" stroke="#fff" strokeWidth={6} /><rect x={70} y={-34} width={120} height={68} fill="#3f8ae0" stroke="#fff" strokeWidth={6} /><path d="M-150 -34 L-150 34 M-110 -34 L-110 34 M110 -34 L110 34 M150 -34 L150 34" stroke="#fff" strokeWidth={3} /><rect x={-70} y={-60} width={140} height={120} rx={12} fill="#e8e3d0" stroke={INK} strokeWidth={6} /><circle cy={-8} r={30} fill="#f2c230" stroke={INK} strokeWidth={5} /><path d="M-20 60 L0 100 L20 60" fill="#ff7a1a" stroke={INK} strokeWidth={4} /><path d="M0 -60 L0 -96" stroke="#fff" strokeWidth={6} /><circle cy={-100} r={9} fill="#ff5a4a" stroke="#fff" strokeWidth={3} /></g>;
    case 'telescope':
      return <g><path d="M0 20 L-70 150 M0 20 L70 150 M0 20 L0 150" stroke={INK} strokeWidth={18} strokeLinecap="round" /><path d="M0 20 L-70 150 M0 20 L70 150 M0 20 L0 150" stroke="#c9a25a" strokeWidth={9} strokeLinecap="round" /><g transform="rotate(-35 0 10)"><rect x={-130} y={-22} width={150} height={56} rx={8} fill="#e8e3d0" stroke={INK} strokeWidth={6} /><rect x={10} y={-36} width={130} height={84} rx={10} fill="#3f8ae0" stroke={INK} strokeWidth={6} /><rect x={130} y={-44} width={26} height={100} rx={8} fill="#f2c230" stroke={INK} strokeWidth={5} /></g></g>;
    case 'stone':
      return <g><path d="M-120 -40 L-80 -80 L130 -80 L130 50 L90 90 L-120 90 Z" fill="#d9c08a" {...S} strokeWidth={6} /><path d="M-120 -40 L90 -40 L130 -80 M90 -40 L90 90" stroke={INK} strokeWidth={5} fill="none" /><path d="M-80 10 l40 0 M-20 50 l50 0" stroke="#b8985a" strokeWidth={6} strokeLinecap="round" /></g>;
    case 'croc':
      return <g><path d="M-170 10 Q-150 -40 -60 -44 L70 -50 Q110 -80 140 -50 L176 -40 L176 -14 L60 -6 L176 6 L176 24 Q60 50 -60 44 Q-150 44 -170 10 Z" fill="#5f9a4a" {...S} strokeWidth={6} />{[80, 104, 128, 152].map((x) => <path key={x} d={`M${x} -12 l8 12 l8 -13`} fill="#fff" stroke={INK} strokeWidth={3} />)}<circle cx={104} cy={-56} r={18} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={108} cy={-56} r={7} fill={INK} />{[-120, -80, -40, 0, 40].map((x) => <path key={x} d={`M${x} -44 l14 -22 l14 22`} fill="#3f7a34" stroke={INK} strokeWidth={4} strokeLinejoin="round" />)}</g>;
    case 'hippo':
      return <g><ellipse cx={-20} cy={10} rx={130} ry={84} fill="#9a8a9a" {...S} strokeWidth={6} /><path d="M60 -50 Q170 -70 176 10 Q176 70 90 66 Q40 60 50 0 Z" fill="#a898a8" {...S} strokeWidth={6} /><circle cx={84} cy={-58} r={15} fill="#fff" stroke={INK} strokeWidth={4} /><circle cx={88} cy={-58} r={6} fill={INK} /><ellipse cx={46} cy={-74} rx={14} ry={20} fill="#9a8a9a" {...S} strokeWidth={4} /><circle cx={140} cy={-10} r={6} fill={INK} /><circle cx={160} cy={-4} r={6} fill={INK} /><path d="M100 50 l6 22 l12 -20 M140 46 l6 20 l10 -22" fill="#fff" stroke={INK} strokeWidth={3} /></g>;
    case 'envelope':
      return <g><path d="M-60 -70 L60 -110 L80 -40 Z" fill="#7fc97a" {...S} /><rect x={-130} y={-60} width={260} height={160} rx={10} fill="#f4e3c1" {...S} strokeWidth={6} /><path d="M-130 -60 L0 30 L130 -60" fill="none" {...S} strokeWidth={6} /></g>;
    case 'atom':
      return <g fill="none" stroke="#5ad0ff" strokeWidth={9}>{[0, 60, 120].map((r) => <ellipse key={r} rx={120} ry={44} transform={`rotate(${r + t * 20})`} />)}<circle r={26} fill="#ff5a4a" stroke="#fff" strokeWidth={6} /></g>;
    case 'plane':
      return <g transform="rotate(-12)"><path d="M-150 10 Q-150 -24 -100 -24 L100 -24 Q160 -20 160 6 Q160 30 100 30 L-100 30 Q-150 30 -150 10 Z" fill="#fff" {...S} strokeWidth={6} /><path d="M-20 -24 L-70 -110 L-30 -110 L50 -24 Z M-20 30 L-70 116 L-30 116 L50 30 Z M-150 -10 L-176 -70 L-146 -70 L-110 -24 Z" fill="#3f8ae0" {...S} />{[-60, -20, 20, 60].map((x) => <circle key={x} cx={x} cy={2} r={9} fill="#bfe6fb" stroke={INK} strokeWidth={3} />)}</g>;
    case 'stick':
      return <g transform="rotate(35)"><rect x={-14} y={-150} width={28} height={300} rx={12} fill="#8a5a2b" {...S} /></g>;
    case 'honey':
      return <g><path d="M-70 -50 L70 -50 Q96 30 60 100 L-60 100 Q-96 30 -70 -50 Z" fill="#f2a71f" {...S} strokeWidth={6} /><rect x={-80} y={-84} width={160} height={40} rx={10} fill="#c9713f" {...S} /><path d="M-50 -44 q10 60 30 20 q14 50 34 0" fill="#ffd76a" stroke={INK} strokeWidth={4} /></g>;
    case 'bike':
      return <g>{[-90, 90].map((x) => <g key={x}><circle cx={x} cy={50} r={62} fill="none" stroke={INK} strokeWidth={14} /><circle cx={x} cy={50} r={62} fill="none" stroke="#d8d8de" strokeWidth={5} /></g>)}<path d="M-90 50 L-30 -40 L60 -40 L90 50 M-30 -40 L10 50 L60 -40 M-50 -70 L-10 -70 M60 -40 L50 -86 L84 -90" fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" /><path d="M-90 50 L-30 -40 L60 -40 L90 50 M-30 -40 L10 50 L60 -40 M-50 -70 L-10 -70 M60 -40 L50 -86 L84 -90" fill="none" stroke="#e23b2e" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></g>;
    case 'note':
      return <g transform={`rotate(${Math.sin(t * 3) * 8})`}><path d="M-50 70 L-50 -90 L70 -120 L70 40" fill="none" stroke="#fff" strokeWidth={30} strokeLinejoin="round" strokeLinecap="round" /><ellipse cx={-80} cy={72} rx={46} ry={34} fill="#fff" /><ellipse cx={40} cy={42} rx={46} ry={34} fill="#fff" /><path d="M-50 70 L-50 -90 L70 -120 L70 40" fill="none" stroke="#ffd23f" strokeWidth={16} strokeLinejoin="round" strokeLinecap="round" /><path d="M-50 -90 L70 -120 L70 -84 L-50 -54 Z" fill="#ffd23f" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><ellipse cx={-80} cy={72} rx={38} ry={27} fill="#ffd23f" {...S} /><ellipse cx={40} cy={42} rx={38} ry={27} fill="#ffd23f" {...S} /></g>;
    case 'gum':
      return <g transform="rotate(-12)"><rect x={-130} y={-70} width={260} height={140} rx={22} fill="#35b56a" stroke="#fff" strokeWidth={8} /><rect x={-130} y={-70} width={260} height={140} rx={22} fill="none" {...S} />{[-78, -26, 26, 78].map((x) => <rect key={x} x={x - 20} y={-40} width={40} height={80} rx={12} fill="#fff" stroke={INK} strokeWidth={4} />)}<circle cx={150} cy={-90} r={46 + Math.sin(t * 4) * 6} fill="#ff8fb5" stroke="#fff" strokeWidth={6} /><ellipse cx={136} cy={-106} rx={12} ry={8} fill="#fff" opacity={0.7} /></g>;
    case 'headphones':
      return <g><path d="M-90 30 Q-96 -110 0 -110 Q96 -110 90 30" fill="none" stroke="#fff" strokeWidth={34} strokeLinecap="round" /><path d="M-90 30 Q-96 -110 0 -110 Q96 -110 90 30" fill="none" stroke="#2f3550" strokeWidth={22} strokeLinecap="round" /><rect x={-124} y={0} width={56} height={104} rx={22} fill="#e23b2e" stroke="#fff" strokeWidth={6} /><rect x={68} y={0} width={56} height={104} rx={22} fill="#e23b2e" stroke="#fff" strokeWidth={6} /></g>;
    case 'hole':
      return <g><ellipse cx={0} cy={0} rx={150} ry={50} fill="#8a5a2b" {...S} /><ellipse cx={0} cy={6} rx={118} ry={34} fill="#0d0a08" stroke={INK} strokeWidth={5} /><path d="M-170 -20 l-26 -30 M170 -20 l26 -30 M-190 20 l-30 6 M190 20 l30 6" stroke="#8a5a2b" strokeWidth={10} strokeLinecap="round" /></g>;
    case 'faller':
      return <g transform={`rotate(${Math.sin(t * 2.2) * 14})`}><g stroke="#fff" strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" fill="#fff"><circle cx={0} cy={-62} r={34} /><rect x={-30} y={-30} width={60} height={74} rx={12} /><path d="M-30 -14 L-74 -48 M30 -14 L74 -48 M-14 44 L-26 96 M14 44 L26 96" fill="none" /></g><path d="M-30 -14 L-74 -48 M30 -14 L74 -48" stroke="#2f6fd6" strokeWidth={16} strokeLinecap="round" /><path d="M-14 44 L-26 96 M14 44 L26 96" stroke="#2a3552" strokeWidth={16} strokeLinecap="round" /><rect x={-30} y={-30} width={60} height={74} rx={12} fill="#2f6fd6" stroke={INK} strokeWidth={4} /><circle cx={0} cy={-62} r={34} fill="#f2c9a0" stroke={INK} strokeWidth={4} /><path d="M-34 -66 Q-30 -100 0 -98 Q30 -100 34 -66 Q0 -84 -34 -66 Z" fill="#4a2f22" /><circle cx={-12} cy={-58} r={5} fill={INK} /><circle cx={12} cy={-58} r={5} fill={INK} /><ellipse cx={0} cy={-42} rx={6} ry={8} fill={INK} /></g>;
    case 'earthcut':
      return <g><circle r={130} fill="#3f8ae0" stroke="#fff" strokeWidth={8} /><circle r={112} fill="#8a4a2a" /><circle r={84} fill="#e2742e" /><circle r={52} fill="#ffb02e" /><circle r={24 + Math.sin(t * 5) * 2} fill="#fff3b0" /><rect x={-9} y={-130} width={18} height={260} fill="#0d0a08" stroke="#fff" strokeWidth={3} /><circle r={130} fill="none" stroke={INK} strokeWidth={5} /></g>;
    case 'guitar':
      return <g transform="rotate(30)"><rect x={-14} y={-170} width={28} height={190} fill="#6b4420" {...S} /><rect x={-22} y={-196} width={44} height={40} rx={8} fill="#3a2a20" {...S} /><path d="M0 -10 Q70 -10 60 50 Q96 110 0 130 Q-96 110 -60 50 Q-70 -10 0 -10 Z" fill="#e0983a" {...S} strokeWidth={6} /><circle cy={50} r={24} fill="#3a2a20" stroke={INK} strokeWidth={4} /><path d="M-4 -160 L-4 100 M4 -160 L4 100" stroke="#fff" strokeWidth={2} /></g>;
    case 'suitcase':
      return <g><path d="M-40 -80 L-40 -116 L40 -116 L40 -80" fill="none" {...S} strokeWidth={12} /><rect x={-120} y={-80} width={240} height={180} rx={20} fill="#e2742e" {...S} strokeWidth={6} /><path d="M-120 -10 L120 -10" stroke={INK} strokeWidth={5} /><rect x={-22} y={-26} width={44} height={32} rx={6} fill="#f2c230" stroke={INK} strokeWidth={4} /></g>;
    case 'worm':
      return <g fill="none" strokeLinecap="round"><path d="M-120 20 q30 -70 60 0 q30 70 60 0 q30 -70 60 0 q20 40 50 10" stroke="#fff" strokeWidth={46} /><path d="M-120 20 q30 -70 60 0 q30 70 60 0 q30 -70 60 0 q20 40 50 10" stroke="#e8859a" strokeWidth={32} /><circle cx={108} cy={22} r={6} fill={INK} /></g>;
    case 'station':
      return <g><rect x={-16} y={-150} width={32} height={300} fill="#c9d2dc" {...S} /><rect x={-70} y={-46} width={140} height={92} rx={30} fill="#eef2f6" {...S} strokeWidth={6} /><circle cx={0} cy={0} r={20} fill="#3f8ae0" stroke={INK} strokeWidth={4} />{[-1, 1].map((k) => <g key={k}><rect x={k * 150 - 62} y={-150} width={124} height={96} fill="#2a4fa8" stroke="#fff" strokeWidth={6} /><rect x={k * 150 - 62} y={54} width={124} height={96} fill="#2a4fa8" stroke="#fff" strokeWidth={6} /><path d={`M${k * 150} -150 L${k * 150} -54 M${k * 150 - 62} -102 L${k * 150 + 62} -102 M${k * 150} 54 L${k * 150} 150 M${k * 150 - 62} 102 L${k * 150 + 62} 102`} stroke="#9fc0ff" strokeWidth={3} /><path d={`M${k * 16} -102 L${k * 88} -102 M${k * 16} 102 L${k * 88} 102`} stroke="#c9d2dc" strokeWidth={10} /></g>)}</g>;
    case 'lungs': {
      const b = 1 + Math.sin(t * 3) * 0.05;
      return <g transform={`scale(${b})`}><path d="M0 -130 L0 -40 M0 -40 L-34 0 M0 -40 L34 0" stroke="#fff" strokeWidth={30} strokeLinecap="round" fill="none" /><path d="M-22 -60 Q-120 -90 -130 40 Q-134 120 -60 110 Q-16 100 -22 40 Z" fill="#f08a9a" stroke="#fff" strokeWidth={10} /><path d="M22 -60 Q120 -90 130 40 Q134 120 60 110 Q16 100 22 40 Z" fill="#f08a9a" stroke="#fff" strokeWidth={10} /><path d="M-22 -60 Q-120 -90 -130 40 Q-134 120 -60 110 Q-16 100 -22 40 Z" fill="#f08a9a" {...S} /><path d="M22 -60 Q120 -90 130 40 Q134 120 60 110 Q16 100 22 40 Z" fill="#f08a9a" {...S} /><path d="M0 -130 L0 -40 M0 -40 L-34 0 M0 -40 L34 0" stroke="#f6c9d0" strokeWidth={18} strokeLinecap="round" fill="none" /><path d="M-60 10 l-30 30 M-56 50 l-24 24 M60 10 l30 30 M56 50 l24 24" stroke="#c8566a" strokeWidth={7} strokeLinecap="round" /></g>;
    }
    case 'thermo': {
      const cold = (text || '').trim().startsWith('-') || text === 'froid';
      const c = cold ? '#3f8ae0' : '#e02b20';
      const h = cold ? 50 : 170;
      return <g><rect x={-30} y={-150} width={60} height={230} rx={30} fill="#fff" {...S} strokeWidth={6} /><circle cx={0} cy={100} r={56} fill="#fff" {...S} strokeWidth={6} /><circle cx={0} cy={100} r={40} fill={c} /><rect x={-14} y={70 - h} width={28} height={h + 10} rx={12} fill={c} />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M30 ${-120 + i * 38} l22 0`} stroke={INK} strokeWidth={5} strokeLinecap="round" />)}</g>;
    }
    case 'helmet':
      return <g><circle r={120} fill="#eef2f6" {...S} strokeWidth={6} /><rect x={-70} y={96} width={140} height={44} rx={12} fill="#c9d2dc" {...S} /><path d="M-86 -30 Q0 -110 86 -30 Q96 50 0 66 Q-96 50 -86 -30 Z" fill="#1b2a4a" {...S} /><path d="M-56 -30 Q-20 -70 30 -64" stroke="#9fc0ff" strokeWidth={10} strokeLinecap="round" fill="none" /></g>;
    case 'orbit':
      return <g fill="none"><ellipse rx={150} ry={150} stroke="#fff" strokeWidth={5} strokeDasharray="18 16" opacity={0.75} /></g>;
    case 'molecule':
      return <g>{[[-70, -40, 0, 0], [0, 0, 80, -30], [0, 0, -20, 86], [80, -30, 120, 50]].map((l, i) => <path key={i} d={`M${l[0]} ${l[1]} L${l[2]} ${l[3]}`} stroke="#fff" strokeWidth={22} strokeLinecap="round" />)}{[[-70, -40, 0, 0], [0, 0, 80, -30], [0, 0, -20, 86], [80, -30, 120, 50]].map((l, i) => <path key={i} d={`M${l[0]} ${l[1]} L${l[2]} ${l[3]}`} stroke={INK} strokeWidth={12} strokeLinecap="round" />)}<circle cx={-70} cy={-40} r={40} fill="#7a4a2a" {...S} /><circle cx={0} cy={0} r={48} fill="#a8683a" {...S} /><circle cx={80} cy={-30} r={36} fill="#3f8ae0" {...S} /><circle cx={-20} cy={86} r={34} fill="#e02b20" {...S} /><circle cx={120} cy={50} r={30} fill="#7a4a2a" {...S} /></g>;
    case 'heartline': {
      const d = 'M-190 0 L-90 0 L-60 -30 L-30 0 L0 0 L24 -110 L56 90 L82 0 L190 0';
      return <g fill="none" strokeLinejoin="round" strokeLinecap="round"><rect x={-210} y={-130} width={420} height={240} rx={26} fill="#10221c" stroke="#fff" strokeWidth={8} /><path d={d} stroke="#3dff8a" strokeWidth={12} opacity={0.85 + Math.sin(t * 6) * 0.15} /></g>;
    }
    case 'flatline':
      return <g fill="none" strokeLinecap="round"><rect x={-210} y={-130} width={420} height={240} rx={26} fill="#10221c" stroke="#fff" strokeWidth={8} /><path d="M-190 0 L190 0" stroke="#ff4a3d" strokeWidth={12} /></g>;
    case 'ice':
      return <g><path d="M-110 -60 L-40 -120 L110 -90 L120 60 L50 120 L-100 90 Z" fill="#bfe6ff" stroke="#fff" strokeWidth={14} strokeLinejoin="round" /><path d="M-110 -60 L-40 -120 L110 -90 L120 60 L50 120 L-100 90 Z" fill="#bfe6ff" {...S} /><path d="M-110 -60 L40 -30 L110 -90 M40 -30 L50 120" stroke={INK} strokeWidth={4} fill="none" /><path d="M-70 -30 l40 8 M-60 20 l30 6" stroke="#fff" strokeWidth={10} strokeLinecap="round" /></g>;
    case 'bubbles':
      return <g>{[[-70, 40, 46], [30, 70, 34], [80, -10, 54], [-30, -50, 38], [10, -110, 26], [-90, -100, 20]].map((b, i) => { const k = (t * 0.9 + i * 0.23) % 1; return <g key={i} transform={`translate(${b[0] + Math.sin(t * 3 + i) * 6} ${b[1] - k * 40})`} opacity={1 - k * 0.5}><circle r={b[2]} fill="#bfe6ff" fillOpacity={0.55} stroke="#fff" strokeWidth={7} /><path d={`M${-b[2] * 0.5} ${-b[2] * 0.3} q${b[2] * 0.2} ${-b[2] * 0.4} ${b[2] * 0.6} ${-b[2] * 0.3}`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" /></g>; })}</g>;
    case 'venus':
      return <g><circle r={130} fill="#e8b45a" stroke="#fff" strokeWidth={8} /><path d="M-120 -40 Q-20 -80 120 -50 M-128 20 Q0 -20 128 20 M-110 70 Q0 40 110 76" stroke="#c98a2e" strokeWidth={16} fill="none" strokeLinecap="round" /><circle r={130} fill="none" stroke={INK} strokeWidth={5} /></g>;
    case 'mars':
      return <g><circle r={130} fill="#d2603a" stroke="#fff" strokeWidth={8} /><circle cx={-40} cy={-30} r={30} fill="#a8432a" /><circle cx={50} cy={40} r={22} fill="#a8432a" /><path d="M-60 -118 Q0 -96 60 -118" stroke="#fff" strokeWidth={14} fill="none" strokeLinecap="round" /><circle r={130} fill="none" stroke={INK} strokeWidth={5} /></g>;
    case 'saturn':
      return <g><ellipse rx={210} ry={52} fill="none" stroke="#fff" strokeWidth={30} transform="rotate(-18)" /><ellipse rx={210} ry={52} fill="none" stroke="#c9a25a" strokeWidth={20} transform="rotate(-18)" /><circle r={112} fill="#e8c98a" stroke="#fff" strokeWidth={8} /><path d="M-104 -30 Q0 -56 104 -30 M-110 16 Q0 -8 110 16 M-96 58 Q0 36 96 58" stroke="#c9a25a" strokeWidth={13} fill="none" strokeLinecap="round" /><circle r={112} fill="none" stroke={INK} strokeWidth={5} /><path d="M-200 65 A210 52 0 0 0 200 -65" fill="none" stroke="#c9a25a" strokeWidth={20} transform="rotate(-18) scale(1 -1) rotate(18)" opacity={0} /><path d="M-209 6 A210 52 0 0 0 209 6" fill="none" stroke="#fff" strokeWidth={30} transform="rotate(-18)" /><path d="M-209 6 A210 52 0 0 0 209 6" fill="none" stroke="#c9a25a" strokeWidth={20} transform="rotate(-18)" /></g>;
    case 'jupiter':
      return <g><circle r={150} fill="#e3b98c" stroke="#fff" strokeWidth={8} /><path d="M-140 -60 Q0 -84 140 -60 M-150 -6 Q0 -30 150 -6 M-140 56 Q0 32 140 56 M-110 104 Q0 84 110 104" stroke="#b5764a" strokeWidth={20} fill="none" strokeLinecap="round" /><ellipse cx={58} cy={26} rx={36} ry={22} fill="#c9432e" stroke={INK} strokeWidth={4} /><circle r={150} fill="none" stroke={INK} strokeWidth={5} /></g>;
    case 'neptune':
      return <g><circle r={120} fill="#3f6fe0" stroke="#fff" strokeWidth={8} /><path d="M-110 -30 Q0 -54 110 -30 M-112 34 Q0 12 112 34" stroke="#8fb4ff" strokeWidth={14} fill="none" strokeLinecap="round" /><circle r={120} fill="none" stroke={INK} strokeWidth={5} /></g>;
    case 'comet':
      return <g transform="rotate(35)"><path d="M0 -44 L-420 -14 L-300 0 L-460 30 L0 44 Z" fill="#bfe6ff" stroke="#fff" strokeWidth={6} opacity={0.85} strokeLinejoin="round" /><circle r={52} fill="#eaf6ff" stroke={INK} strokeWidth={5} /><circle cx={-12} cy={-10} r={12} fill="#9fc4e0" /><circle cx={16} cy={14} r={8} fill="#9fc4e0" /></g>;
    case 'bird': {
      const f = Math.sin(t * 9) * 34;
      return <g><path d={`M-30 0 L-150 ${-50 - f} L-70 30 Z`} fill="#f4efd8" {...S} /><path d={`M30 0 L150 ${-50 - f} L70 30 Z`} fill="#f4efd8" {...S} /><ellipse rx={74} ry={40} fill="#f4efd8" {...S} /><circle cx={70} cy={-24} r={30} fill="#f4efd8" {...S} /><path d="M96 -30 L140 -20 L98 -10 Z" fill="#f2a03a" {...S} /><circle cx={78} cy={-30} r={6} fill={INK} /><path d="M-70 0 L-130 20 L-76 26 Z" fill="#f4efd8" {...S} /></g>;
    }
    case 'turtle':
      return <g><path d="M-120 30 L-190 80 L-110 70 Z M70 50 L120 110 L130 46 Z M-60 -40 L-110 -100 L-30 -60 Z" fill="#6fae5a" {...S} /><ellipse cx={130} cy={-6} rx={46} ry={34} fill="#6fae5a" {...S} /><circle cx={146} cy={-14} r={6} fill={INK} /><ellipse rx={120} ry={84} fill="#3f8a4a" {...S} /><path d="M-60 -60 L-30 0 L-70 56 M30 -74 L20 0 L50 66 M-30 0 L20 0 M-112 0 L-30 0 M20 0 L112 0" stroke="#2b5f33" strokeWidth={7} fill="none" strokeLinecap="round" /></g>;
    case 'satellite':
      return <g transform="rotate(-20)"><rect x={-210} y={-44} width={130} height={88} fill="#3f6fe0" stroke="#fff" strokeWidth={6} /><rect x={80} y={-44} width={130} height={88} fill="#3f6fe0" stroke="#fff" strokeWidth={6} /><path d="M-166 -44 V44 M-124 -44 V44 M124 -44 V44 M166 -44 V44 M-210 0 H-80 M80 0 H210" stroke="#bfd4ff" strokeWidth={4} /><rect x={-80} y={-8} width={160} height={16} fill="#8f8f95" stroke={INK} strokeWidth={4} /><rect x={-56} y={-66} width={112} height={132} rx={14} fill="#e9e2d0" stroke="#fff" strokeWidth={8} /><rect x={-56} y={-66} width={112} height={132} rx={14} fill="#e9e2d0" {...S} /><circle cy={-96} r={26} fill="#cfd4dc" {...S} /><path d="M0 -70 V-96" stroke={INK} strokeWidth={5} /><circle cx={0} cy={10} r={20} fill="#d9a62b" {...S} /></g>;
    case 'magfield':
      return <g fill="none" strokeLinecap="round">{[150, 215, 280].map((r, i) => <g key={i} opacity={0.85 + 0.15 * Math.sin(t * 2.2 - i * 0.9)}><path d={`M0 ${-r * 0.42} C${r * 1.5} ${-r * 1.25} ${r * 1.5} ${r * 1.25} 0 ${r * 0.42}`} stroke="#7fe0ff" strokeWidth={12} /><path d={`M0 ${-r * 0.42} C${-r * 1.5} ${-r * 1.25} ${-r * 1.5} ${r * 1.25} 0 ${r * 0.42}`} stroke="#7fe0ff" strokeWidth={12} /></g>)}</g>;
    case 'glass':
      return <g><path d="M-70 -110 L70 -110 L56 60 Q0 84 -56 60 Z" fill="#eaf6ff" fillOpacity={0.55} stroke="#fff" strokeWidth={12} strokeLinejoin="round" /><path d="M-62 -30 L62 -30 L56 60 Q0 84 -56 60 Z" fill="#e0a83a" /><path d="M-70 -110 L70 -110 L56 60 Q0 84 -56 60 Z" fill="none" {...S} /><rect x={-34} y={-58} width={30} height={30} rx={5} fill="#fff" fillOpacity={0.85} stroke={INK} strokeWidth={3} transform="rotate(12 -19 -43)" /><rect x={6} y={-50} width={28} height={28} rx={5} fill="#fff" fillOpacity={0.85} stroke={INK} strokeWidth={3} transform="rotate(-10 20 -36)" /></g>;
    case 'sled': {
      const fl = 1 + Math.sin(t * 30) * 0.15;
      return <g><rect x={-240} y={70} width={480} height={14} fill="#8f8f95" stroke={INK} strokeWidth={4} /><path d={`M-150 -20 L${-150 - 150 * fl} 10 L-150 44 Z`} fill="#ffb02e" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><path d={`M-150 -4 L${-150 - 80 * fl} 12 L-150 30 Z`} fill="#fff3b0" /><rect x={-150} y={-36} width={130} height={90} rx={12} fill="#c9432e" {...S} /><path d="M-20 54 L-20 -10 L150 20 L170 54 Z" fill="#cfd4dc" {...S} /><rect x={-10} y={-100} width={26} height={120} rx={6} fill="#5a5f6a" {...S} /><circle cx={50} cy={-70} r={34} fill="#f2c9a0" {...S} /><path d="M18 -84 Q50 -124 84 -84 Z" fill="#e9e2d0" {...S} /><rect x={22} y={-40} width={62} height={70} rx={10} fill="#2f6fd6" {...S} /><path d="M24 -36 L82 26 M82 -36 L24 26" stroke={INK} strokeWidth={7} /><circle cx={-100} cy={62} r={16} fill={INK} /><circle cx={110} cy={62} r={16} fill={INK} /></g>;
    }
    case 'coaster':
      return <g><path d="M-230 110 Q-120 -190 0 20 Q110 190 230 -110" fill="none" stroke="#fff" strokeWidth={26} strokeLinecap="round" /><path d="M-230 110 Q-120 -190 0 20 Q110 190 230 -110" fill="none" stroke="#c9432e" strokeWidth={14} strokeLinecap="round" /><path d="M-180 130 V20 M-90 130 V-70 M0 130 V30 M100 130 V100 M190 130 V-40" stroke={INK} strokeWidth={6} /><g transform="translate(-112 -92) rotate(-8)"><rect x={-46} y={-30} width={92} height={46} rx={10} fill="#ffd24a" {...S} /><circle cx={-14} cy={-44} r={16} fill="#f2c9a0" {...S} /><circle cx={22} cy={-44} r={16} fill="#c98f62" {...S} /></g></g>;
    case 'jet':
      return <g transform="rotate(-24)"><path d="M-200 0 L-110 -26 L120 -26 L230 0 L120 26 L-110 26 Z" fill="#aab4c4" stroke="#fff" strokeWidth={8} strokeLinejoin="round" /><path d="M-40 -20 L-130 -150 L-70 -150 L60 -24 Z M-40 20 L-130 150 L-70 150 L60 24 Z" fill="#8f9aad" {...S} /><path d="M-200 0 L-110 -26 L120 -26 L230 0 L120 26 L-110 26 Z" fill="#aab4c4" {...S} /><path d="M-180 -10 L-230 -70 L-190 -70 L-130 -22 Z" fill="#8f9aad" {...S} /><path d="M70 -22 Q120 -50 160 -18 Z" fill="#5fd0ff" {...S} /><path d={`M-200 -12 L${-290 - Math.sin(t * 30) * 20} 0 L-200 12 Z`} fill="#ffb02e" stroke={INK} strokeWidth={4} /></g>;
    case 'seatbelt':
      return <g><rect x={-110} y={-120} width={220} height={250} rx={40} fill="#5a5f6a" {...S} /><rect x={-80} y={-170} width={160} height={70} rx={24} fill="#5a5f6a" {...S} /><path d="M-96 -110 L70 110" stroke="#fff" strokeWidth={50} strokeLinecap="round" /><path d="M-96 -110 L70 110" stroke="#2b2118" strokeWidth={38} strokeLinecap="round" /><path d="M-90 80 H96" stroke="#fff" strokeWidth={44} strokeLinecap="round" /><path d="M-90 80 H96" stroke="#2b2118" strokeWidth={32} strokeLinecap="round" /><rect x={50} y={56} width={64} height={50} rx={8} fill="#c9432e" {...S} /></g>;
    case 'scutum':
      return <g><rect x={-80} y={-130} width={160} height={260} rx={30} fill="#b7272a" {...S} strokeWidth={7} /><rect x={-66} y={-116} width={132} height={232} rx={22} fill="none" stroke="#e8b93a" strokeWidth={6} /><circle r={30} fill="#c9c9d2" {...S} /><path d="M0 -40 L0 -100 M-14 -84 L0 -104 L14 -84 M0 40 L0 100 M-14 84 L0 104 L14 84 M-34 -14 L-60 -40 M34 -14 L60 -40 M-34 14 L-60 40 M34 14 L60 40" stroke="#e8b93a" strokeWidth={7} fill="none" strokeLinecap="round" /></g>;
    case 'pack':
      return <g><path d="M-10 150 L-10 -150" stroke={INK} strokeWidth={22} strokeLinecap="round" /><path d="M-10 150 L-10 -150" stroke="#8a5a2b" strokeWidth={12} strokeLinecap="round" /><path d="M-70 -110 L50 -110" stroke={INK} strokeWidth={20} strokeLinecap="round" /><path d="M-70 -110 L50 -110" stroke="#8a5a2b" strokeWidth={10} strokeLinecap="round" /><path d="M-90 -90 Q-110 0 -80 60 L30 60 Q60 0 40 -90 Z" fill="#a8794f" {...S} /><path d="M-86 -30 L36 -30" stroke={INK} strokeWidth={5} /><rect x={30} y={-80} width={70} height={90} rx={14} fill="#c9a25a" {...S} /><path d="M60 20 Q110 30 100 80 Q90 110 50 100 Q20 90 30 50 Z" fill="#8f8f95" {...S} /><circle cx={-110} cy={30} r={34} fill="#6b4a2b" {...S} /></g>;
    case 'tent':
      return <g><path d="M-150 100 L0 -110 L150 100 Z" fill="#c9a27a" {...S} strokeWidth={6} /><path d="M-30 100 L0 -10 L30 100 Z" fill="#4a3220" {...S} /><path d="M0 -110 L0 -10" stroke={INK} strokeWidth={5} /><path d="M-150 100 L-190 120 M150 100 L190 120" stroke={INK} strokeWidth={6} strokeLinecap="round" /></g>;
    case 'shovel':
      return <g transform="rotate(28)"><path d="M0 -150 L0 60" stroke={INK} strokeWidth={24} strokeLinecap="round" /><path d="M0 -150 L0 60" stroke="#a8713f" strokeWidth={13} strokeLinecap="round" /><path d="M-30 -150 L30 -150" stroke={INK} strokeWidth={22} strokeLinecap="round" /><path d="M-50 50 L50 50 L44 120 Q0 170 -44 120 Z" fill="#aab4c4" {...S} /></g>;
    case 'millstone':
      return <g><ellipse cx={0} cy={50} rx={120} ry={46} fill="#8f8a80" {...S} /><rect x={-120} y={10} width={240} height={40} fill="#8f8a80" /><path d="M-120 10 L-120 50 M120 10 L120 50" stroke={INK} strokeWidth={5} /><ellipse cx={0} cy={10} rx={120} ry={46} fill="#b0aa9e" {...S} /><ellipse cx={0} cy={-30} rx={100} ry={38} fill="#9a948a" {...S} /><ellipse cx={0} cy={-30} rx={22} ry={9} fill={INK} /><path d="M70 -40 L130 -110" stroke={INK} strokeWidth={20} strokeLinecap="round" /><path d="M70 -40 L130 -110" stroke="#a8713f" strokeWidth={10} strokeLinecap="round" /></g>;
    case 'club':
      return <g transform="rotate(35)"><path d="M-16 150 L16 150 L44 -110 Q40 -160 0 -160 Q-40 -160 -44 -110 Z" fill="#8a5a2b" {...S} strokeWidth={6} /><path d="M-18 60 L18 60 M-10 -60 q10 -14 22 0 M-24 -110 q12 -12 24 0" stroke={INK} strokeWidth={4} fill="none" /></g>;
    case 'shoe':
      return <g><path d="M-110 -60 L-30 -60 L-10 0 Q80 6 110 40 Q120 70 100 80 L-110 80 Z" fill="#3a3f4a" stroke="#fff" strokeWidth={8} strokeLinejoin="round" /><path d="M-110 56 L106 56" stroke="#fff" strokeWidth={10} /><path d="M-6 6 l34 -18 M24 14 l30 -16" stroke="#fff" strokeWidth={6} strokeLinecap="round" /></g>;
    case 'stormcloud':
      return <g><g fill="#3a4258" stroke="#fff" strokeWidth={8}><ellipse cx={0} cy={20} rx={170} ry={60} /><ellipse cx={-90} cy={-30} rx={90} ry={66} /><ellipse cx={60} cy={-50} rx={110} ry={80} /></g><g fill="#3a4258"><ellipse cx={0} cy={20} rx={166} ry={56} /><ellipse cx={-90} cy={-30} rx={86} ry={62} /><ellipse cx={60} cy={-50} rx={106} ry={76} /></g></g>;
    case 'lichtenberg':
      return <g fill="none" stroke="#e0352b" strokeLinecap="round" strokeLinejoin="round"><circle r={150} fill="#f2c9a0" stroke={INK} strokeWidth={6} /><path d="M0 120 L-6 40 L10 -20 L-4 -110 M-6 40 L-60 10 L-100 -30 M-60 10 L-70 60 M10 -20 L60 -50 L110 -40 M60 -50 L70 -100 M-4 -70 L-50 -100 M10 -20 L50 20 L90 40 M50 20 L40 70" strokeWidth={9} /></g>;
    case 'lead':
      return <g><path d="M-150 60 Q-160 100 -90 104 L100 104 Q170 100 150 60 Q100 40 60 50 L40 -10 L-40 -10 L-60 50 Q-110 40 -150 60 Z" fill="#aab4c4" {...S} /><path d="M-60 -10 L-80 -90 L80 -90 L60 -10 Z" fill="#8f9aad" {...S} /><path d="M-56 -70 L10 -70" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.7} /></g>;
    case 'spleen':
      return <g><path d="M-90 -40 Q-60 -120 30 -100 Q110 -80 100 10 Q90 100 0 110 Q-70 110 -60 40 Q-50 0 -90 -40 Z" fill="#8a2a4a" stroke="#fff" strokeWidth={10} strokeLinejoin="round" /><path d="M-90 -40 Q-60 -120 30 -100 Q110 -80 100 10 Q90 100 0 110 Q-70 110 -60 40 Q-50 0 -90 -40 Z" fill="#8a2a4a" {...S} /><path d="M-30 -60 Q30 -70 60 -20" stroke="#c9607a" strokeWidth={12} fill="none" strokeLinecap="round" /></g>;
    case 'ear':
      return <g><path d="M-30 -130 Q70 -150 80 -40 Q84 30 30 70 Q20 120 -20 130 Q-60 130 -60 90 Q-20 80 -10 30 Q-70 -10 -70 -70 Q-70 -120 -30 -130 Z" fill="#f2c9a0" stroke="#fff" strokeWidth={10} strokeLinejoin="round" /><path d="M-30 -130 Q70 -150 80 -40 Q84 30 30 70 Q20 120 -20 130 Q-60 130 -60 90 Q-20 80 -10 30 Q-70 -10 -70 -70 Q-70 -120 -30 -130 Z" fill="#f2c9a0" {...S} /><path d="M-30 -80 Q30 -100 40 -40 Q40 0 10 20 M-10 -40 Q10 -40 6 -10" stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" /></g>;
    case 'tree':
      return <g><rect x={-24} y={10} width={48} height={150} fill="#8a5a2b" {...S} /><g fill="#58a646" {...S}><circle cx={0} cy={-70} r={100} /><circle cx={-80} cy={-10} r={66} /><circle cx={80} cy={-10} r={66} /></g></g>;
    case 'seal':
      return <g><path d="M-150 40 Q-140 -50 -40 -60 Q20 -110 90 -90 Q150 -70 140 -20 Q130 20 80 20 Q60 70 -40 80 Q-110 84 -150 40 Z" fill="#8f9aad" stroke="#fff" strokeWidth={10} strokeLinejoin="round" /><path d="M-150 40 Q-140 -50 -40 -60 Q20 -110 90 -90 Q150 -70 140 -20 Q130 20 80 20 Q60 70 -40 80 Q-110 84 -150 40 Z" fill="#8f9aad" {...S} /><path d="M-150 40 l-50 -30 l10 50 l-30 30 l60 -10 Z" fill="#8f9aad" {...S} /><path d="M10 60 l30 50 l30 -30 Z" fill="#7a8598" {...S} /><circle cx={100} cy={-50} r={9} fill={INK} /><ellipse cx={140} cy={-30} rx={10} ry={7} fill={INK} /><path d="M120 -20 l34 -6 M120 -14 l34 6" stroke={INK} strokeWidth={3} /></g>;
    case 'lander':
      return <g><path d="M-60 -150 L60 -150 L40 -110 L-40 -110 Z" fill="#c9c9d2" {...S} /><ellipse cx={0} cy={-150} rx={90} ry={16} fill="#e8e3d0" {...S} /><circle cy={-30} r={90} fill="#d9d2bd" stroke="#fff" strokeWidth={10} /><circle cy={-30} r={90} fill="#d9d2bd" {...S} /><circle cx={-30} cy={-40} r={22} fill="#1b2a4a" {...S} /><circle cx={36} cy={-10} r={14} fill="#1b2a4a" {...S} /><path d="M-84 -30 Q0 0 84 -30" stroke={INK} strokeWidth={4} fill="none" /><path d="M-150 90 Q-150 50 0 50 Q150 50 150 90 Q150 120 0 120 Q-150 120 -150 90 Z" fill="#aab4c4" {...S} /><path d="M-70 50 L-50 20 M70 50 L50 20" stroke={INK} strokeWidth={8} /></g>;
    default:
      return null;
  }
};
