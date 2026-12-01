// Scene reale pentru lecțiile despre trapez: un trapez desenat la scară, cu dimensiuni în metri,
// pe care elevul le schimbă din cursoare. Lungimile se țin în decimetri întregi, ca să iasă exacte.
import type { LifeScene } from '../../../core/types';
import { board } from '../../../core/board';
import { h } from '../../../core/dom';
import { line, polygon, text, setLine, moveText, ptsAttr, rightAnglePath, arcPath, bisectorPoint, s } from '../../../core/svg';
import { pt, dist, angleDeg, type Pt } from '../../../core/geometry';
import { num } from '../../../core/format';
import { whenVisible } from '../../../core/motion';
import { introFigure, prepareIntro, replayButton } from '../../../core/choreo';

export interface Dims {
  /** Baza de jos, baza de sus, înălțimea și cât e împins colțul D spre dreapta, toate în dm. */
  B: number;
  b: number;
  h: number;
  off: number;
}

type Row = [label: string, value: string, em?: boolean];

interface SceneDef {
  title: string;
  intro: string;
  start: Dims;
  /** Ce cursoare apar: cheia, eticheta, limitele (dm). */
  sliders: [keyof Dims, string, number, number][];
  /** Deplasarea lui D: fixă din bază (isoscel, dreptunghic) sau liberă. */
  offset: (d: Dims) => number;
  rows: (d: Dims) => Row[];
  check: (d: Dims) => string;
  /** Ce segmente se desenează în plus și ce unghiuri se arată. */
  extras?: ('h' | 'diag' | 'proj' | 'angles')[];
}

/** Metri, din decimetri. */
export const m = (dm: number): string => `${num(dm / 10)} m`;
/** Rădăcina cu ≈ când nu iese exact. */
export const approxM = (dm: number): string => {
  const v = dm / 10;
  const exact = Math.abs(v * 100 - Math.round(v * 100)) < 1e-7;
  return `${exact ? '' : '≈ '}${num(v)} m`;
};

/** Aria unui trapez în m², din dimensiuni în dm. */
export const arieM2 = (B: number, b: number, hh: number): number => ((B + b) * hh) / 2 / 100;

export function sceneVerts(d: Dims, offset: number): { A: Pt; B: Pt; C: Pt; D: Pt } {
  return { A: pt(0, 0), B: pt(d.B, 0), C: pt(offset + d.b, d.h), D: pt(offset, d.h) };
}

function trapScene(def: SceneDef): LifeScene {
  return {
    title: def.title,
    intro: def.intro,
    mount(host) {
      const d: Dims = { ...def.start };
      const W = 400;
      const H = 250;
      const bd = board(W, H, { label: def.title, cls: 'trap-fig' });
      const shape = polygon([], 'trap');
      const hLine = line(pt(0, 0), pt(0, 0), 'aux dashed');
      const diag1 = line(pt(0, 0), pt(0, 0), 'ink-line');
      const diag2 = line(pt(0, 0), pt(0, 0), 'ink-line');
      const proj = line(pt(0, 0), pt(0, 0), 'em-line');
      const mark = s('path', { class: 'mark' });
      const arcs = s('path', { class: 'arc em' });
      const want = new Set(def.extras ?? []);
      bd.layer('main').appendChild(shape);
      if (want.has('diag')) bd.layer('main').append(diag1, diag2);
      if (want.has('proj')) bd.layer('main').appendChild(proj);
      if (want.has('h')) {
        bd.layer('aux').appendChild(hLine);
        bd.layer('marks').appendChild(mark);
      }
      if (want.has('angles')) bd.layer('marks').appendChild(arcs);
      const tB = text(pt(0, 0), '', 'lbl val');
      const tb = text(pt(0, 0), '', 'lbl val');
      const th = text(pt(0, 0), '', 'lbl val small start');
      const tA = text(pt(0, 0), '', 'lbl val small em');
      bd.layer('labels').append(tB, tb, th, tA);
      const readout = h('dl', { class: 'readout' });
      const check = h('p', { class: 'check' });

      const render = () => {
        const off = def.offset(d);
        const raw = sceneVerts(d, off);
        const xs = Object.values(raw).map((p) => p.x);
        const minX = Math.min(...xs);
        const maxX = Math.max(...xs);
        const k = Math.min((W - 90) / (maxX - minX), (H - 70) / d.h);
        const ox = (W - (maxX - minX) * k) / 2 - minX * k;
        const P = (p: Pt) => pt(ox + p.x * k, H - 34 - p.y * k);
        const v = { A: P(raw.A), B: P(raw.B), C: P(raw.C), D: P(raw.D) };
        shape.setAttribute('points', ptsAttr([v.A, v.B, v.C, v.D]));
        moveText(tB, pt((v.A.x + v.B.x) / 2, v.A.y + 22), m(d.B));
        moveText(tb, pt((v.D.x + v.C.x) / 2, v.D.y - 10), m(d.b));
        const E = pt(v.D.x, v.A.y);
        if (want.has('h')) {
          setLine(hLine, v.D, E);
          mark.setAttribute('d', rightAnglePath(E, v.D, v.B, 8));
        }
        moveText(th, want.has('h') ? pt(E.x + 6, (v.D.y + E.y) / 2) : pt(Math.min(Math.max(v.B.x, v.C.x) + 8, W - 46), (v.D.y + v.A.y) / 2), m(d.h));
        if (want.has('diag')) {
          setLine(diag1, v.A, v.C);
          setLine(diag2, v.B, v.D);
        }
        if (want.has('proj')) setLine(proj, v.A, E);
        if (want.has('angles')) {
          arcs.setAttribute('d', arcPath(v.A, v.B, v.D, 22));
          moveText(tA, bisectorPoint(v.A, v.B, v.D, 40), `≈ ${Math.round(angleDeg(raw.B, raw.A, raw.D))}°`);
        }
        readout.replaceChildren(...def.rows(d).flatMap(([a, val, em]) => [h('dt', { class: em ? 'em' : '' }, a), h('dd', { class: em ? 'em' : '' }, val)]));
        check.innerHTML = def.check(d);
      };

      const inputs = new Map<keyof Dims, { inp: HTMLInputElement; out: HTMLElement }>();
      const rows = def.sliders.map(([key, label, min, max]) => {
        const out = h('output', { class: 'mono' }, m(d[key]));
        const inp = h('input', { type: 'range', min: String(min), max: String(max), step: '1', value: String(d[key]), 'aria-label': label });
        inputs.set(key, { inp, out });
        inp.addEventListener('input', () => {
          d[key] = Number(inp.value);
          // baza de sus rămâne mai scurtă decât cea de jos, ca figura să fie trapez
          if (d.b >= d.B) {
            if (key === 'B') d.b = d.B - 1;
            else d.b = d.B - 1;
          }
          for (const [k, x] of inputs) {
            x.inp.value = String(d[k]);
            x.out.textContent = m(d[k]);
          }
          render();
        });
        return h('label', { class: 'slider-row scene-slider' }, h('span', { class: 'hand' }, label), inp, out);
      });

      const play = () => introFigure(bd.svg);
      host.append(
        h('figure', { class: 'figure' }, h('div', { class: 'fig-wrap' }, bd.svg), h('figcaption', {}, readout, check)),
        ...rows,
        h('p', { class: 'hint-hand fig-foot' }, h('span', {}, 'desen la scară, în metri'), replayButton(play)),
      );
      render();
      prepareIntro(bd.svg);
      whenVisible(host, play);
    },
  };
}

const half = (d: Dims) => (d.B - d.b) / 2;
const legIso = (d: Dims) => dist(pt(0, 0), pt(half(d), d.h));
const diagIso = (d: Dims) => dist(pt(0, 0), pt(half(d) + d.b, d.h));
const slant = (d: Dims) => dist(pt(d.B, 0), pt(d.b, d.h));

export const scenes = {
  galeata: trapScene({
    title: 'Un abajur văzut din lateral',
    intro: 'Un abajur privit din lateral e un trapez. Schimbă cele trei dimensiuni și observă ce rămâne la fel.',
    start: { B: 8, b: 4, h: 6, off: 2 },
    sliders: [
      ['B', 'baza mare', 4, 12],
      ['b', 'baza mică', 2, 11],
      ['h', 'înălțimea', 3, 10],
    ],
    offset: half,
    rows: (d) => [
      ['baza mare', m(d.B)],
      ['baza mică', m(d.b)],
      ['înălțimea', m(d.h), true],
    ],
    check: () => 'Oricum schimbi numerele, marginea de sus rămâne paralelă cu cea de jos. Asta face din figură un trapez.',
    extras: ['h'],
  }),
  acoperis: trapScene({
    title: 'Câtă tablă îți trebuie pentru o pantă de acoperiș',
    intro:
      'Problemă din viață: o pantă de acoperiș are forma unui trapez, cu streașina (jos) și coama (sus) paralele. Câți metri pătrați de tablă îi trebuie? Reglează dimensiunile. În calcul nu punem pierderile de la tăiat.',
    start: { B: 90, b: 50, h: 40, off: 20 },
    sliders: [
      ['B', 'streașina', 40, 120],
      ['b', 'coama', 10, 100],
      ['h', 'panta', 20, 60],
    ],
    offset: half,
    rows: (d) => [
      ['streașina', m(d.B)],
      ['coama', m(d.b)],
      ['panta (înălțimea)', m(d.h)],
      ['tablă', `${num(arieM2(d.B, d.b, d.h))} m²`, true],
    ],
    check: (d) =>
      `Aria: <span class="mono">(${num(d.B / 10)} + ${num(d.b / 10)}) · ${num(d.h / 10)} : 2 = ${num(arieM2(d.B, d.b, d.h))} m²</span>. Verificare de bun-simț: e mai mică decât un dreptunghi cât streașina (${num((d.B * d.h) / 100)} m²) și mai mare decât unul cât coama (${num((d.b * d.h) / 100)} m²). Meșterul comandă puțin peste, pentru resturi.`,
    extras: ['h'],
  }),
  scara: trapScene({
    title: 'O scândură sprijinită între două polițe',
    intro: 'O scândură sprijinită oblic între două polițe paralele. Polițele sunt paralele, iar scândura le taie pe amândouă. Mută piciorul scândurii și vezi unghiurile de la capetele ei.',
    start: { B: 20, b: 10, h: 15, off: 6 },
    sliders: [
      ['off', 'cât e înclinată', 1, 9],
      ['h', 'înălțimea poliței', 8, 20],
    ],
    offset: (d) => d.off,
    rows: (d) => {
      const A = Math.round(angleDeg(pt(d.B, 0), pt(0, 0), pt(d.off, d.h)));
      return [
        ['unghiul de jos', `≈ ${A}°`],
        ['unghiul de sus', `≈ ${180 - A}°`],
        ['suma lor', '180°', true],
      ];
    },
    check: () => 'Cu cât unghiul de jos e mai mare, cu atât cel de sus e mai mic. Suma rămâne 180°. Unghiurile sunt rotunjite la grad.',
    extras: ['angles'],
  }),
  acoperisUnghiuri: trapScene({
    title: 'Un acoperiș simetric, văzut din față',
    intro: 'Cele două margini înclinate au aceeași lungime. Schimbă dimensiunile și compară unghiurile de jos.',
    start: { B: 80, b: 40, h: 30, off: 20 },
    sliders: [
      ['B', 'lățimea jos', 40, 120],
      ['b', 'lățimea sus', 10, 100],
      ['h', 'înălțimea', 15, 50],
    ],
    offset: half,
    rows: (d) => {
      const A = Math.round(angleDeg(pt(d.B, 0), pt(0, 0), pt(half(d), d.h)));
      return [
        ['unghiul din stânga jos', `≈ ${A}°`],
        ['unghiul din dreapta jos', `≈ ${A}°`, true],
        ['margine înclinată', approxM(legIso(d))],
      ];
    },
    check: () => 'La un acoperiș simetric, cele două unghiuri de jos sunt egale. Valorile cu ≈ sunt rotunjite.',
    extras: ['angles'],
  }),
  sfori: trapScene({
    title: 'Două sfori întinse în cruce',
    intro: 'O masă în formă de trapez isoscel, cu sfori întinse de la fiecare colț la cel opus. Dacă sforile ies la fel de lungi, masa e simetrică: așa se verifică în practică.',
    start: { B: 18, b: 10, h: 8, off: 4 },
    sliders: [
      ['B', 'latura mare', 8, 24],
      ['b', 'latura mică', 4, 20],
      ['h', 'adâncimea', 4, 14],
    ],
    offset: half,
    rows: (d) => [
      ['prima sfoară', approxM(diagIso(d))],
      ['a doua sfoară', approxM(diagIso(d)), true],
    ],
    check: () => 'Pe un model ideal sforile sunt exact egale. La o masă adevărată pot diferi puțin din cauza tăieturii.',
    extras: ['diag'],
  }),
  umbra: trapScene({
    title: 'Umbra unei laturi',
    intro: 'Marginea înclinată e ca un băț rezemat. Când soarele e chiar deasupra, umbra lui pe jos e proiecția: partea roșie. Reglează dimensiunile.',
    start: { B: 36, b: 12, h: 16, off: 12 },
    sliders: [
      ['B', 'baza mare', 20, 50],
      ['b', 'baza mică', 4, 40],
      ['h', 'înălțimea', 10, 30],
    ],
    offset: half,
    rows: (d) => [
      ['bățul (latura)', approxM(legIso(d))],
      ['cât urcă (înălțimea)', m(d.h)],
      ['umbra (proiecția)', m(half(d)), true],
    ],
    check: (d) =>
      `Umbra: <span class="mono">(${num(d.B / 10)} − ${num(d.b / 10)}) : 2 = ${num(half(d) / 10)} m</span>. Verificare de bun-simț: umbra e mai scurtă decât bățul.`,
    extras: ['h', 'proj'],
  }),
  rampa: trapScene({
    title: 'O rampă lângă un perete',
    intro: 'Profilul unei rampe de skate lipite de un perete: podeaua și platforma de sus sunt paralele, iar peretele face unghi drept cu ele. Partea înclinată e o scândură. Cât de lungă trebuie să fie?',
    start: { B: 40, b: 10, h: 8, off: 0 },
    sliders: [
      ['B', 'lungimea jos', 15, 60],
      ['b', 'platforma', 5, 40],
      ['h', 'înălțimea', 3, 20],
    ],
    offset: () => 0,
    rows: (d) => [
      ['pe orizontală', m(d.B - d.b)],
      ['înălțimea', m(d.h)],
      ['scândura', approxM(slant(d)), true],
    ],
    check: (d) =>
      `Cu teorema lui Pitagora: <span class="mono">${num((d.B - d.b) / 10)}² + ${num(d.h / 10)}² = scândura²</span>. Verificare de bun-simț: scândura e mai lungă decât distanța ei pe orizontală și decât înălțimea, dar mai scurtă decât cele două puse cap la cap.`,
    extras: ['h'],
  }),
};
