# Cataloguscontrole 597 · B19 · sp025 Kauw (*Coloeus monedula*)

| | |
|---|---|
| Opdracht | Eigenaar 15-12-2026: B19 sp025 Kauw. Alle soortinformatie controleren, onderbouwde correcties in bestaande velden. Extra: oog, grijze nek en compacte bouw; Kauw ↔ Zwarte Kraai en Kauw ↔ Roek per leeftijd en kijkhoek. Kaart controleren, niet herbouwen. Geen appintegratie, merge, deployment of alias |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief |
| Basis | `af2ccef451f99bca2ff72ae08c0e3b86ab82a59f` (B18-afronding). Lokaal = remote = PR-head, werkboom schoon |
| Omvang | Alleen sp025: `species.js` (record), Leefwijze (`species_life.json` → `speciesLife.js`), kennisprofiel (`knowledge.json` → `speciesKnowledge.js`, + 6 nieuwe bronsleutels, 3 bijgewerkt). sp022, sp024, `guideComparisons.js`, suggesties, kaart, ontwerp, appwerking, schema, tests, generatoren, media en `APP_VERSION` ongewijzigd |
| Status | **KANDIDAAT TER ONAFHANKELIJKE EINDCONTROLE.** 25 technisch getoetst · 24 eigenaar geaccepteerd · 0 volledig geverifieerd · release HOLD |

## 1. Bronnen (gelezen 15-12-2026)

| Code | Bron en vindplaats | Reikwijdte | Leesstatus |
|---|---|---|---|
| VB_KAUW | Vogelbescherming, soortpagina Kauw | Nederland | live |
| SOV_KAUW | Sovon, stats.sovon.nl/stats/soort/15600 | Nederland | live |
| BTO_KAUW | BTO BirdFacts Jackdaw (biometrie, iris) | VK | live |
| RSPB_KAUW | RSPB Jackdaw | VK | live |
| LPO_KAUW | LPO, "Corvidés (1/3)", Médiation faune sauvage, S. Bornier, aug. 2019 (Choucas-deel) | Frankrijk | zoekindex, letterlijke tekst (fiche zelf in B18-R1 gelezen) |
| MNHN_KAUW | MEEDDAT/MNHN, Cahiers d'Habitat Oiseaux, Choucas des tours (geen datum) | Frankrijk | opgeslagen kopie |
| OIS_KAUW | Oiseaux.net, Western Jackdaw | Europa | **samenvatting** via ophaalhulpmiddel |
| ODJ_KAUW | Oiseaux des jardins, fiche Choucas des tours (teksten Tranchand en Audevard, geen datum) | Frankrijk | gelezen |
| VOOUS_KAUW_1960 | Voous, Limosa 33 (3–4): 128–133 (1960), Oosteuropese Kauwen in Nederland | Nederland | gelezen |
| VB_ZKR | Vogelbescherming Zwarte Kraai (bestaand) | Nederland | B16 |
| GBIF | api.gbif.org/v1/species/6100954: *Coloeus monedula* (Linnaeus, 1758), ACCEPTED, genus *Coloeus* | taxonomie | opgeslagen kopie 14-12-2026 |
| ANWB | — | — | **NOT TESTED** (B01-1) |

Taxonomie: *Coloeus monedula* bevestigd (GBIF ACCEPTED; IOC en Clements 2024 plaatsen de kauwen in *Coloeus*; vroeger *Corvus monedula*). In Nederland broedt *spermologus*; *monedula* en *soemmerringii* komen als wintergast voor (Voous 1960, Sovon). Ondersoorten worden niet apart in de app getoond.

## 2. Claims per veld (oud → nieuw)

Legenda: **B** bevestigd · **C** gecorrigeerd · **O** open.

| Veld (scherm) | Oud | Nieuw | Bron (populatie · leeftijd/periode) |
|---|---|---|---|
| `nameSci`, `category`, `status`, `statusExtra`, `months`, `frequency`, `breeding`, `redList`, `regions` | *Coloeus monedula* · standvogel · "Standvogel, ook wintergast · jaarrond" · wintergast · jan–dec · algemeen · ja · – · stad/agrarisch/kust | **B**, ongewijzigd | GBIF; VB (zeer talrijke broedvogel, jaarrond, doortrekker en wintergast in zeer groot aantal); SOV (Rode Lijst "–"); VB/SOV leefgebied; kust: VB open duinen Waddeneilanden |
| `fieldmarks` (Overzicht · Snel herkennen) | "Compacte kraaiachtige met grijze nek, licht oog bij volwassen vogels en een korte donkere snavel." | Klein en compact; zwart tot zwartgrijs met zwarte kap, lichtgrijs achterhoofd/nek/wangen; volwassen opvallend lichte iris; korte stevige donkere snavel, vrij lange staart; snellere vleugelslagen dan Zwarte Kraai en Roek, vaak in dichtere groepen; op afstand geheel zwart ogend | VB (kleur, iris, snavel, staart, vleugelslag, groepen), RSPB, BTO, MNHN; OIS (op afstand zwart) |
| `size.length` | 30–34 cm | **ca. 30–35 cm** | §1.1: VB 30–34, LPO 33–34, MNHN 30–31, OIS 34–39 → gem. 32–34,5. Elke combinatie van twee of meer uitgevers geeft hetzelfde |
| `size.wingspan` | 64–73 cm | **ca. 65–75 cm** | §1.1: VB 64–73, LPO 67–74 → 65,5–73,5. Met OIS (64–73) gelijk |
| `size.weight` | 136–265 g (geen bron) | **ca. 220–270 g** | §1.1: BTO volwassen 196–265 g (gem. 231,8 ± 21, n=764), LPO 220–270, MNHN 224–257, OIS 220–270 → 215–265,5 → stap 10. ODJ (220–270) als LPO-dubbel niet apart meegeteld. Volwassen vogels; jong BTO 151–259 (n=83) |
| `plumage.adult_m` + badge | "Zwarte kap; grijze nek en wang; wit-blauwe ogen; grijze onderzijde" | Zwarte kap en gezicht; achterhoofd, nek, wangen lichtgrijs met zilverige glans; verder zwart tot zwartgrijs, onderzijde grijszwart; iris zilverwit tot lichtgrijs; korte stevige zwarte snavel; geslachten gelijk, mannetjes gemiddeld zwaarder en langvleugeliger met overlap; wintergasten soms lichtere nek, Oost-Europese vaak witte halvemaanvlek. Badge "Man en vrouw lijken op elkaar" | RSPB (zilverige glans, grijze 'kap', geslachten gelijk), MNHN (asgrijs, iris wit, onderzijde grijszwart), VB, BTO (man 241,8 g/238 mm, vrouw 225,5 g/229,8 mm), LPO (iris lichtgrijs), ODJ; VOOUS_KAUW_1960, SOV, OIS (ondersoorten). "Grijze onderzijde" → "grijszwart" (MNHN) |
| `plumage.juv` | "Matter zwart; bruinachtige tint; donkere ogen" | Doffer en bruinig getint; grijs op nek zwakker en minder contrastrijk; iris donkerder dan bij volwassen, door bronnen beschreven als donker of blauw tot blauwgrijs; lastiger te herkennen, maar duidelijk kleiner dan Zwarte Kraai en Roek met korte snavel | RSPB (bruiner, donkerder ogen), MNHN (bruinig getint, iris blauwgrijs), BTO (blauw), OIS (doffer, blauwig), ODJ (iris donker, geheel donker; lastiger maar veel kleiner) |
| `plumage.jaarling` | leeg | **leeg** (O, B19-1) | geen bron voor iris of kleed in kj2 |
| `distribution` (Waar) | "Heel Nederland; steden, boerderijen, kliffen en bossen" | Heel Nederland, talrijkst in oudere stadswijken en kleinschalig boerenland; grote bossen gemeden; schaars in bossen met grote holten en open duinen Waddeneilanden; sinds ca. 1975 Zeeland en Flevoland; winter grote groepen op het platteland; Sovon-aantallen broed/winter/doortrek met periode. **"Kliffen" vervalt** (geen Nederlandse kliffen; RSPB noemt zeekliffen voor het VK) | SOV (verspreiding, uitbreiding, aantallen), VB (bossen, duinen, winter) |
| `guideReview` | ontbrak | bronnen, notitie §1.1, `dimensions` alle drie, `similarSexes` | bestaand veld |
| Leefwijze `period`, `eggs`, `incubation`, `fledging`, `broods` | apr–jun · 3–8, meestal 4 · 17–19 · 30–35 · 1 | **B**, ongewijzigd | VB (april tot in juni; 3–8, meestal 4; 17–19; 30–35; één nest), RSPB apr–jun; SOV 30–35, één legsel. Verschillen in profiel |
| Leefwijze `nest` | "In holtes: schoorstenen, boomholtes en nestkasten" | holten: boomholtes (ook oude Zwarte Spechtnesten), muurgaten, onder dakpannen, schoorstenen, grote nestkasten, soms konijnenholen; losse kolonies | VB; RSPB (grote nestkasten) |
| Leefwijze `diet` | "Insecten, zaden, afval en kruimels" | alleseter: insecten en wormen, zaden en graan, bessen en fruit, afval; soms eieren en kleine dieren; vooral op de grond | VB, RSPB, OIS |
| Leefwijze `behaviour` | "Sociale vogel die geregeld in groepen leeft. Broedt vaak nabij andere Kauwen." | zeer sociaal, zelden alleen, pikorde; levenslange paarband; winterslaapplaatsen soms met Roeken, groepsvluchten rond schemer; behendig, buitelende vluchten | VB (pikorde, paarband), RSPB (slaapplaatsen met Roeken, schemervluchten, buitelen), OIS (zelden alleen) |
| Leefwijze `migration` | "Standvogel; in de winter extra vogels uit het oosten" | NL-broedvogels vrijwel allemaal in NL; Scandinavische en Oost-Europese vogels trekken door of overwinteren, vooral vanaf oktober, doortrek vooral tweede helft oktober; voorjaarstrek vooral maart en eerste helft april; dagtrekker, vaak met Roeken; als trekvogel sterk afgenomen | SOV (eigen vogels, oktober, voorjaar), VB (Scandinavisch/Oost-Europees, vanaf oktober, dagtrekker met Roeken, afname) |
| Leefwijze `voice` (Zang en roep) + profiel | "Korte, scherpe contactroep, vaak weergegeven als 'ka'." | zeer gevarieerd; meest kenmerkend korte, harde, explosieve "ka!" of "tsjak"; kraast niet zoals Zwarte Kraai en Roek; groepen luidruchtig bij de slaapplaats | VB ("ka!", gevarieerd), RSPB ('tchack'), BTO (slaapplaats), OIS (kraast niet) |

### 2.1 Kennisprofiel sp025 (Herkenning · Meer kenmerken, Waar, Leefwijze)

| Onderdeel | Wijziging |
|---|---|
| `summary` | tekst gelijk; bron BTO toegevoegd |
| `keyMarks` | 3 bestaande met extra bronnen; nieuw: snellere vleugelslagen, dichtere groepen (VB, RSPB) |
| `critical` (vs sp022) | kenmerk, waar, deze soort, Zwarte Kraai en betrouwbaarheid ("ondersteunend") **gelijk**. `conditions` + "Op afstand oogt de Kauw geheel zwart" (OIS); `exceptions` aangescherpt (zwakker grijs, donkerdere iris); bronnen + MNHN, OIS |
| `similar` | gelijk (sp022) |
| `detail` | leeftijd (iris en kleed per leeftijd, bronverschil benoemd), geslacht (maten overlappen), nieuw kleed/ondersoorten (wintergasten) |
| `voice` | zie §2 |
| `basis.size` | bronwaarden per uitgever |
| `habitat` | + Sovon-verspreiding |
| `status` | aantal + winter; **trend gecorrigeerd**: was "afname sinds 1990 en in de laatste twaalf jaar"; Sovon-index: broedvogels significante afname vanaf 2007 en laatste 12 jaar (<5%/jr); niet-broedvogels vanaf 1980 geen verandering, laatste 12 jaar afname |
| `discrepancies` | 6 (lengte, gewicht, legsel, broedduur, iriskleur, trend) |
| `open` | + jaarling (kj2) zonder bron |

## 3. Bronverschillen (samengevat; volledig in profiel `discrepancies`)

| Onderwerp | Keuze |
|---|---|
| Lengte | VB 30–34, LPO 33–34, MNHN 30–31, OIS 34–39 → ca. 30–35 |
| Gewicht | BTO, LPO, MNHN, OIS → ca. 220–270 (volwassen); oud 136–265 zonder bron |
| Legsel | VB "3–8, meestal 4" behouden; Sovon meestal 4–7; BTO 4–5 (2–9) |
| Broedduur | VB 17–19 behouden; Sovon 16–19; BTO ca. 20 (16–23,5) |
| Iris volwassen | BTO zilvergeel, RSPB licht blauwgrijs, MNHN/OIS wit, LPO lichtgrijs → "zilverwit tot lichtgrijs" |
| Iris jong | BTO blauw, MNHN blauwgrijs, OIS blauwig, RSPB donkerder, ODJ donker → beide beschrijvingen genoemd; geen bron voor het verloop per maand (B19-1) |
| Trend | Sovon-index (afname vanaf 2007) tegen Sovon-tekst (al tientallen jaren vrijwel stabiel) en VB (vanaf 1990 geen significante verandering). Indexlabels getoond (B19-2) |
| Tegenlichtzin in `guideComparisons.js` | "In tegenlicht zijn de lichte iris en grijze nek van de Kauw moeilijk te zien": geen bron gevonden; niet gewijzigd (vergelijkingsdata buiten deze ronde), B19-4 |

## 4. Oog, grijze nek, bouw · Kauw ↔ Zwarte Kraai en Kauw ↔ Roek

Leeftijden: **volwassen** · **jong** (juveniel; kj2 zonder bron, B19-1).

| Kenmerk | Kijkhoek / omstandigheid | Volwassen Kauw | Jonge Kauw | Zwarte Kraai | Roek | Bronnen | Betrouwbaarheid |
|---|---|---|---|---|---|---|---|
| Grijs op achterhoofd, nek, wangen | zittend, zij- of achteraanzicht, dichtbij | lichtgrijs tegen zwarte kap | zwakker, bruinig, oogt donkerder | kop geheel zwart | kop zwart (volwassen kale snavelbasis) | MNHN (ontbreken van grijs bij Roek en Zwarte Kraai diagnostisch bij zittende vogels), VB, RSPB, BTO, ODJ, VOOUS | volwassen: sterk; in het profiel "ondersteunend" gebleven (vergelijkingsweergave ongewijzigd, zie B19-3). Jong: zwak |
| Iris | kop dichtbij, zijaanzicht, voldoende licht | zilverwit tot lichtgrijs, valt op | donkerder, blauw(grijs) of donker | donker | donker | VB, RSPB, BTO, MNHN, ODJ (Zwarte Kraai iris donker) | volwassen: ondersteunend tot sterk dichtbij; jong: onbetrouwbaar |
| Compacte bouw, korte snavel | alle kijkhoeken, alle leeftijden | klein, korte stevige snavel | idem; "veel kleiner" | groter, stevige langere snavel | groter, lange spitse snavel | VB, RSPB, MNHN, ODJ, OIS (formaatverschil duidelijk naast Zwarte Kraai) | ondersteunend; het sterkst met een vergelijkingsvogel |
| Vlucht | vliegend, groep | snellere vleugelslagen, dichtere groepen, kleinere spanwijdte, buitelt | idem | trager, groter | trager, groter; trekt vaak samen met Kauwen | VB, RSPB, MNHN (formaat, spanwijdte en roep scheiden in vlucht) | ondersteunend |
| Roep | gemengde groep | korte "ka!"/"tsjak", kraast niet | idem | krassen | kraah (B18) | VB, RSPB, OIS, MNHN | ondersteunend, nuttig in gemengde groepen |

**Samenhang.** Bij een volwassen vogel volstaan grijs op de kop en de lichte iris samen bij goed zicht. Bij een jonge vogel vallen beide grotendeels weg; dan dragen formaat, korte snavel, vleugelslag en roep het onderscheid.

**Afstand en licht.** Op afstand oogt de Kauw geheel zwart (OIS); dan blijven bouw, vleugelslag en roep over. Het profiel noemt "goed zicht op de kop en voldoende licht" als voorwaarde. Voor tegenlicht specifiek is geen bron gevonden (B19-4).

**Bestaande vergelijkingen** (beide richtingen, 320/390, vóór = na):
- sp025 → sp022 (eerste suggestie "Vergelijk met Zwarte Kraai") en sp022 → sp025 (via "Wijzig soort"): rollen Portret/Mannetje/Vrouwtje/In vlucht met de tekstrijen uit `guideComparisons.js` ("in rust" en "in vlucht"); fotoparen waar aanwezig. Inhoudelijk juist; tegenlichtzin zonder bron (B19-4).
- sp025 ↔ sp024 (via "Wijzig soort"): geen vergelijkingsblok, 0 rijen. Nieuw blok alleen als voorstel: `b19/VOORSTEL_VERGELIJKING_KAUW_ROEK.md` (B19-3).
- Suggesties ongewijzigd: sp025 → Zwarte Kraai; sp022 → Roek, Kauw, Raaf; sp024 → Zwarte Kraai.

## 5. Kaart (B01-8)

Zelfde filters en peildata als B16–B18: dataset `4fa7b334-…`, NL, 2020–2025, `hasGeospatialIssue=false`; jaarlaag 08-11-2026, maandlaag 03-12-2026, GBIF-herhaling 15-12-2026. GBIF-sleutel 6100954 (ACCEPTED).

| Controle | Uitkomst |
|---|---|
| Maandtotalen | **12/12 binnen de band** (jan 4.350 [4.313–4.370] · feb 4.035 [4.020–4.062] · mrt 5.153 [5.125–5.179] · apr 6.428 [6.406–6.442] · mei 7.049 [7.029–7.065] · jun 4.018 [3.995–4.046] · jul 2.950 [2.923–2.980] · aug 2.779 [2.750–2.807] · sep 3.908 [3.876–3.930] · okt 4.593 [4.575–4.623] · nov 3.341 [3.309–3.384] · dec 3.634 [3.594–3.672]) |
| Jaarlaag | 90 vakken, 52.235; GBIF 52.238 (= maandsom), verschil 3 |
| Vakcontrole (apart) | 1037: jaar 7.894 · live 7.505 (−389). 1100: 3.968 · 4.023 (+55). 1168: 3.236 · 3.910 (+674). 1102: 2.658 · 2.539 (−119). Maandlaag per vak = jaarlaag |
| B01-8 | Grootste vakafwijking tot nu toe (1168 +674, 1037 −389) terwijl totalen sluiten; zelfde patroon als sp021–sp024 (vaktoewijzing). Geen kaartdata of -logica gewijzigd |

Bewijs: `b19/kaartcontrole_gbif_maanden.json`.

## 6. Schermbewijs (lokaal Chromium, 320 en 390)

Route: Soorten → zoeken "Kauw" → lijstrij sp025 → Overzicht / Herkenning (alle kaarten, "Meer kenmerken" en "Zang en roep" open) / Leefwijze / Waar (Leefgebied open). Vóór = `af2ccef` (worktree), na = kandidaat. Script `b19/script/capture.py`.

| Scherm | Na (320 en 390) |
|---|---|
| Overzicht | nieuwe "Snel herkennen"; tegels Lengte ca. 30–35 cm · Spanwijdte ca. 65–75 cm · Gewicht ca. 220–270 g · Broedperiode apr – jun |
| Herkenning | Volwassen (+ badge), Juveniel nieuw; Meer kenmerken met nieuwe kenmerken, voorwaarden, leeftijd, geslacht, ondersoorten; Zang en roep nieuw |
| Leefwijze | nest, voedsel, gedrag, trek nieuw; legsel, broedduur, jongen, broedsels gelijk |
| Waar | nieuwe verspreiding; profielstatus en trend nieuw; filters gelijk |
| Overloop / fouten | geen documentoverloop; 0 paginafouten |

Vergelijkingen sp025↔sp022 en sp025↔sp024 in beide richtingen: vastgelegde gegevens vóór = na; schermen pixelgelijk behalve sp024 → sp025 op 320 px (53 px, max 2/255, antialiasing). Bestanden: `b19/{voor,na}/`. Toestel en preview: **NOT TESTED**.

## 7. Controles

| Controle | Uitkomst |
|---|---|
| 597-vergelijking t.o.v. `af2ccef` (`b19/diff597.json`) | 597 = 597. Soortrecords: alleen sp025 (`fieldmarks`, `size`, `plumage.adult_m`, `plumage.juv`, `distribution`, `guideReview`). Leefwijze: alleen sp025. Kennisprofielen: alleen sp025. Vergelijkingsdata, suggesties (0/597) en kaart gelijk |
| Generatoren | `build_life.py`: alleen sp025. `build_knowledge.py --check`: 108 profielen, 521 bronnen (515 + 6), gelijk aan de bron |
| Node `tests/*.mjs` | 76/76 PASS |
| Browser | **14/14 PASS bij de eerste run**, geen herhalingen: `kennisbaseline_browser`, `soortaudit_browser` (101), `species_data`, `species_detail`, `shared_species_detail`, `species_catalog_baseline`, `guide_search_update`, `lookalike_r11_browser`, `f3_rev2_r01_browser`, `species_redesign`, `season_filter`, `aviandra_month_map`, `fot_wee_ux`, `guide_3d_comparison` |
| Testartefacten | gegenereerde `tests/screenshots/species_*` en `docs/fotokwaliteit/soortaudit/browser.json` teruggezet; `tests/screenshots/lookalike_r11/` verwijderd |
| CI | zie PR-checks op de eind-SHA |

## 8. Open punten B19

| ID | Punt | Eerstvolgende controle |
|---|---|---|
| B19-1 | Jaarling (kj2): geen bron voor iris en kleed; verloop van de jonge iris (donker → blauwgrijs) niet per maand bekend | ringersliteratuur (Svensson, Blasco-Zumeta) |
| B19-2 | Trend: Sovon-index tegen Sovon-tekst en VB | Sovon-toelichting |
| B19-3 | Vergelijkingsblok Kauw ↔ Roek en sterkere betrouwbaarheid "grijs op de kop" (MNHN: diagnostisch zittend) alleen als voorstel | eigenaarbesluit |
| B19-4 | Tegenlichtzin in `guideComparisons.js` zonder bron | bron of tekstbesluit |
| B19-5 | Oiseaux.net alleen als samenvatting; ANWB NOT TESTED; LPO Choucas-deel via zoekindex | volledige lezing |
| B19-6 | Kaart: vakken 1168 (+674) en 1037 (−389) | onder B01-8 |
| B19-7 | Ondersoorten (Noordse/Russische Kauw) alleen als tekst; geen eigen herkenningskaart | eigenaarbesluit |

Teller: technisch getoetst **25** · eigenaar geaccepteerd 24 · 0 volledig geverifieerd. Volgende ID: sp026 Gaai.
