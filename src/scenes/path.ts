import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createTornEdge } from '../art/torn';
import { clearNode, el } from '../dom';
import type { SiteContent } from '../i18n';

let cleanup: (() => void) | null = null;

export function init(root: HTMLElement, content: SiteContent): void {
  destroy();
  clearNode(root);

  const section = el('section', {
    id: 'path',
    class: 'scene',
    'aria-labelledby': 'pathT',
  });

  section.appendChild(createTornEdge('var(--paper)', 1505));
  section.appendChild(el('h2', { id: 'pathT' }, content.path.heading));
  const strip = el('div', { class: 'strip', id: 'strip' });

  content.path.frames.forEach((f) => {
    const frame = el('article', { class: 'frame' });
    frame.appendChild(el('span', { class: 'yr' }, f.year));
    const body = el('div');
    body.appendChild(el('h3', undefined, f.title));
    body.appendChild(el('p', undefined, f.body));
    frame.appendChild(body);
    strip.appendChild(frame);
  });

  section.appendChild(strip);
  root.appendChild(section);

  let tween: gsap.core.Tween | null = null;
  try {
    gsap.registerPlugin(ScrollTrigger);
    document.documentElement.classList.add('html-gsap');
    tween = gsap.to(strip, {
      x: () => -Math.max(0, strip.scrollWidth - window.innerWidth),
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => '+=' + Math.max(1, strip.scrollWidth - window.innerWidth),
        pin: true,
        scrub: 0.5,
        invalidateOnRefresh: true,
      },
    });
  } catch {
    document.documentElement.classList.remove('html-gsap');
  }

  cleanup = () => {
    tween?.scrollTrigger?.kill();
    tween?.kill();
  };
}

export function destroy(): void {
  cleanup?.();
  cleanup = null;
}
