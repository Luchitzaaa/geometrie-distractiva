import { describe, it, expect } from 'vitest';
import { shapeKey, normShape, expandShapes } from './shapes';

describe('cheile notațiilor geometrice', () => {
  it('AB = BA pentru segment și arc', () => {
    expect(shapeKey('seg', 'BA')).toBe(shapeKey('seg', 'AB'));
    expect(shapeKey('arc', 'DC')).toBe('arc:CD');
  });
  it('unghiul își păstrează vârful la mijloc: ∢AOB = ∢BOA, dar ≠ ∢OAB', () => {
    expect(shapeKey('ang', 'BOA')).toBe(shapeKey('ang', 'AOB'));
    expect(shapeKey('ang', 'OAB')).not.toBe(shapeKey('ang', 'AOB'));
  });
  it('triunghiul nu depinde de ordinea literelor, dar e altceva decât unghiul', () => {
    expect(shapeKey('tri', 'BOA')).toBe(shapeKey('tri', 'AOB'));
    expect(shapeKey('tri', 'AOB')).not.toBe(shapeKey('ang', 'AOB'));
  });
  it('normShape normalizează cheile scrise de mână', () => {
    expect(normShape('seg:BA')).toBe('seg:AB');
    expect(normShape('pt:O')).toBe('pt:O');
  });
});

describe('marcajele din text', () => {
  it('devin elemente cu data-shape, iar textul vizibil e cel obișnuit', () => {
    const out = expandShapes('Unghiul {ang:AOB}, coarda {seg:BA}, punctul {pt:O}, Δ{tri:AOB}');
    expect(out).toContain('data-shape="ang:AOB"');
    expect(out).toContain('data-shape="seg:AB"');
    expect(out).toContain('data-shape="pt:O"');
    expect(out).toContain('∢<i>AOB</i>');
    expect(out).not.toMatch(/\{(seg|ang|tri|arc|pt):/);
  });
  it('textul fără marcaje rămâne neschimbat', () => {
    expect(expandShapes('<p>fără nimic {x}</p>')).toBe('<p>fără nimic {x}</p>');
  });
});
