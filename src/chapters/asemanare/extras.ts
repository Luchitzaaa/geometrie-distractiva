// Adăugirile lecțiilor de asemănare: desen apăsabil. Termenii, „de ce?”, legăturile și scenele sunt în lecții.
import type { Extra } from '../add-extras';
import { hitSegOv, type Ov } from '../../core/dragfig';
import { popSegmentUnitati, popBucata, popSegmentMN, popLaturaBC } from './popups';

const piece = (a: string, b: string): Ov => hitSegOv((p) => [p[a], p[b]], `segmentul ${a}${b}`, (p) => popBucata(p, a, b));
const mn = (): Ov => hitSegOv((p) => [p.M, p.N], 'segmentul MN', popSegmentMN);
const pieces = (): Ov[] => [piece('A', 'M'), piece('M', 'B'), piece('A', 'N'), piece('N', 'C'), mn()];

export const ASEMANARE_EXTRAS: Record<string, Extra> = {
  'segmente-proportionale': {
    figure: () => [
      hitSegOv((p) => [p.A, p.B], 'segmentul AB', (p) => popSegmentUnitati(p, 'A')),
      hitSegOv((p) => [p.C, p.D], 'segmentul CD', (p) => popSegmentUnitati(p, 'C')),
    ],
    figureHint: 'Apasă pe un segment ca să afli cât are acum.',
  },
  'teorema-lui-thales': { figure: pieces, figureHint: 'Apasă pe un segment ca să afli ce e și cât are acum.' },
  'reciproca-lui-thales': { figure: pieces, figureHint: 'Apasă pe un segment ca să afli ce e și cât are acum.' },
  'aproximarea-distantelor': {
    terms: [
      ['asemenea', 'triunghiuri-asemenea'],
    ],
  },
  'raportul-ariilor': {
    terms: [
      ['raportul de asemănare', 'raport-asemanare'],
      ['asemenea', 'triunghiuri-asemenea'],
    ],
  },
  'teorema-fundamentala': {
    figure: () => [mn(), hitSegOv((p) => [p.B, p.C], 'latura BC', popLaturaBC)],
    figureHint: 'Apasă pe MN sau pe BC ca să afli ce e fiecare.',
  },
};
