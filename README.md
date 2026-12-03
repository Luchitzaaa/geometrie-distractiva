# Matematică distractivă

Caiet de matematică pentru gimnaziu (clasele a VI-a și a VII-a): geometrie și algebră, cu desene pe care le tragi cu degetul, probleme cu numere noi, atelier de desen, caiet de greșeli și unelte pentru profesor.

Aplicație statică: fără server, fără conturi, fără colectare de date. Ce lucrează elevul rămâne în browserul lui.

© 2026 Luchitzaaa. Toate drepturile rezervate (`LICENSE`). Licențele fonturilor și ale uneltelor: `LICENSES`.

## Cine a făcut ce

- **Codul** (aplicația, desenele, generatoarele de probleme și testele) a fost scris de Claude (AI), la cererea și după indicațiile lui Luchitzaaa.
- **Textele lecțiilor** au fost scrise și corectate cu ajutorul lui Claude (un AI) și revizuite de Luchitzaaa. Nu le-a verificat un profesor.

## Rulare

Ai nevoie de Node.js 22 sau mai nou.

```
npm install
npm run dev
```

Adresa apare în terminal (de obicei `http://localhost:5173`).

## Teste

```
npm test                          # formule, reguli, generatoare de probleme (Vitest)
npx playwright install chromium   # o singură dată
npm run shots                     # testele din browser, pe telefon și desktop
```

După un build, `node tests/e2e/offline-check.mjs` verifică instalarea și mersul fără internet.

## Verificarea matematicii

```
npm run test:math
```

Trece fiecare generator de probleme prin 200 de seed-uri (un singur răspuns corect, fără greșeli egale cu răspunsul sau cu două explicații, fără răspunsul scris în enunț când se poate evita, fără numere fără sens), verifică formulele pe valori fixe și că orice termen subliniat există în Dicționar. Ține-o separată de `npm test`: o problemă găsită aici nu oprește publicarea.

## Revizuire de către un profesor

```
npm run revizuire
```

Scrie în `share/revizuire/` câte un PDF pe capitol, cu textele lecțiilor, cinci probleme generate pe lecție cu răspunsurile și loc de observații, plus `00-citeste-intai.pdf` cu întrebările de hotărât. Locurile nesigure sunt trecute în `scripts/revizuire/semne.ts`; comanda se oprește dacă un citat de acolo nu mai există în conținut.

## Publicare

```
npm run build
```

Folderul `dist/` se poate urca pe orice găzduire statică; căile sunt relative. Site-ul e acum pe Cloudflare Pages (https://geometrie-distractiva.pages.dev/): comanda de build e `npm run build`, iar folderul publicat e `dist`. Workflow-ul din `.github/workflows/verificare.yml` rulează testele și build-ul la fiecare push pe `main`, dar nu publică nimic. GitHub Pages e oprit. Pentru Netlify e pregătit `netlify.toml`.

Dacă schimbi găzduirea sau aplicația începe să salveze ori să trimită altceva, actualizează textul din `src/pages/legal.ts`.

`npm run share` face o variantă într-un singur fișier, `share/caiet-de-geometrie.html`, care se deschide cu dublu clic.

## Numele și sigla centrului

Scrie-le în `public/centru.json`, apoi publică:

```json
{ "nume": "Centrul Exemplu", "sigla": "sigla.png" }
```

Imaginea siglei se pune în `public/`. Un profesor le poate alege și numai pe dispozitivul lui, din pagina „pentru profesori”.

## Cum adaugi un capitol

1. Fă folderul `src/chapters/<capitol>/` după modelul `romb/`: `index.ts` exportă un `Chapter`, fiecare lecție stă în `lessons/` și e un `LessonDef` (vezi `src/core/types.ts`).
2. Pune formulele în `formulas.ts`, cu teste. Răspunsurile le calculează codul, nu se scriu de mână, iar fiecare întrebare numerică are greșelile previzibile, cu explicația lor.
3. Adaugă capitolul în `src/chapters/loader.ts` și în `src/chapters/registry.ts`. Dacă are glosar, adaugă-l în `src/chapters/glossaries.ts`. Comparațiile din viața reală stau în `src/chapters/life.ts`.
4. Rulează `npm run catalog`, care rescrie cuprinsul, apoi `npm test`.

## Cum e organizat codul

```
src/
  core/       comun tuturor capitolelor: geometrie, desene, animații, quiz, progres, router
  chapters/   un folder pentru fiecare capitol
  atelier/    unealta de desen
  pages/      cuprins, fișe, profesor, confidențialitate
  math/       formule și răspunsuri scrise de elev
  pwa/        instalare și mers fără internet
  styles/     tema de caiet
```

Textele folosesc ș și ț cu virgulă dedesubt; un test verifică asta.
