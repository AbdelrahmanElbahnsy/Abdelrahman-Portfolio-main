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
    <div className="aurora-blob aurora-azure" />
    <div className="aurora-blob aurora-sky" />
    <div className="aurora-blob aurora-gold" />
    <div className="aurora-blob aurora-indigo" />

    {/* Faint technical grid */}
    <div className="aurora-grid" />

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
