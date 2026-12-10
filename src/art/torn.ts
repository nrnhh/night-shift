import { seededRandom, svgEl } from '../dom';

export function createTornEdge(fill: string, seed: number): SVGSVGElement {
  const svg = svgEl('svg', {
    class: 'torn torn-top',
    viewBox: '0 0 1000 38',
    preserveAspectRatio: 'none',
    'aria-hidden': 'true',
  });
  const rand = seededRandom(seed);
  const rnd = (a: number, b: number) => a + rand() * (b - a);
  let d = 'M0 0 H1000 V12';
  for (let x = 1000; x >= 0; x -= rnd(12, 34)) {
    d += ` L${x.toFixed(0)} ${rnd(4, 34).toFixed(0)}`;
  }
  d += ' L0 10 Z';
  svg.appendChild(svgEl('path', { d, fill }));
  return svg;
}
