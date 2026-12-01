// La romb, ce scrie la „Îți trebuie mai departe la” vine chiar mai târziu în cuprins.
import { describe, it, expect } from 'vitest';
import { chapters } from '../registry';

const order = chapters.flatMap((c) => c.lessons.map((l) => `${c.id}/${l.id}`));

describe('legăturile lecțiilor despre romb', () => {
  const romb = chapters.find((c) => c.id === 'romb')!;
  it('„mai departe” duce înainte, „vezi și” duce înapoi', () => {
    for (const l of romb.lessons) {
      const here = order.indexOf(`romb/${l.id}`);
      for (const k of l.links?.next ?? []) expect(order.indexOf(`${k.chapter}/${k.lesson}`), `${l.id} → ${k.lesson}`).toBeGreaterThan(here);
      for (const k of l.links?.related ?? []) {
        const there = order.indexOf(`${k.chapter}/${k.lesson}`);
        expect(there, `${l.id} → ${k.lesson}`).toBeGreaterThanOrEqual(0);
        expect(there).toBeLessThan(here);
      }
    }
  });
  it('Pătratul apare la „vezi și”', () => {
    expect(romb.lessons.flatMap((l) => l.links?.related ?? []).map((k) => k.lesson)).toEqual(['patratul', 'patratul']);
  });
});
