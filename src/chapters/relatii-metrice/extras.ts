// Adăugirile lecțiilor de relații metrice: desen apăsabil. Restul elementelor sunt în lecții.
import type { Extra } from '../add-extras';
import { hitSegOv, type Ov } from '../../core/dragfig';
import { foot } from './kit';
import { popInaltimeD, popProiectie, popCatetaM, popIpotenuzaM, popFataDeB } from './popups';

const leg = (end: 'B' | 'C'): Ov => hitSegOv((p) => [p.A, p[end]], `cateta A${end}`, (p) => popCatetaM(p, end));
const projection = (end: 'B' | 'C'): Ov => hitSegOv((p) => [p[end], foot(p.A)], `proiecția ${end === 'B' ? 'BD' : 'DC'}`, (p) => popProiectie(p, end));
const height = (): Ov => hitSegOv((p) => [p.A, foot(p.A)], 'înălțimea AD', popInaltimeD);

export const METRICE_EXTRAS: Record<string, Extra> = {
  'teorema-inaltimii': { figure: () => [projection('B'), projection('C'), height()], figureHint: 'Apasă pe înălțime sau pe o bucată a ipotenuzei ca să afli ce e.' },
  'teorema-catetei': { figure: () => [leg('B'), leg('C'), projection('B'), projection('C')], figureHint: 'Apasă pe o catetă sau pe o bucată a ipotenuzei ca să afli ce e.' },
  'pitagora-si-reciproca': { figure: () => [leg('B'), leg('C'), hitSegOv((p) => [p.B, p.C], 'ipotenuza BC', popIpotenuzaM)], figureHint: 'Apasă pe o latură ca să afli ce e și cât are acum.' },
  'functii-trigonometrice': {
    figure: () => [
      hitSegOv((p) => [p.A, p.C], 'cateta AC', (p) => popFataDeB(p, 'opusa')),
      hitSegOv((p) => [p.A, p.B], 'cateta AB', (p) => popFataDeB(p, 'alaturata')),
      hitSegOv((p) => [p.B, p.C], 'ipotenuza BC', popIpotenuzaM),
    ],
    figureHint: 'Apasă pe o latură ca să afli cum stă față de unghiul B.',
  },
};
