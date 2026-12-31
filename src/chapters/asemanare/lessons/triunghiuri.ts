// Triunghiuri asemenea: teorema fundamentală și criteriile de asemănare.
import type { LessonDef, ProofDef, LifeScene } from '../../../core/types';
import { dragFig, segOv, dotOv, angleOv } from '../../../core/dragfig';
import { PolyScene } from '../../../core/polyscene';
import { s, line, text, polygon } from '../../../core/svg';
import { type Pt, pt, lerp, dist } from '../../../core/geometry';
import { sketchFig } from '../../../core/sketchfig';
import { approx, num } from '../../../core/format';
import { g } from '../../../core/glossary';
import { slider, visual } from '../../numere-reale/kit';
import { calc, paramOf, dragCut, cutStart, cutSketch, side, numQ, ex, choiceQ, link } from '../kit';

const fundProof: ProofDef = {
  hypothesis: `ΔABC; M ∈ (AB), N ∈ (AC), MN ∥ BC.`,
  conclusion: `ΔAMN ∼ ΔABC, adică AM/AB = AN/AC = MN/BC și unghiurile sunt egale.`,
  academic: [
    {
      title: 'Teorema fundamentală',
      teorema: `O paralelă la o latură a unui triunghi, care taie celelalte două laturi, formează cu ele un triunghi asemenea cu cel dat.`,
      ipoteza: `ΔABC; M ∈ (AB), N ∈ (AC); MN ∥ BC.`,
      concluzie: `ΔAMN ∼ ΔABC.`,
      pasi: [
        `∢A este comun. MN ∥ BC cu secanta AB: ∢AMN ≡ ∢ABC (corespondente). Cu secanta AC: ∢ANM ≡ ∢ACB.`,
        `Thales: AM/MB = AN/NC. Atunci (AM + MB)/AM = (AN + NC)/AN, adică AB/AM = AC/AN, deci AM/AB = AN/AC.`,
        `Fie P ∈ BC cu NP ∥ AB (P ∈ (BC), fiindcă N ∈ (AC)). Thales în ΔABC cu NP ∥ AB: CN/CA = CP/CB. Rezultă AN/AC = 1 − CN/CA = 1 − CP/CB = BP/BC.`,
        `MNPB are MN ∥ BP și NP ∥ MB, deci este paralelogram; MN = BP.`,
        `Din pașii 2–4: AM/AB = AN/AC = BP/BC = MN/BC. Cu unghiurile congruente din pasul 1: ΔAMN ∼ ΔABC. ∎`,
      ],
    },
  ],
  intro: 'Arătăm că triunghiurile AMN și ABC au unghiurile egale și laturile proporționale.',
  otherLabel: 'pe alt desen',
  build(variant) {
    const A = pt([170, 120, 240][variant % 3], 40);
    const B = pt(50, 240);
    const C = pt(350, 240);
    const t = [0.5, 0.6, 0.4][variant % 3];
    const M = lerp(A, B, t);
    const N = lerp(A, C, t);
    const Q = lerp(B, C, t);
    const P = new PolyScene({ A, B, C }, { shape: ['A', 'B', 'C'], label: 'teorema fundamentală a asemănării' });
    P.fill('small', [A, M, N], 'fill-piece blue');
    P.point('M', M, 'M', C, 16).point('N', N, 'N', B, 16).seg('MN', M, N, 'em-line');
    P.arc('aM', M, A, N, 16).arc('aB', B, A, C, 16).arc('aN', N, A, M, 16, 'arc', 2).arc('aC', C, A, B, 16, 'arc', 2);
    P.seg('NP', N, Q, 'aux dashed', 'aux').point('P', Q, 'P', A, 16);
    P.fill('par', [M, N, Q, B], 'fill-piece');
    return {
      scene: P.sc,
      steps: [
        { text: '<i>MN</i> ∥ <i>BC</i>. Unghiul <i>A</i> este comun, ∢<i>AMN</i> = ∢<i>ABC</i> și ∢<i>ANM</i> = ∢<i>ACB</i>.', why: 'Sunt unghiuri corespondente formate de paralele cu o secantă.', apply: (s2, a) => s2.show(['small', 'M-dot', 'M-lbl', 'N-dot', 'N-lbl', 'MN', 'aM', 'aB', 'aN', 'aC'], a) },
        { text: 'Thales: <i>AM</i>/<i>AB</i> = <i>AN</i>/<i>AC</i>.', why: 'Thales dă AM/MB = AN/NC. Din proporții derivate rezultă AM/AB = AN/AC.', apply: () => undefined },
        { text: 'Ducem <i>NP</i> ∥ <i>AB</i>. Thales: <i>BP</i>/<i>BC</i> = <i>AN</i>/<i>AC</i>.', why: 'Acum paralela este la latura AB.', apply: (s2, a) => s2.show(['NP', 'P-dot', 'P-lbl'], a) },
        { text: '<i>MNPB</i> e paralelogram, deci <i>MN</i> = <i>BP</i>.', why: 'Are laturile opuse paralele două câte două.', apply: (s2, a) => s2.show(['par'], a) },
        { text: `Așadar ${calc('AM/AB = AN/AC = MN/BC')} și <b>Δ<i>AMN</i> ∼ Δ<i>ABC</i></b>.`, why: 'Unghiuri egale și laturi proporționale: aceasta e definiția asemănării.', apply: () => undefined },
      ],
    };
  },
};

const shadow: LifeScene = {
  title: 'Înălțimea copacului din umbră',
  intro: 'La aceeași oră, un băț de 1 m și un copac au umbre în același raport ca înălțimile. Model simplificat: pământul e drept, iar razele soarelui sunt paralele.',
  mount(host) {
    let shade = 2;
    const draw = visual(host, {
      h: 240,
      label: 'un băț și un copac cu umbrele lor',
      hint: 'mută umbra bățului',
      grid: false,
      controls: [slider('umbra bățului (m)', 1, 4, shade, (v) => ((shade = v), draw()), num, 0.5)],
      render(bd, info) {
        const tree = 12; // umbra copacului, în metri
        const ht = tree / shade; // înălțimea copacului
        const k = 15;
        const base = 208;
        const tri = (x: number, len: number, h: number, cls: string) => bd.layer('fill').appendChild(polygon([pt(x, base), pt(x, base - h * k), pt(x + len * k, base)], cls));
        tri(30, shade, 1, 'fill-piece blue');
        tri(150, tree, ht, 'fill-piece');
        bd.layer('main').append(line(pt(12, base), pt(388, base), 'ink-line'), line(pt(30, base), pt(30, base - k), 'em-line'), line(pt(150, base), pt(150, base - ht * k), 'em-line'));
        bd.layer('labels').append(text(pt(36, base - k - 8), '1 m', 'lbl val'), text(pt(150, base - ht * k - 8), `${approx(ht)} m`, 'lbl val em'), text(pt(252, base + 16), 'umbra 12 m', 'lbl val small'), text(pt(46, base + 16), `${num(shade)} m`, 'lbl val small'));
        info.innerHTML = `Copacul : 1 m = 12 : ${num(shade)}, deci copacul are <b>${approx(ht)} m</b>.`;
      },
    });
  },
};

export const fundamentalaLesson: LessonDef = {
  id: 'teorema-fundamentala',
  title: 'Triunghiuri asemenea. Teorema fundamentală',
  short: 'MN ∥ BC ⇒ ΔAMN ∼ ΔABC',
  kind: 'full',
  scope: 'paralelă la o latură',
  statement: `<p>Două triunghiuri sunt ${g('triunghiuri-asemenea', 'asemenea')} dacă au unghiurile egale două câte două și laturile omoloage proporționale. Laturile omoloage sunt cele din fața unghiurilor egale. Valoarea comună a rapoartelor e ${g('raport-asemanare', 'raportul de asemănare')}.</p>
    <p><b>Teorema fundamentală:</b> o paralelă la o latură formează, cu celelalte două, un triunghi asemenea cu cel dat.</p>`,
  formula: 'ΔAMN ∼ ΔABC: AM/AB = AN/AC = MN/BC',
  margin: { statement: 'Scrie vârfurile în ordinea în care își corespund. Teorema rămâne adevărată și dacă paralela taie prelungirile laturilor (acest caz nu e cerut).', pitfalls: 'MN se compară cu BC, iar AM cu tot AB.' },
  explore: {
    title: 'Trei rapoarte, o singură valoare',
    intro: 'Trage de <i>M</i> sau de vârfuri și urmărește rapoartele și unghiurile.',
    mount(host) {
      host.appendChild(
        dragFig({
          start: cutStart(0.5),
          movable: ['A', 'B', 'C', 'M'],
          noLabel: ['M', 'N'],
          drag: dragCut(true),
          shape: ['A', 'B', 'C'],
          overlays: [segOv((p) => [p.M, p.N], 'em-line'), dotOv((p) => p.M, 'M', pt(-16, -6)), dotOv((p) => p.N, 'N', pt(16, -6)), angleOv('B', 'A', 'C'), angleOv('M', 'A', 'N')],
          readout: (p: Record<string, Pt>) => [
            { label: 'AM / AB', value: num(paramOf(p.A, p.B, p.M)), em: true },
            { label: 'AN / AC', value: num(paramOf(p.A, p.C, p.N)), em: true },
            { label: 'MN / BC', value: num(dist(p.M, p.N) / dist(p.B, p.C)), em: true },
          ],
          check: () => 'Triunghiul mic are aceeași formă ca triunghiul mare.',
        }).el,
      );
    },
  },
  proof: fundProof,
  example: {
    problem: '<p><i>MN</i> ∥ <i>BC</i>, <i>AM</i> = 6 cm, <i>AB</i> = 10 cm, <i>BC</i> = 15 cm. Află <i>MN</i>.</p>',
    figure: () => cutSketch([side('A', 'M', '6'), side('M', 'N', '?', true), side('B', 'C', '15')], 0.6),
    steps: ['Δ<i>AMN</i> ∼ Δ<i>ABC</i>.', `${calc('AM/AB = MN/BC, adică 6/10 = MN/15')}`, `${calc('MN = 6 · 15 : 10 = 9 cm')}`],
    why: ['Teorema fundamentală: MN este paralelă cu BC.', 'Laturile omoloage sunt proporționale.', 'Înmulțim în cruce.'],
    answer: 'Răspuns: <span class="mono">MN = 9 cm</span>.',
  },
  pitfalls: [
    {
      wrong: 'MN ∥ BC, AM = 6, MB = 4, BC = 15, deci MN = 15 · 6 : 4 = 22,5.',
      why: 'MB nu este latură a niciunuia dintre cele două triunghiuri. Latura omoloagă lui AM este AB.',
      right: 'AB = 6 + 4 = 10, deci MN = 15 · 6 : 10 = 9.',
    },
    {
      wrong: 'Cu MN ∥ BC scriu ΔAMN ∼ ΔACB.',
      why: 'Ordinea vârfurilor arată ce corespunde cu ce. În ΔAMN ∼ ΔACB, lui M i-ar corespunde C, dar M stă pe AB, deci îi corespunde B.',
      right: 'ΔAMN ∼ ΔABC: M corespunde lui B, iar N lui C.',
    },
  ],
  exercises: [
    { id: 'tf-mn', make: (rng) => { const m = rng.int(2, 5); const t = m + rng.int(1, 5); const u = rng.int(1, 4); let w = rng.int(2, 5); if (w === u) w = u === 4 ? 2 : u + 1; return ex(numQ(`<p><i>MN</i> ∥ <i>BC</i>, <i>AM</i> = ${m * u} cm, <i>AB</i> = ${t * u} cm, <i>BC</i> = ${t * w} cm. Cât are <i>MN</i>?</p>`, m * w, `<p>${calc(`MN = ${t * w} · ${m * u} : ${t * u} = ${m * w} cm`)}</p>`, [[t * w - (t - m) * u, 'Nu scădea o lungime din BC: înmulțește BC cu raportul AM/AB.']], 'cm', () => cutSketch([side('A', 'M', m * u), side('M', 'N', '?', true), side('B', 'C', t * w)], m / t)), 'Triunghiurile AMN și ABC sunt asemenea.', 'AM/AB = MN/BC.', `${m * u}/${t * u} = MN/${t * w}. Înmulțește în cruce.`, { words: `Triunghiul AMN e asemenea cu ABC. Laturile lor sunt în același raport.`, life: `Aceeași imagine într-o poză mare și într-una mică. Toate laturile se micșorează la fel.`, steps: [`AM/AB = MN/BC.`, `${m * u}/${t * u} = MN/${t * w}.`, `MN = ${t * w} · ${m * u} : ${t * u}.`, `MN = ${m * w} cm.`] }); } },
    { id: 'tf-mb', make: (rng) => { const m = rng.int(2, 5); const n = rng.int(1, 5); const u = rng.int(1, 4); let w = rng.int(2, 5); if (w === u) w = u === 4 ? 2 : u + 1; return ex(numQ(`<p>În triunghiul <i>ABC</i>, <i>M</i> ∈ (<i>AB</i>) și <i>N</i> ∈ (<i>AC</i>). <i>MN</i> ∥ <i>BC</i>, <i>AM</i> = ${m * u} cm, <i>MB</i> = ${n * u} cm, <i>MN</i> = ${m * w} cm. Cât are <i>BC</i>?</p>`, (m + n) * w, `<p><i>AB</i> = ${(m + n) * u} cm, iar <i>BC</i> = ${(m + n) * w} cm.</p>`, [[n * w, 'Ai folosit MB. În raportul de asemănare intră AB.']]), 'Află întâi AB.', 'AM/AB = MN/BC.', 'Înmulțește în cruce.', { words: `Raportul de asemănare folosește AB, nu MB. Aflăm întâi AB.`, life: `Aceeași imagine într-o poză mare și într-una mică. Folosești latura întreagă.`, steps: [`AB = AM + MB = ${m * u} + ${n * u} = ${(m + n) * u} cm.`, `AM/AB = MN/BC.`, `BC = ${(m + n) * u} · ${m * w} : ${m * u}.`, `BC = ${(m + n) * w} cm.`] }); } },
    { id: 'tf-perimetru', make: (rng) => { const k = rng.int(2, 5); const p = rng.int(4, 15); return ex(numQ(`<p>Δ<i>AMN</i> ∼ Δ<i>ABC</i> cu raportul <i>AM</i>/<i>AB</i> = 1/${k}. Perimetrul lui <i>ABC</i> este ${k * p} cm. Cât este perimetrul lui <i>AMN</i>?</p>`, p, `<p>Fiecare latură se împarte la ${k}, deci și suma lor: ${p} cm.</p>`, [[k * k * p, 'Triunghiul mic are perimetrul mai mic.']]), 'Toate laturile sunt în același raport.', 'Și perimetrele sunt în acel raport.', `Împarte la ${k}.`, { words: `Laturile sunt în raportul 1/${k}. Deci și perimetrele.`, life: `Poza mică are laturile de ${k} ori mai mici. Rama ei e de ${k} ori mai scurtă.`, steps: [`Fiecare latură se împarte la ${k}.`, `Și suma laturilor se împarte la ${k}.`, `${k * p} : ${k}.`, `Perimetrul lui AMN este ${p} cm.`] }); } },
  ],
  quiz: [
    { id: 'tf-q-def', make: () => choiceQ('<p>Triunghiurile asemenea au:</p>', 'unghiuri egale și laturi proporționale', [['laturi egale', 'Acelea sunt congruente.'], ['aceeași arie, chiar dacă au forme diferite', 'Pot avea arii diferite.']], 'Au aceeași formă, dar pot avea mărimi diferite.') },
    { id: 'tf-q-raport', make: (rng) => { const k = rng.int(2, 6); const a = rng.int(2, 9); return numQ(`<p>Δ<i>ABC</i> ∼ Δ<i>DEF</i>, <i>AB</i> = ${a} cm, <i>DE</i> = ${k * a} cm. De câte ori e mai mare <i>EF</i> decât <i>BC</i>?</p>`, k, `<p>${calc(`DE/AB = ${k}`)}</p>`, [[a, 'Se cere raportul, nu lungimea.']], ''); } },
    { id: 'tf-q-cong', make: () => choiceQ('<p>Dacă raportul de asemănare este 1, triunghiurile sunt:</p>', 'congruente', [['isoscele', 'Forma lor poate fi oricare.'], ['dreptunghice', 'Nu rezultă un unghi drept.']], 'Laturile omoloage sunt egale.') },
  ],
  lifeScene: shadow,
  links: { needs: [link('teorema-lui-thales', ': demonstrația o folosește de două ori.')], next: [link('criterii-de-asemanare', ': asemănare fără paralelă.')] },
};

const critProof: ProofDef = {
  hypothesis: `ΔABC, ΔDEF; ∢A = ∢D, ∢B = ∢E.`,
  conclusion: `ΔDEF ∼ ΔABC (criteriul UU).`,
  academic: [
    {
      title: 'Criteriul UU',
      teorema: `Dacă două triunghiuri au două unghiuri ale unuia egale cu două unghiuri ale celuilalt, ele sunt asemenea.`,
      ipoteza: `ΔABC, ΔDEF; ∢A ≡ ∢D, ∢B ≡ ∢E.`,
      concluzie: `ΔDEF ∼ ΔABC.`,
      pasi: [
        `Cazul DE < AB. Fie M ∈ (AB) cu AM = DE și N ∈ (AC) cu MN ∥ BC.`,
        `Teorema fundamentală: ΔAMN ∼ ΔABC.`,
        `În ΔAMN și ΔDEF: AM = DE, ∢A ≡ ∢D, ∢AMN ≡ ∢ABC ≡ ∢E (corespondente, MN ∥ BC). Rezultă ΔAMN ≡ ΔDEF (U.L.U.).`,
        `Congruența păstrează unghiurile și laturile: ΔDEF ∼ ΔABC, cu același raport ca ΔAMN față de ΔABC.`,
        `Cazul DE > AB: aplicăm pașii 1–4 cu rolurile inversate; ΔABC ∼ ΔDEF, deci și ΔDEF ∼ ΔABC (raportul e inversul). Cazul DE = AB: ΔABC ≡ ΔDEF (U.L.U.), deci asemenea cu raportul 1. ∎`,
      ],
    },
  ],
  intro: 'Demonstrăm criteriul unghi-unghi: așezăm triunghiul mic peste cel mare.',
  otherLabel: 'pe alt desen',
  build(variant) {
    const t = [0.55, 0.65, 0.45][variant % 3];
    const A = pt([110, 140, 90][variant % 3], 40);
    const B = pt(20, 230);
    const C = pt(210, 230);
    const M = lerp(A, B, t);
    const N = lerp(A, C, t);
    const D = pt(A.x + 170, A.y + 40);
    const E = pt(D.x + (B.x - A.x) * t, D.y + (B.y - A.y) * t);
    const F = pt(D.x + (C.x - A.x) * t, D.y + (C.y - A.y) * t);
    const P = new PolyScene({ A, B, C }, { shape: ['A', 'B', 'C'], label: 'criteriul unghi-unghi' });
    P.poly('def', [D, E, F]).point('D', D, 'D', E, 14).point('E', E, 'E', D, 14).point('F', F, 'F', D, 14);
    P.arc('aA', A, B, C, 18).arc('aD', D, E, F, 18).arc('aB', B, A, C, 18, 'arc', 2).arc('aE', E, D, F, 14, 'arc', 2);
    P.point('M', M, 'M', C, 16).point('N', N, 'N', B, 16).seg('MN', M, N, 'em-line');
    P.fill('t', [A, M, N], 'fill-piece blue');
    return {
      scene: P.sc,
      steps: [
        { text: 'Știm: ∢<i>A</i> = ∢<i>D</i> și ∢<i>B</i> = ∢<i>E</i>. Presupunem întâi că <i>DE</i> &lt; <i>AB</i>; celelalte cazuri le tratăm la sfârșit.', why: 'Notăm datele, ca să știm ce putem folosi.', apply: (s2, a) => s2.show(['def', 'D-dot', 'D-lbl', 'E-dot', 'E-lbl', 'F-dot', 'F-lbl', 'aA', 'aD', 'aB', 'aE'], a) },
        { text: 'Luăm <i>M</i> pe <i>AB</i> cu <i>AM</i> = <i>DE</i> și ducem <i>MN</i> ∥ <i>BC</i>.', why: 'Așa construim în triunghiul mare un triunghi despre care știm că e asemenea cu el.', apply: (s2, a) => s2.show(['M-dot', 'M-lbl', 'N-dot', 'N-lbl', 'MN'], a) },
        { text: 'Δ<i>AMN</i> ∼ Δ<i>ABC</i>.', why: 'Teorema fundamentală a asemănării.', apply: (s2, a) => s2.show(['t'], a) },
        { text: 'Δ<i>AMN</i> ≡ Δ<i>DEF</i> (cazul ULU).', why: '∢A = ∢D, AM = DE și ∢AMN = ∢B = ∢E, ca unghiuri corespondente.', apply: () => undefined },
        { text: '<b>Deci Δ<i>DEF</i> ∼ Δ<i>ABC</i>.</b>', why: 'Un triunghi congruent cu unul asemenea cu ABC este și el asemenea cu ABC.', apply: () => undefined },
        { text: 'Dacă <i>DE</i> &gt; <i>AB</i>, schimbi rolul triunghiurilor, iar raportul de asemănare devine inversul. Dacă <i>DE</i> = <i>AB</i>, triunghiurile sunt congruente (cazul ULU), deci asemenea, cu raportul 1.', why: 'Cazurile rămase se reduc la cel demonstrat.', apply: () => undefined },
      ],
    };
  },
};

const roofs: LifeScene = {
  title: 'Două acoperișuri',
  intro: 'Primul acoperiș are la bază unghiuri de 40° și 60°. Al doilea este mai mic. Alege-i unghiurile și vezi când au aceeași formă.',
  mount(host) {
    let left = 50;
    let right = 50;
    const draw = visual(host, {
      h: 200,
      label: 'două acoperișuri văzute din față',
      hint: 'schimbă unghiurile',
      grid: false,
      controls: [slider('unghiul din stânga', 30, 70, left, (v) => ((left = v), draw()), num, 10), slider('unghiul din dreapta', 30, 70, right, (v) => ((right = v), draw()), num, 10)],
      render(bd, info) {
        const roof = (x: number, w: number, a: number, b: number, cls: string) => {
          const ta = Math.tan((a * Math.PI) / 180);
          const tb = Math.tan((b * Math.PI) / 180);
          const d = (w * tb) / (ta + tb);
          bd.layer('main').appendChild(polygon([pt(x, 160), pt(x + d, 160 - d * ta), pt(x + w, 160)], cls));
          bd.layer('labels').append(text(pt(x + 12, 180), `${a}°`, 'lbl val small'), text(pt(x + w - 12, 180), `${b}°`, 'lbl val small'));
        };
        roof(20, 190, 40, 60, 'trap');
        roof(250, 100, left, right, 'ink-line no-fill');
        const same = (left === 40 && right === 60) || (left === 60 && right === 40);
        info.innerHTML = same ? '<b>Aceleași două unghiuri: acoperișurile sunt asemenea (UU).</b>' + (left === 60 ? ' Al doilea e întors în oglindă.' : '') : 'Unghiurile nu se potrivesc: forme diferite.';
      },
    });
  },
};

export const criteriiLesson: LessonDef = {
  id: 'criterii-de-asemanare',
  title: 'Criteriile de asemănare',
  short: 'UU, LUL, LLL',
  kind: 'full',
  scope: 'orice două triunghiuri',
  statement: `<p>Ca să arăți că două triunghiuri sunt asemenea, ajunge unul dintre ${g('criteriu-asemanare', 'criteriile de asemănare')}:</p>
    <p><b>UU:</b> două unghiuri ale unui triunghi egale cu două unghiuri ale celuilalt.<br><b>LUL:</b> două laturi proporționale și unghiul dintre ele egal.<br><b>LLL:</b> toate cele trei laturi proporționale.</p>
    <p>Mai jos demonstrăm criteriul UU. LUL și LLL sunt doar enunțate, fără demonstrație.</p>`,
  formula: 'UU · LUL · LLL',
  margin: { statement: 'La UU nu ai nevoie de nicio lungime.', pitfalls: 'La LUL, unghiul e între cele două laturi.' },
  explore: {
    title: 'Același desen la altă scară',
    intro: 'Al doilea triunghi are laturile înmulțite cu același număr. Compară unghiurile și rapoartele.',
    mount(host) {
      let k = 1.5;
      const draw = visual(host, {
        h: 240,
        label: 'două triunghiuri asemenea',
        hint: 'schimbă raportul',
        grid: false,
        controls: [slider('raportul de asemănare', 0.5, 2, k, (v) => ((k = v), draw()), num, 0.25)],
        render(bd, info) {
          // laturile primului triunghi: 4, 5, 6 (BC, CA, AB), în unități de 18
          const u = 18;
          const tri = (x: number, f: number) => {
            const B = pt(x, 210);
            const C = pt(x + 4 * u * f, 210);
            const ax = (36 + 16 - 25) / 8;
            const A = pt(x + ax * u * f, 210 - Math.sqrt(36 - ax * ax) * u * f);
            bd.layer('main').appendChild(polygon([A, B, C], 'trap'));
            return { A, B, C };
          };
          const a = tri(24, 1);
          const b = tri(180, k);
          const lbl = (p: Pt, t: string) => bd.layer('labels').appendChild(text(p, t, 'lbl val small'));
          for (const [t, f] of [[a, 1], [b, k]] as const) {
            lbl(pt((t.B.x + t.C.x) / 2, 228), num(4 * f));
            lbl(pt((t.A.x + t.B.x) / 2 - 12, (t.A.y + t.B.y) / 2), num(6 * f));
            lbl(pt((t.A.x + t.C.x) / 2 + 17, (t.A.y + t.C.y) / 2), num(5 * f));
          }
          bd.layer('marks').append(s('circle', { cx: a.A.x, cy: a.A.y, r: 3, class: 'pt' }), s('circle', { cx: b.A.x, cy: b.A.y, r: 3, class: 'pt' }));
          info.innerHTML = `${num(4 * k)} : 4 = ${num(5 * k)} : 5 = ${num(6 * k)} : 6 = <b>${num(k)}</b>. Unghiurile rămân aceleași (LLL).`;
        },
      });
    },
  },
  proof: critProof,
  example: {
    problem: '<p>Triunghiul <i>ABC</i> are laturile 4, 6, 8 cm, iar triunghiul <i>DEF</i> are laturile 6, 9, 12 cm. Sunt asemenea?</p>',
    steps: [`Așezăm laturile crescător și facem rapoartele: ${calc('6/4 = 3/2')} ${calc('9/6 = 3/2')} ${calc('12/8 = 3/2')}`, 'Toate cele trei rapoarte sunt egale.', 'Triunghiurile sunt asemenea (LLL).'],
    why: ['Cea mai mică latură se compară cu cea mai mică.', 'Raportul de asemănare este 3/2.', 'Criteriul latură-latură-latură.'],
    answer: 'Răspuns: da, cu raportul de asemănare 3/2.',
  },
  pitfalls: [
    {
      wrong: 'AB = 4, AC = 6, DE = 8, DF = 12 și ∢B = ∢E, deci triunghiurile sunt asemenea.',
      why: 'La LUL unghiul egal e între cele două laturi. ∢B nu e între AB și AC.',
      right: 'Ar ajunge ∢A = ∢D: 8 : 4 = 12 : 6 = 2, cu unghiul dintre laturi egal.',
    },
    {
      wrong: 'Laturile 3, 4, 5 și 5, 6, 7 diferă cu câte 2, deci triunghiurile sunt asemenea.',
      why: 'Asemănarea cere înmulțire cu același număr, nu adunare.',
      right: '5 : 3, 6 : 4 și 7 : 5 sunt diferite. Asemenea cu 3, 4, 5 este, de exemplu, 6, 8, 10.',
    },
    {
      wrong: 'Un triunghi cu 50° și 60° nu poate fi asemenea cu unul cu 60° și 70°.',
      why: 'Mai întâi calculezi al treilea unghi.',
      right: 'Primul triunghi: 180° − 50° − 60° = 70°. Al doilea: 180° − 60° − 70° = 50°. Ambele au unghiurile de 50°, 60° și 70°: UU.',
    },
  ],
  exercises: [
    { id: 'cr-lll', make: (rng) => { const k = rng.int(2, 5); const a = rng.int(3, 6); const b = a + 1; const c = a + 2; return ex(numQ(`<p>Triunghiuri asemenea: unul cu laturile ${a}, ${b}, ${c} cm, celălalt cu cea mai mică latură ${k * a} cm. Cât are cea mai mare latură a lui?</p>`, k * c, `<p>Raportul este ${k}: ${k} · ${c} = ${k * c} cm.</p>`, [[c + (k - 1) * a, 'Laturile se înmulțesc cu același număr.']]), 'Află raportul din laturile mici.', `Raportul este ${k}.`, 'Înmulțește latura mare.', { words: `Dacă triunghiurile sunt asemenea, laturile se înmulțesc cu același număr.`, life: `O poză mărită de ${k} ori. Fiecare latură e de ${k} ori mai lungă.`, steps: [`Cea mai mică latură: ${a} → ${k * a}. Raportul e ${k}.`, `Cea mai mare latură a triunghiului mic: ${c} cm.`, `${k} · ${c}.`, `Cea mai mare latură a celui de-al doilea triunghi are ${k * c} cm.`] }); } },
    { id: 'cr-uu', make: (rng) => { const a = rng.int(35, 80); const b = rng.int(30, 70); return ex(numQ(`<p>Δ<i>ABC</i> ∼ Δ<i>DEF</i>. ∢<i>A</i> = ${a}° și ∢<i>B</i> = ${b}°. Cât are ∢<i>F</i>?</p>`, 180 - a - b, `<p>∢<i>F</i> = ∢<i>C</i> = 180° − ${a}° − ${b}° = ${180 - a - b}°.</p>`, [[a, 'F îi corespunde lui C, nu lui A.'], [a + b, 'Suma celor trei unghiuri e 180°.']], '°'), 'F corespunde lui C.', 'Suma unghiurilor e 180°.', 'Scade din 180°.', { words: `Triunghiurile asemenea au unghiurile egale. ∢F corespunde lui ∢C.`, life: `Două poze cu aceeași formă. Colțurile sunt la fel, doar mărimea se schimbă.`, steps: [`Suma unghiurilor lui ABC e 180°.`, `∢C = 180° − ${a}° − ${b}°.`, `∢F = ∢C.`, `∢F = ${180 - a - b}°.`] }); } },
    { id: 'cr-lul', make: (rng) => { const k = rng.int(2, 4); const x = rng.int(3, 8); const y = rng.int(3, 8); const z = rng.int(Math.max(2, Math.abs(x - y) + 1), x + y - 1); return ex(numQ(`<p>∢<i>A</i> = ∢<i>D</i>, <i>AB</i> = ${x}, <i>AC</i> = ${y}, <i>DE</i> = ${k * x}, <i>DF</i> = ${k * y} (cm). Dacă <i>BC</i> = ${z} cm, cât are <i>EF</i>?</p>`, k * z, `<p>LUL: raportul este ${k}, deci <i>EF</i> = ${k * z} cm.</p>`, [[z + (k - 1) * x, 'Se înmulțește cu raportul.']]), 'Compară laturile care mărginesc unghiurile egale.', 'Triunghiurile sunt asemenea (LUL).', 'Folosește același raport pentru a treia latură.', { words: `Triunghiurile cu două laturi proporționale și unghiul dintre ele egal sunt asemenea.`, life: `Două poze cu aceeași formă. Dacă două laturi se măresc la fel și unghiul dintre ele rămâne același, se mărește la fel și a treia.`, steps: [`Raportul laturilor: DE/AB = ${k * x}/${x} = ${k}.`, `Triunghiurile sunt asemenea (LUL).`, `EF = ${k} · BC = ${k} · ${z}.`, `EF = ${k * z} cm.`] }); } },
  ],
  quiz: [
    { id: 'cr-q-uu', make: (rng) => { const a = rng.int(40, 70); const b = rng.int(30, 60); return choiceQ(`<p>Un triunghi are unghiurile ${a}° și ${b}°, altul ${b}° și ${180 - a - b}°. Sunt asemenea?</p>`, 'da, UU', [['nu', 'Al treilea unghi al celui de-al doilea este ' + a + '°.'], ['nu se poate ști fără laturi', 'La UU nu ai nevoie de laturi.']], 'Au aceleași trei unghiuri.'); } },
    { id: 'cr-q-ech', make: () => choiceQ('<p>Oricare două triunghiuri echilaterale sunt:</p>', 'asemenea', [['congruente', 'Pot avea laturi diferite.'], ['nici una, nici alta', 'Au toate unghiurile de 60°.']], 'Toate unghiurile au 60°.') },
    {
      id: 'cr-q-lul',
      make: (rng) => {
        const x = rng.int(2, 6);
        const y = x + rng.int(1, 4);
        const k = rng.pick([2, 3]);
        const a = rng.pick([40, 50, 60, 70]);
        return choiceQ(`<p>Δ<i>ABC</i> are <i>AB</i> = ${x} cm, <i>AC</i> = ${y} cm și ∢<i>A</i> = ${a}°. Δ<i>DEF</i> are <i>DE</i> = ${k * x} cm, <i>DF</i> = ${k * y} cm și ∢<i>D</i> = ${a}°. Sunt asemenea?</p>`, 'da, LUL', [['nu, laturile nu sunt egale', 'Asemenea nu înseamnă congruente: laturile pot diferi, dar sunt proporționale.'], ['nu se poate ști fără a treia latură', 'La LUL ajung două laturi proporționale și unghiul dintre ele.']], `<i>AB</i>/<i>DE</i> = <i>AC</i>/<i>DF</i> = 1/${k}, iar unghiul dintre ele e același.`);
      },
    },
    {
      id: 'cr-q-lll',
      make: (rng) => {
        const a = rng.int(3, 6);
        const k = rng.pick([2, 3]);
        return choiceQ(`<p>Un triunghi are laturile ${a}, ${a + 1}, ${a + 2} cm, altul ${k * a}, ${k * (a + 1)}, ${k * (a + 2)} cm. Sunt asemenea?</p>`, 'da, LLL', [['nu, laturile sunt diferite', 'Contează raportul: toate cele trei laturi sunt înmulțite cu același număr.'], ['nu, unghiurile nu sunt date', 'La LLL nu ai nevoie de unghiuri.']], `Toate rapoartele sunt egale cu ${k}.`);
      },
    },
    { id: 'cr-q-nu', make: () => choiceQ('<p>Care NU este criteriu de asemănare?</p>', 'o latură proporțională și un unghi egal', [['două unghiuri egale cu alte două unghiuri', 'Este criteriu.'], ['trei laturi proporționale cu alte trei laturi', 'Este criteriu.']], 'O singură pereche de laturi nu ajunge.') },
  ],
  lifeScene: roofs,
  links: { needs: [link('teorema-fundamentala', ': demonstrația se sprijină pe ea.')] },
};

export const similarSketch = (a: number, b: number, c: number) => sketchFig({ pts: { A: pt(1, 4), B: pt(0, 0), C: pt(6, 0) }, shape: ['A', 'B', 'C'], sides: [{ a: 'A', b: 'B', t: `${a}` }, { a: 'B', b: 'C', t: `${b}` }, { a: 'C', b: 'A', t: `${c}` }] });
