# Caiet de geometrie

Site-ul publicat: **https://luchitzaaa.github.io/geometrie-distractiva/**

Aplicație web de geometrie pentru gimnaziu: șase capitole, în ordinea din programă (Triunghiul, Paralelogramul, Dreptunghiul și pătratul, Rombul, Trapezul, Cercul), fiecare cu lecțiile lui, testul capitolului și antrenament în plus, plus un atelier de desen.

Fiecare lecție are o comparație din viața de zi cu zi („Unde o vezi în jur”, toate în `src/chapters/life.ts`), iar la problema rezolvată butonul „Altă problemă rezolvată” dă oricâte probleme noi, rezolvate, cu alte numere.

Nu are server, conturi sau colectare de date. Progresul și desenele din atelier se păstrează doar în `localStorage`, pe dispozitivul elevului.

## Pentru profesori

- **Fișe de lucru** (`#/fisa`, link în subsolul paginii): alegi capitolul și numărul de probleme, apoi printezi. Baremul e pe o pagină separată. Fiecare fișă are un număr; linkul „Copiază linkul fișei” dă exact aceeași fișă, cu aceleași numere, oricui o deschide.
- **Testul capitolului** are și el link cu număr (`#/trapez/test?seed=...`): toată grupa primește aceleași întrebări.
- **Progresul unui elev, fără cont** (`#/progres`): elevul își salvează progresul ca fișier și ți-l trimite. Tu îl deschizi pe aceeași pagină și vezi lecțiile, quiz-urile și greșelile lui, fără să-ți schimbi datele tale. Tot de acolo elevul își poate muta progresul pe alt telefon.
- **Caietul de greșeli** (`#/greseli`): fiecare problemă greșită revine cu alte numere, după sistemul Leitner cu 3 cutii.
- **Instalare pe telefon**: varianta publicată (GitHub Pages / Netlify) se poate adăuga pe ecranul telefonului și merge apoi și fără internet.

## Pornire

```
npm install
npm run dev
```

Aplicația pornește pe `http://localhost:5173` (sau pe portul afișat de Vite).

## Teste

```
npm test                 # formulele, modelul trapezului, generatorii de probleme, atelierul (Vitest)
npx playwright install chromium   # o singură dată
npm run shots            # screenshot-uri pe 360, 768 și 1280 px + verificări de layout
```

`npm run shots` rulează toate fișierele din `tests/e2e`:

- `shots.spec.ts` verifică pe fiecare pagină că nimic nu iese din ecran, că butoanele au cel puțin 44 px pe telefon și că nu apar erori în consolă. Imaginile ajung în `tests/e2e/shots/`.
- `proofs.spec.ts` parcurge demonstrațiile pas cu pas și salvează câte o imagine pe pas.
- `atelier.spec.ts` construiește un trapez în atelier, ca un elev, și verifică măsurătorile.
- `perf.spec.ts` trage de un colț cu procesorul încetinit de 6 ori și măsoară cadrele. Tot aici se verifică modul cu mișcare redusă.

Ca să vezi mai multe imagini deodată: `node tests/e2e/montage.mjs dem-linia 4 1400`.

## Publicare

```
npm run build
```

Folderul `dist/` se poate urca oriunde. Căile sunt relative (`base: './'`), deci merge și într-un subfolder.

- **Netlify:** `netlify.toml` e deja configurat. Conectezi repository-ul și atât.
- **GitHub Pages:** workflow-ul din `.github/workflows/pages.yml` publică automat la fiecare push pe `main`. În setările repository-ului, la Pages, alegi sursa „GitHub Actions”.

## Cum e organizat codul

```
src/
  core/            comun tuturor capitolelor: geometrie, SVG, animații, quiz, progres, router
  chapters/
    registry.ts    lista capitolelor
    trapez/        capitolul despre trapez
      formulas.ts  formulele (cu teste în formulas.test.ts)
      model.ts     trapezul care se poate trage de colțuri
      lessons/     câte un fișier pe lecție
  atelier/         unealta de desen
  pages/           cuprinsul, pagina capitolului, testul
  styles/main.css  tema de caiet
```

Fiecare lecție e un obiect `LessonDef` (vezi `src/core/types.ts`) cu enunțul, desenul interactiv, demonstrația, exemplul rezolvat, greșelile frecvente, exercițiile și mini-quiz-ul. Pagina lecției se construiește din el automat.

## Cum adaugi un capitol nou

1. Creezi `src/chapters/<capitol>/` după modelul `romb/` (cel mai scurt): un `index.ts` care exportă un `Chapter` și câte un fișier pe lecție în `lessons/`. Desenele folosesc piesele comune din `core/`: `dragfig.ts` (desenul interactiv), `sketchfig.ts` (schița unei probleme) și `polyscene.ts` (scena demonstrației).
2. Adaugi capitolul în lista din `src/chapters/registry.ts` și comparațiile din viața reală în `src/chapters/life.ts`.
3. Scrii formulele într-un `formulas.ts`, cu teste pe figuri construite din coordonate. Testul comun `src/chapters/chapters.test.ts` verifică singur fiecare problemă generată a capitolului (răspuns corect și „curat”, greșeli recunoscute, cele 7 părți ale lecțiilor, comparația din viața reală).

Nu trebuie modificat nimic din `core/`, `atelier/` sau `pages/`.

## Reguli de conținut

- Răspunsurile corecte le calculează codul, din parametrii problemei. Nu se scriu de mână.
- Fiecare întrebare numerică are o listă de greșeli previzibile (de exemplu „B + b fără împărțire la 2”), iar elevul primește explicația potrivită.
- Textele folosesc ș și ț cu virgulă dedesubt, nu cu sedilă. Testul de conținut verifică asta.
