# Verspreidingskaart per soort

In **Soorten → vogel → Waar** staat de openbare soortkaart boven **Jouw plekken**. De soortkaart is een lokale, statische SVG. **Toon op de kaart** en de plekknoppen blijven de persoonlijke kaart openen, gefilterd op soort of plek. De gids vraagt bij het tekenen geen locatie op en verstuurt geen persoonlijke waarnemingen.

## Herkomst en afbakening

- Waarnemingen uit **EOD – eBird Observation Dataset**, Imani et al. (2026), Cornell Lab of Ornithology, via GBIF geraadpleegd op 2026-11-08. Selectie uit 2020–2025, Nederland, aanwezige exemplaren, coördinaten zonder door GBIF gemarkeerde geografische problemen, uitsluitend CC BY 4.0. De waarnemingen zijn geaggregeerd en omgezet naar een lokale kaartlaag. [Dataset en auteurs](https://doi.org/10.15468/aomfnb) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- Landgrenzen en binnenwater uit Natural Earth 1:10m, publiek domein. Omgezet naar Web Mercator en vereenvoudigd voor het mobiele overzicht. [Kaartbestanden](https://github.com/nvkelso/natural-earth-vector/tree/master/geojson) · [Gebruiksvoorwaarden](https://www.naturalearthdata.com/about/terms-of-use/)
- Kaartcellen van ongeveer 24 km breed in Nederland. Een cel wordt getoond vanaf vijf records, en een kaart vanaf drie zichtbare cellen. De bron bepaalt welke waarnemingen publiek zijn. Dwaalgasten, ontsnapte en historische soorten krijgen geen laag. Voor onvoldoende onderbouwing toont de gids een melding. De bron kan meldingen op populaire telplekken oververtegenwoordigen. De laag beschrijft vastgelegde waarnemingsgebieden uit alle seizoenen. De kaart toont per vak een klasse van het aantal openbare meldingen. Ook in een leeg vak kan de soort voorkomen. De klasse geeft geen populatieaantal, trefkans, nestlocatie of exacte waarnemingslocatie weer.
- Deze momentopname toont een kaart voor 292 van de 597 soorten. Van de 319 soorten in de geselecteerde categorieën haalden 27 de drempel niet.

## Legenda en telling

| Kaartteken | Openbare meldingen per vak |
|---|---:|
| Leeg | 0–4 |
| Klein, geel | 5–24 |
| Middelklein, geeloranje | 25–99 |
| Middelgroot, donkeroranje | 100–499 |
| Groot, rood | 500 of meer |

Alle vakken hebben dezelfde ruimtelijke schaal. De grootte en tint van de ronde stip tonen de meldingsklasse. De stip staat in het midden van het vak en vat meldingen in dat hele vak samen. De kleur loopt van geel bij weinig meldingen naar rood bij veel meldingen. De hoofdstatus staat apart als tekst. De legenda gebruikt dezelfde symbolen als de kaart. De aantallen zijn samengevoegd over 2020–2025 en volgen de bestaande bronfilters. Er is geen correctie voor ongelijke telinspanning.

## Dataset opnieuw bouwen

Installeer `mapbox-vector-tile` en voer uit vanuit de repo-root met Node.js beschikbaar.

```sh
python tools/species/build_distribution.py /pad/naar/download-cache
```

Gebruik voor een nieuwe momentopname een lege cachemap. De generator koppelt op wetenschappelijke naam en GBIF-soortsleutel, vergelijkt het aantal records in de kaarttegel met de bijbehorende zoekopdracht en stopt bij onopgeloste fouten. Voor Witvleugelstern en Witwangstern kunnen de vakken van de GBIF-tegel afwijken van de vakken op basis van de openbare coördinaten, ook bij een gelijk landelijk totaal. Voor deze twee soorten gebruikt de generator daarom de directe telling met dezelfde filters. Daarmee blijven alle vakken uit de vorige kaart behouden. Het gebundelde bestand bevat per soort de bron-ID en paren van vakindex en meldingentotaal voor de zichtbare vakken. Nieuwe tussencaches hebben de suffix `-counts.json`, zodat oude caches zonder aantallen niet worden ingelezen. Het bevat geen ruwe waarnemingen. Noteer bij een volgende datasetversie de gegevensperiode en raadpleegdatum, controleer de bronlicentie opnieuw en verhoog de serviceworkerversie.

## Functiekaart en learning

- CAP-BIRD-012, L-019. De maandbalk in **Leefwijze** toont aanwezigheid met de bestaande statuskleuren. Vanaf 1.16.6 zit de rode broedlijn direct onder de maandletters en loopt hij door over aangrenzende broedmaanden. De eerdere roze lijn bleef bij 201 soorten weg doordat alleen het losse veld `months` werd gelezen. De generator gebruikt nu ook eenduidige bereiken uit de bestaande broedtekst. Hergebruik deze afleiding als één bron voor tekst en kalender. De soortdetailtest toetst Pimpelmees (afgeleid bereik), Boerenzwaluw (expliciet bereik) en Rotgans (geen broedlijn).
- CAP-BIRD-012, relatie met CAP-BIRD-024 en CAP-BIRD-025. De soortkaart voegt landelijke broninformatie toe aan de gids. De private kaart behoudt de eigen navigatie, filters en pins. De lokale soortlaag is gecachet voor gebruik na offline herstart. Dit maakt de online achtergrondtegels van de persoonlijke kaart niet offline.
- L-019, L-039, L-027. Hergebruik een brongecontroleerde, afgeleide laag voor vaste gidsinhoud, met eigen legenda en een expliciete lege staat. Houd die gegevens gescheiden van persoonlijke records en voeg de gebundelde module toe aan de versiegebonden appcache.

- L-003 en CAP-BIRD-012. Versie 1.16.4 gebruikte kobaltblauw op lichte kaarten en lichter blauw op donkere kaarten. De berekende contrastverhouding in het vol gevulde deel ging van ongeveer 1,8:1 naar 3,3–4,6:1 tegenover land en water. Op 390 px gecontroleerd voor Rietgors in beide thema’s.
- In 1.16.5 volgde de wolk de statuskleur van de maandlegenda. De huidige kaart heeft een vaste meldingsschaal voor alle soorten. De soortdetailtest controleert bij Rietgors en Boerenzwaluw dat kaart en kaartlegenda dezelfde meldingskleuren gebruiken.

- CAP-BIRD-012, L-017, L-019. De kaart bewaart nu de onderliggende meldingentotalen per vak. De legenda en de kaart gebruiken dezelfde grenzen en symbolen. Test de klassen tegen de brondata en behoud het onderscheid tussen een lage meldingsfrequentie en weinig vogels. De persoonlijke kaart en de offline gidsroute zijn afzonderlijk gecontroleerd.

## Maandkaart · 1.27.144

| Laag | Bron, periode en dekking | Kaartwaarde |
|---|---|---|
| Waarnemingen | Imani et al., EOD – eBird Observation Dataset via [GBIF](https://doi.org/10.15468/aomfnb), CC BY 4.0. Nederland 2020–2025. De proef omvat Pimpelmees, Boerenzwaluw en Smient. | Openbare aanwezigheidsrecords per maand en vak van circa 24 km. |
| Broedkaart | Visser et al., NIOO-KNAW / SPI-Birds [nestkastmonitoring](https://doi.org/10.15468/n3rm4u), CC BY 4.0. Vier beschikbare onderzoeksrecords per soort in 2023 voor Pimpelmees en Koolmees. Na aggregatie en uitsnede zijn twee kaartvakken per soort zichtbaar. | Som van gepubliceerde broedpaartellingen binnen het vak. |
| Overwintering | Devos et al., [INBO Watervogels via GBIF](https://doi.org/10.15468/lj0udq), CC0 1.0. Smient in de Vlaamse wetlands binnen het kaartvenster, oktober–maart uit 2010–2016. | Aantal telrecords met minstens één Smient per vak en kalendermaand. |

De op 3 december 2026 geraadpleegde gegevens zijn geaggregeerd. Er worden geen nest-, privé- of individuele meldlocaties opgenomen. Voor het tonen van nul vraagt de proef minimaal dertig openbare vogelmeldingen uit dezelfde bron, maand en cel. Dit is een maat voor bronactiviteit. Een vak met één tot vier meldingen krijgt een stippelrand zonder telling. Een vak zonder soortmelding en met geringe bronactiviteit krijgt arcering. De broed- en winterlaag zijn lokale steekproeven en tonen geen landelijke afwezigheid.

De maandlaag vergelijkt de som van de GBIF-kaarttegels met het resultaat van de gelijk gefilterde zoekopdracht. De afzonderlijke monitoringlagen controleren de ontvangen recordaantallen en de meeteenheid. De oorspronkelijke jaarrondkaart blijft als aparte weergave beschikbaar. Het kaartvenster gebruikt de bestaande Natural Earth-laag. De proef maakt meldingen in Nederland zichtbaar en wintertellingen in het Vlaamse deel van het kaartvenster. Verdere gebieden volgen na broncontrole.

Herbouw vanaf de repo-root met de afhankelijkheden van de jaarrondgenerator. Gebruik voor een volgende momentopname een lege cachemap buiten de repo.

```sh
python tools/species/build_month_maps.py /pad/naar/download-cache
```

## Uitbreiding maandkaart · 1.27.164

De extra maandreeksen gebruiken dezelfde EOD-bron, filters en Nederlandse kaartvakken als de proef. Per actief soort-ID is de koppeling gecontroleerd met de opgeslagen GBIF-soortsleutel of een exacte taxonomische overeenkomst in de GBIF-backbone. Een naamwijziging telt pas mee als de backbone dezelfde soort-ID bevestigt. De som van de twaalf maandfacetten moet gelijk zijn aan het gefilterde zoekresultaat. Per maand zijn de aantallen uit de geografische tegel vergeleken met dat maandtotaal. Bij een afwijking gebruikt de bestaande generator uitsluitend de begrensde, ontdubbelde telling uit dezelfde selectie.

De nieuwe reeks krijgt een ingang zodra ten minste één maand drie kaartvakken haalt met vijf of meer openbare meldingen per vak. Alle twaalf maanden blijven dan kiesbaar. De bundel bevat vak-ID's en gecontroleerde tellingen. Vakken met één tot vier meldingen bevatten uitsluitend een aanduiding voor afscherming. De basis voor de dekkingsweergave is de gecontroleerde proef uit dezelfde bron en periode. De functie deelt geen exacte locaties, persoonsgegevens of ruwe records. **Waarnemingen**, **Jaarrondkaart**, **Broedkaart** en **Overwintering** blijven afzonderlijke bronnen of meetlagen. De losse broed- en wintersteekproeven zijn gelijk aan de proef.

Gaai, Koolmees en Havik houden de expliciet gevraagde referentietoestanden. De jaarrondkaarten staan nog in dezelfde vaste dataset. De bron bepaalt of een niet-ingedekte soort een werkende jaarrondlaag of een compacte melding krijgt.

Herbouw en controle vanaf de repo-root met Node.js en `mapbox-vector-tile` voor Python.

```sh
python tools/species/expand_month_maps.py /pad/naar/download-cache
python tools/species/expand_month_maps.py /pad/naar/download-cache --write-only
node tests/test_month_map_cells.mjs
python tests/test_aviandra_month_map.py
python tests/test_species_catalog_baseline.py
```

Gebruik voor een nieuwe bronpeiling een lege cache. `--retry-taxonomy` controleert bestaande open taxonomische koppelingen opnieuw. De catalogusproef vergelijkt de getoonde kaartstippen met de vak-ID's en classificatie van de actieve laag en maand. De beeldreferenties staan bij [het besluit per scherm](../design/AVIANDRA_MAANDKAART_REFERENTIES_2026-12-05.md).
