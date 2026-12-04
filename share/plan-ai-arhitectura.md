# Plan: funcții AI (Etapa 9, doar plan; fără cod până dai OK)

Stare azi: aplicația e statică (Vite, fără server); datele elevilor stau doar în `localStorage`. Butonul „Întreabă un AI” (`src/core/ai-help.ts`) doar construiește un prompt și deschide ChatGPT în alt tab. Comutatorul `ENABLE_AI_HELP` (`src/core/flags.ts`) e `false`. Nicio cheie API în repo.

## 1. Reguli fixe
1. **Cheia API nu intră în repo și nici în codul din browser.** Stă ca secret al Worker-ului (`wrangler secret put AI_API_KEY`).
2. **Nu se trimit și nu se loghează date personale.** Se trimit doar: enunțul, răspunsul elevului, răspunsul corect, tipul exercițiului. Fără nume, fără id de elev, fără IP în jurnal.
3. **AI nu decide ce e corect.** Matematica o verifică codul (solver pe tip de exercițiu).
4. **Totul în spatele `ENABLE_AI_HELP`** (implicit `false`). Oprit, aplicația arată exact ca azi.
5. Textul fix lângă orice conținut AI: „Generat de AI, poate greși.”

## 2. Arhitectura
```
Browser (site static)                Cloudflare Worker (/worker)               API AI
  buton „Problemă nouă”   ─POST→   verifică Origin (CORS doar site-ul)   ─→  model
  buton „Explică-mi       /api/*   rate limit pe IP + limită zilnică         (cheia = secret)
         greșeala”                 validează JSON (schemă, lungimi)    ←─  răspuns
  ←─ JSON {enunț, răspuns, pași}   mesaje de eroare clare (RO)
```
- **Folder `/worker`:** `src/index.ts`, `wrangler.toml`, `README.md` cu pașii de deploy (`npm i -g wrangler`, `wrangler login`, `wrangler secret put AI_API_KEY`, `wrangler deploy`).
- **CORS:** `Access-Control-Allow-Origin` doar pentru domeniul site-ului (variabilă `ALLOWED_ORIGIN`); `OPTIONS` tratat explicit; orice alt Origin primește 403.
- **Rate limit pe IP:** Durable Object sau KV cu cheia = hash(IP + zi) (IP-ul nu se stochează în clar). Exemplu: 20 cereri/zi/IP și plafon global/zi (de ex. 2000). Peste limită: 429 cu mesaj „Ai folosit ajutorul de azi. Revino mâine.”
- **Validare input:** schemă strictă (`tip`, `enunt` ≤ 600 caractere, `raspunsElev` ≤ 40, `raspunsCorect` ≤ 40); câmpuri necunoscute respinse; Content-Type JSON obligatoriu.
- **Erori clare:** 400 (cerere invalidă), 403 (origine), 429 (limită), 502 (AI nu răspunde), 504 (timeout 10 s). Clientul le transformă în texte prietenoase.
- **Client în aplicație:** `src/core/ai-client.ts`; stare de loading, timeout, **fallback frumos** când Worker-ul e oprit (butonul dispare și rămâne generatorul cu seed).

## 3. Cele două funcții din lecții
### a) „Problemă nouă” (în dreapta, la lecțiile cu exerciții)
- Cere o problemă de **același tip**, cu alte numere; răspuns JSON `{ "enunt", "raspuns", "pasi": [] }`.
- **Verificare cu cod înainte de afișare:** fiecare tip de exercițiu are un solver (azi generatoarele cu seed știu deja răspunsul); recalculăm din enunț, comparăm cu `raspuns`; dacă diferă, regenerăm (max 3 încercări), apoi cădem pe generatorul cu seed.
- **Tip fără solver ⇒ fără AI.** Folosim doar generatorul cu seed (și nu apare butonul AI la acel tip).
- Desen: figura vine din generatorul parametric (Etapa 4), nu de la AI.

### b) „Explică-mi greșeala”
- Apare după o greșeală. Trimite enunțul, răspunsul elevului și răspunsul corect.
- Prompt de sistem: română, clasa a VII-a, **maximum 4 propoziții**, **fără rezultatul final** (regula din Etapa 4), fără termeni noi.
- Filtru la ieșire: dacă textul conține răspunsul corect scris ca număr, se respinge și se cere din nou.
- Apoi buton **„Încă una la fel, alte numere”** (același flux ca „Problemă nouă”, cu verificare).

## 4. Furnizori de comparat (alegerea o faci tu, cu un adult)
Cheia trebuie să fie a unui adult (conturile API cer 18+). Prețurile și planurile gratuite se schimbă des: **trebuie verificate pe site-urile lor înainte de decizie**; mai jos, doar criteriile.

| Furnizor | Vârstă minimă cont | Plan gratuit | Cost (model mic) | Română | Note |
|---|---|---|---|---|---|
| Anthropic (Claude) | 18+ | credit de probă, de verificat | per milion de token, de verificat | foarte bună | politică clară pentru date; mod de ieșire JSON bun |
| OpenAI | 18+ | de verificat | de verificat | bună | cel mai răspândit; atenție la reținerea datelor |
| Google (Gemini) | 18+ | există plan gratuit cu limite, de verificat | de verificat | bună | planul gratuit poate folosi datele pentru îmbunătățire: de citit condițiile |

Criterii de decizie: (1) vârstă și cine deține contul, (2) cost lunar la ~2000 cereri/zi, (3) plan gratuit, (4) calitatea românei la matematică (testăm 20 de probleme cu fiecare), (5) ce se întâmplă cu datele trimise.

## 5. Ordinea implementării (după OK)
1. `/worker` cu CORS, rate limit, validare, erori + README de deploy.
2. `ai-client.ts` + stări (loading, eroare, oprit) + textul „Generat de AI, poate greși.”
3. Solvere pe tip de exercițiu pentru Cerc (primul capitol), apoi celelalte; fără solver ⇒ fără AI.
4. „Problemă nouă”, apoi „Explică-mi greșeala”, apoi „Încă una la fel”.
5. Teste: Worker (CORS, limită, validare) cu `vitest`; clientul cu un Worker simulat.
6. Lansare: `ENABLE_AI_HELP` rămâne `false` până decizi.

## 6. De decis de tine
1. Furnizorul și cine deschide contul/cheia (adult).
2. Limitele zilnice (propun 20/IP/zi și 2000 global).
3. Textul de confidențialitate se actualizează înainte de activare (menționăm serviciul extern).
