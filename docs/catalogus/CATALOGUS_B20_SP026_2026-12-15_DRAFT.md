# Cataloguscontrole 597 · B20 · sp026 Gaai (*Garrulus glandarius*)

| | |
|---|---|
| Opdracht | Eigenaar 15-12-2026: B20 sp026 Gaai. Alle soortinformatie controleren, onderbouwde correcties in bestaande velden. Extra: zichtbaarheid van blauw vleugelveld, witte stuit en zwarte staart in zit en vlucht; leeftijd en geslacht in het veld; kenmerkende roepen en nabootsing. Kaart controleren. Geen appintegratie, merge, deployment of alias |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief |
| Basis | `1d5fd6f87cb8c8f37b5177b1c3086292bf6bb54a` (B19-afronding). Lokaal = remote = PR-head, werkboom schoon |
| Omvang | Alleen sp026: `species.js` (record), Leefwijze (`species_life.json` → `speciesLife.js`), kennisprofiel (`knowledge.json` → `speciesKnowledge.js`; 5 nieuwe bronsleutels, 3 bijgewerkt). Vergelijkingsdata, suggesties, kaart, ontwerp, appwerking, schema, tests, generatoren, media en `APP_VERSION` ongewijzigd |
| Status | **GEACCEPTEERD ALS CATALOGUSCHECKPOINT** op B20-R1 `a916e24cf6c09e014280bb23cfe32a190a3d430a` (eigenaar 15-12-2026, §10). Onafhankelijke eindcontrole geslaagd, CI 64/64. 26/597 geaccepteerd |

## 1. Bronnen (gelezen 15-12-2026)

| Code | Bron en vindplaats | Reikwijdte | Leesstatus |
|---|---|---|---|
| VB_GAAI | Vogelbescherming, soortpagina Gaai | Nederland | live |
| SOV_GAAI | Sovon, stats.sovon.nl/stats/soort/15390 | Nederland | live |
| BTO_GAAI | BTO BirdFacts Jay (biometrie, tekst) | VK | live |
| RSPB_GAAI | RSPB Jay | VK | opgeslagen kopie |
| BZH_GAAI | Blasco-Zumeta & Heinze, Eurasian Jay, Sexing/Ageing p. 1, beelden p. 2 | Spanje, in de hand | gelezen via blascozumeta.com (zelfde bestandsnaam; wimbitek-adres onbereikbaar voor het ophaalhulpmiddel) |
| OIS_GAAI | Oiseaux.net, Eurasian Jay | Europa | **samenvatting** via ophaalhulpmiddel + zoekindex |
| ODJ_GAAI | Oiseaux des jardins, fiche Geai des chênes | Frankrijk | zoekindex (maten) |
| BLKL_GAAI_2022 | De Blauwe Klauwier 48 (2022), broedcodetabel | Nederland | zoekindex |
| VB_PESTVOGEL, VB_HOP, VB_EKSTER | bestaand (vergelijkingen) | Nederland | eerdere rondes |
| GBIF | api.gbif.org/v1/species/5229493: *Garrulus glandarius* (Linnaeus, 1758), ACCEPTED | taxonomie | opgeslagen kopie 01-11-2026 |
| ANWB | — | — | **NOT TESTED** (B01-1) |

Taxonomie bevestigd. In Nederland broedt de nominaatgroep; ondersoorten niet in de app.

## 2. Claims per veld (oud → nieuw)

Legenda: **B** bevestigd · **C** gecorrigeerd · **O** open.

| Veld (scherm) | Oud | Nieuw | Bron (populatie · leeftijd/periode) |
|---|---|---|---|
| `nameSci`, `category`, `status`, `statusExtra`, `months`, `frequency`, `breeding`, `redList` | *Garrulus glandarius* · standvogel · "Standvogel, ook doortrekker · jaarrond" · trekvogel · jan–dec · algemeen · ja · – | **B** | GBIF; VB/SOV (jaarrond, invasies, doortrek 50.000–200.000); SOV Rode Lijst "–" |
| `regions` | bos, stedelijk | **bos, agrarisch, stedelijk** | VB en SOV: broedt ook in kleinschalig boerenland |
| `fieldmarks` (Snel herkennen) | "Roze-bruin, blauw vleugelspiegeltje, witte stuit." | beige- tot rozebruin, gestreepte kruin, lichte keel, brede zwarte baardstreep; bij gesloten vleugel vooral het lichtblauwe, fijn zwart gebandeerde veld; in vlucht zwart-witte vleugels, witte stuit en zwarte staart, stuit het best van achteren; zittend lastig te zien, meestal eerst gehoord | VB, RSPB, OIS (gesloten vleugel: blauw veld vooraan; vleugel vooral in vlucht zwart-wit; witte vlek aan staartbasis in vlucht), BTO (stuit valt op in verende vlucht; zittend moeilijk te zien; roep beste aanwijzing) |
| `size.length` | 32–36 cm | **ongewijzigd** (O, B20-1) | VB 32–36, RSPB 34–35, OIS 32–36 → §1.1 geeft 32,7–35,7 → "ca. 35–35 cm", geen bruikbare band |
| `size.wingspan` | 50–60 cm | **ongewijzigd** (O, B20-2) | alleen VB geeft een bereik; KWT en ODJ alleen 55 cm |
| `size.weight` | 140–190 g | **ca. 140–190 g** + `basis.biometrics` | §1.1: BTO volwassen 144–189 (5e–95e pct., n=1113), OIS 140–190, ODJ 140–190 → 141,3–189,7 |
| `plumage.adult_m` + badge | "Roze-bruin lichaam; zwart-wit vleugelspiegeltje met blauw; witte stuit; zwarte snorstreep" | volledige beschrijving: kruin (opzetbaar), keel, baardstreep, blauw veld, zwart-witte vleugel, witte stuit en onderstaartdekveren, zwarte staart, snavel, blauwwitte iris; geslachten gelijk, mannetjes gemiddeld groter met overlap; badge "Man en vrouw lijken op elkaar" | VB, RSPB, OIS (kruinveren opgezet, iris, onderstaart), BZH, BTO (man 172 g/184,8 mm, vrouw 164 g/179,8 mm) |
| `plumage.juv` | "Minder getekende kruin en zachter ogend kleed." | lijkt sterk op volwassen; kruin minder gestreept, kleed vers en pluizig; alleen dichtbij te onderscheiden | BZH |
| `plumage.jaarling` | leeg | eerste herfst–tweede voorjaar: onregelmatiger zwarte bandjes in het blauwe veld, buitenste grote dekveer minder bandjes; behouden jeugddekveren korter; alleen dichtbij of op foto, aanvullend | BZH (7–9 tegen 9–12 bandjes; in de hand) |
| `distribution` (Waar) | "Loofbossen heel Nederland; ook in parken en grote tuinen" | bossen, kleinschalig boerenland, stadsparken en tuinen; talrijkst in bosrijke streken, hoogste dichtheden in het oosten; ontbreekt vooral in boomloze gebieden; sinds ca. 1975 West- en Noord-Nederland; Sovon-aantallen met "geschat wintermaximum" en "geschat doortrekmaximum" | SOV, VB |
| Leefwijze `period`, `eggs`, `incubation`, `fledging`, `broods` | apr–jun · 5–7 · 16–21 · 19–21 · 1 | **B**, ongewijzigd | VB (half april tot in juni; meestal 1 legsel van 5–7; 16–21; 19–21). Verschillen in profiel |
| Leefwijze `nest` | "Komvormig takjesnest in een boom of struik" | komvormig nest van takjes, vaak tussen stam en dikke tak, bekleed met o.a. mos; "struik" vervalt | VB; OIS (in bomen, meestal > 3 m) |
| Leefwijze `diet` | "Eikels (verstopt als wintervoorraad), insecten, eieren en jonge vogels" | broedtijd vooral insecten + eieren en jongen van zangvogels; herfst/winter eikels, beukennootjes, maïs, fruit; verstopt in het najaar eikels | VB, RSPB, OIS |
| Leefwijze `behaviour` | "Plant bossen aan door eikels te begraven; schuw" | schuwe bosvogel, nu ook in steden, blijft dicht bij dekking; alarmroep waarop veel dieren reageren; in het broedseizoen stil. "Plant bossen aan" vervalt (OIS: kan helpen bij bosverjonging; niet als feit aantoonbaar) | VB, RSPB |
| Leefwijze `migration` | "Standvogel; in sommige najaren grote invasies uit het oosten" | NL-Gaaien blijven nabij broedgebied, lange najaarsvluchten voor eikels; onregelmatig (gemiddeld eens in de acht jaar) invasies uit Oost-, Midden- of Noord-Europa, piek oktober | VB, SOV (invasiejaren 1972–2021) |
| Leefwijze `voice` | 'Krassend "schrèèk" als alarm; imiteert ook buizerds' | luide, hese schreeuw ("schrèèk"), vaak bij wegvliegen of alarm; zachte gevarieerde zang met imitaties, zelden te horen; bootst vooral de Buizerd na: een "Buizerd" vanuit dekking in het bos kan een Gaai zijn | VB, RSPB, OIS (imitaties, vooral Buizerd), BLKL_GAAI_2022 ("Let op imitaties door Gaai!" bij Buizerd). **Niet zichtbaar**, zie §6 en B20-7 |

### 2.1 Kennisprofiel sp026

| Onderdeel | Wijziging |
|---|---|
| `summary` | tekst gelijk; bronnen + RSPB, BTO |
| `keyMarks` | vleugelveld "bij gesloten vleugel het opvallendste kenmerk"; stuit/staart "vooral in vlucht en van achteren"; roep "vaak eerst gehoord, zittend lastig te zien"; extra bronnen |
| `critical`, `similar` | **ongewijzigd** (vergelijkingsweergave) |
| `detail` | geslacht (overlap, in het veld niet te onderscheiden); leeftijd juveniel; leeftijd tweede jaar (bandjes, in de hand) |
| `voice` | roep (alarm, reactie andere dieren); zang + Buizerd-imitatie |
| `basis` | size-tekst per uitgever; **biometrics gewicht** (KV-13/KV-14 groen) |
| `habitat` | + Sovon-verspreiding |
| `status` | voorkomen + invasiefrequentie; aantal met "geschat wintermaximum"; trend gelijk (Sovon-index) |
| `discrepancies` | legsel, nestjongperiode, lengte (§1.1-band), trend |
| `open` | zangopname, lengte/spanwijdte, tweede-jaarskenmerken in het veld |

## 3. Zit en vlucht · leeftijd en geslacht · geluid

| Kenmerk | Zittend | In vlucht | Bronnen | Betrouwbaarheid |
|---|---|---|---|---|
| Blauw vleugelveld | het opvallendste kenmerk bij gesloten vleugel (vooraan op de vleugel) | aanwezig, maar de zwart-witte vleugel overheerst | OIS, VB, RSPB, eBird-fragment | ondersteunend; uniek onder Nederlandse soorten, maar klein |
| Witte stuit | grotendeels bedekt; onderstaart wit | duidelijk, vooral van achteren; wit vlak tegen zwarte staart | BTO, RSPB, OIS, VB; bestaande vergelijkingstip Gaai ↔ Ekster | sterk in vlucht |
| Zwarte staart | zichtbaar | zichtbaar, contrasteert met stuit | VB, RSPB, OIS | ondersteunend |
| Baardstreep, kruin | goed zichtbaar dichtbij; kruinveren kunnen worden opgezet | nauwelijks | VB, RSPB, OIS | ondersteunend |
| Zichtbaarheid | zittend "verrassend moeilijk te zien"; schuw, dicht bij dekking | vaak gezien bij oversteken tussen bomen, met roep | BTO, RSPB | — |

**Leeftijd.** Juveniel: kruin minder gestreept, pluizig vers kleed (BZH). Tweede jaar: onregelmatigere bandjes, buitenste grote dekveer 7–9 bandjes tegen 9–12 bij volwassen vogels, kortere behouden jeugddekveren, ronde punt 5e staartpen (BZH; in de hand). In het veld: alleen dichtbij of op een scherpe foto, als aanvullend kenmerk. Geen veldbron over zichtbaarheid op afstand (B20-3).

**Geslacht.** Hetzelfde kleed; mannetjes gemiddeld iets groter en zwaarder met sterke overlap (BZH, BTO, OIS). In het veld niet te onderscheiden.

**Geluid.** Kenmerkend: luide, hese schreeuw, vaak bij verplaatsing of alarm (VB, RSPB, BTO). De zang is zacht, gevarieerd en vol imitaties, en zelden te horen. Nabootsing: vooral de Buizerd (OIS, BLKL 2022). Een miauwende "Buizerd" uit dekking in bos kan een Gaai zijn; zekerheid geeft alleen zicht op de vogel. Eén bron noemt meer imitaties (BNNVARA: Kievit, kat), maar die is niet als bron gebruikt.

## 4. Bestaande vergelijkingen (beide richtingen, 320/390, vóór = na)

| Paar | Weergave | Oordeel |
|---|---|---|
| sp026 → sp021 Ekster (via "Wijzig soort") en sp021 → sp026 (soortkiezer, Ekster heeft geen eerste suggestie) | 0 verschilrijen: het blok "Gaai en Ekster · in vlucht" is verborgen (`pairHidden` F3-REV2-R05b) | ongewijzigd; tekstrijen van dat blok inhoudelijk juist (stuit van achteren best zichtbaar) |
| sp026 ↔ sp287 Pestvogel (eerste suggestie Gaai; Pestvogel → Gaai) | 4/4/4/2/2 rijen (tekstblok + critical) | ongewijzigd; inhoudelijk juist |
| sp026 ↔ sp256 Hop (Gaai via "Wijzig soort"; Hop → Gaai) | 4/4/4/2/2 rijen | ongewijzigd; inhoudelijk juist |

Opmerking (B20-5): de `critical`-tekst "Pestvogel: zwart oogmasker … Hop: …" verschijnt in Meer kenmerken als "Pestvogel, Hop zwart oogmasker …", omdat de app het eerste soortlabel als kop gebruikt. Niet gewijzigd: de rij voedt ook de vergelijkingsweergave. Suggesties ongewijzigd (sp026 → Pestvogel, Hop; sp021 geen). Nieuwe vergelijkingsblokken: geen voorgesteld; het verborgen Ekster-vluchtpaar blijft een foto-kwestie (F3).

## 5. Kaart (B01-8)

Filters als B16–B19; jaarlaag 08-11-2026; GBIF-herhaling 15-12-2026. GBIF-sleutel 5229493 (ACCEPTED).

| Controle | Uitkomst |
|---|---|
| Maandlaag | **Ontbreekt**: sp026 staat niet in `MONTH_MAPS`/`EXTRA_MONTH_MAPS`; Waar toont alleen de jaarrondkaart. Geen bandcontrole mogelijk (B20-6) |
| GBIF-maandtotalen (referentie) | jan 2.348 · feb 1.908 · mrt 2.566 · apr 3.072 · mei 2.560 · jun 1.662 · jul 1.367 · aug 1.241 · sep 2.227 · okt 2.713 · nov 2.084 · dec 2.038 (som 25.786) |
| Jaarlaag | 89 vakken, 25.781; GBIF 25.786 (verschil 5) |
| Vakcontrole | 1037: jaar 2.044 · live 1.934 (−110). 1100: 1.940 · 1.920 (−20). 1168: 1.805 · 2.132 (+327). 1102: 1.601 · 1.450 (−151) |
| B01-8 | zelfde vakpatroon als sp021–sp025; totalen sluiten. Geen kaartdata of -logica gewijzigd |

Bewijs: `b20/kaartcontrole_gbif_maanden.json`.

## 6. Schermbewijs (lokaal Chromium, 320 en 390)

Route en script als B19 (`b20/script/capture.py`). Vóór = `1d5fd6f` (worktree), na = kandidaat.

| Scherm | Na (320 en 390) |
|---|---|
| Overzicht | nieuwe Snel herkennen; tegels Lengte 32–36 cm · Spanwijdte 50–60 cm · Gewicht ca. 140–190 g · Broedperiode apr – jun |
| Herkenning | Volwassen (+ badge), Juveniel en Jaarling (nieuw) met R-tekst; Meer kenmerken met nieuwe kenmerken, leeftijd en geslacht |
| Zang en roep | **ongewijzigd zichtbaar**: alleen opnamestatus en speler "Roep". De app toont de geluidstekst (Leefwijze `voice` en profiel `voice`) niet bij soorten met opnamen (`voicePanel` in `detailSections.js`, ca. r. 474–479; `view.js`, ca. r. 952–958). De nieuwe roep- en imitatietekst staat in de data, niet op het scherm (B20-7) |
| Leefwijze | nest, voedsel, gedrag, trek nieuw; tegels gelijk |
| Waar | nieuwe verspreiding en profieltekst; filter Boerenland nu ook voor Gaai |
| Overloop / fouten | geen nieuwe overloop (zelfde schuifstroken als vóór); 0 paginafouten |

Vergelijkingen: vastgelegde gegevens vóór = na; schermen pixelgelijk, behalve sp287 → sp026 en sp256 → sp026 op 320 px (60–66 px, max 2/255, antialiasing).

**Correctie B19.** In B19 §6 staat "Zang en roep nieuw" voor sp025. Dat klopt niet: de Kauw heeft een opname ("Contactroep"), dus de nieuwe roeptekst is daar om dezelfde reden niet zichtbaar. De data zijn juist, de schermclaim niet. Vastgelegd onder sp025 als B19-8.

## 7. Controles

| Controle | Uitkomst |
|---|---|
| 597-vergelijking t.o.v. `1d5fd6f` (`b20/diff597.json`) | 597 = 597. Soortrecords: alleen sp026 (`regions`, `fieldmarks`, `size`, `plumage.adult_m`, `plumage.juv`, `plumage.jaarling`, `distribution`, `guideReview`). Leefwijze en kennisprofielen: alleen sp026. Vergelijkingsdata, suggesties (0/597) en kaart gelijk |
| Generatoren | `build_life.py`: alleen sp026. `build_knowledge.py --check`: 108 profielen, 529 bronnen, gelijk; KV-13/KV-14 groen voor de nieuwe gewichtsbiometrie |
| Node `tests/*.mjs` | 76/76 PASS |
| Browser | **14/14 PASS bij de eerste run**, geen herhalingen (zelfde set als B17–B19) |
| Testartefacten | gegenereerde `tests/screenshots/species_*` en `docs/fotokwaliteit/soortaudit/browser.json` teruggezet; `tests/screenshots/lookalike_r11/` verwijderd |
| CI | zie PR-checks op de eind-SHA |

## 8. Open punten B20

| ID | Punt | Eerstvolgende controle |
|---|---|---|
| B20-1 | Lengte: §1.1 geeft "ca. 35–35 cm"; VB-waarde 32–36 cm behouden | eigenaarbesluit (norm voor smalle bronbanden) |
| B20-2 | Spanwijdte: Vogelbescherming 50–60 cm; tweede bronvermelding (R1) Universiteit van Göteborg 54–58 cm in Zweedse context (secundaire compilatie uit o.a. Collins, NatureGate, BirdID, Wikipedia). 50–60 cm in de app behouden | eigenaarbesluit of tweede primaire uitgever |
| B20-3 | Tweede-jaarskenmerken (bandjes, kortere jeugddekveren) alleen beschreven bij vogels in de hand; R1-tekst belooft geen leeftijdsbepaling op afstand | veldliteratuur |
| B20-4 | Oiseaux.net alleen samenvatting; ODJ en Blauwe Klauwier via zoekindex; RSPB opgeslagen kopie; ANWB NOT TESTED | volledige lezing |
| ~~B20-5~~ | **Opgelost in R1** (§9): `critical.other` koppelt elk kenmerk expliciet aan Pestvogel of Hop; kop "Pestvogel, Hop" blijft | — |
| B20-6 | Geen maandlaag voor sp026 | gezamenlijke kaartherbouw |
| B20-7 | Geluidstekst onzichtbaar bij soorten met opnamen (app-gedrag); geldt ook voor sp025 | eigenaarbesluit (appwijziging, buiten catalogus) |
| B01-8 | Vakafwijkingen 1168 (+327), 1102 (−151), 1037 (−110) | kaartherbouw |

Teller: technisch getoetst **26** · eigenaar geaccepteerd 25 · 0 volledig geverifieerd. Volgende ID: sp027 Raaf.

## 9. B20-R1 · twee zichtbare tekstcorrecties (eigenaarakkoord 15-12-2026)

| | |
|---|---|
| Basis | `90fbcac9f08248557e293cce26e270a6afb98313` = PR-head #490 (geen nieuwere kop, geen eerdere revisie op de tak), writerclaim Claude actief, werkboom schoon |
| Omvang | Alleen sp026: `plumage.jaarling` (`species.js`) en kennisprofiel (`detail[2]` leeftijd, `critical[0].other`, `basis.size`, `open`, bronsleutel `GU_GAAI`). Maten, geluidspeler, opnamestatus, Leefwijze, kaart, vergelijkingsdata, suggesties, ontwerp, appwerking, media en `APP_VERSION` ongewijzigd |

### 9.1 Wijzigingen

| Veld (scherm) | B20 | R1 | Bron |
|---|---|---|---|
| Jaarling (Herkenning) en `detail` leeftijd (Meer kenmerken) | "…onregelmatiger zwarte dwarsbandjes, en de buitenste grote dekveer draagt minder bandjes dan bij volwassen vogels. Behouden jeugddekveren zijn korter. Alleen dichtbij of op een scherpe foto te zien; aanvullend kenmerk." (profiel: "minder bandjes (7–9 tegen 9–12)…") | "Eerste herfst tot tweede voorjaar, beschreven bij vogels in de hand: de buitenste grote dekveer kan 7–9 zwarte bandjes hebben, tegenover 9–12 bij volwassen vogels; negen komt bij beide voor. De bandjes in het blauwe veld staan bij jonge vogels onregelmatiger. Kortere jeugddekveren zijn alleen een aanwijzing als behouden veren naast vernieuwde grote dekveren te zien zijn. Een scherpe foto kan helpen als de juiste veren zichtbaar zijn. Aanvullende aanwijzingen; geen leeftijdsbepaling op afstand." Jaarling en profiel woordelijk gelijk | BZH_GAAI, Ageing p. 1–2 (in de hand) |
| `critical[0].other` (Meer kenmerken, onder kop "Pestvogel, Hop") | "Pestvogel: zwart oogmasker en gele staartpunt. Hop: lange, neergebogen snavel en zwart-wit gebandeerde vleugels." Gerenderd als "Pestvogel, Hop · zwart oogmasker en gele staartpunt. Hop: …": de app haalt de voorloop "Pestvogel: " weg (`dropName`), waardoor oogmasker en staartpunt zonder soortnaam onder de dubbele kop stonden | "Pestvogel heeft een zwart oogmasker en een gele staartpunt; Hop heeft een lange, neergebogen snavel en zwart-wit gebandeerde vleugels." Gerenderd: kop "Pestvogel, Hop", daaronder elk kenmerk expliciet per soort | VB_PESTVOGEL, VB_HOP (ongewijzigd) |
| `basis.size` (Meer kenmerken / Waar niet zichtbaar als tegel) + B20-2 | spanwijdte alleen Vogelbescherming | + Universiteit van Göteborg: 32–35 cm, spanwijdte 54–58 cm (Zweedse context). App-tegel blijft 50–60 cm | GU_GAAI (pdf 2022-09, soort nr. 82; maten volgens de bron zelf overgenomen uit Collins Bird Guide, NatureGate, BirdID of Wikipedia) |

**Waar de critical-tekst doorwerkt.** Alleen in Herkenning → Meer kenmerken → Kritische determinatieverschillen (`criticalDetails`, `knowledgeSections.js`). Het snelpaneel (`quickPanel`, `otherLine`) verschijnt niet voor sp026 (geen treffer buiten Herkenning). De vergelijkingen Gaai ↔ Pestvogel en Gaai ↔ Hop gebruiken de `guideComparisons.js`-teksten en de `similar`-zinnen, **niet** `critical.other`. Ze zijn vóór = na in beide richtingen, met dezelfde suggesties (sp026 → Pestvogel, Hop).

### 9.2 Controle

**597-vergelijking t.o.v. `90fbcac`** (`b20/r1/diff597.json`): soortrecords alleen sp026, veld `plumage.jaarling`; kennisprofielen alleen sp026; Leefwijze, vergelijkingsdata, suggesties (0/597) en kaart gelijk. `build_knowledge.py --check`: 108 profielen, 530 bronnen.

**Schermbewijs** (`b20/r1/{voor,na}`, 320 en 390): na toont de R1-tekst in Jaarling en Meer kenmerken, en "negen komt bij beide voor" in beide. De oude zin "draagt minder bandjes" is weg. Overzicht, Leefwijze en Waar zijn tekstueel gelijk. 0 paginafouten; geen nieuwe overloop.

**Vergelijkingen** Gaai ↔ Ekster, Pestvogel en Hop, beide richtingen: vastgelegde gegevens vóór = na. Pixels 0–60 px met max 2/255, behalve Gaai → Ekster op 320 px. Daar wijkt de **vóór**-opname af in het fotovak (10.503 px, max 20). De na-opname is pixelgelijk aan beide eerdere B20-opnames (vóór en na); het gaat dus om opnamevariatie in de worktree-run, zoals in B19-R1.

Tests en CI: zie PR #490 (B20-R1-rij) op de eind-SHA. Teller na R1: 26 technisch getoetst · 25 eigenaar geaccepteerd. Na §10: **26**. B20-1 en B20-7 blijven aparte besluiten.

## 10. Eigenaarakkoord B20-R1 (15-12-2026)

| | |
|---|---|
| Besluit | Eigenaar accepteert B20-R1 sp026 Gaai als **cataloguscheckpoint** op `a916e24cf6c09e014280bb23cfe32a190a3d430a` |
| Grondslag | Onafhankelijke eindcontrole geslaagd; GitHub 64/64 checks geslaagd op `a916e24` |
| Gecontroleerd vóór vastleggen | Kop catalogustak = PR-head #490 = `a916e24`; writerclaim Claude actief, alleen deze tak; werkboom schoon |
| Opgelost | B20-5 (critical-tekst Pestvogel/Hop) |
| Open | B20-1, B20-2, B20-3, B20-4, B20-6, B20-7 en B01-8 blijven open |
| Aparte besluiten | B20-1 (maatnorm voor smalle bronbanden) en B20-7 (geluidstekst tonen bij soorten met opname; ook sp025, B19-8) |
| App | sp026 in de wachtrij voor de volgende geautoriseerde appintegratie (met sp023–sp025). Geen appintegratie in deze ronde |
| Teller | **26/597 eigenaar geaccepteerd** · 0 volledig geverifieerd · release HOLD |
| Datawijziging | geen |
