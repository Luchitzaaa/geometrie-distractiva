// Aproximarea distanțelor cu asemănarea: înălțimea unui copac din umbra lui și a unui băț.
import type { LessonDef, ProofDef, ExerciseGen, QuestionGen } from '../../../core/types';
import { PolyScene } from '../../../core/polyscene';
import { polygon, line, text } from '../../../core/svg';
import { pt } from '../../../core/geometry';
import { sketchFig } from '../../../core/sketchfig';
import { num } from '../../../core/format';
import { g } from '../../../core/glossary';
import { slider, visual } from '../../numere-reale/kit';
import { calc, numQ, ex, choiceQ, link } from '../kit';

const proof: ProofDef = {
  hypothesis: `copacul TF și bățul tf sunt verticale pe sol; razele soarelui sunt paralele (TS ∥ ts); TF = H, tf = h, FS = U, fs = u.`,
  conclusion: `H = h · U : u.`,
  academic: [
    {
      title: 'Aproximarea distanțelor',
      teorema: `Dacă un copac și un băț vertical aruncă umbre pe același teren orizontal, în razele paralele ale soarelui, atunci H : h = U : u.`,
      ipoteza: `TF ⊥ FS, tf ⊥ fs; TS ∥ ts; TF = H, tf = h, FS = U, fs = u.`,
      concluzie: `H = h · U : u.`,
      pasi: [
        `ΔTFS și Δtfs au ∢TFS ≡ ∢tfs (ambele drepte).`,
        `TS ∥ ts, iar solul (dreapta FS) este secantă. Punctele F, S, f, s sunt pe aceeași dreaptă a solului (ca în figură). Atunci ∢TSF ≡ ∢tsf (corespondente).`,
        `ΔTFS ∼ Δtfs (UU).`,
        `Laturile omoloage sunt proporționale: TF/tf = FS/fs, adică H/h = U/u.`,
        `H · u = h · U, deci H = h · U : u. ∎`,
        `Model: presupunem solul drept, copacul și bățul drepte, iar soarele foarte departe, deci razele sunt paralele.`,
      ],
    },
  ],
  intro: 'Arătăm că triunghiul bățului și triunghiul copacului au aceleași unghiuri.',
  otherLabel: 'pe alt desen',
  build(variant) {
    const U = [190, 170, 200][variant % 3]; // umbra copacului, în pixeli
    const H = [170, 150, 175][variant % 3]; // înălțimea copacului
    const us = [60, 52, 64][variant % 3]; // umbra bățului
    const hs = (H / U) * us; // înălțimea bățului, în același raport
    const ground = 232;
    const F = pt(30, ground);
    const T = pt(30, ground - H);
    const S = pt(30 + U, ground);
    const f = pt(300, ground);
    const t = pt(300, ground - hs);
    const s = pt(300 + us, ground);
    const P = new PolyScene({ F, T, S, f, t, s }, { label: 'copacul și bățul, cu umbrele lor' });
    P.sc.add('ground', line(pt(10, ground), pt(390, ground), 'ink-line'), 'main', true);
    P.poly('tree', [T, F, S], 'trap').poly('stick', [t, f, s], 'trap');
    P.point('T', T, 'T', S, 14).point('F', F, 'F', T, 14).point('S', S, 'S', T, 14);
    P.point('t', t, 't', s, 12).point('f', f, 'f', t, 12).point('s', s, 's', t, 12);
    P.right('rF', F, T, S).right('rf', f, t, s);
    P.arc('aS', S, F, T, 22, 'arc', 2).arc('as', s, f, t, 18, 'arc', 2);
    P.fill('fillTree', [T, F, S], 'fill-piece').fill('fillStick', [t, f, s], 'fill-piece blue');
    P.label('lH', pt(14, ground - H / 2), 'H', 'lbl val').label('lU', pt(30 + U / 2, ground + 16), 'U', 'lbl val');
    P.label('lh', pt(286, ground - hs / 2), 'h', 'lbl val').label('lu', pt(300 + us / 2, ground + 16), 'u', 'lbl val');
    P.label('form', pt(200, 270), 'H / h = U / u', 'lbl hand-lbl em');
    return {
      scene: P.sc,
      steps: [
        {
          text: 'Copacul <i>TF</i> și bățul <i>tf</i> stau drepte pe pământ, deci ∢<i>F</i> = ∢<i>f</i> = 90°.',
          why: 'Copacul și bățul sunt perpendiculare pe pământ.',
          apply: (sc, a) => sc.show(['tree', 'stick', 'T-dot', 'T-lbl', 'F-dot', 'F-lbl', 'S-dot', 'S-lbl', 't-dot', 't-lbl', 'f-dot', 'f-lbl', 's-dot', 's-lbl', 'rF', 'rf'], a),
        },
        {
          text: 'Razele soarelui sunt paralele: <i>TS</i> ∥ <i>ts</i>. Cu pământul ca secantă, ∢<i>S</i> = ∢<i>s</i>.',
          why: 'Unghiuri corespondente la paralele cu o secantă.',
          apply: (sc, a) => sc.show(['aS', 'as'], a),
        },
        {
          text: 'Două unghiuri egale: Δ<i>TFS</i> ∼ Δ<i>tfs</i> (cazul UU).',
          why: 'Criteriul UU: ajung două unghiuri egale.',
          apply: (sc, a) => sc.show(['fillTree', 'fillStick'], a),
        },
        {
          text: 'Laturile omoloage sunt proporționale: <i>H</i>/<i>h</i> = <i>U</i>/<i>u</i>.',
          why: 'Din asemănare, rapoartele laturilor omoloage sunt egale.',
          apply: (sc, a) => sc.show(['lH', 'lU', 'lh', 'lu'], a),
        },
        {
          text: 'Din proporție: <b><i>H</i> = <i>h</i> · <i>U</i> : <i>u</i></b>. Măsori trei lungimi și o afli pe a patra.',
          why: 'Înmulțim în cruce și împărțim.',
          apply: (sc, a) => sc.show(['form'], a),
        },
      ],
    };
  },
};

/**
 * Copacul și bățul, două triunghiuri drepte asemenea, cu lungimile scrise lângă laturi.
 * Desenul nu e la scară: bățul e mărit ca să încapă cifrele, dar are aceeași formă ca copacul.
 */
const twoShadows = (tree: { h: string; u: string }, stick: { h: string; u: string }) =>
  sketchFig({
    pts: { T: pt(0, 4.5), F: pt(0, 0), S: pt(6, 0), t: pt(7.8, 2.4), f: pt(7.8, 0), s: pt(11, 0), L: pt(-1.7, 0), D: pt(0, -1.2) },
    shape: ['T', 'F', 'S'],
    segs: [
      { a: 't', b: 'f', cls: 'ink-line' },
      { a: 'f', b: 's', cls: 'ink-line' },
      { a: 's', b: 't', cls: 'ink-line' },
    ],
    rights: [['F', 'T', 'S'], ['f', 't', 's']],
    hide: ['T', 'F', 'S', 't', 'f', 's', 'L', 'D'],
    notes: [
      { at: pt(-0.9, 2.25), t: tree.h, cls: tree.h.includes('?') ? 'lbl val em' : 'lbl val' },
      { at: pt(3, -0.7), t: tree.u },
      { at: pt(6.65, 1.2), t: stick.h },
      { at: pt(9.4, -0.7), t: stick.u },
    ],
  });

const ratio = [3, 4, 5, 6, 8, 9];

const exercises: ExerciseGen[] = [
  {
    id: 'ap-copac',
    make(rng) {
      const h = rng.pick([1, 1.5, 2]);
      const u = rng.pick([2, 3, 4]);
      const k = rng.pick(ratio);
      return ex(
        numQ(
          `<p>Un băț de ${num(h)} m are umbra de ${num(u)} m. În același moment, un copac are umbra de ${num(u * k)} m. Cât este înălțimea copacului?</p>`,
          h * k,
          `<p>${calc(`${num(u * k)} : ${num(u)} = ${k}`)}<br>${calc(`${num(h)} · ${k} = ${num(h * k)} m`)}</p>`,
          [
            [h + (u * k - u), 'Asemănarea păstrează raportul, nu diferența.'],
            [k, `${k} este raportul umbrelor. Copacul e de ${k} ori mai înalt decât bățul.`],
          ],
          'm',
          () => twoShadows({ h: 'H = ?', u: `${num(u * k)} m` }, { h: `${num(h)} m`, u: `${num(u)} m` }),
        ),
        'Triunghiurile băț-umbră și copac-umbră sunt asemenea.',
        `Raportul umbrelor: ${num(u * k)} : ${num(u)}.`,
        `Înmulțește cu ${num(h)} m.`,
        { words: `Bățul și copacul au umbre în același raport. Triunghiurile lor sunt asemenea.`, life: `Soarele luminează la fel tot ce e în jur. Umbra copacului e de ${k} ori mai lungă decât a bățului, deci și copacul e de ${k} ori mai înalt.`, steps: [`Raportul umbrelor: ${num(u * k)} : ${num(u)} = ${k}.`, `Copacul e de ${k} ori mai înalt decât bățul.`, `${num(h)} · ${k} = ${num(h * k)}.`, `Înălțimea copacului este ${num(h * k)} m.`] },
      );
    },
  },
  {
    id: 'ap-umbra',
    make(rng) {
      const h = rng.pick([1, 2]);
      const u = rng.pick([1, 2, 3]);
      const k = rng.pick(ratio);
      return ex(
        numQ(
          `<p>Un băț de ${h} m are umbra de ${u} m. În același moment, câți metri are umbra unui stâlp de ${h * k} m?</p>`,
          u * k,
          `<p>${calc(`${h * k} : ${h} = ${k}`)}<br>${calc(`${u} · ${k} = ${u * k} m`)}</p>`,
          [
            [u + (h * k - h), 'Asemănarea păstrează raportul, nu diferența.'],
            [k, `${k} este raportul înălțimilor. Umbra stâlpului e de ${k} ori mai lungă decât a bățului.`],
          ],
          'm',
        ),
        'Înălțimile și umbrele sunt în același raport.',
        `Raportul înălțimilor: ${h * k} : ${h}.`,
        `Înmulțește umbra bățului, ${u} m, cu acest raport.`,
        { words: `Înălțimile și umbrele sunt în același raport. Aflăm întâi raportul.`, life: `Același soare, în același moment. Ce e mai înalt are umbra mai lungă, în același raport.`, steps: [`Raportul înălțimilor: ${h * k} : ${h} = ${k}.`, `Umbra stâlpului e de ${k} ori mai lungă decât a bățului.`, `${u} · ${k} = ${u * k}.`, `Umbra stâlpului are ${u * k} m.`] },
      );
    },
  },
  {
    id: 'ap-umbra-bat',
    make(rng) {
      const h = rng.pick([1, 2]);
      const u = rng.pick([1, 2, 3]);
      const k = rng.pick(ratio);
      return ex(
        numQ(
          `<p>Un copac de ${h * k} m are umbra de ${u * k} m. În același moment, câți metri are umbra unui băț de ${h} m?</p>`,
          u,
          `<p>${calc(`${h * k} : ${h} = ${k}`)}<br>${calc(`${u * k} : ${k} = ${u} m`)}</p>`,
          [
            [u * k - (h * k - h), 'Asemănarea păstrează raportul, nu diferența.'],
            [k, `${k} este raportul înălțimilor. Umbra bățului e de ${k} ori mai scurtă decât a copacului.`],
          ],
          'm',
        ),
        'Bățul e mai scurt, deci și umbra lui e mai scurtă.',
        `Raportul înălțimilor: ${h * k} : ${h}.`,
        `Împarte umbra copacului, ${u * k} m, la acest raport.`,
        { words: `Bățul e mai scurt decât copacul. Și umbra lui e mai scurtă, în același raport.`, life: `Același soare, în același moment. Ce e mai scund are umbra mai scurtă, în același raport.`, steps: [`Raportul înălțimilor: ${h * k} : ${h} = ${k}.`, `Umbra bățului e de ${k} ori mai scurtă.`, `${u * k} : ${k} = ${u}.`, `Umbra bățului are ${u} m.`] },
      );
    },
  },
];

const quiz: QuestionGen[] = [
  {
    id: 'ap-q-fel',
    make: () =>
      choiceQ(
        '<p>De ce sunt asemenea triunghiurile formate de un băț și de un copac cu umbrele lor?</p>',
        'au aceleași unghiuri: unul drept și unul la capătul umbrei',
        [
          ['au toate laturile egale, pentru că stau în același loc la soare', 'Laturile diferă: copacul e mai înalt decât bățul.'],
          ['sunt congruente', 'Nu au aceeași mărime, doar aceeași formă.'],
        ],
        'Razele soarelui sunt paralele, deci unghiul de la capătul umbrei e același.',
      ),
  },
  {
    id: 'ap-q-ras',
    make(rng) {
      const k = rng.int(4, 12);
      return numQ(
        `<p>În același moment, umbra unui copac e de ${k} ori mai lungă decât umbra unui băț. De câte ori e mai înalt copacul decât bățul?</p>`,
        k,
        `<p>Umbrele și înălțimile sunt în același raport, deci copacul e de ${k} ori mai înalt.</p>`,
        [[k * k, 'Aici e vorba de înălțimi, nu de arii: raportul nu se ridică la pătrat.']],
        '',
      );
    },
  },
  {
    id: 'ap-q-aprox',
    make: () =>
      choiceQ(
        '<p>Înălțimea unui copac aflată din umbre este:</p>',
        'o aproximare',
        [
          ['o valoare exactă', 'Umbrele se măsoară cu mici erori, iar pământul nu e perfect drept.'],
          ['o valoare care nu se poate calcula', 'Se calculează, din raportul umbrelor.'],
        ],
        'Rezultatul e atât de precis cât de bine am măsurat umbrele.',
      ),
  },
];

export const apropiereLesson: LessonDef = {
  id: 'aproximarea-distantelor',
  title: 'Aproximarea distanțelor cu asemănarea',
  short: 'înălțimea unui copac din umbra lui',
  kind: 'full',
  scope: 'situații practice',
  statement: `<p>Când nu poți măsura direct o distanță (înălțimea unui copac, lățimea unui râu), măsori într-un triunghi mic, ${g('triunghiuri-asemenea', 'asemenea')} cu cel mare, și calculezi din raportul laturilor.</p>
    <p>Rezultatul e o <b>aproximare</b>: umbrele se măsoară în același moment, iar terenul se consideră drept.</p>`,
  formula: 'H / h = U / u',
  margin: {
    statement: 'Măsori umbrele în același moment al zilei.',
    pitfalls: 'Raportul se păstrează, diferența nu.',
  },
  explore: {
    title: 'Copacul și bățul',
    intro: 'Un băț de 1,5 m are umbra de 2 m. Schimbă umbra copacului și vezi ce înălțime iese pentru copac.',
    mount(host) {
      let big = 12;
      const draw = visual(host, {
        h: 240,
        label: 'un băț și un copac cu umbrele lor',
        hint: 'schimbă umbra copacului',
        grid: false,
        controls: [slider('umbra copacului (m)', 4, 20, big, (v) => ((big = v), draw()), num, 1)],
        render(bd, info) {
          const base = 208;
          const stickH = 1.5;
          const stickU = 2;
          const treeH = (stickH * big) / stickU;
          // aceeași scară pe orizontală și pe verticală: triunghiurile rămân asemenea și pe desen
          const k = Math.min(14, 170 / treeH, 250 / (big + stickU));
          const tri = (x: number, u: number, h: number, cls: string) => {
            bd.layer('fill').appendChild(polygon([pt(x, base), pt(x, base - h * k), pt(x + u * k, base)], cls));
            bd.layer('main').appendChild(line(pt(x, base), pt(x, base - h * k), 'em-line'));
          };
          const treeX = 44;
          const stickX = treeX + big * k + 28;
          tri(treeX, big, treeH, 'fill-piece');
          tri(stickX, stickU, stickH, 'fill-piece blue');
          bd.layer('main').appendChild(line(pt(10, base), pt(390, base), 'ink-line'));
          bd.layer('labels').append(
            text(pt(treeX - 20, base - (treeH * k) / 2), `${num(treeH)} m`, 'lbl val em'),
            text(pt(treeX + (big * k) / 2, base + 16), `${num(big)} m`, 'lbl val small'),
            text(pt(stickX + 8, base - stickH * k - 8), `${num(stickH)} m`, 'lbl val'),
            text(pt(stickX + (stickU * k) / 2, base + 16), `${num(stickU)} m`, 'lbl val small'),
          );
          info.innerHTML = `Copacul : ${num(stickH)} m = ${num(big)} : ${num(stickU)}, deci copacul are aproximativ <b>${num(treeH)} m</b>.`;
        },
      });
    },
  },
  proof,
  example: {
    problem: '<p>Un băț de 1,5 m are umbra de 2 m. În același moment, un copac are umbra de 12 m. Cât este înălțimea copacului?</p>',
    figure: () => twoShadows({ h: 'H = ?', u: '12 m' }, { h: '1,5 m', u: '2 m' }),
    steps: [
      'Triunghiurile băț-umbră și copac-umbră sunt asemenea.',
      `Raportul umbrelor: ${calc('12 : 2 = 6')}`,
      `Înălțimea copacului: ${calc('1,5 · 6 = 9 m')}`,
    ],
    why: [
      'Razele soarelui sunt paralele, iar copacul și bățul stau drept. Triunghiurile lor au aceleași unghiuri: UU.',
      'Laturile omoloage sunt proporționale.',
      'Copacul e de 6 ori mai înalt decât bățul, ca și umbra lui.',
    ],
    answer: 'Răspuns: aproximativ <span class="mono">9 m</span>.',
  },
  pitfalls: [
    {
      wrong: 'Bățul de 1,5 m are umbra de 2 m, iar copacul are umbra de 12 m, deci copacul are 1,5 + (12 − 2) = 11,5 m.',
      why: 'Asemănarea păstrează raportul, nu diferența.',
      right: '12 : 2 = 6, deci 1,5 · 6 = 9 m.',
    },
    {
      wrong: 'Umbra copacului e 12 m, umbra bățului e 40 cm, deci raportul umbrelor e 12 : 40.',
      why: 'Lungimile se compară în aceeași unitate.',
      right: '40 cm = 0,4 m, deci raportul e 12 : 0,4 = 30.',
    },
  ],
  exercises,
  quiz,
  links: {
    needs: [link('criterii-de-asemanare', ': criteriul UU arată că triunghiurile sunt asemenea.'), link('teorema-fundamentala', ': laturi proporționale.')],
    next: [link('rezolvarea-triunghiului', ': tot distanțe greu de măsurat, dar cu unghiuri.', 'relatii-metrice')],
  },
};
