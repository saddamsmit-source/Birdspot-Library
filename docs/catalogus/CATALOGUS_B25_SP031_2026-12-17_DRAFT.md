# Cataloguscontrole 597 · B25 · sp031 Matkop (*Poecile montanus*)

| | |
|---|---|
| Opdracht | Eigenaar 17-12-2026: B24 afronden en B25 sp031 Matkop. Te controleren: taxonomie, herkenning, leeftijd en geslacht, maten, NL-verspreiding, status, leefgebied, broeden, voedsel, gedrag, trek en geluid. Extra aandacht voor Matkop ↔ Glanskop: roep, vleugelpaneel, snaveltekening, wangcontrast en kinvlek per kijkhoek en licht; kenmerken in combinatie; wanneer een waarneming onzeker blijft; leeftijd en geslacht in het veld tegen in de hand. Verder: bestaande vergelijking in beide richtingen, zichtbaarheid geluidstekst (B20-7) en kaart |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief |
| Basis | `5aefc77c4d5b4a59fde4605e824002eaa430103c` (B24-afronding). Lokaal = remote = PR-head; werkboom schoon |
| Omvang | Alleen sp031: `species.js` (record), Leefwijze (`species_life.json` → `speciesLife.js`) en kennisprofiel (`knowledge.json` → `speciesKnowledge.js`, plus nieuwe bronsleutel BTO_MATGLANS_RM). Ongewijzigd: vergelijkingsdata, suggesties, kaart, ontwerp, appwerking, schema, tests, generatoren, media en `APP_VERSION` |
| Status | **GEACCEPTEERD ALS CATALOGUSCHECKPOINT** op B25 `a6ca1ca1d7d0f35fd6a6dedd626acfa0adf043a7` (eigenaar 18-12-2026, §9). CI 64/64. 31/597 geaccepteerd |

## 1. Bronnen (gelezen 17-12-2026)

| Code | Bron | Reikwijdte | Leesstatus |
|---|---|---|---|
| VB_MATKOP | Vogelbescherming, Matkop | Nederland | live |
| VB_GLANSKOP | Vogelbescherming, Glanskop | Nederland | live |
| SOV_MATKOP | Sovon, stats.sovon.nl/stats/soort/14420 | Nederland | live |
| BB_MATGLANS | Broughton (2009), "Identification of Marsh Tit and Willow Tit", *British Birds* 102: 604–616 | VK (Britse vogels, veld en foto) | live, gelezen via een volledige kopie (naturamediterraneo.com); bronsleutel wijst naar britishbirds.co.uk |
| BTO_MATGLANS_RM | BTO Ringers' Manual, "Separating Marsh and Willow Tits" (nieuwe bronsleutel) | VK, in de hand | live |
| BTO_MATKOP | BTO BirdFacts, Willow Tit | VK | live |
| WT_MATKOP | The Wildlife Trusts, Willow Tit | VK | niet opnieuw gelezen; lengteclaim ongewijzigd |
| BZH, Ottenby | Blasco-Zumeta & Heinze (Willow Tit), Ringers' DigiGuide (Willow Tit) | in de hand | **niet bereikbaar** (fout bij de bron, twee bestandsnamen geprobeerd) |
| Laaksonen & Lehikoinen 1976 | *Ornis Fennica* 53: 9–14 (leeftijd op staartpennen) | Finland, in de hand | **niet leesbaar** (botbeveiliging) |
| GBIF | species/2487866: *Poecile montanus* (Conrad von Baldenstein, 1827), ACCEPTED | taxonomie | opgeslagen kopie 24-11-2026 |
| ANWB | — | — | **NOT TESTED** (B01-1) |

## 2. Claims per veld (oud → nieuw)

Legenda: **B** = bevestigd · **C** = gecorrigeerd · **O** = open.

| Veld (scherm) | Oud | Nieuw | Bron |
|---|---|---|---|
| `nameSci`, `nameEN`, `family` | *Poecile montanus* · Willow Tit · Mezen | **B** | GBIF |
| `category`, `status`, `months`, `breeding`, `redList` | standvogel · "Standvogel · jaarrond" · jan–dec · ja · Gevoelig | **B** | VB, SOV (Rode Lijst "Gevoelig", editie 2017) |
| `frequency` | schaars | **B met kanttekening** (O, B25-5) | 7.500–12.000 paren (SOV); VB noemt "vrij talrijke broedvogel"; zelfde klasse als Glanskop |
| `regions` | bos, moeras | **bos, moeras, agrarisch** | VB, SOV: ook boerenland met houtwallen of singels |
| `fieldmarks` | bruingrijs, zwarte kap, lichte wang; licht vleugelveld en nasale roep | grijsbruin, matzwarte kap, geheel witte wangen, vrij grote vaag begrensde kinvlek, vuilwit met beigebruine flanken; tegenover Glanskop: lichte baan op de armpennen, geen lichte vlek aan de bovensnavelbasis en vooral de nasale 'dèèh-dèèh'-roep; kapglans en kinvlek onbetrouwbaar; combineer kenmerken, zonder roep en goed zicht onzeker | VB_MATKOP, VB_GLANSKOP, BB_MATGLANS, BTO_MATGLANS_RM |
| `size` | ca. 12–13 cm · 17–20 cm · 9–13 g (spanwijdte en gewicht verborgen) | **ongewijzigd** (O, B25-2) | lengte VB 12–13, WT 12 (één waarde); BTO gewicht volwassen 9–11 g (5e–95e percentiel, n=500, VK) |
| `plumage.adult_m` + badge | vergelijkbaar veldkleed | zelfde kleed, geen bruikbaar veldverschil volgens de bronnen; kap mat bruinzwart, ver in de nek; wang wit tot vuilwit zonder scherpe overgang naar warmbeige halszijde; kinvlek vrij groot, vaag begrensd; lichte baan op armpennen en tertials, kan bij sterke sleet bijna ontbreken. Badge "Man en vrouw lijken op elkaar" blijft | VB, BTO_MATGLANS_RM (kap, bef, wang, flanken, armpennen), BB_MATGLANS (wangcontrast, sleet), BTO_MATKOP (maten overlappen tussen geslachten) |
| `plumage.juv` | doffe kap, lichte snavelhoeken (foto) | doffe kap zoals bij jonge Glanskop tot ca. eind september; wangen bij beide schoon tot de jeugdrui grotendeels klaar is; fotovogel met lichte snavelhoeken; roep geeft het meeste houvast | BB_MATGLANS, MATKOP_JEUGDFOTO |
| `plumage.jaarling` | leeg | **leeg gelaten** (O, B25-3) | eerstejaarskenmerken in de hand niet getoetst: BZH en Ottenby niet bereikbaar, Laaksonen & Lehikoinen niet leesbaar |
| `distribution` | vochtig jong bos, moerasbos, opslag; hogere gronden | hogere gronden in bos, natuurgebied en boerenland met houtwallen; talrijkst bij berken, wilgen en rotte stronken (broekbos, heide met opslag, open jong loofbos); vochtiger dan Glanskop; ongeveer gehalveerd in 25 jaar, sterkst in laagveengebieden en de Noordoostpolder; 7.500–12.000 paren (2018–2020); winter max. 30.000–45.000 (2012/13–2014/15) | VB, SOV |
| `guideReview` | 3 bronnen | 7 bronnen, notitie, datum 17-12-2026; `similarSexes` en `dimensions` ongewijzigd | — |
| Leefwijze `period`, `eggs`, `incubation`, `fledging`, `broods`, `months` | vanaf begin apr · 7–9 · 13–15 d · 17–20 d · 1 · apr–jun | **B** | VB, SOV (eileg begin–half april; meestal 7–9; 13–15; 17–20; 1). BTO 6–8 (2–12), 14 d, 16,5–20 d (VK) |
| Leefwijze `nest` | zelf uitgehakte holte in zacht hout, ook rottende paal | + door het vrouwtje; vaak oude palen van hekken en afrasteringen; zelden nestkast | VB, SOV |
| Leefwijze `diet` | insecten, ongewervelden; winter zaden en vruchten | + soortgroepen; zelden voedertafel | VB |
| Leefwijze `behaviour` | blijft bij broedgebied; bomen en struiken | territorium ca. 7,5 ha; man voert broedend vrouwtje en verdedigt territorium; in de winter territoriale groepjes van buren | VB |
| Leefwijze `migration` | standvogel; winter soms lokale groepjes | standvogel; verspreiding binnen en buiten broedseizoen vrijwel gelijk; zwerven vooral in de herfst | SOV |
| Leefwijze `voice` | roep nasaal dèh-dèh na tsi-tsi; zang tjii | luide nasale langgerekte 'dèèh-dèèh-dèèh' na kort 'tsi-tsi'; nooit het explosieve 'psie-tjeh' van de Glanskop; zang 'tjii-tjii-tjii' | VB_MATKOP, VB_GLANSKOP, BB_MATGLANS. **Niet zichtbaar** (B25-4) |
| Profiel | — | summary, caution, critical (dit/ander, voorwaarden, uitzonderingen met percentages), detail geslacht en leeftijd, habitat, status (voorkomen, aantal, trend), life, voice; similar ongewijzigd | idem |

## 3. Matkop ↔ Glanskop: kenmerken per kijkhoek en licht

| Kenmerk | Matkop | Glanskop | Kijkhoek en licht | Betrouwbaarheid (BB_MATGLANS, Britse vogels) |
|---|---|---|---|---|
| Roep | nasaal, langgerekt 'dèèh-dèèh' na 'tsi-tsi' | explosief 'psie-tjeh', ook 'dee' maar dan altijd na 'pitchou' | niet afhankelijk van zicht | **sterkst**: "voice remains the most reliable distinguishing feature in the field" |
| Snaveltekening | geen lichte vlek (96%) | lichte vlek aan de bovensnavelbasis (97%) | scherp zijaanzicht, egaal licht; reflectie op de snavel misleidt; in het veld vaak lastig, op foto beter | sterk, maar moeilijk te zien |
| Wangcontrast | witte wang zonder scherpe overgang (87%), vaak warmbeige halszijde (59%) | witte wang scherp afgezet tegen grijsbruine halszijde (94%) | zijaanzicht, ook van iets achter; overbelichting maakt alles wit | matig betrouwbaar |
| Vleugelpaneel | lichte baan op armpennen en tertials | meestal egaal, maar 59% met enig contrast | gesloten vleugel van opzij; tegenlicht en glans op veerranden veroorzaken schijncontrast; gesleten Matkoppen kunnen geen paneel tonen | ondersteunend, met voorzichtigheid |
| Kinvlek | vrij groot, vaag begrensd | kleiner, scherper begrensd | frontaal; houding verandert de vorm | "niet bijzonder bruikbaar" |
| Kapglans | mat (28% met enige glans) | glanzend (7% zonder) | licht en belichting bepalen de indruk | "zeer onbetrouwbaar" |

**Combinatie en onzekerheid.**
- Geen enkel uiterlijk kenmerk is op zich doorslaggevend. Het beste is de roep plus minstens twee uiterlijke kenmerken: snavel, wang en vleugel.
- Volgens Broughton is het niet altijd mogelijk elke vogel op soort te brengen; zulke vogels kun je beter onbepaald laten. Dat geldt vooral voor juvenielen en voor vogels die niet goed gezien of gehoord zijn.

**Leeftijd en geslacht.**
- Juvenielen van beide soorten hebben tot ongeveer eind september een doffe kap. Hun wangen blijven schoon tot de jeugdrui grotendeels klaar is. In het veld is dat zichtbaar, maar het helpt niet bij de soortbepaling.
- Eerstejaarskenmerken in de hand zijn niet getoetst (B25-3).
- Voor het geslacht beschrijven de bronnen geen bruikbaar veldverschil. Ook de maten overlappen.

**Geluid (B20-7).** sp031 heeft één opname: zang. Daarom is de geluidstekst verborgen. Zichtbaar zijn alleen de melding en de knop Zang; de roep, het belangrijkste kenmerk, is dus niet als tekst of opname in het geluidspaneel te vinden. Op het Overzicht noemt de nieuwe Snel herkennen de roep wel. Het vergelijkingsscherm zegt dat de gidsopnamen zangvoorbeelden zijn (B25-4).

## 4. Bestaande vergelijking (beide richtingen, 320/390)

| Paar | Route | Inhoud | Oordeel |
|---|---|---|---|
| sp031 → sp032 | eerste suggestie | Volwassen: Bovensnavelbasis / Gevouwen vleugel / Contactroep; tip over roep en goed licht. Jonge vogels: Kap / Snavelhoeken. Vlucht: geen foto's | inhoudelijk juist (VB, BB_MATGLANS); mist wangcontrast en de onbetrouwbaarheid van kap en bef (voorstel) |
| sp032 → sp031 | eerste suggestie | idem | idem |

- Vastgelegde vergelijkingsgegevens vóór = na; alle 4 schermen pixelgelijk.
- Suggesties ongewijzigd: sp031 → [sp032, sp033]; sp032 → [sp031, sp033].
- Voorstel: `b25/VOORSTEL_VERGELIJKING_MATKOP.md` (niet gebouwd).

## 5. Kaart

Filters als B16–B24. Peildata: jaarlaag 08-11-2026, maandlaag 03-12-2026. GBIF opnieuw bevraagd op 17-12-2026. GBIF-sleutel 2487866.

| Controle | Uitkomst |
|---|---|
| Jaartotaal | jaarlaag 41 vakken (≥ 5), som 1.362; GBIF 1.406 (+44, vakken onder de drempel) |
| Maandtotalen | GBIF jan 140 · feb 146 · mrt 206 · apr 155 · mei 116 · jun 93 · jul 67 · aug 87 · sep 86 · okt 97 · nov 86 · dec 127. **12/12 binnen de maandband** (bijv. mrt 186–252) |
| Vakcontrole (live min jaarlaag) | 1039: 314 → 267 (−47) · 1229: 136 → 137 (+1) · 1168: 94 → 120 (+26) · 1295: 89 → 67 (−22) |
| B01-8 | zelfde vakpatroon als sp021–sp030; totalen sluiten |

Bewijs: `b25/kaartcontrole_gbif_maanden.json`. Kaartdata en -logica zijn ongewijzigd.

## 6. Schermbewijs (lokaal Chromium, 320 en 390)

Route en script als B24 (`b25/script/capture.py`). Vóór = `5aefc77` (worktree), na = kandidaat.

| Scherm | Na (320 en 390) |
|---|---|
| Overzicht | nieuwe Snel herkennen (kap, wang, kinvlek, armpennen, snavel, roep, combinatie en onzekerheid); maten gelijk |
| Herkenning | Volwassen en Juveniel bijgewerkt; Meer kenmerken: kritieke vergelijking met percentages, geslacht en leeftijd; Zang en roep: alleen zangopname (B20-7) |
| Leefwijze | nest, voedsel, gedrag, trek nieuw |
| Waar | nieuwe verspreidingstekst; leefgebied + Boerenland; kaart gelijk |
| Overloop / fouten | 0 paginafouten vóór en na; overloopmeting vóór = na |

## 7. Controles

| Controle | Uitkomst |
|---|---|
| 597-vergelijking t.o.v. `5aefc77` (`b25/diff597.json`) | 597 = 597 |
| Soortrecords | alleen sp031: `regions`, `fieldmarks`, `plumage.adult_m`, `plumage.juv`, `guideReview`, `distribution` |
| Leefwijze en kennisprofielen | alleen sp031 |
| Gelijk gebleven | vergelijkingsdata, suggesties (0/597), kaart |
| Generatoren | `build_knowledge.py --check`: 108 profielen, 535 bronnen (+1), gelijk. `build_life.py`: alleen sp031 |
| Node | 76/76 PASS |
| Browser | 14/14 PASS bij de eerste run, geen herhalingen |
| CI | zie PR-checks op de eind-SHA |

## 8. Open punten B25

| ID | Punt | Eerstvolgende controle |
|---|---|---|
| B25-1 | Percentages komen uit Britse vogels (Broughton 2009); geen Nederlandse meetreeks | NL-bron |
| B25-2 | Lengte steunt op VB 12–13 en één WT-waarde (12) als bereik in `basis.biometrics`; spanwijdte 17–20 en gewicht 9–13 zonder vastgestelde bron (verborgen); BTO 9–11 g (5e–95e percentiel, n=500 volwassen) als bronvermelding | maatbeslissing B20-1 |
| B25-3 | Jaarling leeg: eerstejaarskenmerken in de hand niet getoetst (BZH, Ottenby en Laaksonen & Lehikoinen niet bereikbaar of leesbaar) | volgende leesronde |
| B25-4 | Roep- en zangtekst niet zichtbaar door de zangopname (B20-7); geen roepopname, terwijl de roep het sterkste kenmerk is | besluit B20-7 en media |
| B25-5 | `frequency` 'schaars' tegen VB "vrij talrijke broedvogel" (7.500–12.000 paren); geen vastgelegde klassegrenzen | eigenaarbesluit klassegrenzen |
| B25-6 | Vergelijking mist wangcontrast en de onbetrouwbaarheid van kap en bef | voorstel `b25/VOORSTEL_VERGELIJKING_MATKOP.md` |
| B25-7 | Bronsleutel BB_MATGLANS heeft scope "Nederland", maar de studie betreft Britse vogels; niet aangepast (gedeeld met sp032) | correctie bij B26 Glanskop |
| B25-8 | Leesstatus: WT_MATKOP niet opnieuw gelezen; ANWB NOT TESTED | volledige lezing |
| B01-8 | Vakafwijkingen 1039 (−47), 1168 (+26), 1295 (−22) | kaartherbouw |

Teller: technisch getoetst **31** · eigenaar geaccepteerd 30 · 0 volledig geverifieerd. Volgende ID: sp032 Glanskop.

## 9. Eigenaarakkoord B25 (18-12-2026)

| | |
|---|---|
| Besluit | Eigenaar accepteert B25 sp031 Matkop als **cataloguscheckpoint** op `a6ca1ca1d7d0f35fd6a6dedd626acfa0adf043a7` (bevestigd 18-12-2026). De B26-opdracht noemde "B25-R1", maar er bestaat geen R1; de eigenaar bevestigde op vraag dat B25 op `a6ca1ca` geaccepteerd is |
| Grondslag | GitHub 64/64 checks geslaagd op `a6ca1ca` |
| Gecontroleerd vóór vastleggen | Kop catalogustak = PR-head #490 = `a6ca1ca`; writerclaim Claude actief, alleen deze tak; werkboom schoon |
| Open (gedocumenteerd) | B25-1 t/m B25-6, B25-8 en B01-8 blijven open; B25-7 (scope BB_MATGLANS) wordt in B26 gecorrigeerd |
| App | sp031 in de wachtrij voor de volgende geautoriseerde appintegratie (met sp023–sp030). Geen appintegratie in deze ronde |
| Teller | **31/597 eigenaar geaccepteerd** · 0 volledig geverifieerd · release HOLD |
| Datawijziging | geen |

## 10. Aanvulling op het eigenaarakkoord · trendcorrectie (18-12-2026)

Opdracht eigenaar (18-12-2026), afzonderlijke commit na B26-R1. Dit is een aanvulling op het akkoord op `a6ca1ca` (§9); akkoord en wachtrijstatus van sp031 blijven staan.

**Bron.** Sovon, stats.sovon.nl/stats/soort/14420, geraadpleegd op **18-12-2026**. Broedvogelindex (Meetnet Broedvogels):
- sinds 1990: "significante afname, <5% per jaar (-)";
- laatste 12 jaar: "significante afname, >5% per jaar (--, minimaal halvering in 15 jaar)".

| Veld (scherm) | Oud (B25) | Nieuw | Toelichting |
|---|---|---|---|
| `distribution` (Waar) | "Het aantal is in 25 jaar ongeveer gehalveerd, het sterkst in laagveengebieden en de Noordoostpolder." | "Het aantal broedvogels neemt af: sinds 1990 met minder dan 5% per jaar en over de laatste twaalf jaar met meer dan 5% per jaar. De afname is het sterkst in laagveengebieden en de Noordoostpolder." | De ongedateerde halveringszin is vervangen door de twee Sovon-perioden |
| Profiel `status` trend (Leefwijze · Status en trend) | "Sterke afname: sinds 1990 en in de laatste twaalf jaar ruim 5% per jaar, minstens een halvering in vijftien jaar. …" | "Broedvogels nemen significant af: sinds 1990 met minder dan 5% per jaar, en over de laatste twaalf jaar met meer dan 5% per jaar (minstens een halvering in vijftien jaar). …" | Oud gaf voor beide perioden ">5%", maar sinds 1990 is het "<5%"; de oorzakenzin is ongewijzigd |

| Controle | Uitkomst |
|---|---|
| 597-vergelijking t.o.v. B26-R1 `66d930c` (`b25/trend/diff597.json`) | 597 = 597. Soortrecords: alleen sp031 `distribution`. Kennisprofielen: alleen sp031 (`status` trend). Leefwijze, vergelijkingsdata, suggesties (0/597) en kaart gelijk |
| Schermen 320/390 (`b25/trend/voor`, `b25/trend/na`) | Waar: nieuwe trendzin zichtbaar, "in 25 jaar ongeveer gehalveerd" weg. Leefwijze, accordeon "Status en trend" geopend (het opnamescript opent dit accordeon nu ook): nieuwe trendtekst zichtbaar, "ruim 5% per jaar" weg. Overzicht en Herkenning vóór = na. 0 paginafouten; overloopmeting vóór = na |
| Vergelijkingen | Matkop ↔ Glanskop, beide richtingen, 320/390: gegevens gelijk, alle schermen pixelgelijk (de vergelijking toont geen trendtekst) |
| Tests en CI | op de eind-SHA van deze levering; zie PR-rij B25-trendcorrectie |

Teller blijft 31/597; sp031 blijft geaccepteerd en in de wachtrij.
