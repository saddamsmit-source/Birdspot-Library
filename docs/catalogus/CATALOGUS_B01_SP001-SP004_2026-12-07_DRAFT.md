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
| Status | **BEHANDELD · OPEN INHOUDSPUNTEN · WACHT OP AKKOORD** · geen merge, geen deploy |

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
| SOV_STADSDUIF, SOV_HOUTDUIF, SOV_HOLENDUIF, SOV_TT | stats.sovon.nl soort 6658, 6700, 6680, 6840 | Sovon | aantallen, trends, Rode Lijst (geen), verspreiding, trek |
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
| Kaart | Jaarrond 83 vakken; maandkaart 12/12 maanden; GBIF-maandfacetten 12/12 binnen de band (aggregaat). |

### sp002 · Houtduif · *Columba palumbus*

| Groep | Uitkomst |
|---|---|
| Identiteit | VERIFIED (GBIF 2495455). |
| Herkenning | Veldtekst preciezer: vleugelband in elk kleed, halsvlek alleen volwassen. Juveniel: grijze iris die op afstand donker oogt (Oiseaux, BTO, VB). Geslacht: gemiddeld grotere halsvlek en fellere borst bij mannetjes, met overlap (Oiseaux). Nieuw veldgeluid: luid vleugelklappen bij opvliegen (VB). |
| Maten | Lengte ca. 40–45 cm ongewijzigd. Spanwijdte 68–77 → ca. 70–80 cm (VB 68–77, Oiseaux 75–80). Gewicht 300–615 g (geen bron) → ca. 370–610 g (Cornell 284–690, Oiseaux 450–520). |
| Status | Sovon toegevoegd: broedvogel sinds 1990 af, laatste 12 jaar toename; winter laatste 12 jaar sterke afname; doortrek 0,2–1 miljoen. Trek: half oktober–half november, vooral zuidoosten. Leefwijze-zang 'zacht' → 'laag, zwaar' (VB). |
| Vergelijkingen | Houtduif ↔ Turkse Tortel: generieke tekst 'Bestaande vluchtvergelijking' vervangen door concrete tekst. Zomertortel bewust niet toegevoegd: groot verschil in formaat en kleed, en de relatie zou de eerste suggestie op de Zomertortelkaart verdringen. |
| Kaart | 90 vakken jaarrond; maandkaart 12/12; GBIF 12/12 binnen de band. Afwijking: vak 718 heeft 97 maandmeldingen maar geen jaarrondvak (twee momentopnamen 08-11 en 03-12-2026). |

### sp003 · Holenduif · *Columba oenas*

| Groep | Uitkomst |
|---|---|
| Identiteit | VERIFIED (GBIF 2495471). |
| Herkenning | Kleed aangevuld met donker oog en grijze ondervleugel (VB). Juveniel: doffer, zonder halsglans en roze borst, blekere snavel en poten (Oiseaux, één bron). |
| Maten | 28–32 → ca. 30–35 cm (VB 28–32, Oiseaux 32–34); 60–66 → ca. 60–70 cm (VB 60–66, Oiseaux 63–69). Gewicht 250–345 g blijft (geen tweede veldgidsband). |
| Status | 'Algemene' → 'talrijke' broedvogel (VB). Trend aangevuld met Sovon (toename sinds 1990; Sovon-tekst noemt stabiel, grafiek toename: discrepantie vastgelegd). Verspreiding naar Sovon-dichtheden. Broedsels 2–3, soms 4–5. |
| Discrepantie | Broedduur VB 16–17 dagen tegen BTO-nestkaarten 21–22 dagen; nestjongperiode VB ~24 tegen BTO 28–29 dagen. VB-waarden behouden, punt open. |
| Vergelijkingen | Holenduif ↔ Turkse Tortel concreet gemaakt; eerste suggestie Houtduif blijft. |
| Kaart | 88 vakken; maandkaart 12/12; GBIF 12/12 binnen de band. |

### sp004 · Turkse Tortel · *Streptopelia decaocto*

| Groep | Uitkomst |
|---|---|
| Identiteit | VERIFIED (GBIF 2495696). |
| **Determinatiefout gecorrigeerd** | De kaart zei dat jonge Turkse Tortels 'egale, ongeschubde bovendelen' hebben en gebruikte dat tegen Zomertortel. Blasco-Zumeta en Oiseaux beschrijven bij juvenielen juist lichte crèmekleurige randen op rug en dekveren. Tekst in Let op, kritisch kenmerk en veldkenmerk aangepast; juvenielen nu via staart, formaat en geluid, anders onzeker laten. |
| Herkenning | Staart van onderen: zwarte basis, witte eindhelft (Oiseaux). Juveniel: poten grijs/roze, volwassen rood (Blasco-Zumeta). Geslacht: kop/nek grijsroze tegen grijsbruin, veel vogels niet te sexen. |
| Maten | 31–33 → ca. 30–35 cm (VB 31–33, Oiseaux 30–32; Cornell 29–30 uitgesloten: Noord-Amerikaanse populatie). |
| Status | **Trend gecorrigeerd.** 'Landelijk stabiel' (VB) → significante afname sinds 1990 en laatste 12 jaar (Sovon, leidend voor trends), met de stedelijke toename 2006–2012. Broedperiode feb–okt → feb–nov (VB). Broedduur 14–16 → 16–17 dagen, uitvliegen 15–19 → 17–19 dagen (BTO-nestkaarten). Trek maart–april en half september–begin november (Sovon). |
| Vergelijkingen | Nieuwe concrete relaties met Holenduif en Stadsduif; Houtduif-tekst ('Door de bron genoemd') concreet gemaakt. Eerste suggestie Zomertortel blijft. Afhankelijkheid sp197 Zomertortel (staartpatroon van onderen niet uit gelezen bron). |
| Kaart | 88 vakken; maandkaart 12/12; GBIF 12/12 binnen de band. |

## 4. Kaartcontrole

`docs/catalogus/b01/kaartcontrole_gbif_maanden.json`: 48/48 soortmaanden binnen de band zichtbare meldingen + afgeschermde vakken × 1…4. Drempels (≥5 per zichtbaar vak), geen overlap zichtbaar/afgeschermd, alle 12 maanden aanwezig, soortkoppeling via GBIF-sleutel: PASS. Record- en vakniveau: NOT TESTED (directe GBIF-tegels vanuit de werkomgeving geblokkeerd). Geen ontbrekende geldige bronwaarnemingen aangetoond; geen kaartdata gewijzigd. Broed- en winterlagen bestaan niet voor deze soorten.

## 5. Soortdossier voor eigen foto's en 3D

Status per variant: **E** essentieel, **O** optioneel, **B** vraagt aanvullend bewijs.

**sp001 Stadsduif** — 3D-maten ca. 30–35 cm, spanwijdte ca. 55–70 cm; kleine kop, korte poten, brede puntige vleugels, brede afgeronde staart (Cornell). Natuurlijke variatie: veel kleurvormen; alleen het wilde type is diagnostisch te modelleren.
- E · volwassen wild type, zijaanzicht in rust: twee brede zwarte vleugelstrepen, metaalglanzende halsvlek, roze borst, rood oog (BTO_RD, RSPB_RD).
- E · volwassen wild type in vlucht van boven/achter: witte stuit en vleugelstrepen; paar met Holenduif-bovenvleugel (BTO_RD, RSPB_SD).
- O · kleurvormenset wit, zwartachtig, gevlekt: illustreert variatie, geen determinatie (VB_STADSDUIF, RSPB_RD).
- B · juveniel: doffer, weinig halsglans (één bron). Pootkleur open.

**sp002 Houtduif** — ca. 40–45 cm, spanwijdte ca. 70–80 cm; dikker gebouwd dan Holenduif met langere staart (VB_HVH).
- E · volwassen rust zijaanzicht: witte halsvlek, lichte iris, roze borst, witte rand op gevouwen vleugel (VB_HVH, CL_WP). Bestaande hoofdfoto geschikt.
- E · vlucht bovenaanzicht: brede witte vleugelband (VB_HVH, CL_WP). Bestaande vluchtfoto onderbelicht.
- E · juveniel rust: geen halsvlek, grijze iris, vleugelband aanwezig (VB_HVH, ON_WP).
- O · geslacht: niet maken; verschil gemiddeld en overlappend (ON_WP).

**sp003 Holenduif** — ca. 30–35 cm, spanwijdte ca. 60–70 cm; compacter dan Houtduif.
- E · volwassen rust zijaanzicht: donker oog, groene halsvlek, twee korte zwarte streepjes, geen wit (VB_HOLEN, GB_SD).
- E · vlucht bovenvleugel: lichte blauwgrijze vleugel met donkere achterrand en punt, geen wit (VB_HOLEN, BTO_SD). Huidige vluchtfoto toont de ondervleugel: gat.
- O · vlucht ondervleugel: grijs (VB_HOLEN).
- B · juveniel: zonder halsglans en roze borst (één bron, ON_SD).

**sp004 Turkse Tortel** — ca. 30–35 cm, spanwijdte ca. 45–55 cm; slank, lange recht afgesneden staart (Cornell).
- E · volwassen rust zijaanzicht: halsband, donkerrood oog, egale bovendelen, rode poten (VB_TT, BZ_CD).
- E · staart van onderen bij landen of in vlucht: zwarte basis, witte eindhelft (ON_CD). Bestaande vluchtfoto toont dit.
- E · juveniel: geen/vage halsband, crèmekleurige randen op rug en dekveren, bruin oog (BZ_CD, ON_CD).
- O · geslacht kop/nek: niet maken; veel vogels niet te sexen (BZ_CD).

## 6. Open punten

| ID | Soort | Punt | Kleinste vervolgactie |
|---|---|---|---|
| B01-1 | sp001–004 | ANWB-soortpassage NOT TESTED | Eigenaar levert rechtmatig exemplaar of besluit voorlopig verder |
| B01-2 | sp001 | Kennisprofiel en Leefwijze klaar maar geblokkeerd door KB-01 en H3-01 (eigenaarsbesluit 10-11-2026, scope inheems) | Eigenaarbesluit: KB-01 voor het catalogusspoor opheffen en exoten in Leefwijze toelaten, of voorstel bewaren |
| B01-3 | sp001 | Geen synoniemveld; 'Rotsduif' niet doorzoekbaar | Voorstel nieuw veld (app-uitbreiding) |
| B01-4 | sp001 | Pootkleur en geslachtsverschil zonder gelezen bron | Handboekpassage of tweede bron lezen |
| B01-5 | sp003 | Broedduur en nestjongperiode VB tegen BTO | Handboek (bijv. BWP) of Sovon-broedbiologie |
| B01-6 | sp003 | Gewicht 250–345 g zonder twee veldgidsbanden | Tweede veldgidsbron |
| B01-7 | sp001–004 | Frequentieklasse: Holenduif 'vrij algemeen', Turkse Tortel 'algemeen' bij vrijwel gelijke aantallen | Eigenaarbesluit over de klassegrenzen van `vogellijst-nederland.json` |
| B01-8 | sp002 | Kaartvak 718 met 97 maandmeldingen zonder jaarrondvak | Herbouw met lege cache (vraagt netwerk naar GBIF) |
| B01-9 | sp004 | Staartpatroon Zomertortel van onderen niet uit gelezen bron | Bij sp197 uitwerken |
| B01-10 | sp001–004 | Release: `APP_VERSION` niet verhoogd; offline-/updatebehoud NOT TESTED | Bij opname in een release volgens de releasevolgorde |

Einde dossier · B01 · sp001–sp004
