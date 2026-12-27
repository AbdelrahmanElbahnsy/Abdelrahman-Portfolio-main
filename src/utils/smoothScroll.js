// Lenis (and its GSAP ticker integration) load lazily on first init so
// neither library is in the visitor preload path. getLenis() returns
// null until init resolves; callers already fall back to native scroll.
let lenisInstance = null;
let initPromise = null;
let gsapTicker = null;

const rafCallback = (time) => {
  if (lenisInstance) {
    lenisInstance.raf(time * 1000);
  }
};

/**
 * Initializes Lenis smooth scrolling.
 * Tuned for snappy feel — smooth enough to feel premium,
 * fast enough that ScrollTrigger animations fire promptly.
 */
export function initLenis() {
  if (lenisInstance) return Promise.resolve(lenisInstance);
  if (initPromise) return initPromise;

  initPromise = Promise.all([import('lenis'), import('gsap')])
    .then(([{ default: Lenis }, { default: gsap }]) => {
      lenisInstance = new Lenis({
        duration: 0.6,           // Snappier (was 1.2) — less lag on fast scrolling
        easing: (t) => 1 - Math.pow(1 - t, 3),  // Cubic ease-out — quick start, smooth end
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1.2,    // More responsive wheel (was 1)
        touchMultiplier: 2,
        infinite: false,
      });

      // Integrate Lenis with GSAP's ticker to prevent layout thrashing
      // from dual rAF loops
      gsapTicker = gsap.ticker;
      gsapTicker.add(rafCallback);
      gsapTicker.lagSmoothing(0);

      return lenisInstance;
    })
    .catch(() => {
      initPromise = null;
      return null;
    });

  return initPromise;
}

/**
 * Returns the current Lenis instance (or null if not initialized).
 */
export function getLenis() {
  return lenisInstance;
}

/**
 * Destroys the Lenis instance and cleans up.
 */
export function destroyLenis() {
  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
  }
  initPromise = null;
  if (gsapTicker) {
    gsapTicker.remove(rafCallback);
    gsapTicker = null;
  }
}
