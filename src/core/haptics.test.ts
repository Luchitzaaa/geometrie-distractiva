import { describe, it, expect } from 'vitest';
import { pwm, hapticPattern, PWM_PERIOD, type HapticType } from './haptics';

const TYPES: HapticType[] = ['tap', 'select', 'success', 'error', 'complete'];

describe('PWM pentru vibrații', () => {
  it('fiecare ciclu are lungimea perioadei: pornit + oprit', () => {
    const p = pwm([{ ms: 100, from: 0.3 }]); // 0,3 · 2 = 0,6: nu ajunge la maxim
    expect(p.length % 2).toBe(0);
    for (let i = 0; i < p.length; i += 2) expect(p[i] + p[i + 1]).toBe(PWM_PERIOD);
  });
  it('intensitatea mai mare înseamnă „pornit” mai lung', () => {
    const slab = pwm([{ ms: 20, from: 0.2 }])[0];
    const tare = pwm([{ ms: 20, from: 0.9 }])[0];
    expect(tare).toBeGreaterThan(slab);
  });
  it('o rampă crescătoare dă „pornit” tot mai lung', () => {
    const p = pwm([{ ms: 100, from: 0.1, to: 1 }]);
    const on = p.filter((_, i) => i % 2 === 0);
    for (let i = 1; i < on.length; i++) expect(on[i]).toBeGreaterThanOrEqual(on[i - 1]);
    expect(on[on.length - 1]).toBeGreaterThan(on[0]);
  });
  it('intensitatea 0 e pauză, iar șablonul nu începe cu pauză goală și nu se termină cu ea', () => {
    const p = pwm([{ ms: 20, from: 1 }, { ms: 40, from: 0 }, { ms: 20, from: 1 }]);
    expect(p[p.length - 1]).toBeGreaterThan(0);
    expect(p.length % 2).toBe(1);
    expect(p.some((x, i) => i % 2 === 1 && x >= 40)).toBe(true);
  });
  it('toate tipurile dau șabloane valide și scurte (sub o secundă)', () => {
    for (const t of TYPES) {
      const p = hapticPattern(t);
      expect(p.length, t).toBeGreaterThan(0);
      expect(p.every((x) => Number.isInteger(x) && x >= 0), t).toBe(true);
      expect(p.reduce((a, b) => a + b, 0), t).toBeLessThanOrEqual(1000);
    }
  });
  it('greșit și corect se simt diferit', () => {
    expect(hapticPattern('error')).not.toEqual(hapticPattern('success'));
  });
});
