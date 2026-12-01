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

- Artlist-gebruiksvoorwaarden: in ronde 2 nagekeken; zie `REFERENTIES_RONDE2.md` §3. Status PARTIALLY VERIFIED: toegestaan mits het model als AI-output wordt vermeld. De modellen blijven TEST_ONLY.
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


## 6. Ronde 2 (1 december 2026): afwerking op de IJsvogel-lat

Script: `tools/models3d/artlist_refine.py`, op dezelfde betaalde generaties, met de houding van ronde 1. Geen nieuwe credits. Kleden en bronnen: `REFERENTIES_RONDE2.md`.

| Kleed | R1 losse delen weg | R2 Artlist-staartdriehoeken weg | R2 nieuwe staart | R4 kenmerken in het model |
|---|---|---|---|---|
| sp005-adult | 1 fragment(en), 4 driehoeken | 1734 | 19 cm | ondervleugel, bandering, pennengrenzen, achterrand, vingertoppen, polsvlek, romp onderzijde, borstband |
| sp005-light-adult | 1 fragment(en), 4 driehoeken | 1734 | 19 cm | ondervleugel, bandering, pennengrenzen, achterrand, vingertoppen, polsvlek, romp onderzijde, gebandeerde flanken |
| sp253-adult-f | 2 fragment(en), 216 driehoeken | 660 | 23 cm | ondervleugel, bandering, pennengrenzen, achterrand, vingertoppen, polsvlek, romp onderzijde, buikschild, witte stuit |

**Wat er handmatig is aangepast**

| Stap | Wat |
|---|---|
| R1 | Losse fragmenten die niet aan de vogel vastzitten verwijderd (bij de Ruigpoot aan de vleugelpunten). |
| R2 | Artlist-staart vervangen door 12 overlappende stuurpennen (centraal paar bovenop). Gespreid (56°) en gesloten (12°), met eigen kleur voor boven- en onderzijde. Buizerd 19 cm met 10 smalle bandjes en een iets bredere eindband. Ruigpoot 23 cm met witte basis (62%), brede zwarte band en lichte punt. |
| R3 | Losse armpentoppen langs de achterrand geprobeerd, maar teruggedraaid: ze oogden blokkig in close-up. Overlap staat nu alleen in de textuur (pennengrenzen). |
| R4 | De Artlist-textuur is in 3D gebakken (per texel positie en normaal) en per kleed overgeschilderd met behoud van de veerstructuur. Ondervleugeldekveren, slagpennen met bandering, pennengrenzen, achterrand vanaf de echte rand (Buizerd 3,2 cm, Ruigpoot-vrouw 2,0 cm), vingertoppen, polsvlek (Buizerd komma, Ruigpoot blok), romp onderzijde (borstband of buikschild), witte stuit (Ruigpoot) en lichte handpenbasis van boven (Ruigpoot). |
| R5 | Lichte volwassen Buizerd naar dezelfde methode opgebouwd volgens de bijschriften van Birds in Flight (BIF1360–1363). |

Bestanden (ronde 2): Buizerd 1,352,604 bytes, lichte Buizerd 1,397,132 bytes, Ruigpoot 1,487,480 bytes. Scène: `scene-buizerd-ruigpoot-ronde2.glb` (twee aparte nodes).

**Oud ↔ nieuw:** `renders/ronde2/vergelijk-{volwassen,licht}-{hele-vogel-onder,hele-vogel-boven,hele-vogel-zij,closeup-staart,closeup-pols,closeup-buik}.png`. Viewer op 390 px, zelfde schaal, camera, belichting en houding. Oud = ronde 1 (`ece720c`, bytes ongewijzigd, getest).

**Resterende afwijkingen ronde 2**
1. Ruigpoot: kop en borst hangen nog lager dan in een echte glijvlucht (vervorming ronde 1). In het zijaanzicht zichtbaar.
2. Ingetrokken poten zijn van onderen nog als lichte vormen bij de onderstaartdekveren te zien. Bij de staartaanzet blijft een kleine overgangsrand.
3. Bandering en pennengrenzen zijn regelmatige patronen. Losse dekveren en armpennen zijn niet als geometrie gemodelleerd (de IJsvogel in #431 heeft dat wel).
4. Buizerd: de borstband en de buikbandering zijn schematisch. Bij het middelkleed blijft de lichte band breed.
5. Lichte volwassen Buizerd: gebouwd naar bijschriften. Een eigen referentiefoto met passende rechten ontbreekt, dus dit is niet tegen een beeld getoetst.
6. Het Putze-beeld en de BIF-beelden zijn door Claude niet zelf bekeken. Visuele toets door eigenaar of ChatGPT nodig.
7. Grootte 1,35–1,49 MB per model. Wisselen naar ronde 2 met CPU 4× trager en 1,6 Mbps (zonder gzip): ca. 14,6 s.


## 7. Ronde 2b (1 december 2026, 1.27.94): staartaanzet, polsvlekranden, kop en borst

Zelfde betaalde generaties, geen nieuwe credits. Ronde 1 blijft byte-identiek (getest). Ondergrens: IJsvogel 1.27.92 (PR #431).

| Stap | Wat |
|---|---|
| R0 | Ruigpoot-vrouw: rompdeel vóór de schouder gedraaid en ingekort. Schouder → snavel van −23,4° naar −11,0°; snavel–staart van 0,645 naar 0,594 m. Buizerd ongewijzigd (stond al goed). Een globale kanteling is geprobeerd en weggehaald: de as stond al op −1,8°. |
| R2 | Staartaanzet: de nieuwe staart begint ín de romp, op het verticale midden van de achterkant (`R2b_romp_achterkant` in de log). Geen gat en geen te lage aanzet meer. |
| R2b | 9 boven- en 9 onderstaartdekveren (±24°, 10 cm) over de overgang romp → staart, in de kleur van het kleed. Ze dekken ook de ingetrokken poten grotendeels af. |
| R4 | Polsvlekrand: rafelige veerrand in plaats van een gladde rand (Buizerd komma, Ruigpoot blok). Ankers op het dichtstbijzijnde oppervlaktetexel van het kenmerk. |

**Viewer:** de aanwijzer wordt verborgen als een straal van de camera naar het kenmerk eerst de eigen vogel raakt (three.js `Raycaster`, toegevoegd aan de zelfgehoste bundel, 581.548 bytes). Bij een gespiegeld kenmerk (polsvlek) telt de zichtbare kant.

**Oud ↔ nieuw:** `renders/ronde2b/vergelijk-<model>-{onder,zij,schuin,staartaanzet-onder,staartaanzet-zij,polsvlek}.png`. Voor = 4f584c0 (ronde 2), na = deze ronde. Zelfde camera, vaste schaal (kader van het na-model) en dezelfde belichting (`tools/models3d/render_ronde2b.py`).

Bestanden: Buizerd 1.394.244 bytes, lichte Buizerd 1.438.800 bytes, Ruigpoot 1.529.544 bytes (gzip ca. 0,86 MB).

**Fototoets: BLOCKED.** Claude heeft geen referentiefoto zelf kunnen bekijken: de werkomgeving blokkeert Wikimedia, iNaturalist en birds-in-flight.net, en er is geen toestelkoppeling. Alle verfijningen zijn gedaan op bijschriften, veldkenmerken en eerdere eigenaarsfeedback. Nodig: de eigenaar uploadt BIF1342/BIF1343 (Putze, 5 maart 2012, Ruigpoot ad. vrouw) en BIF1360 (lichte ad. Buizerd). Alleen om te bekijken, niet om te committen of als textuur te gebruiken.

**Resterende afwijkingen ronde 2b**
1. Ruigpoot: de borst blijft iets gebogen; de kop staat nu wel hoger.
2. Ruigpoot zijaanzicht: boven de staartbasis zit een vlakke lichte plaat uit de Artlist-romp.
3. Buizerd van onderen: de onderstaartdekveren zijn als losse lichte punten zichtbaar langs de staartrand.
4. Pootjes blijven van onderen deels zichtbaar.
5. Punten 3–6 van ronde 2 blijven open.

**Open rechtenvragen**
1. De Artlist-licentie van het plan "AI Suite 80K" is niet apart gelezen. De Pro License (1 april 2026) en het helpartikel zijn wel gelezen. Status: PARTIALLY VERIFIED.
2. Artlist-binaries staan al in de publieke branchgeschiedenis. Verwijderen kan alleen met een force-push, en daar is akkoord voor nodig. Keuze eigenaar: laten staan (output is van de gebruiker, met AI-vermelding) of de geschiedenis opschonen.
3. Birds in Flight (BIF) valt onder CC BY-NC-ND. Alleen de bijschriften zijn gebruikt; de beelden zijn niet bekeken en niet in de repo opgenomen.
4. De publicatie- en textuurrechten op de referentiefoto's van Vogelbescherming en Naturalis zijn niet bevestigd. Ze zijn niet gebruikt.
