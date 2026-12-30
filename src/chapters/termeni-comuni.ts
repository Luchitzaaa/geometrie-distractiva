// Termeni care apar în mai multe capitole. Au doar „Pe scurt”, cu textele aprobate.
import type { GlossEntry } from '../core/glossary';

export const TERMENI_COMUNI: GlossEntry[] = [
  {
    id: 'mediatoare',
    title: 'mediatoare',
    aliases: ['mediatoarea', 'mediatoarele'],
    short: 'Dreapta perpendiculară pe un segment, care trece prin mijlocul lui.',
    see: [{ chapter: 'cerc', lesson: 'coardele' }],
  },
  {
    id: 'semidreapta',
    title: 'semidreaptă',
    aliases: ['semidreapta', 'semidrepte'],
    short: 'Parte dintr-o dreaptă care pornește dintr-un punct și continuă la nesfârșit într-un sens.',
    see: [{ chapter: 'cerc', lesson: 'unghiul-inscris' }],
  },
  {
    id: 'poligon-convex',
    title: 'poligon convex',
    aliases: ['convex', 'poligoane convexe'],
    short: 'Poligon în care segmentul dintre oricare două puncte ale lui rămâne în întregime înăuntru.',
    see: [{ chapter: 'trapez', lesson: 'ce-este-trapezul' }],
  },
  {
    id: 'contraexemplu',
    title: 'contraexemplu',
    aliases: ['contraexemple'],
    short: 'Un exemplu care arată că o afirmație nu e mereu adevărată.',
    see: [{ chapter: 'ecuatii', lesson: 'egalitati-echivalente' }],
  },
  {
    id: 'coeficient',
    title: 'coeficient',
    aliases: ['coeficientul', 'coeficienți'],
    short: 'Numărul care înmulțește necunoscuta. În 3x, coeficientul este 3.',
    see: [{ chapter: 'ecuatii', lesson: 'ecuatia-de-gradul-intai' }],
  },
  {
    id: 'cadran',
    title: 'cadran',
    aliases: ['cadrane', 'cadranul'],
    short: 'Una dintre cele patru părți în care axele împart planul. Punctele de pe axe nu sunt în niciun cadran.',
    see: [{ chapter: 'date', lesson: 'sistemul-de-axe' }],
  },
];
