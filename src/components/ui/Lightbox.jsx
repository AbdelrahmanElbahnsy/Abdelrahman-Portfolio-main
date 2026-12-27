import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useVisitorPreferences } from '../../context/VisitorPreferencesContext';

/**
 * Fullscreen image lightbox.
 * - Clicking the empty overlay (or the close button, or Escape) closes it.
 * - Locks body scroll while open; fades/scales in and out.
 */
const Lightbox = ({ src, alt = '', onClose }) => {
    const [isVisible, setIsVisible] = useState(false);
    const { effectiveTheme } = useVisitorPreferences();
    const isMorning = effectiveTheme === 'light';
    const closeTimerRef = useRef(null);
    const isClosingRef = useRef(false);
    // Keep the latest onClose in a ref so handleClose (and the effect below)
    // stay stable across parent re-renders. Hero re-renders constantly while
    // its typing animation runs and passes a fresh inline onClose each time;
    // when handleClose depended on it, every re-render ran the effect
    // cleanup, which cleared the pending close timer and set the lightbox
    // visible again — so the first tap never closed it and a second tap
    // (during a typing pause) was needed.
    const onCloseRef = useRef(onClose);
    useEffect(() => {
        onCloseRef.current = onClose;
    });

    const handleClose = useCallback(() => {
        if (isClosingRef.current) return;
        isClosingRef.current = true;
        setIsVisible(false);
        closeTimerRef.current = setTimeout(() => onCloseRef.current(), 200);
    }, []);

    useEffect(() => {
        const raf = requestAnimationFrame(() => setIsVisible(true));
        const handleEsc = (event) => {
            if (event.key === 'Escape') handleClose();
        };
        document.body.style.overflow = 'hidden';
        document.addEventListener('keydown', handleEsc);
        return () => {
            cancelAnimationFrame(raf);
            if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
            document.body.style.overflow = '';
            document.removeEventListener('keydown', handleEsc);
        };
    }, [handleClose]);

    if (!src) return null;

    // Rendered in a portal on <body> with z-index above the navbar (1000):
    // inside <main class="relative z-[1]"> the lightbox was trapped in that
    // stacking context, so the navbar and floating buttons sat on top of it,
    // hiding the close button and swallowing taps on the empty overlay.
    return createPortal(
        <div
            role="dialog"
            aria-modal="true"
            aria-label={alt}
            onClick={handleClose}
            className={`fixed inset-0 z-[2000] flex items-center justify-center overflow-hidden p-4 sm:p-8 cursor-zoom-out touch-manipulation transition-opacity duration-200 ${isMorning ? 'bg-[radial-gradient(560px_440px_at_88%_8%,rgba(255,224,160,0.30),transparent_60%),linear-gradient(180deg,#4f9fd8_0%,#79bde6_38%,#a9d8f2_72%,#dcf1fb_100%)]' : 'bg-[radial-gradient(700px_520px_at_88%_8%,rgba(246,238,214,0.16),transparent_60%),linear-gradient(165deg,#04091a_0%,#081831_55%,#0d2447_100%)]'} ${isVisible ? 'opacity-100' : 'opacity-0'}`}
        >
            {/* Night-sky stars + crescent, or morning sun + cloud */}
            {!isMorning && [[6,10],[14,22],[22,8],[30,16],[38,6],[46,14],[55,9],[63,18],[71,7],[79,15],[90,26],[12,38],[94,52],[8,62],[18,78],[28,88],[40,82],[52,92],[64,84],[76,90],[86,74],[93,86],[5,88],[34,94],[58,96],[88,40],[16,52]].map(([x,y],i)=>(
                <span key={i} aria-hidden="true" className="absolute rounded-full bg-[#eaf4ff] pointer-events-none" style={{left:x+'%',top:y+'%',width:(i%3+1.5)+'px',height:(i%3+1.5)+'px',boxShadow:'0 0 7px rgba(186,225,255,0.9)',opacity:0.75}} />
            ))}
            {isMorning ? (
                <>
                    <svg aria-hidden="true" viewBox="0 0 220 220" className="absolute top-[4%] right-[6%] w-20 sm:w-28 pointer-events-none" style={{filter:'drop-shadow(0 0 22px rgba(255,205,110,0.6))'}}>
                        <defs>
                            <radialGradient id="lightboxSun" cx="42%" cy="38%" r="75%">
                                <stop offset="0%" stopColor="#fffbe8"/><stop offset="45%" stopColor="#ffe9a8"/><stop offset="75%" stopColor="#ffd166"/><stop offset="100%" stopColor="#f4a940"/>
                            </radialGradient>
                            <radialGradient id="lightboxSunHalo" cx="50%" cy="50%" r="50%">
                                <stop offset="45%" stopColor="rgba(255,220,150,0.55)"/><stop offset="100%" stopColor="rgba(255,200,110,0)"/>
                            </radialGradient>
                        </defs>
                        <circle cx="110" cy="110" r="108" fill="url(#lightboxSunHalo)"/>
                        <circle cx="110" cy="110" r="56" fill="url(#lightboxSun)"/>
                    </svg>
                    <svg aria-hidden="true" viewBox="0 0 240 140" className="absolute top-[7%] left-[5%] w-28 sm:w-40 pointer-events-none" style={{filter:'drop-shadow(0 10px 22px rgba(70,120,170,0.28))'}}>
                        <g fill="#f7fcff">
                            <ellipse cx="68" cy="94" rx="50" ry="29"/><ellipse cx="112" cy="72" rx="57" ry="40"/><ellipse cx="160" cy="92" rx="52" ry="31"/><rect x="40" y="84" width="152" height="38" rx="19"/>
                        </g>
                    </svg>
                </>
            ) : (
                <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute top-[6%] right-[7%] w-14 sm:w-20 pointer-events-none" style={{filter:'drop-shadow(0 0 16px rgba(246,241,230,0.5))'}}>
                    <defs><mask id="lightboxCrescent"><rect width="100" height="100" fill="white"/><circle cx="68" cy="38" r="34" fill="black"/></mask></defs>
                    <circle cx="50" cy="50" r="38" fill="#f2ecdc" mask="url(#lightboxCrescent)"/>
                </svg>
            )}
            <button
                type="button"
                onClick={handleClose}
                aria-label="Close"
                className={`absolute top-[max(1rem,env(safe-area-inset-top))] right-4 sm:top-6 sm:right-6 flex h-12 w-12 items-center justify-center rounded-full text-2xl leading-none border z-20 transition-colors cursor-pointer ${isMorning ? 'bg-[rgba(255,255,255,0.7)] text-[#102a43] border-[rgba(150,106,42,0.5)] shadow-[0_0_18px_rgba(255,205,110,0.45)] hover:bg-[rgba(255,255,255,0.92)]' : 'bg-[rgba(16,41,77,0.65)] text-[#f6f1e6] border-[rgba(200,162,110,0.55)] shadow-[0_0_18px_rgba(125,211,252,0.35)] hover:bg-[rgba(23,54,94,0.85)]'}`}
            >
                &times;
            </button>
            <img
                src={src}
                alt={alt}
                onClick={(event) => event.stopPropagation()}
                className={`max-h-[90vh] max-w-[92vw] sm:max-w-[80vw] w-auto h-auto object-contain rounded-2xl border-2 border-[rgba(200,162,110,0.65)] shadow-[0_0_28px_rgba(168,205,234,0.30),0_18px_60px_rgba(0,0,0,0.55)] relative cursor-default transition-all duration-200 ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
            />
        </div>,
        document.body
    );
};

export default Lightbox;
