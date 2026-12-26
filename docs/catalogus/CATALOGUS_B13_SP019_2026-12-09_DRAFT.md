# Cataloguscontrole 597 · batch B13 · sp019 (Groene Specht · *Picus viridis*)

| | |
|---|---|
| App | Aviandra |
| Spoor | Cataloguscontrole 597 (eigenaaropdracht B12-afronding + B13, 09-12-2026) |
| B12-werkcheckpoint en B13-basis | `2f9548a025f3f18701936aef63947fecc9b525b0` (B12-afronding; CI 64/64 bij de eerste run) |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief; lokaal = remote = PR-head = `2f9548a` bij de start van de B13-commit |
| Omvang | sp019: soortrecord, kennisprofiel, Leefwijze, vergelijkingsteksten Groene-kant (Zwarte–Groene zit, Wielewaal–Groene tekstpaar). Kaart alleen gecontroleerd |
| Status | **Eigenaarakkoord B13 — werkcheckpoint na afronding (§14)** · 19/597 behandeld · 19 geaccepteerd · 0 volledig geverifieerd · release HOLD |

## 1. Inventaris vóór de wijziging (Aviandra op `2f9548a`, 390 px)

| Scherm | Velden (bron in de code) | Bevinding |
|---|---|---|
| Overzicht | `fieldmarks`, `size` (alleen `guideReview.dimensions`: lengte, spanwijdte) | "gele stuit" is te sterk; VB en RSPB zeggen geelgroen. Grondfoerageren en vlucht klopten. Gewicht 150–250 g staat in het record, wordt niet getoond en heeft geen herleidbare bron |
| Herkenning | `plumage.adult_m/adult_f/juv`; `jaarling` leeg; kennisprofiel (summary, keyMarks, caution, detail, voice) | man en vrouw alleen via de "snorstreep", zonder kruin, oogmasker of rug; juveniel zonder geslachtsvoorbehoud; jaarling leeg; roffel "zelden" (VB: "niet vaak en zwak") |
| Leefwijze | `species_life.json`; kennisprofiel `status`, `life` | periode "mrt–jun" zonder eileg; eieren 4–6 (VB) tegen Sovon 5–8; nest "zelfgehakte holte in een oude boom" tegen Sovon "vaak een oud hol"; trek, voedsel en gedrag summier; trend zonder wintergegevens en Rode Lijst |
| Waar | `regions` (bos, agrarisch, stedelijk), `distribution`, kennisprofiel `habitat` | duinen ontbraken in de filters, terwijl VB en Sovon duinen noemen; geen ontwikkeling 1975–2000 |
| Vergelijken | Zwarte–Groene zit (Verenkleed/Koptekening/Roep) en vlucht; Wielewaal–Groene tekstpaar | Groene-kant Koptekening "bij volwassen vogels" zonder geslacht; Roep zonder seizoen en zonder opvliegvariant; Wielewaal-marks "duidelijker gevlekte kop en onderzijde" |

Eerste suggesties vóór: sp019 [sp018, sp113] · sp018 [sp019] · sp113 [sp019]. Vóór-bewijs: `b13/sp019-*-voor-390.png`, `b13/sp019-voor.json`, `b13/sp113-*-voor-390.png`, `b13/sp113-voor.json`, paren `b13/paar/voor/`.

Vastgezet door tests (F3), ongewijzigd:
- `keyMarks` ("Olijfgroene rug en rode kruin." en "Bij volwassen vogels een zwart oogmasker. In de zwarte baardstreep van het mannetje zit rood.") en `quickPrimary`;
- MORE sp019 = 2;
- rijlabels en rij 1 van het Zwarte–Groene zitpaar; rijlabels van het vluchtpaar;
- caution "Jonge Groene Spechten zijn sterk gevlekt …".

## 2. Bronnen

| Code | Bron | Gelezen passages | Reikwijdte |
|---|---|---|---|
| SOV_GROENE_SPECHT | [Sovon 8560](https://stats.sovon.nl/stats/soort/8560) (live, 09-12-2026) | Wat Sovon zegt:<br>- 9.500–11.500 broedparen (2018–2020);<br>- broedvogels: significante toename (< 5 %/jaar) sinds 1990 en in de laatste 12 jaar;<br>- wintervogels: toename sinds 1980, laatste 12 jaar geen trend aantoonbaar; wintermaximum 25.000–30.000;<br>- vooral kleinschalig cultuurlandschap met oude bomen en duinen, nu vooral kleine (loof)bossen en halfopen landschap; 1975–2000 verdwenen uit grote bosgebieden op de zandgronden en sterke toename in het Deltagebied; ontbreekt in grootschalig open landschap;<br>- nest nagenoeg altijd in levende loofbomen, vaak een oud hol, soms nieuw; ronde of (plat) ovale opening;<br>- eileg half april–half mei; meestal 5–8 eieren; broedduur 14–15; nestjongen 23–27; familie 3–7 weken bijeen of de ouders verdelen de jongen; één broedsel;<br>- uitgesproken standvogel; verliezen in strenge, sneeuwrijke winters | Nederland |
| VB_GROENE_SPECHT | [Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/groene-specht) (geen ophaaldatum vastgesteld) | Wat Vogelbescherming zegt:<br>- 30–36 cm; groene rug en stuit; diep golvende vlucht; rode kruin; zwarte vlek rond het oog;<br>- mannetje rode vlek onder het oog (in de baardstreep), vrouwtje zwart; grijze dolksnavel; jongen zwaar gevlekt;<br>- lange lachende/hinnikende roep in late winter en voorjaar; korte variant bij opvliegen; roffelt niet vaak en zwak;<br>- grote mieren, met name rode bosmieren, op de grond;<br>- broedt maart–juni; 4–6 eieren; 14–15; 23–27; familie 3–7 weken;<br>- sinds 2017 niet meer op de Rode Lijst;<br>- lijkt op Halsbandparkiet en Wielewaal | Nederland |
| RSPB_GROENE_SPECHT | [RSPB](https://www.rspb.org.uk/birds-and-wildlife/green-woodpecker) | Wat RSPB zegt:<br>- groene bovenzijde, geelgroene stuit, rode kruin;<br>- jongen gevlekt en gestreept;<br>- "yaffle"-roep;<br>- mieren op de grond, ook in parken en tuinen;<br>- geen maten meer op de pagina | Groot-Brittannië |
| BTO_GROENE_SPECHT | [BTO BirdFacts](https://www.bto.org/understanding-birds/birdfacts/green-woodpecker) | Wat BTO zegt:<br>- gewicht volwassen 188,9 g, 171–206 g (n = 439); juveniel 180,8 g;<br>- legsel typisch 4–6, gemiddeld 4,93;<br>- broedduur 18–20; nestjongen 20,5–23,5 | Groot-Brittannië, ringgegevens |
| WT (bestaand) | [The Wildlife Trusts](https://www.wildlifetrusts.org/wildlife-explorer/birds/woodpeckers-cuckoo-kingfisher-and-waxwing/green-woodpecker) | 31–33 cm, spanwijdte 41 cm, gewicht "490g" (evident onjuist) | Groot-Brittannië |
| JENNI_GROENE_SPECHT | Jenni et al. 2025, [DOI](https://doi.org/10.1080/03078698.2025.2573475), p. 50–54 | **Gelezen door ChatGPT, niet door Claude** (ResearchGate en DOI gaven op 09-12-2026 een client_error). Overgenomen alleen wat de eigenaar doorgaf: een jong mannetje in volledig jeugdkleed kan gekleurde veertoppen in de baardstreep hebben of missen; zodra vernieuwde veren in de baardstreep verschijnen, wordt het geslacht betrouwbaarder | PARTIALLY VERIFIED |
| ANWB | — | niet geraadpleegd | NOT TESTED |

## 3. Wijzigingen per veld

| Veld · scherm | Oud | Nieuw | Bron |
|---|---|---|---|
| `fieldmarks` · Overzicht | "Groene specht met rode kruin, zwart oogmasker en gele stuit. Vaak op gras zoekend naar mieren; diep golvende vlucht." | "Forse groene specht met rode kruin, zwart oogmasker en geelgroene stuit. Zoekt vaak op de grond naar mieren. In vlucht vallen de groene rug en stuit op, met een diep golvende vlucht." | VB, RSPB, Sovon |
| `regions` · Waar | bos, agrarisch, stedelijk | + duinen | VB, Sovon |
| `plumage.adult_m` · Herkenning | "Rode vulling in de zwart omrande snorstreep." | "Rode kruin en zwart oogmasker rond het oog. De zwarte baardstreep onder het oog heeft een rode kern. Groene rug, geelgroene stuit en lichtere onderzijde; grijze dolksnavel." | VB, RSPB |
| `plumage.adult_f` · Herkenning | "Snorstreep geheel zwart." | "Als het mannetje, maar de baardstreep is geheel zwart, zonder rood." | VB |
| `plumage.juv` · Herkenning | "Sterk gevlekt en geschubd op kop en lichaam; oogt veel minder egaal dan adult." | Wat er nu staat:<br>- zwaar gevlekt en gestreept over het hele lichaam; minder egaal dan een volwassen vogel;<br>- het geslacht is aan de baardstreep niet altijd te zien: een jong mannetje kan gekleurde veertoppen hebben, maar ze kunnen ook ontbreken | VB, RSPB, Jenni (ChatGPT) |
| `plumage.jaarling` · Herkenning | leeg | Wat er nu staat:<br>- vogels in en na de gedeeltelijke jeugdrui, eerste herfst en winter;<br>- zodra vernieuwde veren in de baardstreep verschijnen, is het geslacht betrouwbaarder: rood bij het mannetje, geheel zwart bij het vrouwtje;<br>- gebruik voor de leeftijd niet alleen de vlekking | Jenni (ChatGPT) |
| `distribution` · Waar | "Open bosranden, parken, boomgaarden en duinen met oude bomen én kort gras." | Sovon-tekst: cultuurlandschap met oude bomen en duinen; kleine (loof)bossen en halfopen landschap; 1975–2000 uit grote bosgebieden verdwenen, toename in het Deltagebied; ontbreekt in grootschalig open landschap; foerageert op de grond | Sovon |
| `guideReview.sources` | VB, RSPB, WT | + Sovon | — |
| `size` | 30–36 cm · 40–42 cm · 150–250 g | ongewijzigd; gewicht blijft verborgen (§5) | — |
| Leefwijze `period` | "mrt–jun" | "eileg half april–half mei (Sovon); broedt maart–juni (Vogelbescherming)" | Sovon, VB |
| Leefwijze `eggs` | "4–6" | "meestal 5–8 (Sovon; Vogelbescherming: 4–6)" | Sovon, VB |
| Leefwijze `nest` | "Zelfgehakte holte in een oude boom." | holte met ronde of (plat) ovale opening, nagenoeg altijd in een levende loofboom; vaak een oud hol, soms een nieuwe holte | Sovon |
| Leefwijze `diet` | "Vooral mieren, hun larven en poppen." | grote mieren, met name rode bosmieren, met eieren, larven en poppen, meestal op de grond; schaars in sneeuwrijke winters | VB, RSPB, Sovon |
| Leefwijze `behaviour` | "Zoekt veel voedsel op de grond. Het gezin blijft …" | + kan flink tekeergaan op een mierenhoop; familie 3–7 weken bijeen of de ouders verdelen de jongen | VB, Sovon |
| Leefwijze `migration` | "Standvogel." | uitgesproken standvogel; waarnemingen ver buiten de broedgebieden ongewoon; grote verliezen in strenge, sneeuwrijke winters | Sovon |
| Leefwijze `voice` | "Luide lachende of hinnikende roep …; roffelt zelden en zwak." | lange lachende en hinnikende roep in late winter en voorjaar, vaak het eerste dat opvalt; korte variant bij opvliegen; roffelt niet vaak en zwak | VB |
| Broedduur 14–15, nestjongen 23–27, broedsels 1, maandveld mrt–jun | — | bevestigd, ongewijzigd | Sovon, VB |
| Kennisprofiel `detail` | geslacht (volwassen), leeftijd | geslacht volwassen (rode kern); geslacht jong (Jenni, voorbehoud); leeftijd (zwaar gevlekt en gestreept) | VB, RSPB, Jenni |
| Kennisprofiel `voice` | lachroep, roffel "zelden" | lachroep + seizoen; nieuw "opvliegen"; roffel "niet vaak, en zwak" | VB |
| Kennisprofiel `habitat` | bosranden, duinen, kleinschalig landschap | Sovon-omschrijving + grondfoerageren | VB, Sovon |
| Kennisprofiel `status` trend | alleen broedvogels | broedvogels per periode; wintervogels; Rode Lijst sinds 2017 | Sovon, VB |
| Kennisprofiel `life` | voedsel | voedsel, broeden, trek | Sovon, VB, RSPB |
| Kennisprofiel `discrepancies` | leeg | Legsel, Broedduur en nestjongen, Broedperiode, Gewicht (§6) | — |
| `_sources` | — | + JENNI_GROENE_SPECHT, BTO_GROENE_SPECHT, RSPB_GROENE_SPECHT (499 bronnen) | — |

## 4. Kleed, leeftijd en geslacht (gescheiden)

**Geslacht:**

| Leeftijd | Mannetje | Vrouwtje | Zichtbaarheid | Bron |
|---|---|---|---|---|
| Volwassen | zwarte baardstreep met rode kern | baardstreep geheel zwart | zijaanzicht van de kop | VB, RSPB |
| Volledig jeugdkleed | kan gekleurde veertoppen in de baardstreep hebben, maar ze kunnen ontbreken: geen zeker kenmerk | baardstreep zonder kleur; niet te onderscheiden van een jong mannetje zonder veertoppen | zijaanzicht, dichtbij | Jenni (ChatGPT) |
| In en na de jeugdrui | vernieuwde baardstreepveren met rood | vernieuwde baardstreepveren geheel zwart | zijaanzicht, dichtbij | Jenni (ChatGPT) |

**Leeftijd:**

| Leeftijd | Kenmerk | Zichtbaarheid | Bron |
|---|---|---|---|
| Volledig jeugdkleed | zwaar gevlekt en gestreept over het hele lichaam, ook op kop en onderzijde | veld | VB, RSPB |
| Eerste herfst en winter | de app noemt alleen het geslachtskenmerk in de baardstreep en waarschuwt dat vlekking alleen niet volstaat | dichtbij | Jenni (ChatGPT) |
| Volwassen | egaal groen met rode kruin en zwart oogmasker | veld | VB |

Bewust **niet** in de app, omdat geen door Claude gelezen bron het draagt:
- het oogmasker bij jongen (B13-9);
- het contrast tussen vernieuwde en behouden veergroepen;
- een ruigrens tussen de handpendekveren onderling (B13-8).

Het contrast tussen veergroepen en een ruigrens tussen handpendekveren worden in een volgende ronde apart beschreven, zoals bij sp018, zodra de passage zelf gelezen is.

## 5. Maten

| Maat | Aviandra | Bronwaarden | Beoordeling |
|---|---|---|---|
| Lengte | 30–36 cm (getoond) | VB 30–36; WT 31–33 | Geen kennisbiometrie; ongewijzigd (B13-3) |
| Spanwijdte | 40–42 cm (getoond) | WT 41; RSPB toont geen maten meer | Eén uitgever. Een normberekening zou de weergave veranderen; ongewijzigd (B13-3) |
| Gewicht | 150–250 g (in de data, **niet getoond**) | BTO 171–206 g (n = 439, volwassen; GB, ringgegevens); WT 490 g evident onjuist; VB en RSPB geen gewicht | Eén bruikbare uitgever; norm §1.1 vraagt twee. Blijft verborgen (B13-2) |

## 6. Bronverschillen

| Onderwerp | Bronnen | Keuze in Aviandra |
|---|---|---|
| Legsel | Sovon meestal 5–8; VB 4–6; BTO typisch 4–6 (gem. 4,93) | Sovon, VB tussen haakjes |
| Broedduur en nestjongen | Sovon/VB 14–15 en 23–27; BTO 18–20 en 20,5–23,5 | Nederlandse waarden |
| Broedperiode | Sovon eileg half april–half mei; VB broedt maart–juni | beide in Leefwijze; maandveld mrt–jun (VB) ongewijzigd (B13-10) |
| Gewicht | BTO 171–206 g; WT 490 g | niet getoond |
| Stedelijk leefgebied | RSPB parken en tuinen (GB); Sovon en VB noemen geen stedelijk gebied | filter `stedelijk` behouden (bestaand), B13-6 |

## 7. Vergelijken

| Vergelijking | Wijziging | Bron |
|---|---|---|
| Zwarte ↔ Groene · zit | Groene-kant, rij Koptekening: "Rode kruin en zwart oogmasker; mannetje met rood in de baardstreep". Rij Roep: "Lange lachende, hinnikende reeks in late winter en voorjaar; kort bij opvliegen". Rij Verenkleed (rij 1) en labels ongewijzigd (F3). Zwarte-kant ongewijzigd | VB |
| Zwarte ↔ Groene · vlucht | ongewijzigd: "Groene rug en opvallend geelgroene stuit" en "Duidelijk golvend in doorvlucht" passen bij VB | VB |
| Wielewaal ↔ Groene (tekstpaar) | Groene-marks: "Let op de rode kruin, het zwarte oogmasker en de geelgroene stuit. Jonge vogels zijn zwaar gevlekt over het hele lichaam." Wielewaal-kant ongewijzigd | VB, RSPB |

Wanneer helpt welk geluid?
- De lange lachroep helpt in late winter en voorjaar en is vaak het eerste dat opvalt.
- De korte variant helpt bij opvliegen, samen met de golvende vlucht en de geelgroene stuit.
- De roffel helpt nauwelijks, want hij is zeldzaam en zwak. Een krachtige roffel wijst eerder op een andere specht.

Wat afstand, kijkhoek en tegenlicht beperken:
- de baardstreep is alleen van opzij te beoordelen;
- in tegenlicht verdwijnt het groen en kan een Groene Specht donker lijken;
- de geelgroene stuit is in vlucht vooral van boven of bij het wegvliegen te zien.

**Overige verwarringssoorten:**
- Wielewaal is een VB-lookalike met tekstpaar.
- Halsbandparkiet is een VB-lookalike zonder paar (B13-7).

**Suggesties:**
- vóór: sp019 [sp018, sp113] · sp018 [sp019] · sp113 [sp019]
- na: gelijk
- in de 597-vergelijking: 0 verschillen

**Rolcontrole** (`b13/rolcontrole.json`, beide richtingen, 320 en 390, op `2f9548a` en na):

| Rol | Getoonde tabel | Klopt |
|---|---|---|
| Mannetje | zitpaar, 6 rijen; nieuwe Groene-teksten zichtbaar | ja |
| Vrouwtje | zitpaar; rij Koptekening noemt het rood bij het mannetje | ja |
| In vlucht | vluchtpaar, 5 rijen, ongewijzigd | ja |
| Juveniel | zitpaar (volwassen), tabelkop "Mannetje" | **nee**: geen jongepaar; bestond al op de basis; appspoor B13-5 (= B10-7/B11-7/B12-7) |

Wielewaal ↔ Groene: het tekstpaar is in de browser niet zichtbaar. Er werden 0 elementen gevonden op de pagina's van sp019 en sp113, zowel vóór als na (`b13/paar/{voor,na}/tekstpaar-*.json`).

`test_lookalike_r31_browser.py` faalt hierop op r. 105 (`check_oriole`):
- op de basis `2f9548a`;
- op deze tak;
- deze test hoort niet bij de 64 checks van #490.

Dit is een bestaand appgedrag (B13-4). De marks-tekst is wel bijgewerkt in de data.

## 8. Soortdossier voor eigen foto's en 3D

| Kleed · houding · kijkhoek | Zichtbaar | Niet of nauwelijks zichtbaar |
|---|---|---|
| Volwassen man · op de grond foeragerend · zijaanzicht | rode kruin, egaal zwart oogmasker (alleen volwassen), baardstreep met rode kern, grijze dolksnavel, olijfgroene rug, lichtere onderzijde | stuit (onder de vleugels) |
| Volwassen vrouw · zijaanzicht kop | als man; baardstreep geheel zwart | — |
| Volwassen · van achteren of schuin achter | rode kruin en groene rug | baardstreep: geslacht onzeker |
| Volwassen · tegen stam | groene rug, stuit soms zichtbaar tussen de vleugels | onderzijde |
| Volledig jeugdkleed · zijaanzicht | zwaar gevlekt en gestreept over kop, onderzijde en lichaam; **geen egaal zwart oogmasker** (R1, Jenni) | geslacht niet zeker uit de baardstreep (kleurige toppen kunnen ontbreken) |
| Eerste herfst/winter · kop dichtbij | vernieuwde baardstreepveren: rood (man) of zwart (vrouw) | leeftijd niet uit de kop af te lezen |
| Eerste herfst/winter · gevouwen vleugel, scherp van opzij of in de hand (R1) | behouden juveniele handpendekveren met duidelijke lichte vlekjes; doffere, behouden buitenste armpennen tegen vernieuwde groene grote dekveren | binnenste armpennen: rui varieert, niet gebruiken als hoofdkenmerk |
| Volwassen · gevouwen vleugel, detailfoto of in de hand (R1, apart) | ruigrens binnen de handpendekveren: oude naast vernieuwde handpendekveren kan op een volwassen vogel wijzen | niet te beoordelen in veldzicht of op afstand |
| In vlucht · van boven | groene rug, opvallend geelgroene stuit, diep golvende vlucht | koptekening |
| In vlucht · van onderen | lichte onderzijde; golvende vlucht | stuit en kruin vaak niet zichtbaar |
| In tegenlicht | silhouet: forse specht met dolksnavel, golvende vlucht | groen, stuitkleur en baardstreep |

Bestaande media zijn alleen als schermbewijs gebruikt.

## 9. Kaart sp019

| Controle | Uitkomst |
|---|---|
| Taxon | GBIF 2478523 *Picus viridis*, ACCEPTED (opgeslagen kopie 24-09-2026); gelijk aan `speciesDistribution.js` |
| Filters | taxonKey=2478523, country=NL, datasetKey EOD, year=2020,2025, hasGeospatialIssue=false |
| Peildata | jaarrond 08-11-2026; maand 03-12-2026; GBIF live 09-12-2026 |
| Weergavedrempel | jaarrond ≥ 5 per vak; maandlaag schermt 1–4 af |
| Totaal | GBIF 10.187 tegen jaarrondsom 10.157 (75 vakken); verschil 30, mogelijk vakken onder de drempel |
| Maandlaag | 12/12 maandtotalen binnen de band (bijv. maart 1.480 in 1.455–1.518) |
| Vakken jaarrond tegen GBIF nu | 1168 917/1018 (−101) · 1295 651/602 (+49) · 1102 564/419 (+145) · 1488 478/470 (+8) · 1100 447/429 (+18) · 1103 159/131 (+28) |
| Maandband per vak | 1168 917 · 1295 639 · 1102 564 · 1488 478 · 1100 447 · 1103 157–160 |
| Duiding | De afwijkingen in 1168 en 1102 zijn niet verklaard uit filters of drempel. In 1295 is de jaarrondwaarde (651) hoger dan de maandsom (639), terwijl de maandpeildatum later is. Geen correctie; onder B01-8 (B13-11) |
| Aanvulling | geen kaartdata gewijzigd; bewijs alleen geaggregeerd |

Bewijs: `b13/kaartcontrole_gbif_maanden.json`.

## 10. Vast testadres (herpeiling 09-12-2026, alleen lezen)

| Controle | Uitkomst |
|---|---|
| Adres | `birdspot-f2-24-private-preview.vercel.app` (Vercel-project birdspot-f2-24-private-preview, team Smittoe) |
| Deployment | `dpl_4BpKFjLFWVpaSN2j9feEVAb5xYQC`, READY, target preview (geen productie) |
| Bron | tak `codex/aviandra-turkse-tortel-illustraties-20261209`, SHA `98a076526466217db0b361d5b413cdcc1e110ee7` ("Voeg zes Turkse Tortelbeelden toe aan Aviandra 1.27.208") |
| `APP_VERSION` (sw.js live) | `1.27.208` |
| Gelijk aan de onafhankelijke controle | ja: 1.27.208 op `98a0765` |
| Soortdata t.o.v. deze tak | Wat gelijk is en wat verschilt:<br>- sp001–sp012: soortrecord, Leefwijze en kennisprofiel gelijk aan de catalogustak;<br>- sp013–sp019: soortrecord en Leefwijze gelijk aan de oorspronkelijke basis `9a90191`, dus zonder cataloguswerk;<br>- kennisprofielen sp016–sp019 wijken af;<br>- paren Bosuil, Ransuil–Velduil en Steenuil ontbreken |
| Getest schermgedrag op het vaste adres | NOT TESTED. Alleen bron- en dataovereenkomst; Vercel SSO is niet omzeild |

## 11. Open punten B13

| ID | Punt | Vervolg |
|---|---|---|
| B13-1 | Jenni et al. (p. 50–54) door ChatGPT gelezen, niet door Claude (client_error 09-12-2026). Het geslachtsvoorbehoud bij jongen en de betrouwbaarheid na vernieuwing in de baardstreep zijn overgenomen. Bewijsstatus: PARTIALLY VERIFIED | Eigen lezing |
| B13-2 | Gewicht: BTO-percentielband (GB) en LPO-band zijn niet combineerbaar (§1.1-7); als veldgidsband alleen LPO. 150–250 g onbevestigd en verborgen | **R1: blijft open, met reden** · tweede veldgidsuitgever of eigenaarbesluit |
| B13-3 | Lengte en spanwijdte zonder kennisbiometrie | **R1: lengte afgedekt** (ca. 30–35 cm, VB + LPO); spanwijdte → B13R1-1 |
| B13-4 | Wielewaal–Groene tekstpaar niet zichtbaar; `test_lookalike_r31_browser` faalt op de basis en op deze tak (r. 105) | Appspoor |
| B13-5 | Rol Juveniel toont het volwassen zitpaar (kop "Mannetje") | Appspoor, met B10-7/B11-7/B12-7 |
| B13-6 | Filter `stedelijk` alleen gesteund door GB-bron | **R1: afgedekt** door Vogelbescherming (stadsparken, sportparken) |
| B13-7 | Halsbandparkiet (VB-lookalike) zonder vergelijkingspaar | Later besluit |
| B13-8 | Ruidetails buiten de baardstreep | **R1: verwerkt** uit Jenni p. 50–54 (onafhankelijk gelezen door ChatGPT); eigen lezing Claude BLOCKED → PARTIALLY VERIFIED, valt onder B13-1 |
| B13-9 | Oogmasker bij jongen | **R1: verwerkt** uit Jenni (onafhankelijk gelezen door ChatGPT); valt onder B13-1 |
| B13-10 | Tegel "Broedperiode" toont het maandveld mrt–jun (VB); eileg volgens Sovon half april–half mei; afkorting zoals B12-10 | Appspoor / eigenaar |
| B13-11 | Kaart: 6/6 vakken afwijkend in de jaarrondlaag; 1295 jaarrond > maandsom | Onder B01-8 |
| B13-12 | ANWB NOT TESTED; EN/DE niet toetsbaar op deze tak. Vogelbescherming: **R1 ophaaldatum 10-12-2026 vastgelegd** | Onafhankelijke controle / integratie |
| B13R1-1 | Spanwijdte: §1.1 rondt LPO 40–42 en WT 41 af tot "ca. 40–40 cm" | **Gesloten 10-12-2026:** eigenaarbesluit — 40–42 cm als rechtstreeks LPO-bronbereik, alleen voor sp019 (§14) |

## 12. Controles

| Controle | Uitkomst |
|---|---|
| CI op de B13-basis `2f9548a` | 64/64 PASS bij de eerste run, volledig uitgelopen vóór de B13-push |
| 597 t.o.v. `2f9548a` | Wat er verschilt:<br>- soortrecords: alleen sp019;<br>- suggestielijsten: 0 verschillen;<br>- vergelijkingsteksten: sp018, sp019, sp113 (Groene-kant Zwarte–Groene en Wielewaal–Groene); Zwarte- en Wielewaal-kant ongewijzigd;<br>- kaartbestanden: 0 verschillen;<br>- 0 fouten |
| Generatoren | `build_life.py`; `build_knowledge.py --check`: 108 profielen, 499 bronnen, gelijk aan de bron |
| Node `tests/*.mjs` | 76/76 PASS |
| Browsertests | **12/12 PASS bij de eerste run**:<br>- `test_species_data`, `_detail`, `_redesign`;<br>- `test_f3_rev2_r01_browser`, `test_kennisbaseline_browser`, `test_soortaudit_browser`;<br>- `test_guide_3d_comparison`, `test_lookalike_r11_browser`, `test_woodpecker_models`;<br>- `test_plumage_compare_layout`, `test_plumage_keyboard_credits`, `test_fot_wee_ux` |
| `test_lookalike_r31_browser` | FAIL bij de eerste run, r. 105 `check_oriole` (sp019-tekstpaar). Zelfde FAIL op de basis `2f9548a` (eigen kopie). Niet veroorzaakt door B13; B13-4 |
| `test_aviandra_month_map` | FAIL bij de eerste run en bij de herhaling, r. 106 (fotopositie sp114). Zelfde FAIL op de basis `2f9548a` (eigen kopie). Lokaal bestaand; in CI eerder 1× herhaald en PASS |
| Weergave 320/390 | Bewijs: `b13/sp019-na.json`, `b13/sp113-na.json` en schermen `*-na-390.png`.<br>Wat zichtbaar is:<br>- Overzicht: nieuwe tekst;<br>- Herkenning: kleden, jaarling, detail, roep;<br>- Leefwijze: broeden, nest, voedsel, gedrag, trek, trend;<br>- Waar: verspreiding, leefgebied, filter duinen;<br>- 0 paginafouten; geen overloop |
| Paren beide richtingen, alle rollen | Groene-teksten zichtbaar onder Mannetje en Vrouwtje (zit); vluchtpaar ongewijzigd; rolcontrole §7 |
| Testartefacten | `tests/screenshots` en `docs/fotokwaliteit/soortaudit/browser.json` teruggezet vóór de commit |

## 13. Revisie B13-R1 (10-12-2026)

| | |
|---|---|
| Basis en herstelpunt | `9fcd20a3ec3702e5f6e0d0d1774df1fb54f67297` (B13, CI 64/64 na één herhaling) |
| Kop vóór de eerste wijziging | lokaal = remote = PR-head = `9fcd20a`; writerclaim Claude actief; werkboom schoon |
| Omvang | sp019: soortrecord (`fieldmarks`, `size.length`, `plumage.juv`, `plumage.jaarling`, `photoTip`, `guideReview`, `distribution`), kennisprofiel (`detail`, `habitat`, `basis`, `discrepancies`), bronnen; Groene-kant van twee bestaande vergelijkingsteksten. Geen kaartdata, media, tests, generatoren of APP_VERSION |
| Bewijs | `docs/catalogus/b13/r1/` (`voor/`, `na/`, `paar/voor`, `paar/na`, `rolcontrole.json`) |

### 13.1 Bronnen

| Code | Passage | Raadpleging | Reikwijdte |
|---|---|---|---|
| JENNI_GROENE_SPECHT | p. 50–54, Ageing criteria, Sexing criteria, fig. 84–91. Wat ChatGPT las:<br>- in volledig jeugdkleed ontbreekt het egale zwarte oogmasker;<br>- na de jeugdrui hebben behouden juveniele handpendekveren duidelijke lichte vlekjes;<br>- doffere, behouden buitenste armpennen contrasteren met vernieuwde groene grote dekveren;<br>- de rui van de binnenste armpennen varieert;<br>- een mix van oude en vernieuwde handpendekveren kan op een volwassen vogel wijzen | **Onafhankelijk gelezen door ChatGPT.** Claude: BLOCKED op 10-12-2026, DOI en ResearchGate gaven client_error (ook op 09-12-2026) | Europa |
| VB_GROENE_SPECHT · Leefgebied | Wat Vogelbescherming zegt:<br>- broedt vooral in kleinschalig cultuurlandschap met oude bomen en in de duinen, maar steeds vaker in polders in recreatiebossen, stadsparken en sportparken;<br>- in grote bosgebieden vaak alleen langs de randen of rond kale stukken;<br>- nest in oude loofbomen;<br>- vergrassing en verruiging zijn nadelig voor mieren | Claude, 10-12-2026 | Nederland |
| SOV_GROENE_SPECHT · Broedtijd | Wat Sovon zegt:<br>- 1975–2000 verdwenen uit grote aaneengesloten bosgebieden op de zandgronden, "maar werd jaren later weer opgevuld in dit habitat";<br>- sterke toename in het Deltagebied;<br>- terugkeer in het rivierengebied;<br>- grote bosgebieden vaak alleen langs randen of rond kaalslagen bezet | Claude, 10-12-2026 | Nederland |
| LPO_GROENE_SPECHT | Description: longueur 30–36 cm, envergure 40–42 cm, poids 180–220 g; geen steekproef, meetmethode of datum | Claude, 10-12-2026 | Frankrijk |
| BTO_GROENE_SPECHT · Biometrics | Wat BTO geeft:<br>- volwassen 188,9 ± 11,5 g (171–206 g = 5e–95e percentiel, n = 439);<br>- juveniel 180,8 g (156–204 g, n = 394) | Claude, 10-12-2026 | Groot-Brittannië, ringgegevens |
| WT_GROENE_SPECHT | 31–33 cm, spanwijdte 41 cm, "490g" (onjuist) | Claude, 09-12-2026; nu als bronsleutel vastgelegd | Groot-Brittannië |

### 13.2 Oud → nieuw

| Veld · scherm | Oud | Nieuw | Bron |
|---|---|---|---|
| `fieldmarks` · Overzicht | "Forse groene specht met rode kruin, zwart oogmasker en geelgroene stuit. …" | "Forse groene specht met rode kruin en geelgroene stuit; volwassen vogels hebben een zwart oogmasker. …" | VB, Jenni (ChatGPT) |
| `size.length` · Overzicht | 30–36 cm | **ca. 30–35 cm**: §1.1, gemiddelde van VB 30–36 en LPO 30–36, stap 5 cm | VB, LPO |
| `size.wingspan` · Overzicht | 40–42 cm | ongewijzigd (zie 13.3) | LPO, WT |
| `size.weight` | 150–250 g, niet getoond | ongewijzigd en niet getoond; als onbevestigd vastgelegd (zie 13.3) | — |
| `plumage.juv` · Herkenning | … "oogt veel minder egaal dan een volwassen vogel. Het geslacht …" | + "Het egale zwarte oogmasker van volwassen vogels ontbreekt nog." Geslachtsvoorbehoud baardstreep behouden | Jenni (ChatGPT) |
| `plumage.jaarling` · Herkenning | baardstreep na vernieuwing; "Gebruik voor de leeftijd niet alleen de vlekking." | Bestaande tekst behouden, plus:<br>- kijk op een scherpe vleugelfoto of in de hand: behouden juveniele handpendekveren met duidelijke lichte vlekjes;<br>- doffere, behouden buitenste armpennen tegen vernieuwde groene grote dekveren;<br>- hoeveel binnenste armpennen vernieuwd zijn, varieert;<br>- apart: een ruigrens binnen de handpendekveren kan op een volwassen vogel wijzen | Jenni (ChatGPT) |
| `photoTip` · Fotografie (niet in Overzicht/Herkenning/Waar) | "… snorstreep voor geslacht, lichaamsvlekken voor jeugd. …" | Wat er nu staat:<br>- baardstreep geeft het geslacht bij volwassen vogels;<br>- zware vlekking en het ontbreken van het egale oogmasker wijzen op een jonge vogel;<br>- voor leeftijd na de jeugdrui is een scherpe foto van de gevouwen vleugel nodig | VB, Jenni (ChatGPT) |
| `guideReview` · bronnenlijst | toelichting "Spanwijdte 40–42 cm volgens RSPB …"; Sovon 09-12; Vogelbescherming 06-11 | LPO toegevoegd; Sovon en Vogelbescherming 10-12. Toelichting: lengte volgens §1.1 uit VB en LPO; spanwijdte volgens LPO en WT; RSPB vermeldt geen maten meer | LPO, WT, RSPB |
| `distribution` · Waar | … "tegenwoordig vooral in kleine (loof)bossen en halfopen landschap. Tussen 1975 en 2000 verdween de soort … en nam hij sterk toe in het Deltagebied." … | Toegevoegd:<br>- steeds vaker in polders in recreatiebossen, stadsparken en sportparken, met oude loofbomen voor het nest en open, niet verruigde grond met mieren;<br>- grote bosgebieden vaak alleen langs de randen of rond kaalslagen bezet;<br>- de verlaten bosgebieden zijn jaren later weer bezet;<br>- de soort keerde terug in het rivierengebied | VB, Sovon |
| Kennisprofiel `detail` | 3 items | 6 items:<br>- leeftijd: geen egaal oogmasker in jeugdkleed;<br>- leeftijd: vleugel na de jeugdrui (vlekjes op handpendekveren, contrast armpennen en grote dekveren, variatie in de rui);<br>- leeftijd: ruigrens handpendekveren, apart | Jenni (ChatGPT) |
| Kennisprofiel `habitat` | 1 item | Wat er nu staat:<br>- leefgebied met stadsparken, sportparken en recreatiebossen, oude loofbomen, open grond met mieren, randen van grote bossen;<br>- nieuw item "ontwikkeling": 1975–2000 en de herbezetting | VB, Sovon |
| Kennisprofiel `basis` | — | `size`-tekst en `biometrics.length` (ca. 30–35 cm uit VB en LPO; WT 31–33 cm valt binnen de band) | VB, LPO, WT |
| Kennisprofiel `discrepancies` | Gewicht (BTO) | Gewicht herschreven (BTO-percentiel tegen LPO-band, WT onjuist, 150–250 g onbevestigd); nieuw: Spanwijdte | BTO, LPO, WT |
| Vergelijken Zwarte ↔ Groene · Koptekening, Groene-kant | "Rode kruin en zwart oogmasker; mannetje met rood in de baardstreep" | "Rode kruin; volwassen met zwart oogmasker, mannetje met rood in de baardstreep" | VB, Jenni (ChatGPT) |
| Vergelijken Wielewaal ↔ Groene · marks Groene | "Let op de rode kruin, het zwarte oogmasker en de geelgroene stuit. Jonge vogels zijn zwaar gevlekt over het hele lichaam." | "Let op de rode kruin en de geelgroene stuit; volwassen vogels hebben een zwart oogmasker. Jonge vogels zijn zwaar gevlekt over het hele lichaam en missen het egale oogmasker." | VB, Jenni (ChatGPT) |

Ongewijzigd en beschermd:
- `keyMarks`: "Bij volwassen vogels een zwart oogmasker…" koppelt het masker al aan de leeftijd;
- `quickPrimary`, MORE, de caution en de rijindeling;
- rij 1 en de labels van het Zwarte–Groene paar;
- de Zwarte- en Wielewaal-kant;
- de suggestievolgorde en de roltoewijzing.

### 13.3 Maten volgens §1.1

| Maat | Bronwaarden | Uitkomst |
|---|---|---|
| Lengte | VB 30–36 (NL), LPO 30–36 (FR); WT 31–33 (GB) ter controle | Twee uitgevers, gelijke definitie. Gemiddelde 30–36, afgerond met stap 5 cm: **ca. 30–35 cm**, getoond; KV-13/KV-14 PASS. B13-3 voor lengte afgedekt |
| Spanwijdte | LPO 40–42, WT 41 | Wel twee uitgevers, maar §1.1 rondt beide af tot "ca. 40–40 cm", een band zonder breedte. **40–42 cm blijft getoond zonder biometrie-item**, vastgelegd in `discrepancies`. Eigenaarbesluit over de afronding nodig (B13R1-1) |
| Gewicht | BTO 171–206 g: 5e–95e percentiel van 439 volwassen vogels, ringgegevens GB. LPO 180–220 g: band zonder steekproef of methode. WT 490 g: onjuist | Volgens §1.1 punt 7 worden verschillende meetmethoden niet gecombineerd; zo is ook bij sp002 een BTO-percentiel apart gehouden. Als veldgidsband blijft alleen LPO over, dus één uitgever. **Niet getoond.** De bestaande 150–250 g is onbevestigd, blijft verborgen in de data en is vastgelegd in `discrepancies`. B13-2 blijft open met deze reden |

### 13.4 Waar · B13-6

B13-6 is inhoudelijk afgedekt. Vogelbescherming (NL) noemt stadsparken en sportparken als broedhabitat, en dat steunt het bestaande filter Stad en dorp. De Waar-tekst noemt nu wat de vogel daar nodig heeft:
- oude loofbomen voor het nest;
- open, niet verruigde grond met mieren om te foerageren.

De habitatfilters zijn ongewijzigd.

### 13.5 Controles

| Controle | Uitkomst |
|---|---|
| Schermen 320/390 (zelfde route en toestand, voor op `9fcd20a`, na op de werkboom) | Overzicht:<br>- nieuwe kenmerktekst;<br>- tegels Lengte **ca. 30–35 cm** (was 30–36 cm) en Spanwijdte 40–42 cm;<br>- geen gewichtstegel.<br><br>Herkenning: juveniel zonder egaal oogmasker; jaarling met vleugelkenmerken en een aparte ruigrens.<br><br>Waar: stadsparken, sportparken en de herbezetting.<br><br>0 paginafouten, geen overloop op 320 en 390. Bewijs:<br>- `r1/voor/sp019-*-voor-{320,390}.png` en `r1/na/sp019-*-na-{320,390}.png`;<br>- `r1/voor/sp019-voor.json` en `r1/na/sp019-na.json` (veld `maten`) |
| Vergelijkingsrollen, beide richtingen | Zie `r1/rolcontrole.json`. Wat er te zien is:<br>- Mannetje en Vrouwtje: zitpaar, nieuwe Koptekening zichtbaar;<br>- In vlucht: ongewijzigd;<br>- Juveniel: volwassen zitpaar (B13-5, appspoor), nu wel met "volwassen" in de Groene-cel;<br>- eerste suggestie vóór en na gelijk.<br><br>Wielewaal-tekstpaar: niet zichtbaar (B13-4, appspoor) |
| 597 t.o.v. `9fcd20a` | Wat er verschilt:<br>- soortrecords: alleen sp019;<br>- suggestievolgorde: 0 verschillen;<br>- kaartbestanden: 0 verschillen;<br>- vergelijkingsteksten: sp019, sp018 (Koptekening Groene-kant), sp113 (Wielewaal-marks Groene-kant);<br>- 0 fouten |
| Generatoren | `build_knowledge.py --check`: 108 profielen, 501 bronnen, gelijk aan de bron. `build_life.py`: geen wijziging |
| Node `tests/*.mjs` | 76/76 PASS bij de eerste run |
| Browser, eerste run | **12/12 PASS**:<br>- `test_species_data`, `_detail`, `_redesign`;<br>- `test_f3_rev2_r01_browser`, `test_kennisbaseline_browser`, `test_soortaudit_browser`;<br>- `test_guide_3d_comparison`, `test_lookalike_r11_browser`, `test_woodpecker_models`;<br>- `test_plumage_compare_layout`, `test_plumage_keyboard_credits`, `test_fot_wee_ux`.<br><br>Na de laatste datumcorrectie (`accessed` Vogelbescherming) is `test_species_data` nogmaals gedraaid: PASS |
| `test_lookalike_r31_browser` | Eerste run FAIL r. 105 `check_oriole` (Wielewaal–Groene tekstpaar). Basis `9fcd20a` (eigen kopie): zelfde FAIL r. 105. Bestaand, B13-4; geen herhaling |
| `test_aviandra_month_map` | Eerste run FAIL r. 106 (fotopositie sp114). Basis `9fcd20a` (eigen kopie): zelfde FAIL r. 106. Herhaling op de werkboom: PASS. Bestaand, wisselend |
| Testartefacten | `tests/screenshots` en `docs/fotokwaliteit/soortaudit/browser.json` teruggezet vóór de commit |

## 14. Afronding B13 (10-12-2026)

| | |
|---|---|
| Eigenaarakkoord | B13-R1 (`ad8e888`) geaccepteerd als werkcheckpoint. CI op `ad8e888`: 64/64 na één herhaling (browserinstallatie op de runner) |
| B13R1-1 | Eigenaarbesluit, alleen voor sp019: 40–42 cm wordt getoond als rechtstreeks LPO-bronbereik. Vastgelegd in de bestaande velden:<br>- kennisprofiel `discrepancies` (Spanwijdte), met The Wildlife Trusts 41 cm (binnen het LPO-bereik) en het afrondingseffect "ca. 40–40 cm";<br>- toelichting in `guideReview.note`.<br>Weergave ongewijzigd: Spanwijdte 40–42 cm |
| Gewicht | Bewijsstatus blijft open (B13-2): niet getoond; BTO-percentiel en LPO-band niet combineerbaar; 150–250 g onbevestigd |
| Fotografie-route | Route: soort → Herkenning → Vogelfotografie → Camera-instellingen. De kaart "Fotografeer Groene Specht" toont op 320 en 390:<br>- de baardstreep als geslachtskenmerk bij volwassen vogels;<br>- zware vlekking en het ontbreken van het egale oogmasker als kenmerk van een jonge vogel;<br>- dat een scherpe foto van de gevouwen vleugel nodig is voor de leeftijd na de jeugdrui.<br>0 paginafouten, geen overloop. **VERIFIED.**<br>Bewijs: `b13/afronding/sp019-fotografie-na-{320,390}.png` en `sp019-fotografie-na.json` |
| Open, in sporen | Appspoor:<br>- B13-4 (Wielewaal–Groene tekstpaar onzichtbaar);<br>- B13-5 (volwassen tabel onder Juveniel).<br><br>Kaartspoor: B13-11 (onder B01-8).<br><br>Overig open: B13-1, B13-2, B13-7, B13-10, B13-12 |
| Controles | `build_knowledge.py --check` OK (108 profielen, 501 bronnen). Gerichte tests, alle PASS bij de eerste run:<br>- `test_species_data`;<br>- `test_kennisbaseline_browser`;<br>- `test_f3_rev2_r01_browser`;<br>- `test_species_detail` (bevat de Fotografie-route) |
| Volgende basis | De afrondingscommit is de basis voor B14 (sp020) |
