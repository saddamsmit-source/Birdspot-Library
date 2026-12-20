# Cataloguscontrole 597 · B28 · sp034 Staartmees (*Aegithalos caudatus*)

| | |
|---|---|
| Opdracht | Eigenaar 18-12-2026: B27-R2 afronden en B28 starten voor alleen sp034 volgens cataloguswerkwijze §7.1. Geen nieuwe vergelijkingsblokken, kaartdata, kaartlogica of media |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief |
| Basis | `a9bfa76d6955a3a7db191054f3fa69f154bfabe4` (B27-afronding). Lokaal = remote = PR-head; werkboom schoon |
| Omvang | Alleen sp034: `species.js` (record), Leefwijze (`species_life.json` → `speciesLife.js`), kennisprofiel (`knowledge.json` → `speciesKnowledge.js`). Bronregister: de vier Staartmees-sleutels (metadata) en nieuw `BTO_STAARTMEES`. Ongewijzigd: vergelijkingsdata, suggesties, kaart, ontwerp, appwerking, schema, tests, generatoren, media en `APP_VERSION` |
| Status | **GEACCEPTEERD ALS CATALOGUSCHECKPOINT** op B28-R2 `aaf5a136d20916ddb28cd96e8e95ce1081b62244` (eigenaar 20-12-2026, na onafhankelijke eindcontrole; §10). CI 63/64 met eenmalige uitzondering voor deze commit (B27-8). 34/597 geaccepteerd; release HOLD |

## 1. Bronnen (gelezen 19-12-2026)

| Code | Bron | Reikwijdte | Leesstatus |
|---|---|---|---|
| VB_STAARTMEES | Vogelbescherming, Staartmees | Nederland | live |
| SOV_STAARTMEES | Sovon, stats.sovon.nl/stats/soort/14370 (Beschrijving voorkomen; Aantallen; Trend; Broedbiologie) | Nederland | live |
| BZH_STAARTMEES | Blasco-Zumeta & Heinze, 14379 Long-tailed Tit (identificatie, sexing, ageing, rui) | Europa | live |
| BTO_STAARTMEES (nieuw) | BTO BirdFacts Long-tailed Tit | VK | opgeslagen kopie, 18-12-2026 |
| RSPB_STAARTMEES | RSPB, Long-tailed Tit | **VK** | opgeslagen kopie; lengte en spanwijdte staan niet in de paginatekst (alleen staart ca. 9 cm) |
| GBIF | species/2495000: *Aegithalos caudatus* (Linnaeus, 1758), Aegithalidae, status **DOUBTFUL** (B28-1) | taxonomie | live |
| ANWB | — | — | **NOT TESTED** |

Leesgrens: VB, Sovon, BZH, BTO en RSPB zijn gelezen via WebFetch-samenvattingen met korte letterlijke fragmenten. Er zijn geen volledige paginateksten geciteerd.

## 2. Claims per veld (oud → nieuw)

Legenda: **B** = bevestigd · **C** = gecorrigeerd · **O** = open.

| Veld (scherm) | Oud | Nieuw | Bron · vindplaats · populatie / bewijsgrens |
|---|---|---|---|
| `nameSci`, `family`, `nameEN` | *Aegithalos caudatus* · Staartmezen · Long-tailed Tit | **B** (GBIF-status O) | GBIF 2495000 (Aegithalidae); GBIF markeert de naam als DOUBTFUL (B28-1). IOC niet opnieuw getoetst (B28-6) |
| `category`, `status`, `months`, `breeding` | standvogel · jaarrond · jan–dec · ja | **B** | SOV "Broedvogel - jaarrond aanwezig", standvogel; VB "geen seizoenstrek" |
| `redList` | geen | **B** | SOV Rode Lijst-veld "-" |
| `frequency` | vrij-algemeen | **B** | SOV/VB 20.000–25.000 paren (2018–2020) |
| `regions` | bos, struweel, stedelijk | **C: + duinen** | SOV Broedtijd: in west en noord lang "beperkt tot de duinen, moerasbos en stedelijk gebied" |
| `fieldmarks` (Overzicht · Snel herkennen) | klein, rond, lange staart, korte snavel, lichte kop | **C**: zwart-witte staart langer dan het lijf; kleine snavel; witte kop met brede zwarte zijkruinstrepen tot de donkere rug; roze tinten op bovendelen en buik; man = vrouw; juveniel donker masker; witte kop bewijst geen Witkopstaartmees | VB ("witte kop met brede zwarte zijkruinstrepen", staart "langer dan het lijf", "kleine puntsnavel"); BZH (zwart-witte staart langer dan het lichaam, zwart-roze bovendelen, roodachtige buik, sexes alike, juveniel "broad dark mask"); SOV (witkop slechts bij uitzondering) |
| `size.length` | ca. 13–15 cm | **B** | §1.1: VB 13–15 (inclusief 7–9 cm staart) + BZH 13–15 (staart 7–9) → ca. 13–15 cm |
| `size.wingspan`, `size.weight` | 16–19 cm · 6–9 g (verborgen) | **ongewijzigd, O** (B28-2) | VB en BZH geven geen spanwijdte of gewicht; RSPB-spanwijdte niet meer op de pagina; BTO 7–8,7 g (5e–95e percentiel, n = 9.928, volwassen vogels, VK) |
| `plumage.adult_m` + badge | kleden lijken op elkaar; lichte kop met strepen | **C**: hetzelfde kleed; witte kop met brede zwarte zijkruinstrepen, zwart-roze bovendelen, lichte onderzijde met roodachtige buik. Badge blijft | BZH (sexing: zelfde kleed; adult: geen masker, zwart-roze bovendelen); VB (kop) |
| `plumage.juv` | donkere kopzijden, bruinere bovendelen, minder roze | **C**: brede donkere maskertekening over oog en wang, bruine i.p.v. zwart-roze bovendelen; middelste staartpennen korter dan de naastliggende (in de hand of op een scherpe foto) | BZH juveniel. Grens: staartpennen alleen bij goed zicht of in de hand |
| `plumage.jaarling` | leeg | **C (nieuw)**: na de volledige rui na de jeugd (meestal klaar begin oktober) niet meer op het kleed van een volwassen vogel te onderscheiden | BZH: "Complete postbreeding and postjuvenile moults, usually finished in early October"; daarna leeftijd niet op kleed te bepalen |
| `distribution` (Waar) | bossen, parken, tuinen en landgoederen met bomen én struiken, verspreid door Nederland | **C**: standvogel van bossen, parken, landgoederen en tuinen met voldoende bomen en struiken; op de hogere gronden gewone broedvogel; in west en noord lang beperkt tot duinen, moerasbos en stedelijk gebied, daar uitgebreid in de laatste decennia van de 20e eeuw door groeiende steden en bosaanplant; 20.000–25.000 broedparen (2018–2020); 50.000–100.000 in de winter (2012/13–2014/15) | VB (leefgebied, aantallen); SOV (Beschrijving voorkomen → Broedtijd; Aantallen) |
| `guideReview` | 3 bronnen, 12-11-2026 | 4 bronnen (+ BTO), notitie (lengte, BTO-gewicht, geslacht en leeftijd BZH), datum 19-12-2026 | — |
| `photoTip` | hele staart; jonge vogel donkere wangen, minder roze rug | **B** | BZH juveniel |
| Leefwijze `period`, `months`, `eggs`, `incubation`, `broods` | eind mrt–mei · mrt–mei · 8–12 · 12–14 d · 1 | **B** (O, B28-3) | VB en SOV (eileg eind maart–half mei, piek april; meestal 8–12 eieren; 12–14 d; één broedsel). BTO (VK): 6–8 eieren, 15–18 d |
| Leefwijze `fledging` | 18–19 d; daarna minstens 2 weken gevoerd | **C: 18–19 dagen** | VB, SOV. "Minstens 2 weken gevoerd" niet in de bronnen gevonden en vervallen. BTO (VK) 15,5–16,5 d (B28-3) |
| Leefwijze `nest` | gesloten bol van mos en korstmos, kleine ingang, tussen struiken | **C**: gesloten bolnest van korstmos en spinrag, binnen bekleed met veel veren, meestal in dicht struweel | VB ("bolvormig nest van korstmossen" in "dichte struwelen"); BTO (korstmos en spinrag, tot 1.500 veren, VK). "Mos" en "kleine ingang" niet in de bronnen gevonden |
| Leefwijze `diet` | kleine insecten en larven; winter zaden | **C**: insecten en rupsen op de dunste takuiteinden; winter ook zaden en graag vetbollen | VB |
| Leefwijze `behaviour` | dunne takken; groepjes via hoge roepjes in contact | **C**: dunste takuiteinden; buiten het broedseizoen familiegroepjes die op achterblijvers wachten, in de winter soms met andere kleine vogels; andere Staartmezen helpen vaak bij het grootbrengen van de jongen. "Contact via hoge roepjes" vervalt (niet in de bronnen gevonden) | VB (groepen, wachten op achterblijver); SOV (familiegroepjes); BTO (coöperatief broeden, gemengde groepen in de winter; VK) |
| Leefwijze `migration` | standvogel; zwerft enkele km | **C** (aangevuld): standvogel zonder seizoenstrek; zwerft buiten de broedtijd in familiegroepjes, meestal binnen enkele km van de geboorteplaats | VB, SOV |
| Leefwijze `voice` | hoge, korte roepjes en scherpe tsjirpende trillertjes | **C**: "Hoge, korte, scherpe en tsjirpende geluiden." "Trillertjes" vervalt | VB. **Niet zichtbaar**: geluidspaneel toont alleen de opname met de melding dat soort en geluidstype nog niet onafhankelijk zijn bevestigd (B28-4) |
| Profiel `summary`, `keyMarks[2]`, `caution` (bronnen), `detail`, `voice`, `basis.size`, `habitat`, `status` (+ aantal, trend), `life` | zie vorige versie | afgestemd op het record. Trend volgens SOV: sinds 1990 "geen significante aantalsverandering", laatste 12 jaar "significante afname, <5% per jaar"; daling in de jaren 90, sindsdien schommelend op lager niveau (SOV, VB). `basis.size` zonder RSPB. `keyMarks[0..1]`, `critical`, `similar`, `open` ongewijzigd | SOV, VB, BZH, BTO |
| Bronregister | RSPB_STAARTMEES scope "Nederland" | **C**: register EU · VK, scope VK, editie met hercontrole; `checked` 19-12-2026 voor VB, SOV, BZH en RSPB; **nieuw BTO_STAARTMEES** (VK) | — |

## 3. Bestaande vergelijking (beide richtingen, 320/390)

| Paar | Route | Inhoud | Oordeel |
|---|---|---|---|
| sp034 → sp174 | eerste suggestie Zwarte Mees | Staart / Kop; tip zijaanzicht | juist; past bij de nieuwe tekst |
| sp174 → sp034 | eerste suggestie Koolmees → "Wijzig soort" → Staartmees | idem | idem |

- Vastgelegde data vóór = na in alle vier opnamen; schermen maximaal 1/255 verschil.
- Geen nieuw vergelijkingsblok. De vergelijkingsknop toont "Foto ontbreekt"; dat is een bestaande mediaregel buiten deze ronde.

## 4. Schermbewijs (lokaal Chromium, 320 en 390)

Route: Soorten → zoeken "Staartmees" → lijstrij sp034 → soortkaart → tab (`b28/script/capture.py`; opent ook de accordeons onder Leefwijze en Waar). Vóór = `a9bfa76`, na = kandidaat.

| Scherm | Na (320 en 390) |
|---|---|
| Overzicht | nieuwe Snel herkennen; lengte ca. 13–15 cm ongewijzigd |
| Herkenning | Volwassen en Juveniel nieuw; **Jaarling nieuw** (rui begin oktober, daarna niet te onderscheiden); Meer kenmerken nieuw; Zang en roep ongewijzigd (alleen opname met melding) |
| Leefwijze | nest, voedsel, gedrag, trek nieuw; nestjongen 18–19 dagen; Status en trend met Aantal en Trend nieuw |
| Waar | nieuwe verspreidingstekst; leefgebied + Duinen; Leefgebied in detail nieuw; kaart gelijk |
| Onzichtbaar | stemtekst ("tsjirpende") vóór en na op geen scherm; bronlabels en `guideReview` niet getoond |
| Overloop / fouten | 0 paginafouten; overloop vóór = na op alle tabbladen |

## 5. Kaart

Buiten deze ronde: data en logica ongewijzigd (597-diff: kaart gelijk). De kaart gebruikt GBIF-sleutel 2495000 (status DOUBTFUL, B28-1). Geen nieuwe GBIF-telling uitgevoerd (B01-8).

## 6. Controles

| Controle | Uitkomst |
|---|---|
| 597-vergelijking t.o.v. `a9bfa76` (`b28/diff597.json`) | 597 = 597. Soortrecords: alleen sp034 (`regions`, `fieldmarks`, `plumage.adult_m`, `plumage.juv`, `plumage.jaarling`, `guideReview.date/sources/note`, `distribution`). Leefwijze: alleen sp034. Kennisprofielen: alleen sp034 (`summary`, `keyMarks`, `caution`, `detail`, `voice`, `basis`, `habitat`, `status`, `life`). Bronregister: VB, BZH, SOV, RSPB, BTO (Staartmees). Vergelijkingsdata, suggesties (0/597) en kaart gelijk |
| Generatoren | `build_knowledge.py --check`: 108 profielen, 536 bronnen, gelijk. `build_life.py`: 301 soorten |
| Node | 76/76 PASS |
| Browser | 14/14 PASS. `aviandra_month_map` faalde in de reeks op de bekende flake (r. 106, Boerenzwaluw-dialoog) en slaagde bij de eerste losse herhaling |
| CI | 63/64 op `c814e70`; `species-data` r. 149 (B27-8): https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/50413156109/job/155552384523 |

## 7. Open punten B28

| ID | Punt | Eerstvolgende controle |
|---|---|---|
| B28-1 | GBIF backbone markeert *Aegithalos caudatus* (2495000) als DOUBTFUL; naam en kaartsleutel ongewijzigd | taxonomiecontrole IOC/GBIF |
| B28-2 | Spanwijdte 16–19 cm en gewicht 6–9 g: niet in VB of BZH; verborgen. BTO 7–8,7 g (VK) als bronvermelding | maatbesluit B20-1 |
| B28-3 | Broedgegevens: VB/SOV 8–12 eieren, 12–14 d broeden, 18–19 d nestjongen; BTO (VK) 6–8, 15–18 d, 15,5–16,5 d. App houdt VB/SOV aan | eigenaarbesluit |
| B28-4 | Stemtekst niet zichtbaar; geluidspaneel toont alleen de opname met de melding dat soort en geluidstype niet onafhankelijk zijn bevestigd (B20-7) | besluit B20-7 / audiocontrole |
| B28-5 | Witkopstaartmees: VB "regelmatig" en invasie 2010/2011; SOV "slechts bij uitzondering". App volgt SOV en noemt geen frequentie | eigenaarbesluit |
| B28-6 | `nameEN` en wetenschappelijke naam niet opnieuw tegen IOC getoetst | taxonomiecontrole |
| B28-7 | Leesstatus: ANWB NOT TESTED | — |
| B28-8 | Gedragsdetails (coöperatief broeden, gemengde wintergroepen) en nestmateriaal (spinrag, veren) alleen uit VK-bron (BTO) | NL-bron |
| B27-8 | CI `species-data` r. 149 (Kuifeend-thumbnail): ook op `c814e70` (run 50413156109/job/155552384523) en `26a3a29` (run 50522298689/job/155890135336); en `aaf5a13` (run 50529725106/job/155913278433) | testherstel apart besluit |
| B28-9 | ~~Profiel `summary` noemt nog "een witte kop met brede zwarte zijkruinstrepen"~~ **opgelost in B28-R2** (§9) | — |
| B01-8 | Kaart niet opnieuw tegen GBIF getoetst | kaartherbouw |

Teller: technisch getoetst **34** · eigenaar geaccepteerd 33 · 0 volledig geverifieerd. Volgende ID: sp035.

## 8. Revisie R1 (eigenaar 19-12-2026)

| | |
|---|---|
| Opdracht | Alleen twee goedgekeurde correcties voor sp034: (1) herkenning, (2) broeden |
| Basis | `c814e70cfedb4cd166a0967a39927fa594c2ce30`. Lokaal = remote = PR-head; writerclaim actief; werkboom schoon |
| Bronpassages | Sovon (stats.sovon.nl/stats/soort/14370), Beschrijving voorkomen → **Buiten broedtijd**: Witkopstaartmees "verschijnt slechts bij uitzondering in ons land"; groepjes met alleen witkoppen zijn zeldzaam. Daaruit volgt dat witkoppige vogels in gemengde groepen voorkomen (NL, buiten broedtijd). Sovon → **Broedbiologie**: "Eén broedsel per jaar, meestal 8-12 eieren", 12–14 d broeden, 18–19 d in het nest; "jongen worden na uitvliegen nog minstens 2 weken gevoerd" (NL). RSPB → **Where do Long-tailed Tits nest?**: "They build a delicate domed structure using moss and cobwebs", in dichte struiken zoals gaspeldoorn en braam (**Britse context**). Gelezen 19-12-2026; RSPB via opgeslagen kopie |
| 1 · `fieldmarks` (Snel herkennen) | OUD: "Witte kop met brede zwarte zijkruinstrepen die doorlopen naar de donkere rug; roze tinten op bovendelen en buik." NIEUW: "Lichte kop; bij veel Nederlandse vogels lopen brede zwarte zijkruinstrepen door naar de donkere rug, maar er komen ook vogels met een (vrijwel) geheel witte kop voor. Roze tinten op bovendelen en buik." Witkop-waarschuwing en overige kenmerken ongewijzigd |
| 1 · `plumage.adult_m` (Volwassen) | OUD: "…witte kop met brede zwarte zijkruinstrepen, zwart-roze bovendelen…" NIEUW: "…lichte kop, bij veel Nederlandse vogels met brede zwarte zijkruinstrepen en soms (vrijwel) geheel wit, zwart-roze bovendelen…" |
| 1 · profiel `keyMarks[1]` (Meer kenmerken) | OUD: "Lichte kop met bij veel Nederlandse vogels donkere zijkruinstrepen." NIEUW: "Lichte kop, bij veel Nederlandse vogels met brede donkere zijkruinstrepen; er komen ook vogels met een (vrijwel) geheel witte kop voor." Bronnen + SOV_STAARTMEES. `caution` (witkop onvoldoende als ondersoortbewijs) ongewijzigd |
| 2 · Leefwijze `fledging` (Jongen in nest) | OUD: "18–19 dagen". NIEUW: "18–19 dagen in het nest; na het uitvliegen nog minstens twee weken gevoerd" (Sovon). In B28 was het voeren ten onrechte als bronloos geschrapt |
| 2 · Leefwijze `nest` | OUD: "Gesloten bolnest van korstmos en spinrag…". NIEUW: "Gesloten bolnest van mos, korstmos en spinrag…". Mos volgens RSPB (Britse context) |
| 2 · profiel `life` (broeden) | Gelijkgetrokken: "…bolnest van mos, korstmos en spinrag… Eén broedsel per jaar. De jongen zitten 18–19 dagen in het nest en worden na het uitvliegen nog minstens twee weken gevoerd; andere Staartmezen helpen vaak mee." Bronnen + RSPB_STAARTMEES |
| Bronregister | RSPB_STAARTMEES: `confirms` = nestbouw (mos en spinrag, dicht struweel; Britse context); editie aangevuld. Scope VK, GBIF-sleutel 2495000 en B28-1 ongewijzigd |
| 597-vergelijking t.o.v. `c814e70` (`b28/r1/diff597.json`) | 597 = 597. Soortrecord sp034: `fieldmarks`, `plumage.adult_m`. Leefwijze sp034: `nest`, `fledging`. Profiel sp034: `keyMarks`, `life`. Bronregister: RSPB_STAARTMEES. Vergelijkingsdata, suggesties en kaart gelijk |
| Schermbewijs 320/390 (`b28/r1/voor`, `b28/r1/na`) | Route: Soorten → zoeken "Staartmees" → lijstrij sp034. Snel herkennen, Volwassen, Meer kenmerken (kernkenmerk) en Broeden (Leefwijze: "Jongen in nest" + accordeon) tonen de nieuwe tekst op beide breedtes. Waar vóór = na. Vergelijking Staartmees ↔ Zwarte Mees in beide richtingen: data gelijk, schermen ≤ 1/255. 0 paginafouten; overloop vóór = na |
| Niet gewijzigd | Profiel `summary` (eerste regel van Meer kenmerken) noemt nog "een witte kop met brede zwarte zijkruinstrepen"; viel niet onder de opdracht → B28-9 |
| Node | 76/76 PASS |
| Browser | 14/14 PASS bij de eerste run, geen herhalingen |
| CI | 63/64 op `26a3a29`; `species-data` r. 149 (B27-8): https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/50522298689/job/155890135336 |

## 9. Revisie R2 (eigenaar 19-12-2026) · B28-9

| | |
|---|---|
| Opdracht | Alleen B28-9: `knowledge.json` sp034 `summary`; overige kenmerken en de witkop-waarschuwing (`caution`) behouden; `speciesKnowledge.js` via de bestaande generator |
| Basis | `26a3a295e126cb3028edd04a04d3b09635a49fd9`. Lokaal = remote = PR-head; writerclaim actief; werkboom schoon |
| Oud | "Klein, rond vogeltje met een zwart-witte staart die langer is dan het lijf, een kleine snavel en een witte kop met brede zwarte zijkruinstrepen." |
| Nieuw | "Klein, rond vogeltje met een zwart-witte staart die langer is dan het lijf en een kleine snavel. De kop is licht. Veel Nederlandse Staartmezen hebben brede donkere zijkruinstrepen. Er komen ook vogels met een vrijwel geheel witte kop voor." Bronnen + SOV_STAARTMEES |
| Bron | Sovon, https://stats.sovon.nl/stats/soort/14370, Beschrijving voorkomen → Buiten broedtijd: "Overigens broeden heel wat witkoppige Staartmezen bij ons"; de Witkopstaartmees "verschijnt slechts bij uitzondering in ons land"; groepen van uitsluitend witkoppige vogels zijn zeldzaam. Gelezen 19-12-2026; NL |
| Generator | `build_knowledge.py`: 108 profielen, 536 bronnen; `--check` gelijk aan de bron |
| 597-vergelijking t.o.v. `26a3a29` (`b28/r2/diff597.json`) | 597 = 597. Kennisprofiel sp034: alleen `summary`. Soortrecords, Leefwijze, bronregister, vergelijkingsdata, suggesties en kaart gelijk. R1-correcties (herkenning, broeden) blijven staan |
| Schermbewijs 320/390 (`b28/r2/voor`, `b28/r2/na`) | Route: Soorten → zoeken "Staartmees" → lijstrij sp034 → Herkenning → Meer kenmerken. Na: nieuwe samenvatting zichtbaar, oude formulering weg. De samenvatting sluit aan op het kernkenmerk eronder ("Lichte kop, bij veel Nederlandse vogels met brede donkere zijkruinstrepen; er komen ook vogels met een (vrijwel) geheel witte kop voor"). Overige kaarten en tabbladen vóór = na. Vergelijking Staartmees ↔ Zwarte Mees in beide richtingen: data gelijk. 0 paginafouten; overloop vóór = na |
| Node | 76/76 PASS |
| Browser | 14/14 PASS. `aviandra_month_map` faalde in de reeks op de bekende flake (r. 106, Boerenzwaluw-dialoog) en slaagde bij de eerste losse herhaling |
| CI | 63/64 op `aaf5a136d20916ddb28cd96e8e95ce1081b62244`; `species-data` r. 149 (B27-8): https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/50529725106/job/155913278433 |

## 10. Eigenaarakkoord B28 (20-12-2026)

| | |
|---|---|
| Besluit | Eigenaar accepteert B28 sp034 Staartmees, inclusief R1 en R2, als **cataloguscheckpoint** op `aaf5a136d20916ddb28cd96e8e95ce1081b62244` na de onafhankelijke eindcontrole van B28-R2 |
| Gecontroleerd vóór vastleggen | Lokaal = remote = PR-head #490 = `aaf5a136d20916ddb28cd96e8e95ce1081b62244`; writerclaim Claude actief, alleen deze tak; werkboom schoon |
| CI-uitzondering | GitHub 63/64 op `aaf5a136d20916ddb28cd96e8e95ce1081b62244`. De eigenaar staat 63/64 **eenmalig en uitsluitend toe voor de catalogusacceptatie van deze commit**. De uitzondering geldt niet voor latere commits, appintegratie of release |
| B27-8 (open) | `species-data` faalt op `tests/test_personal_guide.py` r. 149 (thumbnail sp092 Kuifeend). B28-runs: `c814e70` https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/50413156109/job/155552384523 · `26a3a29` https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/50522298689/job/155890135336 · `aaf5a13` https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/50529725106/job/155913278433. Testherstel blijft open (apart besluit) |
| B28-9 | Opgelost in B28-R2 (§9) |
| Open (gedocumenteerd) | B28-1 t/m B28-8, B27-8 en B01-8 |
| App | sp034 in de wachtrij voor de volgende geautoriseerde appintegratie (met sp023–sp033). Geen appintegratie in deze ronde |
| Teller | **34/597 eigenaar geaccepteerd** · 0 volledig geverifieerd · release HOLD |
| Datawijziging | geen |
