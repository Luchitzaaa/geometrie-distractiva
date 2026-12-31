import { cuNumar } from '../../core/format';
// „Unde apare asta”: scenele interactive ale lecțiilor care au o aplicație firească.
// Raționalizarea și operațiile nu au una; lecțiile lor spun asta în text.
import type { LifeScene } from '../../core/types';
import { line, text, polygon } from '../../core/svg';
import { pt } from '../../core/geometry';
import { explainable } from '../../core/explain';
import { num, slider, visual, axis, axisPoint, square, mm } from './kit';
import { lowerRoot } from './lessons/irationale';

const gresie: LifeScene = {
  title: 'Gresie într-o cameră pătrată',
  intro: 'Ai de pus plăci pătrate într-o cameră pătrată. Dacă știi câte plăci ai folosit, radicalul îți spune câte sunt pe o latură.',
  mount(host) {
    let n = 12;
    const draw = visual(host, {
      h: 250,
      label: 'podea pătrată acoperită cu plăci',
      hint: 'mută numărul de plăci pe latură',
      controls: [slider('pe latură', 4, 16, n, (v) => ((n = v), draw()))],
      render(bd, info) {
        const c = 208 / n;
        square(bd, 96, 232, 208);
        for (let i = 1; i < n; i++) bd.layer('aux').append(line(pt(96 + i * c, 232), pt(96 + i * c, 24), 'aux'), line(pt(96, 232 - i * c), pt(304, 232 - i * c), 'aux'));
        info.innerHTML = `Ai folosit ${cuNumar(n * n, 'plăci')}. Pe o latură: ${mm(`√${n * n} = ${n}`)}. Cu plăci de 40 cm, camera are latura de ${num((n * 40) / 100)} m.`;
      },
    });
  },
};

const rigla: LifeScene = {
  title: 'Cât de precis tai o scândură',
  intro: 'Diagonala unui pătrat cu latura de 1 m are √2 m. O ruletă arată milimetri, deci tai o aproximare. Alege precizia.',
  mount(host) {
    let d = 2;
    const draw = visual(host, {
      h: 100,
      label: 'lungimea tăiată față de lungimea exactă',
      hint: 'mută precizia',
      controls: [slider('zecimale', 0, 3, d, (v) => ((d = v), draw()))],
      render(bd, info) {
        const cut = lowerRoot(2, d);
        const err = Math.sqrt(2) - cut;
        const X = axis(bd, 1, 1.5, 55, { every: 0.1 });
        axisPoint(bd, X(Math.SQRT2), 55, '√2', 'lbl val em', 14);
        bd.layer('main').appendChild(line(pt(X(cut), 40), pt(X(cut), 70), 'em-line'));
        info.innerHTML = `Tai la <b>${num(cut, 3)} m</b>. Scândura iese mai scurtă cu aproximativ ${num(err * 1000, 1)} mm.`;
      },
    });
  },
};

const drum: LifeScene = {
  title: 'Prin parc sau pe alee?',
  intro: 'Într-un parc pătrat poți merge în diagonală, prin iarbă, sau pe două alei de pe margine. Compară cele două drumuri fără să le măsori.',
  mount(host) {
    let a = 60;
    const draw = visual(host, {
      h: 230,
      label: 'parc pătrat cu drumul pe diagonală și drumul pe margini',
      hint: 'mută latura parcului',
      controls: [slider('latura (m)', 20, 100, a, (v) => ((a = v), draw()), num, 10)],
      render(bd, info) {
        const s = 60 + a * 1.2;
        const x = 200 - s / 2;
        const y = 195;
        square(bd, x, y, s);
        bd.layer('main').append(line(pt(x, y), pt(x + s, y - s), 'em-line'), line(pt(x, y), pt(x + s, y), 'ink-line'), line(pt(x + s, y), pt(x + s, y - s), 'ink-line'));
        bd.layer('labels').append(text(pt(200, y + 20), `${a} m`, 'lbl val small'));
        info.innerHTML = `Prin parc: ${mm(`${a}√2`)} ≈ ${num(a * Math.SQRT2, 1)} m. Pe alei: ${2 * a} m. ${mm(`${a}√2 = √${2 * a * a}`)} și ${mm(`${2 * a} = √${4 * a * a}`)}, deci diagonala e mai scurtă.`;
      },
    });
  },
};

const termometru: LifeScene = {
  title: 'Termometrul',
  intro: 'Cu câte grade diferă două temperaturi afli din modulul diferenței lor, adică din distanța dintre ele pe scara termometrului.',
  mount(host) {
    let a = -6;
    let b = 8;
    const draw = visual(host, {
      h: 120,
      label: 'două temperaturi pe o scară și distanța dintre ele',
      hint: 'mută temperaturile',
      controls: [slider('dimineața', -15, 15, a, (v) => ((a = v), draw())), slider('la prânz', -15, 15, b, (v) => ((b = v), draw()))],
      render(bd, info) {
        const X = axis(bd, -15, 15, 70, { every: 5 });
        if (a !== b) bd.layer('main').appendChild(line(pt(X(a), 70), pt(X(b), 70), 'em-line'));
        axisPoint(bd, X(a), 70, `${a}°`, 'lbl val', 34);
        axisPoint(bd, X(b), 70, `${b}°`, 'lbl val em', 14);
        info.innerHTML = `Diferența: ${mm(`|${a} − ${b < 0 ? `(${b})` : b}|`)} = <b>${Math.abs(a - b) === 1 ? '1 grad' : cuNumar(Math.abs(a - b), 'grade')}</b>.`;
      },
    });
  },
};

const strat: LifeScene = {
  title: 'Un strat pătrat de flori',
  intro: 'Știi câtă suprafață vrei. Latura rezolvă ecuația x² = aria, iar din cele două soluții păstrezi doar lungimea, adică pe cea pozitivă.',
  mount(host) {
    let area = 20;
    const draw = visual(host, {
      h: 220,
      label: 'strat pătrat de flori cu aria aleasă',
      hint: 'mută aria',
      controls: [slider('aria (m²)', 4, 64, area, (v) => ((area = v), draw()))],
      render(bd, info) {
        const side = Math.sqrt(area);
        const w = side * 22;
        const x = 200 - w / 2;
        const y = 110 + w / 2;
        bd.layer('main').appendChild(polygon([pt(x, y), pt(x + w, y), pt(x + w, y - w), pt(x, y - w)], 'trap'));
        const lbl = text(pt(200, 114), `${area} m²`, 'lbl val');
        bd.layer('labels').appendChild(lbl);
        explainable(lbl, 'aria stratului', () => ({ title: 'aria stratului', live: `x² = ${area}`, short: 'Câtă suprafață ocupă stratul. Latura x înmulțită cu ea însăși dă acest număr.' }));
        const exact = Number.isInteger(side) ? `x = ${side} m` : `x = √${area} ≈ ${num(side)} m`;
        info.innerHTML = `${mm(`x² = ${area}`)} are soluțiile ${mm(`±√${area}`)}. Latura: <b>${exact}</b>.`;
      },
    });
  },
};

export const SCENES: Record<string, LifeScene> = {
  'radical-din-patrat-perfect': gresie,
  'numere-irationale': rigla,
  'compararea-numerelor': drum,
  modulul: termometru,
  'ecuatia-x-patrat': strat,
};
