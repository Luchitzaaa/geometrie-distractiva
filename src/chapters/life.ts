// „Unde o vezi în jur”: câte o comparație din viața de zi cu zi pentru fiecare lecție.
// Stau toate aici, ca profesorul să le poată citi și schimba dintr-un singur loc.
import type { LessonDef } from '../core/types';

const LIFE: Record<string, Record<string, string>> = {
  trapez: {
    'ce-este-trapezul': `<p>Uită-te la o găleată din profil, la un abajur sau la acoperișul unei case: jos e mai lat, sus mai îngust, iar marginea de sus și cea de jos sunt paralele. Toate sunt trapeze.</p>`,
    'linia-mijlocie': `<p>Un raft cu trei poliței, mai lat jos și mai îngust sus. Polița din mijloc are exact media celor două: dacă jos are 80 cm și sus 40 cm, la mijloc are 60 cm.</p>`,
    'segmentul-dintre-diagonale': `<p>Segmentul acesta nu apare des în viața de zi cu zi. E mai degrabă o unealtă: te antrenează să folosești linia mijlocie în triunghi de două ori și te ajută la probleme unde afli o bază din linia mijlocie și din <i>PQ</i>.</p>`,
    'aria-si-perimetrul': `<p>Un strat de flori în formă de trapez: aria îți spune câte flori încap (sau cât pământ de flori cumperi), iar perimetrul îți spune câți metri de gard îți trebuie în jurul lui.</p>`,
    'unghiurile-alaturate': `<p>O scară sprijinită de un raft cu polițe paralele: cât de înclinată e scara față de o poliță, cu atât mai „deschisă” e față de cealaltă. Cele două unghiuri fac împreună mereu 180°.</p>`,
    'isoscel-unghiurile': `<p>Un acoperiș simetric, văzut din față: cele două pante sunt la fel de înclinate. Dacă una ar fi mai abruptă, acoperișul n-ar mai fi simetric.</p>`,
    'isoscel-diagonalele': `<p>La o masă în formă de trapez isoscel, cele două sfori întinse în cruce, de la un colț la cel opus, ies exact la fel de lungi. Asta e un mod rapid de a verifica dacă masa e simetrică.</p>`,
    'isoscel-proiectia': `<p>Proiecția unei laturi pe bază e <b>umbra</b> ei atunci când soarele e chiar deasupra. Latura oblică e „bățul”, înălțimea e cât de sus ajunge, iar proiecția e umbra de pe jos. Cele trei formează un triunghi dreptunghic.</p>`,
    'trapezul-dreptunghic': `<p>O rampă pentru biciclete lipită de un perete: peretele e vertical (unghi drept cu podeaua), iar rampa e latura oblică. Profilul rampei împreună cu peretele formează un trapez dreptunghic.</p>`,
  },
  triunghi: {
    'ce-este-triunghiul': `<p>Triunghiul e figura care nu se deformează: de aceea îl vezi la stâlpii de înaltă tensiune, la macarale și la poduri. Un dreptunghi din bețe se strâmbă ușor, unul cu o diagonală (adică din două triunghiuri) rămâne fix.</p>`,
    'suma-unghiurilor': `<p>Rupe cele trei colțuri ale unui triunghi de hârtie și pune-le unul lângă altul, cu vârfurile în același punct. Vor forma o linie dreaptă, adică 180°.</p>`,
    'triunghiul-isoscel': `<p>Un leagăn sau un umeraș de haine: din punctul de sus pornesc două brațe egale. Pentru că brațele sunt egale, unghiurile de jos ies egale și umerașul stă drept.</p>`,
    'triunghiul-dreptunghic': `<p>O scară sprijinită de perete formează cu peretele și podeaua un triunghi dreptunghic. Mijlocul scării e mereu la aceeași distanță de colțul camerei ca și capetele scării față de mijloc.</p>`,
    'teorema-lui-pitagora': `<p>Diagonala unui ecran de televizor: un ecran de 80 cm lățime și 60 cm înălțime are diagonala de 100 cm. Tot așa verifică meseriașii dacă un colț e drept: măsoară 3 pe o latură, 4 pe cealaltă și se uită să iasă 5 pe diagonală.</p>`,
    'aria-triunghiului': `<p>O velă de barcă sau o felie de pizza tăiată drept: câtă pânză îți trebuie e baza ori înălțimea, împărțit la 2. E exact jumătate din dreptunghiul în care încape.</p>`,
  },
  paralelogram: {
    'centrul-de-greutate': '<p>Un triunghi de carton, la fel de gros peste tot, stă în echilibru pe un vârf de creion pus sub centrul de greutate.</p>',
    'ce-este-paralelogramul': `<p>Împinge lateral o cutie de chibrituri sau o carte de pe raft: dreptunghiul se „culcă”, dar marginile opuse rămân paralele. Așa obții un paralelogram. Îl vezi și la grilajul unui gard sau la treptele unei scări rulante, văzute din lateral.</p>`,
    'laturile-si-unghiurile': `<p>O lampă de birou cu braț articulat sau un mecanism de foarfecă: barele opuse sunt la fel de lungi, așa că oricum ai mișca brațul, figura rămâne paralelogram.</p>`,
    'diagonalele-paralelogramului': `<p>La o poartă dreptunghiulară întărită cu două diagonale de lemn prinse cu un șurub, șurubul stă la mijlocul fiecărei diagonale.</p>`,
    'linia-mijlocie-in-triunghi': `<p>Un acoperiș în formă de triunghi cu o grindă pusă la jumătatea înălțimii: grinda e paralelă cu podeaua și are exact jumătate din lățimea casei.</p>`,
    'aria-paralelogramului': `<p>O parcare cu locuri trase oblic: fiecare loc e un paralelogram. Spațiul pe care îl ocupă e cât al unui dreptunghi cu aceeași lățime și aceeași adâncime, pentru că triunghiul tăiat dintr-o parte se mută în cealaltă.</p>`,
  },
  'dreptunghi-patrat': {
    'ce-sunt-dreptunghiul-si-patratul': `<p>Ușile, foile de caiet, ecranele și cărămizile sunt dreptunghiuri. Pătrățelele din caiet, plăcile de faianță și tabla de șah sunt pătrate.</p>`,
    dreptunghiul: `<p>Când montează o ramă sau toarnă fundația unei case, meseriașii măsoară cele două diagonale. Dacă ies egale, colțurile sunt drepte.</p>`,
    patratul: `<p>Pliază o batistă pătrată pe diagonală: cele două jumătăți se suprapun exact, iar pliul taie colțul în două unghiuri de 45°.</p>`,
  },
  romb: {
    'ce-este-rombul': `<p>Romburile apar pe zmeie, pe gardurile din plasă de sârmă și pe semnul de „drum cu prioritate”.</p>`,
    'diagonalele-rombului': `<p>Un zmeu are două bețe prinse în cruce. La zmeul în formă de romb, bețele stau perpendicular și fiecare taie celălalt băț exact în două.</p>`,
    'aria-rombului': `<p>Câtă hârtie îți trebuie pentru un zmeu în formă de romb? Jumătate din dreptunghiul format de cele două bețe: d₁ · d₂ : 2.</p>`,
  },
  date: {
    'produsul-cartezian': '<p>La o cantină cu 3 feluri întâi și 4 feluri doi poți alcătui 3 · 4 = 12 meniuri diferite.</p>',
    'sistemul-de-axe': '<p>Latitudinea și longitudinea de pe hartă lucrează ca două coordonate: împreună spun exact un loc. E un model simplificat, pentru că Pământul nu e plat.</p>',
    'distanta-dintre-puncte': '<p>Într-un joc pe calculator, distanța dintre personaj și o monedă se află din coordonatele lor, cu aceeași formulă.</p>',
    'tabele-si-grafice': '<p>Aplicația de vreme arată temperatura pe ore ca grafic: vezi dintr-o privire când e cel mai cald.</p>',
    'poligonul-frecventelor': '<p>După o lucrare, profesorul numără câți elevi au luat fiecare notă și vede unde s-au adunat cele mai multe.</p>',
  },
  asemanare: {
    'segmente-proportionale': '<p>Pe o hartă la scara 1 : 100 000, un centimetru înseamnă un kilometru. Toate distanțele sunt micșorate în același raport.</p>',
    'teorema-lui-thales': '<p>Cu liniile paralele și egal depărtate ale caietului poți împărți un băț în părți egale, fără riglă.</p>',
    'reciproca-lui-thales': '<p>Ca să prinzi drept o poliță sub o scară, poți măsura cât cobori pe perete și cât pe scară: rapoartele trebuie să fie egale.</p>',
    'teorema-fundamentala': '<p>Înălțimea unui copac se poate afla din umbra lui și umbra unui băț, măsurate în același moment.</p>',
    'criterii-de-asemanare': '<p>Un plan de casă și casa au aceleași unghiuri și lungimi în același raport.</p>',
  },
  'relatii-metrice': {
    'teorema-inaltimii': '<p>Într-un pod de casă cu pantele în unghi drept, înălțimea stâlpului de sub vârf se calculează din cele două bucăți în care el împarte grinda de jos.</p>',
    'teorema-catetei': '<p>Teorema catetei nu prea apare direct în viața de zi cu zi. E o unealtă de calcul: din ea iese teorema lui Pitagora, pe care o folosești mult mai des.</p>',
    'pitagora-si-reciproca': '<p>Zidarii verifică un colț drept cu o sfoară împărțită în 3, 4 și 5 unități.</p>',
    'functii-trigonometrice': '<p>Panta unei rampe pentru cărucioare se descrie prin raportul dintre cât urcă și cât înaintează.</p>',
    'rezolvarea-triunghiului': '<p>Un topograf măsoară o distanță pe sol și un unghi, apoi calculează înălțimea unei clădiri fără să urce pe ea. E un model simplificat: terenul se consideră drept.</p>',
    'figuri-regulate': '<p>Plăcile hexagonale și piulițele au dimensiuni care se calculează cu apotema hexagonului regulat.</p>',
  },
  ecuatii: {
    'egalitati-echivalente': '<p>O balanță de bucătărie cu două talere rămâne în echilibru dacă pui sau iei aceeași greutate de pe amândouă.</p>',
    'ecuatia-de-gradul-intai': '<p>Când compari două abonamente, rezolvi o ecuație ca să afli de la câte ore sau gigaocteți merită să-l alegi pe unul dintre ele.</p>',
    'sisteme-substitutie': '<p>Știi cât ai plătit pentru doi covrigi și un suc și cât costă sucul față de covrig. Înlocuiești prețul sucului și rămâne o singură necunoscută.</p>',
    'sisteme-reducere': '<p>Ai două bonuri de la același magazin, cu aceleași produse în cantități diferite. Scăzând un bon din altul, un produs poate dispărea din calcul.</p>',
    'probleme-cu-ecuatii': '<p>La problemele cu bani, bilete sau vârste, scrii relațiile dintre numere ca ecuații și afli ce lipsește.</p>',
  },
  'numere-reale': {
    'radical-din-patrat-perfect': '<p>Pui gresie într-o cameră pătrată și ai numărat 144 de plăci. Pe o latură sunt √144 = 12 plăci.</p>',
    'numere-irationale': '<p>Un calculator îți arată √2 = 1,414213562, dar și el rotunjește. Când măsori în metri, o aproximare cu două zecimale înseamnă o precizie de un centimetru.</p>',
    'compararea-numerelor': '<p>Care e mai lung: diagonala unei foi pătrate cu latura 3, adică √18, sau un băț de 4? Compari 18 cu 16, fără să măsori.</p>',
    'modulul': '<p>Diferența de temperatură dintre −3 grade și 5 grade este |−3 − 5| = 8 grade. Nu contează în ce ordine scazi.</p>',
    'operatii-numere-reale': '<p>Operațiile cu radicali îți trebuie mai ales când aduni lungimi ieșite din teorema lui Pitagora, de exemplu diagonalele a două pătrate.</p>',
    'rationalizarea': '<p>Raționalizarea e o regulă de scriere și nu apare direct în viața de zi cu zi. Te ajută să compari și să aduni fracții cu radicali, pentru că numitorii devin numere naturale.</p>',
    'mediile': '<p>Mediile ponderate apar la note, când o lucrare contează mai mult decât alta.</p>',
    'ecuatia-x-patrat': '<p>Vrei un strat pătrat de 20 de metri pătrați. Latura rezolvă x² = 20, iar în practică păstrezi doar soluția pozitivă, pentru că o lungime nu e negativă.</p>',
    'scoaterea-factorilor': '<p>Latura unei grădini pătrate de 50 m² este √50 m. Scrisă ca 5√2 m, vezi dintr-o privire că e de 5 ori latura unei grădini de 2 m².</p>',
  },
  cerc: {
    'elementele-cercului': `<p>Roata de bicicletă: butucul e centrul, spițele sunt raze, iar o bară dusă prin butuc de la o margine la alta e un diametru. Acele unui ceas formează unghiuri la centru.</p>`,
    'unghiul-inscris': `<p>Într-o sală de teatru rotundă, toți spectatorii de pe același arc văd scena sub același unghi. Cei din centru o văd sub un unghi de două ori mai mare.</p>`,
    coardele: `<p>Tai o pizza cu o linie dreaptă care nu trece prin centru: tăietura e o coardă. Linia dusă din centru perpendicular pe tăietură o împarte exact în două.</p>`,
    'tangenta-la-cerc': `<p>O roată care merge pe asfalt: drumul e tangent la roată, iar spița care atinge drumul stă perpendicular pe el. Tot așa, o minge de pe masă atinge masa într-un singur punct, chiar sub centrul ei.</p>`,
    'poligoane-regulate': `<p>Celulele unui fagure de miere sunt hexagoane regulate, iar piulițele au formă de hexagon. Semnul STOP e un octogon regulat. Cu celule hexagonale, albinele acoperă fagurele fără goluri și consumă puțină ceară.</p>`,
    'lungimea-si-aria-cercului': `<p>O roată cu raza de 30 cm înaintează la fiecare tură cu lungimea cercului, adică 2 · π · 30 ≈ 188 cm. Aria discului îți spune cât aluat întinzi pentru o pizza rotundă.</p>`,
  },
};

/** Pune comparațiile din viața reală la lecțiile unui capitol. */
export function withLife(chapterId: string, lessons: LessonDef[]): LessonDef[] {
  const m = LIFE[chapterId] ?? {};
  return lessons.map((l) => (m[l.id] && !l.life ? { ...l, life: m[l.id] } : l));
}

export const LIFE_TEXTS = LIFE;
