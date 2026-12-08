# Aviandra 1.27.191 · Vogel vinden en Bijzondere gasten

De writerclaim, eindcommit, Vercel-deployment en actuele CI staan in [concept-PR #499](https://github.com/saddamsmit-source/Birdspot-Library/pull/499). De op 8 december 2026 geautoriseerde scope is een afgeschermde preview. Vast appadres en publieke vrijgave **HOLD**.

| Referentie | Waarde |
|---|---|
| Bouwbasis en direct codeherstelpunt | #498 · 1.27.190 · `f36f8b6472ec8645f5bd6da25d29f2963b837329` · `dpl_Di3aUjgWh99ukEFKczdjmj7fxVz5` · CI 64/64 |
| Integratiebasis | #494 · 1.27.189 · `4a09b20e5d5b237445f9e0c22f851abceaba3489` · CI 62/64, opgevolgd in #498 |
| Uitgeleverde goudlogo-referentie | #497 · 1.27.189 · `a3b80e0f24dd4cc6971147cfe4ef83815d8176e4` · `dpl_6YdYRusM5WuWqxW1bMipLvDBHcKU` |
| Startcheckpoint en schrijver | `4d866a0a2406ab3efac605de8506981922e3dc81` · ChatGPT Work · `codex/aviandra-vogelvinden-bijzondere-gasten-20261208` |

## Akkoordbeelden

| Onderdeel | Bestand | SHA-256 |
|---|---|---|
| Staart | `38670.png` | `1060d48ad31dfd68d8e4c91abc3d7b015abe37bbce54f1c8e4081bf622ed2553` |
| Gedrag | `38671.png` | `7ed6d367c45d24f830140b661929824db7b7245b882e67f943581e1c088d2062` |
| Formaat en kleur | `38672.png` | `b1095bacc53fa33f726542d2249f54fd1f5d88560ea3cb61db585154fa333b2b` |
| Habitat | `38673.png` | `14dcf05125328b9151e3fac7d2470b6736842b98449fcf3b830e0b17fbb21ce5` |
| Poten en snavelvorm | `Vogel vinden met poot- en snavelkeuze.png` | `e1df36f316ea1901c93b23561d96db8882842c45673d384b2f38094fbafc1557` |

De goedgekeurde tekeningen zijn als afzonderlijke WebP-bestanden gebundeld. Een transparante uitsnede houdt de contouren zichtbaar in alle drie weergaven. De kleurstalen, teksten en statusvinkjes zijn zelfstandige appbediening. De resultaatknop gebruikt de vaste ruimte boven de ondernavigatie.

## Nederlandse gegevens

De tellingen komen uit de officiële Nederlandse soortenlijst. De bronlijst begint in 1800 en vermeldt aanvaarde CDNA-gevallen en het stopjaar voor voormalige beoordeelsoorten. De app toont de peildatum 8 december 2026, de betreffende periode en een bronverwijzing. Een geval kan meerdere waarnemingen of vogels bevatten. [CDNA/CSNA](https://www.dutchavifauna.nl/list)

De preview gebruikt **1–3 aanvaarde soortgevallen** voor Extreem zeldzaam en **4 of meer** voor Schaarse bezoekers. Dit is een indeling voor de app op basis van de gepubliceerde aantallen. De tien geactualiseerde soorttotalen omvatten Humes Braamsluiper en Balkanbaardgrasmus, waarvoor de bron ook afzonderlijke ondersoortregels toont. De 26 geregistreerde stopjaren blijven zichtbaar bij de betreffende soorten.

Het archief bevat twee taxa met één gedateerd aanvaard negentiende-eeuws geval. Dat zijn Kraagtrap (`sp376`, 10 december 1850) en Bandijsvogel (`sp479`, 17 december 1899). Reuzenalk (`sp428`) en Citroensijs (`sp574`) blijven in de zoekindex. Voor die twee is binnen de gebruikte Nederlandse bronperiode geen aanvaard geval geverifieerd. Zie [catalogusspoor #490](https://github.com/saddamsmit-source/Birdspot-Library/pull/490), de CDNA-records [Kraagtrap](https://www.dutchavifauna.nl/record/2494) en [Bandijsvogel](https://www.dutchavifauna.nl/record/8454).

## Toetsen

| Onderdeel | Verwacht | Controle |
|---|---|---|
| Formaat, Poten, Snavelvorm | Volledige illustraties, stabiele baseline, schaalwaarden en herkenbare snavelvormen | Browserbeelden, natuurlijke beeldafmetingen, grenzen en aanraakdoelen |
| Kleur verenkleed | Twee rijen in bronvolgorde, duidelijke stalen, rand en vinkje, derde keuze geweigerd | Geometrie, contrast, statusbericht, bestaande kleedmatchtests |
| Habitat, Staart, Gedrag | Eigen beelden en herkenbare motieven, twee keuzes waar van toepassing | Vier mobiele breedtes, toetsenbord, labels, beelddecode en weergaven |
| Determinatie | 0–4 unieke uitkomsten, wissen, negatieve combinaties en keuzeherstel | Openen, kiezen, soortkaart en terug, bestaande Node-tests |
| Bijzondere gasten | Zelfde groeps-ID en inhoud via drie ingangen, geordende tegels en archief | Browserproef met zoekalias, sectiegrenzen, groepsteller, bron en terugfocus |
| Goudlogo en bestaande paden | Header en installatie-assets uit de referentie, normale gids, soortnamen en centrale plus | Bytevergelijking, browserregressies en GitHub-controles |
| Offline, upgrade en ZIP | 35 beelden decoderen offline. Waarnemingen, media en lokale voorkeuren blijven behouden. | Nieuwe start offline, geïsoleerde profielupgrade en ZIP-export, import en veiligheidsherstel |
| Samsung Chrome, geïnstalleerde PWA, TalkBack | Fysieke toestelproef per route | NIET GETEST |

L-025 en L-027 zijn toegepast via gelijkwaardige browserbeelden en de versiebron van de serviceworker. De eerste visuele controle op 320 px vond woordafbrekingen bij Kegelvormig en Geregistreerd. Beide labels kregen meer bruikbare ruimte. L-078 is toegepast met de vrijgegeven #498-head en een eigen writerclaim voor #499. De bestaande hosting en GitHub-controles worden gebruikt. Werkelijke platformkosten zijn UNKNOWN.

De zoekalias Dwaalgasten staat achter de bestaande snelkeuzes. In de eerste CI-run duwde de nieuwe ingang Vogelfotografie uit het beginscherm van Zoeken. Het herstel wordt getoetst met zowel de bestaande snelkeuze als het opzoeken en openen van Bijzondere gasten.
