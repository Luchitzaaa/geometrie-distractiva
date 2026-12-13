import { describe, it, expect } from 'vitest';
import * as X from './exact';
import { parse, evaluate, readAnswer, valueOf } from './parse';
import { checkExpr, simplestIssue } from './check';
import { mm } from './mathml';
import { makeRng } from '../core/rng';

const same = (a: string, b: string) => X.equals(valueOf(a), valueOf(b));
const SEEDS = Array.from({ length: 500 }, (_, i) => i * 7919 + 3);

describe('aritmetica exactă', () => {
  it('echivalențe', () => {
    expect(same('2√3', '√12')).toBe(true);
    expect(same('1/2', '0,5')).toBe(true);
    expect(same('2/4', '0.5')).toBe(true);
    expect(same('√8 + √2', '3√2')).toBe(true);
    expect(same('√(9+16)', '5')).toBe(true);
    expect(same('1/√2', '√2/2')).toBe(true);
    expect(same('1/(√2 - 1)', '√2 + 1')).toBe(true);
    expect(same('√2·√8', '4')).toBe(true);
    expect(same('(2√3)²', '12')).toBe(true);
    expect(same('2^-2', '1/4')).toBe(true);
    expect(same('√(1/4)', '1/2')).toBe(true);
  });

  it('ce nu e echivalent rămâne diferit', () => {
    expect(same('√(9+16)', '√9 + √16')).toBe(false);
    expect(same('√2 + √3', '√5')).toBe(false);
    expect(same('3√2', '√6')).toBe(false);
    // foarte aproape ca zecimale, dar nu egale
    expect(same('√2', '1,41421356')).toBe(false);
    expect(same('99/70', '√2')).toBe(false);
  });

  it('refuză ce nu are sens', () => {
    for (const bad of ['1/0', '√-4', '√(√2)', '2+', '((1)', 'abc', '1/(√2-√2)', '', '9999999999999999999']) expect(() => valueOf(bad), bad).toThrow();
  });

  it('proprietăți pe 500 de seturi de numere', () => {
    for (const s of SEEDS) {
      const r = makeRng(s);
      const a = r.int(1, 12);
      const b = r.int(2, 30);
      const c = r.int(1, 12);
      const x = X.surd(a, b);
      // (a√b)² = a²b
      expect(X.equals(X.mul(x, x), X.rational(a * a * b))).toBe(true);
      // a√b = √(a²b)
      expect(X.equals(x, X.sqrt(X.rational(a * a * b)))).toBe(true);
      // (x + c) − c = x, x · (1/x) = 1
      const y = X.add(x, X.rational(c));
      expect(X.equals(X.sub(y, X.rational(c)), x)).toBe(true);
      expect(X.equals(X.mul(y, X.inv(y)), X.rational(1))).toBe(true);
      // scrierea produsă de show se citește înapoi la același număr
      expect(X.equals(valueOf(X.show(y)), y)).toBe(true);
      expect(Math.abs(X.toNumber(y) - (a * Math.sqrt(b) + c))).toBeLessThan(1e-9);
      const sp = X.splitSquare(a * a * b);
      expect(sp.k * sp.k * sp.r).toBe(a * a * b);
      for (let p = 2; p * p <= sp.r; p++) expect(sp.r % (p * p)).not.toBe(0);
    }
  });
});

describe('citirea răspunsului', () => {
  it('acceptă „x = 3” și „3 = x”', () => {
    expect(X.equals(readAnswer('x = 3').value, X.rational(3))).toBe(true);
    expect(X.equals(readAnswer('3 = x').value, X.rational(3))).toBe(true);
  });
  it('semnele de pe tastatură', () => {
    expect(same('6·√2', '6√2')).toBe(true);
    expect(same('12 : 4', '3')).toBe(true);
    expect(same('5 − 2', '3')).toBe(true);
    expect(same('sqrt(8)', '2√2')).toBe(true);
    expect(evaluate(parse('2(1+√2)'))).toBeTruthy();
  });
});

describe('forma răspunsului', () => {
  const issue = (s: string) => simplestIssue(parse(s));
  it('forme terminate', () => {
    for (const ok of ['6√2', '√5', '-3√7', '5', '2 + 3√2', '2√3/5', '1/2', '5√2 - √3']) expect(issue(ok), ok).toBeNull();
  });
  it('forme neterminate', () => {
    for (const bad of ['√72', '3√8', '√4', '2·3√2', '√2·√3', '√2 + √2', '1/√2', '4/8', '√(9+16)', '√1']) expect(issue(bad), bad).not.toBeNull();
  });
  it('verdictul', () => {
    const q = { answer: '6√2', form: 'simplest' as const, mistakes: [{ expr: '36√2', msg: 'pătrat' }] };
    expect(checkExpr(q, '6√2').status).toBe('correct');
    expect(checkExpr(q, '√72').status).toBe('form');
    expect(checkExpr(q, '3√8').status).toBe('form');
    expect(checkExpr(q, '36√2')).toMatchObject({ status: 'wrong', msg: 'pătrat' });
    expect(checkExpr(q, '7').status).toBe('wrong');
    expect(checkExpr(q, '6√').status).toBe('invalid');
    expect(checkExpr(q, ' ').status).toBe('empty');
    expect(checkExpr({ answer: '√45', form: 'entire', mistakes: [] }, '3√5').status).toBe('form');
    expect(checkExpr({ answer: '√45', form: 'entire', mistakes: [] }, '√45').status).toBe('correct');
    expect(checkExpr({ answer: '√12', mistakes: [] }, '2√3').status).toBe('correct');
  });
});

describe('MathML', () => {
  it('scrie exponentul negativ cu semnul „−”, nu cu cratimă', () => {
    const html = mm('4^−2');
    expect(html).toContain('<mo>−</mo><mn>2</mn></mrow></msup>');
    expect(html).not.toContain('-2');
  });

  it('radical, fracție, putere, litere', () => {
    expect(mm('√(a²·b) = a√b')).toContain('<msqrt>');
    expect(mm('1/2')).toContain('<mfrac>');
    expect(mm('a²')).toContain('<msup>');
    expect(mm('72 : 4 = 18')).toContain('<mo>:</mo>');
  });
  it('textul care nu se poate citi apare ca text, fără să strice pagina', () => {
    expect(mm('???')).toContain('<mtext>');
  });
});
