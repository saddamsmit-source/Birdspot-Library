# Aviandra · Eén Soortenbasis voor alle vogels

**Status** 1.27.158 · kandidaat voor de gedeelde Soortenbasis. Bewijs en vrijgave horen bij de exacte SHA in [PR #471](https://github.com/saddamsmit-source/Birdspot-Library/pull/471).

1.27.156 op `45be2d8b7d2cb6e9f37aec4c5f5695a7ad038623` in PR #470 is het geteste ontwerp- en herstelcheckpoint. De eigenaar heeft die versie op Samsung goedgekeurd. De bredere catalogus krijgt een eigen testuitslag.

## Werkbasis en herstel

| PR | Inhoud | Opgenomen commit |
| --- | --- | --- |
| #466 | Herstel bij de eerste serviceworker-overname | `72cab4e1600e480f5899fc010ca5801029923c21` |
| #467 | Gedeelde soortkaart, vergelijking en Maandkaart | `1b1cec74123c07d485f14120c545b5a7545e74a3` |
| #468 | Foto-gekoppelde uitleg en compact Verenkleed en vlucht | `e44d6b494300c12fa81e6c6b1ec2ca0aa8dae656` |
| #469 | Gedeelde appkleuren | `289b044d9649fe78412b688ebd995c036f7ba799` |
| #470 | Goedgekeurde fotostrook, vergelijkingsmodi en fotopunten | `45be2d8b7d2cb6e9f37aec4c5f5695a7ad038623` |

De GitHub-vergelijking bevestigt dat de vier eerdere commits voorouders zijn van #470. Het vaste afgeschermde adres serveert 1.27.145 op `dpl_7MW8rgK2rg9ZjwiUZ1BzuqVVdHpn`. Het goedgekeurde ontwerpcheckpoint 1.27.156 is beschikbaar als afgeschermde preview op `dpl_9XtwEU7Tr1F61hUK4he6VgvhBojs`.

## Gedeelde route

- De gouden vergelijkingskaart staat voor alle soorten op dezelfde plek. Bestaande gecontroleerde suggesties blijven vooringevuld. Met **Vergelijk met…** open je de bestaande soortkiezer, met de eerste soort al vastgezet.
- De vergelijking gebruikt gedeelde bediening en de bestaande bronmedia. Bij een vrije keuze kunnen twee portretten naast elkaar staan. Beeldrollen blijven gebonden aan de gedocumenteerde foto. Bij ontbreken toont de app de melding in het betreffende fotovak. **Snel verschil** gebruikt gecontroleerde vergelijkingsgegevens.
- Alleen de geregistreerde beelden van Matkop, Glanskop, Goudhaantje en Vuurgoudhaan hebben bestaande fotopunten. De markeringscomponent, beeldcredits en fotozoom gaan mee zodra bronbeeld en aanzicht overeenkomen.
- De lade voor 3D gebruikt de bestaande vrijgegeven varianten uit het modelregister. Beide modellen moeten dezelfde houding hebben. Ook de vluchtmodellen van Buizerd en Ruigpootbuizerd en de bestaande broedkleedmodellen van de twee reigers gebruiken nu de gedeelde vergelijking. Het huidige model bepaalt kleed en pose. De schaalweergave is voor vormvergelijking. Er zijn nul Artlist-credits besteed.
- Soortgegevens, foto's, audio, modellen en het F3/REV2-register behouden hun bestaande inhoud en status. Vrijgegeven eigen 4K-foto's komen via de bestaande galerijregistratie beschikbaar.

## Controle en baseline

`tests/test_species_catalog_baseline.py` opent iedere soort via de gewone app-route, controleert de vier tabbladen, juiste namen en gidsmedia en opent het voorgestelde paar of de vrije soortkiezer. Kandidaat 1.27.158 voorkomt dat bij snel heropenen nog twee kiezers in de pagina staan. De bestaande scherm-, fotopunt-, update- en opslagproeven gebruiken dezelfde kandidaat. De ZIP-regressie wacht op de normale intro en gebruikt de gedeelde Chromium-offlinehelper om de twee eerder vastgestelde testraces af te vangen.

Fysieke Samsung/PWA, onafhankelijke gebruikersproef en het akkoord voor deze exacte kandidaat krijgen hun eigen uitslag in het opleverbewijs. Leg de definitieve Soortenbasis pas vast na de toepasselijke controles en akkoord van de eigenaar.
