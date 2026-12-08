# Aviandra 1.27.193 · Gidsfoto’s bekijken en vergelijken

UX02/D003 en UX05/D008 delen één kandidaat op de werktak `codex/aviandra-gidsfotos-20261208`. De [concept-PR #501](https://github.com/saddamsmit-source/Birdspot-Library/pull/501) legt de writerclaim, eindcommit, GitHub Actions en de afgeschermde preview vast.

| Gegeven | Waarde |
|---|---|
| Vrijgegeven bouwbasis | [PR #500](https://github.com/saddamsmit-source/Birdspot-Library/pull/500), Aviandra 1.27.192, `2023bd7fe85fd3a909c70354d80992970b0747d0` |
| Direct herstelpunt | Afgeschermde [preview 1.27.192](https://birdspot-f2-24-private-preview-ksatp6jfk-smittoe.vercel.app/), `dpl_3Ug5FbKr2pJ8H82YpYfVDSz1xJpz` |
| Eerder herstelpunt | [PR #498](https://github.com/saddamsmit-source/Birdspot-Library/pull/498), Aviandra 1.27.190, `f36f8b6472ec8645f5bd6da25d29f2963b837329`, `dpl_Di3aUjgWh99ukEFKczdjmj7fxVz5` |
| Bronnen | APP-System-Index 3.17, Projectinstructies 2.16, App Development Handbook 2.20, Aviandra Veldhandboek 0.11, repo-README en kwaliteitsnorm 1.11 op de bouwbasis |
| Vrijgave | Afgeschermde preview. Vast testadres en publieke vrijgave op HOLD. |

## Ontwerp en gegevens

De beeldreferenties zijn de soortkaart uit het bewijs bij 1.27.190, de rechterhelft van Bosrandmerel geselecteerd in rechter filmstrip, de twee fotovakken in Aviandra merelgalerij met vergelijkingspaneel en het akkoordbeeld Twee vogelsoorten vergelijken in Aviandra.

De viewer gebruikt de bestaande zoom, rotatie en fotocredits. Bij terugkeer uit de vergelijking krijgt de viewer zijn kijkpositie en focus terug. Bij sluiten van de viewer krijgt de oorspronkelijke bediening op de soortkaart de focus terug. De vaste soortvergelijkingen en de persoonlijke foto’s houden hun bestaande bediening.

De gids koppelt elke opname aan haar bestaande fotobestand. Geslacht, leeftijd, vlucht, kleed, houding, kijkhoek en habitat kunnen bij hetzelfde beeld beschikbaar zijn. De strip telt iedere opname eenmaal. De gedeelde categorieën gebruiken bestaande soort- en rolbevestiging. Een voorwaardelijk beoordeelde vluchtfoto blijft zichtbaar in de galerij en telt voor de gedeelde vluchtvergelijking pas mee als die beoordeling is afgerond. Een soort zonder foto blijft op naam selecteerbaar.

De kandidaat gebruikt 482 afgeleide WebP-miniaturen van maximaal 144×112 pixels. De oorspronkelijke gidsfoto’s, credits en gebruiksrechten zijn behouden. `node tools/fotokwaliteit/build_guide_thumbnails.mjs` werkt de miniaturen bij vanuit de gidsbestanden met de bestaande Sharp-dependency. Gidsfoto’s zonder afgeleide miniatuur gebruiken hun beschikbare gidsbestand. Vijf of acht unieke opnamen per soort en optioneel een extra vluchtfoto blijven redactionele doelen.

| Praktijkgeval | Beschikbare beelden |
|---|---|
| Merel en Beflijster | Merel heeft zes gidsopnamen. Beflijster heeft geen gidsfoto. Geen gedeelde categorie. |
| Merel en Koolmees | Mannetje, vrouwtje en juveniel. De beschikbare vluchtfoto van de Merel is voorwaardelijk beoordeeld. |
| Koolmees en Huismus | Bevestigde fotoparen voor mannetje, vrouwtje, juveniel en in vlucht. |
| Fitis en Buizerd | Fitis heeft één opname. Buizerd heeft verschillende kleden, waaronder een vastgelegd donker kleed. |
| Bruine Kiekendief | Eén opname van een vliegend vrouwtje kan bij Vrouwtje en In vlucht worden gevonden. |

## Toetsroutes en vrijgave

`tests/test_guide_photo_comparison.py` opent de werkelijke soortkaart en controleert exacte foto-ID’s, teller, focus, scrollpositie, veeg, zoom, rotatie en credits. De proef wisselt beide vakken van Deze soort onafhankelijk en doorloopt soortkeuze, de vier gezamenlijke categorieën en ontbrekende foto’s in Twee soorten. De browserproef gebruikt 320×568, 360×780, 390×844 en 430×932 in Donker, Medium en Licht, met NL, EN en DE. De regressieproeven omvatten onder meer bestaande vergelijkingen, soorttabs, Home, centrale plus, privémedia, offline, upgrade en ZIP-herstel.

Het bewijs onderscheidt geautomatiseerde browserproeven, verificatie van de afgeschermde preview, fysieke Samsung Chrome, geïnstalleerde PWA en TalkBack. De laatste drie krijgen pas PASS met toestelbewijs. Hergebruikte learnings zijn L-025, L-027, L-068, L-076 en L-078. Hergebruikte mogelijkheden zijn CAP-BIRD-015, CAP-BIRD-012 en CAP-BIRD-040. Kosten en quota van de bestaande platformen zijn UNKNOWN.
