# Cataloguscontrole 597 · batch B10 · sp016 (Grote Bonte Specht)

| | |
|---|---|
| Spoor | Cataloguscontrole 597 (eigenaaropdracht B10, 09-12-2026) |
| Basis en herstelpunt | `e401f22066276bfeecfa9a9b99388f4e66299dc8` (B09-R1, eigenaarakkoord, CI 64/64 na één herhaling van mobile-field-qa) |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief |
| Omvang | sp016: soortrecord, kennisprofiel, Leefwijze. Vergelijkingen met Middelste Bonte Specht (sp020) en Kleine Bonte Specht (sp017), inclusief het vluchtvergelijk van de drie soorten. Volgende soort: sp017 Kleine Bonte Specht |
| Status | **Eigenaarakkoord B10 — werkcheckpoint `18b63ea56e6d73a1c10920c7f585fb9178ea661c`** (CI 64/64 na één herhaling van de offlinecheck); afronding in §12 · 16/597 behandeld · 16 geaccepteerd · 0 volledig geverifieerd · release HOLD |

## 1. Inventaris vóór de wijziging (app op `e401f22`, 390 px)

Sp016 heeft gidsfoto's en dus een kennisprofiel (KB-01). Waar de app elk veld toont:

| Tabblad | Veld | Bron in de code |
|---|---|---|
| Overzicht "Snel herkennen" | `fieldmarks`, `size` | `species.js` |
| Herkenning · Verenkleed en vlucht | `plumage.adult_m/adult_f/juv/jaarling`; vluchtfoto-onderschrift (media, niet geraakt) | `species.js`, `guideMedia.js` |
| Herkenning · Meer kenmerken | `summary`, `keyMarks`, `caution`, `critical`, `detail`, `voice` | `knowledge.json` → `speciesKnowledge.js` |
| Leefwijze | broedperiode, eieren, broedduur, jongen in nest, broedsels, `nest`, `diet`, `behaviour`, `migration`; daaronder kennisprofiel `status` en `life` | `species_life.json` → `speciesLife.js`; `knowledge.json` |
| Waar | kaartlagen, leefgebiedlabels (`regions`), `distribution`, kennisprofiel `habitat` | `species.js`, `speciesDistribution.js`, `speciesExtraMonthMaps.js` |
| Vergelijken | paren en vluchtvergelijk | `guideComparisons.js` |

Voorrang: het kennisprofiel en Leefwijze staan beide in de app. Ze spraken elkaar niet direct tegen, maar Leefwijze had drie onbewezen of onjuiste details ("doorgaans jaarlijks nieuw", "liefst in zachter hout", "plus noten"), en "eileg vanaf begin april" week af van Sovon. Het levensveld `voice` (`speciesLife.js`) staat niet op de soortkaart; de kaart toont de stemtekst uit het kennisprofiel. Beide zijn gelijkgetrokken. Jaarling was leeg.

F3/REV2-uitgangspunt: paren en foto's volgens eigenaarbesluit B (24-11-2026). De `keyMarks` en `quickPrimary` van sp016 zijn in `test_f3_rev2_r01_browser.py` vastgezet en blijven letterlijk staan. Vóór-bewijs: `b10/sp016-*-voor-390.png`, `b10/sp016-voor.json`.

## 2. Bronnen (raadpleegdatum 09-12-2026)

| Code | Bron | Gelezen | Toepasbaarheid |
|---|---|---|---|
| SOV_GROTE_BONTE_SPECHT | [Sovon · Grote Bonte Specht](https://stats.sovon.nl/stats/soort/8760) (live) | broedparen 97.000–130.000 (2018–2020); trend broedvogels vanaf 1990 en laatste 12 jaar significante toename (< 5 %/jaar); winter vanaf 1980 toename, laatste 12 jaar significante afname; wintermaximum 200.000–300.000; verspreiding (bosrijke zandgronden, sinds 1975 opener delen); standvogel, najaarsdoortrek mogelijk deels lokaal; nest in dode en levende bomen, voorkeur loofbomen, ongeveer de helft nieuw hol; eileg half april tot eind mei; één broedsel; broedduur 10–12; nestjongen 20–23; leefgebied incl. agrarisch cultuurlandschap met lanen en veldbosjes; Rode Lijst "-" | Nederland |
| VB_GBS | [Vogelbescherming · Grote bonte specht](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/grote-bonte-specht) (opgeslagen kopie 30-11-2026) | lengte 23–26 cm; rode "broek"; witte schoudervlekken in vlucht; man rode vlek achterhoofd, vrouw zonder; jongen rood petje; golvende vlucht; roffel luid maar relatief kort, roep "tsjik"; voedsel per seizoen; klimmen; leefgebied; broedt vanaf begin april; holte met rond gat; 5–7 eieren; 10–12 / 20–23 dagen; ouders verdelen uitgevlogen jongen, ~10 dagen zorg; trek aug–okt | Nederland |
| VB_GBS_MBS | [Vogelbescherming · Grote bonte vs. middelste bonte](https://www.vogelbescherming.nl/actueel/bericht/grote-bonte-vs-middelste-bonte-specht) (opgeslagen kopie) | man rood achterhoofd; jong volledig rode kruin, zwart begrensd; Middelste opener gezicht, halsstreep niet verbonden met achterhoofd, meer gestreept op flanken en buik, iets kleiner, roep "kwèè" | Nederland |
| BZ_GBS | [Blasco-Zumeta & Heinze · Great Spotted Woodpecker](https://www.blascozumeta.com/specie_files/08760_ENG_Dendrocopos_major_aranzadi.pdf) | 20–25 cm; man rode nekvlek, vrouw egaal blauwzwart achterhoofd; juveniel: rode kruin zwart omrand, zwart achterhoofd, witte top buitenste handpennen, dof rode onderstaartdekveren, smalle spitse buitenste staartpunten; geslacht juveniel alleen in uitzonderlijke gevallen; 1e kj herfst / 2e kj voorjaar: diepzwarte kleine, middelste en binnenste grote dekveren tegen doffe juveniele handpendekveren en buitenste grote dekveren; volwassen: egaal glanzend zwart, diep rode onderstaartdekveren, brede ronde staartpunten; jeugdrui gedeeltelijk, meestal voltooid in november; sommige juveniele handpendekveren nog een jaar; waarschuwing dat sommige volwassen vogels vergelijkbare veren hebben | Europa (Iberisch materiaal) |
| RSPB_GBS | [RSPB · Great Spotted Woodpecker](https://www.rspb.org.uk/birds-and-wildlife/great-spotted-woodpecker) | roffel ongeveer een seconde; roep "tchick"; jong rode kruin; geen maten | Groot-Brittannië |
| BTO_GBS | [BTO BirdFacts · Great Spotted Woodpecker](https://www.bto.org/understanding-birds/birdfacts/great-spotted-woodpecker) | volwassen 78,7 g (71–87, n=2113); juveniel 76,9 g; vleugel 132 mm; legsel 4–6; broedduur 14–16; nestjongen 19,5–23,5; 1 broedsel | Groot-Brittannië (ringgegevens) |
| WT_GBS, DK_GBS | bestaand (kennisprofiel) | lengte 21–23 / 22–23 cm; spanwijdte 36 / 34–39 cm | Groot-Brittannië / Europa |
| OISEAUX | [oiseaux.net · Pic épeiche](https://oiseaux.net/birds/great.spotted.woodpecker.html) | 24 cm; spanwijdte 34–39 cm; gewicht 70–98 g | Europa (verzamelsite) |

## 3. Wijzigingen per veld

| Veld | Was | Nu | Bron | App-plek |
|---|---|---|---|---|
| `fieldmarks` | "… felrode onderstaart …" | "… diep rode onderstaartdekveren, bij jonge vogels doffer rood …" | BZ_GBS | Overzicht |
| `plumage.adult_m` | "Rode achterhoofdvlek; verder zwarte kruin." | zwarte kruin met rode vlek op het achterhoofd (nekvlek); kruin zelf niet rood; onderstaartdekveren diep rood | VB_GBS, VB_GBS_MBS, BZ_GBS | Herkenning |
| `plumage.adult_f` | "Geen rode achterhoofdvlek; …" | zwarte kruin, egaal blauwzwart achterhoofd, geen rood op de kop; onderstaartdekveren diep rood | BZ_GBS, VB_GBS | Herkenning |
| `plumage.juv` | rode kruin met zwarte begrenzing | + zwart achterhoofd; onderstaartdekveren dof rood; alleen op scherpe detailfoto: witte top buitenste handpennen, smalle spitse buitenste staartpunten; geslacht zelden te bepalen | BZ_GBS, VB_GBS_MBS | Herkenning |
| `plumage.jaarling` | leeg | na de jeugdrui (meestal klaar in november) tot volgend voorjaar; kop en lichaam als volwassen; op scherpe detailfoto vleugelcontrast dekveren; sommige vogels houden juveniele handpendekveren een jaar, sommige volwassen vogels lijken daarop | BZ_GBS | Herkenning |
| `regions` | bos, stedelijk | + agrarisch (Boerenland) | SOV ("ook wel in agrarisch cultuurlandschap met lanen en veldbosjes"; uitbreiding over opener delen sinds 1975) | Waar |
| `distribution` | "Bossen, parken en boomrijke tuinen verspreid over Nederland." | heel Nederland waar bomen staan; talrijkst op bosrijke zandgronden; sinds 1975 ook opener delen zoals boerenland met lanen en bosjes | SOV, VB_GBS | Waar |
| `size` | ca. 22–25 cm · ca. 35–40 cm · 70–98 g | ongewijzigd (§5) | — | Overzicht |
| Leefwijze `period` | "apr–jun; eileg vanaf begin april" | "apr–jun; eileg half april tot eind mei" | SOV (VB: broedt vanaf begin april) | Leefwijze |
| Leefwijze `nest` | "… doorgaans jaarlijks nieuw en liefst in zachter hout." | holte met rond gat in dode of levende bomen, voorkeur loofbomen en (afronding §12) zachte houtsoorten zoals berk; ongeveer de helft nieuw, soms jarenlang dezelfde | SOV, VB_GBS | Leefwijze |
| Leefwijze `diet` | "… plus noten." | voorjaar/zomer insecten; winter zaden uit dennen- en sparrenkegels en voer op voedertafels; ook eieren en jongen van andere vogels | VB_GBS | Leefwijze |
| Leefwijze `behaviour` | klimt; golvende vlucht; ~10 dagen voedsel na uitvliegen | + zoekt voedsel in schors en bast; roffelt vroeg in het voorjaar voor het territorium; ouders verdelen de uitgevlogen jongen en voeren ze ~10 dagen | VB_GBS | Leefwijze |
| Leefwijze `migration` | blijven meestal; jongen zwerven | blijven in of nabij broedgebied; jongen zwerven in het najaar, aug–okt soms trek, mogelijk deels lokaal | SOV, VB_GBS | Leefwijze |
| Leefwijze `voice` | "Scherpe tsjik-roep. Korte, krachtige roffel …" | luid "tsjik"; roffel luid maar vrij kort, ongeveer een seconde; roffelen is instrumentaal, geen roep of zang | VB_GBS, RSPB_GBS | niet op de soortkaart |
| Leefwijze eieren, broedduur, jongen in nest, broedsels | 5–7 · 10–12 · 20–23 · 1 | ongewijzigd, bevestigd | VB_GBS, SOV | Leefwijze |
| Kennisprofiel `detail` geslacht/leeftijd | man/vrouw; "pas uitgevlogen jongen volledig rode kruin" | + egaal blauwzwart achterhoofd vrouw; juveniel zwarte rand, zwart achterhoofd, dof rode onderstaart; nieuw item jeugdrui en vleugelcontrast | + BZ_GBS | Herkenning · Mannetje, vrouwtje en juveniel |
| Kennisprofiel `critical` "Onderstaart en flanken" | uitzondering alleen tegenlicht | + jonge vogels doffer rode onderstaart | + BZ_GBS | Herkenning |
| Kennisprofiel `similar` sp020 | "… koppatroon, de onderstaart en de flanken beslissen." | koppatroon en flanken beslissen; onderstaart bij jongen doffer rood, minder onderscheidend | + VB_MBS, BZ_GBS | Vergelijken |
| Kennisprofiel `voice` roffel | "Luid en vrij kort." | + ongeveer een seconde; vroeg in het voorjaar voor het territorium | VB_GBS, RSPB_GBS | Herkenning · Zang en roep |
| Kennisprofiel `status` trend | "neemt sinds 1990 toe" | + ook laatste 12 jaar; wintervogels sinds 1980 toe, laatste 12 jaar af | SOV | Leefwijze |
| Kennisprofiel `life` broeden | "… 5–7 eieren vanaf april …" | meestal 5–7; eileg half april tot eind mei; 10–12; 20–23; daarna ~10 dagen gevoerd | VB_GBS, SOV | Leefwijze |
| Kennisprofiel `habitat` | bos, park, tuin; loof- en gemengd bos | + boerenland met lanen en bosjes | VB_GBS, SOV | Waar |
| Kennisprofiel `discrepancies` | leeg | lengte, gewicht, broedduur/legsel (§9) | — | intern |
| Kennisprofiel `_sources` | — | + BZ_GBS, RSPB_GBS, BTO_GBS | — | intern |
| Ongewijzigd | `keyMarks`, `quickPrimary`, `summary`, `caution`, foto's, onderschriften, `photoTip`, status, maanden, frequentie, Rode Lijst | — | — | — |

## 4. Kleden: wat per kijkhoek zichtbaar is

| Kleed / periode | Kenmerk | Kijkhoek | Veld of detailfoto | Bron |
|---|---|---|---|---|
| Volwassen man | rode vlek op het achterhoofd; kruin zwart | opzij, achter | veld | VB_GBS, BZ_GBS |
| Volwassen vrouw | achterhoofd egaal blauwzwart, geen rood | opzij, achter | veld | BZ_GBS |
| Volwassen | onderstaartdekveren diep rood | opzij, onder | veld | BZ_GBS |
| Volwassen | vleugeldekveren egaal glanzend zwart, geen ruigrens; brede ronde buitenste staartpunten | gevouwen vleugel opzij; staart | detailfoto | BZ_GBS |
| Juveniel (uitvliegen tot jeugdrui, meestal klaar in november) | rode kruin met zwarte rand; achterhoofd zwart | opzij | veld | VB_GBS_MBS, BZ_GBS |
| Juveniel | onderstaartdekveren dof rood | opzij, onder | veld bij goed licht | BZ_GBS |
| Juveniel | witte top buitenste handpennen; smalle spitse buitenste staartpunten | vleugelpunt, staart | detailfoto | BZ_GBS |
| Juveniel | geslacht | — | alleen in uitzonderlijke gevallen (lengte rood op kruin, zwarte band boven het oog) | BZ_GBS |
| Na jeugdrui (1e kj herfst – 2e kj voorjaar) | kop en lichaam als volwassen; diepzwarte kleine, middelste en binnenste grote dekveren tegen doffe juveniele handpendekveren en buitenste grote dekveren | gevouwen vleugel opzij | detailfoto; sommige volwassen vogels lijken erop | BZ_GBS |
| Alle | twee grote witte schoudervlekken | rug, opzij, vlucht van boven | veld | VB_GBS |
| Alle | zwarte streep verbonden met het achterhoofd | opzij | veld | VB_GBS_MBS |

Rode nekvlek tegenover rode kruin: bij de volwassen man zit het rood alleen op het achterhoofd en is de kruin zwart. Bij de juveniel is de hele kruin rood met een zwarte rand en is het achterhoofd zwart. Bij Middelste Bonte Specht is de kruin rood in alle kleden en ontbreekt de zwarte rand (VB_GBS_MBS, VB_GBS).

## 5. Maten per bron

| Maat | App | Bronwaarden | Beoordeling |
|---|---|---|---|
| Lengte | ca. 22–25 cm | VB 23–26; WT 21–23; DK 22–23; BZ 20–25; oiseaux 24 | Volgt de kwaliteitsnorm §1.1 (gemiddelde VB + WT). Ongewijzigd; VB ligt hoger dan de internationale bronnen (B10-2) |
| Spanwijdte | ca. 35–40 cm | WT 36; DK 34–39; oiseaux 34–39 | Volgt de norm §1.1 (WT + DK: 35–37,5, afgerond op 5 cm boven 30). Ongewijzigd |
| Gewicht | 70–98 g | oiseaux.net 70–98 (Europa); BTO volwassen 71–87, gem. 78,7 (GB, n=2113); WT 85 | Eén uitgever met een andere populatie is volgens §1 geen grond om te wijzigen. Ongewijzigd; geen NL-bron (B10-1) |

## 6. Vergelijken

Eerste suggesties ongewijzigd: sp016 [sp020, sp017]; sp017 [sp016, sp020]; sp020 [sp016, sp017]. Indeling, foto's en aantal rijen (3) ongewijzigd.

| Vergelijking | Wijziging | Bron |
|---|---|---|
| Grote (juveniel) – Middelste | Kopregel Grote: rode kruin met zwarte rand, streep tot achterhoofd, onderstaart dof rood. Rij Onderzijde: "Onderstaart dof rood, minder diep dan bij volwassen vogels; flanken minder gestreept" / "Roze onderstaart; flanken en buik duidelijker gestreept". Rij Valkuil: rood petje van uitvliegen tot jeugdrui (meestal klaar in november). Tip per kijkhoek: van opzij kruinrand en streep; van opzij of onderen flanken en onderstaart (bij jongen doffer en minder onderscheidend); schoudervlekken hebben beide; Middelste iets kleiner, formaat zonder referentie onbetrouwbaar | VB_GBS_MBS, VB_MBS, BZ_GBS |
| Grote – Middelste volwassen | ongewijzigd, correct | VB_GBS_MBS |
| Grote – Kleine (beide paren) | ongewijzigd, correct | VB_GBS, VB_KLEINE_BONTE_SPECHT |
| Vluchtvergelijk drie soorten | Tip: van boven rugpatroon en schoudervlekken; van onderen of opzij flankstrepen en onderstaart, bij jonge Grote doffer rood. Rijen ongewijzigd | VB_GBS, BZ_GBS |

Combinatie jong Grote tegen Middelste met rode kruin: (1) kop van opzij: zwarte rand onder de rode kruin en zwarte streep tot het achterhoofd bij Grote; geen rand, losse halsstreep en opener wit gezicht bij Middelste. (2) Flanken: Middelste duidelijker gestreept. (3) Onderstaart: bij een jonge Grote doffer rood, dus minder onderscheidend tegenover het roze van Middelste. (4) Schoudervlekken: beide, niet onderscheidend. (5) Formaat: Middelste iets kleiner, alleen bruikbaar met referentie. Roep (kwèè tegenover tsjik) helpt, maar is geen kijkhoek.

Bewijs: `b10/paar/paren.json` met alle rollen in beide richtingen op 320 en 390 px (sp016↔sp020, sp016↔sp017), schermen `*-r{n}-{320,390}.png`, tips `*-tip-jong-*.png` en `*-tip-vlucht-*.png`.

## 7. Soortdossier voor eigen foto's en 3D

Referentie voor beeldproductie. Alleen brononderbouwde kenmerken; wat een bron niet noemt, staat er niet in.

| Kleed · houding · kijkhoek | Zichtbaar | Niet of nauwelijks zichtbaar |
|---|---|---|
| Volwassen man · tegen stam · zijaanzicht | zwarte kruin, rode vlek op het achterhoofd, zwarte streep van de kopzijde tot het achterhoofd, witte keel en borst, witte schoudervlek op de gevouwen vleugel, diep rode onderstaartdekveren | staartpunten, vleugeldekveren in detail |
| Volwassen vrouw · zijaanzicht | als man, achterhoofd egaal blauwzwart zonder rood | idem |
| Volwassen · rugaanzicht | zwarte rug met twee grote witte schoudervlekken; man rode nekvlek | onderstaart |
| Juveniel · zijaanzicht | volledig rode kruin met zwarte rand, zwart achterhoofd, dof rode onderstaartdekveren | geslacht (zelden), witte handpentop (detailfoto) |
| Juveniel · detail vleugelpunt en staart | witte top buitenste handpennen; smalle spitse buitenste staartpunten | — |
| Na jeugdrui · gevouwen vleugel detail | contrast diepzwarte kleine, middelste en binnenste grote dekveren tegen doffe juveniele handpendekveren en buitenste grote dekveren | in het veld niet te zien |
| In vlucht · van boven | grote witte schoudervlekken (opvallend), golvende vlucht | onderstaart |
| In vlucht · van onderen of opzij | rode onderstaart, witte keel en borst, flanken weinig gestreept | rugpatroon |

3D-modellen: geen wijziging (`test_woodpecker_models.py` blijft gelden). Dit dossier is de inhoudelijke referentie; afwijkingen in modellen leg ik niet vast zonder aparte modelcontrole.

## 8. Kaart sp016

| Controle | Uitkomst |
|---|---|
| Taxon | GBIF 2477968 *Dendrocopos major* (Linnaeus, 1758), ACCEPTED (opgeslagen kopie 01-11-2026); gelijk aan `speciesDistribution.js` |
| Filters | taxonKey=2477968, country=NL, datasetKey EOD 4fa7b334-…, year=2020,2025, hasGeospatialIssue=false |
| Peildata | jaarrondlaag 08-11-2026; maandlaag 03-12-2026; GBIF live 09-12-2026 |
| Totaal (exact) | GBIF 32.181 = jaarrondsom 32.181 (90 vakken) |
| Maandlaag (bandbreedte) | 12/12 maandtotalen binnen de band (zichtbaar + afgeschermde vakken × 1–4) |
| Vakken (exact, jaarrond tegen GBIF) | 1037: 2456 tegen 2317 (+139) · 1168: 1853 tegen 2253 (−400) · 1102: 1832 tegen 1866 (−34) · 1166: 262 tegen 442 (−180) · 1039: 1397 tegen 1050 (+347) · 1103: 1019 tegen 856 (+163). Maandlaag per vak telt op tot het jaarrondgetal |
| Duiding | 6/6 vakken wijken af, in beide richtingen. Het gelijke totaal bij ongelijke vakken geeft een aanwijzing voor een mogelijke verschuiving in de vaktoewijzing; oorzaak en volledigheid blijven open onder B01-8. Vak 1168 is opnieuw laag (ook Bosuil, Steenuil, Ransuil). Vakgrenzen in de query zijn inclusief; dat verklaart geen verschillen van deze omvang |
| Aanvulling | Geen verifieerbare aanvulling vastgesteld (afronding §12). De totalen komen overeen; zes onderzochte vakken wijken af; oorzaak en volledigheid open onder B10-10 en B01-8. Geen kaartdata gewijzigd; persoonlijke waarnemingen en gevoelige locaties niet geraakt |

Bewijs: `b10/kaartcontrole_gbif_maanden.json`.

## 9. Bronverschillen en keuze

| Onderwerp | Bronnen | Keuze |
|---|---|---|
| Lengte | VB 23–26 tegen WT 21–23, DK 22–23, BZ 20–25 | normband ca. 22–25 cm |
| Gewicht | oiseaux 70–98 tegen BTO 71–87 (GB) | 70–98 g blijft |
| Broedduur | VB/SOV 10–12 tegen BTO 14–16 (GB) | Nederlandse waarden |
| Legsel | VB 5–7 tegen BTO 4–6 (GB) | VB |
| Begin broeden | VB "vanaf begin april" tegen SOV "eileg half april tot eind mei" | SOV voor eileg |
| Wie broedt | VB man en vrouw tegen BTO vooral vrouw | niet in de app opgenomen |
| Nieuwe nestholte (§12) | SOV ongeveer de helft nieuw, soms jarenlang hetzelfde hol; VB jaarlijks een nieuwe nestplek | Sovon voor de frequentie; VB voor de houtvoorkeur (zachte houtsoorten zoals berk) |

## 10. Open punten B10

| ID | Punt | Vervolg |
|---|---|---|
| B10-1 | Gewicht: geen Nederlandse bron; 70–98 g steunt op een verzamelsite (oiseaux.net), BTO geeft 71–87 g voor GB | Tweede primaire bron |
| B10-2 | Lengte: VB 23–26 cm ligt boven de internationale bronnen | Eigenaar, alleen bij normwijziging |
| B10-3 | Broedmaanden: eileg tot eind mei kan jongen tot begin juli in het nest geven (rekensom, geen bron); maandveld apr–jun ongewijzigd | Open |
| B10-4 | Moment van vliegvlug worden niet apart gebrond; alleen nestjongenperiode en ~10 dagen ouderzorg | Open |
| B10-5 | "Dof rood" bij jonge Grote tegenover "roze" bij Middelste: geen bron beschrijft de mate van overlap; flankstreping bij jonge Grote niet gebrond | Open |
| B10-6 | BZ_GBS is Iberisch materiaal; toepasbaarheid op NL-vogels (ondersoort *pinetorum*) aannemelijk maar niet getoetst | Open |
| B10-7 | Appweergave: in de vergelijking met Middelste toont de rol "Vrouwtje" de tabel van het jongepaar (met kop "Juveniel"). Appgedrag, buiten deze scope | Eigenaar / apart spoor |
| B10-8 | Leefgebiedlabel Boerenland toegevoegd op één bron (Sovon, "ook wel"); context staat in `distribution` | Eigenaarakkoord |
| B10-9 | Vogelbescherming via opgeslagen kopie (30-11-2026); Sovon live gelezen | Bij volgende integratie |
| B10-10 | Kaart: 6/6 vakken afwijkend, 1168 −400 | Onder B01-8 |
| B10-11 | ANWB NOT TESTED; EN/DE niet toetsbaar op deze tak | Bij integratie |
| B06-11 | Woordafbreking 320 px ("schoudervlekke n") | Weergavebesluit |
| B01-8 | Kaartvakherbouw | Apart besluit |

## 11. Controles

| Controle | Uitkomst |
|---|---|
| Generatoren | `build_life.py` 301 soorten; `build_knowledge.py` en `--check`: 108 profielen, 490 bronnen (+3), gelijk aan de bron, KV-13/KV-14 PASS |
| Node `tests/*.mjs` | 76/76 PASS |
| Browsertests | `test_species_data`, `_detail`, `_redesign`, `test_f3_rev2_r01_browser`, `test_kennisbaseline_browser`, `test_soortaudit_browser`, `test_guide_3d_comparison`, `test_lookalike_r11_browser`, `test_woodpecker_models`, `test_mobile_owner_review`: alle PASS bij de eerste run |
| `test_aviandra_month_map` | 1 run, PASS; geen herhaling |
| 597 t.o.v. `e401f22` | records: alleen sp016 gewijzigd; suggesties: 0 verschillen; vergelijkingsinhoud (rijen): sp016 en sp020; tipwijziging vluchtvergelijk zichtbaar bij sp016, sp017 en sp020; 0 fouten |
| Soortkaart vóór/na 390 en 320 px | alle nieuwe teksten zichtbaar, oude onjuiste teksten weg (`b10/sp016-na.json`); 0 paginafouten; geen overloop |
| Paren 320/390, beide richtingen, alle rollen | sp016↔sp020 en sp016↔sp017: 3 rijen, geen overloop, 0 fouten (`b10/paar/paren.json`) |
| EN/DE, ANWB | NOT TESTED op deze tak |

## 12. Afronding B10 (09-12-2026, ronde B11)

| | |
|---|---|
| Besluit | Eigenaarakkoord op B10; werkcheckpoint en herstelpunt `18b63ea56e6d73a1c10920c7f585fb9178ea661c`, CI 64/64 na één herhaling van de offlinecheck (`live`) |
| B10-5 | Deels opgelost. Onafhankelijke live broncontrole bij Vogelbescherming (artikel Grote vs. Middelste, ChatGPT): Middelste is sterker gestreept op flanken en buik dan een jonge Grote. Dat staat al in de rij Onderzijde van het jongepaar. Koppatroon blijft het belangrijke kenmerk. De mate van overlap in onderstaartkleur (dof rood tegen roze) blijft open |
| B10-9 | Opgelost met de onafhankelijke live broncontrole (ChatGPT). Eigen raadpleegwijze Claude, apart: WebFetch op 09-12-2026. De soortpagina gaf bij B10 een opgeslagen kopie van 30-11-2026 terug; bij de herhaling in B11 gaf de tool geen ophaaldatum en kon niet vaststellen of het live was. Het artikel gaf in B11 een opgeslagen kopie (artikel 15-07-2020, zijbalk 2026). Claude heeft dus geen bewezen live raadpleging |
| Nest (correctie) | In B10 schrapte ik "liefst in zachter hout" als onbewezen. Dat was onjuist: Vogelbescherming noemt "een voorkeur voor zachte houtsoorten, zoals berken" en "een wat zachtere boomsoort". Nu opgenomen als brononderbouwde voorkeur. Frequentie nieuwe holte volgens Sovon (ongeveer de helft; soms jarenlang hetzelfde hol); Vogelbescherming zegt "jaarlijks een nieuwe nestplek". Verschil vastgelegd in §9 en in het kennisprofiel (`discrepancies`) |
| Kaart | Geen verifieerbare aanvulling vastgesteld. Totalen gelijk; zes onderzochte vakken wijken af; oorzaak en volledigheid open onder B10-10 en B01-8. Ook in `b10/kaartcontrole_gbif_maanden.json` |
| B10-7 | Bewijs bewaard voor het aparte appspoor: `b10/b10-7_rol_vrouwtje.json` met schermen `b10/paar/sp016-sp020-r1-{320,390}.png` en `b10/paar/sp020-sp016-r1-{320,390}.png`. Bij gekozen rol "Vrouwtje" toont de app in beide richtingen de tabel en tip van het jongepaar (tabelkop "Juveniel" vanaf Grote, "Volwassen" vanaf Middelste). Geen catalogusdata gewijzigd |
| Schermbewijs nest | `b10/sp016-status-afronding-390.png`, `b10/sp016-afronding.json` |
| Open | B10-1 t/m B10-4, B10-5 (alleen overlap onderstaartkleur), B10-6, B10-7 (appspoor), B10-8, B10-10, B10-11, B06-11, B01-8 |
