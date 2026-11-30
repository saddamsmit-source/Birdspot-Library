# Aviandra · 3D-bouwproef · referenties, rechten en afwijkingen

Status: **TEST_ONLY** · PR #428 · eigenaarakkoord 30-11-2026 (drie proefsoorten, twee checkpoints) · Release HOLD.
Geen model staat in de gewone gids. Zichtbaar alleen in de lokale testmodus (`?3dtest=1`; uit met `?3dtest=0`).

## 1. Rechten per asset

| Asset | Herkomst | Rechten |
|---|---|---|
| `assets/models3d/*.glb` | Procedureel gemaakt door `tools/models3d/build_models.py` (numpy + eigen GLB-schrijver), in deze PR | Intern gemaakt in opdracht van de eigenaar. Geen externe 3D-assets, texturen of fotopixels. |
| `vendor/three/aviandra-three.min.js` | npm `three@0.170.0`, gebundeld met esbuild 0.24.0 | MIT, © three.js authors (`vendor/three/LICENSE`, licentiekop in de bundel) |
| `docs/3d/renders/*.png` | Schermafbeeldingen van de viewer met deze modellen | Intern |
| `docs/3d/renders/vergelijk-*.png` | Referentiefoto naast render, alleen CC BY-foto's, met naamsvermelding in het beeld | Volgens de licentie van de referentiefoto (zie tabel 2) |

Onderzochte alternatieven (niet gebruikt): Sketchfab/Fab Standard-licentie verbiedt losse of uitneembare modelbestanden in een app; Smithsonian 3D is alleen niet-commercieel; geen bruikbaar CC-model van een IJsvogel gevonden.

Werkwijze: vormen en kleuren zijn met de hand gekozen na visuele vergelijking met de referenties. Er zijn geen pixels, contouren of texturen uit foto's overgenomen. CC BY-SA-foto's zijn daarom alleen gelinkt en niet in een samengesteld beeld verwerkt.

## 2. Checkpoint 1 · IJsvogel (sp075), volwassen man en vrouw, zittend

### 2.1 Gecontroleerde bronnen voor determinatie

- Vogelbescherming Nederland, soortpagina IJsvogel (gelezen 30-11-2026): kruin en vleugels groenachtig blauw, rug en stuit helderblauw, keel en halszijde wit. Vrouwtjes hebben een oranjerode snavelbasis (ondersnavel); bij de man is die zwart. Lengte 17–19,5 cm, spanwijdte 24–26 cm.
- Kennisprofiel sp075 in de app (`VB_IJSVOGEL`, `BZH_IJSVOGEL`): bij volwassen vrouwtjes doorgaans oranje aan de basis van de ondersnavel. Let op: jonge vogels hebben ook een donkere ondersnavel.

### 2.2 Referentiefoto's (uit de bestaande gids, licentie al gecontroleerd)

| Bestand | Maker, licentie | Gebruikt voor |
|---|---|---|
| `assets/showcase/sp075.webp` | Andreas Trepte, CC BY-SA 2.5 ([Commons](https://commons.wikimedia.org/wiki/File:Common_Kingfisher_Alcedo_atthis.jpg)) | **Sleutelreferentie snavelbasis vrouw** (zijaanzicht): oranjerood op ongeveer de basale 60–70% van de ondersnavel, naar de punt donker; bovensnavel donker. Ook houding (ca. 55° opgericht, kop horizontaal) en snavelverhouding. Alleen gelinkt. |
| `assets/species/plumage/sp075-female-review.webp` | Roland Riedel, CC BY 4.0 | Vrouw, zijaanzicht: proporties, borst, poten. Snavelbasis hier slechts **zwak zichtbaar** (licht, hoek). |
| `assets/showcase/sp075-home.webp` | Alexis Lours, CC BY 4.0 ([Commons](https://commons.wikimedia.org/wiki/File:Back_of_common_kingfisher_(Alcedo_atthis).jpg)) | Rug: felle turquoise rugstreep tot de stuit, vleugels groenblauw met lichte vlekjes, oranje oorstreek, witte halsvlek. |
| `assets/species/plumage/sp075-male-review.webp` | Andy Morffew, CC BY 2.0 | Man, driekwart voor: geheel donkere snavel, witte keel, oranje borst, kruinbandering. |
| `assets/species/plumage/sp075-hero-male.webp` | Luiz Lapa, CC BY 2.0 | Man, vooraanzicht: borst en keel. |

### 2.3 Per aanzicht: waarop vorm, verhoudingen, verenkleed en kleur zijn gebaseerd

| Aanzicht (render) | Vorm en verhoudingen | Verenkleed en kleur | Klopt met referentie | Afwijking (open) |
|---|---|---|---|---|
| Zij (`sp075-*-zij.png`) | Trepte, Riedel: lichaam ca. 56° opgericht, grote kop zonder dunne nek, rechte dolksnavel ca. 4,3 cm iets omlaag, korte staart, korte rode poten | Oranje onderzijde, oranje teugel- en oorvlek, witte halsvlek, blauwgroene baardstreep, witte keel | Houding, snavelverhouding, kleurvelden kop | Kop iets te bolvormig; overgang kop–romp schematisch; vleugelpunt ligt te vlak tegen de romp |
| Driekwart voor (`sp075-*-driekwart-voor.png`) | Morffew | Witte keel, oranje borst, kruin met lichte bandering | Keel, borst, snavel | Kruinbandering is een regelmatig patroon, geen echte veertekening |
| Voor (`sp075-*-voor.png`) | Lapa | Borstbreedte, witte keel | Symmetrie, breedte | Borst iets te smal ten opzichte van de kop |
| Rug (`sp075-*-rug.png`) | Lours | Felle turquoise rugstreep tot de stuit; vleugels groenblauw met lichte vlekjes | Rugstreep zichtbaar, vleugelvlekjes | Rugstreep minder fel en minder glanzend dan op de foto (zie structuurkleur) |
| Snavelbasis (`sp075-*-snavelbasis.png`) | Trepte (vrouw), Morffew (man) | Vrouw: oranjerood op de basale ca. 60% van de ondersnavel, overgang naar donker bij 50–70%. Man: geheel donker. | Ligging en omvang binnen de bandbreedte van Trepte | Omvang bij echte vrouwtjes varieert; één heldere referentie. **Onafhankelijke toets open.** |

### 2.4 Eén basismodel

Man en vrouw delen exact dezelfde geometrie (`geometryHash` 6fe7120e…0018 in het manifest; `tests/test_models3d_manifest.mjs` vergelijkt alle posities byte voor byte). Alleen de vertexkleur van het deel `ondersnavel` verschilt. De test controleert ook: bij de man geen oranjerood, bij de vrouw oranjerood op meer dan 90% van de basale 40% en niets op de punt (laatste 20%).

### 2.5 Bekende afwijkingen (in de viewer onder "Bekende afwijkingen")

1. **Structuurkleur benaderd.** Eén materiaal met lagere ruwheid en lichte metallic. De hoekafhankelijke verschuiving van groen naar blauw van echte IJsvogelveren ontbreekt. Op foto's verschilt de rug van turquoise tot kobalt, afhankelijk van licht en hoek.
2. **Omvang oranjerood** op de ondersnavel is gebaseerd op één duidelijke referentie (Trepte); Riedel toont het zwak. Onafhankelijke toets nodig.
3. **Veertekening schematisch:** kruinbandering en dekveervlekjes zijn regelmatige patronen; geen losse veren.
4. **Silhouet vereenvoudigd:** kop iets te bol, vleugelpunt te vlak, staart een vlakke plaat.
5. **Juveniel ontbreekt.** De chip waarschuwt dat jongen ook een donkere ondersnavel hebben; een juveniel model zit niet in deze proef.

### 2.6 Viewer en kenmerkchip

- "Bekijk in 3D" staat direct na Verenkleed onder Herkenning (getest: geen andere kop tussen Verenkleed en de knop).
- Vrij draaien en zoomen (OrbitControls; pijltjes en +/- op het canvas).
- Man ↔ vrouw vervangt alleen het model: hoek, zoom en draaipunt blijven gelijk (getest tot 1e-6).
- Chip **Snavelbasis**: een ring wijst het kenmerk aan zonder kleur of omvang te veranderen. Draait het kenmerk weg (van boven, van voren), dan verdwijnt de ring en verschijnt "Toon het juiste aanzicht" (zijaanzicht, iets van onderen). Het kenmerk is symmetrisch; de ring kiest de kant die naar de camera wijst. De zichtbaarheid wordt bepaald via de oppervlakterichting, niet via afscherming door andere delen.

## 3. Checkpoint 2 · Buizerd (sp005) ↔ Ruigpootbuizerd (sp253), glijvlucht

### 3.1 Gecontroleerde bronnen

- Vogelbescherming Nederland, Buizerd (gelezen 30-11-2026): kleed van donkerbruin tot bijna wit; lichte vogels worden vaak voor Ruigpootbuizerd aangezien. Brede vleugels, korte ronde staart met smalle bandjes, brede kop, snelle ondiepe stijve slagen, zweeft in een ondiepe V. 40–52 cm, spanwijdte 109–136 cm.
- Vogelbescherming Nederland, Ruigpootbuizerd (gelezen 30-11-2026): lange vleugels, soepele trage slag, grote zwarte polsvlekken, meestal een zwarte buikvlek, staart met witte basis en één of meer zwarte banden, bevederde poten. 45–63 cm, spanwijdte 120–153 cm. Beide soorten bidden; Ruigpoot vaker.
- Kennisprofielen sp005/sp253 in de app: geen enkel kenmerk is alleen betrouwbaar; gebruik een combinatie (staartbasis en bandering, polsvlekken, buik).

### 3.2 Referentiefoto's

| Bestand | Maker, licentie | Toont | Gebruikt voor |
|---|---|---|---|
| `assets/species/plumage/sp005-adult_m.webp` | Roy Lowry, CC BY 4.0 | Buizerd van onderen, middelkleed | Donkere dekveren, lichte borstband, gebandeerde slagpennen, donkere achterrand, gebandeerde staart |
| `assets/species/plumage/sp005-female-flight.webp` | Simone Bocca, CC BY-SA 4.0 | Buizerd van onderen | Vleugelvorm (alleen visueel, gelinkt) |
| `assets/species/plumage/sp005-juv.webp` | rober025, CC BY 4.0 | **Lichte juveniele Buizerd** | Witte onderzijde, donkere polsvlek, fijn gebandeerde lichte staart zonder brede eindband, diffuse achterrand: de valkuil |
| `assets/species/sp253.webp` | dfaulder, CC BY 2.0 | Ruigpootbuizerd, volwassen vrouwtje (Canada) | Lichte kop, donker buikschild, grote zwarte polsvlekken, witte staartbasis met brede donkere subterminale band, scherpe donkere achterrand |
| `assets/species/plumage/sp253-juv.webp` | Radek Ošlejšek, CC BY 4.0 | Ruigpootbuizerd, juveniel (Tsjechië) | Lichte kop, donkere buik, polsvlekken, diffuus donker staarteind |
| `assets/species/plumage/sp253-male-flight.webp` | psweet, CC BY-SA 4.0 | Ruigpootbuizerd, mannetje | Vleugelvorm (alleen visueel, gelinkt) |

Eén geometrie per soort voor beide kleden: Buizerd `geometryHash` 60d5b4a7…dfa67, Ruigpoot 141b2a29…04fe7. Twee staartnodes per model (`tail_fanned`, `tail_closed`).

In checkpoint 2 zijn de vertexkleuren van alle modellen opgeslagen als genormaliseerde uint8 (4 in plaats van 12 bytes per vertex). Geometrie van de IJsvogel ongewijzigd; bestanden 425 kB in plaats van 500 kB.

### 3.3 Getoonde leeftijd en kleed (label in de viewer)

| Paar | Links (Buizerd) | Rechts (Ruigpootbuizerd) |
|---|---|---|
| Volwassen | Buizerd · volwassen, middelkleed | Ruigpootbuizerd · volwassen vrouwtje |
| Licht | Buizerd · licht kleed, juveniel | Ruigpootbuizerd · juveniel |

Ware onderlinge maat: Buizerd 50 cm / spanwijdte 120 cm, Ruigpoot 55 cm / 136 cm (binnen de bereiken van Vogelbescherming). Eén camera voor beide; geen schaalcorrectie per vogel.

### 3.4 Per aanzicht

| Aanzicht (render) | Vorm | Verenkleed | Klopt met referentie | Afwijking (open) |
|---|---|---|---|---|
| Onder, staart gespreid (`paar-*-onder-staart-gespreid.png`) | Brede arm, pols, vijf vingers; Ruigpoot langere en iets smallere vleugel en langere staart | Buizerd: donkere dekveren, lichte borstband, smalle staartbandjes. Ruigpoot: witte staartbasis, brede eindband, buikschild, grote polsvlekken | Kenmerkcombinatie per kleed; lichte Buizerd heeft polsvlek maar geen buikschild en geen witte basis met brede band | Vleugelplan te recht en te smal; achterrand mist de bolle armpennen; vingers als stroken; bandering op slagpennen te grof en te regelmatig |
| Onder, staart gesloten (`paar-*-onder-staart-gesloten.png`) | Gesloten, iets langere staart | Zelfde patroon, smaller | Eindband blijft zichtbaar; witte basis bij Ruigpoot smaller | Overgang staart–romp schematisch |
| Boven (`paar-*-boven-staart-gespreid.png`) | Zelfde vleugel | Buizerd egaal bruin; Ruigpoot lichte kop, lichte handpenbasis, witte staartbasis van boven | Witte staartbasis zichtbaar van boven | Bovenvleugeltekening sterk vereenvoudigd |
| Voor (`paar-*-voor-staart-gespreid.png`) | Buizerd ondiepe V met opgeheven arm; Ruigpoot vlakkere hand | – | V-houding in glijvlucht | Eén vaste houding; geen actieve vlucht of bidden |

### 3.5 Kenmerkchips (samen beoordelen, wanneer onzeker)

- **Staartbasis en eindband**: Ruigpoot witte basis met donkere eindband(en); Buizerd meestal fijne bandering. Samen met polsvlekken en buik. Onzeker bij gesloten staart, tegenlicht of een lichte Buizerd met lichte staartbasis.
- **Polsvlekken**: ook lichte Buizerds hebben donkere polsvlekken. Nooit alleen beslissend. Onzeker als alleen de polsvlek zichtbaar is.
- **Buik**: Ruigpoot vaak donker buikschild (vooral vrouwtjes en jongen); Buizerd vaak lichte borstband. Lichte Ruigpoot-mannetjes hebben een minder uitgesproken buikschild; Buizerds variëren sterk.

### 3.6 Onbevestigd beslissend kenmerk (open)

- Ruigpoot volwassen vrouwtje is gemodelleerd naar een Noord-Amerikaanse referentie. Het kleedpatroon komt overeen met de Europese beschrijving, maar een Europese referentie van dezelfde leeftijd en sekse is niet in de gids gecontroleerd.
- Volwassen lichte Buizerd ontbreekt; de lichte variant is juveniel.
- Bevederde poten (Ruigpoot) zijn niet gemodelleerd.

## 4. Meetinstrument (alleen testmodus)

`assets/models3d/meetinstrument.html` (na `?3dtest=1` in de app). Twaalf opgaven uit de bestaande gids, kunstmatig verslechterd en zo gelabeld: vijf IJsvogel (man/vrouw/onzeker), zeven Buizerd/Ruigpoot. Drie opgaven hebben "Onzeker" als juist antwoord (tegenlicht); bij één (Riedel, vrouw) telt "Onzeker" ook als juist omdat het kenmerk zwak zichtbaar is. Willekeurige volgorde; arm A (gids) en B (gids + 3D) wisselen af. Vastgelegd per opgave: antwoord, juist, valse zekerheid (zeker antwoord dat fout is), zekerheid 1–5, gebruikt kenmerk, beslistijd, 3D gebruikt. Export als JSON met samenvatting per arm.

Resultaat: **NOT TESTED**. Het instrument is technisch getest (CI-test doorloopt alle opgaven); een echte meting vraagt een tester. Eén tester geeft een eerste indicatie, geen bewijs.

## 5. Metingen (proxy)

Zie `docs/3d/metingen-ijsvogel.json` en `docs/3d/metingen-paar.json`. Lokale Chromium, SwiftShader (CPU-rendering), lokale server zonder gzip.

| | IJsvogel | Paar |
|---|---|---|
| Model per variant | 425 kB (gzip ca. 170 kB) | 899 kB (gzip ca. 394 kB) |
| three.js-bundel | 580 kB (gzip 147 kB), eenmalig | idem |
| Openen → klaar, normaal | 0,2 s | 0,2 s |
| Openen → klaar, CPU 4× trager + 1,6 Mbps / 150 ms, zonder gzip | 7,1 s | 13,5 s |

Samsung: **NOT TESTED**. Met gzip van de host wordt de overdracht ruim de helft kleiner; niet gemeten.

## 6. Rechten- en kwaliteitsblokkade (vastgelegd, geen actie zonder akkoord)

Een procedureel model haalt de gevraagde natuurgetrouwheid alleen schematisch. Voor gidsniveau is nodig:

| Optie | Tijd | Kosten | Status |
|---|---|---|---|
| Professionele 3D-modelleur, IJsvogel man + vrouw (één basismesh, handgetekende textuur, structuurkleur via shader) | 25–40 uur | UNKNOWN (marktprijs per uur niet gecontroleerd) | BLOCKED: betaalde dienst vraagt eigenaarakkoord |
| Buizerd + Ruigpootbuizerd in glijvlucht, 2 kleden elk, 2 staartstanden | 50–80 uur | UNKNOWN | BLOCKED: idem |
| Externe ornithologische toets van renders tegen referenties (per soortpaar) | 2–4 uur per paar | UNKNOWN | BLOCKED: externe persoon benaderen vraagt eigenaarakkoord |

Zonder deze stappen blijft elk model TEST_ONLY; een model met een onbevestigd beslissend kenmerk komt niet in de gids.
