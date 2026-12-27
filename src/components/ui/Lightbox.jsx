import React, { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Fullscreen image lightbox.
 * - Clicking the empty overlay (or the close button, or Escape) closes it.
 * - Locks body scroll while open; fades/scales in and out.
 */
const Lightbox = ({ src, alt = '', onClose }) => {
    const [isVisible, setIsVisible] = useState(false);
    const closeTimerRef = useRef(null);

    const handleClose = useCallback(() => {
        setIsVisible(false);
        closeTimerRef.current = setTimeout(onClose, 200);
    }, [onClose]);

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

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={alt}
            onClick={handleClose}
            className={`fixed inset-0 z-[100] flex items-center justify-center bg-[linear-gradient(165deg,rgba(5,12,28,0.88),rgba(10,28,56,0.82)_55%,rgba(16,41,77,0.78))] backdrop-blur-md overflow-hidden p-4 sm:p-8 cursor-zoom-out transition-opacity duration-200 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
        >
            {/* Night-sky stars + crescent */}
            {[[10,14],[22,8],[35,18],[58,10],[72,20],[86,12],[14,82],[30,90],[48,84],[66,92],[84,78],[92,44],[6,48]].map(([x,y],i)=>(
                <span key={i} aria-hidden="true" className="absolute rounded-full bg-[#eaf4ff] pointer-events-none" style={{left:x+'%',top:y+'%',width:(i%3+1.5)+'px',height:(i%3+1.5)+'px',boxShadow:'0 0 7px rgba(186,225,255,0.9)',opacity:0.75}} />
            ))}
            <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute top-[6%] right-[7%] w-14 sm:w-20 pointer-events-none" style={{filter:'drop-shadow(0 0 16px rgba(246,241,230,0.5))'}}>
                <defs><mask id="lightboxCrescent"><rect width="100" height="100" fill="white"/><circle cx="68" cy="38" r="34" fill="black"/></mask></defs>
                <circle cx="50" cy="50" r="38" fill="#f2ecdc" mask="url(#lightboxCrescent)"/>
            </svg>
            <button
                type="button"
                onClick={handleClose}
                aria-label="Close"
                className="absolute top-4 right-4 sm:top-6 sm:right-6 flex h-11 w-11 items-center justify-center rounded-full bg-[rgba(16,41,77,0.65)] text-[#f6f1e6] text-2xl leading-none border border-[rgba(200,162,110,0.55)] shadow-[0_0_18px_rgba(125,211,252,0.35)] hover:bg-[rgba(23,54,94,0.85)] z-10 transition-colors cursor-pointer"
            >
                &times;
            </button>
            <img
                src={src}
                alt={alt}
                onClick={(event) => event.stopPropagation()}
                className={`max-h-[90vh] max-w-[92vw] sm:max-w-[80vw] w-auto h-auto object-contain rounded-2xl border-[3px] border-[rgba(200,162,110,0.75)] shadow-[0_0_45px_rgba(125,211,252,0.4),0_0_90px_rgba(200,162,110,0.3)] relative cursor-default transition-all duration-200 ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
            />
        </div>
    );
};

export default Lightbox;
