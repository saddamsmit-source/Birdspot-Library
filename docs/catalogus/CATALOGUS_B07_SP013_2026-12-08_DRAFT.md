# Cataloguscontrole 597 · batch B07 · sp013 (Bosuil)

| | |
|---|---|
| Spoor | Cataloguscontrole 597 (eigenaaropdracht B07, 08-12-2026) |
| Basis en herstelpunt | `4c10fda1e68666378c898caebc6c49194650f112` (B06-R1, CI 64/64, eigenaarakkoord 08-12-2026) |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief |
| Omvang | Alleen sp013. Sp014 Steenuil is de eerstvolgende soort. |
| Beoordelaar | Claude (Opus 5.5) — eigen beoordeling, onafhankelijke controle door ChatGPT volgt |
| Status | **DRAFT — wacht op eigenaarakkoord** · 13/597 behandeld · 12 geaccepteerd · 0 volledig geverifieerd · release HOLD |

## 1. Inventaris vóór de wijziging (app op `4c10fda`, 390 px)

Sp013 heeft geen gidsfoto en dus geen kennisprofiel (KB-01). De app leest alles uit `species.js` (overzicht "Snel herkennen", maten, kleden, verspreiding, leefgebied) en `species_life.json` → `speciesLife.js` (Leefwijze, Zang en roep). Er was geen vergelijking en geen suggestie. Er is geen ander veld dat voorrang krijgt.

Vóór-bewijs: `b07/sp013-overzicht-voor-390.png`, `b07/sp013-herkenning-voor-390.png`, `b07/sp013-status-voor-390.png`, `b07/sp013-waar-voor-390.png`, tekst in `b07/sp013-voor.json`.

## 2. Bronnen (raadpleegdatum 08-12-2026)

| Code | Bron | Gelezen | Toepasbaarheid |
|---|---|---|---|
| SOV_7610 | [Sovon · Bosuil](https://stats.sovon.nl/stats/soort/7610/?language=dutch) | broedpopulatie, trends, winteraantal, Rode Lijst, verspreiding, habitat, nestplaats, eileg, legsel, broedduur, nestjongenfase, vliegvlug, broedsucces, plaatstrouw jongen | Nederland |
| VB_BOSUIL | [Vogelbescherming · Bosuil](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/bosuil) | maten, kleurvarianten, witte druppels, ogen, rust tegen stam, geluid, leefgebied, voedsel, voortplanting, gedrag, trek, status, gelijkende soorten | Nederland |
| VB_RANSUIL | [Vogelbescherming · Ransuil](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/ransuil) | oorpluimen, oogkleur, bovenzijde, houding bij gevaar, roestplaatsen | Nederland |
| BZ_07610 | [Blasco-Zumeta & Heinze · Tawny Owl](https://www.blascozumeta.com/specie_files/07610_ENG_Strix_aluco_aranzadi.pdf) | lengte, sexen, vijf leeftijdsklassen, rui, "black eyes" | Spanje; geen ondersoort |
| BRIS | [Naturalis BRIS · Strix aluco](https://bris.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/taxon.php?id=112405) | "Weight: male 426 g (385-500), female 524 g (415-620) (Dunning, 1993)"; 38 cm | Europa (Dunning) |
| NAT_BE | [Naturalis Birds of Europe · Strix aluco](https://birds-europe.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/nsr_taxon.php?id=130735) | veldkenmerken, vlucht t.o.v. Ransuil, geluid, habitat, voedsel | Europa |
| BTO_BF | [BTO BirdFacts · Tawny Owl](https://www.bto.org/learn/about-birds/birdfacts/tawny-owl) | gewicht 474,1 ± 70,7 g (365–587, n=265), man 396, vrouw 502; legsel, broedduur, uitvliegen 34,5–38,5 d; dons | Groot-Brittannië |
| BTO_OWL | [BTO · Tawny Owl (owls)](https://www.bto.org/learn/about-birds/owls/tawny-owl) | drie kleurvormen, seksen gelijk maar vrouw groter, roepen man/vrouw, duet, uitvliegen 35–39 d | Groot-Brittannië |
| BTO_RING | [BTO · Ringing and nest recording Tawny Owls](https://www.bto.org/sites/default/files/tawny-owl-monitoring-guide.pdf) | leeftijd: eindband slagpennen, handpendekveren 3 vs 2 banden; seksen met formule (1 op 10 fout); takkelen | Groot-Brittannië |
| RSPB | [RSPB · Tawny Owl](https://www.rspb.org.uk/birds-and-wildlife/tawny-owl) | donkere ring rond gezicht, brede afgeronde vleugels, korte staart | Groot-Brittannië |
| BIJ94 | [Bijlsma 1994, Roepactiviteit van een paartje Bosuil. Drentse Vogels 7: 26–30](https://natuurtijdschriften.nl/pub/551973/DRVO1994007001009.pdf) | roepactiviteit per seizoen en nachtdeel, vrouwtjes-hoeroep, "kwiek" bij beide seksen, bedelgeluid jongen, bedelduur | Drenthe, één paar |
| IDB23 | [Natuurtijdschriften, IdB 2023](https://natuurtijdschriften.nl/pub/1026444/IdB2023-3HQweb-33.pdf) | "Na 30-35 dagen verlaten de jongen het nest … takkelingen. Ze kunnen nog niet vliegen" | Nederland; populair-wetenschappelijk, tweede bron |
| GBIF | api.gbif.org, taxonKey 9282206 "Strix aluco Linnaeus, 1758", ACCEPTED | kaartcontrole §6 | Nederland |
| ANWB | — | **NOT TESTED** (passage niet rechtmatig ingezien) | — |

Niet bruikbaar: NHM Tawny owl-pagina (client_error).

## 3. Wijzigingen per veld

| Veld | Was | Nu | Bron | Tabblad |
|---|---|---|---|---|
| `regions` | bos, stedelijk | bos, stedelijk, **agrarisch, duinen** | agrarisch: VB "boerenerven", SOV "open land met knotwilgen"; duinen: VB "plaatselijk ook in duingebieden", SOV verspreiding vanuit de Hollandse duinen | Waar → Leefgebied (Boerenland, Duinen) |
| `fieldmarks` | "Grote ronde kop, bruine streeppatronen, bekende hoeroep." | gedrongen, ronde kop zonder oorpluimen, zwarte ogen; drie kleurvormen met lengtestrepen en witte druppels; korte brede afgeronde vleugels, korte staart; rust tegen stam | VB, NAT_BE, RSPB, BZ | Herkenning → Snel herkennen |
| Lengte | 37–43 cm | **ca. 37–42 cm** | BZ 37–40; VB 40–42; NAT_BE/BRIS 38. 43 cm zonder bron | Herkenning → overzicht |
| Spanwijdte | 81–96 cm | **ca. 93–98 cm** | VB 93–98 (enige gelezen bron; B07-1) | Herkenning → overzicht |
| Gewicht | 385–800 g | **ca. 385–620 g** | BRIS (Dunning 1993): man 385–500, vrouw 415–620; BTO_BF 365–587 (Brits). 800 g zonder bron | Herkenning → overzicht |
| `adult_m` | "Roodbruin of grijsbruin morfisme; sterk gestreept; zwarte ogen; geen oorpluimen; ronde gezichtsschijf" | drie kleurvormen (grijs, donkerbruin, roestrood) met lengtestrepen; witte druppels; donkere rand om gezichtssluier; zwarte ogen; zelfde kleed bij man en vrouw | VB, BTO_OWL, RSPB, BZ | Herkenning → Mannetje |
| `adult_f` | "Gemiddeld groter; verder vergelijkbaar" | zelfde kleed; groter en zwaarder met gewichten per geslacht; overlap; roep als veldkenmerk met voorbehoud | BZ (overlap), BRIS, BTO_OWL, BIJ94 | Herkenning → Vrouwtje |
| `juv` | "Matter; fluffy" | dons; nest na 29–35 d verlaten, vaak nog niet vliegvlug (takkelingen); vliegvlug 6–7 weken; handkenmerken (smalle handpennen, dunne onderbroken eindrand, 3 banden op handpendekveren) | SOV, VB, IDB23, BTO_BF, BTO_RING, BZ | Herkenning → Juveniel |
| `jaarling` | leeg | 2e kj najaar – 3e kj voorjaar: twee generaties vleugelveren | BZ | Herkenning → Jaarling |
| `distribution` | "Loofbossen en parken heel Nederland; ook in steden" | beboste delen van het land, hoogste dichtheden oud loofbos; parken, woonwijken, tuinen, erven, knotwilgen, duinen; 5200–6400 paar (2018–2020); lichte toename sinds 1990 | SOV, VB | Waar → Leefgebied |
| `period` | feb–jun | **jan–jun** | SOV eileg eind januari – eind maart; BIJ94 bedelen tot half juni | Leefwijze (broedmaanden) en overzicht |
| `nest` | "In boomholte of uilenkast" | boomholte, grote nestkast; soms gebouw of oud nest, incidenteel grond; duinen konijnenholen | SOV, VB | Leefwijze |
| `eggs` | 2–4 | "Meestal 2–5 (1–7 mogelijk); eileg eind januari tot eind maart, soms later" | VB 2–4 (1–7); SOV 3–5; BTO_BF 2–3 (Brits) | Leefwijze |
| `incubation` | 28–30 dagen | ongewijzigd | SOV/VB 28–29; BTO_BF 29,6 gem. (typisch 30) | Leefwijze |
| `fledging` | 32–37 dagen | nest na 29–35 d, vaak nog niet vliegvlug (takkelingen); vliegvlug na 6–7 weken; daarna ca. drie weken bedelend | SOV, IDB23, BIJ94 | Leefwijze |
| `broods` | 1 | "1; in voedselarme jaren vaak geen broedsel" | SOV, VB | Leefwijze |
| `diet` | "Muizen, kleine vogels, kikkers en regenwormen" | kleine zoogdieren en vogels tot jonge konijnen en duiven; kikkers, padden, kevers, regenwormen, incidenteel vis | VB; NAT_BE | Leefwijze |
| `behaviour` | rust tegen stam; jaagt vanaf uitkijkpost | + nachtactief; belaagd door gaaien, mezen en zangvogels; verdedigt nest soms agressief | VB, NAT_BE | Leefwijze |
| `migration` | Standvogel | uitgesproken standvogel, langdurige paarband; jongen vanaf de herfst weggejaagd, vestigen zich meestal binnen 10–50 km | VB (50 km), SOV (10 km) | Leefwijze |
| `voice` | man hoe-roep; vrouw "kie-wiek" | man trillende territoriumroep; vrouw "ke-wiek" contactroep, duet, eigen hoeroep; beide "kewik-kewik"; seizoen en nachtdeel; bedelgeluid jongen | VB, BTO_OWL, BIJ94 | Herkenning → Zang en roep |
| Status, maanden, frequentie, broedvogel, Rode Lijst | Standvogel · jaarrond · jan-dec · vrij-algemeen · ja · leeg | **ongewijzigd** | SOV (Rode Lijst "-") | — |

Na-bewijs: `b07/sp013-overzicht-na-390.png`, `b07/sp013-herkenning-na-390.png`, `b07/sp013-status-na-390.png`, `b07/sp013-waar-na-390.png`, tekst in `b07/sp013-na.json`. Alle nieuwe teksten zijn in de app teruggevonden op het genoemde tabblad.

## 4. Leeftijd, kleurvorm, geslacht en geluid: wat helpt in het veld

| Vraag | Antwoord | Veldwaarde |
|---|---|---|
| Kleurvorm | grijs, donkerbruin of roestrood; alle met lengtestrepen | zegt niets over geslacht (BZ: kleed gelijk); geen bron verbindt kleurvorm met leeftijd |
| Geslacht | kleed gelijk; vrouw gemiddeld groter en zwaarder, met overlap; biometrische formule classificeert ca. 1 op 10 fout | in het veld vooral de roep, met voorbehoud: beide seksen kunnen beide roepen (BIJ94, BTO_OWL) |
| Leeftijd | jong: dons, takkeling; daarna alleen op de hand (eindband, handpendekveren, rui-generaties) | uitgevlogen jong in het veld alleen herkenbaar in de takkelingfase en aan bedelgeluid |
| Geluid per context | man: territoriumroep, jaarrond met dip mei–juli; vrouw: "ke-wiek" contact, duet; beide: versnellend "kewik-kewik" bij opwinding; jongen: sjirpend bedelen, ca. drie weken na verlaten nest, steeds meer "ke-wiek" | geluid is het sterkste veldkenmerk 's nachts |

## 5. Vergelijken

| | Vóór | Na |
|---|---|---|
| Eerste suggestie sp013 | geen | Ransuil (sp015) |
| Eerste suggestie sp015 | geen | Bosuil (sp013) |

Nieuw tekstpaar `Bosuil en Ransuil · volwassen · zit en vlucht` (`reciprocalText`), drie rijen:

| Rij | Bosuil | Ransuil | Bron |
|---|---|---|---|
| Volwassen, zittend van voren: kop en ogen | ronde kop zonder oorpluimen; zwarte ogen | lange, vaak opgerichte oorpluimen; oranjegele ogen | NAT_BE, VB_BOSUIL, VB_RANSUIL |
| In vlucht: vleugels en kop | korte, brede, afgeronde vleugels en grote kop | langere, smallere vleugels; kleinere kop | NAT_BE ("differs from the Long-eared Owl by its shorter, broader wings and large head"; Ransuilkant afgeleid), RSPB |
| Bovenzijde | grijs, donkerbruin of roestrood met lengtestrepen en witte druppels | geelbruin en gemarmerd als boomschors | VB_BOSUIL, VB_RANSUIL |

Overlap in de tip: beide bruin en gestreept, nachtactief en overdag verscholen in bomen; Ransuil maakt zich bij gevaar lang en dun (VB_RANSUIL); combinatie van oogkleur, kopvorm en vleugelvorm nodig. Keuze Ransuil: genoemd door VB_BOSUIL en als enige vergeleken door NAT_BE. Velduil (ook genoemd door VB_BOSUIL) niet uitgewerkt: B07-4.

Wijziging buiten de batch: alleen het nieuwe datablok in `guideComparisons.js`; het sp015-soortrecord is ongewijzigd. Beide richtingen op 320 en 390 px: kolomvolgorde volgt de geopende soort, 0 paginafouten, geen overloop (`b07/paar/`). Op 320 px breekt "lengtestrepen" midden in het woord (bekend weergavepunt B06-11).

## 6. Kaart sp013

Bewijs: `b07/kaartcontrole_gbif_maanden.json`. Taxon 9282206 ACCEPTED; filters gelijk aan B01–B06; peildata jaarrond 08-11-2026, maand 03-12-2026, controle 08-12-2026.

| Laag | Uitkomst |
|---|---|
| Maandlaag | 12/12 maandtotalen binnen de band (GBIF 1539 in 2020–2025). Vakken 1100 (150 = 150), 1038 (21 in 13–22), 1360 (28 in 24–36) passen. Vak 1168: 162 tegen 171, verspreid over 8 maanden (1–3 per maand) → B07-6 |
| Jaarrondlaag | som 1497 tegen 1539; 1100 +1, 1038 42 tegen 21, 1360 11 tegen 28, 1168 162 tegen 171 → vaktoewijzing, onder B01-8 |
| Wijzigingen | geen; ontbrekende records niet aantoonbaar, kaartherbouw volgt apart besluit |

## 7. Soortdossier voor eigen foto's en 3D

**sp013 Bosuil** — ca. 37–42 cm, spanwijdte ca. 93–98 cm, ca. 385–620 g (vrouw gemiddeld zwaarder). Gedrongen, grote ronde kop, korte staart.

| Kleed · kijkhoek | Moet zichtbaar zijn | Verhouding |
|---|---|---|
| Volwassen · zittend, voorzijde | ronde kop zonder oorpluimen; gezichtssluier met donkere rand; zwarte ogen; lichtere, donker gestreepte onderzijde | gedrongen, rechtop tegen een stam |
| Volwassen · zittend, achter/zijkant | witte druppels op schouders en vleugels | — |
| Volwassen · in vlucht | korte, brede, afgeronde vleugels; grote kop; korte staart | — |
| Kleurvormen | grijs, donkerbruin, roestrood, alle met lengtestrepen | los van geslacht |
| Nestjong | dons | — |
| Takkeling | jong buiten het nest in de takken, nog niet vliegvlug | — |
| Jong · vleugel (hand) | smalle handpennen; dunne, onderbroken lichte eindrand; handpendekveren met drie banden | alleen op de hand of scherpe foto |
| Tweede kalenderjaar · vleugel | twee generaties vleugelveren | alleen op de hand of scherpe foto |

## 8. Bronverschillen en keuze

| Punt | Bronnen | Keuze en reden |
|---|---|---|
| Trend | SOV: sinds 1990 en laatste 12 jaar "significante toename, <5% per jaar (+)"; VB: sinds 1990 afgenomen, laatste 10 jaar stabiel | SOV: beheerder van de broedvogelmonitoring, tegenstrijdige VB-tekst vermoedelijk verouderd |
| Vliegvlug | SOV 6–7 weken; VB "Na vier weken zijn de kuikens vliegvlug"; BTO 34,5–38,5 d (uitvliegen) | SOV + IDB23: nest na 29–35 d verlaten, vliegvlug later; VB-tekst haalt vermoedelijk nest verlaten en vliegvlug door elkaar |
| Legsel | VB 2–4 (1–7); SOV 3–5; BTO 2–3 | bereik 2–5, uitersten 1–7 |
| Plaatstrouw jongen | SOV binnen 10 km; VB binnen 50 km | beide in de tekst: 10–50 km |

## 9. Open punten B07

| ID | Punt | Kleinste vervolgactie |
|---|---|---|
| B07-1 | Spanwijdte alleen uit VB | Tweede bron |
| B07-2 | Gewicht per geslacht uit Dunning 1993 (Europees) en BTO (Brits); geen Nederlandse meting | Open |
| B07-3 | Trend: VB en Sovon spreken elkaar tegen | Eigenaar: Sovon-keuze bevestigen |
| B07-4 | Velduil als verwarringssoort (VB) niet uitgewerkt | Eigenaar: tweede paar ja/nee |
| B07-5 | Leefgebiedlabels agrarisch en duinen toegevoegd (filters) | Eigenaar: bevestigen |
| B07-6 | Vak 1168: beide lagen 9 onder GBIF | Onder B01-8 |
| B07-7 | Gidsfoto ontbreekt; geen kennisprofiel (KB-01) | Eigenaar |
| B07-8 | ANWB NOT TESTED | Rechtmatig exemplaar |
| B07-9 | Taalweergave EN/DE niet toetsbaar op de catalogustak (geen taalkeuze op deze basis) | Toetsen bij appintegratie |
| B06-11 | Woordafbreking in smalle kolommen op 320 px | Weergavebesluit |
| B01-8 | Kaartvakherbouw | Apart besluit |

## 10. Controles

Zie de overdracht in #490 voor de eind-SHA en CI.

| Controle | Uitkomst |
|---|---|
| Node `tests/*.mjs` | 76/76 PASS |
| `build_life.py`; `build_knowledge.py --check` | PASS (gelijk aan de bron; 108 profielen) |
| Browsertests (9) | 8 PASS bij eerste run; `test_aviandra_month_map` FAIL op fotopositie tijdens de sheet-animatie (bekende flake, ook op de basis), herhaling PASS |
| 597 t.o.v. `4c10fda` | records alleen sp013; suggesties en vergelijkingsinhoud alleen sp013 en sp015 (nieuw paar); 0 fouten |
| Weergave sp013 vóór/na 390 px, paar 320/390 beide richtingen | PASS; 0 paginafouten, geen overloop |
| EN/DE | NOT TESTED (B07-9) |
