// „Explică-mi ideea” și figurile la quiz-urile și exercițiile din Triunghi: două formulări, fără rezultatul final, cu figură unde s-a stabilit.
import { describe, it, expect } from 'vitest';
import { triunghi } from './index';
import { makeRng } from '../../core/rng';
import '../registry';

// Ids stabilite cu utilizatorul. Rămân fără figură (răspunsul ar fi vizibil sau întrebarea e de principiu): tr-in-q-exista, tr-in-q-laturi, tr-in-q-unghiuri, tr-raport, tr-q-obtuze, tr-iso-q-echi, tr-pit-q-reciproca.
const IDEA = new Set(['tr-in-q-exista','tr-in-q-laturi','tr-in-q-unghiuri','tr-in-q-mediana','tr-q-obtuze','tr-q-exterior','tr-q-echi','tr-iso-q-baza','tr-iso-q-unghiuri','tr-iso-q-echi','tr-iso-q-bisectoare','tr-dr-q-ascutit','tr-dr-q-mediana','tr-dr-q-30','tr-dr-q-isoscel','tr-pit-q-ip','tr-pit-q-reciproca','tr-pit-q-relatie','tr-aria-q-dr','tr-aria-q-inaltime','tr-aria-q-paralela']);
const FIG = new Set(['tr-in-perimetru','tr-in-echilateral','tr-in-a-treia','tr-in-q-mediana','tr-al-treilea','tr-exterior','tr-q-exterior','tr-q-echi','tr-iso-baza','tr-iso-varf','tr-iso-latura','tr-iso-q-baza','tr-iso-q-bisectoare','tr-iso-q-unghiuri','tr-dr-ascutit','tr-dr-q-ascutit','tr-dr-mediana','tr-dr-q-mediana','tr-dr-q-isoscel','tr-dr-30','tr-dr-q-30','tr-pit-cat','tr-pit-q-ip','tr-pit-iso','tr-pit-q-relatie','tr-aria-bh','tr-aria-dr','tr-aria-q-dr','tr-aria-h','tr-aria-q-inaltime','tr-aria-q-paralela']);
const words = (s: string) => s.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
const sentences = (s: string) => s.split(/(?<=[.?!])\s+/).filter(Boolean);

describe('triunghi: „Explică-mi ideea” la fiecare quiz', () => {
  for (const l of triunghi.lessons) {
    for (const g of (l.quiz ?? []).filter((x) => IDEA.has(x.id))) {
      it(`${l.id} / ${g.id}`, () => {
        for (let seed = 1; seed <= 20; seed++) {
          const q = g.make(makeRng(seed));
          if (q.type !== 'numeric' && q.type !== 'choice') continue;
          expect(q.idea, 'lipsește idea').toBeTruthy();
          expect(q.idea![0] && q.idea![1], 'două formulări').toBeTruthy();
          for (const t of q.idea!) {
            expect(t!, t).not.toMatch(/undefined|NaN|\[object|\$\{/);
            for (const s of sentences(t!)) expect(words(s), s).toBeLessThanOrEqual(12);
          }
          // formularea nu scrie rezultatul final
          if (q.type === 'numeric') {
            const ans = String(q.answer).replace('.', '[.,]');
            const re = new RegExp('(^|[^0-9.,])' + ans + '(?![0-9])');
            for (const t of q.idea!) expect(re.test(t!), `${t} dă ${q.answer}`).toBe(false);
          }
        }
      });
    }
  }
});

describe('triunghi: figură la exercițiile și quiz-urile stabilite', () => {
  for (const l of triunghi.lessons) {
    for (const g of [...(l.exercises ?? []), ...(l.quiz ?? [])]) {
      if (!FIG.has(g.id)) continue;
      it(`${l.id} / ${g.id}`, () => {
        for (let seed = 1; seed <= 15; seed++) {
          const q = g.make(makeRng(seed)) as { figure?: () => SVGSVGElement };
          expect(q.figure, 'lipsește figura').toBeTruthy();
          expect(typeof q.figure).toBe('function');
        }
      });
    }
  }
});
