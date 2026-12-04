# Demonstrații: capitolul Ecuații și sisteme (ciornă, pentru verificare)

Aceeași structură ca la capitolele anterioare. Pentru fiecare lecție: **A.** ipoteză, concluzie și „pentru că" la fiecare pas al demonstrației animate (pașii sunt cei din aplicație); **B.** „Ca în caiet"; **C.** varianta academică.
Nu intră în cod până nu dai OK. Nicio cifră și niciun rezultat nu se schimbă.

Notații: ⇔ echivalent, ⇒ implică, ∈ aparține, S mulțimea soluțiilor, (x; y) pereche.
**Legendă:** ⚠ = de decis.

**Lecțiile (cum le vede elevul).** 1 Egalități echivalente și identități, 2 Ecuația ax + b = 0, 3 Sisteme: metoda substituției, 4 Sisteme: metoda reducerii, 5 Probleme rezolvate cu ecuații și sisteme.

---

## 1. Egalități echivalente și identități
Demonstrația (balanța): aceeași operație în ambii membri păstrează egalitatea. Două variante în aplicație: 3x + 2 = x + 8 și 4x + 3 = 2x + 9 (în ambele x = 3).

### A. Demonstrația animată (varianta 3x + 2 = x + 8)
**Ipoteză:** 3x + 2 = x + 8 (balanța e în echilibru).
**Concluzie:** x = 3.

1. „Balanța arată 3x + 2 = x + 8." *pentru că* talerele în echilibru înseamnă că cei doi membri au aceeași valoare
2. „Scoatem o cutie de pe fiecare taler: 2x + 2 = 8." *pentru că* scădem același lucru (x) din ambii membri, deci egalitatea rămâne adevărată
3. „Scoatem 2 bile de pe fiecare taler: 2x = 6." *pentru că* din nou aceeași operație pe ambele părți
4. „Împărțim ambele talere la 2: x = 3." *pentru că* două cantități egale, împărțite în același număr de părți, dau părți egale; împărțim la un număr diferit de zero

### B. Ca în caiet (nou)
**Ipoteză:** A = B.
**Concluzie:** A + c = B + c, A − c = B − c, A·c = B·c, A : c = B : c (c ≠ 0).
1. A și B sunt același număr.
2. Adunăm (scădem) același c la amândouă: rezultatele sunt egale.
3. Înmulțim (împărțim) cu același c ≠ 0: rezultatele sunt egale.
4. Se poate și înapoi (cu operația inversă), deci egalitățile sunt echivalente.

### C. Varianta academică
**Teoremă.** Dacă A, B, c ∈ ℝ, atunci A = B ⇔ A + c = B + c, iar pentru c ≠ 0 și A = B ⇔ A·c = B·c.
**Ipoteză.** A = B.
**Concluzie.** A + c = B + c și (pentru c ≠ 0) A·c = B·c; reciproc, din ele se revine la A = B.

1. A și B sunt același număr real, deci A + c și B + c sunt același număr: A + c = B + c.
2. Reciproc: din A + c = B + c, adunăm (−c) în ambii membri: A = B.
3. Analog pentru înmulțire: A·c = B·c; reciproc, înmulțim cu 1/c, care există doar pentru c ≠ 0.
4. ⚠ La c = 0: A·0 = B·0 e adevărată pentru orice A, B, deci nu se mai poate reveni. De aceea împărțirea la zero e interzisă. (Menționez în text?)

**Despre identități.** O identitate (de exemplu 2(x + 3) = 2x + 6) e adevărată pentru orice x, pentru că se obține prin distributivitate: 2·x + 2·3. ⚠ Nu are demonstrație animată în aplicație; vrei un pas scris?

---

## 2. Ecuația ax + b = 0
Demonstrația: soluția e x = −b/a (a ≠ 0). Două variante: 4x − 10 = 0 și cazul general.

### A. Demonstrația animată (varianta 4x − 10 = 0)
**Ipoteză:** 4x − 10 = 0.
**Concluzie:** x = 5/2.

1. „Pornim de la ecuație." *pentru că* căutăm numărul care face membrul stâng egal cu zero
2. „Adunăm 10 în ambii membri: 4x = 10." *pentru că* aceeași operație în ambii membri păstrează soluțiile
3. „Împărțim la 4: x = 10/4." *pentru că* 4 este diferit de zero
4. „Simplificăm: x = 5/2." *pentru că* 10/4 = 5/2; verificare: 4 · 5/2 − 10 = 10 − 10 = 0

### A'. Varianta generală (în aplicație)
**Ipoteză:** ax + b = 0, a ≠ 0.
**Concluzie:** x = −b/a.
1. „Cazul general, cu a diferit de zero." *pentru că* aceiași pași merg pentru orice a nenul
2. „Scădem b din ambii membri: ax = −b." *pentru că* echivalență prin scădere
3. „Împărțim la a: x = −b/a." *pentru că* se poate, a nu este zero

### B. Ca în caiet (nou)
**Ipoteză:** ax + b = 0, a ≠ 0.
**Concluzie:** x = −b/a este singura soluție.
1. Scădem b din ambii membri: ax = −b.
2. Împărțim la a: x = −b/a.
3. Verificare: a · (−b/a) + b = −b + b = 0.

### C. Varianta academică
**Teoremă.** Dacă a, b ∈ ℝ și a ≠ 0, ecuația ax + b = 0 are o singură soluție în ℝ, x = −b/a.
**Ipoteză.** a, b ∈ ℝ, a ≠ 0.
**Concluzie.** S = {−b/a}.

1. ax + b = 0 ⇔ ax = −b (adunăm −b în ambii membri).
2. ax = −b ⇔ x = −b/a (înmulțim cu 1/a, care există pentru a ≠ 0).
3. Lanțul de echivalențe arată că orice soluție e −b/a și că −b/a e soluție (verificare: a · (−b/a) + b = 0).
4. ⚠ Cazul a = 0 (0 = −b: fără soluții dacă b ≠ 0, orice x dacă b = 0). E în afara lecției; îl pun într-o notă?

---

## 3. Sisteme: metoda substituției
Demonstrația: exprimăm o necunoscută și o înlocuim. Exemplu din aplicație: 2x + y = 11, 3x − 2y = 6.

### A. Demonstrația animată
**Ipoteză:** 2x + y = 11 și 3x − 2y = 6.
**Concluzie:** x = 4, y = 3, deci S = {(4; 3)}.

1. „Sistemul de rezolvat." *pentru că* soluția trebuie să verifice ambele egalități
2. „Din prima ecuație scoatem y: y = 11 − 2x." *pentru că* scădem 2x din ambii membri: egalitate echivalentă
3. „Îl înlocuim pe y în a doua: 3x − 2(11 − 2x) = 6." *pentru că* pentru o soluție, y și 11 − 2x sunt același număr
4. „Rămâne 7x − 22 = 6, deci x = 4." *pentru că* desfacem paranteza (3x − 22 + 4x) și rezolvăm
5. „y = 11 − 2·4 = 3. Soluția: (4; 3)." *pentru că* folosim relația de la pasul 2; verificare: 3·4 − 2·3 = 6

### B. Ca în caiet (nou)
**Ipoteză:** sistemul a₁x + b₁y = c₁, a₂x + b₂y = c₂.
**Concluzie:** perechea (x; y) care verifică ambele ecuații.
1. Dintr-o ecuație exprimăm o necunoscută (de preferat cu coeficient 1 sau −1).
2. O înlocuim (în paranteză) în cealaltă ecuație.
3. Rezolvăm ecuația cu o necunoscută.
4. Revenim la expresia de la pasul 1 și aflăm cealaltă necunoscută.
5. Verificăm în ambele ecuații.

### C. Varianta academică
**Teoremă.** Sistemul {y = f(x); E(x, y) = 0} este echivalent cu {y = f(x); E(x, f(x)) = 0}.
**Ipoteză.** (x₀; y₀) verifică y = 11 − 2x și 3x − 2y = 6.
**Concluzie.** (x₀; y₀) verifică și 3x − 2(11 − 2x) = 6, și reciproc.

1. Dacă y₀ = 11 − 2x₀, atunci 3x₀ − 2y₀ = 3x₀ − 2(11 − 2x₀): cele două numere sunt egale.
2. Deci a doua ecuație devine o ecuație doar în x: 7x − 22 = 6, de unde x₀ = 4.
3. Reciproc: dacă x₀ = 4 și y₀ = 11 − 2·4 = 3, ambele ecuații sunt adevărate (verificare).
4. ⚠ Sistemele cu 0 sau infinit de soluții nu apar în lecție; le menționez?

---

## 4. Sisteme: metoda reducerii
Demonstrația: adunăm două egalități adevărate. Exemplu din aplicație: 3x + 2y = 16, x − 2y = 0.

### A. Demonstrația animată
**Ipoteză:** 3x + 2y = 16 (1) și x − 2y = 0 (2).
**Concluzie:** x = 4, y = 2, deci S = {(4; 2)}.

1. „Prima ecuație: 3x + 2y = 16." *pentru că* o notăm (1)
2. „A doua ecuație: x − 2y = 0." *pentru că* coeficienții lui y sunt opuși: 2 și −2
3. „Adunăm membru cu membru: 4x + 0y = 16." *pentru că* la numere egale adunăm numere egale, deci sumele sunt egale
4. „Împărțim la 4: x = 4." *pentru că* y a dispărut și a rămas o ecuație cu o necunoscută
5. „Înlocuim în a doua: 4 − 2y = 0, deci y = 2. Soluția: (4; 2)." *pentru că* verificare în prima: 12 + 4 = 16

### B. Ca în caiet (nou)
**Ipoteză:** două ecuații în care coeficienții unei necunoscute sunt opuși (sau se fac opuși prin înmulțire).
**Concluzie:** perechea (x; y) soluție.
1. Înmulțim (dacă e nevoie) ecuațiile, ca să obținem coeficienți opuși.
2. Adunăm ecuațiile membru cu membru: o necunoscută dispare.
3. Rezolvăm ecuația rămasă.
4. Înlocuim într-o ecuație inițială și aflăm cealaltă necunoscută.
5. Verificăm în ambele.

### C. Varianta academică
**Teoremă.** Dacă A = B și C = D (numere), atunci A + C = B + D.
**Ipoteză.** 3x₀ + 2y₀ = 16 și x₀ − 2y₀ = 0.
**Concluzie.** 4x₀ = 16, deci x₀ = 4, apoi y₀ = 2.

1. Adunăm membru cu membru: (3x₀ + 2y₀) + (x₀ − 2y₀) = 16 + 0, adică 4x₀ = 16.
2. Deci x₀ = 4; din x₀ − 2y₀ = 0 rezultă 4 − 2y₀ = 0, deci y₀ = 2.
3. ⚠ Adunarea dă o consecință, nu o echivalență. Reciproc, se verifică perechea (4; 2) în ambele ecuații inițiale: 12 + 4 = 16 și 4 − 4 = 0. Scriu explicit?

---

## 5. Probleme rezolvate cu ecuații și sisteme
Demonstrația: din cuvinte în ecuații (biletele). Exemplu din aplicație: 20 de bilete, încasări 360 de lei, elev 15 lei, adult 25 de lei.

### A. Demonstrația animată
**Ipoteză:** x + y = 20 și 15x + 25y = 360 (x = bilete de elev, y = de adult, numere naturale).
**Concluzie:** x = 14, y = 6.

1. „Notăm necunoscutele: x = bilete de elev, y = de adult." *pentru că* fără notații clare nu putem scrie relații
2. „x + y = 20." *pentru că* prima informație din enunț: în total sunt 20 de bilete
3. „15x + 25y = 360." *pentru că* fiecare bilet aduce prețul lui; încasările sunt 360 de lei
4. „y = 20 − x, deci 15x + 25(20 − x) = 360." *pentru că* prima ecuație dă y imediat (substituție)
5. „x = 14, y = 6. Verificare: 14·15 + 6·25 = 360." *pentru că* numerele sunt naturale și verifică enunțul

### B. Ca în caiet (nou)
**Ipoteză:** datele problemei (două relații între două necunoscute).
**Concluzie:** valorile necunoscutelor, verificate pe text.
1. Notăm necunoscutele și spunem ce înseamnă.
2. Scriem câte o ecuație pentru fiecare informație din enunț.
3. Rezolvăm sistemul (substituție sau reducere).
4. Verificăm pe textul problemei, nu doar pe ecuații.
5. Scriem răspunsul cu cuvinte.

### C. Varianta academică
**Teoremă (model).** O problemă cu două necunoscute și două relații independente se rezolvă prin sistemul liniar asociat.
**Ipoteză.** x, y ∈ ℕ; x + y = 20; 15x + 25y = 360.
**Concluzie.** S = {(14; 6)}.

1. Din x + y = 20 rezultă y = 20 − x.
2. Înlocuim: 15x + 25(20 − x) = 360 ⇔ 15x + 500 − 25x = 360 ⇔ −10x = −140 ⇔ x = 14.
3. y = 20 − 14 = 6.
4. Verificare pe enunț: 14 + 6 = 20 și 14·15 + 6·25 = 210 + 150 = 360. Ambele sunt numere naturale, deci convin.
5. ⚠ O soluție negativă sau fracționară ar fi fost respinsă (nu poți avea −2 bilete). Pun un pas despre asta?

---

## Lacune semnalate (nu le-am modificat)
1. ⚠ În cod, comentariul din `proofBalance` spune „2x + 7 = x + 9 (x = 2)", dar a doua variantă din cod este 4x + 3 = 2x + 9 (x = 3). Diferența e doar în comentariu; textele de mai sus urmează codul.
2. ⚠ Lecția 1 nu are demonstrație pentru „identitate" (doar definiție și exemplu).
3. ⚠ Lecțiile 3 și 4 nu discută sistemele fără soluție sau cu infinit de soluții.
