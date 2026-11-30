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

Man en vrouw delen exact dezelfde geometrie (`geometryHash` in het manifest; `tests/test_models3d_manifest.mjs` vergelijkt alle posities byte voor byte). Alleen de vertexkleur van het deel `ondersnavel` verschilt. De test controleert ook: bij de man geen oranjerood, bij de vrouw oranjerood op meer dan 90% van de basale 40% en niets op de punt (laatste 20%).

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

## 3. Rechten- en kwaliteitsblokkade (vastgelegd, geen actie zonder akkoord)

Een procedureel model haalt de gevraagde natuurgetrouwheid alleen schematisch. Voor gidsniveau is nodig:

| Optie | Tijd | Kosten | Status |
|---|---|---|---|
| Professionele 3D-modelleur, IJsvogel man + vrouw (één basismesh, handgetekende textuur, structuurkleur via shader) | 25–40 uur | UNKNOWN (marktprijs per uur niet gecontroleerd) | BLOCKED: betaalde dienst vraagt eigenaarakkoord |
| Buizerd + Ruigpootbuizerd in glijvlucht, 2 kleden elk, 2 staartstanden | 50–80 uur | UNKNOWN | BLOCKED: idem |
| Externe ornithologische toets van renders tegen referenties (per soortpaar) | 2–4 uur per paar | UNKNOWN | BLOCKED: externe persoon benaderen vraagt eigenaarakkoord |

Zonder deze stappen blijft elk model TEST_ONLY; een model met een onbevestigd beslissend kenmerk komt niet in de gids.
