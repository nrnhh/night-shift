import afterFlightRaw from '../art/after-flight.svg?raw';
import { createTornEdge } from '../art/torn';
import { clearNode, el, parseStaticSvg, seededRandom, svgEl } from '../dom';
import { loadGsap } from '../gsap-loader';
import type { SiteContent } from '../i18n';

let cleanup: (() => void) | null = null;

function buildScratch(svg: SVGSVGElement, seed: number): void {
  clearNode(svg);
  const rand = seededRandom(seed);
  const rnd = (a: number, b: number) => a + rand() * (b - a);
  let d = '';
  for (let x = 0; x < 1000; x += rnd(4, 10)) {
    const h = rnd(40, 600);
    d += `M${x.toFixed(0)} 0 V${h.toFixed(0)} `;
  }
  svg.appendChild(svgEl('path', { d }));
}

export function init(root: HTMLElement, content: SiteContent): void {
  destroy();
  clearNode(root);

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPhone = window.matchMedia('(max-width: 700px)').matches;

  const section = el('section', {
    id: 'after',
    class: 'scene',
    'aria-label': content.after.sectionAria,
  });

  const scr = svgEl('svg', {
    class: 'scr',
    id: 'scr2',
    preserveAspectRatio: 'none',
    viewBox: '0 0 1000 600',
    'aria-hidden': 'true',
  });
  buildScratch(scr, 404);

  const heading = el('h2', undefined, content.after.heading);
  const flight = el('div', { class: 'flight' });
  const svg = parseStaticSvg(afterFlightRaw);

  content.after.envelopes.forEach((label, idx) => {
    const txt = svg.querySelector(`[data-env-label="${idx}"]`);
    if (txt) txt.textContent = label;
  });

  const ul = el('ul', { class: 'lines', id: 'lines' });
  const lineEls = content.after.lines.map((item) => {
    const li = el('li');
    li.appendChild(el('b', undefined, item.title));
    li.appendChild(document.createTextNode(item.body));
    ul.appendChild(li);
    return li;
  });

  flight.append(svg, ul);
  section.append(createTornEdge('#0d0a0a', 1303), scr, heading, flight);
  root.appendChild(section);

  const planes = [...svg.querySelectorAll<SVGUseElement>('#planes .pl')];
  const routes = ['#r1', '#r2', '#r3'].map((sel) => svg.querySelector<SVGPathElement>(sel));
  const envs = [0, 1, 2].map((idx) => svg.querySelector<SVGGElement>(`[data-env="${idx}"]`));

  const placePlanes = (p: number) => {
    planes.forEach((pl, i) => {
      const r = routes[i];
      if (!r) return;
      const L = r.getTotalLength();
      const k = Math.max(0, Math.min(1, (p - i * 0.16) / 0.55));
      const a = r.getPointAtLength(k * L);
      const b = r.getPointAtLength(Math.min(L, k * L + 2));
      const deg = Math.atan2(b.y - a.y, b.x - a.x) * 57.3;
      pl.setAttribute('transform', `translate(${a.x} ${a.y}) rotate(${deg}) translate(-23 -14)`);
      let opacity = 0;
      if (k > 0 && k < 0.85) {
        opacity = Math.min(1, k / 0.1);
      } else if (k >= 0.85 && k < 1) {
        opacity = Math.max(0, (1 - k) / 0.15);
      }
      pl.style.opacity = opacity.toFixed(2);
      envs[i]?.classList.toggle('received', k >= 0.9);
      lineEls[i]?.classList.toggle('on', p > i * 0.2 + 0.12);
    });
  };

  let cancelled = false;
  let killSt: (() => void) | null = null;

  if (reduce) {
    planes.forEach((pl) => {
      pl.style.opacity = '0';
    });
    lineEls.forEach((l) => l.classList.add('on'));
    envs.forEach((e) => e?.classList.add('received'));
  } else {
    planes.forEach((pl) => {
      pl.style.opacity = '0';
    });
    loadGsap()
      .then(({ ScrollTrigger }) => {
        if (cancelled) return;
        const st = ScrollTrigger.create({
          trigger: section,
          start: 'top top',
          end: isPhone ? '+=115%' : '+=130%',
          pin: true,
          scrub: 0.5,
          onUpdate: (s) => placePlanes(s.progress),
        });
        placePlanes(st.progress);
        killSt = () => st.kill();
      })
      .catch(() => {
        placePlanes(1);
        lineEls.forEach((l) => l.classList.add('on'));
      });
  }

  cleanup = () => {
    cancelled = true;
    killSt?.();
  };
}

export function destroy(): void {
  cleanup?.();
  cleanup = null;
}
