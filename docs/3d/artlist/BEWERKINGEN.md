# Artlist-roofvogelpaar · wat Artlist maakte, wat handmatig is aangepast, wat nog afwijkt

Status **TEST_ONLY** · PR #430 (base #428 `bc91584`) · 1 december 2026 · Release HOLD.

## 1. Wat Artlist leverde

| | Buizerd (sp005) | Ruigpootbuizerd (sp253) |
|---|---|---|
| Model | Hyper3D Rodin v2.5 Fast · Text to 3D · High | idem |
| Credits | 300 | 300 (totaal 600, eigenaarakkoord) |
| Generatie-ID | 01a2304c-74b6-7234-9c1d-8af50c65c46a | 01a2304c-8bf4-736d-96ce-5c45e734ca0e |
| Origineel | `original/sp005-buizerd-artlist-original.glb`, 2.286.672 bytes, sha256 7f07f479…dfafe | `original/sp253-ruigpootbuizerd-artlist-original.glb`, 2.360.216 bytes, sha256 f18d9dcd…ed1bf |
| Inhoud | 1 mesh, 13.946 vertices, 19.082 driehoeken; texturen kleur, ruwheid/metaal en normaal (elk 2048 px) | 1 mesh, 16.099 vertices, 18.758 driehoeken; idem |
| Aantal vogels | **1** (1 hoofddeel + 1 los fragment van 8 vertices) | **1** (1 hoofddeel + 2 losse fragmenten van 146 en 88 vertices aan de vleugelpunten) |
| Houding | Geen glijvlucht: rechtop, vleugels hoog in een diepe V naar voren, poten hangend (landingshouding) | Idem, kop sterk omlaag |

Per soort is één aparte generatie gemaakt, omdat de gecombineerde prompt bij de IJsvogel maar één vogel opleverde. Beide generaties leverden één vogel, zoals gevraagd. De scène met beide vogels is daarna zelf samengesteld (zie 2).

Renders van de originelen vanuit zes assen staan in `renders/origineel-sp005-zes-assen.png` en `renders/origineel-sp253-zes-assen.png`.

## 2. Handmatige aanpassingen (`tools/models3d/artlist_compose.py`)

| Stap | Wat | Buizerd | Ruigpoot |
|---|---|---|---|
| B1 | Assen naar de app-conventie (x vooruit, y omhoog, z spanwijdte); geen spiegeling | – | – |
| B2 | Romp horizontaal: lijn staartpunt → schouder op +6° | 35,3° gedraaid | 21,3° gedraaid |
| B2b | Kop opgetild tot de lijn hals → snavel op −20° staat | van −38,8° | van −60,7° |
| B3b | Pijlstand van de vleugels: van naar voren gestoken naar licht naar achteren | 42° → −12 à −14° | 40° → −12 à −14° |
| B3 | V-stand in glijvlucht | 20–21° → 8° | 14° → 4° |
| B4 | Hangende poten ingetrokken onder de staartbasis; vertices verschoven, niets verwijderd | 1.606 vertices | 1.530 vertices |
| B5 | Ware schaal (spanwijdte) en romp naar de oorsprong | 1,20 m | 1,36 m |
| B6 | Texturen verkleind: kleur 1024 px, ruwheid en normaal 512 px | ja | ja |
| B7 | Lichte volwassen Buizerd: textuurvariant van de Buizerd. Alleen texels van de onderzijde: middentonen naar crème, tonen onder 17% helderheid blijven donker (polsvlek, vingertoppen, achterrand), bovenzijde 18% lichter | ja (0 credits) | – |

Het kleed zelf is door Artlist gemaakt. Er is geen textuur bijgeschilderd, behalve de lichte variant (B7). Kenmerken die Artlist niet goed maakte zijn dus níet aangevuld; ze zijn gemarkeerd (zie 3).

### Opgeleverde bestanden

| Bestand | Wat |
|---|---|
| `assets/models3d/sp005-artlist-adult.glb` | Buizerd, volwassen middelkleed. 956.928 bytes, sha256 2856270d… |
| `assets/models3d/sp005-artlist-light-adult.glb` | Buizerd, licht kleed, volwassen (textuurvariant). 1.010.700 bytes |
| `assets/models3d/sp253-artlist-adult-f.glb` | Ruigpootbuizerd, volwassen vrouwtje. 1.045.904 bytes, sha256 49b304b3… |
| `docs/3d/artlist/scene-buizerd-ruigpoot.glb` | **Eén scène:** Buizerd links, Ruigpoot rechts (van onderen gezien, kop naar boven), 25 cm tussenruimte, twee aparte nodes met eigen mesh. sha256 cc09a066… |
| `docs/3d/artlist/bewerkbaar/scene-buizerd-ruigpoot.gltf` (+ `.bin` en 9 JPEG-texturen) | **Bewerkbaar eindmodel** (Blender e.d.): drie losse nodes (Buizerd, lichte Buizerd, Ruigpoot) |

De scène is na export gecontroleerd door `tests/test_models3d_manifest.mjs`:
- 2 nodes, elk met een eigen mesh (afzonderlijk selecteerbaar);
- spanwijdte 1,20 en 1,36 m;
- geen overlap.

## 3. Natuurgetrouwheid (onder-, boven- en zijaanzicht)

Getoonde kleden:
- Buizerd: volwassen middelkleed.
- Ruigpootbuizerd: volwassen vrouwtje.
- Testvariant: lichte volwassen Buizerd.

Referenties: zie het dossier van PR #428 (`docs/3d/REFERENTIES_3D_PROEF.md` §3) en de gidsfoto's in `assets/species/`. Renders: `renders/vergelijk-*.png`, waarin bestaand en nieuw met dezelfde viewer, belichting, camera en uitsnede naast elkaar staan.

| Kenmerk | Buizerd (Artlist) | Ruigpootbuizerd (Artlist) |
|---|---|---|
| Vleugelvorm | Breed, ronde hand: klopt. Na B3/B3b iets smal bij de arm. | Lang en smaller: klopt in verhouding |
| Vleugelvingers | 5–6 gescheiden, donker: klopt | 5 gescheiden, zwart: klopt. Losse fragmenten aan de punten zichtbaar |
| Staartbasis (onder/boven) | Licht met donkere bandjes en een donkere eindband. Van onderen lijkt de staart lichter dan bij de meeste Buizerds: **risico op verwarring** | Witte basis en brede zwarte eindband, van onder en van boven: **klopt, het sterkste kenmerk van dit model** |
| Bandering slagpennen | Gebandeerd en geschubd, iets te grof: grotendeels goed | Bruin en gestreept in plaats van wit met weinig bandering: **afwijking** |
| Achterrand | Donker, deels zichtbaar | Breed zwart: klopt (eerder te breed) |
| Polsvlek | Donkere komma bij de pols: klopt | **Ontbreekt** (geen duidelijke zwarte vierkante vlek). Gemarkeerd: geen aanwijzer, wel een melding |
| Buiktekening | Donkere borst met lichte vlekken; U-band niet duidelijk | **Donker buikschild ontbreekt** (buik licht, gestreept). Gemarkeerd: geen aanwijzer, wel een melding |
| Kop | Donker met lichte keel | Licht: klopt |
| Zijaanzicht | Na B2/B2b redelijk. Kop kijkt omlaag (komt voor bij jagende buizerds) | Romp blijft wat gebogen en de kop lager dan in een echte glijvlucht |

Lichte volwassen Buizerd (B7): lichte onderzijde met een donkere polsvlek, vingertoppen en achterrand. De borst blijft te donker voor een echt lichte vogel. Het is een **handmatige** variant zonder eigen referentiefoto in de gids; brongecontroleerd is alleen de beschrijving (Vogelbescherming: kleed van donkerbruin tot bijna wit). Status: **PARTIALLY TESTED**.

Conclusie: de Artlist-Buizerd is natuurgetrouwer en rijker dan het procedurele model. De Artlist-Ruigpoot mist twee van de drie beslissende kenmerken (polsvlek, buikschild) en heeft geen witte slagpennen. Daarom krijgt dat model geen aanwijzer voor die kenmerken, en de vergelijking moet zich op de staart richten.

Europese referenties: de herkomst van de gidsfoto's (iNaturalist) is in deze ronde **niet opnieuw gecontroleerd**. De paginacontrole vroeg goedkeuring en die kwam niet op tijd. Uit het eerdere dossier: juveniele Ruigpoot uit Tsjechië; het volwassen Ruigpoot-vrouwtje uit Canada. Een Europese volwassen Ruigpoot-referentie staat nog open.

## 4. Rechten

- Artlist-gebruiksvoorwaarden voor AI-generaties (eigendom, commercieel gebruik, verspreiding als losse GLB in een app): **UNKNOWN**. Niet gecontroleerd; de webcontrole vroeg goedkeuring. Tot de eigenaar dit heeft bevestigd blijven de modellen TEST_ONLY en niet in de gewone gids.
- De bewerkingen (B1–B7) en de scripts zijn intern.

## 5. Metingen (proxy; geen Samsung)

Lokale Chromium met SwiftShader, server zonder gzip, zie `metingen-artlist.json`:

| | Grootte | Wisselen naar het Artlist-paar |
|---|---|---|
| Buizerd | 957 kB (gzip 695 kB) | |
| Ruigpoot | 1.046 kB (gzip 749 kB) | |
| Normaal | | 0,08 s |
| CPU 4× trager, 1,6 Mbps / 150 ms | | 10,3 s |

De Artlist-modellen comprimeren slecht met gzip, omdat de texturen al JPEG zijn.
