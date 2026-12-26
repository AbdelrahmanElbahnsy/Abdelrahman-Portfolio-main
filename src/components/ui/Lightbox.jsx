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
            className={`fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 sm:p-8 cursor-zoom-out transition-opacity duration-200 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
        >
            <button
                type="button"
                onClick={handleClose}
                aria-label="Close"
                className="absolute top-4 right-4 sm:top-6 sm:right-6 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white text-2xl leading-none border border-white/20 hover:bg-white/20 transition-colors cursor-pointer"
            >
                &times;
            </button>
            <img
                src={src}
                alt={alt}
                onClick={(event) => event.stopPropagation()}
                className={`max-h-[90vh] max-w-[92vw] sm:max-w-[80vw] w-auto h-auto object-contain rounded-2xl shadow-2xl cursor-default transition-all duration-200 ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
            />
        </div>
    );
};

export default Lightbox;
