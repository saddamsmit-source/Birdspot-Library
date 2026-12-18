# Cataloguscontrole 597 · batch B05 · sp011 (Zwarte Wouw)

| | |
|---|---|
| Spoor | Cataloguscontrole 597 (eigenaaropdracht B05, 08-12-2026). Los van F3 en F3-REV2. |
| Basis | `2e2149f90924ee9dd840da8104728e9a27d2eee9` (eigenaarakkoord B04-R1 op `f259f18` vastgelegd) |
| Branch | `claude/aviandra-catalogus-b01-20261207` · PR #490 (concept) · writerclaim Claude actief |
| Eigenaarbesluiten | ANWB NOT TESTED; KB-01 (geen kennisprofiel zonder gidsfoto); B01-8 open; B04-12 naar B05 |
| Beoordelaar | Claude (Opus 5.5) — eigen beoordeling, geen onafhankelijke review |
| Status | **GEACCEPTEERD ALS WERKCHECKPOINT** door de eigenaar (08-12-2026, opdracht B06) op `5aa10c08aaec5c17d19f92ee235e99f68882171f` · CI 64/64 · 11/597 behandeld en geaccepteerd · 0 volledig geverifieerd · release HOLD |

Sp011 heeft geen gidsfoto en daarom geen kennisprofiel (KB-01). Herkenning, kleed, maten, leefgebied en verspreiding staan in `species.js`; leefwijze in `species_life.json`; de vergelijking met Rode Wouw in drie tekstparen in `guideComparisons.js`.

## 1. Bronnen (raadpleegdatum 08-12-2026)

| Code | Bron | Gelezen | Toepasbaarheid |
|---|---|---|---|
| VB_ZWWOUW | [Vogelbescherming · Zwarte wouw](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/zwarte-wouw) | maten, herkenning, geluid, leefgebied, voedsel, broeden, trek, aantallen. WebFetch leverde een opgeslagen kopie van 07-12-2026 15:35 UTC | Nederland en Europa |
| SOV_2380 | [Sovon · Zwarte Wouw](https://stats.sovon.nl/stats/soort/2380/?language=dutch) | broedpopulatie, trends, doortrek, Rode Lijst-veld, trek, broedbiologie, verspreiding | Nederland |
| BZ_ZWWOUW | [Blasco-Zumeta · Black Kite](https://www.blascozumeta.com/specie_files/02380_ENG_Milvus_migrans_aranzadi.pdf) | lengte, sexen, leeftijdsklassen, rui. Opgeslagen kopie 07-12-2026 17:32 UTC | *M. m. migrans*, Spanje; Europese vogels |
| BZ_ROWOUW | [Blasco-Zumeta · Red Kite](https://www.blascozumeta.com/specie_files/02390_ENG_Milvus_milvus_aranzadi.pdf) | alleen de lengteregel (B04-10). Opgeslagen kopie 07-12-2026 17:32 UTC | — |
| BG_KITES | [Forsman · Red and Black Kites photo ID guide](https://www.birdguides.com/articles/identification/red-and-black-kites-photo-id-guide/) | vleugelvorm, venster, bandering, staart, kop, iris per leeftijd, slijtage, zit, valkuilen. Opgeslagen kopie, datum onbekend | Europese vogels; oostelijke mengvormen apart benoemd |
| NAT_BRIS | [Naturalis · Bird Remains Identification System · *Milvus migrans*](https://bris.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/taxon.php?id=112237); voedsel op het [beschrijvingstabblad](https://bris.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/nsr_taxon.php?cat=TAB_DESCRIPTION&epi=147&id=112237) (R1) | "Length 55-60 cm; wingspan 135-155 cm. Weight: male 827 g (630-941) (Dunning, 1993)." Voedsel: zie §12 | Europese soortkenschets |
| ON_ZWWOUW | [Oiseaux.net · Black Kite](https://www.oiseaux.net/birds/black.kite.html) | maten, herkenning, geluid. Gewicht op de pagina "734.1 à 734.1 g" (onbruikbaar) | Europa |
| GBIF | api.gbif.org, taxonKey 5229167 "Milvus migrans (Boddaert, 1783)", ACCEPTED | kaartcontrole §6 | Nederland |
| ANWB | — | **NOT TESTED** (passage niet gelezen) | — |

Niet gelezen: BTO Black Kite (WebFetch vroeg toestemming die nog openstond).

## 2. Uitkomst sp011 · Zwarte Wouw · *Milvus migrans*

| Veld | Was | Nu | Onderbouwing |
|---|---|---|---|
| Identiteit | Zwarte Wouw · Black Kite · *Milvus migrans* | ongewijzigd | GBIF 5229167 ACCEPTED |
| `regions` | rivierengebied, moeras | **bos**, rivierengebied, moeras | VB: "In Europa vogel van het laagland, van halfopen, bos- en waterrijke gebieden". Gevolg: sp011 verschijnt nu ook onder **Bos** (B05-3) |
| `fieldmarks` | "Donkerbruin, minder gevorkte staart dan Rode Wouw." | donkerbruin, bij slecht licht bijna zwartachtig; kortere, ondiep gevorkte staart die gespreid bijna recht is; vaag, grof gebandeerd handpenvenster | VB ("bij slecht licht bijna zwartachtig", "ondiep gevorkt en indien uitgespreid bijna rechthoekig"); BG_KITES ("the window is poorly defined", "coarsely yet diffusely barred") |
| Lengte | 55–60 cm | **ca. 55–60 cm** | NAT_BRIS, ON_ZWWOUW 55–60 cm. VB 44–66 cm en BZ 59–66 cm niet gebruikt (§3) |
| Spanwijdte | 160–180 cm | **ca. 135–155 cm** | NAT_BRIS, ON_ZWWOUW 135–155 cm; VB 120–153 cm. Oude 160–180 cm had geen gelezen bron en ligt boven alle bronnen |
| Gewicht | 630–1050 g | **ca. 630–940 g (mannetjes)** | NAT_BRIS: man 827 g (630–941) naar Dunning 1993. Geen gelezen bereik voor vrouwtjes; 1050 g had geen bron |
| Kleed volwassen | korte regel | uitgebreid (§4) | VB, BG_KITES, BZ_ZWWOUW |
| Kleed jong | "Meer gevlekt; blekere kop" | uitgebreid (§4) | BG_KITES, BZ_ZWWOUW |
| Kleed `jaarling` | leeg | tweede kalenderjaar (§4) | BZ_ZWWOUW, BG_KITES |
| `distribution` | "Zeldzame standvogel; rivierengebied en moeras; vaker als doortrekker" | zeldzame broedvogel (8 paar in 2025), jaarlijks sinds 2009, vooral in Limburg; trend; vooral voorjaarsdoortrekker april–mei, najaar veel zeldzamer; laagland met halfopen, bos- en waterrijke gebieden; nest in boomkruinen, vaak dicht bij water | SOV_2380, VB_ZWWOUW (§5) |
| Status, maanden, frequentie, broedvogel, Rode Lijst | Doortrekker, zomergast · apr–aug · schaars · ja · leeg | **ongewijzigd** (gegenereerd uit de centrale vogellijst) | Samenhang gecontroleerd in §5 |

## 3. Maten en B04-10

| Bron | Lengte | Spanwijdte | Gewicht |
|---|---|---|---|
| VB_ZWWOUW | 44–66 cm | 120–153 cm | — |
| BZ_ZWWOUW | "59-66 cm." (onder IDENTIFICATION, zonder label) | — | — |
| BZ_ROWOUW | "59-66 cm." (zelfde plaats en vorm) | — | — |
| NAT_BRIS | 55–60 cm | 135–155 cm | man 827 g (630–941), Dunning 1993 |
| ON_ZWWOUW | 55–60 cm (kop: 60 cm) | 135–155 cm | "734.1 à 734.1 g" |

B04-10: beide Blasco-Zumeta-bestanden geven precies dezelfde regel "59-66 cm." op dezelfde plaats. Of dat een sjabloonfout is, blijft **onbevestigd**: geen gelezen bron zegt het. De app gebruikt die waarde daarom niet en volgt NAT_BRIS en ON_ZWWOUW, die onderling gelijk zijn. VB 44–66 cm is veel breder; bronnen voor de hele soort (met kleinere ondersoorten) noemen dezelfde ondergrens, maar een gelezen passage die dat verklaart ontbreekt. Gewicht: alleen een gelezen bereik voor mannetjes; daarom staat in de app "(mannetjes)".

## 4. Herkenning per leeftijd en kijkhoek

| Kleed | Kenmerk | Wanneer bruikbaar | Bron |
|---|---|---|---|
| Volwassen | Donkerbruin, bij slecht licht bijna zwartachtig; minder bont dan Rode Wouw | altijd, maar licht bepaalt de indruk | VB |
| Volwassen | Grijze kop met donkere streepjes; donkerbruine borst met schachtstrepen | dichtbij, in zit of laag in vlucht | BG_KITES, BZ_ZWWOUW |
| Volwassen, van onderen | Handpenvenster vaag, nauwelijks lichter grijs dan de rest, grof en diffuus gebandeerd | in vlucht van onderen; sterkste verschil met Rode Wouw | BG_KITES |
| Volwassen, vleugelvorm | Iets bredere vleugels; vijf duidelijke vingers, de zesde duidelijk korter; vierkanter, stomper vleugelpunt | in vlucht, vleugels gespreid | BG_KITES |
| Staart gesloten | Ondiep gevorkt | in vlucht met gesloten staart en in zit | VB |
| Staart gespreid | Bijna recht (rechthoekig), vaak geen vork zichtbaar | in vlucht bij draaien en zweven; **overlap**: dan geen vork | VB, BG_KITES |
| Volwassen, iris | Licht, maar pas na enkele jaren; derde jaar lichtbruin | alleen dichtbij | BG_KITES, BZ_ZWWOUW |
| Geslacht | Kleed gelijk; vleugellengte overlapt zo sterk dat sexen per individu niet betrouwbaar is | niet in het veld | BZ_ZWWOUW |
| Jong (vers, najaar) | Overal lichte vlekjes en randen; roomkleurige kop met donker oogmasker; dunne lichte lijn over de vleugel (toppen grote dekveren); borst lichtbruin met schachtstrepen; middelste dekveren zonder zwarte centra | vooral in vers jeugdkleed, eerste najaar | BG_KITES, BZ_ZWWOUW |
| Jong, iris | Altijd donkerbruin | dichtbij | BG_KITES, BZ_ZWWOUW |
| Jong, slijtage | Vlekjes en masker slijten in de eerste winter; in het voorjaar egaal dofbruin en meer volwassen ogend | voorjaar: jong niet meer op vlekjes te herkennen | BG_KITES |
| Jong, in zit | Staart- en vleugelpunten vrijwel gelijk | zittend; sterk tegen Rode Wouw van elke leeftijd | BG_KITES |
| Tweede kalenderjaar · voorjaar | Nog jeugdkleed, maar door slijtage minder contrastrijk; enkele volwassen lichaamsveren; iris donkerbruin | dichtbij of op foto | BZ_ZWWOUW |
| Tweede kalenderjaar · najaar | Twee generaties veren: bruinige, versleten jeugdveren tegen donkerder, vers geruide veren; ogen donker; eerste volledige rui begint | dichtbij of op foto (veercontrast) | BZ_ZWWOUW |
| Valkuilen | Oostelijke Zwarte Wouwen (mengvormen met Zwartoorwouw) tonen gemengde kenmerken; jonge Geelsnavelwouw lijkt sterk op jonge Zwarte Wouw | buiten Nederland; zeldzaam hier | BG_KITES |

Snavel zwart met gele snavelwas, poten geel in alle leeftijden (BG_KITES); niet in de soorttekst opgenomen omdat Rode Wouw dat deels deelt.

## 5. Voorkomen, status en leefwijze

| Onderwerp | Passage | Toegepast |
|---|---|---|
| Broedpopulatie | SOV: "8 (2025)"; VB-tabel 8 (2025) | `distribution` |
| Trend | SOV: vanaf 1980 "significante toename, <5% per jaar (+)"; laatste 12 jaar "geen trend aantoonbaar (~)" | `distribution` |
| Broedgebied | SOV: "jaarlijks in ons land vanaf 2009, vooral in Limburg"; VB: "Tot aan de eeuwwisseling een zeer zeldzame, niet-jaarlijkse broedvogel" | `distribution` |
| Doortrek | SOV: "Verreweg de meeste Zwarte Wouwen vertonen zich tijdens de voorjaarstrek, vooral in april en mei"; VB: "In Nederland vooral in het voorjaar (april-mei), is in het najaar veel zeldzamer"; geschat maximum doortrek 1-100 | `distribution`, `migration` |
| Winter | SOV: geen winterschatting; VB: overwinteraars "Aantal onbekend" | niet als wintergast vermeld |
| Rode Lijst | SOV-veld "-" | `redList` blijft leeg |
| "Zeldzame standvogel" | Geen gelezen bron noemt de soort standvogel; alle bronnen beschrijven een zomergast en doortrekker die naar Afrika trekt | **gecorrigeerd** |
| Centrale vogellijst | Doortrekker · Zomergast · apr–aug · Schaars · broedvogel Ja | past bij de bronnen: aankomst en doortrek april–mei, broeden april–juli, vertrek vanaf augustus. Niet gewijzigd |

Leefwijze (`species_life.json` → `speciesLife.js`):

| Veld | Nu | Bron |
|---|---|---|
| Periode | apr–jul (ongewijzigd) | SOV eileg april–mei; VB broedtijd april–juni; nestjongenfase 42–45 dagen |
| Nest | takkennest in een boomkruin, vaak dicht bij water; vaak met rommel zoals plastic | VB |
| Eieren | 2–3 (ongewijzigd) | SOV, VB |
| Broedduur | **31–32 dagen** (was 31–33) | SOV "broedduur 31-32 dagen"; VB 26–38 dagen als bronverschil |
| Uitvliegen | **42–45 dagen in het nest; zelfstandig na nog 15–36 dagen** | SOV "nestjongenfase 42-45 dagen"; VB "vliegvlug na 42-50 dagen, zijn zelfstandig na 15-36 dagen" |
| Legsels | 1 (ongewijzigd) | VB "Eén legsel" |
| Voedsel | **R1:** zeer divers en aangepast aan menselijke aanwezigheid: aas, vaak dode vis, kleine zoogdieren, kleine tot middelgrote (vaak jonge) vogels, reptielen, amfibieën en insecten; ook afval en voedselresten, in het buitenland bij vuilnisbelten en slachthuizen; plukt vis van het wateroppervlak, zoekt lopend naar insecten en regenwormen, steelt prooien | VB en NAT_BRIS (§12). *Correctie R1:* de B05-opmerking dat aas, dode vis en afval geen bron hadden was onjuist; VB noemt aas, kleine zoogdieren en afval, NAT_BRIS dode vis, aas en slachtafval |
| Gedrag | jaagt boven water en plukt vissen van het oppervlak; broedt solitair, buitenland ook in losse kolonies | VB |
| Trek | vertrek vanaf augustus naar Afrika via Gibraltar, Bosporus en Italië; terug vanaf januari; in NL vooral april–mei, najaar veel zeldzamer | VB, SOV |
| Geluid | schel, vibrerend en meeuwachtig: hoog, trillend gefluit dat aan het eind daalt ("piiuuu-u-u-u"); diverse roepen bij het nest | VB, ON_ZWWOUW |

Bronbasis broedwaarden: Sovon (Nederland, samenhangend) met VB alleen voor zelfstandigheid. Afwijkend: VB broedduur 26–38 dagen en vliegvlug 42–50 dagen (bronverschil; meetwijze niet verklaard in de passages).

## 6. Kaart sp011

Bewijs: `docs/catalogus/b05/kaartcontrole_gbif_maanden.json`. Raadpleging api.gbif.org via WebFetch op 08-12-2026. Filters: taxonKey 5229167, country NL, dataset 4fa7b334-ce0d-4e88-aaae-2e0c138d049e (Observation.org), 2020–2025, hasGeospatialIssue=false (hasCoordinate, occurrenceStatus en license equivalent weggelaten, zie B01). Bronmomenten: jaarrondlaag 08-11-2026, maandlaag 03-12-2026.

| Maand | GBIF | Zichtbaar | Afgeschermde vakken | Band | Binnen |
|---|---|---|---|---|---|
| jan | 1 | 0 | 1 | 1–4 | ja |
| feb | 0 | 0 | 0 | 0 | ja |
| mrt | 8 | 0 | 5 | 5–20 | ja |
| apr | 111 | 54 | 28 | 82–166 | ja |
| mei | 116 | 54 | 32 | 86–182 | ja |
| jun | 20 | 6 | 11 | 17–50 | ja |
| jul | 14 | 0 | 7 | 7–28 | ja |
| aug | 11 | 0 | 9 | 9–36 | ja |
| sep | 9 | 0 | 7 | 7–28 | ja |
| okt | 2 | 0 | 2 | 2–8 | ja |
| nov | 1 | 0 | 1 | 1–4 | ja |
| dec | 1 | 0 | 1 | 1–4 | ja |

GBIF totaal 2020–2025: 294; jaarrondlaag samen 223 (vakken onder 5 vallen weg).

Vakniveau intern (jaarrond tegen de som van de maandlagen): 58 vakken, 20 passend, 35 onder de drempel en consistent, 3 afwijkend (975, 1039, 1290).

| Vak | Breedte | Lengte | GBIF (coördinaten) | Jaarrond | Maanden samen | Oordeel |
|---|---|---|---|---|---|---|
| 975 | 52.48278–52.69636 | 5.27344–5.62500 | 2 | 7 | 1–4 | maandlaag past; jaarrond te hoog |
| 1039 | 52.26816–52.48278 | 5.27344–5.62500 | 9 | — | 9–12 | maandlaag past; jaarrondvak ontbreekt |
| 1290 | 51.39921–51.61802 | 3.51562–3.86719 | 13 | 15 | 11–14 | maandlaag past; jaarrond 2 te hoog |
| 1488 | 50.73646–50.95843 | 5.62500–5.97656 | 32 | 32 | 23–35 | beide passen |

Per laag: de **maandlaag** wordt gedragen door de maandtotalen (12/12) en door 4/4 onderzochte vakken. De **jaarrondlaag** wijkt in 3 van 4 onderzochte vakken af; de som van 975 en 1039 (11) is niet gelijk aan de jaarrondwaarde (7), dus een eenvoudige buurvakverschuiving verklaart het hier niet. Geen datacorrectie binnen de bestaande werkwijze aangetoond; afwijking vastgelegd onder B01-8 (B05-5).

## 7. Vergelijking Rode Wouw ↔ Zwarte Wouw (B04-12)

| Paar (tablabel) | Rijen | Wijziging B05 |
|---|---|---|
| Volwassen · van onderen in vlucht | **Volwassen, van onderen in vlucht: staart** · Ondervleugel · Kop | eerste rijlabel draagt nu kleed en kijkhoek (B04-12); ondervleugel Zwarte Wouw: "Vaag venster, nauwelijks lichter grijs dan de rest, grof en diffuus gebandeerd; op afstand egaal donker"; soortregel Zwarte Wouw met stomper vleugelpunt en vijf vingers; tip met overlap (staart gesloten ondiep gevorkt, gespreid bijna recht; oostelijke mengvormen) |
| Volwassen · van boven en in zit | Bovenvleugel · Staart van boven · In zit | ongewijzigd |
| Jong (eerste jaar) · van onderen en in zit | Handpenvenster · Borst en kop · In zit (dichtbij) | ongewijzigd (B04-R1) |

Overlap staat bij het paar waar hij speelt: volwassen van onderen (gespreide staart Zwarte Wouw recht, mengvormen) en jong (kortere staartvork bij jonge Rode Wouw).

Browsercontrole 390 en 320 px (`docs/catalogus/b05/sp010-` en `sp011-verschillen-390.png` / `-320.png`): bovenste tabel begint met "Volwassen, van onderen in vlucht: staart" en is leesbaar; kolomvolgorde Kenmerk · eigen soort · andere soort in beide richtingen; eerste suggestie Rode Wouw → *Vergelijk met Zwarte Wouw*, Zwarte Wouw → *Vergelijk met Rode Wouw*; onder *Meer gecontroleerde kenmerken* de drie tablabels; 0 paginafouten. Bij 320 px breekt "handpenvenster" over twee regels (bestaande afbreking). De bovenste tabel staat daarnaast nog onder de knop *Mannetje* en wordt onder *Meer gecontroleerde kenmerken* herhaald (weergave, buiten de gegevensvelden; B05-6).

## 8. Soortdossier voor eigen foto's en 3D

**sp011 Zwarte Wouw** — ca. 55–60 cm, spanwijdte ca. 135–155 cm, mannetje ca. 630–940 g. Iets bredere vleugels dan Rode Wouw met een vierkanter vleugelpunt; kortere staart. Geen man/vrouw-variant (kleed gelijk, maten overlappen).

| Kleed · kijkhoek | Moet zichtbaar zijn | Verhouding |
|---|---|---|
| Volwassen · van onderen in vlucht | vaag, grof gebandeerd handpenvenster; vijf duidelijke vingers; donkerbruin lichaam; grijze kop | staart korter dan bij Rode Wouw; staart gespreid bijna recht |
| Volwassen · van onderen, staart gesloten | ondiepe vork | — |
| Volwassen · van boven | vrij egale dekveren; grijsbruine, gebandeerde staart zonder roestrood | — |
| Volwassen · zittend | staart- en vleugelpunten vrijwel gelijk; zwarte snavel met gele snavelwas; gele poten; lichte iris (ouder) | staart steekt nauwelijks voorbij de vleugels |
| Jong (vers jeugdkleed) · van onderen | lichte vlekjes overal; grijzig, grof gebandeerd venster; donkere gebandeerde staart | — |
| Jong · zittend | roomkleurige kop met donker oogmasker; lichte lijn over de vleugel; donkerbruine iris; dekveren zonder zwarte centra | staart- en vleugelpunten vrijwel gelijk |
| Jong · voorjaar | egaal dofbruin, vlekjes versleten | — |
| Tweede kalenderjaar · voorjaar (R1) | jeugdkleed door slijtage minder contrastrijk; enkele volwassen lichaamsveren; donkerbruine iris | — |
| Tweede kalenderjaar · najaar (R1) | naast elkaar bruinige, versleten jeugdveren en donkerder, verse veren (twee generaties); donkere ogen | — |

Paar met **Rode Wouw** in dezelfde leeftijd en kijkhoek: zie B04 §4.

## 9. Open punten B05

| ID | Punt | Kleinste vervolgactie |
|---|---|---|
| B05-1 | ANWB-passage Zwarte Wouw NOT TESTED | Rechtmatig exemplaar |
| B05-2 | Geen kennisprofiel: KB-01 vraagt eerst een gidsfoto | Eigenaar: gidsfoto of besluit |
| B05-3 | `regions` + `bos` (VB): sp011 verschijnt nu ook onder **Bos** | Eigenaar: vindbaarheid bevestigen |
| B05-4 | Gewicht vrouwtjes. Lokale steekproefgemiddelden Doñana (Sergio et al. 2007 via Palomino 2016, tabel 1; §13): man 796,1 g (n=38), vrouw 914,7 g (n=51), vóór de eileg. Geen representatief vrouwtjesbereik; appbereik blijft voor mannetjes | Open: representatief vrouwtjesbereik |
| B05-5 | Jaarrondlaag wijkt in 3 van 4 vakken af (975, 1039, 1290); maandlaag past | Onder B01-8 |
| B05-6 | Bovenste vergelijkingstabel staat onder de knop *Mannetje* en wordt onder *Meer gecontroleerde kenmerken* herhaald. De context staat nu in de eerste rij; knop en herhaling vragen een weergavewijziging | Eigenaar: weergavewijziging (buiten opdracht) |
| B04-10 | Blasco-Zumeta-lengte 59–66 cm identiek in beide wouwbestanden; sjabloonfout onbevestigd; niet gebruikt | Gesloten voor de app; bronopmerking blijft |
| B04-4 | Bredere lijstcontrole maanden | Apart |
| B01-8 | Kaartvakherbouw | Apart besluit |

## 10. Controles (lokaal, vóór push)

| Controle | Uitkomst |
|---|---|
| Node `tests/*.mjs` | 76/76 |
| `build_life.py`; `build_knowledge.py --check` | gelijk aan de bron; 108 profielen, ongewijzigd |
| `test_species_data`, `test_species_detail`, `test_species_redesign` | geslaagd |
| `test_f3_rev2_r01_browser`, `test_kennisbaseline_browser` | geslaagd |
| `test_soortaudit_browser`, `test_guide_3d_comparison`, `test_lookalike_r11_browser` | geslaagd |
| `test_aviandra_month_map` | 1× mislukt op de terugkeerpositie (meetmoment tijdens de 8 px bladanimatie, bekend uit PR #492 en ook op 1.27.180 aangetoond); daarna 2/2 geslaagd; ongewijzigde kop `2e2149f` geslaagd. Geen relatie met soortdata |
| 597 soorten: suggesties, vergelijkingsinhoud en soortrecords t.o.v. `2e2149f` | suggesties 0 gewijzigd; vergelijkingsinhoud alleen sp010 en sp011; soortrecord alleen sp011; 0 fouten |

## 11. Gewijzigde bestanden

| Bestand | Wijziging |
|---|---|
| `src/data/species.js` | sp011: regions, fieldmarks, maten, kleden volwassen/jong/jaarling, distribution |
| `tools/species/species_life.json` → `src/data/speciesLife.js` | sp011: nest, broedduur, uitvliegen + zelfstandig, voedsel, gedrag, trek, geluid |
| `src/features/species/guideComparisons.js` | wouwpaar volwassen van onderen: eerste rijlabel, ondervleugel, soortregel, tip |
| `docs/catalogus/b05/` | kaartbewijs, browserbeelden |
| `docs/catalogus/CATALOGUS_597_REGISTER.json` | B05, sp011 |

Ongewijzigd: ontwerp, appfuncties, suggestielogica, kaartdata en -logica, generatoren, tests, media, `APP_VERSION`, statusvelden.

## 12. B05-R1 · 08-12-2026 (gerichte revisie)

Uitgevoerd op `4876fb0` (remote gelijk, PR #490 concept, writerclaim Claude). Raadpleegdatum 08-12-2026. Alleen soortgegevens, afgeleide leefwijze en controlebewijs; vergelijking, kaarten, ontwerp en appwerking ongewijzigd. B04-12 blijft afgehandeld, B05-6 blijft open.

### 12.1 Voedsel

| Bron | Passage |
|---|---|
| VB_ZWWOUW (opgeslagen kopie 07-12-2026 15:35 UTC) | "Zeer divers, heeft zich op veel plaatsen aangepast aan menselijke aanwezigheid." "Aas, kleine zoogdieren, vis, kleine tot middelgrote (vaak jonge) vogels, reptielen en amfibieën." "Ook afval." "In het buitenland vaak te vinden in steden, bij vuilnisbelten en abattoirs e.d." "Pakt vis met poten uit het water, steelt prooien van andere vogels." "Ook lopend op de grond (insecten, regenwormen)." |
| NAT_BRIS, beschrijvingstabblad | "usually animal prey: small mammals and birds, reptiles, fish (frequently dead), insects." "Also takes carrion, scraps and offal from slaughterhouses and fishing boats." "A food-pirate on several other raptors." |

Toepasbaarheid: VB beschrijft de soort in Europa en Nederland ("In het buitenland" voor vuilnisbelten en abattoirs, zo overgenomen); NAT_BRIS is een Europese soortkenschets. In de app: aas, vaak dode vis, kleine zoogdieren, vogels, reptielen, amfibieën en insecten; afval en voedselresten (VB "afval", NAT_BRIS "scraps"); vuilnisbelten en slachthuizen in het buitenland; prooivangst en voedsel stelen behouden.

### 12.2 Tweede kalenderjaar

BZ_ZWWOUW (opgeslagen kopie 07-12-2026 17:32 UTC): voorjaar "with juvenile plumage but less contrasted due to wear; body with some adult-type feathers; dark brown iris"; najaar twee generaties veren, "with brownish and worn juvenile feathers contrasting with darker and fresh moulted ones", "dark eyes"; derde jaar "iris light brown"; de eerste volledige rui valt in de herfst van het tweede jaar. Het jaarlingveld en het foto/3D-dossier (§8) noemen nu voorjaar en najaar apart. Spaanse vogels (*M. m. migrans*); toepasbaar op Europese vogels.

### 12.3 Gewicht vrouwtjes (B05-4)

| Bron | Ondersoort · steekproef · periode | Wat gelezen is | Gebruikt |
|---|---|---|---|
| Sergio, Blas, Forero, Donázar & Hiraldo 2007, *Ethology* 113: 1141–1150, doi 10.1111/j.1439-0310.2007.01417.x | broedpopulatie Doñana (Zuidwest-Spanje), *M. m. migrans*; gemeten vóór de eileg; n en jaren in tabel 2 **niet gelezen** | Tabel 2 **BLOCKED**: doi- en Wiley-pagina gaven een fout, CSIC-repository een toegangsblokkade. Latere artikelen citeren Sergio et al. 2007: vrouwtjes gemiddeld circa 15% zwaarder dan mannetjes (secundair; geen tabelwaarde) | nee |
| Brooke 1974, *The migratory Black Kite Milvus migrans migrans of the Palaearctic in southern Africa*, Vol. X, Part 4 (Durban Museum Novitates) | zuidelijk Afrika ten zuiden van Zambezi en Cunene; *M. m. migrans* (overwinteraars) en *M. m. parasitus*; eigen metingen (R.K.B.) plus literatuurwaarden; meetperiode niet op de pagina; gewichten afgerond op 10 g | Tabel II (mensural data) gelezen via tekstlaag. Gewichtsbereiken voor *migrans*-adulten staan erin (o.a. "660-850 av. (14) 733", "750-1076 av. (7) 884"), maar de tekstlaag koppelt ze niet aan geslacht of bron. Tekst: vrouwtjes "weigh more"; *migrans* "is lighter in its winterquarters than on its breeding grounds" | nee |

Uitkomst: **geen vrouwtjeswaarde ingevuld**. Geen gelezen passage koppelt een bereik of gemiddelde aantoonbaar aan vrouwtjes van een benoemde steekproef. Het veld blijft "ca. 630–940 g (mannetjes)" (NAT_BRIS naar Dunning 1993). Brooke-gewichten komen bovendien van overwinterende vogels, die volgens Brooke lichter zijn dan broedvogels; ze zijn daarom minder geschikt voor een Nederlands broedseizoensbeeld.

### 12.4 Controles R1

| Controle | Uitkomst |
|---|---|
| Node `tests/*.mjs` | 76/76 |
| `build_life.py`; `build_knowledge.py --check` | gelijk aan de bron; 108 profielen ongewijzigd |
| `test_species_data`, `test_species_detail`, `test_species_redesign`, `test_f3_rev2_r01_browser`, `test_kennisbaseline_browser`, `test_soortaudit_browser`, `test_guide_3d_comparison`, `test_lookalike_r11_browser` | geslaagd |
| 597 soorten t.o.v. `4876fb0` | suggesties 0 gewijzigd; vergelijkingsinhoud 0 gewijzigd; soortrecord alleen sp011 |
| Weergave 320 en 390 px (`docs/catalogus/b05/r1/`) | Herkenning: jaarlingtekst zichtbaar, geen overloop; Leefwijze: voedseltekst zichtbaar, geen overloop; pagina zonder horizontale overloop; 0 paginafouten |

### 12.5 Gewijzigde bestanden R1

| Bestand | Wijziging |
|---|---|
| `tools/species/species_life.json` → `src/data/speciesLife.js` | sp011 `diet` |
| `src/data/species.js` | sp011 `plumage.jaarling` |
| dit dossier, `CATALOGUS_597_REGISTER.json`, `docs/catalogus/b05/r1/` | bronverantwoording, B05-4, browserbewijs |

## 13. Eigenaarakkoord en B05-precisering · 08-12-2026

De eigenaar accepteert B05-R1 als werkcheckpoint op `5aa10c08aaec5c17d19f92ee235e99f68882171f` (CI 64/64). Stand: **11/597 behandeld, 11 geaccepteerd als werkcheckpoint, 0 volledig geverifieerd.** Release HOLD. Overige B05-openpunten blijven in het register.

### 13.1 B05-4 · lokale steekproefgemiddelden

[Palomino, D. (2016). Milano negro – *Milvus migrans*. In: Salvador, A. & Morales, M. B. (Eds.), Enciclopedia Virtual de los Vertebrados Españoles, Museo Nacional de Ciencias Naturales](https://www.vertebradosibericos.org/aves/identificacion/milmigid.html), geraadpleegd 08-12-2026. Tabel 1: "Biometría y masa corporal de machos (n= 38) y hembras (n= 51) de Doñana (Sergio et al., 2007)." Lichaamsmassa mannetjes 796,1 + 15,3 g, vrouwtjes 914,7 + 13,4 g. Het teken voor de spreiding is als "+" weergegeven (waarschijnlijk ±); of het SD of SE is staat er niet; geen bereik. Gemeten "inmediatamente anteriores a comenzar las puestas" (vlak vóór de eileg), Doñana, Zuidwest-Spanje; ondersoort *M. m. migrans*. Oorspronkelijke bron: [Sergio et al. 2007, *Ethology* 113: 1141–1150](https://doi.org/10.1111/j.1439-0310.2007.01417.x) (tabel 2 zelf niet gelezen, B05-R1).

Geregistreerd als **lokale steekproefgemiddelden**, niet als bereik. Het appveld blijft "ca. 630–940 g (mannetjes)". B05-4 blijft open voor een representatief vrouwtjesbereik.

### 13.2 Jaarling · iris

Jaarlingveld aangevuld: de iris wordt pas later licht; lichtbruin kan voorkomen bij vogels in het derde kalenderjaar, die ook aan hun veren op leeftijd te brengen zijn; iriskleur is alleen ondersteunend (BZ_ZWWOUW: derde jaar "iris light brown", met verenkenmerken). De beschrijvingen van voorjaar en najaar van het tweede kalenderjaar zijn ongewijzigd.

Einde dossier · B05 · sp011
