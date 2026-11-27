// Legătura dintre problemele fără desen și atelier. Nucleul nu depinde de atelier:
// main.ts înregistrează aici funcția care deschide atelierul peste pagină.

let opener: ((task: string) => void) | null = null;

export function registerDrawPad(fn: (task: string) => void): void {
  opener = fn;
}

/** Deschide atelierul peste lecție, cu enunțul problemei afișat sus. */
export function openDrawPad(task: string): void {
  opener?.(task);
}

export const hasDrawPad = (): boolean => opener !== null;
