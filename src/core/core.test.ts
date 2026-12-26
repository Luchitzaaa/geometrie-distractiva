import { describe, it, expect } from 'vitest';
import { parseAnswer, num, isRound, withUnit } from './format';
import { checkNumeric, diagnose } from './quiz';
import { makeRng } from './rng';
import { angleDeg, pt, lineIntersection, rotate, polygonArea } from './geometry';

describe('citirea răspunsurilor', () => {
  it('acceptă virgulă, punct, fracții și unitatea scrisă din obișnuință', () => {
    expect(parseAnswer('7,5')).toBe(7.5);
    expect(parseAnswer(' 7.5 ')).toBe(7.5);
    expect(parseAnswer('15/2')).toBe(7.5);
    expect(parseAnswer('12 cm')).toBe(12);
    expect(parseAnswer('48 cm²')).toBe(48);
    expect(parseAnswer('120°')).toBe(120);
    expect(parseAnswer('120 de grade')).toBe(120);
    expect(parseAnswer('−3')).toBe(-3);
  });
  it('refuză ce nu e număr', () => {
    expect(parseAnswer('')).toBeNull();
    expect(parseAnswer('abc')).toBeNull();
    expect(parseAnswer('3/0')).toBeNull();
    expect(parseAnswer('1,2,3')).toBeNull();
  });
});

describe('scrierea numerelor', () => {
  it('folosește virgula și taie zerourile', () => {
    expect(num(7)).toBe('7');
    expect(num(7.5)).toBe('7,5');
    expect(num(7.25)).toBe('7,25');
    expect(num(1 / 3)).toBe('0,33');
    expect(num(-2)).toBe('−2');
    expect(num(-0.0001)).toBe('0');
  });
  it('isRound', () => {
    expect(isRound(7.25)).toBe(true);
    expect(isRound(1 / 3)).toBe(false);
  });
});

describe('verificarea și diagnosticul', () => {
  const q = {
    answer: 9,
    mistakes: [
      { value: 18, msg: 'ai uitat să împarți la 2' },
      { value: 9, msg: 'greșeală care dă întâmplător răspunsul bun' },
      { value: 3, msg: 'ai scăzut' },
    ],
  };
  it('recunoaște răspunsul corect, cu toleranță mică', () => {
    expect(checkNumeric(q, '9').status).toBe('correct');
    expect(checkNumeric(q, '9,001').status).toBe('correct');
  });
  it('spune ce greșeală a făcut elevul', () => {
    const v = checkNumeric(q, '18');
    expect(v.status).toBe('wrong');
    expect(v.msg).toBe('ai uitat să împarți la 2');
  });
  it('ignoră greșelile care coincid cu răspunsul bun', () => {
    expect(diagnose(q.mistakes, 9, 9)).toBeNull();
  });
  it('o greșeală cu valoare irațională e recunoscută și când elevul rotunjește la două zecimale', () => {
    const irational = { answer: 5, mistakes: [{ value: Math.sqrt(13), msg: 'ai adunat pătratele catetelor' }] };
    for (const scris of ['3,61', '3.61', '3,6055']) {
      const v = checkNumeric(irational, scris);
      expect(v.status, scris).toBe('wrong');
      expect(v.msg, scris).toBe('ai adunat pătratele catetelor');
    }
  });
  it('dă un mesaj general pentru o greșeală necunoscută', () => {
    const v = checkNumeric(q, '11');
    expect(v.status).toBe('wrong');
    expect(v.status === 'wrong' && v.known).toBe(false);
  });
  it('cere un număr când câmpul e gol sau greșit scris', () => {
    expect(checkNumeric(q, '').status).toBe('empty');
    expect(checkNumeric(q, 'nouă').status).toBe('invalid');
  });
});

describe('rng', () => {
  it('aceeași sămânță dă aceleași numere', () => {
    const a = makeRng(5);
    const b = makeRng(5);
    for (let i = 0; i < 20; i++) expect(a.int(0, 100)).toBe(b.int(0, 100));
  });
  it('int rămâne în interval', () => {
    const r = makeRng(1);
    for (let i = 0; i < 2000; i++) {
      const v = r.int(3, 7);
      expect(v).toBeGreaterThanOrEqual(3);
      expect(v).toBeLessThanOrEqual(7);
    }
  });
});

describe('geometrie', () => {
  it('unghiuri, intersecții, rotații, arii', () => {
    expect(angleDeg(pt(1, 0), pt(0, 0), pt(0, 1))).toBeCloseTo(90);
    expect(angleDeg(pt(1, 0), pt(0, 0), pt(-1, 0))).toBeCloseTo(180);
    const i = lineIntersection(pt(0, 0), pt(2, 2), pt(0, 2), pt(2, 0))!;
    expect(i.x).toBeCloseTo(1);
    expect(i.y).toBeCloseTo(1);
    expect(lineIntersection(pt(0, 0), pt(1, 0), pt(0, 1), pt(1, 1))).toBeNull();
    const r = rotate(pt(2, 0), pt(1, 0), 180);
    expect(r.x).toBeCloseTo(0);
    expect(r.y).toBeCloseTo(0);
    expect(polygonArea([pt(0, 0), pt(4, 0), pt(4, 3), pt(0, 3)])).toBe(12);
  });
});

describe('withUnit', () => {
  it('lipește gradul de număr și pune spațiu la celelalte unități', () => {
    expect(withUnit('30', '°')).toBe('30°');
    expect(withUnit('12', 'cm')).toBe('12 cm');
    expect(withUnit('7', '')).toBe('7');
  });
});
