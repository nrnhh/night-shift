import type gsapType from 'gsap';
import type { ScrollTrigger as ScrollTriggerType } from 'gsap/ScrollTrigger';

interface GsapBundle {
  gsap: typeof gsapType;
  ScrollTrigger: typeof ScrollTriggerType;
}

let cached: Promise<GsapBundle> | null = null;
let loaded: GsapBundle | null = null;
let readyPromise: Promise<void> | null = null;

function waitForInteractionOrIdle(): Promise<void> {
  if (readyPromise) return readyPromise;
  readyPromise = new Promise<void>((resolve) => {
    let done = false;
    const events = ['scroll', 'wheel', 'touchstart', 'pointerdown', 'keydown', 'mousemove'] as const;
    const trigger = () => {
      if (done) return;
      done = true;
      for (const ev of events) {
        window.removeEventListener(ev, trigger);
      }
      resolve();
    };
    for (const ev of events) {
      window.addEventListener(ev, trigger, { passive: true, once: true });
    }
  });
  return readyPromise;
}

export function loadGsap(): Promise<GsapBundle> {
  if (!cached) {
    cached = waitForInteractionOrIdle()
      .then(() => Promise.all([import('gsap'), import('gsap/ScrollTrigger')]))
      .then(([g, st]) => {
        g.default.registerPlugin(st.ScrollTrigger);
        loaded = { gsap: g.default, ScrollTrigger: st.ScrollTrigger };
        return loaded;
      });
  }
  return cached;
}

export function getLoadedGsap(): GsapBundle | null {
  return loaded;
}
