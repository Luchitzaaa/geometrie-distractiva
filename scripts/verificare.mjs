// Foaia de verificare pentru profesor: un singur HTML, de bifat pe ecran sau tipărit.
// Regulile și exemplele sunt luate direct din codul aplicației; întrebările de la început sunt scrise de mână.
// Folosire: node scripts/verificare.mjs   →   share/verificare-profesor.html
import { writeFileSync, statSync } from 'node:fs';
import { createServer } from 'vite';

const server = await createServer({ server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom', logLevel: 'error' });
const { chapters } = await server.ssrLoadModule('/src/chapters/registry.ts');

/** Butoanele din text („apasă ca să afli”) devin text obișnuit. */
const clean = (html = '') => html.replace(/<button[^>]*>/g, '').replace(/<\/button>/g, '');

const QUESTIONS = [
  ['Sursa temelor', 'Temele și ordinea lor vin din programa OMEN 3393/2017, citită din fișierul publicat de ROCNEE. Manualele aprobate nu au fost consultate. Pentru Evaluarea Națională s-a citit un singur barem de model (2025-2026).', 'Ordinea capitolelor și a lecțiilor se potrivește cu felul în care predați?'],
  ['Materie de clasa a VI-a', 'Capitolele despre triunghi și o parte din cele despre cerc reiau materie de clasa a VI-a.', 'Rămân în aplicație, ca recapitulare?'],
  ['Reciproce', 'Programa cere explicit reciproce doar la triunghiul dreptunghic (30° și mediana), la Thales și la Pitagora. Aplicația mai arată câteva, în demonstrațiile de caiet: la paralelogram (diagonale) și la trapezul isoscel.', 'Le păstrăm, le marcăm ca „în plus” sau le scoatem?'],
  ['Thales și paralele echidistante', 'Sunt date fără demonstrație, cum cere programa. La Thales există doar o verificare cu paralele echidistante.', 'Verificarea e prezentată destul de clar ca să nu fie luată drept demonstrație generală?'],
  ['Criteriile de asemănare', 'Se demonstrează numai criteriul UU. LUL și LLL sunt enunțate fără demonstrație.', 'E suficient pentru nivelul grupei?'],
  ['Ce lipsește intenționat', 'Raportul ariilor a două triunghiuri asemenea nu apare, pentru că nu l-am găsit în rezumatul programei. Nu există nimic de clasa a VIII-a (funcția f(x) = ax + b, calcul algebric, sisteme ca drepte).', 'Lipsește ceva ce predați în clasa a VII-a?'],
  ['Unghiuri în afara tabelului', 'Scena cu rampa (trigonometrie) arată valori aproximative ale tangentei și pentru unghiuri ca 5° sau 20°, spunând că se iau din calculator.', 'Păstrăm scena așa sau rămânem la 30°, 45° și 60°?'],
  ['Aruncarea zarului', 'La poligonul frecvențelor, o scenă simulează un zar și spune că, la multe aruncări, fețele tind să iasă cam la fel de des. Ideea atinge probabilitățile.', 'E potrivită aici?'],
  ['Organizarea datelor', 'Capitolul e împărțit în 5 lecții, iar dependențele sunt arătate prin tabele și grafice, fără noțiunea de funcție.', 'Împărțirea e bună?'],
  ['Exemplele din viața reală', 'Sunt scrise pentru aplicație, nu sunt luate dintr-o sursă. Unele sunt modele simplificate. La teorema catetei și la raționalizare textul spune că nu există un exemplu firesc.', 'Care exemple sună fals sau forțat? Bifați mai jos doar pe cele bune.'],
];

// cheile vin din id-uri, ca bifele să rămână la locul lor și după ce foaia e generată din nou
const check = (id, label) => `<label class="ok"><input type="checkbox" data-k="${id}:${label}"> ${label}</label>`;
const note = (id) => `<textarea data-k="${id}:observatii" rows="2" placeholder="observații" aria-label="observații"></textarea>`;
const SITE = 'https://luchitzaaa.github.io/geometrie-distractiva/';

const questions = QUESTIONS.map(([t, what, ask], i) => `<article><h3>${i + 1}. ${t}</h3><p>${what}</p><p class="ask">${ask}</p>${check(t, 'am verificat')}${note(t)}</article>`).join('\n');

const body = chapters
  .map((c) => {
    const lessons = c.lessons
      .map((l, i) => {
        const scene = l.lifeScene ? `<p><b>Scena interactivă „${l.lifeScene.title}”:</b> ${clean(l.lifeScene.intro)}</p>` : '';
        const proof = l.proof?.intro ? `<p><b>Cum începe demonstrația:</b> ${clean(l.proof.intro)}</p>` : '';
        return `<article>
  <h3>${i + 1}. ${l.title}</h3>
  <div class="rule">${clean(l.statement)}${l.formula ? `<p class="formula">${clean(l.formula)}</p>` : ''}</div>
  ${proof}
  <div class="life"><b>Unde apare:</b> ${clean(l.life)}</div>
  ${scene}
  <p><a href="${SITE}#/${c.id}/${l.id}" target="_blank" rel="noopener">Deschide lecția în aplicație</a> (pașii demonstrației și desenele)</p>
  ${['regula e corectă', 'demonstrația e potrivită', 'exemplul sună firesc'].map((x) => check(`${c.id}/${l.id}`, x)).join(' ')}
  ${note(`${c.id}/${l.id}`)}
</article>`;
      })
      .join('\n');
    return `<section><h2>${c.title} <small>${c.subject === 'algebra' ? 'algebră' : 'geometrie'}, ${c.grade}</small></h2>${lessons}</section>`;
  })
  .join('\n');

const html = `<!doctype html>
<html lang="ro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Verificare pentru profesor</title>
<style>
  body { margin: 0 auto; max-width: 46rem; padding: 1.5rem 1rem 4rem; font: 1rem/1.55 Georgia, serif; color: #23211c; background: #fbf8f0; }
  h1 { font-size: 1.7rem; margin: 0 0 .4rem; }
  h2 { color: #1c3d8c; border-bottom: 2px solid #1c3d8c; margin: 2.5rem 0 .5rem; font-size: 1.3rem; }
  h2 small { font-weight: 400; color: #6b665c; font-size: .85rem; }
  h3 { font-size: 1.05rem; margin: 0 0 .3rem; }
  article { border-bottom: 1px solid #cfc8b6; padding: 1rem 0; }
  p { margin: .35rem 0; }
  .rule { border-left: 3px solid #1c3d8c; padding-left: .8rem; }
  .formula, .calc { font-family: Consolas, monospace; }
  .life { margin: .5rem 0; }
  .life p { display: inline; }
  .ask { color: #a32f22; }
  .ok { display: inline-flex; align-items: center; gap: .4rem; min-height: 44px; margin-right: 1rem; }
  .ok input { width: 1.2rem; height: 1.2rem; }
  textarea { overflow: hidden; resize: none; display: block; width: 100%; box-sizing: border-box; font: inherit; border: 1px solid #b9b19d; background: #fff; padding: .4rem; }
  table { border-collapse: collapse; } th, td { border: 1px solid #b9b19d; padding: .2rem .5rem; }
  button { font: inherit; min-height: 44px; padding: 0 1rem; margin-right: .5rem; }
  @media print { body { background: #fff; max-width: none; } button { display: none; } article { break-inside: avoid; } .ok { min-height: 0; } }
</style>
</head>
<body>
<h1>Verificare pentru profesor</h1>
<p>Aplicația „Matematică distractivă”. Bifați ce e în regulă și scrieți observații unde ceva trebuie schimbat. Bifele se păstrează în acest browser; pentru a le trimite, folosiți „Tipărește” și alegeți salvarea ca PDF.</p>
<p><button type="button" onclick="window.print()">Tipărește</button></p>
<section><h2>Întrebări de hotărât</h2>
${questions}
</section>
${body}
<script>
  // păstrează bifele și observațiile local; dacă browserul nu permite, foaia merge oricum
  for (const el of document.querySelectorAll('[data-k]')) {
    const key = 'verificare:' + el.dataset.k;
    const box = el.type === 'checkbox';
    try {
      const v = localStorage.getItem(key);
      if (v !== null) box ? (el.checked = v === '1') : (el.value = v);
    } catch {}
    el.addEventListener('input', () => {
      if (!box) grow(el);
      try { localStorage.setItem(key, box ? (el.checked ? '1' : '0') : el.value); } catch {}
    });
    if (!box) grow(el);
  }
  // câmpul crește cât textul, ca la tipărire să apară tot
  function grow(t) {
    t.style.height = 'auto';
    t.style.height = t.scrollHeight + 2 + 'px';
  }
  addEventListener('beforeprint', () => document.querySelectorAll('textarea').forEach(grow));
  matchMedia('print').addEventListener('change', () => document.querySelectorAll('textarea').forEach(grow));
</script>
</body>
</html>
`;

const out = 'share/verificare-profesor.html';
writeFileSync(out, html);
console.log(`${out}: ${(statSync(out).size / 1024).toFixed(0)} KB, ${chapters.length} capitole, ${chapters.reduce((a, c) => a + c.lessons.length, 0)} lecții, ${QUESTIONS.length} întrebări`);
await server.close();
