// Lecția model: linia mijlocie. Celelalte lecții urmează aceeași structură.
import type { LessonDef, QuestionGen, ExerciseGen } from '../../../core/types';
import { trapFigure, segOverlay, pointOverlay, pathOverlay, textOverlay, type Overlay } from '../figure';
import { line, setLine, ticksPath, text, moveText } from '../../../core/svg';
import { h } from '../../../core/dom';
import { lerp, mid, pt, lineIntersection } from '../../../core/geometry';
import { cmv, num } from '../../../core/format';
import { reducedMotion } from '../../../core/motion';
import type { Playback } from '../../../core/choreo';
import { TrapScene, shapeVerts, bases, n, frac, calc } from '../kit';
import { sketch } from '../sketch';
import { linieMijlocie, segmentDiagonale, bazaDinLm, perimetru } from '../formulas';

const LM = `Lm = ${frac('B + b', '2')}`;

// ——— Desenul interactiv: linia mijlocie + un segment care se plimbă între baze ———

function exploreMount(host: HTMLElement): void {
  let t = 0.5; // poziția segmentului plimbăreț: 0 = pe baza mică, 1 = pe baza mare
  const walker: Overlay = (() => {
    let el: SVGLineElement;
    let lbl: SVGTextElement;
    return {
      create(L) {
        el = line(pt(0, 0), pt(0, 0), 'aux dashed');
        lbl = text(pt(0, 0), '', 'lbl val');
        L.aux.appendChild(el);
        L.labels.appendChild(lbl);
      },
      update(m) {
        const a = lerp(m.v.D, m.v.A, t);
        const b = lerp(m.v.C, m.v.B, t);
        setLine(el, a, b);
        const atMid = Math.abs(t - 0.5) < 0.001;
        el.style.visibility = atMid ? 'hidden' : 'visible';
        moveText(lbl, pt(Math.max(a.x, b.x) + 26, a.y), atMid ? '' : cmv(m.b + t * (m.B - m.b), 1));
      },
    };
  })();

  const fig = trapFigure({
    kind: 'oarecare',
    overlays: [
      walker,
      pathOverlay((m) => `${ticksPath(m.v.A, m.M, 1)} ${ticksPath(m.M, m.v.D, 1)}`, 'mark'),
      pathOverlay((m) => `${ticksPath(m.v.B, m.N, 2)} ${ticksPath(m.N, m.v.C, 2)}`, 'mark'),
      segOverlay((m) => [m.M, m.N], 'em-line mn-part'),
      pointOverlay((m) => m.M, 'M', pt(-14, -4)),
      pointOverlay((m) => m.N, 'N', pt(14, -4)),
      textOverlay((m) => ({ p: pt((m.M.x + m.N.x) / 2, m.M.y - 10), t: cmv(m.Lm) }), 'lbl val em mn-part'),
    ],
    // după ce s-a desenat trapezul, segmentul se plimbă singur între baze
    afterIntro: () => slide(),
    readout: (m) => [
      { label: 'B = AB', value: cmv(m.B) },
      { label: 'b = CD', value: cmv(m.b) },
      { label: 'MN măsurat', value: cmv(m.Lm), em: true },
    ],
    check: (m) =>
      `Cu formula: (${num(m.B)} + ${num(m.b)}) : 2 = <b>${num(linieMijlocie(m.B, m.b))} cm</b>, cât ai măsurat și pe desen.`,
  });

  // linia mijlocie roșie stă ascunsă de la început: apare abia când segmentul plimbăreț ajunge la ea
  if (!reducedMotion()) fig.svg.classList.add('sliding');

  const range = h('input', {
    type: 'range',
    min: '0',
    max: '100',
    value: '50',
    'aria-label': 'poziția segmentului dintre laturile neparalele',
  });
  const say = h('p', { class: 'muted', 'aria-live': 'polite' });
  const describe = () => {
    say.textContent =
      Math.abs(t - 0.5) < 0.001
        ? 'Acum segmentul e chiar linia mijlocie: unește mijloacele laturilor.'
        : 'Segmentul punctat rămâne paralel cu bazele oriunde l-ai muta. Lungimea lui crește uniform de la b la B.';
  };
  range.addEventListener('input', () => {
    const v = Number(range.value) / 100;
    t = Math.abs(v - 0.5) < 0.04 ? 0.5 : v; // „se prinde” de mijloc
    fig.refresh();
    describe();
  });
  /**
   * Segmentul punctat coboară de pe baza mică pe baza mare, urcă înapoi și se oprește la mijloc.
   * Cât timp se plimbă, linia mijlocie roșie stă ascunsă; apare abia când segmentul ajunge la ea.
   */
  let raf = 0;
  function slide(): Playback {
    cancelAnimationFrame(raf);
    const svg = fig.svg;
    const land = () => {
      t = 0.5;
      range.value = '50';
      svg.classList.remove('sliding');
      fig.refresh();
      describe();
    };
    if (reducedMotion()) {
      land();
      return { done: Promise.resolve(), finish: land };
    }
    svg.classList.add('sliding');
    let resolveDone: () => void = () => undefined;
    const done = new Promise<void>((r) => (resolveDone = r));
    const start = performance.now();
    const dur = 3200;
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / dur);
      t = k < 0.5 ? k * 2 : 1 - (k - 0.5);
      range.value = String(Math.round(t * 100));
      fig.refresh();
      if (k < 1) raf = requestAnimationFrame(tick);
      else {
        land();
        resolveDone();
      }
    };
    raf = requestAnimationFrame(tick);
    return {
      done,
      finish: () => {
        cancelAnimationFrame(raf);
        land();
        resolveDone();
      },
    };
  }
  const play = h('button', { type: 'button', class: 'btn btn-quiet' }, 'Plimbă-l singur');
  play.addEventListener('click', () => slide());

  describe();
  host.append(fig.el, h('div', { class: 'slider-row' }, h('span', { class: 'hand' }, 'b'), range, h('span', { class: 'hand' }, 'B'), play), say);
}

// ——— Demonstrația ———

const proof: LessonDef['proof'] = {
  intro: 'Folosim linia mijlocie în triunghi (clasa a VII-a): ea unește mijloacele a două laturi, e paralelă cu a treia și are jumătate din ea.',
  build(variant) {
    const v = shapeVerts('oarecare', variant);
    const T = new TrapScene(v, 'demonstrația liniei mijlocii');
    const M = mid(v.A, v.D);
    const N = mid(v.B, v.C);
    const E = lineIntersection(v.D, N, v.A, v.B)!;
    T.ticks('tM', v.A, M, 1).ticks('tM2', M, v.D, 1).ticks('tN', v.B, N, 2).ticks('tN2', N, v.C, 2);
    T.point('M', M, 'M', T.center).point('N', N, 'N', T.center);
    T.seg('BE', v.B, E, 'aux dashed', 'aux');
    T.seg('DE', v.D, E, 'ink-line');
    T.point('E', E, 'E', pt(E.x - 10, E.y - 20));
    T.fill('triDCN', [v.D, v.C, N], 'fill-piece blue');
    T.fill('triEBN', [E, v.B, N], 'fill-piece blue');
    T.arc('aN1', N, v.C, v.D, 13, 'arc em').arc('aN2', N, v.B, E, 13, 'arc em');
    T.arc('aC', v.C, v.D, v.B, 16, 'arc', 2).arc('aB', v.B, E, v.C, 16, 'arc', 2);
    T.sideLabel('lblBE', v.B, E, 'b', 'lbl val em', 14);
    T.ticks('tDN', v.D, N, 3, 'mark em').ticks('tNE', N, E, 3, 'mark em');
    T.fill('triADE', [v.A, v.D, E], 'piece-outline');
    T.seg('MN', M, N, 'em-line');
    T.label('lblAE', pt((v.A.x + E.x) / 2, v.A.y + 22), 'AE = B + b', 'lbl val');
    T.label('lblMN', pt((M.x + N.x) / 2 - 10, M.y + 14), 'MN = (B + b) : 2', 'lbl val em');
    const sc = T.sc;
    return {
      scene: sc,
      steps: [
        {
          text: 'Pornim de la trapezul <i>ABCD</i>, cu <i>AB</i> ∥ <i>CD</i>. <i>M</i> e mijlocul lui <i>AD</i>, iar <i>N</i> e mijlocul lui <i>BC</i>.',
          apply: (s, a) => s.show(['tM', 'tM2', 'tN', 'tN2', 'M-dot', 'M-lbl', 'N-dot', 'N-lbl'], a),
        },
        {
          text: 'Ducem dreapta <i>DN</i> și o prelungim dincolo de <i>N</i>, până taie prelungirea bazei <i>AB</i> într-un punct <i>E</i>.',
          apply: async (s, a) => {
            await s.show(['DE'], a);
            await s.show(['BE', 'E-dot', 'E-lbl'], a);
          },
        },
        {
          text: 'Comparăm triunghiurile <i>DCN</i> și <i>EBN</i>. <i>CN</i> = <i>NB</i>, fiindcă <i>N</i> e mijloc. Unghiurile din <i>N</i> sunt opuse la vârf. ∢<i>DCN</i> = ∢<i>EBN</i>, fiindcă sunt alterne interne (<i>CD</i> ∥ <i>BE</i>). Deci triunghiurile sunt congruente (cazul ULU).',
          apply: (s, a) => s.show(['triDCN', 'triEBN', 'aN1', 'aN2', 'aC', 'aB'], a),
        },
        {
          text: 'Din congruență rezultă <i>BE</i> = <i>CD</i> = <i>b</i> și <i>DN</i> = <i>NE</i>. Deci <i>N</i> e și mijlocul segmentului <i>DE</i>.',
          apply: async (s, a) => {
            s.emph(['BE']);
            await s.show(['lblBE', 'tDN', 'tNE'], a);
          },
        },
        {
          text: 'Acum ne uităm la triunghiul mare <i>ADE</i>. <i>M</i> e mijlocul lui <i>AD</i>, <i>N</i> e mijlocul lui <i>DE</i>, deci <i>MN</i> e linie mijlocie în triunghi: e paralelă cu <i>AE</i> și are jumătate din lungimea lui.',
          apply: async (s, a) => {
            s.hide(['triDCN', 'triEBN', 'aN1', 'aN2', 'aC', 'aB']);
            await s.show(['triADE'], a);
            await s.show(['MN'], a);
          },
        },
        {
          text: 'Dar <i>AE</i> = <i>AB</i> + <i>BE</i> = <i>B</i> + <i>b</i>. Așa că <b><i>MN</i> = (<i>B</i> + <i>b</i>) : 2</b>, iar <i>MN</i> ∥ <i>AB</i> ∥ <i>CD</i>.',
          apply: (s, a) => s.show(['lblAE', 'lblMN'], a),
        },
      ],
    };
  },
};

// ——— Exemplul rezolvat (numerele sunt calculate, nu scrise de mână) ———

const ex = (() => {
  const B = 14;
  const Lm = 10;
  const AD = 5;
  const BC = 7;
  const b = bazaDinLm(Lm, B);
  const P = perimetru(B, BC, b, AD);
  return {
    problem: `<p>Trapezul <i>ABCD</i> are <i>AB</i> ∥ <i>CD</i>, <i>AB</i> = ${n(B)} cm și linia mijlocie <i>MN</i> = ${n(Lm)} cm.
      Laturile neparalele au <i>AD</i> = ${n(AD)} cm și <i>BC</i> = ${n(BC)} cm. Află <i>CD</i> și perimetrul trapezului.</p>`,
    figure: () =>
      sketch({ kind: 'oarecare', B, b, h: 4, offset: 3, midline: true, unknown: 'CD', labels: { AB: `${n(B)} cm`, CD: '?', AD: `${n(AD)}`, BC: `${n(BC)}`, Lm: `${n(Lm)} cm` } }),
    steps: [
      `Scriem formula liniei mijlocii: ${calc(`MN = (AB + CD) : 2`)}`,
      `Punem ce știm: ${calc(`${n(Lm)} = (${n(B)} + CD) : 2`)}`,
      `Dacă jumătate din sumă e ${n(Lm)}, suma întreagă e dublul: ${calc(`${n(B)} + CD = ${n(2 * Lm)}`)}`,
      `Deci ${calc(`CD = ${n(2 * Lm)} − ${n(B)} = ${n(b)} cm`)}`,
      `Perimetrul e suma tuturor laturilor: ${calc(`P = ${n(B)} + ${n(BC)} + ${n(b)} + ${n(AD)} = ${n(P)} cm`)}`,
    ],
    answer: `Răspuns: <span class="mono">CD = ${n(b)} cm</span>, <span class="mono">P = ${n(P)} cm</span>.`,
  };
})();

// ——— Exerciții ———

const exercises: ExerciseGen[] = [
  {
    id: 'lm-din-baze',
    make(rng) {
      const { B, b } = bases(rng);
      const Lm = linieMijlocie(B, b);
      return {
        type: 'numeric',
        prompt: `<p>Bazele unui trapez au ${n(B)} cm și ${n(b)} cm. Cât are linia mijlocie?</p>`,
        figure: () => sketch({ kind: 'oarecare', B, b, h: Math.max(3, B / 3), midline: true, unknown: 'Lm', labels: { AB: `${n(B)} cm`, CD: `${n(b)} cm`, Lm: 'Lm = ?' } }),
        answer: Lm,
        unit: 'cm',
        mistakes: [
          { value: B + b, msg: `Ai adunat bazele (${n(B)} + ${n(b)} = ${n(B + b)}), dar n-ai împărțit la 2.` },
          { value: segmentDiagonale(B, b), msg: 'Ai scăzut bazele. (B − b) : 2 e segmentul dintre mijloacele diagonalelor, nu linia mijlocie.' },
          { value: B - b, msg: 'Ai scăzut bazele. La linia mijlocie bazele se adună.' },
        ],
        hints: [
          'Linia mijlocie depinde doar de cele două baze.',
          `Adună bazele: ${n(B)} + ${n(b)} = ${n(B + b)}.`,
          `Acum împarte suma la 2: ${n(B + b)} : 2 = ?`,
        ],
        explain: `<p>${calc(`Lm = (${n(B)} + ${n(b)}) : 2 = ${n(B + b)} : 2 = ${n(Lm)} cm`)}</p>`,
      };
    },
  },
  {
    id: 'baza-din-lm',
    make(rng) {
      const { B, b } = bases(rng, { even: true });
      const Lm = linieMijlocie(B, b);
      return {
        type: 'numeric',
        prompt: `<p>Linia mijlocie a unui trapez are ${n(Lm)} cm, iar baza mare are ${n(B)} cm. Cât are baza mică?</p>`,
        answer: b,
        unit: 'cm',
        mistakes: [
          { value: 2 * Lm, msg: `${n(2 * Lm)} e suma bazelor, B + b. Mai trebuie scăzută baza mare.` },
          { value: B - Lm, msg: 'Ai făcut B − Lm. Linia mijlocie e jumătate din sumă, deci întâi o dublezi.' },
          { value: (Lm + B) / 2, msg: 'Ai făcut media dintre Lm și B. Pornește de la formula Lm = (B + b) : 2.' },
        ],
        hints: [
          'Scrie formula și pune numerele cunoscute în ea: Lm = (B + b) : 2.',
          `Dacă jumătate din (B + b) e ${n(Lm)}, atunci B + b = 2 · ${n(Lm)} = ${n(2 * Lm)}.`,
          `Scade baza mare: ${n(2 * Lm)} − ${n(B)} = ?`,
        ],
        explain: `<p>${calc(`B + b = 2 · ${n(Lm)} = ${n(2 * Lm)}`)}${calc(`b = ${n(2 * Lm)} − ${n(B)} = ${n(b)} cm`)}</p>`,
      };
    },
  },
  {
    id: 'lm-din-perimetru',
    make(rng) {
      const { B, b } = bases(rng, { minB: 9, maxB: 18 });
      const l1 = rng.int(3, 9);
      const l2 = rng.int(3, 9);
      const P = perimetru(B, b, l1, l2);
      const Lm = linieMijlocie(B, b);
      return {
        type: 'numeric',
        prompt: `<p>Un trapez are perimetrul de ${n(P)} cm. Laturile neparalele au ${n(l1)} cm și ${n(l2)} cm. Cât are linia mijlocie?</p>`,
        answer: Lm,
        unit: 'cm',
        mistakes: [
          { value: P / 2, msg: 'Ai împărțit tot perimetrul la 2. Dar perimetrul conține și laturile neparalele, pe care trebuie să le scoți întâi.' },
          { value: P - l1 - l2, msg: `${n(P - l1 - l2)} e suma bazelor. Linia mijlocie e jumătate din ea.` },
          { value: P / 4, msg: 'Un trapez nu are laturile egale, deci P : 4 nu înseamnă nimic aici.' },
        ],
        hints: [
          'Perimetrul = baza mare + baza mică + cele două laturi neparalele.',
          `Deci B + b = ${n(P)} − ${n(l1)} − ${n(l2)} = ${n(B + b)}.`,
          'Linia mijlocie e jumătate din suma bazelor.',
        ],
        explain: `<p>${calc(`B + b = ${n(P)} − ${n(l1)} − ${n(l2)} = ${n(B + b)} cm`)}${calc(`Lm = ${n(B + b)} : 2 = ${n(Lm)} cm`)}</p>`,
      };
    },
  },
];

// ——— Mini-quiz ———

export const lmQuiz: QuestionGen[] = [
  {
    id: 'lm-calc-cu-h',
    make(rng) {
      const { B, b } = bases(rng);
      const hh = rng.int(3, 9);
      const Lm = linieMijlocie(B, b);
      return {
        type: 'numeric',
        prompt: `<p>Trapezul are <i>B</i> = ${n(B)} cm, <i>b</i> = ${n(b)} cm și înălțimea <i>h</i> = ${n(hh)} cm. Cât e linia mijlocie?</p>`,
        answer: Lm,
        unit: 'cm',
        mistakes: [
          { value: B + b, msg: 'Ai adunat bazele, dar n-ai împărțit la 2.' },
          { value: hh, msg: 'Înălțimea nu intră în formula liniei mijlocii. E o dată în plus, pusă ca să te încurce.' },
          { value: (B + b + hh) / 2, msg: 'Ai adunat și înălțimea. Linia mijlocie depinde doar de baze.' },
          { value: segmentDiagonale(B, b), msg: '(B − b) : 2 e segmentul dintre mijloacele diagonalelor. La linia mijlocie bazele se adună.' },
          { value: (Lm * hh), msg: 'Ai calculat Lm · h, adică aria. Întrebarea cere doar linia mijlocie.' },
        ],
        explain: `<p>${calc(`Lm = (${n(B)} + ${n(b)}) : 2 = ${n(Lm)} cm`)} Înălțimea nu ne trebuie aici.</p>`,
      };
    },
  },
  {
    id: 'lm-ce-uneste',
    make: () => ({
      type: 'choice',
      prompt: '<p>Linia mijlocie a trapezului unește:</p>',
      options: [
        { text: 'mijloacele laturilor neparalele', correct: true },
        { text: 'mijloacele bazelor', why: 'Nu. Segmentul dintre mijloacele bazelor nu e paralel cu bazele și nu e linia mijlocie.' },
        { text: 'mijloacele diagonalelor', why: 'Acela e alt segment: are lungimea (B − b) : 2 și stă pe linia mijlocie, dar nu e ea.' },
        { text: 'un vârf cu mijlocul bazei opuse', why: 'Nu. Un astfel de segment nu are nimic special în trapez.' },
      ],
      explain: '<i>M</i> pe <i>AD</i>, <i>N</i> pe <i>BC</i>: laturile care nu sunt baze.',
    }),
  },
  {
    id: 'lm-baza-mare',
    make(rng) {
      const { B, b } = bases(rng, { even: true });
      const Lm = linieMijlocie(B, b);
      return {
        type: 'numeric',
        prompt: `<p>Linia mijlocie are ${n(Lm)} cm, iar baza mică are ${n(b)} cm. Cât are baza mare?</p>`,
        figure: () => sketch({ kind: 'oarecare', B, b, h: Math.max(3, B / 3), midline: true, unknown: 'AB', labels: { AB: '?', CD: `${n(b)} cm`, Lm: `${n(Lm)} cm` } }),
        answer: B,
        unit: 'cm',
        mistakes: [
          { value: 2 * Lm, msg: `${n(2 * Lm)} e B + b, suma ambelor baze. Scade baza mică.` },
          { value: Lm - b, msg: 'Ai scăzut direct din Lm. Întâi dublează linia mijlocie: B + b = 2 · Lm.' },
          { value: Lm + b, msg: 'Ai adunat Lm cu b. Pornește de la B + b = 2 · Lm.' },
        ],
        explain: `<p>${calc(`B + b = 2 · ${n(Lm)} = ${n(2 * Lm)}`)}${calc(`B = ${n(2 * Lm)} − ${n(b)} = ${n(B)} cm`)}</p>`,
      };
    },
  },
  {
    id: 'lm-paralela',
    make: () => ({
      type: 'choice',
      prompt: '<p>Linia mijlocie a unui trapez este mereu paralelă cu:</p>',
      options: [
        { text: 'bazele', correct: true },
        { text: 'laturile neparalele', why: 'Pleacă de pe o latură neparalelă și ajunge pe cealaltă, deci le taie pe amândouă.' },
        { text: 'înălțimea', why: 'Înălțimea e perpendiculară pe baze, iar linia mijlocie e paralelă cu bazele. Deci linia mijlocie e perpendiculară pe înălțime.' },
        { text: 'diagonala AC', why: 'Linia mijlocie taie diagonalele chiar în mijlocul lor.' },
      ],
      explain: 'Asta se vede în demonstrație: <i>MN</i> ∥ <i>AE</i>, adică ∥ <i>AB</i> ∥ <i>CD</i>.',
    }),
  },
];

export const liniaMijlocie: LessonDef = {
  id: 'linia-mijlocie',
  title: 'Linia mijlocie',
  short: 'Lm = (B + b) : 2',
  kind: 'full',
  scope: 'orice trapez',
  statement: `
    <p>Ia mijlocul fiecărei laturi neparalele: <i>M</i> pe <i>AD</i> și <i>N</i> pe <i>BC</i>.
    Segmentul <i>MN</i> se numește <b>linia mijlocie</b> a trapezului.</p>
    <p>La orice trapez sunt adevărate două lucruri: <i>MN</i> e <b>paralelă cu bazele</b>, iar lungimea ei e <b>jumătate din suma bazelor</b>.</p>`,
  formula: `${LM}<small>adică media bazelor</small>`,
  margin: {
    statement: 'Lm stă exact la jumătatea drumului dintre b și B. De exemplu, cu b = 4 și B = 10 iese Lm = 7.',
    explore: 'Lipit de baza mică, segmentul are b. Lipit de baza mare, are B.',
    proof: 'Ține minte trucul cu punctul E: prelungești un segment până întâlnește o bază.',
    pitfalls: 'Verificare rapidă: Lm trebuie să iasă între b și B.',
  },
  explore: {
    intro: 'Trage de colțuri. Linia roșie e linia mijlocie. Sub desen vezi lungimea ei măsurată și calculul cu formula.',
    mount: exploreMount,
  },
  proof,
  example: ex,
  pitfalls: [
    {
      wrong: 'Lm = B + b',
      right: 'Lm = (B + b) : 2',
      why: 'Linia mijlocie e mai scurtă decât baza mare. B + b e mai lung decât ambele baze, deci clar ai uitat împărțirea la 2.',
    },
    {
      wrong: 'linia mijlocie = înălțimea, pentru că e „la mijloc”',
      right: 'Lm e paralelă cu bazele, iar h e perpendiculară pe ele',
      why: 'Sunt segmente diferite, cu direcții diferite. Când o problemă îți dă și h, de multe ori e doar o dată în plus.',
    },
    {
      wrong: 'MN unește mijloacele bazelor',
      right: 'MN unește mijloacele laturilor neparalele',
      why: 'Bazele sunt laturile paralele. Linia mijlocie le „ocolește”: pleacă de pe o latură neparalelă și ajunge pe cealaltă.',
    },
  ],
  exercises,
  quiz: lmQuiz,
};
