// Formulele din capitolul Cercul. Unghiurile și arcele în grade, lungimile în cm.
// Lungimea și aria se scriu „cu π”: funcțiile *Pi întorc numărul din fața lui π.

/** Unghiul la centru are aceeași măsură ca arcul cuprins între laturile lui. */
export const arcDinUnghiLaCentru = (u: number): number => u;
/** Arcul mare = 360° − arcul mic. */
export const arcMare = (arcMic: number): number => 360 - arcMic;

/** Unghiul înscris = jumătate din arcul cuprins între laturile lui. */
export const unghiInscris = (arc: number): number => arc / 2;

/** Distanța de la centru la o coardă: d² + (l : 2)² = r². */
export const distantaCoarda = (r: number, l: number): number => Math.sqrt(r * r - (l / 2) ** 2);
export const coardaDinDistanta = (r: number, d: number): number => 2 * Math.sqrt(r * r - d * d);

/** Lungimea cercului = 2πr: întoarce 2r (numărul din fața lui π). */
export const lungimeCercPi = (r: number): number => 2 * r;
/** Aria discului = πr²: întoarce r². */
export const ariaCercPi = (r: number): number => r * r;

/** Poligon regulat cu n laturi: unghiul la centru corespunzător unei laturi. */
export const unghiCentralPoligon = (n: number): number => 360 / n;
/** Poligon regulat cu n laturi: fiecare unghi al lui. */
export const unghiInteriorPoligon = (n: number): number => (180 * (n - 2)) / n;
/** Latura poligonului regulat înscris în cercul cu raza R: l = 2R · sin(180° : n). */
export const laturaPoligon = (n: number, R: number): number => 2 * R * Math.sin(Math.PI / n);
