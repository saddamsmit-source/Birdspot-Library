# Cataloguscontrole 597 · batch B01 · sp001–sp004 (duiven)

| | |
|---|---|
| Spoor | Verificatie en aanvulling soortinformatie alle 597 soorten (eigenaaropdracht 07-12-2026). Los van F3-R01…R47 en F3-REV2; die tellers en besluiten blijven onder hun eigen scope. |
| Batch | B01 · sp001 Stadsduif, sp002 Houtduif, sp003 Holenduif, sp004 Turkse Tortel |
| Datum | 07-12-2026 |
| Norm | `docs/BIRDSPOT_KWALITEITSNORM.md` v1.11 (biometrie §1, betrouwbaarheid §2, bronroute §2.1–2.3) |
| Basis | 1.27.179 · `9a9019143dd6a8fc8082ab2020f9196051b8f8f7` (PR #487, vast appadres). Soortdata identiek aan referentie PR #478 · 1.27.168 · `b7d3fce07eae5bcdb3d71eb0c5de17bd9cb4803c` en aan de nieuwste kandidaat #489 · `7d78ae1ff4c4` (geen diff in `src/data`, `tools/kennisbaseline`, `docs/data`). |
| Branch | `claude/aviandra-catalogus-b01-20261207` (concept) |
| Beoordelaar | Claude (Opus 5.5) — eigen beoordeling, geen onafhankelijke review |
| Status | **B01-R1 · DOOR EIGENAAR GEACCEPTEERD ALS WERKCHECKPOINT (07-12-2026 12:10)** · 4 geaccepteerd, 0 volledig geverifieerd · open punten geregistreerd · release HOLD |
| Revisie | R1 (07-12-2026, eigenaaropdracht): kaart op vakniveau, Turkse Tortel (halsband volwassen, staart tegen Zomertortel, trend, standvogel, broedbiologie), Holenduif-broedbiologie, frequentieklassen, fotobeoordelingen uit dit dossier verwijderd. |

## 1. Werkbasis (G0)

- 597 unieke IDs sp001…sp597 in `src/data/species.js`, aaneengesloten (gecontroleerd met regex en module-import).
- Gegevensroute: `species.js` (basis, fieldmarks, maten, kleden, status via `tools/species/apply_status.py` uit `docs/data/vogellijst-nederland.json`) → kennisprofiel `tools/kennisbaseline/knowledge.json` → `build_knowledge.py` → `speciesKnowledge.js` (Snel herkennen, Meer kenmerken, Lijkt op, Leefwijze, Waar) → leefwijze `tools/species/species_life.json` → `build_life.py` → `speciesLife.js` (Leefwijze, maandbalk broedlijn) → kaarten `speciesDistribution.js` (jaarrond) en `speciesExtraMonthMaps.js` (maandkaart) → vergelijkingen `guideComparisons.js` (fotoparen) en `detailSections.js` (`comparisonSuggestions`, eerste suggestie).
- Open werksporen: Codex-keten #479–#489 wijzigt geen soortdata; overlap alleen mogelijk in `detailSections.js`/`view.js` (niet aangeraakt). Claude-concept #443 (F3-REV2-R19, mezen) raakt andere soorten.
- Writerclaim: nieuwe conceptbranch en concept-PR met claim door Claude; bestaande branches niet beschreven.

## 2. Bronnen gelezen (07-12-2026)

| Sleutel | Bron | Uitgever | Gebruikt voor |
|---|---|---|---|
| VB_STADSDUIF, VB_HOUT, VB_HOLEN, VB_TT | Vogelbescherming soortpagina's (directe URL in `_sources`) | Vogelbescherming Nederland | herkenning, maten, gedrag, broeden, aantallen, status, verwarringssoorten |
| VB_5D | De 5 soorten duiven van Nederland (18-07-2023) | Vogelbescherming Nederland | Stadsduif = gedomesticeerde Rotsduif; donker oog Holenduif |
| SOV_STADSDUIF, SOV_HOUTDUIF, SOV_HOLENDUIF, SOV_TT | stats.sovon.nl soort [6658](https://stats.sovon.nl/stats/soort/6658), [6700](https://stats.sovon.nl/stats/soort/6700), [6680](https://stats.sovon.nl/stats/soort/6680), [6840](https://stats.sovon.nl/stats/soort/6840) | Sovon | aantallen, trends, Rode Lijst (geen), verspreiding, trek, broedbiologie (telrichtlijnen) |
| VB_ZT, ON_ETD, RSPB_ETD, BS_TD | [Vogelbescherming Zomertortel](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/zomertortel), [Oiseaux.net](https://www.oiseaux.net/birds/european.turtle.dove.html), [RSPB](https://www.rspb.org.uk/birds-and-wildlife/turtle-dove), [birdspot.co.uk](https://www.birdspot.co.uk/bird-identification/turtle-dove) | diverse | staart en jeugdkleed Zomertortel (R1) |
| CDNA_CATC | Lijst van soorten in categorie C (20-10-2026) | CDNA | Rotsduif ('Stadsduif') categorie C per 01-01-2027 |
| CL_RP, CL_WP, CL_TURKSETORTEL | All About Birds ID-pagina's | Cornell Lab | maten, bouw |
| ON_RD, ON_SD, ON_WP, ON_CD | oiseaux.net soortfiches | Oiseaux.net | maten, juveniel, staartpatroon, geslacht |
| BTO_RD, BTO_WP, BTO_SD, BTO_CD | BTO BirdFacts | British Trust for Ornithology | wild type Rotsduif, ring- en nestkaartgegevens (alleen als discrepantie) |
| RSPB_RD | Rock Dove / Feral Pigeon | RSPB | kenmerken wild type, kleurvariatie |
| BZ_CD | Ageing and sexing Streptopelia decaocto | Blasco-Zumeta & Heinze | juveniel, geslacht |
| GBIF API | species 2495414, 2495455, 2495471, 2495696 en maandfacetten EOD | GBIF | soortkoppeling en kaartcontrole |

**ANWB Vogelgids van Europa: NOT TESTED voor alle vier soorten.** Geen rechtmatig toegankelijk exemplaar in deze sessie. Andere bronnen vervangen die leesproef niet.

## 3. Uitkomst per soort

### sp001 · Stadsduif · *Columba livia*

| Groep | Uitkomst |
|---|---|
| Identiteit | Naam, Engels, wetenschappelijk VERIFIED (GBIF 2495414 ACCEPTED; Sovon *C. livia forma domestica*). Lijstnaam CDNA: Rotsduif ('Stadsduif'); geen synoniemveld (voorstel). |
| Herkenning | **Gecorrigeerd.** Oude veldtekst noemde 'rode poten, witte stuit' als algemeen kenmerk; bronnen tonen een zeer variabel kleed en beschrijven witte stuit en vleugelstrepen alleen voor het wilde type. Nieuwe tekst scheidt wild type en kleurvormen. 'Rode poten' vervallen (niet in gelezen bron). |
| Maten | Oud 31–34 cm / 62–68 cm / 180–355 g (geen bron). Nieuw ca. 30–35 cm (VB 30–35, Cornell 30–36, Oiseaux 31–34), ca. 55–70 cm (Cornell 50–67, Oiseaux 63–70), ca. 280–370 g (Cornell 265–380, Oiseaux 300–354,2). BTO 299–441 g (5e–95e percentiel) niet meegerekend. |
| Kleden | Volwassen: wild type + kleurvormen. Juveniel: doffer, weinig halsglans (BTO pigeon ID, één bron). Geslacht: geen bronverschil. |
| Leefgebied/status | Regio's + 'agrarisch' (Sovon: veehouderij, veevoederbedrijven; VB: foerageert op graanakkers). Verspreidingstekst aangevuld. Status 'Exoot · jaarrond' klopt met CDNA categorie C per 01-01-2027 en Vogelbescherming (niet inheems). Rode Lijst: geen. |
| Vergelijkingen | Eerste suggestie Holenduif blijft. Nieuwe relatie Stadsduif ↔ Turkse Tortel (VB noemt beide; nu in beide richtingen tekst). |
| Kennisprofiel | **Voorstel klaar, niet actief:** `docs/catalogus/b01/sp001_kennisprofiel_voorstel.json` (3 kritische kenmerken, 3 vergelijkingen, biometrie, status, leefwijze). Geblokkeerd door KB-01 (geen profiel zonder gidsfoto, eigenaarsbesluit 10-11-2026) en de Leefwijze-scope (alleen inheemse soorten, test H3-01). |
| Kaart | Jaarrond 83 vakken; maandkaart 12/12. Bandbreedtecontrole maandtotalen 12/12. Vakniveau: 15 van 94 vakken wijken tussen jaarrond- en maandlaag af (§4). |

### sp002 · Houtduif · *Columba palumbus*

| Groep | Uitkomst |
|---|---|
| Identiteit | VERIFIED (GBIF 2495455). |
| Herkenning | Veldtekst preciezer: vleugelband in elk kleed, halsvlek alleen volwassen. Juveniel: grijze iris die op afstand donker oogt (Oiseaux, BTO, VB). Geslacht: gemiddeld grotere halsvlek en fellere borst bij mannetjes, met overlap (Oiseaux). Nieuw veldgeluid: luid vleugelklappen bij opvliegen (VB). |
| Maten | Lengte ca. 40–45 cm ongewijzigd. Spanwijdte 68–77 → ca. 70–80 cm (VB 68–77, Oiseaux 75–80). Gewicht 300–615 g (geen bron) → ca. 370–610 g (Cornell 284–690, Oiseaux 450–520). |
| Status | Sovon toegevoegd: broedvogel sinds 1990 af, laatste 12 jaar toename; winter laatste 12 jaar sterke afname; doortrek 0,2–1 miljoen. Trek: half oktober–half november, vooral zuidoosten. Leefwijze-zang 'zacht' → 'laag, zwaar' (VB). |
| Vergelijkingen | Houtduif ↔ Turkse Tortel: generieke tekst 'Bestaande vluchtvergelijking' vervangen door concrete tekst. Zomertortel bewust niet toegevoegd: groot verschil in formaat en kleed, en de relatie zou de eerste suggestie op de Zomertortelkaart verdringen. |
| Kaart | 90 vakken jaarrond; maandkaart 12/12; bandbreedte maandtotalen 12/12. Vak 718 (Vlieland/Terschelling): 75 GBIF-meldingen op coördinaten, in de jaarrondlaag toegewezen aan vak 782 (§4). 29 van 96 vakken wijken af. |

### sp003 · Holenduif · *Columba oenas*

| Groep | Uitkomst |
|---|---|
| Identiteit | VERIFIED (GBIF 2495471). |
| Herkenning | Kleed aangevuld met donker oog en grijze ondervleugel (VB). Juveniel: doffer, zonder halsglans en roze borst, blekere snavel en poten (Oiseaux, één bron). |
| Maten | 28–32 → ca. 30–35 cm (VB 28–32, Oiseaux 32–34); 60–66 → ca. 60–70 cm (VB 60–66, Oiseaux 63–69). Gewicht 250–345 g blijft (geen tweede veldgidsband). |
| Status | 'Algemene' → 'talrijke' broedvogel (VB). Trend aangevuld met Sovon (toename sinds 1990; Sovon-tekst noemt stabiel, grafiek toename: discrepantie vastgelegd). Verspreiding naar Sovon-dichtheden. Broedsels 2–3, soms 4–5. |
| Broedbiologie (R1) | Broedduur 16–17 dagen en nestjongenperiode rond 24 dagen: Vogelbescherming en Sovon (Nederland) eensluidend; eileg vooral eind maart–augustus (Sovon). BTO (Verenigd Koninkrijk, nestkaarten) 21–22 / 28–29 dagen staat alleen als context in de discrepanties; geen open punt meer. |
| Vergelijkingen | Holenduif ↔ Turkse Tortel concreet gemaakt; eerste suggestie Houtduif blijft. |
| Kaart | 88 vakken; maandkaart 12/12; bandbreedte maandtotalen 12/12. 33 van 92 vakken wijken af (§4). |

### sp004 · Turkse Tortel · *Streptopelia decaocto*

| Groep | Uitkomst |
|---|---|
| Identiteit | VERIFIED (GBIF 2495696). |
| **Determinatiefout gecorrigeerd** | De kaart zei dat jonge Turkse Tortels 'egale, ongeschubde bovendelen' hebben en gebruikte dat tegen Zomertortel. Blasco-Zumeta en Oiseaux beschrijven bij juvenielen juist lichte crèmekleurige randen op rug en dekveren. Tekst in Let op, kritisch kenmerk en veldkenmerk aangepast; juvenielen nu via staart, formaat en geluid, anders onzeker laten. |
| Herkenning | Staart van onderen: zwarte basis, witte eindhelft (Oiseaux). Juveniel: poten grijs/roze, volwassen rood (Blasco-Zumeta). Geslacht: kop/nek grijsroze tegen grijsbruin, veel vogels niet te sexen. R1: in alle vergelijkingen staat de halsband nu uitdrukkelijk bij volwassen vogels. |
| Paar met Zomertortel (R1) | Volwassen, staart gespreid van onderen: Turkse Tortel recht afgesneden, zwarte basis en witte eindhelft (Oiseaux, Cornell); Zomertortel getrapt/ruitvormig, donker met witte rand of eindband (Vogelbescherming, RSPB, Oiseaux, birdspot.co.uk). Betrouwbaarheid 'helpt'. De breedte van het wit bij Zomertortel en de staart van jonge vogels zijn niet beschreven. Jonge Zomertortels missen ook de halsvlek en hebben lichte dekveerranden (Oiseaux, birdspot.co.uk): onderscheid van juvenielen op kleed blijft open. |
| Maten | 31–33 → ca. 30–35 cm (VB 31–33, Oiseaux 30–32; Cornell 29–30 uitgesloten: Noord-Amerikaanse populatie). |
| Status | **Trend gecorrigeerd (R1).** Broedvogel significant afgenomen vanaf 1990, buiten de broedtijd vanaf 1980, beide ook over de laatste 12 jaar (Sovon). De oudere VB-melding over stedelijke toename 2006–2012 staat alleen nog als discrepantie. Overwegend standvogel; Sovon verwacht nauwelijks doortrek, mogelijke trekbewegingen maart–april en half september–begin november. |
| Broedbiologie (R1) | Appwaarde nu Sovon (Nederland, telrichtlijnen): broedduur 13–15 dagen, nestjongenperiode 16–19 dagen. BTO (Verenigd Koninkrijk): 16–17 / 17–19 dagen. Verschil in broedduur open. Broedperiode feb–nov: VB half februari–november; Sovon eileg eind februari–half oktober, plus broed- en nestjongentijd. Legsels 2–5 (VB) tegen 2–4 (Sovon) vastgelegd. |
| Vergelijkingen | Nieuwe concrete relaties met Holenduif en Stadsduif; Houtduif-tekst ('Door de bron genoemd') concreet gemaakt. Eerste suggestie Zomertortel blijft. Afhankelijkheid sp197 Zomertortel: breedte van de witte staartrand en jeugdkleed niet beschreven (B01-9). |
| Kaart | 88 vakken; maandkaart 12/12; bandbreedte maandtotalen 12/12. 37 van 95 vakken wijken af (§4). |

## 4. Kaartcontrole

Bewijs: `docs/catalogus/b01/kaartcontrole_gbif_maanden.json`.

- **Filters en bronmomenten.** Generatorfilters: EOD-dataset `4fa7b334-…`, NL, 2020–2025, `hasCoordinate`, `hasGeospatialIssue=false`, `occurrenceStatus=PRESENT`, `CC_BY_4_0`. Jaarrondlaag geraadpleegd 08-11-2026, maandlaag 03-12-2026, controle 07-12-2026. Het datasettotaal is met en zonder coördinaat-, aanwezigheids- en licentiefilter gelijk (2.658.947); de vakqueries zonder die drie filters zijn dus exact gelijkwaardig.
- **Bandbreedtecontrole maandtotalen: 48/48.** Per soort en maand ligt het GBIF-totaal tussen zichtbare meldingen + 1 en + 4 per afgeschermd vak. Dit toetst landelijke maandtotalen, geen vakken.
- **Vakniveau, jaarrond tegen maanden.** Afwijkende vakken: Stadsduif 15/94, Houtduif 29/96, Holenduif 33/92, Turkse Tortel 37/95.
- **Vakniveau, GBIF-coördinaten (8 vakken, 07-12-2026).**

  | Soort | Vakken | Coördinaten | Jaarrondlaag | Maandlaag (band) |
  |---|---|---|---|---|
  | Houtduif | 718 / 782 | 75 / 125 (som 200) | geen vak / 200 (som 200) | 99–105 / 96–108 |
  | Houtduif | 1289 / 1353 | 126 / 3.403 (som 3.529) | 685 / 2.844 (som 3.529) | 225–234 / 3.299 |
  | Holenduif | 718 / 782 | 41 / 22 (som 63) | 60 / geen vak (som 60) | 47–53 / 11–26 |
  | Turkse Tortel | 718 / 782 | 32 / 60 (som 92) | 87 / 5 (som 92) | 38–44 / 50–62 |

- **Conclusie, beperkt tot deze acht vakken.** In alle acht wijkt de toewijzing van meldingen aan het vak af van de coördinaten. Bij Houtduif en Turkse Tortel is de som van de twee buurvakken in coördinaten en jaarrondlaag gelijk; bij Holenduif telt de coördinatencontrole 63 en toont de jaarrondlaag 60, en één jaarrondvak (782) toont geen telling. Een mogelijke verklaring is de GBIF-tegelbinning bij vakgrenzen; voor de overige vakken is dat niet aangetoond. Houtduif-vak 718 hoort volgens de coördinaten 75 meldingen te tonen. Geen bronwaarnemingen als ontbrekend bevestigd; geen kaartdata gewijzigd. B01-8 blijft open.
- **Voorstel, apart besluit.** Coördinaatgebaseerde herbouw: zie `docs/catalogus/b01/VOORSTEL_KAARTHERBOUW_COORDINATEN.md`. Niet uitgevoerd.
- **Lokale maandkaartproef.** `tests/test_aviandra_month_map.py` lokaal op `9a6e6e7` en op `28b9323`: FAIL op dezelfde scrollpositie-assertie (regel 106, terugkeer na Vogelfotografie bij niet-batchsoorten); maandkaartdata niet gewijzigd. In CI (`species-data`) PASS op `9a6e6e7`.
- **CI.** 50/50 checks geslaagd op `9a6e6e70a00f8ddc9f41971afd5be56a13a86e8a`.

## 5. Soortdossier voor eigen foto's en 3D

Status per variant: **E** essentieel, **O** optioneel, **B** vraagt aanvullend bewijs. Alleen eisen voor toekomstige eigen beelden en 3D; bestaande foto's zijn in deze ronde niet beoordeeld.

**sp001 Stadsduif** — 3D-maten ca. 30–35 cm, spanwijdte ca. 55–70 cm; kleine kop, korte poten, brede puntige vleugels, brede afgeronde staart (Cornell). Natuurlijke variatie: veel kleurvormen; alleen het wilde type is diagnostisch te modelleren.
- E · volwassen wild type, zijaanzicht in rust: twee brede zwarte vleugelstrepen, metaalglanzende halsvlek, roze borst, rood oog (BTO_RD, RSPB_RD).
- E · volwassen wild type in vlucht van boven/achter: witte stuit en vleugelstrepen; paar met Holenduif-bovenvleugel (BTO_RD, RSPB_SD).
- O · kleurvormenset wit, zwartachtig, gevlekt: illustreert variatie, geen determinatie (VB_STADSDUIF, RSPB_RD).
- B · juveniel: doffer, weinig halsglans (één bron). Pootkleur open.

**sp002 Houtduif** — ca. 40–45 cm, spanwijdte ca. 70–80 cm; dikker gebouwd dan Holenduif met langere staart (VB_HVH).
- E · volwassen rust zijaanzicht: witte halsvlek, lichte iris, roze borst, witte rand op gevouwen vleugel (VB_HVH, CL_WP).
- E · vlucht bovenaanzicht: brede witte vleugelband (VB_HVH, CL_WP).
- E · juveniel rust: geen halsvlek, grijze iris, vleugelband aanwezig (VB_HVH, ON_WP).
- O · geslacht: niet maken; verschil gemiddeld en overlappend (ON_WP).

**sp003 Holenduif** — ca. 30–35 cm, spanwijdte ca. 60–70 cm; compacter dan Houtduif.
- E · volwassen rust zijaanzicht: donker oog, groene halsvlek, twee korte zwarte streepjes, geen wit (VB_HOLEN, GB_SD).
- E · vlucht bovenvleugel: lichte blauwgrijze vleugel met donkere achterrand en punt, geen wit (VB_HOLEN, BTO_SD).
- O · vlucht ondervleugel: grijs (VB_HOLEN).
- B · juveniel: zonder halsglans en roze borst (één bron, ON_SD).

**sp004 Turkse Tortel** — ca. 30–35 cm, spanwijdte ca. 45–55 cm; slank, lange recht afgesneden staart (Cornell).
- E · volwassen rust zijaanzicht: halsband, donkerrood oog, egale bovendelen, rode poten (VB_TT, BZ_CD).
- E · staart gespreid van onderen bij landen of in vlucht: recht afgesneden, zwarte basis, witte eindhelft (ON_CD, CL_TURKSETORTEL); als paar met een volwassen Zomertortel in dezelfde kijkhoek.
- E · juveniel: geen/vage halsband, crèmekleurige randen op rug en dekveren, bruin oog (BZ_CD, ON_CD).
- O · geslacht kop/nek: niet maken; veel vogels niet te sexen (BZ_CD).

## 6. Frequentieklassen (R1)

`frequency` komt via `apply_status.py` letterlijk uit `vogellijst-nederland.json` (bronnen: CSNA-lijst, Sovon-soortenlijst en broedvogelrapporten). Repo en norm leggen geen getalsgrenzen per klasse vast; test I1-04 eist gelijkheid met de bronlijst. Binnen die definitie zijn alle vier waarden juist overgenomen (Stadsduif en Houtduif 'algemeen', Holenduif 'vrij algemeen', Turkse Tortel 'algemeen'). Het verschil Holenduif–Turkse Tortel bij vrijwel gelijke aantallen (54.000–67.000 tegen 53.000–68.000 paren) is binnen de bestaande definitie niet te beoordelen. Geen wijziging.

## 7. Open punten

| ID | Soort | Punt | Kleinste vervolgactie |
|---|---|---|---|
| B01-1 | sp001–004 | ANWB-soortpassage NOT TESTED. Eigenaarbesluit 07-12: voorlopig verder met daadwerkelijk geraadpleegde bronnen; ontbrekende passages per soort geregistreerd | Rechtmatig exemplaar |
| B01-2 | sp001 | Kennisprofiel en Leefwijze blijven voorstel; KB-01 en H3-01 blijven gelden (eigenaarbesluit 07-12) | — |
| B01-3 | sp001 | Geen synoniemveld; 'Rotsduif' niet doorzoekbaar | Voorstel nieuw veld (app-uitbreiding) |
| B01-4 | sp001 | Pootkleur en geslachtsverschil zonder gelezen bron | Tweede bron of handboekpassage |
| B01-5 | sp003 | Gesloten in R1: VB en Sovon dragen 16–17 / ~24 dagen; BTO als context | — |
| B01-6 | sp003 | Gewicht 250–345 g zonder twee veldgidsbanden | Tweede veldgidsbron |
| B01-7 | sp001–004 | Bestaande frequentieklassen gevolgd (eigenaarbesluit 07-12); nieuwe klassedefinitie vraagt apart besluit | Apart besluit |
| B01-8 | sp001–004 | Vaktoewijzing wijkt in de 8 onderzochte vakken af van de coördinaten; Houtduif 718 toont 75 meldingen niet; overige vakken niet op coördinaten getoetst | Apart besluit over voorstel kaartherbouw |
| B01-9 | sp004 | Breedte witte staartrand Zomertortel en kleedverschil juvenielen niet beschreven | Bij sp197 of handboekpassage |
| B01-10 | sp001–004 | `APP_VERSION` niet verhoogd; offline-/updatebehoud NOT TESTED | Bij opname in een release |
| B01-11 | sp004 | Broedduur Sovon 13–15 tegen BTO 16–17 dagen | Oorspronkelijke meetbron achterhalen |

Einde dossier · B01-R1 · sp001–sp004
