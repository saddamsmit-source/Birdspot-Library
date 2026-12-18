# Cataloguscontrole 597 · B21 · sp027 Raaf (*Corvus corax*)

| | |
|---|---|
| Opdracht | Eigenaar 15-12-2026: B21 sp027 Raaf. Taxonomie, herkenning, leeftijd en geslacht, maten, verspreiding en status, leefgebied, broeden, voedsel, gedrag, trek en geluid controleren; onderbouwde correcties in bestaande velden. Extra: Raaf ↔ Zwarte Kraai en Raaf ↔ Roek (zit: snavel, keelveren, verhoudingen; vlucht: staartvorm per houding, vleugelvorm, vlieggedrag), met de grenzen van de determinatie; roep als ondersteunend kenmerk; zichtbaarheid geluidstekst. Kaart controleren. Geen appintegratie, merge, deployment of alias |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief |
| Basis | `96df84fc83c11d3c4f6ac7e5fc2f0c1e7b2cc479` (B20-afronding). Lokaal = remote = PR-head, werkboom schoon |
| Omvang | Alleen sp027: `species.js` (record) en Leefwijze (`species_life.json` → `speciesLife.js`). Geen kennisprofiel (sp027 heeft geen gidsfoto, KB-01). Vergelijkingsdata, suggesties, kaart, ontwerp, appwerking, schema, tests, generatoren, media en `APP_VERSION` ongewijzigd |
| Status | **GEACCEPTEERD ALS CATALOGUSCHECKPOINT** op B21-R1 `bfbe2abbeceba101f7bed65b947fa6eac05370b6` (eigenaar 16-12-2026, §10). Onafhankelijke eindcontrole geslaagd, CI 64/64. 27/597 geaccepteerd |

## 1. Bronnen (gelezen 15-12-2026)

| Code | Bron en vindplaats | Reikwijdte | Leesstatus |
|---|---|---|---|
| VB_RAAF | Vogelbescherming, soortpagina Raaf | Nederland | live |
| SOV_RAAF | Sovon, stats.sovon.nl/stats/soort/15720 | Nederland | live |
| VB_ZKR_RAAF | Vogelbescherming, "Zwarte kraai vs. raaf" (G. Ottens, 2020) | Nederland | eerdere ronde (11-12-2026), bestaande bronsleutel |
| BTO_RAAF | BTO BirdFacts Raven (biometrie, broedgegevens, tekst) | VK | live |
| BTO_KRAAIEN_ID | BTO Bird Table 111, Crow identification | VK | eerdere ronde, bestaande bronsleutel |
| RSPB_RAAF | RSPB Raven en RSPB-gids kraaiachtigen | VK | live |
| BZH_RAAF | Blasco-Zumeta & Heinze, Northern Raven (Sexing, Ageing) | Spanje, in de hand | gelezen via www.blascozumeta.com (zelfde bestandsnaam; wimbitek-adres onbereikbaar voor het ophaalhulpmiddel, zoals B20) |
| OIS_RAAF | Oiseaux.net, Northern Raven | Europa | **samenvatting** via ophaalhulpmiddel |
| MNHN_RAAF | MEEDDAT/MNHN, Cahiers d'Habitat Oiseaux: Grand Corbeau (inpn …/download/440796) en INPN-soortfiche cd_nom 4510 (lengte, gewicht) | Frankrijk | **zoekindex** (fragmenten) |
| LPO_CORV | LPO Alsace, Corvidés (fiche médiation faune sauvage, 2019) | Frankrijk | eerdere ronde (B18), opnieuw gelezen |
| MHNF_CORV | Musée d'histoire naturelle Fribourg, Textes Corvidés (Grand Corbeau 60 cm, spanwijdte 120 cm, formaat als Buizerd) | Zwitserland | **zoekindex** (fragment) |
| EBIRD | eBird-artikel kraai tegen raaf (stem, zweefvlucht) | Noord-Amerika | zoekindex; alleen als achtergrond, niet in de app geciteerd |
| GBIF | api.gbif.org/v1/species/2482492: *Corvus corax* Linnaeus, 1758, ACCEPTED | taxonomie | opgeslagen kopie 04-12-2026 |
| ANWB | — | — | **NOT TESTED** (B01-1) |

Taxonomie bevestigd. Ondersoorten niet in de app.

## 2. Claims per veld (oud → nieuw)

Legenda: **B** bevestigd · **C** gecorrigeerd · **O** open.

| Veld (scherm) | Oud | Nieuw | Bron (populatie · leeftijd/periode) |
|---|---|---|---|
| `nameSci`, `nameEN`, `family`, `category`, `status`, `months`, `frequency`, `breeding`, `redList` | *Corvus corax* · Common Raven · Kraaien · standvogel · "Standvogel · jaarrond" · jan–dec · schaars · ja · Gevoelig | **B** | GBIF; VB en SOV (standvogel, 240–280 paren); SOV en VB Rode Lijst "Gevoelig" |
| `regions` | heide, bos, kust | **heide, bos, agrarisch, kust** | VB: steeds vaker in kleine bossen in agrarisch gebied; foerageert op graslanden en kwelders (kust blijft) |
| `fieldmarks` (Snel herkennen) | "Veel groter dan kraai, wigvormige staart, diepe krok-roep." | zeer grote, geheel zwarte kraaiachtige met glans, ongeveer zo groot als een Buizerd; zware lange snavel, meer dan de helft bevederd; ruige keelveren; in vlucht lange vleugels met 'vingers' en lange wig- of ruitvormige staart; zweeft op thermiek, rolvluchten; **zonder vergelijkingsvogel is het formaat in vlucht lastig te schatten** | VB (snavel > helft bevederd, thermiek), RSPB (keelveren, formaat lastig in vlucht, ruitvormige staart), BTO (ruitvormige staart, rollen), MHNF_CORV (formaat Buizerd; zoekindex, B21-9), BZH/OIS (wigstaart) |
| `size.length` | 54–67 cm | **ca. 55–70 cm** | §1.1: VB 54–67, OIS 58–69, INPN/MNHN 60–67 → 57,3–67,7 → ca. 55–70 |
| `size.wingspan` | 115–130 cm | **ongewijzigd** (O, B21-2) | VB alleen 120 cm (één waarde); OIS en LPO beide 116–118 (vermoedelijk gedeelde bron); geen twee onafhankelijke bereiken |
| `size.weight` | 689–1625 g | **ca. 850–1550 g** | §1.1: LPO 690–1600, INPN/MNHN 1000–1500 → 845–1550 → ca. 850–1550. BTO 1,2 kg en OIS 928 g zijn losse waarden |
| `plumage.adult_m` + badge | "Geheel gitzwart; sterke blauwe-paarse glans; zware snavel; wigvormige staart" | zwart met groene, blauwe en paarse glans; snavel, poten zwart, iris donker; zware lange snavel, meer dan de helft bevederd; ruige keelveren (opvallend bij roepen/baltsen); lange wig- of ruitvormige staart; mannetjes gemiddeld iets groter. Badge "Man en vrouw lijken op elkaar" (`similarSexes`) | VB, RSPB (geslachten en jongen gelijkend), BZH (geslachten gelijk), OIS (mannetje iets groter), MNHN (iris, snavel, poten zwart) |
| `plumage.juv` | "Matter zwart; bruinachtig" | zwart zonder glans, bruine tint bij goed licht; binnenkant bovensnavel roze (open snavel); vleugels iets korter en verhoudingsgewijs breder; staart in vlucht recht gehouden, wigvorm valt minder op (**vervangen in R1, §9**) | BZH (geen glans, roze mondhoek/binnenkant bovensnavel), OIS (bruine tint), MNHN (kortere, bredere vleugels, rechte staart) |
| `plumage.jaarling` | leeg | eerste herfst–tweede voorjaar: doffe zwartbruine jeugdvleugel- en staartveren naast vernieuwde glanzende lichaamsveren en kleine/middelste dekveren; versleten pennen; binnenkant bovensnavel nog deels roze; **beschreven bij vogels in de hand, aanvullend** | BZH (ruigrens, post-juveniele rui lichaam + kleine/middelste dekveren; volwassen zonder ruigrens, mondbinnenkant donker) |
| `distribution` (Waar) | "Groeiende populatie; Veluwe, Drenthe, Zeeland; heide en bos" | broedt in bos-heidemozaïek en steeds vaker kleine bossen in agrarisch gebied, voorkeur oude grove den; foerageert op graslanden en kwelders; eerst Veluwe en Utrechtse Heuvelrug, later Flevoland, Noord- en Zuid-Holland, sterk toenemend Drenthe; elders lage dichtheid; Sovon 240–280 paren (2024); geschat wintermaximum 800–1.000 (2012/13–2014/15). **Zeeland vervalt** (in geen bron als kerngebied) | VB, SOV |
| Leefwijze `period`, `eggs`, `broods` | feb–mei · 4–6 · 1 | **B**, ongewijzigd | SOV (eileg vooral maart, soms eind februari tot eerste helft april; 1 legsel), VB (4–6; eieren vanaf eind februari). Afwijkingen: B21-5 |
| Leefwijze `nest` | "Groot takkennest in een hoge boom of op een mast" | groot, breed en plat takkennest, vaak hoog in een boom (tot 30 m); in NL vooral oude grove dennen, ook douglas en hoogspanningsmasten | VB (breed, plat, tot 30 m), SOV (grove den, douglas, hoogspanningsmasten) |
| Leefwijze `incubation` | 20–21 dagen | **18–21 dagen** | SOV (NL); OIS 18–21. Afwijkend: VB 20–25, BTO 21–22 (19–23,5). B21-5 |
| Leefwijze `fledging` | 35–42 dagen | **ca. 40 dagen** | SOV (NL); BTO 39–40,5 (34–44,5; n=1.681). VB 4–7 weken. B21-5 |
| Leefwijze `diet` | "Aas, kleine zoogdieren, eieren en afval" | alleseter met voorkeur voor eiwitrijk dierlijk voedsel: aas, gewervelden tot konijnformaat, insecten, zaden, vruchten; aas uit jacht en wintersterfte belangrijk; legt voorraden aan. "Afval" vervalt | VB, BTO (vooral aas), OIS |
| Leefwijze `behaviour` | "Paart voor het leven; spectaculaire vliegspelen met rugvlucht" | paren levenslang, territoriaal in broedtijd; niet-broedvogels in groepen en gezamenlijk overnachten; soms tientallen op voedselrijke plekken; baltsvluchten met bijna volledige rollen; zweeft hoog op thermiek | VB, SOV, BTO, RSPB (keert zich om in de vlucht) |
| Leefwijze `migration` | "Standvogel; teruggekeerd na uitzetting, vooral op de Veluwe en in Drenthe" | standvogel; foerageertochten tot zo'n 30 km; niet-broedvogels zwerven, zelden verder dan enkele tientallen km van broedgebieden; begin twintigste eeuw verdwenen; 196 uitgezet 1969–1992, eerste broedgevallen 1976 | VB (30 km), SOV (uitzetting, zwerven). Jaartal laatste broedgeval niet opgenomen (B21-4) |
| Leefwijze `voice` | 'Diep resonerend "kroonk-kroonk"' | laag, hees, rollend "kroa"/"kronk", vaak 2–3× herhaald; droge klakkende geluiden; dieper en voller dan het "kraa" van Zwarte Kraai, ver te horen; **aanvullend kenmerk**, soort ook bevestigen aan formaat, snavel en staart | VB ("kroa-kroa"), BTO ("kronk"), RSPB ("cronk"), OIS (vaak verdubbeld, droge houtachtige geluiden), MNHN (2–3× herhaald), eBird (dieper) |
| `guideReview` | geen | 12 bronnen, notitie met §1.1-berekening, `dimensions` lengte/spanwijdte/gewicht, `similarSexes: true` | — |

**Geen kennisprofiel.** sp027 heeft geen gidsfoto en dus geen profiel (KB-01). De §1.1-berekening staat daarom in `guideReview.note`, niet in `basis.biometrics`.

## 3. Raaf ↔ Zwarte Kraai en Raaf ↔ Roek

| Kenmerk | Raaf | Zwarte Kraai | Roek | Betrouwbaarheid en grenzen | Bronnen |
|---|---|---|---|---|---|
| Formaat | zo groot als Buizerd, 55–70 cm | 43–47 cm | ca. 45 cm | doorslaggevend **alleen met vergelijkingsvogel**; in vlucht en op afstand lastig | RSPB, BZH, VB_ZKR_RAAF |
| Snavel (zit) | zeer zwaar en lang, meer dan de helft bevederd | dik, stomp, bevederd basis | spits, recht, volwassen kale grijswitte basis | sterk van opzij en dichtbij; jonge Roek heeft nog bevederde basis (B18) | VB, VB_ZKR_RAAF, B18-bronnen |
| Keelveren (zit) | ruige, puntige keelveren ('baard'), vooral bij roepen | glad | glad; Roek wel ruige buik en 'broek' | ondersteunend dichtbij; bij liggende veren minder zichtbaar | RSPB, VB_ZKR_RAAF |
| Verhoudingen (zit) | lange vleugels, lange staart, zware kop | compacter | steil voorhoofd, piekende kruin | ondersteunend; MNHN en OIS: kruin van de Raaf kan aan Roek doen denken | OIS, MNHN |
| Staart (vlucht) | lang, wig- of ruitvormig | hoekig tot licht afgerond | afgerond, waaiervormig (RSPB: licht wigvormig) | **houdingsafhankelijk**: bij gespreide staart (zweven, draaien) en bij jonge Raven (staart korter en vierkanter; R1, §9) is de wig minder duidelijk; Roek met gespreide staart kan wigvormig lijken. Bron VB noemt de Raaf zelf "waaiervormig" (B21-1). Alleen samen met vleugel en formaat | BTO, RSPB, BZH, MNHN, VB; B18 §5 |
| Vleugel (vlucht) | lang, met duidelijke 'vingers'; volwassen relatief smal (VB_ZKR_RAAF, MNHN), RSPB: breed, roofvogelachtig | korter, breder | smaller, bijna rechte achterrand | ondersteunend; bronnen verschillen over breedte (B21-3) | VB_ZKR_RAAF, MNHN, RSPB, B18 |
| Vlieggedrag | zweeft lang op thermiek, glijvluchten, rollen en rugvlucht | weinig zweven, soepeler vlucht | in groepen, slappere vlucht | rollen en hoog zweven sterk; maar ook kraaien zweven soms | VB, BTO, RSPB, MNHN, eBird |
| Roep | laag, hees, rollend "kroa"/"kronk" | hoger, schor "kraa" | "kaah", groepsgeluid | **ondersteunend**: individuen en jongen variëren; bevestig met zicht | VB, BTO, RSPB, OIS, MNHN |

**Wanneer onzeker.** Op afstand, tegen de lucht of zonder vergelijkingsvogel valt formaat weg. Dan blijven alleen houdingsafhankelijke kenmerken over (staart, vleugel), en die kunnen bij gespreide staart of bij jonge vogels misleiden. Zekerheid vraagt een combinatie: snavel en keel dichtbij, of staart + vleugel + vlieggedrag samen, liefst met een roep.

**Geluid.** Geen opname voor sp027 (`GUIDE_AUDIO.sp027` leeg). De Zang-en-roeptekst is daarom **wel zichtbaar** (na-opname Herkenning: nieuwe roeptekst onder "Zang en roep"). Dit is het omgekeerde van sp025/sp026 (B20-7).

## 4. Bestaande vergelijkingen (beide richtingen, 320/390, vóór = na)

| Paar | Weergave | Oordeel |
|---|---|---|
| sp027 → sp022 (eerste suggestie Raaf) en sp022 → sp027 (via "Wijzig soort"; sp022 suggereert Roek, Kauw, Raaf) | terugvalweergave: 0 verschilrijen, `similar`-zin uit het sp022-profiel ("duidelijk groter … lange, ruitvormige staart en lange, relatief smalle vleugels; Zwarte Kraai … kortere, bredere vleugels") | ongewijzigd; inhoudelijk juist volgens VB_ZKR_RAAF, BTO_KRAAIEN_ID en MNHN. Mist de grens "formaat zonder vergelijking lastig" en de RSPB-afwijking over vleugelbreedte (B21-8, voorstel) |
| sp027 → sp024 en sp024 → sp027 (beide via "Wijzig soort") | "Voor deze weergave zijn geen gecontroleerde verschillen vastgelegd" | ongewijzigd; geen blok en geen suggestie (B21-7, voorstel) |

Vastgelegde gegevens en schermen vóór = na: alle 8 vergelijkingsschermen pixelgelijk (0 px). Suggesties ongewijzigd: sp027 → [sp022]; sp022 → [sp024, sp025, sp027]; sp024 → [sp022]. Voorstel nieuwe blokken: `b21/VOORSTEL_VERGELIJKING_RAAF.md` (niet gebouwd).

## 5. Kaart (B01-8)

Filters als B16–B20 (`datasetKey` eBird, NL, 2020–2025, geen geo-issues); jaarlaag 08-11-2026, maandlaag 03-12-2026; GBIF-herhaling 15-12-2026. GBIF-sleutel 2482492 (ACCEPTED).

| Controle | Uitkomst |
|---|---|
| Jaartotaal | jaarlaag 55 vakken (≥5), som 3.937; GBIF 4.003 (verschil 66: vakken onder de drempel en/of groei na peildatum) |
| Maandtotalen | GBIF jan 256 · feb 274 · mrt 449 · apr 586 · mei 538 · jun 223 · jul 217 · aug 269 · sep 346 · okt 327 · nov 246 · dec 272 (som 4.003). **12/12 binnen de maandband** van de app (bijv. apr 562–625, mei 511–601, jul 191–263) |
| Vakcontrole | 1104: jaar 643 · live 522 (−121). 1039: 452 · 365 (−87). 1103: 254 · 288 (+34). 1168: 232 · 426 (+194). Maandband-som per vak: 1104 650, 1039 413, 1103 290–293, 1168 229–232 |
| B01-8 | zelfde vakpatroon als sp021–sp026: totalen sluiten, losse vakken wijken af. Geen kaartdata of -logica gewijzigd |

Bewijs: `b21/kaartcontrole_gbif_maanden.json`.

## 6. Schermbewijs (lokaal Chromium, 320 en 390)

Route en script als B20 (`b21/script/capture.py`). Vóór = `96df84f` (worktree), na = kandidaat.

| Scherm | Na (320 en 390) |
|---|---|
| Overzicht | nieuwe Snel herkennen; tegels Lengte ca. 55–70 cm · Spanwijdte 115–130 cm · Gewicht ca. 850–1550 g · Broedperiode feb – mei |
| Herkenning | Volwassen (+ badge "Man en vrouw lijken op elkaar"), Juveniel en Jaarling (nieuw). **Zang en roep: nieuwe roeptekst zichtbaar** (geen opname) |
| Leefwijze | nest, broedduur 18–21 dagen, jongen in nest ca. 40 dagen, voedsel, gedrag, trek nieuw; periode, eieren, broedsels gelijk |
| Waar | nieuwe verspreidingstekst; filter Boerenland nu ook voor Raaf; kaart gelijk |
| Overloop / fouten | geen nieuwe overloop; 0 paginafouten vóór en na |

Vergelijkingen: §4 (0 px verschil).

## 7. Controles

| Controle | Uitkomst |
|---|---|
| 597-vergelijking t.o.v. `96df84f` (`b21/diff597.json`) | 597 = 597. Soortrecords: alleen sp027 (`regions`, `fieldmarks`, `size`, `plumage.adult_m`, `plumage.juv`, `plumage.jaarling`, `distribution`, `guideReview`). Leefwijze: alleen sp027. Kennisprofielen, vergelijkingsdata, suggesties (0/597) en kaart gelijk |
| Generatoren | `build_life.py`: alleen sp027. `build_knowledge.py --check`: 108 profielen, 530 bronnen, gelijk |
| Node `tests/*.mjs` | 76/76 PASS |
| Browser | **14/14 PASS bij de eerste run**, geen herhalingen (zelfde set als B17–B20). Na de laatste bronlabel-toevoeging opnieuw: species_data, species_detail, kennisbaseline_browser, species_catalog_baseline PASS |
| Testartefacten | gegenereerde `tests/screenshots/species_*` en `docs/fotokwaliteit/soortaudit/browser.json` teruggezet; `tests/screenshots/lookalike_r11/` verwijderd |
| CI | zie PR-checks op de eind-SHA |

## 8. Open punten B21

| ID | Punt | Eerstvolgende controle |
|---|---|---|
| B21-1 | Staartvorm. Vogelbescherming gebruikt 'waaiervormig' op de Raaf-pagina en 'wigvormig' ("Bij de raaf is de staart wigvormig") op de Zwarte Kraai-pagina; BTO, RSPB, BZH, OIS en MNHN: wig of ruit. App sinds R1: staart oogt vaak wig- of ruitvormig, houding en kijkhoek bepalen hoe duidelijk; samen beoordelen met vleugels, snavel en roep (§9) | eigenaarbesluit of VB-navraag |
| B21-2 | Spanwijdte 115–130 cm in de app behouden. VB 120 (één waarde); OIS en LPO 116–118 (vermoedelijk gedeelde bron); RSPB-vergelijkingsgids kraaiachtigen 120–150 cm (Britse context; daar ook 60–68 cm en 800–1.500 g). Maatbeslissing open | eigenaarbesluit maatnorm |
| B21-3 | Vleugelbreedte: VB_ZKR_RAAF en MNHN "relatief smal", RSPB "breed, roofvogelachtig". App-tekst noemt geen breedte; sp022-vergelijkingszin wel ("relatief smal") | eigenaarbesluit (raakt sp022) |
| B21-4 | Laatste broedgeval vóór uitsterven: VB 1944 Zuid-Limburg, Sovon 1928 Nijkerk. App noemt geen jaartal | literatuur (Avifauna) |
| B21-5 | Broedgegevens verschillen: broedduur VB 20–25 · SOV 18–21 · BTO 21–22 (19–23,5) · OIS 18–21; nestjongen VB 4–7 wk · SOV ca. 40 d · BTO 39–40,5 (34–44,5); legsel VB 4–6 · SOV 2–6 · BTO 4–6 (2–7) · OIS 3–7. App volgt Sovon (NL), eieren VB | — (vastgelegd) |
| B21-6 | Jaarlingkenmerken alleen bij vogels in de hand beschreven; tekst belooft geen leeftijdsbepaling op afstand ; mondbinnenkant juveniel: BZH roze, Raptors-veldgids rood (app: roze) | veldliteratuur |
| B21-7 | Raaf ↔ Roek: geen vergelijkingsblok en geen suggestie in beide richtingen | voorstel `b21/VOORSTEL_VERGELIJKING_RAAF.md` |
| B21-8 | sp022-`similar`-zin over Raaf mist de formaatgrens en de vleugelbreedte-afwijking | idem (sp022 niet gewijzigd) |
| B21-9 | MNHN alleen via zoekindex, OIS alleen samenvatting; MHNF_CORV (formaat Buizerd) alleen zoekindex; ANWB NOT TESTED | volledige lezing |
| B21-10 | R1-bronnen (Raptors-veldgids 2014, BZH 415, RSPB-gids, VB Zwarte Kraai) staan in het dossier, niet in `guideReview.sources` | eigenaarbesluit |
| B01-8 | Vakafwijkingen 1168 (+194), 1104 (−121), 1039 (−87) | kaartherbouw |

Formaat "zo groot als een Buizerd" steunt op RSPB (roofvogelachtige indruk) en de maten (Buizerd 51–57 cm); de expliciete vergelijking komt uit MHNF_CORV (zoekindex, B21-9). Bij afwijzing vervalt alleen die bijzin.

Teller: technisch getoetst **27** · eigenaar geaccepteerd 26 · 0 volledig geverifieerd. Volgende ID: sp028.

## 9. Revisie B21-R1 (15-12-2026)

Opdracht eigenaar: twee herkenningscorrecties en een bronaanvulling uit de onafhankelijke B21-eindcontrole. Herstelpunt `4d01dc2179f16c051789cffb7cde8a3b74de4c0a` (lokaal = remote = PR-head, geen eerdere revisie op de tak).

| Veld (scherm) | B21 | B21-R1 | Bron |
|---|---|---|---|
| `fieldmarks` (Overzicht · Snel herkennen) | "… lange vleugels met 'vingers' en een lange, wig- of ruitvormige staart; zweeft …" | "… lange vleugels met 'vingers'; de lange staart oogt vaak wig- of ruitvormig, maar houding en kijkhoek bepalen hoe duidelijk die vorm te zien is. Beoordeel de staart daarom samen met de lange vleugels, de zware snavel en, als die te horen is, de diepe roep. Zweeft …". Formaatgrens ongewijzigd | VB Zwarte Kraai ("Bij de raaf is de staart wigvormig"), VB Raaf ("waaiervormige staart"), RSPB-gids ("diamond or wedge-shaped tail in flight"), BTO |
| `plumage.juv` (Herkenning · Juveniel) | "… de staart wordt in vlucht recht gehouden, waardoor de wigvorm minder opvalt." | "De staart is vaak korter en oogt vierkanter dan bij volwassen vogels; een aanvullend leeftijdskenmerk." Roze binnenkant bovensnavel bij open snavel ongewijzigd | Raptors: a field guide for surveys and monitoring (2014), Raven p. 1: onvolwassen vogels alleen in het geboortejaar te onderscheiden, o.a. door kortere, vierkantere staart (VK). BZH 415 Northern Raven: binnenkant bovensnavel juveniel roze, volwassen geheel donker |

Bronnotities:
- Raptors-veldgids noemt de mondbinnenkant van onvolwassen vogels "rood", BZH "roze". App blijft bij "roze" (eigenaarbesluit); verschil vastgelegd onder B21-6.
- BZH 415 noemt geen juveniele staartvorm; die bewering steunt alleen op de Raptors-veldgids (één uitgever, VK). Daarom "vaak" en "aanvullend".
- `guideReview` is niet aangepast (diff beperkt tot twee velden); de R1-bronnen staan in dit dossier. Opname in `guideReview.sources` is een apart besluit (B21-10).

Bronnen R1 (gelezen 15-12-2026): VB Raaf en VB Zwarte Kraai (live), raptormonitoring.org Raptors-2014-Raven.pdf p. 1 (live), blascozumeta.com 15720_Corvus_corax_E.pdf (live), RSPB "Corvids: how to identify the crow family" (live).

| Controle | Uitkomst |
|---|---|
| 597-vergelijking t.o.v. `4d01dc2` (`b21/r1/diff597.json`) | 597 = 597. Alleen sp027, velden `fieldmarks` en `plumage.juv`. Leefwijze, kennisprofielen, vergelijkingsdata, suggesties (0/597) en kaart gelijk. `guideReview` en maten gelijk |
| Schermen 320/390 (`b21/r1/voor`, `b21/r1/na`) | Overzicht: nieuwe staartzin zichtbaar. Herkenning · Juveniel: "korter en oogt vierkanter" zichtbaar. Leefwijze en Waar vóór = na; maten en roeptekst gelijk. 0 paginafouten; overloopmeting vóór = na (geen document- of paneeloverloop) |
| Vergelijkingen | Raaf ↔ Zwarte Kraai en Raaf ↔ Roek, beide richtingen, 320/390: vastgelegde gegevens gelijk, schermen 0 px verschil |
| Generatoren | `build_knowledge.py --check` OK; `build_life.py` geen wijziging |
| Node | 76/76 PASS |
| Browser | 14/14 PASS bij de eerste run, geen herhalingen |
| CI | zie PR-checks op de R1-eind-SHA |

Open punten na R1: B21-1 en B21-2 bijgewerkt (§8). B21-6 aangevuld (rood/roze). Nieuw: B21-10 (R1-bronnen nog niet in `guideReview.sources`). Overige ongewijzigd. Teller blijft 26/597 eigenaar geaccepteerd.

## 10. Eigenaarakkoord B21-R1 (16-12-2026)

| | |
|---|---|
| Besluit | Eigenaar accepteert B21-R1 sp027 Raaf als **cataloguscheckpoint** op `bfbe2abbeceba101f7bed65b947fa6eac05370b6` |
| Grondslag | Onafhankelijke eindcontrole geslaagd; GitHub 64/64 checks geslaagd op `bfbe2ab` |
| Gecontroleerd vóór vastleggen | Kop catalogustak = PR-head #490 = `bfbe2ab`; writerclaim Claude actief, alleen deze tak; werkboom schoon |
| Open | B21-1, B21-2 (maatbeslissing spanwijdte), B21-3, B21-4, B21-6, B21-7 en B21-8 (afzonderlijke vergelijkingsvoorstellen), B21-9, B21-10 (bronlijst op de soortkaart) en B01-8 blijven open |
| App | sp027 in de wachtrij voor de volgende geautoriseerde appintegratie (met sp023–sp026). Geen appintegratie in deze ronde |
| Teller | **27/597 eigenaar geaccepteerd** · 0 volledig geverifieerd · release HOLD |
| Datawijziging | geen |
