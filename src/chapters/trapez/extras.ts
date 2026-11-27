// Adăugirile lecțiilor de la trapez: termeni apăsabili, „de ce?” la pași, legături, desen apăsabil și scene reale.
// Stau separat de lecții, ca textele să se citească și să se corecteze dintr-un singur loc.
// „Linia mijlocie” e lecția model și are toate acestea în fișierul ei.
import type { LessonDef, LessonLink, LifeScene } from '../../core/types';
import { markTerms, type TermMark } from '../../core/mark-terms';
import type { Overlay } from './figure';
import { setFigureExtras } from './figure';
import { hitSeg } from './explain-figure';
import { pt } from '../../core/geometry';
import { cmv, num } from '../../core/format';
import { scenes } from './scenes/trap-scenes';

interface Extra {
  terms?: TermMark[];
  proofWhy?: string[];
  exampleWhy?: string[];
  needs?: LessonLink[];
  next?: LessonLink[];
  /** Ținte apăsabile în plus pe desenul lecției. */
  figure?: () => Overlay[];
  scene?: LifeScene;
}

const at = (lesson: string, why: string, chapter = 'trapez'): LessonLink => ({ chapter, lesson, why: `: ${why}` });

/** Laturile trapezului, apăsabile pe orice desen de lecție: ce sunt și cât au acum. */
export const sideHits = (): Overlay[] => [
  hitSeg((m) => [m.v.A, m.v.B], 'baza mare AB', (m) => ({
    title: 'baza mare, AB',
    live: `Acum: B = ${cmv(m.B)}`,
    short: 'Cea mai lungă dintre laturile paralele.',
  }), 'B'),
  hitSeg((m) => [m.v.D, m.v.C], 'baza mică CD', (m) => ({
    title: 'baza mică, CD',
    live: `Acum: b = ${cmv(m.b)}`,
    short: 'Cea mai scurtă dintre laturile paralele.',
  }), 'b'),
  hitSeg((m) => [m.v.A, m.v.D], 'latura neparalelă AD', (m) => ({
    title: 'latura neparalelă, AD',
    live: `Acum: AD = ${cmv(m.AD)}`,
    short: 'Una dintre cele două laturi care nu sunt baze.',
  })),
  hitSeg((m) => [m.v.B, m.v.C], 'latura neparalelă BC', (m) => ({
    title: 'latura neparalelă, BC',
    live: `Acum: BC = ${cmv(m.BC)}`,
    short: 'Cealaltă latură care nu e bază.',
  })),
];

const heightHit = () =>
  hitSeg((m) => [m.v.D, pt(m.v.D.x, m.v.A.y)], 'înălțimea din D', (m) => ({
    title: 'înălțimea, h',
    live: `Acum: h = ${cmv(m.h)}`,
    short: 'Perpendiculara dusă din D pe baza mare. Lungimea ei e distanța dintre baze.',
  }), 'h');

const diagHits = (): Overlay[] => [
  hitSeg((m) => [m.v.A, m.v.C], 'diagonala AC', (m) => ({
    title: 'diagonala AC',
    live: `Acum: AC = ${cmv(m.AC)}, iar BD = ${cmv(m.BD)}`,
    short: 'Segmentul care unește două vârfuri opuse, A și C.',
  })),
  hitSeg((m) => [m.v.B, m.v.D], 'diagonala BD', (m) => ({
    title: 'diagonala BD',
    live: `Acum: BD = ${cmv(m.BD)}, iar AC = ${cmv(m.AC)}`,
    short: 'Segmentul care unește celelalte două vârfuri opuse, B și D.',
  })),
];

export const EXTRAS: Record<string, Extra> = {
  'ce-este-trapezul': {
    terms: [
      ['trapez', 'trapez'],
      ['paralele', 'paralele'],
      ['baza mare', 'baza-mare'],
      ['baza mică', 'baza-mica'],
      ['laturile neparalele', 'latura-neparalela'],
      ['Înălțimea', 'inaltime-trapez'],
    ],
    next: [at('linia-mijlocie', 'prima proprietate care leagă cele două baze.'), at('aria-si-perimetrul', 'cum afli câtă suprafață ocupă un trapez.')],
    scene: scenes.galeata,
  },
  'segmentul-dintre-diagonale': {
    terms: [
      ['mijlocul', 'mijloc'],
      ['diagonale', 'diagonala'],
      ['trapez', 'trapez'],
      ['linia mijlocie', 'linia-mijlocie-trapez'],
    ],
    proofWhy: [
      'Notăm ce știm și ce căutăm. P și Q sunt mijloacele diagonalelor, iar necunoscuta e distanța dintre ele.',
      'M și P sunt mijloacele a două laturi din triunghiul ABD. Pentru astfel de segmente știm deja teorema liniei mijlocii în triunghi.',
      'Același raționament în alt triunghi, ACD. De data asta latura paralelă cu MQ e baza mică.',
      'Printr-un punct trece o singură dreaptă paralelă cu o dreaptă dată. De aceea M, Q și P sunt pe aceeași dreaptă.',
      'Q stă între M și P, deci PQ e ce rămâne din MP după ce scoți MQ.',
    ],
    exampleWhy: [
      'Calculăm întâi linia mijlocie: ne dă un reper cu care să verificăm rezultatul.',
      'Segmentul dintre mijloacele diagonalelor are formula lui: diferența bazelor împărțită la 2.',
      'PQ stă pe linia mijlocie, deci nu poate fi mai lung decât ea. Verificările rapide prind greșelile de semn.',
    ],
    needs: [at('linia-mijlocie', 'P și Q stau chiar pe linia mijlocie.'), at('linia-mijlocie-in-triunghi', 'demonstrația o folosește de două ori.', 'paralelogram')],
    next: [at('aria-si-perimetrul', 'acolo bazele apar din nou, adunate.')],
    figure: diagHits,
  },
  'aria-si-perimetrul': {
    terms: [
      ['Aria', 'arie'],
      ['linia mijlocie', 'linia-mijlocie-trapez'],
      ['înălțimea', 'inaltime-trapez'],
    ],
    proofWhy: [
      'Pentru dreptunghi știm deja aria. Dacă facem din trapez un dreptunghi cu aceeași suprafață, problema e rezolvată.',
      'Alegem mijloacele pentru că o rotație în jurul lor duce o latură neparalelă exact peste ea însăși, cap la cap.',
      'Rotația cu 180° nu schimbă nici forma, nici aria. Piesa mutată umple golul de sub baza mică.',
      'Procedeul e simetric: la fel ca în stânga, aria nu se pierde și nu se adaugă.',
      'Aria dreptunghiului e lungimea ori lățimea. Lungimea e linia mijlocie, adică media bazelor, iar lățimea e înălțimea.',
    ],
    exampleWhy: [
      'Avem aria și linia mijlocie. Formula care le leagă pe amândouă de înălțime e aria = Lm · h.',
      'Înlocuim literele cu valorile cunoscute. Rămâne o singură necunoscută, h.',
      'Operația inversă înmulțirii e împărțirea: h = aria : Lm.',
      'Linia mijlocie e jumătate din suma bazelor, deci suma e dublul ei. De aici scoatem baza care lipsește.',
      'Verificăm cu cealaltă formulă: dacă iese aceeași arie, calculele sunt bune.',
    ],
    needs: [at('linia-mijlocie', 'aria se scrie ca linia mijlocie ori înălțimea.'), at('dreptunghiul', 'aria trapezului se sprijină pe aria dreptunghiului.', 'dreptunghi-patrat')],
    next: [at('isoscel-proiectia', 'acolo afli înălțimea când nu e dată, apoi aria.'), at('trapezul-dreptunghic', 'aria se calculează cu latura perpendiculară drept înălțime.')],
    figure: () => [heightHit()],
    scene: scenes.acoperis,
  },
  'unghiurile-alaturate': {
    terms: [
      ['suplementare', 'unghiuri-suplementare'],
      ['latură neparalelă', 'latura-neparalela'],
    ],
    proofWhy: [
      'Alegem o latură neparalelă: capetele ei stau pe cele două baze paralele, deci ea le taie pe amândouă.',
      'Prelungind latura, o vedem ca pe o dreaptă care taie două paralele. Așa putem folosi regulile de la unghiuri.',
      'Unghiurile corespondente sunt egale când dreptele tăiate sunt paralele. Aici ele sunt bazele.',
      'Un unghi alungit are 180°. Cele două unghiuri alăturate pe aceeași dreaptă îl formează.',
      'Latura BC are aceeași situație: și ea taie cele două baze.',
    ],
    exampleWhy: [
      'Perechea lui ∢A e ∢D, pentru că sunt la capetele aceleiași laturi neparalele.',
      'Perechea lui ∢B e ∢C, pe latura BC. Nu amesteca perechile.',
      'Orice patrulater are suma unghiurilor 360°. E o verificare bună.',
    ],
    needs: [at('ce-este-trapezul', 'ce sunt laturile neparalele și bazele.')],
    next: [at('isoscel-unghiurile', 'de aici rezultă că și unghiurile de la baza mică sunt egale.'), at('trapezul-dreptunghic', 'un unghi drept obligă încă unul.')],
    scene: scenes.scara,
  },
  'isoscel-unghiurile': {
    terms: [
      ['isoscel', 'trapez-isoscel'],
      ['laturile neparalele', 'latura-neparalela'],
    ],
    proofWhy: [
      'Pornim de la definiție: singurul lucru în plus pe care îl știm e că laturile neparalele sunt egale.',
      'Înălțimile fac două triunghiuri dreptunghice, iar despre ele știm cazuri speciale de congruență.',
      'Cazul ipotenuză-catetă: ipotenuzele sunt laturile egale, iar catetele sunt înălțimile, egale între paralele.',
      'Răsturnarea peste axă arată că cele două triunghiuri se acoperă perfect.',
      'În triunghiuri congruente, unghiurile care se suprapun sunt egale.',
      'Fiecare unghi de sus e suplementul unui unghi de jos. Dacă cele de jos sunt egale, și suplementele lor sunt.',
    ],
    exampleWhy: [
      'Proprietatea se aplică doar pentru că enunțul spune că trapezul e isoscel.',
      '∢A și ∢D sunt pe aceeași latură neparalelă, deci au suma 180°.',
      'La trapezul isoscel, și unghiurile de la baza mică sunt egale.',
      'Suma tuturor unghiurilor trebuie să dea 360°.',
    ],
    needs: [at('unghiurile-alaturate', 'regula de 180° pe o latură neparalelă.'), at('triunghiul-dreptunghic', 'triunghiurile de pe margini sunt dreptunghice.', 'triunghi')],
    next: [at('isoscel-diagonalele', 'unghiurile egale dau și diagonale egale.'), at('isoscel-proiectia', 'aceleași triunghiuri dau și proiecțiile.')],
    scene: scenes.acoperisUnghiuri,
  },
  'isoscel-diagonalele': {
    terms: [
      ['isoscel', 'trapez-isoscel'],
      ['diagonalele', 'diagonala'],
    ],
    proofWhy: [
      'Ce avem de comparat sunt AC și BD, deci le punem în câte un triunghi.',
      'Alegem un triunghi care conține diagonala BD și o latură pe care o știm.',
      'Al doilea triunghi, cu diagonala AC, e ales ca să aibă aceeași bază, AB.',
      'Cazul latură-unghi-latură: AB comună, AD = BC și unghiurile dintre ele egale.',
      'Răsturnarea arată vizual că triunghiurile coincid, cu diagonalele cu tot.',
      'Laturile corespunzătoare ale triunghiurilor congruente sunt egale, iar diagonalele sunt astfel de laturi.',
    ],
    exampleWhy: [
      'Ne uităm ce laturi are triunghiul cerut și care dintre ele nu e dată.',
      'Folosim proprietatea trapezului isoscel ca să aflăm diagonala care lipsește din cealaltă.',
      'Perimetrul e suma celor trei laturi ale triunghiului.',
    ],
    needs: [at('isoscel-unghiurile', 'unghiurile de la baza mare sunt egale.'), at('laturile-si-unghiurile', 'acolo vezi cum se compară triunghiuri într-un patrulater.', 'paralelogram')],
    next: [at('isoscel-proiectia', 'diagonala și proiecția dau lungimi cu Pitagora.')],
    figure: diagHits,
    scene: scenes.sfori,
  },
  'isoscel-proiectia': {
    terms: [
      ['isoscel', 'trapez-isoscel'],
      ['perpendiculara', 'perpendiculara'],
      ['proiecția', 'proiectie'],
    ],
    proofWhy: [
      'Pornim de la definiție: AD = BC.',
      'Perpendiculara dă înălțimea și, pe bază, proiecția laturii.',
      'Aceeași construcție în dreapta, ca să putem compara cele două capete.',
      'Un patrulater cu patru unghiuri drepte e dreptunghi, iar în dreptunghi laturile opuse sunt egale.',
      'Triunghiurile de pe margini sunt congruente, deci și catetele AE și FB sunt egale.',
      'Baza mare e suma a trei bucăți așezate cap la cap. Cunoscând una, o izolăm pe cealaltă.',
    ],
    exampleWhy: [
      'Înălțimea nu e dată. Proiecția laturii e primul lucru pe care îl putem calcula din baze.',
      'Avem acum două laturi într-un triunghi dreptunghic: ipotenuza AD și cateta AE.',
      'Din pătratul înălțimii scoatem radicalul.',
      'Cu înălțimea aflată, aria vine direct din formulă.',
    ],
    needs: [at('teorema-lui-pitagora', 'ca să afli înălțimea din latură și proiecție.', 'triunghi'), at('isoscel-unghiurile', 'triunghiurile de pe margini sunt congruente.')],
    next: [at('trapezul-dreptunghic', 'acolo o singură proiecție ia toată diferența bazelor.')],
    figure: () => [
      heightHit(),
      hitSeg((m) => [m.v.A, pt(m.v.D.x, m.v.A.y)], 'proiecția AE', (m) => ({
        title: 'proiecția, AE',
        live: `Acum: AE = ${cmv(Math.abs(m.projA))} = (${num(m.B)} − ${num(m.b)}) : 2`,
        short: 'Umbra laturii AD pe baza mare, când lumina vine de sus. La trapezul isoscel e jumătate din diferența bazelor.',
      })),
    ],
    scene: scenes.umbra,
  },
  'trapezul-dreptunghic': {
    terms: [
      ['dreptunghic', 'trapez-dreptunghic'],
      ['perpendiculară', 'perpendiculara'],
      ['înălțimea', 'inaltime-trapez'],
    ],
    proofWhy: [
      'Un unghi drept la A înseamnă, prin definiție, că AD e perpendiculară pe AB.',
      'Unghiurile de la capetele unei laturi neparalele sunt suplementare. Cu 90° la A, restul până la 180° e tot 90°.',
      'Distanța dintre două paralele se măsoară pe o perpendiculară comună.',
      'Ducem a doua perpendiculară ca să obținem un dreptunghi și un triunghi dreptunghic, figuri pe care le știm.',
      'În triunghiul dreptunghic, ipotenuza BC se află din catete cu teorema lui Pitagora.',
    ],
    exampleWhy: [
      'Perpendiculara din C împarte figura în dreptunghi și triunghi, iar laturile dreptunghiului sunt egale două câte două.',
      'În triunghiul CFB știm ambele catete, deci aflăm ipotenuza cu Pitagora.',
      'Perimetrul e suma celor patru laturi.',
      'AD e perpendiculară pe baze, deci e chiar înălțimea din formula ariei.',
    ],
    needs: [at('unghiurile-alaturate', 'regula de 180° pe o latură neparalelă.'), at('teorema-lui-pitagora', 'ca să afli latura oblică.', 'triunghi')],
    next: [at('aria-si-perimetrul', 'ai deja înălțimea, restul e formula.')],
    figure: () => [
      hitSeg((m) => [m.v.D, m.v.A], 'latura perpendiculară AD', (m) => ({
        title: 'latura AD, cât înălțimea',
        live: `Acum: AD = h = ${cmv(m.h)}`,
        short: 'E perpendiculară pe ambele baze, deci lungimea ei e chiar înălțimea trapezului.',
      }), 'h'),
    ],
    scene: scenes.rampa,
  },
};

/** Pune adăugirile peste lecțiile capitolului. */
export function withExtras(lessons: LessonDef[]): LessonDef[] {
  return lessons.map((l) => {
    const x = EXTRAS[l.id];
    if (!x) return l;
    const out: LessonDef = { ...l };
    if (x.terms) out.statement = markTerms(l.statement, x.terms);
    if (x.needs || x.next) out.links = { needs: x.needs, next: x.next };
    if (x.scene) out.lifeScene = x.scene;
    if (x.exampleWhy && l.example) out.example = { ...l.example, why: x.exampleWhy };
    if (x.proofWhy && l.proof) {
      const proof = l.proof;
      out.proof = {
        ...proof,
        build(variant) {
          const built = proof.build(variant);
          return { scene: built.scene, steps: built.steps.map((s, i) => ({ ...s, why: x.proofWhy![i] })) };
        },
      };
    }
    if (l.explore) {
      const explore = l.explore;
      const figure = x.figure;
      out.explore = {
        ...explore,
        intro: `${explore.intro} Apasă pe o latură ca să afli ce e și cât are acum.`,
        mount(host) {
          // desenul se construiește sincron în mount; țintele lecției îi sunt date doar pe durata asta
          setFigureExtras([...sideHits(), ...(figure?.() ?? [])]);
          try {
            explore.mount(host);
          } finally {
            setFigureExtras([]);
          }
        },
      };
    }
    return out;
  });
}
