# Aviandra 1.27.183 · één afgeschermde preview (Home, QW01–QW03, afrondscherm Bird ID, Bird ID-herstel)

| | |
|---|---|
| Opdracht | Eigenaar 07-12-2026 19:59 · "Lever alle correcties op in één preview" |
| Branch | `claude/aviandra-preview-1-27-183-20261207` (één werkbranch) |
| Basis | Aviandra 1.27.180 · PR #488 · `05893eb692478e8260fa1c677528a7f32e217c94` (76/76 GitHub-checks geslaagd) |
| Terugvalpunt | dezelfde SHA; vaste afgeschermde preview `birdspot-f2-24-private-preview.vercel.app` · deployment `dpl_8LfSmwrcnFsUwKjvCSSr1Xoqaeo7` (volgens eigenaar). Vercel-API: **403 voor team smittoe** — deployment niet zelf geverifieerd; nulmeting lokaal op 1.27.180 |
| Bronnen | #489 `7d78ae1ff4c4903c0dca3716f95495d90e903367` (QW01–QW03, 1.27.181, basis 1.27.179) · #491 `f7cabb16deb38d69212b494fc3738e75069f7d69` (Bird ID-herstel, 1.27.182, basis #488) |
| Buiten scope | PR #490 (catalogusspoor, writerclaim Claude, eigen branch) |
| Versie | 1.27.183 (nieuw; 1.27.181 en 1.27.182 zijn al door #489 en #491 bezet) |
| Release | HOLD — vast appadres en publieke vrijgave alleen met afzonderlijk eigenaarakkoord |

## Basiskeuze

`05893eb` is de jongste geteste basis met de zwart-gouden Soorten-route. #491 bevat #488 plus het Bird ID-herstel; omdat dat herstel volgens de opdracht als laatste stap komt, is #491 geen startpunt. #489 vertrekt van 1.27.179 en mist #488; acht bestanden overlappen (`view.js`, `species-guide.css`, `speciesDetailTemplate.js`, `guideViews.js`, `sw.js`, README, `test_species_redesign.py`, `test_shared_species_detail.py`). #489 wordt daarom per functie op de zwart-gouden componenten ingepast, niet blind samengevoegd.

## Akkoordbeelden (geopend en gecontroleerd 07-12-2026)

| Nr | Bestand | Afmeting | SHA-256 (eerste 16) |
|---|---|---|---|
| 01 | `akkoordbeelden/01_Home_Foto_van_de_dag_Visdief.png` | 852×1846 | 0ff01cffbff56da2 |
| 02 | `akkoordbeelden/02_Home_Vogels_en_hotspots.png` | 852×1846 | c77456492ee3b7ae |
| 03 | `akkoordbeelden/03_QW01_LijstRaster_r02.png` | 1263×1246 | 7cdb55fa33049054 |
| 04 | `akkoordbeelden/04_QW02_RecentBekeken_r01.png` | 852×1846 | ba3141c100fb4639 |
| 05 | `akkoordbeelden/05_QW03_SoortBladeren_r01.png` | 852×1846 | 4d3aca97a94c1014 |
| 06 | `akkoordbeelden/06_Bird_ID_Afrondscherm.png` | 1024×1536 | 00aee5963b1ed028 |

## Rondes

1. Basis, writerclaim, lokale nulmeting en herstelpunt.
2. Home volgens 01–02.
3. QW01–QW03 volgens 03–05 op de zwart-gouden componenten van #488.
4. Bird ID-afrondscherm volgens 06.
5. #491 als laatste; echte BirdNET-proeven en volledige opname- en afrondroute.
6. Eén afgeschermde preview; versie, eind-SHA, checks, vergelijkingsbeelden, update, offline, ZIP-herstel.

## Nulmeting 1.27.180 (lokaal, `05893eb`)

Zie §Nulmeting hieronder; bijgewerkt na afloop van de lokale runs.
