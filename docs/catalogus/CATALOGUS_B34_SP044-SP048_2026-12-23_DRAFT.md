# Cataloguscontrole 597 · B34 · sp044 Ringmus t/m sp048 Koperwiek

| | |
|---|---|
| Opdracht | Eigenaar 23-12-2026: B33 afronden en sp044 t/m sp048 samen als één ronde B34 behandelen volgens cataloguswerkwijze §7.1. Per soort record, Leefwijze, kennisprofiel en bestaande vergelijkingen; per materiële claim bronpassage, vindplaats, peildatum, populatie, leeftijd of kleed en bewijsgrens; Nederlandse aantallen en trends met periode; bronconflicten en onbewezen claims open |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief |
| Basis | `1da3602259b648f06d5ba85436942e056029c3fd` (B33-afronding; B33 geaccepteerd op `2bb1acd`). Lokaal = remote = PR-head; werkboom schoon |
| Soorten en volgorde | Uit het register (`tellers.volgende_id` = sp044) en `species.js`: sp044 Ringmus, sp045 Merel, sp046 Zanglijster, sp047 Kramsvogel, sp048 Koperwiek |
| Omvang | Alleen sp044–sp048: `species.js`, Leefwijze (`species_life.json` → `speciesLife.js`), kennisprofielen (`knowledge.json` → `speciesKnowledge.js`), bronregister (10 nieuw, 15 bijgewerkt). Ongewijzigd: vergelijkingsdata (0 cellen), suggesties, kaart, `guideReview`, statusvelden, media, audio, tests, generatoren, `APP_VERSION` |
| Status | **GEACCEPTEERD ALS CATALOGUSCHECKPOINT** op B34-R1 `1f2fbe47c62ef36415cf6bfe5ee49a8eb766136e` (eigenaar 23-12-2026, na onafhankelijke eindcontrole; §9), inclusief B34 en B34-R1. CI 64/64, geen uitzondering. 48/597 geaccepteerd; B35, #511, APP_VERSION, appintegratie, merge, deployment, vaste alias en publieke vrijgave HOLD |

## 1. Bronnen

Gelezen 23-12-2026, tenzij anders vermeld. Eigen samenvatting, geen brontekst.

| Code | Bron | Reikwijdte | Peildatum / opmerking |
|---|---|---|---|
| VB_RINGMUS, VB_MEREL, VB_ZANGL, VB_KRAM, VB_KOPER | Vogelbescherming Vogelgids | Nederland | live; Merel en Koperwiek als opgeslagen kopie van 22-12-2026 |
| SOV_RINGMUS (15980), SOV_MEREL (11870, nieuw), SOV_ZANGL (12000), SOV_KRAM (11980), SOV_KOPER (12010, nieuw) | Sovon stats.sovon.nl/stats/soort/… | Nederland | Ringmus, Zanglijster, Koperwiek live; **Merel en Kramsvogel opgeslagen kopie van 14-10-2026** |
| BZH_RINGMUS, BZH_MEREL, BZH_ZANGL, BZH_KRAM, BZH_KOPER | Blasco-Zumeta & Heinze (15980, 11870, 12000, 11980, 12010) | Europa (Aragón) | live; Kramsvogel en Koperwiek broeden niet in Aragón, alleen twee leeftijdsgroepen |
| NAT_RINGMUS (131006, nieuw), NAT_MEREL (130872, nieuw), NAT_ZANGL (130874), NAT_KRAM (130873), NAT_KOPER (130875, nieuw) | Naturalis, Birds of Europe | Europa | live |
| MME_RINGMUS, MME_MEREL, MME_ZANGL, MME_KRAM, MME_KOPER (nieuw) | MME BirdLife Hungary, madaradatbazis-{pasmon, turmer, turphi, turpil, turili} | Hongarije | live; één uitgever, `certainty` middel |
| GBIF | species/match: *Passer montanus* (Linnaeus, 1758) 5231198 Passeridae (opgeslagen kopie 23-10-2026); *Turdus merula* Linnaeus, 1758 2490719; *Turdus philomelos* C.L.Brehm, 1831 7901064; *Turdus pilaris* Linnaeus, 1758 2490737; *Turdus iliacus* Linnaeus, 1758 2490781 (Turdidae). Alle ACCEPTED, EXACT | taxonomie | live |
| ANWB | — | — | NOT TESTED |

### 1.1 Bronnotities per soort

**Ringmus.** VB: roodbruine kop, lichte wang met donkere vlek, klein zwart keeltje, bijna doorlopende witte nekrand, witte vleugelstreep; man en vrouw gelijk; 12,5–14 cm; broeden eind april–juli, soms in kolonies, 2 soms 3 legsels van 2–7 eieren, broedduur 11–14 dagen én "twee weken" (tegenstrijdig op de pagina), uitvliegen 15–20 dagen; standvogel die rondzwerft, klein deel trekt; 25.000–38.000 paren (2018–2020), winter 150.000–300.000 (2012/13–2014/15), doortrek 50.000–200.000 (2007/08–2011/12); stand sinds 1990 gehalveerd; Rode Lijst ("bedreigd of kwetsbaar", generieke tekst). Sovon: zelfde aantallen; broedtrend sinds 1990 afname < 5%/jaar, laatste 12 jaar > 5%/jaar (minstens halvering in 15 jaar); wintertrend sinds 1980 en laatste 12 jaar > 5%/jaar afname; Rode Lijst Gevoelig; eileg begin april–begin augustus, meest half april–eind mei; meestal 3–7 eieren; 11–14 d; 15–20 d; één tot drie broedsels; kleinschalig agrarisch land, minder in bossen (randen), regionaal dorps- en stadsranden; holten, nestkasten, nesten van reigers, ooievaars en roofvogels. BZH: 12–14 cm; geslachten gelijk; juveniel valer met beige toppen aan middelste en grote dekveren, vers kleed; volwassen witte toppen, in de zomer versleten; na de volledige rui (november) leeftijd niet meer aan het kleed te zien. Naturalis: 14 cm; geslachten gelijk; juvenielen iets valer; vluchtroep 'tek-tek'. MME: 14 cm; spanwijdte 20–22 cm; man 19–29 g, vrouw 18–27 g.

**Merel.** VB: man zwart, gele tot oranjeachtige snavel; vrouw donkerbruin, lichtere borst met bruine streepjes, geel tot bruine snavel; jong als vrouw maar donziger en iets lichter, in de herfst adultachtig; 23,5–29 cm, spanwijdte 34–38 cm; broedseizoen eind maart–juli; 2 soms 3 legsels; 4–5 eieren; 11–15 d; nestjongen 12–15 d, daarna 2–3 weken verzorgd; nest grote kom van droog gras en takjes, bekleed met modder, in struiken, lage bomen of klimop; meeste merels blijven, deel overwintert Engeland–Iberië; doortrek september–november, terug half maart–half april; 500.000–900.000 paren (2018–2020), winter 2–3 mln, doortrek > 1 mln; trend: 1990–2017 toename, 2017–2019 bijna een derde afname (waarschijnlijk usutuvirus), vanaf 2020 licht herstel. Sovon: zelfde aantallen; broedtrend sinds 1990 + < 5%, laatste 12 jaar − < 5%; winter sinds 1980 − < 5%, laatste 12 jaar − > 5%; Rode Lijst "-"; eileg eind maart–augustus, piek half april–half juni; meestal 4–5 eieren; 11–15 d; 12–15 d; twee tot drie broedsels; broedt overal waar bomen of struiken staan; hoogste dichtheden groen stedelijk, agrarisch met heggen, randen gevarieerd loofbos. BZH: 24–26 cm; man zwart met gele snavel en oogring, jonge mannen donkerdere snavel; vrouw donkerbruin, lichte keel en borst met vlekken/streepjes; veel juvenielen niet betrouwbaar te sexen; juveniel roodbruiner, gevlekte bovendelen, licht getopte dekveren; eerstejaars ruigrens tussen nieuwe dekveren en bruinere juveniele slagpennen, snavel vaak tot december donker; volwassen zonder ruigrens. Naturalis: 25 cm; vrouw met lichtere keel en warmbruine borst; juveniel oranjebruiner en sterker gevlekt, ook boven. MME: 24–25 cm; 34–38 cm; 80–125 g.

**Zanglijster.** VB: egaal bruine bovendelen, lichte borst met pijlpuntige vlekken; 20–22 cm; zang met drievoudige herhaling, roep 'tsip'; voorkeur dichte vochtige bossen, veel minder op droge zandgronden; broeden eind maart–in juli; 3–5 eieren (meestal 3 bij latere legsels); tot drie legsels; 12–14 d; 13–14 d; meeste broedvogels trekken vanaf september naar Frankrijk, Spanje en Zuid-Engeland, deel overwintert in west en uiterste zuiden, terugtrek vanaf eind februari; 100.000–170.000 paren (2018–2020), winter 5.000–12.000, doortrek 50.000–200.000; langere termijn toename, daling op hoge zandgronden en in steden. Sovon: zelfde aantallen; broedtrend sinds 1990 + < 5%, laatste 12 jaar − < 5%; winter sinds 1980 − < 5%, laatste 12 jaar geen significante verandering; Rode Lijst "-"; eileg begin april–begin juli, pieken half april–half mei en juni; meestal 4–5 eieren; 12–14 d; 13–14 d; twee broedsels. BZH: 20–22 cm; roestbeige ondervleugeldekveren; geslachten gelijk; juveniel geliger met lichte schachtstreepjes op mantel en kleine/middelste dekveren; eerstejaars ruigrens (nieuwe binnenste grote dekveren met afgeronde toppen tegen juveniele met driehoekige toppen), zeer spitse juveniele staartpennen; volwassen geen ruigrens. Naturalis: ca. 23 cm; ondervleugel oranjegeel; juveniel met lichte vlekken en streepjes boven; staart korter dan Merel. MME: 23 cm; 33–36 cm; 65–100 g.

**Kramsvogel.** VB: lichtgrijze stuit, witte ondervleugels, lange staart met zwart uiteinde, bruine mantel, grijze kop, oranjegele borst; 22–27 cm; broedt zelden; begint eind april, meestal 5–6 eieren, vaak twee legsels, 10–13 d, nest hoog in populieren, 12–16 d; NL-broedvogels naar België/Frankrijk; najaarstrek september–november (vooral oktober), voorjaarstrek februari–begin mei (piek eind maart); 10–25 paren (2018–2020), piek 800–900 in de jaren tachtig, 15–40 in 2013; winter 200.000–500.000; doortrek 200.000–1.000.000; kolonisatie midden jaren zestig; Rode Lijst. Sovon (kopie 14-10-2026): 10–25 paren; broedtrend sinds 1990 en laatste 12 jaar − > 5%/jaar; winter − < 5%/jaar beide perioden; Rode Lijst Gevoelig; eileg eind maart–in juni, piek april; meestal 4–6 eieren; 10–13 d; 12–16 d; één tot twee broedsels; houtsingels, beekdalen, hoogstamboomgaarden, wilgenbossen; nest meestal in loofboom (populier), vroeger kolonies, nu meestal solitair. BZH: 25–26 cm; man zwarte staartpennen en roodachtige rugveren met zwartachtige centra, vrouw donkerbruine staartpennen; kruintekening overlapt; eerstejaars ruigrens in kastanjebruine binnenste grote dekveren, juveniele buitenste korter en valer met resten witte toppen, spitse staartpennen; volwassen geen ruigrens, ronde staartpennen. Naturalis: 26 cm; juveniel bruine kop met grijze zweem, valer zadel, grijze stuit steekt af tegen zwarte staart, vlekken achteraan vager. MME: 25–26 cm; 39–42 cm; 80–120 g.

**Koperwiek.** VB: bruine bovendelen, witte onderdelen met sterke streping, koperrode flanken en ondervleugeldekveren, roomwitte wenkbrauw- en witte mondstreep; 19–23 cm; geen NL-broedvogel; trek september–oktober (piek oktober), voorjaar maart–april in Oost-NL; winter 25.000–100.000 (2012/13–2014/15), doortrek 200.000–1.000.000 (2007/08–2011/12); overwinteraars nemen af. Sovon: geen broedaanwijzingen, waarnemingen half mei–begin september zeer zeldzaam; winter 25.000–100.000; wintertrend sinds 1980 − < 5%/jaar, laatste 12 jaar geen significante verandering; Rode Lijst "-"; aankomst eind september/begin oktober, massatrek half oktober, voorjaarstrek maart–half april. BZH: 20–22 cm; geslachten gelijk; eerstejaars ruigrens in grote dekveren met lichte toppen, niet-geruide tertials met driehoekige lichte top, spitse staartpennen; volwassen geen ruigrens, ronde staartpennen. Naturalis: 21 cm; crème wenkbrauw, goudig getinte borst sterk gevlekt, oranjerode flanken en ondervleugel. MME: 21 cm; 33–34 cm; 50–75 g.

## 2. Wijzigingen per veld (oud → nieuw)

Legenda: **C** gecorrigeerd/aangevuld · **B** bevestigd · **O** open punt (§7).

### 2.1 sp044 Ringmus (*Passer montanus*)

| Veld | Oud | Nieuw | Bron · bewijsgrens |
|---|---|---|---|
| `fieldmarks`, `plumage.*`, `size.length` (ca. 12–14 cm), `guideReview` | — | **B** | VB, BZH, Naturalis. Pin "Mannetje en vrouwtje zien er hetzelfde uit" intact |
| `size.weight` (verborgen) | 19–25 g | **ongewijzigd, O** (B34-1) | MME 19–29 g man, 18–27 g vrouw |
| `distribution` | "Agrarisch land en bosranden heel NL; minder in grote steden" | **C**: kleinschalig agrarisch land met erven, houtwallen en dorpsranden; minder in bossen (vooral randen) en grote steden | Sovon verspreiding; VB leefgebied. "Heel NL" niet bevestigd en vervallen |
| `status`, `redList` | Standvogel · jaarrond · Gevoelig | **B**; Rode Lijst-tekst VB generiek (O, B34-2) | Sovon Gevoelig |
| Leefwijze `period` + `months` | apr–aug (afgeleid) | **C**: "begin april tot begin augustus, vooral half april tot eind mei"; months apr-aug (tegel gelijk) | Sovon eileg; VB eind april–juli |
| Leefwijze `eggs` · `incubation` · `fledging` · `broods` | 4–6 · 12–14 · 15–18 · 2–3 | **C: 3–7 · 11–14 · 15–20 · 1–3** | Sovon; VB 2–7, 11–14, 15–20, 2 soms 3 (O, B34-3) |
| Leefwijze `nest`, `diet`, `behaviour`, `migration` | knotwilgen …; zaden, graan, insecten; kleinschalig boerenland; Standvogel | **C**: holten, nestkasten, gebouwen, soms onder nesten van ooievaars/reigers/roofvogels; vooral graan, onkruidzaden en insecten; broedt soms in kolonies, zwerft rond; standvogel, klein deel trekt, wintergasten uit N- en O-Europa | VB, Sovon. "Knotwilgen" niet expliciet in bronnen en vervallen |
| Profiel `status` | voorkomen | **C** + aantal + trend (met perioden) | Sovon, VB |
| Profiel `life[1]`, `detail` | — | **C**: broeden met broedsels; + leeftijd (witte toppen volwassen, na volledige rui niet te bepalen) | VB, Sovon, BZH |

### 2.2 sp045 Merel (*Turdus merula*)

| Veld | Oud | Nieuw | Bron · bewijsgrens |
|---|---|---|---|
| `fieldmarks` | "… vaak gele oogring; … Jonge Merel is bruin en vaak lichter gevlekt …" | **C**: gele oogring; vrouwtje met lichte keel; jonge Merel roodbruiner en sterker gevlekt, ook op de bovendelen. Pin "Jonge Merel" intact | BZH, Naturalis, VB. "Vaak lichter gevlekt" was dubbelzinnig |
| `size.length` | 23,5–29 cm | **C: ca. 24–27 cm** (`basis.biometrics`) | §1.1, alleen bronnen met een bereik: VB 23,5–29, BZH 24–26, MME 24–25 → (23,83 → 24; 26,67 → 27). Naturalis 25 cm (één waarde) niet meegeteld (O, B34-6) |
| `size.wingspan` | 34–38 cm | **B** | VB en MME 34–38; brontekst in `basis.size` (O, B34-7) |
| `size.weight` (verborgen) | 80–125 g | **B** | MME 80–125 |
| `plumage.adult_m` · `adult_f` · `juv` | — | **C**: + gele oogring; + lichte keel; juveniel roodbruiner, sterker gevlekt, lichte toppen op dekveren | BZH, Naturalis |
| `distribution` | "Vooral groene woonwijken, tuinen en vochtige bossen met ondergroei." | **C**: bijna heel NL waar bomen of struiken staan; talrijkst in groene woonwijken, tuinen en vochtige bossen met ondergroei | VB, Sovon |
| Leefwijze `period` + `months` | Eind maart–juli · mrt-jul | **C**: "eind maart tot augustus, piek half april tot half juni"; mrt-aug | Sovon eileg; VB eind maart–juli (O, B34-5) |
| Leefwijze `broods`, `nest`, `migration` | Meestal 2, soms 3; …; De meeste Nederlandse merels blijven … | **C**: "2, soms 3"; nest bekleed met modder; trek met overwinteringsgebied en doortrekperiode | VB, Sovon |
| Leefwijze `eggs` 4–5, `incubation` 11–15, `fledging` 12–15, `diet`, `behaviour`, `voice` | — | **B** | VB, Sovon |
| Profiel `summary`, `keyMarks[2]`, `detail`, `basis`, `habitat`, `status` | — | **C**: oogring, lichte keel, juveniel; + geslacht (jonge mannen donkere snavel, veel juvenielen niet te sexen) en leeftijd (ruigrens, snavel tot december donker); habitat met Sovon-dichtheden; aantal + trend incl. usutu-daling | BZH, Naturalis, VB, Sovon |
| Statusveld, `redList` | Standvogel, ook wintergast · jaarrond · null | **B** | Sovon Rode Lijst "-" |

### 2.3 sp046 Zanglijster (*Turdus philomelos*)

| Veld | Oud | Nieuw | Bron · bewijsgrens |
|---|---|---|---|
| `size.length` | 20–22 cm | **C: ca. 20–22 cm** (`basis.biometrics`; KV-14 vraagt de §1.1-notatie) | VB en BZH 20–22; Naturalis en MME 23 (één waarde) |
| `size.wingspan` | 33–36 cm | **B** (alleen MME; O, B34-8) | MME |
| `size.weight` | 55–100 g | **C: 65–100 g** | MME; 55 g had geen bron (O, B34-8) |
| `plumage.juv` | "Lichte vlekjes en streepjes op rug en vleugeldekveren." | **C**: geliger getint, lichte schachtstreepjes op rug en dekveren | BZH, Naturalis |
| `fieldmarks`, `adult_m` | — | **B**; pin "pijlpuntige" intact | VB, Naturalis |
| `distribution` | "Loofbossen en tuinen heel NL; deel overwintert" | **C**: bijna overal met genoeg bomen en struiken; talrijkst in gevarieerd loofbos, jonge aanplant en groene stadswijken, schaarser op droge zandgronden; deel overwintert vooral in west en zuid | Sovon, VB |
| Statusveld, categorie | Standvogel, ook doortrekker · standvogel | **ongewijzigd, O** (B34-9) | VB: meeste broedvogels trekken weg |
| Leefwijze `period` + `months` | mrt–aug (afgeleid) | **C**: "begin april tot begin juli, pieken half april tot half mei en in juni"; apr-jul | Sovon eileg; VB eind maart–in juli |
| Leefwijze `broods` · `migration` | 2–3 · "Standvogel en trekvogel; veel doortrek in oktober" | **C**: "2, soms 3" · deels trekvogel naar Frankrijk, Spanje, Zuid-Engeland vanaf september; doortrek uit Scandinavië; deel overwintert. "Veel doortrek in oktober" niet teruggevonden en vervallen | VB, Sovon (O, B34-10) |
| Leefwijze `eggs` 4–5, `incubation` 12–14, `fledging` 13–14, `nest`, `diet`, `behaviour`, `voice` | — | **B** | VB, Sovon, Naturalis |
| Profiel `basis`, `detail`, `habitat`, `status`, `life` | — | **C**: biometrics; + leeftijd (BZH ruigrens, spitse staartpennen); habitat Sovon/VB; aantal + trend; + trek | BZH, Sovon, VB |

### 2.4 sp047 Kramsvogel (*Turdus pilaris*)

| Veld | Oud | Nieuw | Bron · bewijsgrens |
|---|---|---|---|
| `size.length` | ca. 22–27 cm | **ongewijzigd, O** (B34-11) | VB 22–27; BZH en MME 25–26; Naturalis 26. §1.1 zou ca. 24–26 cm geven; `test_guide_poses.mjs` pint /22–27/ |
| `size.wingspan` | 39–42 cm | **B** (alleen MME; O, B34-12) | MME |
| `size.weight` | 80–130 g | **C: 80–120 g** | MME; 130 g had geen tweede bron (O, B34-12) |
| `plumage.juv` | "Bruinigere kop en doffere mantel …" | **C**: kop bruin met grijze zweem, valere mantel, grijze stuit steekt af tegen zwarte staart, gevlekte borst | Naturalis |
| `distribution` | "… uiterst schaars broedend in oostelijk/zuidelijk NL" | **C**: + "(10–25 paren, 2018–2020)" | Sovon, VB |
| `fieldmarks`, `adult_m`, `redList` Gevoelig, `breeding` incidenteel | — | **B** | VB, Sovon, Naturalis |
| Statusveld, `months` | Wintergast · oktober–april · okt-apr | **ongewijzigd, O** (B34-13) | VB najaarstrek vanaf september, voorjaarstrek tot begin mei |
| Leefwijze `period` + `months` | apr–jun (afgeleid) | **C**: "eind maart tot in juni, piek in april"; mrt-jun | Sovon eileg; VB begint eind april |
| Leefwijze `eggs` · `incubation` · `fledging` | 5–6 · 11–14 · 12–15 | **C: 4–6 · 10–13 · 12–16** | Sovon; VB 5–6, 10–13, 12–16 (O, B34-14) |
| Leefwijze `nest` | "Stevig komnest in een boom, vaak in een losse kolonie" | **C**: meestal hoog in een loofboom (populier); vroeger kleine kolonies, nu meestal solitair | Sovon, VB |
| Leefwijze `migration` | "Wintergast uit Scandinavië en Oost-Europa (okt–apr); zeer zelden broedvogel" | **C**: doortrekker en wintergast uit N- en O-Europa; najaarstrek september–november (vooral oktober), voorjaarstrek februari–begin mei; zeer zeldzame broedvogel | VB |
| Leefwijze `broods` 1–2, `diet`, `behaviour`, `voice` | — | **B** | Sovon, VB, Naturalis |
| Profiel `detail`, `habitat`, `status`, `discrepancies`, `open` | discrepantie noemde "kaartwaarde 25–27 cm" (verouderd) | **C**: + leeftijd (BZH); habitat broed/winter; aantal + trend; discrepantie bijgewerkt naar huidige waarde en bronnen. Pins "grijze stuit tegen een zwartachtige staart" en DKH_KRAM_1978 intact | BZH, Sovon, VB, MME, Naturalis |

### 2.5 sp048 Koperwiek (*Turdus iliacus*)

| Veld | Oud | Nieuw | Bron · bewijsgrens |
|---|---|---|---|
| `size.length` | 19–23 cm | **C: ca. 20–23 cm** (`basis.biometrics`) | §1.1: VB 19–23 + BZH 20–22 → (19,5 → 20; 22,5 → 23). Naturalis en MME 21 (één waarde). Discrepantie "Lichaamslengte" daarmee opgelost |
| `size.wingspan` · `weight` | 33–34 · 50–75 | **B** (alleen MME; O, B34-15) | MME |
| `fieldmarks`, `plumage.*`, `breeding` nee, `months` sep-mei, `redList` null | — | **B**; pins `sep-mei`, `nee`, redList null intact | VB, Sovon, Naturalis (O, B34-17) |
| Leefwijze (`diet`, `behaviour`, `migration`, `voice`) | — | **B** | VB, Sovon |
| Profiel `basis`, `detail`, `status`, `discrepancies`, `open` | — | **C**: biometrics; + leeftijd (BZH); aantal (geen broedvogel; winter, doortrek) + trend (Sovon/VB, O, B34-16); lengtediscrepantie verwijderd, broedstatusdiscrepantie behouden | BZH, Sovon, VB |

### 2.6 Bronregister

Nieuw: NAT_RINGMUS, MME_RINGMUS, SOV_MEREL, NAT_MEREL, MME_MEREL, MME_ZANGL, MME_KRAM, SOV_KOPER, NAT_KOPER, MME_KOPER. Bijgewerkt (`confirms`, `checked` 23-12-2026): VB_RINGMUS, SOV_RINGMUS, BZH_RINGMUS, VB_MEREL, BZH_MEREL, VB_ZANGL, SOV_ZANGL, BZH_ZANGL, NAT_ZANGL, VB_KRAM, SOV_KRAM, BZH_KRAM, NAT_KRAM, VB_KOPER, BZH_KOPER. `build_knowledge.py --check`: 108 profielen, 571 bronnen.

## 3. Samenhang leeftijd, geslacht en seizoen

| Soort | Snel herkennen ↔ kleedkaarten ↔ samenvatting ↔ kernkenmerken ↔ details |
|---|---|
| Ringmus | Geslachten gelijk in fieldmarks, kaart, detail, vergelijkingen (#7, #149, #175). Juveniel valer met minder contrastrijke wangvlek (fieldmarks, juv, caution, detail, #150). Leeftijd na volledige rui niet te bepalen (caution, detail) |
| Merel | Man zwart met gele snavel en oogring (fieldmarks, adult_m, summary, keyMarks[0], #193). Vrouw donkerbruin met lichte keel (fieldmarks, adult_f, summary, keyMarks[1]). Juveniel roodbruiner en sterker gevlekt (fieldmarks, juv, summary, keyMarks[2], #152). Geslacht van juvenielen vaak onzeker (detail) |
| Zanglijster | Geslachten gelijk (detail). Juveniel met lichte vlekjes boven (juv, keyMarks[3], detail, #154, #167). Ondervleugel warm geelbruin (adult_m, keyMarks[2], critical, #155, #168) |
| Kramsvogel | Volwassen grijze kop en stuit; juveniel minder contrastrijk met nog afstekende grijze stuit (juv, keyMarks[3], caution, detail, #167). Geslacht in het veld onzeker (caution, detail BZH) |
| Koperwiek | Geslachten gelijk (detail). Leeftijd via ruigrens in de hand (detail). Wenkbrauw, flank en ondervleugel consistent in fieldmarks, adult_m, keyMarks, #156, #157 |

## 4. Bestaande vergelijkingen (beide richtingen, 320/390)

Vergelijkingsdata ongewijzigd (`vergelijkingsdiff.json`: 211 = 211 blokken, labels gelijk, **0 cellen**). Alle 48 vastgelegde trajecten (24 richtingen × 2 breedtes; paren die bij twee B34-soorten horen, staan in beide soortbestanden, met alle rollen incl. alternatieve paren "· paar 2", "Kruin en wang", "In rust", "Volwassen in rust") vóór = ná, 0 fouten.

| Paar | Rollen (390) | Inhoudelijke toets |
|---|---|---|
| Ringmus ↔ Huismus | Mannetje, Vrouwtje, In vlucht, Juveniel, Kruin en wang, In rust / Mannetje · paar 2, Vrouwtje · paar 2 | Kastanjebruine kruin, wangvlek, nekring, geslachten gelijk: in lijn met VB, BZH, Naturalis |
| Ringmus ↔ Heggenmus | … Volwassen in rust | Klein zwart befje, roodbruine kruin: in lijn |
| Merel ↔ Zanglijster | … Vrouwtje · paar 2 / Volwassen | Bruine onderzijde en langere staart (Merel) tegen lichte onderzijde en kortere staart (Zanglijster): Naturalis bevestigt |
| Merel ↔ Spreeuw | … Mannetje · paar 2 | "Opvallende gele tot oranje oogring": BZH, Naturalis |
| Zanglijster ↔ Grote Lijster | … Volwassen | Pijlpuntige vlekken, warmbeige ondervleugel tegen wit: VB, Naturalis, BZH |
| Zanglijster ↔ Kramsvogel | … Volwassen in rust | Grijze kop en stuit, oranjegele borst: VB, Naturalis |
| Zanglijster ↔ Koperwiek | … Volwassen | Wenkbrauw- en mondstreep, koperrode flank: VB, Naturalis |
| Kramsvogel ↔ Koperwiek | … Volwassen | Koperwiek "witachtige grondkleur" (VB "onderdelen wit"); Naturalis noemt een goudige tint op de borst. Geen tegenspraak in de vergelijkingscel, wel nuance (geen wijziging) |

## 5. Schermbewijs (lokaal Chromium, 320 en 390)

Route Soorten → zoeken → soortkaart; Overzicht, Herkenning (accordeons open), Leefwijze (Broeden), Waar. Script `b34/script/capture.py <root> <voor|na> <outdir> <SID>`; vóór op worktree `1da3602`, ná op de kandidaat. Dit is **lokaal** schermbewijs, gescheiden van preview- en toestelbewijs (niet uitgevoerd). Veldbewijzen en vergelijkingen leesbaar in `b34/{voor,na}/*.json`; 224 PNG's in `b34/schermbewijs-b34.zip` met manifest `b34/schermbewijs-b34-manifest.json` (SHA-256 per bestand); controle `b34/zipcontrole.json` (uitgepakt, per bestand byte- en hash-gelijk aan de werkbestanden vóór verwijdering).

| Soort | Fouten / overflow ná | Overzicht ná (320 = 390) | Gewijzigde panelen |
|---|---|---|---|
| sp044 | 0 / nee | Lengte ca. 12–14 cm · Broedperiode apr – aug (ongewijzigd) | Herkenning, Leefwijze, Waar |
| sp045 | 0 / nee | Lengte **ca. 24–27 cm** · Spanwijdte 34–38 cm · Broedperiode **maa – aug** | alle vier |
| sp046 | 0 / nee | Lengte **ca. 20–22 cm** · Spanwijdte 33–36 cm · Gewicht **65–100 g** · Broedperiode **apr – jul** | alle vier |
| sp047 | 0 / nee | Lengte ca. 22–27 cm · Spanwijdte 39–42 cm · Gewicht **80–120 g** · Broedperiode **maa – jun** | alle vier |
| sp048 | 0 / nee | Lengte **ca. 20–23 cm** · Spanwijdte 33–34 cm · Gewicht 50–75 g | Overzicht, Herkenning, Leefwijze |

**Correctie B34-R1:** de set kleedkaarten per soort is vóór en ná gelijk, maar de kleedteksten zijn op 320 en 390 px gewijzigd bij Merel (mannetje, vrouwtje, juveniel), Zanglijster (juveniel) en Kramsvogel (juveniel); zie §2. De 48 vastgelegde vergelijkingstrajecten zijn vóór en ná gelijk. Visuele steekproef: Merel Herkenning 390 en Kramsvogel Leefwijze 320 tonen de nieuwe teksten zonder overlap. Op 320 px breekt het tegellabel "Verspreiding" bij de Kramsvogel midden in het woord af; dat is vóór en ná gelijk (B34-18).

## 6. Diff en controles

- 597-diff (`b34/diff597.json` tegen `1da3602`): 597 = 597; records alleen sp044 (distribution), sp045 (fieldmarks, size, plumage.adult_m/adult_f/juv, distribution), sp046 (size, plumage.juv, distribution), sp047 (size, plumage.juv, distribution), sp048 (size); Leefwijze alleen sp044–sp047; profielen alleen sp044–sp048; vergelijkingsdata gelijk; suggesties ongewijzigd; kaart gelijk.
- Generatoren: `build_life.py` (301 soorten), `build_knowledge.py --check` OK (108/571).

| Controle (kandidaat) | Uitkomst |
|---|---|
| Node `tests/*.mjs` | 80/80 PASS |
| Vaste browserset (14) | 14/14 PASS; `species_catalog_baseline` eerste run afgebroken door mijn eigen timeout van 250 s, herhaling met ruimere timeout PASS (275 s); `aviandra_month_map` direct PASS |
| f3_rev2_r11, r12, r13, r14 browser | PASS (R12/R13/R14 dekken sp045–sp048) |
| lookalike_r09, r10, r12 browser | FAIL, identiek op basis `1da3602` (panelen sp043, sp038, **sp044**) (B30-12, B32-13, B33-12; B34-4) |
| Testartefacten | hersteld; persoonlijke instellingen buiten de commit |
| PR-diff vóór push | lokaal geteld tegen merge-base `9a90191`: 2.960 bestanden (< 3.000) |
| CI op eind-SHA | zie PR-rij "B34" en register |

## 7. Open punten B34

| Code | Soort | Punt |
|---|---|---|
| B34-1 | Ringmus | Gewicht verborgen; MME 19–29 g (man) en 18–27 g (vrouw); tweede uitgever ontbreekt |
| B34-2 | Ringmus | VB noemt de soort met generieke Rode Lijst-tekst ("bedreigd of kwetsbaar"), Sovon Gevoelig; app volgt Sovon |
| B34-3 | Ringmus | Broedgegevens VB (2–7 eieren, 2 soms 3 legsels, broedduur 11–14 d én "twee weken") tegen Sovon (meestal 3–7, één tot drie, 11–14 d); app volgt Sovon |
| B34-4 | Ringmus | `test_lookalike_r12_browser` vindt het vergelijkingspaneel sp044 niet; identiek op basis (zie B33-12) |
| B34-5 | Merel | Broedperiode VB eind maart–juli, Sovon eileg tot augustus; app volgt Sovon |
| B34-6 | Merel | Lengte uit drie bereiken; Naturalis 25 cm niet meegeteld |
| B34-7 | Merel | Spanwijdte 34–38 cm (VB = MME) niet in `basis.biometrics`, omdat de generator ≥ 30 cm op 5 cm afrondt (ca. 35–40 cm); vastgelegd als brontekst |
| B34-8 | Zanglijster | Spanwijdte en gewicht alleen MME; gewicht 55 → 65 g |
| B34-9 | Zanglijster | **Deels afgehandeld in B34-R1 (§8)**: zichtbare statustekst "Deels trekvogel, ook doortrekker". Filtercategorie standvogel ongewijzigd; zie B34-21 |
| B34-10 | Zanglijster | Broedsels VB "tot drie" / Sovon twee; eieren VB 3–5 / Sovon meestal 4–5 |
| B34-11 | Kramsvogel | Lengte ca. 22–27 cm tegen §1.1 ca. 24–26 cm; test pint /22–27/; eigenaarbesluit |
| B34-12 | Kramsvogel | Spanwijdte en gewicht alleen MME; gewicht 130 → 120 g |
| B34-13 | Kramsvogel | Status/maanden okt–apr tegen VB-trekperioden (september–begin mei) |
| B34-14 | Kramsvogel | Eieren VB 5–6 / Sovon 4–6; broedsels VB "vaak twee" / Sovon één tot twee; Sovon- en VB-gegevens deels opgeslagen kopie (14-10-2026) |
| B34-15 | Koperwiek | Spanwijdte en gewicht alleen MME |
| B34-16 | Koperwiek | Wintertrend Sovon laatste 12 jaar stabiel, VB "neemt af" |
| B34-17 | Koperwiek | Maanden sep–mei (test-pin) tegen Sovon (aankomst eind sept/begin okt, voorjaarstrek tot half april) |
| B34-18 | Kramsvogel (UI) | Tegellabel "Verspreiding" breekt op 320 px midden in het woord; vóór = ná; lay-out buiten catalogusscope |
| B34-19 | — | **Afgehandeld (§9.3).** PR-diff 2.960 van 3.000: een volgende ronde met schermbewijs vraagt eerst extra bundeling (bijv. B33-PNG's in `b33/voor`, `b33/na`), anders starten padgefilterde workflows niet |
| B34-20 | alle | ANWB niet geraadpleegd; audio niet getoetst (bestaande NOT TESTED-status Merel/Ringmus ongemoeid) |
| B34-21 (nieuw) | Zanglijster | Kopchip van de soortkaart, kaartcontext onder Waar en homecarrousel lezen `category` en tonen nog "Standvogel" (carrousel: "Standvogel, ook doortrekker"); besluitpunt, zie §8.4. **Blijft open**; aparte appopdracht vastgelegd (§9.2) |
| Overgeërfd | — | B27-8, B30-12, B32-13, B33-12, B33-13, B01-8 |

## 8. B34-R1 · statuscorrectie Zanglijster en bewijsregel (eigenaar 23-12-2026)

Basis en herstelpunt: `97ef9ba5801693881d13f9c2b9873fadf384d3ff` (B34). Alleen B34-9 voor sp046 en de bewijsregel in §5; overige B34-inhoud ongewijzigd.

### 8.1 Bronnen (opnieuw gelezen 23-12-2026)

| Bron | Passage (samengevat) | Bewijsgrens |
|---|---|---|
| Vogelbescherming Zanglijster, onderdeel Trek (https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/zanglijster) | De meeste in Nederland broedende zanglijsters trekken vanaf september naar Frankrijk, Spanje en Zuid-Engeland; een deel van de doortrekkers overwintert, vooral in het westen en uiterste zuiden; terugtrek vanaf eind februari | Nederlandse broedpopulatie, kwalitatief ("de meeste") |
| Sovon 12000, onderdelen Wintervoorkomen en Trek (https://stats.sovon.nl/stats/soort/12000) | Redelijke aantallen overwinteren in het westen en uiterste zuiden, vooral in parken en tuinen; wintermaximum 5.000–12.000 (2012/13–2014/15); overwinteraars bestaan waarschijnlijk deels uit eigen broedvogels; doortrek 50.000–200.000 (2007/08–2011/12) | Sovon beschrijft de trek van eigen broedvogels niet apart |

### 8.2 Wijziging en route

| Bestand | Oud | Nieuw |
|---|---|---|
| `docs/data/vogellijst-nederland.json` (Turdus philomelos) | geen `status_tekst` | `"status_tekst": "Deels trekvogel, ook doortrekker"` |
| `src/data/species.js` via `apply_status.py` (sp046) | `status:'Standvogel, ook doortrekker · jaarrond'` | `status:'Deels trekvogel, ook doortrekker · jaarrond'`, `statusLabel:'Deels trekvogel, ook doortrekker'` |
| `tools/kennisbaseline/knowledge.json` (sp046 `open`) | statuspunt B34-9 | bijgewerkt naar de nieuwe situatie (categorie en gekoppelde plekken open) |

Dit is de bestaande route voor een leesbaar statuslabel naast de categorie (zelfde mechanisme als bij 13 andere soorten, onder meer Blauwe Reiger en Kwak). `apply_status.py` is idempotent: van de 597 soorten verandert alleen sp046. `category` (standvogel), `statusExtra` (trekvogel), `months` (jan-dec), `frequency`, `breeding` en `redList` blijven gelijk. Geen code-, filter- of testwijziging.

### 8.3 Waar de status verschijnt (vóór → ná, 320 en 390, `b34/r1/{voor,na}/sp046-statusbewijs-*.json`)

| Plek | Bron in de code | Vóór | Ná |
|---|---|---|---|
| Leefwijze · statustegel | `statusLabel` ‖ badge(`category`) + "ook" `statusExtra` | Standvogel, ook doortrekker | **Deels trekvogel, ook doortrekker** |
| Soorten-lijst · badge (filter Alle en Standvogel) | `statusLabel` ‖ badge(`category`) | Standvogel | **Deels trekvogel, ook doortrekker** |
| Soorten-lijst · badge (filter Doortrekker) | "Ook" + filtercategorie | Ook doortrekker | Ook doortrekker (ongewijzigd) |
| Soortkaart · kopchip | badge(`category`) | Standvogel | Standvogel (gekoppeld, B34-21) |
| Waar · kaartcontext | badge(`category`) | Standvogel | Standvogel (gekoppeld, B34-21) |
| Home · carrousel (alleen als de soort daar verschijnt) | badge(`category`) + "ook" `statusExtra` | Standvogel, ook doortrekker | ongewijzigd (codecontrole, niet in beeld) |
| Leefwijze · maandbalk en legenda | kleur volgt `category` | standvogel | ongewijzigd |
| `status`-tekstveld | `apply_status.py` | Standvogel, ook doortrekker · jaarrond | Deels trekvogel, ook doortrekker · jaarrond (niet direct zichtbaar; test I1-04) |

Schermen: `b34/r1/schermbewijs-b34-r1.zip` (12 PNG: lijstrij, kop en statustegel × 320/390 × vóór/ná; manifest met SHA-256, `zipcontrole.json` identiek). 0 paginafouten, geen documentoverflow.

### 8.4 Filteruitkomsten en besluitpunt

UI-controle (zoeken "Zanglijster", 320 en 390, vóór = ná): Alle ✓, Standvogel ✓, Doortrekker ✓ (badge "Ook doortrekker"), Wintergast ✗, Zomergast ✗; steeds één resultaat waar zichtbaar. Datacontrole `filteruitkomsten.json` (`matchesSpeciesStatus` over alle 597 soorten): per categorie dezelfde ID-sets vóór en ná (standvogel 106, trekvogel 80, zomergast 76, wintergast 124, schaarsegast 44, dwaalgast 244, exoot 18, ontsnapt 33, historisch 2); actieve filterchips gelijk.

Tekst en categorie zijn niet gekoppeld voor statustegel en lijstbadge, wel voor kopchip, kaartcontext, homecarrousel en maandbalkkleur. Gevolgen per richting, ter besluitvorming:

- **Categorie laten (huidig):** filters ongewijzigd; tegel en lijst zeggen "Deels trekvogel, ook doortrekker", kopchip en kaart "Standvogel".
- **Categorie naar zomergast, met `extra_ook` standvogel en doortrekker:** Zomergast-filter +1 (76 → 77); Standvogel- en Doortrekker-filter behouden de soort via `statusAlso` (badge "Ook standvogel" of "Ook doortrekker"); kopchip, kaart en carrousel tonen "Zomergast"; maandbalk krijgt de zomergastkleur terwijl `months` jan-dec blijft.
- **Categorie naar doortrekker (trekvogel), met `extra` standvogel:** filteraantallen gelijk; kopchip, kaart en carrousel tonen "Doortrekker"; in het Standvogel-filter wordt de badge "Ook standvogel".
- **Codewijziging zodat kopchip, kaartcontext en carrousel `statusLabel` gebruiken:** filters ongewijzigd, maar ook de 13 andere soorten met `statusLabel` krijgen een langere kopchip (bijv. "Standvogel, ook doortrekker en wintergast"); dat is app-code en tests buiten de catalogusscope.

### 8.5 Diff en controles

- 597-diff (`b34/r1/diff597.json` tegen `97ef9ba`): 597 = 597; records alleen sp046 (`status`, `statusLabel`); profielen alleen sp046 (`open`); Leefwijze en bronregister gelijk; vergelijkingsdata gelijk; suggesties ongewijzigd; kaart gelijk.
- Vergelijkingsdiff (`b34/r1/vergelijkingsdiff.json`): 211 = 211 blokken, labels gelijk, 0 cellen.
- `build_knowledge.py --check` OK (108/571). Node 80/80 PASS.
- Vaste browserset 14/14 PASS (`aviandra_month_map` r.106 eerste run FAIL, eerste herhaling PASS; B33-13). f3_rev2_r12, r13, r14 PASS. lookalike_r09, r10, r12 FAIL, identiek op basis `97ef9ba` (panelen sp043, sp038, sp044). Testartefacten hersteld.
- PR-diff vóór push lokaal: 2.970 bestanden.
- CI op de B34-R1-eind-SHA `1f2fbe47c62ef36415cf6bfe5ee49a8eb766136e`: **64/64**, alle 51 workflows gestart, niet gestart 0. `species-data` PASS (https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/51287382443/job/158429702164), r2b PASS (https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/51287381411/job/158429699672).

## 9. Eigenaarakkoord B34 en afronding (23-12-2026)

### 9.1 Akkoord

| | |
|---|---|
| Besluit | Kevin accepteert B34 inclusief B34-R1, sp044 Ringmus, sp045 Merel, sp046 Zanglijster, sp047 Kramsvogel en sp048 Koperwiek, als cataloguscheckpoint op exact `1f2fbe47c62ef36415cf6bfe5ee49a8eb766136e` |
| Onafhankelijke eindcontrole | B34-R1, volgens de eigenaaropdracht van 23-12-2026. Het controleverslag zelf staat niet in de repo |
| CI | 64/64 op deze SHA, alle 51 workflows gestart (§8.5). **Geen CI-uitzondering** van toepassing |
| Teller en wachtrij | 48/597 eigenaar-geaccepteerd; sp044–sp048 toegevoegd aan de appintegratiewachtrij (sp023–sp048); volgende soort sp049 |
| Open punten | Alle punten uit §7 blijven open, behalve B34-19. Ook B27-8 (testherstel, apart besluit), B30-12, B32-13, B33-12, B33-13 en B01-8 blijven open |
| Release | B35, #511, APP_VERSION, appintegratie, merge, deployment en vaste alias HOLD |

### 9.2 B34-21 blijft open

De nieuwe Zanglijsterstatus staat in de soortenlijst en in Leefwijze. De kopchip toont nog "Standvogel" en de filtercategorie blijft gelijk. Ook de kaartcontext onder Waar, de homecarrousel en de maandbalk volgen `category`; bij de maandbalk geldt dat voor de kleur én voor het begin van het aria-label ("Standvogel"). Dat laatste ontbrak in §8.3.

Het onderzoek naar een consistente weergave via `statusLabel`, voor Zanglijster en de 13 andere soorten met zo'n label, is vastgelegd als aparte appopdracht: `docs/catalogus/APPOPDRACHT_STATUSLABEL_B34-21_2026-12-23_CONCEPT.md`. Status: niet gestart.

### 9.3 B34-19 afgehandeld: bundeling B33-schermbewijs

| | |
|---|---|
| Gebundeld | 208 PNG's uit `b33/voor` (104) en `b33/na` (104) in `b33/schermbewijs-b33.zip`, met manifest `b33/schermbewijs-b33-manifest.json` (SHA-256 per bestand); bestaand script `b33/script/bundle.py` |
| Uitpakcontrole | `b33/zipcontrole.json`: `testzip` OK, manifest in ZIP = los manifest, alle 208 bestanden uitgepakt en byte- en SHA-256-gelijk aan `git show 1f2fbe4:<pad>`, bestandenset gelijk |
| Direct leesbaar gebleven | 20 JSON-bestanden (veldbewijzen en vergelijkingen) in `b33/voor` en `b33/na`, en `b33/diff597.json` |
| PR-diff | 2.970 → **2.766** bestanden (−208 PNG, +3 bundelbestanden, +1 appopdracht), geteld tegen merge-base `9a90191` |
| Ruimte | 234 bestanden tot de grens van 3.000. Ter vergelijking: B34 en B34-R1 voegden samen 41 bestanden toe met gebundeld schermbewijs. Bundelen en tellen vóór de push blijft nodig; 208 losse PNG's zouden bijna alle ruimte gebruiken |

### 9.4 Controles bij de afronding

- Alleen bestanden onder `docs/catalogus/` gewijzigd; geen app-, data-, test- of workflowbestanden.
- Node `tests/*.mjs`: 76/76 PASS. Eerdere dossiers noemen 80/80; op `1da3602`, `97ef9ba` en `1f2fbe4` staan 76 `.mjs`-bestanden in `tests/`. Het verschil is niet herleid en de oude vermeldingen zijn niet aangepast.
- Browserset niet lokaal herhaald, omdat de commit alleen documentatie en bewijs raakt.

CI op de afrondings-SHA staat in de PR-rij "B34-afronding" (een vervolgcommit zou de SHA verschuiven).
