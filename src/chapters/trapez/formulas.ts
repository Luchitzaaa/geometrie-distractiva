// Formulele din unitatea „Trapezul”. Notații: B = baza mare, b = baza mică, h = înălțimea.
// Fiecare formulă e verificată în formulas.test.ts pe trapeze construite din coordonate.

/** Linia mijlocie: Lm = (B + b) / 2. Orice trapez. */
export const linieMijlocie = (B: number, b: number): number => (B + b) / 2;

/** Segmentul dintre mijloacele diagonalelor: Ls = (B − b) / 2. Orice trapez. */
export const segmentDiagonale = (B: number, b: number): number => (B - b) / 2;

/** Aria: (B + b) · h / 2. Orice trapez. */
export const aria = (B: number, b: number, h: number): number => ((B + b) * h) / 2;

/** Aria scrisă cu linia mijlocie: Lm · h. */
export const ariaDinLm = (Lm: number, h: number): number => Lm * h;

/** Perimetrul: suma laturilor. */
export const perimetru = (...laturi: number[]): number => laturi.reduce((s, x) => s + x, 0);

/** Unghiurile alăturate unei laturi neparalele sunt suplementare: ∢D = 180° − ∢A. Orice trapez. */
export const unghiSuplementar = (u: number): number => 180 - u;

/** Trapez isoscel: proiecția unei laturi neparalele pe baza mare = (B − b) / 2. */
export const proiectieIsoscel = (B: number, b: number): number => (B - b) / 2;

/** Trapez isoscel: înălțimea din latura neparalelă l (cu Pitagora pe triunghiul de la colț). */
export const inaltimeIsoscel = (l: number, B: number, b: number): number => Math.sqrt(l * l - proiectieIsoscel(B, b) ** 2);

/** Trapez dreptunghic (∢A = ∢D = 90°): latura oblică BC, cu Pitagora. */
export const lateraDreptunghic = (B: number, b: number, h: number): number => Math.hypot(B - b, h);

/** Din linia mijlocie și o bază, cealaltă bază: b = 2·Lm − B. */
export const bazaDinLm = (Lm: number, alta: number): number => 2 * Lm - alta;

/** Din Lm și Ls: B = Lm + Ls, b = Lm − Ls. */
export const bazeDinLmLs = (Lm: number, Ls: number): { B: number; b: number } => ({ B: Lm + Ls, b: Lm - Ls });

/** Înălțimea din arie: h = 2·A / (B + b). */
export const inaltimeDinArie = (A: number, B: number, b: number): number => (2 * A) / (B + b);
