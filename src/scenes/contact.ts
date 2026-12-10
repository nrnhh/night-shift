import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { clearNode, el, seededRandom, svgEl } from '../dom';
import type { SiteContent } from '../i18n';

let cleanup: (() => void) | null = null;

function buildTear(pathEl: SVGPathElement, seed: number): void {
  const rand = seededRandom(seed);
  const rnd = (a: number, b: number) => a + rand() * (b - a);
  let t = 'M0 0 H1000 V14';
  for (let x = 1000; x >= 0; x -= rnd(14, 40)) {
    t += ` L${x.toFixed(0)} ${rnd(4, 36).toFixed(0)}`;
  }
  pathEl.setAttribute('d', `${t} L0 10 Z`);
}

export function init(root: HTMLElement, content: SiteContent): void {
  destroy();
  clearNode(root);

  const section = el('section', {
    id: 'contact',
    class: 'scene',
    'aria-labelledby': 'contactT',
  });

  const torn = svgEl('svg', {
    class: 'torn torn-top',
    viewBox: '0 0 1000 38',
    preserveAspectRatio: 'none',
    'aria-hidden': 'true',
  });
  const tear = svgEl('path', { id: 'tear', fill: '#0d0a0a' });
  buildTear(tear, 707);
  torn.appendChild(tear);

  const heading = el('h2', { id: 'contactT' });
  content.contact.headingLines.forEach((line, idx) => {
    if (idx > 0) heading.appendChild(document.createElement('br'));
    heading.appendChild(document.createTextNode(line));
  });

  const cta = el('div', { class: 'cta' });
  cta.appendChild(el('p', undefined, content.contact.body));

  const links = el('div', { class: 'links' });
  if (content.contact.email.trim()) {
    const mailA = el('a', { href: `mailto:${content.contact.email.trim()}` });
    mailA.appendChild(document.createTextNode(`${content.contact.emailLabel} `));
    mailA.appendChild(el('span', undefined, content.contact.email.trim()));
    links.appendChild(mailA);
  }

  const liA = el('a', {
    href: content.contact.linkedinHref,
    target: '_blank',
    rel: 'noopener noreferrer',
  });
  liA.appendChild(document.createTextNode(`${content.contact.linkedinLabel} `));
  liA.appendChild(el('span', undefined, content.contact.linkedinDisplay));

  const ghA = el('a', {
    href: content.contact.githubHref,
    target: '_blank',
    rel: 'noopener noreferrer',
  });
  ghA.appendChild(document.createTextNode(`${content.contact.githubLabel} `));
  ghA.appendChild(el('span', undefined, content.contact.githubDisplay));

  links.append(liA, ghA);
  cta.appendChild(links);

  const foot = el('div', { class: 'foot' });
  foot.appendChild(el('span', undefined, content.contact.footLeft));
  foot.appendChild(el('span', undefined, content.contact.footRight));

  section.append(torn, heading, cta, foot);
  root.appendChild(section);

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tween: gsap.core.Tween | null = null;
  if (!reduce) {
    try {
      gsap.registerPlugin(ScrollTrigger);
      tween = gsap.from(heading, {
        yPercent: 40,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: section, start: 'top 70%' },
      });
    } catch {
      // static fallback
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
