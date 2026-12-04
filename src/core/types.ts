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
  /** Ideea, fără rezultat, în două formulări: apare după o greșeală, la „Explică-mi ideea”. */
  idea?: [string, string?];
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
  /** Explicația ideii, fără rezultat: două formulări diferite, arătate pe rând după o greșeală. */
  idea?: [string, string?];
  /** Problemă fără desen dat: elevul își face singur desenul în atelier, apoi răspunde. */
  drawFirst?: boolean;
}

/** „Găsește greșeala”: o rezolvare cu un singur pas greșit. Elevul atinge pasul, apoi alege de ce e greșit. */
export interface FindErrorQuestion {
  type: 'find-error';
  prompt: string;
  figure?: () => SVGSVGElement;
  /** Pașii rezolvării, în ordine. Unul singur e greșit. */
  steps: string[];
  wrongIndex: number;
  /** De ce e greșit pasul: exact o variantă corectă. */
  reasons: ChoiceOption[];
  /** Pasul scris corect și ce iese apoi. */
  explain: string;
}

/** O problemă în mai mulți pași (a, b, c), fiecare cu răspunsul și greșelile lui. */
export interface MultiQuestion {
  type: 'multi';
  prompt: string;
  figure?: () => SVGSVGElement;
  drawFirst?: boolean;
  parts: { label: string; prompt: string; answer: number; unit: string; tolerance?: number; mistakes: Mistake[]; explain: string }[];
}

export type Question = ChoiceQuestion | NumericQuestion | FindErrorQuestion | MultiQuestion | ExprQuestion;

export interface QuestionGen {
  id: string;
  make(rng: Rng): Question;
}

/** „Tot nu înțeleg”: trei straturi, scrise de mână pentru fiecare tip de exercițiu și adaptate la numerele lui. */
export interface HelpLayers {
  /** 1. Cuvintele din enunț, pe înțelesul tuturor. */
  words: string;
  /** 2. O comparație din viața de zi cu zi. */
  life: string;
  /** 3. Rezolvarea pas cu pas, câte un pas pe rând. */
  steps: string[];
}

/** Exercițiu: o întrebare cu răspuns, plus indicii de la vag la aproape-rezolvare, deblocate pe rând. */
export type Exercise = (NumericQuestion | ExprQuestion) & { hints: string[]; help?: HelpLayers };

/** Răspuns exact (fracții, radicali), scris cu tastatura matematică. */
export interface ExprQuestion {
  type: 'expr';
  prompt: string;
  figure?: () => SVGSVGElement;
  /** Expresia de calculat, în scriere simplă (de ex. „√72”): testele verifică răspunsul față de ea. */
  of: string;
  /** Răspunsul corect, în scriere simplă (de ex. „6√2”). Îl calculează codul. */
  answer: string;
  /** Ce formă se cere: oricare, cea mai simplă, sau tot numărul sub un singur radical. */
  form?: 'any' | 'simplest' | 'entire';
  mistakes: { expr: string; msg: string }[];
  explain: string;
  idea?: [string, string?];
}

export interface ExerciseGen {
  id: string;
  make(rng: Rng): Exercise;
}

/** Un pas din barem: ce trebuie să apară în rezolvare și câte puncte valorează. */
export interface BaremStep {
  text: string;
  points: number;
}

/** Problemă ca la Evaluarea Națională (Subiectul al III-lea): enunț cu a) și b), barem pe pași. */
export interface ExamProblem {
  prompt: string;
  figure?: () => SVGSVGElement;
  parts: { label: string; task: string; barem: BaremStep[] }[];
  /** Valorile calculate de cod, ca testele să poată verifica enunțul (de ex. „arată că h = 4”). */
  check: Record<string, number>;
}

export interface ExamGen {
  id: string;
  make(rng: Rng): ExamProblem;
}

/** Demonstrația scrisă ca la școală. */
export interface SchoolProof {
  title: string;
  /** Enunțul teoremei, înainte de ipoteză (varianta academică). */
  teorema?: string;
  ipoteza: string;
  concluzie: string;
  pasi: string[];
  /** Ex.: „reciprocă”, ca să știe elevul că e altă teoremă. */
  tag?: string;
}

export interface Pitfall {
  wrong: string;
  right: string;
  why: string;
}

export interface ProofStep {
  text: string;
  /** „De ce?”: regula folosită și de ce e voie. Se deschide la apăsare. */
  why?: string;
  /** Justificarea scurtă a pasului, vizibilă sub text: „pentru că …”. */
  because?: string;
  /** Piesele din figură folosite la acest pas: se aprind în roșu cât timp pasul e pe ecran. */
  focus?: string[];
  /** Aplică pasul pe scenă; `animated` e fals când refacem pașii anteriori instant. */
  apply(scene: Scene, animated: boolean): Promise<void> | void;
}

export interface ProofDef {
  intro?: string;
  /** Ipoteza și concluzia, ca în caiet: apar deasupra figurii. */
  hypothesis?: string;
  conclusion?: string;
  /** Aceeași teoremă scrisă riguros, în stil de manual: apare sub comutatorul „Varianta academică”. */
  academic?: SchoolProof[];
  /** Titlul secțiunii, când nu e o demonstrație; implicit „Demonstrație”. */
  title?: string;
  /** Textul butonului care refă demonstrația pe altă figură; implicit „pe alt trapez”. */
  otherLabel?: string;
  /** Construiește scena pentru varianta `variant` (0 = trapezul „de manual”, restul = altele). */
  build(variant: number): { scene: Scene; steps: ProofStep[] };
}

export interface ExampleDef {
  problem: string;
  figure?: () => SVGSVGElement;
  steps: string[];
  /** Pentru fiecare pas (pe aceeași poziție): „De ce?”. */
  why?: (string | undefined)[];
  answer: string;
}

/** O legătură spre altă lecție, cu motivul ei. */
export interface LessonLink {
  chapter: string;
  lesson: string;
  why: string;
}

/** „Unde apare asta”: scena reală, interactivă, a lecției. */
export interface LifeScene {
  title: string;
  intro: string;
  mount(host: HTMLElement): void;
}

export interface ExploreDef {
  /** Titlul secțiunii; implicit „Încearcă pe orice trapez”. */
  title?: string;
  intro: string;
  mount(host: HTMLElement): void;
}

export type SectionKey = 'statement' | 'explore' | 'proof' | 'example' | 'pitfalls' | 'exercises' | 'quiz' | 'life' | 'links';

export interface LessonDef {
  id: string;
  title: string;
  /** Scurt, pentru cuprins. */
  short: string;
  kind: 'full' | 'intro';
  /** Ex.: „orice trapez”, „doar la isoscel”. */
  scope?: string;
  /** Etichetă scurtă lângă titlu, de exemplu „recapitulare, clasa a VI-a”. */
  badge?: string;
  statement: string;
  formula?: string;
  /** Unde se vede regula în viața de zi cu zi (o comparație scurtă, pe înțelesul elevului). */
  life?: string;
  /** Scena reală interactivă (de exemplu trapezul devine o etajeră în metri). */
  lifeScene?: LifeScene;
  /** „Legături cu alte lecții”: ce lecții folosește aceasta și unde îți va trebui. */
  links?: {
    needs?: LessonLink[];
    next?: LessonLink[];
    /** Lecții înrudite aflate mai devreme în cuprins: nu sunt „mai departe”. */
    related?: LessonLink[];
  };
  /** Note scrise de mână pe marginea caietului, puse lângă secțiunea potrivită. */
  margin?: Partial<Record<SectionKey, string>>;
  explore?: ExploreDef;
  proof?: ProofDef;
  example?: ExampleDef;
  pitfalls?: Pitfall[];
  exercises?: ExerciseGen[];
  quiz?: QuestionGen[];
  /** Demonstrațiile în format de caiet (Ipoteză / Concluzie / Demonstrație), lângă cea animată. */
  schoolProofs?: SchoolProof[];
  /** Antrenament în plus: găsește greșeala, probleme în pași, fără desen dat, ca la Evaluarea Națională. */
  practice?: {
    findError?: QuestionGen[];
    multi?: QuestionGen[];
    draw?: QuestionGen[];
    exam?: ExamGen[];
  };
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
  /** Materia: geometrie (implicit) sau algebră. Cuprinsul le arată separat. */
  subject?: 'geometrie' | 'algebra';
  /** Termenii capitolului pentru „apasă ca să afli” și pentru Dicționar. */
  glossary?: import('./glossary').GlossEntry[];
  /** Notele de pe marginea paginii capitolului. Cele cu `red` sunt scrise cu roșu. */
  notes?: { text: string; red?: boolean }[];
  /** Întrebările pentru testul de la finalul capitolului. */
  test?: QuestionGen[];
}
