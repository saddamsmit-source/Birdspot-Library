# Voorstel · coördinaatgebaseerde herbouw van de soortkaarten (niet uitgevoerd)

| | |
|---|---|
| Status | VOORSTEL · apart eigenaarbesluit nodig · geen code of data gewijzigd |
| Aanleiding | B01-8: in acht onderzochte vakken (Houtduif, Holenduif, Turkse Tortel; vakken 718/782 en 1289/1353) wijkt de vaktoewijzing in jaarrond- en maandlaag af van een telling op GBIF-coördinaten met dezelfde filters. |
| Bewijs | `docs/catalogus/b01/kaartcontrole_gbif_maanden.json` |

## Wat het voorstel inhoudt

1. Vaktoewijzing voor jaarrond- en maandlagen op basis van de gepubliceerde coördinaten met `tile_xy()` uit `tools/species/build_distribution.py`, in plaats van de GBIF-tegelbinning (`bin=square`).
2. Zelfde dataset, filters, periode, drempels (≥5 per vak, ≥3 vakken) en afscherming als nu.
3. Eén nieuwe momentopname voor jaarrond- en maandlaag tegelijk, met vastgelegde raadpleegdatum.

## Wat ervoor nodig is

- Een wijziging in de generatoren: `occurrence_cells()` en `direct_cells()` zijn nu beperkt tot soorten met ≤1.000 meldingen. Grote soorten vragen een GBIF-download (aanmelding) of gepagineerde zoekopdrachten.
- Netwerktoegang tot `api.gbif.org` vanuit de bouwomgeving (in deze sessie geblokkeerd).
- Herhaling van de bestaande kaarttests en een versieverhoging bij release.

## Afweging

- Voordeel: kaart en coördinaten stemmen per vak overeen; geen meldingen in een buurvak.
- Nadeel: generatorwijziging en een volledig nieuwe momentopname voor 292 jaarrond- en 262 maandlagen; kaarten van alle soorten veranderen.
- Alternatief: niets wijzigen en de beperking in de bronvermelding van de kaart laten staan.

Einde voorstel
