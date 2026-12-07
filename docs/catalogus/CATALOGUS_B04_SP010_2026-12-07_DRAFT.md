# Cataloguscontrole 597 · batch B04 · sp010 (Rode Wouw)

| | |
|---|---|
| Spoor | Cataloguscontrole 597 (eigenaaropdracht 07-12-2026 18:28). Los van F3 en F3-REV2. |
| Basis | `ce8d0a7e7f837e547099403090fea6746ec56d8b` (B03-R1 geaccepteerd op `dca9065` + B03-5 afgerond) |
| Branch | `claude/aviandra-catalogus-b01-20261207` · PR #490 (concept) · writerclaim Claude actief |
| Eigenaarbesluiten | ANWB NOT TESTED; KB-01 (geen kennisprofiel zonder gidsfoto, besluit 10-11-2026); B01-8 en B02-5 open |
| Beoordelaar | Claude (Opus 5.5) — eigen beoordeling, geen onafhankelijke review |
| Status | **CONCEPT · WACHT OP AKKOORD** · 0 volledig geverifieerd · release HOLD |

Sp010 heeft geen gidsfoto en daarom geen kennisprofiel (KB-01). Herkenning, kleed, maten, leefgebied en verspreiding staan in `species.js`; leefwijze in `species_life.json`; de vergelijking met Zwarte Wouw als drie tekstparen in `guideComparisons.js` (bestaand patroon `reciprocalText` + `textOnly`).

## 1. Bronnen (07-12-2026)

| Sleutel (dossier) | Bron | Gebruikt voor |
|---|---|---|
| VB_ROWOUW | [Vogelbescherming — Rode wouw](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/rode-wouw) | silhouet, maten, leefgebied, voedsel, broeden, trek, aantallen, bescherming, gelijkende soorten |
| VB_ZWWOUW | [Vogelbescherming — Zwarte wouw](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/zwarte-wouw) (bewaarde kopie 07-12-2026) | staart, kleur, vergelijking |
| BZ_ROWOUW | [Blasco-Zumeta — Red Kite](https://www.blascozumeta.com/specie_files/02390_ENG_Milvus_milvus_aranzadi.pdf) | geslacht, leeftijd (borstveren, dekveertoppen, staart, iris, snavelbasis), rui |
| BZ_ZWWOUW | [Blasco-Zumeta — Black Kite](https://www.blascozumeta.com/specie_files/02380_ENG_Milvus_migrans_aranzadi.pdf) | iris per leeftijd, staart zonder roestrood, kop volwassen |
| BG_KITES | [BirdGuides — Red and Black Kites photo ID (D. Forsman, Birdwatch april 2019)](https://birdguides.com/articles/red-and-black-kites-photo-id-guide) (bewaarde kopie, datum onbekend) | vergelijking per leeftijd en kijkhoek, zit |
| ON_ROWOUW | [Oiseaux.net — Red Kite](https://www.oiseaux.net/birds/red.kite.html) | maten, gewicht |
| BTO_ROWOUW | [BTO BirdFacts — Red Kite](https://www.bto.org/understanding-birds/birdfacts/red-kite) (bewaarde kopie 07-12-2026) | legsel 2 (1–3), broedduur 31–32, uitvliegen 50–60 dagen, gewicht ~1,1 kg |
| CBS_TREND | [CBS StatLine 84563NED](https://www.cbs.nl/nl-nl/cijfers/detail/84563NED) (bijgewerkt 21-08-2024) | trend: sterke toename lange en korte termijn (context; niet in de app verwerkt) |
| GBIF | soort 5229168 (ACCEPTED); maand- en coördinatenqueries | kaartcontrole |

**BLOCKED:** Sovon [2390](https://stats.sovon.nl/stats/soort/2390) gaf drie keer een serverfout; bron geparkeerd. Sovon-trend, Rode Lijst-categorie en Sovon-broedbiologie: NOT TESTED.
**ANWB Vogelgids van Europa: NOT TESTED.** Ontbrekende passage: Rode Wouw (leeftijden, vlucht, verschil met Zwarte Wouw, Bruine en Blauwe Kiekendief).

## 2. Uitkomst sp010 · Rode Wouw · *Milvus milvus*

| Groep | Uitkomst en bronpassage |
|---|---|
| Identiteit | VERIFIED (GBIF 5229168 ACCEPTED). |
| Veldkenmerken | **Herschreven.** VB: "Slanke, sierlijke roofvogel met lange, geknikte vleugels en lange, diep gevorkte staart". BG: wit handpenvenster en bijna witte kop. |
| Maten | **Gecorrigeerd.** Lengte ca. 60–70 cm (VB 60–72, ON 60–70); spanwijdte ca. 145–170 cm (VB 143–171, ON 145–170; was 175–195 zonder bron); gewicht ca. 800–1600 g (ON beschrijving; ON-lijst 1071,8–1300 g, BTO gemiddeld 1,1 kg) — B04-5. |
| Volwassen kleed | **Aangevuld.** BZ: borstveren "intense rufous with a broad dark shaft streak", staart roodachtig meestal zonder banden, gele snavelbasis, lichtgele iris. BG: bijna witte kop, dekveren met zwarte centra. 'Grijs hoofd' vervangen. |
| Geslacht | BZ: "Plumage of both sexes alike"; mannetjes gemiddeld kleiner, te veel overlap om op grootte te sexen. Geen geslachtslabel. |
| Leeftijd | **Aangevuld.** BZ: borstveren "mainly whitish with a narrow dark shaft streak", lichte toppen aan grote en handpendekveren, bruinige staart met vage band voor de punt, donkere snavelbasis, iris bruin–bruingrijs; tweede/derde kalenderjaar alleen herkenbaar aan achtergebleven, verbleekte en puntiger jeugdpennen. BG: jong "less extreme in silhouette", "shallower fork", zeer lichte onderstaart, maar "still appears longer winged and longer tailed than any Black Kite". |
| Rui | BZ: volwassen volledige rui april–oktober; jongen lichaamsveren soms vanaf oktober, slag- en staartpennen vanaf maart–april van het tweede jaar. (Alleen dossier.) |
| Leefgebied | **Gecorrigeerd.** VB: halfopen, bosrijke gebieden, liefst met extensief beweid landbouwgebied of heide. Regio's `rivierengebied` → `heide` (B04-6). |
| Verspreiding | **Gecorrigeerd.** Ongebronde gebiedsnamen (Veluwe, Achterhoek, Gelderse Vallei) vervangen door VB-leefgebied en doortrek (zuidoostelijke helft; mrt–mei, sep–nov). |
| Leefwijze | Legsel 'meestal 2 (1–3)' (VB, BTO); uitvliegen 50–60 dagen (VB, BTO; was 48–60), daarna 2–3 weken tot zelfstandig; voedsel en trek naar VB; roep "schril en hoog, bijna meeuwachtig" (VB). Broedduur 31–32 dagen ongewijzigd (VB, BTO). |
| Aantallen | VB: 59 broedparen (2025); overwinteraars 1–5; doortrek 1–100. Niet in de app (geen profiel). |
| Status | Uit `vogellijst-nederland.json` (niet handmatig gewijzigd). Maanden 'mrt-okt' tegen GBIF-meldingen nov–feb (30, 13, 9, 52) en VB 1–5 overwinteraars → B04-4. |
| Kaart | Maandtotalen 12/12 binnen de bandbreedte; steekproef van vier vakken: maandlaag 3/4 binnen de coördinatentelling, jaarrond 0/4, som 144 tegen 154 (B01-8). |

## 3. Vergelijking Rode Wouw – Zwarte Wouw (drie tekstparen, beide richtingen)

| Paar | Rijen Rode Wouw / Zwarte Wouw | Bron |
|---|---|---|
| Volwassen van onderen | Staart lang en diep gevorkt / korter, ondiep, gespreid bijna recht · Ondervleugel scherp wit venster / geen sterk contrast · Kop bijna wit, lichte iris / grijs bij oudere vogels, lichte iris | VB_ROWOUW, VB_ZWWOUW, BG_KITES |
| Volwassen van boven en in zit | Dekveren met zwarte centra / vrij egaal · staart kaneelrood / zonder roestrood · in zit staart ver voorbij vleugelpunten / vrijwel gelijk | BG_KITES, BZ_ROWOUW, BZ_ZWWOUW |
| Jong | Vorm: kortere staart, ondiepere vork, toch langer dan Zwarte Wouw, in zit staart voorbij de vleugels / kort, ondiep, punten gelijk · Onderzijde bleke lengtestrepen, zeer lichte onderstaart / overal lichte vlekjes, grijzig grof gebandeerd venster · Kop en oog: iris bruin–bruingrijs / roomkleurige kop, donker oogmasker, altijd donker oog | BG_KITES, BZ_ROWOUW, BZ_ZWWOUW |

Overlap: bij jonge Rode Wouw is de staartvork ondieper en een gespreide staart van Zwarte Wouw kan recht lijken; de staart alleen is dan onvoldoende (tip in paar 1 en 3). Uitgelezen Rode Wouw→Zwarte Wouw en Zwarte Wouw→Rode Wouw: alle drie paren met negen rijen zichtbaar, 0 paginafouten.

**Suggestieverandering ter beoordeling (B04-7):** Rode Wouw kreeg eerst geen vergelijkingssuggestie, nu Zwarte Wouw; Zwarte Wouw eerst geen, nu Rode Wouw. Overige 595 suggestielijsten gelijk.

## 4. Soortdossier voor eigen foto's en 3D

**sp010 Rode Wouw** — ca. 60–70 cm, spanwijdte ca. 145–170 cm; lange, smalle, geknikte vleugels; lange, diep gevorkte staart die vaak gekanteld wordt (VB).
- E · volwassen van onderen in vlucht: wit handpenvenster tot de achterrand, zwarte vleugelpunten, roestbruin lichaam met donkere schachtstrepen, bijna witte kop; paar met Zwarte Wouw in dezelfde hoek (BG_KITES, BZ_ROWOUW).
- E · volwassen van boven: dekveren met zwarte centra, kaneelrode staart (BG_KITES).
- E · zittend: staart ver voorbij de vleugelpunten (BG_KITES).
- E · juveniel van onderen: bleke borst met smalle schachtstrepen, zeer lichte onderstaart, kortere staart met ondiepere vork; paar met jonge Zwarte Wouw (BZ_ROWOUW, BG_KITES).
- B · iris per leeftijd (bruin → lichtgeel) en lichte toppen aan de dekveren van dichtbij (BZ_ROWOUW).
- O · staart gekanteld tijdens het sturen. Geen man/vrouw-variant: het kleed is gelijk.

## 5. Open punten B04

| ID | Punt | Kleinste vervolgactie |
|---|---|---|
| B04-1 | ANWB-passage Rode Wouw NOT TESTED | Rechtmatig exemplaar |
| B04-2 | Sovon 2390 BLOCKED (serverfout ×3): trend, Rode Lijst, broedbiologie Sovon NOT TESTED | Later opnieuw lezen |
| B04-3 | Geen kennisprofiel: KB-01 vraagt eerst een gidsfoto | Eigenaar: gidsfoto of besluit |
| B04-4 | Vogellijst: maanden 'mrt-okt' terwijl GBIF ook nov–feb meldingen toont en VB 1–5 overwinteraars noemt | Lijstcontrole (`apply_status.py`), apart besluit |
| B04-5 | Gewicht: één bereik (Oiseaux.net beschrijving), intern afwijkend van de eigen lijst; BTO alleen gemiddelde | Tweede bron met bereik |
| B04-6 | Regio `rivierengebied` vervangen door `heide` (VB-leefgebied) | Eigenaar: bevestigen |
| B04-7 | Nieuwe eerste suggestie Rode Wouw ↔ Zwarte Wouw | Eigenaar: beoordelen |
| B04-8 | sp173 Bruine Kiekendief: vergelijking met Rode Wouw staat als 'Door de bron genoemd' | Bij sp173 |
| B04-9 | Kaart: steekproef wijkt af van het B01–B03-patroon (som 144 tegen 154) | Onder B01-8 |
| B04-10 | Blasco-Zumeta Black Kite noemt 59–66 cm, gelijk aan Red Kite: mogelijk sjabloonfout; niet gebruikt | Bij sp011 |
| B01-8 / B02-5 / B01-10 | Kaartvakherbouw · naam Havik · `APP_VERSION` | Aparte besluiten |

## 6. Controles (lokaal, vóór push)

| Controle | Uitkomst |
|---|---|
| Node-tests `tests/*.mjs` | 76/76 |
| KV-01..14 en `build_knowledge.py --check` | geslaagd (kennisbasis ongewijzigd door B04) |
| `test_species_data` (I1–I5), `test_species_detail` (H2–H4) | geslaagd |
| Browser: F3-REV2-R01, kennisbaseline (KBB-01..08), soortaudit (101), 3D-vergelijking | geslaagd |
| Render 597 | alleen sp010 gewijzigd (soortkaart en leefwijze); suggesties alleen sp010 en sp011 (B04-7) |
| Vergelijkingsvenster | Rode Wouw↔Zwarte Wouw beide richtingen: drie paren, negen rijen zichtbaar, 0 paginafouten |

## 7. Gewijzigde bestanden

| Bestand | Wijziging |
|---|---|
| `src/data/species.js` | sp010: regio's, veldkenmerken, maten, kleed volwassen en jong, verspreiding |
| `tools/species/species_life.json` → `speciesLife.js` | sp010: nest, legsel, uitvliegen, voedsel, trek, roep |
| `src/features/species/guideComparisons.js` | drie nieuwe tekstparen Rode Wouw–Zwarte Wouw (bestaand datapatroon) |
| `docs/catalogus/b04/kaartcontrole_gbif_maanden.json` | kaartbewijs |

Einde dossier · B04 · sp010
