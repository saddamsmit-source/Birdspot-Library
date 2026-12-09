# Cataloguscontrole 597 · batch B13 · sp019 (Groene Specht · *Picus viridis*)

| | |
|---|---|
| App | Aviandra |
| Spoor | Cataloguscontrole 597 (eigenaaropdracht B12-afronding + B13, 09-12-2026) |
| B12-werkcheckpoint en B13-basis | `2f9548a025f3f18701936aef63947fecc9b525b0` (B12-afronding; CI 64/64 bij de eerste run) |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief; lokaal = remote = PR-head = `2f9548a` bij de start van de B13-commit |
| Omvang | sp019: soortrecord, kennisprofiel, Leefwijze, vergelijkingsteksten Groene-kant (Zwarte–Groene zit, Wielewaal–Groene tekstpaar). Kaart alleen gecontroleerd |
| Status | **WACHT OP AKKOORD** · 19/597 behandeld · 18 geaccepteerd · 0 volledig geverifieerd · release HOLD |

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
| Volwassen man · op de grond foeragerend · zijaanzicht | rode kruin, zwart oogmasker, baardstreep met rode kern, grijze dolksnavel, olijfgroene rug, lichtere onderzijde | stuit (onder de vleugels) |
| Volwassen vrouw · zijaanzicht kop | als man; baardstreep geheel zwart | — |
| Volwassen · van achteren of schuin achter | rode kruin en groene rug | baardstreep: geslacht onzeker |
| Volwassen · tegen stam | groene rug, stuit soms zichtbaar tussen de vleugels | onderzijde |
| Volledig jeugdkleed · zijaanzicht | zwaar gevlekt en gestreept over kop, onderzijde en lichaam | geslacht niet zeker uit de baardstreep (kleurige toppen kunnen ontbreken) |
| Eerste herfst/winter · kop dichtbij | vernieuwde baardstreepveren: rood (man) of zwart (vrouw) | moultdetails van vleugel en dekveren: niet gebrond (B13-8) |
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
| B13-2 | Gewicht 150–250 g: geen herleidbare bron; BTO 171–206 g is één uitgever (GB); WT 490 g onjuist. Blijft verborgen | Tweede uitgever of eigenaarbesluit |
| B13-3 | Lengte en spanwijdte zonder kennisbiometrie; spanwijdte één uitgever (WT 41) | Brontoets volgens norm §1.1 |
| B13-4 | Wielewaal–Groene tekstpaar niet zichtbaar; `test_lookalike_r31_browser` faalt op de basis en op deze tak (r. 105) | Appspoor |
| B13-5 | Rol Juveniel toont het volwassen zitpaar (kop "Mannetje") | Appspoor, met B10-7/B11-7/B12-7 |
| B13-6 | Filter `stedelijk` alleen gesteund door GB-bron (RSPB parken en tuinen) | Nederlandse bron of eigenaarbesluit |
| B13-7 | Halsbandparkiet (VB-lookalike) zonder vergelijkingspaar | Later besluit |
| B13-8 | Ruidetails buiten de baardstreep (veergroepcontrast, ruigrens handpendekveren) niet door Claude gebrond | Na eigen lezing Jenni |
| B13-9 | Oogmasker bij jongen niet gebrond | Open |
| B13-10 | Tegel "Broedperiode" toont het maandveld mrt–jun (VB); eileg volgens Sovon half april–half mei; afkorting zoals B12-10 | Appspoor / eigenaar |
| B13-11 | Kaart: 6/6 vakken afwijkend in de jaarrondlaag; 1295 jaarrond > maandsom | Onder B01-8 |
| B13-12 | Vogelbescherming zonder ophaaldatum; ANWB NOT TESTED; EN/DE niet toetsbaar op deze tak | Onafhankelijke controle / integratie |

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
