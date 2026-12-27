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
    <div className="moonlight" />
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
        <radialGradient id="saturnGrad" cx="32%" cy="30%" r="85%">
          <stop offset="0%" stopColor="#f3dfba" /><stop offset="55%" stopColor="#c8a26e" /><stop offset="100%" stopColor="#7d5a33" />
        </radialGradient>
        <radialGradient id="planetGrad" cx="32%" cy="30%" r="85%">
          <stop offset="0%" stopColor="#cfe9fb" /><stop offset="55%" stopColor="#5f9fd0" /><stop offset="100%" stopColor="#1d4e79" />
        </radialGradient>
      </defs>
      <g className="constellation">
        <polyline points="90,150 170,105 255,140 330,82 420,120" fill="none" />
        {[[90,150],[170,105],[255,140],[330,82],[420,120]].map(([x,y],i)=>(<circle key={i} cx={x} cy={y} r={i%2?3:4} />))}
      </g>
      <g className="constellation constellation-b">
        <polyline points="1010,720 1100,665 1185,705 1270,640" fill="none" />
        {[[1010,720],[1100,665],[1185,705],[1270,640]].map(([x,y],i)=>(<circle key={i} cx={x} cy={y} r="3" />))}
      </g>
      {/* Planets hug the far edges, smaller and faded (see index.css), so
          they never sit behind card text or the Journey stage numbers */}
      <g className="saturn-wrap">
        <ellipse className="saturn-ring-back" cx="118" cy="688" rx="72" ry="18" />
        <circle cx="118" cy="688" r="32" fill="url(#saturnGrad)" />
        <path d="M88 678 Q118 668 148 678" stroke="rgba(125,90,51,.45)" strokeWidth="5" fill="none" />
        <path d="M90 696 Q118 706 146 696" stroke="rgba(255,240,210,.35)" strokeWidth="4" fill="none" />
        <path className="saturn-ring-front" d="M46 688 A72 18 0 0 0 190 688" fill="none" />
      </g>
      <g className="small-planet-wrap">
        <circle cx="1332" cy="356" r="14" fill="url(#planetGrad)" />
        <ellipse cx="1332" cy="356" rx="28" ry="7.5" className="small-planet-ring" />
      </g>
      {[[520,150],[700,90],[860,190],[300,330],[980,300],[620,760]].map(([x,y],i)=>(
        <path key={i} className="sparkle-star" style={{animationDelay:`${i*1.6}s`}} transform={`translate(${x} ${y})`} d="M0 -11 L2.6 -2.6 L11 0 L2.6 2.6 L0 11 L-2.6 2.6 L-11 0 L-2.6 -2.6 Z" />
      ))}
    </svg>


    {/* Realistic moon, pinned to the top side corner (outside the sliced
        scene so it never crops or lands behind the hero photo) */}
    <svg className="real-moon" viewBox="0 0 220 220" aria-hidden="true">
      <defs>
        <radialGradient id="realMoonBody" cx="38%" cy="34%" r="78%">
          <stop offset="0%" stopColor="#f7f4ec" />
          <stop offset="42%" stopColor="#e6e1d4" />
          <stop offset="74%" stopColor="#d3ccba" />
          <stop offset="100%" stopColor="#aba48f" />
        </radialGradient>
        <radialGradient id="realMoonHalo" cx="50%" cy="50%" r="50%">
          <stop offset="58%" stopColor="rgba(244,238,220,.34)" />
          <stop offset="78%" stopColor="rgba(226,234,248,.16)" />
          <stop offset="100%" stopColor="rgba(220,228,242,0)" />
        </radialGradient>
        <clipPath id="realMoonClip"><circle cx="110" cy="110" r="64" /></clipPath>
        <filter id="moonSoft" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter id="moonSofter" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      <circle cx="110" cy="110" r="108" fill="url(#realMoonHalo)" />
      {/* Full moon: the whole disc is lit — it is the scene's light source,
          so no terminator shadow or dark side */}
      <g clipPath="url(#realMoonClip)">
        <circle cx="110" cy="110" r="64" fill="url(#realMoonBody)" />
        {/* Maria: large soft grey seas, blurred so no hard cartoon edges */}
        <g filter="url(#moonSofter)" fill="rgba(112,118,128,.42)">
          <ellipse cx="92" cy="82" rx="30" ry="22" transform="rotate(-22 92 82)" />
          <ellipse cx="126" cy="104" rx="24" ry="30" transform="rotate(16 126 104)" />
          <ellipse cx="88" cy="126" rx="20" ry="16" transform="rotate(10 88 126)" />
          <ellipse cx="140" cy="76" rx="15" ry="12" />
          <ellipse cx="112" cy="146" rx="17" ry="12" transform="rotate(-12 112 146)" />
        </g>
        <g filter="url(#moonSoft)" fill="rgba(96,102,114,.30)">
          <ellipse cx="104" cy="96" rx="13" ry="10" />
          <ellipse cx="132" cy="128" rx="11" ry="14" />
          <ellipse cx="82" cy="108" rx="9" ry="12" />
        </g>
        {/* Craters: tiny, soft, irregular — texture, not cheese holes */}
        <g filter="url(#moonSoft)" fill="rgba(105,104,96,.34)">
          <circle cx="98" cy="72" r="5" /><circle cx="128" cy="92" r="4" />
          <circle cx="86" cy="140" r="4.5" /><circle cx="142" cy="118" r="3.4" />
          <circle cx="114" cy="158" r="3.8" /><circle cx="76" cy="96" r="3" />
          <circle cx="150" cy="88" r="2.8" /><circle cx="104" cy="118" r="2.6" />
        </g>
        <g fill="rgba(255,255,250,.35)">
          <circle cx="96" cy="70" r="1.6" /><circle cx="127" cy="90" r="1.3" />
          <circle cx="85" cy="138" r="1.4" /><circle cx="113" cy="156" r="1.2" />
        </g>
        {/* Gentle limb shading only, so the full disc still reads as a sphere */}
        <circle cx="110" cy="110" r="64" fill="none" stroke="rgba(70,72,70,.20)" strokeWidth="7" filter="url(#moonSoft)" />
      </g>
      <circle cx="110" cy="110" r="64" fill="none" stroke="rgba(240,242,238,.28)" strokeWidth="1" />
    </svg>

    {/* Crescent companion opposite the moon (same crescent as the lightbox),
        pinned top-left below the navbar, fixed with the background layer */}
    <svg className="real-crescent" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <mask id="bgCrescent">
          <rect width="100" height="100" fill="white" />
          <circle cx="68" cy="38" r="34" fill="black" />
        </mask>
      </defs>
      <circle cx="50" cy="50" r="38" fill="#f2ecdc" mask="url(#bgCrescent)" />
    </svg>


    {/* Morning sun: same corner as the moon, daylight's light source.
        Warm disc with granulation, soft corona and slow rays; it
        crossfades with the moon when the theme toggles. */}
    <svg className="real-sun" viewBox="0 0 220 220" aria-hidden="true">
      <defs>
        <radialGradient id="sunBody" cx="42%" cy="38%" r="75%">
          <stop offset="0%" stopColor="#fffbe8" />
          <stop offset="38%" stopColor="#ffe9a8" />
          <stop offset="68%" stopColor="#ffd166" />
          <stop offset="100%" stopColor="#f4a940" />
        </radialGradient>
        <radialGradient id="sunHalo" cx="50%" cy="50%" r="50%">
          <stop offset="42%" stopColor="rgba(255,220,150,.55)" />
          <stop offset="68%" stopColor="rgba(255,200,110,.24)" />
          <stop offset="100%" stopColor="rgba(255,200,110,0)" />
        </radialGradient>
        <clipPath id="sunClip"><circle cx="110" cy="110" r="56" /></clipPath>
        <filter id="sunSoft" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      <circle cx="110" cy="110" r="108" fill="url(#sunHalo)" />
      <g className="sun-rays" filter="url(#sunSoft)" fill="rgba(255,205,110,.4)">
        {[0,30,60,90,120,150,180,210,240,270,300,330].map((a) => (
          <path key={a} transform={`rotate(${a} 110 110)`} d="M110 2 L117 44 L103 44 Z" />
        ))}
      </g>
      <circle className="sun-corona" cx="110" cy="110" r="72" fill="rgba(255,224,160,.35)" filter="url(#sunSoft)" />
      <g clipPath="url(#sunClip)">
        <circle cx="110" cy="110" r="56" fill="url(#sunBody)" />
        {/* Granulation: soft warm texture, no hard cartoon edges */}
        <g filter="url(#sunSoft)" fill="rgba(244,150,50,.32)">
          <ellipse cx="92" cy="88" rx="24" ry="17" transform="rotate(-20 92 88)" />
          <ellipse cx="128" cy="112" rx="20" ry="25" transform="rotate(14 128 112)" />
          <ellipse cx="96" cy="132" rx="16" ry="13" />
          <ellipse cx="138" cy="82" rx="13" ry="10" />
        </g>
        <g filter="url(#sunSoft)" fill="rgba(255,252,235,.5)">
          <ellipse cx="104" cy="96" rx="15" ry="11" />
          <ellipse cx="124" cy="134" rx="12" ry="9" />
          <ellipse cx="84" cy="114" rx="10" ry="13" />
        </g>
        <circle cx="110" cy="110" r="56" fill="none" stroke="rgba(217,119,6,.32)" strokeWidth="6" filter="url(#sunSoft)" />
      </g>
      <circle cx="110" cy="110" r="56" fill="none" stroke="rgba(255,240,200,.55)" strokeWidth="1" />
    </svg>

    {/* Morning clouds: main cloud opposite the sun where the crescent
        sits at night, plus two distant ones drifting very slowly */}
    <svg className="day-cloud day-cloud-main" viewBox="0 0 240 140" aria-hidden="true">
      <defs>
        <linearGradient id="cloudGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="62%" stopColor="#eef6fc" />
          <stop offset="100%" stopColor="#cfe2f1" />
        </linearGradient>
        <filter id="cloudSoft" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
      </defs>
      <ellipse cx="120" cy="114" rx="82" ry="16" fill="rgba(110,155,200,.32)" filter="url(#cloudSoft)" />
      <g fill="url(#cloudGrad)">
        <ellipse cx="68" cy="94" rx="50" ry="29" />
        <ellipse cx="112" cy="72" rx="57" ry="40" />
        <ellipse cx="160" cy="92" rx="52" ry="31" />
        <rect x="40" y="84" width="152" height="38" rx="19" />
      </g>
      <g fill="rgba(255,255,255,.85)" filter="url(#cloudSoft)">
        <ellipse cx="104" cy="58" rx="34" ry="18" />
        <ellipse cx="152" cy="80" rx="28" ry="14" />
        <ellipse cx="66" cy="84" rx="24" ry="12" />
      </g>
    </svg>
    <svg className="day-cloud day-cloud-far day-cloud-far-b" viewBox="0 0 240 140" aria-hidden="true">
      <g fill="#f4fafd">
        <ellipse cx="68" cy="94" rx="50" ry="29" />
        <ellipse cx="112" cy="72" rx="57" ry="40" />
        <ellipse cx="160" cy="92" rx="52" ry="31" />
        <rect x="40" y="84" width="152" height="38" rx="19" />
      </g>
    </svg>
    <svg className="day-cloud day-cloud-far day-cloud-far-c" viewBox="0 0 240 140" aria-hidden="true">
      <g fill="#f4fafd">
        <ellipse cx="68" cy="94" rx="50" ry="29" />
        <ellipse cx="112" cy="72" rx="57" ry="40" />
        <ellipse cx="160" cy="92" rx="52" ry="31" />
        <rect x="40" y="84" width="152" height="38" rx="19" />
      </g>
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
