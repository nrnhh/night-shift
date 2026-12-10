import beforeDeskRaw from '../art/before-desk.svg?raw';
import { createTornEdge } from '../art/torn';
import { clearNode, el, parseStaticSvg, seededRandom } from '../dom';
import { loadGsap } from '../gsap-loader';
import type { SiteContent } from '../i18n';

let cleanup: (() => void) | null = null;

export function init(root: HTMLElement, content: SiteContent): void {
  destroy();
  clearNode(root);

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPhone = window.matchMedia('(max-width: 700px)').matches;

  const section = el('section', {
    id: 'before',
    class: 'scene',
    'aria-label': content.before.sectionAria,
  });

  const copyCol = el('div');
  copyCol.appendChild(el('h2', undefined, content.before.heading));
  copyCol.appendChild(el('p', { class: 'lead' }, content.before.lead));

  const stepsEl = el('ol', { class: 'steps', id: 'steps' });
  const stepItems = content.before.steps.map((s) => {
    const li = el('li', undefined, s);
    stepsEl.appendChild(li);
    return li;
  });
  copyCol.appendChild(stepsEl);

  const desk = el('div', { class: 'desk', id: 'desk' });
  desk.appendChild(parseStaticSvg(beforeDeskRaw));

  section.append(createTornEdge('var(--red)', 1101), copyCol, desk);
  root.appendChild(section);

  const rand = seededRandom(202);
  const rnd = (a: number, b: number) => a + rand() * (b - a);

  const sheets: HTMLElement[] = [];
  for (let i = 0; i < 10; i++) {
    const s = el('div', { class: 'sheet' });
    s.style.bottom = `${22 + i * 7}px`;
    desk.appendChild(s);
    sheets.push(s);
  }

  let cancelled = false;
  let killTl: (() => void) | null = null;

  if (reduce) {
    stepItems.forEach((li) => li.classList.add('on'));
    sheets.forEach((s) => {
      s.style.transform = `rotate(${rnd(-6, 6).toFixed(1)}deg)`;
    });
  } else {
    loadGsap()
      .then(({ gsap }) => {
        if (cancelled) return;
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: isPhone ? '+=120%' : '+=140%',
            pin: true,
            scrub: 0.6,
            onUpdate: (self) => {
              stepItems.forEach((li, i) => li.classList.toggle('on', self.progress > i / stepItems.length));
            },
          },
        });
        sheets.forEach((s, i) => {
          tl.fromTo(
            s,
            { y: '-110vh', rotation: rnd(-40, 40), opacity: 0 },
            { y: 0, rotation: rnd(-8, 8), opacity: 1, duration: 1, ease: 'power2.in' },
            i * 0.55,
          );
        });
        const hand = desk.querySelector('#hand');
        if (hand) {
          tl.to(hand, { rotation: 720, transformOrigin: '50% 100%', duration: tl.duration(), ease: 'none' }, 0);
        }
        killTl = () => {
          tl.scrollTrigger?.kill();
          tl.kill();
        };
      })
      .catch(() => {
        stepItems.forEach((li) => li.classList.add('on'));
      });
  }

  cleanup = () => {
    cancelled = true;
    killTl?.();
  };
}

export function destroy(): void {
  cleanup?.();
  cleanup = null;
}
