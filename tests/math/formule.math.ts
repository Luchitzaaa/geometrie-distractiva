// Formulele din lecții, pe valori fixe, calculate și altfel decât le calculează aplicația.
import { describe, it, expect } from 'vitest';
import * as tri from '../../src/chapters/triunghi/formulas';
import * as par from '../../src/chapters/paralelogram/formulas';
import * as drept from '../../src/chapters/dreptunghi-patrat/formulas';
import * as romb from '../../src/chapters/romb/formulas';
import * as trapez from '../../src/chapters/trapez/formulas';
import * as cerc from '../../src/chapters/cerc/formulas';
import { TABLE, value } from '../../src/chapters/relatii-metrice/lessons/trigonometrie';
import { valueOf } from '../../src/math/parse';
import { equals, toNumber } from '../../src/math/exact';
import { chapters } from '../../src/chapters/registry';

const near = (a: number, b: number) => expect(a).toBeCloseTo(b, 9);
const same = (a: string, b: string) => expect(equals(valueOf(a), valueOf(b)), `${a} = ${b}`).toBe(true);

describe('Pitagora și relațiile metrice', () => {
  for (const [a, b, c] of [[3, 4, 5], [9, 40, 41], [15, 20, 25], [5, 12, 13], [8, 15, 17]]) {
    it(`${a}, ${b}, ${c}`, () => {
      near(tri.ipotenuza(a, b), c);
      near(tri.cateta(c, a), b);
      near(tri.cateta(c, b), a);
      expect(tri.esteDreptunghic(a, b, c)).toBe(true);
      expect(tri.esteDreptunghic(a, b, c + 1)).toBe(false);
      // proiecțiile, teorema catetei și a înălțimii pe același triunghi
      const m = (a * a) / c;
      const n = (b * b) / c;
      const h = (a * b) / c;
      near(m + n, c);
      near(h * h, m * n);
      near(a * a, m * c);
      near(b * b, n * c);
    });
  }
});

describe('trigonometrie', () => {
  const real = { sin: Math.sin, cos: Math.cos, tg: Math.tan, ctg: (x: number) => 1 / Math.tan(x) };
  it('tabelul pentru 30°, 45° și 60° are valorile adevărate', () => {
    for (const a of [30, 45, 60] as const)
      for (const f of ['sin', 'cos', 'tg', 'ctg'] as const) {
        expect(toNumber(valueOf(value(f, a))), `${f} ${a}°`).toBeCloseTo(real[f]((a * Math.PI) / 180), 9);
        expect(TABLE[a][f]).toHaveLength(3);
      }
  });
  it('sin 30° = 1/2, cos 30° = √3/2, tg 45° = 1', () => {
    same(value('sin', 30), '1/2');
    same(value('cos', 30), '√3/2');
    same(value('tg', 45), '1');
    same(value('sin', 60), value('cos', 30));
  });
});

describe('figuri regulate', () => {
  it('hexagonul cu latura 4 are apotema 2√3 și aria 24√3', () => {
    same('4·√3/2', '2·√3');
    same('6·(4²·√3/4)', '24·√3');
    near(toNumber(valueOf('24·√3')), (6 * 4 * (4 * Math.sin(Math.PI / 3))) / 2);
    near(cerc.laturaPoligon(6, 4), 4);
  });
  it('latura pătratului și a triunghiului înscrise în cerc', () => {
    near(cerc.laturaPoligon(4, 5), 5 * Math.SQRT2);
    near(cerc.laturaPoligon(3, 5), 5 * Math.sqrt(3));
    expect(cerc.unghiCentralPoligon(6)).toBe(60);
    expect(cerc.unghiInteriorPoligon(6)).toBe(120);
    expect(cerc.unghiInteriorPoligon(5)).toBe(108);
  });
});

describe('cercul', () => {
  it('raza 2,5 și coarda 4: distanța 1,5, jumătatea coardei 2', () => {
    near(cerc.distantaCoarda(2.5, 4), 1.5);
    near(cerc.coardaDinDistanta(2.5, 1.5), 4);
  });
  it('raza 10 și coarda 16: distanța 6', () => near(cerc.distantaCoarda(10, 16), 6));
  it('unghiuri și arce, lungime și arie (factorul lui π)', () => {
    expect(cerc.arcMare(70)).toBe(290);
    expect(cerc.unghiInscris(100)).toBe(50);
    expect(cerc.arcDinUnghiLaCentru(80)).toBe(80);
    expect(cerc.lungimeCercPi(5)).toBe(10);
    expect(cerc.ariaCercPi(5)).toBe(25);
  });
});

describe('patrulatere și triunghiuri', () => {
  it('dreptunghi 8 × 6 și pătrat de latură 6', () => {
    expect([drept.ariaDreptunghi(8, 6), drept.perimetruDreptunghi(8, 6), drept.diagonalaDreptunghi(8, 6)]).toEqual([48, 28, 10]);
    expect([drept.ariaPatrat(6), drept.perimetruPatrat(6), drept.diagonalaPatratLaPatrat(6), drept.ariaPatratDinDiagonala(8)]).toEqual([36, 24, 72, 32]);
  });
  it('paralelogram', () => {
    expect([par.unghiAlaturat(70), par.perimetruPar(8, 5), par.jumatateDiagonala(12), par.linieMijlocieTri(14), par.ariaPar(2.5, 5), par.aDouaInaltime(9, 4, 6)]).toEqual([110, 26, 6, 7, 12.5, 6]);
  });
  it('romb cu diagonalele 16 și 12', () => {
    expect([romb.laturaRomb(16, 12), romb.ariaRomb(16, 12), romb.ariaRombLh(5, 4), romb.unghiDiagLatura(70), romb.unghiABO(60)]).toEqual([10, 96, 20, 35, 60]);
  });
  it('trapez', () => {
    expect([trapez.linieMijlocie(18, 10), trapez.segmentDiagonale(18, 10), trapez.aria(12, 6, 6), trapez.ariaDinLm(9, 6), trapez.perimetru(14, 7, 6, 5)]).toEqual([14, 4, 54, 54, 32]);
    expect([trapez.unghiSuplementar(65), trapez.proiectieIsoscel(20, 8), trapez.inaltimeIsoscel(10, 20, 8), trapez.lateraDreptunghic(15, 9, 8), trapez.bazaDinLm(9, 12), trapez.inaltimeDinArie(54, 12, 6)]).toEqual([115, 6, 8, 10, 6, 6]);
    expect(trapez.bazeDinLmLs(14, 4)).toEqual({ B: 18, b: 10 });
  });
  it('triunghi', () => {
    expect([tri.unghiAlTreilea(50, 65), tri.unghiExterior(50, 65), tri.unghiBaza(40), tri.unghiVarf(70), tri.medianaIpotenuza(12), tri.cateta30(12), tri.ariaTriunghi(10, 6), tri.inaltimeDinArie(30, 10)]).toEqual([65, 115, 70, 40, 6, 6, 30, 6]);
  });
});

describe('problemele rezolvate din lecțiile fără fișier de formule', () => {
  const answer = (key: string) => {
    const [c, l] = key.split('/');
    return chapters.find((x) => x.id === c)!.lessons.find((x) => x.id === l)!.example!.answer.replace(/<[^>]+>/g, '');
  };
  const cases: [string, string[]][] = [
    ['relatii-metrice/teorema-inaltimii', [`AD = ${Math.sqrt(4 * 9)} cm`]],
    ['relatii-metrice/teorema-catetei', [`AB = ${Math.sqrt(9 * 25)} cm`, `AC = ${Math.sqrt(16 * 25)} cm`]],
    ['relatii-metrice/functii-trigonometrice', [`sin B = 3/5`, `cos B = 4/5`, `tg B = 3/4`]],
    ['relatii-metrice/rezolvarea-triunghiului', [`AC = ${Math.round(12 * Math.sin(Math.PI / 6))} cm`, 'AB = 6√3 cm']],
    ['relatii-metrice/figuri-regulate', ['2√3 cm', '24√3 cm²']],
    ['numere-reale/mediile', [`${String((8 + 2 * 6 + 9) / 4).replace('.', ',')} și ${Math.sqrt(4 * 9)}`]],
    ['numere-reale/ecuatia-x-patrat', ['S = {−2√5, 2√5}']],
  ];
  for (const [key, parts] of cases) it(key, () => parts.forEach((p) => expect(answer(key)).toContain(p)));
  it('radicalii din aceste răspunsuri sunt corecți', () => {
    near(toNumber(valueOf('6·√3')), 12 * Math.cos(Math.PI / 6));
    near(toNumber(valueOf('2·√5')) ** 2 * 3, 60);
    same('10/(3·√2)', '5·√2/3');
    same('√72', '6·√2');
  });
});
