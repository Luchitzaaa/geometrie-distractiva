// „Unde o vezi în jur”: câte o comparație din viața de zi cu zi pentru fiecare lecție.
// Stau toate aici, ca profesorul să le poată citi și schimba dintr-un singur loc.
import type { LessonDef } from '../core/types';

const LIFE: Record<string, Record<string, string>> = {
  trapez: {
    'ce-este-trapezul': `<p>O găleată sau un abajur văzute din profil au formă de trapez. Marginea de sus e paralelă cu cea de jos, iar lateralele sunt înclinate. La un acoperiș cu patru pante, unele dintre ele sunt tot trapeze.</p>`,
    'linia-mijlocie': `<p>Ai o etajeră mai lată jos decât sus, cu lateralele înclinate, fără curburi. Polița de jos are 80 cm, iar cea de sus 40 cm. A treia poliță stă exact la jumătatea înălțimii. Atunci ea trebuie să aibă (80 + 40) : 2 = 60 cm.</p>`,
    'segmentul-dintre-diagonale': `<p>Un blat de masă în formă de trapez are bazele de 80 cm și 50 cm. Segmentul dintre mijloacele diagonalelor are (80 − 50) : 2 = 15 cm. Linia mijlocie are (80 + 50) : 2 = 65 cm, iar segmentul se află pe ea.</p>`,
    'aria-si-perimetrul': `<p>O pantă de acoperiș are formă de trapez. Streașina (jos) are 8 m, coama (sus) 5 m, iar distanța dintre ele, măsurată pe pantă, 4 m. Aria este (8 + 5) · 4 : 2 = 26 m². Atâta tablă trebuie pentru pantă, fără pierderile de la tăiat.</p>`,
    'unghiurile-alaturate': `<p>O scândură e sprijinită oblic între două polițe paralele. Dacă face 70° cu polița de jos, de aceeași parte face 180° − 70° = 110° cu polița de sus.</p>`,
    'isoscel-unghiurile': `<p>Fața unui acoperiș simetric cu vârful retezat: cele două margini înclinate au aceeași lungime, deci fac același unghi cu streașina. Dacă una ar fi mai abruptă, lungimile n-ar mai fi egale.</p>`,
    'isoscel-diagonalele': `<p>Ai tăiat un blat în formă de trapez și vrei să vezi dacă e simetric. Măsori cele două diagonale: la un trapez, ele ies egale doar dacă laturile neparalele sunt egale.</p>`,
    'isoscel-proiectia': `<p>Un cort văzut din față are acoperișul plat. Jos are 3 m lățime, sus 1,6 m, iar pereții înclinați sunt la fel de lungi. Fiecare perete „iese” în lateral cu (3 − 1,6) : 2 = 0,7 m față de acoperiș.</p>`,
    'trapezul-dreptunghic': `<p>O rampă de skate lipită de un perete, cu o platformă dreaptă sus. Din profil vezi podeaua și platforma paralelă cu ea. Peretele face unghi drept cu amândouă, iar pe partea înclinată cobori.</p>`,
  },
  triunghi: {
    'ce-este-triunghiul': `<p>Triunghiul e figura care nu se deformează. De aceea îl vezi la stâlpii de înaltă tensiune, la macarale și la poduri. Un dreptunghi din bețe se strâmbă ușor. Dacă îi pui o diagonală, devine două triunghiuri și rămâne fix.</p>`,
    'suma-unghiurilor': `<p>Rupe cele trei colțuri ale unui triunghi de hârtie și pune-le unul lângă altul, cu vârfurile în același punct. Vor forma o linie dreaptă, adică 180°.</p>`,
    'triunghiul-isoscel': `<p>Un umeraș de haine: din punctul de sus pornesc două brațe egale. Pentru că brațele sunt egale, unghiurile de jos ies egale și umerașul e simetric.</p>`,
    'triunghiul-dreptunghic': `<p>O scară sprijinită de perete formează cu peretele și podeaua un triunghi dreptunghic. Mijlocul scării e la aceeași distanță de colțul camerei și de cele două capete ale scării.</p>`,
    'teorema-lui-pitagora': `<p>Diagonala unui ecran de televizor: un ecran de 80 cm lățime și 60 cm înălțime are diagonala de 100 cm. Tot așa verifică meseriașii dacă un colț e drept. Măsoară 30 cm pe o latură și 40 cm pe cealaltă, apoi verifică dacă între capete ies 50 cm.</p>`,
    'aria-triunghiului': `<p>O velă în formă de triunghi are baza de 3 m și înălțimea de 5 m. Ea are 3 · 5 : 2 = 7,5 m² de pânză. Asta e jumătate din dreptunghiul cu aceeași bază și înălțime.</p>`,
  },
  paralelogram: {
    'centrul-de-greutate': '<p>Un triunghi de carton, la fel de gros peste tot, stă în echilibru pe un vârf de creion. Vârful stă sub centrul de greutate.</p>',
    'ce-este-paralelogramul': `<p>Ia manșonul unei cutii de chibrituri și apasă-l ușor din lateral. Dreptunghiul de la capăt se „culcă”, dar marginile opuse rămân paralele. Așa obții un paralelogram. Îl vezi și la balustrada unei scări: doi stâlpi verticali și două bare oblice, paralele.</p>`,
    'laturile-si-unghiurile': `<p>O lampă de birou cu braț articulat sau un mecanism de foarfecă. Barele opuse sunt la fel de lungi, așa că oricum ai mișca brațul, figura rămâne paralelogram.</p>`,
    'diagonalele-paralelogramului': `<p>O poartă dreptunghiulară e întărită cu două diagonale de lemn puse în X. Ele sunt prinse cu un șurub în mijloc, care stă la mijlocul fiecărei diagonale.</p>`,
    'linia-mijlocie-in-triunghi': `<p>Un acoperiș în formă de triunghi are o grindă care unește mijloacele celor două pante. Grinda e paralelă cu podeaua și are jumătate din lățimea casei. La o casă lată de 8 m, grinda are 8 : 2 = 4 m.</p>`,
    'aria-paralelogramului': `<p>O parcare cu locuri trase oblic: fiecare loc e un paralelogram. Spațiul pe care îl ocupă e cât al unui dreptunghi cu aceeași lățime și aceeași adâncime. Asta se întâmplă pentru că triunghiul tăiat dintr-o parte se mută în cealaltă. Un loc lat de 2,5 m și adânc de 5 m are 2,5 · 5 = 12,5 m².</p>`,
  },
  'dreptunghi-patrat': {
    'ce-sunt-dreptunghiul-si-patratul': `<p>Ușile, foile de caiet, ecranele și cărămizile sunt dreptunghiuri. Pătrățelele din caiet, plăcile de faianță și tabla de șah sunt pătrate.</p>`,
    dreptunghiul: `<p>Cine montează o ramă verifică întâi că marginile opuse sunt egale, apoi măsoară cele două diagonale. Dacă și ele ies egale, colțurile sunt drepte. O ramă dreaptă de 60 cm pe 80 cm are diagonala de 100 cm. Asta pentru că 60² + 80² = 100².</p>`,
    patratul: `<p>Pliază o batistă pătrată pe diagonală. Cele două jumătăți se suprapun exact, iar pliul taie colțul în două unghiuri de 45°. Printr-un teren pătrat cu latura de 10 m, drumul pe diagonală are 10√2 ≈ 14,14 m. Pe două margini ar avea 10 + 10 = 20 m.</p>`,
  },
  romb: {
    'ce-este-rombul': `<p>Romburile apar pe unele zmeie și pe gardurile din plasă de sârmă, unde ochiurile plasei sunt romburi. Semnul de „drum cu prioritate” e un pătrat pus pe colț, adică un romb cu unghiuri drepte.</p>`,
    'diagonalele-rombului': `<p>Un zmeu are două bețe prinse în cruce. La zmeul în formă de romb, bețele stau perpendicular și fiecare îl taie pe celălalt exact la mijloc. Cu bețe de 80 cm și 60 cm, jumătățile lor sunt de 40 cm și 30 cm. O latură are 50 cm, pentru că 30² + 40² = 50². Sfoara din jur are 4 · 50 = 200 cm.</p>`,
    'aria-rombului': `<p>Câtă hârtie îți trebuie pentru un zmeu în formă de romb? Jumătate din dreptunghiul care are laturile cât cele două bețe: d₁ · d₂ : 2. Pentru bețe de 80 cm și 60 cm îți trebuie 80 · 60 : 2 = 2400 cm² de hârtie.</p>`,
  },
  date: {
    'produsul-cartezian': '<p>La o cantină cu 3 feluri întâi și 4 feluri doi poți alcătui 3 · 4 = 12 meniuri diferite.</p>',
    'sistemul-de-axe': '<p>Latitudinea și longitudinea de pe hartă funcționează ca două coordonate: împreună spun exact un loc. E un model simplificat, pentru că Pământul nu e plat.</p>',
    'distanta-dintre-puncte': '<p>Într-un joc pe calculator, distanța dintre personaj și o monedă se află din coordonatele lor, cu aceeași formulă.</p>',
    'tabele-si-grafice': '<p>Aplicația de vreme arată temperatura pe ore ca grafic: vezi dintr-o privire când e cel mai cald.</p>',
    'poligonul-frecventelor': '<p>După o lucrare, profesorul numără câți elevi au luat fiecare notă și vede la ce note sunt cei mai mulți elevi.</p>',
  },
  asemanare: {
    'segmente-proportionale': `<p>Pe o hartă la scara 1 : 100 000, un centimetru înseamnă un kilometru. Un drum de 3,5 cm pe hartă are 3,5 km: toate distanțele sunt micșorate în același raport.</p>`,
    'teorema-lui-thales': `<p>Cu liniile paralele și egal depărtate ale caietului poți împărți un bețișor în părți egale, fără riglă. Așază-l oblic, cu capetele pe două linii aflate la cinci spații distanță, și însemnează unde taie liniile. Obții cinci părți egale.</p>`,
    'reciproca-lui-thales': `<p>Vrei o poliță paralelă cu podeaua între un perete și o scară sprijinită de el. Măsori de sus, pe perete și pe scară, iar rapoartele trebuie să fie egale. De la vârful scării până la podea sunt 200 cm pe perete și 300 cm pe scară. Celor 80 cm de pe perete le corespund 80 · 300 : 200 = 120 cm pe scară.</p>`,
    'teorema-fundamentala': `<p>Înălțimea unui turn se poate afla din umbra lui și din umbra unui băț, măsurate în același moment. Un băț de 2 m are umbra de 3 m, iar turnul are umbra de 24 m. Atunci turnul are 24 : 3 · 2 = 16 m.</p>`,
    'aproximarea-distantelor': `<p>Un pompier vrea să afle cât de înaltă e o clădire, fără să urce pe ea. Un băț de 2 m are umbra de 0,8 m, iar clădirea are umbra de 10 m. Clădirea are aproximativ 10 : 0,8 · 2 = 25 m.</p>`,
    'raportul-ariilor': `<p>Pe un plan la scara 1 : 50, o terasă în formă de triunghi are aria de 12 cm². Lungimile reale sunt de 50 de ori mai mari, iar aria de 50² ori. Deci 12 · 2500 = 30000 cm², adică 3 m².</p>`,
    'criterii-de-asemanare': `<p>Un plan de casă și casa au aceleași unghiuri și lungimi în același raport. La scara 1 : 50, un perete desenat de 6 cm are în realitate 6 · 50 = 300 cm.</p>`,
  },
  'relatii-metrice': {
    'teorema-inaltimii': '<p>Într-un pod de casă cu pantele în unghi drept, înălțimea stâlpului de sub vârf se calculează din cele două bucăți în care el împarte grinda de jos. Dacă bucățile au 2 m și 8 m, stâlpul are 4 m, pentru că 2 · 8 = 16 = 4².</p>',
    'teorema-catetei': '<p>Teorema catetei e mai ales o unealtă de calcul. Dacă aduni AB² = BD · BC cu AC² = DC · BC, obții AB² + AC² = BC · (BD + DC) = BC², adică teorema lui Pitagora, pe care o folosești mult mai des.</p>',
    'pitagora-si-reciproca': '<p>Zidarii verifică un colț drept cu o sfoară împărțită în 3, 4 și 5 unități, pentru că 3² + 4² = 5².</p>',
    'functii-trigonometrice': '<p>Panta unei rampe pentru cărucioare se descrie prin raportul dintre cât urcă și cât înaintează, adică prin tangenta unghiului rampei. O rampă care urcă 0,5 m în timp ce înaintează 5 m are panta 0,5 : 5 = 0,1.</p>',
    'rezolvarea-triunghiului': '<p>Un topograf măsoară o distanță pe sol și un unghi, apoi calculează înălțimea unei clădiri fără să urce pe ea. E un model simplificat: terenul e drept, iar unghiul se măsoară de la nivelul solului. De pildă, dacă topograful vede vârful clădirii sub un unghi de 45° de la 20 m depărtare, clădirea are 20 · tg 45° = 20 · 1 = 20 m.</p>',
    'figuri-regulate': '<p>Plăcile hexagonale și piulițele au dimensiuni care se calculează cu apotema hexagonului regulat, adică distanța de la centru la mijlocul unei laturi. La o placă cu latura de 10 cm, distanța dintre două laturi opuse este 2 · 5√3 = 10√3 cm, cam 17,3 cm.</p>',
  },
  ecuatii: {
    'egalitati-echivalente': '<p>O balanță de bucătărie cu două talere rămâne în echilibru dacă pui sau iei aceeași greutate de pe amândouă.</p>',
    'ecuatia-de-gradul-intai': '<p>Când compari două abonamente, rezolvi o ecuație ca să afli de la câte ore sau gigaocteți merită să-l alegi pe unul dintre ele.</p>',
    'sisteme-substitutie': '<p>Știi cât ai plătit pentru doi covrigi și un suc și cât costă sucul față de covrig. Înlocuiești prețul sucului și rămâne o singură necunoscută.</p>',
    'sisteme-reducere': '<p>Ai două bonuri de la același magazin, cu aceleași produse în cantități diferite. Dacă un produs apare în aceeași cantitate pe ambele bonuri, scăzându-le el dispare din calcul.</p>',
    'probleme-cu-ecuatii': '<p>La problemele cu bani, bilete sau vârste, scrii relațiile dintre numere ca ecuații și afli ce lipsește.</p>',
  },
  'numere-reale': {
    'radical-din-patrat-perfect': '<p>Pui gresie într-o cameră pătrată și ai numărat 144 de plăci. Pe o latură sunt √144 = 12 plăci.</p>',
    'numere-irationale': '<p>Un calculator îți arată √2 = 1,414213562, dar și el rotunjește. Când măsori în metri, o aproximare cu două zecimale înseamnă o precizie de un centimetru.</p>',
    'compararea-numerelor': '<p>Care e mai lung: diagonala unei foi pătrate cu latura de 3 dm, adică √18 dm, sau un băț de 4 dm? Compari 18 cu 16, fără să măsori.</p>',
    'modulul': '<p>Diferența de temperatură dintre −3 grade și 5 grade este |−3 − 5| = 8 grade. Nu contează în ce ordine scazi.</p>',
    'operatii-numere-reale': '<p>Operațiile cu radicali îți trebuie mai ales când aduni lungimi ieșite din teorema lui Pitagora, de exemplu diagonalele a două pătrate.</p>',
    'rationalizarea': '<p>Raționalizarea e o regulă de scriere. Te ajută să compari și să aduni fracții cu radicali, pentru că numitorii devin numere naturale.</p>',
    'mediile': '<p>Mediile ponderate apar la note, când o lucrare contează mai mult decât alta.</p>',
    'ecuatia-x-patrat': '<p>Vrei un strat pătrat de 20 de metri pătrați. Latura x se află din x² = 20. În practică păstrezi doar soluția pozitivă, pentru că o lungime nu e negativă.</p>',
    'scoaterea-factorilor': '<p>Latura unei grădini pătrate de 50 m² este √50 m. Scrisă ca 5√2 m, vezi dintr-o privire că e de 5 ori latura unei grădini de 2 m².</p>',
  },
  cerc: {
    'elementele-cercului': `<p>Roata de bicicletă: butucul e centrul, spițele sunt raze. O bară dusă prin butuc de la o margine la alta e un diametru. O roată are 12 spițe așezate la distanțe egale. Între două spițe vecine e un unghi de 360° : 12 = 30°.</p>`,
    'unghiul-inscris': `<p>Imaginează-ți un cerc care trece prin cei doi stâlpi ai unei porți. Din orice punct al arcului mare vezi poarta sub același unghi. Din centrul cercului ai vedea-o sub un unghi dublu. Dacă din centru ar fi 60°, de pe arc ar fi 60° : 2 = 30°.</p>`,
    coardele: `<p>Tai o pizza cu o linie dreaptă care nu trece prin centru: tăietura e o coardă. Linia dusă din centru perpendicular pe tăietură o împarte exact în două. Într-o pizza cu raza de 15 cm, o tăietură de 24 cm trece la 9 cm de centru. Asta pentru că 12² + 9² = 15².</p>`,
    'coarde-egale-paralele': `<p>O fereastră rotundă cu raza de 50 cm are două stinghii orizontale. Ele sunt la 30 cm deasupra și la 30 cm dedesubtul centrului. Fiind la aceeași distanță, au aceeași lungime: 80 cm, pentru că 40² + 30² = 50². Și bucățile de ramă dintre capetele stinghiilor, cea din stânga și cea din dreapta, au aceeași lungime.</p>`,
    'tangenta-la-cerc': `<p>O roată care merge pe asfalt: drumul e tangent la roată. Raza dusă în punctul de atingere e perpendiculară pe drum. Tot așa, o minge de pe masă atinge masa într-un singur punct, chiar sub centrul ei.</p>`,
    'poligoane-regulate': `<p>Celulele unui fagure de miere sunt hexagoane, iar multe piulițe au formă de hexagon. Semnul STOP e un octogon regulat. Hexagoanele regulate acoperă un plan fără goluri, pentru că în fiecare colț se întâlnesc trei: 3 · 120° = 360°.</p>`,
    'lungimea-si-aria-cercului': `<p>O roată cu raza de 30 cm înaintează la fiecare tură cu lungimea cercului. Aceasta e 2 · π · 30 ≈ 188,5 cm. Aria discului îți spune cât aluat întinzi. O pizza cu raza de 16 cm are π · 16² ≈ 804 cm². E de patru ori cât una cu raza de 8 cm.</p>`,
  },
};

/** Pune comparațiile din viața reală la lecțiile unui capitol. */
export function withLife(chapterId: string, lessons: LessonDef[]): LessonDef[] {
  const m = LIFE[chapterId] ?? {};
  return lessons.map((l) => (m[l.id] && !l.life ? { ...l, life: m[l.id] } : l));
}

export const LIFE_TEXTS = LIFE;
