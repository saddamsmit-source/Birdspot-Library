# Cataloguscontrole 597 · B23 · sp029 Koolmees (*Parus major*)

| | |
|---|---|
| Opdracht | Eigenaar 17-12-2026: B22 afronden en daarna B23 voor sp029 Koolmees. Te controleren: taxonomie, herkenning, leeftijd en geslacht, maten, NL-verspreiding, status, leefgebied, broeden, voedsel, gedrag, trek en geluid. Extra aandacht: zwarte kop, witte wangen en buikstreep tegenover Pimpelmees en Zwarte Mees; man/vrouw/juveniel bij goed zicht en de overlap; bestaande vergelijkingen in beide richtingen; zichtbaarheid van de geluidstekst (B20-7); kaart. Geen appintegratie of uitrol |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief |
| Basis | `92529e599fded1a83f2ffdb33f57cc9e9fffea06` (B22-afronding). Lokaal = remote = PR-head; werkboom schoon |
| Omvang | Alleen sp029: `species.js` (record), Leefwijze (`species_life.json` → `speciesLife.js`) en kennisprofiel (`knowledge.json` → `speciesKnowledge.js`, plus bronsleutels OIS_KOOL en BTO_KOOL). Vergelijkingsdata, suggesties, kaart, ontwerp, appwerking, schema, tests, generatoren, media en `APP_VERSION` ongewijzigd |
| Status | **GEACCEPTEERD ALS CATALOGUSCHECKPOINT** op B23-R1 `446ba3dd8de97e4500fec78b17b7148249c199cd` (eigenaar 17-12-2026, §10). Onafhankelijke eindcontrole geslaagd, CI 64/64. 29/597 geaccepteerd |

## 1. Bronnen (gelezen 17-12-2026)

| Code | Bron | Reikwijdte | Leesstatus |
|---|---|---|---|
| VB_KOOL | Vogelbescherming, Koolmees | Nederland | live |
| SOV_KOOLMEES | Sovon, stats.sovon.nl/stats/soort/14640 | Nederland | live |
| BZH_KOOL | Blasco-Zumeta & Heinze, 14640 Great Tit (sexing, ageing) | Europa, in de hand | live |
| OTT_KOOL | Ringers' DigiGuide (Ottenby), Great Tit sexing | Europa (Zweden), in de hand | live |
| OIS_KOOL | Oiseaux.net, Great Tit (nieuwe bronsleutel) | Europa (FR) | samenvatting via ophaalhulpmiddel |
| BTO_KOOL | BTO BirdFacts, Great Tit (nieuwe bronsleutel) | VK | live |
| RSPB_KOOL | RSPB, Great Tit | VK | live (opgeslagen kopie; geen maten op de pagina) |
| VB_PIMPEL, VB_ZWARTE_MEES | Vogelbescherming, Pimpelmees en Zwarte mees | Nederland | live |
| CLO_KOOL | Cornell Lab, Great Tit ID (bestaande profielbron) | Europa/Azië | **niet opnieuw gelezen** (toestemmingsverzoek bleef open); bestaande claims ongewijzigd |
| GBIF | species/9705453: *Parus major* Linnaeus, 1758, ACCEPTED | taxonomie | opgeslagen kopie 14-12-2026 |
| ANWB | — | — | **NOT TESTED** (B01-1) |

## 2. Claims per veld (oud → nieuw)

Legenda: **B** = bevestigd · **C** = gecorrigeerd · **O** = open.

| Veld (scherm) | Oud | Nieuw | Bron |
|---|---|---|---|
| `nameSci`, `nameEN`, `family` | *Parus major* · Great Tit · Mezen | **B** | GBIF |
| `category`, `status`, `statusExtra`, `months`, `frequency`, `breeding`, `redList`, `regions` | standvogel · "Standvogel, ook wintergast · jaarrond" · wintergast · jan–dec · algemeen · ja · geen · bos, stedelijk, agrarisch | **B** | VB ("uiterst talrijke broedvogel", jaarrond, doortrekker en wintergast in zeer groot aantal; overal behalve grote open gebieden); SOV (Rode Lijst: streepje) |
| `fieldmarks` | "Gele buik met zwarte lengtestreep, zwarte kop en witte wangen." | glanzend zwarte kop en keel, grote witte wang; gele onderzijde met zwarte middenstreep; mosgroene rug, blauwgrijze vleugel met één witte vleugelstreep; **wit in buitenste staartpennen, in vlucht; geen andere mees heeft dat**; tegenover Pimpelmees (blauw petje, oogstreep, geen middenstreep) en Zwarte Mees (kleiner, bleker, witte nekvlek, twee vleugelstrepen, geen middenstreep) | VB_KOOL, VB_PIMPEL, VB_ZWARTE_MEES ("Geen wit in buitenste staartpennen, zoals koolmees wel heeft"; "een stuk kleiner en veel bleker") |
| `size.length` | 13,5–15 cm | **ca. 13–14 cm** | §1.1: VB 13,5–15, OIS 12–14, BZH 12–14 → 12,5–14,3 → ca. 13–14 (profiel `basis.biometrics`, KV-13/KV-14) |
| `size.wingspan`, `size.weight` | 22–25 cm · 14–22 g (verborgen: `dimensions` alleen lengte) | **ongewijzigd en verborgen** (O, B23-2) | OIS 23–26 cm en 16–21 g; BTO 16,6–20,8 g (5e–95e percentiel, n=42.606 volwassen, VK; gecorrigeerd in R1, §9); RSPB-pagina zonder maten |
| `plumage.adult_m` | buikstreep met zwarte vlek tussen de poten; rug, vleugelstreep | + kop en keel glanzend blauwzwart; brede zwarte halszijband; **veldbruikbaar: de brede buikstreep bij zicht op borst én buik**; kapglans en halsband subtieler, vooral in de hand | VB, BTO en RSPB (streep breder bij mannetjes); OTT (halszijband, glans, achterbuikvlek); BZH (kop helder blauwzwart, brede band) |
| `plumage.adult_f` | smallere streep, geen vlek; alleen volwassen; tussenvormen | + smallere halsband, mattere kap; pas na de jeugdrui; **enkele procenten tussenvormen blijven ongeseksd** | OTT, BZH, OIS (smaller en onregelmatiger) |
| `plumage.juv` | "Doffere kap en vaak gelig getinte wangen." | matzwarte kap, gelige wang zonder volledige zwarte onderrand, zwakke buikstreep; niet op het kleed te seksen | BZH ("yellowish cheek patch without complete black border along lower edge"; "Juveniles cannot be sexed"), OIS (buikstreep nauwelijks aangegeven), OTT |
| `plumage.jaarling` | leeg | ruigrens in de grote dekveren (vernieuwd met blauwe randen), handpendekveren grijs gerand; adult zonder ruigrens; **in de hand, aanvullend** | BZH |
| `distribution` | "Vooral loofbossen, parken en tuinen met bomen en nestholtes." | heel NL behalve grote open gebieden; dichtst in bosrijk gebied met oud loofbos; ook bosjes, parken, tuinen; 400.000–700.000 paren (2018–2020); winter max. 1–2 mln (2012/13–2014/15); doortrek max. 200.000–1.000.000 (2007/08–2011/12) | VB, SOV |
| `guideReview` | 1 bron, `dimensions` lengte | 8 bronnen, notitie, datum 17-12-2026; `dimensions` lengte ongewijzigd; geen `similarSexes` (geslachten verschillen) | — |
| Leefwijze `period` | "Vanaf eind april" | eileg begin april–begin juni, piek eind april–begin mei | SOV |
| Leefwijze `nest` | boomholte of nestkast, mos | meestal boomholte, soms muur of rots; graag nestkasten; vrouwtje bouwt van mos, gras, haar, wol, veertjes | VB |
| Leefwijze `eggs`, `incubation`, `fledging`, `broods`, `months` | 8–13 · 13–15 d · 18–21 d · 1–2 · apr–jun | **B** | VB (8–13, soms 7–15), SOV (13–15, 18–21, 1–2); afwijkingen B23-3 |
| Leefwijze `diet` | rupsen, insecten, beukennootjes, zaden | + jongen vooral rupsen; winter zaden; voedertafels (pinda's, zonnebloempitten) | VB, OIS |
| Leefwijze `behaviour` | foerageert in bomen, voedertafels | territoriaal in broedtijd; buiten broedtijd gemengde groepen met mezen, boomklevers, boomkruipers; bomen en grond; hangt ondersteboven | OIS, VB |
| Leefwijze `migration` | NL-broedvogels blijven; soms noordelijke vogels | bijna allemaal dicht bij geboorteplek; najaarsdoortrek uit Oost-Europa en Scandinavië half sep–half nov (piek half okt); voorjaarstrek half feb–half apr nauwelijks merkbaar | SOV, VB |
| Leefwijze `voice` | "Ritmische zang met veel variaties; uiteenlopende roepen." | zangstrofe van twee of drie lettergrepen ('tie-tuu', 'tsie-tsie-tuu'), veel variaties; zeer veel roepen, o.a. vinkachtig 'pink' | VB, OIS, RSPB ("chink"). **Niet zichtbaar** (B23-4) |
| Profiel | — | keyMarks: witte buitenste staartpennen (nieuw), juveniel bijgewerkt; detail leeftijd; basis.size + basis.biometrics (lengte); status (aantallen, wintertrend Sovon: afname sinds 1980), habitat, voice | idem; Sovon PTT |

## 3. Kop, wang en buikstreep tegenover Pimpelmees en Zwarte Mees

| Kenmerk | Koolmees | Pimpelmees (sp030) | Zwarte Mees (sp174) | Bruikbaarheid | Bronnen |
|---|---|---|---|---|---|
| Kap | glanzend zwart, tot keel | blauw petje | zwart, met witte nekvlek tot midden op de kruin | doorslaggevend bij goed zicht | VB_KOOL, VB_PIMPEL, VB_ZWARTE_MEES |
| Wang | grote witte wang | wit, met smalle zwarte oogstreep | witte wang, dikker achterhoofd | doorslaggevend; juvenielen van alle drie gelig | VB, BZH |
| Onderzijde | geel met zwarte middenstreep | geel, geen streep vermeld | grauw bruinwit zonder middenstreep | doorslaggevend bij zicht op de buik | VB (drie pagina's) |
| Vleugel | één witte vleugelstreep | blauwachtig | twee witte strepen | ondersteunend | VB |
| Staart | wit in buitenste staartpennen (vlucht) | — | geen wit | ondersteunend in vlucht | VB_KOOL, VB_ZWARTE_MEES |
| Formaat | 13–14 cm | 10,5–12 cm | 10–11,5 cm | ondersteunend met vergelijking | VB (drie pagina's) |

**Man, vrouw en juveniel.**
- Bij goed zicht op borst én buik van een volwassen vogel is de buikstreep bruikbaar: breed met een zwarte vlek tussen de poten (man), smal en naar achteren versmallend (vrouw). Bronnen: VB, BTO, RSPB, OTT.
- Overlap: enkele procenten tussenvormen blijven ongeseksd (OTT).
- Kapglans en halsband zijn subtieler en vooral bij vogels in de hand beschreven (OTT, BZH).
- Juvenielen zijn niet op het kleed te seksen (BZH, OTT). Hun buikstreep is zwak (OIS) en de wang is gelig zonder volledige zwarte onderrand (BZH).

**Geluid (B20-7).** sp029 heeft twee opnamen (zang, roep). Daarom verbergt het geluidspaneel de tekst; zichtbaar is alleen de melding "Soort en geluidstype van deze opnamen zijn nog niet onafhankelijk bevestigd" met de knoppen Zang en Roep. De gewijzigde zangtekst (Leefwijze en profiel) is **niet zichtbaar** (na-opname 320/390: 'tie-tuu' komt op geen scherm voor). Vastgelegd onder B20-7.

## 4. Bestaande vergelijkingen (beide richtingen, 320/390)

| Paar | Route | Inhoud | Oordeel |
|---|---|---|---|
| sp029 → sp030 en sp030 → sp029 | eerste suggestie | Volwassen: Kruin/Wang/Buik; Juveniel: Kruin/Wang/Onderzijde; vlucht-blok verborgen (eigenaarbesluit F3-REV2-R06b) | inhoudelijk juist volgens VB en BZH; mist de witte buitenste staartpennen (voorstel) |
| sp029 → sp174 en sp174 → sp029 | tweede of eerste suggestie | Nek/Vleugel/Onderzijde; tip nekvlek | juist volgens VB_ZWARTE_MEES; mist staart en formaat (voorstel) |

- Vastgelegde vergelijkingsgegevens vóór = na in alle 8 opnamen. Suggesties ongewijzigd (sp029 → [sp030, sp174]; sp030 → [sp029]; sp174 → [sp029, sp034]).
- Schermen: 3 van 8 pixelgelijk. De overige wijken af in een strook van ≤ 10 px breed aan de rand van de rolknoppen, met maximaal 2/255 kleurverschil: anti-aliasing, visueel identiek.
- Voorstel: `b23/VOORSTEL_VERGELIJKING_KOOLMEES.md` (niet gebouwd).

## 5. Kaart

Filters als B16–B22. Peildata: jaarlaag 08-11-2026, maandlaag 03-12-2026. GBIF opnieuw bevraagd op 17-12-2026. GBIF-sleutel 9705453.

| Controle | Uitkomst |
|---|---|
| Jaartotaal | jaarlaag 90 vakken (≥ 5), som 60.004; GBIF 60.004 (sluit exact) |
| Maandtotalen | app: **geen maandlaag** (sp029 ontbreekt in MONTH_MAPS). GBIF: jan 5.496 · feb 5.226 · mrt 6.869 · apr 7.886 · mei 7.009 · jun 3.888 · jul 3.219 · aug 3.070 · sep 3.914 · okt 4.895 · nov 4.018 · dec 4.514 |
| Vakcontrole (live min jaarlaag) | 1037: 5.552 → 5.194 (−358) · 1168: 4.077 → 4.791 (+714) · 1100: 3.648 → 3.647 (−1) · 1102: 3.621 → 3.286 (−335) |
| Broedkaart | BREEDING_MAPS: vakken 782 (163) en 1168 (419) broedparen, NIOO-KNAW/SPI-Birds 2023 (andere bron; niet opnieuw getoetst, B23-6) |
| B01-8 | zelfde vakpatroon als sp021–sp027; totalen sluiten |

Bewijs: `b23/kaartcontrole_gbif_maanden.json`. Kaartdata en -logica zijn ongewijzigd.

## 6. Schermbewijs (lokaal Chromium, 320 en 390)

Route en script als B22 (`b23/script/capture.py`). Vóór = `92529e5` (worktree), na = kandidaat.

| Scherm | Na (320 en 390) |
|---|---|
| Overzicht | nieuwe Snel herkennen (incl. witte buitenste staartpennen); tegel Lengte ca. 13–14 cm (spanwijdte en gewicht blijven verborgen) |
| Herkenning | Mannetje, Vrouwtje, Juveniel bijgewerkt; Jaarling nieuw; Meer kenmerken bijgewerkt; Zang en roep: alleen opnamen (tekst verborgen, B20-7) |
| Leefwijze | periode, nest, voedsel, gedrag, trek nieuw |
| Waar | nieuwe verspreidingstekst; kaart gelijk |
| Overloop / fouten | 0 paginafouten vóór en na; overloopmeting vóór = na |

## 7. Controles

| Controle | Uitkomst |
|---|---|
| 597-vergelijking t.o.v. `92529e5` (`b23/diff597.json`) | 597 = 597 |
| Soortrecords | alleen sp029: `fieldmarks`, `size`, `plumage.adult_m`, `adult_f`, `juv`, `jaarling`, `guideReview`, `distribution` |
| Leefwijze en kennisprofielen | alleen sp029 |
| Gelijk gebleven | vergelijkingsdata, suggesties (0/597), kaart |
| Generatoren | `build_knowledge.py --check`: 108 profielen, 532 bronnen (+2), gelijk; KV-13/KV-14 groen. `build_life.py`: alleen sp029 |
| Node | 76/76 PASS |
| Browser | 14/14 PASS bij de eerste run, geen herhalingen |
| CI | zie PR-checks op de eind-SHA |

## 8. Open punten B23

| ID | Punt | Eerstvolgende controle |
|---|---|---|
| B23-1 | Lengte nu ca. 13–14 cm (§1.1, drie uitgevers); VB alleen 13,5–15. Smalle band, raakt maatnorm B20-1 | eigenaarbesluit B20-1 |
| B23-2 | Spanwijdte 22–25 cm en gewicht 14–22 g: herkomst onbekend, verborgen via `dimensions`. Bronvermeldingen: OIS 23–26 cm en 16–21 g; **BTO: 5e–95e percentiel 16,6–20,8 g voor 42.606 volwassen vogels** (VK, levende vogels uit de ringdatabank; gemiddeld 18,6 g). Gecorrigeerd in R1: de eerdere melding 'BTO geeft alleen gemiddelden' was onjuist. De keuze welk gewicht de soortkaart toont, valt onder de open maatbeslissing | eigenaarbesluit maatnorm (B20-1) |
| B23-3 | Legsel: VB 8–13 (soms 7–15), Sovon meestal 6–12, BTO 7–9 (2–16), OIS meestal 5–12 (tot 18). App houdt VB | eigenaarbesluit |
| B23-4 | Gewijzigde zangtekst niet zichtbaar door opnamen (B20-7) | besluit B20-7 |
| B23-5 | Geslacht: in het veld alleen de buikstreep bruikbaar (enkele procenten tussenvormen); kapglans en halsband vooral in de hand | veldliteratuur |
| B23-6 | Broedkaart NIOO-KNAW/SPI-Birds 2023 niet opnieuw getoetst | aparte kaartronde |
| B23-7 | Vergelijkingen missen de witte buitenste staartpennen (Pimpelmees, Zwarte Mees) en het formaat (Zwarte Mees) | voorstel `b23/VOORSTEL_VERGELIJKING_KOOLMEES.md` |
| B23-8 | Leesstatus: CLO_KOOL niet opnieuw gelezen; OIS alleen samenvatting; ANWB NOT TESTED | volledige lezing |
| B01-8 | Vakafwijkingen 1168 (+714), 1037 (−358), 1102 (−335) | kaartherbouw |

Teller: technisch getoetst **29** · eigenaar geaccepteerd 28 · 0 volledig geverifieerd. Volgende ID: sp030.

## 9. Revisie B23-R1 (17-12-2026)

Opdracht eigenaar: twee correcties uit de onafhankelijke B23-eindcontrole. Herstelpunt `6fa576dab58e185eee245d0bd375a05b32005254` (lokaal = remote = PR-head; geen eerdere revisie op de tak).

| Veld (scherm) | B23 | B23-R1 | Bron |
|---|---|---|---|
| `plumage.jaarling` (Herkenning · Jaarling) | "ruigrens tussen vernieuwde grote dekveren met blauwe randen en niet-geruide juveniele veren; handpendekveren met grijze randen …" | ruigrens tussen de vernieuwde, blauwgerande grote dekveren en de behouden, grijsgerande handpendekveren; grote dekveren meestal allemaal vernieuwd, soms blijven de buitenste één tot drie staan (ruigrens binnen de groep); contrast niet altijd makkelijk te zien; volwassen zonder ruigrens; in de hand, aanvullend | BZH ("moult limit between moulted greater coverts, with bluish edges, and juvenile primary coverts, with greyish edges"; postjuveniele rui "inner greater coverts (usually all)"); OTT ageing ("most often" alle GC; "outermost 1-3 GC are occasionally left unmoulted"; contrast "not always easy to detect") |
| `plumage.adult_f` (Herkenning · Vrouwtje) | "Alleen bij volwassen vogels (na de jeugdrui) met zicht op de buik; …" | "Na de jeugdrui, bij goed zicht op borst en buik; enkele procenten zijn tussenvormen en blijven ongeseksd." Geldt nu ook voor eerstejaars na de jeugdrui | OTT sexing, BZH |
| Profiel `detail` leeftijd | "ruigrens in de grote dekveren en handpendekveren met grijze randen (in de hand)" | zelfde correctie als Jaarling; bron OTT_KOOL toegevoegd | BZH, OTT |
| Profiel `detail` geslacht | "Betrouwbaar pas na de eerste rui; …" | "Bruikbaar na de jeugdrui, bij goed zicht op borst en buik; …" | OTT, BZH |
| `guideReview.note`, profiel `basis.size`, bron BTO_KOOL | "BTO geeft alleen gemiddelden" / "BTO meet gemiddeld 18,6 g" | BTO 5e–95e percentiel 16,6–20,8 g, n=42.606 volwassen (VK); BTO-URL bijgewerkt naar bto.org/learn/about-birds/birdfacts/great-tit; Ottenby-ageingpagina toegevoegd aan `guideReview.sources` | BTO (live 17-12-2026) |

**Niet gewijzigd:** maten op de soortkaart (spanwijdte en gewicht blijven verborgen en ongewijzigd, B23-2), Leefwijze, vergelijkingsdata en suggesties.

| Controle | Uitkomst |
|---|---|
| 597-vergelijking t.o.v. `6fa576d` (`b23/r1/diff597.json`) | 597 = 597. Soortrecords: alleen sp029 (`plumage.adult_f`, `plumage.jaarling`, `guideReview`). Kennisprofielen: alleen sp029. Leefwijze, vergelijkingsdata, suggesties (0/597) en kaart gelijk |
| Schermen 320/390 (`b23/r1/voor`, `b23/r1/na`) | Herkenning: nieuwe Jaarling-tekst en "Na de jeugdrui, bij goed zicht op borst en buik" zichtbaar; Meer kenmerken (geslacht, leeftijd) bijgewerkt; oude zinnen niet meer aanwezig. Overzicht, Leefwijze en Waar vóór = na. 0 paginafouten; overloopmeting vóór = na |
| Vergelijkingen | Koolmees ↔ Pimpelmees en Koolmees ↔ Zwarte Mees, beide richtingen, 320/390: vastgelegde gegevens gelijk; 5 van 8 pixelgelijk, 3 met een vlak van ≤ 10 × 11 px en kleurverschil 1/255 (anti-aliasing) |
| Generatoren | `build_knowledge.py --check`: 108 profielen, 532 bronnen, gelijk; KV-13/KV-14 groen |
| Node | 76/76 PASS |
| Browser | 13/14 PASS bij de eerste run. `aviandra_month_map` faalde op de bekende flake (r. 106, scroll-assertie na Vogelfotografie → terug), daarna nog 4×; de 5e herhaling slaagde. Dezelfde assertie faalt ook op basis `6fa576d` (2 van 3 runs), dus niet veroorzaakt door R1. Na instrumentatie: offsets vóór en na terugkeer gelijk op alle breedtes (320–1366) |
| CI | zie PR-checks op de R1-eind-SHA |

Open punten na R1: B23-2 gecorrigeerd en blijft open (maatbeslissing). Overige punten ongewijzigd. Teller blijft 28/597.

## 10. Eigenaarakkoord B23-R1 (17-12-2026)

| | |
|---|---|
| Besluit | Eigenaar accepteert B23-R1 sp029 Koolmees als **cataloguscheckpoint** op `446ba3dd8de97e4500fec78b17b7148249c199cd` |
| Grondslag | Onafhankelijke eindcontrole geslaagd; GitHub 64/64 checks geslaagd op `446ba3d` |
| Gecontroleerd vóór vastleggen | Kop catalogustak = PR-head #490 = `446ba3d`; writerclaim Claude actief, alleen deze tak; werkboom schoon |
| Open (gedocumenteerd) | B23-1 en B23-2 (maatbeslissing, samen met B20-1); B23-4 (zichtbaarheid zangtekst, B20-7); B23-7 (afzonderlijk vergelijkingsvoorstel); verder B23-3, B23-5, B23-6, B23-8 en B01-8 |
| App | sp029 in de wachtrij voor de volgende geautoriseerde appintegratie (met sp023–sp028). Geen appintegratie in deze ronde |
| Teller | **29/597 eigenaar geaccepteerd** · 0 volledig geverifieerd · release HOLD |
| Datawijziging | geen |
