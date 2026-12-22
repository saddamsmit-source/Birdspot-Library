# Cataloguscontrole 597 · B33 · sp039 Kneu t/m sp043 Huismus

| | |
|---|---|
| Opdracht | Eigenaar 22-12-2026: B32-R1 afronden en sp039 t/m sp043 samen als één ronde B33 behandelen volgens cataloguswerkwijze §7.1. Per soort brongedragen controle van record, Leefwijze, kennisprofiel en bestaande vergelijkingen; aansluiting tussen Snel herkennen, kleedkaarten, samenvatting, kernkenmerken en details per leeftijd, geslacht en seizoen. Onbewezen of strijdige claims blijven open |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief |
| Basis | `19d570c3be0d29152bec1a2f0a10f152d6e5e6ad` (B32-afronding). Lokaal = remote = PR-head; werkboom schoon |
| Omvang | Alleen sp039–sp043: `species.js` (records), Leefwijze (`species_life.json` → `speciesLife.js`), kennisprofielen (`knowledge.json` → `speciesKnowledge.js`), bronregister (11 nieuwe sleutels, 2 bijgewerkt). Ongewijzigd: vergelijkingsdata, suggesties, kaart, `guideReview`, `seasonal_plumage.json`, statusvelden, media, ontwerp, appwerking, tests, generatoren en `APP_VERSION` |
| Status | **KANDIDAAT** voor alle vijf soorten; wacht op onafhankelijke eindcontrole B33. 38/597 geaccepteerd; appintegratie en uitrol HOLD |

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

## 9. CI

Wordt na push ingevuld in PR #490 (rij B33) en in het register.
