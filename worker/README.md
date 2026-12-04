# Worker pentru funcțiile AI

Un Cloudflare Worker care stă între site și API-ul AI (**OpenRouter**, cu cheie gratuită). **Cheia API stă doar aici, ca secret.** Nu intră în repo și nu ajunge în browser.

## Ce face
- `POST /api/problema`: primește tipul, un enunț-model, numărul de parametri și intervalele; întoarce `{enunt, params}`. Răspunsul îl calculează aplicația, nu AI-ul.
- `POST /api/explica`: primește enunțul, răspunsul elevului și răspunsul corect; întoarce `{text}` (maxim 4 propoziții, fără rezultatul final).
- CORS doar pentru `ALLOWED_ORIGIN`. Orice alt `Origin` primește 403.
- Limită pe IP și limită globală pe zi (`DAILY_PER_IP`, `DAILY_GLOBAL`). IP-ul nu se stochează în clar și nu se loghează.
- Validare strictă (câmpuri necunoscute respinse, lungimi limitate, doar JSON, maxim 4 KB).
- Erori clare, în română: 400, 403, 404, 405, 429, 500 (configurare), 502 (AI nu răspunde), 504 (timeout 14 s).

## Pași de deploy (îi face un adult, care deține contul API)
1. `npm i -g wrangler` și `wrangler login`.
2. În `worker/wrangler.toml` pune în `ALLOWED_ORIGIN` adresa exactă a site-ului.
3. (Recomandat) `wrangler kv namespace create RATE`, apoi scoate comentariul din `[[kv_namespaces]]` și pune id-ul. Fără KV, limita ține doar în memoria instanței.
4. Un adult creează contul pe openrouter.ai (conturile API cer 18+) și o cheie gratuită. Apoi `wrangler secret put AI_API_KEY` și lipește cheia când ți-o cere.
5. `wrangler deploy` din folderul `worker`. Notează adresa Worker-ului.
6. În aplicație: în `src/core/flags.ts` pune adresa în `AI_ENDPOINT` și `ENABLE_AI_HELP = true`. Înainte, actualizează textul de confidențialitate (serviciul extern).

## Alt furnizor
Apelul spre model e în funcția `callModel` din `src/handler.ts` (format OpenAI chat-completions, cu `Authorization: Bearer`). Modelul implicit e `openrouter/free`. În `wrangler.toml`, `AI_MODEL` are acum o listă de până la 3 modele gratuite (Gemma 4 31B, Gemma 4 26B, Nemotron 3.5 Super): dacă unul e limitat, OpenRouter trece la următorul. Modelele care „gândesc” au nevoie de `max_tokens` mare (1500), altfel răspunsul vine gol. Pentru alt furnizor compatibil se schimbă `AI_API_URL`.

## Cost și limite
Modelele gratuite OpenRouter au limite proprii pe zi și pe minut (verifică-le pe openrouter.ai). Când limita lor se atinge, aplicația primește 502 și arată mesajul „AI-ul nu a răspuns acum”. `DAILY_GLOBAL` ține oricum cererile sub control.

## Confidențialitate
Textul trimis la OpenRouter conține doar tipul, enunțul și răspunsurile din exercițiu. Nu se trimite nume, vârstă sau alt dat personal. Politica furnizorului: verifică-o înainte de activare și menționeaz-o în textul de confidențialitate.

## Teste
`npm test` (testele Worker-ului sunt în `src/ai/worker.test.ts`).
