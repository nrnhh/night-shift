import iconAlert from '../art/icon-alert.svg?raw';
import iconBell from '../art/icon-bell.svg?raw';
import iconChart from '../art/icon-chart.svg?raw';
import iconDag from '../art/icon-dag.svg?raw';
import iconDoc from '../art/icon-doc.svg?raw';
import iconEye from '../art/icon-eye.svg?raw';
import iconForm from '../art/icon-form.svg?raw';
import iconMail from '../art/icon-mail.svg?raw';
import iconScale from '../art/icon-scale.svg?raw';
import { createTornEdge } from '../art/torn';
import { clearNode, el, parseStaticSvg, seededRandom } from '../dom';
import { loadGsap } from '../gsap-loader';
import type { SiteContent } from '../i18n';

const ICONS: Record<string, string> = {
  mail: iconMail,
  dag: iconDag,
  scale: iconScale,
  form: iconForm,
  chart: iconChart,
  bell: iconBell,
  alert: iconAlert,
  eye: iconEye,
  doc: iconDoc,
};

let cleanup: (() => void) | null = null;

export function init(root: HTMLElement, content: SiteContent): void {
  destroy();
  clearNode(root);

  const section = el('section', {
    id: 'work',
    class: 'scene',
    'aria-labelledby': 'workT',
  });

  const inner = el('div', { class: 'in' });
  inner.appendChild(el('h2', { id: 'workT' }, content.work.heading));
  inner.appendChild(el('p', { class: 'sub' }, content.work.sub));

  const numbersBand = el('div', { class: 'numbers-band', 'aria-label': content.work.numbersLabel });
  const numbersTitle = el('span', { class: 'numbers-title' }, content.work.numbersLabel);
  const numbersList = el('dl', { class: 'numbers-list' });
  content.work.numbers.forEach((stat) => {
    const item = el('div', { class: 'num-item' });
    item.appendChild(el('dt', { class: 'num-val' }, stat.value));
    item.appendChild(el('dd', { class: 'num-lbl' }, stat.label));
    numbersList.appendChild(item);
  });
  numbersBand.append(numbersTitle, numbersList);
  inner.appendChild(numbersBand);

  const grid = el('div', { class: 'grid', id: 'grid' });
  content.work.items.forEach((item) => {
    const panel = el('article', { class: 'panel' });
    const art = el('div', { class: 'art' });
    const raw = ICONS[item.icon] ?? iconMail;
    art.appendChild(parseStaticSvg(raw));
    panel.appendChild(art);
    panel.appendChild(el('h3', undefined, item.title));
    panel.appendChild(el('p', undefined, item.description));

    const tags = el('div', { class: 'tags' });
    item.tags.forEach((t) => tags.appendChild(el('span', undefined, t)));
    panel.appendChild(tags);
    grid.appendChild(panel);
  });

  inner.appendChild(grid);

  const secBand = el('p', { class: 'security-band' });
  secBand.appendChild(el('strong', undefined, `${content.work.securityLabel}: `));
  secBand.appendChild(document.createTextNode(content.work.securityLine));
  inner.appendChild(secBand);

  section.append(createTornEdge('var(--deep)', 1404), inner);
  root.appendChild(section);

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cancelled = false;
  let killTween: (() => void) | null = null;

  if (!reduce) {
    loadGsap()
      .then(({ gsap }) => {
        if (cancelled) return;
        const rand = seededRandom(505);
        const tween = gsap.from(grid.querySelectorAll('.panel'), {
          y: 60,
          rotation: () => -4 + rand() * 8,
          opacity: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: 'back.out(1.6)',
          scrollTrigger: { trigger: grid, start: 'top 80%' },
        });
        killTween = () => {
          tween.scrollTrigger?.kill();
          tween.kill();
        };
      })
      .catch(() => {
        // static fallback
      });
  }

  cleanup = () => {
    cancelled = true;
    killTween?.();
  };
}

export function destroy(): void {
  cleanup?.();
  cleanup = null;
}
