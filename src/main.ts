import '@fontsource/bodoni-moda/latin-700-italic.css';
import '@fontsource/bodoni-moda/latin-ext-700-italic.css';
import '@fontsource/bodoni-moda/latin-900.css';
import '@fontsource/bodoni-moda/latin-ext-900.css';
import '@fontsource/bodoni-moda/latin-900-italic.css';
import '@fontsource/bodoni-moda/latin-ext-900-italic.css';
import '@fontsource/archivo-narrow/latin-400.css';
import '@fontsource/archivo-narrow/latin-ext-400.css';
import '@fontsource/archivo-narrow/latin-700.css';
import '@fontsource/archivo-narrow/latin-ext-700.css';

import './styles/tokens.css';
import './styles/base.css';
import './styles/nav.css';
import './styles/hero.css';
import './styles/before.css';
import './styles/pour.css';
import './styles/after.css';
import './styles/work.css';
import './styles/path.css';
import './styles/contact.css';

import defsRaw from './art/defs.svg?raw';
import { clearNode, el, parseStaticSvg } from './dom';
import { getLoadedGsap, loadGsap } from './gsap-loader';
import { detectInitialLang, getContent, saveLang, type Lang } from './i18n';
import * as afterScene from './scenes/after';
import * as beforeScene from './scenes/before';
import * as contactScene from './scenes/contact';
import * as heroScene from './scenes/hero';
import * as pathScene from './scenes/path';
import * as pourScene from './scenes/pour';
import * as workScene from './scenes/work';

const scenes = [heroScene, beforeScene, pourScene, afterScene, workScene, pathScene, contactScene];
const AZ_GLYPHS = 'Ə ə Ğ ğ I ı İ i Ö ö Ü ü Ç ç Ş ş';

let currentLang: Lang = detectInitialLang();

function updateMeta(lang: Lang, title: string, description: string): void {
  document.documentElement.lang = lang;
  document.title = title;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) {
    desc.setAttribute('content', description);
  }
}

function mount(lang: Lang): void {
  currentLang = lang;
  const app = document.getElementById('app');
  if (!app) return;

  scenes.forEach((s) => s.destroy());
  getLoadedGsap()?.ScrollTrigger.getAll().forEach((st) => st.kill());
  clearNode(app);

  const content = getContent(lang);
  updateMeta(lang, content.meta.title, content.meta.description);

  app.appendChild(parseStaticSvg(defsRaw));

  const skipLink = el('a', { class: 'skip-link', href: '#work' }, content.nav.skipToWork);
  app.appendChild(skipLink);

  const header = el('header', { class: 'nav' });
  const logo = el('a', { class: 'logo', href: '#top', 'aria-label': content.nav.logoAria }, 'N.H.');
  const nav = el('nav', { class: 'menu', 'aria-label': content.nav.sectionsAria });
  nav.append(
    el('a', { href: '#top' }, content.nav.experience),
    el('a', { href: '#work' }, content.nav.work),
    el('a', { href: '#path' }, content.nav.path),
    el('a', { href: '#contact' }, content.nav.contact),
  );

  const wireAnchor = (link: HTMLAnchorElement) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || !href.startsWith('#')) return;
      const target = document.querySelector<HTMLElement>(href);
      if (!target) return;
      e.preventDefault();
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const go = () => {
        const st = getLoadedGsap()?.ScrollTrigger.getAll().find((t) => t.trigger === target && t.pin);
        const top = st ? st.start : target.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
      };
      if (!reduce && !getLoadedGsap()) {
        loadGsap().then(({ ScrollTrigger }) => {
          requestAnimationFrame(() => {
            ScrollTrigger.refresh();
            go();
          });
        });
      } else {
        go();
      }
    });
  };
  wireAnchor(skipLink);
  wireAnchor(logo);
  nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach(wireAnchor);

  const langBtn = el('button', {
    type: 'button',
    class: 'lang-toggle',
    id: 'langToggle',
    'aria-label': lang === 'en' ? 'Switch language to Azerbaijani' : 'Dili İngiliscəyə dəyiş',
  });
  const enSpan = el('span', { class: lang === 'en' ? 'active' : '' }, 'EN');
  const sep = document.createTextNode('·');
  const azSpan = el('span', { class: lang === 'az' ? 'active' : '' }, 'AZ');
  langBtn.append(enSpan, sep, azSpan);
  langBtn.addEventListener('click', () => {
    const next: Lang = currentLang === 'en' ? 'az' : 'en';
    saveLang(next);
    mount(next);
  });
  nav.appendChild(langBtn);

  header.append(logo, nav);
  app.appendChild(header);

  const main = el('main');
  const slots = scenes.map(() => {
    const div = el('div');
    main.appendChild(div);
    return div;
  });
  app.appendChild(main);

  if (lang === 'az') {
    const probeDisplay = el('span', { class: 'glyph-probe glyph-probe-display', 'aria-hidden': 'true' }, AZ_GLYPHS);
    const probeBody = el('span', { class: 'glyph-probe glyph-probe-body', 'aria-hidden': 'true' }, AZ_GLYPHS);
    app.append(probeDisplay, probeBody);
  }

  heroScene.init(slots[0], content);

  const schedule = (fn: () => void) => {
    setTimeout(fn, 0);
  };

  let idx = 1;
  const mountNext = () => {
    if (currentLang !== lang) return;
    if (idx < scenes.length) {
      scenes[idx].init(slots[idx], content);
      idx++;
      schedule(mountNext);
      return;
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        loadGsap().then(({ ScrollTrigger }) => ScrollTrigger.refresh());
      });
    }
  };

  schedule(mountNext);
}

mount(currentLang);
