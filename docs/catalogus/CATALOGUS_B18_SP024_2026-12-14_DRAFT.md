# Cataloguscontrole 597 · B18 · sp024 Roek (*Corvus frugilegus*)

| | |
|---|---|
| Opdracht | Eigenaar 14-12-2026: B18 sp024 Roek. Alle soortinformatie controleren, onderbouwde correcties in bestaande velden. Extra: jonge Roek ↔ Zwarte Kraai per leeftijd en kijkhoek. Kaart controleren, niet herbouwen. Geen appintegratie, merge, deployment of alias |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief |
| Basis | `653dcef7a600ee106d0b65fd20c04704133d2ba5` (B17-afronding; sp024-data gelijk aan `80bdcbb`). Lokaal = remote = PR-head, werkboom schoon |
| Omvang | Alleen sp024: `species.js` (record) en Leefwijze (`species_life.json` → `speciesLife.js` via `build_life.py`). Geen kennisprofiel (KB-01: geen gidsfoto). sp022, vergelijkingsdata, suggesties, kaart, ontwerp, appwerking, schema, tests, generatoren, media en `APP_VERSION` ongewijzigd |
| Status | **GEACCEPTEERD ALS CATALOGUSCHECKPOINT** op B18-R1 `21c85c1a5ef6a88a88f93f3e057eb2ac602abbf3` (eigenaar 15-12-2026, §11). Onafhankelijke eindcontrole geslaagd, CI 64/64. 24/597 geaccepteerd |

## 1. Bronnen (gelezen 14-12-2026)

| Code | Bron en vindplaats | Reikwijdte | Leesstatus |
|---|---|---|---|
| VB_ROEK | Vogelbescherming, soortpagina Roek (`/vogelgids/vogel/roek`) | Nederland | opgeslagen kopie 13-12-2026 22:08 UTC |
| SOV_ROEK | Sovon, stats.sovon.nl/stats/soort/15630 | Nederland | live, twee keer gelezen (trend apart bevestigd) |
| BTO_ROEK_ID | BTO "Identifying Rooks" (bto.org/cy/node/55452) | VK | live via zoekindex, volledige tekst |
| BTO_ROEK | BTO BirdFacts Rook | VK | live |
| RSPB_ROEK | RSPB Rook | VK | live |
| BG_ROEK_ZKR | BirdGuides "June ID tips: juvenile Rook and Carrion Crow" | West-Europa | opgeslagen kopie, geen auteur of datum; foto's 21-4-2005 (Letland) en 29-7-2008 (Liverpool) |
| LPO_ALS | LPO, fiche "Corvidés (1/3)", Médiation faune sauvage, S. Bornier, aug. 2019 (pdf op alsace.lpo.fr) | Frankrijk | B18: zoekfragment; **R1: volledige fiche gelezen** (15-12-2026), onafhankelijk ook door de eindcontrole |
| FR_CH | Kanton Fribourg (fr.ch/document/76281), tweetalige determinatiekaart, geen uitgever of datum op het document | Zwitserland | gelezen (kort fragment + samenvatting) |
| OIS_ROEK | Oiseaux.net, Rook / Corbeau freux | Europa | gelezen; **leesuitkomsten wijken af** voor lengte en gewicht (zie §3) |
| EBIRD_ROEK | eBird/Merlin, Rook en Carrion Crow (soortteksten) | algemeen | **PARTIALLY TESTED**: zoekfragmenten |
| GBIF | api.gbif.org/v1/species/2482513: *Corvus frugilegus* Linnaeus, 1758, ACCEPTED | taxonomie | opgeslagen kopie 27-11-2026 |
| ANWB | — | — | **NOT TESTED** (B01-1) |

## 2. Claims per veld (oud → nieuw)

Legenda: **B** bevestigd · **C** gecorrigeerd · **O** open.

| Veld (scherm) | Oud | Nieuw | Bron (populatie · leeftijd/periode) |
|---|---|---|---|
| `nameSci`, `category`, `status`, `statusExtra`, `months`, `frequency`, `breeding`, `redList` | *C. frugilegus* · standvogel · "Standvogel, ook wintergast · jaarrond" · wintergast · jan–dec · algemeen · ja · – | **B**, ongewijzigd | GBIF ACCEPTED; SOV_ROEK broedpopulatie 57.000–59.500 paren (2025), wintermaximum 150.000–175.000 (2012/13–2014/15), doortrek 50.000–200.000 (2007/08–2011/12), Rode Lijst "–"; VB_ROEK grotendeels standvogel, overwinteraars uit N- en O-Europa |
| `regions` | agrarisch, stedelijk, polder | **B**, ongewijzigd | SOV_ROEK: meer dan driekwart in bebouwd gebied, agrarisch broedgebied sterk achteruit; VB_ROEK: kolonies langs wegen, spoor, kanalen, in dorpen; foerageren op grasland |
| `fieldmarks` (Overzicht · Snel herkennen) | "Zwart met paarse glans, naakte grauwe snavelbasis." | Geheel zwart met paarsblauwe glans; volwassen kale grijswitte snavelbasis, spitse rechte grijzige snavel; steil voorhoofd, piekende kruin, ruige buikveren, bevederde dijen ('broek'); jonge Roek mist de kale basis tot laat in de eerste winter of vroeg voorjaar; in vlucht afgeronde, waaiervormige staart | RSPB_ROEK (paarse glans, kaal grijswit gezicht, dunnere spitsere snavel, piekende kop, 'pantaloons'), OIS_ROEK (blauwe of paarse glans), BTO_ROEK_ID, VB_ROEK (lichtgrijze basis, puntiger, steil voorhoofd, waaiervormige staart), BG_ROEK_ZKR (afgerond, spatelvormig). Leeftijd: BTO_ROEK_ID, BG_ROEK_ZKR, EBIRD_ROEK |
| `size.length` | 44–46 cm | **ongewijzigd** (O, B18-1) | Eén uitgever met dit bereik: LPO_ALS 44–46. VB_ROEK noemt 47 cm (één waarde, buiten het bereik). OIS_ROEK: zoekindex "46 cm" en in de tekst "45 à 50", de volledige lezing gaf "44–46": niet bruikbaar tot opnieuw gelezen. Norm §1.1: bestaande waarde blijft |
| `size.wingspan` | 81–99 cm | **ca. 80–95 cm** | §1.1: VB_ROEK 81–99, LPO_ALS 81–99, OIS_ROEK 81–94 (beide lezingen gelijk). Gemiddelde 81–97,3 → stap 5 |
| `size.weight` | 280–490 g (geen bron) | **ca. 420–520 g** | §1.1: BTO_ROEK volwassen 370–527 g (gem. 452,3 ± 53,3, n=442, VK) en LPO_ALS 460–520 g. Gemiddelde 415–523,5 → stap 10. **Uitgesloten:** OIS_ROEK (zoekindex 380–520, volledige lezing ca. 486–520: onverenigbaar). Zichtbaar gewicht is een indicatie voor volwassen vogels |
| `plumage.adult_m` (Herkenning · Volwassen) + badge | "Gitzwart met paarse glans; naakte grauwe snavelbasis (kenmerkend voor volwassen)" | Geheel zwart met paarse tot blauwe glans; kale grijswitte huid rond de snavelbasis, neusgaten niet bevederd; snavel lang, recht, spits, grijzig; ruige afhangende buikveren en lang bevederde dijen; man en vrouw zelfde kleed, mannetjes gemiddeld zwaarder en langvleugeliger, maten overlappen. Badge "Man en vrouw lijken op elkaar" (`guideReview.similarSexes`) | RSPB_ROEK, OIS_ROEK, BTO_ROEK_ID, VB_ROEK, FR_CH (neusgaten). Geslacht: BTO_ROEK (VK): mannetjes zwaarder en langvleugeliger; gewicht man 425–550 g (n=113), vrouw 360–514 g (n=90). OIS_ROEK: mannetjes iets groter |
| `plumage.juv` (Herkenning · Juveniel) | "Verend snavelbasis; lijkt op Zwarte Kraai" | Basis bevederd, snavel zwart; drie kenmerken samen toetsen, het best van opzij: snavel, kop, dijen (zie §4); bruine tint in vleugels en staart wijst bij beide soorten op een jonge vogel; één kenmerk is niet genoeg; dijen het best naast een Zwarte Kraai | BTO_ROEK_ID, BG_ROEK_ZKR, RSPB_ROEK (juveniel geheel zwarte snavel), EBIRD_ROEK, FR_CH, OIS_ROEK |
| `plumage.jaarling` (Herkenning · Jaarling, nieuw zichtbaar) | leeg | kj2: kale basis ontstaat pas laat in de eerste winter of vroeg voorjaar; een jonge Roek kan in april nog een bevederde basis hebben; bruinige slagpennen **kunnen** op een jonge vogel wijzen (R1) | BTO_ROEK_ID ("second calendar year"), BG_ROEK_ZKR ("late winter or early spring"), EBIRD_ROEK ("late in its first winter"). Het aprilvoorbeeld is **één vogel** (BG-foto, Letland, 21-4-2005); de slagpenkleur is een **aanvullend** kenmerk, geen leeftijdsbewijs |
| `distribution` (Waar · Leefgebied) | "Agrarisch land heel Nederland; broedt koloniaal in bomengroepen" | Kolonies; ca. 80% van de broedvogels in Gelderland, Drenthe, Overijssel, Noord-Brabant en Friesland, westen schaars; meer dan driekwart in bebouwd gebied, agrarisch broedgebied sterk achteruit; foerageert op grasland en akkers; 's winters ook westelijker; Sovon 57.000–59.500 paren (2025), wintermaximum 150.000–175.000 (2012/13–2014/15). "Heel Nederland" vervalt | SOV_ROEK (provincies, bebouwd gebied, westen schaars, aantallen met periode); VB_ROEK (winter westelijker, foerageren op grasland) |
| `guideReview` | ontbrak | bronnen, notitie maten, `dimensions` = lengte, spanwijdte, gewicht (alle drie zichtbaar), `similarSexes` | bestaand veld, zelfde vorm als sp016–sp023 |
| Leefwijze `period` | mrt–mei | **ongewijzigd** (O, B18-2) | SOV_ROEK: eileg eind maart–eind april. Geen bron noemt de eindmaand van de broedperiode; mei is met 16–18 + 32–35 dagen mogelijk te kort |
| Leefwijze `nest` | "Takkennest in een kolonie (roekerij) in hoge bomen" | Rommelig takkennest in de toppen van hoge bomen, in kolonies, vaak losstaande boomgroepen (meestal populieren) langs wegen, spoor, kanalen of in dorpen; kolonies van meer dan duizend nesten worden in Nederland niet meer gezien | VB_ROEK; SOV_ROEK |
| Leefwijze `eggs` | 3–5 | **Meestal 3–5** | SOV_ROEK (NL). Verschil: VB meestal 4 (2–7); BTO 3–4 (2–7, gem. 3,66); OIS ca. 4 (2–7) |
| Leefwijze `incubation` | 16–18 dagen | **B** | SOV_ROEK en VB_ROEK 16–18. Verschil: BTO 15–16 (12–18,5) |
| Leefwijze `fledging` (tegel "Jongen in nest") | 29–30 dagen | **32–35 dagen** | SOV_ROEK nestjongenperiode 32–35. Verschil: VB 30–36 in het nest, goed vliegvlug na 42–45; BTO 32–34 (30–36, n=3151) |
| Leefwijze `broods` | 1 | **B** | SOV_ROEK (vervolglegsels na mislukking regelmatig), BTO 1, OIS 1 |
| Leefwijze `diet` | "Regenwormen en insectenlarven uit grasland, graan" | Vooral bodemdiertjes zoals emelten en regenwormen; zaaigoed en graan, aas en eetbaar afval; zoekt in groepen voedsel op grasland en akkers | VB_ROEK (emelten, aas, zaaigoed, afval), OIS_ROEK (regenwormen, emelten, zaad en graan), BTO_ROEK |
| Leefwijze `behaviour` | "Altijd in groepen; broedt in luidruchtige kolonies" | Zeer sociaal; kolonies, groepen het grootste deel van het jaar; 's winters gezamenlijke slaapplaatsen, vaak met Kauwen; stijve gang, prikt in de grond; jongen na uitvliegen nog enkele weken gevoerd. "Altijd" vervalt | RSPB_ROEK, BTO_ROEK, VB_ROEK, OIS_ROEK, SOV_ROEK |
| Leefwijze `migration` | "Standvogel; in de winter grote groepen uit Oost-Europa" | Grotendeels standvogel; Nederlandse Roeken overwinteren meestal dicht bij de broedplaats, mogelijk met uitzondering van een deel van de onvolwassen vogels, en geregeld ook in Oost-Engeland (R1); N- en O-Europese vogels trekken 's winters zuidwaarts; najaarstrek vooral okt–nov, voorjaarstrek vooral feb–mrt; instroom wintergasten sinds ca. 1995 afgenomen | SOV_ROEK (overwintering nabij de broedplaats, mogelijke uitzondering deel onvolwassen vogels; instroom sinds ca. 1995); VB_ROEK (Oost-Engeland, trekmaanden) |
| Leefwijze `voice` (Herkenning · Zang en roep) | 'Lager en voller "kaah" dan Zwarte Kraai' | Rauw en nasaal "kraah", minder rollend dan bij de Zwarte Kraai; helpt Roeken in gemengde groepen op te merken. Relatieve toonhoogte weggelaten (R1, B18-3) | VB_ROEK (nasaler, minder zware rollende klanken), EBIRD_ROEK (minder rollend), BG_ROEK_ZKR (gemengde groepen) |
| Kennisprofiel | geen | **geen** | KB-01: geen gidsfoto. Trend en historie alleen hier (§5) |

## 3. Bronverschillen (alleen dossier)

| Onderwerp | Bronnen en keuze |
|---|---|
| Lengte | LPO_ALS 44–46; VB 47 (één waarde); OIS wisselende lezing. Bestaande waarde blijft (B18-1) |
| Gewicht | BTO volwassen 370–527 (n=442); LPO_ALS 460–520 (gebruikt); OIS uitgesloten (onverenigbare lezingen); oude 280–490 zonder bron. Wikipedia 280–340 niet gebruikt |
| Jongen | Sovon 32–35 (gebruikt); VB 30–36; BTO 32–34 (30–36) |
| Roep | Klankkleur: VB en eBird nasaal/minder rollend (gebruikt). Toonhoogte: VB "lichter", eBird "higher pitched", LPO-fiche "cris plus graves": **open** (B18-3), niet in de app |
| Staart in vlucht | VB "waaiervormig", BG "spatelvormig en afgerond", RSPB "licht wigvormig". App: "afgerond, waaiervormig" |
| Snavelbasis jong | BG: veren "ruiger" dan bij Zwarte Kraai; eBird: "meer uitgebreide bevedering"; OIS: bovensnavel "geborsteld zoals bij de Zwarte Kraai". Verschil in nadruk; in de app alleen "ruigere veren" als onderdeel van de drietoets |
| Broedtrend | Sovon: vanaf 1985 significante afname (<5%/jr), laatste 12 jaar significante toename (<5%/jr); Sovon-tekst en VB: afname sinds ca. 2000. Niet tegenstrijdig met getoonde tekst; niet zichtbaar (geen profiel) |

## 4. Jonge Roek ↔ Zwarte Kraai (per leeftijd en kijkhoek)

Leeftijden: **volwassen** (vanaf het voorjaar van kj2) · **jong** (kj1 tot laat in de eerste winter of het vroege voorjaar van kj2; overgang in kj2).

| Kenmerk | Kijkhoek | Volwassen Roek | Jonge Roek | Zwarte Kraai (alle leeftijden) | Bronnen | Betrouwbaarheid |
|---|---|---|---|---|---|---|
| Snavelbasis | zijaanzicht of schuin vooraanzicht van de kop, dichtbij | kale grijswitte huid, neusgaten vrij | bevederd, snavel zwart; veren ruiger | bevederd, neusgaten bedekt, nette bevedering | BTO_ROEK_ID, RSPB_ROEK, VB_ROEK, FR_CH, BG_ROEK_ZKR, EBIRD_ROEK | volwassen: **doorslaggevend** bij goed zicht (≥2 uitgevers). Jong: alleen **ondersteunend**; de ruigere bevedering is subtiel (één detailbron BG + eBird-fragment) |
| Snavelvorm | zijaanzicht (profiel) | dunner, recht, spits | idem | dikker, stomper, bovensnavel meer gebogen | BTO_ROEK_ID, BG_ROEK_ZKR, RSPB_ROEK, FR_CH (kromming scheidt ook jonge Roek), EBIRD_ROEK | **ondersteunend** bij alle leeftijden; FR_CH noemt de kromming expliciet voor jonge Roeken |
| Kopprofiel | zijaanzicht | steil, soms bijna verticaal of bol voorhoofd, piekende kruin | idem | ronder, platter | BTO_ROEK_ID, BG_ROEK_ZKR, VB_ROEK, RSPB_ROEK, OIS_ROEK | **ondersteunend**; BG: oordeel over proporties en vorm samen |
| Dijbevedering ('broek') + buik | zijaanzicht van een staande vogel, poten zichtbaar | ruig, afhangend; ruige buikveren | idem | strak, "kaal" ogende dijen, nette buik | BTO_ROEK_ID, BG_ROEK_ZKR, RSPB_ROEK, LPO_ALS, OIS_ROEK | **ondersteunend**; BG: het best te beoordelen in directe vergelijking met een Zwarte Kraai |
| Leeftijd eerst | vleugel/staart | glanzend | bruine tint in slagpennen | jong ook bruinig | BG_ROEK_ZKR | voorwaarde: bepaal eerst de leeftijd |
| In vlucht | van onderen | staart afgerond/waaiervormig; smallere vleugel, bijna rechte achterrand, slappere vlucht | idem | hoekige tot licht afgeronde staart, bredere vleugel | VB_ROEK, BG_ROEK_ZKR, RSPB_ROEK; sp022-profiel (BTO_KRAAIEN_ID) | **ondersteunend**; BG: lastig bij een opvliegende groep |

**Samenhang.** De drie veldkenmerken (snavel, kop, dijen) zijn bij een jonge Roek alleen samen bruikbaar; bepaal eerst de leeftijd (BG). Bij een volwassen vogel is de kale snavelbasis alleen voldoende.

**Waar het onzeker blijft (bronnen):** een jonge vogel die alleen vliegend of in een opvliegende groep wordt gezien (BG); dijen zonder vergelijkingsvogel (BG); de overgang in kj2 waarin de basis gedeeltelijk bevederd kan zijn: de bronnen geven geen maandgrens per individu. Geen bron geeft criteria voor een losse jonge vogel op afstand; dat blijft open (B18-4).

**Bestaande vergelijkingen.** Het sp022-profiel (`critical` Snavelbasis vs sp024, `similar` sp024) is inhoudelijk gelijk aan de nieuwe sp024-tekst: geen tegenstrijdigheid, sp022 niet gewijzigd. Geen andere soort verwijst naar sp024. Nieuwe vergelijkingsblokken: alleen voorstel, zie `b18/VOORSTEL_VERGELIJKING_ROEK_ZWARTE_KRAAI.md` (B18-5, sluit aan op B16R1-2).

## 5. Alleen in het dossier (geen kennisprofiel)

- Trend broedvogels (Sovon 15630): vanaf 1985 significante afname <5%/jr (−); laatste 12 jaar significante toename <5%/jr (+).
- Trend niet-broedvogels: vanaf 1980 significante afname <5%/jr (−); laatste 12 jaar geen significante verandering (0).
- Historie: dieptepunt rond 1970 door vervolging en vergiftiging, daarna herstel; vanaf ca. 2000 afname, deels door verstoring (Sovon, VB). Staat van instandhouding: broedvogel matig ongunstig, niet-broedvogel zeer ongunstig (Sovon).
- VK: BTO gemiddeld broedvogelgewicht en populatie (980.000 paren, 2016) niet in de app.

## 6. Kaart (B01-8)

Zelfde filters en peildata als B16: dataset `4fa7b334-…`, NL, 2020–2025, `hasGeospatialIssue=false`; jaarlaag 08-11-2026, maandlaag 03-12-2026, GBIF-herhaling 14-12-2026. GBIF-sleutel 2482513 (ACCEPTED).

| Controle | Uitkomst |
|---|---|
| Maandtotalen | **12/12 binnen de band** (jan 509 [479–566] · feb 521 [477–585] · mrt 604 [571–652] · apr 664 [626–719] · mei 573 [527–638] · jun 254 [225–294] · jul 234 [200–287] · aug 267 [228–309] · sep 373 [334–436] · okt 514 [479–578] · nov 385 [336–447] · dec 325 [294–399]) |
| Jaarlaag | 73 vakken, zichtbaar 5.189; GBIF-totaal 5.223 (= maandsom). Verschil 34: vakken onder de drempel en/of groei na de peildatum; niet te scheiden zonder vakdata |
| Vakcontrole (apart) | 1295: jaar 606 · live 588 (+18) · maandlaag 482. 786: 388 · 395 (−7) · 402. 1168: 385 · 409 (−24) · 385. 1488: 270 · 264 (+6) · 270 |
| Afwijkingen B01-8 | Vak 1295: maandlaag 124 lager dan de jaarlaag terwijl het maandtotaal sluit; 786 maandlaag 14 hoger. Zelfde patroon als sp021/sp022 (vaktoewijzing bbox tegen kaartgenerator). Geen kaartdata of kaartlogica gewijzigd |

Bewijs: `b18/kaartcontrole_gbif_maanden.json` (alleen geaggregeerd).

## 7. Schermbewijs (lokaal, Chromium, catalogustak)

Route: Soorten → zoeken "Roek" → lijstrij sp024 → soortkaart → Overzicht / Herkenning (alle kaarten en "Zang en roep" open) / Leefwijze / Waar (Leefgebied open). 320 en 390 px, hoogte 844, `reduced_motion`, service worker geblokkeerd. Vóór = basis `653dcef` (worktree), na = kandidaat.

| Scherm | Vóór | Na (320 en 390) |
|---|---|---|
| Overzicht · Snel herkennen | oude kenmerkregel | nieuwe `fieldmarks` |
| Overzicht · tegels | Lengte 44–46 cm · Spanwijdte 81–99 cm · Gewicht 280–490 g · Broedperiode maa – mei | Lengte 44–46 cm · Spanwijdte ca. 80–95 cm · Gewicht ca. 420–520 g · Broedperiode maa – mei |
| Herkenning | Volwassen en Juveniel oud; geen Jaarling; geen badge | Volwassen met badge "Man en vrouw lijken op elkaar"; Juveniel met drietoets; **Jaarling** nieuw; Zang en roep nieuw |
| Leefwijze | Eieren 3–5 · 16–18 · Jongen in nest 29–30 · oude teksten | Eieren Meestal 3–5 · 16–18 · 32–35 · nest, voedsel, gedrag, trek nieuw; maandbalk en status gelijk |
| Waar · Leefgebied | "Agrarisch land heel Nederland…" | nieuwe verspreiding; filters Boerenland, Stad en dorp, Polder gelijk |
| Overloop / fouten | geen documentoverloop; 0 paginafouten | idem |

Vergelijking (beide richtingen, 320 en 390): sp024 → sp022 via "Vergelijk met Zwarte Kraai" (eerste suggestie) en sp022 → sp024 via "Vergelijk met Roek" (eerste suggestie). Vóór = na in de vastgelegde gegevens: 5 rollen (Portret, Mannetje, Vrouwtje, In vlucht, Juveniel), 0 verschilrijen, `similar`-tekst uit het sp022-profiel, geen overloop, 0 fouten. sp022 → sp024 pixelgelijk; sp024 → sp022: 60 pixels met maximaal 2/255 verschil (y 191–241, antialiasing van de tabstrook). Suggesties sp022: Roek, Kauw, Raaf; sp024: Zwarte Kraai (vóór = na).

Bestanden: `b18/{voor,na}/sp024-{overzicht,herkenning,leefwijze,waar}-{voor,na}-{320,390}[-volledig].png`, `sp024-sp022-*`, `sp022-sp024-*`, `veldbewijs-{voor,na}.json`, `vergelijking-{voor,na}.json`. Script: `b18/script/capture.py`. cdnjs.cloudflare.com is in de sandbox geblokkeerd (geen paginafouten, geen invloed op tekst). Toestel en preview: **NOT TESTED**.

## 8. Controles

| Controle | Uitkomst |
|---|---|
| 597-vergelijking t.o.v. `653dcef` (`b18/diff597.json`) | 597 = 597. Soortrecords: alleen sp024 (`fieldmarks`, `size`, `plumage.adult_m`, `plumage.juv`, `plumage.jaarling`, `distribution`, `guideReview`). Leefwijze: alleen sp024. Kennisprofielen, vergelijkingsdata, suggesties (0 van 597) en kaart: gelijk |
| Generatoren | `build_life.py`: alleen sp024. `build_knowledge.py --check`: 108 profielen, 515 bronnen, gelijk |
| Node `tests/*.mjs` | 76/76 PASS |
| Browser | **14/14 PASS**, dezelfde set als B17:<br>- `kennisbaseline_browser`, `soortaudit_browser` (101), `species_data`, `species_detail`, `shared_species_detail`, `species_catalog_baseline`;<br>- `guide_search_update`, `lookalike_r11_browser`, `f3_rev2_r01_browser`, `species_redesign`, `season_filter`, `fot_wee_ux`, `guide_3d_comparison`: eerste run PASS;<br>- `aviandra_month_map`: eerste drie runs FAIL op de bekende scrollassertie (r. 106, 1366×1024 na Vogelfotografie → terug; soorten sp067/sp031, niet sp024), vierde run PASS. Op de basis `653dcef` faalt dezelfde test ook (1 van 2 runs). Geen relatie met sp024 |
| Testartefacten | gegenereerde `tests/screenshots/species_*` en `docs/fotokwaliteit/soortaudit/browser.json` teruggezet; `tests/screenshots/lookalike_r11/` verwijderd |
| CI | zie PR-checks op de eind-SHA |

## 9. Open punten B18

| ID | Punt | Eerstvolgende controle |
|---|---|---|
| B18-1 | Lengte: één uitgever met bereik (LPO 44–46) tegen VB 47; Oiseaux.net wisselend gelezen | Oiseaux.net-paginabeeld of tweede uitgever |
| B18-2 | Broedperiode mrt–mei: geen bron voor de eindmaand | Sovon/VB broedtijd |
| B18-3 | Relatieve toonhoogte roep: VB beschrijft de roep als lichter (eBird: hoger); de volledige LPO-fiche "Corvidés (1/3)" (Médiation faune sauvage, LPO, S. Bornier, aug. 2019) is onafhankelijk gelezen en noemt juist lagere roepen ("cris plus graves"); Claude las dezelfde fiche op 15-12-2026 met dezelfde uitkomst. Toonhoogte open, uit de app-tekst gehaald | tweede onafhankelijke geluidsbron of spectrogramvergelijking |
| B18-4 | Losse jonge vogel op afstand of alleen in vlucht: geen broncriterium | veld-ID-literatuur (Dutch Birding, Svensson) |
| B18-5 | Vergelijkingsblok jonge Roek ↔ Zwarte Kraai alleen als voorstel | eigenaarbesluit (sluit aan op B16R1-2) |
| B18-6 | eBird alleen als fragment (LPO-fiche in R1 volledig gelezen); ANWB NOT TESTED; BirdGuides zonder auteur/datum | volledige lezing |
| B18-7 | Kaart: vak 1295 en 786 maandlaag ≠ jaarlaag | onder B01-8 |
| B18-8 | Kennisprofiel geblokkeerd door KB-01 (geen gidsfoto); trend en historie alleen in §5 | na gidsfoto |

Teller: technisch getoetst **24** · eigenaar geaccepteerd 23 · 0 volledig geverifieerd. Volgende ID: sp025 Kauw.

## 10. B18-R1 · drie tekstcorrecties (eigenaarakkoord 15-12-2026)

| | |
|---|---|
| Basis | `c7367cd71d8b5e4850185657f350a8d6cd727a4a` = PR-head #490, writerclaim Claude actief, werkboom schoon |
| Omvang | Alleen sp024: `plumage.jaarling` (`species.js`), Leefwijze `migration` en `voice` (`species_life.json` → `speciesLife.js`). sp022, vergelijkingsdata, suggesties, kaart, ontwerp, appwerking, media, `APP_VERSION` ongewijzigd |

| Veld (scherm) | B18 | R1 | Bron (gelezen 15-12-2026) |
|---|---|---|---|
| Jaarling (Herkenning) | "…Een jonge vogel kan in april nog een bevederde basis hebben; bruinig getinte slagpennen verraden dan de leeftijd." | "…Een jonge Roek kan in april nog een bevederde basis hebben; bruinige slagpennen kunnen op een jonge vogel wijzen." | BG_ROEK_ZKR: één vogel (21-4-2005); slagpenkleur aanvullend |
| Trek (Leefwijze) | "…Nederlandse broedvogels overwinteren vlak bij hun broedplaats…" | "…Nederlandse Roeken overwinteren meestal dicht bij hun broedplaats, mogelijk met uitzondering van een deel van de onvolwassen vogels, en geregeld ook in Oost-Engeland…"; overige trekgegevens gelijk | SOV_ROEK (live); VB_ROEK (live) |
| Zang en roep (Herkenning) | "Rauw "kraah", lichter en nasaler dan bij de Zwarte Kraai, met minder zware, rollende klanken…" | "Rauw en nasaal "kraah", minder rollend dan bij de Zwarte Kraai…" | VB_ROEK, LPO_ALS (volledig), EBIRD_ROEK; B18-3 |

**597-vergelijking t.o.v. `c7367cd`** (`b18/r1/diff597.json`): soortrecords alleen sp024, veld `plumage.jaarling`; Leefwijze alleen sp024; kennisprofielen, vergelijkingsdata, suggesties (0/597; sp024 → Zwarte Kraai) en kaart gelijk.

**Schermbewijs** (`b18/r1/{voor,na}`, zelfde script en route als §7, 320 en 390): na toont Jaarling, Trek en Zang en roep met de R1-tekst; vóór de B18-tekst. 0 paginafouten, geen overloop in Herkenning en Leefwijze. Overzicht en Waar pixelgelijk. Vergelijking Roek ↔ Zwarte Kraai in beide richtingen: vastgelegde gegevens vóór = na (zelfde eerste suggestie, rollen, 0 rijen); sp022 → sp024 pixelgelijk, sp024 → sp022 26 px (320) en 60 px (390) met max. 1–2/255 (antialiasing tabstrook, zelfde patroon als §7).

Tests en CI: zie PR #490 (B18-R1-rij) op de eind-SHA.

Teller na R1: 24 technisch getoetst · 23 eigenaar geaccepteerd. Na §11: **24**. B18-5 blijft een apart voorstel.

## 11. Eigenaarakkoord B18-R1 (15-12-2026)

| | |
|---|---|
| Besluit | Eigenaar accepteert B18-R1 sp024 Roek als **cataloguscheckpoint** op `21c85c1a5ef6a88a88f93f3e057eb2ac602abbf3` |
| Grondslag | Onafhankelijke eindcontrole geslaagd; GitHub 64/64 checks geslaagd op `21c85c1` |
| Gecontroleerd vóór vastleggen | Kop catalogustak = PR-head #490 = `21c85c1`; writerclaim Claude actief, alleen deze tak; werkboom schoon |
| Open | B18-1 t/m B18-8 en B01-8 blijven open, inclusief het bronverschil over de toonhoogte van de roep (B18-3) |
| B18-5 | Vergelijkingsblok Roek ↔ Zwarte Kraai blijft een apart voorstel, niet gebouwd |
| App | sp024 in de wachtrij voor de volgende geautoriseerde appintegratie (met sp023). Geen appintegratie in deze ronde |
| Teller | **24/597 eigenaar geaccepteerd** · 0 volledig geverifieerd · release HOLD |
| Datawijziging | geen |
