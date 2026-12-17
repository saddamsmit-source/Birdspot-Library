# Cataloguscontrole 597 · B24 · sp030 Pimpelmees (*Cyanistes caeruleus*)

| | |
|---|---|
| Opdracht | Eigenaar 17-12-2026: B23 afronden en B24 sp030 Pimpelmees. Te controleren: taxonomie, herkenning, leeftijd en geslacht, maten, NL-verspreiding, status, leefgebied, broeden, voedsel, gedrag, trek en geluid. Extra aandacht: kruin, oogstreep, wangtekening en onderzijde tegenover Koolmees; juveniel en eerstejaars (veld tegen in de hand); overlap man/vrouw; vergelijking Pimpelmees ↔ Koolmees in beide richtingen; zichtbaarheid van de geluidstekst (B20-7); kaart. Geen appintegratie of uitrol |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief |
| Basis | `4683720d0996f2414ab3942fdf8128b9da9f1b5c` (B23-afronding). Lokaal = remote = PR-head; werkboom schoon |
| Omvang | Alleen sp030: `species.js` (record), Leefwijze (`species_life.json` → `speciesLife.js`) en kennisprofiel (`knowledge.json` → `speciesKnowledge.js`, plus nieuwe bronsleutels BTO_PIMPEL en OTT_PIMPEL_LEEFTIJD). Ongewijzigd: vergelijkingsdata, suggesties, kaart, ontwerp, appwerking, schema, tests, generatoren, media en `APP_VERSION` |
| Status | **GEACCEPTEERD ALS CATALOGUSCHECKPOINT** op B24 `57b031ddbb51de73218c860bd9e9b8a6ed8c4b35` (eigenaar 17-12-2026, §9). Onafhankelijke eindcontrole geslaagd, CI 64/64. 30/597 geaccepteerd |

## 1. Bronnen (gelezen 17-12-2026)

| Code | Bron | Reikwijdte | Leesstatus |
|---|---|---|---|
| VB_PIMPEL | Vogelbescherming, Pimpelmees | Nederland | live (opgeslagen kopie 16-12-2026) |
| SOV_PIMPELMEES | Sovon, stats.sovon.nl/stats/soort/14620 | Nederland | live |
| BZH_PIMPEL | Blasco-Zumeta & Heinze, 393 Eurasian Blue Tit (identificatie, sexing, ageing, rui) | Europa, in de hand | live |
| OTT_PIMPEL | Ringers' DigiGuide (Ottenby), Blue Tit sexing | Europa (Zweden), in de hand | live |
| OTT_PIMPEL_LEEFTIJD | Ringers' DigiGuide (Ottenby), Blue Tit ageing (nieuwe bronsleutel) | Europa (Zweden), in de hand | live |
| BTO_PIMPEL | BTO BirdFacts, Blue Tit (nieuwe bronsleutel) | VK | live |
| VB_MEZEN, VB_KOOL, CLO_KOOL, WT_PIMPEL | bestaande profielbronnen | NL/VK | niet opnieuw gelezen; bijbehorende claims ongewijzigd |
| GBIF | species/2487879: *Cyanistes caeruleus* (Linnaeus, 1758), ACCEPTED | taxonomie | opgeslagen kopie |
| ANWB | — | — | **NOT TESTED** (B01-1) |

## 2. Claims per veld (oud → nieuw)

Legenda: **B** = bevestigd · **C** = gecorrigeerd · **O** = open.

| Veld (scherm) | Oud | Nieuw | Bron |
|---|---|---|---|
| `nameSci`, `nameEN`, `family` | *Cyanistes caeruleus* · Eurasian Blue Tit · Mezen | **B** | GBIF |
| `category`, `status`, `statusExtra`, `months`, `frequency`, `breeding`, `redList`, `regions` | standvogel · "Standvogel, ook doortrekker en wintergast · jaarrond" · wintergast · jan–dec · algemeen · ja · geen · bos, stedelijk | **B** | VB (standvogel; doortrekkers en overwinteraars), SOV (Rode Lijst "–", staat van instandhouding gunstig) |
| `fieldmarks` | blauwe kruin en vleugels, gele borst, witte wangen, smalle donkere oogstreep; jong gelige wangen | + zwartblauwe kinvlek, donkere halsband; gele onderzijde zonder brede zwarte middenstreep; één witte vleugelstreep, groenige rug; tegenover Koolmees (groter, zwarte kap, zwarte middenstreep); jong: bleekgele wangen en doffe blauwgrijze kruin | VB_PIMPEL (petje, oogstreep, kinvlek, gele borst), BZH ("wings with one white band", groenige bovendelen, halsband), VB_MEZEN/VB_KOOL (bestaande profielclaim Koolmees) |
| `size.length` | 10,5–12 cm | **ca. 11–12 cm** | §1.1: VB 10,5–12 en BZH 11–12 → 10,75–12 → ca. 11–12 (profiel `basis.biometrics`, KV-13/KV-14) |
| `size.wingspan`, `size.weight` | 17–20 cm · 9–12 g (verborgen) | **ongewijzigd en verborgen** (O, B24-2) | BTO-bronvermelding: volwassen 9,7–12,2 g (5e–95e percentiel, n=77.569), juveniel 9,6–12 g (n=64.622), VK; spanwijdte zonder primaire bron met bereik (WT 18 cm, één waarde) |
| `plumage.adult_m` (Herkenning · Volwassen) + badge | "Mannetjes zijn gemiddeld feller gekleurd; kleur alleen maakt een losse foto niet tot een zekere geslachtsbepaling." | man gemiddeld dieper blauwe kruin, bredere en donkerdere halsband, bredere donkerdere oogstreep, dieper blauwe dekveren; vrouw bleker, dekveren grijsblauw met soms groenige zweem; **tussenvormen regelmatig, vooral eerste- en tweedejaars; in het veld hooguit bij typische vogels, liefst naast elkaar in goed licht; losse foto volstaat niet**. Badge "Man en vrouw lijken op elkaar" (`similarSexes`) blijft | OTT_PIMPEL (kruin, halszijde, oogstreep "intermediates are frequently seen", dekveren; "some should be left undetermined"), BZH (dekveren, halsband; "intermediate specimens exist, mainly birds of 1st/2nd year"), BTO (geslachten gelijk, man gemiddeld iets feller), VB |
| `plumage.juv` | bleekgele wangen, minder scherpe tekening; rui binnen enkele weken | + doffe blauwgrijze kruin; **niet op het kleed te seksen**; rui meestal in oktober klaar | BZH (juveniel; "cannot be sexed using plumage pattern"; postjuveniele rui "usually finished in October"), BTO jonge vogels (bestaand) |
| `plumage.jaarling` | leeg | ruigrens tussen vernieuwde diepblauwe grote dekveren en behouden dofblauwgrijze handpendekveren; grote dekveren meestal allemaal vernieuwd; bij een deel ook vernieuwde, blauwere, afgeronde middelste staartpennen naast grijzere, spitse oude; **in de hand, aanvullend** | BZH (ageing, rui), OTT_PIMPEL_LEEFTIJD (86% alle grote dekveren, Ottenby 2011–2013, n=1.516; "many also include both R1") |
| `distribution` | "Loofbossen, parken en tuinen door heel Nederland; in de winter ook rietkragen." | ontbreekt vrijwel nergens waar bomen staan; talrijkst in oud loofbos op de hoge gronden; ook dorpen, steden, parken, tuinen (nestkasten); winter ook rietkragen; 250.000–400.000 broedparen (2018–2020); winter max. 500.000–2.000.000 (2012/13–2014/15); doortrek max. 200.000–1.000.000 (2007/08–2011/12) | SOV, VB |
| `guideReview` | 2 bronnen, datum 06-11-2026 | 7 bronnen, notitie (§1.1, BTO-gewicht), datum 17-12-2026; `dimensions` lengte en `similarSexes` ongewijzigd | — |
| Leefwijze `period`, `incubation`, `fledging`, `broods`, `months`, `nest` | eind mrt–jul · 13–15 d · 15–23 d (+2–3 wk gevoerd) · meestal 1, soms 2 · mrt–jul · boomholte of nestkast | **B** (afwijkingen B24-3) | VB; SOV eileg begin april–begin juni, broedduur 13–15 |
| Leefwijze `eggs` | gemiddeld 10 | **meestal 7–13, gemiddeld ca. 10** | SOV (meestal 7–13), VB (gemiddeld 10); BTO 8–10 (2–16) |
| Leefwijze `diet` | insecten, larven, spinnen; winter zaden en voer | + rupsen, geleedpotigen; winterzaden van berk, lariks, haagbeuk, Spaanse aak; pinda's | VB |
| Leefwijze `behaviour` | acrobatisch op dunne takken; insecten uit riet | + vaak hoog in de boom; altijd alert, alarmeert vaak als eerste bij katten of roofvogels | VB |
| Leefwijze `migration` | meestal standvogel; deel zwerft; najaar vogels uit N- en O-Europa | + zwerft naar België en Frankrijk; doortrek half sep–half nov, piek half okt; stuwingspunten soms honderden per dag; voorjaarstrek feb–apr beperkt | VB, SOV |
| Leefwijze `voice` | "hoge, vaak aflopende triller; meerdere varianten" | "heldere, meestal aflopende triller, die per regio varieert. Daarnaast diverse roepen." | VB. **Niet zichtbaar** (B24-4) |
| Profiel | — | keyMarks + kinvlek/halsband/vleugelstreep; detail leeftijd (jaarling); basis.size + biometrics; habitat; status (voorkomen, aantallen, wintertrend); life; voice | idem |

## 3. Kruin, oogstreep, wang en onderzijde tegenover Koolmees

| Kenmerk | Pimpelmees | Koolmees (sp029) | Bruikbaarheid | Bronnen |
|---|---|---|---|---|
| Kruin | blauw petje (juveniel: dof blauwgrijs) | glanzend zwart (juveniel: mat zwart) | doorslaggevend bij goed zicht; licht beïnvloedt blauw | VB, BZH; B23 |
| Oogstreep en wang | smalle zwarte oogstreep door het witte gezicht | grote witte wang, geen oogstreep, zwarte kap en keel eromheen | doorslaggevend in zijaanzicht | VB, VB_MEZEN |
| Keel en hals | zwartblauwe kinvlek, donkere halsband | zwarte keel die overgaat in de middenstreep | ondersteunend | VB, BZH; B23 |
| Onderzijde | geel, zonder brede zwarte middenstreep | geel met zwarte middenstreep | doorslaggevend bij zicht op de buik | VB_MEZEN, VB_KOOL |
| Juveniel | bleekgele wang, doffe kruin | bleekgele wang, matzwarte kap, zwakke buikstreep | wang bij beide geel; kruinkleur en kaptekening beslissen | BZH (beide soorten) |

**Leeftijd.**
- In het veld bruikbaar: de juveniel heeft bleekgele wangen en een doffe kruin; dat is zichtbaar tot de jeugdrui, die meestal in oktober klaar is.
- Alleen in de hand beschreven: de eerstejaarskenmerken (ruigrens grote dekveren tegen handpendekveren, staartpennen).

**Geslacht.**
- Gemiddelde verschillen in kruin, halsband, oogstreep en dekveren.
- Overlap is regelmatig, vooral bij eerste- en tweedejaars, en sommige vogels blijven onbepaald (OTT, BZH).
- Juvenielen zijn niet op het kleed te seksen.
- Bij gewoon veldzicht is het geslacht niet betrouwbaar te bepalen; hooguit bij typische vogels die naast elkaar zitten, in goed licht.

**Geluid (B20-7).** sp030 heeft twee opnamen (Zang, Roep). Daarom is de geluidstekst verborgen: alleen de melding "Soort en geluidstype van deze opnamen zijn nog niet onafhankelijk bevestigd" en de knoppen zijn zichtbaar. De gewijzigde zangtekst staat op geen scherm, vóór noch na (B24-4).

## 4. Bestaande vergelijking (beide richtingen, 320/390)

| Paar | Route | Inhoud | Oordeel |
|---|---|---|---|
| sp030 → sp029 | enige suggestie van sp030 | Volwassen: Kruin/Wang/Buik; Juveniel: Kruin/Wang/Onderzijde; vluchtblok verborgen (F3-REV2-R06b) | juist volgens VB en BZH |
| sp029 → sp030 | eerste suggestie van sp029 | idem | juist |

- Mist: keel/kinvlek en halsband, en de witte buitenste staartpennen (voorstel; staart al in B23-7).
- Vastgelegde vergelijkingsgegevens vóór = na in alle 4 opnamen. Suggesties ongewijzigd: sp030 → [sp029]; sp029 → [sp030, sp174].
- Schermen: 3 van 4 pixelgelijk. sp029 → sp030 op 320 px wijkt af in een strook van 10 px breed bij de rolknoppen, met maximaal 2/255 kleurverschil (anti-aliasing).
- Voorstel: `b24/VOORSTEL_VERGELIJKING_PIMPELMEES.md` (niet gebouwd).

## 5. Kaart

Filters als B16–B23. Peildata: jaarlaag 08-11-2026, maandlaag 03-12-2026. GBIF opnieuw bevraagd op 17-12-2026. GBIF-sleutel 2487879.

| Controle | Uitkomst |
|---|---|
| Jaartotaal | jaarlaag 91 vakken (≥ 5), som 52.578; GBIF 52.579 (+1) |
| Maandtotalen | GBIF jan 5.126 · feb 4.708 · mrt 5.807 · apr 6.725 · mei 5.387 · jun 3.332 · jul 2.763 · aug 2.769 · sep 3.408 · okt 4.331 · nov 3.797 · dec 4.426. **12/12 binnen de maandband** (bijv. apr 6.706–6.745) |
| Vakcontrole (live min jaarlaag) | 1037: 4.767 → 4.479 (−288) · 1168: 3.670 → 4.274 (+604) · 1100: 3.225 → 3.236 (+11) · 1102: 2.871 → 2.868 (−3) |
| B01-8 | zelfde vakpatroon als sp021–sp029; totalen sluiten |

Context: Sovon meldt op 30-10-2025 een "niet eerder vertoonde" pimpelmezeninvasie, vooral langs de kust. Die valt binnen de kaartperiode 2020–2025; in de app is daar niets aan gewijzigd.

Bewijs: `b24/kaartcontrole_gbif_maanden.json`. Kaartdata en -logica zijn ongewijzigd.

## 6. Schermbewijs (lokaal Chromium, 320 en 390)

Route en script als B23 (`b24/script/capture.py`). Vóór = `4683720` (worktree), na = kandidaat.

| Scherm | Na (320 en 390) |
|---|---|
| Overzicht | nieuwe Snel herkennen (kinvlek, halsband, vleugelstreep, Koolmees-verschil); tegel Lengte ca. 11–12 cm |
| Herkenning | Volwassen (geslachtsverschillen en overlap), Juveniel, Jaarling nieuw; Meer kenmerken (leeftijd) bijgewerkt; Zang en roep: alleen opnamen (B20-7) |
| Leefwijze | eieren, voedsel, gedrag, trek nieuw |
| Waar | nieuwe verspreidingstekst; kaart gelijk |
| Overloop / fouten | 0 paginafouten vóór en na; overloopmeting vóór = na |

## 7. Controles

| Controle | Uitkomst |
|---|---|
| 597-vergelijking t.o.v. `4683720` (`b24/diff597.json`) | 597 = 597. Soortrecords: alleen sp030 (`fieldmarks`, `size`, `plumage.adult_m`, `plumage.juv`, `plumage.jaarling`, `guideReview`, `distribution`). Leefwijze en kennisprofielen: alleen sp030. Vergelijkingsdata, suggesties (0/597) en kaart gelijk |
| Generatoren | `build_knowledge.py --check`: 108 profielen, 534 bronnen (+2), gelijk; KV-13/KV-14 groen. `build_life.py`: alleen sp030 |
| Node | 76/76 PASS |
| Browser | 14/14 PASS bij de eerste run, geen herhalingen |
| CI | zie PR-checks op de eind-SHA |

## 8. Open punten B24

| ID | Punt | Eerstvolgende controle |
|---|---|---|
| B24-1 | Lengte nu ca. 11–12 cm (§1.1, twee uitgevers); VB 10,5–12. Smalle band, raakt maatnorm B20-1 | eigenaarbesluit B20-1 |
| B24-2 | Spanwijdte 17–20 cm en gewicht 9–12 g: herkomst onbekend, verborgen. Bronvermelding BTO 9,7–12,2 g (5e–95e percentiel, n=77.569 volwassen, VK); spanwijdte alleen WT 18 cm (één waarde). Getoonde maten vallen onder de open maatbeslissing | eigenaarbesluit maatnorm |
| B24-3 | Broedgegevens wijken af: nestjongen VB 15–23 d, Sovon 18–31 d, BTO 18–21 d (15–22,5); broedduur BTO 13–14 tegen VB/Sovon 13–15; eileg Sovon begin april–begin juni tegen VB broedperiode eind maart–juli. App houdt VB | eigenaarbesluit |
| B24-4 | Gewijzigde zangtekst niet zichtbaar door opnamen (B20-7) | besluit B20-7 |
| B24-5 | Geslacht: in het veld niet betrouwbaar; eerstejaarskenmerken alleen in de hand | veldliteratuur |
| B24-6 | Vergelijking mist kinvlek/halsband en staart | voorstel `b24/VOORSTEL_VERGELIJKING_PIMPELMEES.md` (samen met B23-7) |
| B24-7 | Leesstatus: VB_MEZEN, CLO_KOOL en WT_PIMPEL niet opnieuw gelezen; ANWB NOT TESTED | volledige lezing |
| B01-8 | Vakafwijkingen 1168 (+604), 1037 (−288) | kaartherbouw |

Teller: technisch getoetst **30** · eigenaar geaccepteerd 29 · 0 volledig geverifieerd. Volgende ID: sp031.

## 9. Eigenaarakkoord B24 (17-12-2026)

| | |
|---|---|
| Besluit | Eigenaar accepteert B24 sp030 Pimpelmees als **cataloguscheckpoint** op `57b031ddbb51de73218c860bd9e9b8a6ed8c4b35` |
| Grondslag | Onafhankelijke eindcontrole geslaagd; GitHub 64/64 checks geslaagd op `57b031d` |
| Gecontroleerd vóór vastleggen | Kop catalogustak = PR-head #490 = `57b031d`; writerclaim Claude actief, alleen deze tak; werkboom schoon |
| Open (gedocumenteerd) | B24-4 verborgen zangtekst (B20-7); B24-1 en B24-2 maatbeslissing (B20-1); B24-6 afzonderlijk vergelijkingsvoorstel (met B23-7); verder B24-3, B24-5, B24-7 en B01-8 |
| App | sp030 in de wachtrij voor de volgende geautoriseerde appintegratie (met sp023–sp029). Geen appintegratie in deze ronde |
| Teller | **30/597 eigenaar geaccepteerd** · 0 volledig geverifieerd · release HOLD |
| Datawijziging | geen |
