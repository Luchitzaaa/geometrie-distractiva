export interface AiSheetItem {
  n: number;
  tip: string;
  enunt: string;
  answer: number;
  unit: string;
}
export interface Rejection {
  tip: string;
  reason: string;
}
export interface AiSheet {
  items: AiSheetItem[];
  rejected: Rejection[];
  /** Tipurile din capitol care nu au solver: nu primesc AI. */
  noSolver: number;
}

export const SHEET_NOTE = 'Generat cu AI și verificat automat. Nu înlocuiește verificarea unui profesor.';
