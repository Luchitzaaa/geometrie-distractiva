import { describe, it, expect } from 'vitest';
import { formulationProblem } from './verify';

describe('verificări de formulare', () => {
  it('acceptă un enunț bun', () => {
    expect(formulationProblem('Un cerc are raza de 12 cm. Cât e diametrul?', 'cm')).toBeNull();
  });
  it('respinge: propoziție lungă, cuvinte scoase, proporțional fără raport, diacritice, unitate lipsă', () => {
    const long = Array.from({ length: 22 }, () => 'cuvânt').join(' ') + '?';
    expect(formulationProblem(long)).toMatch(/20 de cuvinte/);
    expect(formulationProblem('Unghiurile respectiv A și B sunt egale. Cât?')).toMatch(/respectiv/);
    expect(formulationProblem('Arcele sunt proporționale cu 1, 2, 3. Cât are cel mare?')).toMatch(/proporțional/);
    expect(formulationProblem('Arcele sunt în raportul 1 : 2 : 3, proporționale. Cât are cel mare?')).toBeNull();
    expect(formulationProblem('Raza e 5 cm si diametrul e 10 cm. Cât e raza?')).toMatch(/diacritice/);
    expect(formulationProblem('Un cerc are raza de 12. Cât e diametrul?', 'cm')).toMatch(/unitate/);
  });
});
