# Aviandra · F3-REV2-R17 Grasmus, Braamsluiper en Goudhaantje

**Ronde:** tweede F3-ronde, batch R17 · **Datum:** 30 november 2026 · **Base:** `df2f698` (#423, R16b, 1.27.81) · **PR:** #424
**Beoordelaar:** Claude (Opus 5.5, Claude Code cloud), eigen beoordeling; geen onafhankelijke review.
**Status:** PARTIALLY TESTED · eigenaarbesluit open · Release HOLD. Geen app-inhoud gewijzigd.

## 1 · Bronnen, tekst en status

**Toegangsgrens deze sessie.** Er is geen shell-netwerk naar Vogelbescherming, Sovon, Commons of xeno-canto. De bronnen zijn daarom gelezen als zoekfragmenten (PARTIALLY TESTED).

**Rode Lijst.** Geen van de drie soorten staat in Staatscourant 2017, nr. 68427, en de app toont ook geen Rode Lijst-status (VERIFIED). ANWB: NOT TESTED.

| Soort | Gelezen bronfragmenten | Oordeel |
|---|---|---|
| Grasmus `sp061` | [stats.sovon.nl](https://stats.sovon.nl/stats/soort/12750), Sovon Vogelatlas, [Fenologie 2024](https://natuurtijdschriften.nl/pub/1030069/Fit2024060002007.pdf) | Kenmerken (witte keel, roestbruine vleugelranden, krassende zang, zangvlucht) kloppen. "Zomergast · april–september" klopt: de mediane aankomst ligt rond 9 april. Het habitat (struweel, ruigte, duinen) past bij Sovon. |
| Braamsluiper `sp062` | [VroegeVogels vogelzangcursus #13](https://www.bnnvara.nl/vroegevogels/artikelen/de-geheimzinnige-ratelaar-de-braamsluiper-vogelzangcursus-13), [stats.sovon.nl](https://stats.sovon.nl/stats/soort/12740), [De Gierzwaluw 2023](https://natuurtijdschriften.nl/pub/1025555/GIER2023061001009.pdf) | Ratel, oorstreek en verborgen leefwijze kloppen. Aankomst rond 20 april en trek naar Noordoost-Afrika zijn consistent. **Open:** de biometrie heeft geen vastgelegde gidsbron. Het kritische kenmerk "Grasmus: … oranje poten" is voor de pootkleur niet in een bron getoetst. |
| Goudhaantje `sp063` | [De Grauwe Gors 2017](https://natuurtijdschriften.nl/pub/663417/GRGO2017044001006.pdf), [stats.sovon.nl](https://stats.sovon.nl/goudhaan), VroegeVogels (fenolijn 15-11-2026; Sovon-jaarrapport) | "Standvogel, ook wintergast · jaarrond" klopt: Nederlandse vogels zijn standvogel, en in herfst en winter komen er vogels uit Fenno-Scandinavië, Oost-Europa en Rusland bij. Het gezichtskenmerk (geen zwarte oogstreep) klopt. Sovon meldt een sterke afname, die niet op de kaart staat; dat is context, geen fout. |

## 2 · Beeld

Alle negen lokale bestanden zijn gelijk aan origcheck R17/R18 (zelfde opname, r = 1,0). De blob-SHA's staan in het register.

| Bestand | Rol | Oordeel |
|---|---|---|
| `sp061-hero-male` · Donald Davesne · CC BY 4.0 | Hoofdfoto mannetje | Goed; iNaturalist-annotatie Male. |
| `sp061-adult_f` · Roy Lowry · CC BY 4.0 | Vrouwtje | Bruikbaar, maar de vogel is vrij klein en zacht. Het geslacht volgt de bronannotatie; de kaart noemt zelf de overlap. |
| `sp061-juv` · John Ashburner · CC BY 4.0 | Juveniel | Goed; donkere iris, verse veren. |
| `sp061` · Alexis Lours · CC BY 4.0 | Overige (soortportret) | Goed. |
| `sp062` · Sighmanb · CC BY 2.0 | Hoofdfoto | Goed; dit is de enige foto. |
| `sp063` · Alexis Lours · CC BY 4.0 | Hoofdfoto | Goed. |
| `sp063-juv` · Silmethule · CC BY 4.0 | Juveniel | Goed. |
| `sp063-adult-f` · Francis C. Franklin · CC BY-SA 3.0 | Overige (Volwassen) | Goed; neutraal gelabeld sinds de F3-R18 QA. |
| `sp063-flight` · Alpsdake · CC BY-SA 3.0 | In vlucht | **Aandachtspunt:** vrije vlucht, maar de vleugels zijn bewegingsonscherp. De foto toont de Oost-Aziatische ondersoort *japonensis*; het bijschrift vermeldt dat. |

## 3 · Vergelijkingen

Vier fotoparen zijn in beide richtingen geopend (8 paneelweergaven):

- Grasmus ↔ Tuinfluiter (LK-035)
- Grasmus ↔ Braamsluiper (LK-036)
- Braamsluiper ↔ Tuinfluiter (LK-037)
- Goudhaantje ↔ Vuurgoudhaan, volwassen (LK-038)

LK-039 (juvenielen) heeft geen fotopaneel, omdat de juvenielfoto van de Vuurgoudhaan in de F3-R18 QA is gearchiveerd. De vergelijkingstekst staat in de data maar wordt niet getoond.

## 4 · Audio en tests

- **Audio:**
  - Grasmus en Braamsluiper: geen gidsopname, terwijl zang en ratel hoofdkenmerken zijn.
  - Goudhaantje: één roepopname (Hannu Varkki, Helsinki, CC BY-SA 4.0), zichtbaar als "Niet gecontroleerd". Er is geen zangopname.
  - De zoektocht naar kandidaten is BLOCKED zonder netwerk.
- **Browser:** `tests/test_f3_rev2_r17_browser.py` PASS in lokale Chromium.
  - Op 320/360/390 px: 8 paneelweergaven, zoom en terug, tekst, de ondersoortvermelding en de audiostatus.
  - Op 390 px: offline heropening.
- **Structuur:** `tests/test_f3_rev2_r17.mjs`.
- **Samsung en preview:** NOT TESTED.

## 5 · Eigenaarbesluit

1. **Goudhaantje, vluchtfoto (*japonensis*).**
   - **A:** behouden met het huidige bijschrift. Het is een echte vrije vlucht en de ondersoort staat erbij.
   - **B:** archiveren tot er een vluchtfoto van de Europese ondersoort is (zoals bij de Tjiftjaf in R16b).
2. **Vervolg R17.**
   - **A:** eerst verdiepen: gidsopnamen, een bron voor de pootkleur en de biometrie van de Braamsluiper, een Vuurgoudhaan-juveniel voor LK-039. Dit vraagt hostgoedkeuring.
   - **B:** registreer de open punten en ga door naar R18: Vuurgoudhaan, Boomklever en Boomkruiper (sp064, sp065, sp066).

**Advies:** A op punt 1, B op punt 2.

Stand na deze herbeoordeling: **51/140** in de tweede ronde, **48** vastgelegde besluiten, **3** open, **0** volledige F3-aftekeningen.

**Eindmarkering · F3-REV2-R17 · PARTIALLY TESTED · eigenaarbesluit open.**
