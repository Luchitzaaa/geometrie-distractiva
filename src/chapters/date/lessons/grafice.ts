// Dependențe prin tabele, diagrame și grafice; poligonul frecvențelor.
import { cuNumar } from '../../../core/format';
import type { LessonDef, LifeScene, ProofDef } from '../../../core/types';
import { Scene } from '../../../core/scene';
import { board, type Board } from '../../../core/board';
import { h, rich } from '../../../core/dom';
import { s, line, text } from '../../../core/svg';
import { makeRng } from '../../../core/rng';
import { pt } from '../../../core/geometry';
import { explainable } from '../../../core/explain';
import { g } from '../../../core/glossary';
import { mm, num, calc, number, choice, slider, visual } from '../../numere-reale/kit';

/** „o dată”, „de 3 ori”. */
export const deOri = (n: number): string => (n === 1 ? 'o dată' : `de ${cuNumar(n, 'ori')}`);

/** Cât de des apare fiecare valoare, în ordinea valorilor date. */
export const frequencies = (data: number[], values: number[]): number[] => values.map((v) => data.filter((d) => d === v).length);

/** Desenul unui grafic în primul cadran: axele, valorile de pe ele și punctele (cu sau fără linie). */
export function chartParts(xs: number[], ys: number[], yMax: number, opts: { join?: boolean; bars?: boolean; xName?: string; yName?: string } = {}) {
  const X0 = 46;
  const Y0 = 210;
  const stepX = 320 / xs.length;
  const stepY = 180 / yMax;
  const X = (i: number) => X0 + (i + 0.5) * stepX;
  const Y = (v: number) => Y0 - v * stepY;
  const axes: SVGElement[] = [line(pt(X0, Y0), pt(386, Y0), 'ink-line'), line(pt(X0, Y0), pt(X0, 14), 'ink-line')];
  const labels: SVGElement[] = [text(pt(386, Y0 + 34), opts.xName ?? '', 'lbl small end'), text(pt(X0 + 8, 18), opts.yName ?? '', 'lbl small start')];
  const every = yMax > 12 ? Math.ceil(yMax / 8) : 1;
  // pe graficele mici avem câte o linie la fiecare unitate, chiar dacă numerele sunt scrise mai rar
  const lineStep = yMax <= 16 ? 1 : every;
  for (let v = 0; v <= yMax; v += lineStep) axes.push(line(pt(X0 - 4, Y(v)), pt(386, Y(v)), 'plane-grid'));
  for (let v = 0; v <= yMax; v += every) labels.push(text(pt(X0 - 14, Y(v) + 4), `${v}`, 'lbl val small'));
  xs.forEach((x, i) => labels.push(text(pt(X(i), Y0 + 18), `${x}`, 'lbl val small')));
  const bars = ys.map((v, i) => s('rect', { x: X(i) - stepX * 0.28, y: Y(v), width: stepX * 0.56, height: Y0 - Y(v), class: 'bar' }));
  const dots = ys.map((v, i) => s('circle', { cx: X(i), cy: Y(v), r: 5, class: 'pt' }));
  const segs = ys.slice(1).map((v, i) => line(pt(X(i), Y(ys[i])), pt(X(i + 1), Y(v)), 'em-line'));
  return { axes, labels, bars, dots, segs };
}

export function drawChart(bd: Board, xs: number[], ys: number[], yMax: number, opts: Parameters<typeof chartParts>[3] = {}, name: (i: number) => string = (i) => `${xs[i]}: ${ys[i]}`, tappable = true): void {
  const p = chartParts(xs, ys, yMax, opts);
  bd.layer('aux').append(...p.axes);
  bd.layer('labels').append(...p.labels);
  if (opts?.bars) bd.layer('fill').append(...p.bars);
  if (opts?.join) bd.layer('main').append(...p.segs);
  p.dots.forEach((d, i) => {
    bd.layer('marks').appendChild(d);
    if (!tappable) return;
    d.classList.add('chart-dot');
    explainable(d, `punctul ${name(i)}`, () => ({ title: 'un punct din grafic', live: name(i), short: 'Pe orizontală citești prima mărime, pe verticală pe cea care depinde de ea.' }));
  });
}

export function chartSketch(xs: number[], ys: number[], yMax: number, opts: Parameters<typeof chartParts>[3] = {}): SVGSVGElement {
  const bd = board(400, 262, { label: 'grafic', cls: 'sketch', grid: false });
  // într-o problemă, citirea de pe axe e chiar ce se cere: punctele nu sunt apăsabile
  drawChart(bd, xs, ys, yMax, opts, undefined, false);
  return bd.svg;
}

/** Tabelul de valori, ca HTML. */
export const table = (headX: string, headY: string, xs: (number | string)[], ys: (number | string)[]): string =>
  `<table class="vtable"><tr><th>${headX}</th>${xs.map((v) => `<td>${v}</td>`).join('')}</tr><tr><th>${headY}</th>${ys.map((v) => `<td>${v}</td>`).join('')}</tr></table>`;

function chartProof(intro: string, xs: number[], variants: number[][], join: boolean, words: { x: string; y: string }): ProofDef {
  return {
    title: 'Cum se construiește',
    intro,
    otherLabel: 'cu alte date',
    build(variant) {
      const ys = variants[variant % variants.length];
      const yMax = Math.max(...ys) + 1;
      const sc = new Scene(400, 262, 'grafic construit pas cu pas', false);
      const p = chartParts(xs, ys, yMax, { xName: words.x, yName: words.y });
      p.axes.forEach((el, i) => sc.add(`a${i}`, el, 'aux', true));
      p.labels.forEach((el, i) => sc.add(`l${i}`, el, 'labels', true));
      p.dots.forEach((el, i) => sc.add(`d${i}`, el, 'marks'));
      p.segs.forEach((el, i) => sc.add(`s${i}`, el, 'main'));
      const half = Math.ceil(xs.length / 2);
      const range = (from: number, to: number) => Array.from({ length: to - from }, (_, i) => `d${from + i}`);
      return {
        scene: sc,
        steps: [
          { text: `Pe axa orizontală punem valorile pentru „${words.x}”, pe cea verticală pentru „${words.y}”.`, why: 'Pe orizontală stă mărimea pe care o alegem, pe verticală cea care depinde de ea.', apply: () => undefined },
          { text: `Fiecare coloană din tabel devine un punct. Primele: (${xs[0]}; ${ys[0]}), (${xs[1]}; ${ys[1]}).`, why: 'O coloană este o pereche ordonată, iar o pereche ordonată este un punct în reper.', apply: (s2, an) => s2.show(range(0, half), an) },
          { text: 'Punem și restul punctelor.', why: 'Câte perechi sunt în tabel, atâtea puncte are graficul.', apply: (s2, an) => s2.show(range(half, xs.length), an) },
          {
            text: join ? 'Unim punctele vecine cu segmente: obținem o linie frântă, ușor de citit.' : 'Nu unim punctele: între valorile din tabel nu știm nimic sigur.',
            why: join ? 'Linia ajută ochiul să vadă creșterea și scăderea. Valorile adevărate sunt doar în puncte.' : 'Unirea ar sugera valori pe care nu le-am măsurat.',
            apply: (s2, an) => (join ? s2.show(p.segs.map((_, i) => `s${i}`), an) : undefined),
          },
        ],
      };
    },
  };
}

const walk: LifeScene = {
  title: 'La școală pe jos',
  intro: 'Într-un model simplificat, mergi cu aceeași viteză tot drumul: în fiecare minut parcurgi același număr de metri. Alege viteza și urmărește tabelul și graficul.',
  mount(host) {
    let v = 70;
    const tbl = h('div', { class: 'table-wrap' });
    const draw = visual(host, {
      h: 262,
      grid: false,
      label: 'graficul distanței în funcție de timp',
      hint: 'mută viteza',
      controls: [slider('metri pe minut', 40, 100, v, (x) => ((v = x), draw()), num, 10)],
      render(bd, info) {
        const xs = [0, 2, 4, 6, 8];
        const ys = xs.map((t) => (v * t) / 100);
        drawChart(bd, xs, ys, 8, { join: true, xName: 'minute', yName: 'sute de metri' }, (i) => `${xs[i]} min: ${xs[i] * v} m`);
        tbl.innerHTML = table('minute', 'metri', xs, xs.map((t) => t * v));
        info.innerHTML = `La ${v} m pe minut, în 8 minute ajungi la ${8 * v} m. De două ori mai mult timp înseamnă de două ori mai mulți metri.`;
      },
    });
    host.appendChild(tbl);
  },
};

export const dependenteLesson: LessonDef = {
  id: 'tabele-si-grafice',
  title: 'Dependențe: tabele, diagrame, grafice',
  short: 'aceleași date, trei feluri de a le citi',
  kind: 'full',
  scope: 'două mărimi legate între ele',
  statement: `<p>Când o mărime se schimbă odată cu alta, vorbim de o ${g('dependenta', 'dependență')}: prețul în funcție de cantitate, temperatura în funcție de oră.</p>
    <p>O poți arăta ca <b>tabel</b> (valori exacte), ca <b>diagramă cu bare</b> (comparare rapidă) sau ca ${g('grafic', 'grafic')} de puncte într-un reper (cum se schimbă).</p>`,
  formula: 'tabel ↔ puncte ↔ grafic',
  margin: { statement: 'Citește mereu ce scrie pe axe și în ce unități.', pitfalls: 'Nu citi între puncte dacă nu știi ce se întâmplă acolo.' },
  explore: {
    title: 'Tabelul și graficul merg împreună',
    intro: 'Schimbă prețul unui caiet: tabelul și graficul se actualizează. Apasă pe un punct.',
    mount(host) {
      let p = 3;
      const tbl = h('div', { class: 'table-wrap' });
      const draw = visual(host, {
        h: 262,
        grid: false,
        label: 'graficul prețului în funcție de numărul de caiete',
        hint: 'mută prețul',
        controls: [slider('preț (lei)', 1, 6, p, (v) => ((p = v), draw()))],
        render(bd, info) {
          const xs = [1, 2, 3, 4, 5];
          const ys = xs.map((n) => n * p);
          drawChart(bd, xs, ys, 30, { xName: 'caiete', yName: 'lei' });
          tbl.innerHTML = table('caiete', 'lei', xs, ys);
          info.innerHTML = `Cinci caiete costă ${cuNumar(5 * p, 'lei')}. Punctele stau pe o dreaptă, pentru că fiecare caiet adaugă același preț. Nu le unim: nu cumperi jumătăți de caiet.`;
        },
      });
      host.appendChild(tbl);
    },
  },
  proof: chartProof('De la tabel la grafic.', [1, 2, 3, 4, 5], [[2, 4, 6, 8, 10], [1, 3, 2, 5, 4], [6, 5, 4, 3, 2]], true, { x: 'ora', y: 'valoarea' }),
  example: {
    problem: `<p>Tabelul arată temperatura dintr-o zi. ${table('ora', '°C', [8, 10, 12, 14, 16], [4, 7, 11, 13, 10])} Între ce ore a crescut cel mai mult temperatura?</p>`,
    figure: () => chartSketch([8, 10, 12, 14, 16], [4, 7, 11, 13, 10], 14, { join: true, xName: 'ora', yName: '°C' }),
    steps: [`Diferențe: ${calc('7 − 4 = 3')} ${calc('11 − 7 = 4')} ${calc('13 − 11 = 2')}`, 'Între 14 și 16 temperatura a scăzut.', 'Cea mai mare creștere: 4 grade, între orele 10 și 12.'],
    why: ['Creșterea pe un interval este valoarea de la sfârșit minus cea de la început.', 'O diferență negativă înseamnă scădere.', 'Pe grafic, asta se vede ca segmentul care urcă cel mai abrupt.'],
    answer: 'Răspuns: între orele 10 și 12.',
  },
  pitfalls: [
    { wrong: 'La ora 14 sunt 13 grade, cea mai mare valoare, deci atunci a crescut cel mai mult.', right: 'Între 12 și 14, temperatura a urcat doar de la 11 la 13 grade, adică 2 grade. Între 10 și 12 a urcat 4 grade.', why: 'Creșterea este diferența dintre două valori, nu valoarea însăși.' },
    { wrong: 'Unesc punctele (2; 10) și (3; 15) pentru caiete, deci 2,5 caiete costă 12,5 lei.', right: 'Punctele rămân separate: nu poți cumpăra 2,5 caiete.', why: 'Unești punctele doar când au sens și valorile dintre puncte.' },
  ],
  exercises: [
    { id: 'tab-valoare', make: (rng) => { const k = rng.int(2, 7); const xs = [1, 2, 3, 4, 5]; const ys = xs.map((x) => x * k); const i = rng.int(3, 9); return { ...number(`<p>${table('kg', 'lei', xs, ys)} La același preț pe kilogram, cât costă ${i + 3} kg?</p>`, (i + 3) * k, `<p>Un kilogram costă ${k} lei: ${i + 3} · ${k} = ${cuNumar((i + 3) * k, 'lei')}.</p>`, [[(i + 3) + k, 'Prețul se înmulțește cu cantitatea.']], 'lei'), hints: ['Cât costă un kilogram?', `Un kilogram: ${k} lei.`, 'Înmulțește.'], help: { words: `Prețul crește la fel pentru fiecare kilogram. Află mai întâi prețul unui kilogram.`, life: `La piață, un kilogram costă la fel, oricât cumperi.`, steps: [`Un kilogram costă ${k} lei.`, `Cantitatea cerută: ${i + 3} kg.`, `${i + 3} · ${k}.`, `Costă ${cuNumar((i + 3) * k, 'lei')}.`] } }; } },
    { id: 'tab-diferenta', make: (rng) => { const ys = Array.from({ length: 5 }, () => rng.int(1, 12)); ys[0] = rng.int(1, 7); ys[1] = ys[0] + rng.int(3, 5); const d = Math.max(...ys) - Math.min(...ys); return { ...number('<p>Care este diferența dintre cea mai mare și cea mai mică valoare din grafic?</p>', d, `<p>${Math.max(...ys)} − ${Math.min(...ys)} = ${d}.</p>`, [[Math.max(...ys), 'Ai dat cea mai mare valoare din grafic. Scade și cea mai mică.']]), figure: () => chartSketch([1, 2, 3, 4, 5], ys, 12, { join: true }), hints: ['Găsește punctul cel mai de sus.', 'Apoi pe cel mai de jos.', 'Scade.'], help: { words: `Diferența se află scăzând cea mai mică valoare din cea mai mare.`, life: `Cauți cel mai înalt și cel mai jos punct din grafic și vezi cât de departe sunt pe verticală.`, steps: [`Cea mai mare valoare: ${Math.max(...ys)}.`, `Cea mai mică valoare: ${Math.min(...ys)}.`, `Scazi cea mică din cea mare.`, `${Math.max(...ys)} − ${Math.min(...ys)} = ${d}.`] } }; } },
    { id: 'tab-total', make: (rng) => { const ys = Array.from({ length: 5 }, () => rng.int(1, 9)); const t = ys.reduce((a, b) => a + b, 0); return { ...number(`<p>Diagrama arată câte cărți au citit elevii în cinci luni. Câte cărți în total?</p>`, t, `<p>${ys.join(' + ')} = ${t}.</p>`, [[Math.max(...ys), 'Se adună toate barele.']]), figure: () => chartSketch([1, 2, 3, 4, 5], ys, 10, { bars: true, xName: 'luna' }), hints: ['Citește înălțimea fiecărei bare.', 'Scrie cele cinci valori.', 'Adună-le.'], help: { words: `Totalul se află adunând toate barele din diagramă.`, life: `Numeri câte cărți a citit toată clasa, lună după lună.`, steps: [`Citești înălțimea fiecărei bare.`, `Valorile sunt ${ys.join(', ')}.`, `Le aduni.`, `${ys.join(' + ')} = ${t}.`] } }; } },
  ],
  quiz: [
    { id: 'tab-q-citire', make: (rng) => { const ys = Array.from({ length: 5 }, () => rng.int(1, 9)); const i = rng.int(0, 4); return { ...number(`<p>Ce valoare are graficul în dreptul lui ${i + 1}?</p>`, ys[i], `<p>Punctul de deasupra lui ${i + 1} este la înălțimea ${ys[i]}, deci valoarea este ${ys[i]}.</p>`, [[i + 1, 'Ai citit numărul de pe axa orizontală, nu înălțimea punctului.']]), figure: () => chartSketch([1, 2, 3, 4, 5], ys, 10) }; } },
    { id: 'tab-q-fel', make: () => choice('<p>Care reprezentare îți dă cel mai repede valorile exacte?</p>', 'tabelul', [['graficul', 'Din grafic citești uneori aproximativ.'], ['desenul fără axe', 'Fără axe nu poți citi valori.']], 'În tabel numerele sunt scrise.') },
    { id: 'tab-q-axa', make: () => choice('<p>Pe axa verticală punem de obicei:</p>', 'mărimea care depinde de cealaltă', [['mărimea pe care o alegem noi la început', 'Aceea stă pe orizontală.'], ['numele graficului', 'Pe axe stau valori.']], 'Prețul depinde de cantitate: prețul pe verticală.') },
  ],
  lifeScene: walk,
  links: { needs: [{ chapter: 'date', lesson: 'sistemul-de-axe', why: ': fiecare pereche e un punct.' }], next: [{ chapter: 'date', lesson: 'poligonul-frecventelor', why: ': date numărate.' }] },
};

const NOTES = [6, 7, 8, 9, 10];

const dice: LifeScene = {
  title: 'Aruncă zarul',
  intro: 'Fiecare apăsare simulează 10 aruncări. Urmărește cum arată poligonul după puține aruncări și după multe. Zarul e simulat de aplicație.',
  mount(host) {
    const faces = [1, 2, 3, 4, 5, 6];
    let rng = makeRng(2024);
    let data: number[] = [];
    const draw = visual(host, {
      h: 262,
      grid: false,
      label: 'poligonul frecvențelor pentru aruncările unui zar',
      hint: 'aruncă de mai multe ori',
      controls: [],
      render(bd, info) {
        const f = frequencies(data, faces);
        drawChart(bd, faces, f, Math.max(6, ...f), { join: true, xName: 'fața', yName: 'de câte ori' }, (i) => `fața ${i + 1} a ieșit ${deOri(f[i])}`);
        info.innerHTML = data.length ? `${cuNumar(data.length, 'aruncări')}. Cu cât arunci mai mult, cu atât fețele tind să iasă cam la fel de des.` : 'Încă n-ai aruncat.';
      },
    });
    const row = h('div', { class: 'kind-switch balance-ops', role: 'group', 'aria-label': 'aruncări' });
    const roll = h('button', { type: 'button', class: 'chip' }, 'aruncă de 10 ori');
    roll.addEventListener('click', () => {
      if (data.length < 600) data = [...data, ...Array.from({ length: 10 }, () => rng.int(1, 6))];
      draw();
    });
    const reset = h('button', { type: 'button', class: 'chip' }, 'ia de la capăt');
    reset.addEventListener('click', () => {
      rng = makeRng(2024);
      data = [];
      draw();
    });
    row.append(roll, reset);
    host.appendChild(row);
  },
};

export const poligonLesson: LessonDef = {
  id: 'poligonul-frecventelor',
  title: 'Poligonul frecvențelor',
  short: 'de câte ori apare fiecare valoare',
  kind: 'full',
  scope: 'date numărate',
  statement: `<p>${g('frecventa', 'Frecvența')} unei valori este numărul care arată de câte ori apare ea în date.</p>
    <p>${g('poligon-frecvente', 'Poligonul frecvențelor')} se obține reprezentând punctele (valoare; frecvență) într-un reper și unind punctele vecine cu segmente.</p>
    <p>Suma tuturor frecvențelor este numărul total de date.</p>`,
  formula: 'suma frecvențelor = numărul de date',
  margin: { statement: 'Întâi numără, apoi desenează.', pitfalls: 'Pe verticală stă de câte ori, nu valoarea.' },
  explore: {
    title: 'Adaugă note',
    intro: 'Apasă pe o notă ca să o adaugi în catalog. Poligonul se schimbă pe loc.',
    mount(host) {
      let data = [7, 8, 8, 9, 6, 8, 10, 9, 7];
      const list = rich('p', '', 'mono');
      const draw = visual(host, {
        h: 262,
        grid: false,
        label: 'poligonul frecvențelor pentru note',
        hint: 'adaugă note',
        controls: [],
        render(bd, info) {
          const f = frequencies(data, NOTES);
          drawChart(bd, NOTES, f, Math.max(8, ...f), { join: true, xName: 'nota', yName: 'de câte ori' }, (i) => `nota ${NOTES[i]} apare ${deOri(f[i])}`);
          list.textContent = `note: ${data.join(', ')}`;
          info.innerHTML = `${cuNumar(data.length, 'note')}. Suma frecvențelor: ${mm(`${f.join('+')} = ${data.length}`)}.`;
        },
      });
      const row = h('div', { class: 'kind-switch balance-ops', role: 'group', 'aria-label': 'adaugă o notă' });
      for (const n of NOTES) {
        const b = h('button', { type: 'button', class: 'chip' }, `+ ${n}`);
        b.addEventListener('click', () => {
          if (data.length < 40) data = [...data, n];
          draw();
        });
        row.appendChild(b);
      }
      const reset = h('button', { type: 'button', class: 'chip' }, 'ia de la capăt');
      reset.addEventListener('click', () => {
        data = [7, 8, 8, 9, 6, 8, 10, 9, 7];
        draw();
      });
      row.appendChild(reset);
      host.append(row, list);
    },
  },
  proof: chartProof('Din tabelul de frecvențe construim poligonul.', NOTES, [[2, 4, 6, 3, 1], [1, 2, 5, 6, 3], [3, 5, 4, 2, 2]], true, { x: 'nota', y: 'frecvența' }),
  example: {
    problem: '<p>Notele unei grupe sunt: 8, 9, 7, 8, 10, 8, 9, 7. Alcătuiește tabelul de frecvențe.</p>',
    figure: () => chartSketch([7, 8, 9, 10], [2, 3, 2, 1], 5, { join: true, xName: 'nota', yName: 'frecvența' }),
    steps: ['Numărăm: 7 apare de 2 ori.', '8 apare de 3 ori, 9 de 2 ori, 10 o dată.', `Verificare: ${calc('2 + 3 + 2 + 1 = 8')}`],
    why: ['Parcurgem datele o singură dată pentru fiecare valoare.', 'Fiecare notă intră exact într-o coloană.', 'Suma frecvențelor trebuie să fie numărul de note.'],
    answer: `Răspuns: ${table('nota', 'frecvența', [7, 8, 9, 10], [2, 3, 2, 1])}`,
  },
  pitfalls: [
    { wrong: 'punctul (3; 8) pentru „nota 8 apare de 3 ori”', right: 'punctul (8; 3)', why: 'Valoarea pe orizontală, frecvența pe verticală.' },
    { wrong: 'Nota 7 apare de 2 ori, nota 8 de 3 ori și nota 9 o dată, deci sunt 7 + 8 + 9 = 24 de note.', right: 'Sunt 2 + 3 + 1 = 6 note.', why: 'Numărul notelor este suma frecvențelor, nu suma notelor.' },
  ],
  exercises: [
    { id: 'fr-numar', make: (rng) => { const v = rng.pick(NOTES); const data = Array.from({ length: 12 }, () => rng.pick(NOTES)); data[0] = v; const f = data.filter((d) => d === v).length; return { ...number(`<p>Datele: ${data.join(', ')}. Care este frecvența valorii ${v}?</p>`, f, `<p>Valoarea ${v} apare ${f === 1 ? 'o dată' : `de ${f} ori`}.</p>`, v === f ? [] : [[v, 'Se cere de câte ori apare, nu valoarea.']]), hints: ['Caută fiecare apariție a valorii.', 'Bifează-le pe rând.', 'Numără bifele.'], help: { words: `Frecvența arată de câte ori apare o valoare în șir.`, life: `Numeri de câte ori apare o culoare într-un coș cu bile.`, steps: [`Cauți valoarea ${v} în șir.`, `Bifezi fiecare apariție.`, `Numeri bifele.`, `Frecvența este ${f}.`] } }; } },
    { id: 'fr-total', make: (rng) => { const f = NOTES.map(() => rng.int(1, 8)); const t = f.reduce((a, b) => a + b, 0); return { ...number('<p>Câte note sunt în total, după poligonul din desen?</p>', t, `<p>${f.join(' + ')} = ${t}.</p>`, [[5, 'Sunt cinci valori diferite, dar fiecare poate apărea de mai multe ori.']]), figure: () => chartSketch(NOTES, f, 9, { join: true, xName: 'nota' }), hints: ['Citește frecvența fiecărei note.', 'Sunt cinci numere.', 'Adună-le.'], help: { words: `Totalul notelor e suma frecvențelor. O notă poate apărea de mai multe ori.`, life: `Numeri toți elevii din clasă, grupați pe note.`, steps: [`Citești frecvența fiecărei note: ${f.join(', ')}.`, `Sunt cinci numere.`, `Le aduni.`, `${f.join(' + ')} = ${t}.`] } }; } },
    { id: 'fr-lipsa', make: (rng) => { const f = NOTES.map(() => rng.int(1, 7)); const t = f.reduce((a, b) => a + b, 0); const i = rng.int(0, 4); const shown = f.map((x, j) => (j === i ? '?' : x)); return { ...number(`<p>${table('nota', 'frecvența', NOTES, shown)} Sunt ${cuNumar(t, 'note')} în total. Ce număr lipsește?</p>`, f[i], `<p>${t} − ${t - f[i]} = ${f[i]}.</p>`, [[t - f[i], 'Aceasta este suma celorlalte.']]), hints: ['Suma frecvențelor este totalul.', 'Adună frecvențele cunoscute.', 'Scade suma din total.'], help: { words: `Suma frecvențelor e egală cu totalul. Din ea afli numărul lipsă.`, life: `Știi câți elevi sunt în clasă. Îți lipsește un singur grup.`, steps: [`Suma frecvențelor este ${t}.`, `Frecvențele cunoscute fac ${t - f[i]}.`, `${t} − ${t - f[i]}.`, `Lipsește ${f[i]}.`] } }; } },
  ],
  quiz: [
    { id: 'fr-q-max', make: (rng) => { const f = rng.shuffle([1, 2, 3, 5, 7]); const i = f.indexOf(7); return { ...number('<p>Care notă apare cel mai des?</p>', NOTES[i], `<p>Cel mai înalt punct este deasupra notei ${NOTES[i]}.</p>`, [[7, 'Ai citit înălțimea coloanei. Se cere nota de sub ea.'], [10, 'Ai ales cea mai mare notă, nu pe cea care apare cel mai des.']]), figure: () => chartSketch(NOTES, f, 8, { join: true, xName: 'nota' }) }; } },
    { id: 'fr-q-def', make: () => choice('<p>Frecvența unei valori arată:</p>', 'de câte ori apare ea', [['cât de mare este', 'Mărimea este valoarea însăși.'], ['pe ce poziție stă în listă', 'Poziția nu contează.']], 'Numărăm aparițiile.') },
    { id: 'fr-q-punct', make: (rng) => { const n = rng.pick(NOTES); const k = rng.int(2, 5); return choice(`<p>Nota ${n} apare de ${k} ori. Ce punct punem?</p>`, `(${n}; ${k})`, [[`(${k}; ${n})`, 'Valoarea pe orizontală, frecvența pe verticală.'], [`(${n}; ${n})`, 'Pe verticală stă frecvența.']], 'Punctul (valoare; frecvență).'); } },
  ],
  lifeScene: dice,
  links: { needs: [{ chapter: 'date', lesson: 'tabele-si-grafice', why: ': cum se construiește un grafic.' }, { chapter: 'numere-reale', lesson: 'mediile', why: ': frecvențele sunt ponderile unei medii.' }] },
};
