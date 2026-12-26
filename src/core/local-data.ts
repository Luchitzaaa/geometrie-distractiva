// Tot ce salvează aplicația în browser, într-un singur loc: pagina „Confidențialitate” și butonul
// de ștergere se sprijină pe lista asta, iar un test verifică să nu apară o cheie care lipsește de aici.

/** Datele elevului: dispar la „șterge progresul”. */
export const STUDENT_KEYS = {
  progress: 'caiet-geometrie.v1',
  mistakes: 'caiet-geometrie.greseli.v1',
  drawing: 'caiet-geometrie.atelier.v1',
} as const;

/** Preferințe ale dispozitivului (nu date ale elevului): rămân și după „șterge progresul”. */
export const PREF_KEYS = { haptics: 'caiet-geometrie.vibratii.v1' } as const;

/** Setarea centrului (nume și siglă): se șterge din pagina profesorului. */
export const CENTER_KEY = 'caiet-geometrie.centru.v1';

export const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Păstrează doar intrările bune dintr-un obiect citit din browser sau dintr-un fișier: datele stricate nu strică aplicația. */
export function keepEntries<T>(v: unknown, ok: (x: unknown) => boolean): Record<string, T> {
  const out: Record<string, T> = {};
  if (isRecord(v)) for (const [k, x] of Object.entries(v)) if (ok(x)) out[k] = x as T;
  return out;
}

export function eraseStudentData(storage: Pick<Storage, 'removeItem'> | undefined = typeof localStorage === 'undefined' ? undefined : localStorage): void {
  for (const key of Object.values(STUDENT_KEYS)) {
    try {
      storage?.removeItem(key);
    } catch {
      /* stocare blocată: nu e nimic salvat de șters */
    }
  }
}
