# Cataloguscontrole 597 · batch B09 · sp015 (Ransuil)

| | |
|---|---|
| Spoor | Cataloguscontrole 597 (eigenaaropdracht B09, 09-12-2026) |
| Basis en herstelpunt | `c4c5b19dd5d2d2bfcbbe9941af417a742003a3c6` (B08, CI 64/64, onafhankelijk gecontroleerd) → afronding B08 `6574c346d5fb465dc8312bf0ff19ba9740b0cfa6` (werkcheckpoint) |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief |
| Omvang | sp015 en de direct betrokken vergelijkingsdatablokken (Bosuil–Ransuil, nieuw Ransuil–Velduil). Volgende soort: sp016 Grote Bonte Specht |
| Status | **DRAFT — wacht op onafhankelijke controle en eigenaarakkoord** · 15/597 behandeld · 14 geaccepteerd · 0 volledig geverifieerd · release HOLD |

## 1. Inventaris vóór de wijziging (app op `6574c34`, 390 px)

Sp015 heeft geen gidsfoto en dus geen kennisprofiel (KB-01). Overzicht, maten, kleden, verspreiding en leefgebied komen uit `species.js`; Leefwijze en Zang en roep uit `species_life.json` → `speciesLife.js`. Geen ander veld krijgt voorrang. Vrouwtje en jaarling waren leeg; juveniel "Grijzig; korte oorpluimen zichtbaar". Bestaande vergelijking: Bosuil–Ransuil (B07); eerste suggestie sp015 → sp013. Vóór-bewijs: `b09/sp015-*-voor-390.png`, `b09/sp015-voor.json`, `b09/sp255-*-voor-390.png`, `b09/sp255-voor.json`.

## 2. Bronnen (raadpleegdatum 09-12-2026)

| Code | Bron | Gelezen | Toepasbaarheid |
|---|---|---|---|
| SOV_7670 | [Sovon · Ransuil](https://stats.sovon.nl/stats/soort/7670) | broedpopulatie, trend, winter, Rode Lijst, verspreiding, habitat, nest, eileg, legsel, broedduur, nestjongenfase, vliegvlug, broedsels, winterroest, herkomst, uitzwerven jongen, oorzaken | Nederland |
| VB_RANSUIL | [Vogelbescherming · Ransuil](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/ransuil) | maten, oorpluimen, ogen, gezichtssluier, boven- en onderzijde, roepen man/vrouw/jongen, houding bij gevaar, leefgebied, voedsel, voortplanting, trek, status, gelijkende soorten (Oehoe, Velduil) | Nederland |
| BOL2010 | [Bol 2010, Geslacht- en leeftijdsbepaling van Ransuilen, *Uilen* 2010: 60–69](https://www.vogelbescherming.nl/docs/b2956a9e-e8c9-4a55-8481-5914e1e33ee5.pdf) | ondervleugeldekveren m/v, vleugellengte, gewicht m/v (NL-vangsten), binnenklauw, banden armpennen per leeftijd, winterslaapplaatsen, voedsel (85 % veldmuis) | Nederland (Zuid- en Noord-Holland, 1993–2010) |
| BZ_07670 | [Blasco-Zumeta & Heinze · Long-eared Owl](https://www.blascozumeta.com/specie_files/07670_ENG_Asio_otus_aranzadi.pdf) | 35–39 cm, kleuren, oranje ogen, Velduil-vergelijking, sexen (armpennen, alula, ondervleugeldekveren), leeftijd, rui, waarschuwingen | Spanje |
| NAT_BE_AO | [Naturalis Birds of Europe · Asio otus](https://birds-europe.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/nsr_taxon.php?id=130739) | 36 cm, gezichtssluier, nachtactief, winterroesten (groenblijvend), houding bij verstoring, nest, roep, jachthabitat, voedsel | Europa |
| NAT_BE_AF | [Naturalis Birds of Europe · Asio flammeus](https://birds-europe.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/nsr_taxon.php?id=130740) | verschillen met Ransuil: ondervleugeltop, witte achterrand, ogen, oorpluimen, vlucht, dagactiviteit | Europa |
| BRIS_AO | [Naturalis BRIS · Asio otus](https://bris.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/nsr_taxon.php?id=112407) | "Weight: male 245 g (178-314), female 279 g (210-342) (Dunning, 1993)" | Europa |
| BTO_BF | [BTO BirdFacts · Long-eared Owl](https://www.bto.org/learn/about-birds/birdfacts/long-eared-owl) | gewicht 5–95 %: m 186–329, v 245–365 g; legsel 3–4; broedduur 28; uitvliegen 28,5–33,5 d | Groot-Brittannië |
| BOS_ID | [Barn Owl Survey · Identification Guide](https://www.barnowlsurvey.org.uk/portal/p/Identification%20Guide) | Ransuil vs Velduil: ogen, oorpluimen (in vlucht meestal niet zichtbaar), polsvlek, nachtactief | Groot-Brittannië |
| STONE_U5 | [STONE · Uilen 5, "Piepende schommels"](https://www.steenuil.nl/userfiles/UILEN5_Piepende_schommels.pdf) | roep jonge Ransuil "lijkt sterk op een piepende schommel", actief na het donker | Nederland |
| HVJ2017 | [Het Vogeljaar 2017, 65(4)](https://natuurtijdschriften.nl/pub/1000617/HVJ2017065004001.pdf) | nestjongen en takkelingen met halfdonzig nestkleed (uilen algemeen) | algemeen |
| GBIF | api.gbif.org, taxonKey 2497306 "Asio otus (Linnaeus, 1758)", ACCEPTED | §6 | Nederland |
| ANWB | — | **NOT TESTED** | — |

## 3. Wijzigingen per veld

| Veld | Was | Nu | Bron | Tabblad |
|---|---|---|---|---|
| `regions` | bos, agrarisch, heide | **ongewijzigd** | SOV kleine bosjes en agrarisch cultuurland; VB o.a. heiden; VB noemt ook duinen, parken en moerassen (één bron) → B09-4 | Waar |
| `fieldmarks` | "Lange oorpluimen, oranje ogen, slanker dan Bosuil." | slank, oorpluimen omhooggericht, oranjegele ogen, boomschors-bovenzijde, roestgele gestreepte onderzijde; oorpluimen in vlucht meestal niet zichtbaar; houding bij verstoring | VB, BOS_ID, NAT_BE_AO | Herkenning → Snel herkennen |
| Lengte | 35–37 cm | ca. 35–37 cm | VB; NAT_BE 36; BZ 35–39 | overzicht |
| Spanwijdte | 84–95 cm | **ca. 90–100 cm** | VB (enige gelezen bron; 84–95 zonder bron) → B09-1 | overzicht |
| Gewicht | 178–435 g | **ca. 180–340 g** | BRIS (Dunning): man 178–314, vrouw 210–342; BTO 186–365 (5–95 %, Brits); BOL2010 NL-gemiddelden man 240–265, vrouw 285–310. 435 g zonder bron | overzicht |
| `adult_m` | "Bruin met donker streeppatroon; …; grijsbruin gezichtsschijf" | kleur, boomschors-bovenzijde, gestreepte onderzijde, slagpennen, staart, oorpluimen, ogen, gezichtssluier met witte veren langs de snavel | VB, BZ, NAT_BE_AO | Herkenning → Mannetje |
| `adult_f` | leeg | sexen per kenmerk: ondervleugeldekveren, binnenvlag armpennen; gezicht/lichaam geen veilig kenmerk; gewicht NL met overlap; zichtbaarheid | BOL2010, BZ | Herkenning → Vrouwtje |
| `juv` | "Grijzig; korte oorpluimen zichtbaar" | halfdonzig nestkleed; nest na ≥ 20 d, nog niet vliegvlug; vliegvlug 33–35 d; handkenmerken (dekveren, laatste band, armpennen, staartpunten); sexen als volwassen | HVJ2017, SOV, VB, BZ, BOL2010 | Herkenning → Juveniel |
| `jaarling` | leeg | eerste winter met juveniele slag- en staartpennen; na eerste volledige rui soms jeugdarmpennen; onderbroken rui | BZ, BOL2010 | Herkenning → Jaarling |
| `distribution` | "Broedt in kleinere bossen; 's winters in groepen in populieren" | landschappen, 2100–3000 paar (2018–2020), afname per periode, oorzaken, winterroest oktober–maart op landschapsniveau (groenblijvend, tuinen en parken), wintergasten | SOV, NAT_BE_AO, BOL2010 | Waar → Leefgebied |
| `nest` | "Oud kraaien- of eksternest in een naaldboom" | oud nest, bij voorkeur Ekster of Zwarte Kraai, ook roofvogels ("naaldboom" zonder bron) | SOV, NAT_BE_AO | Leefwijze |
| `eggs` | 4–6 | "Meestal 4–5, tot 8 in voedselrijke jaren; eileg half maart tot half april, in muizenjaren soms vanaf eind februari" | SOV; VB 4–6 (tot 8); BTO 3–4 (Brits) | Leefwijze |
| `incubation` | 27–28 dagen | ongewijzigd | SOV; BTO 28 | Leefwijze |
| `fledging` | "21–24 dagen (takkelingen)" | nest na ≥ 20 d, nog niet vliegvlug; vliegvlug na 33–35 d; daarna zelfstandig | SOV, VB | Leefwijze |
| `broods` | 1 | ongewijzigd | SOV; BTO 1 (uitzonderlijk 2) | Leefwijze |
| `diet` | "Vooral veldmuizen; ook kleine vogels" | woelmuizen, vooral veldmuizen; ook kleine vogels | VB, NAT_BE_AO, BOL2010 | Leefwijze |
| `behaviour` | "In de winter in groepen op gezamenlijke slaapplaatsen in dichte bomen" | strikt nachtactief; jachthabitat; rust overdag in bomen; houding bij verstoring; winterroest oktober–maart | NAT_BE_AO, BOS_ID, VB, SOV | Leefwijze |
| `migration` | "Standvogel; in de winter extra vogels uit het noorden" | adulten nabij broedplaats; jongen soms honderden km; wintergasten Noord-Europa en Rusland | SOV | Leefwijze |
| `voice` | "Laag, zacht "hoe" om de 2–3 seconden; jongen piepen als een roestig scharnier" | man laag "hoe" (broedseizoen); vrouw vibrerend "weeeh" bij nest; in vlucht "tik" en vleugelklappen; jongen "kie-jèè", als een piepende schommel, na het donker. Interval "om de 2–3 seconden" zonder bron | VB, NAT_BE_AO, STONE_U5 | Herkenning → Zang en roep |
| Status, maanden, frequentie, broedvogel, Rode Lijst | Standvogel, ook wintergast · jan-dec · vrij-algemeen · ja · Kwetsbaar | **ongewijzigd, bevestigd** | SOV, VB | — |

Na-bewijs: `b09/sp015-*-na-390.png`, `b09/sp015-na.json`. Alle nieuwe teksten zijn teruggevonden; "populieren" staat niet meer in de app.

## 4. Geslacht, leeftijd en rui per kenmerk

| Kenmerk | Man | Vrouw | Zichtbaarheid |
|---|---|---|---|
| Ondervleugeldekveren | duidelijk wit (jonge mannen tot ca. 10 % bruin gevlekt) | bruin tot bleek oker | hooguit bij goed zicht van onderen of op een scherpe vluchtfoto (afgeleid; BOL2010 en BZ beschrijven het op de hand) |
| Binnenvlag armpennen (basis) | witachtig | oker | hand |
| Alula (langste veer) | witachtige buitenrand, tot drie banden | okerkleurige rand, meestal vier banden | hand (BZ) |
| Gewicht NL-vangsten | gem. 240–265 g | gem. 285–310 g | hand; overlap |
| Binnenklauw | < 5,2 cm | > 5,2 cm | hand; nauwelijks overlap (BOL2010) |
| Gezichts- en lichaamskleur | — | — | geen veilig kenmerk door overlap (BZ) |

| Leeftijd | Kenmerk | Bron |
|---|---|---|
| Juveniel / eerste winter | handpendekveren 3–4 banden; laatste donkere band op handpennen dicht bij de punt; armpennen 7–8 banden (BZ) of 6 banden op armpennen 3–6 (BOL2010, telwijze verschilt); staartpunten wit of grijs | BZ, BOL2010 |
| Na eerste volledige rui | alleen herkenbaar aan achtergebleven jeugdarmpennen (mengsel 6- en 4/5-bandige veren, BOL2010) | BZ, BOL2010 |
| Volwassen | handpendekveren 2–3 banden; laatste band ver van de punt; armpennen 5–6 (BZ) of 4 (BOL2010) banden; grijze gevlekte staartpunten | BZ, BOL2010 |
| Rui | volledige rui na het broeden, meestal klaar in oktober; gedeeltelijke rui jong: lichaams- en dekveren; sommige vogels onderbreken de slagpenrui | BZ |

## 5. Vergelijken

| | Vóór | Na |
|---|---|---|
| Suggesties sp015 | Bosuil | Bosuil, Velduil |
| Suggesties sp013 | Ransuil | Ransuil (ongewijzigd) |
| Suggesties sp255 | Kerkuil | Kerkuil, Ransuil |

Bosuil–Ransuil: rijen ongewijzigd; Ransuil-tekst in de soortkop gecorrigeerd van "vaak in naaldbomen" naar "bij voorkeur in groenblijvende bomen" (NAT_BE_AO "Prefers however 'evergreens'"; BOL2010 "groenblijvende bomen en struiken").

Nieuw: `Ransuil en Velduil · volwassen · in vlucht` (tab "Volwassen · vlucht en kop"), na het paar Kerkuil–Velduil zodat de eerste suggesties gelijk blijven:

| Rij | Ransuil | Velduil | Bron |
|---|---|---|---|
| Volwassen, van onderen in vlucht: vleugeltop en achterrand | donkere vleugeltop minder scherp afgezet; geen witte achterrand | scherper afgezette donkere vleugeltop; witte achterrand (minder duidelijk bij lichte vogels) | NAT_BE_AF "more clear cut dark tips on underwings", "white trailing edge"; BZ "black tips on wings"; Ransuilkant afgeleid |
| Onderzijde | licht roestgeel met donkere lengtestrepen | lichter, meer geelachtig wit; donker vooral op keel en borst | NAT_BE_AF, VB_RANSUIL, BOS_ID |
| Kop en ogen (dichtbij) | oranjegele ogen; lange oorpluimen, zittend soms zichtbaar | gele ogen in donkere vlekken tegen licht gezicht; oorpluimen zeer kort | NAT_BE_AF, BOS_ID, VB, BZ |

Overlap in de tip: beide een donkere polsvlek (BOS_ID) en vaak lastig te onderscheiden (NAT_BE_AF); dagjacht wijst op Velduil. Oehoe (VB noemt hem als gelijkende soort; NAT_BE "Resembles a miniature Eagle Owl") niet uitgewerkt: geen gelezen passage met verschillen per kijkhoek, en het grootteverschil maakt verwarring in het veld weinig waarschijnlijk (B09-5).

Beide paren in beide richtingen op 320 en 390 px: kolomvolgorde volgt de geopende soort, 0 paginafouten, geen overloop (`b09/paar/`). Op 320 px breekt "lengtestrepen" midden in het woord (B06-11).

## 6. Kaart sp015

Bewijs: `b09/kaartcontrole_gbif_maanden.json`. Taxon 2497306 ACCEPTED; peildata jaarrond 08-11-2026, maand 03-12-2026, GBIF 09-12-2026. Geen locaties of individuele waarnemingen vastgelegd.

| Laag | Uitkomst |
|---|---|
| Maandtotalen | 12/12 binnen de band (GBIF 1359) |
| Maandlaag per vak | 1039 (11 in 7–28) en 1103 (36 in 33–45) passen; 1168 488 tegen 492; 1102 59–71 tegen 30 en 1166 39–63 tegen 84 |
| Jaarrondlaag | som 1300 tegen 1359; 5/5 vakken afwijkend (1168 −4, 1102 +37, 1166 −37, 1039 +20, 1103 −11) |
| Duiding | 1102 ligt direct boven 1166: samen GBIF 114, jaarrond 114, maandlaag 98–134. Aanwijzing voor een mogelijke vakverschuiving, nu ook in de maandlaag. Zelfde vakpaar 1039/1103 als bij Steenuil. Tellingen met verschillende peildata stellen oorzaak en volledigheid niet vast |
| Wijzigingen | geen kaartdata; onder B01-8 (B09-6) |

## 7. Soortdossier voor eigen foto's en 3D

**sp015 Ransuil** — ca. 35–37 cm, spanwijdte ca. 90–100 cm, ca. 180–340 g (vrouw gemiddeld zwaarder; overlap). Slank, lange oorpluimen.

| Kleed · kijkhoek | Moet zichtbaar zijn | Houding |
|---|---|---|
| Volwassen · zittend, voorzijde | oranjegele ogen; contrastrijke ronde gezichtssluier met bijna witte veren langs de snavel; lange oorpluimen; onderzijde licht roestgeel met donkere lengtestrepen | ontspannen of, bij verstoring, lang en dun met opgezette oorpluimen en aangedrukte veren |
| Volwassen · rug | bovenzijde gemarmerd als boomschors | — |
| Volwassen · in vlucht van onderen | donkere polsvlek; vleugeltop minder scherp afgezet dan bij Velduil; geen witte achterrand; oorpluimen meestal niet zichtbaar | — |
| Man · ondervleugel | dekveren duidelijk wit | alleen bij goed zicht of scherpe foto |
| Vrouw · ondervleugel | dekveren bruin tot bleek oker | idem |
| Nestjong / takkeling | halfdonzig nestkleed, in de takken buiten het nest | — |
| Juveniel · vleugel en staart (hand) | handpendekveren 3–4 banden; laatste band handpen dicht bij punt; witte of grijze staartpunten | hand of scherpe foto |
| Na eerste volledige rui · vleugel | mengsel jeugd- en volwassen armpennen | hand |

## 8. Bronverschillen en keuze

| Punt | Bronnen | Keuze |
|---|---|---|
| Spanwijdte | VB 90–100; app 84–95 zonder bron | VB (B09-1) |
| Gewicht | Dunning m 178–314 / v 210–342; BTO m 186–329 / v 245–365 (5–95 %); BOL2010 NL-gemiddelden m 240–265 / v 285–310 | Dunning-bereik, NL-gemiddelden per geslacht |
| Legsel | SOV 4–5; VB 4–6, tot 8; BTO 3–4 | SOV + VB-maximum |
| Nest verlaten / vliegvlug | SOV ≥ 20 d / 33–35 d; VB ≥ 3 weken / 5 weken; BTO uitvliegen 28,5–33,5 d | SOV |
| Trend | SOV sinds 1990 en laatste 12 jaar significante afname; VB sterke achteruitgang sinds midden jaren zeventig, > 5 %/jaar sinds 1990 | SOV; richting gelijk, grootte verschilt (B09-2) |
| Uitzwerven | SOV jongen soms honderden km; BOL2010 meeste vleugelgemerkte vogels hun leven binnen 10 km | beide waar voor andere groepen (jongen vs gemerkte vogels op slaapplaatsen); app volgt SOV |
| Armpennen-banden | BZ 7–8 vs 5–6; BOL2010 6 vs 4 (armpennen 3–6) | andere telwijze; app zegt "meer banden" |

## 9. Open punten B09

| ID | Punt | Vervolg |
|---|---|---|
| B09-1 | Spanwijdte alleen VB | Tweede bron |
| B09-2 | Trendgrootte VB (> 5 %/jaar) tegen SOV (< 5 %/jaar) | Open |
| B09-3 | Gidsfoto ontbreekt; geen kennisprofiel (KB-01) | Eigenaar |
| B09-4 | Leefgebiedlabels: VB noemt ook duinen, parken en moerassen; niet toegevoegd (één bron) | Eigenaar |
| B09-5 | Oehoe niet als paar: geen passage per kijkhoek | Open |
| B09-6 | Kaart: vakparen 1102/1166 (ook maandlaag) en 1039/1103 | Onder B01-8 |
| B09-7 | Ondervleugelkleur als veldkenmerk voor geslacht is afgeleid, niet expliciet in een bron | Open |
| B09-8 | ANWB NOT TESTED; EN/DE niet toetsbaar op deze tak | Bij integratie |
| B06-11 | Woordafbreking 320 px | Weergavebesluit |
| B01-8 | Kaartvakherbouw | Apart besluit |

## 10. Controles

| Controle | Uitkomst |
|---|---|
| Node `tests/*.mjs` | 76/76 PASS |
| `build_life.py`; `build_knowledge.py --check` | PASS (108 profielen, ongewijzigd) |
| `test_species_data`, `_detail`, `_redesign`, `test_f3_rev2_r01_browser`, `test_kennisbaseline_browser`, `test_soortaudit_browser`, `test_guide_3d_comparison`, `test_lookalike_r11_browser` | PASS |
| `test_aviandra_month_map` | 2/3 PASS; run 2 FAIL op dezelfde regel (r. 106, fotopositie na terugkeer uit Vogelfotografie). De test opent sp015 niet |
| 597 t.o.v. `6574c34` | record alleen sp015; suggesties sp015 ([sp013] → [sp013, sp255]) en sp255 ([sp012] → [sp012, sp015]); vergelijkingsinhoud sp013/sp015/sp255 (paar en kopregel); 0 fouten |
| Weergave vóór/na 390 px; paren 320/390 beide richtingen | PASS; 0 paginafouten, geen overloop |
| EN/DE | NOT TESTED op deze tak |
