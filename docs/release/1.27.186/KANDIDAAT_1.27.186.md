# Aviandra 1.27.186 · Filters in Vogel vinden

De bouwbasis en het herstelpunt voor deze wijziging zijn [PR #494](https://github.com/saddamsmit-source/Birdspot-Library/pull/494), versie 1.27.185, commit `1cd6613d235a167dab3f1ffbaf5f36608c1fbc91`. Het vrijgaveherstelpunt is PR #488, versie 1.27.180, commit `05893eb692478e8260fa1c677528a7f32e217c94`.

## Bediening en rangschikking

- Habitat staat als eerste inklapbare groep onder de uiterlijke kenmerken. De acht keuzes omvatten onder meer zoet water en oevers, riet en moeras en kust en wad.
- Staart bevat drie lengtes en vier vormen. Lengte en vorm zijn tegelijk te kiezen. De vormknoppen hebben een lijnicoon en een tekstlabel.
- Gedrag biedt acht keuzes, waaronder duiken, klimmen langs een boomstam, bidden, grondfoerageren en insecten vangen in de vlucht.
- Habitat en Gedrag ondersteunen twee keuzes per groep, elk met een vinkje en een kader. Een derde tik toont een melding bij de betreffende groep. Elke groep levert één punt bij een bevestigde overeenkomst. Resultaatkaarten noemen uitsluitend de gekozen waarden die voor die soort zijn onderbouwd. Een ontbrekend contextkenmerk telt neutraal mee.
- De route blijft lokaal bruikbaar en toont maximaal vier bestaande soorten. Teruggaan vanaf een resultaat herstelt keuzes, open groepen en focus. De nieuwe bediening is beschikbaar in Nederlands, Engels en Duits.

## Catalogusdekking

De [determinatieset](../../../src/data/identificationTraits.js) bevat 25 soorten. Iedere getoonde keuze heeft minimaal één controleerbare koppeling. Iedere soort heeft bronlinks in hetzelfde record. De soortencontrole op [PR #490](https://github.com/saddamsmit-source/Birdspot-Library/pull/490) loopt door op de eigen branch.

De rechte en afgeronde staartpunten bij Turkse Tortel zijn gedocumenteerde aanzichten. De staartlengte van de Merel gebruikt de veldinschatting voor dezelfde ondersoort. Bij Pijlstaart is de puntige vorm opgenomen. De lengte is het duidelijkst in het prachtkleed en krijgt in deze kandidaat geen afzonderlijke waarde voor die soort. [Turkse Tortel](https://www.allaboutbirds.org/guide/Eurasian_collared-dove/id) · [Merel, ondersoort](https://www.nzbirdsonline.org.nz/species/eurasian-blackbird) · [Merel, veldinschatting](https://datastore.landcareresearch.co.nz/dataset/3dc191d4-e902-486d-8b6c-6daf2cd7d543/resource/8c7dab45-00e2-4959-aea7-1b8739c5ae44/download/cusersmacleodcgoogle-drivenzgbs_sharedgraphicsgbs-contact-sheetsnzgbs_contact_sheet_1.3.pdf#page=3) · [Pijlstaart](https://www.allaboutbirds.org/guide/Northern_Pintail/id/)

## Verificatie op de kandidaat

| Controle | Reproduceerbaar bewijs |
| --- | --- |
| Onderbouwing, gecombineerde staartkeuzes, contextpunten en korte resultatenlijst | `node --test tests/test_identification_traits.mjs` |
| Mobiele bediening, minimaal 44 CSS-px, licht, medium en donker, contrast, toetsenbord, derde keuze, terugkeer, focus en offline herstart | `python tests/test_aviandra_vervolg.py --proof-dir tests/screenshots/vervolg185` |
| Bestaande Home-route, Zoeken, determinatie, profiel en Waar | `python tests/test_aviandra_review.py --only integration` |
| Upgrade met gegevens van 1.27.185 | `python tests/test_release_upgrade.py --base 1cd6613d235a167dab3f1ffbaf5f36608c1fbc91` |
| Fysieke Samsung in Chrome, geïnstalleerde PWA en TalkBack | NIET GETEST |

De eind-SHA, GitHub-controles en het actuele bewijs staan in [de concept-PR](https://github.com/saddamsmit-source/Birdspot-Library/pull/495).

De vaste app-URL en publieke vrijgave staan op **HOLD**.
