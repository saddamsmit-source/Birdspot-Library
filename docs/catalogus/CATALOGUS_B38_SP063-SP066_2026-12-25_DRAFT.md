# Cataloguscontrole 597 · B38 · sp063 Goudhaantje t/m sp066 Boomkruiper

| | |
|---|---|
| Status | **GEACCEPTEERD ALS CATALOGUSCHECKPOINT** (B38 inclusief R1, Kevin, 26-12-2026, §10); §9 gaat voor op §2, §3, §7 en §8 waar ze verschillen |
| Datum | 25-12-2026 |
| Basis en herstelpunt | `bf37638f09ed7f964f106a695fcc2966678a04c8` (B37-afronding, #490) |
| Maatnorm | kwaliteitsnorm v1.12 §1.1: alleen bronnen met een onder- én bovengrens tellen mee |
| Release | HOLD. B36 en B36-1 (lengte Fluiter) ongewijzigd. #517 niet aangeraakt |

## 1. Bronnen

Gelezen 25-12-2026 met WebFetch. Dat geeft een samenvatting terug, niet de volledige brontekst; voor de eindcontrole blijft de bron zelf leidend. "Kopie" is een door WebFetch opgeslagen eerdere versie.

| Soort | Vogelbescherming (VB) | Sovon | Blasco-Zumeta & Heinze (BZH) | NABU |
|---|---|---|---|---|
| sp063 Goudhaantje | live | 13140, live | 13140, live | Wintergoldhähnchen, kopie 25-12 |
| sp064 Vuurgoudhaan | live | 13150, live | 13150, live | Sommergoldhähnchen, kopie 25-12 |
| sp065 Boomklever | kopie 23-12 | 14790, kopie zonder datum, **zonder aantallen** | 14790, live | Kleiber, kopie 24-12 |
| sp066 Boomkruiper | kopie 25-12 | 14870, kopie 07-10-2026 | 14870, live | Gartenbaumläufer, kopie 25-12 |

NOT TESTED: ANWB-gids, GBIF en audio. Niet opnieuw gelezen: Naturalis, RSPB, BTO, eBird, BirdGuides, British Birds, MME, Animal Diversity Web en The Wildlife Trusts; teksten daaruit steunen op de eerdere controle.

### 1.1 Bronnotities

**Goudhaantje.** VB: 8,5–9,5 cm; april–juni, 2 legsels van 7–13; 14–17 d; 17–22 d; stabiel. Sovon: 44.000–74.000 paren, winter 100.000–400.000, doortrek 50.000–200.000; broedtrend 0 sinds 1990, −− laatste 12 jaar; wintertrend − sinds 1980 en laatste 12 jaar; eileg eind maart–in juli; 5–13 eieren; 14–17 d; 18–22 d. BZH: 8–10 cm; vrouwtje soms met wat oranje; juveniel zonder kruinstreep en wenkbrauw. NABU: 8–9 cm.

**Vuurgoudhaan.** VB, BZH en NABU: 9–10 cm. VB: vanaf half april, 2 legsels van 7–11 (12); 14–15 d; 20 d; iets minder paren dan in 1979–1985. Sovon: 6.500–8.500 paren, winter 2.500–5.000, doortrek 2.000–10.000; toename sinds 1990 en laatste 12 jaar; eileg half april–eind juni; 1–2 broedsels, 8–10 eieren; 14–16 d; 20–22 d.

**Boomklever.** VB: 12–14,5 cm; vanaf april, 1–2 legsels van 6–9; 34.000–42.000 paren, winter 90.000–110.000. Sovon: toename sinds 1990 en laatste 12 jaar; eileg begin april–half mei; 1 broedsel, 6–7 eieren; 15–19 d; 23–26 d. BZH: 13–14 cm; flankverschil man en vrouw; juveniel valer. NABU: 12–14,5 cm.

**Boomkruiper.** VB: 12–13,5 cm; april–juni, 2 legsels van 5–7; 17–18 d. Sovon: 135.000–180.000 paren, winter 300.000–500.000; toename sinds 1990 en laatste 12 jaar; eileg eind maart–eind juni; 2 broedsels, 5–6 eieren; 17–18 d; 16–18 d. BZH: 11–13 cm; korte wenkbrauw, bruinige flanken, spitse vleugelvlekken; juveniel gevlekt. NABU: 12–13 cm.

## 2. Wijzigingen per veld (oud → nieuw)

**C** gecorrigeerd/aangevuld · **B** bevestigd · **O** open (§7). Spanwijdte en gewicht waren al verborgen en blijven dat.

### 2.1 sp063 Goudhaantje (*Regulus regulus*)

| Veld | Oud | Nieuw | Bron |
|---|---|---|---|
| `fieldmarks`, kleed man en juveniel, broedduur, broedsels, voedsel | — | **B** | VB, BZH, NABU, Sovon |
| Lengte | 8,5–9,5 cm (één uitgever) | **C: ca. 8–10 cm** | VB 8,5–9,5; BZH 8–10; NABU 8–9 |
| `plumage.adult_f` | gele kruinstreep | **C**: soms met wat oranje | BZH |
| `distribution` | naaldbomen, sparren | **C**: met de gebieden met de hoogste dichtheid | Sovon, VB |
| Periode + maanden | apr–jun | **C**: eind maart tot in juli; mrt-jul | Sovon (O, B38-1) |
| Eieren · nestjongen | 7–13 · 17–22 | **C: 5–13 · 18–22** | Sovon (O, B38-1) |
| Trek, geluid | algemeen | **C**: piek in oktober; roep "zrie-zrie-zrie" | Sovon, VB |
| Profiel | — | **C**: geslacht, lengte, habitat, aantal, broed- en wintertrend, voedsel, broeden, trek, open | alle vier |

### 2.2 sp064 Vuurgoudhaan (*Regulus ignicapilla*)

| Veld | Oud | Nieuw | Bron |
|---|---|---|---|
| `fieldmarks`, kleed man en juveniel, `distribution`, voedsel, gedrag, zang, lengte ca. 9–10 cm | — | **B** | VB, BZH, NABU |
| `plumage.adult_f` | doorgaans geel | **C**: geel, soms met wat oranje | BZH |
| Periode + maanden | vanaf half april; geen maanden | **C**: half april tot eind juni; apr-jun | Sovon |
| Eieren · broedduur · nestjongen · broedsels | 7–11 (12) · 14–15 · ca. 20 · 2 | **C: 8–10 · 14–16 · 20–22 · 1–2** | Sovon (O, B38-2) |
| Nest, trek | algemeen | **C**: hoog aan sparrentak; trekpieken | Sovon, VB |
| Profiel | — | **C**: geslacht, lengte, habitat, aantal, trend, broeden, trek, trendverschil, open | alle vier |

### 2.3 sp065 Boomklever (*Sitta europaea*)

| Veld | Oud | Nieuw | Bron |
|---|---|---|---|
| `fieldmarks`, voedsel, gedrag, trek | — | **B** | VB, BZH, NABU, Sovon |
| Lengte | 12–14,5 cm | **C: ca. 12–14 cm** | VB en NABU 12–14,5; BZH 13–14 (O, B38-3) |
| Kleed man en vrouw | achterflanken donkerder of minder donker | **C**: scherp begrensd tegen vloeiend, met onderstaart | BZH, NABU |
| `plumage.juv` | mist kastanjebruin | **C**: valer, minder blauw, doffere oogstreep | BZH |
| Periode + maanden | vanaf april; geen maanden | **C**: begin april tot half mei; apr-mei | Sovon |
| Eieren · broedduur · nestjongen | 6–9 · 16–17 · 24–25 (Brits) | **C: 6–7 · 15–19 · 23–26** | Sovon (O, B38-4) |
| `distribution`, nest, geluid | algemeen | **C**: volgens bron | Sovon, VB, NABU |
| Profiel | regel over geslachtslabels in de app | **C**: geslacht, leeftijd, zang, roep, lengte, habitat, aantal, trend, broeden, open | alle vier |

### 2.4 sp066 Boomkruiper (*Certhia brachydactyla*)

| Veld | Oud | Nieuw | Bron |
|---|---|---|---|
| `fieldmarks`, kleden, voedsel, broedsels | — | **B** | VB, BZH, NABU, Sovon |
| Lengte | 12–13,5 cm (één uitgever) | **C: ca. 12–13 cm** | VB 12–13,5; BZH 11–13; NABU 12–13 |
| `distribution` | wijd verspreid | **C**: talrijkst op zandgronden | VB |
| Periode + maanden | apr–jun | **C**: eind maart tot eind juni; mrt-jun | Sovon |
| Eieren · broedduur · nestjongen | 5–7 · "bronnen verschillen: 13–15 of 17–18" · 15–18 | **C: 5–6 · 17–18 · 16–18** | Sovon, VB (O, B38-5) |
| Trek | ook zwervend, soms bij mezen | **C**: standvogel, zelden ver van de broedplaats | Sovon, VB |
| Nest, geluid | algemeen | **C**: volgens bron | Sovon, VB, NABU |
| Profiel | geen voedsel of broeden | **C**: geslacht, leeftijd, zang, roep, lengte, habitat, aantal, trend, voedsel, broeden, zangverschil, open | alle vier |

## 3. Samenhang leeftijd, geslacht en seizoen

| Soort | Snel herkennen ↔ kleedkaarten ↔ profiel ↔ vergelijkingen |
|---|---|
| Goudhaantje | Oranje kan bij een mannetje verborgen zijn én bij een vrouwtje licht aanwezig. Kleur alleen bepaalt het geslacht dus nergens |
| Vuurgoudhaan | Zelfde voorbehoud bij het vrouwtje; juveniel heeft wél een lichte wenkbrauw, het jonge Goudhaantje niet: gelijk aan de juvenielenvergelijking |
| Boomklever | Flankverschil op kaart en in profiel gelijk; voorbehoud voor losse foto blijft |
| Boomkruiper | Geslachten gelijk; jonge vogel alleen vóór de rui herkenbaar |

## 4. Bestaande vergelijkingen (beide richtingen, 320/390)

Zes blokken, vijf paren. **Geen cel gewijzigd**: `b38/vergelijkingsdiff.json`, 211 = 211 blokken.

| Paar | Toets |
|---|---|
| Goudhaantje ↔ Vuurgoudhaan (koptekening; juvenielen) | Wenkbrauw, oogstreep en juveniele kop in lijn met VB, BZH en NABU |
| Boomklever ↔ Boomkruiper | Snavel, staart en houding in lijn met VB en NABU |
| Boomkruiper ↔ Taigaboomkruiper | Wenkbrauw, flank, vleugel, snavel en nagel ondersteund door BZH. Zang: zie B38-6. sp067 zelf niet getoetst |
| Winterkoning ↔ Boomkruiper | Boomkruiperkant in lijn met VB; Winterkoning in B36 |

## 5. Schermbewijs (lokaal Chromium, 320 en 390)

Script `b38/script/capture.py`; vóór op `bf37638`, ná op de kandidaat. 160 PNG's in `b38/schermbewijs-b38.zip` met manifest en `zipcontrole.json`. Preview en toestel NOT TESTED.

- 32 soortkaartschermen en 24 vergelijkingstrajecten, vóór en ná: 0 paginafouten, geen document- of paneeloverflow.
- Vergelijkingen: volledige paneeltekst, rollen en suggesties vóór = ná.
- `b38/zichtbaarheid.json`: 114 waarden per breedte. Niet direct zichtbaar: de geluidsteksten van alle vier. Die staan door de bestaande opnames achter **i** in Zang en roep. De samengevoegde status van het Goudhaantje staat gesplitst op het scherm. Verborgen maten zijn nergens zichtbaar.

| Soort | Tegels vóór | Tegels ná |
|---|---|---|
| Goudhaantje | 8,5–9,5 cm · apr–jun | ca. 8–10 cm · mrt–jul |
| Vuurgoudhaan | ca. 9–10 cm · geen broedperiode | ca. 9–10 cm · apr–jun |
| Boomklever | 12–14,5 cm · geen broedperiode | ca. 12–14 cm · apr–mei |
| Boomkruiper | 12–13,5 cm · apr–jun | ca. 12–13 cm · mrt–jun |

De app schrijft maart als "maa". Dat is bestaande weergave en niet gewijzigd.

## 6. Diff en controles

- `b38/diff597.json`: 597 = 597; records, Leefwijze en profielen alleen sp063–sp066; vergelijkingen, suggesties en kaart gelijk.
- `build_knowledge.py --check` OK (108 profielen, 593 bronnen).

| Controle | Uitkomst |
|---|---|
| Node `tests/*.mjs` | 76/76 PASS, tests ongewijzigd |
| Browser: kennisbaseline, species_detail, shared_species_detail, F3-R15, R17, R18, guide_photo_features, goudhanen_models, species_data, species_approved_designs, soortaudit | 11/11 PASS |
| `test_lookalike_r18_browser`, `r19_browser` | FAIL, ook op de basis (zelfde patroon als B35-17, B36-15 en B37-14) |
| CI op de eind-SHA | zie PR-rij B38 |


## 7. Open punten B38

| Code | Soort | Punt |
|---|---|---|
| B38-1 | Goudhaantje | Periode VB april–juni, Sovon eind maart–in juli (app). Eieren VB 7–13, Sovon 5–13 (app). Nestjongen VB 17–22, Sovon 18–22 (app). Trend: VB stabiel, Sovon sterke afname laatste 12 jaar (app) |
| B38-2 | Vuurgoudhaan | Eieren VB 7–11 (12), Sovon 8–10 (app); broedsels VB 2, Sovon 1–2 (app). Najaarstrek VB eind augustus–september, Sovon half september–half oktober. Trend: VB iets minder dan 1979–1985, Sovon toename (app) |
| B38-3 | Boomklever | VB en NABU geven een identiek bereik. Als één herkomst wordt de band ca. 13–14 cm; als twee uitgevers ca. 12–14 cm (app). Kopiëren is niet aangetoond |
| B38-4 | Boomklever | Eieren VB 6–9, Sovon 6–7 (app); broedsels VB 1–2, Sovon 1; de app houdt "meestal 1, soms 2". Aantallen komen uit VB; de gelezen Sovon-kopie toont ze niet |
| B38-5 | Boomkruiper | Eieren VB 5–7, Sovon 5–6 (app). De oude broedduur van 13–15 dagen is niet teruggevonden |
| **B38-6** | Boomkruiper | **Zang:** Naturalis een korte, stijgende frase; VB versnellend met een triller aan het eind. Beide staan in de app. Raakt ook het onderscheid met Taigaboomkruiper. ANWB-vraag |
| B38-7 | alle vier | Spanwijdte en gewicht: geen bereik in de voor B38 gelezen bronnen; verborgen. ANWB-vraag |
| B38-8 | Goudhaantje, Vuurgoudhaan | Oranje bij vrouwtjes en het jeugdkleed alleen bij BZH beschreven (jeugdkleed Goudhaantje ook bij Animal Diversity Web). ANWB-vraag |
| B38-9 | Boomklever, Boomkruiper | Kenmerken van jonge vogels alleen bij BZH. ANWB-vraag |
| B38-10 | alle vier | ANWB, audio en GBIF NOT TESTED |
| B38-11 | tests | `test_lookalike_r19_browser.py` faalt ook op de basis; `r18` stond al open als B37-14 |
| Overgeërfd | — | B37-15 (vijf eerdere maten), B36-1, B36-4, B36-10, B36-11, TH-1, B35-10, B34-21, B01-8 |

## 8. Vragen aan Kevin: ANWB-gids

1. **Goudhaantje**: kan een vrouwtje oranje in de kruin hebben? Hoe ziet de kop van een jonge vogel eruit? (B38-8)
2. **Vuurgoudhaan**: heeft een jonge vogel al een lichte wenkbrauw en een donkere oogstreep? (B38-8)
3. **Boomklever**: hoe worden de flanken van man en vrouw beschreven? Hoe herken je een jonge vogel? (B38-9)
4. **Boomkruiper**: hoe wordt de zang beschreven, en waarin verschilt die van de Taigaboomkruiper? Hoe ziet een jonge vogel eruit? (B38-6, B38-9)
5. **Alle vier**: spanwijdte en gewicht, als die er staan (B38-7)

De vragen staan ook in `ANWB_GIDSVRAGEN_2026-12-25.md`.

## 9. B38-R1 · ANWB-aanvullingen (25-12-2026)

Basis en herstelpunt: `75221179dc5f5cad3d829fe14dd42fbbe49140cf`. Bron: ANWB Vogelgids, aangeleverd door Kevin; Claude heeft de pagina's niet zelf gezien. **Editie en ISBN ontbreken**, net als de paginanummers, behalve p. 363 voor de plaat van de Boomklever.

### 9.1 Wijzigingen

| Soort | Veld | Nieuw |
|---|---|---|
| sp063 | `adult_f`, profiel geslacht | meestal zonder oranje; soms een beetje in het midden, in het veld lastig te zien |
| sp063 | `juv`, profiel leeftijd | in de eerste weken egalere kruin en opvallend lichte snavel |
| sp064 | `adult_f`, profiel geslacht | geen of weinig zichtbaar oranje |
| sp064 | `juv`, profiel leeftijd | al een vage lichte wenkbrauwstreep; kruintekening pas met de najaarsrui |
| sp065 | `adult_m`, `adult_f`, profiel geslacht | man en vrouw lijken op elkaar; mannetje met intenser roodbruine achterflanken |
| sp066 | profiel zang, verschil met Taigaboomkruiper, waarschuwing | strofe van 1–2 seconden, regelmatig ritme, ongeveer gelijke toonhoogte; Taigaboomkruiper 2–3 seconden, dalend, triller aan het eind; imitatie over en weer |

Bij de Boomklever is de scherpe flankgrens (BZH, Iberisch materiaal) van de kaart gehaald. De plaat op p. 363 toont ondersoortvariatie; BZH staat nu bij de open punten.

### 9.2 Lengte volgens norm v1.12 §1.1

| Soort | VB | BZH | NABU | ANWB | Gemiddelde | Uitkomst |
|---|---|---|---|---|---|---|
| sp063 | 8,5–9,5 | 8–10 | 8–9 | 8,5–9,5 | 8,25–9,5 | ca. 8–10 cm, **ongewijzigd** |
| sp064 | 9–10 | 9–10 | 9–10 | 9–10 | 9–10 | ca. 9–10 cm, **ongewijzigd** |
| sp065 | 12–14,5 | 13–14 | 12–14,5 | 12–14,5 | 12,25–14,38 | ca. 12–14 cm, **ongewijzigd** |
| sp066 | 12–13,5 | 11–13 | 12–13 | 12–13,5 | 11,75–13,25 | ca. 12–13 cm, **ongewijzigd** |

Er is dus geen maatbesluit nodig. **Let op:** de ANWB-bereiken zijn bij alle vier gelijk aan die van Vogelbescherming. Een gedeelde herkomst is niet aangetoond en niet uitgesloten. Tellen ze als één bron, dan verandert alleen bij de Boomklever iets, en alleen als ook NABU dezelfde herkomst heeft: ca. 13–14 cm (B38-3). Het colofon kan hierbij helpen.

### 9.3 Punten na R1

| Code | Stand |
|---|---|
| B38-3 | open: mogelijke gedeelde herkomst van VB, NABU en ANWB |
| B38-5 | open: VB en Sovon 17–18 dagen broedduur (app), Sovon 16–18 dagen in het nest. De Sovon-handleiding van 2020 noemt gemiddeld 13 dagen voor de eifase (aangeleverd door Kevin). Of "eifase" dezelfde periode is als "broedduur", staat niet vast |
| B38-6 | gidsvraag beantwoord; **bronverschil open**. ANWB: ongeveer gelijke toonhoogte; Naturalis: stijgend; VB: versnellend met triller |
| B38-7 | open: spanwijdte en gewicht |
| B38-8 | Goudhaantje beantwoord. Vuurgoudhaan **deels**: hoe duidelijk de zwarte oogstreep bij juvenielen is, blijft open |
| B38-9 | flanken Boomklever beantwoord; jeugdkleed van Boomklever en Boomkruiper open |

### 9.4 Controles

| Controle | Uitkomst |
|---|---|
| 597-diff tegen `7522117` (`b38/r1/diff597.json`) | kaarten sp063–sp065, profielen sp063–sp066; Leefwijze, vergelijkingen, suggesties en kaart gelijk |
| 320 en 390 px, vóór en ná | 32 schermen en 24 trajecten per stand: 0 paginafouten, geen overflow, vergelijkingen gelijk |
| Zichtbaarheid (`b38/r1/zichtbaarheid.json`) | kleed- en profielteksten zichtbaar; geluidsteksten achter **i** door de bestaande opnames. De zang van de Boomkruiper staat ook zichtbaar bij Kritische determinatieverschillen |
| Node | 76/76 PASS |
| Browser: kennisbaseline, species_detail, shared_species_detail, F3-R17, F3-R18, guide_photo_features, goudhanen_models | 7/7 PASS |
| CI | zie PR-rij B38-R1 |

## 10. Eigenaarakkoord B38 inclusief R1 (26-12-2026)

Kevin accepteert sp063 Goudhaantje, sp064 Vuurgoudhaan, sp065 Boomklever en sp066 Boomkruiper als cataloguscheckpoint op `ce31de3f86fd64597286c8b76f3e92e56026c4d2`. CI op die SHA: 64/64, zonder uitzondering.

- Eigenaar-geaccepteerd: 57 → **61 van 597**. Behandeld: 72.
- De punten in §9.3 en de overige open punten in §7 blijven open. Het akkoord sluit geen bronvragen.
- B36 (sp054–sp058), B36-1 (lengte Fluiter) en B39 blijven kandidaat.
- Release HOLD: #517, preview, merge en uitrol ongemoeid.
