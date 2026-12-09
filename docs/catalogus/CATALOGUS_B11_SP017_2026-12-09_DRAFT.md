# Cataloguscontrole 597 · batch B11 · sp017 (Kleine Bonte Specht)

| | |
|---|---|
| App | Aviandra |
| Spoor | Cataloguscontrole 597 (eigenaaropdracht B11, 09-12-2026) |
| Basis en herstelpunt | `18b63ea56e6d73a1c10920c7f585fb9178ea661c` (B10, eigenaarakkoord, CI 64/64 na één herhaling van de offlinecheck) |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief |
| Omvang | Afronding B10 (zie B10 §12), sp017 (soortrecord, kennisprofiel, Leefwijze), vergelijkingen met Grote (sp016) en Middelste Bonte Specht (sp020), inclusief het vluchtvergelijk van de drie soorten. Volgende soort: sp018 Zwarte Specht |
| Status | **DRAFT — wacht op onafhankelijke controle en eigenaarakkoord** · 17/597 behandeld · 16 geaccepteerd · 0 volledig geverifieerd · release HOLD |

## 1. Inventaris vóór de wijziging (Aviandra op `18b63ea`, 390 px)

Sp017 heeft gidsfoto's en dus een kennisprofiel (KB-01). Wat waar staat:
- Overzicht: `fieldmarks` en `size`.
- Herkenning: `plumage` en het kennisprofiel (samenvatting, kenmerken, kritische verschillen, detail, stem).
- Leefwijze: `species_life.json` en het kennisprofiel (`status`, `life`).
- Waar: kaartlagen, `regions`, `distribution` en het kennisprofiel (`habitat`).
- Vergelijken: `guideComparisons.js`.

Voorrang: de kleedvelden en het kennisprofiel staan beide op de soortkaart. Ze spraken elkaar tegen over de kruin van het vrouwtje: het kleedveld zei "lichte kruin", het kennisprofiel "lichte of zwarte kruin". Leefwijze zei "voeren" waar de bron "begeleiden" zegt. Jaarling was leeg.

F3/REV2: `keyMarks` en `quickPrimary` [2, 3] zijn vastgezet in `test_f3_rev2_r01_browser.py` en `test_f3_rev2_r04.mjs` en blijven letterlijk staan. Vóór-bewijs staat in `b11/sp017-*-voor-390.png` en `b11/sp017-voor.json`.

## 2. Bronnen (raadpleegdatum 09-12-2026)

| Code | Bron | Gelezen | Reikwijdte |
|---|---|---|---|
| SOV_KLEINE_BONTE_SPECHT | [Sovon · Kleine Bonte Specht](https://stats.sovon.nl/stats/soort/8870) (live) | Wat Sovon zegt:<br>- broedparen 5.800–7.500 (2018–2020);<br>- trend broedvogels vanaf 1990 en de laatste 12 jaar significante toename (< 5 %/jaar); geen wintertrend;<br>- wintermaximum 15.000–20.000;<br>- Rode Lijst "-";<br>- broedgebied duinstreek, delen van het rivierengebied en vrijwel heel Hoog-Nederland; standvogel;<br>- nest meestal in een dode loofboom of een dood deel van een levende loofboom, meest zachthout (berk, populier, wilg), ook beuk; vrijwel steeds een nieuw hol;<br>- eileg half april tot half mei; meestal 5–6 eieren; broedduur 10–11; nestjongen 21–25; één broedsel;<br>- loofbos, soms oude hoogstamboomgaarden en parken | Nederland |
| VB_KLEINE_BONTE_SPECHT | [Vogelbescherming · Kleine bonte specht](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/kleine-bonte-specht) | Wat Vogelbescherming zegt:<br>- 14–16 cm, spanwijdte 26 cm; musgroot;<br>- horizontale rugstrepen; mannetje klein rood petje, vrouwtje helemaal geen rood; geen rode "broek"; golvende vlucht;<br>- roep schel, hoog, snel kie-kie-ki-ki-ki-ki-ki, in de broedtijd (vanaf maart) en de nazomer, verder zwijgzaam;<br>- roffel langer dan bij Grote Bonte Specht, zachter, als een naaimachine;<br>- hoofdzakelijk insecten, 's winters ook fruit; klimt behendig; zoekt in herfst en winter buiten het territorium voedsel, vaak met mezen;<br>- loof- en gemengd bos met zachte boomsoorten;<br>- nest zoals Sovon; kleine, ronde opening;<br>- broedt april–mei, 5–6 eieren, 10–11 en 21–25 dagen, daarna 14–28 dagen begeleid door de ouders;<br>- neemt toe, met regio's waar het minder goed gaat; blijft het hele jaar in het broedgebied | Nederland |
| BZ_KBS | [Blasco-Zumeta & Heinze · Pico menor](https://monteriza.aranzadi.eus/wp-content/uploads/aves/265.dendrocopos-minor.pdf) | Spaanse tekst, letterlijk:<br>- "Macho adulto con capirote de color rojo."<br>- "Hembra adulta con capirote de color claro, si acaso con algunas plumas con punta rosa o rojiza."<br>- Juvenielen alleen in uitgesproken gevallen op geslacht te brengen.<br>- "CUIDADO: en edades muy tempranas puede haber machos sin nada de rojo en el capirote."<br>- Juveniel: witte top aan de handpennen.<br>- 1e kalenderjaar herfst / 2e kalenderjaar voorjaar: lichaam en handpennen als volwassen, contrast tussen geruide en behouden juveniele vleugeldekveren.<br>- Volwassen soms één handpendekveer behouden.<br>- Geen biometrie en geen maanden voor de rui. | Spanje (Pina de Ebro, Ebrovallei) |
| HBW_KBS | [Handbook of the Birds of the World · Lesser Spotted Woodpecker](https://www.hbw.com/node/56214) | Gelezen via een zoekfragment:<br>- man: wit tot lichtbruin voorhoofd, rode kruin smal zwart omrand, zwarte nek;<br>- vrouw: geen rood, wit tot lichtbruine voorkruin, zwarte zij- en achterkruin;<br>- juveniel doffer, licht voorhoofd met donkere punten, onderzijde zwaarder maar vager gestreept;<br>- jong mannetje: grijs gevlekte roze-rode voorkruin; jong vrouwtje: lichte voorkruin met donkere punten | Wereldwijd |
| OB_KBS | [Oiseaux-Birds · Lesser Spotted Woodpecker](https://oiseaux-birds.com/card-lesser-spotted-woodpecker.html) | Wat Oiseaux-Birds zegt:<br>- 16–26 g, afhankelijk van ondersoort;<br>- flanken fijn gestreept; onderstaartdekveren vaak zwart gevlekt;<br>- vrouw met licht getinte voorkruin;<br>- jong vrouwtje: lichte voorkruin met enkele roodachtige punten | Europa |
| BTO_KBS | [BTO BirdFacts · Lesser Spotted Woodpecker](https://www.bto.org/understanding-birds/birdfacts/lesser-spotted-woodpecker) | volwassen 20,7 g (19–22,5 g, n=59); juveniel 20,5 g | Groot-Brittannië |
| RSPB, WT, ZTL | bestaand (kennisprofiel), aanvullend RSPB-zoekfragment | RSPB: "Males have a red crown; females black" | Groot-Brittannië / Europa |

**Raadpleegwijze.** Alle pagina's zijn via WebFetch gelezen. Sovon en GBIF gaven live antwoord. Voor Vogelbescherming gaf de tool geen ophaaldatum. Of die pagina live was, staat dus niet vast (B11-11).

## 3. Wijzigingen per veld

| Veld | Was | Nu | Bron | App-plek |
|---|---|---|---|---|
| `fieldmarks` | dwarsbanden "over de rug" | dwarsbanden "over rug en vleugels" | BZ_KBS, WT | Overzicht |
| `plumage.adult_m` | "Rood op de kruin; kleine snavel en gebandeerde rug." | Rode kruin, smal zwart omrand, met een wit tot lichtbruin voorhoofd. Achterhoofd en nek zwart. Rug en vleugels zwart met witte dwarsbanden; kleine snavel | HBW_KBS, BZ_KBS, VB | Herkenning |
| `plumage.adult_f` | "Lichte kruin zonder opvallend rood; gebandeerde rug." | Geen rood op de kop. Voorhoofd en voorkruin wit tot lichtbruin; zijkanten en achterkant van de kruin zwart. Soms enkele kruinveren met een roze of roodachtige punt | HBW_KBS, RSPB, BZ_KBS, VB | Herkenning |
| `plumage.juv` | "Lijkt sterk op adult. Rood … variabel … witte toppen." | Wat er nu staat:<br>- doffer dan volwassen, het lichte voorhoofd deels donker gepunt, onderzijde zwaarder maar vager gestreept;<br>- rood op de kruin varieert: jonge mannetjes meestal met grijs gevlekt roze-rood op de voorkruin, jonge vrouwtjes weinig of geen rood;<br>- het geslacht is alleen in uitgesproken gevallen te bepalen; heel jonge mannetjes kunnen nog geen rood hebben;<br>- witte toppen aan de handpennen alleen op een scherpe detailfoto | HBW_KBS, BZ_KBS, OB_KBS | Herkenning |
| `plumage.jaarling` | leeg | Wat er nu staat:<br>- periode: van de jeugdrui in het najaar tot het tweede voorjaar;<br>- lichaam en handpennen als volwassen, zonder witte toppen;<br>- op een scherpe detailfoto of in de hand: contrast tussen geruide en behouden juveniele vleugeldekveren;<br>- volwassen vogels houden soms één handpendekveer | BZ_KBS (Spanje) | Herkenning |
| `distribution` | "… ook landgoederen, boomgaarden en vochtige bossen." | Wat er nu staat:<br>- duinstreek, delen van het rivierengebied en vrijwel heel Hoog-Nederland;<br>- vooral loof- en gemengd bos met zachte boomsoorten en dood hout;<br>- soms oude hoogstamboomgaarden en parken.<br>"Landgoederen" en "vochtige bossen" zijn geschrapt: geen bron | SOV, VB | Waar |
| `regions`, `size`, status, maanden, `frequency` | — | ongewijzigd (§5, B11-8) | — | — |
| Leefwijze `period` | "apr–mei" | "apr–mei; eileg half april tot half mei" | SOV; VB "broedt april–mei" | Leefwijze |
| Leefwijze `nest` | "Holte in dode tak of zacht, rottend hout, vaak berk, wilg of populier." | Wat er nu staat:<br>- zelfgehakte holte met een kleine, ronde opening;<br>- meestal in een dode loofboom of een dood deel van een levende;<br>- vooral zachthout (berk, populier, wilg), soms beuk;<br>- vrijwel steeds een nieuwe holte | SOV, VB | Leefwijze |
| Leefwijze `diet` | "Insecten en larven op stammen en twijgen; in de winter ook vruchten." | "Hoofdzakelijk insecten; 's winters ook wel fruit." | VB | Leefwijze |
| Leefwijze `behaviour` | "Foerageert vaak hoog aan dunne takken. Ouders voeren uitgevlogen jongen nog 14–28 dagen." | Wat er nu staat:<br>- klimt behendig, vaak hoog in de kroon op dunne takken;<br>- in herfst en winter ook buiten het territorium, niet zelden met mezen;<br>- golvende vlucht;<br>- na het uitvliegen **begeleiden** de ouders de jongen nog zo'n 14–28 dagen | VB, RSPB | Leefwijze |
| Leefwijze `migration` | "Standvogel; buiten broedtijd een ruimer voedselgebied." | blijft het hele jaar in het broedgebied; zoekt in herfst en winter ook buiten het territorium | VB, SOV | Leefwijze |
| Leefwijze `voice` | "Hoge snelle reeks kie-roepen. Roffel langer en zachter …" | roep schel, hoog, snel, met seizoen; roffel langer en zachter, als een naaimachine | VB | niet op de soortkaart |
| Eieren 5–6, broedduur 10–11, nestjongen 21–25, 1 broedsel | — | ongewijzigd, bevestigd | SOV, VB | Leefwijze |
| Kennisprofiel `detail` | 2 items | geslacht (voorhoofd/voorkruin, zwarte achterkruin, roze punten), leeftijd (variatie in rood, heel jonge mannetjes soms zonder), jaarling (dekveren) | + HBW_KBS, BZ_KBS, OB_KBS | Herkenning |
| Kennisprofiel `voice` | roep, roffel | roep met seizoen en zwijgzaamheid; roffel als een naaimachine | VB | Herkenning |
| Kennisprofiel `status` trend | sinds 1990 toe | + de laatste 12 jaar; regio's waar het minder gaat | SOV, VB | Leefwijze |
| Kennisprofiel `life` | gedrag | + broeden (5–6; eileg; 10–11; 21–25; 14–28 begeleid) | SOV, VB | Leefwijze |
| Kennisprofiel `discrepancies` | leeg | kruin vrouwtje; gewicht | — | intern |
| Ongewijzigd (F3) | `keyMarks` (o.a. "lichte of zwarte kruin"), `quickPrimary`, `summary`, `caution`, `critical`, `similar`, foto's | — | — | — |

## 4. Kleden en geslacht

**Rood bij jonge vogels.** HBW, Oiseaux-Birds en BZ_KBS zeggen het volgende:
- Jonge mannetjes hebben meestal een grijs gevlekte, roze-rode voorkruin.
- Jonge vrouwtjes hebben weinig of geen rood, soms enkele roodachtige punten.
- Heel jonge mannetjes kunnen nog geen rood hebben.

Bruikbaarheid: alleen uitgesproken gevallen zijn op geslacht te brengen. Rood op de kruin van een jonge vogel is dus geen zelfstandig geslachtskenmerk.

**Vrouwtje.** HBW en RSPB geven een lichte voorkruin en een zwarte zij- en achterkruin. BZ_KBS (Spaans materiaal) noemt de kruin "claro". Aviandra volgt HBW/RSPB en noemt de roze punten als uitzondering (B11-1).

| Kleed | Kenmerk | Kijkhoek | Veld of detail | Bron |
|---|---|---|---|---|
| Man | rode kruin, smal zwart omrand; licht voorhoofd; zwarte nek | opzij, voor | veld | HBW_KBS, BZ_KBS |
| Vrouw | lichte voorkruin, zwarte zij- en achterkruin, geen rood | opzij, voor | veld | HBW_KBS, RSPB |
| Vrouw | soms een enkele kruinveer met roze punt | kop van dichtbij | detailfoto | BZ_KBS |
| Juveniel | doffer, bruinig zwart, voorhoofd donker gepunt, onderzijde vager en zwaarder gestreept | opzij | veld bij goed licht | HBW_KBS |
| Juveniel | witte top aan de handpennen | vleugelpunt | detailfoto | BZ_KBS |
| Na de jeugdrui | contrast tussen geruide en juveniele vleugeldekveren | gevouwen vleugel | detailfoto of in de hand | BZ_KBS |
| Alle | dwarsbanden over rug en vleugels; geen grote witte schoudervlekken | rug, opzij, vlucht van boven | veld | VB, WT |
| Alle | geen rode onderstaart; onderstaartdekveren vaak zwart gevlekt; flanken fijn gestreept | opzij, onder | veld (vlekken: detailfoto) | VB, OB_KBS |

## 5. Maten

| Maat | Aviandra | Bronwaarden | Beoordeling |
|---|---|---|---|
| Lengte | ca. 14–16 cm | VB 14–16; ZTL 14–16; BZ 14–15 | Volgt de norm §1.1. Ongewijzigd |
| Spanwijdte | ca. 25–27 cm | VB 26; ZTL 24–28 | Volgt de norm §1.1. Ongewijzigd |
| Gewicht | 17–25 g | BTO 19–22,5 (GB, n=59); OB 16–26 (per ondersoort) | Andere populaties: niet combineren (§1). Ongewijzigd; herkomst onbekend (B11-3) |
| Formaat zonder referentie | — | VB, RSPB "musgroot" | Bestaande waarschuwing in kennisprofiel en vergelijkingen blijft: alleen met referentie bruikbaar |

## 6. Vergelijken

Eerste suggesties zijn ongewijzigd:
- sp017: [sp016, sp020]
- sp016: [sp020, sp017]
- sp020: [sp016, sp017]

Indeling en rijen (3) zijn ook ongewijzigd.

| Vergelijking | Wijziging | Bron |
|---|---|---|
| Grote–Kleine · vrouwtje | Kopregel Kleine: "Licht voorhoofd en voorkruin, zwarte achterkruin, geen rood …". Rij Kop: "Lichte voorkruin, zwarte achterkruin; geen rood" | HBW_KBS, RSPB |
| Kleine–Middelste | Tip: bij jonge Kleine Bonte Spechten varieert het rood en kan het ontbreken | BZ_KBS, HBW_KBS |
| Grote–Kleine volwassen; vluchtvergelijk | gecontroleerd, ongewijzigd | VB, WT |

**Rolcontrole** (gekozen rol tegenover getoonde tabel en tekst, beide richtingen, 320 en 390 px; `b11/paar/paren.json`):

| Vergelijking | Rol | Getoonde tabel | Klopt |
|---|---|---|---|
| Grote ↔ Kleine | Mannetje | volwassen paar | ja |
| Grote ↔ Kleine | Vrouwtje | vrouwtjespaar | ja |
| Grote ↔ Kleine | In vlucht | vluchtvergelijk | ja |
| Grote ↔ Kleine | Juveniel | volwassen paar, tabelkop "Mannetje" | **nee** (geen jongepaar; B11-7) |
| Kleine ↔ Middelste | Portret, Mannetje | volwassen paar | ja |
| Kleine ↔ Middelste | Vrouwtje | volwassen paar, tabelkop "Mannetje" / "Volwassen" | **nee** (B11-7) |
| Kleine ↔ Middelste | Juveniel | volwassen paar, met melding "geen gecontroleerd fotopaar" | **nee** (B11-7) |
| Kleine ↔ Middelste | In vlucht | vluchtvergelijk | ja |

De afwijkingen bestonden al op de basis. Het is appgedrag en valt buiten de catalogusscope. Ze zijn geregistreerd voor het aparte appspoor, samen met B10-7.

## 7. Soortdossier voor eigen foto's en 3D

| Kleed · houding · kijkhoek | Zichtbaar | Niet of nauwelijks zichtbaar |
|---|---|---|
| Man · op dunne tak · zijaanzicht | rode kruin smal zwart omrand, licht voorhoofd, zwarte nek, witte wang en keel met zwarte baardstreep, dwarsbanden op rug en vleugels, geen rode onderstaart | handpentoppen, dekveren |
| Vrouw · zijaanzicht | als man, maar lichte voorkruin en zwarte achterkruin, geen rood; zelden een roze veerpunt | roze punten zonder detailfoto |
| Volwassen · rugaanzicht | zwart met witte dwarsbanden over rug en vleugels, geen grote witte schoudervlekken | kruinkleur bij sterk voorover |
| Juveniel · zijaanzicht | doffer, bruinig zwart, voorhoofd donker gepunt, onderzijde zwaarder maar vager gestreept; rood op de kruin variabel | geslacht (meestal niet), handpentoppen |
| Juveniel · detail vleugelpunt | witte toppen aan de handpennen | — |
| Na de jeugdrui · gevouwen vleugel detail | contrast geruide tegen juveniele dekveren | in het veld niet te zien |
| In vlucht · van boven | gebandeerde rug en vleugels, golvende vlucht | onderstaart |
| In vlucht · van onderen | lichte onderzijde zonder rood, fijn gestreepte flanken | rug |

Over de baardstreep: HBW noemt een zwarte baardstreep (fragment). Deze rij is beeldreferentie; de baardstreep staat niet in een appveld. Er is geen vluchtfoto van de Kleine Bonte Specht (bestaand). 3D-modellen zijn niet gewijzigd.

## 8. Kaart sp017

| Controle | Uitkomst |
|---|---|
| Taxon | GBIF 9015784 *Dryobates minor* (Linnaeus, 1758), ACCEPTED (opgeslagen kopie 27-11-2026); gelijk aan `speciesDistribution.js` |
| Filters | taxonKey=9015784, country=NL, datasetKey EOD, year=2020,2025, hasGeospatialIssue=false |
| Peildata | jaarrond 08-11-2026; maand 03-12-2026; GBIF live 09-12-2026 |
| Totaal | GBIF 1.635 tegen jaarrondsom 1.584 (45 vakken), verschil 51. De jaarrondlaag toont alleen vakken met minstens 5 meldingen. Dat kan het verschil verklaren, maar het is niet exact getoetst |
| Maandlaag (bandbreedte) | 12/12 maandtotalen binnen de band |
| Vakken (jaarrond exact, maand als band, GBIF) | 1295: 149 / 114–123 / 120 · 1103: 103 / 93–96 / 74 · 1102: 89 / 79–97 / 100 · 1168: 75 / 68–86 / 103 · 1166: geen stip / 2–8 / 2 · 1039: 31 / 14–41 / 26 |
| Duiding | Jaarrondlaag: 1/6 consistent (1166 onder de drempel) en 5/6 afwijkend. Maandband bevat GBIF in 3/6 vakken. 1168 is opnieuw laag. Dit is een aanwijzing voor een mogelijke verschuiving in de vaktoewijzing; oorzaak en volledigheid blijven open onder B11-9 en B01-8 |
| Aanvulling | Geen verifieerbare aanvulling vastgesteld. Geen kaartdata gewijzigd; privéwaarnemingen en gevoelige locaties niet geraakt |

Bewijs: `b11/kaartcontrole_gbif_maanden.json`.

## 9. Open punten B11

| ID | Punt | Vervolg |
|---|---|---|
| B11-1 | Kruin vrouwtje: BZ (Spanje) "claro" tegenover HBW/RSPB zwarte achterkruin. Het vastgezette kenmerk "lichte of zwarte kruin" (F3) blijft staan | Eigenaar; F3-tekst alleen via apart besluit |
| B11-2 | HBW alleen via zoekfragment gelezen; de volledige tekst zit achter een betaalmuur | Volledige tekst of tweede veldgids |
| B11-3 | Gewicht 17–25 g: herkomst onbekend; BTO 19–22,5 (GB), OB 16–26 | Tweede primaire bron |
| B11-4 | Rui: BZ geeft geen maanden; "najaar" volgt alleen uit "otoño" | Open |
| B11-5 | Vliegvlug worden en zelfstandigheid niet apart gebrond; alleen 21–25 dagen in het nest en 14–28 dagen begeleid | Open |
| B11-6 | Broedmaanden: eileg tot half mei geeft jongen tot ongeveer half juni in het nest (rekensom, geen bron); maandveld apr–mei ongewijzigd | Open |
| B11-7 | Rolcontrole: rol Juveniel (Grote↔Kleine) en rollen Vrouwtje/Juveniel (Kleine↔Middelste) tonen de volwassen tabel (§6) | Appspoor, samen met B10-7 |
| B11-8 | Habitatfilters: Sovon noemt duinstreek, hoogstamboomgaarden en parken ("soms"). Labels bos en rivierengebied ongewijzigd | Eigenaar |
| B11-9 | Kaart: 5/6 vakken afwijkend in de jaarrondlaag; 1168 laag | Onder B01-8 |
| B11-10 | Zwart gevlekte onderstaartdekveren en fijn gestreepte flanken: één bron (OB), niet in een appveld | Open |
| B11-11 | Vogelbescherming: geen ophaaldatum, live niet vastgesteld | Onafhankelijke live controle |
| B11-12 | Sovon geeft geen wintertrend | Open |
| B11-13 | ANWB NOT TESTED; EN/DE niet toetsbaar op deze tak | Bij integratie |
| B06-11, B01-8 | bestaand | — |

## 10. Controles

| Controle | Uitkomst |
|---|---|
| Generatoren | `build_life.py` 301 soorten; `build_knowledge.py` en `--check`: 108 profielen, 494 bronnen (+4), gelijk aan de bron, KV-13/KV-14 PASS |
| Node `tests/*.mjs` | 76/76 PASS |
| Browsertests | `test_species_data`, `_detail`, `_redesign`, `test_f3_rev2_r01_browser`, `test_kennisbaseline_browser`, `test_soortaudit_browser`, `test_guide_3d_comparison`, `test_lookalike_r11_browser`, `test_woodpecker_models`, `test_mobile_owner_review`: alle PASS bij de eerste run |
| `test_aviandra_month_map` | Eerste run FAIL (r. 106, fotopositie na terugkeer uit Vogelfotografie, na 7 PASS-regels). Eén herhaling: FAIL op dezelfde regel, na 4 PASS-regels. Basis `18b63ea`: 1 run PASS. De test opent sp114 Boerenzwaluw; dat record is ongewijzigd (597-vergelijking). Bekend flake sinds B07; CI beslist |
| 597 t.o.v. `18b63ea` | records: alleen sp017 gewijzigd (sp016-nest zit in Leefwijze, niet in het record); suggesties: 0 verschillen; vergelijkingsinhoud (rijen): sp016 en sp017 (vrouwtjespaar); tipwijziging Kleine–Middelste zichtbaar bij sp017 en sp020; 0 fouten |
| Soortkaart vóór/na 390 en 320 px | alle nieuwe teksten zichtbaar, oude teksten weg (`b11/sp017-na.json`); 0 paginafouten; geen overloop |
| sp016-nest (B10-afronding) | "zachte houtsoorten zoals berk" zichtbaar in Leefwijze (`b10/sp016-status-afronding-390.png`) |
| Paren 320/390, beide richtingen, alle rollen | sp017↔sp016 en sp017↔sp020: geen overloop, 0 fouten; rolcontrole in §6 (`b11/paar/paren.json`) |
| EN/DE, ANWB | NOT TESTED op deze tak |
