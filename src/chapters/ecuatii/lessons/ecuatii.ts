import { cuNumar } from '../../../core/format';
// Egalități echivalente și identități; ecuația de forma ax + b = 0.
import type { LessonDef, ProofDef, LifeScene } from '../../../core/types';
import { text } from '../../../core/svg';
import { tr } from '../../../core/polyscene';
import { pt } from '../../../core/geometry';
import { g } from '../../../core/glossary';
import { mm, num, calc, expr, choice, slider, visual, axis, axisPoint, linesProof } from '../../numere-reale/kit';
import { lin, linearBoth, fraction } from '../generators';
import { balanceExplore, balanceScene } from '../balance';

const sgn = (v: number) => (v < 0 ? `−${-v}` : `${v}`);

const withMeta = (p: ProofDef, extra: Partial<ProofDef>): ProofDef => ({ ...p, ...extra });

const proofBalance: ProofDef = {
  hypothesis: `o balanță în echilibru, de exemplu ${mm('3x + 2 = x + 8')} sau ${mm('4x + 3 = 2x + 9')}.`,
  conclusion: `${mm('x = 3')}, în ambele exemple.`,
  academic: [
    {
      title: 'Operații în ambii membri',
      teorema: `Dacă A, B, c ∈ ℝ, atunci ${mm('A = B ⇔ A + c = B + c')}. Dacă în plus c ≠ 0, atunci ${mm('A = B ⇔ A·c = B·c')}.`,
      ipoteza: `A = B.`,
      concluzie: `A + c = B + c și (pentru c ≠ 0) A·c = B·c; reciproc, din ele se revine la A = B.`,
      pasi: [
        `A și B sunt același număr real, deci A + c și B + c sunt același număr: A + c = B + c.`,
        `Reciproc: din A + c = B + c adunăm (−c) în ambii membri și obținem A = B.`,
        `Analog pentru înmulțire: A·c = B·c. Reciproc, înmulțim cu 1/c, care există doar pentru c ≠ 0.`,
        `La c = 0, A·0 = B·0 e adevărată oricare ar fi A și B. Nu mai putem reveni la A = B. De aceea nu se împarte la zero.`,
      ],
    },
    {
      title: 'Identități',
      teorema: `O egalitate adevărată pentru orice valoare a literei este o identitate.`,
      ipoteza: `${mm('2(x + 3) = 2x + 6')}.`,
      concluzie: `Egalitatea e adevărată pentru orice x.`,
      pasi: [
        `${mm('2(x + 3) = 2·x + 2·3 = 2x + 6')}, prin distributivitate.`,
        `Egalitatea e adevărată pentru orice x, deci e identitate.`,
        `Contraexemplu: ${mm('3x + 2 = x + 8')} nu e identitate. Pentru x = 0 dă 2 = 8, fals.`,
      ],
    },
  ],
  intro: 'Luăm de pe ambele talere aceleași lucruri, până rămâne o singură cutie.',
  otherLabel: 'cu altă balanță',
  build(variant) {
    // 3x + 2 = x + 8 (x = 3) sau 4x + 3 = 2x + 9 (x = 3)
    const v = variant % 2 === 0 ? { p: { a: 3, b: 2, c: 1, d: 8 }, x: 3 } : { p: { a: 4, b: 3, c: 2, d: 9 }, x: 3 };
    const { a, b, c, d } = v.p;
    const boxes = Array.from({ length: c }, (_, i) => [`lx${a - 1 - i}`, `rx${i}`]).flat();
    const balls = Array.from({ length: b }, (_, i) => [`lu${i}`, `ru${d - 1 - i}`]).flat();
    const k = a - c;
    // după împărțire rămâne o cutie în stânga și x bile în dreapta
    const rest = [...Array.from({ length: k - 1 }, (_, i) => `lx${i + 1}`), ...Array.from({ length: d - b - v.x }, (_, i) => `ru${v.x + i}`)];
    const { scene } = balanceScene(v.p, [], 'balanța care arată ecuații echivalente');
    return {
      scene,
      steps: [
        { text: `Balanța arată ${mm(`${lin(a, b)} = ${lin(c, d)}`)}. Cutiile cântăresc toate la fel.`, why: 'Talerele în echilibru înseamnă că cei doi membri au aceeași valoare.', apply: () => undefined },
        { text: `Scoatem ${c === 1 ? 'o cutie' : `${c} cutii`} de pe fiecare taler: ${mm(`${lin(a - c, b)} = ${d}`)}.`, why: 'Scădem același lucru din ambii membri, deci egalitatea rămâne adevărată.', apply: async (s, animated) => {
          s.hide(boxes);
          // pe talerul din dreapta nu mai rămâne nicio cutie: bilele coboară pe taler
          await Promise.all(Array.from({ length: d }, (_, i) => s.move(`ru${i}`, tr(0, 32), animated, 600)));
        } },
        { text: `Scoatem ${b} bile de pe fiecare taler: ${mm(`${lin(k, 0)} = ${d - b}`)}.`, why: 'Din nou aceeași operație pe ambele părți: balanța rămâne în echilibru.', apply: (s) => s.hide(balls) },
        { text: `Împărțim ambele talere la ${k}: ${mm(`x = ${v.x}`)}.`, why: `Dacă împarți două cantități egale la același număr, obții rezultate egale. Împărțim la un număr diferit de zero. Verificare: ${a}·${v.x} + ${b} = ${a * v.x + b} și ${c === 1 ? '' : `${c}·`}${v.x} + ${d} = ${c * v.x + d}.`, apply: (s) => s.hide(rest) },
      ],
    };
  },
};

export const egalitatiLesson: LessonDef = {
  id: 'egalitati-echivalente',
  title: 'Egalități echivalente și identități',
  short: 'aceeași operație în ambii membri',
  kind: 'full',
  scope: 'orice egalitate',
  statement: `<p>O egalitate are doi ${g('membru', 'membri')}: ce stă la stânga și ce stă la dreapta semnului egal.</p>
    <p>Obții o ${g('egalitati-echivalente', 'egalitate echivalentă')} dacă faci <b>aceeași operație în ambii membri</b>: aduni sau scazi același număr, ori înmulțești sau împarți cu același număr <b>diferit de zero</b>.</p>
    <p>O ${g('identitate', 'identitate')} este o egalitate adevărată pentru <b>orice</b> valoare a literelor, de exemplu ${mm('2(x + 3) = 2x + 6')}.</p>`,
  formula: `${mm('A = B')} ⇔ ${mm('A + c = B + c')}<br>${mm('A = B')} ⇔ ${mm('A·c = B·c')}, <i>c</i> ≠ 0`,
  margin: { statement: 'Săgeata ⇔ se citește „este echivalent cu”.', explore: 'Încearcă și operația făcută pe un singur taler.', pitfalls: 'Niciodată împărțire la zero.' },
  explore: {
    title: 'Balanța',
    intro: 'Fiecare buton face o operație pe talere. Ajungi la o singură cutie pe un taler și doar bile pe celălalt.',
    mount: (host) => balanceExplore(host, { a: 3, b: 2, c: 1, d: 8 }, 3),
  },
  proof: proofBalance,
  example: {
    problem: `<p>Arată că egalitățile ${mm('5x − 4 = 2x + 8')} și ${mm('x = 4')} sunt echivalente.</p>`,
    steps: [`Scădem ${mm('2x')} din ambii membri: ${calc('3x − 4 = 8')}`, `Adunăm 4 în ambii membri: ${calc('3x = 12')}`, `Împărțim la 3: ${calc('x = 4')}`],
    why: ['Mutăm toți termenii cu x într-un singur membru, prin aceeași scădere în ambele părți.', 'Adunăm 4: dispare −4 din stânga, iar în dreapta apare + 4.', '3 este diferit de zero, deci împărțirea păstrează echivalența.'],
    answer: 'Fiecare pas se poate face și invers, deci egalitățile sunt echivalente.',
  },
  pitfalls: [
    { wrong: '3x = 12, deci x = 12 − 3', right: '3x = 12, deci x = 12 : 3', why: '3x înseamnă 3 ori x. Înmulțirea se desface prin împărțire.' },
    { wrong: 'din 0·x = 0·5 urmează x = 5', right: 'nu poți împărți la 0', why: '0·x = 0·5 este adevărată pentru orice x.' },
  ],
  exercises: [
    {
      id: 'eg-scade',
      make(rng) {
        const x = rng.int(2, 15);
        const b = rng.int(2, 20);
        return { ...expr(`<p>Din ${mm(`x + ${b} = ${x + b}`)}, ce valoare are <i>x</i>?</p>`, `${x + b} - ${b}`, `${x}`, `<p>Scazi ${b} din ambii membri: ${mm(`x = ${x}`)}.</p>`, [[`${x + 2 * b}`, `Ca să anulezi „+ ${b}” scazi ${b}, nu aduni.`]], 'any'), hints: ['Vrei să rămână x singur.', `Scade ${b} din ambii membri.`, `${x + b} − ${b} = ?`], help: { words: `Vrei x singur. Anulezi „+ ${b}” scăzând ${b} din ambii membri.`, life: `O balanță în echilibru. Scoți aceeași greutate de pe ambele talere.`, steps: [`x + ${b} = ${x + b}.`, `Scazi ${b} din ambii membri.`, `x = ${x + b} − ${b}.`, `x = ${x}.`] } };
      },
    },
    {
      id: 'eg-imparte',
      make(rng) {
        const k = rng.int(2, 9);
        const x = rng.int(-9, 9) || 4;
        return { ...expr(`<p>Din ${mm(`${k}x = ${k * x < 0 ? `−${-k * x}` : k * x}`)}, ce valoare are <i>x</i>?</p>`, `${k * x}/${k}`, `${x}`, `<p>Împarți ambii membri la ${k}: x = ${sgn(k * x)} : ${k} = ${sgn(x)}.</p>`, [[`${k * x - k}`, 'Înmulțirea se desface prin împărțire, nu prin scădere.'], [`${k * x * k}`, 'Împarte, nu înmulți.']], 'any'), hints: [`x este înmulțit cu ${k}.`, `Operația inversă este împărțirea la ${k}.`, 'Fă-o în ambii membri.'], help: { words: `x e înmulțit cu ${k}. Anulezi înmulțirea împărțind la ${k}.`, life: x < 0 ? `Ai ${k} datorii egale, în total ${cuNumar(-k * x, 'lei')}. Împarți ca să afli o datorie, apoi o scrii cu minus.` : `${k} cutii la fel cântăresc ${k * x} kg. Împarți ca să afli o cutie.`, steps: [`${k}x = ${sgn(k * x)}.`, `Împarți ambii membri la ${k}.`, `x = ${sgn(k * x)} : ${k}.`, `x = ${sgn(x)}.`] } };
      },
    },
    {
      id: 'eg-identitate',
      make(rng) {
        const a = rng.int(2, 9);
        const b = rng.int(2, 9);
        return { ...expr(`<p>Pentru ce număr <i>m</i> este identitate egalitatea ${mm(`${a}(x + ${b}) = ${a}x + m`)}?</p>`, `${a}·${b}`, `${a * b}`, `<p>${mm(`${a}(x + ${b}) = ${a}x + ${a * b}`)}</p>`, [[`${b}`, `${a} înmulțește ambii termeni din paranteză.`], [`${a + b}`, 'În paranteză se distribuie înmulțirea, nu adunarea.']], 'any'), hints: ['Desfă paranteza.', `Înmulțește ${a} cu x și cu ${b}.`, 'Compară termenii fără x.'], help: { words: `Desfaci paranteza: înmulțești numărul din fața ei cu fiecare termen.`, life: `Ai ${a} pachete. În fiecare pachet sunt x + ${b} bomboane. Câte bomboane sunt în plus față de cele ${a}x?`, steps: [`${a}(x + ${b}) = ${a} · x + ${a} · ${b}.`, `Compari cu ${a}x + m.`, `Termenii fără x trebuie să fie egali.`, `m = ${a} · ${b} = ${a * b}.`] } };
      },
    },
  ],
  quiz: [
    { id: 'eg-q-op', make: () => choice('<p>Care operație NU păstrează mereu echivalența?</p>', 'înmulțirea ambilor membri cu 0', [['adunarea aceluiași număr', 'Se poate anula prin scădere, deci păstrează echivalența.'], ['împărțirea la 7', '7 este diferit de zero.'], ['scăderea lui x din ambii membri', 'Se poate aduna la loc.']], 'După înmulțirea cu 0 obții 0 = 0 și nu mai poți reveni.') },
    { id: 'eg-q-ident', make: (rng) => { const a = rng.int(2, 8); return choice('<p>Care egalitate este identitate?</p>', mm(`${a}x + x = ${a + 1}x`), [[mm(`x + ${a} = ${2 * a}`), `Este adevărată doar pentru x = ${a}.`], [mm(`${a}x = ${a}`), 'Este adevărată doar pentru x = 1.']], `${a}x + x = ${a + 1}x e adevărată pentru orice x.`); } },
    { id: 'eg-q-val', make: (rng) => { const x = rng.int(2, 12); return expr(`<p>Dacă ${mm(`2x = ${2 * x}`)}, cât este <i>x</i>?</p>`, `${2 * x}/2`, `${x}`, `<p>Împarți la 2: x = ${x}.</p>`, [[`${4 * x}`, 'Împarte, nu înmulți.']], 'any'); } },
  ],
  links: { next: [{ chapter: 'ecuatii', lesson: 'ecuatia-de-gradul-intai', why: ': aceleași operații rezolvă ecuații.' }] },
};

/** Soluția ecuației a·x + b = 0 (a ≠ 0), exact. */
export const solveLinear = (a: number, b: number): string => fraction(-b, a);

const abScene: LifeScene = {
  title: 'Două abonamente',
  intro: 'Prețuri inventate. Primul abonament costă 20 de lei plus 1 leu pe oră, al doilea 8 lei plus 3 lei pe oră. De la câte ore devine primul mai avantajos? Mută numărul de ore.',
  mount(host) {
    let h = 3;
    const draw = visual(host, {
      h: 110,
      label: 'costul celor două abonamente pe axă',
      hint: 'mută orele',
      controls: [slider('ore', 0, 12, h, (v) => ((h = v), draw()))],
      render(bd, info) {
        const A = 20 + h;
        const B = 8 + 3 * h;
        const X = axis(bd, 0, 48, 70, { every: 8 });
        axisPoint(bd, X(A), 70, `A: ${cuNumar(A, 'lei')}`, 'lbl val', 34);
        axisPoint(bd, X(B), 70, `B: ${cuNumar(B, 'lei')}`, 'lbl val em', 14);
        info.innerHTML = `Sunt egale când ${mm('20 + x = 8 + 3x')}, adică ${mm('x = 6')}. Acum ${A === B ? 'costă la fel' : A < B ? 'primul (A) e mai ieftin' : 'al doilea (B) e mai ieftin'}.`;
      },
    });
  },
};

export const gradulIntaiLesson: LessonDef = {
  id: 'ecuatia-de-gradul-intai',
  title: 'Ecuația ax + b = 0',
  short: 'a ≠ 0: x = −b/a',
  kind: 'full',
  scope: 'a, b numere reale',
  statement: `<p>O ${g('ecuatie', 'ecuație')} de forma ${mm('ax + b = 0')} are ${g('necunoscuta', 'necunoscuta')} <i>x</i>. ${g('solutie', 'Soluția')} este valoarea care face egalitatea adevărată.</p>
    <p>Dacă <i>a</i> ≠ 0, există <b>o singură soluție</b>: ${mm('x = −b/a')}.</p>
    <p>Dacă <i>a</i> = 0 și <i>b</i> ≠ 0, nu există soluții. Dacă <i>a</i> = <i>b</i> = 0, orice număr este soluție.</p>`,
  formula: `${mm('ax + b = 0')}, <i>a</i> ≠ 0 ⇒ ${mm('x = −b/a')}`,
  margin: { statement: 'Mulțimea soluțiilor se scrie S = {…}.', pitfalls: 'La trecerea dintr-un membru în altul, semnul se schimbă.' },
  explore: {
    title: 'Unde se anulează ax + b',
    intro: 'Mută coeficienții. Punctul roșu este soluția pe axă.',
    mount(host) {
      let a = 2;
      let b = -6;
      const draw = visual(host, {
        h: 110,
        label: 'soluția ecuației pe axa numerelor',
        hint: 'mută a și b',
        controls: [slider('a', -4, 4, a, (v) => ((a = v), draw())), slider('b', -12, 12, b, (v) => ((b = v), draw()))],
        render(bd, info) {
          const X = axis(bd, -12, 12, 70, { every: 4 });
          if (a === 0) {
            info.innerHTML = b === 0 ? `${mm('0·x = 0')}: orice număr este soluție.` : `${mm(`0·x + ${b < 0 ? `(${b})` : b} = 0`)} nu are soluții.`;
            bd.layer('labels').appendChild(text(pt(200, 36), b === 0 ? 'toată axa' : 'niciun punct', 'lbl val'));
            return;
          }
          const x = -b / a;
          if (Math.abs(x) <= 12) axisPoint(bd, X(x), 70, num(x));
          info.innerHTML = `${mm(`${lin(a, b)} = 0`)}, deci ${mm(`x = ${solveLinear(a, b)}`)}.${Math.abs(x) > 12 ? ' Soluția e în afara axei desenate.' : ''}`;
        },
      });
    },
  },
  proof: withMeta(linesProof('Rezolvăm pe pași, cu egalități echivalente.', [
    [
      { show: '4x − 10 = 0', text: 'Pornim de la ecuație.', why: 'Căutăm numărul care face membrul stâng egal cu zero.' },
      { show: '4x = 10', text: 'Adunăm 10 în ambii membri.', why: 'Aceeași operație în ambii membri păstrează soluțiile.' },
      { show: 'x = 10/4', text: 'Împărțim la 4.', why: '4 este diferit de zero.' },
      { show: 'x = 5/2', text: 'Simplificăm fracția.', why: 'Verificare: 4 · 5/2 − 10 = 10 − 10 = 0.' },
    ],
    [
      { show: 'ax + b = 0', text: 'Cazul general, cu a diferit de zero.', why: 'Aceiași pași merg pentru orice a nenul.' },
      { show: 'ax = −b', text: 'Scădem b din ambii membri.', why: 'Echivalență prin scădere.' },
      { show: 'x = −b/a', text: 'Împărțim la a.', why: 'Se poate, pentru că a nu este zero.' },
    ],
  ]), {
  hypothesis: `${mm('4x − 10 = 0')}; în general ${mm('ax + b = 0')}, ${mm('a ≠ 0')}.`,
  conclusion: `${mm('x = 5/2')}; în general ${mm('x = −b/a')}.`,
  academic: [
    {
      title: 'Ecuația ax + b = 0',
      teorema: `Dacă a, b ∈ ℝ și a ≠ 0, ecuația ax + b = 0 are o singură soluție în ℝ, x = −b/a.`,
      ipoteza: `a, b ∈ ℝ, a ≠ 0.`,
      concluzie: `S = {−b/a}.`,
      pasi: [
        `${mm('ax + b = 0 ⇔ ax = −b')} (adunăm −b în ambii membri).`,
        `${mm('ax = −b ⇔ x = −b/a')} (înmulțim cu 1/a, care există pentru a ≠ 0).`,
        `Lanțul de echivalențe arată că orice soluție e −b/a și că −b/a e soluție. Verificare: a · (−b/a) + b = 0.`,
        `Notă: dacă a = 0, ecuația devine 0 = −b. Pentru b ≠ 0 nu are soluții, iar pentru b = 0 orice x e soluție.`,
      ],
    },
  ]
  }),
  example: {
    problem: `<p>Rezolvă în ℝ: ${mm('3(x − 2) = x + 4')}.</p>`,
    steps: [`Desfacem paranteza: ${calc('3x − 6 = x + 4')}`, `Scădem ${mm('x')}: ${calc('2x − 6 = 4')}`, `Adunăm 6: ${calc('2x = 10')}`, `Împărțim la 2: ${calc('x = 5')}`],
    why: ['3 înmulțește ambii termeni din paranteză.', 'Aducem termenii cu x într-un singur membru.', 'Termenii fără x trec în celălalt membru.', 'Verificare: 3 · (5 − 2) = 9 și 5 + 4 = 9.'],
    answer: 'Răspuns: S = {5}.',
  },
  pitfalls: [
    { wrong: '3(x − 2) = 3x − 2', right: '3(x − 2) = 3x − 6', why: 'Factorul din fața parantezei înmulțește fiecare termen.' },
    { wrong: '2x − 6 = 4, deci 2x = 4 − 6', right: '2x = 4 + 6', why: 'Ca să anulezi „−6” aduni 6 în ambii membri.' },
  ],
  exercises: [
    {
      id: 'g1-simpla',
      make(rng) {
        let a = 0;
        while (a === 0) a = rng.int(-8, 8);
        let b = 0;
        while (b === 0) b = rng.int(-20, 20);
        const ans = solveLinear(a, b);
        return { ...expr(`<p>Rezolvă: ${mm(`${lin(a, b)} = 0`)}.</p>`, `${-b}/(${a})`, ans, `<p>${mm(`x = ${ans}`)}</p>`, [[fraction(b, a), 'Semn greșit: când treci termenul în celălalt membru, semnul se schimbă.']]), hints: ['Lasă termenul cu x singur.', a === 1 ? 'Treci numărul din stânga în dreapta, cu semnul schimbat.' : `Obții ${lin(a, 0)} = ${sgn(-b)}.`, a === 1 ? 'Coeficientul lui x este 1, deci nu mai ai ce împărți.' : `Împarte la ${sgn(a)}.`], help: { words: `Lași termenul cu x singur. Treci numărul în partea cealaltă, cu semn schimbat.`, life: b < 0 ? `O balanță în echilibru. Ca să scapi de „− ${-b}” din stânga, adaugi ${-b} pe ambele talere.` : `O balanță în echilibru. Ca să scapi de „+ ${b}” din stânga, scazi ${b} de pe ambele talere.`, steps: [`${lin(a, b)} = 0.`, `Treci ${sgn(b)} în dreapta: ${lin(a, 0)} = ${sgn(-b)}.`, a === 1 ? 'x e deja singur.' : `Împarți la ${sgn(a)}.`, `x = ${ans.replace('-', '−')}.`] } };
      },
    },
    {
      id: 'g1-doi-membri',
      make(rng) {
        const e = linearBoth(rng);
        return { ...expr(`<p>Rezolvă: ${mm(`${lin(e.a, e.b)} = ${lin(e.c, e.d)}`)}.</p>`, `(${e.d} - (${e.b}))/(${e.a} - ${e.c})`, `${e.x}`, `<p>${mm(`${lin(e.a - e.c, 0)} = ${e.d - e.b}`)}, deci ${mm(`x = ${e.x}`)}.</p>`, [[fraction(e.d - e.b, e.a + e.c), 'Termenii cu x se scad când îi aduci în același membru.'], [fraction(e.d + e.b, e.a - e.c), 'Verifică semnul termenului liber mutat.']]), hints: ['Adu termenii cu x în stânga.', 'Adu numerele în dreapta, cu semnul schimbat.', e.a - e.c === 1 ? 'x e deja singur.' : `Împarte la ${e.a - e.c}.`], help: { words: `Adu termenii cu x într-o parte și numerele în cealaltă. Schimbi semnul când muți.`, life: `O balanță cu cutii și bile pe ambele talere. Scoți aceleași lucruri de pe ambele părți, până rămân cutiile într-o parte și bilele în cealaltă.`, steps: [`${lin(e.a, e.b)} = ${lin(e.c, e.d)}.`, `Termenii cu x în stânga: ${lin(e.a - e.c, 0)} = ${sgn(e.d - e.b)}.`, e.a - e.c === 1 ? 'x e deja singur.' : `Împarți la ${e.a - e.c}.`, `x = ${sgn(e.x)}.`] } };
      },
    },
    {
      id: 'g1-paranteza',
      make(rng) {
        const x = rng.int(-6, 9) || 3;
        const k = rng.int(2, 5);
        const m = rng.int(1, 8);
        const c = rng.int(1, k - 1);
        const d = k * (x - m) - c * x;
        return { ...expr(`<p>Rezolvă: ${mm(`${k}(x − ${m}) = ${lin(c, d)}`)}.</p>`, `(${d} + ${k * m})/(${k} - ${c})`, `${x}`, `<p>${mm(`${lin(k, -k * m)} = ${lin(c, d)}`)}, deci ${mm(`x = ${x}`)}.</p>`, [[fraction(d + m, k - c), `La desfacerea parantezei, ${k} înmulțește și pe ${m}.`]]), hints: ['Desfă paranteza.', `${k} · ${m} = ${k * m}.`, 'Adu x într-un membru și numerele în celălalt.'], help: { words: `Desfaci paranteza: ${k} înmulțește și pe x, și pe ${m}. Apoi aduni termenii asemenea.`, life: `Ai ${k} pachete cu câte x bomboane și din fiecare ai mâncat ${m}. Înmulțești cu ${k} fiecare termen.`, steps: [`${k}(x − ${m}) = ${lin(k, -k * m)}.`, `${lin(k, -k * m)} = ${lin(c, d)}.`, `Scazi ${c === 1 ? '' : c}x și aduni ${k * m} în ambii membri: ${k - c === 1 ? '' : k - c}x = ${sgn(d)} + ${k * m}.`, `x = ${sgn(x)}.`] } };
      },
    },
  ],
  quiz: [
    { id: 'g1-q-baza', make: (rng) => { const a = rng.int(2, 9); const x = rng.int(2, 9); return expr(`<p>Soluția ecuației ${mm(`${a}x − ${a * x} = 0`)} este:</p>`, `${a * x}/${a}`, `${x}`, `<p>${mm(`x = ${x}`)}</p>`, [[`-${x}`, `Verifică semnul: din ${a}x − ${a * x} = 0 iese ${a}x = ${a * x}.`]], 'any'); } },
    { id: 'g1-q-zero', make: (rng) => { const b = rng.int(2, 9); return choice(`<p>Câte soluții are ${mm(`0·x + ${b} = 0`)}?</p>`, 'niciuna', [['una', `0·x este 0 pentru orice x, iar ${b} nu este 0.`], ['o infinitate', 'Ar fi așa dacă și termenul liber ar fi 0.']], `Egalitatea ${b} = 0 e falsă.`); } },
    { id: 'g1-q-echiv', make: (rng) => { const k = rng.int(2, 9); return choice(`<p>Care ecuație este echivalentă cu ${mm(`x + ${k} = 0`)}?</p>`, mm(`2x = −${2 * k}`), [[mm(`−2x = −${2 * k}`), `Soluția ei e ${k}, nu −${k}.`], [mm(`x − ${k} = 0`), `Soluția ei e ${k}.`]], `Ambele au soluția −${k}.`); } },
  ],
  lifeScene: abScene,
  links: {
    needs: [{ chapter: 'ecuatii', lesson: 'egalitati-echivalente', why: ': operațiile permise.' }],
    next: [{ chapter: 'ecuatii', lesson: 'sisteme-substitutie', why: ': două ecuații deodată.' }, { chapter: 'ecuatii', lesson: 'probleme-cu-ecuatii', why: ': situații care duc la o ecuație.' }],
  },
};
