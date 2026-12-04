# Birdspot · fotovergelijking Verenkleed — S1 UX-pilot R10

**Datum:** 13 november 2026 · **Status:** DRAFT / onafhankelijke QA nodig · **Fase:** S1, niet publiceren.

## Designbrief: kleinere nuttige kernverbetering

**Gebruiker:** vogelliefhebber die op mobiel naast de hoofdfoto het mannetje, vrouwtje, juveniel en waar toepasselijk het echte vluchtbeeld wil vergelijken.

**Probleem:** de bestaande verticale groep `Verenkleed` in `src/features/species/detailSections.js` / `styles/species.css` plaatst de kleedkaarten onder elkaar. Het oog moet heen en weer scrollen om kruin, snavel en kleed te vergelijken. De vergelijkingssectie **Lijkt op** tussen *verschillende soorten* is al functioneel; die is niet hetzelfde als kleedvergelijking binnen één soort en blijft behouden.

**Doel:** op een 360–430px telefoonscherm duidelijker **tegelijk** twee beschikbare, verschillende kleedfoto's kunnen zien. Houd labels, beschrijving en vergroting bereikbaar, bron/licentie/credits beschikbaar en de gebruiker weg van foutief gevulde rollen.

**Non-goals:** nieuwe vogelfoto's, AI-gegenereerde dieren, nieuw geslacht of juvenielenleeftijd afleiden, een geforceerde vluchtfoto, wijzigen van gidsbronnen, een heel nieuwe galerijrouter, accounts, backend, livegang. Meerdere foto's binnen één geslachtsrol plus een verwijzing naar de hoofdfoto gelden niet als een vergelijking van twee fotografisch gevulde rollen.

## UX-scope en gemaakte keuzes

1. Behoud alle bestaande Birdspot-thema-tokens en de bestaande soortdetailtab `Herkenning`. Alleen wanneer **minstens twee afzonderlijke bestaande niet-vluchtfoto's** in de kleedgroepen staan, activeert de Verenkleed-lijst `data-layout="compare"`.
2. Toon dan de kleedrollen in **twee rustige kaarten naast elkaar**. Rolnaam bovenaan, foto direct daaronder, kort bijschrift zichtbaar. De volledige oorspronkelijke veldkenmerken en fotonotities blijven per kaart bereikbaar onder één toetsbare uitklapper **Kenmerken** (tikdoel minstens 44px). De foto's blijven zonder crop (`object-fit:contain`), bron-/licentie-info en fotozoom gebruiken dezelfde mechanismen.
3. Een soort met foto's uit slechts één kleedrol en een hoofdfotoverwijzing houdt de **bestaande verticale weergave**. Bij soorten met echte vergelijkbare rolbeelden verhuizen tekst-only rollen (bijvoorbeeld Jaarling, zonder foto) naar de aparte uitklapper **Andere kleden**; hun volledige bronuitleg blijft beschikbaar. Voorbeeld Kleine Bonte Specht `sp017`: mannelijke hoofdfoto boven, vrouwelijk beeld onder Verenkleed, geen extra juveniel/echte vluchtclaim.
4. Zwarte Specht `sp018` is de **visuele proefsoort**: verschillende volwassen mannetjes-, vrouwtjes- en juveniel-kopdetailbeelden naast elkaar, de bestaande echte vluchtfoto in de afzonderlijke sectie In vlucht. Dit verandert **niet** de eerder voorwaardelijke foto-oordelen: vrouwtje perspectief/500px, juveniel enkel kopdetail en gedeeltelijk afgesneden vlucht.
5. Focus en bediening blijven toegankelijk via de **bestaande foto-knop**. Bij 360/390/430/1280 mag geen horizontale pagina-overloop ontstaan. Op iedere echte bronfoto blijft zoomen/sluiten mogelijk.
6. Geen tweede bronbestand, ontdubbeling via bron/afbeeldings-ID blijft conform `tests/test_guide_poses.mjs`. Het fotosjabloon verandert niet het aantal foto's, de brongegevens of soortdeterminatielabels.

## Capability fit, afhankelijkheid en risico

- **HERGEBRUIKEN:** bestaande `plumageCard`, `guidePlumageGroups`, `fieldPhoto`, fotozoom, broninformatie, CSS-variabelen en bestaande CI.
- **AANPASSEN:** alleen kleedlijst-layout en fotovolgorde voor vergelijkbare rolgroepen.
- **NIEUW:** één beperkte CSS-modus plus een Playwright-screenshottest op vier viewports.
- **NIET TOEPASSEN:** backend/native rewrite, nieuwe fotoimport, async media-generation.

**Risico's:** kleinere beeldweergave op smalle schermen (ondervangen met zoom en juiste foto zonder crop); lange onderschriften (tekst blijft leesbaar na beeld en breekt af zonder verborgen data); oude `APP_VERSION` 1.27.7 in onuitgebrachte featurebranch (bij latere release opnieuw unieke cacheversie en serviceworker-upgrade testen). Het is geen nieuw productie-/publiek checkpoint.

## Acceptatietests en statusgrens

- **Regels/bron:** Node `tests/test_guide_poses.mjs` controleert juiste role-conditional, 'foto eerst', vlucht en anti-duplicaat.
- **Browser/UX:** `tests/test_plumage_compare_layout.py` test op 360/390/430/1280: rolkaarten in dezelfde rij, twee CSS-gridkolommen, gedecodeerde echte lokale WebP's, geen dubbele foto, geen overflow, zoom opent/sluit, negatieve guard voor sp017. Screenshotevidence op 390px.
- **Bestaande regressie:** oude soort-, vlucht-, fotocredit- en navigatietests moeten bij PR-triggers doorgaan. Test vorm én bediening; GitHub-green is alleen het geteste Chromium-/codebewijs.
- **Fysiek toestel:** AND-01..09 uit PR #169 nog NOT TESTED; niet afleiden uit screenshots. Bij klachten over fotoverhouding eerst op echte mobiele weergave reproduceren.

**Herstel en bronbehoud:** alleen een aparte QA-/featurebranch bovenop PR #174, commit `e0908e7d659ac6053753320546ddd30f644c267f`. PR sluiten laat bestaande `main` (`5bf67043`), review (`21ce9060`) en releasekandidaat v1.27.7 (`83c11744`) onaangetast. Geen binaire vogelbeelden of bronregisters wijzigen, geen persoonlijk localStorage/IDB raakt de test.

**Kosten-/opschalingsregister:** bestaande GitHub Actions / Playwright, gratis/betaald afhankelijk van actuele accountquota; werkelijke minuten/kosten en stoplimieten UNKNOWN; bij limiet lokaal gericht testen, geen betaald plan of publicatie zonder eigenaarbesluit.

**Kennisdelta:** hergebruik Handbook §2.1–2.6, CAP-BIRD-012/015 en L-019/L-062. Nieuw productdetail in app-PR, géén extra algemene norm. Document-DRAFT ≠ app-PASS of publieke release.

### Aanvullende screenshot-review (eigenaarssmaak nog niet bewezen)

De eerste 390px GitHub Actions-screenshot is daadwerkelijk geopend. De 2-kolomsweergave bevatte te lange, altijd zichtbare tekst en een tekst-only Jaarling-kaart; dit was nog onrustig. De vervolgbatch toont daarom eerst alleen rol/foto/kort bijschrift. Volledige tekst zit in één toegankelijk details-paneel per rol; tekst-only rollen onder Andere kleden. Deze verbetering is nog geen door eigenaar geaccepteerde visuele referentie; de nieuwe screenshot en zoom/terugactie moeten opnieuw beoordeeld worden. Geen claim van een subjectief design-PASS door alleen CSS of groene CI.

## 4 december 2026 · Aviandra-soortkaart en vergelijking in 3D

De eigenaar heeft twee interfacebeelden goedgekeurd voor UX02, UX05 en UX12. Deze stap vertrekt vanaf [PR #469](https://github.com/saddamsmit-source/Birdspot-Library/pull/469), versie 1.27.153 op `289b044d9649fe78412b688ebd995c036f7ba799`. De basis omvat de foto-gekoppelde soortkaart uit #468 en de gedeelde kleurinstellingen.

| Akkoordbeeld | Ontwerpscope | SHA-256 |
| --- | --- | --- |
| [Aviandra Pimpelmees met Koolmeesvergelijking.png](https://chatgpt.com/library?file_id=libfile_5f0fb8eef2e881919191fcee447071d9&account_id=personal) | UX02 · D078. Eén gouden vergelijkingang onder de foto-uitleg en vóór de audio op mobiel. | `317fb8eb9ea2f513a16f7288b628a28f17673c21ae89fbb5941680a56bd79a7c` |
| [Pimpelmees en koolmees in 3D.png](https://chatgpt.com/library?file_id=libfile_dbc26043bc7c819182acd72ab59a3d35&account_id=personal) | UX05 · D008/D009 en UX12 · D018. Modi, gelijke beeldvakken, gezamenlijke bediening en snel verschil. | `3089df0af0bdec63f950487b9e4a1eca818cb7f6026b7801fb0db6e8d3a2c5c5` |

De bestaande gidsfoto, geluidsregistratie, gecontroleerde kenmerkrijen en vrijgegeven volwassen GLB-bestanden leveren de inhoud. De twee 3D-vakken kaderen elk model op zijn eigen geometrie en delen standaard de kijkrichting en zoom. De weergave bevat geen maatschaal. De 3D-modellen laden op aanvraag en gebruiken de bestaande offlinecache. Bij een onbeschikbaar model, ontbrekend WebGL of een laadfout opent de gebruiker Foto’s vanuit de melding. Beeldparen, browsers, F-controles en het fysieke toestel hebben afzonderlijk bewijs in PR #470.

Een gecontroleerd paar met rustende vogels krijgt Portret als er geen gedeelde fotovariant is. De vergelijking gebruikt daarvoor de bestaande goedgekeurde foto's en credits, zonder geslacht of leeftijd af te leiden. Bij een gekozen rol zonder foto blijft de rolmelding zichtbaar. Tjiftjaf en Fitis toetsen dit op 320 CSS-px.

## 4 december 2026 · Soorten afronden in vier stappen

De vervolgronde bouwt op de geteste `ff78e2cd76d911351415f41753932b0c63a986e3` (1.27.155, 60 CI-controles). De bestaande concept-PR #470 en de daaronder geïntegreerde #469 blijven het werkspoor. Het vaste adres serveert de afgeschermde herstelbuild 1.27.145 (`72cab4e1600e480f5899fc010ca5801029923c21`).

| Akkoordbeeld | Toepassing | SHA-256 |
|---|---|---|
| [Pimpelmees in de Aviandra-app.png](https://chatgpt.com/library?file_id=libfile_8ca073207fbc8191b4c28fe2206974a5&account_id=personal) | UX02 · D078. Gidsfoto’s, uitleg, goudomrande vergelijkingskaart en losse 3D-knop. | `6f84cc06ba0461ad00fca244ff57e72ed579a3ec6abac11a4ef8fc777fd0b9f0` |
| [Vergelijk juveniele pimpelmees en koolmees.png](https://chatgpt.com/library?file_id=libfile_7740fa656a2c819198190e3716afe2b8&account_id=personal) | UX05 · D008/D009. Gelijke fotovakken, rolkeuze, Wijzig soort onder de vakken en Snel verschil. | `0bbb2f53cc5652f9c07818ade8f0b8d32093de771c00935eddca749b3e37c6ff` |
| [Vergelijk Matkop en Glanskop.png](https://chatgpt.com/library?file_id=libfile_4c752b4473f881918c848f447018f995&account_id=personal) | UX05 · herkenningspunten per foto. Wang opent standaard bij de gecontroleerde portretten. | `026418ab59f6c821aa4b2c847076407836b1d23ebef6ee5e10dccee845b3f9e6` |
| [Pimpelmees en koolmees in 3D.png](https://chatgpt.com/library?file_id=libfile_dbc26043bc7c819182acd72ab59a3d35&account_id=personal) | UX12 · D018. Bestaande volwassen modellen, gelijke beeldvakken, gekoppelde bediening en aanzichten. | `3089df0af0bdec63f950487b9e4a1eca818cb7f6026b7801fb0db6e8d3a2c5c5` |

De drie vergelijkingsmodi volgen de aanvullende eigenaarafspraak. De standaardgalerij toont de bestaande drie gidsbeelden van Pimpelmees. Het extra zijaanzicht is beschikbaar in de bestaande zesfotoproef. Foto’s, broninformatie, teksten en het F3/REV2-register blijven herleidbaar naar de bestaande registraties. Voor de 3D-vergelijking gebruiken we de twee bestaande GLB-bestanden met hun modelvermelding en oorspronkelijke Artlist- en Tripo-herkomst. Artlist-credits voor 3D in deze ronde zijn 0.

### Fotoherkenningspunten

| Paar | Gebruikte gidsfoto’s | Gecontroleerde plaatsing |
|---|---|---|
| Matkop en Glanskop | `sp031.webp` (Francis Franklin, CC BY-SA 3.0) en `sp032.webp` (PeterRohrbeck, CC BY-SA 4.0) | Beide zijaanzichten bij **Wang**, **Vleugel** en **Kruin**. Bij **Snavelbasis** toont de Matkop een markering. Het lichte puntje is bij de Glanskop onvoldoende scherp af te lezen. Beide teksten blijven bereikbaar. |
| Goudhaantje en Vuurgoudhaan | `sp063.webp` en `sp064.webp` (Alexis Lours, CC BY 4.0) | **Wenkbrauw** markeert dezelfde streek boven het oog en **Oogstreek** markeert de oogtekening. Tekst volgt het bestaande gecontroleerde koptekeningpaar. |

Elke ring ligt vast ten opzichte van het ongecropte appbestand. De bestandsidentiteiten zijn vastgelegd met SHA-256 in `guidePhotoFeatures.js` en in de browsertest geverifieerd. De ring in de vergroting volgt dezelfde afmetingen en draaiing als de foto. De gekozen uitleg blijft staan wanneer een andere variant of een onbeschikbaar beeld geen veilige positie heeft. Beide wangen worden uitgelicht. De bijschriften beschrijven wat deze foto's tonen, met de bestaande gidskenmerken als basis. De roep en aanvullende kenmerken blijven nodig voor determinatie.

### Definitieve 4K-set aanleveren

De zes bestaande proefbeelden blijven beschikbaar via `?soort=sp030&fotoproef=pimpelmees`. Voor een definitieve set levert de eigenaar minstens de gewenste **Portret**, **Zijaanzicht**, **Juveniel** en **In vlucht** aan, inclusief maker of herkomst, gebruiksrecht en vrijgave per opname. Leg de kijkrichting, bevestigde leeftijd, bevestigd geslacht en kleed apart vast. Voeg een beeldbeschrijving, herkenningsuitleg en bij AI een herkomstregistratie toe. Een onbekend veld blijft leeg.

Per definitief bestand komen drie gelijk gekadreerde uitgaven onder `assets/species/`: het 4K-bestand, een lichte voorvertoning en een kleine miniatuur. Registreer per soort `released: true` en `photos` in `GUIDE_RELEASED_PHOTO_SETS` van `guideHeroSets.js` na expliciete vrijgave. Een fotorecord heeft `image`, `preview`, `thumb`, `width`, `height`, `author`, `license`, `alt` en `note`, plus `source`, `view`, `age`, `sex`, `plumage`, `flight` en `aiGenerated` waar bekend. De gewone kaart gebruikt eerst de lichte voorvertoning. De kijker laadt 4K bij openen en toont bij onbeschikbaar 4K de voorvertoning met een melding. Neem de lichte bestanden op in de bestaande gidscache wanneer de set wordt vrijgegeven.

F3-R47 blijft de afgeronde eerste inhoudsronde. De herbeoordeling loopt verder volgens het bestaande F3/REV2-register en de vastgelegde bron- en eigenaarbesluiten. De huidige proef voegt plaatsingen toe in de interface. De bestaande voortgangs- en rechtenstatussen blijven versieerbaar in hun eigen register.
