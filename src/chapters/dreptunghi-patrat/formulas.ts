// Formulele din capitolul Dreptunghiul și pătratul. Lungimile în cm.

export const ariaDreptunghi = (L: number, l: number): number => L * l;
export const perimetruDreptunghi = (L: number, l: number): number => 2 * (L + l);
/** Diagonala dreptunghiului, din teorema lui Pitagora. */
export const diagonalaDreptunghi = (L: number, l: number): number => Math.hypot(L, l);

export const ariaPatrat = (l: number): number => l * l;
export const perimetruPatrat = (l: number): number => 4 * l;
/** Pătratul diagonalei: d² = 2 · l² (deci d = l√2). */
export const diagonalaPatratLaPatrat = (l: number): number => 2 * l * l;
/** Aria pătratului din diagonală: d² : 2. */
export const ariaPatratDinDiagonala = (d: number): number => (d * d) / 2;
