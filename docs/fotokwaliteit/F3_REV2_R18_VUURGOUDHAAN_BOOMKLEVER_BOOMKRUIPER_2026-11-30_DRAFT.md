# Aviandra · F3-REV2-R18 Vuurgoudhaan, Boomklever en Boomkruiper

**Ronde:** tweede F3-ronde, batch R18
**Datum:** 30 november 2026
**Base:** `782e5a5` (#425: offline-herstel en Dagboek-UX, 1.27.82)
**PR:** #426
**Beoordelaar:** Claude (Opus 5.5, Claude Code cloud), eigen beoordeling. Er is geen onafhankelijke review gedaan.
**Status:** PARTIALLY TESTED · eigenaarbesluit open · Release HOLD. De app-inhoud is niet gewijzigd.

## 1 · Bronnen, tekst en status

**Toegangsgrens deze sessie.** Er is geen shell-netwerk naar Vogelbescherming, Sovon, Commons of xeno-canto. De bronnen zijn daarom alleen als zoekfragmenten gelezen (PARTIALLY TESTED).

**Rode Lijst.** Geen van de drie soorten staat in Staatscourant 2017, nr. 68427, en de app toont ook geen Rode Lijst-status (VERIFIED).

**ANWB:** NOT TESTED.

| Soort | Gelezen bronfragmenten | Oordeel |
|---|---|---|
| Vuurgoudhaan `sp064` | [CBS/NEM 2024](https://www.cbs.nl/nl-nl/nieuws/2024/19/toename-broedvogels-moeras-en-zoetwater-afname-boerenlandvogels), [VroegeVogels (Sovon-jaarrapport)](https://www.bnnvara.nl/vroegevogels/artikelen/rapport-broedvogels-van-nederland-toont-nieuwe-trends), [Sovon-Nieuws 2001](https://natuurtijdschriften.nl/pub/1022457/SVNN2001014003008.pdf), [Blauwe Klauwier 2025](https://natuurtijdschriften.nl/pub/1030957/BLKL2025051003002.pdf) | De kenmerken kloppen. Het leefgebied klopt ook: de soort broedt in loof- en gemengd bos en neemt sterk toe. **Open:** de app noemt de soort "Standvogel, ook doortrekker". Sovon-Nieuws 2001 noemt hem in Nederland juist veel meer een trekvogel dan de Goudhaan, en er zijn ook winterwaarnemingen. Welk hoofdlabel klopt, vraagt de volledige soortpagina's van Vogelbescherming en Sovon. Er is daarom geen wijziging voorgesteld. |
| Boomklever `sp065` | [stats.sovon.nl](https://stats.sovon.nl/stats/soort/14790), [CBS-trendtabel](https://www.cbs.nl/nl-nl/cijfers/detail/84563NED) | De kenmerken kloppen, net als "Standvogel · jaarrond". De broedpopulatie is sinds 1985 minstens verdubbeld, en jonge vogels zwerven enkele tientallen kilometers. |
| Boomkruiper `sp066` | [CBS-trendtabel](https://www.cbs.nl/nl-nl/cijfers/detail/84563NED), [stats.sovon.nl (Taiga)](https://stats.sovon.nl/stats/soort/14862), [Het Vogeljaar 2005](https://natuurtijdschriften.nl/pub/518482/FIT2005041004009.pdf) | De kenmerken kloppen en "Standvogel · jaarrond" klopt. De tekst "Taiga-onderscheid vraagt meerdere kenmerken en geluid" past bij de beschreven overlap in het vleugelpatroon. |

## 2 · Beeld

Alle zeven lokale foto's zijn dezelfde opname als in origcheck R18/R19 (r = 1,0). De blob-SHA's staan in het register.

| Bestand | Rol | Oordeel |
|---|---|---|
| `sp064-hero-male` · Alexis Lours · CC BY 4.0 | Hoofdfoto mannetje | Uitstekend. |
| `sp064` · Alexis Lours · CC BY 4.0 | Overige | Goed. |
| `sp065` · Chme82 · CC BY-SA 4.0 | Hoofdfoto | Goed; ondersoort *caesia*, de Nederlandse vorm. |
| `sp065-head-down` · hedera.baltica · CC BY-SA 2.0 | Overige (kop omlaag) | Goed. **De auteursnaam is ingekort** ten opzichte van Commons ("… from Wrocław, Poland"); de licentie is gelijk. |
| `sp065-flight` · C. Robiller · CC BY-SA 3.0 | In vlucht | Echte vrije vlucht, maar het origineel is maar **640 × 640 px**. Ook hier is de auteursnaam ingekort. |
| `sp066` · Jan Matthies · CC BY-SA 4.0 | Hoofdfoto | De kenmerken passen, maar de foto is **sterk nabewerkt** (warme tint, verscherping). Daardoor is hij minder bruikbaar voor de flankvergelijking met de Taigaboomkruiper. |
| `sp066-wing` · Charles J. Sharp · CC BY-SA 4.0 | Overige (vleugelband) | Goed. |

## 3 · Vergelijkingen

Vier fotoparen zijn in beide richtingen geopend, samen 8 paneelweergaven:
- Vuurgoudhaan ↔ Goudhaantje (LK-038)
- Boomklever ↔ Boomkruiper (LK-041)
- Boomkruiper ↔ Taigaboomkruiper (LK-040)
- Boomkruiper ↔ Winterkoning (LK-029)

LK-039 (juvenielen) blijft zonder fotopaneel.

## 4 · Audio en tests

- **Audio:** alle drie soorten hebben een zang- en een roepopname. De app toont ze als "Niet gecontroleerd". De Boomklever-roep heeft volgens de bron een Goudhaantje op de achtergrond. Geen enkele opname is beluisterd.
- **Browser:** `tests/test_f3_rev2_r18_browser.py` PASS in lokale Chromium: 8 paneelweergaven op 320/360/390 px, zoom en terug, tekst, audiostatus, en offline heropening op 390 px.
- **Structuur:** `tests/test_f3_rev2_r18.mjs`.
- **Samsung en preview:** NOT TESTED.

## 5 · Open bewijs uit eerdere rondes

Op eigenaaropdracht van 30-11 om 16:44 is dit als open bewijs geregistreerd:
- **Grasmus-pootkleur:** in de Braamsluiper-kenmerktekst.
- **LK-039:** het juvenielenpaar van Goudhaantje en Vuurgoudhaan.
- **Bronoriginelen:** R17 en R18.
- **Luistercontroles:** de Fitis-roep en de Goudhaantje-roep.

Het besluit over de Goudhaantje-vluchtfoto (*japonensis*) blijft open.

## 6 · Eigenaarbesluit

1. **Vervolg R18.**
   - **A:** eerst verdiepen. Dat betekent: de volledige soortpagina's van Vogelbescherming en Sovon lezen voor het statuslabel van de Vuurgoudhaan, een grotere vluchtfoto van de Boomklever zoeken, een kleurgetrouwere hoofdfoto van de Boomkruiper zoeken en de luistercontroles doen. Hiervoor is hostgoedkeuring nodig.
   - **B:** de open punten registreren en doorgaan naar R19: Taigaboomkruiper, Witte Kwikstaart en Gele Kwikstaart (sp067, sp068, sp069).
2. **Auteursnamen.** Kies of de volledige Commons-naamsvermelding van de twee Boomkleverfoto's wordt overgenomen:
   - **ja:** kleine tekstwijziging met versieverhoging.
   - **nee:** ingekorte naam blijft, de licentie is gelijk.

**Advies:** B op punt 1 en ja op punt 2.

Stand na deze herbeoordeling: **54/140** in de tweede ronde, **48** vastgelegde besluiten, **6** open (R17 en R18), **0** volledige F3-aftekeningen.

**Eindmarkering · F3-REV2-R18 · PARTIALLY TESTED · eigenaarbesluit open.**

## R18-aanvulling · bronbewijs en advies (30 november 2026, 19:43)

Vastgelegd in #427. App-inhoud niet gewijzigd; alle besluiten blijven open.

- **Grasmus-pootkleur.** Vogelbescherming bevestigt de oranje poten. De Braamsluiper-kenmerktekst klopt dus; dit bewijs is overgeheveld van open naar opgelost.
- **Vuurgoudhaan-label.** Vogelbescherming en Sovon ondersteunen "Broedvogel, doortrekker en wintergast". Het bronbewijs is vastgelegd, maar de labelwijziging zelf staat open voor eigenaarbesluit.
- **Boomklever-credits.** Advies: na akkoord de geverifieerde credits "hedera.baltica from Wrocław, Poland" en "C. Robiller / naturlichter.de" overnemen.
- **Vervolg.** Advies B na de geslaagde cachehertest. R19 (Taigaboomkruiper, Witte Kwikstaart, Gele Kwikstaart) start pas na akkoord.
- **Blijft open:**
  - Goudhaantje-vluchtfoto (*japonensis*).
  - LK-039.
  - Bronoriginelen.
  - Menselijke luistercontroles.
- R18 blijft **PARTIALLY TESTED**. Geen FULL PASS.

**Herkomst.** Het bronbewijs is doorgegeven door de eigenaar en de onafhankelijke QA. Mijn eigen lezing van de Vogelbescherming-pagina's is **BLOCKED**: de hostgoedkeuring voor WebFetch bleef onbeantwoord, en ik heb het daarna niet opnieuw geprobeerd.
