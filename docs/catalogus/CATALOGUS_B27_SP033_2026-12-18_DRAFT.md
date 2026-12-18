# Cataloguscontrole 597 · B27 · sp033 Kuifmees (*Lophophanes cristatus*)

| | |
|---|---|
| Opdracht | Eigenaar 18-12-2026: B26-R2 afronden en de volgende soort uit het register (sp033) volgens cataloguswerkwijze §7.1. Geen nieuwe vergelijkingsblokken, kaartdata, kaartlogica of media |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief |
| Basis | `c4e0cffac42780f68c86b29c3efc5178c9e6be17` (B26-afronding). Lokaal = remote = PR-head; werkboom schoon |
| Omvang | Alleen sp033: `species.js` (record), Leefwijze (`species_life.json` → `speciesLife.js`), kennisprofiel (`knowledge.json` → `speciesKnowledge.js`). Bronregister: alleen de vier Kuifmees-sleutels (metadata). Ongewijzigd: vergelijkingsdata, suggesties, kaart, ontwerp, appwerking, schema, tests, generatoren, media en `APP_VERSION` |
| Status | **GEACCEPTEERD ALS CATALOGUSCHECKPOINT** op B27-R2 `4c2dd00e01cc0afe14d4a7b4835b1f865ffa79be` (eigenaar 18-12-2026, na onafhankelijke eindcontrole; §10). CI 63/64 met eenmalige uitzondering voor deze commit (B27-8). 33/597 geaccepteerd; release HOLD |

## 1. Bronnen (gelezen 18-12-2026)

| Code | Bron | Reikwijdte | Leesstatus |
|---|---|---|---|
| VB_KUIFMEES | Vogelbescherming, Kuifmees | Nederland | live |
| SOV_KUIFMEES | Sovon, stats.sovon.nl/stats/soort/14540 | Nederland | live |
| BZH_KUIFMEES | Blasco-Zumeta & Heinze, 14540 Crested Tit (identificatie, sexing, ageing, rui) | Europa, in de hand | live |
| BTO BirdFacts Crested Tit | gewicht, broedgegevens, VK-status | VK (Schotland) | live (alleen in `guideReview` en dit dossier) |
| RSPB_KUIFMEES | RSPB, Crested Tit | **VK (Schotland)** | live; lengte en spanwijdte staan niet meer in de paginatekst |
| GBIF | species/2487883: *Lophophanes cristatus* (Linnaeus, 1758), ACCEPTED, Paridae | taxonomie | live |
| ANWB | — | — | **NOT TESTED** (B01-1) |

## 2. Claims per veld (oud → nieuw)

Legenda: **B** = bevestigd · **C** = gecorrigeerd · **O** = open.

| Veld (scherm) | Oud | Nieuw | Bron · vindplaats · populatie / bewijsgrens |
|---|---|---|---|
| `nameSci`, `family`, `category`, `status`, `months`, `breeding` | *Lophophanes cristatus* · Mezen · standvogel · "Standvogel · jaarrond" · jan–dec · ja | **B** | GBIF 2487883 (ACCEPTED, Paridae); SOV "echte standvogel", "zelden buiten het broedgebied"; VB |
| `nameEN` | European Crested Tit | **B** (niet opnieuw tegen IOC getoetst) | — |
| `redList` | geen | **B** | SOV Rode Lijst-veld "-"; VB: niet op de Rode Lijst, wel op de **Oranje lijst** van Nederlandse broedvogels (niet getoond, B27-5) |
| `frequency` | vrij-algemeen | **B** | VB: vrij talrijke broedvogel; 13.000–17.000 paren |
| `regions` | bos | **C: bos, duinen** | SOV: buiten de hoge zandgronden "alleen in de Hollandse duinen" |
| `fieldmarks` (Overzicht · Snel herkennen) | kleine mees, spitse zwart-witte kuif, zwarte lijn achter lichte wang, donkere keel | **C**: grijsbruin; spitse, zwart-wit geschubde kuif; lichte wang met gebogen zwarte lijn; zwarte keel; kuif kan plat liggen → wangtekening; man en vrouw gelijk; jonge vogels kortere kuif | VB (bruine bovendelen, zwart-witte kop, opzetbare driehoekige kuif, "geen verschil tussen mannetje en vrouwtje"); BZH ("black throat", kuifveren zwart met witte rand, juveniel "short crest"). Grens: platliggende kuif volgt uit "opzetbaar" (VB) en de bestaande vergelijkingstip |
| `size.length` | ca. 11–12 cm | **B** | §1.1: VB 10,5–12 + BZH 11–12 → gemiddeld 10,75–12 → ca. 11–12 cm |
| `size.wingspan`, `size.weight` | 17–20 cm · 9–13 g (verborgen) | **ongewijzigd, O** (B27-2) | VB en BZH geven geen spanwijdte of gewicht; BTO 11,5 g (levende vogels, VK); RSPB-waarden niet meer op de pagina |
| `plumage.adult_m` + badge | hetzelfde veldkleed | **C**: hetzelfde kleed (kuif, wang met zwarte boog, zwarte keel); alleen uiterste vleugelmaten in de hand wijzen op het geslacht. Badge "Man en vrouw lijken op elkaar" blijft | BZH: "sexes alike"; vleugel man > 63 mm, vrouw < 59 mm, alleen bij uitersten. Grens: in de hand |
| `plumage.juv` | "doorgaans" korte kuif, bruingrijze iris, spitse staartpunten | **C**: korte kuif als veldkenmerk; iris en spitse staartpennen **in de hand** | BZH juveniel: vers kleed, spitse staartpunten, bruingrijze iris, korte kuif. Grens: iris en staart alleen in de hand |
| `plumage.jaarling` | leeg | **C (nieuw)**: spitse staartpennen, tegen eind herfst meestal gesleten; iris tot ca. februari meestal bruinig; ruigrens als een deel van de grote dekveren is vernieuwd; adult afgerond, roodachtige iris, lange kuif. **In de hand, aanvullend** | BZH eerste jaar / tweede kalenderjaar en adult. Grens: alleen in de hand |
| `distribution` (Waar) | bossen met veel dennen; naaldbomen en **gemengd bos** met dood hout | **C**: standvogel van naaldbos, vooral door dennen gedomineerd; min of meer gesloten areaal op de hogere zandgronden, daarbuiten alleen Hollandse duinen; verspreiding al tientallen jaren gelijk; 13.000–17.000 broedparen (2018–2020); wintermaximum 40.000–50.000 (2012/13–2014/15). "Gemengd bos" vervalt (geen bron) | SOV (verspreiding, aantallen, "volledig gebonden aan naaldbos, vooral dennen"); VB ("door dennen gedomineerde naaldbossen zijn favoriet"; 13.000–17.000 paren) |
| `guideReview` | 3 bronnen, 12-11-2026 | 4 bronnen (+ BTO BirdFacts), notitie (lengte, BTO-gewicht, in de hand), datum 18-12-2026; `similarSexes` en `dimensions` ongewijzigd | — |
| `photoTip` | zijaanzicht, kuif, zwarte boog | **B** | sluit aan op VB/BZH |
| Leefwijze `period`, `months` | half apr–jul · apr–jul | **B** (O, B27-3) | VB: "half april tot juli". SOV: eileg eind maart–half juni, piek half april–half mei |
| Leefwijze `eggs` | meestal 4–8 | **C: meestal 4–8, soms tot 11** | VB. SOV doorgaans 5–8; BTO 5–6 (5–8, VK) (B27-3) |
| Leefwijze `incubation`, `fledging`, `broods` | 13–18 d · 16–22 d (+23–25 d gevoerd) · 1–2 | **B** (O, B27-3) | VB. SOV 15–17 d en 19–21 d; BTO 13–16 d en 20–25 d (VK); 1–2 broedsels bij alle drie |
| Leefwijze `nest` | holte in zacht dood hout, vaak berk; vrouwtje hakt | **C**: zelf uitgehakte holte in zacht, vermolmd hout, vaak in een dode berk; vrouwtje hakt; soms nestkast | VB (dode berken, hout "zacht genoeg", vrouwtje hakt uit); SOV (vermolmd hout, "soms in een nestkast") |
| Leefwijze `diet` | ongewervelden; winter zaden naaldbomen en bessen | **C**: bessen gespecificeerd als meidoorn en lijsterbes | VB |
| Leefwijze `behaviour` | druk door takken en boomtoppen; winter met andere mezen | **C**: zoekt voedsel klimmend langs stammen en hangend aan takken, vooral in naaldbomen; legt in herfst en winter voorraden aan; winter in groepsterritoria. "Sluit zich bij andere mezen aan" vervalt (niet in de bronnen gevonden) | RSPB en BTO (foerageren, voedselvoorraad; VK-bronnen, gedrag niet regiogebonden); SOV (groepsterritoria in de winter) |
| Leefwijze `migration` | standvogel; jongen zwerven na het broeden | **C**: echte standvogel, zelden buiten het broedgebied; alleen jonge vogels vormen in nazomer en winter zwervende groepjes | VB ("Alleen jonge vogels vormen in de winter zwervende groepjes"); SOV |
| Leefwijze `voice` | trillende brr-dr-dr-roep met hoge zi-tonen | **C**: roep scherp trillend; zang = schelle, ratelende roepjes 'brr-dr-dr-dr' en hoog 'zi-zi-zu-zi' | VB (de klanknabootsingen staan bij de zang, niet bij de roep). **Niet zichtbaar** (B27-4) |
| Profiel `summary`, `caution`, `detail` (geslacht, leeftijd) | — | afgestemd op het record; leeftijd en geslacht als in-de-handkenmerken benoemd | BZH, VB |
| Profiel `habitat`, `status` (voorkomen, **aantal**, **trend**), `life`, `voice`, `basis.size` | habitat "naald- en gemengd bos"; status alleen voorkomen; size-tekst met RSPB-waarden | habitat naaldbos/dennen; aantal en trend nieuw (SOV broedvogeltrend sinds 1990 en laatste 12 jaar: "geen significante aantalsverandering"; na een toename tot ca. 1985 "neigingen tot afname"); size-tekst alleen met VB en BZH | SOV, VB, BZH. `keyMarks`, `critical`, `similar` ongewijzigd |
| Bronregister | RSPB_KUIFMEES scope "Nederland" | **C**: register "EU · Verenigd Koninkrijk", scope "Verenigd Koninkrijk (Schotland)", editie met hercontrole; `checked` 18-12-2026 voor de vier Kuifmees-sleutels | BTO en RSPB: soort in het VK beperkt tot Noord-Schotland |

## 3. Bestaande vergelijkingen (beide richtingen, 320/390)

| Paar | Route | Inhoud | Oordeel |
|---|---|---|---|
| sp033 → sp031 | eerste suggestie Matkop | Kruin / Wang; tip juveniele korte kuif | juist, in lijn met de nieuwe tekst |
| sp031 → sp033 | "Wijzig soort" → Kuifmees | idem | idem |
| sp033 → sp032 | "Wijzig soort" → Glanskop | Kruin / Wang; tip platte kuif | juist |
| sp032 → sp033 | "Wijzig soort" → Kuifmees | idem | idem |

- Vastgelegde vergelijkingsgegevens vóór = na in alle acht opnamen (`b27/voor|na/vergelijking-*.json`).
- Schermen: 7 van 8 pixelgelijk. sp033 → sp031 op 390 px wijkt alleen af in de rolknoppenbalk, maximaal 2/255 kleurverschil (anti-aliasing, zoals in B26).
- Geen nieuw vergelijkingsblok. Het profiel noemt in `critical` "gespikkelde kuif" naast "geschubde kuif" in het record; dat is geen inhoudelijke tegenspraak en blijft staan.

## 4. Schermbewijs (lokaal Chromium, 320 en 390)

Route: Soorten → zoeken "Kuifmees" → lijstrij sp033 → soortkaart → tab (`b27/script/capture.py`; opent ook de accordeons onder Leefwijze). Vóór = `c4e0cff` (worktree), na = kandidaat.

| Scherm | Na (320 en 390) |
|---|---|
| Overzicht | nieuwe Snel herkennen (geschubde kuif, platte kuif → wang, man = vrouw, jonge vogel korte kuif); lengte ca. 11–12 cm ongewijzigd |
| Herkenning | Volwassen (geslacht in de hand), Juveniel (iris en staart in de hand), **Jaarling nieuw**; Meer kenmerken met nieuwe Let op en detail; Zang en roep: alleen zangopname, geen tekst (B20-7) |
| Leefwijze | eieren, nest, voedsel, gedrag, trek nieuw; Status en trend met aantal en trend nieuw |
| Waar | nieuwe verspreidingstekst; leefgebied + Duinen; kaart gelijk |
| Onzichtbaar | "brr-dr" en "zi-zi" op geen scherm, vóór noch na (B27-4); bronlabels en `guideReview` niet getoond (B26-6) |
| Overloop / fouten | 0 paginafouten vóór en na; overloopmeting vóór = na op alle tabbladen |

## 5. Kaart

Buiten deze ronde: kaartdata en -logica ongewijzigd (597-diff: kaart gelijk). Geen nieuwe GBIF-controle uitgevoerd; volgt bij de kaartherbouw (B01-8).

## 6. Controles

| Controle | Uitkomst |
|---|---|
| 597-vergelijking t.o.v. `c4e0cff` (`b27/diff597.json`) | 597 = 597. Soortrecords: alleen sp033 (`regions`, `fieldmarks`, `plumage.adult_m`, `plumage.juv`, `plumage.jaarling`, `guideReview.date/sources/note`, `distribution`). Leefwijze en kennisprofielen: alleen sp033. Bronregister: VB_KUIFMEES, BZH_KUIFMEES, SOV_KUIFMEES, RSPB_KUIFMEES. Vergelijkingsdata, suggesties (0/597) en kaart gelijk |
| Generatoren | `build_knowledge.py --check`: 108 profielen, 535 bronnen, gelijk. `build_life.py`: alleen sp033 |
| Node | 76/76 PASS |
| Browser | 14/14 PASS. Bij de laatste zes tests liepen per vergissing twee reeksen tegelijk (alle PASS, behalve één `aviandra_month_map`-run). `aviandra_month_map` faalde daarna nog twee keer los op de bekende flake (r. 106, scroll-assertie; ook op basiscommits, B23-R1) en slaagde bij de derde losse herhaling |
| CI | zie PR-checks op de B27-eind-SHA |

## 7. Open punten B27

| ID | Punt | Eerstvolgende controle |
|---|---|---|
| B27-1 | Gedrag (foerageren, voedselvoorraad) steunt op VK-bronnen (RSPB, BTO); geen Nederlandse bron voor dit onderdeel | NL-bron |
| B27-2 | Spanwijdte 17–20 cm en gewicht 9–13 g: niet in VB of BZH; RSPB-waarden niet meer op de pagina; verborgen. BTO 11,5 g (VK) als bronvermelding | maatbesluit B20-1 |
| B27-3 | Broedgegevens: eileg VB half april–juli tegen SOV eind maart–half juni; eieren VB 4–8 (tot 11), SOV 5–8, BTO 5–6 (5–8); broedduur VB 13–18, SOV 15–17, BTO 13–16; nestjongen VB 16–22, SOV 19–21, BTO 20–25. App houdt VB | eigenaarbesluit |
| B27-4 | Roep- en zangtekst niet zichtbaar door de zangopname (B20-7) | besluit B20-7 |
| B27-5 | VB noemt de Oranje lijst; de app kent daarvoor geen veld | ontwerpbesluit |
| B27-6 | `nameEN` niet opnieuw tegen IOC getoetst | volgende taxonomiecontrole |
| B27-7 | Leesstatus: ANWB NOT TESTED | — |
| B27-8 | CI `species-data`: `test_personal_guide.py` r. 149 (thumbnail sp092 Kuifeend) faalt; zie §8 | eigenaarbesluit testherstel / CI-uitzondering |
| B27-9 | ~~Profiel `habitat` mist "geïsoleerde plekken elders"~~ **opgelost in B27-R2** (§9) | — |
| B01-8 | Kaart in deze ronde niet opnieuw tegen GBIF getoetst | kaartherbouw |

Teller: technisch getoetst **33** · eigenaar geaccepteerd 32 · 0 volledig geverifieerd. Volgende ID: sp034.

## 8. Revisie R1 (eigenaar 18-12-2026)

| | |
|---|---|
| Opdracht | Eén correctie in sp033 `distribution` (Waar); rest van de tekst en de filters Bos en Duinen behouden |
| Basis | `8e8cb5135a379b604473ca5f08f69722905f3f30`. Lokaal = remote = PR-head; writerclaim actief; werkboom schoon |
| Oud | "Een min of meer gesloten verspreiding op de hogere zandgronden; daarbuiten alleen in de Hollandse duinen." |
| Nieuw | "De Kuifmees heeft een vrijwel aaneengesloten broedgebied op de hogere zandgronden. Daarbuiten broedt de soort in de Hollandse duinen en op enkele geïsoleerde plekken elders." |
| Bron | Sovon, stats.sovon.nl/stats/soort/14540, Beschrijving voorkomen → Broedtijd: "Buiten een min of meer gesloten areaal op de hoge zandgronden komt de soort alleen voor in de Hollandse duinen en op geïsoleerde plekken elders." (gelezen 18-12-2026). Populatie: Nederlandse broedvogels. In B27 was het slot "en op geïsoleerde plekken elders" weggevallen |
| 597-vergelijking t.o.v. `8e8cb51` (`b27/r1/diff597.json`) | 597 = 597. Soortrecords: alleen sp033, veld `distribution`. Leefwijze, kennisprofielen, bronregister, vergelijkingsdata, suggesties en kaart gelijk |
| Schermbewijs (`b27/r1/voor`, `b27/r1/na`) | Route: Soorten → zoeken "Kuifmees" → lijstrij sp033 → Waar, 320 en 390 px. Nieuwe zinnen zichtbaar, oude zin weg; filters Bos + Duinen gelijk. Overzicht, Herkenning en Leefwijze: paneeltekst en kaarten vóór = na. Vergelijkingen in beide richtingen: data gelijk, schermen pixelgelijk of ≤ 2/255. Pixelverschillen in twee volledige Leefwijze-opnamen komen door nog niet geladen lazy-thumbnails (vierde galerijfoto en vergelijkingsicoon); tekst gelijk. 0 paginafouten; overloop vóór = na |
| Niet gewijzigd | Profiel `habitat` sp033 houdt "daarbuiten alleen in de Hollandse duinen"; niet zichtbaar op de vastgelegde schermen, buiten deze revisie (B27-9) |
| Node | 76/76 PASS |
| Browser | 14 tests in één sequentiële reeks: 13 PASS bij de eerste run. `aviandra_month_map` faalde 6× op de bekende flake (r. 106, scrollpositie Vogelfotografie in de **Boerenzwaluw**-dialoog; sp033 komt in die stap niet voor) en slaagde bij de 7e losse herhaling. Op basis `8e8cb51` slaagde dezelfde test 2/2 in deze sessie; de flake trad eerder ook op basiscommits op (B23-R1) |
| CI | 63/64 op `f4a3bcc`; `species-data` faalt op r. 149 (B27-8), na herstel van een GitHub-infrastructuurstoring: https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/50376013486/job/155435811348 |

Open punt **B27-8** · CI `species-data` faalt op `tests/test_personal_guide.py` r. 149: thumbnail sp092 Kuifeend heeft na hertekenen geen `/assets/species/`-src ("element(s) not found"). Bewijs: kandidaat B27 `8e8cb51`, 4 pogingen alle FAIL (https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/50345912047/job/155334823493); documentatiecommit B26-afronding `c4e0cff`, zonder soortdata, FAIL (https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/50335046830/job/155272540340). Op `232b57a` slaagde dezelfde job bij de derde poging; lokaal PASS. Testherstel en een eventuele uitzondering op de CI-eis zijn aparte eigenaarbesluiten. Uitslag op de R1-eind-SHA: zie PR-rij B27-R1.

Nieuw open punt: **B27-9**, profiel `habitat` sp033 mist "geïsoleerde plekken elders" (zelfde Sovon-passage); afzonderlijke revisie nodig.

## 9. Revisie R2 (eigenaar 18-12-2026) · B27-9

| | |
|---|---|
| Opdracht | Alleen B27-9: `knowledge.json` sp033 `habitat`; overige habitattekst behouden; `speciesKnowledge.js` via de bestaande generator |
| Basis | `f4a3bcc12cf3de68a81f58bd3f696a6870b6fd3f`. Lokaal = remote = PR-head; writerclaim actief; werkboom schoon |
| Oud | "Volledig gebonden aan naaldbos, vooral door dennen gedomineerd bos. Een min of meer gesloten verspreiding op de hogere zandgronden; daarbuiten alleen in de Hollandse duinen." |
| Nieuw | "Volledig gebonden aan naaldbos, vooral door dennen gedomineerd bos. Een min of meer gesloten verspreiding op de hogere zandgronden. Buiten de hogere zandgronden broedt de Kuifmees in de Hollandse duinen en op enkele geïsoleerde plekken elders." Bronnen (VB_KUIFMEES, SOV_KUIFMEES) en `kind: nederland` ongewijzigd |
| Bron | Sovon, https://stats.sovon.nl/stats/soort/14540, Beschrijving voorkomen → Broedtijd: "Buiten een min of meer gesloten areaal op de hoge zandgronden komt de soort alleen voor in de Hollandse duinen en op geïsoleerde plekken elders." (gelezen 18-12-2026; Nederlandse broedvogels) |
| Generator | `build_knowledge.py`: 108 profielen, 535 bronnen; `--check` gelijk aan de bron |
| 597-vergelijking t.o.v. `f4a3bcc` (`b27/r2/diff597.json`) | 597 = 597. Soortrecords gelijk (geen velden gewijzigd). Kennisprofielen: alleen sp033, veld `habitat` (`profielvelden_per_soort`, nieuw in dit script). Leefwijze, bronregister, vergelijkingsdata, suggesties en kaart gelijk |
| Waar zichtbaar | Tab Waar → accordeon **"Leefgebied in detail"** → "In Nederland" (`whereDetails` in `knowledgeSections.js`). Standaard dichtgeklapt, dus pas zichtbaar na openen. Opnamescript `b27/r2/script/capture.py` opent die accordeon nu ook |
| Schermcontrole 320/390 | Route: Soorten → zoeken "Kuifmees" → lijstrij sp033 → Waar. Na: nieuwe zin zichtbaar in "Leefgebied in detail", oude weg. Het verschil in de paneeltekst is precies deze vervanging. Accordeon "Leefgebied": R1-tekst en filters Bos + Duinen vóór = na. Overzicht, Herkenning en Leefwijze: tekst en kaarten vóór = na. Vergelijkingen in beide richtingen: data gelijk, schermen ≤ 2/255. Pixelverschillen in volledige Overzicht- en Leefwijze-opnamen komen van fotominiaturen die nog laden (zoals R1). 0 paginafouten; overloop vóór = na |
| Node | 76/76 PASS |
| Browser | 14/14 PASS bij de eerste run, geen herhalingen |
| CI | 63/64 op `4c2dd00e01cc0afe14d4a7b4835b1f865ffa79be`; `species-data` faalt op `test_personal_guide.py` r. 149 (B27-8): https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/50395215604/job/155483313153 |

## 10. Eigenaarakkoord B27 (18-12-2026)

| | |
|---|---|
| Besluit | Eigenaar accepteert B27 sp033 Kuifmees, inclusief R1 en R2, als **cataloguscheckpoint** op `4c2dd00e01cc0afe14d4a7b4835b1f865ffa79be` na de onafhankelijke eindcontrole van B27-R2 |
| Gecontroleerd vóór vastleggen | Lokaal = remote = PR-head #490 = `4c2dd00e01cc0afe14d4a7b4835b1f865ffa79be`; writerclaim Claude actief, alleen deze tak; werkboom schoon |
| CI-uitzondering | GitHub 63/64 op `4c2dd00e01cc0afe14d4a7b4835b1f865ffa79be`. De eigenaar staat 63/64 **uitsluitend toe voor de catalogusacceptatie van deze commit**. De uitzondering geldt niet voor latere commits, appintegratie of release |
| B27-8 (open) | `species-data` faalt op `tests/test_personal_guide.py` r. 149 (thumbnail sp092 Kuifeend). Runs: `c4e0cff` https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/50335046830/job/155272540340 · `8e8cb51` (4×) https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/50345912047/job/155334823493 · `f4a3bcc` https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/50376013486/job/155435811348 · `4c2dd00` https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/50395215604/job/155483313153. Testherstel blijft open (apart besluit) |
| B27-9 | Opgelost in B27-R2 (§9) |
| Open (gedocumenteerd) | B27-1 t/m B27-8 en B01-8 |
| App | sp033 in de wachtrij voor de volgende geautoriseerde appintegratie (met sp023–sp032). Geen appintegratie in deze ronde |
| Teller | **33/597 eigenaar geaccepteerd** · 0 volledig geverifieerd · release HOLD |
| Datawijziging | geen |
