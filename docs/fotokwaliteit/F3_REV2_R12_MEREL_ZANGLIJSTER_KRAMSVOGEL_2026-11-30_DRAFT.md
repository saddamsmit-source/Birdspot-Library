# Aviandra · F3-REV2-R12 Merel, Zanglijster en Kramsvogel

**Ronde:** tweede F3-ronde, batch R12 · **Datum:** 30 november 2026 · **Base:** `f2cee91` (#418, R11b) · **PR:** #419
**Beoordelaar:** Claude (Opus 5.5, Claude Code cloud), eigen beoordeling; geen onafhankelijke review.
**Status:** PARTIALLY TESTED · eigenaarbesluit open · Release HOLD.

## 1 · Bronnen en tekst

Toegangsgrens deze sessie: geen shell-netwerk naar Vogelbescherming, Sovon, Commons, xeno-canto of iNaturalist; WebFetch-hostgoedkeuring niet beantwoord. Bronnen zijn gelezen als zoekfragmenten (PARTIALLY TESTED). ANWB: NOT TESTED.

| Soort | Gelezen bronfragmenten | Oordeel over de app-tekst |
|---|---|---|
| Merel `sp045` | Vogelbescherming-stadsvogelfactsheet, Sovon-voorstudie Jaar van de Merel 2021, [Het Vogeljaar 2018](https://natuurtijdschriften.nl/pub/1000860/HVJ2018066004001.pdf) | Veldkenmerken mannetje, vrouwtje en juveniel kloppen. "Standvogel, ook wintergast": de meeste Nederlandse Merels blijven, wintergasten komen vooral uit Fenno-Scandinavië. Valt onder de datasetbrede statuscontrole (48 soorten). |
| Zanglijster `sp046` | Het Vogeljaar 2018, VroegeVogels met Vogelbescherming-uitspraken, [Sovon Nieuws 2015](https://natuurtijdschriften.nl/pub/1022863/SVNN2015028001004.pdf) | Kenmerken kloppen. "Standvogel, ook doortrekker" is een vereenvoudiging: veel broedvogels trekken naar Frankrijk en Engeland, noordelijke vogels trekken door of blijven. Meenemen in de datasetbrede statuscontrole. |
| Kramsvogel `sp047` | VroegeVogels met Vogelbescherming-uitspraak, [stats.sovon.nl](https://stats.sovon.nl/stats/soort/11980), [De Korhaan 1978](https://natuurtijdschriften.nl/pub/582023/DKH1978012006012.pdf), [De Korhaan 2020](https://natuurtijdschriften.nl/pub/1010976/KOR2020001010001.pdf) | Kop, mantel, borst, witte ondervleugel, wintergast en vrijwel verdwenen broedvogel kloppen. Rode Lijst "Gevoelig" alleen via De Korhaan 2020; de Staatscourant 2017 niet zelf gelezen. **Staarttekst wijkt af** (zie §5). |

## 2 · Beeld

Alle twaalf lokale bestanden hebben dezelfde blob-SHA als in de eerste ronde. Herkomst en licentie steunen op origcheck R12/R13 (16-11-2026, Commons-SHA-1 per bestand in het register); een hercontrole van de bronoriginelen was deze sessie niet mogelijk.

| Bestand | Rol | Oordeel |
|---|---|---|
| `sp045-hero-male` · Luiz Lapa · CC BY 2.0 | Hoofdfoto mannetje | Uitstekend. |
| `sp045` · Andreas Trepte · CC BY-SA 2.5 | Mannetje, lijstminiatuur | Scherp. Lijst toont deze foto, detailscherm de Lapa-foto (THUMB-HERO-39). |
| `sp045-adult_f` · Rupdeb · CC BY-SA 4.0 | Vrouwtje | Goed; klein fotografenmerk rechtsonder. |
| `sp045-juv` · hedera.baltica · CC BY-SA 2.0 | Juveniel | Goed. |
| `sp045-flight` · Bengt Nyman · CC BY-SA 2.0 | Landend mannetje | Scherp; terecht niet als vrije vlucht gelabeld. |
| `sp045-free-flight` · Alf Beard · CC0 | Vlucht, voorlopig | Onscherp; label "voorlopig" in de app klopt. |
| `sp046` · Andreas Trepte · CC BY-SA 2.5 | Hoofdfoto | Uitstekend. |
| `sp046-juv` · Frank Vassen · CC BY 2.0 | Juveniel | Juist, vogel klein in beeld. |
| `sp046-flight` · Mark Kilner · CC BY-SA 2.0 | Vlucht | Licht onscherp, warm oranjebruine ondervleugel goed zichtbaar. |
| `sp047` · Frankie Fouganthin · CC BY-SA 4.0 | Hoofdfoto | Uitstekend. |
| `sp047-juv` · hedera.baltica · CC BY-SA 2.0 | Juveniel | Passend, maar soort en leeftijd steunen mede op het bronlabel; grijze stuit niet zichtbaar. |
| `sp047-flight` · Hangsna · CC BY-SA 4.0 | Vlucht | Diagnostisch. Automatische vergelijking gaf r = 0,49 door de diepe uitsnede; het bewijsbeeld `sp047-flight_vs_source.jpg` toont zichtbaar dezelfde opname. |

## 3 · Vergelijkingen

Tien fotoparen, alle in beide richtingen geopend (20 paneelweergaven):
- Merel ↔ Zanglijster (LK-017): juveniel en volwassen. Het volwassen paneel zet terecht een vrouwtjes-Merel naast de Zanglijster; het label noemt alleen "volwassen".
- Merel ↔ Spreeuw (LK-018): mannetje naast mannetje.
- Zanglijster ↔ Kramsvogel (LK-022): volwassen, juveniel en vlucht.
- Zanglijster ↔ Grote Lijster (LK-019): juveniel en volwassen.
- Zanglijster ↔ Koperwiek (LK-020) en Kramsvogel ↔ Koperwiek (LK-021): volwassen.

## 4 · Audio en tests

- **Merel:** twee gidsopnamen (zang Sander Pieterse, alarmroep Ryan Hodnett, beide CC BY-SA 4.0). De app toont beide als "Niet gecontroleerd". Menselijke luistercontrole OPEN.
- **Zanglijster en Kramsvogel:** geen gidsopname. De zoektocht naar kandidaten is BLOCKED zonder netwerk. Bij de Zanglijster weegt dit zwaar, omdat de zang in naam en tekst het hoofdkenmerk is.
- **Browser:** `tests/test_f3_rev2_r12_browser.py` PASS. Lokale Chromium op 320/360/390 px: 20 paneelweergaven met gedecodeerde foto's naast elkaar, zoom en terug, tekst en audiostatus. Op 390 px offline heropening vanuit alle drie de kaarten.
- **Structuur:** `tests/test_f3_rev2_r12.mjs`.
- **Samsung en preview:** NOT TESTED.

## 5 · Eigenaarbesluit

1. **Kramsvogel-staarttekst.** De app zegt in het vluchtpaneel "lange staart met een donker uiteinde" en in de kennistekst "donker uiteinde van de staart". De bron noemt een lange donkere staart; de vluchtfoto toont een geheel zwartachtige staart tegen de grijze stuit. Voorstel: "lange, zwartachtige staart" en "grijze stuit tegen een zwartachtige staart". Uitvoering in R12b met versieverhoging.
2. **Vervolg R12.**
   - **A:** eerst verdiepen: kandidaat-opnamen voor Zanglijster en Kramsvogel zoeken en de soortpagina's van Vogelbescherming en Sovon lezen. Vraagt hostgoedkeuring voor commons.wikimedia.org, xeno-canto.org, vogelbescherming.nl en stats.sovon.nl.
   - **B:** registreer de open punten en ga door naar R13: Koperwiek, Grote Lijster en Roodborst (sp048, sp049, sp050), volgens de registervolgorde.

**Advies.** Ja op punt 1 en B op punt 2.

Stand na deze herbeoordeling: **36/140** in de tweede ronde, **33** vastgelegde besluiten, **3** open, **0** volledige F3-aftekeningen.

<a id="r12b"></a>
## R12b · Staarttekst uitgevoerd en optie B gekozen op 30 november 2026

De eigenaar keurde de staarttekst goed en koos B (bericht 11:25, PR #419). R12 blijft **PARTIALLY TESTED**; R13 (Koperwiek, Grote Lijster, Roodborst) is vrijgegeven.

**Uitgevoerd (Aviandra 1.27.79):**
- Vluchtpaneel Zanglijster en Kramsvogel (`src/features/species/guideComparisons.js`): "lange, zwartachtige staart".
- Soorttekst Kramsvogel, kritiek kenmerk kop/stuit/ondervleugel: brondata `tools/kennisbaseline/knowledge.json` aangepast naar "grijze stuit tegen een zwartachtige staart"; bron `DKH_KRAM_1978` (De Korhaan 1978) toegevoegd; `src/data/speciesKnowledge.js` opnieuw gegenereerd met `build_knowledge.py` en `--check` PASS.
- `sw.js` APP_VERSION 1.27.78 → 1.27.79; README-regel toegevoegd.
- Getest: structuurtest controleert beide teksten, bron en versie; browsertest toont beide teksten zichtbaar op 320/360/390 px en offline op 390 px, en de oude tekst nergens meer.

**Rode Lijst.** Kramsvogel staat onder "Gevoelig" in de bijlage van [Staatscourant 2017, nr. 68427](https://zoek.officielebekendmakingen.nl/stcrt-2017-68427.pdf). Status VERIFIED (PDF-versie gelezen; de HTML-versie gaf een sitefout).

**Geregistreerd voor later:**
- Luistercontroles: Merel (zang en alarmroep); Zanglijster en Kramsvogel hebben nog geen gidsopname.
- Zanglijster-statuslabel binnen de datasetbrede statuscontrole.
- Kramsvogel-juvenielverificatie.
- ANWB, Vogelbescherming-soortpagina, Sovon en onafhankelijke soortreview voor alle drie.

Teller na R12b: **36/140** in de tweede ronde, **36** vastgelegde besluiten, **0** open, **0** volledige F3-aftekeningen.

**Eindmarkering · F3-REV2-R12b · PARTIALLY TESTED · besluit B vastgelegd · tekstcorrectie uitgevoerd · R13 vrijgegeven.**
