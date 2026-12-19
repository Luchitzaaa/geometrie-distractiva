// Termenii capitolului Dreptunghiul și pătratul. Dreptunghiul, rombul, diagonala, aria și perimetrul
// sunt definite în alte capitole.
import type { GlossEntry } from '../../core/glossary';

const at = (lesson: string) => ({ chapter: 'dreptunghi-patrat', lesson });

export const DREPTUNGHI_GLOSSARY: GlossEntry[] = [
  {
    id: 'patrat',
    title: 'pătrat',
    aliases: ['pătratul'],
    short: 'Un dreptunghi cu toate laturile egale. Are și toate proprietățile rombului.',
    long: 'Un pătrat cu latura de 5 cm are perimetrul 4 · 5 = 20 cm și aria 5 · 5 = 25 cm².',
    why: 'Fiind dreptunghi, are unghiurile drepte. Având laturile egale, este și romb.',
    alt: 'O plăcuță de faianță: o rotești cu un sfert de tură și arată la fel.',
    see: [at('patratul')],
  },
  {
    id: 'lungime-latime',
    title: 'lungime și lățime',
    short: 'Cele două dimensiuni ale unui dreptunghi: de obicei L (litera mare) este latura mai lungă, iar l (litera mică „ele”) cea mai scurtă.',
    long: 'Un dreptunghi cu L = 8 cm și l = 6 cm are aria 8 · 6 = 48 cm².',
    alt: 'La o masă dreptunghiulară, lungimea e marginea mare, lățimea e marginea mică.',
    see: [at('dreptunghiul')],
  },
];
