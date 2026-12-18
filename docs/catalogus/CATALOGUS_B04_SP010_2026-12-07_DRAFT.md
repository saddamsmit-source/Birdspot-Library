# Cataloguscontrole 597 · batch B04 · sp010 (Rode Wouw)

| | |
|---|---|
| Spoor | Cataloguscontrole 597 (eigenaaropdracht 07-12-2026 18:28). Los van F3 en F3-REV2. |
| Basis | `ce8d0a7e7f837e547099403090fea6746ec56d8b` (B03-R1 geaccepteerd op `dca9065` + B03-5 afgerond) |
| Branch | `claude/aviandra-catalogus-b01-20261207` · PR #490 (concept) · writerclaim Claude actief |
| Eigenaarbesluiten | ANWB NOT TESTED; KB-01 (geen kennisprofiel zonder gidsfoto, besluit 10-11-2026); B01-8 en B02-5 open |
| Beoordelaar | Claude (Opus 5.5) — eigen beoordeling, geen onafhankelijke review |
| Status | **GEACCEPTEERD ALS WERKCHECKPOINT** door de eigenaar (08-12-2026, opdracht B05) op `f259f18663c33fda012e9118cbf36c3fb9f33301` · CI 64/64 (incl. r2b) · 10/597 behandeld en geaccepteerd · 0 volledig geverifieerd · release HOLD |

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

## 4. Soortdossier voor eigen foto's en 3D (bijgewerkt in R1)

**sp010 Rode Wouw** — ca. 60–70 cm, spanwijdte ca. 145–170 cm, gewicht ca. 840–1400 g; lange, smalle, geknikte vleugels; lange, diep gevorkte staart die vaak gekanteld wordt (VB). Geen man/vrouw-variant: het kleed is gelijk en de maten overlappen.

| Kleed · kijkhoek | Moet zichtbaar zijn | Bron |
|---|---|---|
| Volwassen · van onderen in vlucht | wit handpenvenster tot de achterrand, scherp afgezet tegen donkere armpennen; zwarte vleugelpunten; roestbruin lichaam met donkere schachtstrepen; bijna witte kop; lange, diep gevorkte staart | BG_KITES, BZ_ROWOUW |
| Volwassen · van boven | dekveren met zwarte centra; heldere kaneelrode staart | BG_KITES |
| Volwassen · zittend | staart ver voorbij de vleugelpunten; lichtgele iris; gele snavelbasis | BG_KITES, BZ_ROWOUW |
| Jong (eerste jaar) · van onderen in vlucht | wit, scherp begrensd handpenvenster; bleke borst met smalle donkere lengtestreepjes; zeer lichte onderstaart; kortere staart met ondiepere vork, toch langer gevleugeld en gestaart dan Zwarte Wouw | BG_KITES, BZ_ROWOUW |
| Jong (eerste jaar) · zittend, dichtbij | staart voorbij de vleugelpunten; iris bruin tot bruingrijs; donkere snavelbasis; lichte toppen aan grote en handpendekveren (dunne lichte lijn) | BG_KITES, BZ_ROWOUW |
| Jong · voorjaar | versleten, verbleekte bovenvleugeldekveren en dof gekleurde staart | BG_KITES |

Paar met **Zwarte Wouw** in dezelfde leeftijd en kijkhoek: jong van onderen tegen een grijzig, grof gebandeerd handpenvenster, overal lichte vlekjes en een roomkleurige kop met donker oogmasker (vers jeugdkleed, slijt in de eerste winter); in zit staart- en vleugelpunten vrijwel gelijk en oog donkerbruin (BG_KITES, BZ_ZWWOUW). Matenbron Zwarte Wouw blijft open (B04-10, B05).

## 5. Open punten B04

| ID | Punt | Kleinste vervolgactie |
|---|---|---|
| B04-1 | ANWB-passage Rode Wouw NOT TESTED | Rechtmatig exemplaar |
| B04-2 | **Gesloten in R1:** Sovon 2390 gelezen op 08-12-2026 (§8.1) | — |
| B04-3 | Geen kennisprofiel: KB-01 vraagt eerst een gidsfoto | Eigenaar: gidsfoto of besluit |
| B04-4 | **Besluit 08-12-2026:** centrale lijst houdt voorlopig mrt–okt; de soorttekst noemt trek tot november en schaarse winteraanwezigheid. Bredere lijstcontrole blijft open | Lijstcontrole (apart) |
| B04-5 | **Gesloten in R1:** gewicht ca. 840–1400 g volgens LIFE EUROKITE (§8.4) | — |
| B04-6 | **Besluit 08-12-2026:** Heide akkoord naast Bos en Agrarisch | — gesloten |
| B04-7 | Nieuwe eerste suggestie Rode Wouw ↔ Zwarte Wouw | Eigenaar: beoordelen |
| B04-8 | sp173 Bruine Kiekendief: vergelijking met Rode Wouw staat als 'Door de bron genoemd' | Bij sp173 |
| B04-9 | Kaart: steekproef wijkt af van het B01–B03-patroon (som 144 tegen 154) | Onder B01-8 |
| B04-10 | Blasco-Zumeta Black Kite noemt 59–66 cm, gelijk aan Red Kite | **Opgepakt in B05** (zie B05-dossier) |
| B04-11 | **Besluit 08-12-2026:** VB + BTO akkoord als bronbasis voor de broedwaarden. Sovon (2–3 eieren, 31–38 dagen, 45–50 dagen) vastgelegd als bronverschil; de geraadpleegde passages verklaren het verschil in meetwijze niet | — gesloten |
| B04-12 | **Besluit 08-12-2026:** ontbrekende context in de bovenste vergelijkingstabel meenemen in B05 | **Opgepakt in B05** |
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

## 8. B04-R1 · 08-12-2026 (eigenaaropdracht B04-R1)

Uitgevoerd op `0b04972` (laatst gecontroleerde kop; remote gelijk, PR #490 concept, writerclaim Claude). Raadpleegdatum alle bronnen hieronder: **08-12-2026**.

### 8.1 Sovon 2390 (B04-2)

[Sovon — Rode Wouw](https://stats.sovon.nl/stats/soort/2390/?language=dutch), geraadpleegd 08-12-2026. Pagina zonder bijwerkdatum.

| Onderwerp | Sovon-passage |
|---|---|
| Broedpopulatie | "59 (2025)" |
| Trend vanaf 1980 | "significante toename, >5% per jaar (++, minimaal verdubbeling in 15 jaar)" |
| Trend laatste 12 jaar | idem: "significante toename, >5% per jaar" |
| Winter | geschat maximum "1-5 (2012/13-2014/15)"; "Overwinterende vogels, een schaars fenomeen, bestrijken een groot gebied." Geen wintertrend op de pagina |
| Doortrek | geschat maximum "1-100 (2007/08–2011/12)" |
| Trek | "In het voorjaar trekken volwassen vogels vooral in maart […] mei"; "De najaarstrek piekt in oktober." |
| Broedbiologie | "Eén broedsel per jaar, meestal 2-3 eieren, broedduur 31-38 dagen, nestjongenperiode 45-50 dagen." Eileg "van eind maart tot begin mei, vooral april." |
| Rode Lijst | veld aanwezig, waarde "-" → **geen Rode Lijst-aanduiding overgenomen** (`redList` blijft leeg) |

### 8.2 Voorkomen en trek

`distribution` herschreven: halfopen landschap met bos en open terrein (VB: "Halfopen, laag gelegen of heuvelachtige bosrijke gebieden … liefst een combinatie met landbouwgebieden met extensieve beweiding met vee, of met heide"; in de winter ook meer open gebied); broedpopulatie 59 paar in 2025 met significante toename sinds 1980 en over de laatste twaalf jaar (Sovon); voorjaarstrek vooral maart–mei en dan ook in de noordwestelijke helft (VB: "In het voorjaar iets talrijker en dan ook in de noordwestelijke helft te zien, vooral van maart tot en met mei"; Sovon maart–mei); najaarstrek vooral door de zuidoostelijke helft, september–november (VB) met een piek in oktober (Sovon); overwintering schaars (Sovon, VB 1–5).

Leefwijze `migration` gelijk getrokken: "Trekt over breed front naar zuidwest" (VB) plus dezelfde voor- en najaarstrek. De oude zin over Zweedse en Oost-/Midden-Europese vogels had geen gelezen bron en is vervallen. Verschil met de lijstmaanden mrt–okt: B04-4.

### 8.3 Broedbiologie (B04-11)

| Veld | App (VB + BTO) | VB | BTO | Sovon |
|---|---|---|---|---|
| Legsel | meestal 2 (1–3) | "meestal twee eieren" | "2 eggs", range "1-3" | "meestal 2-3 eieren" |
| Broedduur | **31–32 dagen per ei** | "31-32 dagen per ei, begint na leg van eerste ei" | "31-32 days" | "31-38 dagen" |
| Uitvliegen | **50–60 dagen** | "Jongen vliegen uit na 50-60 dagen" | "50-60 days" | nestjongenperiode "45-50 dagen" |
| Zelfstandig | **pas 2–3 weken na het uitvliegen** (aparte zin) | "zijn pas zelfstandig na twee tot drie weken" | — | — |

Keuze: VB en BTO vormen samen één samenhangende basis (zelfde waarden, VB definieert broedduur per ei en geeft de zelfstandigheid). De afwijkende Sovon-waarden zijn vastgelegd als bronverschil. De geraadpleegde passages verklaren het verschil in meetwijze niet (eigenaarbesluit 08-12-2026); een eerdere aanname over meetwijze is daarom geschrapt.

### 8.4 Maten en gewicht (B04-5)

- Spanwijdte blijft **ca. 145–170 cm** (VB 143–171, Oiseaux.net 145–170; LIFE EUROKITE 145–165 valt erbinnen).
- Gewicht **ca. 840–1400 g** volgens [LIFE EUROKITE, Rotmilanbuch p. 202](https://www.life-eurokite.eu/files/LIFE_EUROKITE_content/Rotmilanbuch/Rotmilanbuch_Seiten_175-205.pdf#page=27): "The females are in general larger and heavier (920 to 1,400 g) than the males (840 to 1,200 g)." Gekozen omdat het een gemeten bereik per geslacht uit een soortmonografie is; Oiseaux.net (800–1600 g in de beschrijving, 1071,8–1300 g in de eigen lijst) is breder en intern niet consistent; BTO geeft alleen een gemiddelde (1,1 kg). Het app-bereik is de omhullende van beide geslachten.
- Kleedtekst: vrouwtjes gemiddeld groter en zwaarder, maar maten en gewicht overlappen en zijn in het veld niet bruikbaar voor geslachtsbepaling (LIFE EUROKITE; BZ_ROWOUW: "much overlap makes size an useless characteristic to sex individual specimens").

### 8.5 Leefgebied en heide (B04-6)

Heide staat in de tekst als onderdeel van het halfopen landschap met bos en open terrein, niet als zelfstandig leefgebied. De tag `heide` blijft staan; de eigenaar beslist over de vindbaarheid (B04-6).

### 8.6 Determinatie Rode Wouw ↔ Zwarte Wouw

Drie tekstparen behouden, elk drie rijen; nu met expliciet kleed en kijkhoek als tablabel (bestaand dataveld `tabLabel`):

| Paar (tablabel) | Rijen |
|---|---|
| Volwassen · van onderen in vlucht | ongewijzigd: Staart · Ondervleugel · Kop |
| Volwassen · van boven en in zit | ongewijzigd: Bovenvleugel · Staart van boven · In zit |
| Jong (eerste jaar) · van onderen en in zit | **Handpenvenster (van onderen):** wit en scherp begrensd / grijzer en grof gebandeerd · **Borst en kop (van onderen):** bleke borst met smalle donkere lengtestreepjes / in vers jeugdkleed overal lichte vlekjes, roomkleurige kop met donker oogmasker · **In zit (dichtbij):** staart voorbij de vleugelpunten, iris bruin tot bruingrijs / staart- en vleugelpunten vrijwel gelijk, oog donkerbruin |

Bronpassages jong: Forsman (BG_KITES) — Rode Wouw-venster "bright white", tot de achterrand en scherp afgezet; jonge Zwarte Wouw "the greyish and coarsely barred primary window", "light spots all over in fresh plumage", "creamy head with a dark eye-mask, but all these features will wear off during the first winter", "On perched juveniles the tail-tips and wing-tips are almost level", "Young Black Kites always have dark eyes"; jonge Rode Wouw "the underbody streaking is pale", "the tail projects beyond the wings", "first-year Red Kite still appears longer winged and longer tailed than any Black Kite". BZ_ROWOUW jong: "breast feathers mainly whitish with a narrow dark shaft streak", "brown or brownish-grey iris". BZ_ZWWOUW jong: "dark brown iris".

Oogkleur staat in de zitrij (dichtbij), niet in de vluchtrijen; staartvork en vleugelverhoudingen staan in de soortregels en de tip, omdat ze bij jongen alleen in combinatie werken.

Browsercontrole (390 px, `docs/catalogus/b04/vergelijking_r1_browser.json`, beelden `sp010-` en `sp011-verschillen-390.png`): Rode Wouw → eerste suggestie *Vergelijk met Zwarte Wouw*; Zwarte Wouw → *Vergelijk met Rode Wouw*. Onder *Meer gecontroleerde kenmerken* in beide richtingen drie tabellen met de juiste tablabels en negen rijen, kolommen in de juiste volgorde; 0 paginafouten. Beperking van het scherm: B04-12.

### 8.7 Controles R1 (lokaal)

| Controle | Uitkomst |
|---|---|
| Node `tests/*.mjs` | 76/76 |
| `build_life.py` → `speciesLife.js`; `build_knowledge.py --check` | gelijk aan de bron; kennisbasis ongewijzigd (108 profielen) |
| `test_species_data`, `test_species_detail`, `test_species_redesign` | geslaagd |
| `test_f3_rev2_r01_browser` (beschermde F3-tekst), `test_kennisbaseline_browser`, `test_soortaudit_browser`, `test_guide_3d_comparison`, `test_lookalike_r11_browser` | geslaagd |
| `test_lookalike_r10_browser`, `test_lookalike_r12_browser` | falen ook op de ongewijzigde kop `0b04972` (bestaand, niet in CI) |

### 8.8 Gewijzigde bestanden R1

| Bestand | Wijziging |
|---|---|
| `src/data/species.js` | sp010: gewicht, kleed volwassen (geslacht), kleed jong, verspreiding |
| `tools/species/species_life.json` → `src/data/speciesLife.js` | sp010: broedduur per ei, uitvliegen + zelfstandig, trek |
| `src/features/species/guideComparisons.js` | drie wouwparen: labels en `tabLabel`, jong paar herschreven |
| `docs/catalogus/b04/` | browserbewijs vergelijking |

Ongewijzigd: ontwerp, appfuncties, suggestielogica, kaartlagen en -logica, generatoren, tests, media, `APP_VERSION`, sp011-soortkaart (B05), statusvelden.

## 9. Eigenaarakkoord · 08-12-2026

De eigenaar accepteert B04-R1 als werkcheckpoint op `f259f18663c33fda012e9118cbf36c3fb9f33301` (CI 64/64 geslaagd, inclusief r2b). Stand: **10/597 behandeld, 10 geaccepteerd als werkcheckpoint, 0 volledig geverifieerd.** Release HOLD.

| Punt | Besluit |
|---|---|
| B04-4 | Centrale lijst houdt voorlopig mrt–okt; soorttekst noemt trek tot november en schaarse winteraanwezigheid; bredere lijstcontrole blijft open |
| B04-6 | Heide akkoord naast Bos en Agrarisch |
| B04-11 | VB en BTO akkoord als bronbasis voor de huidige broedwaarden; Sovon-waarden vastgelegd als bronverschil; de passages verklaren de meetwijze niet |
| B04-12 | Ontbrekende context in de bovenste vergelijkingstabel meenemen in B05 |

Einde dossier · B04 · sp010
