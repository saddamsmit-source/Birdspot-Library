# Cataloguscontrole 597 · B30 · sp036 Groenling (*Chloris chloris*)

| | |
|---|---|
| Opdracht | Eigenaar 20-12-2026: B29-R1 afronden en B30 starten voor alleen sp036 volgens cataloguswerkwijze §7.1, inclusief aansluiting van overlappende claims in Snel herkennen, kleedteksten, kernkenmerken, samenvatting en detailteksten. Onbewezen of strijdige claims blijven open. Geen nieuwe vergelijkingsblokken, kaartdata, kaartlogica of media |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief |
| Basis | `e7a7a1fc17da7994c80c50553f4b1c27daeefa6b` (B29-afronding). Lokaal = remote = PR-head; werkboom schoon |
| Omvang | Alleen sp036: `species.js` (record), Leefwijze (`species_life.json` → `speciesLife.js`), kennisprofiel (`knowledge.json` → `speciesKnowledge.js`). Bronregister: VB_GROENLING, BZH_GROENLING en MME_GROENLING (`checked`), nieuw SOV_GROENLING en BTO_GROENLING. Ongewijzigd: vergelijkingsdata, suggesties, kaart, ontwerp, appwerking, schema, tests, generatoren, media en `APP_VERSION` |
| Status | **GEACCEPTEERD ALS CATALOGUSCHECKPOINT** op B30-R1 `64e4b9eb3594d3deb136d5a55feb35c089dc525d` (eigenaar 21-12-2026, na onafhankelijke eindcontrole; §9). CI 63/64 met eenmalige uitzondering voor deze commit (B27-8). 36/597 geaccepteerd; release HOLD |

## 1. Bronnen (gelezen 20-12-2026)

| Code | Bron | Reikwijdte | Leesstatus |
|---|---|---|---|
| VB_GROENLING | Vogelbescherming, Groenling | Nederland | live |
| SOV_GROENLING (nieuw) | Sovon, stats.sovon.nl/stats/soort/16490 (Beschrijving voorkomen; Aantallen; Trend; Broedbiologie; Oorzaken) | Nederland | live |
| BZH_GROENLING | Blasco-Zumeta & Heinze, 16490 European Greenfinch (identification, sexing, ageing, moult) | Europa | live |
| BTO_GROENLING (nieuw) | BTO BirdFacts Greenfinch (ringgegevens, broedgegevens, trend) | VK | live |
| MME_GROENLING | MME, madáradatbázis carchl (lengte 15 cm, spanwijdte 24–28 cm) | Hongarije | live; gewichtswaarden op de pagina onbruikbaar (B30-1) |
| RSPB_GROENLING | RSPB, Greenfinch (spanwijdte 26 cm in `basis.size`) | VK | **niet opnieuw gelezen** (B30-2) |
| GBIF | species/match met kingdom Animalia, class Aves: *Chloris chloris* (Linnaeus, 1758), usageKey 5845582, ACCEPTED, EXACT, Fringillidae. Zonder rijk-filter geeft GBIF "Multiple equal matches" (homoniem plantengeslacht *Chloris*) | taxonomie | live |
| ANWB | — | — | **NOT TESTED** |

Leesgrens: alle pagina's zijn gelezen via WebFetch-samenvattingen met korte letterlijke fragmenten. Er zijn geen volledige paginateksten geciteerd. Voor deze werkruimte stond geen lokale WebFetch-instelling klaar (`.claude/settings.local.json` ontbreekt; de werkruimte van B29 is niet hergebruikt). De eigenaar heeft de hosts per verzoek toegestaan: www.vogelbescherming.nl, stats.sovon.nl, www.blascozumeta.com, www.bto.org, api.gbif.org en www.mme.hu.

## 2. Claims per veld (oud → nieuw)

Legenda: **B** = bevestigd · **C** = gecorrigeerd · **O** = open.

Uitgangspunt voor overlap. Vier formuleringen staan nu overal gelijk:
- **Plaats van het geel**: "langs de handpennen en aan de buitenste staartpennen". Dit geldt in `fieldmarks`, `adult_m`, `adult_f`, `summary` en `keyMarks[1]`. VB noemt de handpennen; BZH de buitenvlaggen van handpen 6–8 en de buitenste staartpennen.
- **Snavel**: "stevig/kegelvormig en licht". Dit geldt in `fieldmarks`, `adult_m`, `summary` en `keyMarks[0]`. BZH schrijft "strong pale bill"; de bestaande fotobeschrijving noemt een "zware bleke snavel".
- **Juveniel**: "grijzer dan het vrouwtje en meer gestreept". Dit geldt in `fieldmarks`, `juv`, `keyMarks[2]` en `detail[0]` (VB).
- **Leeftijd en geslacht in de hand**: één set BZH-criteria in `jaarling`, `detail[0]` en `detail[1]`.

De bestaande test `tests/test_guide_poses.mjs` r. 243–244 eist "Stevige kegelvormige snavel" en "juveniel grijzer" in `fieldmarks`. Beide staan er nog; de tests zijn ongewijzigd. `caution`, `critical`, `similar`, `voice` en `basis` blijven inhoudelijk ongewijzigd. Daarmee blijven ook de suggesties en `test_lookalike_r09` (caution noemt Sijs en Vink; similar sp038, sp035) ongewijzigd.

| Veld (scherm) | Oud | Nieuw | Bron · vindplaats · populatie / bewijsgrens |
|---|---|---|---|
| `nameSci`, `family`, `nameEN`, `category`, `status`, `statusExtra`, `months`, `breeding`, `frequency` | *Chloris chloris* · Vinken · European Greenfinch · standvogel · Standvogel · jaarrond · jan-dec · ja · algemeen | **B** | GBIF ACCEPTED (Fringillidae); VB "merendeels standvogels"; SOV broedvogel, wintergast en doortrekker. `nameEN` niet tegen IOC getoetst (B30-10) |
| `regions` | stedelijk, agrarisch, struweel | **B** (O, B30-7) | SOV: groene wijken van dorpen en steden; kleinschalig boerenland; buiten de broedtijd open boerenland. `struweel` alleen indirect: VB noemt een nest in dicht (stekel)struikgewas |
| `redList` | geen | **B** | SOV Rode Lijst-veld "-" (legenda Rode Lijst 2017) |
| `fieldmarks` (Overzicht · Snel herkennen) | "Stevige kegelvormige snavel, forse bouw en geel langs de vleugel- en buitenstaartpennen. Mannetje helder groen, vrouwtje grijsgroen; juveniel grijzer en sterker gestreept." | **C**: "Stevige kegelvormige snavel, licht van kleur, en forse bouw; geel langs de handpennen en aan de buitenste staartpennen. Mannetje helder groen, vrouwtje grijsgroen met doffer geel; juveniel grijzer dan het vrouwtje en meer gestreept." | VB (stevige kegelvormige snavel; man helder groen met gele randen van de handpennen en gele buitenste staartpennen; vrouwtje grijzig-groen; juveniel "grijzer dan vrouwtje en meer gestreept"); BZH ("strong pale bill"; vrouwtje "duller yellow and green colours") |
| `size.length` | ca. 14–16 cm | **B** | §1.1: VB 14,5–16; BZH 14–15; MME 15 (Hongarije) |
| `size.wingspan` (Overzicht) | 24–28 cm | **ongewijzigd, O** (B30-2) | MME 24–28 cm (Hongarije) gelezen; RSPB 26 cm (enkele waarde) niet opnieuw gelezen; VB, BZH en BTO geven geen spanwijdte. Geen tweede bereik voor een gemiddelde (§1.1) |
| `size.weight` (Overzicht) | 22–34 g | **ongewijzigd, O** (B30-1) | VB en BZH geven geen gewicht. BTO (VK): volwassen vogels 27,7 ± 4,1 g, 5e–95e percentiel 24,7–30,9 g (n = 96.718); man 27,5 ± 3,6; vrouw 27,8 ± 4,5. MME noemt 84–96 g (man) en 81–96 g (vrouw), wat voor deze soort niet kan; onbruikbaar. Geen tweede uitgever (§1.1) |
| `plumage.adult_m` (Mannetje) | "Geelgroen; gele randen op vleugelpennen en staart; grijs vleugeldekveren; roze snavel" | **C**: "Helder geelgroen; opvallende gele randen langs de handpennen en gele buitenste staartpennen; grijze vleugeldekveren; stevige lichte snavel" | VB (helder groen, opvallende gele randen van de handpennen, gele buitenste staartpennen); BZH (buitenvlaggen handpen 8–6 "almost entirely yellow", staartgeel "reaching the shafts", "strong pale bill"). "Roze" staat niet in de gelezen bronnen en wijkt in overlap af van "licht" (O, B30-4). "Grijze vleugeldekveren" alleen taalkundig gecorrigeerd; de claim staat niet in de gelezen bronnen (O, B30-3) |
| `plumage.adult_f` (Vrouwtje) | "Grijsgroen met minder opvallend geel langs de vleugel en aan de staart." | **C**: "Grijsgroen en doffer dan het mannetje; minder geel langs de handpennen en aan de buitenste staartpennen." | VB (grijzig-groen); BZH (geel op handpen 8–6 "only on the outer half", staartgeel "does not reach the shafts", "duller") |
| `plumage.juv` (Juveniel) | "Grijzer met duidelijke donkere streping op borst en buik." | **C**: "Lijkt op een vrouwtje, maar grijzer en doffer, met donkere streping op boven- en onderdelen; vers verenkleed." | VB (grijzer dan vrouwtje, meer gestreept); BZH ("duller and streaked on under and upperparts", "fresh plumage"). "Alleen borst en buik" was te smal |
| `plumage.jaarling` (Jaarling) | leeg | **C (nieuw)**: eerstejaars (herfst tot het tweede voorjaar) met spitse staartpennen en vaak een ruigrens in de grote vleugeldekveren; handpendekveren met weinig of geen groene rand en zonder grijze punt. Volwassen vogels: geen ruigrens; handpendekveren met groene rand en grijze punt. **In de hand, aanvullend** | BZH ageing ("first-year … autumn of 1st year to spring of 2nd year"; ruigrens "usually at the greater coverts"; volwassen "easier to see in males"). Grens: in de hand |
| `plumage.breeding`, `winter`, `eclipse` | leeg | **B (leeg)** | Geen sp036-regel in `seasonal_plumage.json`; geen seizoensverschil in de gelezen bronnen |
| `distribution` (Waar) | "Heel Nederland; struwelen, parken, tuinen en akkers" | **C**: verspreid over bijna heel Nederland, relatief talrijk in groene wijken van dorpen en steden, plaatselijk in kleinschalig boerenland en jonge aanplant; mijdt zeer open gebied en aaneengesloten bos. 58.000–90.000 broedparen (2018–2020). Buiten de broedtijd op voedselrijke plekken in open boerenland, ook op akkers en braakliggende terreinen. Geschat wintermaximum 200.000–400.000 vogels (2012/13–2014/15) | SOV Broedtijd, Buiten broedtijd en Aantallen; VB (buiten het broedseizoen akkers en braakliggende terreinen; aantallen gelijk aan SOV). "Akkers" alleen buiten de broedtijd |
| Leefwijze `period` | apr–aug | **B** (O, B30-5) | VB eind maart tot in augustus; SOV eileg eind maart–augustus, piek tweede helft april en mei; BTO eerste legsel gem. 10 mei, 5 apr–5 jul (VK). De maandbalk begint in april |
| Leefwijze `eggs` | 4–6 | **C: Meestal 4–5** | VB "meestal 4 of 5"; SOV "meestal 4-5"; BTO 4–5 (gem. 4,72, waargenomen 2–7, VK) |
| Leefwijze `incubation` | 12–14 dagen | **C: 11–14 dagen** | VB en SOV 11–14 d; BTO 14 d (gem. 13,7, VK) |
| Leefwijze `fledging` | 13–16 dagen | **C: 14–17 dagen; het gezin blijft na het uitvliegen nog 2–3 weken bijeen** | SOV nestjongenperiode 14–17 d, gezin 2–3 weken bijeen; VB "nog 2-3 weken bijeen"; BTO 13,5–16 d (VK) |
| Leefwijze `broods` | 2–3 | **C: 2, soms 3** | SOV "twee, soms drie"; VB "meestal twee"; BTO typisch 2 (VK) |
| Leefwijze `nest` | "Komnest in een dichte struik of klimop" | **C**: komvormig nest in dicht (doornig) struikgewas of in een boom, vaak een conifeer; erven, tuinen en boomgaarden zijn favoriet | VB ("komvormig nest in dicht (stekel)struikgewas of bomen (coniferen)"); SOV (erven, tuinen en boomgaarden favoriet). "Klimop" staat niet in de gelezen bronnen (O, B30-6). Nestmateriaal staat niet in VB of SOV |
| Leefwijze `diet` | "Zaden, vooral grotere zaden en zonnebloempitten" | **C**: zaden en bessen, onder meer zonnebloempitten en rozenbottels van hondsroos | VB. "Grotere zaden" staat niet in de gelezen bronnen (O, B30-6) |
| Leefwijze `behaviour` | "Vaak aan voedertafels; baltsvlucht met trage vleugelslagen" | **C**: niet erg territoriaal; broedt soms in losse kolonies en verdedigt dan alleen het nest; komt graag op voedertafels; buiten de broedtijd in groepen op voedselrijke plekken en gezamenlijke slaapplaatsen in bosjes | VB (niet erg territoriaal, losse kolonies, verdedigt het nest; zonnebloempitten); BTO ("bold" bij voedertafels, VK); SOV (voedselrijke plekken, slaapplaatsen in bos(jes), groepen van honderden recent schaarser). "Baltsvlucht" staat niet in de gelezen bronnen (O, B30-6) |
| Leefwijze `migration` | "Standvogel; deels doortrekker in het najaar" | **C**: merendeels standvogel; een deel trekt van september tot eind november naar Frankrijk, het Iberisch Schiereiland of Marokko; Scandinavische vogels overwinteren in Nederland; najaarstrek met piek half oktober; voorjaarstrek half maart tot begin mei | VB (merendeels standvogels, bestemmingen, september–eind november, Scandinavische overwinteraars, voorjaarstrek maart–mei); SOV (najaar begin half september, piek half oktober, laatste eind november; voorjaar half maart–begin mei) |
| Leefwijze `voice` | Nasaal langgerekt "dzwèèè" en tjirpende zang | **C**: zang met kanarieachtige trillers en een nasaal, langgerekt "tsjwèèè". **Niet zichtbaar** (B20-7) | VB ("Zang met kanarieachtige trillers en een nasaal 'tsjwèèè…'"). Roep en alarmroep niet beschreven (O, B30-8) |
| Profiel `summary`, `keyMarks[1]`, `keyMarks[2]` (Meer kenmerken) | "…dikke, kegelvormige snavel en geel langs de vleugelpennen en aan de buitenstaart" · "Geel langs de buitenste vleugelpennen. Ook geel aan de buitenstaart." · "Mannetje doorgaans groener en geler. Vrouwtje grijsgroen. Juveniel sterker gestreept." | **C**: "Fors gebouwde vink met een stevige, lichte kegelsnavel en geel langs de handpennen en aan de buitenste staartpennen." · "Geel langs de handpennen. Ook geel aan de buitenste staartpennen." · "Mannetje helder groen met het meeste geel. Vrouwtje grijsgroen en doffer. Juveniel grijzer dan het vrouwtje en meer gestreept." | VB, BZH. `keyMarks[0]` ("Forse kop en stevige, lichte snavel") ongewijzigd en nu gelijk aan het record |
| Profiel `detail[0]` (leeftijd) | "Een juveniel is grijzer en toont duidelijke donkere streping." | **C**: juveniel als vrouwtje, grijzer en doffer, boven en onder gestreept; eerstejaarscriteria (spitse staartpennen, ruigrens grote dekveren, handpendekveren zonder groene rand en grijze punt) tegen volwassen; zicht op de veren of in de hand | VB, BZH |
| Profiel `detail[1]` (geslacht) | "Mannetjes zijn gemiddeld helderder. Voor nauwkeurige geslachtsbepaling helpen details van de slagpennen en staart." | **C**: buitenvlaggen handpen 6–8 bij man bijna geheel geel en staartgeel tot de schacht; bij vrouw alleen buitenste helft geel en staartgeel niet tot de schacht; werkt ook bij juvenielen; in de hand | BZH sexing. Het staartcriterium in mm (donkere punt 5e staartpen korter of langer dan 31 mm) is alleen in het dossier opgenomen |
| Profiel `habitat`, `status` (+ aantal, trend), `life` | habitat: halfopen landschap met dichte struiken, parken, tuinen; status: alleen voorkomen; life: alleen voedsel | **C/nieuw**: habitat volgens SOV en VB. Status, aantal en trend nieuw: broedvogels sinds 1990 een "significante toename, <5% per jaar", de laatste 12 jaar een "significante afname, <5% per jaar"; wintervogels sinds 1980 een "significante afname, <5% per jaar", de laatste 12 jaar een "significante afname, >5% per jaar (minimaal halvering in 15 jaar)". Trichomonose (Het Geel) als "waarschijnlijke" oorzaak sinds 2015, niet bewezen. Life: voedsel ongewijzigd, broeden en trek nieuw | SOV Trend en Oorzaken; VB (sterke toename sinds 1985, steile achteruitgang niet-broedvogels vanaf ca. 2010). BTO (VK) noemt trichomonose vanaf 2005 als oorzaak van de Britse afname; die context staat alleen in het dossier |
| Bronregister | — | **nieuw** SOV_GROENLING (NL01) en BTO_GROENLING (EU · VK); `checked` 20-12-2026 voor VB_GROENLING, BZH_GROENLING en MME_GROENLING. RSPB_GROENLING ongewijzigd | — |

## 3. Bestaande vergelijkingen (beide richtingen, 320/390)

| Paar | Blokken | Route (beide richtingen) | Oordeel |
|---|---|---|---|
| Groenling ↔ Sijs (sp038) | volwassen mannetjes in rust; in vlucht; vrouwtje | Groenling: eerste suggestie Sijs · Sijs: eerste suggestie Groenling | juist; sluit aan op "geel langs de handpennen" en de snavel |
| Groenling ↔ Vink (sp035) | vrouwtjes in rust | Groenling: "Wijzig soort" → kiezer → Vink · Vink: "Wijzig soort" → kiezer → Groenling | juist; sluit aan op het nieuwe Vrouwtje ("minder geel langs de handpennen") |

- Rollen, getoonde soorten, eerste suggestie en de top acht van de kiezer zijn vóór = na in alle 8 opnamen (4 richtingen × 320/390).
- Er is geen nieuw vergelijkingsblok. De Europese Kanarie (VB) en de Citroensijs (BZH) worden in de bronnen als verwarringssoort genoemd, maar hebben geen blok (B30-9).
- De vergelijkingsknoppen tonen "Foto ontbreekt". Dat is een bestaande mediaregel buiten deze ronde.

## 4. Schermbewijs (lokaal Chromium, 320 en 390)

Route: Soorten → zoeken "Groenling" → lijstrij sp036 → soortkaart → tab. Het script is `b30/script/capture.py` (afgeleid van B29). Het opent alle kaarten en accordeons onder Herkenning, Leefwijze en Waar. Vóór = `e7a7a1f`, na = kandidaat. Bestanden: `b30/voor`, `b30/na` (veldbewijs- en vergelijking-JSON plus schermen).

| Scherm | Na (320 en 390) |
|---|---|
| Overzicht | Nieuwe Snel herkennen. Lengte, spanwijdte en gewicht ongewijzigd |
| Herkenning | Mannetje, Vrouwtje en Juveniel nieuw; **Jaarling nieuw**. Meer kenmerken (samenvatting, kernkenmerken, leeftijd, geslacht) nieuw en onderling gelijk geformuleerd. Zang en roep ongewijzigd ("Nog geen opname") |
| Leefwijze | Eieren "Meestal 4–5", broedduur 11–14 dagen, jongen in nest 14–17 dagen + gezin 2–3 weken, broedsels "2, soms 3". Nest, voedsel, gedrag en trek nieuw. De maandbalk blijft april–augustus (B30-5). Status en trend en Voedsel, broeden en trek (accordeons) nieuw |
| Waar | Nieuwe verspreidingstekst; Leefgebied in detail nieuw; kaart en filters gelijk |
| Onzichtbaar | Stemtekst ("tsjwèèè") vóór en na op geen scherm (B20-7); bronlabels niet getoond |
| Overlap | "Roze snavel", "klimop", "baltsvlucht", "grotere zaden", "grijs vleugeldekveren" en "sterker gestreept" staan op geen scherm meer. "Licht van kleur", "handpendekveren", "58.000–90.000" en "trichomonose" staan nu wel op het scherm |
| Overloop / fouten | 0 paginafouten; geen overloop vóór of na, op alle tabbladen |

## 5. Kaart

Buiten deze ronde. De 597-diff toont dat kaartdata en kaartlogica ongewijzigd zijn. Er is geen nieuwe GBIF-telling uitgevoerd (B01-8).

## 6. Controles

| Controle | Uitkomst |
|---|---|
| 597-vergelijking t.o.v. `e7a7a1f` (`b30/diff597.json`) | 597 = 597. Gewijzigd: soortrecord sp036 (`fieldmarks`, `plumage.adult_m/adult_f/juv/jaarling`, `distribution`), Leefwijze sp036 en profiel sp036 (`summary`, `keyMarks`, `detail`, `habitat`, `status`, `life`). Bronregister: VB_GROENLING, BZH_GROENLING, MME_GROENLING, SOV_GROENLING, BTO_GROENLING. Vergelijkingsdata gelijk, suggesties 0/597 gewijzigd, kaart gelijk |
| Generatoren | `build_life.py`: 301 soorten. `build_knowledge.py`: 108 profielen, 540 bronnen; `--check` gelijk aan de bron |
| Node | 76/76 PASS bij de eerste run (geen lokale `.claude`-map in deze werkruimte) |
| Browser | 14/14 PASS bij de eerste run, zonder herhalingen: kennisbaseline_browser, soortaudit_browser, species_data, species_detail, shared_species_detail, species_catalog_baseline, guide_search_update, lookalike_r11, f3_rev2_r01, species_redesign, season_filter, aviandra_month_map, fot_wee_ux en guide_3d_comparison. **Extra:** `test_lookalike_r09_browser.py` (Groenling-paren) faalt op het Huismus-paneel (`.sd-cmp-panel` met sp043, verwacht 1, gevonden 0). Die test faalt met dezelfde assertie ook op de basis `e7a7a1f`, dus de fout bestond al en ligt buiten deze ronde (B30-12). Testartefacten (`tests/screenshots`, `docs/fotokwaliteit/soortaudit/browser.json`) zijn teruggezet |
| CI | 63/64 op `37d14b2`; `species-data` r. 149 (B27-8): https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/50682982552/job/156392562934 |

## 7. Open punten B30

| ID | Punt | Eerstvolgende controle |
|---|---|---|
| B30-1 | Gewicht 22–34 g: **verborgen in B30-R1** (§8); maatbesluit blijft open. BTO: 27,7 ± 4,1 g, 5e–95e percentiel 24,7–30,9 g (n = 96.718 volwassen vogels, VK). MME (84–96 / 81–96 g) is onbruikbaar; VB en BZH geven geen gewicht | maatbesluit B20-1 |
| B30-2 | Spanwijdte 24–28 cm (zonder "ca."), alleen MME gelezen; RSPB 26 cm niet opnieuw gelezen | volgende bronronde |
| B30-3 | ~~"Grijze vleugeldekveren" (Mannetje) staat niet in de gelezen bronnen~~ **opgelost in B30-R1**: "grijze tertials" (Naturalis) | — |
| B30-4 | Snavel: "roze" vervangen door "licht" (BZH "pale"), passend bij `keyMarks[0]` en de fotobeschrijving. Een roze tint staat niet in de gelezen bronnen | handboekbron (als roze terug moet) |
| B30-5 | ~~Broedperiode: de app hield "apr–aug"~~ **opgelost in B30-R1**: "eind maart tot in augustus" (SOV, VB); maandbalk maart–augustus | — |
| B30-6 | "Klimop" (nest), "grotere zaden" (voedsel) en "baltsvlucht met trage vleugelslagen" (gedrag) staan niet in VB, SOV, BZH of BTO en zijn uit Leefwijze gehaald. Nestmateriaal is onbekend. **B30-R1:** Naturalis (Field characters) noemt wel een cirkelende zangvlucht van het mannetje met "remarkably slow wing beats"; de baltsvlucht is niet teruggezet (niet goedgekeurd) | eigenaarbesluit (baltsvlucht); bron (klimop, grotere zaden) |
| B30-7 | Regio `struweel` alleen indirect (VB nest in dicht struikgewas); `agrarisch` bevestigd (SOV kleinschalig boerenland) | eigenaarbesluit |
| B30-8 | Roep en alarmroep niet beschreven in VB; stemtekst niet zichtbaar (B20-7) | audiocontrole / B20-7 |
| B30-9 | Europese Kanarie (VB) en Citroensijs (BZH) zijn genoemde verwarringssoorten zonder vergelijkingsblok of profielverwijzing (bewust buiten deze ronde) | vergelijkingsronde |
| B30-10 | `nameEN` niet opnieuw tegen IOC getoetst | taxonomiecontrole |
| B30-11 | Leesstatus: ANWB NOT TESTED | — |
| B27-8 | CI `species-data` r. 149 (Kuifeend-thumbnail): ook op `e7a7a1f` (run 50673739651/job/156363436330), `37d14b2` (run 50682982552/job/156392562934) en `64e4b9e` (run 50690739815/job/156417208286) | testherstel apart besluit |
| B30-13 | Naturalis beschrijft de juveniel als "brown with little green and strongly streaked"; VB als "grijzer dan vrouwtje en meer gestreept". De app volgt VB; de tekst is ongewijzigd | eigenaarbesluit |
| B30-14 | **Weergavepunt** (vastgelegd bij acceptatie 21-12-2026): Overzicht toont de broedperiode als "maa – aug" (maandbereik uit `breeding.months`), Leefwijze toont "eind maart tot in augustus" (`period`). Dezelfde periode op maandniveau; "eind maart" op Overzicht vraagt een wijziging in de appweergave | eigenaarbesluit (weergave) |
| B30-12 | `tests/test_lookalike_r09_browser.py` faalt lokaal op het Huismus-paneel, ook op de basis `e7a7a1f` (bestond al; geen onderdeel van de vaste 14 browsertests) | testherstel apart besluit |
| B01-8 | Kaart niet opnieuw tegen GBIF getoetst | kaartherbouw |

Teller: technisch getoetst **36** · eigenaar geaccepteerd 35 · 0 volledig geverifieerd. Volgende ID: sp037 (Putter).

## 8. Revisie R1 (eigenaar 20-12-2026) · B30-3, B30-5, B30-1

| | |
|---|---|
| Opdracht | Drie goedgekeurde correcties voor sp036 in één commit; overige velden behouden |
| Basis | `37d14b2c773a0f3561ae06dffd03eb85bd167e8b`. Lokaal = remote = PR-head; writerclaim actief; werkboom schoon |
| Bronbewijs | **Naturalis**, Birds of Europe: *Carduelis chloris* (Greenfinch), Field characters (https://birds-europe.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/nsr_taxon.php?id=131024): "Male with unstreaked green mantle, grey tertials, dark flight feathers and tail with much yellow"; "rather heavy pale conical bill" (Europa, volwassen mannetje). **Blasco-Zumeta & Heinze** 16490, Moult: postjuveniele rui vaak gedeeltelijk; bij sommige vogels uitgebreid tot alle grote dekveren, alula en tertials, "becoming in some a complete moult"; Ageing: eerstejaars met spitse staartpennen en handpendekveren met "little or no green edge and without grey tip", adult/postjuveniel zonder ruigrens. **Sovon**, Broedbiologie (https://stats.sovon.nl/stats/soort/16490): "Eileg van eind maart tot in augustus, met piek in tweede helft april en hele maand mei". **Vogelbescherming**, Broeden: "Broedt van eind maart tot in augustus". **BTO** BirdFacts Greenfinch (https://www.bto.org/learn/about-birds/birdfacts/greenfinch), biometrie: alle volwassen vogels 27,7 ± 4,1 g; 5e–95e percentiel 24,7–30,9 g, n = 96.718; gewogen levende vogels uit de BTO-ringregeling (Brits-Iers; de pagina noemt het gebied niet apart bij de gewichten) |
| 1 · B30-3 `plumage.adult_m` (Mannetje) | OUD: "Helder geelgroen; opvallende gele randen langs de handpennen en gele buitenste staartpennen; grijze vleugeldekveren; stevige lichte snavel". NIEUW: "Helder geelgroen; opvallende gele randen langs de handpennen en **geel aan de buitenste staartpennen**; **grijze tertials**; stevige lichte snavel". De lichte kegelsnavel blijft |
| 1 · `plumage.jaarling` (Jaarling) en profiel `detail[0]` (Meer kenmerken → leeftijd) | Toegevoegd in beide: "Sommige jonge vogels ruien volledig; het ontbreken van een ruigrens is daarom op zichzelf onvoldoende om een vogel als volwassen te herkennen." De beperking blijft staan: "In de hand, aanvullend" (Jaarling) en "Dit vraagt zicht op de veren of een vogel in de hand" (profiel) |
| 2 · B30-5 Leefwijze `period` + `months` | `tools/species/species_life.json`: `period` "apr–aug" → "eind maart tot in augustus"; expliciet `months` "mrt-aug". Dat veld wordt al gebruikt bij soorten met een tekstperiode, zoals sp021 en sp030, omdat `build_life.py` geen tekst omzet. Gegenereerd met `python3 tools/species/build_life.py` (301 soorten). Eieren, broedduur, nestjongen, broedsels en nest ongewijzigd |
| 3 · B30-1 gewicht (Overzicht) | Verborgen via de bestaande instelling `guideReview.dimensions` = ['length', 'wingspan'] (`dimensionTiles`, detailSections.js), zoals bij de Vink (B29-R1). Nieuw `guideReview` voor sp036: datum 20-12-2026; `similarSexes: false` (gelijk aan het vorige gedrag zonder `guideReview`: geen badge "Man en vrouw lijken op elkaar"); vijf bronnen (VB, BZH, Sovon, Naturalis, BTO); notitie met het BTO-bereik. `size.weight` blijft in de data ("22–34 g"). Het maatbesluit blijft open (B20-1) |
| 597-vergelijking t.o.v. `37d14b2` (`b30/r1/diff597.json`) | 597 = 597. Soortrecord sp036: `plumage.adult_m`, `plumage.jaarling`, `guideReview.date/similarSexes/dimensions/sources/note`. Leefwijze sp036 (`period`, `months`). Profiel sp036: `detail`. Bronregister, vergelijkingsdata, suggesties (0/597) en kaart gelijk |
| Schermbewijs 320/390 (`b30/r1/voor`, `b30/r1/na`) | Route: Soorten → zoeken "Groenling" → lijstrij sp036 (`b30/r1/script/capture.py`). **Overzicht**: de tegels gaan van "Lengte ca. 14–16 cm · Spanwijdte 24–28 cm · Gewicht 22–34 g · Broedperiode apr – aug" naar "Lengte ca. 14–16 cm · Spanwijdte 24–28 cm · Broedperiode maa – aug". De paneeltekst verschilt alleen in die tegels; geen badge "Man en vrouw lijken op elkaar". **Herkenning**: Mannetje toont "geel aan de buitenste staartpennen; grijze tertials; stevige lichte snavel". Jaarling en Meer kenmerken (leeftijd) tonen de zin over volledige rui. Overige kaarten zijn vóór = na. **Leefwijze → Broeden**: "apr–aug" → "eind maart tot in augustus"; de broedtegels (eieren, broedduur, jongen in nest, broedsels) zijn vóór = na; de maandbalk toont nu "Gebruikelijke broedperiode · maart, april, mei, juni, juli, augustus". Overzicht en Leefwijze tonen daarmee dezelfde periode, maart t/m augustus. De Overzicht-tegel geeft alleen maanden weer (B30-14). **Waar**: vóór = na. 0 paginafouten; geen overloop |
| Vergelijkingen | Groenling ↔ Sijs en Groenling ↔ Vink in beide richtingen op 320/390: rollen, getoonde soorten, eerste suggestie en kiezer zijn vóór = na |
| WebFetch | Geen lokale instelling in deze werkruimte (`.claude/` ontbreekt). De eerder in deze sessie toegestane hosts werkten zonder nieuwe vraag: www.blascozumeta.com, stats.sovon.nl, www.vogelbescherming.nl, www.bto.org. Nieuw host: **birds-europe.linnaeus.naturalis.nl** (Naturalis), geopend zonder blokkade. De URL is gevonden via WebSearch |
| Generator | `build_life.py`: 301 soorten. `build_knowledge.py --check`: 108 profielen, 540 bronnen, gelijk aan de bron |
| Node | 76/76 PASS bij de eerste run |
| Browser | 13/14 PASS in één sequentiële reeks: kennisbaseline_browser, soortaudit_browser, species_data, species_detail, shared_species_detail, species_catalog_baseline, guide_search_update, lookalike_r11, f3_rev2_r01, species_redesign, season_filter, fot_wee_ux en guide_3d_comparison. `aviandra_month_map` faalde op de bekende flake (r. 106: scrollpositie na Vogelfotografie → terug), in de reeks én bij één losse herhaling; op de basis `37d14b2` slaagde een losse run. De test opent sp036 niet (standaardsoort, sp026, sp007, sp029, sp130, sp030, sp067, sp031) en de 597-diff toont voor die soorten geen wijziging. Er is geen verband met deze ronde; het staat open als bekende flake (zie B23, B26–B28). CI draait dezelfde test in `species-data`. Testartefacten zijn teruggezet |
| CI | 63/64 op `64e4b9eb3594d3deb136d5a55feb35c089dc525d`: `species-data` r. 149 (B27-8) https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/50690739815/job/156417208286; `aviandra_month_map` in CI geslaagd; `guide-photos` één keer herhaald na `playwright install` exit 100 (infrastructuur) → geslaagd (job 156420223094) |

## 9. Eigenaarakkoord B30 (21-12-2026)

| | |
|---|---|
| Besluit | Eigenaar accepteert B30 sp036 Groenling, inclusief R1, als **cataloguscheckpoint** op `64e4b9eb3594d3deb136d5a55feb35c089dc525d` na de onafhankelijke eindcontrole van B30-R1 |
| Gecontroleerd vóór vastleggen | Lokaal = remote = PR-head #490 = `64e4b9eb3594d3deb136d5a55feb35c089dc525d`; writerclaim Claude actief, alleen deze tak; werkboom schoon |
| CI-uitzondering | GitHub 63/64 op `64e4b9eb3594d3deb136d5a55feb35c089dc525d`. De eigenaar staat 63/64 **eenmalig en uitsluitend toe voor de catalogusacceptatie van deze commit**. De uitzondering geldt niet voor latere commits, appintegratie of release |
| B27-8 (open) | `species-data` faalt op `tests/test_personal_guide.py` r. 149 (thumbnail sp092 Kuifeend). B30-runs: `37d14b2` https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/50682982552/job/156392562934 · `64e4b9e` https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/50690739815/job/156417208286. Testherstel blijft open (apart besluit) |
| Opgelost | B30-3 (Mannetje: "grijze tertials", Naturalis) en B30-5 (broedperiode "eind maart tot in augustus", Sovon en VB), beide in B30-R1 (§8) |
| B30-1 (open) | Gewicht verborgen; het maatbesluit zelf blijft open (B20-1). BTO: 24,7–30,9 g (5e–95e percentiel, n = 96.718) |
| B30-14 (weergavepunt) | Overzicht "maa – aug", Leefwijze "eind maart tot in augustus" (§7) |
| B30-6 (bewaard) | Naturalis, Birds of Europe, Field characters (nsr_taxon id=131024): "Song flight of male circling, with remarkably slow wing beats". De baltsvlucht is niet teruggezet in Leefwijze; "klimop" en "grotere zaden" blijven zonder bron |
| B30-13 (bewaard) | Naturalis, Field characters: "Juvenile brown with little green and strongly streaked" tegen VB "grijzer dan vrouwtje en meer gestreept". De app volgt VB; de tekst is ongewijzigd |
| Bronbewijs | Het Naturalis-bewijs voor B30-6 en B30-13 is hier vastgelegd zoals het in B30-R1 aan de eindcontrole is aangeleverd (§8). De tekst van de eindcontrole zelf staat niet in de repo |
| Open (gedocumenteerd) | B30-1, B30-2, B30-4, B30-6 t/m B30-14, B27-8 en B01-8 |
| App | sp036 in de wachtrij voor de volgende geautoriseerde appintegratie (met sp023–sp035). Geen appintegratie in deze ronde |
