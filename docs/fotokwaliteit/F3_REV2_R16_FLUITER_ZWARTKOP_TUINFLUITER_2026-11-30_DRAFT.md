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
