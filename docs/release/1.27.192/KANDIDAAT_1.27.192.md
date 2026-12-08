# Aviandra 1.27.192 · Vogel vinden en taalcorrecties

De eigenaar heeft op 8 december 2026 één afgeschermde preview gevraagd. Het vaste appadres en de publieke vrijgave staan op **HOLD**. De [concept-PR #500](https://github.com/saddamsmit-source/Birdspot-Library/pull/500) bevat de actuele writerclaim, basis-SHA, kandidaat-SHA, controles en previewstatus.

## Bouwbasis en ontwerp

| Gegeven | Waarde |
|---|---|
| Opvolgbasis | [PR #499](https://github.com/saddamsmit-source/Birdspot-Library/pull/499), 1.27.191, bc15212379081598649a69fe6066aec8f2100342 |
| Herstelpunt 1.27.191 | Afgeschermde deployment dpl_GVQkt9NnWkFimad1vYrueADxLTgZ |
| Eerder vrijgegeven herstelpunt | [PR #498](https://github.com/saddamsmit-source/Birdspot-Library/pull/498), 1.27.190, f36f8b6472ec8645f5bd6da25d29f2963b837329, dpl_Di3aUjgWh99ukEFKczdjmj7fxVz5 |
| Akkoordbeeld | 38688.png, SHA-256 13629679a1817e759c92e40a5a8df523cfc42f19445f55a2c5b0f8ac3f81b3ff, 8 december 2026 |

De vijf stappen gebruiken de 35 bestaande illustraties, de tien kleurstalen en dezelfde soortkenmerken. Per stap kan de gebruiker kenmerken kiezen of doorgaan. De stapkop krijgt focus bij openen. De resultaten gebruiken de bestaande rangschikking. Kenmerken aanpassen opent de laatst geopende stap met de actuele keuzes.

## Taal

De Nederlandse bron, de soort-ID’s en de huidige Engelse en Duitse teksten zijn vergeleken aan de hand van Taalinventaris.tsv uit het bewijs bij 1.27.190. Per taal zijn 9.736 gidsvindplaatsen gescreend op terugkerende foutpatronen in herkenning, kleden, leefwijze, verspreiding en vergelijkingen. Het taalrapport legt per vindplaats vast of de passage inhoudelijk is beoordeeld, een vakterm is aangepast of volledige betekeniscontrole nog openstaat.

De kerncontroles zijn Slobeend (sp090, grondeleend en kleden), Slechtvalk (sp009, kleed van een volwassen vogel met onbevestigd geslacht) en Gele Kwikstaart (sp069, vrouwtje en de drie genoemde kwikstaarten). De taalcontrole van sp493 volgt [catalogusspoor #490](https://github.com/saddamsmit-source/Birdspot-Library/pull/490).

## Bewijs en grenzen

| Controle | Verwacht bewijs |
|---|---|
| Begeleide route | `tests/test_aviandra_review.py` toetst één geopende stap, Volgende en overslaan, Terug, toetsenbord en focus, aanpasbare keuzes, lege selectie en nul resultaten. |
| Behoud determinatie | `tests/test_identification_traits.mjs` en `tests/test_aviandra_vervolg.py` toetsen matchregels, dekking van alle 45 keuzetegels, limieten, rangschikking, foto’s en terugkeer uit de soortkaart. |
| Mobiele weergave en taal | `tests/test_aviandra_vervolg.py` toetst 320×568, 360, 390, 430 en desktop in drie thema’s en talen. Specifieke taalproeven openen zes werkelijke soortkaarten. |
| Bijzondere gasten en centrale plus | Bestaande browserproeven toetsen de drie routes naar de groep, Ringsnaveleend en de centrale plus met focusterugkeer. |
| Appversie en gegevensbehoud | De upgrade gebruikt dezelfde testorigin en test versie, offline herstart, ZIP-export en -herstel, waarnemingen, media en voorkeuren met fictieve gegevens. |
| Fysiek toestel | Samsung Chrome, geïnstalleerde PWA en TalkBack vereisen toestelbewijs. |

De toegangscontrole van Vercel blijft actief. Het bewijs wordt op de exacte kandidaat en per testlaag vastgelegd. Bronbestanden, soorten, herkenningslogica, waarnemingenopslag, gidsmedia en logo worden hergebruikt. Een code-rollback gebruikt het eerder getoetste previewartefact en behoudt de opslaglaag. Kosten en quota van de bestaande platformen zijn UNKNOWN.
