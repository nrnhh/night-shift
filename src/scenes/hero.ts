import heroHandRaw from '../art/hero-hand.svg?raw';
import { clearNode, el, parseStaticSvg, seededRandom, svgEl } from '../dom';
import type { SiteContent } from '../i18n';

let cleanup: (() => void) | null = null;

interface SplashRecord {
  rx: number;
  ry: number;
  seed: number;
}

function buildGrain(svg: SVGSVGElement): void {
  clearNode(svg);
  const rand = seededRandom(101);
  const rnd = (a: number, b: number) => a + rand() * (b - a);
  const buckets = ['', '', ''];
  const widths = ['1.5', '2.3', '3.1'];
  for (let i = 0; i < 40; i++) {
    const x = i * 25 + rnd(-6, 6);
    let d = `M${x.toFixed(0)} -20`;
    let y = -20;
    let cx = x;
    while (y < 720) {
      const ny = y + rnd(75, 145);
      cx += rnd(-14, 14);
      d += ` Q${(cx + rnd(-28, 28)).toFixed(0)} ${((y + ny) / 2).toFixed(0)} ${cx.toFixed(0)} ${ny.toFixed(0)}`;
      y = ny;
    }
    buckets[i % 3] += `${d} `;
  }
  buckets.forEach((d, idx) => {
    svg.appendChild(svgEl('path', { d, 'stroke-width': widths[idx] }));
  });
  for (let i = 0; i < 8; i++) {
    const cx = rnd(80, 920);
    const cy = rnd(60, 640);
    const r = rnd(10, 24);
    svg.appendChild(
      svgEl('ellipse', {
        cx: cx.toFixed(0),
        cy: cy.toFixed(0),
        rx: r.toFixed(0),
        ry: (r * 2.4).toFixed(0),
      }),
    );
    svg.appendChild(
      svgEl('ellipse', {
        cx: cx.toFixed(0),
        cy: cy.toFixed(0),
        rx: (r * 1.9).toFixed(0),
        ry: (r * 3.6).toFixed(0),
      }),
    );
  }
}

export function init(root: HTMLElement, content: SiteContent): void {
  destroy();
  clearNode(root);

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const section = el('section', {
    id: 'top',
    class: 'scene',
    'aria-label': content.hero.sectionAria,
  });

  const grain = svgEl('svg', {
    id: 'grain',
    viewBox: '0 0 1000 700',
    preserveAspectRatio: 'none',
    'aria-hidden': 'true',
  });
  buildGrain(grain);

  const canvas = el('canvas', { id: 'splat', 'aria-hidden': 'true' });

  const portraitLayer = __HAS_PORTRAIT__
    ? (() => {
        const svg = svgEl('svg', {
          class: 'hero-portrait',
          viewBox: '0 0 1000 700',
          preserveAspectRatio: 'xMidYMid slice',
          'aria-hidden': 'true',
        });
        const img = svgEl('image', {
          href: `${import.meta.env.BASE_URL}me.jpg`,
          width: '1000',
          height: '700',
          preserveAspectRatio: 'xMidYMid slice',
          filter: 'url(#duotone-red)',
        });
        const halftone = svgEl('rect', {
          width: '1000',
          height: '700',
          fill: 'url(#dots)',
          opacity: '0.35',
        });
        svg.append(img, halftone);
        return svg;
      })()
    : null;

  const reveal = el('p', { id: 'reveal', class: reduce ? 'on' : '' }, content.hero.reveal);

  const puck = el('button', {
    id: 'puck',
    class: 'hint',
    type: 'button',
    'aria-label': content.hero.puckAria,
  });
  content.hero.puckLines.forEach((line, idx) => {
    if (idx > 0) puck.appendChild(document.createElement('br'));
    puck.appendChild(document.createTextNode(line));
  });
  puck.appendChild(parseStaticSvg(heroHandRaw));

  const heroCopy = el('div', { class: 'hero-copy' });
  heroCopy.appendChild(el('span', { class: 'tag' }, content.hero.tag));
  heroCopy.appendChild(el('h1', undefined, content.hero.name));
  heroCopy.appendChild(el('p', undefined, content.hero.subtitle));

  const cue = el('span', { class: 'cue' }, content.hero.cue);

  if (portraitLayer) {
    section.append(grain, portraitLayer, canvas, reveal, puck, heroCopy, cue);
  } else {
    section.append(grain, canvas, reveal, puck, heroCopy, cue);
  }
  root.appendChild(section);

  const ctx = canvas.getContext('2d');
  const splashes: SplashRecord[] = [];
  let splashSeedCounter = 9001;
  let movedManually = false;

  const drawSplash = (rec: SplashRecord, width: number, height: number) => {
    if (!ctx) return;
    const x = rec.rx * width;
    const y = rec.ry * height;
    const rand = seededRandom(rec.seed);
    const rnd = (a: number, b: number) => a + rand() * (b - a);
    const R = rnd(14, 34);
    ctx.fillStyle = '#ff2b2b';
    ctx.strokeStyle = '#3d0306';
    ctx.lineWidth = 2;
    const blob = (bx: number, by: number, r: number) => {
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 2 + 0.01; a += Math.PI / 7) {
        const rr = r * rnd(0.75, 1.15);
        ctx.lineTo(bx + Math.cos(a) * rr, by + Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };
    blob(x, y, R);
    for (let i = 0; i < 6; i++) {
      const a = rnd(0, 7);
      const d = R * rnd(1.2, 2.4);
      blob(x + Math.cos(a) * d, y + Math.sin(a) * d, rnd(2, R * 0.35));
    }
    if (rand() < 0.4) {
      ctx.fillRect(x - 2, y, 4, rnd(20, 70));
    }
  };

  const clampPuck = (w: number, h: number) => {
    if (!movedManually) return;
    const curL = parseFloat(puck.style.left || '0');
    const curT = parseFloat(puck.style.top || '60');
    const nx = Math.max(0, Math.min(Math.max(0, w - 78), curL));
    const ny = Math.max(60, Math.min(Math.max(60, h - 78), curT));
    puck.style.left = `${nx}px`;
    puck.style.top = `${ny}px`;
  };

  const sizeAndRedraw = () => {
    const r = section.getBoundingClientRect();
    const d = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(r.width * d));
    canvas.height = Math.max(1, Math.floor(r.height * d));
    ctx?.setTransform(d, 0, 0, d, 0, 0);
    ctx?.clearRect(0, 0, r.width, r.height);
    for (const rec of splashes) {
      drawSplash(rec, r.width, r.height);
    }
    clampPuck(r.width, r.height);
  };
  const ro = new ResizeObserver(sizeAndRedraw);
  ro.observe(section);

  const addSplash = (x: number, y: number) => {
    const r = section.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    const rec: SplashRecord = {
      rx: x / r.width,
      ry: y / r.height,
      seed: splashSeedCounter++,
    };
    splashes.push(rec);
    drawSplash(rec, r.width, r.height);
  };

  let drag: { dx: number; dy: number; lx: number; ly: number } | null = null;
  let trail = 0;

  const onPointerDown = (e: PointerEvent) => {
    e.preventDefault();
    const r = puck.getBoundingClientRect();
    const h = section.getBoundingClientRect();
    drag = { dx: e.clientX - r.left, dy: e.clientY - r.top, lx: e.clientX, ly: e.clientY };
    movedManually = true;
    puck.setPointerCapture(e.pointerId);
    puck.style.left = `${r.left - h.left}px`;
    puck.style.top = `${r.top - h.top}px`;
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!drag) return;
    e.preventDefault();
    const h = section.getBoundingClientRect();
    const x = Math.max(0, Math.min(h.width - 78, e.clientX - h.left - drag.dx));
    const y = Math.max(60, Math.min(h.height - 78, e.clientY - h.top - drag.dy));
    puck.style.left = `${x}px`;
    puck.style.top = `${y}px`;
    const m = Math.hypot(e.clientX - drag.lx, e.clientY - drag.ly);
    if (m > 26) {
      addSplash(x + 39, y + 39);
      drag.lx = e.clientX;
      drag.ly = e.clientY;
      trail += m;
      if (trail > 700) reveal.classList.add('on');
    }
  };

  const endDrag = () => {
    drag = null;
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const h = section.getBoundingClientRect();
      const rand = seededRandom(splashSeedCounter);
      for (let i = 0; i < 5; i++) {
        addSplash(
          40 + rand() * Math.max(40, h.width - 80),
          80 + rand() * Math.max(40, h.height * 0.5),
        );
      }
      reveal.classList.add('on');
    }
  };

  const onContext = (e: Event) => e.preventDefault();

  puck.addEventListener('pointerdown', onPointerDown);
  puck.addEventListener('pointermove', onPointerMove);
  puck.addEventListener('pointerup', endDrag);
  puck.addEventListener('pointercancel', endDrag);
  puck.addEventListener('keydown', onKeyDown);
  puck.addEventListener('contextmenu', onContext);

  cleanup = () => {
    ro.disconnect();
    puck.removeEventListener('pointerdown', onPointerDown);
    puck.removeEventListener('pointermove', onPointerMove);
    puck.removeEventListener('pointerup', endDrag);
    puck.removeEventListener('pointercancel', endDrag);
    puck.removeEventListener('keydown', onKeyDown);
    puck.removeEventListener('contextmenu', onContext);
  };
}

export function destroy(): void {
  cleanup?.();
  cleanup = null;
}
