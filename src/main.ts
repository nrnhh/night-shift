import '@fontsource/bodoni-moda/latin-700.css';
import '@fontsource/bodoni-moda/latin-ext-700.css';
import '@fontsource/bodoni-moda/latin-700-italic.css';
import '@fontsource/bodoni-moda/latin-ext-700-italic.css';
import '@fontsource/bodoni-moda/latin-900.css';
import '@fontsource/bodoni-moda/latin-ext-900.css';
import '@fontsource/bodoni-moda/latin-900-italic.css';
import '@fontsource/bodoni-moda/latin-ext-900-italic.css';
import '@fontsource/archivo-narrow/latin-400.css';
import '@fontsource/archivo-narrow/latin-ext-400.css';
import '@fontsource/archivo-narrow/latin-600.css';
import '@fontsource/archivo-narrow/latin-ext-600.css';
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

import { ScrollTrigger } from 'gsap/ScrollTrigger';
import defsRaw from './art/defs.svg?raw';
import { clearNode, el, parseStaticSvg } from './dom';
import { getContent } from './i18n';
import * as afterScene from './scenes/after';
import * as beforeScene from './scenes/before';
import * as contactScene from './scenes/contact';
import * as heroScene from './scenes/hero';
import * as pathScene from './scenes/path';
import * as pourScene from './scenes/pour';
import * as workScene from './scenes/work';

const scenes = [heroScene, beforeScene, pourScene, afterScene, workScene, pathScene, contactScene];

function mount(): void {
  const app = document.getElementById('app');
  if (!app) return;

  scenes.forEach((s) => s.destroy());
  clearNode(app);

  const content = getContent('en');
  document.title = content.meta.title;

  app.appendChild(parseStaticSvg(defsRaw));

  const header = el('header', { class: 'nav' });
  const logo = el('a', { class: 'logo', href: '#top', 'aria-label': content.nav.logoAria }, 'N.H.');
  const nav = el('nav', { class: 'menu', 'aria-label': content.nav.sectionsAria });
  nav.append(
    el('a', { href: '#top' }, content.nav.experience),
    el('a', { href: '#work' }, content.nav.work),
    el('a', { href: '#path' }, content.nav.path),
    el('a', { href: '#contact' }, content.nav.contact),
  );
  header.append(logo, nav);
  app.appendChild(header);

  const main = el('main');
  const slots = scenes.map(() => {
    const div = el('div');
    main.appendChild(div);
    return div;
  });
  app.appendChild(main);

  scenes.forEach((scene, i) => scene.init(slots[i], content));

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      ScrollTrigger.refresh();
    });
  }
}

mount();
