// „Tot nu înțeleg”: trei straturi la fiecare exercițiu din capitolele extinse, scurte și fără erori.
import { describe, it, expect } from 'vitest';
import { paralelogram } from './paralelogram';
import { dreptunghiPatrat } from './dreptunghi-patrat';
import { romb } from './romb';
import { trapez } from './trapez';
import { asemanare } from './asemanare';
import { relatiiMetrice } from './relatii-metrice';
import { numereReale } from './numere-reale';
import { ecuatii } from './ecuatii';
import { date } from './date';
import { makeRng } from '../core/rng';
import './registry';

const words = (s: string) => s.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
// Propoziții cerute exact așa de utilizator, peste limita de 20 de cuvinte (21 și 22): de decis dacă se scurtează.
const LONG_OK = new Set([
  'Un teren în formă de trapez are aceeași arie ca un dreptunghi cu lungimea egală cu media bazelor și aceeași înălțime.',
  'O poartă în formă de trapez isoscel e simetrică: colțurile de sus sunt egale între ele, la fel și cele de jos.',
]);
const sentences = (s: string) => s.split(/(?<=[.?!])\s+/).filter(Boolean);
const CHAPTERS = [paralelogram, dreptunghiPatrat, romb, trapez, asemanare, relatiiMetrice, numereReale, ecuatii, date];

for (const ch of CHAPTERS) {
  describe(`${ch.id}: „Tot nu înțeleg” are trei straturi`, () => {
    for (const l of ch.lessons) {
      for (const g of l.exercises ?? []) {
        it(`${l.id} / ${g.id}`, () => {
          for (let seed = 1; seed <= 25; seed++) {
            const ex = g.make(makeRng(seed));
            expect(ex.help, 'lipsește help').toBeTruthy();
            const { words: w, life, steps } = ex.help!;
            expect(steps.length).toBeGreaterThanOrEqual(3);
            for (const t of [w, life, ...steps]) {
              expect(t, t).not.toMatch(/undefined|NaN|\[object|\$\{/);
              for (const s of sentences(t)) expect(words(s), s).toBeLessThanOrEqual(LONG_OK.has(s) ? 22 : 20); // limita aleasă de utilizator: 20 de cuvinte pe propoziție (era 12)
            }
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
}
