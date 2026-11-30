// „Unde apare asta”: ceasul, poarta văzută de pe cerc și roata care merge.
import type { LifeScene } from '../../core/types';
import { line, text, s, arcPath, bisectorPoint } from '../../core/svg';
import { pt } from '../../core/geometry';
import { num } from '../../core/format';
import { onCircle } from '../common';
import { slider, visual } from '../numere-reale/kit';

/** Unghiul dintre limbi la o oră fixă. */
export const clockAngle = (hour: number): number => Math.min(hour % 12, 12 - (hour % 12)) * 30;

export const clock: LifeScene = {
  title: 'Unghiul dintre limbile ceasului',
  intro: 'Alege o oră fixă. Cadranul are 12 diviziuni egale, deci fiecare ia 360° : 12 = 30°.',
  mount(host) {
    let h = 3;
    const draw = visual(host, {
      h: 240,
      label: 'un cadran de ceas cu cele două limbi',
      hint: 'vârful unghiului e în centrul cadranului',
      grid: false,
      controls: [slider('ora', 1, 11, h, (v) => ((h = v), draw()))],
      render(bd, info) {
        const O = pt(200, 120);
        const top = onCircle(O, 62, 90);
        const hand = onCircle(O, 46, 90 - h * 30);
        bd.layer('main').append(s('circle', { cx: O.x, cy: O.y, r: 90, class: 'ink-line no-fill' }), line(O, top, 'ink-line'), line(O, hand, 'em-line'));
        for (let i = 0; i < 12; i++) bd.layer('marks').appendChild(line(onCircle(O, 82, i * 30), onCircle(O, 90, i * 30), 'ink-line'));
        if (clockAngle(h) < 180) bd.layer('marks').appendChild(s('path', { d: arcPath(O, top, hand, 24), class: 'arc em' }));
        bd.layer('marks').appendChild(s('circle', { cx: O.x, cy: O.y, r: 4, class: 'pt' }));
        bd.layer('labels').append(...[12, 3, 6, 9].map((n) => text(pt(onCircle(O, 104, 90 - n * 30).x, onCircle(O, 104, 90 - n * 30).y + 5), `${n}`, 'lbl val')));
        const k = clockAngle(h) / 30;
        info.innerHTML = `La ora ${h} fix, între limbi ${k === 1 ? 'este o diviziune' : `sunt ${k} diviziuni`} de câte 30°: unghiul la centru are <b>${clockAngle(h)}°</b>.`;
      },
    });
  },
};

/** Unghiul sub care se vede, de pe arcul mare, o coardă cu unghiul la centru `central`. */
export const viewAngle = (central: number): number => central / 2;

export const goal: LifeScene = {
  title: 'Poarta văzută de pe cerc',
  intro: 'Stâlpii porții sunt pe un cerc, iar din centrul lui poarta se vede sub 60°. Mută-te pe arcul mare.',
  mount(host) {
    let where = 90;
    const draw = visual(host, {
      h: 250,
      label: 'o poartă ca o coardă a unui cerc și un privitor pe arcul mare',
      hint: 'privitorul P rămâne pe cerc',
      grid: false,
      controls: [slider('locul privitorului pe cerc', -30, 210, where, (v) => ((where = v), draw()), (v) => `${v}°`, 10)],
      render(bd, info) {
        const O = pt(200, 122);
        const A = onCircle(O, 90, 240);
        const B = onCircle(O, 90, 300);
        const P = onCircle(O, 90, where);
        bd.layer('main').append(s('circle', { cx: O.x, cy: O.y, r: 90, class: 'ink-line no-fill' }), line(A, B, 'em-line'), line(P, A, 'ink-line'), line(P, B, 'ink-line'));
        bd.layer('aux').append(line(O, A, 'aux dashed'), line(O, B, 'aux dashed'));
        bd.layer('marks').append(s('path', { d: arcPath(P, A, B, 30), class: 'arc em' }), s('path', { d: arcPath(O, A, B, 20), class: 'arc' }), ...[P, O].map((q) => s('circle', { cx: q.x, cy: q.y, r: 4, class: 'pt' })));
        const out = onCircle(O, 106, where);
        bd.layer('labels').append(text(pt(out.x, out.y + 5), 'P', 'lbl vlbl'), text(pt(200, 234), 'poarta', 'lbl val'), text(bisectorPoint(O, A, B, 40), '60°', 'lbl val small'));
        info.innerHTML = `De aici poarta se vede sub <b>${viewAngle(60)}°</b>, jumătate din unghiul de 60° din centru. Unghiul rămâne ${viewAngle(60)}° oriunde ai sta pe arcul mare.`;
      },
    });
  },
};

/** Drumul parcurs de o roată cu raza r (cm) după n ture, în cm. */
export const wheelDistance = (r: number, turns: number): number => 2 * Math.PI * r * turns;

export const wheel: LifeScene = {
  title: 'Cât drum face o roată',
  intro: 'Schimbă raza roții și numărul de ture. La fiecare tură, roata înaintează cu lungimea cercului.',
  mount(host) {
    let r = 30;
    let turns = 2;
    const draw = visual(host, {
      h: 220,
      label: 'o roată și drumul parcurs, marcat tură cu tură',
      hint: 'drumul și roata sunt desenate la scări diferite',
      grid: false,
      controls: [slider('raza roții (cm)', 20, 40, r, (v) => ((r = v), draw()), num, 5), slider('numărul de ture', 1, 5, turns, (v) => ((turns = v), draw()))],
      render(bd, info) {
        const R = r * 1.3;
        const O = pt(200, 66);
        bd.layer('main').append(s('circle', { cx: O.x, cy: O.y, r: R, class: 'ink-line no-fill' }), line(O, onCircle(O, R, 0), 'em-line'), line(pt(40, O.y + R), pt(360, O.y + R), 'ink-line'));
        bd.layer('marks').appendChild(s('circle', { cx: O.x, cy: O.y, r: 3, class: 'pt' }));
        const k = 0.25;
        const one = wheelDistance(r, 1) * k;
        const y = 170;
        bd.layer('main').appendChild(line(pt(30, y), pt(30 + one * turns, y), 'em-line'));
        for (let i = 0; i <= turns; i++) bd.layer('marks').appendChild(line(pt(30 + one * i, y - 7), pt(30 + one * i, y + 7), 'ink-line'));
        bd.layer('labels').append(text(pt(200, 200), `${turns === 1 ? 'o tură' : `${turns} ture`}`, 'lbl val'));
        const total = wheelDistance(r, turns);
        info.innerHTML = `O tură: 2 · π · ${r} ≈ ${num(wheelDistance(r, 1))} cm. ${turns === 1 ? 'Într-o tură' : `În ${turns} ture`}: <b>≈ ${num(total / 100)} m</b>.`;
      },
    });
  },
};
