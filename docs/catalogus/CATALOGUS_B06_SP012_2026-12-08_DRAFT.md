# Cataloguscontrole 597 · batch B06 · sp012 (Kerkuil)

| | |
|---|---|
| Spoor | Cataloguscontrole 597 (eigenaaropdracht B06, 08-12-2026). Los van F3 en F3-REV2. |
| Basis | `b62b90f` (eigenaarakkoord B05-R1 op `5aa10c0` vastgelegd, B05-4 en jaarlingprecisering) |
| Branch | `claude/aviandra-catalogus-b01-20261207` · PR #490 (concept) · writerclaim Claude actief |
| Eigenaarbesluiten | ANWB NOT TESTED; KB-01 (geen kennisprofiel zonder gidsfoto); B01-8 open |
| Beoordelaar | Claude (Opus 5.5) — eigen beoordeling, geen onafhankelijke review |
| Status | **GEACCEPTEERD ALS WERKCHECKPOINT** op `4c10fda1e68666378c898caebc6c49194650f112` (B06-R1, CI 64/64; eigenaarakkoord 08-12-2026) · open punten blijven open · 12/597 behandeld · 12 geaccepteerd · 0 volledig geverifieerd · release HOLD |

Sp012 heeft geen gidsfoto en daarom geen kennisprofiel (KB-01). Herkenning, kleed, maten, leefgebied en verspreiding staan in `species.js`; leefwijze in `species_life.json`. Sp012 heeft geen vergelijkingen en geen suggesties (§6).

## 1. Bronnen (raadpleegdatum 08-12-2026)

| Code | Bron | Gelezen | Toepasbaarheid |
|---|---|---|---|
| SOV_7350 | [Sovon · Kerkuil](https://stats.sovon.nl/stats/soort/7350/?language=dutch) | broedpopulatie, trends, winteraantal, Rode Lijst-veld, verspreiding, dichtheden, nestplaats, eileg, legsel, broedduur, nestjongenperiode, broedsels, fluctuaties | Nederland |
| VB_KERKUIL | [Vogelbescherming · Kerkuil](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/kerkuil) | maten, herkenning, ondersoorten, leefgebied, voedsel, nest, legsel, broedperiode, geluid, plaatstrouw, uitzwerven jongen, Rode Lijst | Nederland en Europa |
| BZ_KERKUIL | [Blasco-Zumeta · Barn Owl](https://www.blascozumeta.com/specie_files/07350_ENG_Tyto_alba_aranzadi.pdf) | lengte, sexen, leeftijdsklassen, rui, "dark eyes" | Spanje; geen ondersoort genoemd |
| NAT_BE | [Naturalis · Birds of Europe · *Tyto alba*](https://birds-europe.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/nsr_taxon.php?id=130721) | herkenning, ogen, zit- en vluchtbeeld, jachttijd, donkere vorm *guttata*, geluid, leefgebied, voedsel, nestplaats | Europa |
| BTO_KERKUIL | [BTO · BirdFacts Barn Owl](https://www.bto.org/learn/about-birds/birdfacts/barn-owl) | lichaamsgewicht volwassen 337,3 g gemiddeld (280–420 g), legsel 4–6, broedduur 32 d, uitvliegen 52,5–60,58 d, 2 broedsels, broedt vanaf 1 jaar. Opgeslagen kopie 08-12-2026 13:53 UTC | Groot-Brittannië (*T. a. alba*) |
| KERKUIL_COM | [Kerkuil.com](https://www.kerkuil.com/) | ca. 100 paar in 1979, nestkastwerk vrijwilligers, Rode Lijst tot 2016 | Nederland; geen biologiepagina's |
| GBIF | api.gbif.org, taxonKey 2497921 "Tyto alba (Scopoli, 1769)", ACCEPTED | kaartcontrole §5 | Nederland |
| ANWB | — | **NOT TESTED** (passage niet gelezen) | — |

Wel geprobeerd, niet bruikbaar: Naturalis BRIS (alleen familie-, geslachts- en ordepagina's gevonden, geen soortpagina *Tyto alba*). Niet als bron gebruikt: Wikipedia/Wikiwand (secundair; wel vermoedelijke herkomst van de oude maten 33–39 / 80–95 cm, die voor de wereldwijde soort gelden). Oiseaux.net alleen als zoekfragment gezien; niet gebruikt.

## 2. Uitkomst sp012 · Kerkuil · *Tyto alba*

| Veld | Was | Nu | Onderbouwing |
|---|---|---|---|
| Identiteit | Kerkuil · Barn Owl · *Tyto alba* | ongewijzigd | GBIF 2497921 ACCEPTED |
| `regions` | agrarisch, stedelijk, polder | **ongewijzigd** | SOV_7350 "agrarisch gebied, incidenteel ook in steden"; VB "halfopen tot open cultuurlandschappen". *Stedelijk* is zwak onderbouwd (B06-3) |
| `fieldmarks` | "Hartvormig wit gezicht, goudbruin bovenside, nachtactief." | hartvormige witte gezichtssluier, zwarte ogen, geen oorpluimen; goudbruine bovenzijde; onderzijde wit tot geelbruin; lange poten; jaagt vooral in het donker | VB "hartvormige gezichtssluier"; NAT_BE "Eyes black. No ear-tufts", lange poten; VB ondersoorten (§3) |
| Lengte | 33–39 cm | **ca. 33–39 cm** | VB 33–39 cm; BZ_KERKUIL 33–39 cm |
| Spanwijdte | 80–95 cm | **ca. 82–99 cm** | VB 82–99 cm. Oud 80–95 cm komt overeen met de wereldwijde soortomschrijving, niet met een gelezen Europese bron |
| Gewicht | 187–497 g | **ca. 280–420 g (Britse vogels)** | BTO: volwassen, gemiddeld 337,3 g (280–420 g). Geldt voor Groot-Brittannië (*alba*). Oud bereik had geen gelezen bron (B06-1) |
| Kleed volwassen man | kort, "bovenside", "gezichtsschijf" | uitgebreid (§3) | BZ_KERKUIL, VB, NAT_BE |
| Kleed vrouw | "Vergelijkbaar; vaak iets meer gevlekt op onderzijde" | drie kenmerken + overlap (§3) | BZ_KERKUIL |
| Kleed jong | "Op volwassen lijkend maar matter" | nauwelijks op leeftijd te brengen; geen ruigrens; dons in het nest (§3) | BZ_KERKUIL; BTO "Altricial, downy". "Matter" had geen bron |
| Kleed `jaarling` | leeg | tweede kalenderjaar (najaar) tot derde voorjaar, twee generaties (§3) | BZ_KERKUIL |
| `distribution` | "Heel Nederland; agrarisch gebied, polders; broedt in schuren en kerktorens" | broedvogel van agrarisch gebied in het hele land, incidenteel in steden; dichtheden; 2250–2450 paar (2025); trends; fluctuaties; nestplaatsen | SOV_7350; VB (§4) |
| Status, maanden, frequentie, broedvogel, Rode Lijst | Standvogel · jaarrond · jan-dec · vrij-algemeen · ja · leeg | **ongewijzigd** (gegenereerd uit de centrale vogellijst) | Samenhang §4 |

## 3. Herkenning, geslacht, leeftijd en kleurvariatie

**Gezicht en ogen.** Witte, hartvormige gezichtssluier; zwarte ogen (NAT_BE "Eyes black"; BZ "dark eyes"); geen oorpluimen.

**Zit en vlucht.** Zit rechtop met lange, X-vormige poten en grote kop; vlucht vleermuisachtig met veel glijvluchten (NAT_BE). Vleugel- en staartvorm: geen gelezen passage met maatverhoudingen; niet toegevoegd (B06-6).

**Schemer en dag.** Actief als het donker is (VB); jaagt 's nachts, soms overdag (NAT_BE). "Schemering" uit het oude gedragsveld vervangen door de gelezen formulering.

**Man, vrouw, overlap.** BZ_KERKUIL: man weinig of geen stippen op borst en ondervleugeldekveren, meestal een lichte halsband van wisselende breedte, lichte bovenzijde; vrouw sterk gestippeld, kleine of geen halsband, donkerder bovenzijde. Veel vogels zijn niet op geslacht te brengen; alleen alle drie kenmerken samen geven zekerheid. Veldzekerheid daarom laag; in de app staat de overlap expliciet in het vrouwtjesveld.

**Licht en donker, ondersoorten.** VB: de in Zuid- en delen van West-Europa voorkomende ondersoort heeft een zuiver witte tot licht gevlekte onderzijde; in Nederland vooral vogels met een geelbruine, gespikkelde onderzijde. NAT_BE: donkere vorm van Noord- en Oost-Europa, *T. a. guttata*, met donkerder bovenzijde en geelbruine onderzijde. Stippeling verschilt dus zowel tussen geslachten als tussen ondersoorten; dat staat in het vrouwtjesveld. Kleurvariatie staat los van leeftijd.

**Leeftijd en rui (BZ_KERKUIL).**

| Klasse | Kenmerk | App-veld |
|---|---|---|
| Juveniel | verse veren, geen ruigrens | `juv` |
| 2e kj najaar / 3e kj voorjaar | enkele buitenste handpennen en binnenste armpennen geruid → twee generaties; middelste staartpennen meestal geruid | `jaarling` |
| 3e kj najaar / 4e kj voorjaar | nieuwe groep handpennen en armpennen → drie generaties; buitenste en binnenste jeugdveren sterk versleten | niet als apart veld; buiten de bestaande velden |
| Volwassen | drie generaties, alle met volwassen patroon | — |

BZ waarschuwt dat het slagpenpatroon van volwassen en jonge vogels sterk lijkt. De app noemt daarom dat leeftijd alleen op de hand of op scherpe vleugelfoto's te zien is.

## 4. Voorkomen, status en leefwijze

| Onderwerp | Bron | App |
|---|---|---|
| "Heel Nederland" | SOV_7350 "in het hele land in agrarisch gebied, incidenteel ook in steden"; hoogste dichtheden Noordoost- en Oost-Nederland, laagste Randstad | vervangen door die formulering |
| Aantal en trend | SOV_7350: 2250–2450 (2025); vanaf 1980 ++ (>5%/jaar); laatste 12 jaar − (<5%/jaar); winter 4000–10.000; KERKUIL_COM: ca. 100 paar in 1979 | in `distribution` |
| Status | SOV_7350, VB: standvogel; adulten blijven rond de broedplaats, jongen zwerven uit, meestal tientallen km | `migration` |
| Rode Lijst | VB: sinds 2017 niet meer op de Rode Lijst; SOV Rode Lijst "-"; app leeg | consistent |
| Nestplaats | SOV_7350 richel in gebouw (boerderij of schuur, minder vaak kerktoren), graag nestkast; VB veelal nestkasten, heel incidenteel boomholte | `nest` |
| Jachtgebied | VB halfopen tot open cultuurlandschap | `behaviour`, `regions` |
| Broedperiode `feb–okt` | VB "vanaf februari tot soms ver in het najaar"; SOV eileg eind maart–begin mei, tweede broedsels juli–augustus, in muizenrijke jaren tot in december | **ongewijzigd**: feb–okt dekt de gewone fase; uitloop tot december staat niet in het veld (B06-4) |
| Legsel | SOV 4–7, tot 12 in goede muizenjaren; VB idem; BTO 4–6 (Brits) | "4–7, in goede muizenjaren tot 12" |
| Broedduur | SOV 30–34 d; BTO 32 d | ongewijzigd 30–34 dagen |
| Nestjongen / uitvliegen | BTO 52,5–60,58 d; SOV "nestjongenperiode circa 40 dagen" | **ongewijzigd 50–60 dagen**; verschil met Sovon niet verklaard (B06-2) |
| Zelfstandigheid | geen gelezen passage | niet toegevoegd (B06-2) |
| Broedsels | SOV 1–2, incidenteel 3; VB 2e, soms 3e; BTO 2 | "1–2 (incidenteel 3)" |
| Voedsel | VB hoofdzakelijk veldmuizen, ook spits- en woelmuizen; vogels, amfibieën en ongewervelden ca. 2%; NAT_BE ook vogels, soms kevers | `diet` |
| Fluctuaties en winter | SOV fluctuaties met veldmuizen; VB gevoelig voor langdurige vorst en sneeuw, plaatstrouw | `distribution`, `behaviour` |
| Jacht | VB actief als het donker is, halfopen tot open cultuurland; NAT_BE 's nachts, soms overdag, vleermuisachtige vlucht met veel glijvluchten | `behaviour`. "Laag over graslanden en bermen" vervangen: niet in een gelezen passage |
| Geluid volwassen | VB spookachtige krijs en geblaas, op het nest en in vlucht; NAT_BE langgerekte krijs, vaak in vlucht | `voice` |
| Geluid jongen | geen gelezen passage | niet toegevoegd (B06-5). "Geen hoe-roep" verwijderd: geen gelezen bron |

## 5. Kaart sp012

Bewijs: `docs/catalogus/b06/kaartcontrole_gbif_maanden.json`. Taxon 2497921 (sleutel in `speciesDistribution.js`), filters gelijk aan B01–B05.

| Laag | Uitkomst |
|---|---|
| Maandlaag | 12/12 maandtotalen binnen de band (GBIF 522 in 2020–2025) |
| Vakken | 74 vakken; 32 consistent, 38 onder drempel consistent, 4 afwijkend (721, 781, 850, 1164) |
| Steekproef 4 vakken | 1168: GBIF 48, maand 31–55 past, jaarrond 40 (8 te laag) · 721: GBIF 28, maand 26–38 past, jaarrond 25 · 781: GBIF 10, maand 3–12 past, jaarrond 14 · 1164: GBIF 8, maand 6–24 past, jaarrondvak ontbreekt |
| Jaarrondlaag | som 439 tegen 522; 4/4 onderzochte vakken afwijkend → B06-7 onder B01-8 |

## 6. Vergelijken

`comparisonSuggestions('sp012')` geeft `[]`; `guideComparisons.js` bevat geen paar met sp012, ook niet vanaf een andere soort. Er is dus geen bestaande vergelijking om in beide richtingen te controleren en geen eerste suggestie. Geen wijziging gemaakt: een nieuwe vergelijking vraagt gelezen passages per kenmerk. Kandidaten voor een later besluit: Velduil (sp255) en Ransuil (sp015) (B06-8). Suggesties voor alle 597 soorten ongewijzigd (§9).

## 7. Soortdossier voor eigen foto's en 3D

**sp012 Kerkuil** — ca. 33–39 cm, spanwijdte ca. 82–99 cm, ca. 280–420 g (Britse vogels). Grote kop, lange poten. Man/vrouw-variant alleen bij duidelijke vogels; veel vogels overlappen.

| Kleed · kijkhoek | Moet zichtbaar zijn | Verhouding |
|---|---|---|
| Volwassen · zittend, voorzijde | witte hartvormige gezichtssluier; zwarte ogen; geen oorpluimen; onderzijde wit tot geelbruin | rechtop, lange X-vormige poten, grote kop |
| Volwassen · van boven | goudbruine bovenzijde met grijze veren | — |
| Volwassen · in vlucht | vleermuisachtig, veel glijvluchten; lange, brede, afgeronde vleugels (R1) | korte staart (R1) |
| Volwassen · van onderen in vlucht (R1) | lichte ondervleugel zonder donkere vleugelpunten of polsvlek | paar met Velduil §11.5 |
| Mannetje (duidelijk) | borst en ondervleugeldekveren weinig of niet gestippeld; lichte halsband; lichtere bovenzijde | — |
| Vrouwtje (duidelijk) | sterk gestippeld; kleine of geen halsband; donkerder bovenzijde | — |
| Lichte vogel (Zuid- en West-Europa) | zuiver witte tot licht gevlekte onderzijde | los van leeftijd en geslacht |
| Donkere vogel (*guttata*) | geelbruine onderzijde, donkerder bovenzijde | los van leeftijd en geslacht |
| Jong · nest | dons | — |
| Jong · uitgevlogen | als volwassen; één generatie slagpennen | — |
| Tweede kalenderjaar · vleugel | twee generaties: buitenste handpennen en binnenste armpennen nieuw; middelste staartpennen meestal nieuw | alleen op de hand of scherpe vleugelfoto |

Showcasefoto `sp012.webp` op de startpagina bestaat; dat is geen gidsfoto (KB-01, B06-9).

## 8. Open punten B06

| ID | Punt | Kleinste vervolgactie |
|---|---|---|
| B06-1 | App: ca. 300–400 g (De Jong p. 8). Open: gemeten bereiken per geslacht en per ondersoort | Open: bron met metingen |
| B06-2 | Uitvliegen: BTO 52,5–60,58 d tegen Sovon nestjongenperiode circa 40 d; zelfstandigheid ongelezen | **Gesloten in R1** (§11.1) |
| B06-3 | `regions` *stedelijk*: Sovon zegt "incidenteel ook in steden" | **Gesloten in R1**: label verwijderd (§11.3) |
| B06-4 | Broedperiode feb–okt; nesten tot in december in muizenrijke jaren niet in het veld | **Gesloten in R1** (§11.3) |
| B06-5 | Geluid jongen ongelezen | **Gesloten in R1** (§11.4) |
| B06-6 | Vleugel- en staartvorm zonder gelezen passage | **Gesloten in R1** (§11.4) |
| B06-7 | Jaarrondlaag wijkt in 4/4 vakken af; maandlaag past | Onder B01-8 |
| B06-8 | Geen vergelijkingen; kandidaten Velduil, Ransuil | **Gesloten in R1**: tekstpaar met Velduil (§11.5); Ransuil niet behandeld |
| B06-11 | Tekstpaar op 320 px: lange woorden (o.a. "vleugelpunten", "gezichtssluier") breken midden in het woord in de smalle kolommen; geen overloop. Bestaande tabelweergave, ook bij andere paren | Eigenaar: weergavewijziging (buiten opdracht) |
| B06-9 | Geen gidsfoto; geen kennisprofiel (KB-01) | Eigenaar: gidsfoto of besluit |
| B06-10 | ANWB-passage NOT TESTED | Rechtmatig exemplaar |
| B04-4 | Bredere lijstcontrole maanden | Apart |
| B01-8 | Kaartvakherbouw | Apart besluit |

## 9. Controles (lokaal, vóór push)

| Controle | Uitkomst |
|---|---|
| Node `tests/*.mjs` | 76/76 |
| `build_life.py`; `build_knowledge.py --check` | gelijk aan de bron; 108 profielen, ongewijzigd |
| `test_species_data`, `test_species_detail`, `test_species_redesign` | geslaagd (`test_species_data` opnieuw na de laatste gedragstekst) |
| `test_f3_rev2_r01_browser`, `test_kennisbaseline_browser` | geslaagd |
| `test_soortaudit_browser`, `test_guide_3d_comparison`, `test_lookalike_r11_browser`, `test_aviandra_month_map` | geslaagd |
| 597 soorten: suggesties, vergelijkingsinhoud en soortrecords t.o.v. `b62b90f` | suggesties 0 gewijzigd; vergelijkingsinhoud 0 gewijzigd; soortrecord alleen sp012; 0 fouten |
| Weergave sp012 op 320 en 390 px (maten, jaarling, vrouwtje, verspreiding, voedsel, geluid) | zichtbaar, geen overloop, geen paginafouten. Gewicht loopt op 320 px over twee regels. Beelden: `b06/sp012-maten-*.png`, `b06/sp012-jaarling-*.png` |
| Tijdelijke testartefacten | teruggezet vóór commit |

## 10. Gewijzigde bestanden

| Bestand | Wijziging |
|---|---|
| `src/data/species.js` | sp012: fieldmarks, maten, kleden man/vrouw/jong/jaarling, distribution |
| `tools/species/species_life.json` → `src/data/speciesLife.js` | sp012: nest, legsel, broedsels, voedsel, gedrag, trek, geluid |
| `docs/catalogus/b06/` | kaartbewijs, browserbeelden |
| `docs/catalogus/CATALOGUS_597_REGISTER.json` | B06, sp012 |

Ongewijzigd: ontwerp, appfuncties, suggestielogica, vergelijkingen, kaartdata en -logica, generatoren, tests, media, `APP_VERSION`, statusvelden.

## 11. B06-R1 · 08-12-2026 (gerichte revisie)

Basis `a2932c0`. Alleen soortdata sp012, afgeleide leefwijze, één tekstpaar en controlebewijs. Aanvullende bronnen (raadpleegdatum 08-12-2026):

| Code | Bron | Gelezen | Toepasbaarheid |
|---|---|---|---|
| DJ_SKWN | [De Jong, J. (2022). *De kerkuil: handleiding voor beschermers*, 2e herziene druk. SKWN](https://stats.sovon.nl/static/publicaties/Boek_De_Kerkuil_een_handleiding_voor_vrijwilligers.pdf) | p. 8 gewicht, vleugels, staart; p. 14 eileg; p. 15–16 geluid jongen; p. 19–21 ontwikkeling per week; p. 25 vrouwtjes zwaarder | Nederland |
| BTO_OWLS | [BTO · Barn Owl (owls)](https://www.bto.org/learn/about-birds/owls/barn-owl) | geluid volwassen en jongen; verwarring met Velduil in vlucht | Groot-Brittannië |
| NHM | [Natural History Museum · Barn owl](https://www.nhm.ac.uk/discover/barn-owl-tyto-alba.html) | vleugel- en staartvorm, vlucht; maten 33–39 cm, 80–95 cm, 250–350 g | Groot-Brittannië |
| BOS_ID | [Barn Owl Survey · Identification Guide](https://www.barnowlsurvey.org.uk/portal/p/Identification%20Guide) | Velduil tegen Kerkuil in vlucht | Groot-Brittannië |
| VB_VELDUIL | [Vogelbescherming · Velduil](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/velduil) | ondervleugel, vleugelpunten, vleugelboeg, onderzijde, iris, jacht | Nederland en Europa |

### 11.1 B06-2 · nestjongen, vliegvlug, zelfstandig

| Bron | Passage | Mijlpaal |
|---|---|---|
| SOV_7350 | "nestjongenperiode circa 40 dagen"; "jongen na circa 60 dagen vliegvlug" | nestjongenperiode ≈ 40 d; vliegvlug ≈ 60 d |
| DJ_SKWN p. 20 | begin achtste week eerste vliegoefeningen; eind negende week vliegt een jong redelijk goed | vliegen leren week 8–9 |
| DJ_SKWN p. 21 | kop "Tiende week en later": "De jonge kerkuilen worden langzamerhand zelfstandig." | geleidelijk zelfstandig vanaf week 10 |
| BTO_KERKUIL | uitvliegen 52,5–60,58 d | Britse brongegevens, sluit aan bij ≈ 60 d |

App `fledging`: was "50–60 dagen", nu "Nestjongenperiode circa 40 dagen; vliegvlug na circa 60 dagen; vanaf de tiende week geleidelijk zelfstandig". De drie waarden beschrijven verschillende mijlpalen; het oude enkelvoudige bereik verwarde ze.

### 11.2 B06-1 · gewicht

| Bron | Waarde | Status |
|---|---|---|
| DJ_SKWN p. 8 | volwassen "300-400 gram (gem. 330 g)" | **app: ca. 300–400 g** (soortindicatie, Nederland) |
| DJ_SKWN p. 25 | vrouwtjes over het algemeen zwaarder dan mannetjes, vooral in de broedtijd | geen bereik per geslacht |
| BTO_KERKUIL | volwassen gemiddeld 337,3 g (280–420 g) | Britse brongegevens; niet meer in de app |
| NHM | 250–350 g | Britse brongegevens; niet gebruikt |

Open: gemeten bereiken per geslacht en per ondersoort (B06-1).

### 11.3 B06-3 en B06-4 · leefgebied en broedperiode

- `regions`: *stedelijk* verwijderd → `agrarisch`, `polder`. Gevolg: sp012 verschijnt niet meer onder het leefgebiedfilter **Stedelijk**. "Incidenteel in steden" blijft in `distribution` (SOV_7350).
- `period` blijft `feb–okt` als globale periode. In het bestaande veld `broods`: "Eileg meestal eind maart tot begin mei; tweede broedsels in juli–augustus; in muizenrijke jaren nesten tot in december" (SOV_7350: eileg eind maart–begin mei, vervolg juli–augustus, "zelfs tot in oktober-december (muizenpiekjaren)", "In muizenrijke jaren tot in december nesten"). DJ_SKWN p. 14: meeste paren leggen in april en mei; broeden kan in alle maanden bij optimaal voedselaanbod.

### 11.4 B06-5 en B06-6 · geluid en vorm

- `voice` gesplitst. Volwassen: langgerekte krijs, vaak in vlucht; geblaas op het nest en in vlucht (VB, NAT_BE). Nestjongen: sissend, "snurkend" bedelgeluid, vooral vroeg in de avond (BTO_OWLS); zacht sissend geblaas al op de eerste dag (DJ_SKWN p. 15). DJ_SKWN noemt geen snurken; de term komt uit BTO_OWLS.
- `fieldmarks` + "Lange, brede, afgeronde vleugels en een korte staart" (NHM "long, broad, rounded wings, a short tail"; DJ_SKWN p. 8 brede vleugels). Foto/3D-dossier §7 bijgewerkt.

### 11.5 B06-8 · tekstpaar Kerkuil ↔ Velduil, volwassen in vlucht

`guideComparisons.js`, `reciprocalText: true`, tab "Volwassen · in vlucht", drie rijen:

| Rij | Kerkuil | Velduil | Bron |
|---|---|---|---|
| Volwassen, in vlucht: ondervleugel | licht, zonder donkere vleugelpunten of polsvlek; bij vrouwtjes vaak gestippeld | licht, met zwart gestreepte vleugelpunten en een donkere vlek bij de vleugelboeg (pols) | BOS_ID (donkere onderkant vleugeltop en polsvlek als hoofdverschil); VB_VELDUIL; BZ_KERKUIL (vrouw gestippelde ondervleugeldekveren) |
| Borst en keel | wit tot geelbruin; hooguit fijne stippen | donkerder, vooral keel en bovenborst; onderzijde witachtig geel met donkere vlekken | BOS_ID (donkerder, vooral keel); VB_VELDUIL; VB_KERKUIL, NAT_BE |
| Kop en ogen (dichtbij) | witte hartvormige gezichtssluier; zwarte ogen; geen oorpluimen | zwavelgele iris met zwarte omranding; korte oorpluimpjes vaak niet zichtbaar | BOS_ID ("black and yellow eyes", oorpluimen vaak niet zichtbaar); BTO_OWLS; VB_VELDUIL; NAT_BE |

Overlap in de tip: beide jagen langzaam en laag boven open terrein (BOS_ID; VB_VELDUIL "jaagt laag boven de grond"); Velduil ook overdag, Kerkuil soms overdag (NAT_BE); in het donker lijkt een Kerkuil alleen licht als hij aangelicht wordt (BOS_ID). Afgeleid: "zonder donkere vleugelpunten of polsvlek" bij Kerkuil volgt uit BOS_ID, dat die kenmerken als het verschil met Velduil noemt.

Weergave (`b06/r1/`): sp012 → eerste suggestie Velduil; sp255 → eerste suggestie Kerkuil; kolomvolgorde volgt de geopende soort; eerste rij draagt kleed en kijkhoek; tab "Volwassen · in vlucht" onder *Meer gecontroleerde kenmerken* (zelfde herhaling als B05-6). 320 en 390 px: geen paginaoverloop, geen tabeloverloop, 0 paginafouten. "Ondervleugeldekveren" ingekort na de eerste 390-px-opname (brak midden in het woord). Op 320 px breken lange woorden nog in de smalle kolommen (B06-11).

### 11.6 Controles R1

| Controle | Uitkomst |
|---|---|
| Node `tests/*.mjs` | 76/76 (ook na de laatste celtekst) |
| `build_life.py`; `build_knowledge.py --check` | gelijk aan de bron; 108 profielen, ongewijzigd |
| negen bestaande soort-, vergelijkings- en kaarttests | geslaagd; `test_guide_3d_comparison` en `test_lookalike_r11_browser` opnieuw geslaagd na de laatste celtekst |
| 597 soorten t.o.v. `a2932c0` | suggesties alleen sp012 ([] → sp255) en sp255 ([] → sp012); vergelijkingsinhoud alleen sp012 en sp255; soortrecord alleen sp012; 0 fouten |
| Tijdelijke testartefacten | teruggezet vóór commit |

### 11.7 Gewijzigde bestanden R1

| Bestand | Wijziging |
|---|---|
| `src/data/species.js` | sp012: regions zonder stedelijk; fieldmarks vleugel/staart; gewicht ca. 300–400 g |
| `tools/species/species_life.json` → `src/data/speciesLife.js` | sp012: fledging (mijlpalen), broods (eileg en uitloop), voice (volwassen/jongen) |
| `src/features/species/guideComparisons.js` | nieuw tekstpaar Kerkuil ↔ Velduil, volwassen in vlucht |
| `docs/catalogus/b06/r1/` | browserbeelden beide richtingen 320/390 |
| dossier, register | B06-R1 |

Ongewijzigd: ontwerp, appwerking, suggestielogica, kaartdata, generatoren, tests, media, `APP_VERSION`, statusvelden, sp255-soortrecord.

## 12. Eigenaarakkoord B06-R1 (08-12-2026)

De eigenaar heeft akkoord gegeven om vanuit B06-R1 verder te gaan. Werkcheckpoint: `4c10fda1e68666378c898caebc6c49194650f112`, CI 64/64. Open punten B06-1, B06-7, B06-9, B06-10, B06-11 en B01-8 blijven open met hun bewijsstatus. Appintegratie: sp012 zit nog niet in een appkandidaat (1.27.193 bevat sp001–sp011); opname volgt in de eerstvolgende geautoriseerde appintegratie.
