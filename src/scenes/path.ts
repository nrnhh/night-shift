import { createTornEdge } from '../art/torn';
import { clearNode, el } from '../dom';
import { loadGsap } from '../gsap-loader';
import type { SiteContent } from '../i18n';

let cleanup: (() => void) | null = null;

export function init(root: HTMLElement, content: SiteContent): void {
  destroy();
  clearNode(root);

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPhone = window.matchMedia('(max-width: 700px)').matches;

  const section = el('section', {
    id: 'path',
    class: 'scene',
    'aria-labelledby': 'pathT',
  });

  section.appendChild(createTornEdge('var(--paper)', 1505));

  const headRow = el('div', { class: 'path-head' });
  headRow.appendChild(el('h2', { id: 'pathT' }, content.path.heading));

  const controls = el('div', { class: 'strip-controls' });
  const prevBtn = el('button', { type: 'button', class: 'strip-btn', 'aria-label': 'Previous' }, '←');
  const nextBtn = el('button', { type: 'button', class: 'strip-btn', 'aria-label': 'Next' }, '→');
  controls.append(prevBtn, nextBtn);
  headRow.appendChild(controls);
  section.appendChild(headRow);

  const strip = el('div', { class: 'strip', id: 'strip', tabindex: '0' });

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

  const scrollByCard = (dir: number) => {
    const step = Math.min(window.innerWidth * 0.8, 448);
    strip.scrollBy({ left: dir * step, behavior: reduce ? 'auto' : 'smooth' });
  };

  const onPrev = () => scrollByCard(-1);
  const onNext = () => scrollByCard(1);
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollByCard(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollByCard(-1);
    }
  };

  prevBtn.addEventListener('click', onPrev);
  nextBtn.addEventListener('click', onNext);
  strip.addEventListener('keydown', onKeyDown);

  let cancelled = false;
  let killTween: (() => void) | null = null;

  if (reduce) {
    document.documentElement.classList.remove('html-gsap');
  } else {
    loadGsap()
      .then(({ gsap }) => {
        if (cancelled) return;
        document.documentElement.classList.add('html-gsap');
        const tween = gsap.to(strip, {
          x: () => -Math.max(0, strip.scrollWidth - window.innerWidth),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => {
              const dist = Math.max(1, strip.scrollWidth - window.innerWidth);
              const maxPhoneDist = Math.round(window.innerHeight * 1.45);
              return '+=' + (isPhone ? Math.min(dist, maxPhoneDist) : dist);
            },
            pin: true,
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        });
        killTween = () => {
          tween.scrollTrigger?.kill();
          tween.kill();
        };
      })
      .catch(() => {
        document.documentElement.classList.remove('html-gsap');
      });
  }

  cleanup = () => {
    cancelled = true;
    prevBtn.removeEventListener('click', onPrev);
    nextBtn.removeEventListener('click', onNext);
    strip.removeEventListener('keydown', onKeyDown);
    killTween?.();
  };
}

export function destroy(): void {
  cleanup?.();
  cleanup = null;
}
