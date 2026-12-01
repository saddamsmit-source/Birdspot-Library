# Roofvogelpaar ronde 2 · kleden, referenties, rechten

Status **TEST_ONLY** · PR #430 · 1 december 2026. Kwaliteitslat: IJsvogel 1.27.92 (PR #431, `e39f9c1`), alleen gelezen.

## 1. Getoonde kleden (vastgelegd vóór het modelleren)

| Model | Kleed | Beslissende kenmerken in het model |
|---|---|---|
| `sp005-artlist2-adult` | Buizerd, volwassen, middelkleed | korte, afgeronde, grijsbruine staart met veel smalle onopvallende bandjes en één iets bredere eindband; donkere borst met lichte borstband; bruine dekveren; kleine donkere komma bij de pols; lichte gebandeerde slagpennen met brede donkere achterrand (volwassen); zwarte vingertoppen |
| `sp005-artlist2-light-adult` | Buizerd, licht kleed, volwassen (**verwarringsgeval**) | witte/crème onderzijde met gebandeerde flanken; lichte dekveren met sikkel/komma bij de pols; brede donkere achterrand (volwassen); bleke staart met smalle bandjes en bredere eindband, **geen** witte basis met scherp zwart contrast; geen buikschild |
| `sp253-artlist2-adult-f` | Ruigpootbuizerd, volwassen vrouwtje (Europese nominaatvorm als doel) | witte staartbasis met één brede zwarte subterminale band en lichte punt (onder en boven), witte stuit; grote zwarte, blokvormige polsvlekken; effen donker buikschild met lichte borst en kop; lichte ondervleugel met weinig bandering; smallere donkere achterrand dan bij oudere volwassenen; zwarte vingertoppen |

## 2. Bronnen en wat ze bewijzen

| Bron | Wat het bewijst | Gebruikt voor | Rechten |
|---|---|---|---|
| Vogelbescherming Nederland, *Buizerd vs. Ruigpootbuizerd* (vogelbescherming.nl/actueel/bericht/buizerd-vs-ruigpootbuizerd, gelezen 01-12-2026) | Ruigpoot: staart vrijwel wit met **één** eindband (vrouwtjes en jongen) of enkele banden (mannetjes); effen donkere buikvlek; grote polsvlekken; lichte borst en kop bij vrouw. Buizerd: meestal gebandeerde staart; zo'n wit-zwartcontrast komt bij buizerds niet voor; vaak donker met lichte borstband. | Ruigpoot-vrouw: staart, buik, polsvlek, kop. Buizerd: staart, borstband. | Tekst gelezen; artikelfoto's (Shutterstock, B. Scheffer) **niet** gebruikt of gekopieerd |
| Vogelbescherming, soortpagina's Buizerd en Ruigpootbuizerd | Buizerd: van donkerbruin tot bijna wit; vrij korte, afgeronde staart met smalle bandjes; lichte buizerds worden vaak voor ruigpoot aangezien. Ruigpoot: witte basis en één of meer zwarte banden; grote zwarte polsvlekken; meeste met zwart buikschild. | Kleedkeuze, verwarringsgeval | Tekst; foto's (AGAMI) niet gebruikt |
| Naturalis, *Birds of Europe* (birds-europe.linnaeus.naturalis.nl, Buteo buteo) | Buizerd verschilt van Ruigpoot door een bruingrijze staart met smalle, onopvallende banden en één bredere eindband, minder duidelijke polsvlekken en onbevederde gele poten. Spanwijdte 113–128 cm. Ruigpoot: 120–150 cm. | Staart Buizerd, polsvlek-contrast, schaal | Tekst; geen licentievermelding op de pagina, alleen gelezen |
| *Birds in Flight* (birds-in-flight.net), Ruigpootbuizerd, **Mathias Putze, 05/03/2012, Havelland (D), AD F**, BIF1342 en BIF1343 | Bijschriften: donkerbruine polsvlek die contrasteert met lichtere ondervleugeldekveren; dekveren bij vrouw lichter en minder getekend dan bij man; één duidelijke brede zwarte subterminale staartband; vrij egaal bruine buik; donkere achterrand niet zo breed als bij oudere volwassenen | Ruigpoot-vrouw: alle kenmerken, smalle achterrand | **CC BY-NC-ND** (sitepagina Copyright). Niet gedownload, niet gepubliceerd en niet als textuur gebruikt. **Het beeld zelf is door Claude niet bekeken**: deze omgeving kan de afbeeldingen niet ophalen, dus alleen de bijschriften zijn gebruikt. Visuele toets door eigenaar/ChatGPT nodig. |
| *Birds in Flight*, Buizerd, Mathias Putze: **BIF1360** (25/02/2011, Havelland, AD licht), BIF1361, BIF1362, BIF1363 | Lichte volwassen Buizerds: zeer brede, onregelmatige donkere achterrand wijst op volwassen; korte staart en brede vleugels; smalle bandering op de flanken; soms donkere kap | Lichte volwassen Buizerd (B7/R5): brede achterrand, gebandeerde flanken, korte staart | CC BY-NC-ND; alleen bijschriften gebruikt; beeld niet bekeken |
| Gidsfoto's in de app (licentie al gecontroleerd): `sp005-adult_m` (Roy Lowry, CC BY 4.0), `sp005-female-flight` (Simone Bocca, CC BY-SA 4.0), `sp253` (dfaulder, CC BY 2.0, Noord-Amerika), `sp253-juv` (Radek Ošlejšek, CC BY 4.0) | Visuele controle van patroonplaatsing (dekveren/slagpennen, achterrand, staartbanden) | Visuele vergelijking door Claude | Alleen in de bestaande gids; niet als textuur gebruikt |
| Aanvullend (tekst): BTO, birdforum Opus, vogelskijken.nl, werkgroeproofvogels.nl | Lichte buizerds: polsvlek gereduceerd tot een komma/sikkel; Ruigpoot: altijd donkere polsvlekken, geen komma; contrast donkere buik ↔ lichte kop en borst en witte staartbasis zijn betrouwbaar | Vorm van de polsvlek per soort | Tekst |

**Ontbreekt nog:** een rechtenvrije foto van een lichte volwassen Buizerd en van een Europese volwassen Ruigpoot-vrouw. Die zijn nodig voor het meetinstrument en voor een publiceerbare vergelijking.

## 3. Rechten

### Fotoreferenties
- Geen enkele foto is als textuur, pixelbron of contour gebruikt. Alle tekening is in de textuur geverfd met eigen code (`tools/models3d/artlist_refine.py`).
- Birds in Flight valt onder CC BY-NC-ND: niet bewerken, niet commercieel. Daarom alleen bijschriften gebruikt, geen kopie in de repo.
- Gidsfoto's: bestaande licenties, met naamsvermelding in de vergelijkingsbeelden van ronde 1.

### Artlist-modellen (bron-GLB's in de openbare repo en levering via de app)
Gecontroleerd op 01-12-2026, met deze bronnen:
- *Artlist Pro License* (pdf, versie 01-04-2026), secties 1, 5, 10 en 11;
- het helpartikel *AI-generated content* (help.artlist.io/hc/en-us/articles/34822249510301).

Wat daaruit volgt:
- **Eigendom en gebruik:** Artlist claimt geen eigendom van gegenereerde output, draagt eventuele rechten over aan de gebruiker en beperkt commercieel gebruik niet.
- **Verbod op losse bestanden:** dat geldt voor *Assets*: catalogusmateriaal en output die daarvan is afgeleid. Onze modellen zijn tekst-naar-3D zonder Artlist-assets als invoer; die beperking geldt er dus niet voor.
- **Voorwaarde:** AI-output moet altijd duidelijk als AI-output worden vermeld (sectie 11). Daarom staat in de app bij elk Artlist-model "AI-model". Ook manifest (`aiGenerated: true`), GLB-extras en README vermelden het.
- **Verboden gebruik** (deepfakes, inbreuk op rechten van derden): niet van toepassing.

Conclusie: publicatie in de openbare repo en levering via de app is volgens deze teksten **toegestaan, mits de vermelding als AI-model blijft staan**.

Voorbehoud: de volledige Terms of Use en de exacte licentie bij het plan "AI Suite 80K" zijn niet apart gelezen. Status: **PARTIALLY VERIFIED**. De eigenaar bevestigt het plan.

Codex hield het IJsvogelbestand in #431 buiten de openbare repo. Wil de eigenaar dat ook hier, dan moeten de Artlist-bestanden uit de geschiedenis van deze branch. Dat vraagt een force-push, en die doe ik alleen na expliciet akkoord.
