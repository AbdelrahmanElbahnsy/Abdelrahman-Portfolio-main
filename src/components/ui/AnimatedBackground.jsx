import React from 'react';

/**
 * AnimatedBackground — CSS-only aurora layer.
 * Deep muted sky-navy gradient base, soft nebula glows, rotating orbit
 * rings, a faint technical grid and floating dust particles.
 * All motion is transform/opacity keyframes (GPU-composited):
 * no canvas, no JS animation loop, no extra libraries.
 * Styles live in index.css under "ANIMATED BACKGROUND".
 */

// Static particle field: [left%, top%, sizePx, durationS, delayS, tone]
const PARTICLES = [
  [6, 18, 5, 36.0, 0, 'gold'], [14, 72, 4, 43.2, -8, 'sky'],
  [22, 38, 4, 31.2, -14, 'gold'], [31, 86, 5, 43.2, -4, 'sky'],
  [38, 12, 4, 33.6, -18, 'gold'], [46, 58, 4, 36.0, -10, 'sky'],
  [54, 28, 5, 40.8, -22, 'gold'], [61, 80, 4, 31.2, -6, 'sky'],
  [68, 44, 4, 36.0, -16, 'gold'], [74, 10, 5, 31.2, -2, 'sky'],
  [81, 64, 4, 40.8, -12, 'gold'], [88, 32, 4, 33.6, -20, 'sky'],
  [93, 84, 5, 38.4, -9, 'gold'], [11, 48, 4, 45.6, -26, 'sky'],
  [49, 92, 4, 31.2, -15, 'gold'], [96, 52, 4, 36.0, -5, 'sky'],
];

// Twinkling starfield: [left%, top%, sizePx, durationS, delayS]
const STARS = [
  [4, 6, 3, 6.2, 0],[9, 22, 2, 8.1, -1],[13, 9, 4, 7.3, -2],[18, 34, 2, 9.4, -.5],[23, 14, 3, 5.7, -1.4],
  [27, 46, 2, 8.6, -2.2],[32, 7, 3, 6.8, -.8],[36, 28, 2, 10.1, -1.8],[41, 16, 4, 6.5, -.3],[45, 52, 2, 8.3, -2.6],
  [49, 10, 3, 7.5, -1.1],[53, 36, 2, 9.1, -.6],[57, 20, 4, 6.0, -2.4],[61, 58, 2, 9.9, -1.6],[65, 12, 3, 7.0, -.9],
  [69, 40, 2, 8.8, -2.9],[73, 24, 4, 6.2, -.2],[77, 64, 2, 9.6, -1.3],[81, 15, 3, 7.3, -2.1],[85, 44, 2, 8.1, -.7],
  [89, 8, 4, 6.8, -1.9],[93, 30, 2, 9.4, -2.8],[96, 56, 3, 6.5, -.4],[7, 62, 2, 8.6, -2.3],[16, 78, 3, 7.0, -1.2],
  [29, 70, 2, 9.9, -.1],[39, 84, 4, 6.2, -2.7],[52, 76, 2, 9.1, -1.5],[63, 88, 3, 7.5, -.6],[75, 80, 2, 8.3, -2],
  [86, 72, 4, 6.8, -1],[95, 90, 2, 10.1, -2.5],[12, 92, 3, 7.3, -.8],[34, 96, 2, 8.8, -1.7],[58, 94, 3, 6.5, -2.2],
  [70, 96, 2, 9.4, -.9],[2, 44, 3, 7.0, -1.4],[98, 18, 3, 7.8, -2.6],
];

// Faint distant stars: [left%, top%, sizePx, baseOpacity] — barely-there depth layer
const DISTANT_STARS = [
  [3,14,1,.35],[8,40,1,.28],[12,58,1,.4],[17,24,1,.3],[21,66,1,.36],[26,30,1,.26],
  [30,52,1,.38],[35,18,1,.3],[40,44,1,.34],[44,70,1,.27],[48,26,1,.4],[52,62,1,.3],
  [56,34,1,.36],[60,74,1,.28],[64,22,1,.38],[68,54,1,.3],[72,36,1,.34],[76,82,1,.27],
  [80,26,1,.4],[84,58,1,.3],[88,76,1,.35],[92,42,1,.28],[97,68,1,.37],[6,84,1,.3],
  [24,90,1,.33],[46,88,1,.29],[66,92,1,.36],[90,94,1,.3],[14,4,1,.34],[55,6,1,.3],
  [78,4,1,.36],[38,60,1,.26],[50,44,1,.31],[83,88,1,.33],
];

const AnimatedBackground = () => (
  <div className="animated-bg" aria-hidden="true">
    {/* Drifting nebula glows */}
    <div className="light-ray" />
    <div className="aurora-blob aurora-azure" />
    <div className="aurora-blob aurora-sky" />
    <div className="aurora-blob aurora-gold" />
    <div className="aurora-blob aurora-indigo" />

    {/* Milky-way band: soft diagonal river of faint light */}
    <div className="milky-way" />

    {/* Faint technical grid */}
    <div className="aurora-grid" />

    {/* Solar-system scene: crescent moon, ringed planet, constellation */}
    <svg className="space-scene" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="moonGrad" cx="35%" cy="32%" r="80%">
          <stop offset="0%" stopColor="#fff7dd" /><stop offset="55%" stopColor="#ecd9a8" /><stop offset="100%" stopColor="#b8945a" />
        </radialGradient>
        <radialGradient id="saturnGrad" cx="32%" cy="30%" r="85%">
          <stop offset="0%" stopColor="#f3dfba" /><stop offset="55%" stopColor="#c8a26e" /><stop offset="100%" stopColor="#7d5a33" />
        </radialGradient>
        <radialGradient id="planetGrad" cx="32%" cy="30%" r="85%">
          <stop offset="0%" stopColor="#cfe9fb" /><stop offset="55%" stopColor="#5f9fd0" /><stop offset="100%" stopColor="#1d4e79" />
        </radialGradient>
        <radialGradient id="fullMoonGrad" cx="36%" cy="32%" r="82%">
          <stop offset="0%" stopColor="#fffaf0" /><stop offset="58%" stopColor="#efe0ba" /><stop offset="100%" stopColor="#c2a068" />
        </radialGradient>
        <linearGradient id="terminatorGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="52%" stopColor="rgba(70,52,28,0)" /><stop offset="88%" stopColor="rgba(70,52,28,.34)" /><stop offset="100%" stopColor="rgba(70,52,28,.5)" />
        </linearGradient>
        <mask id="crescentMask"><rect width="1440" height="900" fill="white" /><circle cx="1292" cy="112" r="68" fill="black" /></mask>
      </defs>
      <g className="constellation">
        <polyline points="90,150 170,105 255,140 330,82 420,120" fill="none" />
        {[[90,150],[170,105],[255,140],[330,82],[420,120]].map(([x,y],i)=>(<circle key={i} cx={x} cy={y} r={i%2?3:4} />))}
      </g>
      <g className="constellation constellation-b">
        <polyline points="1010,720 1100,665 1185,705 1270,640" fill="none" />
        {[[1010,720],[1100,665],[1185,705],[1270,640]].map(([x,y],i)=>(<circle key={i} cx={x} cy={y} r="3" />))}
      </g>
      <g className="moon-wrap">
        <circle className="moon-halo-outer" cx="1246" cy="138" r="168" />
        <circle className="moon-glow" cx="1246" cy="138" r="118" />
        {/* Earthshine: the dark side of the moon, faintly visible like the real sky */}
        <circle cx="1246" cy="138" r="76" fill="rgba(190,205,228,.10)" />
        <circle cx="1246" cy="138" r="76" fill="none" stroke="rgba(220,232,248,.16)" strokeWidth="1" />
        <g mask="url(#crescentMask)">
          <circle cx="1246" cy="138" r="76" fill="url(#moonGrad)" />
          {/* Maria (dark lunar seas) */}
          <ellipse cx="1224" cy="104" rx="20" ry="14" fill="rgba(146,118,74,.30)" transform="rotate(-24 1224 104)" />
          <ellipse cx="1236" cy="150" rx="16" ry="21" fill="rgba(146,118,74,.26)" transform="rotate(14 1236 150)" />
          <ellipse cx="1214" cy="132" rx="10" ry="8" fill="rgba(146,118,74,.24)" />
          {/* Craters with a lit rim */}
          {[[1228,112,9],[1244,152,6],[1218,140,5],[1258,96,4],[1232,178,5],[1208,116,3.5],[1252,128,3]].map(([x,y,r],i)=>(
            <g key={i}>
              <circle cx={x} cy={y} r={r} fill="rgba(138,106,58,.34)" />
              <path d={`M ${x-r} ${y} A ${r} ${r} 0 0 1 ${x+r} ${y}`} fill="none" stroke="rgba(255,248,224,.5)" strokeWidth="1.1" />
            </g>
          ))}
          {/* Terminator shading toward the dark side */}
          <circle cx="1246" cy="138" r="76" fill="url(#terminatorGrad)" />
        </g>
      </g>
      {/* Small distant full moon */}
      <g className="full-moon-wrap">
        <circle className="full-moon-glow" cx="648" cy="168" r="52" />
        <circle cx="648" cy="168" r="27" fill="url(#fullMoonGrad)" />
        <ellipse cx="640" cy="158" rx="8" ry="6" fill="rgba(146,118,74,.26)" transform="rotate(-20 640 158)" />
        <circle cx="656" cy="176" r="4" fill="rgba(138,106,58,.3)" />
        <circle cx="638" cy="180" r="3" fill="rgba(138,106,58,.28)" />
        <circle cx="652" cy="152" r="2.4" fill="rgba(138,106,58,.24)" />
      </g>
      <g className="saturn-wrap">
        <ellipse className="saturn-ring-back" cx="190" cy="610" rx="86" ry="22" />
        <circle cx="190" cy="610" r="38" fill="url(#saturnGrad)" />
        <path d="M154 598 Q190 586 226 598" stroke="rgba(125,90,51,.45)" strokeWidth="5" fill="none" />
        <path d="M156 620 Q190 632 224 620" stroke="rgba(255,240,210,.35)" strokeWidth="4" fill="none" />
        <path className="saturn-ring-front" d="M104 610 A86 22 0 0 0 276 610" fill="none" />
      </g>
      <g className="small-planet-wrap">
        <circle cx="1160" cy="430" r="17" fill="url(#planetGrad)" />
        <ellipse cx="1160" cy="430" rx="34" ry="9" className="small-planet-ring" />
      </g>
      {[[520,150],[700,90],[860,190],[300,330],[980,300],[620,760]].map(([x,y],i)=>(
        <path key={i} className="sparkle-star" style={{animationDelay:`${i*1.6}s`}} transform={`translate(${x} ${y})`} d="M0 -11 L2.6 -2.6 L11 0 L2.6 2.6 L0 11 L-2.6 2.6 L-11 0 L-2.6 -2.6 Z" />
      ))}
    </svg>

    {/* Rotating orbit rings with moon/planet dots */}
    <div className="orbit-ring orbit-ring-a">
      <span className="orbit-dot orbit-dot-gold" />
      <span className="orbit-dot orbit-dot-sky orbit-dot-opposite" />
    </div>
    <div className="orbit-ring orbit-ring-b">
      <span className="orbit-dot orbit-dot-sky" />
      <span className="orbit-dot orbit-dot-moon orbit-dot-opposite" />
    </div>
    <div className="orbit-ring orbit-ring-c">
      <span className="orbit-dot orbit-dot-gold" />
    </div>

    {/* Floating dust */}
    {PARTICLES.map(([left, top, size, duration, delay, tone], i) => (
      <span
        key={i}
        className={`aurora-particle aurora-particle-${tone}${i % 2 ? ' aurora-particle-mobile-hide' : ''}`}
        style={{
          left: `${left}%`,
          top: `${top}%`,
          width: Math.max(2, size - 2),
          height: Math.max(2, size - 2),
          animationDuration: `${duration}s`,
          animationDelay: `${delay}s`,
        }}
      />
    ))}

    {/* Faint distant stars (depth layer, almost still) */}
    {DISTANT_STARS.map(([left, top, size, opacity], i) => (
      <span key={`distant-${i}`} className="aurora-star aurora-star-distant" style={{ left: `${left}%`, top: `${top}%`, width: size, height: size, opacity, animationDuration: `${9 + (i % 5) * 1.7}s`, animationDelay: `${-i * 0.9}s` }} />
    ))}

    {/* Twinkling stars */}
    {STARS.map(([left, top, size, duration, delay], i) => (
      <span key={`star-${i}`} className={`aurora-star${i % 4 === 1 ? ' aurora-star-warm' : i % 4 === 3 ? ' aurora-star-cool' : ''}`} style={{ left: `${left}%`, top: `${top}%`, width: Math.max(1, size - 1), height: Math.max(1, size - 1), animationDuration: `${duration}s`, animationDelay: `${delay}s` }} />
    ))}

    {/* Occasional shooting star */}
    <span className="shooting-star" />
    <span className="shooting-star shooting-star-b" />

    {/* Vignette keeps edges deep so text stays readable */}
    <div className="aurora-vignette" />
  </div>
);

export default AnimatedBackground;
