# Aviandra · F3-REV2-R11 Roodmus, Huismus en Ringmus

**30 november 2026 · PARTIALLY TESTED · eigenaarbesluit OPEN.** Basis `21efb370471f6a00e911ed4b5c3e3ec0820c596e` (#417, R10b). Concept-PR #418. Uitvoerder: Claude (Opus 5.5, Claude Code cloud). Dit is een eigen beoordeling, geen onafhankelijke review. Kwaliteitsnorm v1.10 FINAL §§2.3, 3.4 en 3.5.

**Toegangsgrens deze sessie.**

- WebFetch vroeg hostgoedkeuring en die kwam niet; de shell heeft geen netwerk naar vogelbescherming.nl, stats.sovon.nl, Commons of iNaturalist.
- Soortpagina's, Sovon-grafieken en bronoriginelen zijn daarom deze ronde niet opnieuw geopend.
- Wat wél is gelezen, is zoekfragment-tekst: Vogelbescherming-lesmateriaal en factsheets, plus onafhankelijke tijdschriftartikelen. Dat geldt als PARTIALLY TESTED.
- Bestaand herkomstbewijs blijft geldig: de origcheck F3-R12 van 16-11-2026 voor Huismus en Ringmus.

## 1 · Soortkaarten en veldkenmerken

| Soort | Getoetst tegenover de app | Uitkomst |
|---|---|---|
| Roodmus `sp042` | Volwassen mannetje rood op kop, borst en stuit; korte dikke grijze snavel. Vrouwtje en jong mannetje grijs- tot olijfbruin zonder rood; jonge mannetjes zingen al. Onafhankelijk bevestigd door [Fitis 1993](https://natuurtijdschriften.nl/pub/517114/FIT1993029002004.pdf) en [Het Vogeljaar 2000](https://natuurtijdschriften.nl/pub/544683/HVJ2000048004007.pdf). | App-tekst klopt. De Let op-tekst noemt terecht dat bruine vogels lijken op een vrouwtje Kneu of een kleine Grauwe Gors (bron: RSPB, geregistreerd). Vogelbescherming-soortpagina en Sovon NOT TESTED deze sessie. |
| Huismus `sp043` | Mannetje grijze kruin, kastanjebruine kopzijde, zwarte bef, zomer donkere snavel; vrouwtje lichtbruin met lichte wenkbrauwstreep. Vogelbescherming ([factsheet Jaar van de Huismus](https://www.vogelbescherming.nl/docs/e8f1c5b8-accf-4650-ac2c-c0af5ecc657f.pdf), [lesmateriaal](https://www.vogelbescherming.nl/docs/a79a3a47-6115-4d5c-8d18-c893995d2047.pdf)). | App-tekst klopt (`fieldmarks`, broed- en winterkleed). |
| Ringmus `sp044` | Kastanjebruine kruin, losse zwarte wangvlek, klein befje, lichte nekring; geslachten gelijk. Onafhankelijk: [Het Vogeljaar 2018](https://natuurtijdschriften.nl/pub/1000641/HVJ2018066003001.pdf), [De Korhaan 2022](https://natuurtijdschriften.nl/pub/1019604/KOR2022002002001.pdf). | App-tekst klopt. Vogelbescherming-soortpagina NOT TESTED deze sessie. |

ANWB NOT TESTED voor alle drie soorten.

## 2 · Beelden en rollen

Alle getoonde lokale beelden zijn op volle resolutie visueel bekeken.

| Bestand | Rol | Bevinding |
|---|---|---|
| `showcase/sp042.webp` · Поляков Александр · CC BY 4.0 | Hoofdfoto mannetje | Scherp volwassen mannetje. **Bronorigineel nooit vergeleken: BLOCKED.** |
| `sp042-flight.webp` | archief | Bewogen opvliegmoment; blijft terecht gearchiveerd en onzichtbaar. |
| `sp043.webp` · Ermell · CC BY-SA 4.0 | Vrouwtje en lijstminiatuur | Frontaal, sterke geelgroene kleurzweem; rugstreping en wenkbrauwstreep nauwelijks zichtbaar. Ook gebruikt in vrouwtjesvergelijkingen. |
| `sp043-adult_m.webp` · Alexis Lours · CC BY 4.0 | Mannetje | Goed. |
| `sp043-hero-male.webp` · Charles J. Sharp · CC BY-SA 4.0 | Hoofdfoto detailscherm, mannetje | Scherp broedmannetje met natuurlijke kleuren. |
| `sp043-juv-review.webp` · Charles J. Sharp | Juveniel | Lichte wenkbrauw en gele snavelbasis; bron noemt juveniel. |
| `sp043-flight.webp` · Mildeep | In vlucht | Mannetje in vrije vlucht. |
| `sp044.webp` · Jakub Hałun · CC BY 4.0 | Hoofdfoto volwassen | Uitstekend. |
| `sp044-juv.webp` · Codrin Bucur · CC BY 4.0 | Juveniel | Gele snavelbasis; leeftijd steunt vooral op bronannotatie. |
| `sp044-flight-free.webp` · Mildeep | In vlucht | Achteraanzicht in vrije vlucht. |
| `sp044-flight.webp` · Galina Jacyna | Overige (flight: false) | Luchtgevecht; terecht buiten de vluchtrol. |

Herkomst en licenties van Huismus en Ringmus zijn VERIFIED in de origcheck F3-R12 (16-11-2026); de hercontrole in deze sessie is BLOCKED. Voor de Roodmus ontbreekt een vrouwtjes- of juvenielfoto. Dat is materieel, omdat juist bruine Roodmussen moeilijk zijn.

## 3 · Vergelijkingen, audio en tests

- **Huismus ↔ Ringmus:** vier panelen in beide richtingen: mannetje tegenover kruin en wang, vrouwtje tegenover rust, juveniel tegenover juveniel, vlucht tegenover vlucht.
- **Overige paren:** Roodmus ↔ Kneu (mannetjes), Huismus ↔ Vink en Heggenmus, Ringmus ↔ Heggenmus.
- **Verborgen:** Roodmus ↔ Grauwe Gors (LK-015) blijft verborgen, want er is geen fotopaar; de tekst staat onder Let op.
- **Audio:**
  - Huismus heeft één gidsopname (Joseph Sardin, CC0). De app toont die als "Niet gecontroleerd"; menselijke luistercontrole OPEN.
  - Roodmus en Ringmus hebben geen gidsopname; alleen geluidstekst.
- **Onderhoudspunt:** de bronsleutels `VB_HMUS`/`VB_HUISMUS` en `VB_RINGM`/`VB_RINGMUS` wijzen naar dezelfde pagina's en mogen niet als twee uitgevers tellen.
- **Browser:** `tests/test_f3_rev2_r11_browser.py` PASS. Lokale Chromium op 320/360/390 px: 12 panelen in beide richtingen met gedecodeerde foto's naast elkaar, zoom en terug, tekst en audiostatus. Op 390 px offline heropening vanuit alle drie de kaarten.
- **Structuur:** `tests/test_f3_rev2_r11.mjs`.
- **Samsung:** NOT TESTED.

## 4 · Correctie en datasetbrede controle

- **Correctie.** Een eerdere versie van dit dossier stelde dat de Huismus-hoofdfoto een vrouwtje is. Dat klopt niet. Het detailscherm toont al het broedmannetje van Charles J. Sharp (`GUIDE_HEROES.sp043`). De vrouwtjesfoto van Ermell verschijnt alleen onder Vrouwtje en als miniatuur in de soortenlijst en Recent bekeken.
- **THUMB-HERO-39 (geregistreerd, OPEN).** `loadSpeciesThumb` gebruikt `GUIDE_PHOTOS`, het detailscherm `GUIDE_HEROES`. Bij 39 van de 41 soorten met een gekozen hoofdfoto toont de lijst daardoor een andere foto dan het detailscherm. Code VERIFIED, browser NOT TESTED. Dit is een productkeuze voor later, geen R11-blokkade.

## 5 · Eigenaarbesluit

Vervolg R11:
- **A:** eerst verdiepen. Zoek een gelicenseerde vrouwtjes- of juvenielfoto voor de Roodmus, vergelijk het hoofdfoto-origineel, lees Vogelbescherming en Sovon. Dit vraagt hostgoedkeuring voor die sites.
- **B:** registreer de open punten en ga door naar R12: Merel, Zanglijster en Kramsvogel, volgens de registervolgorde.

**Advies: B.** De Roodmus-gaten vragen netwerktoegang die nu ontbreekt, en een tekstwaarschuwing staat al op de kaart.

Stand na deze herbeoordeling: **33/140** in de tweede ronde, **30** vastgelegde besluiten, **3** open, **0** volledige F3-aftekeningen.

<a id="r11b"></a>
## R11b · Optie B gekozen op 30 november 2026

De eigenaar koos B (bericht 11:03, PR #418). R11 blijft **PARTIALLY TESTED**; R12 (Merel, Zanglijster, Kramsvogel) is vrijgegeven.

**Overgenomen QA-bevindingen van ChatGPT (30-11-2026, gemeld via de eigenaar):**
- **Roodmus-hoofdfoto.** Het [Commons-origineel](https://commons.wikimedia.org/wiki/File:Carpodacus_erythrinus_303190528.jpg) is opgehaald en komt visueel overeen met de appfoto. Maker Поляков Александр, CC BY 4.0. SHA-1 van het origineel `dca500456e4c38a218e7527842cfde596ad83d19` is gelijk aan de bronmetadata. Rechten daarmee VERIFIED op basis van ChatGPT-QA. Claude kon dit niet zelf herhalen (geen netwerk naar Commons, hostgoedkeuring niet beantwoord): Claude-hercontrole NOT TESTED.
- **THUMB-HERO-39.** Bij 32 soorten toont de soortenlijst een andere gidsfoto dan de soortkaart; 7 soorten (sp116, sp141, sp164, sp165, sp166, sp167, sp288) hebben een foto op de soortkaart maar geen gidsminiatuur. In Chromium op 390 px bevestigd met Huismus en Oeverzwaluw. Claude telt in de code hetzelfde: 32 + 7 = 39. Blijft een afzonderlijk open punt in het register.

**Geparkeerd voor latere eigen controle:**
- Roodmus: vrouwtjes- of juvenielfoto ontbreekt.
- Huismus: menselijke luistercontrole van de gidsopname.
- ANWB- en Sovon-controles voor alle drie.
- Onafhankelijke soortreview voor alle drie.

Teller na R11b: **33/140** in de tweede ronde, **33** vastgelegde besluiten, **0** open, **0** volledige F3-aftekeningen.

**Eindmarkering · F3-REV2-R11b · PARTIALLY TESTED · besluit B vastgelegd · R12 vrijgegeven.**
