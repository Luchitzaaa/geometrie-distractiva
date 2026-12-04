# Demonstrații: capitolele Asemănarea triunghiurilor și Numerele reale (ciornă, pentru verificare)

Aceeași structură ca la capitolele anterioare. Pentru fiecare lecție: **A.** ipoteză, concluzie și „pentru că" la fiecare pas al demonstrației animate (textele pașilor rămân cele din aplicație, le numesc prin primele cuvinte); **B.** „Ca în caiet"; **C.** varianta academică.
Nu intră în cod până nu dai OK. Nicio cifră și niciun rezultat nu se schimbă.

Notații: ∢ unghi, Δ triunghi, ≡ congruent, ∼ asemenea, ∥ paralel, ⊥ perpendicular, [AB] segment, 𝒜 aria. Cazuri: U.L.U., UU (unghi-unghi).
**Legendă:** ⚠ = de decis.

**Numerotarea lecțiilor în aplicație (cum o vede elevul).**
Asemănarea: 1 Segmente proporționale, 2 Teorema lui Thales, 3 Reciproca lui Thales, 4 Teorema fundamentală, 5 Criteriile de asemănare, 6 Raportul ariilor, 7 Aproximarea distanțelor.
Numerele reale: 1 Rădăcina pătrată a unui pătrat perfect, 2 Estimarea radicalului, 3 Scoaterea factorilor de sub radical, 4 Compararea numerelor reale, 5 Modulul, 6 Operații cu numere reale, 7 Raționalizarea numitorului, 8 Media ponderată și media geometrică, 9 Ecuația x² = a.

---

# PARTEA I. ASEMĂNAREA TRIUNGHIURILOR

## 1. Segmente proporționale (lecția „Segmente proporționale")
Demonstrația: raportul a două segmente se află măsurându-le cu aceeași unitate.

### A. Demonstrația animată
**Ipoteză:** segmentele AB și CD au lungimile a și b, în aceeași unitate; d este un divizor comun al lui a și b.
**Concluzie:** AB/CD = (a : d)/(b : d) = a/b (fracția simplificată).

1. „Alegem unitatea de d cm: intră exact în ambele segmente." *pentru că* d divide și a, și b; un divizor comun există mereu pentru numere naturale (de exemplu 1)
2. „AB are a : d unități, iar CD are b : d." *pentru că* numărăm bucățile egale de câte d cm
3. „Raportul lor este AB/CD = a/b = …" *pentru că* raportul a două lungimi nu depinde de unitatea aleasă: schimbând unitatea, ambele numere se împart la același număr, iar fracția se simplifică

### B. Ca în caiet (nou)
**Ipoteză:** AB = a, CD = b (aceeași unitate).
**Concluzie:** AB/CD = a/b.
1. Alegem unitatea d, divizor comun al lui a și b.
2. AB = (a : d) unități, CD = (b : d) unități.
3. AB/CD = (a : d)/(b : d) = a/b.

### C. Varianta academică
**Teoremă.** Raportul a două segmente nu depinde de unitatea de măsură.
**Ipoteză.** AB = a·u, CD = b·u, unde u este o unitate de măsură; v = u : d este altă unitate (d natural, divizor comun al lui a și b).
**Concluzie.** AB/CD are aceeași valoare în ambele unități.

1. În unitatea u: AB/CD = (a·u)/(b·u) = a/b.
2. În unitatea v: AB = (a·d)·v, CD = (b·d)·v, deci AB/CD = (a·d)/(b·d) = a/b.
3. Cele două valori coincid. ∎

---

## 2. Teorema lui Thales (lecția „Teorema lui Thales")
**Atenție:** în programă teorema se admite, iar aplicația spune asta („Teorema se folosește fără demonstrație"). Animația o verifică în cazul particular M într-un punct de diviziune, cu paralele echidistante (proprietate luată ca adevărată).

### A. Demonstrația animată (verificare)
**Ipoteză:** ΔABC; M ∈ (AB), N ∈ (AC), MN ∥ BC; AB e împărțit în n părți egale, M la m părți de A.
**Concluzie:** AM/MB = AN/NC = m/(n − m).

1. „Împărțim AB în n părți egale." *pentru că* alegem M într-un punct de diviziune (cazul AM/AB rațional)
2. „Prin fiecare punct ducem o paralelă la BC." *pentru că* prin fiecare punct trece o singură paralelă la BC; paralelele obținute sunt echidistante
3. „Ele împart și AC în n părți egale." *pentru că* paralele echidistante determină pe orice secantă segmente egale (proprietate din programă, admisă fără demonstrație)
4. „Paralela prin M lasă m părți sus și n − m jos, pe ambele laturi." *pentru că* numărăm părțile egale de fiecare latură

⚠ *Lacună (spusă deja în aplicație, o repet):* verificarea acoperă doar cazul AM/AB rațional, cu puncte de diviziune, și se sprijină pe proprietatea paralelelor echidistante, admisă. Cazul general (raport irațional) nu e demonstrat. În programa de gimnaziu e normal; propun să spunem asta o dată și la „Ca în caiet".

### B. Ca în caiet (nou)
**Ipoteză:** ΔABC, MN ∥ BC, M ∈ (AB), N ∈ (AC).
**Concluzie:** AM/MB = AN/NC.
1. Împărțim AB în n părți egale și ducem prin punctele de diviziune paralele la BC.
2. Paralele echidistante taie pe orice secantă segmente egale, deci AC e împărțit tot în n părți egale.
3. Dacă M e la m părți de A, atunci AM/MB = m/(n − m) = AN/NC.
(Teorema se admite în general; aici am verificat-o pe un caz.)

### C. Varianta academică
**Teoremă (se admite).** Dacă MN ∥ BC, M ∈ (AB), N ∈ (AC), atunci AM/MB = AN/NC.
**Verificare în cazul AM/AB = m/n** (m < n naturale):
**Ipoteză.** ΔABC, M ∈ (AB) cu AM/AB = m/n, MN ∥ BC, N ∈ (AC).
**Concluzie.** AM/MB = AN/NC = m/(n − m).

1. Împărțim [AB] în n segmente congruente cu punctele A = P₀, P₁, …, Pₙ = B; M = Pₘ.
2. Ducem prin fiecare Pᵢ paralela Dᵢ la BC. Ele sunt paralele echidistante.
3. Proprietate admisă: paralele echidistante determină pe orice secantă segmente congruente. Deci Dᵢ împart [AC] în n segmente congruente.
4. N = D_m ∩ AC este al m-lea punct de diviziune: AN : NC = m : (n − m) = AM : MB. ∎

---

## 3. Reciproca teoremei lui Thales (lecția „Reciproca teoremei lui Thales")

### A. Demonstrația animată
**Ipoteză:** ΔABC; M ∈ (AB), N ∈ (AC); AM/MB = AN/NC.
**Concluzie:** MN ∥ BC.

1. „Știm că AM/MB = AN/NC. Vrem să arătăm că MN ∥ BC." *pentru că* ipoteza ne spune ce avem și ce vrem
2. „Ducem prin M paralela la BC; ea taie AC în N′…" *pentru că* prin M trece o singură paralelă la BC (axioma paralelelor)
3. „Thales pentru MN′: AM/MB = AN′/N′C. Deci AN′/N′C = AN/NC." *pentru că* ambele rapoarte sunt egale cu AM/MB
4. „Pe segmentul AC un singur punct îl împarte într-un raport dat, deci N′ = N…" *pentru că* dacă AN′ = x, raportul x/(AC − x) crește strict când x crește, deci nu ia de două ori aceeași valoare

### B. Ca în caiet (nou)
**Ipoteză:** AM/MB = AN/NC.
**Concluzie:** MN ∥ BC.
1. Ducem prin M paralela la BC; ea taie AC în N′.
2. Thales: AM/MB = AN′/N′C, deci AN′/N′C = AN/NC.
3. Un singur punct de pe (AC) împarte segmentul în acest raport, deci N′ = N și MN ∥ BC.

### C. Varianta academică
**Teoremă.** Dacă M ∈ (AB), N ∈ (AC) și AM/MB = AN/NC, atunci MN ∥ BC.
**Ipoteză.** ΔABC; M ∈ (AB), N ∈ (AC); AM/MB = AN/NC.
**Concluzie.** MN ∥ BC.

1. Fie d paralela prin M la BC (unică, axioma paralelelor). d taie (AC) în N′ (d intersectează interiorul unghiului).
2. Teorema lui Thales în ΔABC cu MN′ ∥ BC: AM/MB = AN′/N′C. Cu ipoteza: AN′/N′C = AN/NC.
3. Notăm AC = ℓ, AN = x, AN′ = x′. Funcția f(t) = t/(ℓ − t) este strict crescătoare pe (0, ℓ), deci injectivă. Din f(x′) = f(x) rezultă x′ = x.
4. N′ și N sunt pe aceeași semidreaptă [AC la aceeași distanță de A: N′ = N. Deci MN = d ∥ BC. ∎

---

## 4. Teorema fundamentală (lecția „Triunghiuri asemenea. Teorema fundamentală")

### A. Demonstrația animată
**Ipoteză:** ΔABC; M ∈ (AB), N ∈ (AC), MN ∥ BC.
**Concluzie:** ΔAMN ∼ ΔABC, adică AM/AB = AN/AC = MN/BC și unghiurile sunt egale.

1. „MN ∥ BC. Unghiul A este comun, ∢AMN = ∢ABC și ∢ANM = ∢ACB." *pentru că* A e comun, iar celelalte perechi sunt unghiuri corespondente formate de paralelele MN și BC cu secantele AB, respectiv AC
2. „Thales: AM/AB = AN/AC." *pentru că* Thales dă AM/MB = AN/NC, iar din proporții derivate (a/b = c/d ⇒ a/(a + b) = c/(c + d), cu AB = AM + MB și AC = AN + NC) se obține AM/AB = AN/AC
3. „Ducem NP ∥ AB. Thales: BP/BC = AN/AC." *pentru că* în ΔABC, cu NP ∥ AB, Thales dă CN/CA = CP/CB; luăm complementele: AN/AC = 1 − CN/CA = 1 − CP/CB = BP/BC (P ∈ (BC), fiindcă N ∈ (AC))
4. „MNPB e paralelogram, deci MN = BP." *pentru că* MN ∥ BP (MN ∥ BC) și NP ∥ MB (NP ∥ AB): laturile opuse sunt paralele două câte două, iar laturile opuse ale paralelogramului sunt egale
5. „Așadar AM/AB = AN/AC = MN/BC și ΔAMN ∼ ΔABC." *pentru că* din pașii 2–4: BP/BC = MN/BC; deci avem unghiuri egale și laturi proporționale, adică definiția asemănării

⚠ *Lacună:* pasul 2 spune „Thales: AM/AB = AN/AC", dar Thales dă AM/MB = AN/NC; trecerea la AM/AB cere proporțiile derivate. Propun să rămână textul, dar să punem trecerea în „pentru că" (cum am scris mai sus).

### B. Ca în caiet (nou)
**Ipoteză:** ΔABC, MN ∥ BC.
**Concluzie:** ΔAMN ∼ ΔABC.
1. ∢A comun, ∢AMN = ∢ABC, ∢ANM = ∢ACB (corespondente).
2. Thales și proporții derivate: AM/AB = AN/AC.
3. Ducem NP ∥ AB, P ∈ BC. Thales: BP/BC = AN/AC.
4. MNPB e paralelogram, deci MN = BP.
5. AM/AB = AN/AC = MN/BC și unghiurile sunt egale, deci ΔAMN ∼ ΔABC.

### C. Varianta academică
**Teoremă.** O paralelă la o latură a unui triunghi, care taie celelalte două laturi, formează cu ele un triunghi asemenea cu cel dat.
**Ipoteză.** ΔABC; M ∈ (AB), N ∈ (AC); MN ∥ BC.
**Concluzie.** ΔAMN ∼ ΔABC.

1. ∢A este comun. MN ∥ BC cu secanta AB: ∢AMN ≡ ∢ABC (corespondente). Cu secanta AC: ∢ANM ≡ ∢ACB.
2. Thales: AM/MB = AN/NC. Atunci (AM + MB)/AM = (AN + NC)/AN, adică AB/AM = AC/AN, deci AM/AB = AN/AC.
3. Fie P ∈ BC cu NP ∥ AB (P ∈ (BC), fiindcă N ∈ (AC)). Thales în ΔABC cu NP ∥ AB: CN/CA = CP/CB. Rezultă AN/AC = (AC − CN)/AC = 1 − CN/CA = 1 − CP/CB = BP/BC.
4. MNPB are MN ∥ BP și NP ∥ MB, deci este paralelogram; MN = BP.
5. Din pașii 2–4: AM/AB = AN/AC = BP/BC = MN/BC. Cu unghiurile congruente din pasul 1: ΔAMN ∼ ΔABC. ∎

---

## 5. Criteriile de asemănare (lecția „Criteriile de asemănare")
Se demonstrează doar UU; LUL și LLL sunt enunțate fără demonstrație (spus deja în lecție).

### A. Demonstrația animată
**Ipoteză:** ΔABC, ΔDEF; ∢A = ∢D, ∢B = ∢E.
**Concluzie:** ΔDEF ∼ ΔABC.

1. „Știm: ∢A = ∢D și ∢B = ∢E. Presupunem întâi DE < AB…" *pentru că* ipoteza ne spune ce avem; ordinea lungimilor DE și AB nu e cunoscută, așa că tratăm pe rând cele trei cazuri
2. „Luăm M pe AB cu AM = DE și ducem MN ∥ BC." *pentru că* așa construim în ΔABC un triunghi despre care știm că e asemenea cu el; M există pe (AB) fiindcă DE < AB
3. „ΔAMN ∼ ΔABC." *pentru că* teorema fundamentală (lecția 4)
4. „ΔAMN ≡ ΔDEF (cazul U.L.U.)." *pentru că* ∢A = ∢D, AM = DE, iar ∢AMN = ∢ABC = ∢B = ∢E (corespondente, MN ∥ BC)
5. „Deci ΔDEF ∼ ΔABC." *pentru că* un triunghi congruent cu unul asemenea cu ΔABC este și el asemenea cu ΔABC (laturile lui sunt egale cu cele ale lui ΔAMN, deci au același raport față de ΔABC)
6. „Dacă DE > AB, schimbi rolul triunghiurilor… Dacă DE = AB, … congruente." *pentru că* cazurile rămase se reduc la cel demonstrat; la DE > AB, raportul de asemănare devine inversul

### B. Ca în caiet (nou)
**Ipoteză:** ∢A = ∢D, ∢B = ∢E.
**Concluzie:** ΔDEF ∼ ΔABC (criteriul UU).
1. Presupunem DE < AB. Luăm M pe AB cu AM = DE și ducem MN ∥ BC.
2. ΔAMN ∼ ΔABC (teorema fundamentală).
3. ΔAMN ≡ ΔDEF (U.L.U.): ∢A = ∢D, AM = DE, ∢AMN = ∢B = ∢E.
4. Deci ΔDEF ∼ ΔABC.
5. Dacă DE > AB, schimbăm rolurile; dacă DE = AB, triunghiurile sunt congruente (raport 1).

### C. Varianta academică
**Teoremă (criteriul UU).** Dacă două triunghiuri au două unghiuri respectiv congruente, ele sunt asemenea.
**Ipoteză.** ΔABC, ΔDEF; ∢A ≡ ∢D, ∢B ≡ ∢E.
**Concluzie.** ΔDEF ∼ ΔABC.

1. Cazul DE < AB. Fie M ∈ (AB) cu AM = DE și N ∈ (AC) cu MN ∥ BC.
2. Teorema fundamentală: ΔAMN ∼ ΔABC.
3. În ΔAMN și ΔDEF: AM = DE, ∢A ≡ ∢D, ∢AMN ≡ ∢ABC ≡ ∢E (corespondente, MN ∥ BC). Rezultă ΔAMN ≡ ΔDEF (U.L.U.).
4. Congruența păstrează unghiurile și laturile: ΔDEF ∼ ΔABC, cu același raport ca ΔAMN față de ΔABC.
5. Cazul DE > AB: aplicăm pașii 1–4 cu rolurile inversate; ΔABC ∼ ΔDEF, deci și ΔDEF ∼ ΔABC (raportul e inversul). Cazul DE = AB: ΔABC ≡ ΔDEF (U.L.U.), deci asemenea cu raportul 1. ∎

---

## 6. Raportul ariilor (lecția „Raportul ariilor a două triunghiuri asemenea")

### A. Demonstrația animată
**Ipoteză:** ΔABC ∼ ΔDEF, cu raportul de asemănare k; AM ⊥ BC, DN ⊥ EF.
**Concluzie:** 𝒜(ABC)/𝒜(DEF) = k².

1. „ΔABC ∼ ΔDEF, cu raportul k: AB/DE = BC/EF = k." *pentru că* ipoteza ne spune ce avem
2. „Ducem înălțimile AM ⊥ BC și DN ⊥ EF." *pentru că* aria cere o bază și înălțimea corespunzătoare
3. „ΔABM ∼ ΔDEN, deci AM/DN = AB/DE = k." *pentru că* au câte un unghi drept (în M, respectiv N) și ∢B = ∢E (din asemănarea inițială): criteriul UU (lecția 5); laturile corespunzătoare sunt proporționale
4. „Ariile sunt BC · AM : 2 și EF · DN : 2." *pentru că* aria triunghiului e jumătate din bază ori înălțime
5. „Împărțim cele două arii…" *pentru că* (BC · AM : 2)/(EF · DN : 2) = (BC/EF) · (AM/DN) = k · k; împărțirea la 2 se simplifică

⚠ *Lacună:* dacă ∢B sau ∢E e obtuz, piciorul M cade în afara lui BC. Atunci ΔABM tot e dreptunghic, iar unghiul din B (ΔABM) e suplementul lui ∢ABC, la fel pentru ∢E, deci perechea e tot congruentă. Demonstrația merge, dar nu e spus. Propun să punem asta doar în varianta academică.

### B. Ca în caiet (nou)
**Ipoteză:** ΔABC ∼ ΔDEF, raport k.
**Concluzie:** 𝒜(ABC)/𝒜(DEF) = k².
1. Ducem înălțimile AM ⊥ BC și DN ⊥ EF.
2. ΔABM ∼ ΔDEN (UU), deci AM/DN = AB/DE = k.
3. 𝒜(ABC) = BC · AM : 2, 𝒜(DEF) = EF · DN : 2.
4. 𝒜(ABC)/𝒜(DEF) = (BC/EF) · (AM/DN) = k · k = k².

### C. Varianta academică
**Teoremă.** Raportul ariilor a două triunghiuri asemenea este pătratul raportului de asemănare.
**Ipoteză.** ΔABC ∼ ΔDEF cu AB/DE = BC/EF = CA/FD = k; AM ⊥ BC, DN ⊥ EF (M ∈ BC, N ∈ EF).
**Concluzie.** 𝒜(ABC) : 𝒜(DEF) = k².

1. ΔABM și ΔDEN au ∢M ≡ ∢N = 90° și ∢ABM ≡ ∢DEN (ele sunt ∢B și ∢E, sau suplementele lor, după cum M cade pe semidreapta [BC sau în afara ei; suplementele unor unghiuri congruente sunt congruente). Deci ΔABM ∼ ΔDEN (UU).
2. Rezultă AM/DN = AB/DE = k.
3. 𝒜(ABC) = (BC · AM) : 2 și 𝒜(DEF) = (EF · DN) : 2.
4. 𝒜(ABC) : 𝒜(DEF) = (BC · AM)/(EF · DN) = (BC/EF) · (AM/DN) = k · k = k². ∎

---

## 7. Aproximarea distanțelor (lecția „Aproximarea distanțelor cu asemănarea")

### A. Demonstrația animată
**Ipoteză (model):** copacul TF și bățul tf sunt verticale pe pământ (orizontal); razele soarelui sunt paralele (TS ∥ ts); umbrele FS = U și fs = u; înălțimile TF = H, tf = h.
**Concluzie:** H = h · U : u.

1. „Copacul TF și bățul tf stau drepte pe pământ, deci ∢F = ∢f = 90°." *pentru că* verticalele sunt perpendiculare pe pământul orizontal
2. „Razele soarelui sunt paralele: TS ∥ ts. Cu pământul ca secantă, ∢S = ∢s." *pentru că* sunt unghiuri corespondente formate de două paralele cu aceeași secantă
3. „Două unghiuri egale: ΔTFS ∼ Δtfs (cazul UU)." *pentru că* criteriul UU (lecția 5)
4. „Laturile corespunzătoare sunt proporționale: H/h = U/u." *pentru că* aceasta e definiția asemănării (TF corespunde lui tf, FS lui fs)
5. „Din proporție: H = h · U : u." *pentru că* produsul mezilor e egal cu produsul extremilor (lecția 1): H · u = h · U

⚠ *Observație de model (nu de matematică):* rezultatul presupune sol orizontal, copac și băț verticale, raze paralele (soarele foarte departe). E bine spus o dată în text. Nu schimb nimic fără OK.

### B. Ca în caiet (nou)
**Ipoteză:** TF ⊥ sol, tf ⊥ sol, TS ∥ ts.
**Concluzie:** H = h · U : u.
1. ∢F = ∢f = 90°.
2. TS ∥ ts, deci ∢S = ∢s (corespondente).
3. ΔTFS ∼ Δtfs (UU).
4. H/h = U/u, deci H = h · U : u.

### C. Varianta academică
**Teoremă.** Dacă un copac și un băț vertical aruncă umbre pe același teren orizontal, în razele paralele ale soarelui, atunci H : h = U : u.
**Ipoteză.** TF ⊥ FS, tf ⊥ fs; TS ∥ ts; TF = H, tf = h, FS = U, fs = u.
**Concluzie.** H = h · U : u.

1. ∢TFS ≡ ∢tfs (ambele drepte).
2. TS ∥ ts, secanta FS (aceeași dreaptă a solului, fs ∥ FS pe sol): ∢TSF ≡ ∢tsf (corespondente).
3. ΔTFS ∼ Δtfs (UU).
4. Laturile corespunzătoare sunt proporționale: TF/tf = FS/fs, adică H/h = U/u.
5. H · u = h · U, deci H = h · U : u. ∎

---

# PARTEA II. NUMERELE REALE

Aici demonstrațiile din aplicație sunt **calcule pe numere concrete** (cu două variante, „cu alte numere"). Pentru „ipoteză / concluzie" și varianta academică am formulat **regula generală** din spatele calculului (am marcat cu ⚠ unde formularea e a mea). „Pentru că" îl dau pentru varianta 1 a fiecărei lecții; varianta 2 are aceleași motive, pe același loc.
Definiția folosită: **√a (a ≥ 0) este singurul număr x ≥ 0 cu x² = a.** Modulul: |x| = distanța de la x la 0.

## 1. Rădăcina pătrată a unui pătrat perfect
### A. Demonstrația animată (ex.: n = 4)
**Ipoteză:** n număr natural.
**Concluzie:** √(n²) = n.
1. „Un pătrat cu latura n se taie în n rânduri și n coloane…" *pentru că* latura de n unități se împarte în n bucăți de câte o unitate, pe fiecare direcție
2. „Aria lui este numărul de pătrățele: n · n = n²." *pentru că* aria pătratului este latura ori latura
3. „Latura pătratului cu aria n² este n." *pentru că* radicalul caută latura când cunoști aria
4. „Scriem √(n²) = n, în general." *pentru că* n ≥ 0 și n² = n²: exact definiția radicalului
### B. Ca în caiet (nou)
**Ipoteză:** n natural. **Concluzie:** √(n²) = n.
1. Un pătrat cu latura n are aria n².
2. Latura unui pătrat cu aria n² este n.
3. Deci √(n²) = n.
### C. Varianta academică
**Teoremă.** Pentru orice număr natural n, √(n²) = n.
**Ipoteză.** n ∈ ℕ. **Concluzie.** √(n²) = n.
1. n ≥ 0 și n² = n².
2. √(n²) este singurul număr x ≥ 0 cu x² = n². Cum n ≥ 0 are pătratul n², rezultă √(n²) = n. ∎

## 2. Estimarea radicalului. Numere iraționale
### A. Demonstrația animată (ex.: n = 2)
**Ipoteză:** n natural care nu e pătrat perfect; a, b numere pozitive cu a² < n < b² (a, b zecimale consecutive).
**Concluzie:** a < √n < b.
1. „1² = 1 < 2 < 4 = 2², deci √2 este între 1 și 2." *pentru că* pentru numere pozitive, cel cu pătratul mai mare este mai mare; de aceea comparăm pătratele
2. „1,4² = 1,96 < 2 < 2,25 = 1,5², deci √2 este între 1,4 și 1,5." *pentru că* aceeași comparație, cu o zecimală în plus; intervalul se îngustează de zece ori
3. „1,41² < 2 < 1,42²…" *pentru că* aceeași regulă, încă o zecimală
### B. Ca în caiet (nou)
**Ipoteză:** a² < n < b², a, b > 0. **Concluzie:** a < √n < b.
1. a² < n = (√n)² < b².
2. Pentru numere pozitive, ordinea pătratelor e ordinea numerelor.
3. Deci a < √n < b.
### C. Varianta academică
**Lemă.** Pentru x, y ≥ 0: x < y ⟺ x² < y².
**Teoremă.** Dacă a, b > 0 și a² < n < b², atunci a < √n < b.
1. Lema: dacă x < y, atunci y² − x² = (y − x)(y + x) > 0, căci y − x > 0 și y + x > 0. Invers, dacă x ≥ y, atunci x² ≥ y² (pe aceeași cale), contrazicere.
2. Cum n = (√n)², din a² < (√n)² < b² și lemă rezultă a < √n < b. ∎

⚠ *Lacună:* titlul lecției spune „numere iraționale", dar demonstrația animată **nu** arată că √2 nu e rațional. Nu o adaug fără OK; spune dacă vrei și demonstrația clasică.

## 3. Scoaterea factorilor de sub radical
### A. Demonstrația animată (ex.: √12 = 2√3)
**Ipoteză:** n = k² · b, cu k, b naturale (b > 0).
**Concluzie:** √n = k√b.
1. „Luăm un pătrat cu aria n. Latura lui este √n." *pentru că* definiția radicalului: latura înmulțită cu latura dă aria
2. „Scriem n = k² · b și tăiem pătratul în k × k pătrate egale." *pentru că* dacă latura se împarte în k părți, pătratul se împarte în k² bucăți
3. „Fiecare pătrat mic are aria n : k² = b, deci latura √b." *pentru că* aria totală se împarte egal; latura vine iar din definiția radicalului
4. „Pe latura mare încap exact k laturi mici." *pentru că* pătratul mare are k pătrate mici pe fiecare rând
5. „Aceeași latură, scrisă în două feluri: √n = k√b." *pentru că* un segment are o singură lungime; măsurat în două moduri corecte, dă rezultate egale
### B. Ca în caiet (nou)
**Ipoteză:** n = k² · b. **Concluzie:** √n = k√b.
1. Pătratul cu aria n are latura √n.
2. Îl tăiem în k² pătrate de arie b, deci cu latura √b.
3. Pe latura mare încap k laturi mici: √n = k · √b.
### C. Varianta academică
**Teoremă.** Dacă n = k² · b (k, b naturale), atunci √n = k√b.
1. k√b ≥ 0.
2. (k√b)² = k² · (√b)² = k² · b = n.
3. √n este singurul număr ≥ 0 cu pătratul n, deci √n = k√b. ∎

## 4. Compararea și ordonarea numerelor reale
### A. Demonstrația animată (ex.: 3√2 și 2√5)
**Ipoteză:** x, y, m, n > 0.
**Concluzie:** x√m < y√n ⟺ x²m < y²n.
1. „Vrem să aflăm care număr este mai mare." *pentru că* amândouă sunt pozitive, deci le putem compara prin pătrate
2. „Introducem factorii sub radical: 3√2 = √18, 2√5 = √20." *pentru că* un singur număr sub fiecare radical se compară direct (x√m = √(x²m), lecția 3)
3. „Comparăm numerele de sub radical: 18 < 20." *pentru că* ordinea pătratelor este ordinea numerelor pozitive (lecția 2)
4. „Deci 3√2 < 2√5." *pentru că* radicalul păstrează ordinea pentru numere pozitive
Varianta 2 (−2√7 și −5): încă un pas, „la negative ordinea se inversează", *pentru că* pe axă opusele stau în oglindă față de zero.
### B. Ca în caiet (nou)
**Ipoteză:** x, y, m, n > 0. **Concluzie:** x√m < y√n ⟺ x²m < y²n.
1. x√m = √(x²m) și y√n = √(y²n).
2. Pentru numere pozitive, √u < √v ⟺ u < v.
3. Deci x√m < y√n ⟺ x²m < y²n. La negative, ordinea se inversează: −u < −v ⟺ u > v.
### C. Varianta academică
**Teoremă.** Pentru x, y, m, n > 0: x√m < y√n ⟺ x²m < y²n. Pentru u, v reale: −u < −v ⟺ v < u.
1. (x√m)² = x²m și (y√n)² = y²n, iar x√m, y√n > 0.
2. Lema din lecția 2 (x < y ⟺ x² < y² la numere ≥ 0) dă x√m < y√n ⟺ x²m < y²n.
3. −u < −v ⟺ v < u (se adună u + v la ambii membri). ∎

## 5. Modulul unui număr real
### A. Demonstrația animată (ex.: |√2 − 3|)
**Ipoteză:** a, b numere reale.
**Concluzie:** dacă a < b, |a − b| = b − a; dacă a ≥ b, |a − b| = a − b.
1. „Vrem să scriem modulul fără bare." *pentru că* trebuie să știm semnul expresiei dintre bare
2. „√2 < √9 = 3." *pentru că* introducem 3 sub radical (3 = √9) și comparăm (lecția 4)
3. „√2 − 3 < 0." *pentru că* din primul număr scădem unul mai mare
4. „|√2 − 3| = 3 − √2." *pentru că* pentru x < 0, |x| = −x, iar −(√2 − 3) = 3 − √2
### B. Ca în caiet (nou)
**Ipoteză:** a < b. **Concluzie:** |a − b| = b − a.
1. a − b < 0.
2. Pentru număr negativ, |x| = −x.
3. |a − b| = −(a − b) = b − a.
### C. Varianta academică
**Teoremă.** Pentru a, b ∈ ℝ: |a − b| = b − a dacă a < b și |a − b| = a − b dacă a ≥ b.
1. |x| este distanța de la x la 0: |x| = x pentru x ≥ 0 și |x| = −x pentru x < 0.
2. Dacă a < b: a − b < 0, deci |a − b| = −(a − b) = b − a.
3. Dacă a ≥ b: a − b ≥ 0, deci |a − b| = a − b. ∎

## 6. Operații cu numere reale
### A. Demonstrația animată (ex.: √12 + √27)
**Ipoteză:** m, n, b naturale (b > 0).
**Concluzie:** √(m²b) + √(n²b) = (m + n)√b.
1. „Numerele de sub radical sunt diferite." *pentru că* nu putem aduna direct radicali care nu sunt asemenea
2. „Scoatem factorii: 2√3 + 3√3." *pentru că* 12 = 2² · 3 și 27 = 3² · 3 (lecția 3), iar acum radicalii sunt asemenea
3. „Scoatem factorul comun √3." *pentru că* distributivitatea: m·x + n·x = (m + n)·x
4. „Adunăm numerele din față: 5√3." *pentru că* sub radical nu se schimbă nimic
### B. Ca în caiet (nou)
**Ipoteză:** m, n, b naturale. **Concluzie:** √(m²b) + √(n²b) = (m + n)√b.
1. √(m²b) = m√b și √(n²b) = n√b.
2. Suma = m√b + n√b = (m + n)√b.
### C. Varianta academică
**Teoremă.** Pentru m, n, b naturale, b > 0: √(m²b) + √(n²b) = (m + n)√b.
1. Lecția 3: √(m²b) = m√b și √(n²b) = n√b.
2. Distributivitatea: m√b + n√b = (m + n)√b. ∎

## 7. Raționalizarea numitorului
### A. Demonstrația animată (ex.: 6/√3)
**Ipoteză:** a real, b > 0.
**Concluzie:** a/√b = a√b/b.
1. „La numitor avem un radical." *pentru că* vrem un numitor număr natural
2. „Amplificăm fracția cu √3." *pentru că* înmulțind numărătorul și numitorul cu același număr nenul, valoarea nu se schimbă
3. „La numitor: √3 · √3 = 3." *pentru că* din definiția radicalului, (√3)² = 3
4. „Simplificăm cu 3." *pentru că* 6 : 3 = 2, iar radicalul rămâne la numărător
### B. Ca în caiet (nou)
**Ipoteză:** a real, b > 0. **Concluzie:** a/√b = a√b/b.
1. Amplificăm cu √b ≠ 0: a/√b = a√b/(√b · √b).
2. √b · √b = b.
3. Deci a/√b = a√b/b.
### C. Varianta academică
**Teoremă.** Pentru a ∈ ℝ, b > 0: a/√b = (a√b)/b.
1. √b > 0, deci amplificarea cu √b e permisă: a/√b = (a · √b)/(√b · √b).
2. √b · √b = (√b)² = b. Rezultă a/√b = (a√b)/b. ∎

## 8. Media ponderată și media geometrică
Demonstrația animată cuprinde **doar** proprietatea mediei geometrice (media ponderată nu are demonstrație).
### A. Demonstrația animată
**Ipoteză:** triunghi dreptunghic înscris în semicercul cu diametrul a + b; înălțimea h cade pe diametru și îl împarte în segmentele a și b.
**Concluzie:** h = √(ab).
1. „(a + b)² = c² + d²." *pentru că* unghiul înscris într-un semicerc este drept (capitolul Cercul), deci Pitagora în triunghiul mare
2. „c² = h² + a², d² = h² + b²." *pentru că* h ⊥ diametru: cele două triunghiuri mici sunt dreptunghice, Pitagora în fiecare
3. „(a + b)² = 2h² + a² + b²." *pentru că* înlocuim c² și d² în prima egalitate
4. „2ab = 2h²." *pentru că* (a + b)² = a² + 2ab + b² (distributivitate); reducem a² + b²
5. „h = √(ab)." *pentru că* h > 0, deci h² = ab dă h = √(ab)
### B. Ca în caiet (nou)
**Ipoteză:** triunghi dreptunghic înscris în semicerc, înălțimea h împarte diametrul în a și b. **Concluzie:** h = √(ab).
1. Pitagora în triunghiul mare: (a + b)² = c² + d².
2. Pitagora în cele două triunghiuri mici: c² = h² + a², d² = h² + b².
3. Înlocuim: a² + 2ab + b² = 2h² + a² + b², deci h² = ab.
4. h > 0, deci h = √(ab).
### C. Varianta academică
**Teoremă.** Într-un triunghi dreptunghic, înălțimea dusă din vârful unghiului drept este media geometrică a proiecțiilor catetelor pe ipotenuză.
**Ipoteză.** ΔABC, ∢A = 90°, AH ⊥ BC, H ∈ (BC), BH = a, HC = b, AH = h; AB = c, AC = d.
**Concluzie.** h = √(ab).
1. ΔABC dreptunghic în A: (a + b)² = c² + d² (Pitagora).
2. ΔAHB și ΔAHC sunt dreptunghice în H: c² = h² + a², d² = h² + b².
3. Adunând: c² + d² = 2h² + a² + b². Cu pasul 1: a² + 2ab + b² = 2h² + a² + b², deci h² = ab.
4. h > 0 ⇒ h = √(ab). ∎

⚠ *Observație:* lecția are aceeași concluzie ca „teorema înălțimii". Aplicația prezintă situația printr-un triunghi înscris în semicerc; academic am formulat-o direct pe triunghi dreptunghic (ΔABC, ∢A = 90°), fiindcă „înscris într-un semicerc ⇒ unghi drept" vine din capitolul Cercul. Dacă preferi pe semicerc, o rescriu.

## 9. Ecuația x² = a
### A. Demonstrația animată (ex.: x² = 25)
**Ipoteză:** a > 0.
**Concluzie:** x² = a ⟺ x = √a sau x = −√a.
1. „Căutăm numerele cu pătratul 25." *pentru că* acesta e sensul ecuației
2. „Pătratul unui număr este pătratul modulului său: |x|² = 25." *pentru că* x² și (−x)² sunt egale, deci x² = |x|²
3. „|x| = √25 = 5." *pentru că* |x| ≥ 0, iar singurul număr ≥ 0 cu pătratul 25 este √25
4. „x = 5 sau x = −5." *pentru că* pe axă, două puncte sunt la distanța 5 de zero
Varianta 2 (x² = 7): trei pași, aceleași motive; ultimul spune „soluțiile sunt opuse" *pentru că* au aceeași distanță față de zero.
### B. Ca în caiet (nou)
**Ipoteză:** a > 0. **Concluzie:** x² = a ⟺ x = ±√a.
1. x² = |x|².
2. |x|² = a, |x| ≥ 0, deci |x| = √a.
3. x = √a sau x = −√a.
### C. Varianta academică
**Teoremă.** Pentru a > 0, ecuația x² = a are în ℝ exact două soluții: √a și −√a.
1. x² = |x|² (dacă x ≥ 0, |x| = x; dacă x < 0, |x|² = (−x)² = x²).
2. Deci |x|² = a. Cum |x| ≥ 0, unicitatea radicalului dă |x| = √a.
3. Dacă x ≥ 0: x = √a; dacă x < 0: x = −√a.
4. Reciproc, (√a)² = a și (−√a)² = a, deci ambele sunt soluții. ∎

⚠ *Lacună:* lecția nu spune în demonstrație ce se întâmplă pentru a = 0 (o soluție) și a < 0 (nicio soluție). Nu schimb nimic fără OK.

---

## Rezumat

| Lecția | Ce s-a schimbat | De decis |
|---|---|---|
| Asemănare 1–7 | „pentru că" real; „Ca în caiet" nou; academică nouă | ⚠ L2: verificare doar în caz particular (teorema se admite); L4: trecerea la proporții derivate; L6: cazul unghi obtuz; L7: ipotezele modelului |
| Numere reale 1–9 | ipoteză/concluzie formulate de mine; „pentru că" real; „Ca în caiet" nou; academică nouă | ⚠ formularea generală a regulii; L2 nu demonstrează irationalitatea; L8 academic pe triunghi dreptunghic; L9 cazurile a = 0, a < 0 |

**Notă tehnică (pentru când intră în cod):** la Numere reale demonstrațiile au două variante cu număr diferit de pași (de exemplu lecția 9 are 4 pași și 3 pași). „Pentru că" se pune pe fiecare pas al fiecărei variante; scriu eu motivele pentru varianta 2 pe același model și ți le arăt la verificare.
