# Cataloguscontrole 597 · batch B12 · sp018 (Zwarte Specht · *Dryocopus martius*)

| | |
|---|---|
| App | Aviandra |
| Spoor | Cataloguscontrole 597 (eigenaaropdracht B11-afronding + B12, 09-12-2026) |
| B11-werkcheckpoint en B12-basis | `9e9facb618ac0080b936cbeedd56bab87a9b1e8e` (B11-afronding; vorige herstelpunt `db567b2`, CI 64/64) |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief |
| Omvang | sp018: soortrecord, kennisprofiel, Leefwijze, vergelijkingsteksten Zwarte ↔ Groene Specht (zit en vlucht). sp019 is als record niet bewerkt. Kaart alleen gecontroleerd |
| Status | **DRAFT — kandidaat, wacht op onafhankelijke controle en eigenaarakkoord** · 18/597 behandeld · 17 geaccepteerd · 0 volledig geverifieerd · release HOLD |

## 1. Inventaris vóór de wijziging (Aviandra op `9e9facb`, 390 px)

| Scherm | Velden (bron in de code) | Bevinding |
|---|---|---|
| Overzicht | `fieldmarks`, `size` (alleen `guideReview.dimensions`: lengte, spanwijdte) | vlucht "rechte, flapperende vlucht" klopt met Vogelbescherming, maar zonder "als een Gaai/niet golvend"; gewicht 250–370 g stond in het record maar werd niet getoond en had geen herleidbare bron |
| Herkenning | `plumage.adult_m/adult_f/juv/jaarling`; kennisprofiel (summary, keyMarks, caution, critical, detail, voice) | man "Rood over de hele kruin", vrouw "achterkruin/achterhoofd": juist maar summier; juveniel en jaarling zonder veergroepen; roep- en roffeltekst onvolledig; geen balts |
| Leefwijze | `species_life.json`; kennisprofiel `status`, `life` | "eileg mrt–mei" en "24–31 dagen" = Vogelbescherming; Sovon zegt april–begin mei en 27–28; ouderzorg ontbrak; trend zonder wintergegevens |
| Waar | `regions` (bos), `distribution`, kennisprofiel `habitat` | "Vooral grotere naaldbossen met oude beuken" mengt leefgebied en nestboom en mist de zandgronden en de bosgrootte |
| Vergelijken | Zwarte–Groene zit (Verenkleed/Koptekening/Roep) en vlucht (Rug en stuit/Vluchtwijze) | rijlabels en rij 1 vastgezet in `test_f3_rev2_r01_browser.py` |

Eerste suggesties vóór: sp018 [sp019] · sp019 [sp018, sp113]. Vóór-bewijs: `b12/sp018-*-voor-390.png`, `b12/sp018-voor.json`, paren `b12/paar/voor/`.

Vastgezet door tests (F3), ongewijzigd:
- `keyMarks` en `quickPrimary` [0, 2];
- rijlabels en rij 1 van het zitpaar;
- rijlabels van het vluchtpaar.

## 2. Bronnen (raadpleging Claude 09-12-2026)

| Code | Bron | Gelezen passages | Reikwijdte |
|---|---|---|---|
| SOV_ZWARTE_SPECHT | [Sovon 8630](https://stats.sovon.nl/stats/soort/8630) (live) | Wat Sovon zegt:<br>- 700–1.100 broedparen (2018–2020);<br>- broedvogels vanaf 1990 significante afname (< 5 %/jaar), laatste 12 jaar significante toename (< 5 %/jaar);<br>- wintervogels vanaf 1980 en laatste 12 jaar: geen trend aantoonbaar; wintermaximum 2.000–3.000 (2012/13–2014/15);<br>- Rode Lijst "-";<br>- vestiging rond 1913 vanuit het oosten; nu "nagenoeg alle grotere bossen op de zandgronden van Oost- en Zuid-Nederland"; duinvestigingen uit de jaren zeventig verdwenen rond de eeuwwisseling;<br>- volwassen vogels blijven levenslang in één territorium; vanaf augustus verschijnen (vermoedelijk jonge) vogels buiten broedgebieden, maar waarnemingen op meer dan enkele tientallen kilometers zijn schaars;<br>- nest meestal in beuk, ook Amerikaanse eik, grove den, lariks; regelmatig nieuwe holen, in levende bomen soms jaren achtereen een oud hol;<br>- eileg april en begin mei; meestal 3–5 eieren; broedduur 12–14; nestjongen 27–28; jongen tot een maand na het uitvliegen gevoerd; één broedsel;<br>- leefgebied: grote bossen (> 100 ha) of kleinere bossen die daarmee verbonden zijn; vrijwel altijd dennenbos in het territorium; stobben met keverlarven en mierennesten essentieel | Nederland |
| VB_ZWARTE_SPECHT | [Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/zwarte-specht) (geen ophaaldatum) | Wat Vogelbescherming zegt:<br>- 45–55 cm, spanwijdte 64–68; man geheel rode kruin, vrouw alleen achterkruin;<br>- "vliegt als een gaai, flapperend in een rechte lijn en niet golvend zoals andere spechten";<br>- kru-kru-kru in vlucht; klaaglijke "kli-èèèhh" in zit; lachende roep in het voorjaar; lachend baltsgeluid in nawinter en voorjaar op frisse ochtenden, minder rond dan bij de Groene Specht; kauwachtige baltsgeluiden;<br>- roffel zwaar en hard, langzamer, langer en zwaarder dan bij de Grote Bonte Specht, als een mitrailleur;<br>- houtmieren en keverlarven; foerageert graag in jong naaldhout; schuw;<br>- uitgestrekte naaldbossen met beukenlanen; hakt elk jaar een nieuw nest;<br>- legtijd maart–mei; 3–5 eieren; 12–14; uitvliegen na 24–31 dagen; opening ovaal, door boomgroei soms rond;<br>- populatie "gestabiliseerd op 1.100–1.600 paren", de laatste jaren iets afnemend;<br>- standvogel; jongen zwerven;<br>- lijkt op Kauw, Groene Specht, Grote Bonte Specht en Zwarte Kraai | Nederland |
| NAT_ZWARTE_SPECHT | [Naturalis Birds of Europe](https://birds-europe.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/taxon.php?epi=207&id=130777) | Wat Naturalis zegt:<br>- 46 cm; snavel wittig hoornkleurig; man rode kap, vrouw klein rood vlekje op het achterhoofd;<br>- vlucht minder golvend, doet denken aan Gaai;<br>- "kruu kruu kruu" lager en trager dan bij Groene Specht; ook "whijeeeh";<br>- roffelt luid;<br>- vooral mieren en kevers, soms vruchten en zaden | Europa |
| BZ_ZS | [Blasco-Zumeta & Heinze 08630](https://blascozumeta.com/specie_files/08630_ENG_Dryocopus_martius_aranzadi.pdf) | volledig gelezen (Identification, Sexing, Ageing, Moult); geen biometrie, iris of herkomst. Zie §4 | Europa; herkomst niet vermeld |
| MNHN_ZS | [Cahiers d'Habitat Oiseaux, Pic noir](https://inpn.mnhn.fr/docs-web/docs/download/440892) (opgeslagen kopie) | Wat de Cahiers zeggen:<br>- man rood van voorhoofd tot nek, vrouw alleen nek;<br>- jongen bij uitvliegen bruinig, snavel korter en dikker; snavel wittig met donkere punt en rug; iris lichtgeel;<br>- 44–48 cm; 200–380 g;<br>- van ver lijkt hij op een Zwarte Kraai, maar met een andere vleugelslag en andere roep;<br>- roffel 1,5–2,5 s;<br>- eileg april–mei, broedduur 12, uitvliegen 27–28 (tot 31) dagen; ouders verdelen jongen; zelfstandig eind juli of augustus;<br>- jongen zwerven tientallen kilometers | Frankrijk |
| LPO_ZS | [LPO Tarn, Le Pic noir (P. Delgado)](https://tarn.lpo.fr/wp-content/uploads/2020/06/Le-Pic-noir-2.pdf) | 45–57 cm; 64–68 cm; 255–360 g | Frankrijk |
| ZTL_ZWARTE_SPECHT, JENNI_ZWARTE_SPECHT | bestaand | ZTL: lengte 45–55, spanwijdte 67–73. JENNI_ZWARTE_SPECHT staat sinds 12-11-2026 in het register (sexingsectie, niet door Claude in deze ronde gelezen) | — |
| Jenni et al. 2025 | [DOI](https://doi.org/10.1080/03078698.2025.2573475), [ResearchGate](https://www.researchgate.net/publication/399952614_Moult_ageing_and_sexing_of_European_Hoopoe_Bee-eater_Kingfisher_and_woodpeckers) | **Niet gelezen door Claude**: ResearchGate en DOI gaven op 09-12-2026 een client_error (en eerder een rate-limit). Zwarte Specht-sectie vanaf p. 65 volgens eigenaar | NOT TESTED |
| ANWB | — | niet geraadpleegd | NOT TESTED |
| Zoekfragmenten (niet actief gebruikt) | Wikipedia/Winkler 250–400 g; DREAL Grand Est 250–310 g; Strasbourg 300–350 g | alleen ter oriëntatie in §5 | — |

## 3. Wijzigingen per veld

| Veld · scherm | Oud | Nieuw | Bron |
|---|---|---|---|
| `fieldmarks` · Overzicht | "Grote zwarte specht met lichte snavel. Rechte, flapperende vlucht; de rode kopvlek onderscheidt man en vrouw." | "Grote, vrijwel geheel zwarte specht met een lange, lichte snavel. Vliegt flapperend in een rechte lijn, als een Gaai, niet golvend zoals andere spechten. De omvang van het rood op de kruin onderscheidt man en vrouw." | VB, NAT |
| `size.weight` · Overzicht | "250–370 g" (niet getoond, bron onbekend) | "ca. 230–370 g", nu getoond (`guideReview.dimensions` + `weight`) | MNHN_ZS 200–380, LPO_ZS 255–360; norm §1.1 |
| `guideReview` | 2 bronnen, note "Onbevestigde maten … blijven leeg", dimensions lengte/spanwijdte | + Sovon, MNHN, LPO; note met B12-onderbouwing gewicht; datum 09-12-2026; dimensions + weight | — |
| `plumage.adult_m` · Herkenning | "Rood over de hele kruin." | rood van voorhoofd tot achterhoofd; glanzend blauwzwart; snavel wittig met donkere punt en rug; iris lichtgeel (van dichtbij) | VB, MNHN, BZ ("bright bluish black") |
| `plumage.adult_f` · Herkenning | "Rood beperkt tot achterkruin/achterhoofd." | "Rood alleen op de achterkruin; voorkruin en voorhoofd zwart. Verder als het mannetje." | VB, BZ, NAT, MNHN |
| `plumage.juv` · Herkenning | "Zwart en rood matter …; omvang rode kruinvlek verschilt ook bij jonge mannetjes en vrouwtjes." | Wat er nu staat:<br>- matter zwart, bij het uitvliegen min of meer bruinig, rood minder fel;<br>- geslacht ook bij jongen aan de omvang van het rood;<br>- snavel korter en ogenschijnlijk dikker;<br>- alleen in de hand: 10e handpen met brede top, 16–28 mm voorbij de handpendekveren | BZ, MNHN |
| `plumage.jaarling` · Herkenning | "Eerste herfst/tweede voorjaar kan ruicontrast in vleugelveren hebben …" | Wat er nu staat:<br>- periode: vanaf de gedeeltelijke jeugdrui in het 1e kalenderjaar tot het voorjaar van het 2e kalenderjaar;<br>- vernieuwd: lichaam, handpennen, kleine en middelste dekveren, staart;<br>- nog juveniel: grote dekveren, binnenste handpendekveren, armpennen;<br>- de ruigrens is alleen op een scherpe detailfoto of in de hand te zien; volwassen vogels hebben geen ruigrens;<br>- het geslacht volgt uit het rood, niet uit de rui | BZ |
| `distribution` · Waar | "Vooral grotere naaldbossen met oude beuken of andere dikke nestbomen." | Wat er nu staat:<br>- leefgebied: grotere bossen op de zandgronden van Oost- en Zuid-Nederland, > 100 ha of daarmee verbonden, naaldbos met beukenlanen;<br>- nestbomen apart: dikke bomen, meestal beuk, ook Amerikaanse eik, grove den, lariks;<br>- foerageren: stobben | SOV, VB |
| Leefwijze `period` | "eileg mrt–mei" | "eileg april–begin mei (Sovon; Vogelbescherming: maart–mei)" | SOV, VB |
| Leefwijze `fledging` (Jongen in nest) | "24–31 dagen" | "27–28 dagen (Vogelbescherming: 24–31)" | SOV, VB |
| Leefwijze `nest` | "Grote, zelfgehakte holte in dikke boom, vaak beuk; opening meestal ovaal." | Wat er nu staat:<br>- meestal beuk, ook Amerikaanse eik, grove den, lariks;<br>- opening ovaal, door boomgroei soms rond;<br>- regelmatig een nieuwe holte, maar een oude holte in een levende boom kan jaren achtereen dienen | SOV, VB |
| Leefwijze `diet` | "Vooral houtmieren en keverlarven uit hout." | gespecialiseerd in houtmieren; ook keverlarven uit dood hout; soms vruchten en zaden | VB, NAT |
| Leefwijze `behaviour` | "Hakt grote gaten …; groot territorium." | Wat er nu staat:<br>- foerageert in jong naaldhout;<br>- schuw;<br>- volwassen vogels blijven levenslang in hun territorium;<br>- na het uitvliegen verdelen de ouders de jongen en voeren ze tot ongeveer een maand | VB, SOV, MNHN |
| Leefwijze `migration` | "Standvogel; jongen zwerven …" | Standvogel; jongen zwerven vanaf augustus; meer dan enkele tientallen kilometers is schaars | SOV, VB |
| Leefwijze `voice` | "Vliegend herhaald kru-kru; zittend langgerekt kli-èèèhh. In voorjaar lachende roep; zware, lange roffel." | Wat er nu staat:<br>- kru-kru-kru in vlucht;<br>- ver dragende, klaaglijke kli-èèèhh in zit;<br>- lachend baltsgeluid in nawinter en voorjaar op frisse ochtenden, minder rond dan bij de Groene Specht;<br>- kauwachtige baltsgeluiden;<br>- roffel hard, lang, zwaar en langzamer dan bij de Grote Bonte Specht, als een mitrailleur | VB |
| Eieren 3–5, broedduur 12–14, broedsels 1 | — | bevestigd, ongewijzigd | SOV, VB |
| Maandveld broedperiode `months` (mrt–mei) | — | ongewijzigd (VB); afwijking Sovon onder B12-3 | — |
| Kennisprofiel `detail` | 2 items | Wat er nu staat:<br>- geslacht geldt ook bij jongen;<br>- leeftijd jong (matter, bruinig, handpen in de hand);<br>- nieuw item over de ruigrens na de jeugdrui | + BZ_ZS, MNHN_ZS |
| Kennisprofiel `voice` | vlucht, zitroep, roffel | teksten aangescherpt; nieuw: balts | VB |
| Kennisprofiel `status` trend | "nam sinds 1990 af … laatste twaalf meetjaren toe" | + significantie per periode; wintervogels geen trend | SOV |
| Kennisprofiel `life` | voedsel, broeden | voedsel + stobben/naaldhout; broeden met eileg, 12–14, 27–28, ouderzorg; nieuw item trek | SOV, VB, NAT |
| Kennisprofiel `habitat` | "Vooral grotere bossen met oude dikke bomen …" | bosgrootte, zandgronden, naaldbos met beukenlanen; nest meestal in dikke beuk; stobben | SOV, VB |
| Kennisprofiel `basis` | geen gewicht | biometrie gewicht (MNHN + LPO, display "ca. 230–370 g"); `size`-tekst met gewicht | KV-13/KV-14 PASS |
| Kennisprofiel `discrepancies` | leeg | aantal broedparen, eileg/nestjongen, nieuwe holte, lengte (§6) | — |
| Kennisprofiel `open` | o.a. "Gewicht vraagt nog …" | gewichtpunt verwijderd (opgelost); fotopunten behouden | — |
| Kennisprofiel `_sources` | — | + BZ_ZS, MNHN_ZS, LPO_ZS (495 bronnen) | — |

## 4. Kleed, leeftijd en geslacht (gescheiden)

**Geslacht** (geldt voor jong en volwassen, BZ: "Juveniles and adults can be sexed by size of the red patch on crown"):

| Geslacht | Kenmerk | Op afstand | Bron |
|---|---|---|---|
| Man | rood over de hele kruin, van voorhoofd tot achterhoofd | ja, bij zicht op de kruin van opzij | VB, BZ, MNHN |
| Vrouw | rood alleen op de achterkruin; voorkruin zwart | ja, maar kijkhoek bepalend (van achteren lijkt het rood groter) | VB, BZ, NAT |

**Leeftijd:**

| Leeftijd | Kenmerk | Zichtbaarheid | Bron |
|---|---|---|---|
| Juveniel (1e kj, tot de jeugdrui) | matter zwart, bij het uitvliegen min of meer bruinig; rood minder fel | veld, goed licht | BZ, MNHN |
| Juveniel | snavel korter en ogenschijnlijk dikker | dichtbij | MNHN |
| Juveniel | 10e handpen: brede top, rechte of bolle binnenvlag, 16–28 mm voorbij de handpendekveren | alleen in de hand | BZ |
| 1e kj herfst – 2e kj voorjaar | vernieuwd: lichaam, handpennen, kleine en middelste dekveren, staart; juveniel: grote dekveren, binnenste handpendekveren (soms buitenste vernieuwd), armpennen → ruigrens | scherpe detailfoto van de vleugel of in de hand | BZ |
| Volwassen | glanzend blauwzwart, geen ruigrens; 10e handpen smalle top, holle binnenvlag, 3–17 mm voorbij de handpendekveren | ruigrens: detailfoto; handpen: in de hand | BZ |
| Volwassen | iris lichtgeel | dichtbij | MNHN (Frankrijk, één bron) |

Timing van de jeugdrui staat bewust niet in de app. BZ zegt "usually finished early November"; Jenni et al. is niet door Claude gelezen (B12-1).

## 5. Maten

| Maat | Aviandra | Bronwaarden | Beoordeling |
|---|---|---|---|
| Lengte | ca. 45–55 cm | VB 45–55; ZTL 45–55; BZ 45–48; MNHN 44–48; NAT 46; LPO 45–57 | Norm §1.1 (VB + ZTL). Ongewijzigd |
| Spanwijdte | ca. 65–70 cm | VB 64–68; ZTL 67–73; LPO 64–68 | Norm §1.1 (VB + ZTL). Ongewijzigd |
| Gewicht | **ca. 230–370 g** (was 250–370 g, niet getoond, bron onbekend) | MNHN 200–380; LPO Tarn 255–360. Geslacht, steekproef en meetmethode niet vermeld. Fragmenten ter oriëntatie: Wikipedia (Winkler) 250–400, DREAL Grand Est 250–310 | Norm §1.1: gemiddelde (227,5–370) → ca. 230–370 g. Twee Franse uitgevers; geen Nederlandse bron (B12-2) |
| Formaat zonder referentie | — | NAT "largest European woodpecker"; MNHN grootte vergelijkbaar met Zwarte Kraai | bestaand kenmerk "duidelijk groter" blijft (F3) |

## 6. Bronverschillen

| Onderwerp | Bronnen | Keuze in Aviandra |
|---|---|---|
| Broedparen | Sovon 700–1.100 (2018–2020); VB "1.100–1.600, gestabiliseerd", in tabel ook 700–1.100 | Sovon |
| Eileg | Sovon april–begin mei; VB maart–mei; MNHN april–mei | Sovon, VB tussen haakjes; maandveld VB ongewijzigd |
| Nestjongen | Sovon 27–28; VB 24–31; MNHN 27–28 (tot 31) | Sovon, VB tussen haakjes |
| Nieuwe holte | Sovon "regelmatig", hergebruik in levende bomen; VB "elk jaar" | Sovon |
| Lengte | BZ 45–48, MNHN 44–48, NAT 46 tegen VB/ZTL 45–55 | normband |
| Iris | MNHN lichtgeel; overige gelezen bronnen noemen geen iris | MNHN, één bron |

## 7. Vergelijken

| Vergelijking | Wijziging | Bron |
|---|---|---|
| Zwarte ↔ Groene · zit | Kopregel Zwarte: "…met lichte snavel; vliegt flapperend in een rechte lijn; kru-kru-kru in vlucht, klaaglijke kli-èèèhh in zit". Rij Koptekening Zwarte: "Mannetje: rood van voorhoofd tot achterhoofd; vrouwtje: alleen de achterkruin rood". Rij Roep Zwarte: "Kru-kru-kru in vlucht, klaaglijke kli-èèèhh in zit; lachende baltsroep minder rond". Tip: lachroep bij beide in nawinter/voorjaar, bij Zwarte minder rond; vlucht- en zitroep wijzen op Zwarte; koptekening van opzij; in tegenlicht kan ook een Groene donker lijken. Rij Verenkleed en Groene-kant ongewijzigd | VB, NAT |
| Zwarte ↔ Groene · vlucht | Kopregel Zwarte: "Vliegt flapperend in een rechte lijn, als een Gaai". Rij Vluchtwijze Zwarte: "Flapperend in een rechte lijn, niet golvend". Tip: + "de Zwarte Specht vliegt flapperend en recht, de Groene golvend". Groene-kant ongewijzigd | VB, NAT |

Wanneer helpt de vluchtwijze? Alleen bij doorvlucht over meerdere vleugelslagen. Van ver lijkt een vliegende Zwarte Specht op een Zwarte Kraai, maar met een andere vleugelslag en andere roep (MNHN). Er bestaat geen vergelijkingspaar met Zwarte Kraai of Kauw; dat staat bij B12-12.

Wat afstand, kijkhoek en tegenlicht beperken:
- rug en stuit zijn alleen te beoordelen als de vogel draait;
- in tegenlicht valt kleur weg;
- het rood van het vrouwtje lijkt van achteren groter;
- iris en snavelpunt zijn alleen dichtbij te zien.

**Suggesties:**
- vóór: sp018 [sp019] · sp019 [sp018, sp113]
- na: gelijk
- op de suggestielijst: 0 effecten (597-vergelijking)

**Rolcontrole** (`b12/paar/rolcontrole.json`, beide richtingen, 320 en 390):

| Rol | Getoonde tabel | Klopt |
|---|---|---|
| Mannetje | zitpaar | ja |
| Vrouwtje | zitpaar; rij Koptekening behandelt beide geslachten | ja |
| In vlucht | vluchtpaar | ja |
| Juveniel | zitpaar (volwassen), tabelkop "Mannetje" | **nee** (geen jongepaar; bestond al op de basis; appspoor B12-7, zie B10-7/B11-7) |

De beperking door B12-7 raakt geen B12-tekst: de koptekening, de roep en de tip zijn ook onder Mannetje en Vrouwtje zichtbaar.

Bewijs:
- vóór (basis `9e9facb`): `b12/paar/voor/paren.json` en schermen;
- na: `b12/paar/paren.json` en `b12/paar/sp018-sp019-r{0..3}-{320,390}.png`, `sp019-sp018-*`.

## 8. Soortdossier voor eigen foto's en 3D

| Kleed · houding · kijkhoek | Zichtbaar | Niet of nauwelijks zichtbaar |
|---|---|---|
| Man · tegen stam · zijaanzicht | geheel zwart, glanzend; rood van voorhoofd tot achterhoofd; lange wittige snavel met donkere punt; lange hals | iris (alleen dichtbij), handpendetails |
| Vrouw · zijaanzicht | als man; rood alleen op de achterkruin, voorkruin zwart | — |
| Vrouw · van achteren | rood op de achterkruin lijkt groter; geslacht onzeker | voorkruin |
| Juveniel · zijaanzicht | matter zwart, bij uitvliegen bruinig; rood minder fel, omvang naar geslacht; snavel korter en ogenschijnlijk dikker | handpenkenmerk (alleen in de hand) |
| Na jeugdrui · gevouwen vleugel detail | ruigrens tussen vernieuwde en juveniele vleugelveren (grote dekveren, binnenste handpendekveren, armpennen) | in het veld niet te zien |
| Van boven (rug, stuit) | geheel zwart, ook de stuit | kruin bij sterk voorover |
| Van onderen | geheel zwart; snavel licht | rood op de kruin vaak niet zichtbaar |
| In vlucht · zijaanzicht | flapperende, rechte vlucht als een Gaai; lange hals; geen witte of gele vlekken | kruinrood bij afstand |

Bestaande media zijn alleen gebruikt als schermbewijs. Open fotopunten uit het kennisprofiel blijven staan: er is geen volledig jeugdkleedportret, en het vrouwtje staat schuin van achteren.

## 9. Kaart sp018

| Controle | Uitkomst |
|---|---|
| Taxon | GBIF 2477872 *Dryocopus martius* (Linnaeus, 1758), ACCEPTED (opgeslagen kopie 27-11-2026); gelijk aan `speciesDistribution.js` |
| Filters | taxonKey=2477872, country=NL, datasetKey EOD, year=2020,2025, hasGeospatialIssue=false |
| Peildata | jaarrond 08-11-2026; maand 03-12-2026; GBIF live 09-12-2026 |
| Weergavedrempel | jaarrond ≥ 5 meldingen per vak; maandlaag schermt 1–4 af |
| Totaal | GBIF 2.562 tegen jaarrondsom 2.540 (38 vakken); verschil 22, mogelijk vakken onder de drempel; niet exact toetsbaar |
| Maandlaag (bandbreedte) | 12/12 maandtotalen binnen de band |
| Vakken jaarrond (exact) tegen GBIF | 1103 350/254 (+96) · 1104 327/238 (+89) · 1168 160/297 (−137) · 1102 121/150 (−29) · 1295 120/97 (+23) · 1042 113/76 (+37) |
| Maandband per vak | 1103 352 · 1104 327 · 1168 155–164 · 1102 147–156 · 1295 102–111 · 1042 78–90; bevat GBIF in 1/6 (1102) |
| Duiding | 1103 en 1104 hoog, 1168 opnieuw laag. Aanwijzing voor een mogelijke verschuiving in de vaktoewijzing; oorzaak en volledigheid blijven open onder B12-11 en B01-8 |
| Aanvulling | Geen verifieerbare aanvulling of correctie vastgesteld. Geen kaartdata gewijzigd. Bewijs alleen geaggregeerd |

Bewijs: `b12/kaartcontrole_gbif_maanden.json`.

## 10. Open punten B12

| ID | Punt | Vervolg |
|---|---|---|
| B12-1 | Jenni et al. (Zwarte Specht vanaf p. 65) niet door Claude gelezen (client_error); jaarlingtekst steunt op BZ | Onafhankelijke lezing of pdf |
| B12-2 | Gewicht op twee Franse bronnen; geen Nederlandse bron; geslacht en steekproef onbekend | Tweede primaire of NL-bron |
| B12-3 | Maandveld broedperiode mrt–mei (VB) tegenover Sovon eileg april–begin mei; jongen tot ongeveer half juni in het nest (rekensom) | Eigenaar |
| B12-4 | Moment van vliegvlug worden niet apart gebrond (nestverlaten 27–28 dagen); zelfstandigheid eind juli/augustus alleen MNHN (Frankrijk), niet in de app | Open |
| B12-5 | Iris lichtgeel en snavelpunt/-rug donker: één bron (MNHN, Frankrijk) | Tweede bron |
| B12-6 | Voedsel per seizoen niet gebrond voor Nederland | Open |
| B12-7 | Rol Juveniel toont het volwassen zitpaar (kop "Mannetje") | Appspoor, met B10-7/B11-7 |
| B12-8 | **Correctie B10/B11:** gewicht sp016 (70–98 g) en sp017 (17–25 g) wordt niet getoond (`guideReview.dimensions` zonder `weight`); de dossiers noemden "size · Overzicht" | Eigenaarbesluit: zichtbaar maken na brontoets of zo laten |
| B12-9 | Vogelbescherming zonder ophaaldatum (live niet vastgesteld); MNHN opgeslagen kopie | Onafhankelijke live controle |
| B12-10 | Tegel "Broedperiode" toont "maa – mei" (afkorting maart); bestaand appgedrag | Appspoor |
| B12-11 | Kaart: 6/6 vakken afwijkend in jaarrondlaag; 1168 laag | Onder B01-8 |
| B12-12 | Verwarring met Zwarte Kraai en Kauw (VB, MNHN) zonder vergelijkingspaar | Later besluit |
| B12-13 | ANWB NOT TESTED; EN/DE niet toetsbaar op deze tak | Bij integratie |
| Groene Specht | vragen over sp019 (o.a. "hinnikende klanken", golfvlucht) bewaard voor B13 | B13 |

## 11. Controles

| Controle | Uitkomst |
|---|---|
| 597 t.o.v. B11-afronding `9e9facb` | Wat er verschilt:<br>- soortrecords: alleen sp018;<br>- suggestielijsten: 0 verschillen;<br>- vergelijkingsrijen: sp018 en sp019 (Zwarte–Groene zit en vlucht, Zwarte-kant); toegestaan door de opdracht, Groene-kant en record sp019 ongewijzigd;<br>- kaartbestanden (`speciesDistribution.js`, `speciesExtraMonthMaps.js`): 0 verschillen;<br>- 0 fouten |
| Generatoren | `build_life.py` 301; `build_knowledge.py` en `--check`: 108 profielen, 495 bronnen, KV-13/KV-14 PASS (gewicht display = species.js) |
| Node `tests/*.mjs` | 76/76 PASS |
| Browsertests | 13/13 PASS bij de eerste run:<br>- `test_species_data`, `_detail`, `_redesign`;<br>- `test_f3_rev2_r01_browser`, `test_kennisbaseline_browser`, `test_soortaudit_browser`;<br>- `test_guide_3d_comparison`, `test_lookalike_r11_browser`, `test_woodpecker_models`;<br>- `test_plumage_compare_layout`, `test_plumage_keyboard_credits`, `test_mobile_owner_review` |
| `test_aviandra_month_map` | 1 run, PASS; geen herhaling |
| Weergave 320/390 | Wat zichtbaar is (`b12/sp018-na.json`, schermen `*-na-390.png`):<br>- Overzicht: tekst en gewicht ca. 230–370 g;<br>- Herkenning: kleden, detail, zang en roep;<br>- Leefwijze: broeden, gedrag, trek, trend;<br>- Waar: verspreiding en leefgebied;<br>- oude teksten weg; 0 paginafouten; geen overloop |
| Paren beide richtingen, alle rollen | nieuwe teksten zichtbaar onder Mannetje/Vrouwtje (zit) en In vlucht; rolcontrole §7 |
| Testartefacten | `tests/screenshots` en `docs/fotokwaliteit/soortaudit/browser.json` teruggezet vóór de commit |
