# Cataloguscontrole 597 · B33 · sp039 Kneu t/m sp043 Huismus

| | |
|---|---|
| Opdracht | Eigenaar 22-12-2026: B32-R1 afronden en sp039 t/m sp043 samen als één ronde B33 behandelen volgens cataloguswerkwijze §7.1. Per soort brongedragen controle van record, Leefwijze, kennisprofiel en bestaande vergelijkingen; aansluiting tussen Snel herkennen, kleedkaarten, samenvatting, kernkenmerken en details per leeftijd, geslacht en seizoen. Onbewezen of strijdige claims blijven open |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief |
| Basis | `19d570c3be0d29152bec1a2f0a10f152d6e5e6ad` (B32-afronding). Lokaal = remote = PR-head; werkboom schoon |
| Omvang | Alleen sp039–sp043: `species.js` (records), Leefwijze (`species_life.json` → `speciesLife.js`), kennisprofielen (`knowledge.json` → `speciesKnowledge.js`), bronregister (11 nieuwe sleutels, 2 bijgewerkt). Ongewijzigd: vergelijkingsdata, suggesties, kaart, `guideReview`, `seasonal_plumage.json`, statusvelden, media, ontwerp, appwerking, tests, generatoren en `APP_VERSION` |
| Status | **GEACCEPTEERD ALS CATALOGUSCHECKPOINT** op B33-R2 `2bb1acd15d7548761778281d619d325065928e06` (eigenaar 23-12-2026, na onafhankelijke eindcontrole; §15), inclusief B33-R1 en B33-R2. CI 63/64 met eenmalige uitzondering uitsluitend voor deze catalogusacceptatie (B27-8). 43/597 geaccepteerd; appintegratie en uitrol HOLD |

## 1. Bronnen (gelezen 22-12-2026)

| Code | Bron | Reikwijdte | Leesstatus |
|---|---|---|---|
| VB_KNEU, VB_GOUDVINK, VB_APPELVINK, VB_ROODMUS, VB_HMUS | Vogelbescherming Vogelgids (herkenning, geluid, leefgebied, voedsel, broeden, trek, aantallen) | Nederland | live |
| SOV_KNEU (nieuw) | Sovon, stats.sovon.nl/stats/soort/16600 | Nederland | live |
| SOV_GOUDVINK (`checked`) | Sovon, stats.sovon.nl/stats/soort/17100 | Nederland | live |
| SOV_APPELVINK (`checked`) | Sovon, stats.sovon.nl/stats/soort/17170 | Nederland | live |
| SOV_ROODMUS (nieuw) | Sovon, stats.sovon.nl/stats/soort/16790 | Nederland | live |
| SOV_HUISMUS (nieuw) | Sovon, stats.sovon.nl/stats/soort/15910 (naast bestaande SOV_HMUS) | Nederland | live |
| NAT_KNEU, NAT_GOUDVINK, NAT_ROODMUS, NAT_HUISMUS (nieuw); NAT_APPELVINK | Naturalis, Birds of Europe, taxon id 131027, 131043, 131039, 131004, 131045 | Europa | live |
| BZH_KNEU, BZH_APPELVINK, BZH_HUISMUS (nieuw) | Blasco-Zumeta & Heinze, 16600, 17170, 15910 (Identification, Sexing, Ageing, Moult) | Europa (Aragón) | live |
| BZH Goudvink | Blasco-Zumeta & Heinze 17100 | — | **SERVER_ERROR**, niet gelezen (B33-4) |
| BZH Roodmus | — | — | **niet gezocht** (B33-8) |
| BTO_KNEU (nieuw) | BTO BirdFacts Linnet (gewicht, legsel, broedduur, nestjongen) | VK | live; alleen maatbron in dit dossier |
| BTO Bullfinch | BTO BirdFacts (gewicht man 19,9–25,1 g, n=5.639; vrouw 20,4–26,2 g, n=4.158) | VK | live; alleen dossier (gewicht is verborgen) |
| GBIF | species/match (Animalia, Aves): *Linaria cannabina* (Linnaeus, 1758) 8104397; *Pyrrhula pyrrhula* (Linnaeus, 1758) 2494543; *Coccothraustes coccothraustes* (Linnaeus, 1758) 2494329; *Carpodacus erythrinus* (Pallas, 1770) 2494459; *Passer domesticus* (Linnaeus, 1758) 5231190. Alle ACCEPTED, EXACT; Fringillidae, Huismus Passeridae | taxonomie | live |
| ANWB | — | — | **NOT TESTED** (B33-14) |

## 2. Claims per veld (oud → nieuw)

Legenda: **B** bevestigd, ongewijzigd · **C** gecorrigeerd of aangevuld · **O** open punt.

### 2.1 sp039 Kneu (*Linaria cannabina*)

| Veld | Oud | Nieuw | Bron · vindplaats · bewijsgrens |
|---|---|---|---|
| `fieldmarks` | "Kleine vink met grijze kegelsnavel en bruinige rug. Mannetje in broedkleed rood op voorhoofd en borst; vrouwtjes en jongen zijn bruingrijs, gestreept en zonder rood." | **C**: grijze kegelsnavel, warmbruine rug en wit in de vleugel; mannetje in broedkleed karmijnrood voorhoofd en rode borst, na de broedtijd doffer en meer roodbruin; "vrouwtjes en jongen" bruingrijs, zwak gestreept, zonder rood | VB (warmbruine rug, karmijnrode borst en 'baret', na de broedtijd meer roodbruin, vrouwtje zwak gestreept); Naturalis (chestnut mantle; juveniel met witte vleugelvlekken); BZH (wit op buitenvlag P1–3). Test-pin `vrouwtjes en jongen` behouden |
| `size.length` | 12–14 cm | **C: ca. 13–14 cm** | §1.1: VB 13–14 + BZH 12–14 → ondergrens (12,5 → 13), bovengrens 14; nieuw `basis.biometrics` (KV-13/14) |
| `size.wingspan`, `size.weight` (zichtbaar) | 21–25 cm · 15–22 g | **ongewijzigd, O** (B33-1) | Geen twee uitgevers. BTO: 18,8 ± 1,5 g, 5e–95e percentiel 16,5–21,4 g (n=9.714, VK). Verbergen via `guideReview.dimensions` is een eigenaarbesluit |
| `plumage.adult_m` | "Kastanjebruin rug; grijs hoofd; rood voorhoofd en borst (broedkleed); witte vleugelranden" | **C**: kastanjebruine rug, grijze kop en grijs achterhoofd; in broedkleed karmijnrood voorhoofd en karmijnrode borst; zwarte slagpennen met wit langs de buitenste handpennen (taalfout hersteld) | Naturalis ("scarlet forehead and breast, chestnut mantle, greyish sides of head, black flight- and tail feathers"); VB (grijs achterhoofd); BZH Sexing |
| `plumage.adult_f` | bruingrijs, lichte streping | **C**: zwak gestreepte kruin en borst, bruingrijs achterhoofd, geen rood | VB |
| `plumage.juv` | "Bruin en gestreept, zonder het rode kleed van een broedend mannetje." | **C**: lijkt op het vrouwtje; bruin en gestreept, zonder rood, vers verenkleed | VB ("jong als vrouwtje"); BZH Ageing (juveniel als vrouwtje, vers kleed) |
| `plumage.jaarling` | leeg | **B (leeg)** | BZH-leeftijdscriteria zijn handkenmerken; opgenomen in `detail`, geen nieuwe kleedkaart |
| `plumage.breeding`, `winter` | seasonal_plumage.json | **B** | BZH bevestigt winterrood onder bruine veerranden; H2-01 intact |
| `status`, `statusExtra`, `months`, `frequency`, `redList`, `regions` | Standvogel, ook wintergast · jaarrond · wintergast · jan-dec · vrij-algemeen · Gevoelig | **ongewijzigd, O** (B33-2) | VB/Sovon: veel Nederlandse broedvogels trekken naar Spanje en Marokko. Al geregistreerd als discrepantie (`test_lookalike_r10`); herziening via `apply_status.py` vraagt een apart besluit. Rode Lijst Gevoelig bevestigd (Sovon) |
| Leefwijze `period` + `months` | apr–aug | **C**: "half april tot eind juli, meestal eind april tot half juni"; `months` apr-jul; tegel "apr – jul" | VB en Sovon eileg half april–eind juli |
| Leefwijze `incubation` · `fledging` | 12–14 · 11–17 dagen | **C: 12–13 · 12–17 dagen** | VB en Sovon; BTO 12–14 en 13–14 (VK; O, B33-3) |
| Leefwijze `eggs` · `broods` | 4–6 · 2–3 | **B** | VB, Sovon |
| Leefwijze `nest` | "Komnest laag in een doornstruik of haag" | **C**: laag tot middelhoog in struweel, vaak doornig | VB |
| Leefwijze `diet` | "Zaden van kruiden en onkruiden" | **C**: zaden van kruiden en grassen, zoals koolzaad en lijnzaad | VB |
| Leefwijze `migration` | "Standvogel en deels trekvogel" | **C**: deels trekvogel via Zuidwest-Frankrijk naar Spanje en Marokko; ook wintergasten en doortrekkers | VB (najaar half sept–eind okt, voorjaar half maart–begin mei) |
| Leefwijze `behaviour`, `voice` | — | **B** / **O** (B33-3) | Roep "tjet-tjet" (app) tegen "knut knut" (Naturalis): andere klanknabootsing, niet strijdig |
| Profiel `summary` | — | **C**: warmbruine rug toegevoegd, "zwak gestreept" | VB, Naturalis |
| Profiel `detail` | geslacht · leeftijd · seizoen | **C**: + handcriterium geslacht (wit buitenvlag P1–3 tot of < 0,5 mm van de schacht; ook bij jongen), + leeftijd eerstejaars (ruigrens grote dekveren, spitse versleten staartpennen), seizoen met bruine veerranden | BZH Sexing, Ageing, Moult |
| Profiel `status` | alleen voorkomen | **C**: + aantal (33.000–55.000 paren 2018–2020; winter 25.000–40.000; doortrek 50.000–200.000; Gevoelig) + trend (broed sinds 1990 afname <5%/jaar, laatste 12 jaar geen significante verandering; winter sinds 1980 afname, laatste 12 jaar geen trend) | VB, Sovon |
| Profiel `keyMarks`, `caution`, `critical`, `similar`, `habitat`, `life` | — | **B (ongewijzigd)** | Sluiten aan; `caution` (Frater/barmsijzen) en keyMarks-pins intact |
| Profiel `open` | 3 punten | **C**: KV-13 verfijnd (lengte nu gedekt), status-/vogellijstpunt behouden, ANWB/eBird behouden, roep en broedduur toegevoegd | — |

### 2.2 sp040 Goudvink (*Pyrrhula pyrrhula*)

| Veld | Oud | Nieuw | Bron · vindplaats · bewijsgrens |
|---|---|---|---|
| `fieldmarks` | korte dikke snavel, witte stuit, donkere staart; zwarte kap bij volwassen vogels | **C**: + zwarte snavel, witte vleugelstreep; jonge vogels missen de kap nog | VB (korte zware zwarte snavel, witte stuit, witte vleugelstreep, juveniel zonder kap); Naturalis ("black cap and bill, black wings with white wing bar") |
| `plumage.adult_m` | zwarte kap, roze-rode wangen, borst en buik | **C**: + grijze rug | Naturalis ("grey back") |
| `plumage.adult_f`, `juv` | — | **B** | VB, Naturalis |
| `size.length` | ca. 15–16 cm (alleen lengte zichtbaar) | **B** | VB 14,5–16; WT 16. Gewicht verborgen; BTO-gewichten alleen in dit dossier |
| `distribution` | "Loofbossen en bosranden heel NL" | **C**: naald-, gemengde en loofbossen, bosranden en parken met dicht struweel; heel NL | VB (naald-, gemengd en loofbos, parken); Sovon (gevarieerde biotoop, braam, jonge sparren) |
| Leefwijze `period` + `months` | apr–aug | **C**: "begin april tot half juli, vooral half april tot half mei"; `months` apr-jul | Sovon eileg; VB "eind april–juli" (in bereik) |
| Leefwijze `eggs` · `incubation` · `fledging` · `broods` | 4–5 · 12–14 · 15–17 · 2 | **C: 4–6 · 13–14 · 16–18 · 2, soms 3** | VB en Sovon (4–6; 13–14; 16–18); broedsels VB "meestal 2, soms 3", Sovon "twee" (O, B33-5) |
| Leefwijze `nest` | losse kom van twijgjes | **C**: takjes, gras, mos en bladeren; gebouwd door het vrouwtje | VB |
| Leefwijze `diet`, `migration` | — | **C**: bessen genoemd (meidoorn, liguster, braam); "nauwelijks trek" | VB |
| Profiel `summary`, `detail[0]`, `life[1]` | — | **C**: in lijn met record | VB, Naturalis |
| Profiel `status` | voorkomen | **C**: + aantal (9.000–11.000 paren; winter 20.000–30.000; niet op Rode Lijst) + trend (broed sinds 1990 toename, laatste 12 jaar afname <5%/jaar; winter laatste 12 jaar significante afname >5%/jaar) | VB, Sovon |
| `critical`, `similar`, `caution`, `keyMarks`, `basis` | — | **B** | Eén lichte dwarsband ↔ Vink twee strepen: sluit aan |

### 2.3 sp041 Appelvink (*Coccothraustes coccothraustes*)

| Veld | Oud | Nieuw | Bron · vindplaats · bewijsgrens |
|---|---|---|---|
| `fieldmarks` | forse vink, zware kegelsnavel, brede lichte vleugelbanden, witte eindband | **C**: overwegend roestbruin; brede **witte** vleugelbanden; snavel in de broedtijd staalblauw, in de winter hoornkleurig. Pin `zware kegelsnavel` behouden | VB (roestbruin, brede witte vleugelstrepen, man staalblauwe snavel in voorjaar); Naturalis (grijsblauw in broedtijd, hoorn in winter); BZH ("white patch" handpennen) |
| `plumage.adult_m` | warme bruine kop, donkere keelvlek, donkere slagpennen | **C**: helder kastanjebruine kop, zwarte keelvlek, glanzend zwarte buitenste armpennen | BZH Sexing |
| `plumage.adult_f` | valer, grijs op de gevouwen slagpennen | **C**: valere kop; dofgrijze buitenste armpennen vormen een grijs paneel | BZH Sexing; Naturalis (grey wing-panel) |
| `plumage.juv` | gelige keel, gevlekte onderzijde | **C**: gelige kop, hals en borst, donker gevlekte onderzijde, nog geen zwarte keelvlek | BZH Sexing/Ageing; Naturalis |
| `size.length` | ca. 17–18 cm | **B** | VB 16–18, Naturalis 18; BZH 17–18 |
| `distribution` | "Oudere loofbossen; verspreid heel NL; zeldzamer" | **C**: hoge loof- en gemengde bossen en boomrijke parken; verspreid, vooral waar grotere bossen zijn. "Zeldzamer" vervallen | VB; Sovon ("valt samen met grotere bossen"); 16.000–20.000 paren |
| `frequency` | schaars | **ongewijzigd, O** (B33-6) | Past slecht bij 16.000–20.000 paren; filtercategorie |
| Leefwijze `period` | apr–jun | **C**: "half april tot begin juni, soms tot begin juli"; `months` apr-jun (tegel ongewijzigd) | Sovon eileg. VB noemt begin mei–midden augustus (O, B33-7) |
| Leefwijze `fledging` · `broods` · `nest` · `migration` | 12–14 · 1 · komnest hoog · Standvogel | **C: 11–13 · 1, soms 2 · meestal 5 m of hoger · standvogel en deels trekvogel; in strenge winters naar België en Frankrijk** | VB en Sovon (11–13); VB "meestal één, soms twee"; Sovon ≥ 5 m; VB trek |
| Leefwijze `eggs`, `incubation`, `diet`, `voice` | — | **B** | VB "meestal 4–5" (Sovon 3–6: O, B33-7); 11–13 beide |
| Profiel `summary`, `detail` | — | **C**: + seizoensdetail snavel, + leeftijd in de hand (ruigrens, spitse staartpennen; volwassen recht afgesneden staart) | BZH, VB, Naturalis |
| Profiel `status` | voorkomen | **C**: + aantal (16.000–20.000 paren; winter 6.000–12.000; doortrek 10.000–50.000; niet op Rode Lijst) + trend (broed toename; winter sinds 1980 toename, laatste 12 jaar geen significante verandering) | VB, Sovon |

### 2.4 sp042 Roodmus (*Carpodacus erythrinus*)

| Veld | Oud | Nieuw | Bron · vindplaats · bewijsgrens |
|---|---|---|---|
| `fieldmarks`, `plumage.*`, `jaarling` | — | **B** | VB, Naturalis, RSPB. Pins `onvolwassen mannetje`, caution `Grauwe Gors`, kaarttekst 'alleen volwassen mannetjes zijn rood' intact |
| `distribution` | zeldzame broedvogel vooral Waddeneilanden en Hollandse kust | **C**: + "(10–20 paren)". Pin `Hollandse kust` behouden | VB, Sovon (10–20 paren 2018–2020) |
| `size.*` (zichtbaar) | 14–15 · 22–26 · 18–27 | **ongewijzigd, O** (B33-8) | Bestaand open punt KV-13; VB 13,5–15 cm |
| `status`, `months` | Zomergast, ook doortrekker · mei–augustus · mei-aug | **B** | VB (laat aankomend; broedt tot augustus) |
| Leefwijze `period` + `months` | mei–jul | **C**: "eind mei tot eind juni, vooral de eerste helft van juni"; `months` mei-jun | Sovon eileg. VB "vanaf (eind) mei tot augustus" (broedperiode incl. jongen); O, B33-8 |
| Leefwijze `incubation` | 11–12 | **C: 11–13** | Sovon 11–13; VB 11–14 |
| Leefwijze `nest` | losse kom laag in struik of ruigte | **C**: slordig, goed verborgen nestje op 1–2 m in een struik; vrouwtje bouwt | VB |
| Leefwijze `diet` | zaden, knoppen en insecten | **C**: vooral zaden zoals koolzaad; zoekt ook op de grond. Knoppen en insecten niet teruggevonden en vervallen (O, B33-8) | VB |
| Leefwijze `migration` | naar Zuid-Azië in augustus | **C**: laat aankomend; volwassen vogels vertrekken vóór de jongen; overwintert in India en Zuidoost-Azië | VB, Sovon |
| Leefwijze `eggs`, `fledging`, `broods`, `behaviour`, `voice` | — | **B** | VB, Sovon (4–6; 10–13; één) |
| Profiel `detail` | 2 leeftijdsregels | **C**: + mannetje met bruine bovendelen, twee lichte vleugelstrepen, witte buik | Naturalis |
| Profiel `status` | voorkomen | **C**: + aantal (10–20 paren; eerste broedgeval 1987; piek jaren negentig; Gevoelig) + trend (Sovon onvoldoende gegevens; VB afname na piek) | VB, Sovon |
| Profiel `life` | ontbrak | **C (nieuw)**: voedsel, broeden, trek | VB, Sovon |
| Profiel `open` | Sovon niet geraadpleegd; KV-13; media | **C**: Sovon-punt vervallen; voedselpunt toegevoegd | — |

### 2.5 sp043 Huismus (*Passer domesticus*)

| Veld | Oud | Nieuw | Bron · vindplaats · bewijsgrens |
|---|---|---|---|
| `fieldmarks` | grijze kruin, kastanjebruine kopzijden, zwarte bef; vrouwtje lichtbruin met wenkbrauw; "Juveniel lijkt op vrouwtje" | **C**: + lichtgrijze wangen en een witte vleugelstreep bij het mannetje. Pin `Juveniel lijkt op vrouwtje` behouden | VB (grijze wangen, brede witte vleugelstrepen); Naturalis ("light grey cheeks, white wing-bar"); BZH |
| `plumage.adult_m` | — | **C**: + lichtgrijze wangen, witte vleugelstreep | idem |
| `plumage.adult_f`, `juv`, `breeding`, `winter` | — | **B** | VB, BZH (juveniel als vrouwtje, lossere veren); seasonal_plumage ongewijzigd, Naturalis bevestigt bef het hele jaar |
| `size.*` (zichtbaar) | 14–16 · 21–25 · 24–40 | **ongewijzigd, O** (B33-9) | Alleen VB-lengte; KV-13 open |
| Leefwijze `period` + `months` | apr–aug | **C**: "eind maart tot begin augustus"; `months` mrt-aug; tegel "maa – aug" | VB, Sovon |
| Leefwijze `incubation` · `fledging` · `broods` | 11–14 · 14–16 · 2–3 | **C: 11–12 · ca. 17 dagen · 2–3, soms 4** | VB en Sovon |
| Leefwijze `nest` | slordig nest onder dakpannen, in holtes en klimop | **C**: + takjes, stro en veertjes | VB |
| Leefwijze `behaviour` | "Leeft in groepjes bij huizen; neemt stofbaden" | **C**: broedt in los kolonieverband; leeft in groepjes bij huizen. Stofbaden niet teruggevonden en vervallen (O, B33-9) | VB, Naturalis ("gregarious") |
| Leefwijze `migration` | "Standvogel; zeer plaatstrouw" | **C**: "Uitgesproken standvogel; zeer plaatstrouw" | VB; Sovon (binnen enkele honderden meters) |
| Profiel `detail` | 1 leeftijdsregel | **C**: geslacht, leeftijd (lossere veren, jonge mannetjes soms al donkere keel), seizoen (bef het hele jaar) | VB, NHM, BZH, Naturalis |
| Profiel `status`, `life` | voorkomen; broeden | **C**: + aantal (600.000–1.000.000 paren; winter 2–3 mln; Gevoelig) + trend (sinds 1990 afname, laatste 12 jaar toename; VB eerdere achteruitgang > 50%, daarna stabilisatie en enig herstel); life + broedsels en trek | VB, Sovon |

### 2.6 Bronregister

Nieuw: SOV_KNEU, BZH_KNEU, NAT_KNEU, BTO_KNEU, NAT_GOUDVINK, BZH_APPELVINK, SOV_ROODMUS, NAT_ROODMUS, SOV_HUISMUS, NAT_HUISMUS, BZH_HUISMUS (`checked` 22-12-2026). Bijgewerkt (`confirms`, `checked`): SOV_GOUDVINK, SOV_APPELVINK. `build_knowledge.py --check`: 108 profielen, 558 bronnen.

## 3. Aansluiting leeftijd, geslacht en seizoen

| Soort | Snel herkennen ↔ kaarten ↔ samenvatting ↔ keyMarks ↔ detail |
|---|---|
| Kneu | Rood alleen bij mannetje in broedkleed; na de broedtijd doffer/roodbruin (fieldmarks, detail seizoen, winterkaart, keyMarks[1]). Vrouwtje en jong zonder rood, zwak gestreept (fieldmarks, adult_f, juv, keyMarks[2], detail). Wit in de vleugel (fieldmarks, adult_m, keyMarks[3], critical) |
| Goudvink | Zwarte kap bij volwassen man en vrouw, ontbreekt bij juveniel (fieldmarks, kaarten, caution, detail). Witte vleugelstreep = "één lichte dwarsband" in critical en vergelijking |
| Appelvink | Man zwarte armpennen, vrouw grijs paneel (kaarten, detail). Juveniel geel en gevlekt zonder keelvlek (juv, detail). Snavelkleur per seizoen (fieldmarks, detail seizoen) |
| Roodmus | Rood alleen bij volwassen mannetjes; onvolwassen mannetjes bruin en zingend (fieldmarks, jaarling, caution, detail). Ongewijzigd |
| Huismus | Bef het hele jaar, winter kleiner/grijziger (seasonal, detail seizoen). Witte vleugelstreep bij man (fieldmarks, adult_m, detail) |

## 4. Bestaande vergelijkingen (beide richtingen, 320/390)

Alle 12 trajecten tekstueel gelijk vóór en ná (`*-vergelijking-{voor,na}.json`, 0 fouten). Data niet gewijzigd.

| Paar | Route | Toets |
|---|---|---|
| Kneu ↔ Roodmus | Kneu: "Wijzig soort" → Roodmus · Roodmus: eerste suggestie Kneu | "Kleine grijze kegelsnavel", "warmbruin en kleiner" sluiten aan |
| Goudvink ↔ Vink | Goudvink: eerste suggestie Vink · Vink: kiezer → Goudvink | "Eén lichte dwarsband" = witte vleugelstreep |
| Appelvink ↔ Vink | Appelvink: eerste suggestie Vink · Vink: kiezer → Appelvink | "Brede lichte band" past bij "brede witte vleugelbanden"; woordkeus licht/wit (B33-10) |
| Huismus ↔ Ringmus | beide eerste suggestie | Huismus "zonder losse donkere wangvlek" past bij lichtgrijze wangen |
| Huismus ↔ Vink | Huismus: kiezer → Vink · Vink: eerste suggestie Huismus | Huismus "geen vergelijkbare twee witte banden" staat naast nieuwe "witte vleugelstreep" bij het mannetje: niet strijdig (één streep tegen twee), wel nalopen (B33-10) |
| Huismus ↔ Heggenmus | Huismus: kiezer → Heggenmus · Heggenmus: eerste suggestie Huismus | Snavel en kop ongewijzigd en in lijn |

## 5. Schermbewijs (lokaal Chromium, 320 en 390)

Route Soorten → zoeken → soortkaart; Overzicht, Herkenning (alle accordeons open), Leefwijze (Broeden), Waar. Script `b33/script/capture.py <root> <voor|na> <outdir> <SID>`; vóór op worktree 19d570c, ná op de kandidaat. 114 bestanden per staat.

| Soort | Fouten | Overflow doc/paneel | Overzichttegels ná (320) |
|---|---|---|---|
| sp039 | 0 | nee/nee | Lengte ca. 13–14 cm · Spanwijdte 21–25 cm · Gewicht 15–22 g · Broedperiode apr – jul |
| sp040 | 0 | nee/nee | Lengte ca. 15–16 cm · Broedperiode apr – jul |
| sp041 | 0 | nee/nee | Lengte ca. 17–18 cm · Broedperiode apr – jun |
| sp042 | 0 | nee/nee | Lengte 14–15 cm · Spanwijdte 22–26 cm · Gewicht 18–27 g · Broedperiode mei – jun |
| sp043 | 0 | nee/nee | Lengte 14–16 cm · Spanwijdte 21–25 cm · Gewicht 24–40 g · Broedperiode maa – aug |

Kleedkaarten per soort vóór = ná (geen kaart toegevoegd of verdwenen). De children-lijst bij overflow (galerij, tabbalk) is vóór en ná gelijk.

## 6. Scope (597-diff tegen 19d570c)

`aantal` 597 = 597 · `soortrecords_gewijzigd` sp039–sp043 · velden: sp039 fieldmarks, size, plumage.adult_m/adult_f/juv; sp040 fieldmarks, plumage.adult_m, distribution; sp041 fieldmarks, plumage.adult_m/adult_f/juv, distribution; sp042 distribution; sp043 fieldmarks, plumage.adult_m · Leefwijze alleen sp039–sp043 · profielen alleen sp039–sp043 · `vergelijkingsdata_gelijk` true · `suggesties_gewijzigd` [] · `kaart_gelijk` true. Volledig: `b33/diff597.json`.

## 7. Controles op de kandidaat

| Controle | Uitkomst |
|---|---|
| `build_life.py`, `build_knowledge.py --check` | OK (301 soorten; 108 profielen, 558 bronnen) |
| Node `tests/*.mjs` | 80/80 PASS (incl. test_guide_poses, test_lookalike_r10, r11) |
| Vaste browserset (14) | 13/14 direct PASS; `aviandra_month_map` r.106 (Boerenzwaluw) 4× FAIL, 5e run PASS. Basis 19d570c: 3/4 PASS, 1 FAIL op dezelfde regel; test raakt geen B33-soort (B33-13) |
| Extra: f3_rev2_r11, f3_rev2_r14 | PASS (Roodmus 'alleen volwassen mannetjes zijn rood', 'grauwe gors'; Huismus 'vrouwtjes en juvenielen') |
| Extra: lookalike_r09, r10, r12 browser | FAIL, identiek op basis 19d570c (locator sp043/sp038/sp044-vergelijkingspaneel); bekend B30-12, B32-13; r12 B33-12 |
| Testartefacten | hersteld; persoonlijke instellingen buiten de commit |
| CI op eind-SHA | zie §9 |

## 8. Open punten B33

| Code | Soort | Punt |
|---|---|---|
| B33-1 | Kneu | Spanwijdte en gewicht zichtbaar zonder twee uitgevers (BTO alleen); verbergen is een eigenaarbesluit |
| B33-2 | Kneu | Status/filtercategorie (standvogel) tegen VB/Sovon (deels trekvogel); `apply_status.py`, apart besluit |
| B33-3 | Kneu | Roep 'tjet-tjet' tegen 'knut knut'; BTO broedduur 12–14 tegen VB/Sovon 12–13 |
| B33-4 | Goudvink | BZH 17100 SERVER_ERROR; handcriteria geslacht/leeftijd niet getoetst |
| B33-5 | Goudvink | Broedsels VB 'meestal 2, soms 3' tegen Sovon 'twee' |
| B33-6 | Appelvink | Frequentie 'schaars' tegen 16.000–20.000 paren |
| B33-7 | Appelvink | Broedperiode Sovon (apr–jun) tegen VB (mei–aug); legsel 4–5 tegen 3–6 |
| B33-8 | Roodmus | Geen BZH gezocht; biometrie KV-13; Leefwijze-tegel mei–jun (eileg) naast status mei–augustus; voedsel knoppen/insecten vervallen |
| B33-9 | Huismus | Biometrie alleen VB; spanwijdte/gewicht zichtbaar; stofbaden vervallen |
| B33-10 | Appelvink, Huismus | Vergelijkingstekst "brede lichte band" (Appelvink ↔ Vink) en "geen vergelijkbare twee witte banden" (Huismus ↔ Vink) naast nieuwe teksten nalopen; data niet gewijzigd |
| B33-11 | Appelvink | Fotobijschrift "lichte vleugelband" (media, buiten scope) |
| B33-12 | — | `test_lookalike_r12_browser` faalt ook op basis (sp044-paneel) |
| B33-13 | — | `aviandra_month_map` r.106 flaky op kandidaat én basis |
| B33-14 | alle | ANWB-gids niet geraadpleegd |
| B27-8, B30-12, B32-13, B01-8 | — | blijven open |

| B33-15 | Appelvink | Leefwijze-trek zegt nu "standvogel en deels trekvogel" (VB), de statusbadge blijft "Standvogel" en `status.voorkomen` zegt "deels standvogel". Niet strijdig, wel drie formuleringen; statusveld alleen via `apply_status.py` |
| B33-16 | Kneu | Leefwijze-roep "tjet-tjet" en Herkenning-roep (profiel `voice`) niet tegen een geluidsopname getoetst; geen media toegevoegd |

## 9. CI op de B33-eind-SHA

| SHA | Uitkomst | Details |
|---|---|---|
| `8761c4abf641b66aed82d8629c6ba6b7f5e7acbe` | **63/64** | `species-data` FAIL op `tests/test_personal_guide.py:149` (Kuifeend sp092, thumbnail niet gevonden; B27-8): https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/51042598005/job/157594258110. In dezelfde job slaagt `test_aviandra_month_map.py` (alle zes viewports PASS). Overige 63 checks PASS, incl. r2b en de gedeelde soortkaart 430 px light/dark |

Er is geen CI-uitzondering vastgelegd. De uitzondering voor 46e4930 geldt alleen voor die commit; testherstel en een eventuele uitzondering voor B33 vragen een apart besluit.

## 10. Volledige bronnotities per soort (22-12-2026)

Wat de bronnen zeggen, ook als het niet in de app is overgenomen. Eigen samenvatting, geen brontekst.

### 10.1 Kneu

| Bron | Bevinding |
|---|---|
| VB | Man warmbruine rug, karmijnrode borst en 'baret', na de broedtijd meer roodbruin, grijs achterhoofd. Vrouwtje zwak gestreepte borst en kruin, bruingrijs achterhoofd. Jong als vrouwtje. Grijze kegelvormige snavel. 13–14 cm |
| VB (broeden, voedsel) | Zaden van kruiden en grassen, koolzaad, lijnzaad. Nest laag tot middelhoog in struweel, vaak doornig. 4–6 eieren; broedduur 12–13 d; nestjongen 12–17 d; 2–3 broedsels; half april–eind juli (meestal eind april–half juni) |
| VB (leefgebied, aantallen, trek) | Halfopen landschap; talrijkst in duinen en akkerbouwgebied met hagen. 33.000–55.000 paren (2018–2020); winter 25.000–40.000; doortrek 50.000–200.000. Rode Lijst. Trek via Zuidwest-Frankrijk naar Spanje en Marokko; najaar half september–eind oktober (piek half oktober), voorjaar half maart–begin mei (piek half april) |
| Sovon 16600 | Broedtijd: in grote delen van het land. Winter: niet dik gezaaid, vooral agrarisch cultuurland. Broedtrend sinds 1990 significante afname < 5%/jaar, laatste 12 jaar geen significante verandering. Wintertrend sinds 1980 afname, laatste 12 jaar geen trend aantoonbaar. Rode Lijst Gevoelig. Eileg half april–eind juli; meestal 4–6 eieren; 12–13 d; 12–17 d; 2–3 broedsels |
| BZH 16600 | 12–14 cm. Geslacht: wit op de buitenvlag van P1–3 reikt bij het mannetje tot de schacht of < 0,5 mm ervan, bij het vrouwtje > 0,5 mm; winterrood van het mannetje verborgen onder bleke veerranden; juvenielen met hetzelfde vleugelcriterium te sexen. Leeftijd: juveniel als vrouwtje met vers kleed; eerstejaars ruigrens in grote dekveren of staart (spits en versleten tegen afgerond); volwassen zonder ruigrens. Rui: gedeeltelijke postjuveniele rui (soms volledig), tot november |
| Naturalis 131027 | Mannetje scharlaken voorhoofd en borst, kastanjebruine mantel, grijzige kopzijden, zwarte slag- en staartpennen; donkergrijze snavel; gevorkte staart. Vrouwtje bruin gestreept. Juveniel onopvallend, met witte vleugelvlekken die andere kleine vinken uitsluiten behalve Frater. Roep 'knut knut' |
| BTO Linnet | Gewicht volwassen 18,8 ± 1,5 g; 5e–95e percentiel 16,5–21,4 g (n = 9.714). Legsel typisch 4–5 (gem. 4,71; 2–7). Broedduur 12–14 d (gem. 12,84). Nestjongen 13–14 d (gem. 13,21; n = 4.237). Broedsels 2 (3). Alleen VK |
| GBIF | *Linaria cannabina* (Linnaeus, 1758), usageKey 8104397, ACCEPTED, EXACT, Fringillidae |

### 10.2 Goudvink

| Bron | Bevinding |
|---|---|
| VB | Man helder roodroze buik en wangen; beide geslachten zwarte kap; vrouwtje beigegrijs; juveniel als vrouwtje met grijsbruine kop zonder kap. Witte stuit, witte vleugelstreep, korte zware zwarte snavel. 14,5–16 cm |
| VB (leefwijze) | Roep zacht fluitend. Bessen (meidoorn, liguster, kamperfoelie, braam, bitterzoet). Eind april–juli; meestal 2 (soms 3) broedsels van 4–6 eieren; broedduur 13–14 d; nest van gras, mos, bladeren en takjes, gebouwd door het vrouwtje; nestjongen 16–18 d |
| VB (aantallen) | Naald-, gemengd en loofbos, parken. 9.000–11.000 paren; winter 20.000–30.000. Nauwelijks trek; kleine invasies van Noordse Goudvinken |
| Sovon 17100 | Gevarieerde biotoop (moerassig en droog bos, jonge sparren, braam); buiten de broedtijd breder verspreid. Broedtrend sinds 1990 toename < 5%/jaar, laatste 12 jaar afname < 5%/jaar. Wintertrend sinds 1980 afname, laatste 12 jaar significante afname > 5%/jaar. Rode Lijst "-". Eileg begin april–half juli (piek half april–half mei); twee broedsels, meestal 4–6 eieren; 13–14 d; 16–18 d |
| Naturalis 131043 | Mannetje karmijnrode onderzijde, zwarte kap en snavel, zwarte vleugels met witte vleugelstreep, zwarte staart, witte stuit, grijze rug. Vrouwtje gelijk, maar rood vervangen door bruinbeige |
| BTO Bullfinch | Gewicht man 22,2 ± 1,7 g (19,9–25,1; n = 5.639); vrouw 23,0 ± 1,9 g (20,4–26,2; n = 4.158). Alleen VK; gewicht is in de app verborgen |
| BZH 17100 | SERVER_ERROR, niet gelezen |
| GBIF | *Pyrrhula pyrrhula* (Linnaeus, 1758), usageKey 2494543, ACCEPTED, EXACT, Fringillidae |

### 10.3 Appelvink

| Bron | Bevinding |
|---|---|
| VB | Forse vinkachtige met kegelvormige snavel, dikke kop en 'stierennek'; overwegend roestbruin; brede witte vleugelstrepen; diepblauwe, gekrulde toppen van de slagpennen; witte eindband aan korte staart; snavel van het mannetje in het voorjaar staalblauw. 16–18 cm, spanwijdte 29–33 cm |
| VB (leefwijze) | Kersenpitten. Nest hoog tegen de stam in klimop. Meestal 4–5 eieren; 11–13 d; 11–13 d; meestal één, soms twee broedsels; begin mei–midden augustus. Luide, explosieve tik |
| VB (aantallen) | Dichte, hoge loof- en gemengde bossen en parken. 16.000–20.000 paren; winter 6.000–12.000; doortrek 10.000–50.000. Stabiel tot lichte toename. In strenge winters naar België en Frankrijk |
| Sovon 17170 | Verspreiding valt samen met grotere bossen; overwintert in eigen land of trekt zuidwaarts. Broedtrend sinds 1990 en laatste 12 jaar toename. Wintertrend sinds 1980 toename, laatste 12 jaar geen significante verandering. Rode Lijst "-". Eileg half april–begin juni, soms tot begin juli; één broedsel, meestal 3–6 eieren; 11–13 d; 11–13 d; nest in bomen op 5 m of hoger |
| Naturalis 131045 | Snavel grijsblauw in de broedtijd, hoornkleurig in de winter. Vrouwtje valer met grijs vleugelpaneel. Juveniel geelbeige met bruinige bandering, gelige keel. Roep 'pzik-pzik' |
| BZH 17170 | 17–18 cm; zwarte lijn rond de snavel, zwarte bef; stuit beige, onderzijde grijs-wijnrood. Man: helder kastanjebruine kop, glanzend zwarte buitenvlag buitenste armpennen, witte vlek binnenvlag buitenste staartpen 17–28 mm. Vrouw: valere kop, dofgrijze buitenste armpennen, staartvlek 9–21 mm. Juveniel: gelige kop, hals en borst, donker gespikkelde onderzijde, geen bef. Eerstejaars: spitse versleten staartpennen, ruigrens in grote dekveren, duimvleugel of tertials; P5-breedte man 3,5–5,8 mm, vrouw 3–4 mm; weinig of geen glans op P7–8. Volwassen: geen ruigrens, frisse recht afgesneden staart; P5 man 5–7,2 mm, vrouw 4–7,2 mm; P7 altijd diepe glans. Rui: volledige postnuptiale rui tot oktober; gedeeltelijke postjuveniele rui (lichaam, kleine en middelste dekveren, meestal alle grote dekveren), klaar in november |
| GBIF | *Coccothraustes coccothraustes* (Linnaeus, 1758), usageKey 2494329, ACCEPTED, EXACT, Fringillidae |

### 10.4 Roodmus

| Bron | Bevinding |
|---|---|
| VB | Volwassen mannetje rood op kop, borst en stuit, lichte buik; vrouwtje en onvolwassen vogels weinig kenmerkend; jonge vogels met twee beige vleugelstrepen; korte dikke grijze snavel. 13,5–15 cm |
| VB (leefwijze) | Vooral zaden (koolzaad); foerageert op de grond. Vrouwtje maakt een goed verborgen, slordig nestje op 1–2 m in struiken. 4–6 eieren; 11–14 d; nestjongen 10–13 d, daarna nog ongeveer twee weken gevoerd; één legsel; broedt vanaf (eind) mei tot augustus |
| VB (geluid, aantallen, trek) | Zang 'pleased to meet you'; roep stijgend 'tjuuiiehh'. Open gebied met verspreide bomen en struiken, vooral duinen. 10–20 paren (2018–2020); piek in de jaren negentig, daarna afname. Rode Lijst. Komt laat aan; volwassen vogels vertrekken vóór de jongen; overwintert in India en Zuidoost-Azië, trekt 's nachts |
| Sovon 16790 | Overwintert vrijwel geheel in India en Zuidoost-Azië. Eerste broedgeval 1987. 10–20 paren. Onvoldoende gegevens voor trendanalyse. Rode Lijst Gevoelig. Eileg eind mei–eind juni, vooral de eerste helft van juni; meestal 4–6 eieren; 11–13 d; 10–13 d; één broedsel |
| Naturalis 131039 | Mannetje rood op kop, keel, borst en stuit; bovendelen bruin met twee lichte vleugelstrepen; buik wit; gevorkte staart; dikke donkere kegelsnavel. Vrouwtje zonder rood, bruin gestreept op olijf |
| RSPB | Mannetjes ouder dan één jaar scharlakenrood |
| GBIF | *Carpodacus erythrinus* (Pallas, 1770), usageKey 2494459, ACCEPTED, EXACT, Fringillidae |

### 10.5 Huismus

| Bron | Bevinding |
|---|---|
| VB | Man grijs petje met roodbruine zijden, grijze wangen, brede witte vleugelstrepen, donkergrijze kegelsnavel. Vrouwtje eenvormig lichtbruin met wenkbrauwstreep achter het oog. 14–16 cm. Getsjilp |
| VB (leefwijze) | Voedsel o.a. insecten in de broedtijd. Eind maart–in augustus; 2–3 legsels van 4–6 eieren; nest onder dakpannen of in gaten, van takjes, stro, veertjes en hondenhaar; broedduur 11–12 d; nestjongen ongeveer 17 d |
| VB (gedrag, aantallen) | Rommelige menselijke omgeving, dorpen en oudere buitenwijken; los kolonieverband. 600.000–1.000.000 paren; winter 2–3 miljoen. Afname > 50%, daarna stabilisatie en enig herstel. Rode Lijst. Uitgesproken standvogel |
| Sovon 15910 | Algemene broedvogel in dorpen en steden; blijft binnen enkele honderden meters. Broedtrend sinds 1990 afname, laatste 12 jaar toename. Rode Lijst Gevoelig. Eileg eind maart–begin augustus; 2–3 (soms 4) broedsels; 4–6 eieren; 11–12 d; ongeveer 17 d |
| Naturalis 131004 | Mannetje donkergrijze kruin, roodbruine nek, zwarte bef, lichtgrijze wangen, witte vleugelstreep. Vrouwtje en juveniel gelijkend maar doffer. Mannetje in de winter doffer; bef in alle seizoenen. Sociaal. Roep 'cheep' |
| BZH 15910 | Man kastanjebruine en grijze kop, zwarte bef, intens kastanjebruine kleine dekveren; vrouw doffer, geen zwart op keel en borst, lichtbruine kleine dekveren; vrouwtjes van Huismus en Spaanse Mus vaak lastig te scheiden. Sommige juveniele mannetjes al een donkere keelvlek vóór de rui. Leeftijd: juveniel als vrouwtje met lossere veren en minder uitgesproken kleuren; eerstejaars man middelste dekveren proximaal zwart, distaal wit, smalle bruine rand duimvleugel, in de winter grijsbruine kruin met donkergrijze teugel; volwassen man middelste dekveren grotendeels wit, brede roestrand duimvleugel, in de winter grijze kruin met zwarte teugel. Kopkleurverschillen slijten weg in voorjaar en zomer; vrouwtjes na de rui niet op kleed te verouderen. Geen schedel- of snavelkenmerken. Rui: volledige postnuptiale en postjuveniele rui, meestal klaar begin november |
| GBIF | *Passer domesticus* (Linnaeus, 1758), usageKey 5231190, ACCEPTED, EXACT, Passeridae |

## 11. Testlog kandidaat (lokaal, 22-12-2026)

| Test | Uitkomst | Duur |
|---|---|---|
| kennisbaseline_browser | PASS | 27 s |
| soortaudit_browser | PASS | 361 s |
| species_data | PASS | 7 s |
| species_detail | PASS | 39 s |
| shared_species_detail | PASS | 122 s |
| species_catalog_baseline | PASS | 164 s |
| guide_search_update | PASS | 9 s |
| lookalike_r11_browser | PASS | 13 s |
| f3_rev2_r01_browser | PASS | 43 s |
| species_redesign | PASS | 41 s |
| season_filter | PASS | 7 s |
| aviandra_month_map | FAIL r.106 (`verify_month_and_return`, Boerenzwaluw, afwijking > 2 px); herhaling 1–3 FAIL, herhaling 4 PASS | 45 s |
| aviandra_month_map op basis 19d570c | run 1 PASS, run 2 FAIL (zelfde regel), run 3 PASS, run 4 PASS | — |
| fot_wee_ux | PASS | 31 s |
| guide_3d_comparison | PASS | 61 s |
| f3_rev2_r11_browser | PASS | 25 s |
| f3_rev2_r14_browser | PASS | 33 s |
| lookalike_r12_browser | FAIL: vergelijkingspaneel sp044 niet gevonden; identiek op basis | 8 s |
| lookalike_r10_browser | FAIL: vergelijkingspaneel sp038 niet gevonden; identiek op basis | 8 s |
| lookalike_r09_browser | FAIL: vergelijkingspaneel sp043 niet gevonden; identiek op basis | 7 s |
| Node `tests/*.mjs` | 80/80 PASS | — |

## 12. Procesbevindingen tijdens B33

| Punt | Bevinding | Gevolg |
|---|---|---|
| Opnamescript | Eerste versie gaf een SyntaxError (meerregelige docstring verkeerd vervangen); opnieuw opgebouwd vanuit het B32-R1-script | Geen bewijs verloren; alle vóór-opnames daarna geslaagd |
| Testrunner | Gekopieerde runner schreef eerst naar de B32-R1-logmap; gestopt en opnieuw gestart met B33-paden | Geen gevolgen voor repo of B32-dossier |
| Omgeving | De cloudomgeving herstartte tijdens de browsersuite; achtergrondrun gestopt. Werkboom, `/tmp/b33` en worktree bleven intact; suite opnieuw in de voorgrond gedraaid | Volledige suite alsnog uitgevoerd (§11) |
| Kennisprofiel Kneu | Eerste herschrijving van `open` verwijderde de verwijzing naar `docs/data/vogellijst-nederland.json`; `test_lookalike_r10.mjs` faalde ("Status review must stay an open point") | Tekst hersteld met de verwijzing; test PASS. Pin vastgelegd |
| Register | Eerste update schreef met indent 2 (bestand gebruikt indent 1), waardoor de diff ~4.300 regels werd | Teruggezet vóór commit; opnieuw geschreven met indent 1 (137 regels erbij, 4 gewijzigd) |
| Opmaak `species_life.json` | Nieuwe `months` kwam eerst achteraan in het object | Herschikt direct na `period`, zoals bij sp038 |
| WebFetch | GBIF-verzoeken eerst geblokkeerd (wachtend toestemmingsverzoek); later geslaagd. BZH Goudvink SERVER_ERROR | Identiteit alle 5 geverifieerd; BZH Goudvink open (B33-4) |
| Netwerk | Tijdens opnames en tests weigerde de proxy cdnjs.cloudflare.com (HTTP 403) | Opnames 0 fouten; tests hierdoor niet aantoonbaar beïnvloed |
| Overflowmeting | `children`-lijst (tabbalk, galerij) staat vóór en ná gelijk; document en paneel zonder overflow | Geen lay-outregressie |
| Visuele controle | Kneu Herkenning 320 en Appelvink Leefwijze 390 bekeken: nieuwe teksten, tegels en kennisprofiel zichtbaar, geen overlap. Appelvink-fotobijschrift zegt nog "lichte vleugelband" (B33-11); trekformulering in drie varianten (B33-15) | Open punten |
| Persoonlijke instellingen | `.claude/settings.local.json` tijdens tests buiten de repo gezet en daarna teruggezet; git-excluded | Niet gecommit |

## 13. B33-R1 · gerichte correcties (eigenaar 22-12-2026)

Basis, herstelpunt en 597-diff-basis: `cec3e45eab5f56f2a7f00e21747c1d206ac6101b`. Alleen de onderstaande correcties; overige B33-inhoud ongewijzigd.

### 13.1 Bronnen (gelezen 22-12-2026)

| Code | Bron | Bevinding |
|---|---|---|
| MME_KNEU (nieuw) | MME BirdLife Hungary, https://mme.hu/en/magyarorszagmadarai/madaradatbazis-carcan (soortgegevens: Testhossz, Szárnyfesztávolság, Testtömeg) | Lengte 13–14 cm; spanwijdte 21–26 cm; gewicht mannetje 17–22 g, vrouwtje 15–21 g |
| MME_ROODMUS (nieuw) | MME, https://mme.hu/en/magyarorszagmadarai/madaradatbazis-carery | Lengte 14–15 cm; spanwijdte 24–27 cm; gewicht mannetje 20–25 g, vrouwtje 19–27 g |
| MME_HUISMUS (nieuw) | MME, https://mme.hu/en/magyarorszagmadarai/madaradatbazis-pasdom | Lengte 14–15 cm; spanwijdte 21–26 cm; gewicht mannetje en vrouwtje 24–38 g |
| SOV_ROODMUS | Sovon, https://stats.sovon.nl/stats/soort/16790 (Aantallen) | 10–20 broedparen, peilperiode 2018–2020 |

MME is één uitgever (Hongarije, `certainty` middel). De waarden zijn zichtbaar op eigenaarbesluit B33-R1; een tweede uitgever volgens KV-13 ontbreekt en staat als restpunt in het profiel-`open`. Er is geen `basis.biometrics` toegevoegd, omdat KV-13 daar twee uitgevers vraagt.

### 13.2 Wijzigingen (oud → nieuw)

| Soort | Veld (scherm) | Oud | Nieuw | Bron |
|---|---|---|---|---|
| sp039 Kneu | `size.wingspan` (Overzicht) | 21–25 cm | **21–26 cm** | MME_KNEU |
| sp039 Kneu | `size.weight` (Overzicht) | 15–22 g | **15–22 g (ongewijzigd)**: gecombineerd bereik van mannetje 17–22 g en vrouwtje 15–21 g | MME_KNEU |
| sp042 Roodmus | `size.wingspan` · `size.weight` (Overzicht) | 22–26 cm · 18–27 g | **24–27 cm · 19–27 g** (gewicht omvat mannetje 20–25 g en vrouwtje 19–27 g) | MME_ROODMUS |
| sp042 Roodmus | `distribution` (Waar) | "(10–20 paren)" | **"(10–20 broedparen, 2018–2020)"**; pin "Hollandse kust" behouden | SOV_ROODMUS |
| sp042 Roodmus | Leefwijze `months` | mei-jun | **ongewijzigd** (maandtegel eileg, eigenaarbesluit) | Sovon |
| sp043 Huismus | `size.wingspan` · `size.weight` (Overzicht) | 21–25 cm · 24–40 g | **21–26 cm · 24–38 g** | MME_HUISMUS |
| sp041 Appelvink | `guideComparisons.js` blok "Appelvink en Vink · mannetje": rij Vleugel (Appelvink-kolom) | Brede lichte band | **Brede witte vleugelband** | VB_APPELVINK ("brede witte vleugelstrepen"); soortkaart `fieldmarks` |
| sp041 Appelvink | idem, `birds[0].marks` | "… en brede lichte vleugelband." | **"… en brede witte vleugelband."** | idem |
| sp043 Huismus | `guideComparisons.js` blok "Vink en Huismus · vrouwtjes in rust": rij Gevouwen vleugel (Huismus-kolom) | Geen vergelijkbare twee witte banden | **Mannetje met één witte vleugelstreep** | VB_HMUS, NAT_HUISMUS |
| sp039, sp042, sp043 | Profiel `open` | KV-13-punt | Biometrie-punt herschreven naar MME-basis met restpunt tweede uitgever | — |

Vink-kolommen ("Twee lichte strepen", "Twee lichte vleugelstrepen"), blokstructuur, rollen en suggesties ongewijzigd. Goudvink (sp040) inhoudelijk ongewijzigd; alleen meegenomen in de regressie (B33-5 blijft open: VB "meestal 2, soms 3", Sovon "twee").

### 13.3 Diffbewijs

- 597-diff (`b33/r1/diff597.json`, tegen `cec3e45`): 597 = 597; records alleen sp039 (`size`), sp042 (`size`, `distribution`), sp043 (`size`); Leefwijze gelijk; profielen alleen `open` van sp039, sp042, sp043; bronregister + MME_KNEU, MME_ROODMUS, MME_HUISMUS; suggesties ongewijzigd; kaart gelijk; `vergelijkingsdata_gelijk` false (zie hieronder).
- Vergelijkingsdiff (`b33/r1/vergelijkingsdiff.json`, script `b33/script/cmpdiff.mjs`): 211 = 211 blokken, labels gelijk, precies drie velden gewijzigd: Huismus-kolom rij 0 in "Vink en Huismus · vrouwtjes in rust"; Appelvink `marks` en Appelvink-kolom rij Vleugel in "Appelvink en Vink · mannetje". Geen structuurwijziging.

### 13.4 Schermbewijs (320/390, zelfde route en schermtoestand)

Sinds B33-R2 staan de 208 PNG's van deze ronde verliesvrij in `b33/r1/schermbewijs-r1.zip` (manifest met SHA-256 per bestand: `b33/r1/schermbewijs-r1-manifest.json`; controle: §14.4). Veldbewijzen en vergelijkingen blijven leesbaar in `b33/r1/{voor,na}/*.json`; de losse PNG's staan nog op checkpoint `5dadcf9`.

| Soort | Fouten / overflow ná | Gewijzigde panelen | Ná |
|---|---|---|---|
| sp039 | 0 / nee | Overzicht 320, 390 | Lengte ca. 13–14 cm · Spanwijdte 21–26 cm · Gewicht 15–22 g |
| sp040 | 0 / nee | geen | ongewijzigd (regressie) |
| sp041 | 0 / nee | geen paneel; vergelijking | Appelvink ↔ Vink, beide richtingen, 320 en 390: rollen Mannetje, In vlucht en Mannetje · paar 2 tonen "Brede witte vleugelband" naast "Twee lichte strepen" |
| sp042 | 0 / nee | Overzicht en Waar, 320, 390 | Spanwijdte 24–27 cm · Gewicht 19–27 g · Broedperiode mei – jun; Waar: "Zeldzame broedvogel (10–20 broedparen, 2018–2020) …" |
| sp043 | 0 / nee | Overzicht 320, 390; vergelijking | Spanwijdte 21–26 cm · Gewicht 24–38 g; Huismus ↔ Vink, beide richtingen, 320 en 390: rollen Mannetje, Vrouwtje, In vlucht, Juveniel en Vrouwtje · paar 2 tonen "Mannetje met één witte vleugelstreep" naast "Twee lichte vleugelstrepen" |

Overige vergelijkingstrajecten (Kneu ↔ Roodmus, Goudvink ↔ Vink, Huismus ↔ Ringmus/Heggenmus) vóór = ná.

### 13.5 Controles op de kandidaat

| Controle | Uitkomst |
|---|---|
| `build_knowledge.py --check` | OK, 108 profielen, 561 bronnen |
| Node `tests/*.mjs` | 80/80 PASS |
| Vaste browserset (14) | 13/14 direct PASS; `aviandra_month_map` r.106 FAIL, eerste herhaling PASS (B33-13) |
| f3_rev2_r11, f3_rev2_r14 | PASS |
| lookalike_r09, r10, r12 browser | FAIL, identiek op basis `cec3e45` (panelen sp043, sp038, sp044; B30-12, B32-13, B33-12) |
| Testartefacten | hersteld; persoonlijke instellingen buiten de commit |

### 13.6 Open punten na B33-R1

| Code | Status |
|---|---|
| B33-1 | **Afgehandeld** (MME, eigenaarbesluit); restpunt tweede uitgever KV-13 in profiel |
| B33-8 | **Deels afgehandeld**: maten (MME) en peilperiode; open blijven BZH niet gezocht en voedsel knoppen/insecten vervallen; maandtegel mei–jun is eigenaarbesluit |
| B33-9 | **Deels afgehandeld**: maten (MME); stofbaden vervallen blijft open |
| B33-10 | **Afgehandeld** voor de twee genoemde teksten |
| B33-17 (nieuw) | Huismus ↔ Vink: de nieuwe tekst "Mannetje met één witte vleugelstreep" staat in het blok "vrouwtjes in rust" en verschijnt ook onder de rol Vrouwtje. Uitgevoerd zoals opgedragen; bij eindcontrole bevestigen of dit blok zo moet blijven  **→ Afgehandeld in B33-R2 (§14).** |
| B33-18 (nieuw) | Appelvink ↔ Vink: rij Vleugel in "juvenielen in rust" ("Brede lichte band") en blok "vrouwtjes in rust" ("Breed licht veld", marks "lichte vleugelband") niet gewijzigd; geen juveniel- of vrouwtjesspecifieke bron voor "wit" gelezen |
| B33-2, B33-3, B33-4, B33-5, B33-6, B33-7, B33-11, B33-12, B33-13, B33-14, B33-15, B33-16 | Blijven open (B33-15 en B33-16 op eigenaarbesluit ongemoeid) |
| B27-8, B30-12, B32-13, B32-14, B01-8 | Blijven open |

### 13.7 CI

CI op de B33-R1-eind-SHA staat in de PR-rij "B33-R1" (een vervolgcommit zou de eind-SHA verschuiven).

## 14. B33-R2 · Huismus-vergelijking en CI (eigenaar 22-12-2026)

Basis en herstelpunt: `5dadcf9a543bde20165971a89644c633bcd5c304` (B33-R1). Alleen B33-17 hersteld, schermbewijs gebundeld en CI opnieuw getoetst. Alle andere B33-R1-correcties ongewijzigd.

### 14.1 Correctie B33-17

| Bestand · blok · cel | Oud (B33-R1) | Nieuw | Bron · vindplaats · bewijsgrens |
|---|---|---|---|
| `src/features/species/guideComparisons.js` · "Vink en Huismus · vrouwtjes in rust" · rij "Gevouwen vleugel" · Huismus-kolom | Mannetje met één witte vleugelstreep | **Lichte vleugelstreep, vaak weinig opvallend** | Blasco-Zumeta & Heinze, Huismus 15910 (https://www.blascozumeta.com/specie_files/15910_ENG_Passer_domesticus_aranzadi.pdf), Sexing → figuur "Pattern of wing coverts" (volwassen vogels, gespreide vleugel, boven mannetje, onder vrouwtje); Identification noemt bij het vrouwtje toppen van de middelste dekveren "no very white". De tekst beschrijft geen aparte vleugelstreep; de bewijsgrens is figuur plus die opmerking. Missouri Department of Conservation, House Sparrow (https://mdc.mo.gov/discover-nature/field-guide/house-sparrow): vrouwtje "single white wing bar or spot is often indistinct"; mannetje vaak een zichtbare enkele witte streep. Noord-Amerikaanse context (geïntroduceerde populatie, zelfde soort) |

Vink-kolom ("Twee lichte vleugelstrepen"), overige rijen, rollen, suggesties en alle andere vergelijkingen ongewijzigd. Geen registersleutel toegevoegd: vergelijkingsblokken dragen geen bronsleutels; de bronnen staan in dit dossier.

### 14.2 Diffbewijs (`b33/r2/`)

- `diff597.json` (tegen `5dadcf9`): 597 = 597; `soortrecords_gewijzigd` [] en `velden_per_soort` {}; Leefwijze, kennisprofielen en bronregister gelijk; suggesties ongewijzigd; kaart gelijk; alleen `vergelijkingsdata_gelijk` false.
- `vergelijkingsdiff.json`: 211 = 211 blokken, labels gelijk, **precies één cel** gewijzigd (blok "Vink en Huismus · vrouwtjes in rust", rij 0, kolom sp043).

### 14.3 Schermbewijs Huismus ↔ Vink (`b33/r2/`)

Route Soorten → zoeken → soortkaart; 320 en 390; beide richtingen; alle rollen geopend, inclusief Vrouwtje en het alternatieve paar "Vrouwtje · paar 2". Veldbewijs en vergelijkingen leesbaar in `b33/r2/{voor,na}/sp043-*.json`; PNG's in `b33/r2/schermbewijs-r2.zip` (manifest `schermbewijs-r2-manifest.json`, 56 bestanden).

| Controle (`b33/r2/vergelijkingscontrole.json`) | Uitkomst |
|---|---|
| Oude zin in ná-tekst (alle trajecten, rollen, breedtes) | **0** keer |
| Gewijzigde roltrajecten | 20: Huismus → Vink en Vink → Huismus × 320/390 × rollen Mannetje, Vrouwtje, In vlucht, Juveniel, Vrouwtje · paar 2 |
| Wijziging beperkt tot deze cel | ja, voor alle 20 (ná = vóór met alleen de zin vervangen) |
| Huismus ↔ Ringmus, Huismus ↔ Heggenmus | vóór = ná |
| Soortkaartpanelen Huismus (Overzicht, Herkenning, Leefwijze, Waar) | vóór = ná; 0 fouten; geen document- of paneeloverflow |

### 14.4 Bundeling schermbewijs B33-R1 en B33-R2

| ZIP | Bestanden | Bytes | Controle (`b33/r2/zipcontrole.json`) |
|---|---|---|---|
| `b33/r1/schermbewijs-r1.zip` | 208 PNG + MANIFEST.json | 47.935.430 | `testzip` OK; manifest in ZIP = los manifest; uitgepakt en per bestand byte- en SHA-256-gelijk aan `git show 5dadcf9:<pad>`; set gelijk aan de PNG-set op `5dadcf9` |
| `b33/r2/schermbewijs-r2.zip` | 56 PNG + MANIFEST.json | 12.014.963 | `testzip` OK; per bestand gelijk aan de werkbestanden vóór verwijdering |

ZIP_STORED met vaste tijdstempel (script `b33/script/bundle.py`). Losse PNG's van B33-R1 verwijderd; het oude checkpoint `5dadcf9` blijft herstelpunt. PR-diff vóór push lokaal geteld tegen merge-base `9a90191`: **2.929 bestanden** (was 3.124). Geen workflow- of testaanpassingen.

### 14.5 Lokale regressie

| Controle | Uitkomst |
|---|---|
| Node `tests/*.mjs` | 80/80 PASS |
| `build_knowledge.py --check` | OK, 108 profielen, 561 bronnen |
| Vaste browserset (14) | 13/14 direct PASS; `aviandra_month_map` r.106 FAIL, 1e herhaling PASS (B33-13) |
| f3_rev2_r11, f3_rev2_r14 | PASS |
| lookalike_r09, r10, r12 browser | FAIL, identiek op basis `5dadcf9` (panelen sp043, sp038, sp044) |
| Testartefacten | hersteld; persoonlijke instellingen buiten de commit |

### 14.6 Open punten na B33-R2

B33-17 afgehandeld. Open blijven: B33-15, B33-16, B33-18 (op eigenaarbesluit), en B33-2, B33-3, B33-4, B33-5, B33-6, B33-7, B33-8 (rest), B33-9 (rest), B33-11, B33-12, B33-13, B33-14, B27-8, B30-12, B32-13, B32-14, B01-8.

### 14.7 CI

| SHA | Uitkomst | Details |
|---|---|---|
| `2bb1acd15d7548761778281d619d325065928e06` | **63/64** | Alle 51 workflows gestart, 64 checks, niet gestart: 0. 63 PASS, waaronder r2b (https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/51101873657/job/157798891723) en de gedeelde soortkaart 320–430 light/dark. `species-data` FAIL op `tests/test_personal_guide.py:149` (Kuifeend-thumbnail, B27-8): https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/51101873856/job/157798892082; `test_aviandra_month_map.py` slaagt in dezelfde job |

## 15. Eigenaarakkoord B33 (23-12-2026)

| | |
|---|---|
| Besluit | Kevin accepteert B33 inclusief B33-R1 en B33-R2, sp039 Kneu, sp040 Goudvink, sp041 Appelvink, sp042 Roodmus en sp043 Huismus, als cataloguscheckpoint op exact `2bb1acd15d7548761778281d619d325065928e06`, na onafhankelijke eindcontrole |
| CI | Alle 51 workflows gestart; 63 van 64 checks geslaagd. `species-data` faalde op `test_personal_guide.py:149`, de bekende Kuifeend-thumbnail (B27-8): https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/51101873856/job/157798892082 |
| Uitzondering | CI 63/64 eenmalig toegestaan **uitsluitend** voor de catalogusacceptatie van `2bb1acd15d7548761778281d619d325065928e06`. Geldt niet voor andere commits, niet voor appintegratie en niet voor B34 |
| B27-8 | Run toegevoegd; testherstel blijft een apart eigenaarbesluit |
| Open punten | B33-17 afgehandeld (B33-R2). B33-15, B33-16 en B33-18 blijven open, evenals B33-2, B33-3, B33-4, B33-5, B33-6, B33-7, B33-8 (rest), B33-9 (rest), B33-11, B33-12, B33-13, B33-14, B27-8, B30-12, B32-13, B32-14, B01-8 |
| Teller en wachtrij | 43/597 eigenaar-geaccepteerd; sp039–sp043 toegevoegd aan de appintegratiewachtrij (sp023–sp043) |
| Release | Appintegratie, uitrol, #511, APP_VERSION, merge, deployment en vaste alias blijven buiten scope (HOLD) |

## 16. Bundeling schermbewijs B33 (23-12-2026, bij de B34-afronding)

De 208 PNG's uit `b33/voor` en `b33/na` staan verliesvrij in `b33/schermbewijs-b33.zip` (manifest: `b33/schermbewijs-b33-manifest.json`; controle: `b33/zipcontrole.json`, 208 van 208 identiek aan `1f2fbe47c62ef36415cf6bfe5ee49a8eb766136e`). Veldbewijzen, vergelijkingen en diffs blijven direct leesbaar. De losse PNG's blijven terug te halen op die SHA. Inhoud en akkoord van B33 zijn ongewijzigd. Aanleiding: B34-19 (dossier B34 §9.3).

## IP-3 · Label van drie profielzinnen (25-12-2026)

Akkoord Kevin 25-12-2026. Alleen het onderwerplabel in `knowledge.json` is gewijzigd; tekst en bronnen zijn gelijk. De app toont het onderwerp `seizoen` niet.

| Soort | Label | Zichtbaar onder |
|---|---|---|
| sp039 Kneu | `seizoen` → `kleed` | Herkenning, Uitgebreide herkenning, Kleed |
| sp041 Appelvink | `seizoen` → `bouw` | Herkenning, Uitgebreide herkenning, Bouw |
| sp043 Huismus | `seizoen` → `kleed` | Herkenning, Uitgebreide herkenning, Kleed |

Elke tekst staat op 320 en 390 px precies één keer in de soortkaart (`b33/ip3-320.json`, `b33/ip3-390.json`). De profielen sp001–sp053 zijn hiermee gelijk aan app-pakket #516 (`68bdb6a`). De B36-gegevens zijn niet gewijzigd.
