// Caietul de greșeli: fiecare greșeală se păstrează local, cu tipul ei, și se repetă după sistemul
// Leitner cu 3 cutii. Cutia 1 se repetă imediat, cutia 2 după o zi, cutia 3 după trei zile.
// Răspuns bun: problema urcă o cutie (din cutia 3 iese, e învățată). Răspuns greșit: înapoi în cutia 1.
// Problemele se refac cu alte numere, din același generator; contează tipul greșelii, nu numerele.

import { STUDENT_KEYS, isRecord, keepEntries } from './local-data';

const KEY = STUDENT_KEYS.mistakes;
const DAY = 24 * 60 * 60 * 1000;
/** După câte zile revine o problemă din fiecare cutie. */
export const INTERVAL_DAYS = [0, 1, 3] as const;

export interface MistakeEntry {
  /** capitol/lecție/generator: o intrare pe tip de problemă */
  key: string;
  chapter: string;
  lesson: string;
  gen: string;
  /** Ce greșeală a făcut ultima dată (mesajul diagnosticului) */
  what: string;
  box: 1 | 2 | 3;
  due: number;
  wrong: number;
  added: number;
}

interface Store {
  v: 1;
  items: Record<string, MistakeEntry>;
  /** Câte probleme a scos din caiet, învățate. */
  learned: number;
}

type Storage = Pick<globalThis.Storage, 'getItem' | 'setItem'>;

export class MistakeBook {
  private s: Store;
  constructor(
    private storage: Storage | null,
    private now: () => number = () => Date.now(),
  ) {
    this.s = this.load();
  }

  private load(): Store {
    try {
      const raw = this.storage?.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d?.v === 1 && isRecord(d.items)) {
          return { v: 1, items: keepEntries<MistakeEntry>(d.items, isRecord), learned: Number(d.learned) || 0 };
        }
      }
    } catch {
      /* date stricate sau stocare blocată: pornim cu caietul gol */
    }
    return { v: 1, items: {}, learned: 0 };
  }

  private save(): void {
    try {
      this.storage?.setItem(KEY, JSON.stringify(this.s));
    } catch {
      /* fără spațiu: caietul rămâne doar pe sesiunea asta */
    }
  }

  /** O greșeală nouă (sau repetată): problema intră în cutia 1, gata de repetat. */
  record(chapter: string, lesson: string, gen: string, what: string): void {
    const key = `${chapter}/${lesson}/${gen}`;
    const old = this.s.items[key];
    this.s.items[key] = {
      key,
      chapter,
      lesson,
      gen,
      what,
      box: 1,
      due: this.now(),
      wrong: (old?.wrong ?? 0) + 1,
      added: old?.added ?? this.now(),
    };
    this.save();
  }

  /** Rezultatul unei repetări. */
  review(key: string, correct: boolean, what?: string): void {
    const e = this.s.items[key];
    if (!e) return;
    if (!correct) {
      e.box = 1;
      e.wrong++;
      if (what) e.what = what;
      e.due = this.now();
    } else if (e.box === 3) {
      delete this.s.items[key];
      this.s.learned++;
    } else {
      e.box = (e.box + 1) as 2 | 3;
      e.due = this.now() + INTERVAL_DAYS[e.box - 1] * DAY;
    }
    this.save();
  }

  all(): MistakeEntry[] {
    return Object.values(this.s.items).sort((a, b) => a.box - b.box || a.due - b.due);
  }

  /** Ce e de repetat acum, cele mai vechi primele, cel mult `limit`. */
  due(limit = 5): MistakeEntry[] {
    const t = this.now();
    return this.all()
      .filter((e) => e.due <= t)
      .slice(0, limit);
  }

  byLesson(chapter: string, lesson: string): MistakeEntry[] {
    return this.all().filter((e) => e.chapter === chapter && e.lesson === lesson);
  }

  get learned(): number {
    return this.s.learned;
  }
}

/** Caietul folosit de aplicație (cu localStorage-ul browserului). */
export const mistakes = new MistakeBook(typeof localStorage !== 'undefined' ? safeStorage() : null);

function safeStorage(): Storage | null {
  try {
    const t = '__caiet_test__';
    localStorage.setItem(t, '1');
    localStorage.removeItem(t);
    return localStorage;
  } catch {
    return null;
  }
}
