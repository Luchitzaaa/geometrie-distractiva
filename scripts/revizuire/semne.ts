// Ce nu este sigur în conținut. Cheia e „capitol”, „capitol/lecție” sau „capitol#dictionar”.
// `text` e un fragment care trebuie să apară exact în document (altfel `npm run revizuire` se oprește),
// iar `de` spune de ce e marcat. Când un loc se lămurește sau se corectează, semnul lui se șterge.

export interface Semn {
  text?: string;
  de: string;
}

export const SEMNE: Record<string, Semn[]> = {
  // ——— Triunghiul ———
  'triunghi/ce-este-triunghiul': [
    { text: 'oarecare (toate laturile diferite), isoscel (două laturi egale) sau echilateral', de: 'Clasificarea pune cele trei feluri alături, iar nota de pe margine spune că echilateralul e și isoscel. Convenția „isoscel = cel puțin două laturi egale” se potrivește cu ce predați?' },
    { text: 'segmentul este cel mai scurt drum între două puncte', de: 'Inegalitatea triunghiului se sprijină pe acest fapt, luat ca știut. E o justificare acceptabilă la acest nivel?' },
  ],
  'triunghi/teorema-lui-pitagora': [{ text: 'În clasa a VI-a programa nu cere demonstrația', de: 'Nota capitolului pune Pitagora cu demonstrație în clasa a VII-a. Încadrarea pe clase n-a fost verificată decât în rezumatul programei.' }],
  'triunghi/aria-triunghiului': [{ text: 'Ea taie triunghiul în două triunghiuri dreptunghice', de: 'Demonstrația presupune că piciorul înălțimii cade pe latură. Cazul cu unghi obtuz la bază, amintit pe margine, nu e demonstrat.' }],

  // ——— Dreptunghiul și rombul ———
  'dreptunghi-patrat/dreptunghiul': [{ text: 'Întors ca într-o oglindă față de mijlocul lui AB', de: 'Exprimare imprecisă: oglindirea se face față de mediatoarea lui AB, nu față de un punct.' }],
  'romb/ce-este-rombul': [{ text: 'pe semnul de „drum cu prioritate”', de: 'Semnul are formă de pătrat așezat pe un colț. E romb, dar un elev poate crede că rombul trebuie să aibă unghiuri drepte.' }],

  // ——— Trapezul ———
  'trapez/ce-este-trapezul': [{ text: 'celelalte două nu sunt paralele', de: 'Definiția cu exact o pereche de laturi paralele exclude paralelogramul. Confirmați că e cea din manualul folosit.' }],
  'trapez/aria-si-perimetrul': [{ text: 'Perpendiculara prin M taie din trapez un triunghi mic', de: 'Decuparea e arătată pentru trapezul în care triunghiurile mici cad în interior. La un trapez cu unghi obtuz la baza mare figura se schimbă; demonstrația ca în caiet, cu diagonala, merge în toate cazurile.' }],

  // ——— Cercul ———
  cerc: [{ text: 'Lecția 0 e din clasa a VI-a', de: 'GREȘEALĂ: lecțiile cercului sunt numerotate de la 1, deci „lecția 0” nu există. Probabil se referă la lecția 1.' }],
  'cerc/unghiul-inscris': [{ text: 'El împarte unghiul în', de: 'Demonstrația acoperă doar cazul în care centrul e în interiorul unghiului. Cazurile cu centrul pe o latură sau în afară nu apar.' }],

  // ——— Asemănarea ———
  'asemanare/teorema-lui-thales': [{ text: 'Pe amândouă le folosim fără demonstrație, cum cere programa', de: '„Cum cere programa” vine din rezumatul programei, nu din verificarea unui manual.' }],
  'asemanare/teorema-fundamentala': [{ text: 'o paralelă la o latură formează, cu celelalte două, un triunghi asemenea cu cel dat', de: 'Desenul și demonstrația iau M pe latura AB. Cazul paralelei care taie prelungirile laturilor nu e amintit.' }],
  'asemanare/criterii-de-asemanare': [
    { text: 'iar DE < AB', de: 'Demonstrația criteriului UU tratează doar cazul DE < AB; cazurile DE = AB și DE > AB lipsesc.' },
    { text: 'Pe celelalte două le folosim aici fără demonstrație', de: 'LUL și LLL sunt doar enunțate. E suficient?' },
  ],

  // ——— Relații metrice ———
  'relatii-metrice/teorema-inaltimii': [{ text: 'deci are ≈ 4 m', de: 'Când rezultatul e exact (4 m), semnul ≈ nu e potrivit.' }],
  'relatii-metrice/functii-trigonometrice': [{ text: 'Valorile dintre 30°, 45° și 60° se iau din calculator', de: 'FORMULARE GREȘITĂ: sensul este „pentru alte unghiuri decât 30°, 45° și 60°, valorile se iau din calculator”.' }],
  'relatii-metrice/pitagora-si-reciproca': [{ text: '4² = 16, iar 3² + 4² = 25', de: 'În scenă apar două laturi diferite de 4 m (o catetă și a treia latură), iar textul poate încurca.' }],

  // ——— Numere reale ———
  'numere-reale/compararea-numerelor': [{ text: 'după ce introduci factorii', de: 'Lecția folosește introducerea factorilor sub radical, predată abia în lecția despre scoaterea factorilor, două lecții mai încolo.' }],
  'numere-reale/scoaterea-factorilor': [{ text: 'e numărul care ridicat la pătrat dă n', de: 'DEFINIȚIE INCOMPLETĂ: lipsește „pozitiv sau zero”. Și −√n ridicat la pătrat dă n. Dicționarul o spune corect.' }, { text: 'Orice numitor ai alege, pătratul fracției nu iese exact', de: 'Afirmația e adevărată pentru √2, dar e dată fără demonstrație.' }],
  'numere-reale/operatii-numere-reale': [{ text: 'Puterea cu exponent negativ', de: 'Nu sunt sigur că puterea cu exponent negativ aparține acestui capitol în programa de clasa a VII-a.' }],

  // ——— Date ———
  'date/distanta-dintre-puncte': [{ text: 'adică ≈ 500 m', de: 'Când distanța e exact 500 m, semnul ≈ nu e potrivit.' }],
  'date/tabele-si-grafice': [{ text: 'De la tabel la grafic', de: 'Aici (și la poligonul frecvențelor) secțiunea de demonstrație arată o construcție pas cu pas, nu o demonstrație, deși în aplicație stă sub „De ce e adevărat”.' }],
};

export const INTREBARI: { titlu: string; ce: string; intreb: string }[] = [
  { titlu: 'Sursa temelor', ce: 'Temele și ordinea lor vin din programa OMEN 3393/2017, citită din fișierul publicat de ROCNEE. Manualele aprobate nu au fost consultate. Pentru Evaluarea Națională s-a citit un singur barem de model (2025-2026).', intreb: 'Ordinea capitolelor și a lecțiilor se potrivește cu felul în care predați?' },
  { titlu: 'Materie de clasa a VI-a', ce: 'Capitolul despre triunghi și o parte din cel despre cerc reiau materie de clasa a VI-a.', intreb: 'Rămân în aplicație, ca recapitulare?' },
  { titlu: 'Reciproce în plus', ce: 'Câteva demonstrații „ca în caiet” sunt reciproce pe care s-ar putea ca programa să nu le ceară, de exemplu la paralelogram și la trapezul isoscel.', intreb: 'Le păstrăm, le marcăm ca „în plus” sau le scoatem?' },
  { titlu: 'Ce lipsește', ce: 'Raportul ariilor a două triunghiuri asemenea nu apare. Nu există nimic de clasa a VIII-a.', intreb: 'Lipsește ceva ce predați în clasa a VI-a sau a VII-a?' },
  { titlu: 'Barem și punctaj', ce: 'Problemele „ca la Evaluarea Națională” au barem scris pentru aplicație: a) 2 puncte, b) 3 puncte.', intreb: 'Pașii și punctele sunt împărțite cum ați face la corectare?' },
  { titlu: 'Exemplele din viața reală', ce: 'Sunt scrise pentru aplicație. Unele sunt modele simplificate; la câteva lecții textul spune că nu există un exemplu firesc.', intreb: 'Care exemple sună fals sau forțat?' },
  { titlu: 'Aruncarea zarului', ce: 'La poligonul frecvențelor, o scenă simulează aruncările unui zar. Ideea atinge probabilitățile.', intreb: 'E potrivită aici?' },
  { titlu: 'Întreabă un AI', ce: 'Fiecare lecție are butoane care deschid ChatGPT sau Claude cu întrebarea scrisă. Răspunsurile acelor servicii nu pot fi controlate de aplicație.', intreb: 'Le păstrați pentru elevii centrului?' },
];
