// „Îți trebuie mai departe la” duce numai la lecții care vin mai târziu; cele dinainte stau la „Vezi și”.
import { describe, it, expect } from 'vitest';
import { chapters } from './registry';

const order = chapters.flatMap((c) => c.lessons.map((l) => `${c.id}/${l.id}`));

describe('legăturile dintre lecții', () => {
  it('„mai departe” duce înainte, „vezi și” duce înapoi, toate la lecții care există', () => {
    const wrong: string[] = [];
    for (const c of chapters)
      for (const l of c.lessons) {
        const here = order.indexOf(`${c.id}/${l.id}`);
        for (const [kind, list] of [['mai departe', l.links?.next], ['vezi și', l.links?.related]] as const)
          for (const k of list ?? []) {
            const there = order.indexOf(`${k.chapter}/${k.lesson}`);
            const ok = there >= 0 && (kind === 'mai departe' ? there > here : there < here);
            if (!ok) wrong.push(`${c.id}/${l.id} → ${k.chapter}/${k.lesson} (${kind})`);
          }
      }
    expect(wrong).toEqual([]);
  });
  it('în total sunt opt legături la „vezi și”', () => {
    expect(chapters.flatMap((c) => c.lessons.flatMap((l) => l.links?.related ?? []))).toHaveLength(8);
  });
});
