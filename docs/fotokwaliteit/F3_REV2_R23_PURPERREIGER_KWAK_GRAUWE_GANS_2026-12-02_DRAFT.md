# F3-REV2-R23 · Purperreiger, Kwak, Grauwe Gans · 2 december 2026 · DRAFT

Beoordeelde commit `e72bb0f` (1.27.122, na uitvoering van R22-B), branch `claude/aviandra-mezen-r18-r19-20261202`, PR #443. Beoordelaar: Claude (Opus 5.5, Claude Code web), eigen beoordeling; onafhankelijke QA open.

**PARTIALLY TESTED.** Teller na R23: **69/140** hercontroleerd, 63 besluiten, 6 open (R17 en R23), 0 volledige F3-PASS. Release HOLD.

## Uitgevoerd eigenaarbesluit B · 1.27.123

- Purperreiger toont maart–september. De hoofdfoto is een uitsnede van 1000 × 820 px uit dezelfde WebP. De volledige vogel is zichtbaar. Maker Bernard Gagnon en licentie CC BY-SA 4.0 staan met vermelding van de uitsnede bij de foto. [Bronfoto](https://commons.wikimedia.org/wiki/File:Purple_heron_in_Zimbabwe.jpg)
- Bij Kwak vermeldt de statustegel dat enkele tientallen overwinteren en is de soort ook vindbaar onder Wintergast. Een gelige snavel staat bij het jeugdkleed. Kwak (jong) en Roerdomp vergelijken werkt in beide richtingen. [Kwak bij Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/kwak)
- Grauwe Gans staat ook onder Doortrekker. De tekstvergelijking met Kleine Rietgans gebruikt snavelvorm, snaveltekening, bouw en kopcontrast. [Kleine Rietgans bij Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/kleine-rietgans)

Stand na uitvoering: **69/140**, 66 besluiten, 3 open (R17), 0 volledige F3-PASS. Release HOLD. [Eigenaarsbesluit](https://github.com/saddamsmit-source/Birdspot-Library/pull/443#issuecomment-7358462884)

De uitsnede is als eigen beeld met SHA-1 opgenomen in de beeldinventaris en actief beoordeeld in soortaudit M8. Daar is de eerdere hoofdfoto met haar oorspronkelijke beoordeling bewaard. Vluchtcontrole en soortaudit slagen lokaal op de gecorrigeerde registratie.

## 1. Bewijs bij de oorspronkelijke beoordeling

| Laag | Status | Zelf gecontroleerd op deze SHA | Uit het archief |
| --- | --- | --- | --- |
| Vogelbescherming | VERIFIED | Drie soortpagina's gelezen 2-12-2026 | – |
| Sovon | VERIFIED | stats.sovon.nl 1240, 1040 en 1610 gelezen 2-12-2026 | – |
| ANWB | NOT TESTED | Geen passage gelezen | – |
| Foto-identiteit en rol | VERIFIED (1 × kwaliteit PARTIALLY) | 9 beelden visueel beoordeeld; 9 blobs gelijk aan de eerste-ronderegistratie | – |
| Foto-rechten | PARTIALLY TESTED | Credits in de app gelezen op 390 px | origcheck-r23 (Purperreiger) en origcheck-r24 (Kwak, Grauwe Gans): 8 × zelfde opname, Kwak-vlucht als uitsnede (r=0,96). Bronoriginelen niet opnieuw geopend: Commons is vanuit deze sessie niet bereikbaar |
| Audio technisch | VERIFIED | 6 bestanden: ffmpeg decodeert elk bestand volledig zonder fouten; Chromium speelt ze af op 320, 360 en 390 px; SHA-256 vastgelegd | – |
| Audio rechten | PARTIALLY TESTED | – | Controle van bronlabel en licentie uit de eerste ronde |
| Luistercontrole | NOT TESTED | Geen onafhankelijke auditieve determinatie | – |
| Browser | VERIFIED (lokaal) | `tests/test_f3_rev2_r23_browser.py`: echte kaarten, fotopaar Kwak/Purperreiger in beide richtingen, tekstvergelijkingen Purperreiger ↔ Roerdomp en Grauwe Gans ↔ Kolgans in beide richtingen, zoom en terug | – |
| CI | zie checkpoint in #443 | – | – |
| Preview, toestel, productie | NOT TESTED | – | – |

## 2. Per soort

### Purperreiger (sp084)

| Beeld | Rol | Oordeel |
| --- | --- | --- |
| `showcase/sp084.webp` (Bernard Gagnon, CC BY-SA 4.0) | Hoofdfoto | Identiteit VERIFIED. Kwaliteit PARTIALLY TESTED: de vogel beslaat een klein deel van het beeld tussen vegetatie |
| `sp084-juv-europa.webp` (Luiz Lapa, CC BY 2.0) | Juveniel | VERIFIED; leeftijd volgt bron en kleed |
| `sp084-flight.webp` (Alexis Lours, CC BY 4.0) | In vlucht | VERIFIED |

- [Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/purperreiger): schaarse broedvogel, 1.400–1.475 paren (2025), terugkeer maart–mei, vertrek augustus–september, sinds 2017 niet meer op de Rode Lijst. Status Zomergast en frequentie Schaars kloppen.
- De app toont maanden "apr–sep"; terugkeer begint volgens de bron al in maart.
- Lijkt op: Blauwe Reiger (3 fototabs) en Roerdomp (tekst) staan er in beide richtingen. Kwak (jong) heeft een fotopaar. Volledig ten opzichte van Vogelbescherming.

### Kwak (sp085)

| Beeld | Rol | Oordeel |
| --- | --- | --- |
| `showcase/sp085.webp` (Mike & Chris, CC BY-SA 2.0) | Hoofdfoto | VERIFIED |
| `sp085-juv.webp` (Matteo Sorrentino, CC BY-SA 3.0) | Juveniel | VERIFIED |
| `sp085-flight.webp` (Charles J. Sharp, CC BY-SA 4.0) | In vlucht | VERIFIED |

- [Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/kwak) en [Sovon](https://stats.sovon.nl/stats/soort/1040): 60–65 paren (2025), Rode Lijst ernstig bedreigd. De soort is gedeeltelijk trekkend, met 30–50 overwinteraars. De app toont alleen "Zomergast".
- De jeugdtekst noemt de gele snavel niet, terwijl de bron die als kenmerk van het jong geeft.
- Lijkt op: Vogelbescherming noemt Roerdomp en Ralreiger. Beide ontbreken. In de app staan wel Blauwe Reiger en Purperreiger.

### Grauwe Gans (sp086)

| Beeld | Rol | Oordeel |
| --- | --- | --- |
| `sp086.webp` (David Iliff, CC BY-SA 3.0) | Hoofdfoto | VERIFIED; parkvogel in Londen, geen claim over wilde herkomst |
| `sp086-flight.webp` (Charles J. Sharp, CC BY-SA 4.0) | In vlucht | VERIFIED; lichte voorvleugel zichtbaar |
| `sp086-juv.webp` (Tuxyso, CC BY-SA 3.0) | Overige · Donsjong | VERIFIED |

- [Sovon](https://stats.sovon.nl/stats/soort/1610) noemt een trekmaximum van 550.000–660.000 in november. Het statuslabel "Standvogel, ook wintergast" mist doortrekker.
- Lijkt op: [Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/grauwe-gans) noemt Taiga- en Toendrarietgans, Dwerggans, Kleine Rietgans en Kolgans. Alleen Kolgans staat erin.
- Er is geen foto van een ouder jong, alleen een donsjong.

## 3. Oorspronkelijke keuzeopties voor R23

| Optie | Inhoud |
| --- | --- |
| A | Registreren zoals het is; alle gaten blijven open |
| **B (advies)** | **Purperreiger:** hoofdfoto bijsnijden rond de vogel (lokale afgeleide; bewerking vermeld, CC BY-SA); maanden "mrt–sep". **Kwak:** statustekst "Zomergast, enkele tientallen overwinteren" en `extra_ook` Wintergast; jeugdtekst aanvullen met "gele snavel"; wederzijdse tekstvergelijking Kwak (jong) ↔ Roerdomp. **Grauwe Gans:** status "Standvogel, ook doortrekker en wintergast" via `status_tekst` en `extra_ook`; wederzijdse tekstvergelijking met Kleine Rietgans (snavel, poten, voorvleugel), na het lezen van de soortpagina van Vogelbescherming. |
| C | B plus kandidatenonderzoek: een Europese rustfoto van een volwassen Purperreiger als nieuwe hoofdfoto, een foto van een ouder jong van de Grauwe Gans, en tekstvergelijkingen met Toendrarietgans en Ralreiger. Rechten en origineel moeten deze sessie bereikbaar zijn, anders BLOCKED. |

Bij elke optie blijven open: onafhankelijke luistercontrole voor zes opnamen en ANWB. Release HOLD.
