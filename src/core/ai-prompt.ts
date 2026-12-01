// Textele pe care elevul le duce într-un asistent AI din afara aplicației. Sunt scrise dinainte aici;
// aplicația nu cheamă niciun AI și nu trimite nimic singură: doar deschide site-ul când elevul apasă.

export interface LessonInfo {
  grade: string;
  chapter: string;
  lesson: string;
  /** Enunțul lecției ca text simplu, câte o idee pe rând. */
  content: string;
}

export type Level = 'mic' | 'mediu' | 'mare' | 'olimpiada';

export const LEVELS: { id: Level; label: string; describe: string }[] = [
  { id: 'mic', label: 'Mic', describe: 'aplic direct regula din lecție, cu numere mici' },
  { id: 'mediu', label: 'Mediu', describe: 'doi sau trei pași, ca la o lucrare în clasă' },
  { id: 'mare', label: 'Mare', describe: 'mai mulți pași, combinați cu lecții mai vechi, ca la Evaluarea Națională' },
  { id: 'olimpiada', label: 'Olimpiadă', describe: 'ca la olimpiada de gimnaziu: cer o idee isteață, nu doar calcule lungi' },
];

const intro = (i: LessonInfo): string =>
  `Sunt elev la gimnaziu în România (${i.grade}). La matematică învăț lecția „${i.lesson}” din capitolul „${i.chapter}”.` + (i.content ? `\nÎn lecție scrie:\n${i.content}` : '');

export function explainPrompt(i: LessonInfo, unclear = ''): string {
  const what = unclear.trim().replace(/\s+/g, ' ');
  return `${intro(i)}\n\n${what ? `Nu am înțeles asta: ${what}` : 'Nu am înțeles lecția.'}\nExplică-mi în română, simplu și pas cu pas, cu un exemplu cu numere și o comparație din viața de zi cu zi. Rămâi la materia de gimnaziu. La final pune-mi o întrebare scurtă și așteaptă răspunsul meu.`;
}

export function quizPrompt(i: LessonInfo, level: Level): string {
  const l = LEVELS.find((x) => x.id === level)!;
  return `${intro(i)}\n\nDă-mi 5 întrebări în plus din această lecție. Nivel ${l.label.toLowerCase()}: ${l.describe}.\nPune-le în română, una câte una, și așteaptă răspunsul meu. Nu arăta rezolvarea înainte. Dacă greșesc, dă-mi un indiciu, iar după a doua greșeală explică pas cu pas. Refă calculul înainte să-mi spui că am greșit. Rămâi la materia de gimnaziu. La final spune-mi câte am rezolvat corect.`;
}

/** Adresele lungi nu sunt primite de toate site-urile. */
export const MAX_QUERY = 1900;

/**
 * Textul care intră în adresă: dacă e prea lung, scurtăm enunțul lecției de la coadă, rând cu rând.
 * Cererea elevului rămâne întreagă. Textul complet se poate oricum copia.
 */
export function fitForLink(i: LessonInfo, build: (i: LessonInfo) => string): string {
  const lines = i.content.split('\n');
  let text = build(i);
  while (encodeURIComponent(text).length > MAX_QUERY && lines.length) {
    lines.pop();
    text = build({ ...i, content: lines.join('\n') });
  }
  return text;
}

export const ASSISTANTS: { name: string; url: (q: string) => string }[] = [
  { name: 'ChatGPT', url: (q) => `https://chatgpt.com/?q=${encodeURIComponent(q)}` },
  { name: 'Claude', url: (q) => `https://claude.ai/new?q=${encodeURIComponent(q)}` },
];
