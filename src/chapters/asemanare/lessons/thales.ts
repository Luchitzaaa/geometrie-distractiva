// Segmente proporționale, teorema lui Thales și reciproca ei.
import type { LessonDef, ProofDef, LifeScene } from '../../../core/types';
import { dragFig, segOv, dotOv, textOv } from '../../../core/dragfig';
import { PolyScene } from '../../../core/polyscene';
import { Scene } from '../../../core/scene';
import { s, line, text } from '../../../core/svg';
import { type Pt, pt, lerp, mid, clamp } from '../../../core/geometry';
import { approx, num } from '../../../core/format';
import { g } from '../../../core/glossary';
import { lenCm, cmText } from '../../common';
import { slider, visual } from '../../numere-reale/kit';
import { calc, ratioText, paramOf, dragCut, cutStart, cutSketch, side, numQ, ex, choiceQ, link } from '../kit';

const ratioProof: ProofDef = {
  hypothesis: `segmentele AB și CD au lungimile a și b, în aceeași unitate; d este un divizor comun al lui a și b.`,
  conclusion: `AB/CD = (a : d)/(b : d), adică fracția a/b simplificată cu d.`,
  academic: [
    {
      title: 'Raportul nu depinde de unitate',
      teorema: `Raportul a două segmente nu depinde de unitatea de măsură.`,
      ipoteza: `AB = a·u, CD = b·u, unde u este o unitate de măsură; v = u : d este altă unitate (d natural nenul).`,
      concluzie: `AB/CD are aceeași valoare în ambele unități.`,
      pasi: [
        `În unitatea u: AB/CD = (a·u)/(b·u) = a/b.`,
        `În unitatea v: AB = (a·d)·v, CD = (b·d)·v, deci AB/CD = (a·d)/(b·d) = a/b.`,
        `Cele două valori coincid. ∎`,
      ],
    },
  ],
  intro: 'Măsurăm cele două segmente cu aceeași unitate.',
  otherLabel: 'cu alte segmente',
  build(variant) {
    const [a, b, d] = [
      [6, 9, 3],
      [8, 10, 2],
      [4, 10, 2],
    ][variant % 3];
    const sc = new Scene(400, 190, 'două segmente măsurate cu aceeași unitate', false);
    const unit = 300 / Math.max(a, b);
    for (const [id, y, len, name] of [['a', 55, a, 'AB'], ['b', 125, b, 'CD']] as const) {
      sc.add(id, line(pt(60, y), pt(60 + len * unit, y), 'ink-line'), 'main', true);
      sc.add(`${id}n`, text(pt(32, y + 5), name, 'lbl vlbl'), 'labels', true);
      sc.add(`${id}v`, text(pt(60 + (len * unit) / 2, y - 14), `${len} cm`, 'lbl val'), 'labels', true);
      for (const x of [0, len]) sc.add(`${id}e${x}`, line(pt(60 + x * unit, y - 8), pt(60 + x * unit, y + 8), 'ink-line'), 'marks', true);
      for (let i = d; i < len; i += d) sc.add(`${id}c${i}`, line(pt(60 + i * unit, y - 8), pt(60 + i * unit, y + 8), 'em-line'), 'marks');
    }
    sc.add('res', text(pt(200, 172), `AB : CD = ${a / d} : ${b / d}`, 'lbl val em'), 'labels');
    const cuts = (id: string, len: number) => Array.from({ length: len / d - 1 }, (_, i) => `${id}c${(i + 1) * d}`);
    return {
      scene: sc,
      steps: [
        { text: `Alegem unitatea de ${d} cm: intră exact în ambele segmente.`, why: `${d} divide și ${a}, și ${b}.`, apply: () => undefined },
        { text: `<i>AB</i> are ${a / d} unități, iar <i>CD</i> are ${b / d}.`, why: 'Numărăm bucățile egale.', apply: (s2, an) => s2.show([...cuts('a', a), ...cuts('b', b)], an) },
        { text: `Raportul lor este ${calc(`AB/CD = ${a}/${b} = ${ratioText(a, b)}`)}`, why: 'Raportul nu depinde de unitatea aleasă: simplificarea fracției arată același lucru.', apply: (s2, an) => s2.show(['res'], an) },
      ],
    };
  },
};

const photo: LifeScene = {
  title: 'Poza mărită',
  intro: 'Mărești o poză fără să o deformezi: lățimea și înălțimea se înmulțesc cu același număr.',
  mount(host) {
    let w = 4;
    const draw = visual(host, {
      h: 230,
      label: 'o fotografie de 4 pe 3 mărită proporțional',
      hint: 'mărește poza',
      grid: false,
      controls: [slider('lățimea (cm)', 4, 12, w, (v) => ((w = v), draw()), num, 4)],
      render(bd, info) {
        // la 12 cm poza are 216 × 162 unități și încape în desenul de 230
        const k = 18;
        const ht = (w * 3) / 4;
        bd.layer('main').appendChild(s('rect', { x: 200 - (w * k) / 2, y: 200 - ht * k, width: w * k, height: ht * k, class: 'box' }));
        bd.layer('labels').append(text(pt(200, 218), `${w} cm`, 'lbl val'), text(pt(200 + (w * k) / 2 + 24, 200 - (ht * k) / 2), `${num(ht)} cm`, 'lbl val'));
        info.innerHTML = `Lățime : înălțime = ${w} : ${num(ht)} = <b>4 : 3</b>, la orice mărime.`;
      },
    });
  },
};

export const segmenteLesson: LessonDef = {
  id: 'segmente-proportionale',
  title: 'Segmente proporționale',
  short: 'AB/CD = MN/PQ',
  kind: 'full',
  scope: 'orice segmente',
  statement: `<p>${g('raport-segmente', 'Raportul a două segmente')} este raportul lungimilor lor, măsurate cu aceeași unitate.</p>
    <p>Segmentele <i>AB</i>, <i>CD</i> și <i>MN</i>, <i>PQ</i> sunt ${g('segmente-proportionale', 'proporționale')} dacă <i>AB</i>/<i>CD</i> = <i>MN</i>/<i>PQ</i>.</p>
    <p>Într-o proporție, <b>produsul mezilor e egal cu produsul extremilor</b>.</p>`,
  formula: 'AB/CD = MN/PQ ⇒ AB · PQ = CD · MN',
  margin: { statement: 'Raportul nu are unitate de măsură.', pitfalls: 'Întâi treci lungimile în aceeași unitate.' },
  explore: {
    title: 'Schimbă lungimile',
    intro: 'Trage de capetele <i>B</i> și <i>D</i>. Raportul se scrie simplificat.',
    mount(host) {
      const move = (y: number, to: Pt) => pt(clamp(Math.round((to.x - 60) / 20), 1, 14) * 20 + 60, y);
      const n = (p: Pt) => Math.round((p.x - 60) / 20);
      host.appendChild(
        dragFig({
          h: 190,
          start: { A: pt(60, 60), B: pt(180, 60), C: pt(60, 130), D: pt(240, 130) },
          movable: ['B', 'D'],
          drag: (p, name, to) => ({ ...p, [name]: move(p[name].y, to) }),
          overlays: [segOv((p) => [p.A, p.B]), segOv((p) => [p.C, p.D], 'em-line'), textOv((p) => ({ at: pt(mid(p.A, p.B).x, 40), t: `${n(p.B)} u` })), textOv((p) => ({ at: pt(mid(p.C, p.D).x, 158), t: `${n(p.D)} u` }), 'lbl val em')],
          readout: (p) => [
            { label: 'AB/CD', value: `${n(p.B)}/${n(p.D)}${ratioText(n(p.B), n(p.D)) !== `${n(p.B)}/${n(p.D)}` ? ` = ${ratioText(n(p.B), n(p.D))}` : ''}`, em: true },
          ],
          check: () => 'Perechi diferite pot avea același raport: 6 și 9 se compară la fel ca 4 și 6.',
        }).el,
      );
    },
  },
  proof: ratioProof,
  example: {
    problem: '<p>Segmentele <i>AB</i>, <i>CD</i>, <i>MN</i>, <i>PQ</i> sunt proporționale: <i>AB</i>/<i>CD</i> = <i>MN</i>/<i>PQ</i>. Știm <i>AB</i> = 6 cm, <i>CD</i> = 9 cm și <i>MN</i> = 8 cm. Află <i>PQ</i>.</p>',
    steps: [`${calc('6/9 = 8/PQ')}`, `${calc('6 · PQ = 9 · 8 = 72')}`, `${calc('PQ = 72 : 6 = 12 cm')}`],
    why: ['Scriem proporția cu necunoscuta.', 'Produsul extremilor e egal cu produsul mezilor.', 'Împărțim la 6.'],
    answer: 'Răspuns: <span class="mono">PQ = 12 cm</span>.',
  },
  pitfalls: [
    {
      wrong: 'AB = 2 dm și CD = 5 cm, deci AB/CD = 2/5.',
      why: 'Lungimile trebuie puse în aceeași unitate înainte de a face raportul.',
      right: 'AB are 20 cm, deci raportul este 20 : 5 = 4.',
    },
    {
      wrong: 'Din 6/9 = 8/PQ rezultă PQ = 8 + 3 = 11 cm.',
      why: 'Într-o proporție se înmulțește în cruce. Aceeași diferență nu păstrează raportul.',
      right: '6 · PQ = 9 · 8, iar 9 · 8 = 72, deci PQ = 72 : 6 = 12 cm.',
    },
    {
      wrong: 'AM = 6 cm și MB = 4 cm, deci AM/AB = 6/4.',
      why: 'AB este tot segmentul, nu bucata MB.',
      right: 'AB = 6 + 4 = 10 cm, deci AM : AB este 6 : 10, adică 3 : 5.',
    },
  ],
  exercises: [
    { id: 'sp-proportie', make: (rng) => { const m = rng.int(2, 6); let n = rng.int(2, 9); if (n === m) n++; const u = rng.int(2, 5); const v = u + rng.int(1, 4); return ex(numQ(`<p><i>AB</i>/<i>CD</i> = <i>MN</i>/<i>PQ</i>, cu <i>AB</i> = ${m * u} cm, <i>CD</i> = ${n * u} cm, <i>MN</i> = ${m * v} cm. Cât are <i>PQ</i>?</p>`, n * v, `<p>${calc(`PQ = ${n * u} · ${m * v} : ${m * u} = ${n * v} cm`)}</p>`, [[m * v + (n - m) * u, 'Se înmulțește, nu se adună diferența.']]), 'Scrie proporția.', 'Produsul extremilor = produsul mezilor.', `${m * u} · PQ = ${n * u} · ${m * v}. Împarte la ${m * u}.`, { words: `Dintr-o proporție, produsul extremilor e egal cu produsul mezilor.`, life: `O rețetă pentru 2 persoane. Pentru 4 persoane dublezi toate cantitățile.`, steps: [`Scrii proporția: AB/CD = MN/PQ.`, `${m * u} · PQ = ${n * u} · ${m * v}.`, `PQ = ${n * u} · ${m * v} : ${m * u}.`, `PQ = ${n * v} cm.`] }); } },
    { id: 'sp-unitati', make: (rng) => { const k = rng.int(2, 8); const c = rng.int(2, 9); return ex(numQ(`<p><i>AB</i> = ${num((k * c) / 10)} dm și <i>CD</i> = ${c} cm. Cât este raportul <i>AB</i>/<i>CD</i>?</p>`, k, `<p><i>AB</i> = ${k * c} cm, deci raportul e ${k * c} : ${c} = ${k}.</p>`, [[k / 10, 'Transformă întâi decimetrii în centimetri.']], ''), 'Aceeași unitate.', '1 dm = 10 cm.', `AB = ${k * c} cm.`, { words: `Raportul se face între lungimi în aceeași unitate. Trece dm în cm.`, life: `Nu compari metri cu centimetri. Treci totul în aceeași unitate.`, steps: [`1 dm = 10 cm.`, `AB = ${k * c} cm.`, `Raportul = ${k * c} : ${c}.`, `Raportul este ${k}.`] }); } },
    { id: 'sp-parti', make: (rng) => { const m = rng.int(1, 5); const n = m + rng.int(1, 5); const u = rng.int(2, 6); return ex(numQ(`<p>Punctul <i>M</i> e pe segmentul <i>AB</i> = ${(m + n) * u} cm, cu <i>AM</i>/<i>MB</i> = ${m}/${n}. Cât are <i>AM</i>?</p>`, m * u, `<p>Împărțim segmentul în ${m + n} părți egale de ${u} cm. <i>AM</i> are ${m === 1 ? 'o parte' : `${m} părți`}, deci <i>AM</i> = ${m * u} cm.</p>`, [[n * u, 'Aceasta e MB.'], [(((m + n) * u) * m) / n, 'Raportul compară AM cu MB, nu cu tot segmentul.']]), `Segmentul are ${m} + ${n} părți.`, 'Află cât are o parte.', m === 1 ? 'AM este o parte.' : `AM are ${m} părți.`, { words: `Raportul AM/MB arată părți egale. Împarți segmentul în ${m + n} părți.`, life: `O ciocolată împărțită în pătrățele egale: primul copil ia ${m}, al doilea ${n}.`, steps: [`Segmentul are ${m} + ${n} = ${m + n} părți.`, `O parte = ${(m + n) * u} : ${m + n} = ${u} cm.`, `${m === 1 ? 'AM are o parte' : `AM are ${m} părți`}: ${m} · ${u}.`, `AM = ${m * u} cm.`] }); } },
  ],
  quiz: [
    { id: 'sp-q-raport', make: (rng) => { const m = rng.int(2, 6); const u = rng.int(2, 7); const n = m + 1; return choiceQ(`<p><i>AB</i> = ${m * u} cm, <i>CD</i> = ${n * u} cm. Raportul <i>AB</i>/<i>CD</i> este:</p>`, `${m}/${n}`, [[`${n}/${m}`, 'Ai inversat segmentele.'], [`${u} cm`, 'Raportul nu e diferența și nu are unitate.']], `${m * u}/${n * u} = ${m}/${n}: simplificăm cu ${u}.`); } },
    { id: 'sp-q-prod', make: () => choiceQ('<p>Din <i>a</i>/<i>b</i> = <i>c</i>/<i>d</i> rezultă:</p>', 'a · d = b · c', [['a · c = b · d', 'Se înmulțesc în cruce.'], ['a + d = b + c', 'Egale sunt produsele, nu sumele.']], 'Produsul extremilor = produsul mezilor.') },
    { id: 'sp-q-calc', make: (rng) => { const u = rng.int(2, 9); return numQ(`<p>Află <i>x</i> din <i>x</i>/${3 * u} = 2/3.</p>`, 2 * u, `<p>${calc(`x = ${3 * u} · 2 : 3 = ${2 * u}`)}</p>`, [[(9 * u) / 2, 'Verifică ordinea: x e la numărător.']], ''); } },
  ],
  lifeScene: photo,
  links: { next: [link('teorema-lui-thales', ': paralele care taie segmente proporționale.')] },
};

const T_VARIANTS = [
  [5, 2],
  [4, 1],
  [5, 3],
];

const thalesProof: ProofDef = {
  hypothesis: `ΔABC; M ∈ (AB), N ∈ (AC), MN ∥ BC; AB e împărțit în n părți egale, M la m părți de A.`,
  conclusion: `AM/MB = AN/NC = m/(n − m).`,
  academic: [
    {
      title: 'Verificare pe un caz',
      teorema: `Dacă MN ∥ BC, M ∈ (AB), N ∈ (AC), atunci AM/MB = AN/NC (se admite fără demonstrație).`,
      ipoteza: `ΔABC, M ∈ (AB) cu AM/AB = m/n (m < n naturale), MN ∥ BC, N ∈ (AC).`,
      concluzie: `AM/MB = AN/NC = m/(n − m).`,
      pasi: [
        `Împărțim [AB] în n segmente congruente cu punctele A = P₀, P₁, …, Pₙ = B; M = Pₘ.`,
        `Ducem prin fiecare Pᵢ paralela Dᵢ la BC.`,
        `Paralelele Dᵢ taie [AB] în segmente congruente. Prin teorema paralelelor echidistante (admisă), ele taie și [AC] în n segmente congruente.`,
        `N = Dₘ ∩ AC este al m-lea punct de diviziune: AN : NC = m : (n − m) = AM : MB. ∎`,
        `Verificarea acoperă doar cazul AM/AB rațional. Cazul general nu e demonstrat aici: în gimnaziu teorema se admite.`,
      ],
    },
  ],
  intro: 'Teorema se folosește fără demonstrație. O putem totuși verifica cu paralele echidistante, o proprietate pe care o luăm ca adevărată.',
  otherLabel: 'cu alt raport',
  build(variant) {
    const [n, m] = T_VARIANTS[variant % T_VARIANTS.length];
    const A = pt(170, 36);
    const B = pt(50, 240);
    const C = pt(350, 240);
    const P = new PolyScene({ A, B, C }, { shape: ['A', 'B', 'C'], label: 'teorema lui Thales cu paralele echidistante' });
    for (let i = 1; i < n; i++) {
      const x = lerp(A, B, i / n);
      const y = lerp(A, C, i / n);
      if (i !== m) P.seg(`q${i}`, x, y, 'aux dashed', 'aux');
      P.sc.add(`d${i}`, s('circle', { cx: x.x, cy: x.y, r: 3, class: 'pt' }), 'marks');
      P.sc.add(`e${i}`, s('circle', { cx: y.x, cy: y.y, r: 3, class: 'pt' }), 'marks');
    }
    const M = lerp(A, B, m / n);
    const N = lerp(A, C, m / n);
    P.point('M', M, 'M', C, 16).point('N', N, 'N', B, 16).seg('MN', M, N, 'em-line');
    const idx = Array.from({ length: n - 1 }, (_, i) => i + 1);
    return {
      scene: P.sc,
      steps: [
        { text: `Împărțim <i>AB</i> în ${n} părți egale.`, why: 'Alegem un M care cade exact într-un punct de diviziune.', apply: (s2, a) => s2.show(idx.map((i) => `d${i}`), a) },
        { text: 'Prin fiecare punct ducem o paralelă la <i>BC</i>.', why: 'Prin fiecare punct trece o singură paralelă la BC (axioma paralelelor).', apply: (s2, a) => s2.show(idx.filter((i) => i !== m).map((i) => `q${i}`), a) },
        { text: `Ele împart și <i>AC</i> în ${n} părți egale.`, why: 'Paralelele taie AB în segmente egale, deci (teorema paralelelor echidistante, din programă, fără demonstrație) taie și AC în segmente egale.', apply: (s2, a) => s2.show(idx.map((i) => `e${i}`), a) },
        { text: `Paralela prin <i>M</i> lasă ${m} ${m === 1 ? 'parte' : 'părți'} sus și ${n - m} jos, pe ambele laturi: ${calc(`AM/MB = AN/NC = ${m}/${n - m}`)}`, why: 'Numărăm părțile egale de fiecare latură.', apply: (s2, a) => s2.show(['MN', 'M-dot', 'M-lbl', 'N-dot', 'N-lbl'], a) },
      ],
    };
  },
};

const cutReadout = (p: Record<string, Pt>) => [
  { label: 'AM / MB', value: num(paramOf(p.A, p.B, p.M) / (1 - paramOf(p.A, p.B, p.M))), em: true },
  { label: 'AN / NC', value: num(paramOf(p.A, p.C, p.N) / (1 - paramOf(p.A, p.C, p.N))), em: true },
  { label: 'AM, MB', value: `${cmText(lenCm(p.A, p.M))} și ${cmText(lenCm(p.M, p.B))}` },
  { label: 'AN, NC', value: `${cmText(lenCm(p.A, p.N))} și ${cmText(lenCm(p.N, p.C))}` },
];

const notebook: LifeScene = {
  title: 'Împarte un băț în părți egale',
  intro: 'Pune un bețișor oblic peste liniile caietului. Liniile sunt paralele echidistante, deci taie bățul în bucăți egale, oricât l-ai înclina.',
  mount(host) {
    let dx = 120;
    const draw = visual(host, {
      h: 220,
      label: 'un segment oblic peste liniile caietului',
      hint: 'înclină bățul',
      grid: false,
      controls: [slider('înclinare', 0, 260, dx, (v) => ((dx = v), draw()), num, 20)],
      render(bd, info) {
        for (let i = 0; i < 6; i++) bd.layer('aux').appendChild(line(pt(20, 30 + i * 32), pt(380, 30 + i * 32), 'plane-grid'));
        const a = pt(200 - dx / 2, 30);
        const b = pt(200 + dx / 2, 190);
        bd.layer('main').appendChild(line(a, b, 'em-line'));
        for (let i = 0; i < 6; i++) {
          const q = lerp(a, b, i / 5);
          bd.layer('marks').appendChild(s('circle', { cx: q.x, cy: q.y, r: 4, class: 'pt' }));
        }
        info.innerHTML = `Cinci bucăți egale de câte ${approx(Math.hypot(dx, 160) / 5 / 40)} cm.`;
      },
    });
  },
};

export const thalesLesson: LessonDef = {
  id: 'teorema-lui-thales',
  title: 'Teorema lui Thales',
  short: 'MN ∥ BC ⇒ AM/MB = AN/NC',
  kind: 'full',
  scope: 'paralelă la o latură',
  statement: `<p>${g('paralele-echidistante', 'Paralelele echidistante')} (la distanțe egale) taie pe orice ${g('secanta', 'secantă')} segmente egale.</p>
    <p>${g('teorema-thales', 'Teorema lui Thales')}: o paralelă la o latură a unui triunghi, care taie celelalte două laturi, determină pe ele <b>segmente proporționale</b>.</p>
    <p>Pe amândouă le folosim fără demonstrație.</p>`,
  formula: 'MN ∥ BC ⇒ AM/MB = AN/NC',
  margin: { statement: 'Sunt adevărate și AM/AB = AN/AC, și MB/AB = NC/AC.', pitfalls: 'Aceeași ordine pe ambele laturi.' },
  explore: {
    title: 'Mută paralela',
    intro: 'Trage de punctul <i>M</i> sau de vârfuri. <i>MN</i> rămâne paralelă cu <i>BC</i>.',
    mount(host) {
      host.appendChild(
        dragFig({
          start: cutStart(0.4),
          movable: ['A', 'B', 'C', 'M'],
          noLabel: ['M', 'N'],
          drag: dragCut(true),
          shape: ['A', 'B', 'C'],
          overlays: [segOv((p) => [p.M, p.N], 'em-line'), dotOv((p) => p.M, 'M', pt(-16, -6)), dotOv((p) => p.N, 'N', pt(16, -6))],
          readout: cutReadout,
          check: () => 'Cele două rapoarte sunt mereu egale.',
        }).el,
      );
    },
  },
  proof: thalesProof,
  example: {
    problem: '<p>În triunghiul <i>ABC</i>, <i>MN</i> ∥ <i>BC</i>, cu <i>M</i> pe <i>AB</i> și <i>N</i> pe <i>AC</i>. <i>AM</i> = 4 cm, <i>MB</i> = 6 cm, <i>AN</i> = 6 cm. Află <i>NC</i> și <i>AC</i>.</p>',
    figure: () => cutSketch([side('A', 'M', '4'), side('M', 'B', '6'), side('A', 'N', '6'), side('N', 'C', '?', true)], 0.4),
    steps: [`Thales: ${calc('AM/MB = AN/NC')}`, `${calc('4/6 = 6/NC, deci NC = 36 : 4 = 9 cm')}`, `${calc('AC = 6 + 9 = 15 cm')}`],
    why: ['MN este paralelă cu BC.', 'Înmulțim în cruce.', 'N este între A și C.'],
    answer: 'Răspuns: <span class="mono">NC = 9 cm, AC = 15 cm</span>.',
  },
  pitfalls: [
    {
      wrong: 'AM = 4, MB = 6, AN = 6, deci 4/6 = NC/6.',
      why: 'Pe ambele laturi mergi în aceeași ordine: întâi bucata de lângă A.',
      right: 'AM/MB = AN/NC, deci 4 · NC = 36, iar NC = 36 : 4 = 9.',
    },
    {
      wrong: 'AM = 4, AB = 10, AN = 6, NC = 9, deci AM/AB = AN/NC, adică 4/10 = 6/9.',
      why: 'La AM/AB se potrivește AN/AC. La AM/MB se potrivește AN/NC. Nu le amesteca.',
      right: 'AM/AB = AN/AC, adică 4/10 = 6/15. Sau AM/MB = AN/NC, adică 4/6 = 6/9.',
    },
    {
      wrong: 'AM = 4, MB = 6, AN = 6, deci NC = 6 + 2 = 8.',
      why: 'MB este cu 2 mai mare decât AM, dar proporția cere același raport, nu aceeași diferență.',
      right: 'NC = 6 · 6 : 4 = 9.',
    },
  ],
  exercises: [
    { id: 'th-nc', make: (rng) => { const m = rng.int(2, 5); let n = rng.int(2, 7); if (n === m) n++; const u = rng.int(1, 4); const v = u + rng.int(1, 3); return ex(numQ(`<p><i>MN</i> ∥ <i>BC</i>, <i>AM</i> = ${m * u} cm, <i>MB</i> = ${n * u} cm, <i>AN</i> = ${m * v} cm. Cât are <i>NC</i>?</p>`, n * v, `<p>${calc(`${m * u}/${n * u} = ${m * v}/NC ⇒ NC = ${n * v} cm`)}</p>`, [[m * v + (n - m) * u, 'Nu aduna diferența: lucrează cu rapoarte.']], 'cm', () => cutSketch([side('A', 'M', m * u), side('M', 'B', n * u), side('A', 'N', m * v), side('N', 'C', '?', true)], m / (m + n))), 'Scrie teorema lui Thales.', 'AM/MB = AN/NC.', `${m * u}/${n * u} = ${m * v}/NC. Înmulțește în cruce.`, { words: `Dacă MN ∥ BC, segmentele de pe laturi sunt proporționale: AM/MB = AN/NC.`, life: `Tai un triunghi de carton cu o linie paralelă cu o latură. Linia împarte celelalte două laturi în același raport.`, steps: [`Scrii teorema lui Thales: AM/MB = AN/NC.`, `${m * u}/${n * u} = ${m * v}/NC.`, `NC = ${n * u} · ${m * v} : ${m * u}.`, `NC = ${n * v} cm.`] }); } },
    { id: 'th-ac', make: (rng) => { const m = rng.int(2, 5); const t = m + rng.int(1, 5); const u = rng.int(1, 4); const v = u + rng.int(1, 3); return ex(numQ(`<p>În triunghiul <i>ABC</i>, <i>M</i> ∈ (<i>AB</i>) și <i>N</i> ∈ (<i>AC</i>). <i>MN</i> ∥ <i>BC</i>, <i>AM</i> = ${m * u} cm, <i>AB</i> = ${t * u} cm, <i>AN</i> = ${m * v} cm. Cât are <i>AC</i>?</p>`, t * v, `<p>${calc(`AM/AB = AN/AC ⇒ AC = ${t * v} cm`)}</p>`, [[(t - m) * v, 'Aceasta e NC. Se cere toată latura.']]), 'Aici ai laturile întregi.', 'AM/AB = AN/AC.', `${m * u}/${t * u} = ${m * v}/AC. Înmulțește în cruce.`, { words: `Cu MN ∥ BC, avem AM/AB = AN/AC. Aici folosești laturile întregi.`, life: `Un triunghi mic tăiat dintr-unul mare, cu paralela MN. Raportul e același pe ambele laturi.`, steps: [`Scrii: AM/AB = AN/AC.`, `${m * u}/${t * u} = ${m * v}/AC.`, `AC = ${t * u} · ${m * v} : ${m * u}.`, `AC = ${t * v} cm.`] }); } },
    { id: 'th-paralele', make: (rng) => { const k = rng.int(3, 7); const u = rng.int(2, 9); return ex(numQ(`<p>${k + 1} paralele echidistante taie o secantă în ${k} segmente. Pe secanta <i>d</i>, segmentul dintre două paralele vecine are ${u} cm. Cât are pe <i>d</i> distanța dintre prima și ultima paralelă?</p>`, k * u, `<p>Toate cele ${k} segmente sunt egale: ${k} · ${u} = ${k * u} cm.</p>`, [[(k + 1) * u, 'Între ' + (k + 1) + ' paralele sunt ' + k + ' segmente.']]), 'Segmentele de pe aceeași secantă sunt egale.', `Sunt ${k} segmente.`, 'Înmulțește.', { words: `Paralele echidistante taie secanta în segmente egale.`, life: `Treptele unei scări sunt la distanțe egale. Între ${k + 1} trepte sunt ${k} distanțe egale.`, steps: [`Sunt ${k} segmente egale.`, `Fiecare are ${u} cm.`, `${k} · ${u}.`, `Distanța este ${k * u} cm.`] }); } },
  ],
  quiz: [
    { id: 'th-q-egal', make: () => choiceQ('<p>În triunghiul <i>ABC</i>, <i>M</i> ∈ (<i>AB</i>) și <i>N</i> ∈ (<i>AC</i>). <i>MN</i> ∥ <i>BC</i>. Care egalitate e adevărată?</p>', 'AM/AB = AN/AC', [['AM/MB = NC/AN', 'Ordinea e inversată pe a doua latură.'], ['AM/AB = NC/AC', 'AM e sus, NC e jos: nu corespund.']], 'Pe ambele laturi iei segmentele care pornesc din A.') },
    { id: 'th-q-mij', make: () => choiceQ('<p><i>M</i> e mijlocul lui <i>AB</i> și <i>MN</i> ∥ <i>BC</i>. Atunci <i>N</i> este:</p>', 'mijlocul lui AC', [['la o treime de A', 'Raportul AM/MB e 1, deci și AN/NC e 1.'], ['vârful C', 'Paralela prin M nu trece prin C.']], 'AN/NC = AM/MB = 1.') },
    { id: 'th-q-calc', make: (rng) => { const u = rng.int(2, 8); return numQ(`<p>În triunghiul <i>ABC</i>, <i>M</i> ∈ (<i>AB</i>) și <i>N</i> ∈ (<i>AC</i>). <i>MN</i> ∥ <i>BC</i>, <i>AM</i>/<i>MB</i> = 2/3 și <i>AN</i> = ${2 * u} cm. Cât are <i>NC</i>?</p>`, 3 * u, `<p>${calc(`${2 * u}/NC = 2/3 ⇒ NC = ${2 * u} · 3 : 2 = ${3 * u} cm`)}</p>`, [[(4 * u) / 3, 'AN corespunde numărătorului 2.']]); } },
  ],
  lifeScene: notebook,
  links: { needs: [link('segmente-proportionale', ': rapoarte și proporții.')], next: [link('reciproca-lui-thales', ': cum recunoști o paralelă.')] },
};

const reciprocalProof: ProofDef = {
  hypothesis: `ΔABC; M ∈ (AB), N ∈ (AC); AM/MB = AN/NC.`,
  conclusion: `MN ∥ BC.`,
  academic: [
    {
      title: 'Reciproca lui Thales',
      teorema: `Dacă M ∈ (AB), N ∈ (AC) și AM/MB = AN/NC, atunci MN ∥ BC.`,
      ipoteza: `ΔABC; M ∈ (AB), N ∈ (AC); AM/MB = AN/NC.`,
      concluzie: `MN ∥ BC.`,
      pasi: [
        `Fie d paralela prin M la BC (unică, axioma paralelelor). d taie (AC) în N′.`,
        `Teorema lui Thales în ΔABC cu MN′ ∥ BC: AM/MB = AN′/N′C. Cu ipoteza: AN′/N′C = AN/NC.`,
        `Din AN′/N′C = AN/NC, adunăm 1: (AN′ + N′C)/N′C = (AN + NC)/NC, adică AC/N′C = AC/NC.`,
        `Deci N′C = NC. N și N′ sunt pe (AC), la aceeași distanță de C, deci N′ = N și MN = d ∥ BC. ∎`,
      ],
    },
  ],
  intro: 'Ducem paralela prin M și arătăm că ajunge chiar în N.',
  otherLabel: 'pe alt desen',
  build(variant) {
    const A = pt([170, 120, 240][variant % 3], 40);
    const B = pt(50, 240);
    const C = pt(350, 240);
    const t = [0.4, 0.6, 0.5][variant % 3];
    const M = lerp(A, B, t);
    const N = lerp(A, C, t);
    const wrong = lerp(A, C, t + 0.17);
    const P = new PolyScene({ A, B, C }, { shape: ['A', 'B', 'C'], label: 'reciproca teoremei lui Thales' });
    P.point('M', M, 'M', C, 16).point('N', N, 'N', B, 16);
    P.seg('MN', M, N, 'ink-line');
    P.seg('MQ', M, wrong, 'aux dashed', 'aux').point('Q', wrong, "N′", B, 18);
    P.seg('ok', M, N, 'em-line');
    return {
      scene: P.sc,
      steps: [
        { text: 'Știm că <i>AM</i>/<i>MB</i> = <i>AN</i>/<i>NC</i>. Vrem să arătăm că <i>MN</i> ∥ <i>BC</i>.', why: 'Scriem ce știm și ce vrem să obținem.', apply: (s2, a) => s2.show(['M-dot', 'M-lbl', 'N-dot', 'N-lbl', 'MN'], a) },
        { text: "Ducem prin <i>M</i> paralela la <i>BC</i>; ea taie <i>AC</i> în <i>N′</i>. În desen o punem întâi în altă parte, ca să vedem de ce asta nu se poate.", why: 'Prin M trece o singură paralelă la BC (axioma paralelelor).', apply: (s2, a) => s2.show(['MQ', 'Q-dot', 'Q-lbl'], a) },
        { text: "Thales pentru <i>MN′</i>: <i>AM</i>/<i>MB</i> = <i>AN′</i>/<i>N′C</i>. Deci <i>AN′</i>/<i>N′C</i> = <i>AN</i>/<i>NC</i>.", why: 'Ambele rapoarte sunt egale cu AM/MB.', apply: () => undefined },
        { text: "Pe segmentul <i>AC</i> un singur punct îl împarte într-un raport dat, deci <i>N′</i> = <i>N</i> și <b><i>MN</i> ∥ <i>BC</i></b>.", why: "Din AN′/N′C = AN/NC, adunăm 1 în fiecare membru: AC/N′C = AC/NC, deci N′C = NC. N și N′ sunt pe [AC], la aceeași distanță de C, deci N′ = N.", apply: async (s2, a) => { s2.hide(['MQ', 'Q-dot', 'Q-lbl', 'MN']); await s2.show(['ok'], a); } },
      ],
    };
  },
};

const stairs: LifeScene = {
  title: 'Polița de sub scară',
  intro: 'Sub o scară, spațiul e un triunghi: peretele are 200 cm, iar scara coboară oblic spre podea, pe 300 cm. Prinzi polița de perete și de scară, măsurând de sus. E paralelă cu podeaua?',
  mount(host) {
    let wall = 80;
    let slope = 150;
    const draw = visual(host, {
      h: 230,
      label: 'o poliță prinsă sub scară',
      hint: 'mută capetele poliței',
      grid: false,
      controls: [slider('pe perete, de sus (cm)', 40, 160, wall, (v) => ((wall = v), draw()), num, 20), slider('pe scară, de sus (cm)', 60, 240, slope, (v) => ((slope = v), draw()), num, 30)],
      render(bd, info) {
        const A = pt(70, 30);
        const B = pt(70, 200);
        const C = pt(340, 200);
        const M = lerp(A, B, wall / 200);
        const N = lerp(A, C, slope / 300);
        const ok = wall * 300 === slope * 200;
        bd.layer('main').append(line(A, B, 'ink-line'), line(B, C, 'ink-line'), line(A, C, 'ink-line'), line(M, N, 'em-line'));
        bd.layer('labels').append(text(pt(M.x - 28, M.y + 4), `${wall}`, 'lbl val'), text(pt(N.x + 30, N.y - 6), `${slope}`, 'lbl val'), text(pt(205, 218), 'podeaua', 'lbl val small'));
        info.innerHTML = `${wall}/200 = ${num(wall / 200)} și ${slope}/300 = ${num(slope / 300)}. ${ok ? '<b>Rapoarte egale: polița e paralelă cu podeaua.</b>' : 'Rapoartele diferă: polița stă înclinată.'}`;
      },
    });
  },
};

export const reciprocaLesson: LessonDef = {
  id: 'reciproca-lui-thales',
  title: 'Reciproca teoremei lui Thales',
  short: 'AM/MB = AN/NC ⇒ MN ∥ BC',
  kind: 'full',
  scope: 'recunoști o paralelă',
  statement: `<p>Dacă punctele <i>M</i> pe <i>AB</i> și <i>N</i> pe <i>AC</i> împart laturile în <b>segmente proporționale</b>, atunci <i>MN</i> ∥ <i>BC</i>.</p>
    <p>E ${g('reciproca-thales', 'reciproca')} teoremei lui Thales: acum proporția e ipoteza, iar paralelismul concluzia.</p>`,
  formula: 'AM/MB = AN/NC ⇒ MN ∥ BC',
  margin: { statement: 'Cu ea demonstrezi că două drepte sunt paralele.' },
  explore: {
    title: 'Potrivește rapoartele',
    intro: 'Acum <i>M</i> și <i>N</i> se trag separat. Fă rapoartele egale și privește dreptele.',
    mount(host) {
      host.appendChild(
        dragFig({
          start: cutStart(0.4, 0.6),
          movable: ['M', 'N'],
          noLabel: ['M', 'N'],
          drag: dragCut(false),
          shape: ['A', 'B', 'C'],
          overlays: [segOv((p) => [p.M, p.N], 'em-line'), dotOv((p) => p.M, 'M', pt(-16, -6)), dotOv((p) => p.N, 'N', pt(16, -6))],
          readout: cutReadout,
          check: (p) => (Math.abs(paramOf(p.A, p.B, p.M) - paramOf(p.A, p.C, p.N)) < 0.01 ? '<b>Rapoarte egale: MN ∥ BC.</b>' : 'Rapoartele diferă, deci <i>MN</i> nu e paralelă cu <i>BC</i>.'),
        }).el,
      );
    },
  },
  proof: reciprocalProof,
  example: {
    problem: '<p>În triunghiul <i>ABC</i>: <i>AM</i> = 6 cm, <i>MB</i> = 9 cm, <i>AN</i> = 8 cm, <i>NC</i> = 12 cm. Este <i>MN</i> paralelă cu <i>BC</i>?</p>',
    figure: () => cutSketch([side('A', 'M', '6'), side('M', 'B', '9'), side('A', 'N', '8'), side('N', 'C', '12')], 0.4),
    steps: [`${calc('AM/MB = 6/9 = 2/3')}`, `${calc('AN/NC = 8/12 = 2/3')}`, 'Rapoartele sunt egale, deci <i>MN</i> ∥ <i>BC</i>.'],
    why: ['Calculăm primul raport.', 'Apoi pe al doilea, separat.', 'Reciproca teoremei lui Thales.'],
    answer: 'Răspuns: da, <i>MN</i> ∥ <i>BC</i>.',
  },
  pitfalls: [
    {
      wrong: 'AM = 3, MB = 5, AN = 4, NC = 6. Diferențele sunt egale cu 2, deci MN ∥ BC.',
      why: 'Paralelismul cere rapoarte egale, nu diferențe egale.',
      right: 'Primul raport este 3 : 5 = 0,6, al doilea este 4 : 6, cam 0,67. Diferă, deci MN nu e paralelă cu BC.',
    },
    {
      wrong: 'Un elev scrie direct AM/MB = AN/NC și trage concluzia că MN ∥ BC.',
      why: 'Egalitatea rapoartelor este tocmai ce trebuie verificat.',
      right: 'Cu AM = 6, MB = 9, AN = 8 și NC = 12, se calculează separat: 6 : 9 și 8 : 12 dau amândouă 2/3, deci MN ∥ BC.',
    },
  ],
  exercises: [
    { id: 'rt-nc', make: (rng) => { const m = rng.int(2, 5); let n = rng.int(2, 7); if (n === m) n++; const u = rng.int(1, 4); const v = u + rng.int(1, 3); return ex(numQ(`<p>În triunghiul <i>ABC</i>, <i>M</i> ∈ (<i>AB</i>) și <i>N</i> ∈ (<i>AC</i>). <i>AM</i> = ${m * u} cm, <i>MB</i> = ${n * u} cm, <i>AN</i> = ${m * v} cm. Cât trebuie să aibă <i>NC</i> ca <i>MN</i> ∥ <i>BC</i>?</p>`, n * v, `<p>${calc(`${m * u}/${n * u} = ${m * v}/NC ⇒ NC = ${n * v} cm`)}</p>`, [[m * v + (n - m) * u, 'Rapoartele trebuie să fie egale, nu diferențele.']]), 'Pune condiția de egalitate a rapoartelor.', 'AM/MB = AN/NC.', `${m * u}/${n * u} = ${m * v}/NC. Înmulțește în cruce.`, { words: `MN ∥ BC doar dacă rapoartele sunt egale: AM/MB = AN/NC.`, life: `Ca o linie să fie paralelă cu baza unui triunghi, trebuie să taie celelalte două laturi în același raport.`, steps: [`Condiția: AM/MB = AN/NC.`, `${m * u}/${n * u} = ${m * v}/NC.`, `NC = ${n * u} · ${m * v} : ${m * u}.`, `NC = ${n * v} cm.`] }); } },
    { id: 'rt-ab', make: (rng) => { const m = rng.int(2, 5); const n = rng.int(2, 6); const u = rng.int(1, 4); const v = u + rng.int(1, 3); return ex(numQ(`<p>În triunghiul <i>ABC</i>, <i>M</i> ∈ (<i>AB</i>) și <i>N</i> ∈ (<i>AC</i>). <i>MN</i> trebuie să fie paralelă cu <i>BC</i>. <i>AN</i> = ${m * v} cm, <i>NC</i> = ${n * v} cm, <i>AM</i> = ${m * u} cm. Cât are <i>AB</i>?</p>`, (m + n) * u, `<p><i>MB</i> = ${n * u} cm, deci <i>AB</i> = ${(m + n) * u} cm.</p>`, [[n * u, 'Aceasta e MB. Se cere AB.']]), 'Află întâi MB.', 'AM/MB = AN/NC.', 'AB = AM + MB.', { words: `MN ∥ BC doar dacă AM/MB = AN/NC. Aflăm MB, apoi AB.`, life: `Știi cum e împărțită o latură și doar bucata de sus a celeilalte. Din raport afli bucata de jos.`, steps: [`AM/MB = AN/NC: ${m * u}/MB = ${m * v}/${n * v}.`, `MB = ${n * u} cm.`, `AB = AM + MB = ${m * u} + ${n * u}.`, `AB = ${(m + n) * u} cm.`] }); } },
    { id: 'rt-raport', make: (rng) => { const m = rng.int(2, 6); const u = rng.int(2, 6); return ex(numQ(`<p>În triunghiul <i>ABC</i>, <i>M</i> ∈ (<i>AB</i>) și <i>N</i> ∈ (<i>AC</i>). <i>AN</i> = ${m * u} cm și <i>NC</i> = ${u} cm. Dacă <i>MN</i> ∥ <i>BC</i>, cât este raportul <i>AM</i>/<i>MB</i>?</p>`, m, `<p>Este egal cu <i>AN</i>/<i>NC</i> = ${m * u}/${u} = ${m}.</p>`, [[1 / m, 'Raportul e în aceeași ordine: AN la NC.']], ''), 'Rapoartele pe cele două laturi sunt egale.', 'Calculează AN/NC.', 'Simplifică.', { words: `Dacă MN ∥ BC, AM/MB = AN/NC. Calculăm raportul AN/NC.`, life: `O linie paralelă cu baza taie cele două laturi în același raport.`, steps: [`AM/MB = AN/NC.`, `AN/NC = ${m * u}/${u}.`, `Simplifici cu ${u}.`, `Raportul este ${m}.`] }); } },
  ],
  quiz: [
    { id: 'rt-q-da', make: (rng) => { const u = rng.int(2, 6); return choiceQ(`<p><i>AM</i> = ${u}, <i>MB</i> = ${2 * u}, <i>AN</i> = ${u + 1}, <i>NC</i> = ${2 * u + 2}. Este <i>MN</i> ∥ <i>BC</i>?</p>`, 'da', [['nu', 'Ambele rapoarte sunt 1/2.'], ['nu se poate ști', 'Datele ajung: compară rapoartele.']], 'Ambele rapoarte sunt 1/2.'); } },
    { id: 'rt-q-nu', make: (rng) => { const u = rng.int(2, 6); return choiceQ(`<p><i>AM</i> = ${u}, <i>MB</i> = ${u + 2}, <i>AN</i> = ${u + 3}, <i>NC</i> = ${u + 5}. Este <i>MN</i> ∥ <i>BC</i>?</p>`, 'nu', [['da, diferențele sunt egale', 'Contează rapoartele, nu diferențele.'], ['da, mereu', 'Verifică: rapoartele diferă.']], `${u}/${u + 2} ≠ ${u + 3}/${u + 5}.`); } },
    { id: 'rt-q-ce', make: () => choiceQ('<p>La ce folosește reciproca teoremei lui Thales?</p>', 'să arăți că două drepte sunt paralele', [['să arăți că două drepte sunt perpendiculare', 'Pentru asta există reciproca lui Pitagora.'], ['să afli aria', 'Nu dă arii.']], 'Concluzia ei este un paralelism.') },
  ],
  lifeScene: stairs,
  links: { needs: [link('teorema-lui-thales', ': teorema directă.')], next: [link('teorema-fundamentala', ': triunghiuri asemenea.')] },
};
