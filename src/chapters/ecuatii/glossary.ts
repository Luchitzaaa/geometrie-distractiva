// Termenii capitolului. „ecuație” e definit la Numere reale și se refolosește.
import type { GlossEntry } from '../../core/glossary';

const at = (lesson: string) => ({ chapter: 'ecuatii', lesson });

export const ECUATII_GLOSSARY: GlossEntry[] = [
  {
    id: 'membru',
    title: 'membrul unei egalități',
    aliases: ['membri', 'membru'],
    short: 'Ce stă de o parte a semnului egal. În 2x + 1 = 7, membrul stâng este 2x + 1, iar cel drept este 7.',
    long: 'În 3x + 4 = 19, membrul stâng este 3x + 4, iar cel drept este 19. Dacă scazi 4 dintr-unul, scazi 4 și din celălalt: obții 3x = 15.',
    alt: 'Cei doi membri sunt cele două talere ale unei balanțe.',
    see: [at('egalitati-echivalente')],
  },
  {
    id: 'egalitati-echivalente',
    title: 'egalități echivalente',
    aliases: ['echivalenta', 'ecuatii echivalente', '⇔'],
    short: 'Două egalități sau ecuații care sunt adevărate pentru exact aceleași valori. Se obțin una din alta prin pași care se pot face și invers.',
    long: '2x = 10 și x = 5 sunt echivalente: amândouă sunt adevărate doar pentru x = 5.',
    alt: 'Două propoziții care spun același lucru cu alte cuvinte.',
    see: [at('egalitati-echivalente'), at('ecuatia-de-gradul-intai')],
  },
  {
    id: 'identitate',
    title: 'identitate',
    aliases: ['identitati'],
    short: 'O egalitate adevărată pentru orice valoare a literelor din ea.',
    long: '3(x + 2) = 3x + 6 este adevărată fie că x este 0, fie că este 100.',
    alt: 'Aceeași expresie scrisă în două feluri: orice număr ai pune, cei doi membri dau același rezultat.',
    see: [at('egalitati-echivalente')],
  },
  {
    id: 'necunoscuta',
    title: 'necunoscută',
    aliases: ['necunoscut', 'x'],
    short: 'Litera dintr-o ecuație a cărei valoare o cauți. De obicei se notează cu x sau y.',
    long: 'În 4x − 8 = 0, necunoscuta este x, iar valoarea ei se dovedește a fi 2.',
    alt: 'O cutie închisă pe balanță: știi că are o greutate, dar încă nu știi care.',
    see: [at('ecuatia-de-gradul-intai'), at('probleme-cu-ecuatii')],
  },
  {
    id: 'solutie',
    title: 'soluția unei ecuații',
    aliases: ['solutii', 'multimea solutiilor'],
    short: 'O valoare a necunoscutei care face ecuația adevărată. Toate soluțiile la un loc formează mulțimea soluțiilor, notată S.',
    long: 'Pentru 2x = 6, soluția este 3, deci S = {3}.',
    alt: 'Numărul care, pus în locul lui x, dă o egalitate adevărată.',
    see: [at('ecuatia-de-gradul-intai')],
  },
  {
    id: 'sistem',
    title: 'sistem de două ecuații',
    aliases: ['sistem', 'sisteme'],
    short: 'Două ecuații care trebuie să fie adevărate în același timp. Cu necunoscutele x și y, soluția este o pereche de numere.',
    long: 'Pentru x + y = 5 și x − y = 1, perechea (3; 2) verifică amândouă ecuațiile.',
    alt: 'Două condiții puse deodată: cauți ceva care le îndeplinește pe amândouă.',
    see: [at('sisteme-substitutie'), at('sisteme-reducere')],
  },
  {
    id: 'substitutie',
    title: 'metoda substituției',
    aliases: ['substitutie'],
    short: 'Exprimi o necunoscută dintr-o ecuație și o înlocuiești în cealaltă, ca să rămână o singură necunoscută.',
    long: 'Din y = 5 − x, a doua ecuație x − y = 1 devine x − (5 − x) = 1, deci x = 3.',
    alt: 'Ca la o schimbare într-un meci: în locul unei litere pui altceva care are aceeași valoare.',
    see: [at('sisteme-substitutie')],
  },
  {
    id: 'reducere',
    title: 'metoda reducerii',
    aliases: ['reducere'],
    short: 'Aduni sau scazi ecuațiile membru cu membru, astfel încât o necunoscută să dispară.',
    long: 'Din x + y = 5 și x − y = 1, adunând obții 2x = 6, deci x = 3.',
    alt: 'Dacă într-o ecuație ai +2y și în cealaltă −2y, prin adunare ele dispar.',
    see: [at('sisteme-reducere')],
  },
];
