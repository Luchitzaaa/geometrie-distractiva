# Varianta academică: capitolul Cercul (ciornă pentru verificare)

Aceeași teoremă ca la „Demonstrație”, scrisă riguros, în stil de manual, fără explicații pentru începători.
Nu intră în aplicație până nu dai OK. Notațiile: ∢ = unghi, Δ = triunghi, ⌒ = arc, ≡ = congruent.

---

## 1. Coarde egale, unghiuri la centru egale, arce egale (lecția „Elementele cercului”)

**Teoremă.** În același cerc, coardelor congruente le corespund unghiuri la centru congruente și arce congruente.

**Ipoteză.** Cercul 𝒞(O, r); [AB], [CD] coarde, [AB] ≡ [CD].
**Concluzie.** ∢AOB ≡ ∢COD și ⌒AB ≡ ⌒CD (arcele mici).

**Demonstrație.**
1. [OA] ≡ [OB] ≡ [OC] ≡ [OD] (raze ale aceluiași cerc).
2. În ΔAOB și ΔCOD: [OA] ≡ [OC], [OB] ≡ [OD], [AB] ≡ [CD] (ipoteză).
3. Rezultă ΔAOB ≡ ΔCOD (L.L.L.).
4. Din congruență: ∢AOB ≡ ∢COD (unghiuri opuse laturilor congruente [AB] și [CD]).
5. Măsura unui arc este egală cu măsura unghiului la centru corespunzător, deci ⌒AB ≡ ⌒CD. ∎

---

## 2. Perpendiculara din centru pe o coardă (lecția „Coardele”)

**Teoremă.** Perpendiculara dusă din centrul cercului pe o coardă este mediatoarea coardei.

**Ipoteză.** 𝒞(O, r); [AB] coardă; M ∈ [AB], OM ⊥ AB.
**Concluzie.** AM = MB; mai mult, OM² + AM² = r².

**Demonstrație.**
1. OA = OB = r, deci ΔOAB este isoscel cu baza [AB].
2. ΔOMA și ΔOMB sunt dreptunghice în M; OA = OB (ipotenuze) și [OM] comună.
3. Rezultă ΔOMA ≡ ΔOMB (I.C.).
4. Deci AM = MB.
5. În ΔOMA, dreptunghic în M, teorema lui Pitagora dă OM² + AM² = OA² = r². ∎

---

## 3. Coarde egale la aceeași distanță de centru (lecția „Coarde egale și coarde paralele”)

**Teoremă.** Într-un cerc, două coarde aflate la distanțe egale de centru sunt congruente.

**Ipoteză.** 𝒞(O, r); [AB], [CD] coarde; M ∈ [AB], N ∈ [CD]; OM ⊥ AB, ON ⊥ CD; OM = ON.
**Concluzie.** AB = CD.

**Demonstrație.**
1. OA = OC = r.
2. ΔOMA și ΔONC sunt dreptunghice (în M, respectiv N), cu OA = OC (ipotenuze) și OM = ON (catete).
3. Rezultă ΔOMA ≡ ΔONC (I.C.), deci AM = CN.
4. M, N sunt mijloacele coardelor (teorema din lecția „Coardele”), deci AB = 2·AM = 2·CN = CD. ∎

---

## 4. Unghiul înscris (lecția „Unghiul înscris”)

**Teoremă.** Măsura unui unghi înscris în cerc este jumătate din măsura arcului cuprins între laturile sale.

**Ipoteză.** 𝒞(O, r); A, P, C ∈ 𝒞; O situat în interiorul ∢APC.
**Concluzie.** m(∢APC) = ½ · m(⌒AC).

**Demonstrație.**
1. Fie [PD] diametru. Cum O este în interiorul ∢APC, [PD] este în interiorul ∢APC și m(∢APC) = m(∢APD) + m(∢DPC).
2. OA = OP = r, deci ΔAOP este isoscel și ∢OAP ≡ ∢OPA; notăm m(∢OPA) = x.
3. ∢AOD este unghi exterior ΔAOP, deci m(∢AOD) = x + x = 2x.
4. ∢AOD este unghi la centru, deci m(∢AOD) = m(⌒AD) și x = ½ · m(⌒AD); adică m(∢APD) = ½ · m(⌒AD).
5. Analog, m(∢DPC) = ½ · m(⌒DC).
6. Adunând: m(∢APC) = ½ · (m(⌒AD) + m(⌒DC)) = ½ · m(⌒AC). ∎

*Notă:* cazurile „O pe o latură” și „O în exteriorul unghiului” se tratează la „Ca în caiet” (rămân neschimbate).

---

## 5. Tangentele duse dintr-un punct exterior (lecția „Tangenta la cerc”)

**Teoremă.** Segmentele tangente duse dintr-un punct exterior la un cerc sunt congruente, iar semidreapta care unește punctul cu centrul este bisectoarea unghiului lor.

**Ipoteză.** 𝒞(O, r); P exterior cercului; PA, PB tangente, A, B ∈ 𝒞.
**Concluzie.** PA = PB și ∢APO ≡ ∢BPO.

**Demonstrație.**
1. Tangenta este perpendiculară pe raza dusă în punctul de contact: OA ⊥ PA, OB ⊥ PB.
2. ΔOAP și ΔOBP sunt dreptunghice (în A, respectiv B), cu [OP] ipotenuză comună și OA = OB = r.
3. Rezultă ΔOAP ≡ ΔOBP (I.C.).
4. Deci PA = PB și ∢APO ≡ ∢BPO, adică [PO] este bisectoarea ∢APB. ∎

---

## 6. Latura hexagonului regulat (lecția „Poligoane regulate”)

**Teoremă.** Latura hexagonului regulat înscris într-un cerc de rază R este congruentă cu raza: l₆ = R.

**Ipoteză.** Hexagon regulat ABCDEF înscris în 𝒞(O, R).
**Concluzie.** AB = R.

**Demonstrație.**
1. Cele 6 laturi sunt congruente, deci cele 6 arce corespunzătoare sunt congruente, iar fiecare unghi la centru are măsura 360° : 6 = 60°. Deci m(∢AOB) = 60°.
2. OA = OB = R, deci ΔAOB este isoscel; m(∢OAB) = m(∢OBA) = (180° − 60°) : 2 = 60°.
3. ΔAOB are toate unghiurile de 60°, deci este echilateral.
4. Rezultă AB = OA = R. ∎

---

## 7. Aria discului (lecția „Lungimea și aria cercului”)

**Observație.** Varianta animată este o justificare intuitivă (rearanjare și trecere la limită), nu o demonstrație riguroasă; la clasa a VII-a formula se admite și se justifică intuitiv. Propun să rămână fără variantă academică, sau cu textul de mai jos, care spune deschis ce se admite:

**Enunț.** Aria discului de rază r este 𝒜 = πr².

**Justificare (admisă, nu demonstrată).**
1. Discul se împarte în n sectoare congruente. Aria lor totală este aria discului.
2. Sectoarele se aranjează alternat (vârful în sus, vârful în jos): se obține o figură care, pentru n mare, se apropie de un paralelogram cu înălțimea r și baza egală cu jumătate din lungimea cercului, adică πr (lungimea cercului fiind 2πr, ceea ce se admite).
3. Aria paralelogramului este bază · înălțime = πr · r = πr².
4. Prin trecerea la limită (n tot mai mare), aria discului este πr². ∎ (justificare intuitivă)

---

## De confirmat

- Ți se par bune formulările? Mai ales numărul „I.C.” (ipotenuză-catetă) și „L.L.L.”, pe care elevii le cunosc din clasa a VII-a.
- La lecția 7 vrei varianta de mai sus sau nicio variantă academică?
- Lacună notată: la unghiul înscris, animația acoperă un singur caz (O în interiorul unghiului); celelalte două sunt la „Ca în caiet”.
