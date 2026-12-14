# Aviandra 1.27.223 · catalogusintegratie sp001–sp021 · kandidaatbewijs

> **VERVANGEN** door `CATALOGUS_INTEGRATIE_1.27.225_2026-12-14.md` (sp001–sp022, versie 1.27.225). Versie .223 is ook op #515 gebruikt en is geen release-identiteit meer.

| | |
|---|---|
| PR / tak | #511 · `claude/aviandra-catalogus-integratie-20261211` · writerclaim Claude |
| Vaste basis en herstelpunt | #514 · 1.27.217 · `639a4777f4c8153a705477d5664b70ae2319a431` · `dpl_9nA5peAkWfwY3xvjnN5f97LxdcFL` (teruggelezen 14-12-2026) |
| Catalogusbron | #490 · geaccepteerd checkpoint `6dcdc2b6205a2e6d77d5663a73ef496742657276` |
| Kandidaat | 1.27.223 · head met dit document (zie PR) · data gelijk aan `eba5fb5` |
| Status | **Lokaal getoetste kandidaat. Afgeschermde preview, T5 en T6 BLOCKED (zie onder). Vaste adres blijft 1.27.217. Publieke vrijgave HOLD.** |

## 1. Integratiemethode

| Stap | Uitkomst |
|---|---|
| Drie-wegsamenvoeging per veld | basis `9a90191` (merge-base app/catalogus) · app · catalogus `6dcdc2b`. `species.js`, `species_life.json`, `knowledge.json` en `guideComparisons.js` per soort, veld en vergelijking vergeleken: **0 conflicten, 0 afwijkingen** van de verwachte uitkomst |
| Al aanwezig | sp001–sp012 en de kennisprofielen sp002–sp009 waren al gelijk aan de catalogus (eerdere integratie). Niets opnieuw overgenomen |
| Overgenomen | Wat er is overgenomen:<br>- soortrecords sp013–sp021 (kenmerken, maten, kleden, verspreiding, filters, `photoTip`, `guideReview`, frequentie sp020);<br>- Leefwijze sp013–sp021;<br>- kennisprofielen sp016–sp021 en 30 bronnen;<br>- vergelijkingen: 3 nieuwe uilenparen, 7 bijgewerkte spechtparen;<br>- `vogellijst-nederland.json` (statusroute).<br><br>`apply_status.py` daarna: idempotent |
| Gelijkheid | sp001–sp022: soortrecord, Leefwijze, kennisprofiel, gebruikte bronnen en alle 35 vergelijkingen met sp001–sp021 byte-/structuurgelijk aan `6dcdc2b` |
| Basiswissel | Eerste integratie op 1.27.208 (`3a36e2b`, 11-12). Daarna 639a477 (1.27.217) erin samengevoegd (`eba5fb5`), zonder force-push. Datavelden 1.27.208 → 1.27.217 waren ongewijzigd |
| Diff t.o.v. 639a477 | Wat er verschilt:<br>- data;<br>- `sw.js` (APP_VERSION 1.27.223);<br>- README;<br>- dit bewijs.<br>Geen ontwerp, appwerking, media, kaartdata of tests |
| Versie | 1.27.223. Vrij boven alle actieve kandidaten: #515 1.27.222, #514 1.27.217, #513 1.27.214, #509 1.27.213, #512 1.27.212. Gecontroleerd via `sw.js` op alle takken van 11–14-12 |
| Niet opgenomen | sp022: B16-R1 wacht op onafhankelijke controle |

## 2. Veldbewijs per soort (lokaal, kandidaat-tree)

Route: **Soorten → zoeken → lijstrij → soortkaart**, daarna de tabbladen Overzicht, Herkenning, Leefwijze en Waar. Bij soorten met `photoTip`: Herkenning → Vogelfotografie → Camera-instellingen. 320 en 390 px.

Per soort is getoetst of dit letterlijk zichtbaar is:
- `fieldmarks`;
- elke ingevulde kleedtekst (Volwassen, Mannetje, Vrouwtje, Juveniel, Jaarling);
- de kennissamenvatting;
- de zichtbare maten (volgens `guideReview.dimensions`);
- nest, voedsel, gedrag en trek;
- verspreiding;
- de `photoTip`.

| Soorten | Uitkomst |
|---|---|
| sp001–sp012 | **PASS** 320 + 390 · `veldbewijs-sp001-sp012.json` |
| sp013–sp021 | **PASS** 320 + 390 · `veldbewijs-sp013-sp021.json` + schermen per tabblad (`spNNN-{overzicht,herkenning,status,waar}-int-{320,390}.webp`) |
| Totaal | 21 soorten, 534 veldcontroles, 0 fouten, 0 paginafouten, geen horizontale overloop |

Verwachte waarden: `verwachte-velden-sp001-sp021.json` (uit de kandidaatdata). Gewicht van sp016, sp017, sp019 en sp020 is bewust niet zichtbaar (`guideReview.dimensions` zonder gewicht, zoals in de catalogus).

## 3. Tests op de kandidaat (lokaal Chromium)

| Laag | Uitkomst |
|---|---|
| Node `tests/*.mjs` | 78/78 PASS |
| Upgrade `test_release_upgrade.py --base 639a477 --preferences --quota-pressure` | **RU-01..07, RU-09, RU-10/11 PASS** (1.27.217 → 1.27.223 en terugval onder vol quotum; gebruikersgegevens behouden) |
| Back-up en herstel | `test_release_backup_roundtrip` BR-01..07 PASS; `test_profile_backup` PASS; `test_pilot_cross_profile_zip` CROSS-01..08 PASS (gesimuleerd tweede toestel) |
| Offline | `test_pilot_offline_new_sighting` PILOT-04 PASS; `test_offline_retired_media` PASS |
| Soorten, filters en vergelijkingen | Allemaal PASS:<br>- `species_data` (I1–I5), `species_detail` (H2–H4), `shared_species_detail`;<br>- `kennisbaseline_browser` (KBB-01..08), `soortaudit_browser` (101 soorten);<br>- `species_catalog_baseline`, `season_filter`, `guide_search_update`;<br>- `lookalike_r11_browser`, `f3_rev2_r01_browser`, `species_redesign` |
| GitHub CI | zie PR-checks op de eind-SHA |

## 4. Afgeschermde preview, T5, T6 en uitrol

| Gate | Status | Reden en vervolg |
|---|---|---|
| Afgeschermde preview | **BLOCKED** | Pushes van deze `claude/`-tak maken geen Vercel-deployment. Een handmatige preview-deployment via Vercel is in deze sessie door de veiligheidscontrole tegengehouden. Eigenaaractie: preview voor deze SHA toestaan of laten maken |
| T5 · aangemelde upgrade en terugval op de proeforigin | **BLOCKED** | Vereist een aangemeld, geïsoleerd proefprofiel achter Vercel-SSO. Deze sessie kan de afgeschermde origin niet bereiken (netwerk) en gebruikt het persoonlijke Chrome-profiel van de eigenaar niet als proefprofiel |
| T6 · vaste eigenaarstest | **NOT TESTED** | Niet zonder T5. Vaste alias **niet gewijzigd**: blijft 1.27.217 · `dpl_9nA5peAkWfwY3xvjnN5f97LxdcFL` |
| Uitrolslot | Gereserveerd volgens de volgorde in #512 (Bird Review na Sperwer). Omzetting alleen door één aangewezen uitvoerder na T5 PASS |
| Fysieke Samsung/PWA | **NOT TESTED** | — |

Terugvalpunt na een latere uitrol: 1.27.217 · `639a477` · `dpl_9nA5peAkWfwY3xvjnN5f97LxdcFL`. Updateactie voor gebruikers: **Profiel → Nu bijwerken**.
