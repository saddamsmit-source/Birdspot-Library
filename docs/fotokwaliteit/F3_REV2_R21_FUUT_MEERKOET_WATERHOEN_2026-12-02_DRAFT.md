# F3-REV2-R21 · Fuut, Meerkoet, Waterhoen · 2 december 2026 · DRAFT

Base `df97e0d` (1.27.118, branch `claude/aviandra-mezen-r18-r19-20261202`, PR #443). Beoordelaar: Claude (Opus 5.5, Claude Code web), eigen beoordeling; onafhankelijke QA open. Teller na R21: **63/140** hercontroleerd, 57 besluiten, 6 open (R17 drie, R21 drie). Volledige F3-PASS: 0.

## Uitgevoerd eigenaarbesluit B · 1.27.120

Fuut, Meerkoet en Waterhoen staan onder Standvogel, Doortrekker en Wintergast. Hun statustegel toont “Standvogel, ook doortrekker en wintergast”. De gids vergelijkt volwassen Waterhoen en Porseleinhoen nu in beide richtingen op snavel, bles en flanktekening.

De vluchtfoto van Imran Shah behoudt het ingebakken makerswatermerk en fotocredits. Voor dit beeld blijft een geschikt alternatief of toestemming voor verwijdering open. De vrije-vluchtfoto en winterkleedfoto van de Fuut, de dagroep van de Meerkoet, de onafhankelijke luistercontrole en ANWB blijven open.

Stand na uitvoering: **63/140** hercontroleerd, 60 besluiten, 3 open (R17). Volledige F3-PASS: 0. [Checkpoint eigenaarbesluit](https://github.com/saddamsmit-source/Birdspot-Library/pull/443#issuecomment-7355888345).

## 1. Bewijs per laag bij de oorspronkelijke beoordeling

| Laag | Status | Toelichting |
| --- | --- | --- |
| Bron (Vogelbescherming) | VERIFIED | Drie soortpagina's gelezen 2-12-2026 |
| Bron (Sovon) | VERIFIED | stats.sovon.nl 90, 4290, 4240 gelezen 2-12-2026 |
| Bron (ANWB) | NOT TESTED | Geen soortpassage ingezien |
| Foto-identiteit en rol | VERIFIED | 9 beelden visueel beoordeeld (contactblad) |
| Foto-rechten | PARTIALLY TESTED | 9 blobs gelijk aan de eerste-ronderegistratie; origcheck-r21 (Fuut) en origcheck-r22 (Meerkoet, Waterhoen) hergebruikt: 8 × zelfde opname (r=1,0), Meerkoet-vlucht uitsnede r=0,848 en visueel dezelfde opname; bronorigineel deze sessie niet opnieuw geopend (proxy weigert Commons) |
| Geluid | PARTIALLY TESTED | 5 opnamen met bronlabel en licentie; geen onafhankelijke luistercontrole |
| Browser 390 px | VERIFIED (lokaal) | Chromium: lijst → kaart → herkenning, foto's, credits, Lijkt op en geluid; geen paginafouten |
| CI | volgt | Workflow `f3-rev2-r19-qa` draait ook `test_f3_rev2_r21.mjs` |
| Preview / toestel | NOT TESTED | Geen preview of fysiek toestel |

## 2. Per soort

### Fuut (sp077)

| Beeld | Rol | Oordeel |
| --- | --- | --- |
| `sp077.webp` (Alexis Lours, CC BY 4.0) | Hoofdfoto | VERIFIED: zomerkleed, roodbruine kraag, zwarte kuif |
| `sp077-juv.webp` (Charles J. Sharp, CC BY-SA 4.0) | Juveniel | VERIFIED: gestreepte kop en hals |

- Maten 46–51 cm en 85–90 cm gelijk aan Vogelbescherming.
- **Status:** de app toont "Standvogel, ook wintergast". [Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/fuut) noemt de soort gedeeltelijk wegtrekkend, met 28.800–37.000 doortrekkers in september. Doortrekker ontbreekt dus.
- **Trend:** [Sovon](https://stats.sovon.nl/stats/soort/90) meldt sinds 1990 een lichte afname en de laatste 12 jaar een stabiele stand.
- **Lijkt op Roodhalsfuut:** de tekst staat in beide richtingen. Het fotopaar blijft verborgen omdat een winterkleedfoto ontbreekt.
- **Open:** vrije-vluchtfoto (§3.5 grotere vogel), winterkleedfoto, luistercontrole van de roep, ANWB.

### Meerkoet (sp078)

| Beeld | Rol | Oordeel |
| --- | --- | --- |
| `sp078.webp` (Lours) | Hoofdfoto | VERIFIED |
| `sp078-juv-grown.webp` (Lours) | Juveniel | VERIFIED: grijsbruin, lichte keel, klein schild |
| `sp078-flight.webp` (Luiz Lapa, CC BY 2.0) | In vlucht | VERIFIED: vrije vlucht, witte vleugelachterrand |
| `sp078-juv.webp` (Sharp) | Overige · Donsjong | VERIFIED |

- **Lengte:** de app toont "ca. 35–45 cm", tegenover 36–42 cm bij Vogelbescherming. De waarde volgt de vastgelegde gemiddelde-grenzenmethode en blijft.
- **Status:** [Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/meerkoet) noemt doortrekkers in zeer groot aantal: 390.000–470.000 in oktober en november. Doortrekker ontbreekt in het statuslabel.
- **Trend:** volgens [Sovon](https://stats.sovon.nl/stats/soort/4290) stabiel.
- **Lijkt op Waterhoen:** de volwassen en juveniele fotopanelen werken op 390 px in beide richtingen.
- **Geluid:** de app heeft alleen twee nachtelijke vluchtroepen. De typische keffende dagroep ontbreekt.

### Waterhoen (sp079)

| Beeld | Rol | Oordeel |
| --- | --- | --- |
| `sp079.webp` (Lours) | Hoofdfoto | VERIFIED |
| `sp079-juv.webp` (Sharp, CC BY-SA 3.0) | Juveniel | VERIFIED |
| `sp079-flight.webp` (Imran Shah, CC BY-SA 2.0) | In vlucht (jong) | PARTIALLY TESTED: vogel klein in beeld en een ingebrand watermerk "IMRAN SHAH (2018)" in de onderrand |

- **Lengte:** de app toont "ca. 26–30 cm", tegenover 27–31 cm bij Vogelbescherming. De waarde volgt de biometrieregel en blijft.
- **Status:** de app toont alleen "Standvogel". [Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/waterhoen) noemt grote aantallen doortrekkers (80.000–93.000 in november) en wintergasten (97.000–120.000). Het label mist dus doortrekker en wintergast.
- **Trend:** Vogelbescherming noemt de broedvogel geleidelijk afnemend en de soort staat op de Oranje lijst. [Sovon](https://stats.sovon.nl/stats/soort/4240) meldt sinds 1990 een afname, maar de laatste 12 jaar een toename.
- **Lijkt op:** Meerkoet heeft foto's in beide richtingen. Waterral is tekst-only, het fotopaar is verborgen. Porseleinhoen ontbreekt, terwijl Vogelbescherming die soort noemt.

## 3. Oorspronkelijke keuzeopties voor R21

| Optie | Inhoud |
| --- | --- |
| A | Registreren zoals het is; alle gaten blijven open |
| **B (advies)** | Canonieke status "Standvogel, ook doortrekker en wintergast" voor alle drie, via hetzelfde `status_tekst`/`extra_ook`-mechanisme als R20; Waterhoen krijgt daarnaast wintergast als `statusExtra`. Waterhoen-vluchtfoto bijsnijden tot 1280×900 zonder watermerk, met vermelding van de bewerking (CC BY-SA). Tekstvergelijking Waterhoen ↔ Porseleinhoen in beide richtingen. Geluid, luisteren, de vluchtfoto van de Fuut, de winterkleedfoto en ANWB blijven open. |
| C | B plus een kandidatenonderzoek naar een vrije-vluchtfoto van de Fuut en een dagroep van de Meerkoet (Commons en xeno-canto; rechten en origineel moeten deze sessie bereikbaar zijn, anders BLOCKED) |

Release HOLD. Merge, integratie en livegang alleen na een apart akkoord van de eigenaar.
