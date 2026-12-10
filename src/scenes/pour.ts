import pourStageRaw from '../art/pour-stage.svg?raw';
import { createTornEdge } from '../art/torn';
import { clearNode, el, parseStaticSvg, seededRandom, svgEl } from '../dom';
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

  const section = el('section', {
    id: 'pour',
    class: 'scene',
    'aria-label': content.pour.sectionAria,
  });

  const scr = svgEl('svg', {
    class: 'scr',
    id: 'scr1',
    preserveAspectRatio: 'none',
    viewBox: '0 0 1000 600',
    'aria-hidden': 'true',
  });
  buildScratch(scr, 303);

  const wrap = el('div', { class: 'pour-wrap' });
  const left = el('div');
  left.appendChild(el('h2', undefined, content.pour.heading));
  left.appendChild(el('p', undefined, content.pour.lead));

  const meter = el('div', { id: 'meter', 'aria-hidden': 'true' });
  const meterBar = el('i');
  meter.appendChild(meterBar);

  const served = el('p', { id: 'served', 'aria-live': 'polite' });
  const again = el('button', { id: 'again', type: 'button' }, content.pour.again);
  left.append(meter, served, again);

  const stage = el('div', { class: 'stage' });
  const stageSvg = parseStaticSvg(pourStageRaw);
  const holdBtn = el('button', {
    id: 'holdBtn',
    class: 'hint',
    type: 'button',
    'aria-label': content.pour.holdAria,
  });
  content.pour.holdLines.forEach((line, idx) => {
    if (idx > 0) holdBtn.appendChild(document.createElement('br'));
    holdBtn.appendChild(document.createTextNode(line));
  });
  stage.append(stageSvg, holdBtn);

  wrap.append(left, stage);
  section.append(createTornEdge('var(--paper)', 1202), scr, wrap);
  root.appendChild(section);

  const bottle = stageSvg.querySelector('#bottle') as SVGGElement | null;
  const stream = stageSvg.querySelector('#stream') as SVGPathElement | null;
  const liquid = stageSvg.querySelector('#liquid') as SVGRectElement | null;
  const lh = stageSvg.querySelector('#liqHatch') as SVGRectElement | null;

  let hold = false;
  let ang = 0;
  let fill = 0;
  let last = 0;
  let done = false;
  let rafId = 0;
  let inView = false;

  const stopLoop = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
      last = 0;
    }
  };

  const tick = (ts: number) => {
    if (!inView) {
      stopLoop();
      return;
    }
    const dt = Math.min(0.15, (ts - (last || ts)) / 1000);
    last = ts;

    const targetAng = hold && !done ? 105 : 0;
    if (reduce) {
      ang = targetAng;
    } else {
      ang += (targetAng - ang) * Math.min(1, dt * (hold ? 4 : 6));
    }
    bottle?.setAttribute('transform', `translate(380 150) rotate(${ang.toFixed(2)})`);

    const pouring = ang > 92 && hold && !done;
    const off = Number(stream?.getAttribute('stroke-dashoffset') ?? '320');
    const nextOff = reduce
      ? pouring
        ? 0
        : 320
      : Math.max(0, Math.min(320, off + (pouring ? -900 : 900) * dt));
    stream?.setAttribute('stroke-dashoffset', String(nextOff));

    if (pouring && nextOff < 60) {
      fill = Math.min(1, fill + dt * 0.26);
    }
    const y = (338 - fill * 124).toFixed(1);
    liquid?.setAttribute('y', y);
    lh?.setAttribute('y', y);
    meterBar.style.width = `${fill * 100}%`;

    if (fill >= 1 && !done) {
      done = true;
      hold = false;
      served.textContent = content.pour.served;
      again.style.visibility = 'visible';
    }

    const idle = !hold && Math.abs(ang) < 0.2 && nextOff >= 320;
    if (idle) {
      ang = 0;
      bottle?.setAttribute('transform', 'translate(380 150) rotate(0)');
      stopLoop();
      return;
    }
    rafId = requestAnimationFrame(tick);
  };

  const ensureLoop = () => {
    if (!rafId && inView) {
      last = 0;
      rafId = requestAnimationFrame(tick);
    }
  };

  const io = new IntersectionObserver(
    (entries) => {
      inView = entries.some((entry) => entry.isIntersecting);
      if (inView) {
        if (hold || ang > 0.2) ensureLoop();
      } else {
        hold = false;
        stopLoop();
      }
    },
    { threshold: 0.05 },
  );
  io.observe(section);

  const onStart = (e: Event) => {
    e.preventDefault();
    if (done) return;
    inView = true;
    hold = true;
    if ('pointerId' in e && typeof (e as PointerEvent).pointerId === 'number') {
      holdBtn.setPointerCapture((e as PointerEvent).pointerId);
    }
    served.textContent = content.pour.pouring;
    ensureLoop();
  };

  const onEnd = () => {
    hold = false;
    if (!done) {
      served.textContent = fill > 0 ? content.pour.keepHolding : '';
    }
    ensureLoop();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
      onStart(e);
    }
  };

  const onKeyUp = (e: KeyboardEvent) => {
    if (e.key === ' ' || e.key === 'Enter') {
      onEnd();
    }
  };

  const onContext = (e: Event) => e.preventDefault();

  const onAgain = () => {
    fill = 0;
    done = false;
    served.textContent = '';
    again.style.visibility = 'hidden';
    meterBar.style.width = '0%';
    liquid?.setAttribute('y', '338');
    lh?.setAttribute('y', '338');
    holdBtn.focus();
  };

  holdBtn.addEventListener('pointerdown', onStart);
  holdBtn.addEventListener('pointerup', onEnd);
  holdBtn.addEventListener('pointercancel', onEnd);
  holdBtn.addEventListener('lostpointercapture', onEnd);
  holdBtn.addEventListener('keydown', onKeyDown);
  holdBtn.addEventListener('keyup', onKeyUp);
  holdBtn.addEventListener('contextmenu', onContext);
  again.addEventListener('click', onAgain);

  cleanup = () => {
    io.disconnect();
    stopLoop();
    holdBtn.removeEventListener('pointerdown', onStart);
    holdBtn.removeEventListener('pointerup', onEnd);
    holdBtn.removeEventListener('pointercancel', onEnd);
    holdBtn.removeEventListener('lostpointercapture', onEnd);
    holdBtn.removeEventListener('keydown', onKeyDown);
    holdBtn.removeEventListener('keyup', onKeyUp);
    holdBtn.removeEventListener('contextmenu', onContext);
    again.removeEventListener('click', onAgain);
  };
}

export function destroy(): void {
  cleanup?.();
  cleanup = null;
}
