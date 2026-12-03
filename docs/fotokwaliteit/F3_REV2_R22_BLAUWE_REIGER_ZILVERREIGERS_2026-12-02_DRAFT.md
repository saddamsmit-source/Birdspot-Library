# F3-REV2-R22 · Blauwe Reiger, Kleine Zilverreiger en Grote Zilverreiger

2 december 2026 · PR #443 · beoordeelde commit `e3fb0691b6993e7e44be639adac53cc1b55eb334` · appversie 1.27.120 · ChatGPT Work / Codex.

**PARTIALLY TESTED.** Na R22 zijn 66/140 soorten hercontroleerd. 60 besluiten zijn vastgelegd, zes staan open (R17 en R22) en nul soorten hebben een volledige F3-PASS. Release HOLD.

## Bevindingen en voorstel

| Soort | Bevinding | Voorstel B |
| --- | --- | --- |
| Blauwe Reiger (sp081) | De app toont Standvogel en Wintergast. Sovon noemt een geschat trekmaximum van 29.400–37.500 in september. | Ook vindbaar maken onder Doortrekker. |
| Kleine Zilverreiger (sp082) | Sovon noemt 600–830 doortrekkers in september. De soortenlijst gebruikt het vluchtbeeld, de soortkaart het rustportret van Sharp. In het rustportret zijn de fijne donkere snavel en de poten beter te bestuderen. De juvenielenfoto heeft een bronannotatie. Leeftijd tegenover winterkleed blijft visueel onzeker. | Ook vindbaar maken onder Doortrekker. Het gecrediteerde Sharp-rustportret als standaardlijstfoto gebruiken en het vluchtbeeld in zijn huidige rol bewaren. |
| Grote Zilverreiger (sp083) | Sovon noemt 9.600–18.600 doortrekkers in oktober. Lepelaar ontbreekt bij Lijkt op. Het Californische nestbeeld is uit de kaart en een Europese juvenielenfoto ontbreekt. | Ook vindbaar maken onder Doortrekker. Wederzijdse tekstvergelijking met Lepelaar toevoegen op snavelvorm en halshouding in vlucht. |

Optie A registreert de bevindingen. Optie B voert de tabel uit met bestaande appmechanismen. Optie C voegt aan B een bron- en rechtenonderzoek toe naar een Europese juvenielenfoto voor Grote Zilverreiger en een Kleine Zilverreiger met verdedigbare bronannotatie én zichtbare leeftijdskenmerken. Eigenaarbesluit open.

## Bronnen en foto’s

- De Blauwe Reiger heeft volgens RSPB een spanwijdte van 175–195 cm, in lijn met de app. Vogelbescherming noemt 110–145 cm. De lokale vluchtfoto toont een relatief gestrekte hals. [Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/blauwe-reiger) · [Sovon 1220](https://stats.sovon.nl/stats/soort/1220) · [RSPB](https://www.rspb.org.uk/birds-and-wildlife/grey-heron?i=0)
- Bij de Kleine Zilverreiger zijn het geringere formaat, de korte hals en de gele tenen bruikbare kenmerken. Snavelkleur kan variëren. De broedkleedfoto toont twee lange kopveren. Het winterbeeld is in december opgenomen. [Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/kleine-zilverreiger) · [Sovon 1190](https://stats.sovon.nl/stats/soort/1190)
- De Grote Zilverreiger heeft meestal een gele dolksnavel buiten het broedkleed en trekt zijn hals doorgaans in tijdens vlucht. Bij de Lepelaar valt de aan de punt verbrede snavel op en blijft de hals in vlucht gestrekt. [Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/grote-zilverreiger) · [Sovon 1210](https://stats.sovon.nl/stats/soort/1210) · [Lepelaar bij Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/lepelaar)
- Elf actieve foto’s visueel herbeoordeeld en per bestand op SHA-256 gelijk aan de eerste-rondecontrole. Maker, licentie, bronverwijzing en eerdere vergelijking per foto staan in het register. Bronoriginelen en licentieversies opnieuw vaststellen blijft open bij hergebruik van [origcheck-r22](../media-intake/2026-11-20/origcheck-r22/visual-review.json) en [origcheck-r23](../media-intake/2026-11-20/origcheck-r23/visual-review.json).

## Bewijs per laag

| Laag | Uitkomst |
| --- | --- |
| Vogelbescherming en Sovon | VERIFIED voor de gelezen soortpassages en trekmaxima. |
| ANWB | NOT TESTED. Geen soortpassages ingezien. |
| Foto’s en credits | Beelden lokaal zichtbaar en bestaande archiefcontrole gekoppeld. De onafhankelijke leeftijdstoets bij de Kleine Zilverreiger en nieuwe originele rechtencontrole staan open. |
| Geluid | Vijf lokale bestanden met bron, maker en licentie. De Commons-records bevestigen de twee Blauwe Reiger-credits. Xeno-canto voor de drie zilverreigeropnamen is BLOCKED. Onafhankelijke luistercontrole blijft open. |
| Browser | Chromium 320/360/390 px. Bestaande vergelijkingen met foto’s, zoom en terugnavigatie geslaagd. Op 390 px zijn lijst- en hoofdfoto’s en de audiomeldingen voor alle drie de soortkaarten gecontroleerd. De Californische juvenielenfoto is afwezig. |
| Preview en toestel | NOT TESTED. |

## Eigenaarbesluit R22 uitgevoerd (2 december 2026, Claude Opus 5.5)

Eigenaar keurde **B** goed (opdracht ca. 20:40 CET, vastgelegd in [writerclaim](https://github.com/saddamsmit-source/Birdspot-Library/pull/443#issuecomment-7356557428)). Uitgevoerd op base `e0ded96`, appversie **1.27.122** (1.27.119 en 1.27.121 zijn bezet door parallelle kandidaten).

| Soort | Uitgevoerd | Blijft open |
| --- | --- | --- |
| Blauwe Reiger | Status "Standvogel, ook doortrekker en wintergast" via `status_tekst` en `extra_ook`; vindbaar onder Standvogel, Doortrekker en Wintergast | luistercontrole, ANWB |
| Kleine Zilverreiger | Zelfde status. Sharp-rustportret (`sp082-portrait.webp`, Charles J. Sharp, CC BY-SA 4.0) is de standaardlijstfoto en heeft dezelfde credits als de hoofdfoto. Vluchtbeeld `sp082.webp` (Hobbyfotowiki, CC0) staat met eigen credits onder In vlucht; een persoonlijke voorkeursfoto gaat in de lijst nog steeds voor | leeftijdscontrole juvenielenfoto, luistercontrole (xeno-canto BLOCKED), ANWB |
| Grote Zilverreiger | Zelfde status. Wederzijdse tekstvergelijking met Lepelaar (sp172): dolksnavel en doorgaans ingetrokken hals in vlucht tegenover een lepelvormige snavel en gestrekte hals ([Vogelbescherming Lepelaar](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/lepelaar), gelezen 2-12-2026) | Europese juvenielenfoto, luistercontrole (xeno-canto BLOCKED), ANWB |

Teller: 66/140, 63 besluiten, 3 open (R17), 0 volledige F3-PASS.

Lokaal getest op deze tree:
- REV2-tests inclusief het nieuwe `test_f3_rev2_r22.mjs`.
- I1–I5 met de drie reigers onder Doortrekker en Wintergast.
- R22-browser op 360 en 390 px.
- R46 offline.
- Serviceworker-upgrade e0ded96 → 1.27.122 (RU-01..07).
- Hertest op 390 px: lijstfoto Kleine Zilverreiger, vluchtfoto met eigen credits, en Lepelaar ↔ Grote Zilverreiger in beide richtingen.
