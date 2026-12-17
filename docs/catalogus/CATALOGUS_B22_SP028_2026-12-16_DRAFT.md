# Cataloguscontrole 597 · B22 · sp028 Notenkraker (*Nucifraga caryocatactes*)

| | |
|---|---|
| Opdracht | Eigenaar 16-12-2026: B21 afronden en B22 sp028 controleren. Te controleren: taxonomie, herkenning, leeftijd en geslacht, maten, NL-verspreiding en status, leefgebied, broeden, voedsel, gedrag, trek en geluid. Daarnaast: onderscheidende kenmerken tegenover verwante soorten, bestaande vergelijkingen in beide richtingen, zichtbaarheid van de geluidstekst en de kaart. Geen appintegratie of uitrol |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief |
| Basis | `deeec74ec1748b5926ca331d7700c717ae12a34f` (B21-afronding). Lokaal = remote = PR-head; werkboom schoon |
| Soortnaam | Register `volgende_id` sp028 = **Notenkraker** (*Nucifraga caryocatactes*) op de actuele kop; bevestigd |
| Omvang | Alleen sp028: `species.js` (record) en Leefwijze (`species_life.json` → `speciesLife.js`). Geen kennisprofiel (geen gidsfoto, KB-01). Ongewijzigd: vergelijkingsdata, suggesties, kaart, ontwerp, appwerking, schema, tests, generatoren, media en `APP_VERSION` |
| Status | **GEACCEPTEERD ALS CATALOGUSCHECKPOINT** op B22-R1 `8ef495f6a7c6f5891de67d6219548c27b5046fb0` (eigenaar 17-12-2026, §10). Onafhankelijke eindcontrole geslaagd, CI 64/64. 28/597 geaccepteerd |

## 1. Bronnen (gelezen 16-12-2026)

| Code | Bron en vindplaats | Reikwijdte | Leesstatus |
|---|---|---|---|
| VB_NOT | Vogelbescherming, soortpagina Notenkraker | Nederland | live |
| SOV_NOT | Sovon, stats.sovon.nl/stats/soort/15570 (incl. bericht 12-10-2026) | Nederland; broedbiologie uit Duitsland | live |
| SOVN_2008 | Boele & Van Winden 2008, "Notenkrakerinvasie laat op zich wachten", SOVON-Nieuws 21(4) | Nederland, 1900–2008 | live |
| IOC | IOC World Bird List, officiële tabel **English Name Updates** (worldbirdnames.org/new/updates/english-names/): "Change English name of *Nucifraga caryocatactes* from Spotted Nutcracker to Northern Nutcracker with the split of Southern Nutcracker *Nucifraga hemispila*", in de tabel v14.2; tabel v15.1 bevat geen nieuwe wijziging, dus naam in v15.1 = Northern Nutcracker | wereld | **live, primaire publicatie (R1)**; B22 verwees eerst naar de update diary (zoekindex) en noemde ten onrechte 14.1 |
| VV_1969 | Veenhuizen & Verver 1969, "Na morinelplevier en bijeneter nu ook de notenkraker: tenminste één paar broedende notenkrakers", *Het Vogeljaar* 17(3): 73–74 (natuurtijdschriften.nl/pub/542412) | Nederland, 1969 | live (R1) |
| BL | BirdLife Datazone, Northern Nutcracker en Southern Nutcracker | wereld | zoekindex |
| OIS_NOT | Oiseaux.net, Northern Nutcracker | Europa (FR) | samenvatting via ophaalhulpmiddel |
| BAR_MAAT | Barthel 2023, Ber. Vogelwarte Hiddensee 25: 53–67 (maten Saksen/Thüringen, *N. c. caryocatactes*) | Midden-Europa, in de hand | live |
| BAR_WIT | Barthel 2023, Vogelwarte 61: 15–23 (wit op vleugel en bovenstaartdekveren, leeftijd) | Midden-Europa, in de hand | live |
| VW_CH | Schweizerische Vogelwarte via waldwissen.net, "Der Tannenhäher" | Zwitserland | live |
| NABU | NABU, Tannenhäher (roep tegenover Eichelhäher) | Duitsland | zoekindex |
| BTO_NOT | BTO BirdFacts Nutcracker (gewicht 163,8 g, status VK, invasie 1968) | VK | live |
| GBIF | species/match: *Nucifraga caryocatactes* (Linnaeus, 1758), sleutel 2482613, ACCEPTED, EXACT | taxonomie | live |
| ANWB | — | — | **NOT TESTED** (B01-1) |

## 2. Claims per veld (oud → nieuw)

Legenda: **B** = bevestigd · **C** = gecorrigeerd · **O** = open.

| Veld (scherm) | Oud | Nieuw | Bron (populatie · leeftijd/periode) |
|---|---|---|---|
| `nameSci`, `family`, `nameNL` | *Nucifraga caryocatactes* · Kraaien · Notenkraker | **B** | GBIF; Sovon; VB |
| `nameEN` | Spotted Nutcracker | **Northern Nutcracker** | IOC World Bird List v15.1; wijziging bij de afsplitsing van Southern Nutcracker (*N. hemispila*) in de tabel English Name Updates (v14.2) (R1). Sovon en BirdLife gebruiken ook "Northern Nutcracker". *N. caryocatactes* blijft de soort die Nederland bereikt |
| `category`, `status`, `months`, `frequency`, `breeding`, `redList` | schaarsegast · "Schaarse gast · september–november" · sep–nov · zeldzaam · nee · geen | **B** (zie B22-3 voor het begin van de invasies) | VB en SOV: buiten invasies zeer zeldzaam; doortrek max. 1–100, winter max. 0–1; geen broedvogel; geen Rode Lijst-vermelding |
| `regions` | bos | **bos, stedelijk, duinen** | VB: tijdens invasies ook in tuinen en parken. SOVN_2008: trekkers vooral in de westelijke helft (duingebied) |
| `fieldmarks` (Snel herkennen) | "Donkerbruin met witte stippen, witte onderstuit." | Gaai-formaat; chocoladebruin met dichte witte druppels; kruin en vleugels egaal donkerbruin, op afstand bijna zwart; lange, krachtige, spitse zwarte snavel; witte onderstaartdekveren; zwarte staart met witte eindband, van onderen zwart-wit. In vlucht: langere vleugels en kortere staart dan een Gaai, rustiger vlucht. Kan op afstand aan een gespikkelde Spreeuw doen denken, maar is veel groter | VB (formaat Gaai, kruin en vleugels egaal, anaalstreek wit, staart van onderen zwart-wit, verwarring met Spreeuw); OIS (op afstand zwart; staart zwart met witte top; vlucht tegenover Gaai); VW_CH (brede witte eindband). Spreeuw in de app ca. 20–22 cm |
| `size.length` | 32–35 cm | **ca. 30–35 cm** | §1.1: VB 32–34 en OIS 32–34 → ca. 30–35 (smalle bronband; zie B20-1) |
| `size.wingspan` | 49–53 cm | **ongewijzigd** (O, B22-2) | Alleen VB geeft een bereik (49–53); OIS 55 is één waarde |
| `size.weight` | 120–170 g | **ca. 150–220 g** | §1.1: OIS 150–200, VW_CH 160–250 en BAR_MAAT 144–200 (gemeten, n=160) → 151–217 → ca. 150–220. BTO 163,8 g (één waarde) valt erbinnen. Oude ondergrens 120 g heeft geen bron |
| `plumage.adult_m` + badge | "Donkerbruin met talrijke witte stippen; witte onderstuit; witte staartpunt" | volledige beschrijving; snavel en poten zwart, iris warmbruin. Badge "Man en vrouw lijken op elkaar" (`similarSexes`). Ondersoorten diksnavel (*caryocatactes*) en dunsnavel (*macrorhynchos*): dunsnavel heeft een langere, slankere snavel (bijna koplengte) en gemiddeld een bredere witte staartband; in het veld moeilijk tot niet te onderscheiden | OIS (geen geslachtsverschil, kleuren); SOV_NOT en SOVN_2008 (ondersoorten, foto's aanbevolen); BAR_MAAT (snavelmaat alleen vaak onbetrouwbaar) |
| `plumage.juv` | "Minder scherpe stippen" | lijkt sterk op adult; rij witte, vaak ankervormige vlekjes op de grote dekveren kan een smal vleugelstreepje vormen; niet altijd aanwezig; wit aan vleugelranden ook bij adulten | OIS (lichte toppen grote dekveren, vleugelstreep); BAR_WIT (rij op grote dekveren als eerstejaarskenmerk, niet altijd aanwezig; overig wit leeftijdsonafhankelijk; vage omschrijvingen zoals 'bruiner' niet bruikbaar). "Minder scherpe stippen" heeft geen bron en vervalt |
| `plumage.jaarling` | leeg | tot de eerste volledige rui: hoekige, spitse staartpentoppen (adult breed afgerond), weinig of geen wit op de middelste staartpennen, rij op grote dekveren, bij twijfel middelste dekveren; **in de hand**; tweedejaars tussenvormen; aanvullend | BAR_MAAT (staartpentoppen, wit op T1: 46% geen, 43% 0,5–3 mm, n=62); BAR_WIT (grote en middelste dekveren) |
| `distribution` (Waar) | "Invasievogel; verschijnt bij misoogst dennenzaden in Scandinavië; sporadisch heel NL" | buiten invasiejaren zeer zeldzaam; invasies bij voedseltekort uit Scandinavië en Siberië; grootste 1968/69 (> 10.000 vogels), kleinere o.a. 1954, 1977, 1985, 1991; trekkers vooral west en duinen, ook tuinen en parken; soms lang op één plek; Sovon doortrek max. 1–100 (2007/08–2011/12), winter max. 0–1 (2012/13–2014/15); incidenteel gebroed (1969); dichtstbijzijnde broedgebieden Ardennen en Eifel. "Misoogst dennenzaden" vervalt (bronnen spreken van voedseltekort) | SOVN_2008, SOV_NOT, VB |
| Leefwijze `diet` | "Hazelnoten, pijnboompitten en insecten" | vooral zaden van naaldbomen en hazelnoten, ook eikels, beukennootjes, vruchten; tijdens invasies in NL ook wespen (nesten uitgegraven), hoornaars, wormen, kevers, rupsen, soms een muis of kikker | OIS, VW_CH, VB (hazelnoten), SOVN_2008 (NL 2008) |
| Leefwijze `behaviour` | "Weinig schuw in invasiejaren; verstopt noten als voorraad" | voorraden (vooral hazelnoten), terugvinden ook onder sneeuw; in de broedtijd stil en onopvallend; invasievogels vaak weinig schuw, soms weken op één plek | OIS, SOVN_2008 ("especially tame", Veenendaal 1995/96) |
| Leefwijze `migration` | "Schaarse gast in invasiejaren (aug–nov) uit Siberië" | meestal standvogel; invasies uit Scandinavië en Siberië; VB: vanaf eind juli–augustus, piek oktober–november; Sovon: meestal vanaf oktober, afnemend na begin november; dagtrekker; terugtrek nauwelijks gezien | VB, SOV_NOT (bronconflict in de tekst benoemd, B22-3) |
| Leefwijze `voice` | 'Rauw, langgerekt "kraaa"' | nasale, raspende triller "krrrèèèh", vaak herhaald, soms met kauwachtige geluiden; ruwer en schriller dan de Gaai; geen echte zang | VB, OIS (lang, raspend, herhaald; geen echte zang), NABU (rauer en schriller dan Eichelhäher) |
| Leefwijze broedvelden | geen (geen broedvogel) | **ongewijzigd** | broedbiologie (VB 3–4 eieren, 16–18 d; SOV/D 17–19 d, 22–28 d; VW_CH 18–21 d, 23–25 d; OIS 16–18 d, 23 d) vastgelegd in B22-4, niet in de app |
| `guideReview` | geen | 10 bronnen; notitie met §1.1; `dimensions` lengte, spanwijdte en gewicht; `similarSexes: true` | — |

## 3. Onderscheidende kenmerken

| Kenmerk | Notenkraker | Gaai (sp026) | Spreeuw (sp112), winterkleed | Betrouwbaarheid | Bronnen |
|---|---|---|---|---|---|
| Formaat | Gaai-formaat, ca. 30–35 cm | gelijk | veel kleiner, ca. 20–22 cm | sterk tegen Spreeuw | VB, app-maten |
| Lichaam | chocoladebruin, dicht wit gedruppeld; kruin egaal | beige- tot rozebruin, blauw vleugelveld, baardstreep | donker met metaalglans of lichte spikkels | doorslaggevend bij goed zicht | VB, OIS; Gaai en Spreeuw: huidige app-tekst (B20; sp112 niet getoetst) |
| Onderstaart en staart | witte onderstaartdekveren; zwarte staart met witte eindband | witte stuit, zwarte staart | korte staart | sterk, vooral in vlucht van onderen/achteren | VB, VW_CH, OIS; app-teksten sp026/sp112 |
| Snavel | lang, krachtig, spits | — | spits | ondersteunend | VB, OIS; app-tekst sp112 |
| Vlucht | langere vleugels, kortere staart, rustiger en minder schokkerig dan Gaai | — | — | ondersteunend | OIS |
| Roep | nasale, raspende triller | luide, hese schreeuw "schrèèk"; imiteert | kwetterende zang met imitaties | ondersteunend; bevestig met zicht | VB, NABU; app-teksten sp026/sp112 |
| Ondersoort | dunsnavel: langere, slankere snavel, bredere staartband | — | — | **in het veld moeilijk tot niet**; foto's helpen | SOV_NOT, SOVN_2008, BAR_MAAT |

**Grenzen.** Op afstand oogt de Notenkraker bijna zwart (OIS). Zonder zicht op onderstaart, staartband of druppels is hij dan lastig. Leeftijdskenmerken zijn alleen bij vogels in de hand beschreven (BAR_WIT, BAR_MAAT).

**Geluid.** Er is geen opname voor sp028 (geen GUIDE_AUDIO-vermelding). De nieuwe roeptekst is daarom **zichtbaar** onder Herkenning → Zang en roep (na-opname 320 en 390).

## 4. Bestaande vergelijkingen (beide richtingen, 320/390)

| Paar | Route | Weergave | Oordeel |
|---|---|---|---|
| sp028 → sp026 en sp028 → sp112 | "Vergelijk met… Kies een tweede soort" (sp028 heeft **geen suggesties**) → kiezer | Portret: losse gidsbeelden, 0 verschilrijen | ongewijzigd |
| sp026 → sp028 en sp112 → sp028 | eerste suggestie (Pestvogel, resp. Merel) → "Wijzig soort" → kiezer | idem | ongewijzigd |

- Vergelijkingsdata en suggesties zijn vóór en na gelijk. Geen enkele soort suggereert sp028.
- Schermen:
  - 6 van 8 zijn pixelgelijk.
  - sp028 → sp026 wijkt op 320 px af in een vlak van 5 × 2 px en op 390 px in de rolknoppenbalk. Inhoud en vastgelegde gegevens zijn gelijk en visueel identiek (opnamevariantie, zoals B19-R1 en B20-R1).
- Voorstel voor nieuwe blokken: `b22/VOORSTEL_VERGELIJKING_NOTENKRAKER.md` (niet gebouwd).

## 5. Kaart

Filters als B16–B21 (eBird-dataset, NL, 2020–2025, geen geo-issues). Peildata: jaarlaag 08-11-2026, maandlaag 03-12-2026. GBIF opnieuw bevraagd op 16-12-2026.

| Controle | Uitkomst |
|---|---|
| App | sp028 heeft geen jaarlaag (`DISTRIBUTION`) en geen maandlaag (`MONTH_MAPS`, `EXTRA_MONTH_MAPS`). Waar toont "Kaartgegevens zijn nog niet beschikbaar." (vóór = na) |
| Jaartotaal | GBIF 0 (taxonKey 2482613) en 0 (scientificName met hasCoordinate, zoals `build_distribution.py`). Onder de drempel (totaal ≥ 15 en ≥ 3 vakken met ≥ 5) |
| Maandtotalen | maandfacet leeg; 0 in alle maanden |
| Vakcontrole | niet van toepassing (geen vakken, 0 records) |
| Context buiten de filters | alle datasets NL 2020–2025: 1 record (2024). eBird NL alle jaren: 100 (o.a. 2018: 50, 2019: 28, 1968: 9). Sovon meldt op 12-10-2026 een opvallende najaarstrek; die valt buiten de kaartperiode (B22-6) |
| B01-8 | geen vakafwijking mogelijk |

Bewijs: `b22/kaartcontrole_gbif_maanden.json`. Kaartdata en -logica zijn ongewijzigd.

## 6. Schermbewijs (lokaal Chromium, 320 en 390)

Route en script als B21 (`b22/script/capture.py`). Vóór = `deeec74` (worktree), na = kandidaat.

| Scherm | Na (320 en 390) |
|---|---|
| Overzicht | nieuwe Snel herkennen; tegels Lengte ca. 30–35 cm · Spanwijdte 49–53 cm · Gewicht ca. 150–220 g |
| Herkenning | Volwassen (+ badge "Man en vrouw lijken op elkaar"), Juveniel nieuw, Jaarling nieuw; **Zang en roep: nieuwe roeptekst zichtbaar** (geen opname) |
| Leefwijze | voedsel, gedrag, trek nieuw |
| Waar | Leefgebied Bos · Stad en dorp · Duinen; nieuwe verspreidingstekst; kaart "nog niet beschikbaar" (gelijk) |
| Overloop / fouten | 0 paginafouten vóór en na; overloopmeting vóór = na (geen document- of paneeloverloop) |

## 7. Controles

| Controle | Uitkomst |
|---|---|
| 597-vergelijking t.o.v. `deeec74` (`b22/diff597.json`) | 597 = 597 |
| Soortrecords | alleen sp028: `nameEN`, `regions`, `fieldmarks`, `size`, `plumage.adult_m`, `plumage.juv`, `plumage.jaarling`, `distribution`, `guideReview` |
| Leefwijze | alleen sp028 |
| Gelijk gebleven | kennisprofielen, vergelijkingsdata, suggesties (0/597), kaart |
| Generatoren | `build_life.py`: alleen sp028. `build_knowledge.py --check`: 108 profielen, 530 bronnen, gelijk |
| Node `tests/*.mjs` | 76/76 PASS |
| Browser | 14/14 PASS bij de eerste run, geen herhalingen |
| Testartefacten | teruggezet of verwijderd |
| CI | zie PR-checks op de eind-SHA |

## 8. Open punten B22

| ID | Punt | Eerstvolgende controle |
|---|---|---|
| B22-1 | Engelse naam Northern Nutcracker. **Primaire IOC-publicatie rechtstreeks gecontroleerd (R1).** De officiële tabel English Name Updates plaatst de naamswijziging Spotted → Northern Nutcracker (bij de afsplitsing van Southern Nutcracker) onder **v14.2**; de naam Northern Nutcracker geldt ook in **v15.1** (tabel v15.1 zonder nieuwe wijziging). Vastgelegd bij eigenaarakkoord 17-12-2026 | — (vastgelegd) |
| B22-2 | Spanwijdte 49–53 cm behouden: alleen VB geeft een bereik (OIS 55, één waarde) | tweede primaire uitgever; maatnorm B20-1 |
| B22-3 | Begin van de invasies: VB "vanaf eind juli–augustus, piek oktober–november"; Sovon "Meestal echter beginnen invasies in oktober en lopen ze na begin november langzaam af" (1968/69 al juli, piek augustus). Trekzin sinds R1: "invasies beginnen meestal in oktober". `months` sep–nov en status ongewijzigd | eigenaarbesluit `months` (apart) |
| B22-4 | Broedgegevens wijken onderling af: broedduur VB 16–18, Sovon (D) 17–19, VW_CH 18–21, OIS 16–18 (tabel 18) dagen; nestjongen VB 23, Sovon 22–28, VW_CH 23–25 dagen. Geen broedvogel; niet in de app | — (vastgelegd) |
| B22-5 | Broedgeval 1969. **Oorspronkelijk nestverslag** (Veenhuizen & Verver 1969, *Het Vogeljaar* 17(3): 73–74): nest in de Staatsboswachterij **Ulvenhout**. Sovon-Nieuws 21(4) 2008 (Boele & Van Winden): "nestvondst Ulvenhout NB". De huidige Sovon-soortpagina noemt **Udenhout** ("waarvan dat bij Udenhout (NB) het best gedocumenteerd is"). Twee bronnen, waaronder het oorspronkelijke verslag, noemen Ulvenhout; de plaatsnaam blijft weg van de soortkaart (alleen "incidenteel gebroed (1969)") | Sovon melden (mogelijke verschrijving) |
| B22-6 | Kaart: 0 records binnen de filters 2020–2025, dus geen kaart; de najaarstrek van 2026 valt erbuiten | kaartherbouw met nieuwe periode (eigenaarbesluit) |
| B22-7 | Jaarlingkenmerken alleen bekend uit de hand (Midden-Europese vogels); veldbruikbaarheid onbekend | veldliteratuur |
| B22-8 | Geen vergelijkingsblok en geen suggestie met Gaai of Spreeuw | voorstel `b22/VOORSTEL_VERGELIJKING_NOTENKRAKER.md` |
| B22-9 | OIS alleen als samenvatting; IOC, BirdLife en NABU alleen via zoekindex; ANWB NOT TESTED | volledige lezing |

Teller: technisch getoetst **28** · eigenaar geaccepteerd 27 · 0 volledig geverifieerd. Volgende ID: sp029 Koolmees.

## 9. Revisie B22-R1 (16-12-2026)

Opdracht eigenaar: broncorrectie, trekzin en dossieraanvulling uit de onafhankelijke B22-eindcontrole. Herstelpunt `87474c4b7e4b8c43e527ff6ca17bb7e02da18ada` (lokaal = remote = PR-head; geen eerdere revisie op de tak).

| Veld | B22 | B22-R1 | Bron |
|---|---|---|---|
| `guideReview.sources` (IOC) | "IOC World Bird List — update diary (14.1: …)" → update-diary | "IOC World Bird List v15.1 — English Name Updates (Spotted → Northern Nutcracker bij afsplitsing Southern Nutcracker; tabel v14.2)" → worldbirdnames.org/new/updates/english-names/ | IOC English Name Updates (live) |
| `guideReview.note` | "Engelse naam volgens IOC 14.1 (afsplitsing Southern Nutcracker)." | "Engelse naam volgens IOC World Bird List v15.1; de wijziging van Spotted naar Northern Nutcracker bij de afsplitsing van Southern Nutcracker staat in de officiële tabel English Name Updates (versie 14.2)." | idem |
| Leefwijze `migration` | "… in de meeste jaren beginnen ze pas in oktober en nemen ze na begin november af (Sovon)" | "… invasies beginnen meestal in oktober en nemen na begin november af (Sovon)". Ongewijzigd: grote invasies vanaf eind juli–augustus merkbaar (VB) | SOV_NOT ("Meestal echter beginnen invasies in oktober en lopen ze na begin november langzaam af"), VB_NOT |

**Versie.** De eigenaar vroeg om IOC 15.1. De primaire tabel zet de naamswijziging onder **v14.2**, en de tabel v15.1 bevat geen Nutcracker-rij. Daarom noemt de bronvermelding v15.1 als geldende lijst en v14.2 als plaats van de wijziging (B22-1). Zo klopt de verwijzing met de publicatie.

**Zichtbaarheid IOC-verwijzing.** `guideReview.sources` en `guideReview.note` worden niet in de app getoond: alleen `similarSexes` en `dimensions` worden gebruikt (`detailSections.js`). Geen enkel scherm bevat "IOC", vóór noch na. De verwijzing staat in de data en in dit dossier.

Bronnen R1 (live gelezen 16-12-2026):
- IOC English Name Updates
- Veenhuizen & Verver 1969 (natuurtijdschriften.nl/pub/542412)
- Sovon-Nieuws 04-08 (pub.sovon.nl/static/publicaties/Sovon_Nieuws_04-08_.pdf)
- Sovon-soortpagina 15570
- VB Notenkraker

| Controle | Uitkomst |
|---|---|
| 597-vergelijking t.o.v. `87474c4` (`b22/r1/diff597.json`) | 597 = 597. Soortrecords: alleen sp028, veld `guideReview` (IOC-bron en notitie). Leefwijze: alleen sp028 (`migration`). Kennisprofielen, vergelijkingsdata, suggesties (0/597) en kaart gelijk |
| Schermen 320/390 (`b22/r1/voor`, `b22/r1/na`) | Leefwijze: gecorrigeerde trekzin zichtbaar. Overzicht, Herkenning en Waar: vóór = na. 0 paginafouten; overloopmeting vóór = na (geen document- of paneeloverloop) |
| Vergelijkingen | Notenkraker ↔ Gaai en Notenkraker ↔ Spreeuw, beide richtingen, 320/390: vastgelegde gegevens gelijk. Pixelgelijk: 5 van 8. sp028 → sp026 (320 en 390) en sp028 → sp112 (320): verschil alleen in de rolknoppenbalk, visueel identiek (opnamevariantie, zoals B22) |
| Generatoren | `build_life.py`: alleen sp028. `build_knowledge.py --check` OK |
| Node | 76/76 PASS |
| Browser | 14/14 PASS bij de eerste run, geen herhalingen |
| CI | zie PR-checks op de R1-eind-SHA |

Open punten na R1:
- B22-1 en B22-5 aangevuld; B22-3 blijft een apart besluit.
- Overige punten ongewijzigd.
- Teller blijft 27/597 eigenaar geaccepteerd.

## 10. Eigenaarakkoord B22-R1 (17-12-2026)

| | |
|---|---|
| Besluit | Eigenaar accepteert B22-R1 sp028 Notenkraker als **cataloguscheckpoint** op `8ef495f6a7c6f5891de67d6219548c27b5046fb0` |
| Grondslag | Onafhankelijke eindcontrole geslaagd; GitHub 64/64 checks geslaagd op `8ef495f` |
| Gecontroleerd vóór vastleggen | Kop catalogustak = PR-head #490 = `8ef495f`; writerclaim Claude actief, alleen deze tak; werkboom schoon |
| B22-1 | De officiële IOC-tabel plaatst de naamswijziging onder v14.2; Northern Nutcracker geldt ook in v15.1 (vastgelegd, §8) |
| Open (gedocumenteerd) | B22-3 maandinstelling sep–nov; B22-6 kaartbeperking (0 records binnen de filters 2020–2025); B22-5 Ulvenhout (nestverslag 1969, Sovon-Nieuws 2008) tegen Udenhout (Sovon-soortpagina); verder B22-2, B22-4, B22-7, B22-8 en B22-9 |
| App | sp028 in de wachtrij voor de volgende geautoriseerde appintegratie (met sp023–sp027). Geen appintegratie in deze ronde |
| Teller | **28/597 eigenaar geaccepteerd** · 0 volledig geverifieerd · release HOLD |
| Datawijziging | geen |
