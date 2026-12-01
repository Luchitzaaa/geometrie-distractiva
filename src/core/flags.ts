// Comutatoare pentru părți ale aplicației care există în cod, dar nu sunt active peste tot.

/**
 * Butonul spre ChatGPT la toate lecțiile. Oprit: apare numai la lecțiile din lista de mai jos.
 * Când e pornit, apare peste tot.
 */
export const ENABLE_AI_HELP: boolean = false;

/** Lecțiile („capitol/lecție”) care au butonul și când comutatorul de mai sus e oprit. */
export const AI_HELP_LESSONS: readonly string[] = ['triunghi/ce-este-triunghiul'];

export const hasAiHelp = (chapter: string, lesson: string): boolean => ENABLE_AI_HELP || AI_HELP_LESSONS.includes(`${chapter}/${lesson}`);
