import { createTornEdge } from '../art/torn';
import { clearNode, el } from '../dom';
import { loadGsap } from '../gsap-loader';
import type { SiteContent } from '../i18n';

let cleanup: (() => void) | null = null;

export function init(root: HTMLElement, content: SiteContent): void {
  destroy();
  clearNode(root);

  const section = el('section', {
    id: 'contact',
    class: 'scene',
    'aria-labelledby': 'contactT',
  });

  const torn = createTornEdge('#0d0a0a', 1606);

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
  let cancelled = false;
  let killTween: (() => void) | null = null;

  if (!reduce) {
    loadGsap()
      .then(({ gsap }) => {
        if (cancelled) return;
        const tween = gsap.from(heading, {
          yPercent: 40,
          opacity: 0,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: section, start: 'top 70%' },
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
