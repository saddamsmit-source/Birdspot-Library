# Cataloguscontrole 597 · B29 · sp035 Vink (*Fringilla coelebs*)

| | |
|---|---|
| Opdracht | Eigenaar 20-12-2026: B28-R2 afronden en B29 starten voor alleen sp035 volgens cataloguswerkwijze §7.1, inclusief aansluiting van overlappende claims in samenvatting, kernkenmerken en detailteksten. Geen nieuwe vergelijkingsblokken, kaartdata, kaartlogica of media |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief |
| Basis | `5528cc236446f6b5d74f6b06ed2e59f8b9368854` (B28-afronding). Lokaal = remote = PR-head; werkboom schoon |
| Omvang | Alleen sp035: `species.js` (record), Leefwijze (`species_life.json` → `speciesLife.js`), kennisprofiel (`knowledge.json` → `speciesKnowledge.js`). Bronregister: VB_VINK en BZH_VINK (`checked`), nieuw SOV_VINK en BTO_VINK. Ongewijzigd: vergelijkingsdata, suggesties, kaart, ontwerp, appwerking, schema, tests, generatoren, media en `APP_VERSION` |
| Status | **GEACCEPTEERD ALS CATALOGUSCHECKPOINT** op B29-R1 `a123918f6ad01ed57f2c96dd2fb7f01f59bb585a` (eigenaar 20-12-2026, na onafhankelijke eindcontrole; §9). CI 63/64 met eenmalige uitzondering voor deze commit (B27-8). 35/597 geaccepteerd; release HOLD |

## 1. Bronnen (gelezen 20-12-2026)

| Code | Bron | Reikwijdte | Leesstatus |
|---|---|---|---|
| VB_VINK | Vogelbescherming, Vink | Nederland | live |
| SOV_VINK (nieuw) | Sovon, stats.sovon.nl/stats/soort/16360 (Beschrijving voorkomen; Aantallen; Trend; Broedbiologie) | Nederland | live |
| BZH_VINK | Blasco-Zumeta & Heinze, 16360 Common Chaffinch (identification, sexing, ageing, moult) | Europa | live |
| BTO_VINK (nieuw) | BTO BirdFacts Chaffinch | VK | live |
| RSPB_VINK | RSPB, Chaffinch (spanwijdte 24,5–28,5 cm in `basis.biometrics`) | VK | **niet opnieuw gelezen** (B29-2) |
| GBIF | species/match: *Fringilla coelebs* Linnaeus, 1758, usageKey 2494422, ACCEPTED, Fringillidae | taxonomie | live |
| ANWB | — | — | **NOT TESTED** |

Leesgrens: alle pagina's zijn gelezen via WebFetch-samenvattingen met korte letterlijke fragmenten. Er zijn geen volledige paginateksten geciteerd.

## 2. Claims per veld (oud → nieuw)

Legenda: **B** = bevestigd · **C** = gecorrigeerd · **O** = open.

Uitgangspunt voor overlap: één formulering voor de borstkleur van het mannetje in `fieldmarks`, `adult_m`, `summary` en `keyMarks`, **"roze- tot oranjerode borst en wangen"**. Die verbindt VB ("oranjerode borst en wangen") en BZH ("pinkish" / "reddish-pink cheeks and breast"). Oud stonden er vier varianten naast elkaar: oranjerode, roze-rode, roze-oranje en rozerode. **Uitzondering:** `plumage.breeding` ("roze-oranje borst") en `plumage.winter` blijven ongewijzigd. Ze worden geleverd en getest vanuit `tools/species/seasonal_plumage.json` (`test_species_detail.py` r. 118, H2-01) en vallen buiten deze ronde (B29-11). De vleugelstrepen heten overal **"twee lichte vleugelstrepen"**, net als in de bestaande vergelijkingsblokken. VB noemt ze wit; "licht" dekt dat. De bestaande test `tests/test_guide_poses.mjs` r. 241–242 legt "Twee lichte vleugelstrepen" en "vrouwtje en jong" in `fieldmarks` vast; tests blijven ongewijzigd. De `critical`-regel over de Huismus ("zonder dezelfde twee witte vleugelstrepen") is ongewijzigd.

| Veld (scherm) | Oud | Nieuw | Bron · vindplaats · populatie / bewijsgrens |
|---|---|---|---|
| `nameSci`, `family`, `nameEN`, `category`, `status`, `statusExtra`, `months`, `breeding`, `frequency`, `regions` | *Fringilla coelebs* · Vinken · Common Chaffinch · standvogel, ook wintergast · jaarrond · algemeen · bos, stedelijk, agrarisch | **B** | GBIF ACCEPTED (Fringillidae); SOV: "een van de talrijkste broedvogels", Nederlandse broedvogels overwinteren grotendeels in eigen land, miljoenen doortrekkers; VB. `agrarisch` niet apart bevestigd (O, B29-6) |
| `redList` | geen | **B** | SOV Rode Lijst-veld "-" |
| `fieldmarks` (Overzicht · Snel herkennen) | twee lichte vleugelstrepen, witte buitenste staartpennen; man blauwgrijze kruin, oranjerode borst; vrouw en jong bruiner | **C**: "Twee lichte vleugelstrepen en witte buitenste staartpennen; de vleugelstrepen zijn het opvallendste kenmerk. Korte kegelsnavel. Mannetje in broedkleed met blauwgrijze kruin en nek en roze- tot oranjerode borst en wangen, in de winter doffer; vrouwtje en jong zijn bruiner. Een vrouwtje kan op een vrouwtje Huismus lijken." | VB (blauwgrijs petje, oranjerode borst en wangen, "korte, kegelvormige snavel", twee witte vleugelstrepen "het opvallendste kenmerk", vrouwtje "kan worden aangezien voor" vrouwtje Huismus); BZH (grey head and neck, pinkish breast and cheeks "duller in winter", females and juveniles brownish) |
| `size.length`, `size.wingspan` | ca. 14–16 cm · ca. 25–28 cm | **B** | §1.1 lengte: VB 14–16, BZH 14–16. Spanwijdte: VB 25–28 bevestigd; RSPB 24,5–28,5 niet opnieuw gelezen (B29-2) |
| `size.weight` (zichtbaar in Overzicht) | 18–29 g | **ongewijzigd, O** (B29-1) | VB en BZH geven geen gewicht. BTO (VK): volwassen vogels 21,8 ± 3,6 g; mannetje 22,6 ± 2,6; vrouwtje 20,9 ± 4,4. Geen tweede uitgever voor een bereik (§1.1) |
| `plumage.adult_m` (Mannetje) | blauwgrijs hoofd; roze-rode borst; groen-bruine rug; witte vleugelbanden; witte buitenstaartpennen | **C**: blauwgrijze kruin en nek; roze- tot oranjerode borst en wangen; groen-bruine rug; twee lichte vleugelstrepen en wit op de schouder; zwarte staart met witte buitenste staartpennen | VB (zwarte staart met witte buitenste staartpennen); BZH (white patches on wing, shoulders and tail). "Groen-bruine rug" niet in de gelezen bronnen (O, B29-3) |
| `plumage.adult_f` (Vrouwtje) | grijsbruin met twee lichte vleugelstrepen en witte buitenste staartpennen | **C**: grijsbruin, met bruine kop en borst; twee lichte vleugelstrepen en witte buitenste staartpennen; kan op een vrouwtje Huismus lijken | BZH sexing ("head and breast brown"); VB |
| `plumage.juv` (Juveniel) | bruin kleed met lichte vleugelstrepen; lijkt op een vrouwtje | **C**: lijkt op een vrouwtje, met vers verenkleed en spitse staartpunten; geslacht niet zeker op het kleed | BZH: juveniel "resembles a female" met vers kleed en "pointed tips"; juvenielen "cannot be sexed safely using plumage characteristics" |
| `plumage.jaarling` (Jaarling) | leeg | **C (nieuw)**: tot het tweede voorjaar een ruigrens in de vleugel (donkere vernieuwde tegen bruinere oude jeugdveren); niet-geruide staartpennen spits; volwassen vogels geen ruigrens en meer afgeronde staartpunten. **In de hand, aanvullend** | BZH ageing (first year tot het tweede voorjaar; adult "quite rounded"). Grens: in de hand |
| `plumage.breeding`, `plumage.winter` | roze-oranje borst; blauwgrijze snavel · doffer met bruingetinte kruin; lichte snavel | **ongewijzigd, O** (B29-4 snavelkleur, B29-11 borstformulering) | Bronbestand `seasonal_plumage.json` is vastgelegd in H2-01. BZH "duller in winter" bevestigt "doffer"; snavelkleur per seizoen staat niet in VB of BZH |
| `distribution` (Waar) | heel Nederland; loofbos, parken, tuinen en akkers | **C**: broedt in heel Nederland in allerlei landschappen met bomen (bossen, parken, tuinen, groene wijken); dichtheid hoogst in bosrijke gebieden op de hoge gronden; 400.000–500.000 broedparen (2018–2020); winter max. 1–2 miljoen (2012/13–2014/15); in maart en vooral oktober miljoenen noordelijke doortrekkers | SOV Broedtijd ("allerlei landschappen zolang er maar bomen zijn", "het hoogst in de bosrijke gebieden op de hoge gronden", parken en groene wijken); SOV Buiten broedtijd; SOV en VB Aantallen. "Akkers" vervalt als broedhabitat (niet in de bronnen) |
| Leefwijze `period` | apr–jul | **B** (O, B29-5) | VB: midden maart tot midden juli; SOV eileg begin april–begin juni; BTO eerste legsels gem. 30 apr (VK) |
| Leefwijze `eggs`, `broods` | 4–5 · 1–2 | **B** | SOV "meestal 4-5 eieren", "Eén tot twee broedsels"; VB 3–5, tweede legsel "eerder uitzondering dan regel"; BTO 4–5 (VK) |
| Leefwijze `incubation` | 12–14 d | **C: 10–14 dagen** | VB en SOV 10–14 d. BTO 12–13 d (VK) |
| Leefwijze `fledging` | 13–14 d | **C: 12–15 dagen; de familie blijft na het uitvliegen nog 20–35 dagen bijeen** | VB en SOV 12–15 d; SOV "familie blijft na uitvliegen 20-35 dagen bijeen". BTO 13–15,5 d (VK) |
| Leefwijze `nest` | komnestje van mos en korstmos in boom of struik | **C**: komnestje van mos en gras, bekleed met dierenhaar en veren; goed verborgen tegen een dikke tak of diep in een struik | VB (mos en gras, dierenhaar en veren, verborgen tegen een tak of in een diepe struik); SOV ("fantastisch weggewerkt tegen dikke tak of diep in struik"). "Korstmos" niet in de gelezen bronnen en uit Leefwijze gehaald, gelijk aan het profiel (O, B29-7) |
| Leefwijze `diet` | zaden; in de broedtijd insecten | **C**: zaden en zachte plantendelen, in het najaar veel beukennootjes; in het broedseizoen insecten | VB |
| Leefwijze `behaviour` | veel op de grond; in de winter in groepen met Kepen | **C**: veel op de grond, in het najaar in grote groepen onder beuken; in de winter ook gemengde groepen met andere vinken, zoals Kepen | VB (grote groepen op de grond onder beuken); BTO ("mixed flocks with other finches", VK). Keep als voorbeeld uit het bestaande profiel (VB_KEEP) |
| Leefwijze `migration` | standvogel; in oktober honderdduizenden Scandinavische Vinken | **C**: meeste Nederlandse Vinken blijven, een deel trekt naar het zuiden; van half september tot eind november, vooral in oktober, miljoenen Vinken uit Noord- en Noordoost-Europa overdag in groepen; voorjaarstrek vooral maart en april | VB (trekperiode, overdag in groepen, voorjaarstrek, mannetjes voorop); SOV ("miljoenen noordelijke Vinken", maart en vooral oktober). "Honderdduizenden" en "Scandinavische" vervangen |
| Leefwijze `voice` | vrolijke slag eindigend in een krul; roep "vink-vink" | **C**: aflopende zang (vinkenslag) die eindigt met een korte verhoging; roep "vink-vink"; daarnaast vluchtroep en regenroep. **Niet zichtbaar** (B20-7) | VB (zang; roepen: roep, vluchtroep, territoriumroep/regenroep). De klank "vink-vink" staat niet in VB (O, B29-8) |
| Profiel `summary`, `keyMarks[1]` (Meer kenmerken) | "…rozerode borst" · "rozerode borst en wangen" | **C**: summary noemt ook de witte buitenste staartpennen en blauwgrijze kruin en nek met roze- tot oranjerode borst en wangen; keyMarks[1] + "in de winter doffer" | VB, BZH. `keyMarks[0]` en `[2]`, `caution`, `critical`, `similar`, `voice`, `basis` en `detail[0]` inhoudelijk ongewijzigd |
| Profiel `detail[1]` (leeftijd) | juvenielen lijken op vrouwtjes; zicht op veren nodig | **C**: juveniel met vers kleed en spitse staartpunten, geslacht niet zeker op kleed; eerstejaars ruigrens tot het tweede voorjaar; adult geen ruigrens, meer afgeronde staartpunten; zicht op de veren of in de hand | BZH |
| Profiel `habitat`, `status` (+ aantal, trend), `life` | habitat: bossen, boomrijke tuinen en parken; status alleen voorkomen; life alleen voedsel | **C/nieuw**: habitat volgens SOV en VB (meer in het oosten); aantal (broed, winter, doortrek; niet op Rode Lijst); trend (broedvogels sinds 1990 en laatste 12 jaar "significante toename, <5% per jaar"; wintervogels sinds 1980 "significante afname, <5% per jaar", laatste 12 jaar "geen significante aantalsverandering"; sterke toename door bosaanplant, VB); life voedsel, broeden, trek | SOV, VB |
| Bronregister | — | **nieuw** SOV_VINK (NL01) en BTO_VINK (EU · VK); `checked` 20-12-2026 voor VB_VINK en BZH_VINK. RSPB_VINK ongewijzigd | — |

## 3. Bestaande vergelijkingen (beide richtingen, 320/390)

| Paar | Blokken | Route (beide richtingen) | Oordeel |
|---|---|---|---|
| Vink ↔ Huismus (sp043) | vrouwtjes in rust | Vink: eerste suggestie Huismus · Huismus: "Wijzig soort" → Vink | juist; sluit aan op de nieuwe Vrouwtje-tekst |
| Vink ↔ Groenling (sp036) | vrouwtjes in rust | "Wijzig soort" → kiezer, beide richtingen | juist |
| Vink ↔ Goudvink (sp040) | vrouwtjes in rust; mannetje | Vink → kiezer · Goudvink: eerste suggestie Vink | juist |
| Vink ↔ Appelvink (sp041) | mannetje; vrouwtjes; juvenielen | Vink → kiezer · Appelvink: eerste suggestie Vink | juist |

- Vastgelegde data vóór = na in alle 16 opnamen (8 richtingen × 320/390); schermen maximaal 1/255 verschil.
- Geen nieuw vergelijkingsblok. Keep (sp181) staat alleen in het profiel (`critical`, `similar`), zonder vergelijkingsblok.
- De vergelijkingsknoppen tonen "Foto ontbreekt"; dat is een bestaande mediaregel buiten deze ronde.

## 4. Schermbewijs (lokaal Chromium, 320 en 390)

Route: Soorten → zoeken "Vink" → lijstrij sp035 → soortkaart → tab (`b29/script/capture.py`; opent de accordeons onder Leefwijze en Waar). Vóór = `5528cc2`, na = kandidaat.

| Scherm | Na (320 en 390) |
|---|---|
| Overzicht | nieuwe Snel herkennen; lengte, spanwijdte en gewicht ongewijzigd |
| Herkenning | Mannetje, Vrouwtje en Juveniel nieuw; Broedkleed en Winterkleed vóór = na; **Jaarling nieuw**; Meer kenmerken (samenvatting, kernkenmerken, leeftijd) nieuw en onderling gelijk geformuleerd; Zang en roep ongewijzigd (alleen opnamen met de melding dat soort en geluidstype niet bevestigd zijn) |
| Leefwijze | broedduur 10–14 d, nestjongen 12–15 d + familie 20–35 d, nest, voedsel, gedrag, trek nieuw; Status en trend en Voedsel, broeden en trek (accordeons) nieuw |
| Waar | nieuwe verspreidingstekst; Leefgebied in detail nieuw; kaart en filters gelijk |
| Onzichtbaar | stemtekst ("vinkenslag", "vink-vink") vóór en na op geen scherm (B20-7); bronlabels niet getoond |
| Overlap | "Roze-rode" en "rozerode" staan op geen scherm meer; "roze-oranje" alleen nog onder Broedkleed (B29-11) |
| Overloop / fouten | 0 paginafouten; overloop vóór = na op alle tabbladen |

## 5. Kaart

Buiten deze ronde: data en logica ongewijzigd (597-diff: kaart gelijk). Geen nieuwe GBIF-telling uitgevoerd (B01-8).

## 6. Controles

| Controle | Uitkomst |
|---|---|
| 597-vergelijking t.o.v. `5528cc2` (`b29/diff597.json`) | 597 = 597. Soortrecord sp035: `fieldmarks`, `plumage.adult_m/adult_f/juv/jaarling`, `distribution`. Leefwijze sp035: `behaviour`, `diet`, `fledging`, `incubation`, `migration`, `nest`, `voice`. Profiel sp035: `summary`, `keyMarks`, `detail`, `habitat`, `status`, `life`. Bronregister: VB_VINK, BZH_VINK, SOV_VINK, BTO_VINK. Vergelijkingsdata, suggesties (0/597) en kaart gelijk |
| Generatoren | `build_knowledge.py --check`: 108 profielen, 538 bronnen, gelijk. `build_life.py`: 301 soorten |
| Node | 76/76 PASS. Een eerste run gaf 75/76: `test_guide_poses.mjs` r. 241 eist "Twee lichte vleugelstrepen" in `fieldmarks`. De tekst is daarop aangepast (niet de test); daarna zijn de na-opnamen en de 597-diff opnieuw gemaakt |
| Browser | 14/14 PASS bij de eerste run op de definitieve stand, geen herhalingen. In een eerste reeks faalde `test_species_detail.py` r. 118 (H2-01) op de gewijzigde `breeding`-tekst; die wijziging is teruggedraaid (B29-11), daarna zijn de 597-diff, de na-opnamen en de volledige reeks opnieuw gedraaid |
| CI | 63/64 op `1893232`; `species-data` r. 149 (B27-8): https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/50610410760/job/156165273752 |

## 7. Open punten B29

| ID | Punt | Eerstvolgende controle |
|---|---|---|
| B29-1 | Gewicht 18–29 g: **verborgen in B29-R1** (§8). BTO: 19–25,2 g (5e–95e percentiel, n = 69.727 volwassen vogels, VK). Maatbesluit blijft open | maatbesluit B20-1 |
| B29-2 | Spanwijdte-tweede bron RSPB (24,5–28,5 cm) niet opnieuw gelezen | volgende bronronde |
| B29-3 | ~~"Groen-bruine rug" niet in de gelezen bronnen~~ **opgelost in B29-R1**: "roodbruine rug en olijfgroene stuit" (Naturalis) | — |
| B29-4 | Snavelkleur per seizoen (blauwgrijs broedkleed, licht winter) niet in de gelezen bronnen; ongewijzigd | handboekbron |
| B29-5 | Broedperiode: VB half maart–half juli, SOV eileg begin april–begin juni; app houdt "apr–jul" | eigenaarbesluit |
| B29-6 | Regio `agrarisch` niet apart bevestigd (SOV: alle landschappen met bomen) | eigenaarbesluit |
| B29-7 | Korstmos als nestmateriaal niet in VB/SOV; uit Leefwijze gehaald om aan te sluiten op het profiel | bron die korstmos noemt |
| B29-8 | Klank "vink-vink" niet in VB; stemtekst niet zichtbaar (B20-7) | audiocontrole / B20-7 |
| B29-9 | `nameEN` niet opnieuw tegen IOC getoetst | taxonomiecontrole |
| B29-10 | Leesstatus: ANWB NOT TESTED | — |
| B29-11 | ~~`plumage.breeding` zegt "roze-oranje borst"~~ **opgelost in B29-R1** via `seasonal_plumage.json` + `apply_plumage.py`; H2-01 intact | — |
| B27-8 | CI `species-data` r. 149 (Kuifeend-thumbnail): ook op `1893232` (run 50610410760/job/156165273752) en `a123918` (run 50625205286/job/156211523083) | testherstel apart besluit |
| B01-8 | Kaart niet opnieuw tegen GBIF getoetst | kaartherbouw |
| Profiel `open` | Vink/Keep zonder geverifieerd gidsfoto-paar (bestaand, ongewijzigd) | media |

Teller: technisch getoetst **35** · eigenaar geaccepteerd 34 · 0 volledig geverifieerd. Volgende ID: sp036.

## 8. Revisie R1 (eigenaar 20-12-2026) · B29-3, B29-11, B29-1

| | |
|---|---|
| Opdracht | Drie goedgekeurde correcties voor sp035; overige kleedkenmerken behouden |
| Basis | `1893232dd5480e0126b45de125adabbe3ca70f92`. Lokaal = remote = PR-head; writerclaim actief; werkboom schoon |
| Bronbewijs | **Naturalis**, Birds of Europe 3.1: *Fringilla coelebs* (Chaffinch), Field characters (https://birds-europe.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/taxon.php?id=131018): "Male has bluish grey head with pinkish brown sides, warm rufous brown mantle and back, olive-green rump" (Europa, volwassen mannetje). **BTO** BirdFacts Chaffinch (https://www.bto.org/learn/about-birds/birdfacts/chaffinch), Body weight (live birds, ringing data): adults "21.8±3.6 g" "(19-25.2 g, N=69727)" (5e–95e percentiel; Britse volwassen vogels). Beide gelezen 20-12-2026; BTO via opgeslagen kopie |
| 1 · B29-3 `plumage.adult_m` (Mannetje) | OUD: "…; groen-bruine rug; …" NIEUW: "…; roodbruine rug en olijfgroene stuit; …". Overige kenmerken ongewijzigd |
| 2 · B29-11 `plumage.breeding` (Broedkleed) | OUD: "Mannetje met blauwgrijze kruin en nek en roze-oranje borst; blauwgrijze snavel". NIEUW: "Mannetje met blauwgrijze kruin en nek en roze- tot oranjerode borst en wangen; blauwgrijze snavel". Gewijzigd in `tools/species/seasonal_plumage.json` en toegepast met `python tools/species/apply_plumage.py` ("1 verenkleed-records bijgewerkt"). Test H2-01 ongewijzigd en PASS. Snavelkleur blijft open (B29-4). `winter` ongewijzigd |
| 3 · B29-1 gewicht (Overzicht) | Verborgen via de bestaande instelling `guideReview.dimensions` = ['length', 'wingspan'] (`dimensionTiles`, detailSections.js r. 419–422). Nieuw `guideReview` voor sp035: datum 20-12-2026; `similarSexes: false` (gelijk aan het vorige gedrag zonder `guideReview`, dus geen badge "Man en vrouw lijken op elkaar"); vijf bronnen (VB, BZH, Sovon, Naturalis, BTO); notitie met het BTO-percentiel. `size.weight` blijft in de data staan. Maatbesluit open |
| 597-vergelijking t.o.v. `1893232` (`b29/r1/diff597.json`) | 597 = 597. Soortrecord sp035: `plumage.adult_m`, `plumage.breeding`, `guideReview.date/similarSexes/dimensions/sources/note`. Daarnaast `tools/species/seasonal_plumage.json` (alleen de sp035-invoer). Leefwijze, kennisprofielen, bronregister, vergelijkingsdata, suggesties en kaart gelijk |
| Schermbewijs 320/390 (`b29/r1/voor`, `b29/r1/na`) | Route: Soorten → zoeken "Vink" → lijstrij sp035. **Overzicht**: tegel "Gewicht 18–29 g" weg, "Lengte ca. 14–16 cm" en "Spanwijdte ca. 25–28 cm" blijven. De paneeltekst verschilt alleen in die tegel. **Herkenning**: Mannetje toont "roodbruine rug en olijfgroene stuit"; Broedkleed toont "roze- tot oranjerode borst en wangen", gelijk aan Snel herkennen en Mannetje. Geen badge vóór en na. Leefwijze en Waar vóór = na. Vergelijkingen (8 richtingen × 2 breedtes): data gelijk, schermen ≤ 1/255. 0 paginafouten; overloop vóór = na |
| WebFetch-instelling | `.claude/settings.local.json` met de vijf domeinregels in `permissions.allow`; buiten de repo gehouden via `.git/info/exclude` (niet gecommit). Sovon-Vinkpagina geopend zonder blokkade. Blijvend zolang deze cloudwerkruimte bestaat; niet gegarandeerd in een nieuwe sessie of omgeving |
| Generator | `apply_plumage.py`: 1 verenkleed-record bijgewerkt. `build_knowledge.py --check`: 108 profielen, 538 bronnen, gelijk aan de bron; geen profielwijziging |
| Node | 76/76 PASS. De eerste run gaf 75/76: `test_vercelignore_runtime.mjs` meldt de lokale, niet-gecommitte `.claude`-map (WebFetch-instelling). Herhaald met die map tijdelijk opzij: 76/76; daarna teruggezet. CI ziet de map niet |
| Browser | 14/14 PASS bij de eerste run, inclusief `test_species_detail.py` (H2-01) |
| CI | 63/64 op `a123918f6ad01ed57f2c96dd2fb7f01f59bb585a`; `species-data` r. 149 (B27-8): https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/50625205286/job/156211523083 |

## 9. Eigenaarakkoord B29 (20-12-2026)

| | |
|---|---|
| Besluit | Eigenaar accepteert B29 sp035 Vink, inclusief R1, als **cataloguscheckpoint** op `a123918f6ad01ed57f2c96dd2fb7f01f59bb585a` na de onafhankelijke eindcontrole van B29-R1 |
| Gecontroleerd vóór vastleggen | Lokaal = remote = PR-head #490 = `a123918f6ad01ed57f2c96dd2fb7f01f59bb585a`; writerclaim Claude actief, alleen deze tak; werkboom schoon |
| CI-uitzondering | GitHub 63/64 op `a123918f6ad01ed57f2c96dd2fb7f01f59bb585a`. De eigenaar staat 63/64 **eenmalig en uitsluitend toe voor de catalogusacceptatie van deze commit**. De uitzondering geldt niet voor latere commits, appintegratie of release |
| B27-8 (open) | `species-data` faalt op `tests/test_personal_guide.py` r. 149 (thumbnail sp092 Kuifeend). B29-runs: `1893232` https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/50610410760/job/156165273752 · `a123918` https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/50625205286/job/156211523083. Testherstel blijft open (apart besluit) |
| Opgelost | B29-3 (Mannetje: roodbruine rug en olijfgroene stuit) en B29-11 (Broedkleed: roze- tot oranjerode borst en wangen), beide in B29-R1 (§8) |
| B29-1 (open) | Gewicht verborgen; het maatbesluit zelf blijft open (B20-1) |
| Open (gedocumenteerd) | B29-1, B29-2, B29-4 t/m B29-10, B27-8 en B01-8 |
| App | sp035 in de wachtrij voor de volgende geautoriseerde appintegratie (met sp023–sp034). Geen appintegratie in deze ronde |
