# Aviandra · F3-REV2-R13 Koperwiek, Grote Lijster en Roodborst

**Ronde:** tweede F3-ronde, batch R13 · **Datum:** 30 november 2026 · **Base:** `4fa2617` (#419, R12b, 1.27.79) · **PR:** #420
**Beoordelaar:** Claude (Opus 5.5, Claude Code cloud), eigen beoordeling; geen onafhankelijke review.
**Status:** PARTIALLY TESTED · eigenaarbesluit open · Release HOLD.

## 1 · Bronnen en tekst

Toegangsgrens deze sessie: geen shell-netwerk naar Vogelbescherming, Sovon, Commons, xeno-canto of iNaturalist. Bronnen zijn gelezen als zoekfragmenten (PARTIALLY TESTED). Uitzondering: de Rode Lijst is gelezen in de PDF van [Staatscourant 2017, nr. 68427](https://zoek.officielebekendmakingen.nl/stcrt-2017-68427.pdf) (VERIFIED). ANWB: NOT TESTED.

| Soort | Gelezen bronfragmenten | Oordeel over de app-tekst |
|---|---|---|
| Koperwiek `sp048` | VroegeVogels en nieuwsberichten met Vogelbescherming-uitspraken; vogellijst-opmerking met Sovon-melding 2023 | Wenkbrauw- en mondstreep, borststreping en roestrode flanken kloppen. Wintergast en doortrekker september–mei, geen broedvogel: klopt. Niet op de Rode Lijst; de app toont ook geen status. |
| Grote Lijster `sp049` | VroegeVogels met Vogelbescherming-uitspraken, [Duin & Dijk 2016](https://natuurtijdschriften.nl/pub/1017899/DUDI2016015004031.pdf), [stats.sovon.nl](https://stats.sovon.nl/stats/soort/12020), [De Korhaan 2020](https://natuurtijdschriften.nl/pub/1010976/KOR2020001010001.pdf) | Ronde vlekken, lichte ondervleugel, grootte en standvogel kloppen. Rode Lijst "Kwetsbaar" VERIFIED. De soortkaart noemt "lichte buitenste staartveren", het veldkenmerk "witte hoekjes aan de staartpunt". Die teksten zijn verenigbaar, maar geen van beide heb ik in een gelezen fragment teruggevonden. |
| Roodborst `sp050` | VroegeVogels met Vogelbescherming-uitspraken, [Sovon Nieuws 2-2023](https://pub.sovon.nl/static/publicaties/Sovon_Nieuws_2-2023_LR5-pages-3.pdf), [stats.sovon.nl](https://stats.sovon.nl/stats/soort/10990) | Kenmerken en juveniel zonder oranje kloppen. "Standvogel, ook wintergast": de blijvende vogels worden aangevuld met trekvogels uit Fenno-Scandinavië. Valt onder de datasetbrede statuscontrole (48 soorten). Niet op de Rode Lijst. |

## 2 · Beeld

Alle acht lokale bestanden hebben dezelfde blob-SHA als in de eerste ronde. Herkomst en licentie steunen op origcheck R13/R14 (16-11-2026); een hercontrole van de bronoriginelen was deze sessie niet mogelijk.

| Bestand | Rol | Oordeel |
|---|---|---|
| `sp048` · Andreas Trepte · CC BY-SA 2.5 | Hoofdfoto | Uitstekend. |
| `sp048-juv` · Pyry Liedes · CC BY 4.0 (iNaturalist) | Juveniel | Goed; leeftijd volgt de iNaturalist-annotatie. |
| `sp048-flight` · Lucas Golden · CC BY 4.0 | Overige, opvliegend | Vleugels onscherp. Automatische vergelijking gaf r = 0,72 door de uitsnede; het bewijsbeeld toont zichtbaar dezelfde opname. |
| `sp049` · jo-h · CC BY 2.0 | Hoofdfoto | Goed. |
| `sp049-juv` · Jim Champion · CC BY-SA 2.0 | Juveniel | Goed. |
| `sp050` · Alexis Lours · CC BY 4.0 | Hoofdfoto | Uitstekend. |
| `sp050-juv-review` · Caroline Legg · CC BY 2.0 | Juveniel | Goed. |
| `sp050-flight` · Joe Dyer · CC BY 2.0 | Overige, opvliegend | Van achteren, tussen besneeuwde takken; terecht niet als vrije vlucht. |

Geen van de drie soorten heeft een vrije-vluchtfoto. Bij de Grote Lijster weegt dat het zwaarst, omdat de witte ondervleugel en de staarttekening juist in vlucht opvallen.

## 3 · Vergelijkingen

Acht fotoparen, alle in beide richtingen geopend (16 paneelweergaven):
- Koperwiek ↔ Kramsvogel (LK-021) en Koperwiek ↔ Zanglijster (LK-020): volwassen.
- Grote Lijster ↔ Zanglijster (LK-019): juveniel en volwassen.
- Roodborst ↔ Roodborsttapuit (LK-023): juveniel, vrouwtje tegenover volwassen, mannetje tegenover volwassen.
- Roodborst ↔ Heggenmus: volwassen. Dit paar staat in de app maar heeft geen LK-ID in het soortverwarringsregister.

## 4 · Audio en tests

- **Audio:** geen van de drie soorten heeft een gidsopname. De zoektocht naar kandidaten is BLOCKED zonder netwerk. De app toont geen audiospeler en dus geen onterechte status.
- **Browser:** `tests/test_f3_rev2_r13_browser.py` PASS. Lokale Chromium op 320/360/390 px: 16 paneelweergaven met gedecodeerde foto's naast elkaar, zoom en terug, tekst. Op 390 px offline heropening vanuit alle drie de kaarten.
- **Structuur:** `tests/test_f3_rev2_r13.mjs`.
- **Samsung en preview:** NOT TESTED.

## 5 · Eigenaarbesluit

Er is in R13 geen tekstcorrectie nodig. Het enige besluit is het vervolg:
- **A:** eerst verdiepen: een vluchtfoto voor de Grote Lijster en kandidaat-opnamen voor alle drie zoeken, en de soortpagina's van Vogelbescherming en Sovon lezen. Vraagt hostgoedkeuring voor commons.wikimedia.org, xeno-canto.org, vogelbescherming.nl en stats.sovon.nl.
- **B:** registreer de open punten en ga door naar R14: Zwarte Roodstaart, Roodborsttapuit en Heggenmus (sp051, sp053, sp054), volgens de registervolgorde.

**Advies: B.** Het ontbrekende bewijs vraagt netwerktoegang, en de app toont op dit moment niets wat onjuist is.

Stand na deze herbeoordeling: **39/140** in de tweede ronde, **36** vastgelegde besluiten, **3** open, **0** volledige F3-aftekeningen.

**Eindmarkering · F3-REV2-R13 · PARTIALLY TESTED · eigenaarbesluit open.**
