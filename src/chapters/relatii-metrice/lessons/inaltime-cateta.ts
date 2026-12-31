// Proiecțiile pe ipotenuză: teorema înălțimii, teorema catetei, Pitagora și reciproca.
import type { LessonDef, ProofDef, LifeScene } from '../../../core/types';
import { PolyScene } from '../../../core/polyscene';
import { s, line, text, polygon, rightAnglePath } from '../../../core/svg';
import { type Pt, pt, angleDeg } from '../../../core/geometry';
import { num, approx } from '../../../core/format';
import { g } from '../../../core/glossary';
import { slider, visual, expr } from '../../numere-reale/kit';
import { calc, numQ, ex, choiceQ } from '../../asemanare/kit';
import { B0, C0, arcPoint, foot, cm, rightFig, rtSketch, side, rootText, link } from '../kit';

const triScene = (variant: number, label: string) => {
  const A = arcPoint([110, 70, 125][variant % 3]);
  const D = foot(A);
  const P = new PolyScene({ A, B: B0, C: C0 }, { shape: ['A', 'B', 'C'], label });
  P.sc.add('rA', s('path', { d: rightAnglePath(A, B0, C0, 11), class: 'mark' }), 'marks', true);
  P.seg('AD', A, D, 'em-line').point('D', D, 'D', A, 18).right('rD', D, A, C0);
  return { P, A, D };
};

const heightProof: ProofDef = {
  intro: 'Înălțimea taie triunghiul în două triunghiuri mici, asemenea între ele.',
  otherLabel: 'pe alt triunghi',
  build(variant) {
    const { P, A, D } = triScene(variant, 'teorema înălțimii');
    P.fill('t1', [A, B0, D], 'fill-piece blue').fill('t2', [A, D, C0], 'fill-piece');
    P.arc('aB', B0, A, D, 24).arc('aDAC', A, D, C0, 24);
    return {
      scene: P.sc,
      steps: [
        { text: 'Ducem înălțimea <i>AD</i> din vârful unghiului drept.', why: 'D este proiecția lui A pe ipotenuză.', apply: (s2, a) => s2.show(['AD', 'D-dot', 'D-lbl', 'rD'], a) },
        { text: '∢<i>ABD</i> = ∢<i>CAD</i>.', why: 'Amândouă sunt complementul unghiului BAD: în triunghiul ABD suma unghiurilor ascuțite e 90°, iar în A avem ∢BAD + ∢DAC = 90°.', apply: (s2, a) => s2.show(['aB', 'aDAC'], a) },
        { text: 'Δ<i>ABD</i> ∼ Δ<i>CAD</i> (cazul UU).', why: 'Au câte un unghi drept în D și unghiurile de mai sus egale.', apply: (s2, a) => s2.show(['t1', 't2'], a) },
        { text: `Laturile omoloage: ${calc('AD/CD = BD/AD')}, deci <b>AD² = BD · DC</b>.`, why: 'Într-o proporție, produsul mezilor e egal cu produsul extremilor.', apply: () => undefined },
      ],
    };
  },
};

const roof: LifeScene = {
  title: 'Stâlpul din pod',
  intro: 'Un acoperiș văzut din față: cele două pante se întâlnesc în unghi drept, iar un stâlp vertical le sprijină vârful. Model simplificat, fără grosimea lemnului.',
  mount(host) {
    let p = 2;
    const draw = visual(host, {
      h: 230,
      label: 'un acoperiș cu stâlp central',
      hint: 'mută stâlpul',
      grid: false,
      controls: [slider('distanța stâlpului de capătul stâng (m)', 1, 9, p, (v) => ((p = v), draw()))],
      render(bd, info) {
        const k = 32;
        const ht = Math.sqrt(p * (10 - p));
        const B = pt(40, 200);
        const C = pt(40 + 10 * k, 200);
        const D = pt(40 + p * k, 200);
        const A = pt(D.x, 200 - ht * k);
        bd.layer('main').append(polygon([A, B, C], 'trap'), line(A, D, 'em-line'));
        bd.layer('marks').appendChild(s('path', { d: rightAnglePath(A, B, C, 10), class: 'mark' }));
        bd.layer('labels').append(text(pt((B.x + D.x) / 2, 218), `${p} m`, 'lbl val'), text(pt((D.x + C.x) / 2, 218), `${10 - p} m`, 'lbl val'), text(pt(D.x + 30, (A.y + D.y) / 2 + 8), approx(ht), 'lbl val em'));
        info.innerHTML = `Înălțimea stâlpului la pătrat: ${p} · ${10 - p} = ${p * (10 - p)}, deci are <b>${approx(ht)} m</b>. Stâlpul iese cel mai înalt când e la mijloc.`;
      },
    });
  },
};

export const inaltimeLesson: LessonDef = {
  id: 'teorema-inaltimii',
  title: 'Proiecții și teorema înălțimii',
  short: 'AD² = BD · DC',
  kind: 'full',
  scope: 'doar triunghiul dreptunghic',
  statement: `<p>Fie Δ<i>ABC</i> cu ∢<i>A</i> = 90° și <i>AD</i> ⊥ <i>BC</i>. Segmentele <i>BD</i> și <i>DC</i> sunt ${g('proiectie', 'proiecțiile')} catetelor pe ${g('ipotenuza', 'ipotenuză')}.</p>
    <p>${g('teorema-inaltimii', 'Teorema înălțimii')}: pătratul înălțimii din unghiul drept este egal cu produsul proiecțiilor catetelor pe ipotenuză.</p>`,
  formula: 'AD² = BD · DC',
  margin: { statement: 'Înălțimea trebuie să plece din unghiul drept.', pitfalls: 'Produs, nu sumă.' },
  explore: {
    title: 'Mută vârful unghiului drept',
    intro: 'Trage de <i>A</i>. Unghiul din <i>A</i> rămâne drept. Ipotenuza are 10 cm.',
    mount(host) {
      host.appendChild(
        rightFig({
          readout: (a) => {
            const bd = cm(B0, foot(a));
            return [
              { label: 'BD și DC', value: `${approx(bd)} și ${approx(10 - bd)} cm` },
              { label: 'AD²', value: approx(cm(a, foot(a)) ** 2), em: true },
              { label: 'BD · DC', value: approx(bd * (10 - bd)), em: true },
            ];
          },
          check: () => 'Cele două valori colorate sunt mereu egale.',
        }).el,
      );
    },
  },
  proof: heightProof,
  example: {
    problem: '<p>În Δ<i>ABC</i> cu ∢<i>A</i> = 90°, înălțimea <i>AD</i> împarte ipotenuza în <i>BD</i> = 4 cm și <i>DC</i> = 9 cm. Află <i>AD</i>.</p>',
    figure: () => rtSketch(7.2, 10.8, [side('B', 'D', '4'), side('D', 'C', '9'), side('A', 'D', '?', true)]),
    steps: [`${calc('AD² = BD · DC')}`, `${calc('AD² = 4 · 9 = 36')}`, `${calc('AD = 6 cm')}`],
    why: ['Teorema înălțimii.', 'Înlocuim proiecțiile.', 'Lungimea este pozitivă: radicalul lui 36.'],
    answer: 'Răspuns: <span class="mono">AD = 6 cm</span>.',
  },
  pitfalls: [
    {
      wrong: 'BD = 4 cm și DC = 9 cm, deci AD = 4 · 9 = 36 cm.',
      why: 'Produsul proiecțiilor dă pătratul înălțimii. Extrage radicalul.',
      right: 'AD² = 4 · 9 = 36, deci AD = 6 cm.',
    },
    {
      wrong: 'BD = 4 cm și DC = 9 cm, deci AD² = 4 + 9 = 13.',
      why: 'Suma proiecțiilor este chiar ipotenuza. În teoremă proiecțiile se înmulțesc.',
      right: 'AD² = 4 · 9 = 36.',
    },
    {
      wrong: 'Scriu AD² = BD · DC într-un triunghi oarecare.',
      why: 'Teorema cere unghi drept în A și înălțimea dusă din A.',
      right: 'Folosești relația doar când ∢A = 90° și AD ⊥ BC.',
    },
  ],
  exercises: [
    { id: 'rm-h-ad', make: (rng) => { const k = rng.int(1, 6); const p = rng.int(1, 3); const q = p + rng.int(1, 3); return ex(numQ(`<p><i>BD</i> = ${k * p * p} cm, <i>DC</i> = ${k * q * q} cm. Cât are înălțimea <i>AD</i>?</p>`, k * p * q, `<p>${calc(`AD² = ${k * p * p} · ${k * q * q} = ${(k * p * q) ** 2}`)}, deci <i>AD</i> = ${k * p * q} cm.</p>`, [[(k * p * q) ** 2, 'Ai aflat pătratul. Extrage radicalul.'], [(k * (p * p + q * q)) / 2, 'Nu e media aritmetică a proiecțiilor.']]), 'Teorema înălțimii.', 'AD² = BD · DC.', `AD² = ${k * p * p} · ${k * q * q}. Extrage radicalul.`, { words: `Teorema înălțimii: AD² = BD · DC. AD e înălțimea pe ipotenuză.`, life: `Un stâlp vertical sprijină vârful unui acoperiș. Piciorul lui împarte grinda de jos în două bucăți, BD și DC.`, steps: [`Teorema înălțimii: AD² = BD · DC.`, `AD² = ${k * p * p} · ${k * q * q} = ${(k * p * q) ** 2}.`, `AD = √${(k * p * q) ** 2}.`, `AD = ${k * p * q} cm.`] }); } },
    { id: 'rm-h-dc', make: (rng) => { const k = rng.int(1, 6); return ex(numQ(`<p><i>AD</i> = ${12 * k} cm și <i>BD</i> = ${9 * k} cm. Cât are <i>DC</i>?</p>`, 16 * k, `<p>${calc(`DC = ${12 * k}² : ${9 * k} = ${16 * k} cm`)}</p>`, [[(12 * k) / (9 * k), 'Întâi ridică AD la pătrat.']], 'cm', () => rtSketch(15, 20, [side('B', 'D', 9 * k), side('A', 'D', 12 * k), side('D', 'C', '?', true)])), 'AD² = BD · DC.', 'Necunoscuta e DC.', 'Împarte AD² la BD.', { words: `Teorema înălțimii: AD² = BD · DC. Necunoscuta e DC.`, life: `Știi cât de înalt e stâlpul de sub vârful acoperișului și cât are una dintre bucățile grinzii de jos.`, steps: [`AD² = BD · DC.`, `AD² = ${12 * k}² = ${(12 * k) ** 2}.`, `DC = ${(12 * k) ** 2} : ${9 * k}.`, `DC = ${16 * k} cm.`] }); } },
    { id: 'rm-h-bc', make: (rng) => { const k = rng.int(1, 6); return ex(numQ(`<p><i>AD</i> = ${12 * k} cm și <i>DC</i> = ${16 * k} cm. Cât are ipotenuza <i>BC</i>?</p>`, 25 * k, `<p><i>BD</i> = ${9 * k} cm, deci <i>BC</i> = ${25 * k} cm.</p>`, [[9 * k, 'Aceasta e BD. Se cere toată ipotenuza.']]), 'Află întâi BD.', 'BD = AD² : DC.', 'BC = BD + DC.', { words: `Ipotenuza BC = BD + DC. Mai întâi aflăm BD.`, life: `Grinda de jos e împărțită în două de piciorul stâlpului. Ipotenuza e toată grinda.`, steps: [`BD = AD² : DC = ${(12 * k) ** 2} : ${16 * k} = ${9 * k} cm.`, `BC = BD + DC.`, `BC = ${9 * k} + ${16 * k}.`, `BC = ${25 * k} cm.`] }); } },
  ],
  quiz: [
    { id: 'rm-h-q-formula', make: () => choiceQ('<p>În Δ<i>ABC</i>, ∢<i>A</i> = 90°, <i>AD</i> ⊥ <i>BC</i>. Care relație e teorema înălțimii?</p>', 'AD² = BD · DC', [['AD² = BD · BC', 'Aceasta e teorema catetei, pentru AB².'], ['AD = BD + DC', 'BD + DC este ipotenuza.']], 'Pătratul înălțimii = produsul proiecțiilor.') },
    { id: 'rm-h-q-rad', make: (rng) => { const a = rng.pick([2, 3, 5]); const b = rng.pick([6, 7, 10, 11]); return expr(`<p><i>BD</i> = ${a} cm, <i>DC</i> = ${b} cm. Cât are <i>AD</i>? Scrie cât mai simplu.</p>`, `√(${a}·${b})`, rootText(a * b), `<p>${calc(`AD² = ${a} · ${b} = ${a * b}, deci AD = ${rootText(a * b)} cm`)}.</p>`, [[`${a * b}`, 'Ai aflat pătratul. Extrage radicalul.']]); } },
    { id: 'rm-h-q-egal', make: (rng) => { const a = rng.int(2, 15); return numQ(`<p>Dacă <i>BD</i> = <i>DC</i> = ${a} cm, cât are <i>AD</i>?</p>`, a, `<p><i>AD</i>² = ${a} · ${a} = ${a * a}, deci <i>AD</i> = ${a} cm.</p>`, [[a * a, 'Ai aflat pătratul. Extrage radicalul.'], [2 * a, 'Aceasta e ipotenuza.']]); } },
  ],
  lifeScene: roof,
  links: { needs: [link('criterii-de-asemanare', ': demonstrația folosește criteriul UU.', 'asemanare')], next: [link('teorema-catetei', ': legătura dintre catetă și proiecția ei.')] },
};

const legProof: ProofDef = {
  intro: 'Triunghiul mic de lângă catetă e asemenea cu tot triunghiul.',
  otherLabel: 'pe alt triunghi',
  build(variant) {
    const { P, A, D } = triScene(variant, 'teorema catetei');
    P.fill('big', [A, B0, C0], 'fill-piece').fill('small', [A, B0, D], 'fill-piece blue');
    P.arc('aB', B0, A, C0, 24);
    P.seg('AB', A, B0, 'em-line');
    return {
      scene: P.sc,
      steps: [
        { text: 'Ducem <i>AD</i> ⊥ <i>BC</i>. <i>BD</i> este proiecția catetei <i>AB</i> pe ipotenuză.', why: 'Proiecția ne dă segmentul care apare în teoremă.', apply: (s2, a) => s2.show(['AD', 'D-dot', 'D-lbl', 'rD', 'AB'], a) },
        { text: 'Triunghiurile <i>DBA</i> și <i>ABC</i> au unghiul <i>B</i> comun și câte un unghi drept.', why: 'Unghiul drept al unuia este în D, al celuilalt în A.', apply: (s2, a) => s2.show(['aB', 'big', 'small'], a) },
        { text: 'Δ<i>DBA</i> ∼ Δ<i>ABC</i> (cazul UU).', why: 'Ajung două unghiuri egale.', apply: () => undefined },
        { text: `${calc('BD/AB = AB/BC')}, deci <b>AB² = BD · BC</b>.`, why: 'AB apare în ambele rapoarte: e cateta în triunghiul mare și ipotenuza în cel mic.', apply: () => undefined },
      ],
    };
  },
};

export const catetaLesson: LessonDef = {
  id: 'teorema-catetei',
  title: 'Teorema catetei',
  short: 'AB² = BD · BC',
  kind: 'full',
  scope: 'doar triunghiul dreptunghic',
  statement: `<p>${g('teorema-catetei', 'Teorema catetei')}: pătratul unei ${g('cateta', 'catete')} este egal cu produsul dintre proiecția ei pe ipotenuză și ipotenuză.</p>
    <p>Pentru cealaltă catetă: <i>AC</i>² = <i>DC</i> · <i>BC</i>.</p>`,
  formula: 'AB² = BD · BC, AC² = DC · BC',
  margin: { statement: 'Fiecare catetă merge cu proiecția ei, cea care pornește din același vârf.' },
  explore: {
    title: 'Cateta și proiecția ei',
    intro: 'Trage de <i>A</i> și compară pătratele catetelor cu produsele.',
    mount(host) {
      host.appendChild(
        rightFig({
          readout: (a) => {
            const bd = cm(B0, foot(a));
            return [
              { label: 'AB²', value: num(cm(a, B0) ** 2), em: true },
              { label: 'BD · BC', value: num(bd * 10), em: true },
              { label: 'AC²', value: num(cm(a, C0) ** 2) },
              { label: 'DC · BC', value: num((10 - bd) * 10) },
            ];
          },
          check: () => 'Adună ultimele două produse: suma e mereu 100, adică <i>BC</i>².',
        }).el,
      );
    },
  },
  proof: legProof,
  example: {
    problem: '<p>Δ<i>ABC</i> are ∢<i>A</i> = 90°, <i>BC</i> = 25 cm și <i>BD</i> = 9 cm, unde <i>AD</i> ⊥ <i>BC</i>. Află <i>AB</i> și <i>AC</i>.</p>',
    figure: () => rtSketch(15, 20, [side('B', 'D', '9'), side('A', 'B', '?', true), side('A', 'C', '?', true)]),
    steps: [`${calc('AB² = 9 · 25 = 225, deci AB = 15 cm')}`, `${calc('DC = 25 − 9 = 16 cm')}`, `${calc('AC² = 16 · 25 = 400, deci AC = 20 cm')}`],
    why: ['Teorema catetei pentru AB.', 'Proiecțiile adunate dau ipotenuza.', 'Teorema catetei pentru AC.'],
    answer: 'Răspuns: <span class="mono">AB = 15 cm, AC = 20 cm</span>.',
  },
  pitfalls: [
    {
      wrong: 'BD = 9 cm și DC = 16 cm, deci AB² = 9 · 16.',
      why: '9 · 16 este pătratul înălțimii. La catetă intră toată ipotenuza.',
      right: 'BC = 9 + 16 = 25 cm, iar AB² = 9 · 25 = 225, deci AB = 15 cm.',
    },
    {
      wrong: 'BD = 9 cm și BC = 25 cm, deci AB = 9 · 25 = 225 cm.',
      why: 'Produsul 9 · 25 dă pătratul catetei, nu cateta. Extrage radicalul.',
      right: 'AB² = 9 · 25 = 225, deci AB = 15 cm.',
    },
    {
      wrong: 'DC = 16 cm și BC = 25 cm, deci AB² = 16 · 25.',
      why: 'DC este proiecția catetei AC, nu a catetei AB.',
      right: 'Produsul 16 · 25 = 400 este AC², deci AC = 20 cm.',
    },
  ],
  exercises: [
    { id: 'rm-c-ab', make: (rng) => { const k = rng.int(1, 6); return ex(numQ(`<p><i>BC</i> = ${25 * k} cm, <i>BD</i> = ${9 * k} cm. Cât are <i>AB</i>?</p>`, 15 * k, `<p>${calc(`AB² = ${9 * k} · ${25 * k} = ${(15 * k) ** 2}, deci AB = ${15 * k} cm`)}.</p>`, [[12 * k, 'Aceasta este înălțimea.'], [(15 * k) ** 2, 'Ai aflat pătratul. Extrage radicalul.']]), 'Teorema catetei.', 'AB² = BD · BC.', 'Extrage radicalul.', { words: `Teorema catetei: AB² = BD · BC. BD e proiecția lui AB pe ipotenuză.`, life: `La acoperișul cu stâlp, o pantă e cateta, iar bucata de grindă de sub ea e proiecția.`, steps: [`AB² = BD · BC.`, `AB² = ${9 * k} · ${25 * k} = ${(15 * k) ** 2}.`, `AB = √${(15 * k) ** 2}.`, `AB = ${15 * k} cm.`] }); } },
    { id: 'rm-c-bd', make: (rng) => { const k = rng.int(1, 6); return ex(numQ(`<p><i>AB</i> = ${15 * k} cm, <i>BC</i> = ${25 * k} cm. Cât are proiecția <i>BD</i>?</p>`, 9 * k, `<p>${calc(`BD = ${15 * k}² : ${25 * k} = ${9 * k} cm`)}</p>`, [[16 * k, 'Aceasta e proiecția celeilalte catete.']], 'cm', () => rtSketch(15, 20, [side('A', 'B', 15 * k), { ...side('B', 'C', `BC = ${25 * k}`), d: 30 }, side('B', 'D', '?', true)])), 'AB² = BD · BC.', 'Necunoscuta e BD.', 'Împarte la BC.', { words: `Teorema catetei: AB² = BD · BC. Necunoscuta e BD.`, life: `Știi o pantă a acoperișului și toată grinda de jos. Afli bucata de grindă de sub acea pantă.`, steps: [`AB² = BD · BC.`, `AB² = ${15 * k}² = ${(15 * k) ** 2}.`, `BD = ${(15 * k) ** 2} : ${25 * k}.`, `BD = ${9 * k} cm.`] }); } },
    { id: 'rm-c-ac', make: (rng) => { const k = rng.int(1, 6); return ex(numQ(`<p><i>BD</i> = ${9 * k} cm, <i>DC</i> = ${16 * k} cm. Cât are cateta <i>AC</i>?</p>`, 20 * k, `<p><i>BC</i> = ${25 * k}, <i>AC</i>² = ${16 * k} · ${25 * k} = ${(20 * k) ** 2}, deci <i>AC</i> = ${20 * k} cm.</p>`, [[15 * k, 'Aceasta e AB.']]), 'Află ipotenuza.', 'AC² = DC · BC.', 'Extrage radicalul.', { words: `Teorema catetei: AC² = DC · BC. Mai întâi afli ipotenuza.`, life: `Două bucăți de grindă formează ipotenuza întreagă.`, steps: [`BC = BD + DC = ${9 * k} + ${16 * k} = ${25 * k} cm.`, `AC² = DC · BC = ${16 * k} · ${25 * k} = ${(20 * k) ** 2}.`, `AC = √${(20 * k) ** 2}.`, `AC = ${20 * k} cm.`] }); } },
  ],
  quiz: [
    { id: 'rm-c-q-formula', make: () => choiceQ('<p>∢<i>A</i> = 90°, <i>AD</i> ⊥ <i>BC</i>. Atunci <i>AC</i>² =</p>', 'DC · BC', [['BD · BC', 'BD este proiecția lui AB.'], ['BD · DC', 'Acesta este AD².']], 'Cateta AC merge cu proiecția ei, DC, și cu ipotenuza.') },
    { id: 'rm-c-q-rad', make: (rng) => { const a = rng.pick([2, 3, 5]); const t = rng.pick([6, 7, 10, 11]); return expr(`<p><i>BD</i> = ${a} cm, <i>BC</i> = ${t} cm. Cât are <i>AB</i>?</p>`, `√(${a}·${t})`, rootText(a * t), `<p>${calc(`AB² = ${a} · ${t} = ${a * t}, deci AB = ${rootText(a * t)} cm`)}.</p>`, [[`${a * t}`, 'Ai aflat pătratul. Extrage radicalul.']]); } },
    { id: 'rm-c-q-calc', make: (rng) => { const k = rng.int(2, 9); return numQ(`<p><i>BD</i> = ${k} cm, <i>BC</i> = ${4 * k} cm. Cât are <i>AB</i>?</p>`, 2 * k, `<p><i>AB</i>² = ${k} · ${4 * k} = ${4 * k * k}, deci <i>AB</i> = ${2 * k} cm.</p>`, [[4 * k * k, 'Ai aflat pătratul. Extrage radicalul.']]); } },
  ],
  links: { needs: [link('teorema-inaltimii', ': aceleași proiecții.')], next: [link('pitagora-si-reciproca', ': adunând cele două relații obții Pitagora.')] },
};

const reciprocalProof: ProofDef = {
  intro: 'Construim un triunghi dreptunghic cu catetele cât AB și AC, apoi îl comparăm cu cel dat.',
  otherLabel: 'pe alt desen',
  build(variant) {
    const [c, b] = [
      [3, 4],
      [4, 3],
      [3.5, 3.5],
    ][variant % 3];
    const u = 34;
    const A = pt(40, 220);
    const B = pt(40, 220 - c * u);
    const C = pt(40 + b * u * 0.9, 220);
    const off = 200;
    const [Q, M, N] = [A, B, C].map((p: Pt) => pt(p.x + off, p.y));
    const P = new PolyScene({ A, B, C }, { shape: ['A', 'B', 'C'], label: 'reciproca teoremei lui Pitagora' });
    P.poly('t', [Q, M, N]).point('Q', Q, "A′", N, 18).point('M', M, "B′", N, 18).point('N', N, "C′", Q, 18).right('rQ', Q, M, N, 11);
    P.right('rA', A, B, C, 11);
    return {
      scene: P.sc,
      steps: [
        { text: 'Știm că <i>BC</i>² = <i>AB</i>² + <i>AC</i>². Vrem să arătăm că ∢<i>A</i> = 90°.', why: 'Aceasta e ipoteza: laturile, nu unghiul.', apply: () => undefined },
        { text: "Construim Δ<i>A′B′C′</i> cu unghi drept în <i>A′</i>, <i>A′B′</i> = <i>AB</i> și <i>A′C′</i> = <i>AC</i>.", why: 'Un astfel de triunghi se poate desena oricând.', apply: (s2, a) => s2.show(['t', 'Q-dot', 'Q-lbl', 'M-dot', 'M-lbl', 'N-dot', 'N-lbl', 'rQ'], a) },
        { text: "Pitagora în el: <i>B′C′</i>² = <i>AB</i>² + <i>AC</i>² = <i>BC</i>², deci <i>B′C′</i> = <i>BC</i>.", why: 'Triunghiul nou este dreptunghic, deci aici teorema directă se aplică.', apply: () => undefined },
        { text: "Δ<i>ABC</i> ≡ Δ<i>A′B′C′</i> (LLL), deci <b>∢<i>A</i> = ∢<i>A′</i> = 90°</b>.", why: 'Au toate cele trei laturi egale.', apply: (s2, a) => s2.show(['rA'], a) },
      ],
    };
  },
};

const rope: LifeScene = {
  title: 'Colțul drept al zidarului',
  intro: 'Faci un triunghi din sfoară, cu două laturi de 3 m și 4 m. Cât trebuie să aibă a treia ca unghiul dintre primele două să fie de 90°?',
  mount(host) {
    let c = 4.5;
    const draw = visual(host, {
      h: 230,
      label: 'triunghi făcut din sfoară',
      hint: 'schimbă latura a treia',
      grid: false,
      controls: [slider('a treia latură (m)', 4.5, 5.5, c, (v) => ((c = v), draw()), num, 0.1)],
      render(bd, info) {
        const k = 44;
        const A = pt(180, 190);
        const B = pt(A.x + 4 * k, A.y);
        const th = Math.acos((9 + 16 - c * c) / 24);
        const C = pt(A.x + 3 * k * Math.cos(th), A.y - 3 * k * Math.sin(th));
        bd.layer('main').appendChild(polygon([A, B, C], 'trap'));
        const deg = angleDeg(B, A, C);
        if (c === 5) bd.layer('marks').appendChild(s('path', { d: rightAnglePath(A, B, C, 12), class: 'mark' }));
        bd.layer('labels').append(text(pt((A.x + B.x) / 2, 210), '4 m', 'lbl val'), text(pt((A.x + C.x) / 2 - 24, (A.y + C.y) / 2), '3 m', 'lbl val'), text(pt((B.x + C.x) / 2 + 22, (B.y + C.y) / 2 - 8), `${num(c)} m`, 'lbl val em'));
        info.innerHTML = `A treia latură: ${num(c)}² = ${num(c * c)}. Celelalte două: 3² + 4² = 25. Unghiul are ${c === 5 ? '<b>exact 90°</b>: catetele au 3 m și 4 m, iar ipotenuza 5 m' : `≈ ${Math.round(deg)}°`}.`;
      },
    });
  },
};

export const pitagoraReciprocaLesson: LessonDef = {
  id: 'pitagora-si-reciproca',
  title: 'Pitagora și reciproca ei',
  short: 'BC² = AB² + AC² ⇔ ∢A = 90°',
  kind: 'full',
  scope: 'recunoști un unghi drept',
  statement: `<p><b>Teorema lui Pitagora:</b> într-un triunghi dreptunghic, pătratul ipotenuzei este egal cu suma pătratelor catetelor. Rezultă din teorema catetei, adunând <i>AB</i>² = <i>BD</i> · <i>BC</i> cu <i>AC</i>² = <i>DC</i> · <i>BC</i>.</p>
    <p>${g('reciproca-pitagora', 'Reciproca')}: dacă pătratul unei laturi este egal cu suma pătratelor celorlalte două, triunghiul e dreptunghic, cu unghiul drept opus acelei laturi.</p>`,
  formula: 'BC² = AB² + AC²',
  margin: { statement: 'La reciprocă, verifici întâi latura cea mai lungă.' },
  explore: {
    title: 'Suma rămâne aceeași',
    intro: 'Trage de <i>A</i>. Catetele se schimbă, dar suma pătratelor lor rămâne aceeași.',
    mount(host) {
      host.appendChild(
        rightFig({
          height: false,
          readout: (a) => [
            { label: 'AB²', value: num(cm(a, B0) ** 2) },
            { label: 'AC²', value: num(cm(a, C0) ** 2) },
            { label: 'AB² + AC²', value: num(cm(a, B0) ** 2 + cm(a, C0) ** 2), em: true },
            { label: 'BC²', value: '100', em: true },
          ],
          check: () => 'Atât timp cât unghiul din <i>A</i> e drept, suma e egală cu <i>BC</i>².',
        }).el,
      );
    },
  },
  proof: reciprocalProof,
  example: {
    problem: '<p>Un triunghi are laturile 9 cm, 40 cm și 41 cm. Este dreptunghic?</p>',
    steps: [`Cea mai lungă latură: ${calc('41² = 1681')}`, `${calc('9² + 40² = 81 + 1600 = 1681')}`, 'Cele două sunt egale, deci triunghiul este dreptunghic.'],
    why: ['Doar latura cea mai lungă poate fi ipotenuză.', 'Adunăm pătratele celorlalte.', 'Reciproca teoremei lui Pitagora.'],
    answer: 'Răspuns: da, cu unghiul drept opus laturii de 41 cm.',
  },
  pitfalls: [
    {
      wrong: 'Laturile 9, 40 și 41: 9 + 40 > 41, deci triunghiul este dreptunghic.',
      why: 'Inegalitatea arată doar că triunghiul există. Reciproca lui Pitagora compară pătratele.',
      right: '9² + 40² = 1681 = 41², deci este dreptunghic.',
    },
    {
      wrong: 'Pentru laturile 9, 40 și 41 verific 9² = 40² + 41².',
      why: 'Latura cea mai lungă trebuie să fie singură de o parte a egalității.',
      right: 'Verific 41² = 9² + 40².',
    },
    {
      wrong: 'Catetele au 6 cm și 8 cm, deci ipotenuza are 6 + 8 = 14 cm.',
      why: 'Se adună pătratele catetelor, apoi se extrage radicalul.',
      right: 'c² = 6² + 8² = 100, deci c = 10 cm.',
    },
  ],
  exercises: [
    { id: 'rm-p-ip', make: (rng) => { const [a, b, c] = rng.pick([[9, 40, 41], [11, 60, 61], [20, 21, 29], [12, 35, 37], [5, 12, 13], [8, 15, 17]]); return ex(numQ(`<p>Catetele au ${a} cm și ${b} cm. Cât are ipotenuza?</p>`, c, `<p>${calc(`c² = ${a * a} + ${b * b} = ${c * c}, deci c = ${c} cm`)}.</p>`, [[a + b, 'Se adună pătratele, apoi se extrage radicalul.']]), 'Pitagora.', 'Adună pătratele catetelor.', `c² = ${a * a} + ${b * b}. Extrage radicalul.`, { words: `Teorema lui Pitagora: c² = a² + b². Ipotenuza e latura opusă unghiului drept.`, life: `O scară sprijinită de un perete. Peretele și podeaua fac 90°.`, steps: [`c² = ${a}² + ${b}².`, `c² = ${a * a} + ${b * b} = ${c * c}.`, `c = √${c * c}.`, `Ipotenuza are ${c} cm.`] }); } },
    { id: 'rm-p-aria', make: (rng) => { const [a, b, c] = rng.pick([[9, 40, 41], [20, 21, 29], [12, 35, 37], [5, 12, 13], [8, 15, 17], [7, 24, 25]]); return ex(numQ(`<p>Un triunghi are laturile ${a} cm, ${c} cm și ${b} cm. Arată că e dreptunghic și află aria.</p>`, (a * b) / 2, `<p>${calc(`${a}² + ${b}² = ${c}²`)}, deci catetele sunt ${a} și ${b}. Aria: ${num((a * b) / 2)} cm².</p>`, [[(a * c) / 2, 'Ipotenuza nu e catetă.'], [a * b, 'Împarte la 2.']], 'cm²'), 'Care e latura cea mai lungă?', 'Verifică reciproca lui Pitagora.', 'Aria = produsul catetelor : 2.', { words: `Latura cea mai lungă e ipotenuza. Verifici reciproca lui Pitagora, apoi calculezi aria.`, life: `Un colț de teren de 90°. Aria lui e jumătate din aria dreptunghiului cu laturile cât catetele.`, steps: [`${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c} = ${c}².`, `Deci triunghiul e dreptunghic, cu catetele ${a} și ${b}.`, `Aria = ${a} · ${b} : 2.`, `Aria este ${num((a * b) / 2)} cm².`] }); } },
    { id: 'rm-p-inaltime', make: (rng) => { const k = rng.int(1, 6); return ex(numQ(`<p>Triunghiul cu laturile ${15 * k}, ${20 * k}, ${25 * k} (cm) este dreptunghic. Cât are înălțimea pe latura cea mai lungă?</p>`, 12 * k, `<p>${calc(`h = ${15 * k} · ${20 * k} : ${25 * k} = ${12 * k} cm`)}</p>`, [[(15 * k * 20 * k) / 2, 'Aceasta e aria. Scrie-o și cu ipotenuza ca bază, apoi află înălțimea.']]), 'Aria se poate scrie în două feluri.', 'AB · AC = BC · h.', 'Împarte la ipotenuză.', { words: `Aria triunghiului dreptunghic se scrie în două feluri. Egalezi cele două scrieri.`, life: `Același colț de teren, măsurat pe două laturi. Suprafața rămâne aceeași.`, steps: [`Aria = ${15 * k} · ${20 * k} : 2, cu catetele.`, `Aria = ${25 * k} · h : 2, cu ipotenuza.`, `h = ${15 * k} · ${20 * k} : ${25 * k}.`, `Înălțimea are ${12 * k} cm.`] }); } },
  ],
  quiz: [
    { id: 'rm-p-q-da', make: (rng) => { const k = rng.int(1, 5); return choiceQ(`<p>Laturile ${6 * k}, ${8 * k}, ${10 * k}: triunghiul este</p>`, 'dreptunghic', [['isoscel', 'Laturile sunt diferite.'], ['obtuzunghic', 'Suma pătratelor e exact pătratul laturii mari.']], `${6 * k}² + ${8 * k}² = ${(6 * k) ** 2} + ${(8 * k) ** 2} = ${(10 * k) ** 2} = ${10 * k}².`); } },
    { id: 'rm-p-q-nu', make: (rng) => { const a = rng.int(4, 9); return choiceQ(`<p>Laturile ${a}, ${a + 1}, ${a + 2}. Este triunghiul dreptunghic?</p>`, 'nu', [['da', `Verifică pătratele: ${a}² + ${a + 1}² = ${a * a + (a + 1) ** 2}, iar ${a + 2}² = ${(a + 2) ** 2}. Nu sunt egale.`], ['nu se poate ști', 'Cu trei laturi se poate verifica.']], `${a}² + ${a + 1}² = ${a * a + (a + 1) ** 2}, iar ${a + 2}² = ${(a + 2) ** 2}.`); } },
    { id: 'rm-p-q-rad', make: (rng) => { const a = rng.int(1, 6); return expr(`<p>Un triunghi dreptunghic isoscel are catetele de ${a} cm. Ipotenuza:</p>`, `√(${a}² + ${a}²)`, a === 1 ? '√2' : `${a}√2`, `<p>${calc(`c² = 2 · ${a * a} = ${2 * a * a}, deci c = ${a === 1 ? '√2' : `${a}√2`} cm`)}.</p>`, [[`${2 * a}`, 'Se adună pătratele.']]); } },
  ],
  lifeScene: rope,
  links: { needs: [link('teorema-lui-pitagora', ': prima întâlnire cu teorema.', 'triunghi'), link('teorema-catetei', ': din ea iese demonstrația.')], next: [link('functii-trigonometrice', ': legătura dintre unghiuri și laturi.')] },
};
