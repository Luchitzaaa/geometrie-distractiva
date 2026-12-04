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
import { g, sym } from '../../../core/glossary';
import { hitSeg, hitPoint } from '../explain-figure';
import { popBazaMare, popBazaMica, popLaturaAD, popLaturaBC } from '../popups';
import { etajera } from '../scenes/etajera';

// Literele din formulă sunt apăsabile: B, b și Lm se aprind și pe desen.
const LM = `${sym('Lm', 'Lm', 'linia-mijlocie-trapez')} = ${frac(`${sym('B', 'B', 'baza-mare')} + ${sym('b', 'b', 'baza-mica')}`, '2')}`;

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
      // ținte de apăsat: fiecare spune ce e și cât are acum
      hitSeg((m) => [m.v.A, m.v.B], 'baza mare AB', (m) => ({
        ...popBazaMare(m),
        short: 'Cea mai lungă dintre laturile paralele. În formula liniei mijlocii e B.',
        see: [{ chapter: 'trapez', lesson: 'ce-este-trapezul' }],
      }), 'B'),
      hitSeg((m) => [m.v.D, m.v.C], 'baza mică CD', (m) => ({
        ...popBazaMica(m),
        short: 'Cea mai scurtă dintre laturile paralele. În formula liniei mijlocii e b.',
      }), 'b'),
      hitSeg((m) => [m.M, m.N], 'linia mijlocie MN', (m) => ({
        title: 'linia mijlocie, MN',
        live: `Acum: MN = ${cmv(m.Lm)} = (${num(m.B)} + ${num(m.b)}) : 2`,
        short: 'Unește mijloacele laturilor neparalele. E paralelă cu bazele și are cât media lor.',
        long: `Bazele au ${cmv(m.B)} și ${cmv(m.b)}. Adunate dau ${cmv(m.B + m.b)}, iar jumătate din sumă este ${cmv(m.Lm)}.`,
        why: 'Pașii sunt mai jos, la „Demonstrație”: se prelungește DN până la baza mare și se folosește linia mijlocie dintr-un triunghi.',
        alt: 'Imaginează-ți că baza mică alunecă spre baza mare și crește pe drum. La jumătatea drumului are exact cât MN.',
      }), 'Lm'),
      hitSeg((m) => [m.v.A, m.v.D], 'latura neparalelă AD', (m) => ({
        ...popLaturaAD(m),
        live: `Acum: AD = ${cmv(m.AD)}, deci AM = MD = ${cmv(m.AD / 2)}`,
        short: 'Una dintre laturile care nu sunt baze. Pe ea stă M, chiar la mijloc. Lungimea ei nu intră în formula liniei mijlocii.',
      })),
      hitSeg((m) => [m.v.B, m.v.C], 'latura neparalelă BC', (m) => ({
        ...popLaturaBC(m),
        live: `Acum: BC = ${cmv(m.BC)}, deci BN = NC = ${cmv(m.BC / 2)}`,
        short: 'Cealaltă latură care nu e bază. Pe ea stă N, chiar la mijloc.',
      })),
      hitPoint((m) => m.M, 'punctul M', (m) => ({
        title: 'punctul M',
        live: `Acum: AM = MD = ${cmv(m.AD / 2)}`,
        short: 'Mijlocul laturii AD: o împarte în două bucăți egale. Liniuța simplă de pe desen arată bucățile egale.',
        long: `AD are ${cmv(m.AD)}. Jumătate înseamnă ${cmv(m.AD / 2)}, deci M stă la această distanță și de A, și de D.`,
        alt: 'Dacă ai îndoi o ață cât AD astfel încât capătul din A să ajungă peste D, îndoitura ar cădea în M.',
      })),
      hitPoint((m) => m.N, 'punctul N', (m) => ({
        title: 'punctul N',
        live: `Acum: BN = NC = ${cmv(m.BC / 2)}`,
        short: 'Mijlocul laturii BC. Liniuța dublă de pe desen arată cele două bucăți egale.',
        long: `BC are ${cmv(m.BC)}. Jumătate înseamnă ${cmv(m.BC / 2)}, deci N stă la această distanță și de B, și de C.`,
        alt: 'O furnică ce merge de la B la C a făcut jumătate din drum exact când ajunge în N.',
      })),
    ],
    // după ce s-a desenat trapezul, segmentul se plimbă singur între baze
    afterIntro: () => slide(),
    readout: (m) => [
      { label: 'B = AB', value: cmv(m.B) },
      { label: 'b = CD', value: cmv(m.b) },
      { label: 'MN măsurat', value: cmv(m.Lm), em: true },
    ],
    label: 'trapez pe care îl poți modifica; apasă pe o latură, pe linia mijlocie sau pe M și N ca să afli ce sunt',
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
  hypothesis: 'Trapez <i>ABCD</i>, <i>AB</i> ∥ <i>CD</i>; <i>M</i> mijlocul lui <i>AD</i>, <i>N</i> mijlocul lui <i>BC</i>.',
  conclusion: '<i>MN</i> ∥ <i>AB</i> ∥ <i>CD</i> și <i>MN</i> = (<i>B</i> + <i>b</i>) : 2.',
  academic: [
    {
      title: 'Linia mijlocie a trapezului',
      teorema: 'Linia mijlocie a unui trapez este paralelă cu bazele și are lungimea egală cu semisuma bazelor.',
      ipoteza: '<i>ABCD</i> trapez, <i>AB</i> ∥ <i>CD</i>; <i>M</i> mijlocul lui [<i>AD</i>], <i>N</i> mijlocul lui [<i>BC</i>].',
      concluzie: '<i>MN</i> ∥ <i>AB</i>, <i>MN</i> ∥ <i>CD</i> și <i>MN</i> = (<i>AB</i> + <i>CD</i>) : 2.',
      pasi: [
        'Fie <i>E</i> punctul în care dreapta <i>DN</i> taie dreapta <i>AB</i>.',
        'În Δ<i>DCN</i> și Δ<i>EBN</i>: <i>CN</i> = <i>BN</i> (<i>N</i> mijlocul lui [<i>BC</i>]), ∢<i>DNC</i> ≡ ∢<i>ENB</i> (opuse la vârf), ∢<i>DCN</i> ≡ ∢<i>EBN</i> (alterne interne, <i>CD</i> ∥ <i>BE</i>). Rezultă Δ<i>DCN</i> ≡ Δ<i>EBN</i> (U.L.U.).',
        'Deci <i>BE</i> = <i>CD</i> și <i>DN</i> = <i>NE</i>; <i>N</i> este mijlocul lui [<i>DE</i>].',
        '<i>B</i> este între <i>A</i> și <i>E</i>: punctele <i>D</i> și <i>E</i> sunt de o parte și de alta a dreptei <i>BC</i> (<i>N</i> e pe <i>BC</i> și între <i>D</i> și <i>E</i>), iar <i>A</i> e de aceeași parte cu <i>D</i>. Deci dreapta <i>BC</i> separă <i>A</i> de <i>E</i>, adică <i>B</i> e între ei. Așadar <i>AE</i> = <i>AB</i> + <i>BE</i> = <i>AB</i> + <i>CD</i>.',
        'În Δ<i>ADE</i>, <i>M</i> și <i>N</i> sunt mijloacele laturilor [<i>AD</i>] și [<i>DE</i>], deci <i>MN</i> este linie mijlocie: <i>MN</i> ∥ <i>AE</i> și <i>MN</i> = <i>AE</i> : 2 = (<i>AB</i> + <i>CD</i>) : 2.',
        '<i>AE</i> se află pe dreapta <i>AB</i>, deci <i>MN</i> ∥ <i>AB</i> ∥ <i>CD</i>. ∎',
      ],
    },
  ],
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
          text: `Pornim de la trapezul <i>ABCD</i>, cu <i>AB</i> ∥ <i>CD</i>. <i>M</i> e ${g('mijloc', 'mijlocul')} lui <i>AD</i>, iar <i>N</i> e mijlocul lui <i>BC</i>.`,
          because: "ipoteza e punctul de plecare: scriem ce se dă",
          focus: ['M-dot','N-dot'],
          why: 'Scriem întâi ce știm (ipoteza): trapez, baze paralele, M și N mijloace. Tot ce urmează trebuie să se sprijine doar pe aceste fapte.',
          apply: (s, a) => s.show(['tM', 'tM2', 'tN', 'tN2', 'M-dot', 'M-lbl', 'N-dot', 'N-lbl'], a),
        },
        {
          text: `Ducem dreapta <i>DN</i> și o ${g('prelungire', 'prelungim')} dincolo de <i>N</i>, până taie prelungirea bazei <i>AB</i> într-un punct <i>E</i>.`,
          because: "e o construcție ajutătoare: ne dă un triunghi mare ADE în care M și N sunt mijloace",
          focus: ['DE','BE'],
          why: 'Vrem să ajungem la un triunghi, pentru că despre linia mijlocie a triunghiului știm deja tot. Punctul E închide triunghiul ADE, în care MN va fi linie mijlocie.',
          apply: async (s, a) => {
            await s.show(['DE'], a);
            await s.show(['BE', 'E-dot', 'E-lbl'], a);
          },
        },
        {
          text: `Comparăm triunghiurile <i>DCN</i> și <i>EBN</i>. <i>CN</i> = <i>NB</i>, fiindcă <i>N</i> e mijloc. Unghiurile din <i>N</i> sunt ${g('unghiuri-opuse-la-varf', 'opuse la vârf')}. ∢<i>DCN</i> = ∢<i>EBN</i>, fiindcă sunt ${g('unghiuri-alterne-interne', 'alterne interne')} (<i>CD</i> ∥ <i>BE</i>). Deci triunghiurile sunt ${g('triunghiuri-congruente', 'congruente')} (${g('cazul-ulu', 'cazul ULU')}).`,
          because: "două unghiuri egale și latura dintre ele egală înseamnă triunghiuri congruente (cazul ULU); unghiurile opuse la vârf sunt egale; alternele interne sunt egale la paralele",
          focus: ['triDCN','triEBN'],
          why: 'Avem o latură egală (CN = NB) și unghiurile de la capetele ei egale. Exact asta cere cazul ULU, deci triunghiurile se suprapun perfect și toate celelalte elemente ies egale.',
          apply: (s, a) => s.show(['triDCN', 'triEBN', 'aN1', 'aN2', 'aC', 'aB'], a),
        },
        {
          text: 'Din congruență rezultă <i>BE</i> = <i>CD</i> = <i>b</i> și <i>DN</i> = <i>NE</i>. Deci <i>N</i> e și mijlocul segmentului <i>DE</i>.',
          because: "în triunghiuri congruente, laturile corespunzătoare sunt egale",
          focus: ['BE'],
          why: 'În triunghiuri congruente, laturile care se suprapun sunt egale. BE se suprapune peste CD, iar NE peste ND. Așa aflăm lungimea lui BE fără s-o măsurăm.',
          apply: async (s, a) => {
            s.emph(['BE']);
            await s.show(['lblBE', 'tDN', 'tNE'], a);
          },
        },
        {
          text: `Acum ne uităm la triunghiul mare <i>ADE</i>. <i>M</i> e mijlocul lui <i>AD</i>, <i>N</i> e mijlocul lui <i>DE</i>, deci <i>MN</i> e ${g('linia-mijlocie-triunghi', 'linie mijlocie în triunghi')}: e paralelă cu <i>AE</i> și are jumătate din lungimea lui.`,
          because: "linia mijlocie a unui triunghi unește mijloacele a două laturi, e paralelă cu a treia și are jumătate din ea",
          focus: ['MN'],
          why: 'Folosim o teoremă deja demonstrată, cea despre linia mijlocie a triunghiului. M și N sunt mijloacele a două laturi ale triunghiului ADE, deci se aplică.',
          apply: async (s, a) => {
            s.hide(['triDCN', 'triEBN', 'aN1', 'aN2', 'aC', 'aB']);
            await s.show(['triADE'], a);
            await s.show(['MN'], a);
          },
        },
        {
          text: 'Dar <i>AE</i> = <i>AB</i> + <i>BE</i> = <i>B</i> + <i>b</i>. Așa că <b><i>MN</i> = (<i>B</i> + <i>b</i>) : 2</b>, iar <i>MN</i> ∥ <i>AB</i> ∥ <i>CD</i>.',
          because: "B e între A și E (vezi varianta academică, pasul 4), deci AE = AB + BE = B + b",
          focus: ['lblAE'],
          why: 'AE e format din AB și BE puse cap la cap, pe aceeași dreaptă. Știm AB = B și, de la pasul 4, BE = b. Punem asta în MN = AE : 2.',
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
      `${g('perimetru', 'Perimetrul')} e suma tuturor laturilor: ${calc(`P = ${n(B)} + ${n(BC)} + ${n(b)} + ${n(AD)} = ${n(P)} cm`)}`,
    ],
    why: [
      'Necunoscuta CD apare în formula liniei mijlocii, alături de date pe care le avem. Formula leagă ce știm de ce căutăm.',
      'Înlocuim fiecare literă cu valoarea ei. Rămâne o singură necunoscută, CD.',
      'Dacă un număr împărțit la 2 dă 10, numărul e 2 · 10 = 20. Desfacem împărțirea înmulțind cu 2.',
      'Din suma AB + CD = 20 scădem partea cunoscută, AB = 14. Ce rămâne e CD.',
      'Perimetrul cere toate cele patru laturi. Abia acum le știm pe toate, inclusiv CD.',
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
        help: { words: `Linia mijlocie unește mijloacele laturilor neparalele. Are media bazelor.`, life: `Pui o bară la jumătatea înălțimii unui trapez, de la o latură la cealaltă. Lungimea ei e media celor două baze.`, steps: [`Bazele: ${n(B)} cm și ${n(b)} cm.`, `Lm = (B + b) : 2.`, `${n(B + b)} : 2.`, `Lm = ${n(Lm)} cm.`] },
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
        help: { words: `Lm = (B + b) : 2. Cunoști linia mijlocie și baza mare.`, life: `Știi media a două baze și una dintre ele. Afli cealaltă.`, steps: [`B + b = 2 · ${n(Lm)} = ${n(2 * Lm)}.`, `b = ${n(2 * Lm)} − B.`, `b = ${n(2 * Lm)} − ${n(B)}.`, `Baza mică are ${n(b)} cm.`] },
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
          { value: P / 4, msg: 'Un trapez nu are toate laturile egale, deci P : 4 nu înseamnă nimic aici.' },
        ],
        hints: [
          'Perimetrul = baza mare + baza mică + cele două laturi neparalele.',
          `Deci B + b = ${n(P)} − ${n(l1)} − ${n(l2)} = ${n(B + b)}.`,
          'Linia mijlocie e jumătate din suma bazelor.',
        ],
        help: { words: `Perimetrul = B + b + cele două laturi neparalele. Lm = (B + b) : 2.`, life: `Din gardul unui teren în formă de trapez scazi laturile oblice. Ce rămâne sunt cele două baze.`, steps: [`B + b = ${n(P)} − ${n(l1)} − ${n(l2)} = ${n(B + b)}.`, `Lm = (B + b) : 2.`, `${n(B + b)} : 2.`, `Lm = ${n(Lm)} cm.`] },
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
    <p>Ia ${g('mijloc', 'mijlocul')} fiecărei ${g('latura-neparalela', 'laturi neparalele')}: <i>M</i> pe <i>AD</i> și <i>N</i> pe <i>BC</i>.
    Segmentul <i>MN</i> se numește ${g('linia-mijlocie-trapez', '<b>linia mijlocie</b>')} a ${g('trapez', 'trapezului')}.</p>
    <p>La orice trapez sunt adevărate două lucruri: <i>MN</i> e <b>${g('paralele', 'paralelă')} cu bazele</b>, iar lungimea ei e <b>jumătate din suma bazelor</b>.</p>
    <p>Apasă pe literele din formulă: se aprind și pe desen.</p>`,
  formula: `${LM}<small>adică ${g('media', 'media bazelor')}</small>`,
  margin: {
    statement: 'Lm stă exact la jumătatea drumului dintre b și B. De exemplu, cu b = 4 și B = 10 iese Lm = 7.',
    explore: 'Lipit de baza mică, segmentul are b. Lipit de baza mare, are B.',
    proof: 'Ține minte trucul cu punctul E: prelungești un segment până întâlnește dreapta unei baze.',
    pitfalls: 'Verificare rapidă: Lm trebuie să iasă între b și B.',
  },
  explore: {
    intro: 'Trage de colțuri. Linia roșie e linia mijlocie. Apasă pe o latură, pe linia mijlocie sau pe <i>M</i> și <i>N</i>: afli ce sunt și cât au acum.',
    mount: exploreMount,
  },
  lifeScene: etajera,
  links: {
    needs: [
      { chapter: 'trapez', lesson: 'ce-este-trapezul', why: ': ce sunt bazele și laturile neparalele.' },
      { chapter: 'paralelogram', lesson: 'linia-mijlocie-in-triunghi', why: ': demonstrația se sprijină pe linia mijlocie a unui triunghi.' },
    ],
    next: [
      { chapter: 'trapez', lesson: 'aria-si-perimetrul', why: ': aria trapezului e linia mijlocie înmulțită cu înălțimea.' },
      { chapter: 'trapez', lesson: 'segmentul-dintre-diagonale', why: ': segmentul dintre mijloacele diagonalelor stă chiar pe linia mijlocie.' },
    ],
  },
  proof,
  example: ex,
  pitfalls: [
    {
      wrong: 'B = 10, b = 4, deci Lm = 10 + 4 = 14 cm.',
      why: 'Linia mijlocie nu poate fi mai lungă decât baza mare. Lipsește împărțirea la 2.',
      right: 'Lm = (10 + 4) : 2 = 7 cm.',
    },
    {
      wrong: 'h = 5 cm, deci și linia mijlocie are 5 cm, că e „la mijloc”.',
      why: 'Sunt segmente diferite: linia mijlocie e paralelă cu bazele, iar înălțimea e perpendiculară pe ele.',
      right: 'Cu B = 10 și b = 4: Lm = (10 + 4) : 2 = 7 cm, oricât ar fi h.',
    },
    {
      wrong: 'MN unește mijlocul lui AB cu mijlocul lui CD.',
      why: 'AB și CD sunt bazele. Linia mijlocie nu pornește de pe ele.',
      right: 'MN unește mijlocul lui AD cu mijlocul lui BC, adică mijloacele laturilor neparalele.',
    },
  ],
  exercises,
  quiz: lmQuiz,
};
