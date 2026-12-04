// Comutatoare pentru părți ale aplicației care există în cod, dar nu sunt active peste tot.

/**
 * Butonul spre ChatGPT la toate lecțiile. Oprit: apare numai la lecțiile din lista de mai jos.
 * Când e pornit, apare peste tot.
 */
export const ENABLE_AI_HELP: boolean = false;

/** Adresa Worker-ului AI (vezi worker/README.md), fără „/” la sfârșit. Goală = nicio cerere. Nu e secret; cheia API stă doar în Worker. */
export const AI_ENDPOINT: string = 'https://caiet-ai.tomitzatom2580.workers.dev';

/** Lecțiile („capitol/lecție”) care au butonul și când comutatorul de mai sus e oprit. */
export const AI_HELP_LESSONS: readonly string[] = [];

export const hasAiHelp = (chapter: string, lesson: string): boolean => ENABLE_AI_HELP || AI_HELP_LESSONS.includes(`${chapter}/${lesson}`);
