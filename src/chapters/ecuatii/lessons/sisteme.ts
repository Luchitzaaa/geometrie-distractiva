// Sisteme de două ecuații cu două necunoscute: substituție și reducere; probleme rezolvate cu ecuații.
import { cuNumar } from '../../../core/format';
import type { LessonDef, QuestionGen, ExerciseGen, LifeScene, HelpLayers, ProofDef } from '../../../core/types';
import { h, rich } from '../../../core/dom';
import { g } from '../../../core/glossary';
import { mm, calc, choice, expr, slider, visual, linesProof } from '../../numere-reale/kit';
import { lin, system, sysHtml, type Sys } from '../generators';

const sgn = (v: number) => (v < 0 ? `−${-v}` : `${v}`);

const withMeta = (p: ProofDef, extra: Partial<ProofDef>): ProofDef => ({ ...p, ...extra });

/** Verifică o pereche în ambele ecuații (pentru desen și teste). */
export const holds = (s: Sys, x: number, y: number): [boolean, boolean] => [s.a1 * x + s.b1 * y === s.c1, s.a2 * x + s.b2 * y === s.c2];

/** Vizualul: alegi x și y și vezi care ecuație e adevărată. */
function pairExplore(s: Sys) {
  return (host: HTMLElement) => {
    let x = 1;
    let y = 1;
    const rows = h('div', { class: 'pair-rows', 'aria-live': 'polite' });
    const draw = () => {
      const [ok1, ok2] = holds(s, x, y);
      const row = (a: number, b: number, c: number, ok: boolean) =>
        rich('p', `${mm(`${a}·${x} ${b < 0 ? '−' : '+'} ${Math.abs(b)}·${y} = ${a * x + b * y}`)} <span class="${ok ? 'ok' : 'bad'}">${ok ? `✓ cât trebuie, ${c}` : `✗ trebuie ${c}`}</span>`);
      rows.replaceChildren(
        rich('p', sysHtml(s, mm)),
        row(s.a1, s.b1, s.c1, ok1),
        row(s.a2, s.b2, s.c2, ok2),
        rich('p', ok1 && ok2 ? `<b>Ambele adevărate: (${x}; ${y}) este soluția sistemului.</b>` : 'Soluția trebuie să le facă adevărate pe amândouă deodată.', 'check'),
      );
    };
    host.append(h('figure', { class: 'figure' }, rows), slider('x', 0, 10, x, (v) => ((x = v), draw())), slider('y', 0, 10, y, (v) => ((y = v), draw())));
    draw();
  };
}

/** Un exercițiu cu sistem: răspunsul se dă separat pentru x și pentru y (printr-un calcul cerut). */
function sysExercise(id: string, shape: 'substitution' | 'reduction' | 'general', ask: 'x' | 'y' | 'sum', hints: (s: Sys) => string[], help?: (s: Sys) => HelpLayers): ExerciseGen {
  return {
    id,
    make(rng) {
      const s = system(rng, shape);
      const value = ask === 'x' ? s.x : ask === 'y' ? s.y : s.x + s.y;
      const label = ask === 'sum' ? '<i>x</i> + <i>y</i>' : `<i>${ask}</i>`;
      // soluția exactă, prin determinanți: testele o compară cu răspunsul
      const det = s.a1 * s.b2 - s.a2 * s.b1;
      const dx = `(${s.c1}·(${s.b2}) - (${s.c2})·(${s.b1}))/(${det})`;
      const dy = `(${s.a1}·(${s.c2}) - ${s.a2}·(${s.c1}))/(${det})`;
      const of = ask === 'x' ? dx : ask === 'y' ? dy : `${dx} + ${dy}`;
      const other = ask === 'x' ? s.y : s.x;
      return {
        ...expr(
          `<p>În soluția sistemului ${sysHtml(s, mm)} cât este ${label}?</p>`,
          of,
          `${value}`,
          `<p>Soluția este (<i>x</i>; <i>y</i>) = (${s.x}; ${s.y}), deci ${label} = ${value}.</p>`,
          ask === 'sum' || other === value ? [] : [[`${other}`, 'Aceasta este cealaltă necunoscută.']],
          'any',
        ),
        hints: hints(s),
        ...(help ? { help: help(s) } : {}),
      };
    },
  };
}

const sysChoice = (id: string, shape: 'substitution' | 'reduction'): QuestionGen => ({
  id,
  make(rng) {
    const s = system(rng, shape);
    const pair = (x: number, y: number) => `(${x}; ${y})`;
    const bad = [
      [s.y, s.x],
      [s.x + 1, s.y],
      [s.x, s.y + 1],
    ].filter(([x, y]) => !(x === s.x && y === s.y));
    return choice(
      `<p>Care pereche (<i>x</i>; <i>y</i>) este soluția sistemului ${sysHtml(s, mm)}</p>`,
      pair(s.x, s.y),
      bad.map(([x, y]) => {
        const [ok1] = holds(s, x, y);
        return [pair(x, y), ok1 ? 'Prima ecuație se verifică, dar a doua nu.' : 'Înlocuiește în prima ecuație: egalitatea nu iese.'] as [string, string];
      }),
      'O soluție trebuie să verifice ambele ecuații.',
    );
  },
});

const SYS_SUB: Sys = { a1: 2, b1: 1, c1: 11, a2: 3, b2: -2, c2: 6, x: 4, y: 3 };
const SYS_RED: Sys = { a1: 3, b1: 2, c1: 16, a2: 1, b2: -2, c2: 0, x: 4, y: 2 };

export const substitutieLesson: LessonDef = {
  id: 'sisteme-substitutie',
  title: 'Sisteme: metoda substituției',
  short: 'scoți o necunoscută și o înlocuiești',
  kind: 'full',
  scope: 'două ecuații, două necunoscute',
  statement: `<p>Un ${g('sistem', 'sistem')} cere o pereche (<i>x</i>; <i>y</i>) care verifică <b>amândouă</b> ecuațiile.</p>
    <p>La ${g('substitutie', 'metoda substituției')}: dintr-o ecuație exprimi o necunoscută cu ajutorul celeilalte, apoi o înlocuiești în a doua ecuație. Rămâne o ecuație cu o singură necunoscută.</p>`,
  formula: `${mm('y = c − ax')}, apoi înlocuiești în a doua ecuație`,
  margin: { statement: 'Alege necunoscuta care are coeficientul 1 sau −1: ies calcule fără fracții.', pitfalls: 'La înlocuire pune paranteze.' },
  explore: { title: 'Caută perechea', intro: 'Mută <i>x</i> și <i>y</i> până când ambele ecuații devin adevărate.', mount: pairExplore(SYS_SUB) },
  proof: withMeta(linesProof('Rezolvăm un sistem și vedem de ce fiecare pas păstrează soluțiile.', [
    [
      { show: '2x + y = 11,  3x − 2y = 6', text: 'Sistemul de rezolvat.', why: 'Soluția trebuie să verifice ambele egalități.' },
      { show: 'y = 11 − 2x', text: 'Din prima ecuație scoatem y.', why: 'Scădem 2x din ambii membri: egalitate echivalentă.' },
      { show: '3x − 2(11 − 2x) = 6', text: 'Îl înlocuim pe y în a doua.', why: 'Pentru o soluție, y și 11 − 2x sunt același număr.' },
      { show: '7x − 22 = 6, deci 7x = 28, deci x = 4', text: 'Rămâne o ecuație cu o necunoscută.', why: 'Desfacem paranteza și rezolvăm.' },
      { show: 'y = 11 − 2·4 = 3', text: 'Revenim la y. Soluția: (4; 3).', why: 'Folosim relația de la pasul 2. Verificare: 3·4 − 2·3 = 6.' },
    ],
  ]), {
  hypothesis: `${mm('2x + y = 11')} și ${mm('3x − 2y = 6')}.`,
  conclusion: `${mm('x = 4')}, ${mm('y = 3')}, deci S = {(4; 3)}.`,
  academic: [
    {
      title: 'Metoda substituției',
      teorema: `Dacă scoatem y dintr-o ecuație și îl înlocuim în cealaltă, noul sistem are exact aceleași soluții.`,
      ipoteza: `(x₀; y₀) verifică ${mm('2x + y = 11')} și ${mm('3x − 2y = 6')}.`,
      concluzie: `y₀ = 11 − 2x₀, apoi 3x₀ − 2(11 − 2x₀) = 6, deci x₀ = 4 și y₀ = 3.`,
      pasi: [
        `Din 2x₀ + y₀ = 11 rezultă y₀ = 11 − 2x₀.`,
        `Dacă y₀ = 11 − 2x₀, atunci 3x₀ − 2y₀ = 3x₀ − 2(11 − 2x₀): cele două numere sunt egale.`,
        `A doua ecuație devine o ecuație doar în x: 7x − 22 = 6, deci 7x = 28, deci x₀ = 4.`,
        `Reciproc: pentru x₀ = 4 și y₀ = 11 − 2·4 = 3, ambele ecuații sunt adevărate.`,
      ],
    },
  ]
  }),
  example: {
    problem: `<p>Rezolvă sistemul ${mm('x + 3y = 10')}, ${mm('2x − y = 6')}.</p>`,
    steps: [`Din prima: ${calc('x = 10 − 3y')}`, `Înlocuim în a doua: ${calc('2(10 − 3y) − y = 6')}`, `Calculăm: ${calc('20 − 7y = 6, deci y = 2')}`, `Atunci ${calc('x = 10 − 3·2 = 4')}`],
    why: ['x are coeficientul 1, deci iese fără fracții.', 'Parantezele păstrează înmulțirea cu 2 pe ambii termeni.', '−6y − y = −7y.', 'Verificare în a doua: 2·4 − 2 = 6.'],
    answer: 'Răspuns: S = {(4; 2)}.',
  },
  pitfalls: [
    { wrong: '2·10 − 3y − y = 6', right: '2(10 − 3y) − y = 6', why: 'Fără paranteză, 2 nu mai înmulțește pe 3y.' },
    { wrong: 'soluția este x = 4', right: 'soluția este perechea (4; 2)', why: 'Un sistem cu două necunoscute are ca soluție o pereche.' },
  ],
  exercises: [
    sysExercise('sub-x', 'substitution', 'x', (s) => [`Din prima ecuație: y = ${lin(-s.a1, s.c1)}.`, 'Înlocuiește în a doua.', 'Desfă paranteza și rezolvă pentru x.'], (s) => ({ words: `Un sistem cere o pereche (x; y) care verifică amândouă ecuațiile. Folosim substituția.`, life: `Două indicii despre aceleași două numere. Un indiciu îl ajută pe celălalt.`, steps: [`Din prima ecuație: y = ${lin(-s.a1, s.c1)}.`, `Înlocuiești y în a doua ecuație.`, `Rezolvi ecuația pentru x.`, `x = ${s.x}.`] })),
    sysExercise('sub-y', 'substitution', 'y', (s) => [`Scoate y din prima ecuație: y = ${lin(-s.a1, s.c1)}.`, 'Rezolvă întâi pentru x.', 'Apoi calculează y din relația scoasă.'], (s) => ({ words: `Un sistem cere o pereche (x; y) care verifică amândouă ecuațiile. Folosim substituția.`, life: `Două indicii despre aceleași două numere. Un indiciu îl ajută pe celălalt.`, steps: [`Din prima ecuație: y = ${lin(-s.a1, s.c1)}.`, `Înlocuiești în a doua și afli x = ${s.x}.`, `Revii la relația pentru y.`, `y = ${s.y}.`] })),
    sysExercise('sub-suma', 'substitution', 'sum', () => ['Rezolvă sistemul prin substituție.', 'Află x, apoi y.', 'Adună cele două valori.'], (s) => ({ words: `Un sistem cere o pereche (x; y) care verifică amândouă ecuațiile. Cerem suma x + y.`, life: `Două indicii despre aceleași două numere. Un indiciu îl ajută pe celălalt.`, steps: [`Rezolvi sistemul prin substituție.`, `Afli x = ${s.x}.`, `Afli y = ${s.y}.`, `x + y = ${s.x + s.y}.`] })),
  ],
  quiz: [
    sysChoice('sub-q-pereche', 'substitution'),
    { id: 'sub-q-pas', make: (rng) => { const k = rng.int(2, 9); return choice(`<p>Din ${mm(`x − y = ${k}`)} rezultă:</p>`, mm(`x = y + ${k}`), [[mm(`x = y − ${k}`), `Aduni y în ambii membri: x = ${k} + y.`], [mm(`x = ${k} − y`), 'Semnul lui y se schimbă când trece în dreapta.']], 'Adunăm y în ambii membri.'); } },
    { id: 'sub-q-inlocuire', make: (rng) => { const k = rng.int(2, 6); return choice(`<p>Dacă ${mm(`y = x + ${k}`)}, ce devine ${mm('3y')}?</p>`, mm(`3x + ${3 * k}`), [[mm(`3x + ${k}`), '3 înmulțește și pe termenul liber.'], [mm(`x + ${3 * k}`), '3 înmulțește și pe x.']], `3(x + ${k}) = 3x + ${3 * k}.`); } },
  ],
  links: {
    needs: [{ chapter: 'ecuatii', lesson: 'ecuatia-de-gradul-intai', why: ': după înlocuire rezolvi o ecuație.' }],
    next: [{ chapter: 'ecuatii', lesson: 'sisteme-reducere', why: ': a doua metodă.' }],
  },
};

export const reducereLesson: LessonDef = {
  id: 'sisteme-reducere',
  title: 'Sisteme: metoda reducerii',
  short: 'aduni ecuațiile ca să dispară o necunoscută',
  kind: 'full',
  scope: 'două ecuații, două necunoscute',
  statement: `<p>La ${g('reducere', 'metoda reducerii')} aduni sau scazi ecuațiile <b>membru cu membru</b>, ca una dintre necunoscute să dispară.</p>
    <p>Dacă coeficienții nu sunt opuși, înmulțești mai întâi una sau ambele ecuații cu numere diferite de zero.</p>`,
  formula: `${mm('A = B')} și ${mm('C = D')} ⇒ ${mm('A + C = B + D')}`,
  margin: { statement: 'Cauți necunoscuta ai cărei coeficienți se fac ușor opuși.', pitfalls: 'Înmulțești ambii membri ai ecuației, nu doar o parte.' },
  explore: { title: 'Caută perechea', intro: 'Mută <i>x</i> și <i>y</i> până când ambele ecuații sunt adevărate. Apoi vezi cât de repede o găsești prin reducere.', mount: pairExplore(SYS_RED) },
  proof: withMeta(linesProof('Adunăm două egalități adevărate și obținem tot una adevărată.', [
    [
      { show: '3x + 2y = 16', text: 'Prima ecuație.', why: 'O notăm (1).' },
      { show: 'x − 2y = 0', text: 'A doua ecuație.', why: 'Coeficienții lui y sunt opuși: 2 și −2.' },
      { show: '4x + 0y = 16', text: 'Adunăm membru cu membru.', why: 'La numere egale adunăm numere egale, deci sumele sunt egale.' },
      { show: 'x = 4', text: 'Împărțim la 4.', why: 'y a dispărut și a rămas o ecuație cu o necunoscută.' },
      { show: '4 − 2y = 0, deci y = 2', text: 'Înlocuim în a doua. Soluția: (4; 2).', why: 'Rămâne o ecuație doar în y, fiindcă x = 4 e deja aflat. Verificare în prima: 3·4 + 2·2 = 16.' },
    ],
  ]), {
  hypothesis: `${mm('3x + 2y = 16')} (1) și ${mm('x − 2y = 0')} (2).`,
  conclusion: `${mm('x = 4')}, ${mm('y = 2')}, deci S = {(4; 2)}.`,
  academic: [
    {
      title: 'Metoda reducerii',
      teorema: `Dacă A = B și C = D (numere), atunci A + C = B + D.`,
      ipoteza: `3x₀ + 2y₀ = 16 și x₀ − 2y₀ = 0.`,
      concluzie: `4x₀ = 16, deci x₀ = 4, apoi y₀ = 2.`,
      pasi: [
        `Adunăm membru cu membru: (3x₀ + 2y₀) + (x₀ − 2y₀) = 16 + 0, adică 4x₀ = 16.`,
        `Deci x₀ = 4. Din x₀ − 2y₀ = 0 rezultă 4 − 2y₀ = 0, deci y₀ = 2.`,
        `Suma (1) + (2) e o consecință. Dar (2) se reface scăzând (1) din sumă. Deci sistemul e echivalent cu {(1); 4x = 16}.`,
        `Verificare: 3·4 + 2·2 = 16 și 4 − 2·2 = 0.`,
      ],
    },
  ]
  }),
  example: {
    problem: `<p>Rezolvă sistemul ${mm('2x + 3y = 13')}, ${mm('3x − y = 3')}.</p>`,
    steps: [`Înmulțim a doua cu 3: ${calc('9x − 3y = 9')}`, `Adunăm cu prima: ${calc('11x = 22')}`, `Deci ${calc('x = 2')}`, `Din a doua: ${calc('3·2 − y = 3, deci y = 3')}`],
    why: ['Coeficienții lui y devin 3 și −3, opuși.', 'Termenii cu y se anulează.', 'Împărțim la 11.', 'Verificare în prima: 4 + 9 = 13.'],
    answer: 'Răspuns: S = {(2; 3)}.',
  },
  pitfalls: [
    { wrong: '3·(3x − y) = 3', right: '9x − 3y = 9', why: 'Și membrul drept se înmulțește cu același număr.' },
    { wrong: 'scazi ecuațiile și semnul lui −2y rămâne', right: '(3x + 2y) − (x − 2y) = 2x + 4y', why: 'La scădere se schimbă semnul fiecărui termen din a doua.' },
  ],
  exercises: [
    sysExercise('red-x', 'reduction', 'x', (s) => ['Uită-te la coeficienții lui y.', `Sunt opuși: ${sgn(s.b1)} și ${sgn(s.b2)}. Adună ecuațiile.`, `Obții ${s.a1 + s.a2}x = ${s.c1 + s.c2}.`], (s) => ({ words: `Un sistem cere o pereche (x; y) care verifică amândouă ecuațiile. Folosim reducerea.`, life: `Aduni două egalități ca pe două cântăriri: +${Math.abs(s.b1)}y dintr-una și −${Math.abs(s.b1)}y din cealaltă se anulează.`, steps: [`Coeficienții lui y sunt opuși: ${sgn(s.b1)} și ${sgn(s.b2)}.`, `Aduni ecuațiile: ${s.a1 + s.a2}x = ${s.c1 + s.c2}.`, `Împarți la ${s.a1 + s.a2}.`, `x = ${s.x}.`] })),
    sysExercise('red-y', 'reduction', 'y', (s) => ['Adună ecuațiile și află x.', `${s.a1 + s.a2}x = ${s.c1 + s.c2}.`, 'Înlocuiește x într-una dintre ecuații.'], (s) => ({ words: `Un sistem cere o pereche (x; y) care verifică amândouă ecuațiile. Folosim reducerea.`, life: `Aduni două egalități ca pe două cântăriri: +${Math.abs(s.b1)}y dintr-una și −${Math.abs(s.b1)}y din cealaltă se anulează.`, steps: [`Aduni ecuațiile: ${s.a1 + s.a2}x = ${s.c1 + s.c2}.`, `Afli x = ${s.x}.`, `Înlocuiești x într-una dintre ecuații.`, `y = ${s.y}.`] })),
    sysExercise('red-general', 'general', 'sum', (s) => ['Alege o necunoscută de eliminat.', `De exemplu, înmulțește prima ecuație cu ${Math.abs(s.b2)} și a doua cu ${Math.abs(s.b1)}, apoi ${s.b1 * s.b2 < 0 ? 'adună-le' : 'scade-le'}: y dispare.`, 'După x, află y și adună-le.'], (s) => ({ words: `Un sistem cere o pereche (x; y) care verifică amândouă ecuațiile. Cerem suma x + y.`, life: `Înmulțești ecuațiile ca să se anuleze o necunoscută. Apoi aduni sau scazi.`, steps: [`Alegi o necunoscută de eliminat.`, `Înmulțești ecuațiile ca necunoscuta aleasă să aibă coeficienți opuși.`, `Afli x = ${s.x}, apoi y = ${s.y}.`, `x + y = ${s.x + s.y}.`] })),
  ],
  quiz: [
    sysChoice('red-q-pereche', 'reduction'),
    { id: 'red-q-cu-cat', make: (rng) => { const k = rng.pick([2, 4, 5]); return choice(`<p>În sistemul ${mm(`x + ${k}y = 10`)}, ${mm('3x − y = 2')}, cu ce înmulțești a doua ecuație ca y să dispară la adunare?</p>`, `${k}`, [[`−${k}`, 'Atunci coeficienții ar avea același semn și s-ar aduna.'], ['3', 'Cu 3, a doua ecuație devine 9x − 3y = 6, iar y nu dispare la adunare.']], `−y · ${k} = −${k}y, opusul lui ${k}y.`); } },
    { id: 'red-q-regula', make: () => choice('<p>Când aduni două ecuații ale unui sistem, aduni:</p>', 'membrii stângi între ei și membrii drepți între ei', [['doar termenii cu x, iar restul se copiază din prima ecuație', 'Se adună toți termenii, în ambii membri.'], ['doar membrii stângi', 'Egalitatea s-ar strica.']], 'Egalitate plus egalitate dă egalitate.') },
  ],
  links: {
    needs: [{ chapter: 'ecuatii', lesson: 'sisteme-substitutie', why: ': ce înseamnă soluția unui sistem.' }],
    next: [{ chapter: 'ecuatii', lesson: 'probleme-cu-ecuatii', why: ': probleme cu două necunoscute.' }],
  },
};

// ——— probleme ———

const tickets: LifeScene = {
  title: 'Bilete la spectacol',
  intro: 'Prețuri inventate: biletul de elev costă 15 lei, cel de adult 25 de lei. S-au vândut 20 de bilete. Mută numărul de bilete de elev și vezi încasările. Când se strâng exact 360 de lei?',
  mount(host) {
    let e = 5;
    const draw = visual(host, {
      h: 120,
      label: 'bilete de elev și de adult, cu suma încasată',
      hint: 'mută biletele de elev',
      controls: [slider('elevi', 0, 20, e, (v) => ((e = v), draw()))],
      render(bd, info) {
        for (let i = 0; i < 20; i++) {
          const x = 24 + (i % 10) * 36;
          const y = 20 + Math.floor(i / 10) * 44;
          const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
          r.setAttribute('x', String(x));
          r.setAttribute('y', String(y));
          r.setAttribute('width', '30');
          r.setAttribute('height', '30');
          r.setAttribute('class', i < e ? 'box' : 'box adult');
          bd.layer('main').appendChild(r);
        }
        const sum = 15 * e + 25 * (20 - e);
        info.innerHTML = `${e} de elev și ${20 - e} de adult: ${mm(`15·${e} + 25·${20 - e} = ${sum}`)} lei. ${sum === 360 ? '<b>Exact 360: aceasta e soluția sistemului.</b>' : 'Ai nevoie de exact 360.'}`;
      },
    });
  },
};

export const problemeLesson: LessonDef = {
  id: 'probleme-cu-ecuatii',
  title: 'Probleme rezolvate cu ecuații și sisteme',
  short: 'notezi, scrii, rezolvi, verifici',
  kind: 'full',
  scope: 'probleme cu enunț',
  statement: `<p>Pașii: <b>notezi</b> ce cauți cu litere, <b>scrii</b> relațiile din enunț ca ecuații, <b>rezolvi</b>, apoi <b>verifici</b> pe enunț.</p>
    <p>O ${g('necunoscuta', 'necunoscută')} cere o ecuație. Două necunoscute cer, de obicei, un ${g('sistem', 'sistem')} de două ecuații.</p>
    <p>Răspunsul trebuie să aibă sens: un număr de bilete nu poate fi negativ sau fracționar.</p>`,
  formula: 'notez → scriu → rezolv → verific',
  margin: { statement: 'Scrie cu cuvinte ce înseamnă fiecare literă.', pitfalls: 'Verifică pe textul problemei, nu doar pe ecuație.' },
  explore: { title: 'Ghicește, apoi calculează', intro: 'O problemă: suma a două numere este 13, iar de două ori primul minus al doilea este 11. Caută perechea.', mount: pairExplore({ a1: 1, b1: 1, c1: 13, a2: 2, b2: -1, c2: 11, x: 8, y: 5 }) },
  proof: withMeta(linesProof('Din cuvinte în ecuații: biletele.', [
    [
      { show: 'x = bilete de elev, y = de adult', text: 'Notăm necunoscutele.', why: 'Fără notații clare nu putem scrie relații.' },
      { show: 'x + y = 20', text: 'În total sunt 20 de bilete.', why: 'Prima informație din enunț.' },
      { show: '15x + 25y = 360', text: 'Încasările sunt 360 de lei.', why: 'Fiecare bilet aduce prețul lui.' },
      { show: 'y = 20 − x, deci 15x + 25(20 − x) = 360', text: 'Aplicăm substituția.', why: 'Prima ecuație dă y imediat.' },
      { show: 'x = 14, y = 6', text: 'Verificare: 14·15 + 6·25 = 360.', why: 'Numerele sunt naturale și verifică enunțul.' },
    ],
  ]), {
  hypothesis: `${mm('x + y = 20')} și ${mm('15x + 25y = 360')} (x = bilete de elev, y = de adult, numere naturale).`,
  conclusion: `${mm('x = 14')}, ${mm('y = 6')}.`,
  academic: [
    {
      title: 'Din cuvinte în ecuații',
      ipoteza: `x, y ∈ ℕ; x + y = 20; 15x + 25y = 360.`,
      concluzie: `S = {(14; 6)}.`,
      pasi: [
        `Metodă: o problemă cu două necunoscute și două informații din enunț se rezolvă cu un sistem de două ecuații.`,
        `Din x + y = 20 rezultă y = 20 − x.`,
        `Înlocuim: 15x + 25(20 − x) = 360 ⇔ 15x + 500 − 25x = 360 ⇔ −10x = −140 ⇔ x = 14.`,
        `y = 20 − 14 = 6.`,
        `Verificare pe enunț: 14 + 6 = 20 și 14·15 + 6·25 = 210 + 150 = 360. Ambele sunt numere naturale, deci convin.`,
        `Dacă x ar fi ieșit negativ sau cu zecimale, respingeam soluția: nu există −2 bilete sau 2,5 bilete.`,
      ],
    },
  ]
  }),
  example: {
    problem: '<p>Suma a două numere este 40, iar unul este cu 8 mai mare decât celălalt. Află numerele.</p>',
    steps: [`Notăm numărul mic cu ${mm('x')}; cel mare este ${mm('x + 8')}.`, `Suma: ${calc('x + (x + 8) = 40')}`, `Rezolvăm: ${calc('2x = 32, deci x = 16')}`, `Numerele: ${calc('16 și 24')}`],
    why: ['O singură literă ajunge, pentru că al doilea număr se exprimă prin primul.', 'Traducem „suma este 40”.', 'Scădem 8 și împărțim la 2.', 'Verificare: 16 + 24 = 40 și 24 − 16 = 8.'],
    answer: 'Răspuns: 16 și 24.',
  },
  pitfalls: [
    { wrong: '„cu 8 mai mare” scris ca 8x', right: 'x + 8', why: '„Cu atât mai mare” înseamnă adunare; „de atâtea ori mai mare” înseamnă înmulțire.' },
    { wrong: 'accepți x = −3 bilete', right: 'verifici sensul soluției', why: 'O soluție a ecuației poate să nu aibă sens în problemă.' },
  ],
  exercises: [
    {
      id: 'pr-varsta',
      make(rng) {
        const child = rng.int(6, 16);
        const k = rng.int(2, 4);
        const sum = child * (k + 1);
        return { ...expr(`<p>Un părinte are de ${k} ori vârsta copilului. Împreună au ${cuNumar(sum, 'ani')}. Câți ani are copilul?</p>`, `${sum}/(${k} + 1)`, `${child}`, `<p>${mm(`x + ${k}x = ${sum}`)}, deci ${mm(`x = ${child}`)}.</p>`, [[`${sum}/${k}`, `În sumă intră și vârsta copilului: x + ${k}x.`], [`${k * child}`, 'Aceasta este vârsta părintelui.']], 'any'), hints: ['Notează vârsta copilului cu x.', `Părintele are ${k}x.`, `x + ${k}x = ${sum}.`], help: { words: `Notezi vârsta copilului cu x. Părintele are de ${k} ori mai mult.`, life: `Un copil și un părinte la masă. Împreună au ${cuNumar(sum, 'ani')}.`, steps: [`Copilul are x, părintele ${k}x.`, `x + ${k}x = ${sum}.`, `${k + 1}x = ${sum}.`, `x = ${child}.`] } };
      },
    },
    {
      id: 'pr-bancnote',
      make(rng) {
        const five = rng.int(2, 12);
        const ten = rng.int(2, 12);
        const n = five + ten;
        const sum = 5 * five + 10 * ten;
        return { ...expr(`<p>Ana are ${cuNumar(n, 'bancnote')}, de 5 lei și de 10 lei, în total ${cuNumar(sum, 'lei')}. Câte bancnote de 10 lei are?</p>`, `(${sum} - 5·${n})/5`, `${ten}`, `<p>${mm(`5(${n} − y) + 10y = ${sum}`)}, deci ${mm(`y = ${ten}`)}.</p>`, [...(five === ten ? [] : ([[`${five}`, 'Acestea sunt bancnotele de 5 lei.']] as [string, string][]))], 'any'), hints: ['Două necunoscute: x de 5 lei și y de 10 lei.', `x + y = ${n} și 5x + 10y = ${sum}.`, `Înlocuiește x = ${n} − y.`], help: { words: `Două necunoscute: câte bancnote de 5 lei și câte de 10 lei.`, life: `În portofel ai bancnote mici și mari. Știi câte sunt și cât fac.`, steps: [`x de 5 lei, y de 10 lei: x + y = ${n}.`, `5(${n} − y) + 10y = ${sum}.`, `5y = ${sum - 5 * n}.`, `y = ${ten}.`] } };
      },
    },
    {
      id: 'pr-dreptunghi',
      make(rng) {
        const w = rng.int(3, 15);
        const d = rng.int(2, 12);
        const P = 2 * (w + w + d);
        return { ...expr(`<p>Un dreptunghi are lungimea cu ${d} cm mai mare decât lățimea și perimetrul de ${P} cm. Cât este lățimea, în cm?</p>`, `(${P}/2 - ${d})/2`, `${w}`, `<p>${mm(`2(x + x + ${d}) = ${P}`)}, deci ${mm(`x = ${w}`)}.</p>`, [[`${w + d}`, 'Aceasta este lungimea.'], [`(${P} - ${d})/2`, 'Perimetrul cuprinde două lățimi și două lungimi.']], 'any'), hints: ['Lățimea este x, lungimea x + diferența.', `Semiperimetrul este ${P / 2}.`, `x + x + ${d} = ${P / 2}.`], help: { words: `Lățimea e x. Lungimea e x + ${d}. Perimetrul e dublul semiperimetrului.`, life: `Pui gard în jurul unui teren dreptunghiular. Știi lungimea gardului și cu cât e lungimea mai mare decât lățimea.`, steps: [`Semiperimetrul: ${P} : 2 = ${P / 2}.`, `x + x + ${d} = ${P / 2}.`, `2x = ${P / 2 - d}.`, `x = ${w}.`] } };
      },
    },
  ],
  quiz: [
    { id: 'pr-q-traducere', make: (rng) => { const k = rng.int(2, 9); return choice(`<p>„Un număr, mărit cu ${k}, este de două ori mai mare decât el.” Ecuația este:</p>`, mm(`x + ${k} = 2x`), [[mm(`${k}x = 2x`), '„Mărit cu” înseamnă adunare.'], [mm(`x + ${k} = x/2`), '„De două ori mai mare” este 2x.']], 'Traducem fiecare expresie.'); } },
    { id: 'pr-q-numar', make: (rng) => { const x = rng.int(3, 30); const k = rng.int(2, 15); return expr(`<p>Un număr adunat cu ${k} dă ${x + k}. Numărul este:</p>`, `${x + k} - ${k}`, `${x}`, `<p>Scazi numărul cunoscut: ${x + k} − ${k} = ${x}.</p>`, [[`${x + 2 * k}`, 'Operația inversă adunării este scăderea.']], 'any'); } },
    { id: 'pr-q-sens', make: () => choice('<p>O problemă despre numărul de elevi dă x = 12,5. Ce concluzie tragi?</p>', 'am greșit calculul sau problema nu are soluție', [['răspunsul este 12,5 elevi, fiindcă așa iese din calcul', 'Numărul de elevi trebuie să fie natural.'], ['rotunjim la 13', 'Rotunjirea ar strica relațiile din enunț.']], 'Soluția trebuie să aibă sens.') },
  ],
  lifeScene: tickets,
  links: { needs: [{ chapter: 'ecuatii', lesson: 'ecuatia-de-gradul-intai', why: ': ecuația cu o necunoscută.' }, { chapter: 'ecuatii', lesson: 'sisteme-reducere', why: ': sisteme.' }] },
};
