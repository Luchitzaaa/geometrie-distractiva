// Ce nu este sigur în conținut. Cheia e „capitol”, „capitol/lecție” sau „capitol#dictionar”.
// `text` e un fragment care trebuie să apară exact în document (altfel `npm run revizuire` se oprește),
// iar `de` spune de ce e marcat. Când un loc se lămurește sau se corectează, semnul lui se șterge.

export interface Semn {
  text?: string;
  de: string;
}

export const SEMNE: Record<string, Semn[]> = {
  // Nimic marcat acum: locurile din fișa de revizuire au fost lămurite sau corectate.
  // La un loc nou, adaugă aici „capitol/lecție”: [{ text: '…fragment exact din lecție…', de: 'de ce nu sunt sigur' }].
};

export const INTREBARI: { titlu: string; ce: string; intreb: string }[] = [
  { titlu: 'Sursa temelor', ce: 'Temele și ordinea lor vin din programa OMEN 3393/2017, citită din fișierul publicat de ROCNEE. Manualele aprobate nu au fost consultate. Pentru Evaluarea Națională s-a citit un singur barem de model (2025-2026).', intreb: 'Ordinea capitolelor și a lecțiilor se potrivește cu felul în care predați?' },
  { titlu: 'Materie de clasa a VI-a', ce: 'Capitolul despre triunghi și o parte din cel despre cerc reiau materie de clasa a VI-a.', intreb: 'Rămân în aplicație, ca recapitulare?' },
  { titlu: 'Reciproce în plus', ce: 'Câteva demonstrații „ca în caiet” sunt reciproce pe care s-ar putea ca programa să nu le ceară, de exemplu la paralelogram și la trapezul isoscel.', intreb: 'Le păstrăm, le marcăm ca „în plus” sau le scoatem?' },
  { titlu: 'Ce lipsește', ce: 'Nu există nimic de clasa a VIII-a. Tot ce cere programa clasei a VII-a la geometrie are o lecție.', intreb: 'Lipsește ceva ce predați în clasa a VI-a sau a VII-a?' },
  { titlu: 'Barem și punctaj', ce: 'Problemele „ca la Evaluarea Națională” au barem scris pentru aplicație: a) 2 puncte, b) 3 puncte.', intreb: 'Pașii și punctele sunt împărțite cum ați face la corectare?' },
  { titlu: 'Exemplele din viața reală', ce: 'Sunt scrise pentru aplicație. Unele sunt modele simplificate; la câteva lecții textul spune că nu există un exemplu firesc.', intreb: 'Care exemple sună fals sau forțat?' },
  { titlu: 'Aruncarea zarului', ce: 'La poligonul frecvențelor, o scenă simulează aruncările unui zar. Ideea atinge probabilitățile.', intreb: 'E potrivită aici?' },
];
