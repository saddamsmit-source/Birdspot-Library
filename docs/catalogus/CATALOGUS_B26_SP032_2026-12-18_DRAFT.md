# Cataloguscontrole 597 · B26 · sp032 Glanskop (*Poecile palustris*)

| | |
|---|---|
| Opdracht | Eigenaar 18-12-2026: B25 afronden en B26 sp032 Glanskop volgens de cataloguswerkwijze. Daarbij: roep, snavelvlek, wangcontrast en vleugelpaneel afstemmen op de geaccepteerde Matkop-tekst; beperkingen bij juvenielen, slecht licht en stille vogels; B25-7 corrigeren in de gedeelde bron BB_MATGLANS (Britse vogels); nagaan waar de bronvermelding zichtbaar wordt; aanpassingen aan het vergelijkingsontwerp alleen als voorstel |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief |
| Basis | `b574b8fe4194b881e5d4cf540bc6914fbaff87be` (B25-afronding). Lokaal = remote = PR-head; werkboom schoon |
| Omvang | sp032: `species.js` (record), Leefwijze (`species_life.json` → `speciesLife.js`), kennisprofiel (`knowledge.json` → `speciesKnowledge.js`). Gedeelde bron: alleen BB_MATGLANS (metadata). Ongewijzigd: vergelijkingsdata, suggesties, kaart, ontwerp, appwerking, schema, tests, generatoren, media en `APP_VERSION` |
| Status | **GEACCEPTEERD ALS CATALOGUSCHECKPOINT** op B26-R2 `232b57aed6fcc525f1202c8887d3a249f7fd159a` (eigenaar 18-12-2026, na onafhankelijke eindcontrole; §12). CI 64/64. 32/597 geaccepteerd; release HOLD |

## 1. Bronnen (gelezen 18-12-2026)

| Code | Bron | Reikwijdte | Leesstatus |
|---|---|---|---|
| VB_GLANSKOP | Vogelbescherming, Glanskop | Nederland | live |
| SOV_GLANSKOP | Sovon, stats.sovon.nl/stats/soort/14400 | Nederland | live |
| BZH_GLANSKOP | Blasco-Zumeta & Heinze, 14400 Marsh Tit (identificatie, sexing, ageing, rui) | Europa, in de hand | live |
| BB_MATGLANS | Broughton (2009), *British Birds* 102: 604–616 | **Verenigd Koninkrijk** | live (17-12-2026, volledige kopie) |
| BTO_MATGLANS_RM | BTO Ringers' Manual, Separating Marsh and Willow Tits | VK, in de hand | live (17-12-2026) |
| BTO BirdFacts Marsh Tit | biometrie, broedgegevens, VK-status | VK | live (alleen in `guideReview`) |
| VB_MATKOP | Vogelbescherming, Matkop (voor de afstemming) | Nederland | live (17-12-2026) |
| GBIF | species/2487843: *Poecile palustris* (Linnaeus, 1758), ACCEPTED | taxonomie | opgeslagen kopie 06-12-2026 |
| ANWB | — | — | **NOT TESTED** (B01-1) |

## 2. Claims per veld (oud → nieuw)

Legenda: **B** = bevestigd · **C** = gecorrigeerd · **O** = open.

| Veld (scherm) | Oud | Nieuw | Bron |
|---|---|---|---|
| `nameSci`, `nameEN`, `family`, `category`, `status`, `months`, `breeding`, `redList` | *Poecile palustris* · Marsh Tit · Mezen · standvogel · "Standvogel · jaarrond" · jan–dec · ja · geen | **B** | GBIF; SOV ("echte standvogel"; geen Rode Lijst-vermelding); VB |
| `frequency` | schaars | **B met kanttekening** (O, B26-5) | 14.000–17.000 paren; VB "vrij talrijke broedvogel"; zie B25-5 |
| `regions` | bos | **bos, duinen** | SOV: ruim verspreid in de Hollandse duinen |
| `fieldmarks` | bruingrijs, zwarte kap, lichte wang; roep helpt | zwarte kap meestal met glans; kleine, scherp begrensde kinvlek; witte wang scherp afgezet tegen grijsbruine halszijde; vleugel zonder lichte baan; tegenover Matkop: meestal lichte vlek aan de bovensnavelbasis en vooral de explosieve 'psie-tjeh'-roep; kapglans en kinvlek onbetrouwbaar; deel toont vleugelcontrast; jonge vogels, slecht licht en stille vogels onzeker; kenmerken combineren | VB_GLANSKOP, BB_MATGLANS, BTO_MATGLANS_RM; zelfde opbouw als de geaccepteerde Matkop-tekst (B25) |
| `size` | ca. 12–13 cm · 18–19 cm · 10–13 g (spanwijdte en gewicht verborgen) | **ongewijzigd** | lengte §1.1 VB 12–13 + BZH 11–12 = 12–13 (bestaand); BTO volwassen 9,6–11,8 g (5e–95e percentiel, n=991, VK) als bronvermelding (B26-2) |
| `plumage.adult_m` + badge | hetzelfde veldkleed | hetzelfde kleed (kap, kinvlek, wang, rug, onderdelen); alleen uiterste vleugelmaten in de hand wijzen op het geslacht (man > 66 mm, vrouw < 64 mm). Badge "Man en vrouw lijken op elkaar" blijft | BZH |
| `plumage.juv` | doffere kap en bef; "in goed zicht" spitsere staartpunten | doffe matzwarte kap en kinvlek, net als jonge Matkop tot ca. eind september; wangen bij beide schoon tot de jeugdrui grotendeels klaar is; spitse staartpennen **in de hand** (niet "in goed zicht"); roep geeft het meeste houvast | BZH, BB_MATGLANS |
| `plumage.jaarling` | leeg | spitse, meer gesleten staartpennen; vernieuwde afgerond en contrasterend; meestal ruigrens binnen de grote dekveren; adult afgerond, helder zwart, zonder ruigrens; **in de hand, aanvullend** | BZH |
| `distribution` | oudere loofbossen; hogere zandgronden en Hollandse duinen | opgaand loofbos, liefst grotere gevarieerde oude loof- of gemengde bossen van minstens 4 ha; ruim verspreid in de Hollandse duinen en op de hogere zandgronden, sterk uitgebreid in West-Drenthe; zeldzaam in Noord-Brabant en Limburg ten westen van de Maas; 14.000–17.000 broedparen (2018–2020); winter max. 40.000–50.000 (2012/13–2014/15) | SOV, VB |
| `guideReview` | 3 bronnen | 7 bronnen, notitie (lengte, BTO-gewicht, Britse percentages), datum 18-12-2026; `similarSexes` en `dimensions` ongewijzigd | — |
| `photoTip` | zijkant kop in zacht licht; reflectie misleidt | **B** | sluit aan op BB_MATGLANS |
| Leefwijze `period`, `eggs`, `incubation`, `fledging`, `broods`, `nest` | vanaf half apr · 6–9 (5–11) · 13–14 d · 18–19 d (+15 d gevoerd) · meestal 1, soms 2 · holte in vermolmd hout | **B** (afwijkingen B26-3) | VB; SOV eileg eind maart–eind april, 7–10 eieren, 1 broedsel; BTO 7–9, 14–16 d, 18–21 d (VK) |
| Leefwijze `diet` | zomer ongewervelden, winter zaden | + onregelmatig op de voedertafel, niet kieskeurig | VB |
| Leefwijze `behaviour` | voorraden; ouder loofbos | verstopt af en toe voedsel als wintervoorraad; in de winter soms met groepjes verwante mezen | VB |
| Leefwijze `migration` | standvogel; "vooral jonge vogels" zwerven lokaal | echte standvogel; in de nazomer lokale verplaatsing; waarnemingen tientallen km van broedplaatsen zeer bijzonder. "Vooral jonge vogels" vervalt (geen bron) | SOV, VB |
| Leefwijze `voice` | roep 'pstie-toe'; zang tiu, brabbelend | roep explosief, niezend 'psie-tjeh', vaak herhaald, nooit de nasale 'dèèh'-reeks van Matkop; zang metaalachtig 'tiu-tiu-tiu-tiu', ook een ratelender type | VB_GLANSKOP, VB_MATKOP, BB_MATGLANS. **Niet zichtbaar** (B26-4) |
| Profiel | — | summary, keyMarks (+ wangcontrast), caution (juveniel, licht, stil), critical afgestemd op sp031 met percentages, detail geslacht en leeftijd, habitat, status (voorkomen, aantal, trend), life, voice; `similar` ongewijzigd | idem |

## 3. Afstemming met de Matkop-tekst en beperkingen

| Kenmerk | Glanskop (B26) | Matkop (B25, geaccepteerd) | Beperkt bij |
|---|---|---|---|
| Roep | explosief 'psie-tjeh' | nasaal 'dèèh' na 'tsi-tsi' | **stille vogel**: valt weg; beide teksten noemen de roep het sterkste kenmerk |
| Snavelvlek | meestal lichte vlek (97%) | geen vlek (96%) | **slecht licht** en reflectie; juvenielen; op afstand |
| Wangcontrast | scherpe overgang (94%) | geen scherpe overgang (87%) | **juvenielen** (schone wangen tot de jeugdrui klaar is); overbelichting |
| Vleugelpaneel | meestal egaal; 59% toont enig contrast | lichte baan op armpennen | tegenlicht en glans op veerranden; gesleten Matkop zonder paneel |
| Kapglans / kinvlek | onbetrouwbaar | onbetrouwbaar | altijd; **juvenielen** van beide met doffe kap tot ca. eind september |

Beide teksten volgen dezelfde opbouw: kenmerken, onderscheid met de andere soort en de waarschuwing om kenmerken te combineren en onzekere vogels open te laten. Percentages staan in Meer kenmerken en worden daar als "Britse metingen" benoemd.

**Geluid (B20-7).** sp032 heeft één opname (zang). Daarom is de geluidstekst verborgen: de gewijzigde roep- en zangtekst staat op geen scherm, vóór noch na (B26-4). De roep staat wel in Snel herkennen (Overzicht) en in Meer kenmerken.

## 4. B25-7 · gedeelde bron BB_MATGLANS

| Veld | Oud | Nieuw |
|---|---|---|
| `register` | NL07 | EU · Verenigd Koninkrijk |
| `label` | Broughton (2009) — Matkop en Glanskop in Britain | Broughton (2009) — Identification of Marsh Tit and Willow Tit, British Birds 102: 604–616 |
| `scope` | Nederland | Verenigd Koninkrijk (Britse vogels; veld, foto en in de hand) |
| `edition` | online bron, geraadpleegd 14-11-2026 | British Birds 102 (2009): 604–616; volledig gelezen 17-12-2026 via een kopie |
| `confirms` | rol van roep, snavelvlek, … | met de percentages per kenmerk |
| `checked` | 2026-11-14 | 2026-12-18 |

**Waar de bronvermelding zichtbaar wordt.**
- `KNOWLEDGE_SOURCES` wordt in de app alleen gebruikt om te controleren of `similar`-bronnen een URL hebben (`detailSections.js`, `sourcedLookalikes`). Bronlabels en -scope worden niet getoond (`knowledgeSections.js`: "worden niet als optionele bronlijst getoond").
- `guideReview.sources` en `guideReview.note` worden ook niet getoond (zie B22-R1).
- Op geen enkel scherm van sp031 of sp032 staat "Broughton" of "Britain", vóór noch na. De Britse context is wel zichtbaar via de tekst "In Britse metingen…" in Meer kenmerken (sp031 sinds B25, sp032 nieuw).
- Het bronregister wijzigt alleen voor BB_MATGLANS; andere bronnen zijn gelijk (vergelijking `KNOWLEDGE_SOURCES` vóór/na).

## 5. Bestaande vergelijking (beide richtingen, 320/390)

| Paar | Route | Inhoud | Oordeel |
|---|---|---|---|
| sp032 → sp031 | eerste suggestie | Volwassen: Bovensnavelbasis / Gevouwen vleugel / Contactroep; Jonge vogels: Kap / Snavelhoeken | juist en in lijn met de nieuwe teksten |
| sp031 → sp032 | eerste suggestie | idem | idem |

- Vastgelegde vergelijkingsgegevens vóór = na. Suggesties ongewijzigd: sp032 → [sp031, sp033]; sp031 → [sp032, sp033].
- Schermen: 3 van 4 pixelgelijk. sp031 → sp032 op 390 px wijkt af in de rolknoppenbalk, met maximaal 2/255 kleurverschil (anti-aliasing).
- Het voorstel uit B25-6 (wangrij en tip over kap/bef en juvenielen) dekt ook de Glanskop-richting. Aanvullend voorstel: `b26/VOORSTEL_VERGELIJKING_GLANSKOP.md` (niet gebouwd).

## 6. Kaart

Filters als B16–B25. Peildata: jaarlaag 08-11-2026, maandlaag 03-12-2026. GBIF opnieuw bevraagd op 18-12-2026. GBIF-sleutel 2487843.

| Controle | Uitkomst |
|---|---|
| Jaartotaal | jaarlaag 38 vakken (≥ 5), som 3.508; GBIF 3.544 (+36, vakken onder de drempel) |
| Maandtotalen | GBIF jan 406 · feb 377 · mrt 426 · apr 313 · mei 257 · jun 148 · jul 166 · aug 215 · sep 251 · okt 322 · nov 287 · dec 376. **12/12 binnen de maandband** (bijv. mrt 410–458) |
| Vakcontrole (live min jaarlaag) | 1100: 420 → 420 (0) · 1102: 352 → 332 (−20) · 1104: 335 → 281 (−54) · 1103: 275 → 206 (−69) |
| Binnen de app | jaar- en maandlaag verschillen in 1102 (352 tegen 326) en 1103 (275 tegen 283) |
| B01-8 | vakafwijkingen vastgelegd; totalen sluiten |

Bewijs: `b26/kaartcontrole_gbif_maanden.json`. Kaartdata en -logica zijn ongewijzigd.

## 7. Schermbewijs (lokaal Chromium, 320 en 390)

Route en script als B25 (`b26/script/capture.py`). Vóór = `b574b8f` (worktree), na = kandidaat.

| Scherm | Na (320 en 390) |
|---|---|
| Overzicht | nieuwe Snel herkennen (kap, kinvlek, wang, vleugel, snavelvlek, roep, beperkingen, combineren) |
| Herkenning | Volwassen, Juveniel en Jaarling (nieuw); Meer kenmerken met "Britse metingen", geslacht en leeftijd; Zang en roep: alleen zangopname (B20-7) |
| Leefwijze | voedsel, gedrag, trek nieuw |
| Waar | nieuwe verspreidingstekst; leefgebied + Duinen; kaart gelijk |
| Overloop / fouten | 0 paginafouten vóór en na; overloopmeting vóór = na |

## 8. Controles

| Controle | Uitkomst |
|---|---|
| 597-vergelijking t.o.v. `b574b8f` (`b26/diff597.json`) | 597 = 597. Soortrecords: alleen sp032 (`regions`, `fieldmarks`, `plumage.adult_m`, `plumage.juv`, `plumage.jaarling`, `guideReview`, `distribution`). Leefwijze en kennisprofielen: alleen sp032. Bronregister: alleen BB_MATGLANS. Vergelijkingsdata, suggesties (0/597) en kaart gelijk |
| Generatoren | `build_knowledge.py --check`: 108 profielen, 535 bronnen, gelijk. `build_life.py`: alleen sp032 |
| Node | 76/76 PASS |
| Browser | 13/14 PASS bij de eerste run; `aviandra_month_map` faalde op de bekende flake (r. 106, scroll-assertie na Vogelfotografie → terug; ook op basiscommits gezien, B23-R1), 1e herhaling faalde ook, 2e herhaling PASS |
| CI | zie PR-checks op de eind-SHA |

## 9. Open punten B26

| ID | Punt | Eerstvolgende controle |
|---|---|---|
| B26-1 | Percentages uit Britse vogels; geen Nederlandse meetreeks (gelijk aan B25-1) | NL-bron |
| B26-2 | Spanwijdte 18–19 cm en gewicht 10–13 g: herkomst onbekend, verborgen; bronvermelding BTO 9,6–11,8 g (n=991, VK) | maatbeslissing B20-1 |
| B26-3 | Broedgegevens: eileg VB vanaf half april tegen SOV eind maart–eind april; eieren VB 6–9 (5–11), SOV 7–10, BTO 7–9 (2–11); broedduur BTO 14–16; broedsels VB 1–2, SOV 1. App houdt VB | eigenaarbesluit |
| B26-4 | Roep- en zangtekst niet zichtbaar door de zangopname (B20-7) | besluit B20-7 |
| B26-5 | `frequency` 'schaars' tegen VB "vrij talrijke broedvogel"; klassegrenzen (B25-5) | eigenaarbesluit |
| B26-6 | Bronlabels, scope en `guideReview.sources` zijn nergens in de app zichtbaar; de Britse context staat alleen in de tekst | ontwerpbesluit (voorstel) |
| B26-7 | Jaar- en maandlaag verschillen binnen de app in vak 1102 en 1103 | kaartherbouw (B01-8) |
| B26-8 | Leesstatus: ANWB NOT TESTED | — |
| B26-9 | **Opgelost in R2** (§11): titel bij BB_MATGLANS en de `guideReview`-labels van sp031 en sp032 gecorrigeerd naar "Separation of Willow Tit and Marsh Tit in Britain: a review" (R.K. Broughton, *British Birds* 102: 604–616, 2009) | — |
| B01-8 | Vakafwijkingen 1103 (−69), 1104 (−54), 1102 (−20) | kaartherbouw |

B25-7 is opgelost in deze ronde (§4).

Teller: technisch getoetst **32** · eigenaar geaccepteerd 31 · 0 volledig geverifieerd. Volgende ID: sp033.

## 10. Revisie B26-R1 (18-12-2026)

Opdracht eigenaar: twee herkenningsteksten van sp032 aanscherpen. Herstelpunt `9d7a310c6dfd8d96c0437d4a45efce164b574b7a` (lokaal = remote = PR-head; geen eerdere revisie op de tak).

| Veld (scherm) | B26 | B26-R1 | Bron |
|---|---|---|---|
| `fieldmarks` (Overzicht · Snel herkennen) | "…; bruinige vleugel zonder lichte baan. … Kapglans en kinvlek zijn onbetrouwbaar en een deel van de Glanskoppen toont toch enig vleugelcontrast." | "…; de vleugel oogt meestal egaal, maar kan enig licht contrast tonen. … Kapglans en kinvlek zijn onbetrouwbaar." De tweede zin over vleugelcontrast vervalt; die is nu opgenomen in de nieuwe vleugelzin | BB_MATGLANS: 59% van de Glanskoppen toonde enig vleugelcontrast (Britse steekproef) |
| Profiel `critical[0].other` (Herkenning · Meer kenmerken, Matkop-zijde) | "…; bovensnavel zonder lichte vlek; …" | "…; meestal geen lichte vlek aan de bovensnavelbasis; …" | BB_MATGLANS: de vlek ontbrak bij 96% van de Matkoppen (Britse steekproef) |

**Ongewijzigd:**
- de roep als sterkste kenmerk (`critical.this`, Snel herkennen);
- de voorwaarde "zijaanzicht bij egaal licht" (`critical.conditions`);
- de percentages met Britse context (`critical.exceptions`: "In Britse metingen…");
- de bronscope BB_MATGLANS (B25-7, B26).

Het voorstel voor een nieuw vergelijkingsblok blijft apart (`b26/VOORSTEL_VERGELIJKING_GLANSKOP.md`).

**Bevinding bronlabel (B26-9).** De artikelpagina van British Birds geeft als titel "Separation of Willow Tit and Marsh Tit in Britain: a review" (BB 102: 604–616, 2009). Het label van BB_MATGLANS en de `guideReview`-labels van sp031 en sp032 noemen "Identification of Marsh Tit and Willow Tit". Dat label is in R1 niet aangepast, omdat de commit tot twee teksten beperkt blijft. Labels zijn in de app niet zichtbaar (B26-6).

| Controle | Uitkomst |
|---|---|
| 597-vergelijking t.o.v. `9d7a310` (`b26/r1/diff597.json`) | 597 = 597. Soortrecords: alleen sp032 `fieldmarks`. Kennisprofielen: alleen sp032 (`critical[0].other`). Leefwijze, vergelijkingsdata, suggesties (0/597) en kaart gelijk |
| Schermen 320/390 (`b26/r1/voor`, `b26/r1/na`) | Overzicht: "de vleugel oogt meestal egaal, maar kan enig licht contrast tonen" zichtbaar, "vleugel zonder lichte baan" weg. Herkenning · Meer kenmerken: "meestal geen lichte vlek aan de bovensnavelbasis" zichtbaar, "bovensnavel zonder lichte vlek" weg; 59% en 96% blijven staan. Leefwijze en Waar vóór = na. 0 paginafouten; overloopmeting vóór = na |
| Vergelijkingen | Glanskop ↔ Matkop, beide richtingen, 320/390: vastgelegde gegevens gelijk. 3 van 4 schermen pixelgelijk; sp031 → sp032 390 alleen in de rolknoppenbalk (2/255, anti-aliasing, zoals B26). Geen zichtbare doorwerking van de tekstcorrectie in de vergelijking: die toont geen profiel- of Snel-herkennentekst |
| Generatoren | `build_knowledge.py --check` OK |
| Tests en CI | op de eind-SHA van deze levering; zie PR-rij B26-R1 |

Open punten na R1:
- B26-9 nieuw (bronlabel BB_MATGLANS).
- Overige punten ongewijzigd.
- Teller blijft 31/597.

## 11. Revisie B26-R2 (18-12-2026)

Opdracht eigenaar: één commit met twee goedgekeurde correcties. Basis en herstelpunt `839e564842a76175c85218632b0a4f5a5652015e` (lokaal = remote = PR-head; writerclaim actief; werkboom schoon).

| Veld | Oud (op 839e564) | Nieuw |
|---|---|---|
| sp032 `fieldmarks` (Overzicht · Snel herkennen) | "…grijsbruine halszijde; de vleugel oogt meestal egaal, maar kan enig licht contrast tonen. Tegenover Matkop: meestal een lichte vlek aan de bovensnavelbasis en vooral de explosieve, niezende ‘psie-tjeh’-roep. …" | "…grijsbruine halszijde. De vleugel kan egaal ogen of een lichte baan tonen. De roep geeft meer houvast: tegenover Matkop een explosief, niezend ‘psie-tjeh’. Daarnaast heeft de Glanskop meestal een lichte vlek aan de bovensnavelbasis. …" De zin na de vleugelzin is aangepast, omdat de roep anders twee keer als kenmerk werd genoemd; de inhoud (roep, snavelvlek) is gelijk |
| sp032 `guideReview.sources` (label) | "Broughton (2009) — Identification of Marsh Tit and Willow Tit, British Birds 102: 604–616 (Britse vogels)" | "R.K. Broughton (2009) — Separation of Willow Tit and Marsh Tit in Britain: a review, British Birds 102: 604–616 (Britse vogels)" |
| sp031 `guideReview.sources` (label) — enige wijziging sp031 | "Broughton (2009) — Identification of Marsh Tit and Willow Tit, British Birds 102: 604–616" | "R.K. Broughton (2009) — Separation of Willow Tit and Marsh Tit in Britain: a review, British Birds 102: 604–616" |
| Bron BB_MATGLANS (`label`, `edition`) | label met "Identification of …"; editie zonder titelcontrole | label met de juiste titel en auteur; editie aangevuld met "titel en auteur gecontroleerd 18-12-2026 (B26-R2)". Scope "Verenigd Koninkrijk (Britse vogels …)" ongewijzigd |

**Bronpassage.** De eerste pagina van het artikel toont de titel "Separation of Willow Tit and Marsh Tit in Britain: a review", de auteur "Richard K. Broughton" en de regel "© British Birds 102 • November 2009 • 604–616". Gelezen in de volledige kopie die ook in B25 is gebruikt (naturamediterraneo.com). De door de eigenaar genoemde CiteSeerX-kopie gaf twee keer een ophaalfout en is daarom niet gelezen.

**Behouden:**
- de Britse onderzoekscontext en de percentages in Meer kenmerken (59% vleugelcontrast bij Glanskop, 96% zonder snavelvlek bij Matkop);
- de snavelzin uit R1 ("meestal geen lichte vlek aan de bovensnavelbasis");
- de geaccepteerde soorttekst van sp031 en de trendcorrectie op `839e564`.

| Controle | Uitkomst |
|---|---|
| 597-vergelijking t.o.v. `839e564` (`b26/r2/diff597.json`, uitgebreid met bronregister en velden per soort) | 597 = 597. Soortrecords: sp031 (`guideReview.sources`) en sp032 (`fieldmarks`, `guideReview.sources`). Bronregister: alleen BB_MATGLANS. Leefwijze, kennisprofielen, vergelijkingsdata, suggesties (0/597) en kaart gelijk |
| Glanskop 320/390 (route Soorten → zoeken "Glanskop" → lijstrij sp032 → soortkaart; `b26/r2/voor`, `b26/r2/na`) | Overzicht: nieuwe vleugelzin zichtbaar, "meestal egaal, maar kan enig licht contrast tonen" weg. Herkenning · Meer kenmerken: inhoud identiek vóór en na (59%, 96%, snavelzin R1). Leefwijze en Waar vóór = na. 0 paginafouten; overloopmeting vóór = na |
| Bronlabels | "Separation" en "Identification" staan op geen scherm, vóór noch na; labels worden in de app niet getoond (B26-6) |
| Matkop sp031 (zelfde route, alle tabbladen inclusief Status en trend, 320/390; `b26/r2/sp031/`) | paneelteksten en kaarten vóór = na; 0 paginafouten |
| Vergelijkingen Matkop ↔ Glanskop, beide richtingen, 320/390 | vastgelegde gegevens gelijk. 3 van 4 schermen pixelgelijk; sp032 → sp031 390 wijkt alleen af in de rolknoppenbalk (2/255, anti-aliasing, zoals R1) |
| Generatoren | `build_knowledge.py --check`: 108 profielen, 535 bronnen, gelijk |
| Node | 76/76 PASS |
| Browser | 14/14 PASS bij de eerste run, geen herhalingen |
| CI | 64/64 op `232b57aed6fcc525f1202c8887d3a249f7fd159a`. Herhaalde jobs: browser 1× (time-out op de splash-knop in `test_signature_phase2`) en species-data 2× (thumbnail-assert sp092 in `test_personal_guide` r. 149). Beide staan los van de gewijzigde data; de test slaagt lokaal en slaagde op `839e564` |

Open punten na R2:
- B26-9 opgelost.
- B26-1 t/m B26-8 ongewijzigd.
- Teller blijft 31/597.

## 12. Eigenaarakkoord B26 (18-12-2026)

| | |
|---|---|
| Besluit | Eigenaar accepteert B26 sp032 Glanskop, inclusief R1 en R2, als **cataloguscheckpoint** op `232b57aed6fcc525f1202c8887d3a249f7fd159a` na de onafhankelijke eindcontrole van B26-R2 |
| Grondslag | GitHub 64/64 checks geslaagd op `232b57aed6fcc525f1202c8887d3a249f7fd159a` (herhaalde jobs zie §11) |
| Gecontroleerd vóór vastleggen | Lokaal = remote = PR-head #490 = `232b57aed6fcc525f1202c8887d3a249f7fd159a`; writerclaim Claude actief, alleen deze tak; werkboom schoon |
| Behouden | Trendcorrectie Matkop op `839e564` (B25 §10) en bronlabelcorrectie sp031 (B26-9) blijven geaccepteerd; de soorttekst van sp031 is ongewijzigd |
| Open (gedocumenteerd) | B26-1 t/m B26-8 en B01-8 blijven open |
| App | sp032 in de wachtrij voor de volgende geautoriseerde appintegratie (met sp023–sp031). Geen appintegratie in deze ronde |
| Teller | **32/597 eigenaar geaccepteerd** · 0 volledig geverifieerd · release HOLD |
| Datawijziging | geen |
