// Tipurile comune tuturor capitolelor. Un capitol nou (triunghi, cerc...) doar le completează.
import type { Rng } from './rng';
import type { Scene } from './scene';

/** O greșeală previzibilă: ce număr iese dacă elevul face greșeala, și ce îi spunem. */
export interface Mistake {
  value: number;
  msg: string;
}

export interface ChoiceOption {
  text: string;
  correct?: boolean;
  /** De ce varianta asta e greșită (sau de ce e bună). */
  why?: string;
}

export interface ChoiceQuestion {
  type: 'choice';
  prompt: string;
  figure?: () => SVGSVGElement;
  options: ChoiceOption[];
  explain: string;
}

export interface NumericQuestion {
  type: 'numeric';
  prompt: string;
  figure?: () => SVGSVGElement;
  /** Răspunsul corect: îl calculează codul, nu e scris de mână. */
  answer: number;
  unit: string;
  tolerance?: number;
  mistakes: Mistake[];
  /** Rezolvarea pe scurt, arătată după răspuns. */
  explain: string;
}

export type Question = ChoiceQuestion | NumericQuestion;

export interface QuestionGen {
  id: string;
  make(rng: Rng): Question;
}

export interface Exercise extends NumericQuestion {
  /** Indicii, de la vag la aproape-rezolvare. Se deblochează pe rând. */
  hints: string[];
}

export interface ExerciseGen {
  id: string;
  make(rng: Rng): Exercise;
}

export interface Pitfall {
  wrong: string;
  right: string;
  why: string;
}

export interface ProofStep {
  text: string;
  /** Aplică pasul pe scenă; `animated` e fals când refacem pașii anteriori instant. */
  apply(scene: Scene, animated: boolean): Promise<void> | void;
}

export interface ProofDef {
  intro?: string;
  /** Construiește scena pentru varianta `variant` (0 = trapezul „de manual”, restul = altele). */
  build(variant: number): { scene: Scene; steps: ProofStep[] };
}

export interface ExampleDef {
  problem: string;
  figure?: () => SVGSVGElement;
  steps: string[];
  answer: string;
}

export interface ExploreDef {
  /** Titlul secțiunii; implicit „Încearcă pe orice trapez”. */
  title?: string;
  intro: string;
  mount(host: HTMLElement): void;
}

export type SectionKey = 'statement' | 'explore' | 'proof' | 'example' | 'pitfalls' | 'exercises' | 'quiz';

export interface LessonDef {
  id: string;
  title: string;
  /** Scurt, pentru cuprins. */
  short: string;
  kind: 'full' | 'intro';
  /** Ex.: „orice trapez”, „doar la isoscel”. */
  scope?: string;
  statement: string;
  formula?: string;
  /** Note scrise de mână pe marginea caietului, puse lângă secțiunea potrivită. */
  margin?: Partial<Record<SectionKey, string>>;
  explore?: ExploreDef;
  proof?: ProofDef;
  example?: ExampleDef;
  pitfalls?: Pitfall[];
  exercises?: ExerciseGen[];
  quiz?: QuestionGen[];
  /** Secțiuni suplimentare (ex.: perimetrul în lecția despre arie). */
  extra?: { title: string; mount(host: HTMLElement): void }[];
}

export interface Chapter {
  id: string;
  title: string;
  grade: string;
  ready: boolean;
  blurb: string;
  lessons: LessonDef[];
  /** Întrebările pentru testul de la finalul capitolului. */
  test?: QuestionGen[];
}
