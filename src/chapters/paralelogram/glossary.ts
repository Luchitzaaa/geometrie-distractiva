// Termenii capitolului Paralelogramul. Cei comuni (mijloc, paralele, diagonală, arie, mediană,
// linia mijlocie în triunghi, unghiuri suplementare...) sunt definiți în alte capitole.
import type { GlossEntry } from '../../core/glossary';

const at = (lesson: string, chapter = 'paralelogram') => ({ chapter, lesson });

export const PARALELOGRAM_GLOSSARY: GlossEntry[] = [
  {
    id: 'paralelogram',
    title: 'paralelogram',
    aliases: ['paralelogramul'],
    short: 'Un patrulater cu laturile opuse paralele, două câte două.',
    long: 'Patrulaterul ABCD cu AB ∥ CD și AD ∥ BC este un paralelogram. De exemplu, AB = 8 cm și AD = 5 cm.',
    alt: 'Două șine paralele tăiate de alte două șine paralele: bucata închisă între ele are patru laturi și este un paralelogram.',
    see: [at('ce-este-paralelogramul')],
  },
  {
    id: 'laturi-opuse',
    title: 'laturi opuse',
    short: 'Într-un patrulater, două laturi care nu au niciun vârf comun.',
    long: 'În patrulaterul ABCD, perechile de laturi opuse sunt AB cu CD și BC cu AD. La paralelogram, AB = 8 cm înseamnă și CD = 8 cm.',
    alt: 'Marginea de sus și marginea de jos a unei foi stau față în față, fără să se atingă.',
    see: [at('laturile-si-unghiurile')],
  },
  {
    id: 'unghiuri-opuse',
    title: 'unghiuri opuse',
    short: 'Într-un patrulater, unghiurile din vârfuri care nu sunt vecine: ∢A cu ∢C și ∢B cu ∢D.',
    long: 'În ABCD, ∢A este opus lui ∢C, iar ∢B lui ∢D. La paralelogram, dacă ∢A = 70°, atunci și ∢C = 70°.',
    alt: 'Sunt colțurile aflate pe diagonală unul față de celălalt, ca stânga-jos și dreapta-sus.',
    see: [at('laturile-si-unghiurile')],
  },
  {
    id: 'inaltime-paralelogram',
    title: 'înălțimea paralelogramului',
    short: 'Distanța dintre două laturi opuse, măsurată perpendicular pe ele.',
    long: 'Dacă baza AB are 9 cm și înălțimea pe ea are 4 cm, aria este 9 · 4 = 36 cm².',
    alt: 'Măsori cât de sus e latura de sus față de cea de jos, pe verticală, nu de-a lungul laturii înclinate.',
    see: [at('aria-paralelogramului')],
  },
  {
    id: 'dreptunghi',
    title: 'dreptunghi',
    aliases: ['dreptunghiul'],
    short: 'Un paralelogram cu un unghi drept. Atunci toate cele patru unghiuri sunt drepte.',
    long: 'Un dreptunghi cu laturile de 6 cm și 4 cm are perimetrul 20 cm și aria 24 cm².',
    why: 'Două laturi perpendiculare pe aceeași dreaptă sunt paralele, deci laturile opuse ale dreptunghiului sunt paralele.',
    alt: 'Foaia de caiet, ușa, ecranul: toate au colțurile drepte.',
    see: [at('ce-este-paralelogramul'), at('dreptunghiul', 'dreptunghi-patrat')],
  },
  {
    id: 'romb',
    title: 'romb',
    aliases: ['rombul'],
    short: 'Un paralelogram cu două laturi alăturate egale. Atunci toate cele patru laturi sunt egale.',
    long: 'Un romb cu latura de 5 cm are perimetrul 4 · 5 = 20 cm.',
    alt: 'Un pătrat din bețe prinse la colțuri, împins într-o parte: laturile rămân egale, colțurile se strâmbă.',
    see: [at('ce-este-rombul', 'romb')],
  },
  {
    id: 'centru-de-greutate',
    title: 'centrul de greutate',
    short: 'Punctul în care se taie cele trei mediane ale unui triunghi. Se notează cu G.',
    long: 'Pe mediana AD de 12 cm, punctul G stă la AG = 8 cm de vârf și GD = 4 cm de mijlocul laturii.',
    why: 'Demonstrația din lecție găsește un paralelogram cu diagonalele tăiate în G. De acolo ies cele trei părți egale ale medianei.',
    alt: 'Ține un triunghi de carton, la fel de gros peste tot, pe vârful degetului: ca să stea în echilibru, degetul trebuie pus sub G.',
    see: [at('centrul-de-greutate')],
  },
];
