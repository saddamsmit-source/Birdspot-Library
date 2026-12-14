# Aviandra 1.27.225 · catalogusintegratie sp001–sp022 · kandidaatbewijs

Vervangt het bewijs van 1.27.223 (`CATALOGUS_INTEGRATIE_1.27.223_2026-12-14.md`, alleen sp001–sp021). Versie .223 is ook door #515 gebruikt; die identiteit vervalt.

| | |
|---|---|
| PR / tak | #511 · `claude/aviandra-catalogus-integratie-20261211` · writerclaim Claude |
| Voorganger en terugvalpunt | vaste privébuild 1.27.217 · `639a4777f4c8153a705477d5664b70ae2319a431` · `dpl_9nA5peAkWfwY3xvjnN5f97LxdcFL` · worker `sw.js` met cache-ID `birdspot-app-v1.27.217` (teruggelezen 14-12-2026 10:15 CET) |
| Catalogusbronnen | sp001–sp021: `6dcdc2b6205a2e6d77d5663a73ef496742657276`. sp022: B16-R1 `8212f7775b3aff661cf2841d950647e0ae1ab01a`, onafhankelijk gecontroleerd 14-12-2026; batchacceptatie in #490 `704a9c3` |
| Kandidaat-runtime | 1.27.225 · `33b51951f96ca92c6d7d293b2bb9c0bdd3339da9` · worker `sw.js` met cache-ID `birdspot-app-v1.27.225`. De head met dit document wijzigt alleen documentatie |
| Versie | 1.27.225 is uniek. Bezet: .223 (#511 eerder en #515 `f34dd9a`), .224 (#515), .222 (#515), .217 (#514), .214 (#513), .213 (#509), .212 (#512) |
| Status | **Lokaal getoetste kandidaat. Afgeschermde preview en T5 BLOCKED; T6 NOT TESTED; vaste alias ongewijzigd op 1.27.217. Publieke vrijgave HOLD.** |

## 1. Inhoud

| Laag | Uitkomst |
|---|---|
| Overgenomen sp001–sp021 | Drie-wegveld-delta (basis `9a90191`, app, catalogus `6dcdc2b`). 0 conflicten. Al gelijk waren sp001–sp012 en kennisprofielen sp002–sp009 |
| Overgenomen sp022 | Drie-wegveld-delta (basis `6dcdc2b`, integratie, B16-R1 `8212f77`). Alleen sp022 in soortrecord, Leefwijze en kennisprofiel, plus 11 bronnen. 0 conflicten |
| Gelijkheid | sp001–sp022 gelijk aan `8212f77` in alle lagen:<br>- soortrecord;<br>- Leefwijze;<br>- kennisprofiel en de 130 gebruikte bronnen;<br>- alle 37 vergelijkingsblokken met deze soorten |
| Diff t.o.v. 1.27.217 | Wat er verschilt:<br>- data (`species.js`, `species_life.json`/`speciesLife.js`, `knowledge.json`/`speciesKnowledge.js`, `guideComparisons.js`, `vogellijst-nederland.json`);<br>- `sw.js` (versie);<br>- README;<br>- bewijs.<br>Geen ontwerp, appwerking, media, kaartdata of tests |
| Buiten scope | B01-8, nieuwe vergelijkingsblokken (B16R1-2), betwiste wintertrend (B16R1-1), B17 Bonte Kraai, open claims |

## 2. Veldbewijs (lokaal, kandidaat-tree, 320 en 390 px)

| Controle | Route | Uitkomst |
|---|---|---|
| Soortkaart sp001–sp022 | Soorten → zoeken → lijstrij → soortkaart. Getoetst per tabblad:<br>- Overzicht: kenmerken en zichtbare maten;<br>- Herkenning: elke kleedtekst en de kennissamenvatting;<br>- Leefwijze: nest, voedsel, gedrag en trek;<br>- Waar: verspreiding;<br>- Fotografie: `photoTip` | **PASS** · 22 soorten, 562 controles, 0 paginafouten, geen overloop · `veldbewijs-sp001-sp022.json`, schermen sp013–sp022 per tabblad |
| Vergelijkingen | Elke soort via dezelfde route geopend. "Vergelijk met …" is de eerste suggestie, of de gekozen partner zoals in de soortkiezer. Elke rol is aangeklikt; getoetst zijn de rijlabels, waarden en tips van elk blok, in beide richtingen. 44 richtingen × 2 breedtes | **PASS t.o.v. basis**. Alle nieuwe en gewijzigde teksten zijn zichtbaar, waaronder drie nieuwe uilenparen en de bijgewerkte spechtparen. 96 strings zijn niet zichtbaar, en die ontbreken op 1.27.217 precies hetzelfde: waarden van de derde soort in drievoudige blokken en vaste rollen. 0 nieuwe afwijkingen · `vergelijkingen-kandidaat.json`, `vergelijkingen-basis-1.27.217.json` |
| Zwarte Kraai ↔ Kauw | beide richtingen, 320/390 | **PASS**. Zichtbaar:<br>- "Geheel zwarte kop met een stevige, langere snavel";<br>- "Fors silhouet met een stevige snavel en brede vleugels";<br>- "Compacter silhouet met een relatief korte snavel";<br>- "In tegenlicht zijn de lichte iris en grijze nek van de Kauw moeilijk te zien".<br><br>Eerste suggestie sp022 = Roek (zoals vóór), sp025 = Zwarte Kraai · `sp022-sp025-r*-kauw-*.webp` |

## 3. Tests op de kandidaat

| Laag | Uitkomst |
|---|---|
| Node `tests/*.mjs` | 78/78 PASS |
| Upgrade `test_release_upgrade.py --base 639a477 --preferences --quota-pressure` | **PASS: RU-01..07, RU-09, RU-10/11**.<br>- Upgrade: 1.27.217 → 1.27.225; actieve worker "Version 1.27.225".<br>- Gegevens: 6 gebruikerssleutels byte-gelijk, foto-blob onveranderd.<br>- Offline herstart PASS.<br>- Vol quotum: herstel en terugval onder hetzelfde quotum met behoud van gegevens |
| Back-up en herstel | BR-01..07 PASS (synthetische foto en audio, export en schoon herstel); `test_profile_backup` PASS; CROSS-01..08 PASS (gesimuleerd tweede toestel) |
| Offline | PILOT-04 PASS; offline retired media PASS |
| Soorten, filters en vergelijkingen | 11 browsertests PASS:<br>- `species_data`, `species_detail`, `shared_species_detail`;<br>- `kennisbaseline_browser`, `soortaudit_browser` (101);<br>- `species_catalog_baseline`, `season_filter`, `guide_search_update`;<br>- `lookalike_r11`, `f3_rev2_r01`, `species_redesign` |
| GitHub CI op `33b5195` | 74/74. `species-data` is één keer herhaald: `test_species_redesign.py` r. 496 week 1 px af in de groepsbalk, het bekende hover-effect dat #515 al op 1.27.217 beschrijft. Herhaling PASS, lokaal PASS |

## 4. Afgeschermde preview, T5, slot, T6

| Gate | Status | Bewijs en exacte stap |
|---|---|---|
| Afgeschermde preview | **BLOCKED** | `vercel.json` heeft `git.deploymentEnabled: false`, dus elke preview is een handmatige deployment. Het aanmaken voor `33b5195` in project `prj_KHlxC3u77nilY7Eq1rNdDJMcXM62` is in deze sessie twee keer tegengehouden door de veiligheidscontrole van de sessie. Dat gebeurde op 14-12-2026, en eerder op 11-12 voor `eba5fb5` |
| T5 (aangemeld, geïsoleerd profiel op de proeforigin) | **BLOCKED** | Wat ontbreekt:<br>- de afgeschermde origin is vanuit deze sessie niet bereikbaar (netwerk);<br>- de enige verbonden browser is de persoonlijke Chrome van de eigenaar (Windows), geen geïsoleerd proefprofiel;<br>- #515 meldt dat het bestaande proefprofiel een medium mist en dat Chrome geen omkeerbare quotumbediening biedt |
| Uitrolslot | niet geclaimd | De volgorde in #512 geeft #511 voorrang. Reservering pas na T5 PASS |
| T6 vast adres | **NOT TESTED** | Vaste alias **niet** gewijzigd: 1.27.217 · `dpl_9nA5peAkWfwY3xvjnN5f97LxdcFL` |
| Fysieke Samsung/PWA | **NOT TESTED** | — |

Eén veilige eerstvolgende actie: de eigenaar keurt de afgeschermde preview van `33b5195` goed, of laat de bevoegde uitroluitvoerder van #512 die maken. De uitroluitvoerder doet daarna T5 met een volledig, geïsoleerd proefprofiel, dat wil zeggen met foto, audio en een omkeerbare quotumbediening.
