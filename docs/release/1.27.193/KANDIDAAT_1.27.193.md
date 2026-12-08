# Aviandra 1.27.193 · Goedgekeurde soortinformatie sp001–sp011

Integratiekandidaat voor de catalogusrondes B01–B05. Publieke vrijgave en vast PWA-adres: **HOLD**.

| | |
|---|---|
| Appbasis en herstelpunt | 1.27.189 · `a3b80e0f24dd4cc6971147cfe4ef83815d8176e4` (vast testadres; tak `codex/aviandra-goudlogo-20261208`, #497) |
| Gegevensbron | PR #490 · cumulatief werkcheckpoint `b62b90f52d961863f2cfcbb3fad0dd2e25d65b05` (B01–B05 geaccepteerd, 11/597) |
| Niet opgenomen | sp012 Kerkuil (B06/B06-R1, afzonderlijk akkoord) |
| Tak | `claude/aviandra-soortinfo-b01-b05-20261208` |

## Werkwijze

De zes gegevensbestanden zijn op de appbasis identiek aan de basis van #490 (`9a90191`). Ook tussen 1.27.189 en de kop van #500 (`2023bd7`) zijn ze ongewijzigd. De overname is daarom de bestandsinhoud van `b62b90f` voor:

`src/data/species.js`, `tools/species/species_life.json` → `src/data/speciesLife.js`, `tools/kennisbaseline/knowledge.json` → `src/data/speciesKnowledge.js`, `src/features/species/guideComparisons.js`.

`build_life.py` en `build_knowledge.py --check` reproduceren de afgeleide bestanden zonder verschil. Alleen de soortrecords sp001–sp011 wijzigen (597-vergelijking). Geen kaartdata: B01-8 blijft open. Verder alleen `APP_VERSION` 1.27.193 in `sw.js`, zodat geïnstalleerde apps de nieuwe gegevens ophalen.

## Per soort: overgenomen en al gelijk

| ID | Soort | Overgenomen in `species.js` | Overgenomen in leefwijze | Kennisprofiel | Vergelijkingen | Al gelijk in de doelbuild |
|---|---|---|---|---|---|---|
| sp001 | Stadsduif | `regions`, `fieldmarks`, `size.length`, `size.wingspan`, `size.weight`, `plumage.adult_m`, `plumage.juv`, `distribution` | — | geen profiel | — | `status`, `months`, `frequency`, `breeding` |
| sp002 | Houtduif | `fieldmarks`, `size.wingspan`, `size.weight`, `plumage.adult_m`, `plumage.juv` | `migration`, `voice` | gewijzigd: similar, detail, voice, basis, status, life, open, discrepancies | — | `regions`, `size.length`, `similarSexes`, `distribution`, `status`, `statusExtra`, `months`, `frequency`, `breeding` |
| sp003 | Holenduif | `size.length`, `size.wingspan`, `plumage.adult_m`, `plumage.juv`, `distribution` | `breeding.broods`, `migration` | gewijzigd: similar, detail, basis, habitat, status, life, discrepancies, open | — | `regions`, `fieldmarks`, `size.weight`, `similarSexes`, `status`, `months`, `frequency`, `breeding` |
| sp004 | Turkse Tortel | `fieldmarks`, `size.length`, `plumage.adult_m`, `plumage.juv`, `distribution` | `breeding.period`, `breeding.incubation`, `breeding.fledging`, `breeding.months`, `diet`, `migration` | gewijzigd: summary, keyMarks, caution, critical, similar, detail, basis, status, life, discrepancies, open | — | `regions`, `size.wingspan`, `size.weight`, `similarSexes`, `status`, `months`, `frequency`, `breeding` |
| sp005 | Buizerd | `fieldmarks`, `plumage.adult_m`, `plumage.juv` | `diet`, `migration` | gewijzigd: critical, similar, detail, status, life, discrepancies, open | — | `regions`, `size.length`, `size.wingspan`, `size.weight`, `guideReview.date`, `guideReview.similarSexes`, `guideReview.dimensions`, `guideReview.sources`, `distribution`, `status`, `statusExtra`, `months`, `frequency`, `breeding` |
| sp006 | Sperwer | `plumage.adult_m`, `plumage.adult_f`, `plumage.juv` | `breeding.eggs`, `migration` | gewijzigd: caution, critical, similar, detail, status, life, discrepancies, open | — | `regions`, `fieldmarks`, `size.length`, `size.wingspan`, `size.weight`, `guideReview.date`, `guideReview.dimensions`, `guideReview.sources`, `distribution`, `status`, `statusExtra`, `months`, `frequency`, `breeding` |
| sp007 | Havik | `regions`, `plumage.adult_m`, `plumage.adult_f`, `plumage.juv`, `distribution` | `migration` | gewijzigd: keyMarks, critical, similar, detail, habitat, status, life, discrepancies, open | Slechtvalk en Havik · juveniel | `fieldmarks`, `size.length`, `size.wingspan`, `size.weight`, `guideReview.date`, `guideReview.dimensions`, `guideReview.sources`, `status`, `months`, `frequency`, `breeding` |
| sp008 | Torenvalk | `plumage.adult_f`, `plumage.juv` | `breeding.incubation`, `breeding.fledging`, `migration` | gewijzigd: caution, critical, similar, detail, status, life, discrepancies, open | Torenvalk en Slechtvalk · juveniel | `regions`, `fieldmarks`, `size.length`, `size.wingspan`, `size.weight`, `plumage.adult_m`, `photoTip`, `guideReview.date`, `guideReview.similarSexes`, `guideReview.dimensions`, `guideReview.sources`, `distribution`, `status`, `statusExtra`, `months`, `frequency`, `breeding`, `redList` |
| sp009 | Slechtvalk | `regions`, `fieldmarks`, `plumage.juv` | `migration` | gewijzigd: keyMarks, critical, similar, detail, habitat, status, life, open | Torenvalk en Slechtvalk · juveniel; Slechtvalk en Havik · juveniel | `size.length`, `size.wingspan`, `size.weight`, `plumage.adult_m`, `photoTip`, `guideReview.date`, `guideReview.similarSexes`, `guideReview.dimensions`, `guideReview.sources`, `distribution`, `status`, `statusExtra`, `months`, `frequency`, `breeding` |
| sp010 | Rode Wouw | `regions`, `fieldmarks`, `size.length`, `size.wingspan`, `size.weight`, `plumage.adult_m`, `plumage.juv`, `distribution` | `breeding.nest`, `breeding.eggs`, `breeding.incubation`, `breeding.fledging`, `diet`, `migration`, `voice` | geen profiel | Rode Wouw en Zwarte Wouw · volwassen · van onderen in vlucht; Rode Wouw en Zwarte Wouw · volwassen · van boven en in zit; Rode Wouw en Zwarte Wouw · jong (eerste jaar) · van onderen en in zit | `status`, `statusExtra`, `months`, `frequency`, `breeding` |
| sp011 | Zwarte Wouw | `regions`, `fieldmarks`, `size.length`, `size.wingspan`, `size.weight`, `plumage.adult_m`, `plumage.juv`, `plumage.jaarling`, `distribution` | `breeding.nest`, `breeding.incubation`, `breeding.fledging`, `diet`, `behaviour`, `migration`, `voice` | geen profiel | Rode Wouw en Zwarte Wouw · volwassen · van onderen in vlucht; Rode Wouw en Zwarte Wouw · volwassen · van boven en in zit; Rode Wouw en Zwarte Wouw · jong (eerste jaar) · van onderen en in zit | `status`, `statusExtra`, `months`, `frequency`, `breeding` |

## Waar de nieuwe informatie zichtbaar is

Gemeten in de browser op 390 px (en 320 px): tekst per tabblad met alle uitklapdelen open, en elke vergelijkingssuggestie geopend.

| ID | Zichtbaar in de app (veld: tabblad) |
|---|---|
| sp001 | species.distribution: Waar; species.fieldmarks: Herkenning; species.plumage.adult_m: Herkenning; species.plumage.juv: Herkenning; species.regions: Waar; species.size.length: Herkenning; species.size.weight: Herkenning; species.size.wingspan: Herkenning |
| sp002 | knowledge.detail: Herkenning; knowledge.life: Leefwijze; knowledge.similar: Vergelijken; knowledge.status: Leefwijze; knowledge.voice: Herkenning; life.migration: Leefwijze; species.fieldmarks: Herkenning; species.plumage.adult_m: Herkenning; species.plumage.juv: Herkenning; species.size.weight: Herkenning; species.size.wingspan: Herkenning |
| sp003 | knowledge.detail: Herkenning; knowledge.habitat: Waar; knowledge.life: Leefwijze; knowledge.similar: Vergelijken; knowledge.status: Leefwijze; life.breeding: Leefwijze; life.migration: Leefwijze; species.distribution: Waar; species.plumage.adult_m: Herkenning; species.plumage.juv: Herkenning; species.size.length: Herkenning; species.size.wingspan: Herkenning |
| sp004 | knowledge.caution: Herkenning; knowledge.critical: Herkenning/Vergelijken; knowledge.detail: Herkenning; knowledge.keyMarks: Herkenning; knowledge.life: Leefwijze; knowledge.similar: Vergelijken; knowledge.status: Leefwijze; knowledge.summary: Herkenning; life.breeding: Leefwijze; life.diet: Leefwijze; life.migration: Leefwijze; species.distribution: Waar; species.fieldmarks: Herkenning; species.plumage.adult_m: Herkenning; species.plumage.juv: Herkenning; species.size.length: Herkenning |
| sp005 | knowledge.critical: Herkenning; knowledge.detail: Herkenning; knowledge.life: Leefwijze; knowledge.similar: Vergelijken; knowledge.status: Leefwijze; life.diet: Leefwijze; life.migration: Leefwijze; species.fieldmarks: Herkenning; species.plumage.adult_m: Herkenning; species.plumage.juv: Herkenning |
| sp006 | knowledge.caution: Herkenning; knowledge.critical: Herkenning; knowledge.detail: Herkenning; knowledge.life: Leefwijze; knowledge.similar: Vergelijken; knowledge.status: Leefwijze; life.migration: Leefwijze; species.plumage.adult_f: Herkenning; species.plumage.adult_m: Herkenning; species.plumage.juv: Herkenning |
| sp007 | knowledge.critical: Herkenning; knowledge.detail: Herkenning; knowledge.habitat: Waar; knowledge.keyMarks: Herkenning; knowledge.life: Leefwijze; knowledge.similar: Vergelijken; knowledge.status: Leefwijze; life.migration: Leefwijze; species.distribution: Waar; species.plumage.adult_f: Herkenning; species.plumage.adult_m: Herkenning; species.plumage.juv: Herkenning; species.regions: Waar |
| sp008 | knowledge.caution: Herkenning; knowledge.critical: Herkenning; knowledge.detail: Herkenning; knowledge.life: Leefwijze; knowledge.similar: Vergelijken; knowledge.status: Leefwijze; life.breeding: Leefwijze; life.migration: Leefwijze; species.plumage.adult_f: Herkenning; species.plumage.juv: Herkenning |
| sp009 | knowledge.critical: Herkenning; knowledge.detail: Herkenning; knowledge.habitat: Waar; knowledge.keyMarks: Herkenning; knowledge.life: Leefwijze; knowledge.similar: Vergelijken; knowledge.status: Leefwijze; life.migration: Leefwijze; species.fieldmarks: Herkenning; species.plumage.juv: Herkenning; species.regions: Waar |
| sp010 | life.breeding: Leefwijze; life.diet: Leefwijze; life.migration: Leefwijze; life.voice: Herkenning; species.distribution: Waar; species.fieldmarks: Herkenning; species.plumage.adult_m: Herkenning; species.plumage.juv: Herkenning; species.regions: Waar; species.size.length: Herkenning; species.size.weight: Herkenning; species.size.wingspan: Herkenning |
| sp011 | life.behaviour: Leefwijze; life.breeding: Leefwijze; life.diet: Leefwijze; life.migration: Leefwijze; life.voice: Herkenning; species.distribution: Waar; species.fieldmarks: Herkenning; species.plumage.adult_m: Herkenning; species.plumage.jaarling: Herkenning; species.plumage.juv: Herkenning/Vergelijken; species.size.length: Herkenning; species.size.weight: Herkenning; species.size.wingspan: Herkenning |

Gewijzigde of nieuwe vergelijkingen, beide richtingen op 320 en 390 px zichtbaar, 0 paginafouten, geen overloop: Rode Wouw ↔ Zwarte Wouw (drie tekstparen, nieuw), Torenvalk ↔ Slechtvalk juveniel, Slechtvalk ↔ Havik juveniel. Eerste suggestie Rode Wouw = Zwarte Wouw en omgekeerd (was geen). Stadsduif krijgt Turkse Tortel als derde suggestie en omgekeerd als vierde.

Bewijsbeelden in `bewijs/`: Rode Wouw spanwijdte ca. 145–170 cm (Herkenning), Zwarte Wouw voorkomen (Waar → Leefgebied), Rode Wouw ↔ Zwarte Wouw in beide richtingen.

## Akkoord gegeven zonder plek in de app

| Gegeven | Veld | Beperking | Besluit / gevolg |
|---|---|---|---|
| Doñana-gemiddelden Zwarte Wouw (man 796,1 g, vrouw 914,7 g) | `size.weight` sp011 | Eén gewichtsbereik per soort | Eigenaarbesluit B05-4: appbereik blijft mannetjes; gemiddelden in dossier B05 |
| Bronverantwoording kennisprofielen (`basis`, `discrepancies`, `open`, `critical[].diagnostic`) | `speciesKnowledge.js` sp002–sp009 | De soortkaart heeft voor deze velden geen weergave (ook op 1.27.189) | Opgenomen in de data; zichtbaar in de catalogusdossiers |
| Leefwijze-geluid Houtduif | `life.voice` sp002 | Een bronvast kennisprofiel-geluid gaat voor (`detailSections.js` r. 580) | Kennisprofielgeluid wordt getoond; `life.voice` blijft terugval |
| Stadsduif-kennisprofiel | — | KB-01, H3-01 | B01-2: blijft voorstel |
| Kennisprofielen Rode en Zwarte Wouw | — | KB-01: geen gidsfoto | Inhoud staat in soortvelden en leefwijze |
| Kaartcorrecties | kaartlagen | B01-8 open | Geen kaartdata gewijzigd |
| Rode Wouw maanden | lijstveld `months` | Gegenereerd uit centrale vogellijst | B04-4: lijst mrt–okt; soorttekst noemt trek tot november |
| Herhaalde bovenste vergelijkingstabel | weergave | Bestaand vergelijkingsontwerp | B05-6 open |

## Afgeleide effecten

- Vogel vinden: geen maatklasse verandert (`size.length` → klassen gelijk voor alle 11).
- Leefgebiedfilter Soorten volgt `regions`: o.a. Stadsduif + Boerenland, Zwarte Wouw + Bos, Rode Wouw met Heide (B04-6).
- Taal: Engels en Duits tonen de vertaalde bediening; Nederlandse soortteksten staan zoals voorheen met `lang="nl"`. 0 paginafouten, geen overloop.

## Verificatie

Zie de concept-PR voor de eind-SHA, GitHub-controles en de afgeschermde preview.

| Controle | Uitkomst |
|---|---|
| Node `tests/*.mjs` | 77/77 |
| Generatoren | gelijk aan de bron; 108 kennisprofielen |
| 597 soorten t.o.v. 1.27.189 | records alleen sp001–sp011; suggesties alleen sp001, sp004, sp010, sp011; 0 fouten |
| Browser per soort | zie boven |
| Fysiek toestel, geïnstalleerde PWA | NIET GETEST |
