# F3-REV2-R19 — mezencorrecties, R18b en Taigaboomkruiper, Witte en Gele Kwikstaart (DRAFT)

**2 december 2026 · Claude (Opus 5.5) · concept-PR #443 · Aviandra 1.27.111 · TEST_ONLY · release HOLD**

Basis #442 `f1f2d3e084614efea17b7f3c3deb2a16890317a6` (1.27.110). Eigenaarakkoord 2-12-2026 12:13 CET: optie B voor Koolmees en Pimpelmees, beide R18-correcties en uitvoering van R19 na de hertest. Uitgangspunt: [review #442](https://github.com/saddamsmit-source/Birdspot-Library/pull/442#issuecomment-7342829330). Norm: Kwaliteitsnorm v1.10 §2.3.

## 1 · Optie B Koolmees (sp029)

| Onderdeel | Vóór (1.27.110) | Na (1.27.111) | Bron |
| --- | --- | --- | --- |
| Hoofd- en lijstfoto | TRinaud als hoofdfoto met `sex: male`, buik afgewend; lijstfoto Rhododendrites tussen blad | **BLOCKED**: 4:5-uitsnede (1088, 330, 2528, 2130) uit het Sharp-origineel vraagt het originele bestand; de proxy van deze sessie weigert Commons. Script klaar: `tools/species/prepare_sp029_hero_sharp.py` (controleert SHA-1 `b603440…`). | Commons Charles J. Sharp, CC BY-SA 4.0 |
| TRinaud-foto | Pose "Op een tak", `sex: male` | `age: adult`, label "Volwassen · op een tak", geen geslachtslabel (sexPolicy sp029: label alleen als bron én zichtbaar buikpatroon kloppen) | M4-audit |
| Man/vrouw-tegels | Man: liggend beeld, vogel ca. 20 % van de breedte; vrouw: liggend beeld | Beide 4:5 rond kop, borst, buik en poten: man 480 × 600 uit de 1400-afgeleide, vrouw 600 × 750 uit de 1400-afgeleide | Eerder geverifieerde opnamen |
| Herkenningstekst | "Streep bij mannetjes doorgaans breder" | Man: brede streep die meestal eindigt in een brede zwarte vlek tussen de poten, brede halszijband, glanzende kap. Vrouw: smaller, versmalt naar achteren, geen brede vlek, mattere kap. Alleen bij volwassen vogels na de eerste rui en zicht op borst én buik; enkele procenten tussenvormen. | [Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/koolmees) · [Ottenby, sexing](https://ringersdigiguide.ottenby.se/species/parus-major/sexing/) |
| 3D (beide geslachten) | Mantel blauwgrijs, staart egaal lichtblauwgrijs | Mantel olijfgroen tussen de schouders, stuit blauwgrijs; staart donker blauwgrijs met lichte buitenranden | Vogelbescherming ("mosgroene bovenzijde", "witte buitenste staartpennen") |
| 3D-teksten | Borststreep-chip zonder achterbuikvlek | Chip en notitie noemen vlek, leeftijdsvoorwaarde en tussenvormen | Ottenby |

**Eerlijke vergelijking.** Het mannetje staat driekwart van voren, het vrouwtje recht van voren. Door de schuine hoek oogt de mannelijke streep eerder smaller dan breder; het verschil wordt dus niet overdreven. De mannelijke uitsnede komt uit een 1400 px-afgeleide en is scherp genoeg voor de tegel, niet voor sterk inzoomen.

**Open na upload van het origineel.** Met dezelfde opname als hoofdfoto mag de mannetjestegel niet dezelfde opname nog eens tonen (§3.3). Het script laat de mannetjestegel dan naar de hoofdfoto verwijzen. Zonder tweede brongedetermineerd mannetje met zichtbare buik verdwijnt daarmee het naast-elkaar-paar.

## 2 · Optie B Pimpelmees (sp030)

| Onderdeel | Vóór | Na | Bron |
| --- | --- | --- | --- |
| Status | "Standvogel · jaarrond", statusExtra leeg | "Standvogel, ook doortrekker en wintergast · jaarrond" via `docs/data/vogellijst-nederland.json` (`status_tekst`) → `apply_status.py`; statustegel toont het label; filter: ook onder Wintergast | [Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/pimpelmees) |
| 3D-vrouwtje | Kruin vrijwel grijs (gelijk aan de juveniel-omschrijving van de kaart) | Kruin, halsband en dekveren duidelijk blauw, iets minder diep dan bij het mannetje | [Ottenby, sexing](https://ringersdigiguide.ottenby.se/species/cyanistes-caeruleus/sexing/) |
| 3D-kinvlek | Dunne donkere lijn | Donkerblauwe kinvlek van snavelbasis tot halsband, beide geslachten | Vogelbescherming ("donkerblauwe kinvlek") |
| Tekst | "Blauwtinten overlappen" | Plus halszijvlek, oogstreep en dekveren; tussenvormen vaak; eerste- en tweedejaars het lastigst; alleen twee vogels naast elkaar in goed licht | Ottenby, Blasco-Zumeta & Heinze |

## 3 · Werkwijze 3D (reproduceerbaar, 0 Artlist-credits)

`tools/models3d/mezen_veld_retouch.py` leest de vastgepinde 1.27.110-bestanden (`sp029-tripo-veld.glb` SHA-256 `1fb403bc…`, `sp030-tripo-veld.glb` SHA-256 `d5962f69…`) en schrijft `*-veld2.glb` en `*-veld2-vrouwtje.webp`. Geometrie, UV's, ruwheid en normal map blijven bytegelijk; alleen de kleurtexturen veranderen (één extra JPEG-generatie voor de mannelijke albedo). De oorspronkelijke Artlist-GLB's staan niet in de repo. Het terugvalbeeld (`*-veld-preview.jpg`) is niet opnieuw gerenderd: het toont het vooraanzicht, waar de rugcorrectie niet zichtbaar is; de nieuwe Pimpelmees-kinvlek ontbreekt daarin (open punt, klein).

## 4 · R18b

- **Vuurgoudhaan (sp064):** label "Broedvogel, doortrekker en wintergast · jaarrond" via `status_tekst` → `apply_status.py`. Statustegel toont het label; filtercategorie (standvogel, ook trekvogel) ongewijzigd.
- **Boomklever (sp065):** kop-omlaagfoto krediteert "hedera.baltica from Wrocław, Poland". De vluchtcredit "C. Robiller / naturlichter.de" was al volledig en staat zo in de ⓘ-weergave op 390 px.

## 5 · R19 — Taigaboomkruiper, Witte Kwikstaart, Gele Kwikstaart

Alle zeven getoonde foto's zijn bytegelijk aan de blobs die in de eerste ronde naast het origineel zijn gelegd (origcheck-r19 en -r20, 17-11-2026, r = 1,0). Originelen deze sessie niet opnieuw opgehaald (proxy weigert Commons): rechten **PARTIALLY TESTED**. ANWB **NOT TESTED** voor alle drie.

### Taigaboomkruiper (sp067)

- **Foto's.** Hoofdfoto Bengt Nyman (Vaxholm, Zweden; nominaat *familiaris*): scherp, witte onderzijde tot achter de poten en spierwitte wenkbrauw. Vleugelbandfoto caroline legg (VK; *britannica*). Beide buiten het areaal van Boomkruiper, identiteit daardoor sterk.
- **Gegevens.** 12,5 cm en vleugelpatroon als hoofdkenmerk kloppen met [Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/taigaboomkruiper). De verspreidingstekst noemt *familiaris* een "schaarse trek- en wintergast"; Vogelbescherming spreekt van een zeldzame trekvogel, vooral op de Waddeneilanden vanaf half oktober, met onbekend aantal overwinteraars.
- **Vergelijking.** Boomkruiper ↔ Taigaboomkruiper: fotopaar en tekst in beide richtingen (R18-browsertest).
- **Lacunes.** (a) geen foto van de Nederlandse broedvorm *macrodactyla*, die minder wit is en meer op Boomkruiper lijkt; (b) verspreidingstekst wijkt af; (c) geen juveniel- of vluchtfoto, zang en roep niet beluisterd.

### Witte Kwikstaart (sp068)

- **Foto's.** Hoofdfoto Stephan Sprinz (Spiekeroog): *alba* in broedkleed, scherp. Vluchtfoto Tranceliner (Malta): echte vrije vlucht.
- **Gegevens.** Kleedteksten man, vrouw en juveniel kloppen met [Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/witte-kwikstaart). Status "Zomergast, ook standvogel" wordt niet gestaafd: eigen broedvogels trekken weg, er is doortrek, en in zachte winters overwinteren kleine aantallen ([Sovon](https://stats.sovon.nl/stats/soort/10201)).
- **Vergelijking.** Rouwkwikstaart als tekst (rug, stuit, flanken) klopt met Vogelbescherming; Gele Kwikstaart als fotopaar.
- **Lacunes.** (a) statuslabel; (b) geen foto's van vrouwtje, juveniel en winterkleed; (c) geen geluid.

### Gele Kwikstaart (sp069)

- **Foto's.** Hoofdfoto Stephan Sprinz: mannetje *flava*, scherp. Vrouwtje Donald Davesne (iNaturalist): passend, maar 884 × 588 px en ondersoort onbepaald. "Landend bij een paal": correct buiten de vluchtrol.
- **Gegevens.** Kleed mannetje, status zomergast april–september en Rode Lijst kloppen met [Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/gele-kwikstaart). Lengte "ca. 16–17 cm" volgt de biometrieregel (VB 15–16, BZH 16–17).
- **Vergelijking.** Grote Gele Kwikstaart en Witte Kwikstaart aanwezig. Vogelbescherming noemt ook Noordse en Engelse Kwikstaart; beide staan als eigen kaart in de app (sp180, sp289) maar ontbreken onder "Lijkt op".
- **Lacunes.** (a) vergelijking met Noordse en Engelse Kwikstaart ontbreekt; (b) kleine vrouwtjesfoto en geen tekst over overlap tussen vrouwtjes van ondersoorten; (c) geen juveniel- of vrije-vluchtfoto, geen geluid.

## 6 · Bewijslagen

| Laag | Status |
| --- | --- |
| Code en data | Gelezen en gewijzigd op deze branch; `build_knowledge.py --check` OK; `apply_status.py` idempotent |
| Node-structuurtests | Alle `test_f3_rev2_r*.mjs` en `test_f3_140_unified_rebaseline.mjs` PASS; nieuwe `test_f3_rev2_r19.mjs` PASS. `test_photo_feedback.mjs` faalt lokaal op ontbrekend npm-pakket `sharp`, ook op de basis |
| Browser (lokaal Chromium) | `test_mezen_models.py` 320/390 px PASS (geslachtswissel met gelijke kijkhoek, aanwijzers incl. Staartpennen, foto, vergroting, credits, offline heropenen, aparte cache); `test_f3_rev2_r18_browser.py` 320/360/390 + offline PASS; `test_species_data.py`, `test_season_filter.py`, `test_species_detail.py` PASS; 390 px-route lijst → kaart → herkenning voor zeven soorten zonder paginafouten |
| Updatebehoud | `test_release_upgrade.py --base f1f2d3e` → 1.27.111 RU-01..07 PASS |
| CI | Zie PR-beschrijving per head-SHA |
| Besloten preview | NOT TESTED (geen nieuwe Vercel-deployment zonder apart akkoord) |
| Fysiek toestel | NOT TESTED |

## 7 · Teller en eigenaarbesluit

REV2: **57/140** opnieuw bekeken (R19 +3; mezenhercontrole telt niet mee), 51 besluiten, 6 open (R17 en R19), 0 volledige F3-PASS.

Eigenaarbesluit R19 (per soort A = verder uitzoeken, B = gerichte correctie, C = doorgaan met geregistreerd open punt):

- **Taigaboomkruiper** — B: verspreidingstekst gelijktrekken met Vogelbescherming; foto van *macrodactyla* als open fotopunt registreren.
- **Witte Kwikstaart** — B: statuslabel "Zomergast, ook doortrekker en schaarse wintergast"; foto's voor vrouwtje, juveniel en winterkleed en geluid als open punten.
- **Gele Kwikstaart** — B: wederzijdse tekstvergelijking met Noordse en Engelse Kwikstaart en een overlapzin bij het vrouwtje; foto's en geluid als open punten.

Advies: B voor alle drie. Volgende batch R20: Veldleeuwerik (sp070), Graspieper (sp072), IJsvogel (sp075), pas na dit besluit.

**Eindmarkering · F3-REV2-R19 · PARTIALLY TESTED · eigenaarbesluit open · Koolmees-hoofdfoto BLOCKED (origineel).**

## 8 · Eigenaarbesluit R19 uitgevoerd (2 december 2026, ca. 17:00 CET)

De eigenaar koos **B** voor alle drie. Uitgevoerd op `4a2b252` (1.27.116):

- **Taigaboomkruiper:** verspreidingstekst: "Noordelijke familiaris is een zeldzame trekvogel, vooral op de Waddeneilanden vanaf half oktober; hoeveel er overwinteren is onbekend." Foto van *macrodactyla* blijft open fotopunt.
- **Witte Kwikstaart:** canonieke status "Zomergast, ook doortrekker en schaarse wintergast · februari–november" (extra Doortrekker); statustegel toont het label. Kleedfoto's en geluid blijven open.
- **Gele Kwikstaart:** wederzijdse tekstvergelijkingen met Noordse (sp180) en Engelse Kwikstaart (sp289) volgens [Vogelbescherming Noordse](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/noordse-kwikstaart) en [Engelse](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/engelse-kwikstaart); overlap bij vrouwtjes in kleedtekst, waarschuwing en detail. Op 390 px zichtbaar vanaf alle drie de kaarten.

Teller na besluit: 57/140, 54 besluiten, 3 open (R17).
