# F3-REV2-R25 · Kuifeend, Zilvermeeuw, Kleine Mantelmeeuw · 2 december 2026 · DRAFT

Beoordeelde commit `4f3b962` (1.27.124, na uitvoering van R24-B), branch `claude/aviandra-mezen-r18-r19-20261202`, PR #443. Beoordelaar: Claude (Opus 5.5, Claude Code web), eigen beoordeling; onafhankelijke QA open.

**PARTIALLY TESTED.** Teller na R25: **75/140** hercontroleerd, 69 besluiten, 6 open (R17 en R25), 0 volledige F3-PASS. Release HOLD.

## 1. Bewijs per laag: zelf op deze SHA of uit het archief

| Laag | Status | Zelf gecontroleerd op deze SHA | Uit het archief |
| --- | --- | --- | --- |
| Vogelbescherming | VERIFIED | Drie soortpagina's gelezen 2-12-2026 | – |
| Sovon | VERIFIED | stats.sovon.nl 2030, 5920 en 5910 gelezen 2-12-2026 | – |
| ANWB | NOT TESTED | Geen passage gelezen | – |
| Foto-identiteit en rol | VERIFIED, met uitzonderingen | 10 beelden visueel beoordeeld; SHA-256 van alle 10 gelijk aan [F2-30](F2_30_BRON_EN_LIMIETEN.json). Kwaliteit PARTIALLY TESTED bij de Kuifeend-vluchtfoto (watermerk); rol PARTIALLY TESTED bij beide juvenielfoto's van de Kuifeend | – |
| Foto-rechten | PARTIALLY TESTED | Credits in de app op 390 px | F2-30: origineelpagina gelezen voor 6 beelden; voor 3 Kuifeend-beelden (juveniel, jonger stadium, vlucht) was die niet bereikbaar. Deze sessie geen hercontrole: Commons is niet bereikbaar |
| Audio technisch | VERIFIED (Kuifeend) | `sp092-a1.mp3`: ffmpeg decodeert volledig zonder fouten (4,2 s); Chromium speelt af op 320/360/390 px | – |
| Audio meeuwen | NOT TESTED | Geen opname geregistreerd; de kaart toont geen speler (gecontroleerd) | – |
| Audio rechten en luisteren | PARTIALLY TESTED / NOT TESTED | – | Bronlabel en licentie uit de eerste ronde; geen onafhankelijke luistercontrole |
| Browser | VERIFIED (lokaal) | `tests/test_f3_rev2_r25_browser.py`: Kuifeend ↔ Tafeleend (3 panelen per richting), Zilvermeeuw ↔ Kleine Mantelmeeuw (2 per richting), Kuifeend ↔ Topper als tekst, eerste-winterpaar verborgen, zoom en terug | – |
| Preview, toestel, productie | NOT TESTED | – | – |

## 2. Per soort

### Kuifeend (sp092)

| Beeld | Rol | Oordeel |
| --- | --- | --- |
| `sp092-hero-male.webp` (Alexis Lours, CC BY 4.0) | Hoofdfoto (mannetje) | VERIFIED |
| `sp092.webp` (Dr. Raju Kasambe, CC BY-SA 4.0) | Verenkleed mannetje, ook standaardlijstfoto | VERIFIED. De lijstfoto wijkt af van de hoofdfoto |
| `sp092-adult_f.webp` (Hans Hillewaert, CC BY-SA 3.0) | Vrouwtje | VERIFIED |
| `sp092-juv.webp` (SkippingShoe, CC BY 4.0) | Juveniel | Leeftijd PARTIALLY TESTED (bronannotatie) |
| `sp092-juv-review.webp` (Tsyganov Sergey, CC BY-SA 4.0) | Juveniel, jonger stadium | Leeftijd PARTIALLY TESTED (bronannotatie) |
| `sp092-flight.webp` (Imran Shah, CC BY-SA 2.0) | In vlucht (mannetje) | Kwaliteit PARTIALLY TESTED: ingebrand watermerk "IMRAN SHAH (2023)" |

- **Status:** "Standvogel, ook wintergast" mist doortrekker. [Sovon](https://stats.sovon.nl/stats/soort/2030) noemt een trekmaximum van 210.000–270.000 in november.
- **Lengte:** "ca. 40–45 cm" tegenover 40–47 cm bij Vogelbescherming; historische band, geen wijziging zonder tweede biometriebron.
- **Lijkt op:** [Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/kuifeend) noemt Brilduiker en Topper.
  - Topper staat alleen in de algemene kenmerktekst. Beide fotoparen zijn verborgen omdat een Topper-foto ontbreekt, en er is geen Lijkt-op-tekstkaart.
  - Brilduiker ontbreekt.
  - Tafeleend heeft drie fotopanelen in beide richtingen.

### Zilvermeeuw (sp094)

| Beeld | Rol | Oordeel |
| --- | --- | --- |
| `sp094.webp` (Stephan Sprinz, CC BY-SA 4.0) | Hoofdfoto | VERIFIED |
| `sp094-flight.webp` (Andreas Trepte, CC BY-SA 2.5) | In vlucht | VERIFIED; het verzoek om hergebruik te melden blijft vastgelegd voor de releasebeoordeling |

- **Status:** doortrekker ontbreekt (130.000–290.000, september–november).
- **Trend:** volgens Vogelbescherming is de broedpopulatie sinds de jaren negentig bijna gehalveerd. De verspreidingstekst noemt dat niet.
- **Juveniel:** geen juveniel- of eerste-winterfoto. Het tertials-verschil met de Kleine Mantelmeeuw staat wel op deze kaart, in het kennisprofiel.
- **Geelpootmeeuw:** de pootkleur is als kritisch kenmerk aanwezig.
- **Geluid:** geen opname.

### Kleine Mantelmeeuw (sp095)

| Beeld | Rol | Oordeel |
| --- | --- | --- |
| `sp095.webp` (Stephan Sprinz, CC BY 4.0) | Hoofdfoto | VERIFIED |
| `sp095-flight.webp` (Charles J. Sharp, CC BY-SA 4.0) | In vlucht | VERIFIED; poten niet zichtbaar |

- **Status:** "Zomergast, ook standvogel" mist doortrekker. [Sovon](https://stats.sovon.nl/stats/soort/5910) noemt 94.600–260.000 doortrekkers en 530–1.240 overwinteraars.
- **Maten:** spanwijdte "ca. 130–140 cm" tegenover 124–127 cm bij [Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/kleine-mantelmeeuw). Dat verschil vraagt een tweede biometriebron; geen wijziging zonder. De bronpagina spreekt zichzelf daarnaast tegen over het aantal broedparen.
- **Eerste winter:** het tertials-verschil met de Zilvermeeuw staat niet op deze kaart, alleen de donkere ondervleugel van het jong.
- **Geluid:** geen opname.

## 3. Eigenaarbesluit R25 (OPEN)

| Optie | Inhoud |
| --- | --- |
| A | Registreren zoals het is; alle gaten blijven open |
| **B (advies)** | Doortrekker bij alle drie via `status_tekst` en `extra_ook`; bestaande primaire en aanvullende status blijven. **Kuifeend:** hoofdfoto (Lours) als standaardlijstfoto, Kasambe blijft als mannetje-kleedfoto; vluchtfoto bijsnijden zodat het watermerk wegvalt (bewerking vermeld); wederzijdse tekstvergelijking Kuifeend ↔ Topper zodat het verschil op beide kaarten staat, na lezen van de Vogelbescherming-pagina Topper. **Meeuwen:** het eerste-winterverschil (tertials, ondervleugel) als wederzijdse tekstvergelijking, zodat het ook op de Kleine Mantelmeeuw-kaart staat; broedtrend Zilvermeeuw in de verspreidingstekst. |
| C | B plus kandidatenonderzoek: een pose-gelijk fotopaar in eerste winter voor Zilvermeeuw en Kleine Mantelmeeuw, opnamen voor beide meeuwen, een tweede biometriebron voor de spanwijdte van de Kleine Mantelmeeuw, en een tekstvergelijking Kuifeend ↔ Brilduiker. Rechten en origineel moeten bereikbaar zijn, anders BLOCKED |

Bij elke optie blijven open: luistercontrole, ANWB en de leeftijdscontrole van de Kuifeend-juvenielen. Release HOLD.
