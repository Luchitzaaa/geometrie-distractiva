// Sinus, cosinus, tangentă, cotangentă; rezolvarea triunghiului dreptunghic; triunghiul echilateral, pătratul, hexagonul.
import type { LessonDef, ProofDef, LifeScene } from '../../../core/types';
import { PolyScene } from '../../../core/polyscene';
import { s, line, text, polygon, rightAnglePath, arcPath } from '../../../core/svg';
import { type Pt, pt, lerp, mid, angleDeg } from '../../../core/geometry';
import { num, approx, isExact } from '../../../core/format';
import { g } from '../../../core/glossary';
import { slider, visual, expr } from '../../numere-reale/kit';
import { calc, numQ, ex, choiceQ } from '../../asemanare/kit';
import { B0, C0, cm, rightFig, rtSketch, side, surd, link } from '../kit';

export type Trig = 'sin' | 'cos' | 'tg' | 'ctg';
/** Valorile din tabel, ca [coeficient, radical, numitor]. */
export const TABLE: Record<30 | 45 | 60, Record<Trig, [number, number, number]>> = {
  30: { sin: [1, 1, 2], cos: [1, 3, 2], tg: [1, 3, 3], ctg: [1, 3, 1] },
  45: { sin: [1, 2, 2], cos: [1, 2, 2], tg: [1, 1, 1], ctg: [1, 1, 1] },
  60: { sin: [1, 3, 2], cos: [1, 1, 2], tg: [1, 3, 1], ctg: [1, 3, 3] },
};
export const value = (f: Trig, a: 30 | 45 | 60): string => surd(...TABLE[a][f]);

const tableHtml = `<table class="vtable"><tr><th></th><td>30°</td><td>45°</td><td>60°</td></tr>${(['sin', 'cos', 'tg', 'ctg'] as const)
  .map((f) => `<tr><th>${f}</th>${([30, 45, 60] as const).map((a) => `<td>${value(f, a)}</td>`).join('')}</tr>`)
  .join('')}</table>`;

const ratioProof: ProofDef = {
  intro: 'Arătăm că raportul depinde doar de unghi, nu de mărimea triunghiului.',
  otherLabel: 'cu alt unghi',
  build(variant) {
    const A = pt(40, 230);
    const C = pt(360, 230);
    const B = pt(360, [60, 110, 40][variant % 3]);
    const N = lerp(A, C, 0.55);
    const M = lerp(A, B, 0.55);
    const P = new PolyScene({ A, B, C }, { shape: ['A', 'B', 'C'], label: 'același unghi, triunghiuri de mărimi diferite' });
    P.right('rC', C, A, B, 11).arc('u', A, C, B, 30, 'arc em');
    P.fill('small', [A, M, N], 'fill-piece blue').point('M', M, 'M', C, 16).point('N', N, 'N', B, 16).seg('MN', M, N, 'em-line').right('rN', N, A, M, 11);
    return {
      scene: P.sc,
      steps: [
        { text: 'Triunghiul <i>ABC</i> are unghi drept în <i>C</i> și unghiul ascuțit <i>A</i>.', why: 'Alegem un unghi ascuțit, cel pentru care calculăm rapoartele.', apply: (s2, a) => s2.show(['rC', 'u'], a) },
        { text: 'Ducem <i>MN</i> ∥ <i>BC</i>. Apare un triunghi dreptunghic mai mic, cu același unghi <i>A</i>.', why: 'MN este perpendiculară pe AC, ca și BC.', apply: (s2, a) => s2.show(['small', 'M-dot', 'M-lbl', 'N-dot', 'N-lbl', 'MN', 'rN'], a) },
        { text: `Δ<i>AMN</i> ∼ Δ<i>ABC</i>, deci ${calc('MN/AM = BC/AB')}`, why: 'Teorema fundamentală a asemănării.', apply: () => undefined },
        { text: '<b>Raportul cateta opusă / ipotenuză este același.</b> Îl numim sinusul unghiului <i>A</i>.', why: 'La fel se întâmplă cu celelalte trei rapoarte.', apply: () => undefined },
      ],
    };
  },
};

const ramp: LifeScene = {
  title: 'Cât de abruptă e rampa',
  intro: 'Panta unei rampe se măsoară prin tangenta unghiului: cât urci la fiecare metru înaintat pe orizontală.',
  mount(host) {
    let u = 15;
    const draw = visual(host, {
      h: 220,
      label: 'o rampă și unghiul ei',
      hint: 'schimbă unghiul',
      grid: false,
      controls: [slider('unghiul (grade)', 5, 45, u, (v) => ((u = v), draw()), num, 5)],
      render(bd, info) {
        const L = 260;
        const A = pt(50, 190);
        const C = pt(A.x + L * 0.65, 190);
        const B = pt(C.x, 190 - (C.x - A.x) * Math.tan((u * Math.PI) / 180));
        bd.layer('main').appendChild(polygon([A, B, C], 'trap'));
        bd.layer('marks').append(s('path', { d: rightAnglePath(C, A, B, 10), class: 'mark' }), s('path', { d: arcPath(A, C, B, 34), class: 'arc em' }));
        bd.layer('labels').append(text(pt(A.x + 56, A.y - 6), `${u}°`, 'lbl val em'), text(pt((A.x + C.x) / 2, 208), '4 m', 'lbl val'), text(pt(C.x + 36, (B.y + C.y) / 2 + 4), `${approx(4 * Math.tan((u * Math.PI) / 180))} m`, 'lbl val'));
        const tg = Math.tan((u * Math.PI) / 180);
        info.innerHTML = `tg ${u}° ${isExact(tg) ? '=' : '≈'} ${num(tg)}: la fiecare metru înaintat pe orizontală urci cam atâția metri. Pentru alte unghiuri decât 30°, 45° și 60°, valorile se iau din calculator.`;
      },
    });
  },
};

export const functiiLesson: LessonDef = {
  id: 'functii-trigonometrice',
  title: 'Sinus, cosinus, tangentă, cotangentă',
  short: 'rapoartele catetelor și ipotenuzei',
  kind: 'full',
  scope: 'unghiuri ascuțite',
  statement: `<p>Într-un triunghi dreptunghic, pentru un unghi ascuțit:</p>
    <p>${g('sinus', '<b>sin</b>')} = cateta opusă / ipotenuză,<br>${g('cosinus', '<b>cos</b>')} = cateta alăturată / ipotenuză,<br>${g('tangenta-unghi', '<b>tg</b>')} = cateta opusă / cateta alăturată,<br>${g('cotangenta', '<b>ctg</b>')} = cateta alăturată / cateta opusă.</p>`,
  formula: 'sin B = AC/BC, cos B = AB/BC',
  margin: { statement: 'Întâi hotărăște la ce unghi te uiți.', pitfalls: '„Opusă” se schimbă când schimbi unghiul.' },
  explore: {
    title: 'Schimbă unghiul B',
    intro: 'Trage de <i>A</i> și urmărește cele patru rapoarte pentru unghiul <i>B</i>.',
    mount(host) {
      host.appendChild(
        rightFig({
          height: false,
          angle: true,
          readout: (a) => {
            const opp = cm(a, C0);
            const adj = cm(a, B0);
            return [
              { label: 'sin B', value: num(opp / 10), em: true },
              { label: 'cos B', value: num(adj / 10), em: true },
              { label: 'tg B', value: num(opp / adj) },
              { label: 'ctg B', value: num(adj / opp) },
            ];
          },
          check: (a) => `∢<i>B</i> ≈ ${Math.round(angleDeg(a, B0, C0))}°. Sinusul și cosinusul sunt mereu mai mici decât 1, fiindcă ipotenuza e cea mai lungă.`,
        }).el,
      );
    },
  },
  proof: ratioProof,
  example: {
    problem: '<p>Δ<i>ABC</i>, ∢<i>A</i> = 90°, <i>AB</i> = 8 cm, <i>AC</i> = 6 cm. Află sin <i>B</i>, cos <i>B</i> și tg <i>B</i>.</p>',
    figure: () => rtSketch(8, 6, [side('A', 'B', '8'), side('A', 'C', '6')], false),
    steps: [`Ipotenuza: ${calc('BC² = 64 + 36 = 100, BC = 10 cm')}`, `${calc('sin B = 6/10 = 3/5')} ${calc('cos B = 8/10 = 4/5')}`, `${calc('tg B = 6/8 = 3/4')}`],
    why: ['Sinusul și cosinusul au nevoie de ipotenuză.', 'Pentru unghiul B, cateta opusă este AC.', 'Opusă pe alăturată.'],
    answer: 'Răspuns: <span class="mono">sin B = 3/5, cos B = 4/5, tg B = 3/4</span>.',
  },
  pitfalls: [
    {
      wrong: '∢A = 90°, AB = 8, AC = 6, BC = 10, deci sin B = 8/10.',
      why: 'AB atinge unghiul B, deci este cateta alăturată. La sinus intră cea opusă.',
      right: 'sin B folosește cateta opusă, AC: 6 : 10 = 0,6.',
    },
    {
      wrong: 'AB = 8 și AC = 6, deci tg B = 8/6.',
      why: 'Tangenta este cateta opusă împărțită la cea alăturată, în ordinea aceasta.',
      right: 'tg B este AC împărțit la AB: 6 : 8 = 0,75.',
    },
    {
      wrong: 'sin 60° = 2 · sin 30° = 1.',
      why: 'Dacă dublezi unghiul, raportul nu se dublează.',
      right: 'sin 60° este √3/2, cam 0,87.',
    },
  ],
  exercises: [
    { id: 'rm-t-tg', make: (rng) => { const [a, b] = rng.pick([[3, 4], [5, 12], [8, 15], [7, 24], [20, 21]]); const k = rng.int(2, 8); return ex(numQ(`<p>∢<i>A</i> = 90°, tg <i>B</i> = ${a}/${b} și <i>AB</i> = ${b * k} cm. Cât are <i>AC</i>?</p>`, a * k, `<p>${calc(`AC = ${b * k} · ${a}/${b} = ${a * k} cm`)}</p>`, [[(b * b * k) / a, 'Tangenta este opusă pe alăturată: AC = AB · tg B.']]), 'Care catetă e opusă lui B?', 'tg B = AC/AB.', 'AC = AB · tg B.', { words: `tg B = opusă : alăturată. Cateta opusă lui B este AC.`, life: `O rampă urcă ${a} m la fiecare ${b} m parcurși pe orizontală.`, steps: [`tg B = AC/AB = ${a}/${b}.`, `AC = AB · tg B.`, `AC = ${b * k} · ${a}/${b}.`, `AC = ${a * k} cm.`] }); } },
    { id: 'rm-t-cateta', make: (rng) => { const k = rng.int(2, 12); return ex(numQ(`<p>sin <i>B</i> = 3/5 și ipotenuza <i>BC</i> = ${5 * k} cm. Cât are cateta opusă lui <i>B</i>?</p>`, 3 * k, `<p>${calc(`AC = ${5 * k} · 3/5 = ${3 * k} cm`)}</p>`, [[4 * k, 'Aceasta e cateta alăturată.']]), 'sin B = opusă / ipotenuză.', 'opusă = ipotenuză · sin B.', 'Înmulțește.', { words: `sin B = opusă : ipotenuză. Cateta opusă se află prin înmulțire.`, life: `O scară de jucărie de ${5 * k} cm stă sprijinită de perete. Vârful ei urcă pe perete cât 3/5 din lungimea ei.`, steps: [`sin B = AC/BC = 3/5.`, `AC = BC · sin B.`, `AC = ${5 * k} · 3/5.`, `AC = ${3 * k} cm.`] }); } },
    { id: 'rm-t-cos', make: (rng) => { const k = rng.int(2, 12); return ex(numQ(`<p>cos <i>B</i> = 5/13, iar cateta alăturată lui <i>B</i> are ${5 * k} cm. Cât are ipotenuza?</p>`, 13 * k, `<p>${calc(`BC = ${5 * k} : 5/13 = ${13 * k} cm`)}</p>`, [[12 * k, 'Aceasta e cealaltă catetă.']]), 'cos B = alăturată / ipotenuză.', 'ipotenuză = alăturată : cos B.', 'Împarte la fracție.', { words: `cos B = alăturată : ipotenuză. Ipotenuza se află prin împărțire.`, life: `Distanța de la perete la piciorul unei scări este 5/13 din lungimea scării. Știi distanța și afli lungimea scării.`, steps: [`cos B = AB/BC = 5/13.`, `BC = AB : cos B.`, `BC = ${5 * k} : 5/13 = ${5 * k} · 13/5.`, `BC = ${13 * k} cm.`] }); } },
  ],
  quiz: [
    { id: 'rm-t-q-def', make: () => choiceQ('<p>cos <i>B</i> este raportul dintre:</p>', 'cateta alăturată și ipotenuză', [['cateta opusă și ipotenuză', 'Acela e sinusul.'], ['cateta opusă și cateta alăturată', 'Acelea sunt tangenta și cotangenta.']], 'Cosinus: alăturată pe ipotenuză.') },
    { id: 'rm-t-q-prod', make: () => choiceQ('<p>Pentru un unghi ascuțit, tg · ctg este egal cu:</p>', '1', [['0', 'Sunt rapoarte inverse, nu opuse.'], ['depinde de unghi', 'Produsul unei fracții cu inversa ei e mereu 1.']], 'Sunt rapoarte inverse.') },
    { id: 'rm-t-q-compl', make: (rng) => { const u = rng.int(10, 40); return choiceQ(`<p>sin ${u}° este egal cu:</p>`, `cos ${90 - u}°`, [[`cos ${u}°`, 'Cosinusul aceluiași unghi folosește cealaltă catetă.'], [`sin ${90 - u}°`, 'Unghiul complementar schimbă sinusul în cosinus.']], 'Cateta opusă unui unghi e alăturată complementului lui.'); } },
  ],
  lifeScene: ramp,
  links: { needs: [link('teorema-fundamentala', ': rapoartele nu depind de mărime.', 'asemanare')], next: [link('rezolvarea-triunghiului', ': valorile pentru 30°, 45°, 60° și calcule.')] },
};

const halfProof: ProofDef = {
  intro: 'Valorile pentru 30° și 60° ies dintr-un triunghi echilateral tăiat în două.',
  otherLabel: 'refă demonstrația',
  build() {
    const A = pt(200, 30);
    const B = pt(78, 242);
    const C = pt(322, 242);
    const D = mid(B, C);
    const P = new PolyScene({ A, B, C }, { shape: ['A', 'B', 'C'], label: 'triunghi echilateral împărțit de înălțime' });
    P.seg('AD', A, D, 'em-line').point('D', D, 'D', A, 18).right('rD', D, A, C, 11).fill('half', [A, B, D], 'fill-piece blue');
    P.arc('aB', B, A, C, 30).arc('aA', A, B, D, 38, 'arc em');
    P.label('l', pt(122, 128), 'a', 'lbl val').label('bd', pt(138, 262), 'a/2', 'lbl val').label('ad', pt(228, 160), 'a√3/2', 'lbl val em');
    return {
      scene: P.sc,
      steps: [
        { text: 'Triunghiul echilateral are latura <i>a</i> și unghiurile de 60°.', why: 'Din triunghiul echilateral avem unghiul de 60°, iar înălțimea lui îl înjumătățește și dă unghiul de 30°.', apply: (s2, a) => s2.show(['aB', 'l'], a) },
        { text: 'Înălțimea <i>AD</i> e și mediană și bisectoare: <i>BD</i> = <i>a</i>/2, ∢<i>BAD</i> = 30°.', why: 'Proprietățile triunghiului echilateral.', apply: (s2, a) => s2.show(['AD', 'D-dot', 'D-lbl', 'rD', 'half', 'aA', 'bd'], a) },
        { text: `Pitagora: ${calc('AD² = a² − (a/2)² = 3a²/4')}, deci <i>AD</i> = <i>a</i>√3/2.`, why: 'Triunghiul ABD este dreptunghic în D.', apply: (s2, a) => s2.show(['ad'], a) },
        { text: `<b>sin 30° = ${calc('BD/AB = 1/2')}</b>, iar sin 60° = <i>AD</i>/<i>AB</i> = √3/2.`, why: 'În triunghiul ABD, unghiul din A are 30°, iar cel din B are 60°.', apply: () => undefined },
      ],
    };
  },
};

const tower: LifeScene = {
  title: 'Cât de înalt e blocul',
  intro: 'Stai la 20 m de un bloc și măsori unghiul sub care vezi acoperișul. Model simplificat: terenul e drept, iar măsurătoarea se face de la nivelul solului.',
  mount(host) {
    let u = 45;
    const draw = visual(host, {
      h: 240,
      label: 'un bloc privit sub un unghi',
      hint: 'schimbă unghiul',
      grid: false,
      controls: [slider('unghiul (grade)', 30, 60, u, (v) => ((u = v), draw()), num, 15)],
      render(bd, info) {
        const a = u as 30 | 45 | 60;
        const k = 5.6;
        const ht = 20 * Math.tan((u * Math.PI) / 180);
        const O = pt(80, 204);
        const F = pt(O.x + 20 * k, 204);
        const T = pt(F.x, 204 - ht * k);
        bd.layer('fill').appendChild(polygon([F, pt(F.x + 60, 204), pt(F.x + 60, T.y), T], 'fill-piece blue'));
        bd.layer('main').append(line(pt(30, 204), pt(370, 204), 'ink-line'), line(F, T, 'ink-line'), line(O, T, 'em-line'));
        bd.layer('marks').append(s('path', { d: arcPath(O, F, T, 30), class: 'arc em' }), s('path', { d: rightAnglePath(F, O, T, 9), class: 'mark' }));
        bd.layer('labels').append(text(pt(O.x + 48, 196), `${u}°`, 'lbl val em'), text(pt((O.x + F.x) / 2, 226), '20 m', 'lbl val'), text(pt(F.x + 30, (T.y + 204) / 2), 'h', 'lbl val em'));
        const exact = a === 45 ? '20' : a === 30 ? '20√3/3' : '20√3';
        info.innerHTML = `h = 20 · tg ${u}° = ${exact} m${a === 45 ? '' : ` ≈ ${num(ht)} m`}.`;
      },
    });
  },
};

export const rezolvareLesson: LessonDef = {
  id: 'rezolvarea-triunghiului',
  title: 'Rezolvarea triunghiului dreptunghic',
  short: '30°, 45°, 60°',
  kind: 'full',
  scope: 'triunghi dreptunghic',
  statement: `<p>${g('rezolvarea-triunghiului', 'A rezolva un triunghi dreptunghic')} înseamnă a afla toate laturile și unghiurile când știi o latură și încă un element (altă latură sau un unghi ascuțit).</p>
    ${tableHtml}`,
  margin: { statement: 'Tabelul merită învățat; îl poți reface din demonstrația de mai jos.' },
  explore: {
    title: 'Alege unghiul',
    intro: 'Ipotenuza are 10 cm. Alege unghiul și vezi catetele.',
    mount(host) {
      let u = 30;
      const draw = visual(host, {
        h: 230,
        label: 'triunghi dreptunghic cu ipotenuza fixă',
        hint: 'alege unghiul',
        grid: false,
        controls: [slider('unghiul B (grade)', 30, 60, u, (v) => ((u = v), draw()), num, 15)],
        render(bd, info) {
          const k = 20;
          const a = u as 30 | 45 | 60;
          const rad = (u * Math.PI) / 180;
          const B = pt(60, 205);
          const A = pt(B.x + 10 * Math.cos(rad) * k, B.y);
          const C = pt(A.x, B.y - 10 * Math.sin(rad) * k);
          bd.layer('main').appendChild(polygon([A, B, C], 'trap'));
          bd.layer('marks').append(s('path', { d: rightAnglePath(A, B, C, 10), class: 'mark' }), s('path', { d: arcPath(B, A, C, 32), class: 'arc em' }));
          bd.layer('labels').append(text(pt(B.x + 54, B.y - 6), `${u}°`, 'lbl val em'), text(pt((B.x + C.x) / 2 - 16, (B.y + C.y) / 2 - 8), '10', 'lbl val'), text(pt((A.x + B.x) / 2, 222), surd(10 * TABLE[a].cos[0], TABLE[a].cos[1], TABLE[a].cos[2]), 'lbl val'), text(pt(A.x + 30, (A.y + C.y) / 2), surd(10 * TABLE[a].sin[0], TABLE[a].sin[1], TABLE[a].sin[2]), 'lbl val'));
          info.innerHTML = `sin ${u}° = ${value('sin', a)}, cos ${u}° = ${value('cos', a)}. Catetele sunt ipotenuza înmulțită cu aceste valori.`;
        },
      });
    },
  },
  proof: halfProof,
  example: {
    problem: '<p>Δ<i>ABC</i>, ∢<i>A</i> = 90°, ∢<i>B</i> = 30°, <i>BC</i> = 12 cm. Află celelalte elemente.</p>',
    steps: [`${calc('∢C = 90° − 30° = 60°')}`, `${calc('AC = 12 · sin 30° = 6 cm')}`, `${calc('AB = 12 · cos 30° = 6√3 cm')}`],
    why: ['Unghiurile ascuțite sunt complementare.', 'AC este cateta opusă unghiului B.', 'AB este cateta alăturată unghiului B.'],
    answer: 'Răspuns: <span class="mono">∢C = 60°, AC = 6 cm, AB = 6√3 cm</span>.',
  },
  pitfalls: [
    {
      wrong: '∢A = 90°, ∢B = 30°, BC = 12 cm, deci AC = 12 · √3/2.',
      why: '√3/2 este sinusul lui 60°. Pentru 30° sinusul este 1/2.',
      right: 'AC este jumătate din ipotenuză: 12 : 2 = 6 cm.',
    },
    {
      wrong: 'AC = BC : sin 30° = 24 cm.',
      why: 'Cateta nu poate fi mai lungă decât ipotenuza. Din sin B = AC : BC rezultă o înmulțire.',
      right: 'AC = BC · sin 30°, adică 12 : 2 = 6 cm.',
    },
    {
      wrong: '∢A = 90° și ∢B = 30°, deci ∢C = 180° − 30° = 150°.',
      why: 'Unghiul drept ia și el 90° din cele 180°.',
      right: '∢C = 90° − 30° = 60°.',
    },
  ],
  exercises: [
    { id: 'rm-r-30', make: (rng) => { const c = 2 * rng.int(2, 20); return ex(numQ(`<p>∢<i>A</i> = 90°, ∢<i>B</i> = 30°, <i>BC</i> = ${c} cm. Cât are <i>AC</i>?</p>`, c / 2, `<p>${calc(`AC = ${c} · 1/2 = ${c / 2} cm`)}</p>`, [[2 * c, 'Cateta e mai scurtă decât ipotenuza.']]), 'AC e opusă unghiului B.', 'AC = BC · sin 30°.', 'sin 30° = 1/2.', { words: `Cateta opusă unghiului de 30° e jumătate din ipotenuză. Folosim sin 30° = 1/2.`, life: `O scară care face 30° cu podeaua urcă pe perete cât jumătate din lungimea ei.`, steps: [`AC e opusă lui ∢B = 30°.`, `AC = BC · sin 30°.`, `AC = ${c} · 1/2.`, `AC = ${c / 2} cm.`] }); } },
    { id: 'rm-r-60', make: (rng) => { const c = rng.int(2, 15); return { ...expr(`<p>∢<i>A</i> = 90°, ∢<i>B</i> = 60°, <i>BC</i> = ${2 * c} cm. Cât are <i>AC</i>?</p>`, `${2 * c}·√3/2`, `${c}√3`, `<p>${calc(`AC = ${2 * c} · √3/2 = ${c}√3 cm`)}</p>`, [[`${c}`, 'Aceasta e cateta alăturată (cos 60°).']]), hints: ['AC e opusă unghiului de 60°.', 'AC = BC · sin 60°.', 'sin 60° = √3/2.'], help: { words: `Cateta opusă lui 60° se află cu sin 60° = √3/2.`, life: `O scară care face 60° cu podeaua urcă pe perete cât √3/2 din lungimea ei.`, steps: [`AC e opusă lui ∢B = 60°.`, `AC = BC · sin 60° = ${2 * c} · √3/2.`, `Simplifici cu 2.`, `AC = ${c}√3 cm.`] } }; } },
    { id: 'rm-r-45', make: (rng) => { const c = rng.int(2, 15); return { ...expr(`<p>Triunghi dreptunghic cu un unghi de 45° și ipotenuza ${2 * c} cm. Cât are o catetă?</p>`, `${2 * c}·√2/2`, `${c}√2`, `<p>${calc(`c = ${2 * c} · √2/2 = ${c}√2 cm`)}</p>`, [[`${c}`, 'Înmulțește cu √2/2, nu cu 1/2.']]), hints: ['Catetele sunt egale.', 'cateta = ipotenuza · sin 45°.', 'sin 45° = √2/2.'], help: { words: `Triunghiul are unghiurile de 45°, 45° și 90°. Catetele sunt egale. Folosim sin 45° = √2/2.`, life: `O scară care face 45° cu podeaua urcă pe perete cât √2/2 din lungimea ei.`, steps: [`cateta = ipotenuza · sin 45°.`, `cateta = ${2 * c} · √2/2.`, `Simplifici cu 2.`, `Cateta are ${c}√2 cm.`] } }; } },
  ],
  quiz: [
    { id: 'rm-r-q-val', make: (rng) => { const f = rng.pick(['sin', 'cos', 'tg'] as const); const a = rng.pick([30, 45, 60] as const); const v = value(f, a); const other = f === 'sin' ? 'cos' : f === 'cos' ? 'sin' : 'ctg'; const msg = f === 'tg' ? 'Ai inversat catetele.' : 'Ai încurcat sin cu cos.'; return expr(`<p>Cât este ${f} ${a}°?</p>`, v, v, `<p>${f} ${a}° = ${v}.</p>`, a === 45 ? [] : [[value(other, a), msg]]); } },
    { id: 'rm-r-q-tg', make: () => choiceQ('<p>Pentru ce unghi tangenta este 1?</p>', '45°', [['30°', 'tg 30° = √3/3.'], ['60°', 'tg 60° = √3.']], 'La 45° catetele sunt egale.') },
    { id: 'rm-r-q-unghi', make: (rng) => { const c = rng.int(3, 15); return numQ(`<p>Ipotenuza are ${2 * c} cm și o catetă ${c} cm. Ce unghi se opune acelei catete?</p>`, 30, `<p>Raportul e 1/2, deci unghiul are 30°.</p>`, [[60, 'La 60° raportul opusă/ipotenuză e √3/2.']], '°'); } },
  ],
  lifeScene: tower,
  links: { needs: [link('functii-trigonometrice', ': definițiile.')], next: [link('figuri-regulate', ': aplicații la figuri regulate.')] },
};

const hexPoints = (c: Pt, r: number) => Array.from({ length: 6 }, (_, i) => pt(c.x + r * Math.cos((i * Math.PI) / 3), c.y - r * Math.sin((i * Math.PI) / 3)));

const hexProof: ProofDef = {
  intro: 'Hexagonul regulat se desface în șase triunghiuri echilaterale.',
  otherLabel: 'refă demonstrația',
  build() {
    const O = pt(200, 140);
    const v = hexPoints(O, 110);
    const names = ['A', 'B', 'C', 'D', 'E', 'F'];
    const P = new PolyScene(Object.fromEntries([...names.map((n, i) => [n, v[i]]), ['O', O]]), { shape: names, label: 'hexagonul regulat', center: O });
    P.point('O', O, 'O', pt(O.x + 40, O.y + 22), 17);
    names.forEach((_, i) => P.seg(`r${i}`, O, v[i], 'aux dashed', 'aux'));
    P.fill('t', [O, v[4], v[5]], 'fill-piece blue');
    const M = mid(v[4], v[5]);
    P.seg('ap', O, M, 'em-line').point('M', M, 'M', O, 16).right('rM', M, O, v[5], 10);
    return {
      scene: P.sc,
      steps: [
        { text: 'Unim centrul <i>O</i> cu cele șase vârfuri.', why: 'Toate vârfurile sunt la distanța R de centru.', apply: (s2, a) => s2.show(['O-dot', 'O-lbl', ...names.map((_, i) => `r${i}`)], a) },
        { text: 'Fiecare unghi din <i>O</i> are 360° : 6 = 60°, deci fiecare triunghi este echilateral: latura = <i>R</i>.', why: 'Un triunghi isoscel cu unghiul dintre laturile egale de 60° e echilateral.', apply: (s2, a) => s2.show(['t'], a) },
        { text: `${g('apotema', 'Apotema')} <i>OM</i> este înălțimea unui astfel de triunghi: <i>R</i>√3/2.`, why: 'Înălțimea triunghiului echilateral, din lecția trecută.', apply: (s2, a) => s2.show(['ap', 'M-dot', 'M-lbl', 'rM'], a) },
        { text: `<b>Aria = 6 · ${calc('R²√3/4')} = ${calc('3R²√3/2')}</b>.`, why: 'Șase triunghiuri echilaterale cu latura R.', apply: () => undefined },
      ],
    };
  },
};

const tiles: LifeScene = {
  title: 'Gresie hexagonală',
  intro: 'Alege latura unei plăci hexagonale. Distanța dintre două laturi opuse arată cât loc ocupă placa pe un rând.',
  mount(host) {
    let l = 10;
    const draw = visual(host, {
      h: 220,
      label: 'trei plăci hexagonale alăturate',
      hint: 'mărește placa',
      grid: false,
      controls: [slider('latura plăcii (cm)', 5, 20, l, (v) => ((l = v), draw()), num, 5)],
      render(bd, info) {
        const r = 30 + l * 1.6;
        const w = r * Math.sqrt(3);
        for (let i = -1; i <= 1; i++) {
          const pts = Array.from({ length: 6 }, (_, j) => pt(200 + i * w + r * Math.cos((j * Math.PI) / 3 + Math.PI / 6), 105 - r * Math.sin((j * Math.PI) / 3 + Math.PI / 6)));
          bd.layer('main').appendChild(polygon(pts, i === 0 ? 'trap' : 'ink-line no-fill'));
        }
        bd.layer('main').appendChild(line(pt(200 - w / 2, 105), pt(200 + w / 2, 105), 'em-line'));
        bd.layer('labels').appendChild(text(pt(200, 96), `${l}√3`, 'lbl val em'));
        info.innerHTML = `Distanța dintre laturile opuse: două apoteme = ${l}√3 ≈ <b>${num(l * Math.sqrt(3))} cm</b>.`;
      },
    });
  },
};

export const regulateLesson: LessonDef = {
  id: 'figuri-regulate',
  title: 'Calcule în triunghiul echilateral, pătrat și hexagon',
  short: 'h = a√3/2, d = a√2',
  kind: 'full',
  scope: 'figuri regulate',
  statement: `<p><b>Triunghi echilateral</b> cu latura <i>a</i>: înălțimea <i>a</i>√3/2, aria <i>a</i>²√3/4.</p>
    <p><b>Pătrat</b> cu latura <i>a</i>: diagonala <i>a</i>√2, aria <i>a</i>².</p>
    <p><b>Hexagon regulat</b> cu latura <i>a</i>: raza cercului circumscris (care trece prin toate vârfurile) e <i>a</i>, ${g('apotema', 'apotema')} <i>a</i>√3/2, aria 3<i>a</i>²√3/2.</p>`,
  formula: 'h = a√3/2, d = a√2',
  margin: { statement: 'Toate vin din Pitagora.', pitfalls: 'La arie se ridică latura la pătrat.' },
  explore: {
    title: 'Schimbă latura',
    intro: 'Vezi cum se schimbă înălțimea, diagonala și ariile.',
    mount(host) {
      let l = 6;
      const draw = visual(host, {
        h: 200,
        label: 'triunghi echilateral, pătrat și hexagon cu aceeași latură',
        hint: 'schimbă latura',
        grid: false,
        controls: [slider('latura (cm)', 2, 10, l, (v) => ((l = v), draw()), num, 2)],
        render(bd, info) {
          const u = 24 + l * 4.2;
          const t = [pt(20, 160), pt(20 + u, 160), pt(20 + u / 2, 160 - (u * Math.sqrt(3)) / 2)];
          const q = [pt(130, 160), pt(130 + u, 160), pt(130 + u, 160 - u), pt(130, 160 - u)];
          const c = pt(390 - u, 160 - (u * Math.sqrt(3)) / 2);
          bd.layer('main').append(polygon(t, 'trap'), polygon(q, 'trap'), polygon(hexPoints(c, u), 'trap'));
          bd.layer('main').append(line(t[2], mid(t[0], t[1]), 'em-line'), line(q[0], q[2], 'em-line'), line(c, mid(hexPoints(c, u)[4], hexPoints(c, u)[5]), 'em-line'));
          bd.layer('labels').append(
            text(pt(200, 188), `latura ${l} cm`, 'lbl val'),
            text(pt(20 + u / 2 + 9, 146), 'h', 'lbl val em'),
            text(pt(130 + u / 2 - 9, 160 - u / 2 - 4), 'd', 'lbl val em'),
            text(pt(c.x + 10, c.y + (u * Math.sqrt(3)) / 4 + 4), 'ap', 'lbl val em'),
          );
          const h2 = l / 2;
          const inalt = h2 === 1 ? '√3' : `${h2}√3`;
          info.innerHTML = `Triunghi: h = ${inalt}. Pătrat: d = ${l}√2. Hexagon: apotema = ${inalt}, aria = ${num((3 * l * l) / 2)}√3.`;
        },
      });
    },
  },
  proof: hexProof,
  example: {
    problem: '<p>Un hexagon regulat are latura de 4 cm. Află apotema și aria.</p>',
    steps: [`${calc('apotema = 4√3/2 = 2√3 cm')}`, `Un triunghi: ${calc('4²√3/4 = 4√3')}`, `${calc('aria = 6 · 4√3 = 24√3 cm²')}`],
    why: ['Apotema e înălțimea unui triunghi echilateral.', 'Aria triunghiului echilateral.', 'Sunt șase triunghiuri.'],
    answer: 'Răspuns: <span class="mono">2√3 cm, 24√3 cm²</span>.',
  },
  pitfalls: [
    {
      wrong: 'Triunghiul echilateral cu latura 6 are înălțimea 6 : 2 = 3.',
      why: '3 este jumătatea bazei, o catetă a triunghiului folosit la calcul.',
      right: 'Înălțimea este jumătate din latură înmulțită cu √3, adică 3√3.',
    },
    {
      wrong: 'Pătratul cu latura 5 are diagonala 2 · 5 = 10.',
      why: 'Diagonala este ipotenuza, deci mai scurtă decât două laturi la un loc.',
      right: 'd² = 5² + 5² = 50, deci d = 5√2.',
    },
    {
      wrong: 'Hexagonul regulat cu latura 4 are aria 6 · 4² = 96.',
      why: '4² este aria unui pătrat. Hexagonul e format din șase triunghiuri echilaterale.',
      right: 'Fiecare triunghi echilateral are aria 4² · √3 : 4 = 4√3, deci hexagonul are 6 · 4√3 = 24√3.',
    },
  ],
  exercises: [
    { id: 'rm-f-h', make: (rng) => { const k = rng.int(1, 12); return { ...expr(`<p>Un triunghi echilateral are latura ${2 * k} cm. Cât are înălțimea?</p>`, `${2 * k}·√3/2`, surd(k, 3), `<p>${calc(`h = ${2 * k}√3/2 = ${surd(k, 3)} cm`)}</p>`, [[`${k}`, 'Ai uitat √3. Înmulțește și cu √3.']]), hints: ['h = a√3/2.', `a = ${2 * k}.`, 'Simplifică.'], help: { words: `Înălțimea triunghiului echilateral: h = a√3/2. Latura e ${2 * k} cm.`, life: `Un steag triunghiular cu laturi egale. Înălțimea cade în mijlocul bazei.`, steps: [`h = l · √3/2.`, `h = ${2 * k} · √3/2.`, `Simplifici cu 2.`, `h = ${surd(k, 3)} cm.`] } }; } },
    { id: 'rm-f-aria', make: (rng) => { const k = rng.int(1, 9); return { ...expr(`<p>Aria triunghiului echilateral cu latura ${2 * k} cm:</p>`, `${4 * k * k}·√3/4`, surd(k * k, 3), `<p>${calc(`A = ${4 * k * k}√3/4 = ${surd(k * k, 3)} cm²`)}</p>`, [[surd(4 * k * k, 3), 'Împarte la 4.']]), hints: ['A = a²√3/4.', 'Ridică latura la pătrat.', 'Împarte la 4.'], help: { words: `Aria triunghiului echilateral: A = a²√3/4. Latura e ${2 * k} cm.`, life: `Un steag triunghiular cu laturi egale. Aria depinde doar de latură.`, steps: [`a² = ${2 * k}² = ${4 * k * k}.`, `A = ${4 * k * k} · √3/4.`, `Simplifici cu 4.`, `Aria = ${surd(k * k, 3)} cm².`] } }; } },
    { id: 'rm-f-patrat', make: (rng) => { const k = rng.int(2, 20); return ex(numQ(`<p>Diagonala unui pătrat este ${k}√2 cm. Cât este perimetrul pătratului?</p>`, 4 * k, `<p><i>a</i> = ${k}, perimetrul ${4 * k} cm.</p>`, [[2 * k, 'Pătratul are patru laturi.']]), 'd = a√2.', 'Află latura.', 'Înmulțește cu 4.', { words: `Diagonala pătratului: d = a√2. Din ea afli latura, apoi perimetrul.`, life: `Traversezi un teren pătrat pe diagonală și o măsori. Din ea afli latura, apoi gardul din jur.`, steps: [`d = a√2, deci a√2 = ${k}√2.`, `a = ${k} cm.`, `P = 4 · ${k}.`, `Perimetrul este ${4 * k} cm.`] }); } },
  ],
  quiz: [
    { id: 'rm-f-q-raza', make: (rng) => { const l = rng.int(2, 20); return numQ(`<p>Un hexagon regulat are latura ${l} cm. Raza cercului circumscris:</p>`, l, `<p>Raza este egală cu latura: ${l} cm.</p>`, [[l / 2, 'Raza ajunge de la centru la un vârf.'], [2 * l, 'Acesta e diametrul.']]); } },
    { id: 'rm-f-q-diag', make: (rng) => { const l = rng.int(2, 15); return expr(`<p>Diagonala pătratului cu latura ${l} cm:</p>`, `√(${l}² + ${l}²)`, `${l}√2`, `<p>${calc(`d² = 2 · ${l * l} = ${2 * l * l}, deci d = ${l}√2 cm`)}.</p>`, [[`${2 * l}`, 'Pitagora, nu sumă.']]); } },
    { id: 'rm-f-q-nr', make: () => choiceQ('<p>În câte triunghiuri echilaterale se împarte hexagonul regulat din centru?</p>', '6', [['4', 'Hexagonul are șase laturi.'], ['3', 'Fiecare latură are triunghiul ei, deci sunt 6.']], 'Câte unul pentru fiecare latură: 6.') },
  ],
  lifeScene: tiles,
  links: { needs: [link('rezolvarea-triunghiului', ': triunghiul echilateral tăiat în două.'), link('poligoane-regulate', ': poligoanele înscrise în cerc.', 'cerc')] },
};
