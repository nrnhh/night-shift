import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import iconBell from '../art/icon-bell.svg?raw';
import iconChart from '../art/icon-chart.svg?raw';
import iconDag from '../art/icon-dag.svg?raw';
import iconForm from '../art/icon-form.svg?raw';
import iconMail from '../art/icon-mail.svg?raw';
import iconScale from '../art/icon-scale.svg?raw';
import { createTornEdge } from '../art/torn';
import { clearNode, el, parseStaticSvg, seededRandom } from '../dom';
import type { SiteContent } from '../i18n';

const ICONS: Record<string, string> = {
  mail: iconMail,
  dag: iconDag,
  scale: iconScale,
  form: iconForm,
  chart: iconChart,
  bell: iconBell,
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
  section.append(createTornEdge('var(--deep)', 1404), inner);
  root.appendChild(section);

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tween: gsap.core.Tween | null = null;
  if (!reduce) {
    try {
      gsap.registerPlugin(ScrollTrigger);
      const rand = seededRandom(505);
      tween = gsap.from(grid.querySelectorAll('.panel'), {
        y: 60,
        rotation: () => -4 + rand() * 8,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'back.out(1.6)',
        scrollTrigger: { trigger: grid, start: 'top 80%' },
      });
    } catch {
      // fallback static
    }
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
