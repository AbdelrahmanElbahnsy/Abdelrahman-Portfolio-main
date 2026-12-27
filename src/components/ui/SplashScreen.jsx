import React, { useRef, useEffect, useState } from 'react';
import gsap from 'gsap';
import { useVisitorPreferences } from '../../context/VisitorPreferencesContext';

/**
 * SplashScreen that stays visible until BOTH:
 *  1. The intro animation finishes
 *  2. The `contentReady` prop becomes true (page chunk loaded)
 *
 * Only then does it play the exit animation and call `onComplete`.
 */
const SplashScreen = ({ onComplete, contentReady = false }) => {
  const containerRef = useRef(null);
  const logoRef = useRef(null);
  const lineLeftRef = useRef(null);
  const lineRightRef = useRef(null);
  const taglineRef = useRef(null);
  const progressRef = useRef(null);
  const progressBarRef = useRef(null);
  const charLessRef = useRef(null);
  const charARef = useRef(null);
  const charDotRef = useRef(null);
  const charGreaterRef = useRef(null);
  const [isVisible, setIsVisible] = useState(true);
  const { effectiveTheme } = useVisitorPreferences();
  const isMorning = effectiveTheme === 'light';

  // Track internal state
  const introCompleteRef = useRef(false);
  const exitPlayedRef = useRef(false);

  // Play exit animation when both intro is done and content is ready
  const tryExit = useRef(() => {});

  useEffect(() => {
    if (!containerRef.current) return;

    // Build the exit timeline (paused — played on demand)
    const exitTl = gsap.timeline({
      paused: true,
      onComplete: () => {
        setIsVisible(false);
        onComplete?.();
      },
    });

    exitTl
      .to([taglineRef.current, progressRef.current], {
        opacity: 0,
        y: -10,
        duration: 0.3,
        ease: 'power2.in',
      })
      .to(
        [lineLeftRef.current, lineRightRef.current],
        {
          scaleX: 0,
          opacity: 0,
          duration: 0.4,
          ease: 'power3.in',
        },
        '-=0.2',
      )
      .to(
        logoRef.current,
        {
          opacity: 0,
          scale: 1.1,
          duration: 0.4,
          ease: 'power3.in',
        },
        '-=0.3',
      )
      .to(containerRef.current, {
        yPercent: -100,
        duration: 0.7,
        ease: 'power4.inOut',
      });

    // Define the exit trigger
    tryExit.current = () => {
      if (introCompleteRef.current && !exitPlayedRef.current) {
        exitPlayedRef.current = true;
        exitTl.play();
      }
    };

    // Build intro timeline
    const introTl = gsap.timeline({
      onComplete: () => {
        introCompleteRef.current = true;
        tryExit.current();
      },
    });

    introTl
      .set(
        [
          lineLeftRef.current, 
          lineRightRef.current, 
          taglineRef.current, 
          progressRef.current,
          charLessRef.current,
          charARef.current,
          charDotRef.current,
          charGreaterRef.current
        ],
        { opacity: 0 },
      )
      .set(logoRef.current.querySelectorAll('.letter'), { opacity: 0 })

      // Decorative lines expand outward
      .to(lineLeftRef.current, {
        opacity: 1,
        scaleX: 1,
        duration: 0.6,
        ease: 'power4.out',
      })
      .to(
        lineRightRef.current,
        { opacity: 1, scaleX: 1, duration: 0.6, ease: 'power4.out' },
        '<',
      )

      // Step 1: Show `<`
      .to(charLessRef.current, { opacity: 1, duration: 0.3, ease: 'power2.out' }, '-=0.2')
      
      // Step 2: Fade in `A`
      .to(charARef.current, { opacity: 1, duration: 0.3, ease: 'power2.out' }, '+=0.1')
      
      // Step 3: Reveal `.`
      .to(charDotRef.current, { opacity: 1, duration: 0.3, ease: 'power2.out' }, '-=0.1')
      
      // Step 4: Type `El-bahnsy` letter by letter
      .to(logoRef.current.querySelectorAll('.letter'), { 
        opacity: 1, 
        duration: 0.05, 
        stagger: 0.06, 
        ease: 'none' 
      }, '-=0.1')
      
      // Step 5: Reveal `>`
      .to(charGreaterRef.current, { opacity: 1, duration: 0.3, ease: 'power2.out' })
      
      // Soft gold glow
      .to([charLessRef.current, charDotRef.current, charGreaterRef.current], {
        textShadow: '0 0 15px rgba(200,162,110,0.6)',
        duration: 0.5,
        ease: 'power2.out'
      }, '-=0.2')

      // Tagline fades in
      .fromTo(
        taglineRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' },
        '-=0.6',
      )

      // Progress bar fills
      .to(progressRef.current, { opacity: 1, duration: 0.3 }, '-=0.4')
      .fromTo(
        progressBarRef.current,
        { scaleX: 0, transformOrigin: 'left center' },
        { scaleX: 1, duration: 1.2, ease: 'power2.inOut' },
        '-=0.3'
      )
      
      // Pause 400-500ms
      .to({}, { duration: 0.4 });

    return () => {
      introTl.kill();
      exitTl.kill();
    };
  }, [onComplete]);

  // When contentReady flips to true, attempt exit
  useEffect(() => {
    if (contentReady) {
      tryExit.current();
    }
  }, [contentReady]);

  if (!isVisible) return null;

  return (
    <div
      ref={containerRef}
      className="splash-screen"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: isMorning ? 'linear-gradient(180deg, #4f9fd8, #79bde6 38%, #a9d8f2 72%, #dcf1fb)' : 'linear-gradient(160deg, #050a14, #0a1428, #101f3a)',
      }}
    >
      {/* Subtle grid background */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(200,162,110,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(200,162,110,0.03) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          maskImage: 'radial-gradient(ellipse at center, black 20%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />


      {/* Night-sky stars */}
      {!isMorning && [[8,12,2],[18,28,1.5],[30,8,1],[42,18,2],[55,10,1.5],[66,24,1],[78,14,2],[88,30,1.5],[12,62,1.5],[24,78,1],[38,88,2],[52,74,1],[64,86,1.5],[76,68,1],[90,80,2],[94,52,1.5],[6,42,1],[48,34,1]].map(([x,y,r],i)=>(
        <span key={i} className="splash-star" style={{position:'absolute',left:x+'%',top:y+'%',width:r+'px',height:r+'px',borderRadius:'50%',background:'#eaf4ff',boxShadow:'0 0 6px rgba(186,225,255,0.9)',opacity:0.7,animation:`splash-twinkle ${2.4+(i%5)*0.7}s ease-in-out ${i*0.23}s infinite alternate`,pointerEvents:'none'}} />
      ))}
      <style>{`@keyframes splash-twinkle{from{opacity:.25;transform:scale(.8)}to{opacity:.95;transform:scale(1.25)}} @keyframes splash-moon-float{from{transform:translateY(0)}to{transform:translateY(-8px)}} @media (prefers-reduced-motion: reduce){.splash-star,.splash-moon{animation:none!important}}`}</style>
      {/* Morning sun + cloud, or night crescent */}
      {isMorning && (
        <>
          <svg viewBox="0 0 220 220" style={{position:'absolute',top:'7%',right:'8%',width:'clamp(72px,14vw,110px)',height:'auto',filter:'drop-shadow(0 0 22px rgba(255,205,110,0.6))',animation:'splash-moon-float 5s ease-in-out infinite alternate',pointerEvents:'none'}} aria-hidden="true">
            <defs>
              <radialGradient id="splashSun" cx="42%" cy="38%" r="75%">
                <stop offset="0%" stopColor="#fffbe8"/><stop offset="45%" stopColor="#ffe9a8"/><stop offset="75%" stopColor="#ffd166"/><stop offset="100%" stopColor="#f4a940"/>
              </radialGradient>
              <radialGradient id="splashSunHalo" cx="50%" cy="50%" r="50%">
                <stop offset="45%" stopColor="rgba(255,220,150,0.55)"/><stop offset="100%" stopColor="rgba(255,200,110,0)"/>
              </radialGradient>
            </defs>
            <circle cx="110" cy="110" r="108" fill="url(#splashSunHalo)"/>
            <circle cx="110" cy="110" r="56" fill="url(#splashSun)"/>
          </svg>
          <svg viewBox="0 0 240 140" style={{position:'absolute',top:'10%',left:'6%',width:'clamp(96px,20vw,150px)',height:'auto',filter:'drop-shadow(0 10px 22px rgba(70,120,170,0.28))',pointerEvents:'none'}} aria-hidden="true">
            <g fill="#f7fcff">
              <ellipse cx="68" cy="94" rx="50" ry="29"/><ellipse cx="112" cy="72" rx="57" ry="40"/><ellipse cx="160" cy="92" rx="52" ry="31"/><rect x="40" y="84" width="152" height="38" rx="19"/>
            </g>
          </svg>
        </>
      )}
      {!isMorning && (
      <svg className="splash-moon" viewBox="0 0 100 100" style={{position:'absolute',top:'9%',right:'10%',width:'clamp(54px,12vw,84px)',height:'auto',filter:'drop-shadow(0 0 18px rgba(246,241,230,0.45))',animation:'splash-moon-float 5s ease-in-out infinite alternate',pointerEvents:'none'}} aria-hidden="true">
        <defs>
          <radialGradient id="splashMoon" cx="35%" cy="35%" r="80%">
            <stop offset="0%" stopColor="#fdfaf2"/><stop offset="55%" stopColor="#e8e2d2"/><stop offset="100%" stopColor="#b9b2a0"/>
          </radialGradient>
          <mask id="splashCrescent"><rect width="100" height="100" fill="white"/><circle cx="68" cy="38" r="34" fill="black"/></mask>
        </defs>
        <circle cx="50" cy="50" r="38" fill="url(#splashMoon)" mask="url(#splashCrescent)"/>
        <circle cx="34" cy="62" r="5" fill="rgba(150,145,130,0.35)" mask="url(#splashCrescent)"/>
        <circle cx="26" cy="44" r="3.5" fill="rgba(150,145,130,0.3)" mask="url(#splashCrescent)"/>
        <circle cx="40" cy="78" r="2.5" fill="rgba(150,145,130,0.3)" mask="url(#splashCrescent)"/>
      </svg>
      )}

      {/* Glow */}
      <div
        style={{
          position: 'absolute',
          width: '400px',
          height: '400px',
          background: 'radial-gradient(circle, rgba(125,211,252,0.14) 0%, rgba(200,162,110,0.07) 45%, transparent 70%)',
          filter: 'blur(60px)',
          pointerEvents: 'none',
        }}
      />

      {/* Content */}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 'clamp(4px, 2vw, 16px)' }}>
        <div
          ref={lineLeftRef}
          style={{
            width: 'clamp(20px, 10vw, 60px)',
            height: '1px',
            background: 'linear-gradient(to left, #c8a26e, transparent)',
            transformOrigin: 'right center',
            transform: 'scaleX(0)',
          }}
        />

        <div ref={logoRef} style={{ textAlign: 'center' }}>
          <h1
            style={{
              fontSize: 'clamp(1.5rem, 6vw, 3.5rem)',
              fontWeight: 900,
              letterSpacing: '-2px',
              color: isMorning ? '#102a43' : '#fff',
              margin: 0,
              lineHeight: 1,
              whiteSpace: 'nowrap',
            }}
          >
            <span ref={charLessRef} style={{ color: '#c8a26e' }}>&lt;</span>
            <span ref={charARef}>A</span>
            <span ref={charDotRef} style={{ color: '#c8a26e' }}>.</span>
            {"El-bahnsy".split('').map((char, i) => (
              <span key={i} className="letter">{char}</span>
            ))}
            <span ref={charGreaterRef} style={{ color: '#c8a26e' }}>&gt;</span>
          </h1>
        </div>

        <div
          ref={lineRightRef}
          style={{
            width: 'clamp(20px, 10vw, 60px)',
            height: '1px',
            background: 'linear-gradient(to right, #c8a26e, transparent)',
            transformOrigin: 'left center',
            transform: 'scaleX(0)',
          }}
        />
      </div>

      <p
        ref={taglineRef}
        style={{
          fontFamily: "'Fira Code', monospace",
          fontSize: '0.75rem',
          color: isMorning ? '#33566f' : '#9fc3e8',
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          marginTop: '16px',
        }}
      >
        Loading systems...
      </p>

      <div
        ref={progressRef}
        style={{
          marginTop: '24px',
          width: '180px',
          height: '3px',
          background: isMorning ? 'rgba(16,42,67,0.14)' : 'rgba(255,255,255,0.06)',
          borderRadius: '2px',
          overflow: 'visible',
        }}
      >
        <div
          ref={progressBarRef}
          style={{
            width: '100%',
            height: '100%',
            background: 'linear-gradient(90deg, #7dd3fc, #c8a26e, #eacda3)', boxShadow: '0 0 12px rgba(200,162,110,0.8)',
            borderRadius: '2px',
            transformOrigin: 'left center',
            transform: 'scaleX(0)',
          }}
        />
      </div>
    </div>
  );
};

export default SplashScreen;
