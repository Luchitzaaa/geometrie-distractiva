import { describe, it, expect } from 'vitest';
import { SOLVERS } from './solvers';
import { verifyProblem, explanationOk } from './verify';

describe('solvere AI', () => {
  it('au răspunsul corect pe cazuri cunoscute', () => {
    expect(SOLVERS['cerc-arc-mare'].solve([128])).toBe(232);
    expect(SOLVERS['cerc-diametru'].solve([22])).toBe(44);
    expect(SOLVERS['pol-central'].solve([9])).toBe(40);
    expect(SOLVERS['pol-interior'].solve([9])).toBe(140);
    expect(SOLVERS['cerc-lungime'].solve([19])).toBe(38);
    expect(SOLVERS['cerc-aria-d'].solve([24])).toBe(144);
    expect(SOLVERS['coarda-dist'].solve([17, 30])).toBe(8);
    expect(SOLVERS['tan-lungime'].solve([18, 30])).toBe(24);
  });
  it('resping parametri care nu dau o problemă bună', () => {
    expect(SOLVERS['cerc-arc-mare'].solve([5])).toBeNull();
    expect(SOLVERS['pol-central'].solve([7])).toBeNull();
    expect(SOLVERS['coarda-dist'].solve([17, 31])).toBeNull();
    expect(SOLVERS['coarda-dist'].solve([10, 12])).toBe(8);
    expect(SOLVERS['tan-lungime'].solve([10, 20])).toBeNull();
    expect(SOLVERS['cerc-aria-d'].solve([25])).toBeNull();
  });
});

describe('verifyProblem', () => {
  const good = { enunt: 'Punctele A și B sunt pe un cerc, iar ∢AOB = 100°. Cât are arcul mare AB?', params: [100] };
  it('acceptă o problemă bună și calculează răspunsul cu solverul, nu cu AI-ul', () => {
    expect(verifyProblem('cerc-arc-mare', { ...good, answer: 999 })).toEqual({ ...good, answer: 260, unit: '°' });
  });
  it('respinge: tip fără solver, număr în plus în enunț, parametru lipsă din enunț, două întrebări, repetare', () => {
    expect(verifyProblem('tip-necunoscut', good)).toBeNull();
    expect(verifyProblem('cerc-arc-mare', { enunt: 'Cercul are 3 puncte, iar ∢AOB = 100°. Cât are arcul mare AB?', params: [100] })).toBeNull();
    expect(verifyProblem('cerc-arc-mare', { enunt: 'Cât are arcul mare AB?', params: [100] })).toBeNull();
    expect(verifyProblem('cerc-arc-mare', { enunt: 'AOB = 100°. Cât e arcul mare? Dar cel mic?', params: [100] })).toBeNull();
    expect(verifyProblem('cerc-arc-mare', good, [good.enunt])).toBeNull();
    expect(verifyProblem('cerc-arc-mare', { enunt: good.enunt, params: [101] })).toBeNull();
    expect(verifyProblem('cerc-arc-mare', { enunt: good.enunt.replace('100', '5'), params: [5] })).toBeNull();
  });
  it('explanationOk', () => {
    expect(explanationOk('Gândește-te la tot cercul.', '260')).toBe(true);
    expect(explanationOk('Răspunsul e 260.', '260')).toBe(false);
  });
});
