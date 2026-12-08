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

| Controle | Uitkomst |
|---|---|
| Node-tests `tests/*.mjs` | 76/76 PASS |
| `test_home_hotspots.py` | PASS |
| `test_species_redesign.py`, `test_shared_species_detail.py`, `test_species_groups_az.py` | PASS |
| `test_profile_backup.py`, `test_release_backup_roundtrip.py`, `test_pilot_offline_new_sighting.py` | PASS |
| `test_gps01_weerlocatie.py` (24/24), `test_cinematic_wetland.py` | PASS |
| `test_bird_id.py` | **FAIL lokaal** op `.bird-pin` (Kaarten laadt Leaflet van cdnjs; de werkomgeving blokkeert die host). Op GitHub geslaagd voor `05893eb` (76/76). Lokaal is deze test daarom alleen tot BI-02-kaartstap bruikbaar; CI is leidend |
| GitHub-checks `05893eb` | 76/76 geslaagd |
| Vóórbeelden Home 390 px licht en donker | `tests/screenshots` niet gewijzigd; vóórbeelden in §Beeldbewijs (ronde 6) |

## Ronde 2 — Home volgens 01–02

| Onderdeel | Uitvoering |
|---|---|
| Opening | Kop (logo, profiel, zoeken) → **Meer ontdekken** direct onder de kop, boven de dagfoto. Kernknoppen Ontdekken/Waarnemen/Mijn collectie en de teltegels vervallen; dezelfde bestemmingen blijven via de vaste ondernavigatie (Soorten · + Waarnemen · Mijn waarnemingen), Meer ontdekken en Mijn hotspots |
| Dagfoto | Eén gezamenlijk gouden fotokader om foto, naam en Veldkenmerken; volgt de foto van de dag (Visdief/Steenuil getoetst) |
| Vervolgsecties | Fotografietip → Weer & gouden uur (standaard ingeklapt; locatiekeuze als knop in de kop) → Mijn waarnemingen (max. 2) → Media → Waarnemingen per maand (ingeklapt) → Mijn hotspots |
| Hotspots | Minikaart vervalt; compacte lijst (pin + plaatsnaam, max. 3, zelfde selectie en rangorde) met één knop **Bekijk volledige kaart**. Bezoekdagen en soorten staan in het toegankelijke label. Favorietenlijst blijft op Kaarten (`#mapFavoritesBtn`) |
| Thema | Donker volgt de akkoordbeelden; licht houdt de bestaande tokens |

Nieuwe test `tests/test_home_183.py` (HOME183-01 t/m 04): structuur en volgorde, gouden kader per dagfoto, vier routes van Meer ontdekken, recent 0/1/>2 met detail en Escape, Media zonder 0, maandgrafiek in-/uitklappen en herstel via terug, hotspotlijst en kaartroutes, weer ingeklapt/open/locatie geweigerd/storing, 320/360/390/430 licht en donker zonder overloop met doelen ≥ 44 px.

Aangepaste regressietests (bedoeling behouden, selectors naar de nieuwe Home): `test_ux03_kernroute.py` (9/9), `test_ux03a_navigatie.py` (11/11), `test_home_hotspots.py`, `test_gps01_weerlocatie.py` (24/24), `test_photography_design.py`, `test_fot_wee_ux.py` (35/35), `test_ux03c_afwerking.py` (8/8), `test_cinematic_wetland.py`, `test_mobile_editorial.py`, `test_mobile_owner_review.py`, `test_signature.py`, `test_ux03r_a_tellingen.py`, `test_bird_id.py` (route naar Mijn waarnemingen via ondernavigatie), `test_feature_reconciliation.py` (F07: lijstpad bij afwezige minikaart; livepad 1.27.31 ongewijzigd). Lokaal alle genoemde PASS behalve `test_bird_id.py` (CDN-blokkade, zie nulmeting) en `test_feature_reconciliation.py` (vereist internet en BirdNET; CI leidend). Node 76/76 PASS.

Beelden: `ronde2/home183_light_390.png`, `ronde2/home183_dark_390.png`, `ronde2/home183_visdief_390.png`, `ronde2/home183_geen_locatie_390.png`.

## Ronde 3 — QW01–QW03 volgens 03–05 op de zwart-gouden componenten van #488

Bron: #489 (`7d78ae1`, 1.27.181) driewegs ingepast op deze branch; geen samenvoeging van de #489-branch zelf. Groene gidsstijl van 1.27.179 niet overgenomen; alle nieuwe onderdelen gebruiken de #488-tokens (`--guide-ground`, `--guide-card`, `--guide-line`, `--guide-gold`).

| Onderdeel | Uitvoering |
|---|---|
| QW01 Lijst of raster | Schakelaar Lijst/Raster naast *Ga naar letter*; voorkeur bewaard (`birdspot-guide-layout`), ongeldige waarde → Lijst. Zelfde soort-ID's, volgorde en status in beide weergaven; scrollanker blijft staan bij wisselen |
| QW02 Recent bekeken | Max. drie soorten (`birdspot-guide-recent`), in- en uitklappen, Wissen met statusmelding, verborgen in Mijn soorten; ontbrekende foto → *Foto ontbreekt* |
| QW03 Vorige/volgende soort | Pijlen naast de soortnaam binnen de gekozen resultaten; tabblad blijft behouden; grenzen uitgeschakeld; terugfocus op het oorspronkelijke resultaat |

Inpassingsbesluiten (afwijking t.o.v. #489 of #488):

1. **Bladerknoppen op alle vier tabs.** In #488 staat de soortnaam alleen in Herkenning; Leefwijze en Mijn waarnemingen hebben een compacte kop (`guideLifeTitle`, `guideMySpeciesTitle`). De pijlen staan daarom bij de naam in Herkenning en bij de compacte kop in Leefwijze, Waar en Mijn waarnemingen.
2. **Groepen volgt de Lijst/Raster-keuze** (logica #489). Daarmee vervallen de grote fotokaarten van #488 in Groepen; Mijn soorten houdt de #488-collectiekaarten. Eigenaarbesluit gevraagd als Groepen de grote kaarten moet houden.
3. **Terugkeerstatus samengevoegd:** de #488-terugkeer (scroll, galerij, kaart, leefgebied, focus) plus de #489-bladercontext (`browse`).

Tests: `test_guide_quick_wins.py` (QW01, QW02, QW03, UX-T09: 320×568, 360/390/430, 1280 px, licht/donker) PASS; `test_species_redesign.py`, `test_shared_species_detail.py`, `test_species_groups_az.py`, `test_species_detail.py`, `test_species_approved_designs.py` PASS; Node 76/76 PASS. Workflow `species-data-qa.yml` draait `test_guide_quick_wins.py` mee.

Beelden (390 px): `ronde3/qw01_list.png`, `ronde3/qw01_grid.png`, `ronde3/qw02_recent.png`, `ronde3/qw03_detail.png`.

## Ronde 4 — Bird ID-afrondscherm volgens 06

| Onderdeel | Uitvoering |
|---|---|
| Rijen | Eén rij per soort uit de opname: eigen bevestigde soorten én onbevestigde Bird ID-suggesties (voorheen alleen bevestigde; een verse opname gaf daardoor *Geen geverifieerde soorten*) |
| Bevestig soort + Ook gezien | Bij onbevestigde soorten staan beide keuzes in dezelfde rij onder de koppen *Bevestig soort* en *Ook gezien*. Ook gezien aanvinken bevestigt de soort mee; Bevestig uitvinken haalt Ook gezien weg. Zonder onbevestigde soorten is het scherm gelijk aan het akkoordbeeld (alleen *Ook gezien*) |
| Eén opslagactie | *Wijzigingen opslaan* schrijft bevestiging en Ook gezien in één transactie (`saveBirdIdReview`, journaal `bird-id-review`); dubbeltik en schrijfslot getoetst; terug met openstaande keuze → Opslaan / Verder bewerken / Verwerpen |
| Behoud | Registratie-ID's, `birdId.recordingId`, momenten, `soundSessionId` en de opname zelf blijven ongewijzigd; alleen `certainty`, `birdnetVerification`, `observationMethod` en `updatedAt` wijzigen |
| Samenvatting | `x gehoord · y gezien en gehoord · z onbevestigd` (laatste deel alleen bij onbevestigde soorten) |

Tests: `test_bird_id.py` BI-01 (afrondscherm direct na opname), BI-02 (gemengde opname), nieuwe **BI-11** (één rij, één opslag, ID's en opname behouden, 320/360/390/430, terugdialoog, dubbeltik) en BI-03 t/m BI-09 PASS. Lokaal gedraaid met Leaflet 1.9.4 en markercluster 1.5.3 uit npm in plaats van cdnjs (alleen de testomgeving; app ongewijzigd). Node 76/76 PASS.

Beelden: `ronde4/afronden-direct-na-opname-390.png`, `ronde4/afronden-bevestig-en-ook-gezien-390.png`, `ronde4/afronden-tien-soorten-390.png`.

## Ronde 5 — #491 als laatste; echte BirdNET-proeven en volledige route

Bron: #491 (`f7cabb1`, 1.27.182) driewegs ingepast; vier bestanden zonder conflict (`birdIdCapture.js`, `soundRecognition.js`, `soundLabelIndex.js`, `tests/test_bird_id.py`). Versienummer en README volgen in ronde 6. #491-test BI-10 (wachtrij) behouden; de afrondtest uit ronde 4 heet nu **BI-11**.

Gevonden en hersteld: `tests/test_hotspots_and_recognition.mjs` toetste nog het oude gedrag (vensters tijdens laden/bezet overslaan) en faalt op #491-code; in #491 zelf draaide die workflow niet. Bijgewerkt naar de wachtrij-semantiek (op volgorde, niets overgeslagen, niets dubbel).

### Echte modelproeven (Chromium, BirdNET+ V3.0, SHA-256 `dbf8d450…bafe` door de worker gecontroleerd)

Meetinstrument `ronde5/real_birdnet_probe.py`; WAV als nepmicrofoon; onnxruntime-web 1.31.1 en Leaflet uit npm omdat de werkomgeving jsdelivr/cdnjs blokkeert; het model van dezelfde URL vooraf gedownload. Ruwe uitkomst: `ronde5/echte_birdnet_resultaten.json`.

| Proef | Audio | Uitkomst |
|---|---|---|
| Koud (model laadt tijdens opname, +6 s netwerkvertraging) | Ekster (`sp021-call-app.mp3`) | Ekster **tijdens de opname** herkend, 0,96 s nadat het model gereed was; wachtende vensters verwerkt. Laadtijd in deze werkomgeving ±46 s (CPU-gebonden, niet representatief voor een toestel) |
| Warm (model vooraf gereed) | Ekster | Ekster op 6,4 s tijdens de opname |
| Bezet (CPU 4× vertraagd) | Ekster | Ekster op 6,5 s tijdens de opname |
| Meerdere soorten | Ekster + Merel | Ekster 6,4 s, Merel 15,4 s, beide tijdens de opname |
| Omgevingsgeluid | bruine ruis 24 s | Geen soort; afrondscherm *Geen geverifieerde soorten* |
| Winterkoning (`sp055`) | — | **NIET GETEST met echt model**: geen winterkoningclip in de repo of bereikbaar. Koppeling BirdNET-klasse 9564 → sp055 getoetst in BI-07 (signaalproef) |

Bijzonderheid: in de koude en bezette Ekster-proef stelde BirdNET ook Roodborst voor (achtergrond in de gidsclip, rond de drempel). Die blijft een onbevestigde suggestie tot de gebruiker hem bevestigt — precies wat het afrondscherm afdwingt.

### Volledige opname- en afrondroute op deze kandidaat

Ekster + Merel opnemen → Stop → afrondscherm met beide onbevestigd → Ekster *Ook gezien* (bevestigt mee), Merel *Bevestig soort* → één opslag → Ekster `both/checked/certain`, Merel `heard/checked/certain`; registratie-ID's, opname-ID en momenten ongewijzigd → Mijn waarnemingen → opname terugluisteren PASS. Beelden: `ronde5/ekster-en-merel-afronden.png`, `-na-opslaan.png`, `-terugluisteren.png`, `ekster-koud-afronden.png`, `omgevingsgeluid-afronden.png`.

Tests: `test_bird_id.py` 18/18 PASS (BI-01 t/m BI-11, BI-06 op 8 combinaties), Node 76/76 PASS.

## Ronde 6 — kandidaat 1.27.183

| Onderdeel | Uitkomst |
|---|---|
| Versie | `APP_VERSION` 1.27.183 in `sw.js` (enige versiebron); README-sectie 1.27.183 |
| Update vanaf 1.27.180 | `test_rb01_upgrade.py --base 05893eb`: U1–U9 PASS — gegevens, foto-/audioblobs, plekken en mediacache behouden; alleen app-cache 1.27.183 over; offline start na update; schone installatie offline |
| Offline | U7/U8 hierboven, `test_pilot_offline_new_sighting.py` PASS, Bird ID BI-03/BI-08 offline afspelen PASS |
| ZIP-herstel | `test_release_backup_roundtrip.py` BR-01..07 PASS, `test_profile_backup.py` PASS, Bird ID BI-04 (ZIP in schoon profiel) PASS |
| Deployset | `.vercelignore` sluit `docs/`, `tests/`, `tools/` uit; nieuwe bewijsbeelden gaan niet mee naar de app |
| Vergelijkingsbeelden | `vergelijking/home-1`, `home-2`, `home-3`, `gids`, `soortkaart` (`_voor-na.png`): links 1.27.180 (`05893eb`), rechts deze kandidaat, zelfde gegevens, datum 17-03-2027, 390 px donker |
| Fysieke Samsung Chrome | **NIET GETEST** |
| Geïnstalleerde PWA (Samsung) | **NIET GETEST** |
| TalkBack | **NIET GETEST** |
| Release | **HOLD** — vast appadres en publieke vrijgave alleen met afzonderlijk eigenaarakkoord op de exacte eindversie |

Open punten voor de eigenaar:

1. Groepen volgt nu Lijst/Raster (#489); de grote #488-fotokaarten in Groepen vervallen. Akkoord of terugzetten?
2. Hotspotlijst toont alleen de plaatsnaam; twee verschillende plekken met dezelfde naam staan als twee gelijke regels (bezoekdagen en soorten alleen in het schermlezerlabel).
3. Echte Winterkoning-proef ontbreekt (geen clip); koppeling 9564 → sp055 alleen met signaalproef getoetst.
