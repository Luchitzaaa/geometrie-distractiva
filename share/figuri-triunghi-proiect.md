# Figuri pentru exercițiile din Triunghi (proiect, nimic nu e în cod)

Regula mea: figura arată doar ce spune enunțul (puncte, laturi date, unghiul cerut cu „?”). Nu arată răspunsul.
Valorile din figură sunt cele din enunțul generat (aceleași numere). Nu schimb niciun enunț, număr sau răspuns.
Scrie OK, sau corectează sub „→ corectat”. Unde scrie „fără figură”, spune dacă ești de acord.

## Triunghi: ce este (intro)
| Id | Figura propusă |
|---|---|
| tr-in-perimetru | Triunghi isoscel, baza și laturile egale cu liniuțe, cu cotele {base} cm și {leg} cm. Perimetrul nu e scris. |
| tr-in-echilateral | Triunghi echilateral cu liniuțe pe toate laturile, „P = {P} cm”, o latură cu „?”. |
| tr-in-a-treia | Triunghi cu două laturi cotate {a} și {b}, a treia cu „?”. |
| tr-in-q-exista | Fără figură: variantele sunt seturi de trei numere; figura ar da răspunsul. |
| tr-in-q-laturi | Fără figură: figura ar arăta tipul triunghiului, adică răspunsul. |
| tr-in-q-unghiuri | Fără figură (aceeași ca mai sus). |
| tr-in-q-mediana | Triunghi cu A, B, C, M mijlocul lui BC și segmentul AM punctat. Întrebarea e despre numele segmentului. |

## Suma unghiurilor
| Id | Figura propusă |
|---|---|
| tr-al-treilea | Triunghi cu unghiurile din A și B cotate {a}° și {b}°, unghiul din C cu „?”. |
| tr-exterior | Triunghi ABC cu BC prelungită dincolo de C; ∢A și ∢B cotate, unghiul exterior din C cu „?”. |
| tr-raport | Fără figură: unghiurile sunt date doar prin raport. |
| tr-q-exterior | Triunghi cu ∢C = {c}° și unghiul exterior din C cu „?”. |
| tr-q-echi | Triunghi cu un unghi {a}° și celelalte două marcate egale, cu „?”. |
| tr-q-obtuze | Fără figură (întrebare de principiu). |

## Isoscel
| Id | Figura propusă |
|---|---|
| tr-iso-baza | Triunghi cu AB = AC (liniuțe), ∢A = {v}°, ∢B cu „?”. |
| tr-iso-varf | Triunghi isoscel cu unghiurile de la bază {b}°, unghiul din vârf cu „?”. |
| tr-iso-latura | Triunghi isoscel cu baza {b} cm, perimetrul {P} cm, o latură egală cu „?”. |
| tr-iso-q-baza | Triunghi cu AB = AC, ∢A = {v}°, prelungirea lui BC dincolo de C, unghiul exterior cu „?”. |
| tr-iso-q-bisectoare | Triunghi isoscel cu M mijlocul lui BC, AM trasat, ∢BAC = {v}° și ∢BAM cu „?”. |
| tr-iso-q-unghiuri | Triunghi cu AB = AC marcat; fără valori. |
| tr-iso-q-echi | Fără figură (întrebare de cunoștințe). |

## Dreptunghic
| Id | Figura propusă |
|---|---|
| tr-dr-ascutit | Triunghi cu ∢A = 90° (pătrățel), ∢B = {x}°, ∢C cu „?”. |
| tr-dr-q-ascutit | Triunghi dreptunghic cu un unghi ascuțit {x}°, celălalt cu „?”. |
| tr-dr-mediana | Triunghi dreptunghic cu M mijlocul ipotenuzei, AM trasat. Cotele după enunțul generat. |
| tr-dr-q-mediana | Triunghi cu ∢A = 90°, BC = {BC} cm, M mijlocul lui BC, AM cu „?”. |
| tr-dr-q-isoscel | Triunghi cu ∢A = 90°, ∢B = {x}°, M mijlocul ipotenuzei, AM trasat, ∢MAB cu „?”. |
| tr-dr-30 | Triunghi dreptunghic cu unghi de 30°, cotele după enunț. |
| tr-dr-q-30 | Triunghi cu ∢A = 90°, ∢B = 30°. Fără să marchez ce latură e jumătate din ipotenuză. |

## Pitagora
| Id | Figura propusă |
|---|---|
| tr-pit-cat | Triunghi cu ∢A = 90°, BC = {c} cm, AB = {a} cm, AC cu „?”. |
| tr-pit-q-ip | Triunghi dreptunghic cu catetele {a} și {b} cm, ipotenuza cu „?”. |
| tr-pit-iso | Triunghi isoscel cu AB = AC = {l} cm, BC = {2p} cm, înălțimea din A trasată și cu „?”. |
| tr-pit-q-reciproca | Fără figură: variantele sunt seturi de laturi. |
| tr-pit-q-relatie | Triunghi cu ∢B = 90°; fără valori. Variantele nu cer figură. |

## Aria
| Id | Figura propusă |
|---|---|
| tr-aria-bh | Triunghi cu baza {b} cm și înălțimea {h} cm trasată (cu pătrățel), aria nu e scrisă. |
| tr-aria-dr | Triunghi dreptunghic cu catetele {a}, {b} cm și ipotenuza {c} cm. |
| tr-aria-q-dr | Triunghi dreptunghic cu catetele {a} și {b} cm. |
| tr-aria-h | Triunghi cu BC = {b} cm și înălțimea din A trasată, cu „?”. |
| tr-aria-q-inaltime | Triunghi ABC cu patru segmente din A: înălțime, mediană, bisectoare, o latură. Varianta nu e marcată. |
| tr-aria-q-paralela | Două triunghiuri ABC și DBC cu baza BC comună și A, D pe o paralelă la BC. |

## Cum le pun în cod
Folosesc figurile și stilul care există deja în capitol (puncte, laturi cotate, pătrățel de unghi drept, arc pentru unghiuri).
Figura apare sub enunț, la fel ca la Trapez. Nu are răspunsul în ea. Testele existente (fără NaN, valorile din enunț) le extind și la ele.

## De decis
1. Ești de acord cu cele marcate „fără figură”? (sunt 8)
2. Începem cu secțiunea Isoscel + Dreptunghic (mai ușor de verificat vizual) sau cu toate odată?
