// Progresul stă doar în localStorage-ul telefonului. Nu se trimite nimic nicăieri.

import { STUDENT_KEYS, isRecord, keepEntries } from './local-data';

const KEY = STUDENT_KEYS.progress;

export interface LessonProgress {
  /** Cel mai bun scor la mini-quiz, între 0 și 1. */
  quiz?: number;
  /** Exercițiile rezolvate (după id). */
  ex?: Record<string, true>;
  /** A parcurs demonstrația până la capăt. */
  proof?: true;
  /** A deschis lecția. */
  seen?: true;
  /** Antrenamentul în plus: pentru fiecare problemă, dacă a ieșit din prima. */
  practice?: Record<string, boolean>;
  /** Problemele stil Evaluare Națională: cel mai bun punctaj bifat, între 0 și 1. */
  exam?: Record<string, number>;
}

interface Store {
  v: 1;
  lessons: Record<string, LessonProgress>;
  tests: Record<string, number>;
}

/** Lecția e bună doar dacă fiecare câmp are tipul așteptat. */
export function isLessonProgress(x: unknown): boolean {
  if (!isRecord(x)) return false;
  return (x.quiz === undefined || (typeof x.quiz === 'number' && Number.isFinite(x.quiz))) && (x.ex === undefined || isRecord(x.ex)) && (x.proof === undefined || x.proof === true) && (x.seen === undefined || x.seen === true);
}

const empty = (): Store => ({ v: 1, lessons: {}, tests: {} });

function load(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const data = JSON.parse(raw);
    if (data && data.v === 1 && isRecord(data.lessons)) {
      return { v: 1, lessons: keepEntries<LessonProgress>(data.lessons, isLessonProgress), tests: keepEntries<number>(data.tests, (x) => typeof x === 'number' && Number.isFinite(x)) };
    }
  } catch {
    /* fereastră privată sau date stricate: pornim de la zero */
  }
  return empty();
}

let store = load();

function save(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    /* fără spațiu sau stocare blocată: progresul rămâne doar pe sesiunea asta */
  }
}

const key = (chapter: string, lesson: string) => `${chapter}/${lesson}`;

export function getLesson(chapter: string, lesson: string): LessonProgress {
  return store.lessons[key(chapter, lesson)] ?? {};
}

function update(chapter: string, lesson: string, fn: (p: LessonProgress) => void): void {
  const k = key(chapter, lesson);
  const p = { ...(store.lessons[k] ?? {}) };
  fn(p);
  store.lessons[k] = p;
  save();
}

export const markSeen = (c: string, l: string) => update(c, l, (p) => (p.seen = true));
export const markProof = (c: string, l: string) => update(c, l, (p) => (p.proof = true));
export const markExercise = (c: string, l: string, id: string) =>
  update(c, l, (p) => (p.ex = { ...(p.ex ?? {}), [id]: true }));
export const recordQuiz = (c: string, l: string, score: number) =>
  update(c, l, (p) => (p.quiz = Math.max(p.quiz ?? 0, score)));

export const recordPractice = (c: string, l: string, id: string, firstTry: boolean) =>
  update(c, l, (p) => (p.practice = { ...(p.practice ?? {}), [id]: (p.practice?.[id] ?? false) || firstTry }));
export const recordExam = (c: string, l: string, id: string, score: number) =>
  update(c, l, (p) => (p.exam = { ...(p.exam ?? {}), [id]: Math.max(p.exam?.[id] ?? 0, score) }));

export function recordTest(chapter: string, score: number): void {
  store.tests[chapter] = Math.max(store.tests[chapter] ?? 0, score);
  save();
}

export const getTest = (chapter: string): number | undefined => store.tests[chapter];

/**
 * Cât din lecție e făcut, între 0 și 1. Ponderile: demonstrația 20%, exercițiile 40%, quiz-ul 40%.
 * Lecțiile scurte (intro) contează ca făcute după ce au fost deschise.
 */
export function lessonScore(p: LessonProgress, exerciseCount: number, hasProof: boolean, isIntro: boolean): number {
  if (isIntro) return p.seen ? 1 : 0;
  const proof = hasProof ? (p.proof ? 1 : 0) : 1;
  const ex = exerciseCount ? Math.min(1, Object.keys(p.ex ?? {}).length / exerciseCount) : 1;
  const quiz = p.quiz ?? 0;
  return 0.2 * proof + 0.4 * ex + 0.4 * quiz;
}
