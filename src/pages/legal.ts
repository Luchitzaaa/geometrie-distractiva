// Paginile „Confidențialitate” (pentru părinți) și „Despre | Termeni și condiții”.
// Ce scrie aici trebuie să rămână adevărat: dacă aplicația începe să salveze sau să trimită altceva,
// se schimbă și textul, împreună cu data de mai jos.
import { h } from '../core/dom';
import { ENABLE_AI_HELP, AI_HELP_LESSONS, AI_ENDPOINT } from '../core/flags';
import { lessonTitle } from '../chapters/catalog';
import licenses from '../../LICENSES?raw';

export const AUTHOR = 'Luchitzaaa';
export const UPDATED = '24 decembrie 2026';

const section = (title: string, ...children: (Node | string)[]) => h('section', { class: 'sec' }, h('h2', {}, title), ...children);
const p = (...children: (Node | string)[]) => h('p', {}, ...children);
const list = (...items: (Node | string)[][]) => h('ul', {}, ...items.map((i) => h('li', {}, ...i)));
const b = (text: string) => h('strong', {}, text);
const out = (url: string, text: string) => h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, text);

const page = (title: string, lead: string, ...sections: Node[]) =>
  h('div', { class: 'progres legal' }, h('header', { class: 'chapter-head' }, h('h1', {}, title), p(lead)), ...sections, h('p', { class: 'muted' }, `Actualizată la ${UPDATED}.`));

/** Unde se află butonul, spus pe nume cât timp nu e la toate lecțiile. */
const aiWhere = () =>
  ENABLE_AI_HELP
    ? 'la fiecare lecție'
    : `numai la ${AI_HELP_LESSONS.map((key) => {
        const [c, l] = key.split('/');
        return `lecția „${lessonTitle(c, l)}”`;
      }).join(' și la ')}`;

/** Apare numai dacă există cel puțin un buton spre ChatGPT. */
const aiPrivacy = () => [
  p(
    b('Când apeși butonul din „Întreabă un AI”.'),
    ` Butonul este ${aiWhere()}.`,
    ' Se deschide ChatGPT, un serviciu din afara aplicației. Întrebarea pleacă în adresa paginii deschise și e copiată, ca să poată fi lipită. Ea conține clasa, numele capitolului și al lecției, textul regulii, nivelul ales și ce a scris copilul în căsuța „Ce anume?”. Progresul și greșelile nu intră în ea.',
  ),
  p(
    'De acolo încolo se aplică regulile acelui serviciu, care poate cere cont. ChatGPT se folosește de la 13 ani, cu acordul unui părinte până la 18 ani. Vezi ',
    out('https://openai.com/policies/privacy-policy', 'confidențialitatea la OpenAI'),
    '.',
  ),
];

/** Apare numai când ajutorul AI din exerciții e pornit și are adresă (Worker spre OpenRouter). */
const aiWorkerPrivacy = () =>
  p(
    b('Când ceri ajutor AI la un exercițiu,'),
    ' trimitem două lucruri: textul exercițiului și răspunsul scris de copil. Ele ajung la OpenRouter, un serviciu din afara aplicației. Trec printr-un server al nostru, care doar le transmite. Serviciul și modelul AI pot păstra textele trimise. Nu scrie nume, adrese sau alte date personale în răspuns. Folosește butonul doar cu acordul unui părinte sau tutore. Nu trimitem numele, vârsta, progresul sau istoricul greșelilor. Serverul nostru nu păstrează textul și nu salvează adresa IP în clar. Regulile OpenRouter: ',
    out('https://openrouter.ai/privacy', 'vezi aici'),
    ' (în engleză). Aplicația merge la fel de bine și fără AI.',
  );

export function privacyPage(): HTMLElement {
  return page(
    'Confidențialitate',
    'Pentru părinți, pe scurt: aplicația nu cere cont și nu strânge date despre copil. Ce lucrează copilul rămâne în browserul telefonului sau al calculatorului folosit.',
    section(
      'Ce se salvează, doar pe dispozitiv',
      list(
        ['progresul: lecțiile deschise, demonstrațiile parcurse, exercițiile rezolvate și scorurile;'],
        ['caietul de greșeli: ce problemă a ieșit greșit, de câte ori și când revine;'],
        ['desenul din atelier;'],
        ['setarea pentru vibrații;'],
        ['numele și sigla centrului de meditații, dacă cineva le-a ales pe pagina profesorului.'],
      ),
      p('Toate stau în memoria browserului. Autorul aplicației și centrul de meditații nu le văd. Cine folosește același browser le poate vedea.'),
      p('Browserul mai păstrează o copie a fișierelor aplicației, ca să meargă și fără internet. În ea nu sunt date despre copil.'),
    ),
    section(
      'Ce nu se colectează',
      list(
        ['nu există conturi, parole, adrese de e-mail sau vârstă;'],
        ['aplicația nu are nevoie de numele copilului ca să funcționeze;'],
        ['nu are reclame, statistici de vizitare sau instrumente de urmărire și nu pune cookie-uri;'],
        ['nu folosește camera, microfonul sau locația;'],
        ['nu trimite singură nimic autorului sau altcuiva.'],
      ),
    ),
    section(
      'Când pleacă ceva de pe dispozitiv',
      p(b('Când deschizi site-ul.'), ' Fișierele vin de pe serverul care găzduiește aplicația, acum Cloudflare Pages. Ca orice server, el vede adresa IP și date tehnice despre browser. Vezi ', out('https://www.cloudflare.com/privacypolicy/', 'declarația de confidențialitate Cloudflare'), ' (în engleză).'),
      ...(ENABLE_AI_HELP || AI_HELP_LESSONS.length ? aiPrivacy() : []),
      ...(ENABLE_AI_HELP && AI_ENDPOINT ? [aiWorkerPrivacy()] : []),
      p(b('Când salvezi progresul ca fișier.'), ' Fișierul se face numai la apăsare și rămâne pe dispozitiv. Conține data, progresul, greșelile și numele, doar dacă a fost scris. Ajunge la profesor numai dacă îl trimite cineva. Din acel moment, de păstrarea lui răspunde cel care l-a primit.'),
      p(b('Pe pagina profesorului'), ' fișierele elevilor sunt citite în browser. Nu se salvează și nu se trimit; dispar când pagina e închisă sau reîncărcată. Un rezumat printat rămâne în grija profesorului.'),
    ),
    section(
      'Cum ștergi datele',
      p('Apasă „șterge progresul”, jos pe orice pagină: dispar progresul, caietul de greșeli și desenul din atelier. Numele și sigla centrului se șterg de pe pagina profesorului.'),
      p('Din setările browserului poți șterge toate datele site-ului, inclusiv copia pentru folosirea fără internet. Fișierele salvate se șterg din dosarul în care au ajuns.'),
    ),
  );
}

export function aboutPage(): HTMLElement {
  return page(
    'Despre | Termeni și condiții',
    `„Matematică distractivă” (caietul de matematică) este aplicația lui ${AUTHOR}.`,
    section(
      'Cine a făcut ce',
      list(
        [b('Codul'), ` (aplicația, desenele, generatoarele de probleme și testele) a fost scris cu ajutorul unui asistent AI, la cererea și după indicațiile lui ${AUTHOR}.`],
        [b('Textele lecțiilor, explicațiile și problemele'), ` au fost scrise cu ajutorul unui asistent AI. Le-a revizuit ${AUTHOR}. `, b('Nu le-a verificat niciun profesor de matematică.')],
      ),
    ),
    section(
      'Ce este',
      p('Material de exercițiu pentru gimnaziu, clasele a VI-a și a VII-a: lecții de geometrie și algebră, desene pe care le tragi cu degetul, probleme cu numere noi, un caiet de greșeli și fișe pentru profesor.'),
    ),
    section(
      'Ce nu este',
      list(
        ['nu înlocuiește profesorul, ora de la școală sau manualul;'],
        ['nu este un produs oficial și nu are legătură cu Ministerul Educației sau cu organizatorii Evaluării Naționale. Problemele „ca la Evaluarea Națională” sunt scrise pentru aplicație;'],
        ['nu promite o anumită notă.'],
      ),
      p('Textele și problemele au fost scrise cu ajutorul AI și nu au fost verificate de un profesor. Pot avea greșeli. Dacă ceva nu se potrivește cu ce ai învățat la școală, întreabă profesorul. Aplicația este oferită așa cum este, fără garanție. Progresul se poate pierde dacă ștergi datele browserului sau schimbi dispozitivul fără să-l salvezi.'),
    ),
    section(
      'Licența',
      p(`© 2026 ${AUTHOR}. Toate drepturile rezervate.`),
      list(
        ['elevii și familiile lor pot folosi gratuit aplicația, pentru învățat;'],
        ['un profesor poate printa fișele și baremele pentru elevii lui de la școală;'],
        ['firmele și centrele de meditații o pot folosi în activitatea lor numai cu acordul scris al autorului;'],
        ['copierea, modificarea, publicarea în altă parte și vânzarea aplicației, a codului sau a textelor cer același acord.'],
      ),
      p('„Folosire în activitate” înseamnă și folosirea la ore sau proiectarea în fața elevilor.'),
    ),
    section(
      'Fonturi și programe folosite',
      p('Textele, desenele și iconițele au fost făcute pentru aplicație. Fonturile Literata, Caveat și JetBrains Mono au licența SIL Open Font License 1.1. Codul publicat este construit cu Vite (licență MIT). Aceste componente își păstrează licențele lor.'),
      h('details', { class: 'licenses' }, h('summary', {}, 'Textele complete ale licențelor'), h('pre', {}, licenses)),
    ),
  );
}
