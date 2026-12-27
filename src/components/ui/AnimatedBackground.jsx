import React from 'react';

/**
 * AnimatedBackground — CSS-only aurora layer.
 * Deep charcoal-emerald base, drifting aurora glows, rotating orbit
 * rings, a faint technical grid and floating dust particles.
 * All motion is transform/opacity keyframes (GPU-composited):
 * no canvas, no JS animation loop, no extra libraries.
 * Styles live in index.css under "ANIMATED BACKGROUND".
 */

// Static particle field: [left%, top%, sizePx, durationS, delayS, tone]
const PARTICLES = [
  [6, 18, 3, 26, 0, 'gold'], [14, 72, 2, 32, -8, 'teal'],
  [22, 38, 2, 24, -14, 'gold'], [31, 86, 3, 36, -4, 'teal'],
  [38, 12, 2, 28, -18, 'gold'], [46, 58, 2, 30, -10, 'teal'],
  [54, 28, 3, 34, -22, 'gold'], [61, 80, 2, 25, -6, 'teal'],
  [68, 44, 2, 31, -16, 'gold'], [74, 10, 3, 27, -2, 'teal'],
  [81, 64, 2, 35, -12, 'gold'], [88, 32, 2, 29, -20, 'teal'],
  [93, 84, 3, 33, -9, 'gold'], [11, 48, 2, 38, -26, 'teal'],
  [49, 92, 2, 26, -15, 'gold'], [96, 52, 2, 30, -5, 'teal'],
];

const AnimatedBackground = () => (
  <div className="animated-bg" aria-hidden="true">
    {/* Drifting aurora glows */}
    <div className="aurora-blob aurora-emerald" />
    <div className="aurora-blob aurora-teal" />
    <div className="aurora-blob aurora-gold" />

    {/* Faint technical grid */}
    <div className="aurora-grid" />

    {/* Rotating orbit rings with satellite dots */}
    <div className="orbit-ring orbit-ring-a">
      <span className="orbit-dot orbit-dot-gold" />
      <span className="orbit-dot orbit-dot-teal orbit-dot-opposite" />
    </div>
    <div className="orbit-ring orbit-ring-b">
      <span className="orbit-dot orbit-dot-teal" />
    </div>

    {/* Floating dust */}
    {PARTICLES.map(([left, top, size, duration, delay, tone], i) => (
      <span
        key={i}
        className={`aurora-particle aurora-particle-${tone}${i % 2 ? ' aurora-particle-mobile-hide' : ''}`}
        style={{
          left: `${left}%`,
          top: `${top}%`,
          width: size,
          height: size,
          animationDuration: `${duration}s`,
          animationDelay: `${delay}s`,
        }}
      />
    ))}

    {/* Vignette keeps edges deep so text stays readable */}
    <div className="aurora-vignette" />
  </div>
);

export default AnimatedBackground;
