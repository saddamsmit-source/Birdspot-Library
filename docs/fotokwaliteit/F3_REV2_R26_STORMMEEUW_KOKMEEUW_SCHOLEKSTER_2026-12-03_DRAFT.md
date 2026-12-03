# F3-REV2-R26 · Stormmeeuw, Kokmeeuw, Scholekster · 3 december 2026 · DRAFT

Beoordeelde commit `3e95458` (1.27.131, het R25-C+-checkpoint), branch `claude/aviandra-mezen-r18-r19-20261202`, PR #443. Beoordelaar: Claude (Opus 5.5, Claude Code web), eigen beoordeling; onafhankelijke QA open.

**PARTIALLY TESTED.** Teller na R26: **78/140** hercontroleerd, 72 besluiten, 6 open (R17 en R26), 0 volledige F3-PASS. R27 start niet automatisch. Release HOLD.

Vooraf zijn de bestaande registers geraadpleegd: [F2-31](F2_31_BRON_EN_LIMIETEN.json) voor de foto's, en `tools/kennisbaseline/knowledge.json` voor biometrie, discrepanties en open punten. Waarden die daar onderbouwd zijn, zijn niet opnieuw als lacune aangemerkt.

## 1. Bewijs per laag: zelf op deze SHA of uit het archief

| Laag | Status | Zelf gecontroleerd op deze SHA | Uit het archief |
| --- | --- | --- | --- |
| Vogelbescherming | VERIFIED | Drie soortpagina's gelezen 3-12-2026 | – |
| Sovon | VERIFIED | stats.sovon.nl 5900, 5820 en 4500 gelezen 3-12-2026 | – |
| ANWB | NOT TESTED | Geen passage gelezen | – |
| Foto-identiteit en rol | VERIFIED, met één uitzondering | 8 beelden visueel beoordeeld; SHA-256 van alle 8 gelijk aan F2-31. De rol van de Scholekster-juveniel is PARTIALLY TESTED | – |
| Foto-rechten | PARTIALLY TESTED | Credits in de app gelezen | F2-31: origineelpagina gelezen voor 6 beelden; niet voor de juveniel en de vluchtfoto van de Scholekster. Commons is deze sessie niet bereikbaar (403) |
| Biometrie | VERIFIED tegen het register | Stormmeeuw "ca. 40–45 cm" volgt WT 38–44 en OB 40–46; VB 40–60 is daarin uitgesloten als waarschijnlijke fout. Kokmeeuw is gelijk aan VB. Scholekster: lengte volgt VB 39–44 en RSPB 40–45 | De spanwijdte van de Scholekster (app 80–86 tegenover VB 72–83 cm) staat al als open discrepantie in het kennisprofiel |
| Audio | NOT TESTED | Geen van de drie heeft een opname; de kaart toont geen speler | – |
| Browser | VERIFIED (lokaal) | `tests/test_f3_rev2_r26_browser.py`, 320/360/390/430 px: drie fotoparen in beide richtingen, tekstverwijzingen, geen audiospeler | – |
| Preview, toestel, productie | NOT TESTED | – | – |

## 2. Per soort

### Stormmeeuw (sp096)

- **Foto's:** hoofdfoto en vluchtfoto, beide van Charles J. Sharp (CC BY-SA 4.0), volwassen in broedkleed. VERIFIED. Er is geen juveniel- en geen winterkleedfoto.
- **Status:** "Standvogel, ook wintergast" mist doortrekker. [Sovon](https://stats.sovon.nl/stats/soort/5900) noemt een trekmaximum van 240.000–380.000 in maart.
- **Trend:** Sovon meldt een significante afname sinds 1986 en in de laatste 12 jaar, tot 3.500–3.650 paar in 2024. De soort staat op de Oranje lijst. De verspreidingstekst noemt dit niet.
- **Lijkt op:**
  - Zilvermeeuw: fotopaneel in beide richtingen. VERIFIED.
  - Kokmeeuw (winter): staat alleen op de Stormmeeuw-kaart. Het fotopaar is verborgen, want er is geen winterfoto van de Stormmeeuw.
  - Geelpootmeeuw en Pontische Meeuw: alleen als "let op" in het kennisprofiel.
- **Geluid:** geen opname.

### Kokmeeuw (sp097)

- **Foto's:** broedkleed (Lours), volwassen winter (Morąg) en vlucht (Sharp). Alle drie VERIFIED. Een juveniel- of eerstejaarsfoto ontbreekt; [Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/kokmeeuw) zegt dat de soort na twee jaar volwassen is.
- **Status:** mist doortrekker. Sovon noemt 480.000–640.000 doortrekkers, vooral in september en maart.
- **Trend:** de bronnen verschillen. [Sovon](https://stats.sovon.nl/stats/soort/5820) meldt ook over de laatste 12 jaar een afname; Vogelbescherming noemt de laatste tien jaar stabiel.
- **Lijkt op:**
  - Zwartkopmeeuw: foto's in beide richtingen.
  - Stormmeeuw (winter): **niet zichtbaar op de Kokmeeuw-kaart**. Het paar is niet wederzijds.
  - Dwergmeeuw en Vorkstaartmeeuw ontbreken.
- **Geluid:** geen opname.

### Scholekster (sp098)

- **Foto's:**
  - Hoofdfoto (Hobbyfotowiki, CC0): VERIFIED.
  - Juveniel (Andrey Gulivanov, CC BY 2.0): donkere snavelpunt en grijzige poten passen bij een jong, maar de leeftijd volgt de bronbeschrijving en het origineel is niet gelezen.
  - Vlucht (Sharp): laag boven water, echt in de lucht.
- **Status:** mist doortrekker. [Sovon](https://stats.sovon.nl/stats/soort/4500) noemt 170.000–190.000 in augustus–september.
- **Trend:** afname sinds 1990 (30.000–37.000 paar); de soort staat op de Oranje lijst. De verspreidingstekst noemt dit niet.
- **Spanwijdte:** de bestaande discrepantie blijft open: app 80–86 cm, [Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/scholekster) 72–83 cm. Een tweede vergelijkbare bronband is nodig.
- **Lijkt op:** Kluut heeft foto's in beide richtingen. Vogelbescherming noemt Kievit en Steltkluut; die ontbreken.
- **Geluid:** geen opname.

## 3. Eigenaarbesluit R26 (OPEN)

| Optie | Inhoud |
| --- | --- |
| A | Registreren zoals het is |
| **B (advies)** | Doortrekker bij alle drie via `status_tekst` en `extra_ook`; bestaande statussen blijven. Dalende broedtrend volgens Sovon in de verspreidingstekst van Stormmeeuw en Scholekster. Het winterverschil Kokmeeuw ↔ Stormmeeuw wederzijds zichtbaar maken; dat kan alleen via het kennisprofiel, omdat het Kokmeeuw-paar al een fotokaart heeft. Tekstvergelijkingen Kokmeeuw ↔ Dwergmeeuw en Scholekster ↔ Kievit/Steltkluut, na het lezen van die soortpagina's. Het trendverschil bij de Kokmeeuw wordt in het kennisprofiel vastgelegd |
| C | B plus kandidatenonderzoek: juveniel- en winterfoto's van de Stormmeeuw, een juveniel-foto van de Kokmeeuw, een tweede biometriebron voor de spanwijdte van de Scholekster, en commercieel herbruikbare opnamen voor alle drie. Commons en xeno-canto zijn nu BLOCKED (403); de eigenaar moet die domeinen eerst toestaan |

Bij elke optie blijven open: luistercontrole, ANWB en de leeftijdscontrole van de Scholekster-juveniel.
