// Formulele din capitolul Triunghiul. Unghiurile în grade, lungimile în cm.

/** Al treilea unghi al unui triunghi. */
export const unghiAlTreilea = (a: number, b: number): number => 180 - a - b;

/** Unghiul exterior = suma celor două unghiuri interioare neadiacente cu el. */
export const unghiExterior = (a: number, b: number): number => a + b;

/** Triunghi isoscel: unghiul de la bază, din unghiul din vârf. */
export const unghiBaza = (varf: number): number => (180 - varf) / 2;

/** Triunghi isoscel: unghiul din vârf, din unghiul de la bază. */
export const unghiVarf = (baza: number): number => 180 - 2 * baza;

/** Mediana dusă din unghiul drept = jumătate din ipotenuză. */
export const medianaIpotenuza = (ip: number): number => ip / 2;

/** Cateta opusă unghiului de 30° = jumătate din ipotenuză. */
export const cateta30 = (ip: number): number => ip / 2;

/** Teorema lui Pitagora. */
export const ipotenuza = (c1: number, c2: number): number => Math.hypot(c1, c2);
export const cateta = (ip: number, c: number): number => Math.sqrt(ip * ip - c * c);

/** Reciproca teoremei lui Pitagora: cu laturile a, b, c (c cea mai mare), triunghiul e dreptunghic? */
export function esteDreptunghic(a: number, b: number, c: number): boolean {
  const [x, y, z] = [a, b, c].sort((p, q) => p - q);
  return Math.abs(x * x + y * y - z * z) < 1e-9;
}

/** Aria triunghiului: baza ori înălțimea, împărțit la 2. */
export const ariaTriunghi = (b: number, h: number): number => (b * h) / 2;

/** Înălțimea, din arie și bază. */
export const inaltimeDinArie = (aria: number, b: number): number => (2 * aria) / b;
