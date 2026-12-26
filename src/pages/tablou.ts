// Rezumatul unei grupe, calculat din fișierele de progres primite de la elevi. Totul se petrece în
// browserul profesorului: fișierele sunt citite în memorie și nu se salvează și nu se trimit nicăieri.
import type { ProgressFile } from './progres-file';
import { lessonScore, type LessonProgress } from '../core/progress';
import { CATALOG, type ChapterMeta } from '../chapters/catalog';
import { cuNumar } from '../core/format';

export interface Student {
  label: string;
  saved: string;
  done: number;
  started: number;
  /** Câte tipuri de probleme are în caietul de greșeli. */
  mistakes: number;
}

export interface LessonRow {
  chapter: string;
  lesson: string;
  title: string;
  /** Câți elevi au deschis lecția. */
  seen: number;
  done: number;
  /** Media celor care au dat quiz-ul, între 0 și 1. */
  quiz?: number;
  /** Câți au de refăcut: o greșeală încă în cutia 1 sau quiz sub jumătate. */
  redo: number;
  /** Câți au cel puțin o greșeală în caiet la lecția asta. */
  withMistakes: number;
  /** De câte ori s-a greșit în total. */
  wrong: number;
}

export interface Recurring {
  chapter: string;
  lesson: string;
  title: string;
  what: string;
  students: string[];
  wrong: number;
}

export interface Summary {
  students: Student[];
  chapters: { id: string; title: string; rows: LessonRow[] }[];
  /** Lecțiile unde clasa se poticnește cel mai tare, cele mai grele primele. */
  hardest: LessonRow[];
  /** Aceeași greșeală la cel puțin doi elevi. */
  recurring: Recurring[];
  notes: string[];
}

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/** Doar ce are forma așteptată: un fișier modificat de mână nu are voie să strice tabloul. */
function lessonOf(f: ProgressFile, key: string): LessonProgress {
  const p: unknown = f.progress.lessons?.[key];
  if (!isObject(p)) return {};
  const quiz = typeof p.quiz === 'number' && Number.isFinite(p.quiz) ? Math.min(1, Math.max(0, p.quiz)) : undefined;
  return { seen: p.seen ? true : undefined, proof: p.proof ? true : undefined, quiz, ex: isObject(p.ex) ? (p.ex as Record<string, true>) : undefined };
}

interface Mistake {
  chapter: string;
  lesson: string;
  what: string;
  box: number;
  wrong: number;
}

function mistakesOf(f: ProgressFile): Mistake[] {
  const items: unknown = f.mistakes.items;
  if (!isObject(items)) return [];
  return Object.values(items).flatMap((e) => {
    if (!isObject(e) || typeof e.chapter !== 'string' || typeof e.lesson !== 'string') return [];
    const wrong = typeof e.wrong === 'number' && e.wrong > 0 ? Math.floor(e.wrong) : 1;
    return [{ chapter: e.chapter, lesson: e.lesson, what: typeof e.what === 'string' ? e.what.slice(0, 300) : '', box: Number(e.box) || 1, wrong }];
  });
}

/** Un singur fișier pentru fiecare nume (cel mai nou); elevii fără nume sunt numerotați. */
export function distinctStudents(files: ProgressFile[]): { list: { label: string; file: ProgressFile }[]; notes: string[] } {
  const named = new Map<string, { label: string; file: ProgressFile }>();
  const unnamed: ProgressFile[] = [];
  const notes: string[] = [];
  for (const file of files) {
    const name = file.name?.trim();
    if (!name) {
      unnamed.push(file);
      continue;
    }
    const key = name.toLocaleLowerCase('ro');
    const old = named.get(key);
    if (old) notes.push(`„${name}” apare în mai multe fișiere. Am păstrat-o pe cea mai nouă; dacă sunt doi elevi, să scrie nume diferite când salvează.`);
    if (!old || file.exported > old.file.exported) named.set(key, { label: name, file });
  }
  if (unnamed.length) notes.push(`${unnamed.length === 1 ? 'Un fișier nu are nume' : `${cuNumar(unnamed.length, 'fișiere')} nu au nume`}: apar ca „Fără nume”, numerotate în ordinea în care au fost deschise.`);
  return { list: [...named.values(), ...unnamed.map((file, i) => ({ label: `Fără nume ${i + 1}`, file }))], notes: [...new Set(notes)] };
}

export function summarize(files: ProgressFile[], catalog: ChapterMeta[] = CATALOG): Summary {
  const { list, notes } = distinctStudents(files);
  const students: Student[] = list.map((s) => ({ label: s.label, saved: s.file.exported, done: 0, started: 0, mistakes: 0 }));
  const errors = list.map((s) => mistakesOf(s.file));
  const chapters: Summary['chapters'] = [];
  const recurring = new Map<string, Recurring>();

  for (const c of catalog.filter((x) => x.ready)) {
    const rows: LessonRow[] = [];
    for (const l of c.lessons) {
      const row: LessonRow = { chapter: c.id, lesson: l.id, title: l.title, seen: 0, done: 0, redo: 0, withMistakes: 0, wrong: 0 };
      const quizzes: number[] = [];
      list.forEach((s, i) => {
        const p = lessonOf(s.file, `${c.id}/${l.id}`);
        const mine = errors[i].filter((e) => e.chapter === c.id && e.lesson === l.id);
        const score = lessonScore(p, l.exercises, l.proof, l.kind === 'intro' && !l.quiz);
        const touched = !!(p.seen || p.proof || p.quiz !== undefined || p.ex || mine.length);
        if (!touched) return;
        row.seen++;
        const redo = mine.some((e) => e.box === 1) || (p.quiz !== undefined && p.quiz < 0.5);
        if (redo) row.redo++;
        else if (score >= 0.999) {
          row.done++;
          students[i].done++;
        }
        if (redo || score < 0.999) students[i].started++;
        if (p.quiz !== undefined) quizzes.push(p.quiz);
        if (mine.length) row.withMistakes++;
        students[i].mistakes += mine.length;
        for (const e of mine) {
          row.wrong += e.wrong;
          if (!e.what) continue;
          const key = `${c.id}/${l.id}/${e.what}`;
          const r = recurring.get(key) ?? { chapter: c.id, lesson: l.id, title: l.title, what: e.what, students: [], wrong: 0 };
          if (!r.students.includes(s.label)) r.students.push(s.label);
          r.wrong += e.wrong;
          recurring.set(key, r);
        }
      });
      if (quizzes.length) row.quiz = quizzes.reduce((a, b) => a + b, 0) / quizzes.length;
      if (row.seen) rows.push(row);
    }
    if (rows.length) chapters.push({ id: c.id, title: c.title, rows });
  }

  const hardest = chapters
    .flatMap((c) => c.rows)
    .filter((r) => r.redo || r.wrong)
    .sort((a, b) => b.redo - a.redo || b.withMistakes - a.withMistakes || b.wrong - a.wrong)
    .slice(0, 8);
  return {
    students,
    chapters,
    hardest,
    recurring: [...recurring.values()].filter((r) => r.students.length >= 2).sort((a, b) => b.students.length - a.students.length || b.wrong - a.wrong),
    notes,
  };
}
