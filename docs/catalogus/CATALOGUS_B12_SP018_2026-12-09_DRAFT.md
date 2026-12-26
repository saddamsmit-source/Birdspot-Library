# Cataloguscontrole 597 · batch B12 · sp018 (Zwarte Specht · *Dryocopus martius*)

| | |
|---|---|
| App | Aviandra |
| Spoor | Cataloguscontrole 597 (eigenaaropdracht B11-afronding + B12, 09-12-2026) |
| B11-werkcheckpoint en B12-basis | `9e9facb618ac0080b936cbeedd56bab87a9b1e8e` (B11-afronding; vorige herstelpunt `db567b2`, CI 64/64) |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief |
| Omvang | sp018: soortrecord, kennisprofiel, Leefwijze, vergelijkingsteksten Zwarte ↔ Groene Specht (zit en vlucht). sp019 is als record niet bewerkt. Kaart alleen gecontroleerd |
| Status | **Eigenaarakkoord B12 — werkcheckpoint na afronding (§13)** (R1 op `39a4e35`, CI 64/64 na één herhaling) · 18/597 behandeld · 17 geaccepteerd · 0 volledig geverifieerd · release HOLD |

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

**Geslacht** (BZ: "Juveniles and adults can be sexed by size of the red patch on crown"; R1: bij jongen is het verschil kleiner, Jenni et al.):

| Geslacht | Kenmerk | Op afstand | Bron |
|---|---|---|---|
| Man (volwassen) | rood over de hele kruin, van voorhoofd tot achterhoofd | ja, bij zicht op de kruin van opzij | VB, BZ, MNHN |
| Man (jong, R1) | rood minder uitgebreid dan bij volwassen mannetjes; reikt nauwelijks tot het voorhoofd | van opzij of van boven; kijkhoek bepalend | Jenni et al. p. 65–66 (ChatGPT) |
| Vrouw (volwassen en jong) | rood alleen op de achterkruin; voorkruin zwart | ja, maar kijkhoek bepalend (van achteren lijkt het rood groter) | VB, BZ, NAT, Jenni et al. |

**Leeftijd:**

| Leeftijd | Kenmerk | Zichtbaarheid | Bron |
|---|---|---|---|
| Juveniel (1e kj, tot de jeugdrui) | matter zwart, bij het uitvliegen min of meer bruinig; rood minder fel | veld, goed licht | BZ, MNHN |
| Juveniel | snavel korter en ogenschijnlijk dikker | dichtbij | MNHN |
| Juveniel | 10e handpen: brede top, rechte of bolle binnenvlag, 16–28 mm voorbij de handpendekveren | alleen in de hand | BZ |
| 1e kj herfst – 2e kj voorjaar | vernieuwd: lichaam, handpennen, kleine en middelste dekveren, staart; juveniel: grote dekveren, binnenste handpendekveren (soms buitenste vernieuwd), armpennen. Behouden juveniele dekveren kunnen bruiner of doffer zijn (R1). Ruigrens zoeken tussen middelste en grote dekveren en in de handpendekveren | scherpe detailfoto van de gevouwen vleugel of in de hand | BZ, Jenni et al. |
| Volwassen | glanzend blauwzwart; 10e handpen smalle top, holle binnenvlag, 3–17 mm voorbij de handpendekveren. R1: kan oude handpendekveren behouden; een ruigrens binnen de handpendekveren kan op een volwassen vogel wijzen (BZ zegt "without moult limits") | detailfoto of in de hand; handpen: in de hand | BZ, Jenni et al. |
| Volwassen | iris geelwit (Jenni) tot lichtgeel (MNHN) | dichtbij, aanvullend | MNHN, Jenni et al. |
| Pas uitgevlogen jong | iris licht blauwgrijs, verandert in de eerste weken naar de volwassen kleur | dichtbij, aanvullend | Jenni et al. |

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
| Volwassen man · tegen stam · zijaanzicht | geheel zwart, glanzend; rood van voorhoofd tot achterhoofd; lange wittige snavel met donkere punt; lange hals; iris geelwit tot lichtgeel (dichtbij) | handpendetails |
| Volwassen man · van boven (kruin) | rood over de hele kruin tot het voorhoofd | — |
| Vrouw · zijaanzicht | als man; rood alleen op de achterkruin, voorkruin zwart | — |
| Vrouw · van achteren | rood op de achterkruin lijkt groter; geslacht onzeker | voorkruin |
| Jong mannetje · zijaanzicht | matter zwart, bij uitvliegen bruinig; rood minder fel en minder uitgebreid, reikt nauwelijks tot het voorhoofd; snavel korter en ogenschijnlijk dikker; iris licht blauwgrijs (pas uitgevlogen, dichtbij) | handpenkenmerk (alleen in de hand) |
| Jong mannetje · van boven (kruin) | rood over het grootste deel van de kruin, maar het voorhoofd blijft (vrijwel) zwart; niet verwarren met een vrouwtje (alleen achterkruin) | — |
| Jong vrouwtje · zijaanzicht en van boven | als jong mannetje, maar rood alleen op de achterkruin | — |
| Na jeugdrui · gevouwen vleugel detail | contrast tussen vernieuwde zwarte (kleine en middelste) dekveren en behouden, doffere of bruinere juveniele dekveren (grote dekveren, handpendekveren); aantal vernieuwde dekveren varieert, soms ook enkele buitenste handpendekveren | in het veld niet te zien |
| Volwassen · gevouwen vleugel detail | apart van het jeugdcontrast: een ruigrens tussen de handpendekveren onderling (oude naast nieuwere) is een aanwijzing voor een volwassen vogel | in het veld niet te zien |
| Van boven (rug, stuit) | geheel zwart, ook de stuit | kruin bij sterk voorover |
| Van onderen | geheel zwart; snavel licht | rood op de kruin vaak niet zichtbaar |
| In vlucht · zijaanzicht | doorgaans rechtere, minder golvende, flapperende slagvlucht (als een Gaai); lange hals; geen witte of gele vlekken | kruinrood bij afstand |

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
| B12-1 | R1: Jenni et al. (2026) p. 65–66 en fig. 113–116 onafhankelijk gelezen door ChatGPT; de bevindingen zijn verwerkt (jong rood, ruigrens volwassen, dekveren, iris). Door Claude nog steeds niet zelf gelezen (ResearchGate en DOI client_error, 09-12-2026) | Blijft open voor eigen lezing |
| B12-2 | Gewicht op twee Franse bronnen; geen Nederlandse bron; geslacht en steekproef onbekend | Tweede primaire of NL-bron |
| B12-3 | R1: de gebruikelijke periode (eileg doorgaans april–begin mei; Sovon, Van Manen: meeste paren rond 10 april) is iets anders dan het brede tijdvak (legbegin 27 maart–21 mei, Van Manen 2012, NL 1995–2010). Leefwijze toont nu beide. Het maandveld mrt–mei (VB) blijft ongewijzigd; de weergave van die tegel valt onder B12-10 (appspoor) | Eigenaar |
| B12-4 | Moment van vliegvlug worden niet apart gebrond (nestverlaten 27–28 dagen); zelfstandigheid eind juli/augustus alleen MNHN (Frankrijk), niet in de app | Open |
| B12-5a | Iris: twee bronnen (MNHN lichtgeel; Jenni et al. geelwit bij volwassenen, licht blauwgrijs bij pas uitgevlogen jongen). Jenni alleen via ChatGPT gelezen. Bewijsstatus: PARTIALLY VERIFIED | Eigen lezing Jenni |
| B12-5b | Donkere snavelpunt en -rug: één bron (MNHN, Frankrijk, opgeslagen kopie). Bewijsstatus: ONE SOURCE | Tweede bron |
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

## 12. B12-R1 · gerichte revisie kleed, leeftijd, iris, vlucht en eileg (09-12-2026)

Startpunt `9f8dfeef06dc6cca471f401b0a69362cdb522ead` (lokaal = remote = PR-kop, werkboom schoon, CI 64/64, writerclaim Claude actief). Alleen sp018, de direct betrokken teksten van het paar Zwarte–Groene, bronverwijzingen en bewijs. Geen kaartdata, media, tests, generatoren, APP_VERSION of sp019-record.

### 12.1 Bronnen R1

| Bron | Raadpleging Claude (09-12-2026) | Gebruik |
|---|---|---|
| Jenni et al. (2026), *Moult, ageing and sexing of European Hoopoe, Bee-eater, Kingfisher and woodpeckers*, Ringing & Migration, [doi:10.1080/03078698.2025.2573475](https://doi.org/10.1080/03078698.2025.2573475), Black Woodpecker p. 65–66, fig. 113–116 | **Niet gelezen**: ResearchGate en DOI client_error. Gebruikt op basis van de bevindingen "onafhankelijk gelezen door ChatGPT" (eigenaaropdracht): jong mannetje minder rood, reikt nauwelijks tot voorhoofd; jong vrouwtje alleen achterkruin; volwassen kunnen oude handpendekveren behouden, ruigrens binnen handpendekveren kan op volwassen wijzen; behouden juveniele dekveren bruiner/doffer; iris volwassen geelwit, pas uitgevlogen licht blauwgrijs | JENNI_ZWARTE_SPECHT (bijgewerkt) |
| [Van Manen (2012), Limosa 85: 161–170](https://pub.sovon.nl/static/publicaties/Limosa_85-4_2012_161-170_Vanmanen.pdf) | **Zelf gelezen** (p. 163, fig. 2): legbegin "varieerde van 27 maart tot 21 mei (gemiddeld 15 april, SD=10.5 dagen, N=149)"; "De meeste paren begonnen rond 10 april, met een geleidelijke uitloop tot de eerste dagen van mei". Nederland, 1995–2010; vooral Drenthe, Salland, Veluwe. Ook onafhankelijk gelezen door ChatGPT | VANMANEN_ZS (nieuw) |
| Blasco-Zumeta & Heinze 08630 | eerder volledig gelezen (B12): volwassen "without moult limits" | bronverschil |
| Vogelbescherming (Herkenning) | eerder gelezen (B12): "flapperend in een rechte lijn en niet golvend zoals andere spechten" | bronverschil vlucht |
| [Naturalis](https://birds-europe.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/taxon.php?id=130777) | zelf gelezen: "Flight less undulating than other woodpeckers, reminiscent of Eurasian Jay." | relatieve vluchtomschrijving |
| Sovon 8630 | eerder live gelezen (B12): eileg april en begin mei | gebruikelijke periode |

Bronverschillen:
- **Ruigrens volwassen.** BZ zegt dat volwassen vogels geen ruigrenzen hebben. Volgens Jenni et al. kunnen volwassen vogels oude handpendekveren behouden. Aviandra volgt Jenni en neemt dat voorbehoud op.
- **Vlucht.** Vogelbescherming beschrijft een rechte, niet-golvende vlucht; Naturalis een vlucht die minder golvend is dan bij andere spechten. Aviandra gebruikt een relatieve omschrijving. Het F3-kenmerk "Rechtlijnige, flapperende vlucht; veel minder golvend …" blijft vastgezet.
- **Eileg.** Sovon zegt april en begin mei. Van Manen geeft het brede tijdvak (27 maart–21 mei) en het gebruikelijke begin (rond 10 april). Vogelbescherming noemt maart–mei.

### 12.2 Correcties oud → nieuw

| # | Veld · Aviandra-scherm | Oud (B12) | Nieuw (R1) | Bron | Bewijs |
|---|---|---|---|---|---|
| 1 | `plumage.juv` · Herkenning | "Het geslacht is ook bij jongen te zien aan de omvang van het rood: mannetje over de hele kruin, vrouwtje alleen op de achterkruin." | "Jonge mannetjes hebben minder rood dan volwassen mannetjes; het rood reikt nauwelijks tot het voorhoofd. Bij jonge vrouwtjes blijft het rood beperkt tot de achterkruin." + iris pas uitgevlogen licht blauwgrijs; handpenkenmerk "alleen in de hand goed te beoordelen" | Jenni et al. (ChatGPT) | `r1/sp018-herkenning-{voor,na}-390.png`, `r1/sp018-{voor,na}.json` |
| 2 | Kennisprofiel `detail` geslacht · Herkenning | "… Dit verschil geldt ook voor jonge vogels." | jong mannetje minder uitgebreid, nauwelijks tot voorhoofd; jong vrouwtje achterkruin | Jenni et al. | idem |
| 3 | `plumage.jaarling` · Herkenning | "… een ruigrens tussen vernieuwde en juveniele vleugelveren. Volwassen vogels hebben geen ruigrens." | behouden juveniele dekveren bruiner of doffer; ruigrens zoeken tussen middelste en grote dekveren en in de handpendekveren; alleen op scherpe detailfoto of in de hand; volwassen kunnen oude handpendekveren behouden, ruigrens binnen handpendekveren kan op volwassen wijzen | BZ, Jenni et al. | idem |
| 4 | Kennisprofiel `detail` leeftijd (ruigrens) · Herkenning | ruigrens alleen bij 1e kj | idem als #3 | BZ, Jenni et al. | idem |
| 5 | `plumage.adult_m` · Herkenning | "iris lichtgeel (van dichtbij)" | "Van dichtbij, als aanvullend kenmerk: iris geelwit tot lichtgeel." | MNHN, Jenni et al. | idem |
| 6 | Kennisprofiel `detail` leeftijd (iris, nieuw item) · Herkenning | — | volwassen geelwit tot lichtgeel; pas uitgevlogen licht blauwgrijs; aanvullend, alleen dichtbij | MNHN, Jenni et al. | idem |
| 7 | `fieldmarks` · Overzicht | "Vliegt flapperend in een rechte lijn, als een Gaai, niet golvend zoals andere spechten." | "Vliegt doorgaans in een rechtere, minder golvende slagvlucht dan de Groene Specht en andere spechten, flapperend als een Gaai." | VB, Naturalis | `r1/sp018-overzicht-na-390.png`, json |
| 8 | Vluchtpaar rij Vluchtwijze (Zwarte-kant) · Vergelijken, rol In vlucht | "Flapperend in een rechte lijn, niet golvend" | "Doorgaans een rechtere, minder golvende slagvlucht" | idem | `r1/paar/{voor,na}/sp018-sp019-r2-*`, `sp019-sp018-r2-*` |
| 9 | Vluchtpaar tip · Vergelijken | "… de Zwarte Specht vliegt flapperend en recht, de Groene golvend." | "… de Zwarte Specht vliegt doorgaans rechter en minder golvend dan de Groene." Stuit-, tegenlicht- en vleugelslaghulp behouden | idem | idem |
| 10 | Vluchtpaar kopregel Zwarte; zitpaar kopregel Zwarte | "Vliegt flapperend in een rechte lijn, als een Gaai." / "vliegt flapperend in een rechte lijn" | "Vliegt doorgaans rechter en minder golvend, flapperend als een Gaai." / "vliegt doorgaans rechter en minder golvend dan de Groene" | idem | **niet zichtbaar** op deze routes: bij paren met `rows` toont Aviandra de `marks` niet (`cmpRows`); alleen dataconsistentie |
| 11 | Leefwijze `period` · Leefwijze | "eileg april–begin mei (Sovon; Vogelbescherming: maart–mei)" | "eileg doorgaans april–begin mei; uitersten 27 maart–21 mei" | Sovon, Van Manen | `r1/sp018-status-{voor,na}-390.png` |
| 12 | Kennisprofiel `life` broeden · Leefwijze | "… eileg april tot begin mei …" | "Eileg doorgaans in april en begin mei; in Nederlands nestonderzoek (1995–2010) begon de eileg tussen 27 maart en 21 mei, bij de meeste paren rond 10 april." Broedduur, nestjongen en ouderzorg ongewijzigd | Sovon, Van Manen, VB | idem |
| 13 | Kennisprofiel `discrepancies` | 4 items | eileg bijgewerkt; nieuw: ruigrens volwassen, vluchtwijze, iris | — | intern |
| 14 | `_sources` | — | JENNI_ZWARTE_SPECHT bijgewerkt (titel, 2026, DOI, p. 65–66, gelezen door ChatGPT); VANMANEN_ZS nieuw (496 bronnen) | — | intern |
| — | F3 `keyMarks`, `quickPrimary`, rijlabels, rij 1, roltoewijzing, suggestievolgorde, rijenaantal | ongewijzigd | — | — | — |

### 12.3 Rolcontrole en B12-7

`r1/rolcontrole.json` (beide richtingen, 320 en 390):

| Rol | Getoonde tabel | R1 gewijzigd |
|---|---|---|
| Mannetje | zitpaar | nee |
| Vrouwtje | zitpaar | nee |
| In vlucht | vluchtpaar | ja: rij Vluchtwijze en tip |
| Juveniel | volwassen zitpaar, tabelkop "Mannetje" (B12-7) | nee |

Wat B12-7 betekent voor het schermbewijs: er is geen jong-paar. De R1-correcties over jonge vogels zijn daarom alleen in Herkenning te zien, niet in Vergelijken. Onder de rol Juveniel toont het schermbewijs de volwassen tabel. Dat is bekend appgedrag en geen bewijs voor de jeugdtekst.

### 12.4 Controles R1

| Controle | Uitkomst |
|---|---|
| 597 t.o.v. `9f8dfee` | Wat er verschilt:<br>- soortrecords: alleen sp018;<br>- suggesties: 0 verschillen;<br>- vergelijkingsinhoud: sp018/sp019 (paar Zwarte–Groene: rij Vluchtwijze en tip vlucht; kopregels);<br>- kaartbestanden: 0 verschillen;<br>- 0 fouten |
| Generatoren | `build_life.py` 301; `build_knowledge.py` en `--check`: 108 profielen, 496 bronnen, KV-13/KV-14 PASS |
| Node `tests/*.mjs` | 76/76 PASS |
| Soortdetail | `test_species_data`, `test_species_detail`, `test_species_redesign`: PASS bij de eerste run |
| Kennisbaseline | `test_kennisbaseline_browser`, `test_soortaudit_browser`: PASS bij de eerste run |
| F3 | `test_f3_rev2_r01_browser`: PASS bij de eerste run (keyMarks, quickPrimary, rijlabels en rij 1 ongewijzigd) |
| Vergelijken | `test_guide_3d_comparison`, `test_lookalike_r11_browser`, `test_woodpecker_models`, `test_plumage_compare_layout`, `test_plumage_keyboard_credits`: PASS bij de eerste run |
| Kaarttest `test_aviandra_month_map` | 1 run PASS; geen herhaling |
| Weergave 320/390 (zelfde route, zelfde rol) | Overzicht, Herkenning en Leefwijze gewijzigd; Waar ongewijzigd (`r1/sp018-{voor,na}.json`, `r1/sp018-*-{voor,na}-390.png`); vluchtpaar beide richtingen gewijzigd onder rol In vlucht; geen overloop; 0 paginafouten |
| Testartefacten | `tests/screenshots` en `docs/fotokwaliteit/soortaudit/browser.json` teruggezet vóór de commit |

## 13. Afronding B12 (09-12-2026, ronde B12-afronding + B13)

| | |
|---|---|
| Besluit | Eigenaarakkoord op B12 na twee preciseringen; daarna geaccepteerd werkcheckpoint (afrondingscommit, zie PR-samenvatting) |
| Startpunt | `39a4e35bdebd498d738185df3c8f406d3f8740ac` (B12-R1, CI 64/64 na één herhaling) |

| # | Veld · scherm | Oud | Nieuw | Bron |
|---|---|---|---|---|
| 1 | `plumage.jaarling` · Herkenning | "… Behouden juveniele dekveren kunnen bruiner of doffer zijn … Zoek de ruigrens … tussen middelste en grote dekveren en in de handpendekveren … ook volwassen vogels kunnen oude handpendekveren behouden …" | Wat er nu staat:<br>- grote dekveren, handpendekveren en armpennen meestal nog juveniel en doffer of bruiner;<br>- kenmerkend is het contrast tussen vernieuwde zwarte en behouden, doffere dekveren;<br>- het aantal vernieuwde dekveren varieert; soms zijn ook enkele buitenste handpendekveren vernieuwd;<br>- apart daarvan: een ruigrens tussen de handpendekveren onderling, met oude naast nieuwere, is een aanwijzing voor een volwassen vogel;<br>- beide alleen op een scherpe detailfoto of in de hand | Jenni et al. 2026 p. 65–66 (ChatGPT), BZ 08630 |
| 1 | Kennisprofiel `detail` leeftijd (ruigrens) · Herkenning | idem, gecombineerd | contrast vernieuwd/behouden met variatie; ruigrens tussen handpendekveren onderling apart als aanwijzing volwassen; voorbehoud detailfoto of hand | idem |
| 1 | Foto- en 3D-referentie (§8) | twee rijen | herschreven: jeugdcontrast en volwassen-aanwijzing gescheiden | idem |
| 2 | Leefwijze `period` | "eileg doorgaans april–begin mei; uitersten 27 maart–21 mei" | "eileg doorgaans april–begin mei; geschat legbegin in Nederlands nestonderzoek 1995–2010: 27 maart–21 mei" | Van Manen 2012 p. 163 (Claude zelf; ook ChatGPT), Sovon |
| 2 | Kennisprofiel `life` broeden · Leefwijze | "… begon de eileg tussen 27 maart en 21 mei …" | "… werd het legbegin geschat tussen 27 maart en 21 mei …" | idem |

Bewaard ongewijzigd: maandtegel (B12-10), broedduur, nestjongen, ouderzorg, F3-velden.

Controle:
- Herkenning en Leefwijze op 320 en 390 px tonen beide teksten (`b12/afronding/sp018-afronding.json`, `sp018-{herkenning,status}-afronding-390.png`).
- 597-vergelijking t.o.v. `39a4e35`: alleen record sp018; suggesties en vergelijkingsinhoud 0 verschillen.

- Tests: Node 76/76; `test_species_data`, `test_species_detail`, `test_f3_rev2_r01_browser`, `test_kennisbaseline_browser`, `test_guide_3d_comparison`: PASS bij de eerste run.

Open punten blijven: B12-1 t/m B12-13 (B12-5a/5b gesplitst).
