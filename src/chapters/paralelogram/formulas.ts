// Formulele din capitolul Paralelogramul. Unghiurile în grade, lungimile în cm.

/** Unghiurile alăturate unei laturi sunt suplementare. */
export const unghiAlaturat = (a: number): number => 180 - a;

/** Perimetrul: de două ori suma a două laturi alăturate. */
export const perimetruPar = (a: number, b: number): number => 2 * (a + b);

/** Diagonalele se înjumătățesc: AO = AC : 2. */
export const jumatateDiagonala = (d: number): number => d / 2;

/** Linia mijlocie în triunghi: jumătate din latura paralelă cu ea. */
export const linieMijlocieTri = (latura: number): number => latura / 2;

/** Aria paralelogramului: baza ori înălțimea dusă pe ea. */
export const ariaPar = (b: number, h: number): number => b * h;

/** Aria se poate scrie cu oricare bază: AB · h1 = AD · h2. */
export const aDouaInaltime = (ab: number, h1: number, ad: number): number => (ab * h1) / ad;
