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
  [6, 18, 5, 15, 0, 'gold'], [14, 72, 4, 18, -8, 'sky'],
  [22, 38, 4, 13, -14, 'gold'], [31, 86, 5, 18, -4, 'sky'],
  [38, 12, 4, 14, -18, 'gold'], [46, 58, 4, 15, -10, 'sky'],
  [54, 28, 5, 17, -22, 'gold'], [61, 80, 4, 13, -6, 'sky'],
  [68, 44, 4, 15, -16, 'gold'], [74, 10, 5, 13, -2, 'sky'],
  [81, 64, 4, 17, -12, 'gold'], [88, 32, 4, 14, -20, 'sky'],
  [93, 84, 5, 16, -9, 'gold'], [11, 48, 4, 19, -26, 'sky'],
  [49, 92, 4, 13, -15, 'gold'], [96, 52, 4, 15, -5, 'sky'],
];

// Twinkling starfield: [left%, top%, sizePx, durationS, delayS]
const STARS = [
  [4,6,3,2.4,0],[9,22,2,3.1,-1],[13,9,4,2.8,-2],[18,34,2,3.6,-.5],[23,14,3,2.2,-1.4],
  [27,46,2,3.3,-2.2],[32,7,3,2.6,-.8],[36,28,2,3.9,-1.8],[41,16,4,2.5,-.3],[45,52,2,3.2,-2.6],
  [49,10,3,2.9,-1.1],[53,36,2,3.5,-.6],[57,20,4,2.3,-2.4],[61,58,2,3.8,-1.6],[65,12,3,2.7,-.9],
  [69,40,2,3.4,-2.9],[73,24,4,2.4,-.2],[77,64,2,3.7,-1.3],[81,15,3,2.8,-2.1],[85,44,2,3.1,-.7],
  [89,8,4,2.6,-1.9],[93,30,2,3.6,-2.8],[96,56,3,2.5,-.4],[7,62,2,3.3,-2.3],[16,78,3,2.7,-1.2],
  [29,70,2,3.8,-.1],[39,84,4,2.4,-2.7],[52,76,2,3.5,-1.5],[63,88,3,2.9,-.6],[75,80,2,3.2,-2],
  [86,72,4,2.6,-1],[95,90,2,3.9,-2.5],[12,92,3,2.8,-.8],[34,96,2,3.4,-1.7],[58,94,3,2.5,-2.2],
  [70,96,2,3.6,-.9],[2,44,3,2.7,-1.4],[98,18,3,3,-2.6],
];

const AnimatedBackground = () => (
  <div className="animated-bg" aria-hidden="true">
    {/* Drifting nebula glows */}
    <div className="light-ray" />
    <div className="aurora-blob aurora-azure" />
    <div className="aurora-blob aurora-sky" />
    <div className="aurora-blob aurora-gold" />
    <div className="aurora-blob aurora-indigo" />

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
        <circle className="moon-glow" cx="1246" cy="138" r="118" />
        <g mask="url(#crescentMask)">
          <circle cx="1246" cy="138" r="76" fill="url(#moonGrad)" />
          <circle cx="1228" cy="112" r="9" fill="rgba(150,115,64,.35)" />
          <circle cx="1244" cy="152" r="6" fill="rgba(150,115,64,.30)" />
          <circle cx="1218" cy="140" r="5" fill="rgba(150,115,64,.28)" />
          <circle cx="1258" cy="96" r="4" fill="rgba(150,115,64,.25)" />
        </g>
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
        <path key={i} className="sparkle-star" style={{animationDelay:`${i*0.7}s`}} transform={`translate(${x} ${y})`} d="M0 -11 L2.6 -2.6 L11 0 L2.6 2.6 L0 11 L-2.6 2.6 L-11 0 L-2.6 -2.6 Z" />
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

    {/* Twinkling stars */}
    {STARS.map(([left, top, size, duration, delay], i) => (
      <span key={`star-${i}`} className="aurora-star" style={{ left: `${left}%`, top: `${top}%`, width: Math.max(1, size - 1), height: Math.max(1, size - 1), animationDuration: `${duration}s`, animationDelay: `${delay}s` }} />
    ))}

    {/* Occasional shooting star */}
    <span className="shooting-star" />
    <span className="shooting-star shooting-star-b" />

    {/* Vignette keeps edges deep so text stays readable */}
    <div className="aurora-vignette" />
  </div>
);

export default AnimatedBackground;
