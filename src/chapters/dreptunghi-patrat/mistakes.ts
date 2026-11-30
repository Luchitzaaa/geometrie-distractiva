import type { Mistake } from '../../core/types';

/** La unele numere, o greșeală tipică dă chiar răspunsul corect (aria = perimetrul la latura 4): o scoatem. */
export const distinct = (answer: number, list: Mistake[]): Mistake[] => list.filter((m, i) => m.value !== answer && m.value > 0 && list.findIndex((x) => x.value === m.value) === i);
