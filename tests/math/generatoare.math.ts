// Fiecare generator de probleme, pe 200 de seed-uri: un singur răspuns corect, numere care au sens
// și nicio variantă greșită egală cu cea bună.
import { describe, it, expect } from 'vitest';
import { chapters } from '../../src/chapters/registry';
import { makeRng } from '../../src/core/rng';
import { checkNumeric } from '../../src/core/quiz';
import { num } from '../../src/core/format';
import { checkExpr } from '../../src/math/check';
import { echoes } from '../../src/chapters/clean';
import { valueOf } from '../../src/math/parse';
import { equals, toNumber } from '../../src/math/exact';
import type { Chapter, ChoiceOption, ExamGen, Mistake, Question, QuestionGen } from '../../src/core/types';

const SEEDS = 200;

type Entry = { where: string; chapter: Chapter; gen: QuestionGen | ExamGen; kind: 'question' | 'exam' };

const entries: Entry[] = [];
const seen = new Set<object>();
for (const chapter of chapters) {
  const add = (place: string, gen: QuestionGen | ExamGen, kind: Entry['kind'] = 'question') => {
    if (seen.has(gen)) return;
    seen.add(gen);
    entries.push({ where: `${chapter.id}/${place} ${gen.id}`, chapter, gen, kind });
  };
  for (const l of chapter.lessons) {
    const p = l.practice ?? {};
    for (const g of [...(l.quiz ?? []), ...(l.exercises ?? []), ...(p.findError ?? []), ...(p.multi ?? []), ...(p.draw ?? [])]) add(l.id, g);
    for (const g of p.exam ?? []) add(l.id, g, 'exam');
  }
  for (const g of chapter.test ?? []) add('test', g);
}

/** Textul pe care îl vede elevul, fără etichete. */
const plain = (html: string) =>
  html
    .replace(/<\/?(p|div|li|br|ul|ol|table|tr|td|th|span)\b[^>]*>/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/[⁢​]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/** Unitățile pentru care un rezultat zero sau negativ nu are sens. */
const POSITIVE = /^(°|grade|mm|cm|dm|m|km|cm²|dm²|m²|cm³|lei|ani|elevi|bucăți|plăci|perechi|note|π cm|π cm²)$/;
const GEOMETRY = new Set(chapters.filter((c) => c.subject !== 'algebra').map((c) => c.id));

/** Problemele adunate o dată, cu un singur exemplu și numărul de seed-uri la care apar. */
class Report {
  private found = new Map<string, { count: number; seed: number; detail: string }>();
  add(where: string, issue: string, seed: number, detail = '') {
    const key = `${where}: ${issue}`;
    const old = this.found.get(key);
    if (old) old.count++;
    else this.found.set(key, { count: 1, seed, detail });
  }
  lines(): string[] {
    return [...this.found].map(([key, v]) => `${key} [${v.count}/${SEEDS} seed-uri, de ex. ${v.seed}${v.detail ? `: ${v.detail}` : ''}]`);
  }
}

const unique = new Report(); // răspunsul corect e unic și acceptat
const distractor = new Report(); // nicio greșeală egală cu răspunsul
const sense = new Report(); // numere fără sens
const twins = new Report(); // același număr greșit cu două explicații diferite
const broken = new Report(); // generatorul crapă sau scrie NaN

function numeric(where: string, seed: number, chapter: Chapter, q: { answer: number; unit: string; tolerance?: number; mistakes: Mistake[] }) {
  const tol = q.tolerance ?? 0.01;
  if (!Number.isFinite(q.answer)) return broken.add(where, 'răspunsul nu e un număr', seed, String(q.answer));
  const typed = num(q.answer, 4);
  if (checkNumeric(q, typed).status !== 'correct') unique.add(where, 'răspunsul corect, scris de elev, nu e acceptat', seed, `${typed} ${q.unit}`);
  const unit = q.unit.trim();
  if (POSITIVE.test(unit) || (GEOMETRY.has(chapter.id) && unit !== '')) {
    if (q.answer <= 0) sense.add(where, 'răspuns zero sau negativ', seed, `${q.answer} ${unit}`);
    if ((unit === '°' || unit === 'grade') && q.answer > 1800) sense.add(where, 'unghi prea mare', seed, `${q.answer}`);
  }
  const values = new Map<number, string>();
  for (const m of q.mistakes) {
    if (!Number.isFinite(m.value)) {
      broken.add(where, 'greșeală fără valoare', seed, m.msg);
      continue;
    }
    if (Math.abs(m.value - q.answer) <= tol) distractor.add(where, 'o greșeală are valoarea răspunsului', seed, `${m.value} „${m.msg}”`);
    if (POSITIVE.test(unit) && m.value <= 0) sense.add(where, 'greșeală cu valoare zero sau negativă', seed, `${m.value} ${unit} „${m.msg}”`);
    const k = Math.round(m.value / tol);
    if (values.has(k) && values.get(k) !== m.msg) twins.add(where, 'două explicații pentru același număr greșit', seed, `${m.value}: „${values.get(k)}” / „${m.msg}”`);
    values.set(k, m.msg);
  }
}

/** Valoarea unei variante scrise ca număr simplu („0,5”, „12 cm”), altfel nimic. */
const optionValue = (html: string): string | null => {
  // în MathML, fără etichete „√5” și „5” ar arăta la fel: comparăm ca număr numai textul simplu
  if (html.includes('<math')) return null;
  const text = plain(html);
  const m = text.match(/^(−?\d+(?:,\d+)?)(?:\/(\d+))?\s*(°|cm²|cm|m²|m|lei)?$/);
  return m ? `${Number(m[1].replace('−', '-').replace(',', '.')) / Number(m[2] ?? 1)} ${m[3] ?? ''}` : null;
};

function options(where: string, seed: number, list: ChoiceOption[], what: string) {
  const good = list.filter((o) => o.correct);
  if (good.length !== 1) unique.add(where, `${what}: ${good.length} variante corecte`, seed, list.map((o) => plain(o.text)).join(' | '));
  const norm = (o: ChoiceOption) => o.text.replace(/\s+/g, ' ').trim().toLowerCase();
  for (let i = 0; i < list.length; i++)
    for (let j = i + 1; j < list.length; j++) {
      const a = list[i];
      const b = list[j];
      const va = optionValue(a.text);
      const same = norm(a) === norm(b) || (va !== null && va === optionValue(b.text));
      if (!same) continue;
      if (a.correct || b.correct) distractor.add(where, `${what}: o variantă greșită e egală cu cea corectă`, seed, plain(a.text));
      else twins.add(where, `${what}: două variante greșite identice`, seed, plain(a.text));
    }
}

function texts(where: string, seed: number, chapter: Chapter, all: string[]) {
  for (const t of all.map(plain)) {
    const bad = t.match(/NaN|undefined|Infinity|\[object/);
    if (bad) broken.add(where, `textul conține ${bad[0]}`, seed, t.slice(0, 120));
    if (!GEOMETRY.has(chapter.id)) continue;
    // minus lipit de număr, urmat de unitate: o lungime sau un unghi negativ (scăderile au spațiu după minus)
    const negative = t.match(/(?:^|[\s=(])[−-]\d+(?:,\d+)?\s?(?:cm|m\b|°)/);
    if (negative) sense.add(where, 'lungime sau unghi negativ în text', seed, t.slice(0, 120));
    const zero = t.match(/(?:^|[^\d,.])0\s?(?:cm²|cm\b|°)/);
    if (zero) sense.add(where, 'lungime sau unghi zero în text', seed, t.slice(0, 120));
  }
}

const copied = new Report(); // răspuns scris în enunț, doar la unele numere
const echoed = new Map<string, number>();

for (const { where, chapter, gen, kind } of entries) {
  for (let seed = 1; seed <= SEEDS; seed++) {
    try {
      if (kind === 'exam') {
        const p = (gen as ExamGen).make(makeRng(seed));
        for (const [name, v] of Object.entries(p.check)) {
          if (!Number.isFinite(v)) broken.add(where, `valoarea „${name}” nu e un număr`, seed);
          else if (GEOMETRY.has(chapter.id) && v <= 0) sense.add(where, `valoarea „${name}” e zero sau negativă`, seed, String(v));
        }
        const points = p.parts.flatMap((x) => x.barem).reduce((s, b) => s + b.points, 0);
        if (points !== 5) unique.add(where, `baremul are ${points} puncte`, seed);
        texts(where, seed, chapter, [p.prompt, ...p.parts.flatMap((x) => [x.task, ...x.barem.map((b) => b.text)])]);
        continue;
      }
      const q = (gen as QuestionGen).make(makeRng(seed)) as Question;
      if (echoes(q)) echoed.set(where, (echoed.get(where) ?? 0) + 1);
      const shown = [q.prompt];
      if (q.type === 'numeric') {
        numeric(where, seed, chapter, q);
        shown.push(q.explain);
      } else if (q.type === 'expr') {
        // „±√5” înseamnă două soluții opuse: comparăm valoarea fără semn
        const both = q.answer.startsWith('±');
        const answer = valueOf(both ? q.answer.slice(1) : q.answer);
        if (q.of && !equals(valueOf(q.of.replace(/^±/, '')), answer)) unique.add(where, 'răspunsul nu e egal cu expresia cerută', seed, `${q.of} ≠ ${q.answer}`);
        if (checkExpr(q, q.answer).status !== 'correct') unique.add(where, 'răspunsul corect, scris de elev, nu e acceptat', seed, q.answer);
        if (GEOMETRY.has(chapter.id) && toNumber(answer) <= 0) sense.add(where, 'răspuns zero sau negativ', seed, q.answer);
        const values = new Map<string, string>();
        for (const m of q.mistakes) {
          if (checkExpr(q, m.expr).status === 'correct') distractor.add(where, 'o greșeală e acceptată ca răspuns corect', seed, `${m.expr} „${m.msg}”`);
          if (values.has(m.expr) && values.get(m.expr) !== m.msg) twins.add(where, 'două explicații pentru aceeași greșeală', seed, m.expr);
          values.set(m.expr, m.msg);
        }
        shown.push(q.explain);
      } else if (q.type === 'choice') {
        options(where, seed, q.options, 'variante');
        shown.push(q.explain, ...q.options.map((o) => o.text));
      } else if (q.type === 'find-error') {
        if (!(q.wrongIndex >= 0 && q.wrongIndex < q.steps.length)) unique.add(where, 'pasul greșit nu există', seed, String(q.wrongIndex));
        options(where, seed, q.reasons, 'motive');
        shown.push(q.explain, ...q.steps, ...q.reasons.map((o) => o.text));
      } else {
        for (const part of q.parts) {
          numeric(`${where} ${part.label}`, seed, chapter, part);
          shown.push(part.prompt, part.explain);
        }
      }
      texts(where, seed, chapter, [...shown, ...((q as { hints?: string[] }).hints ?? [])]);
    } catch (e) {
      broken.add(where, 'generatorul dă eroare', seed, String(e).slice(0, 120));
    }
  }
  const n = echoed.get(where) ?? 0;
  if (n > 0 && n < SEEDS) copied.add(where, `răspunsul e în enunț la ${n} seed-uri, deși se poate altfel`, 1);
}

describe(`generatoarele de probleme (${entries.length}, câte ${SEEDS} de seed-uri)`, () => {
  it('s-au găsit generatoare în toate capitolele', () => {
    expect(entries.length).toBeGreaterThan(400);
    expect(new Set(entries.map((e) => e.chapter.id)).size).toBe(chapters.length);
  });
  it('niciun generator nu dă eroare și nu scrie valori goale', () => expect(broken.lines()).toEqual([]));
  it('există un singur răspuns corect, iar aplicația îl acceptă', () => expect(unique.lines()).toEqual([]));
  it('nicio variantă sau greșeală nu e egală cu răspunsul corect', () => expect(distractor.lines()).toEqual([]));
  it('nu apar numere negative sau zero unde nu au sens', () => expect(sense.lines()).toEqual([]));
  it('aceeași greșeală nu are două explicații diferite', () => expect(twins.lines()).toEqual([]));
  it('răspunsul apare în enunț numai la problemele unde apare mereu', () => expect(copied.lines()).toEqual([]));
});
