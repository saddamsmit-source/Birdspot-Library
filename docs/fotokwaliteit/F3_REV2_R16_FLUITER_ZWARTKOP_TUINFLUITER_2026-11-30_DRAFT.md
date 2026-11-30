# Aviandra · F3-REV2-R16 Fluiter, Zwartkop en Tuinfluiter

**Ronde:** tweede F3-ronde, batch R16 (terugval B na R15-A) · **Datum:** 30 november 2026 · **Base:** `6c803e5` (#422, R15-A) · **PR:** #423
**Beoordelaar:** Claude (Opus 5.5, Claude Code cloud), eigen beoordeling; geen onafhankelijke review.
**Status:** PARTIALLY TESTED · eigenaarbesluit open · Release HOLD.

## 1 · Bronnen, tekst en status

Toegangsgrens deze sessie: geen shell-netwerk naar Vogelbescherming, Sovon, Commons of xeno-canto. Bronnen zijn gelezen als zoekfragmenten (PARTIALLY TESTED). Rode Lijst: geen van de drie soorten staat in Staatscourant 2017, nr. 68427, en de app toont ook geen status (VERIFIED). ANWB: NOT TESTED.

| Soort | Gelezen bronfragmenten | Oordeel |
|---|---|---|
| Fluiter `sp058` | VroegeVogels/Sovon, [Bijlsma 2013 (aankomst)](https://pub.sovon.nl/static/publicaties/WAD27-fluiters.pdf) | Kenmerken en ratelende zang kloppen; aankomst eind april klopt. Het bronverschil uit de eerste ronde over de vertrekmaand blijft open: de app zegt augustus, Vogelbescherming half september. |
| Zwartkop `sp059` | [stats.sovon.nl](https://stats.sovon.nl/stats/soort/12770), VroegeVogels, [De Korhaan 1994](https://natuurtijdschriften.nl/pub/583534/DKH1994028002023.pdf) | Kenmerken en zang kloppen. **Statusdata tegenstrijdig:** "Zomergast, ook wintergast" wordt gedragen door Sovon (schaarse, toenemende overwinteraar in het westen), maar de maanden zijn maart–oktober. De seizoensfilter toont de soort daardoor niet van november tot en met februari. |
| Tuinfluiter `sp060` | [stats.sovon.nl](https://stats.sovon.nl/tuinfluiter), VroegeVogels | Kenmerken, zang en "april–september" kloppen: aankomst eind april, een enkeling tot begin oktober, winterwaarnemingen erg zeldzaam. |

## 2 · Beeld

Alle zes lokale bestanden hebben dezelfde blob-SHA als in de eerste ronde. Herkomst en licentie steunen op origcheck R16/R17.

| Bestand | Rol | Oordeel |
|---|---|---|
| `sp058` · Mike Duchstein · CC BY-SA 4.0 | Hoofdfoto | Goed. |
| `sp058-flight` · Andrey Gulivanov · CC BY 2.0 | Overige, fladderend | Onscherpe vleugel met lichte blauwe zweem; terecht niet als vrije vlucht. |
| `sp059` · Alexis Lours · CC BY 4.0 | Hoofdfoto mannetje | Uitstekend. |
| `sp059-adult_f` · caroline legg · CC BY 2.0 | Vrouwtje | Goed. |
| `sp059-juv` · Gunnar Creutz · CC BY-SA 4.0 | Juveniel | Plausibel; steunt op label en datum. |
| `sp060` · Victor Scharnhorst · CC BY-SA 4.0 | Hoofdfoto | **Aandachtspunt:** vogel klein in beeld in een bloeiende struik. Dit is de enige foto en hij staat in drie vergelijkingen. |

## 3 · Vergelijkingen

Zes fotoparen, alle in beide richtingen geopend (12 paneelweergaven): Fluiter ↔ Fitis (LK-031) en ↔ Tjiftjaf (LK-032); Zwartkop ↔ Tuinfluiter (LK-033/034, twee panelen); Tuinfluiter ↔ Grasmus (LK-035) en ↔ Braamsluiper (LK-037).

## 4 · Audio en tests

- **Audio:** geen van de drie soorten heeft een gidsopname, terwijl de zang bij alle drie een hoofdkenmerk is. De zoektocht naar kandidaten is BLOCKED zonder netwerk. De app toont geen audiospeler.
- **Browser:** `tests/test_f3_rev2_r16_browser.py` PASS. Lokale Chromium op 320/360/390 px: 12 paneelweergaven, zoom en terug, tekst. Op 390 px offline heropening.
- **Structuur:** `tests/test_f3_rev2_r16.mjs`.
- **Samsung en preview:** NOT TESTED.

## 5 · Eigenaarbesluit

1. **Zwartkop, seizoensdata.** Zet de maanden op jan–dec en het label op "Zomergast, ook wintergast · jaarrond", met op de kaart dat overwintering schaars is (zoals de Zwarte Roodstaart in R14b). Gevolg: de soort verschijnt in de winterfilter en valt weg bij "Zonder jaarrondvogels".
2. **Vervolg R16.**
   - **A:** eerst verdiepen: gidsopnamen voor alle drie, een grotere Tuinfluiter-foto, de vertrekmaand van de Fluiter. Vraagt hostgoedkeuring.
   - **B:** voer punt 1 uit in R16b met versieverhoging, registreer de rest en ga door naar R17: Grasmus, Braamsluiper en Goudhaantje (sp061, sp062, sp063).

**Advies:** ja op punt 1, en B op punt 2.

Stand na deze herbeoordeling: **48/140** in de tweede ronde, **45** vastgelegde besluiten, **3** open, **0** volledige F3-aftekeningen.

**Eindmarkering · F3-REV2-R16 · PARTIALLY TESTED · eigenaarbesluit open.**

## R16b · Uitgevoerd als Aviandra 1.27.81 (30 november 2026)

De eigenaar koos B (bericht 15:23, PR #423). R16 blijft **PARTIALLY TESTED**. R17 (Grasmus, Braamsluiper, Goudhaantje) is vrijgegeven.

**Wijzigingen.** Alles loopt via brondata en generatoren; gegenereerde bestanden zijn niet met de hand gewijzigd.

1. **Zwartkop.**
   - `docs/data/vogellijst-nederland.json`: maanden jan-dec. `apply_status.py` maakt daar "Zomergast, ook wintergast · jaarrond" van.
   - Kennisprofiel (`knowledge.json` → `speciesKnowledge.js`): "Overwintering in Nederland is schaars en vooral te zien bij voederplaatsen in tuinen."
   - Leefwijze (`species_life.json` → `speciesLife.js`): de trektekst noemt de schaarse overwintering.
2. **Tjiftjaf, Flight design.jpg (sp056-flight).**
   - Verplaatst van `poses.sp056` naar `retired.sp056` in `field-guide-media.json`. De foto staat daarmee niet meer op de kaart en niet in de offline cache; bestand en herkomst blijven bewaard.
   - Vluchtcontrole: archief.
   - Beeldinventaris, soortaudit M1 en soortaudit-status bijgewerkt (`retiredIn`).
   - In het F3-register staat de foto onder `retiredSlots`/`retiredMedia`. De SHA-controle uit de eerste ronde blijft daardoor gelden.
3. **Fitis-roep (OsloPhylloscopus.ogg, sp057-call.mp3).**
   - Verplaatst van `audio.sp057` naar `retired.sp057`. Alleen de zang blijft zichtbaar, met de status "Niet gecontroleerd".
   - Audioregister: mediaCount 1, met `retiredClips` en `pilotException`. Het audiocontract accepteert een verborgen roep alleen met reden en een retired-vermelding.
   - Terugkeer van de roep vraagt een onafhankelijke luistercontrole en de Commons-bronlezing.
4. `sw.js` 1.27.80 → 1.27.81; README-regel.

**Tests:**
- `tests/test_f3_rev2_r16b_browser.py` PASS, lokale Chromium:
  - Zwartkop:
    - Zichtbaar in de winterselectie.
    - Verborgen bij "Zonder jaarrondvogels".
    - Onder Wintergast de badge "Ook wintergast"; niet onder Standvogel.
    - Op 320/360/390 px de statustegel "Zomergast · ook wintergast", "Jaarrond in Nederland" en de overwinteringszin.
  - Tjiftjaf: geen sp056-flight en geen Overige-sectie (320/360/390 px).
  - Fitis:
    - Online precies één speler (de zang), geen roep; de zang laadt (duur > 0).
    - Offline op 390 px, met service worker en mediacache: de zang komt uit de cache (63.992 bytes, 5,3 s).
    - De verborgen roep staat niet in de cache.
- Bestaande browsertests PASS: R14b, R15, R16, seizoensfilter, soortaudit (101 soorten), audiostatus, lookalike R15/R16.
- Alle 63 Node-tests uit de workflows PASS.
- `build_knowledge.py --check`: 108 profielen gelijk aan de bron.
- `test_f3_rev2_r15.mjs`, `test_f3_rev2_r16.mjs`, `test_f3_140_unified_rebaseline.mjs`, `test_audio_140_contract.mjs`, `test_vluchtcontrole.mjs` en `test_soortaudit.mjs` zijn aangepast aan het archiveren, zonder versoepeling. Een gearchiveerd item moet een reden en een retired-vermelding hebben, en mag niet in de app of de cache staan.
- Geen bewijs op Samsung of in de preview.

**Geregistreerd voor later (met ontbrekend bewijs):**
- Gidsopnamen voor Fluiter, Zwartkop en Tuinfluiter.
- Vertrekmaand van de Fluiter.
- Grotere foto van de Tuinfluiter.
- Juveniel- en vluchtfoto's.
- Luistercontrole van de Fitis-roep.
- Vervangende foto voor de Tjiftjaf.
- ANWB, Vogelbescherming-soortpagina's, Sovon en onafhankelijke review.

Teller na R16b: **48/140** in de tweede ronde, **48** vastgelegde besluiten, **0** open, **0** volledige F3-aftekeningen.

**Eindmarkering · F3-REV2-R16b · PARTIALLY TESTED · besluit B uitgevoerd in 1.27.81 · R17 vrijgegeven.**
