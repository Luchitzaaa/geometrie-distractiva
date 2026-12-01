// Regula coincidențelor: se cer alte numere, iar la sfârșit nicio greșeală nu mai e ambiguă.
import { describe, it, expect } from 'vitest';
import { cleanChapter, cleanQuestion, clashes, echoes, TRIES } from './clean';
import { makeRng } from '../core/rng';
import { chapters } from './registry';
import type { Chapter, NumericQuestion, QuestionGen } from '../core/types';

const question = (answer: number, ...values: number[]): NumericQuestion => ({ type: 'numeric', prompt: 'cât e r?', answer, unit: 'cm', explain: '', mistakes: values.map((value, i) => ({ value, msg: `greșeala ${i}` })) });

describe('coincidențele', () => {
  it('recunoaște două greșeli cu același număr și o greșeală cât răspunsul', () => {
    expect(clashes(question(5, 8, 9))).toBe(false);
    expect(clashes(question(5, 8, 8))).toBe(true);
    expect(clashes(question(5, 5, 8))).toBe(true);
  });
  it('recunoaște un răspuns scris deja în enunț', () => {
    const asked = (prompt: string, answer = 5) => echoes({ ...question(answer, 8), prompt });
    expect(asked('latura are <i>AB</i> = 5 cm')).toBe(true);
    expect(asked('latura are 2,5 cm', 2.5)).toBe(true);
    expect(asked('scara 1 : 100 000', 100000)).toBe(true);
    expect(asked('latura are 15 cm')).toBe(false);
    expect(asked('punctul (−5; 2)')).toBe(false);
  });
  it('cere alte numere când răspunsul e în enunț, dar îl lasă acolo unde nu se poate altfel', () => {
    let calls = 0;
    const sometimes: QuestionGen = { id: 's', make: () => (++calls < 3 ? { ...question(5, 8), prompt: 'AB = 5' } : question(6, 8, 9)) };
    const always: QuestionGen = { id: 'a', make: () => (calls++, { ...question(5, 8), prompt: 'AB = 5' }) };
    cleanChapter({ lessons: [{ quiz: [sometimes, always] }] } as unknown as Chapter);
    expect(sometimes.make(makeRng(1))).toMatchObject({ answer: 6 });
    calls = 0;
    expect(always.make(makeRng(1))).toMatchObject({ answer: 5 });
    expect(calls).toBe(TRIES);
  });
  it('dacă nu poate scăpa, scoate greșeala egală cu răspunsul și pe cele zero sau negative', () => {
    expect(cleanQuestion(question(5, 5, 0, -2, 7)).mistakes.map((m) => m.value)).toEqual([7]);
  });
  it('cere alte numere până dispare coincidența, dar nu la nesfârșit', () => {
    let calls = 0;
    const gen: QuestionGen = { id: 't', make: () => (++calls < 3 ? question(5, 8, 8) : question(6, 8, 9)) };
    const never: QuestionGen = { id: 'n', make: () => (calls++, question(5, 5, 7)) };
    const chapter = { lessons: [{ quiz: [gen, never] }] } as unknown as Chapter;
    cleanChapter(chapter);
    expect(gen.make(makeRng(1))).toMatchObject({ answer: 6 });
    expect(calls).toBe(3);
    calls = 0;
    expect((never.make(makeRng(1)) as NumericQuestion).mistakes.map((m) => m.value)).toEqual([7]);
    expect(calls).toBe(TRIES);
  });
  it('același număr de problemă dă mereu aceeași problemă', () => {
    const gen = chapters.find((c) => c.id === 'trapez')!.lessons.flatMap((l) => l.quiz ?? []).find((g) => g.id === 'ls-calc')!;
    for (const seed of [1, 68, 4821]) expect(gen.make(makeRng(seed)).prompt).toBe(gen.make(makeRng(seed)).prompt);
  });
});
