// Formulele din capitolul Rombul. Lungimile în cm, unghiurile în grade.

/** Latura, din diagonale: semidiagonalele sunt catetele unui triunghi dreptunghic. */
export const laturaRomb = (d1: number, d2: number): number => Math.hypot(d1 / 2, d2 / 2);

/** Aria din diagonale. */
export const ariaRomb = (d1: number, d2: number): number => (d1 * d2) / 2;

/** Aria ca la orice paralelogram: latura ori înălțimea. */
export const ariaRombLh = (l: number, h: number): number => l * h;

/** Unghiul dintre diagonala AC și latura AB: jumătate din ∢A. */
export const unghiDiagLatura = (a: number): number => a / 2;

/** Unghiul ∢ABO, din ∢BAD: jumătate din ∢B = 180° − ∢A. */
export const unghiABO = (a: number): number => (180 - a) / 2;
