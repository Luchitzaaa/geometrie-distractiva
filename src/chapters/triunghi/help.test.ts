// „Tot nu înțeleg” la Triunghi: fiecare exercițiu are trei straturi, adaptate la numerele lui, scrise scurt și fără erori.
import { describe, it, expect } from 'vitest';
import { triunghi } from './index';
import { makeRng } from '../../core/rng';
import '../registry';

const words = (s: string) => s.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
const sentences = (s: string) => s.split(/(?<=[.?!])\s+/).filter(Boolean);

describe('triunghi: „Tot nu înțeleg” are trei straturi la fiecare tip de exercițiu', () => {
  for (const l of triunghi.lessons) {
    for (const g of l.exercises ?? []) {
      it(`${l.id} / ${g.id}`, () => {
        for (let seed = 1; seed <= 25; seed++) {
          const ex = g.make(makeRng(seed));
          expect(ex.help, 'lipsește help').toBeTruthy();
          const { words: w, life, steps } = ex.help!;
          expect(steps.length).toBeGreaterThanOrEqual(3);
          for (const t of [w, life, ...steps]) {
            expect(t, t).not.toMatch(/undefined|NaN|\[object|\$\{/);
            for (const s of sentences(t)) expect(words(s), s).toBeLessThanOrEqual(20); // limita aleasă de utilizator: 20 de cuvinte pe propoziție; textul corectat de utilizator are propoziții până la 22 (era 12)
          }
          // ultimul pas conține răspunsul exercițiului
          if (ex.type === 'numeric') {
            const last = steps[steps.length - 1].replace(/\s/g, '');
            const ans = String(ex.answer).replace('.', ',');
            expect(last.includes(String(ex.answer)) || last.includes(ans), `${steps.at(-1)} vs ${ex.answer}`).toBe(true);
          }
        }
      });
    }
  }
});
