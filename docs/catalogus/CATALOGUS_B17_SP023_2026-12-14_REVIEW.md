# Cataloguscontrole 597 · B17 · sp023 Bonte Kraai (*Corvus cornix*) · reviewpakket

| | |
|---|---|
| Opdracht | Eigenaar 14-12-2026: B17-reviewpakket. Geen data-, code- of appwijziging, geen build, deploy of alias |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude · basis `704a9c3c5afe25eec0531a92b1dd44799d2602b9` |
| Werkelijke vaste basis (teruggelezen 14-12-2026, Vercel) | 1.27.225 · `33b51951f96ca92c6d7d293b2bb9c0bdd3339da9` · `dpl_BDfQ8Aju8Nh3QvWtdypampNip6ej` (READY), sp001–sp022. T5/T6 PASS volgens #511 en #512 (comments 7704142312, 7704224908, 7704229267) |
| sp023 in de app | soortrecord en Leefwijze op 1.27.225 **gelijk** aan de catalogustak. Geen kennisprofiel, geen vergelijkingsblok, geen suggesties ("Vergelijk met…") |
| Status | **GEACCEPTEERD ALS CATALOGUSCHECKPOINT** op B17-R2 `80bdcbb1c47585efde5ea413ee609702919a6aa8` (eigenaar 14-12-2026, §9). Onafhankelijke eindcontrole geslaagd, CI 64/64. 23/597 geaccepteerd |

## 0. Werkwijzebronnen

| Bron | Uitkomst |
|---|---|
| Aviandra-werkwijze v1.7 §7.1 | **NOT FOUND** in Claude-project App Creator, Drive (zoekopdracht "Opleverwerkwijze", "Werkwijze", "Aviandra") en repotakken. Gevolgd: de vastgelegde catalogusroute uit B01–B16 en de eigenaaropdracht van 14-12 |
| Bronindex v1.20 | **NOT FOUND** (zelfde vindplaatsen) |
| Innovatieregister v1.14 §6.3 | **NOT FOUND** (zelfde vindplaatsen) |
| Catalogus-checkpoint | #490 `8212f77` (B16-R1), acceptatie `704a9c3`; 22/597 geaccepteerd. Gelezen |

Eerstvolgende actie: eigenaar of ChatGPT zet de drie documenten in dit project of in de repo, of geeft hun vindplaats.

## 1. Huidige waarden (app 1.27.225 = catalogustak)

| Veld | Waarde |
|---|---|
| `nameSci` · `category` | *Corvus cornix* · wintergast |
| `regions` | agrarisch, kust, polder |
| `fieldmarks` | "Grijs lichaam, zwarte kop/vleugels/staart." |
| `size` | lengte 45–47 cm · spanwijdte 93–104 cm · gewicht 370–600 g. Geen `guideReview`, dus alle drie zichtbaar. Geen herleidbare bron |
| `plumage` | Volwassen (gedeeld, `adult_f` leeg): "Zwarte kop, keel, vleugels en staart; grijs lichaam en buik". Juveniel: "Matter; minder contrasterend grijs". Jaarling leeg |
| `distribution` · `status` · `months` | "Overwinteraar en doortrekker; broedt nauwelijks; meer in het noorden en oosten" · "Wintergast · oktober–april" · okt-apr |
| `frequency` · `breeding` | zeldzaam · incidenteel (statusroute `vogellijst-nederland.json`: Wintergast, okt-apr, Zeldzaam, Incidenteel) |
| Leefwijze | broedperiode apr–jun · "Takkennest in een boom" · eieren 4–6 · broedduur 18–20 dagen · nestjongen 28–35 dagen · 1 broedsel · "Alleseter: aas, afval, schelpdieren en eieren" · "Langs de kust; vormt soms gemengde paren met de Zwarte Kraai" · "Wintergast uit Scandinavië en Oost-Europa (okt–mrt); zeer zelden broedvogel" · "Rauw \"kraa\", als de Zwarte Kraai" |
| Kaart | GBIF 2482515, 6 vakken (jaarlaag). Niet onderzocht: B01-8 valt buiten deze ronde |

## 2. Bronnen (gelezen 14-12-2026)

| Code (voorstel) | Bron en vindplaats | Reikwijdte | Leesstatus |
|---|---|---|---|
| VB_BKR | Vogelbescherming, soortpagina Bonte Kraai · vogelbescherming.nl/…/vogel/bonte-kraai | Nederland | opgeslagen kopie 13-12-2026 22:07 UTC |
| SOV_BKR | Sovon, stats.sovon.nl/stats/soort/15673 | Nederland | live 14-12-2026; geen versiedatum op de pagina |
| VANMANEN_2017 | Van Manen 2017, *Limosa* 90: 145–154, "Verdwijning van de Bonte Kraai van het West-Europese wintertoneel" (pdf stats.sovon.nl) | NL en West-Europa, historisch | gelezen |
| BTO_BKR | BTO BirdFacts Hooded Crow · bto.org/understanding-birds/birdfacts/hooded-crow | VK | opgeslagen kopie 14-12-2026 11:58 UTC |
| BTO_KRAAIEN_ID | BTO Bird Table 111 (bestaand, sp022) | VK | bestaand |
| RSPB_BKR | RSPB Hooded Crow (zoekfragment) | VK | **PARTIALLY TESTED**: alleen het fragment over hybriden gelezen |
| DUQUET_2012 | Duquet 2012, "La Corneille mantelée *Corvus cornix*: pure ou hybride ?", *Ornithos* 19-1: 57–67 (pdf via faune-savoie) | Europa; hybridetypen volgens Saino & Villa 1992 | gelezen |
| GIAMMARINO_2012 | Giammarino, Quatto & Soglia 2012, *Ringing & Migration* 27: 38–42 (pdf iris.unito.it) | NW-Italië, 159 vogels, DNA/gonaden | opgeslagen kopie |
| OIS_BKR | Oiseaux.net Hooded Crow (zoekfragment) | Europa | **PARTIALLY TESTED**: alleen het biometrieblok |
| NATURALIS_BKR | Naturalis Birds of Europe, *Corvus cornix* (zoekfragment) | Europa | **PARTIALLY TESTED**: alleen "46 cm" |
| GBIF | api.gbif.org/v1/species/2482515: *Corvus cornix* Linnaeus, 1758, ACCEPTED | taxonomie | live |
| LPO mantelée | lpo.fr-soortfiche | Frankrijk | **NOT TESTED**: opvragen wachtte op toestemming en is niet herhaald |
| Blasco-Zumeta *C. cornix* | geen soortfiche gevonden | — | **NOT FOUND** |
| ANWB | — | — | **NOT TESTED** (B01-1) |

## 3. Claims per veld

Legenda conclusie: **B** = bevestigd · **C** = corrigeren (voorstel) · **O** = open.

| # | Veld | Bronpassage of vindplaats (peildatum, populatie/kleed) | Huidige waarde | Conclusie en voorstel |
|---|---|---|---|---|
| 1 | Taxonomie `nameSci` | GBIF: *Corvus cornix* ACCEPTED. BTO: BOU behandelt Bonte en Zwarte Kraai sinds 2002 als aparte soorten; BirdLife erkent die splitsing niet. Vogelbescherming en Sovon tonen *Corvus corone cornix* (VB: "tot voor kort samen met de zwarte kraai als één soort beschouwd"). Vogellijst-bron: CSNA-lijst 1-2-2025 | *Corvus cornix* | **B**. *Corvus cornix* behouden (CSNA, GBIF, BOU). Voorstel voor het kennisprofiel: "tot 2002 als ondersoort van de Zwarte Kraai beschouwd; BirdLife houdt die indeling nog aan" |
| 2 | Huidige NL-status `status`/`category` | SOV_BKR: broedpopulatie 2–4 paren (2025); geschat wintermaximum 50–80 (2012/13–2014/15); doortrek 1–100 (2007/08–2011/12); "Momenteel zijn er geen vaste overwinteringsplekken meer in Nederland." VB_BKR: wintergast in zeer kleine aantallen, sterk afnemend, vooral in de noordelijke provincies, meestal losse vogels | Wintergast · oktober–april | **B** voor wintergast. Statuslabel blijft. Aantallen komen in het kennisprofiel (#6) |
| 3 | `months` (okt–apr) en trektijd | VB_BKR: Scandinavische vogels komen "in de late herfst en winter". Historisch Delta 1973–82 (Meininger & Slob 1983, alleen zoekfragment): eerste vogels in oktober, bij uitzondering september. Leefwijze zegt zelf "okt–mrt". Geen actuele NL-bron met vertrekmaand gelezen | okt-apr (record) tegen okt–mrt (Leefwijze) | **O** (B17-1). Intern conflict; geen actuele bron voor april of maart. Eerstvolgende controle: Sovon-fenologie of waarneming.nl-maandverdeling (geaggregeerd) |
| 4 | `frequency`, `breeding` | SOV_BKR 2–4 broedparen (2025); winter 50–80. Statusroute: Zeldzaam, Incidenteel | zeldzaam · incidenteel | **B**. Binnen de bestaande klassen; geen nieuwe klasse |
| 5 | `distribution` | Bronnen:<br>- VB_BKR: vooral noordelijke provincies, meestal losse vogels; hybriden op Vlieland;<br>- SOV_BKR: incidentele broedgevallen, "meestal op de Waddeneilanden";<br>- "oosten" staat in geen enkele gelezen bron | "…meer in het noorden en oosten" | **C**. Voorstel: "Zeer schaarse wintergast en doortrekker, vooral in de noordelijke provincies, meestal losse vogels. Incidenteel broedgevallen, meestal op de Waddeneilanden, vaak met hybride kenmerken." "oosten" vervalt |
| 6 | Historische status (alleen kennisprofiel, gescheiden van #2) | Bronnen:<br>- SOV_BKR: vroeger "tienduizenden vogels"; "al vanaf 1940 werd echter gesproken over afname";<br>- VANMANEN_2017: PTT sinds 1978 afname ~13%/jr; Bloemendaal sinds 1953 ~13%/jr; Dwingelderveld eind jaren 70 ca. 11.000 op slaapplaatsen; Flevoland "laatste bolwerk"; oorzaak volgens de auteur vooral overwintering in Scandinavië dankzij voedselafval, opwarming "geen bijster aannemelijke oorzaak" | ontbreekt | **C**. Toevoegen aan het kennisprofiel, `status` kind "historie": eens talrijke wintergast (tienduizenden), afname sinds ca. 1940, sterke daling sinds de jaren 70 |
| 7 | Trend | SOV_BKR niet-broedvogels: vanaf 1980 "significante afname, >5% per jaar (--, minimaal halvering in 15 jaar)"; laatste 12 jaar "geen trend aantoonbaar (~)". Broedtrend: geen | ontbreekt | **C**. Beide uitspraken met periode in het kennisprofiel |
| 8 | Verspreiding elders (alleen kennisprofiel) | Bronnen:<br>- VB_BKR: Ierland, Schotland, Scandinavië, grote delen van Midden-, Zuid- en Oost-Europa; geen broedvogel in West-Europa;<br>- BTO_BKR: vervangt de Zwarte Kraai in Ierland en het grootste deel van Noord- en West-Schotland;<br>- hybridezone volgens VB ca. 150 km breed | ontbreekt | **C**. Toevoegen, apart van de NL-status |
| 9 | `regions` | Bronnen:<br>- VB_BKR: vooral platteland, akkers, langs wegen en spoordijken, andere open plekken; voedsel ook "aangespoelde zeedieren";<br>- VANMANEN_2017 (historisch NL): vooral open agrarisch land, daarna open natuur, weinig in bos en bebouwing;<br>- SOV_BKR: broedgevallen meestal op de Waddeneilanden | agrarisch, kust, polder | **B**. Filters behouden; kust wordt indirect gesteund (Waddeneilanden, aangespoelde zeedieren) |
| 10 | `fieldmarks` | Bronnen:<br>- VB_BKR: "lichtgrijze rug, mantel en buik contrasteren met zwarte kop, vleugels en staart";<br>- DUQUET_2012 (adult): grijs zijn onderste nek, rug, schouders, stuit, hals- en borstzijden, flanken, rest onderzijde, ondervleugeldekveren én onderstaartdekveren; zwart zijn kop, keel, bovenborst, vleugels en staart; zwarte "flammèches" van de keel op de grijze borst;<br>- BTO_KRAAIEN_ID: "same size and build as Carrion Crows", lichte "cowl" over onderzijde en rug | "Grijs lichaam, zwarte kop/vleugels/staart." | **C**. Voorstel: "Grijze rug, mantel en onderzijde tegen zwarte kop, keel en bovenborst, vleugels en staart. Zelfde formaat en bouw als de Zwarte Kraai." |
| 11 | `plumage.adult_m` (gedeelde kaart Volwassen) | DUQUET_2012 als #10; slijtage: grijs wordt bruinig, zwart van vleugels en staart wordt bruin. Geslacht: GIAMMARINO_2012 (NW-Italië, n=124 met vleugelmaat, DNA/gonaden): man gemiddeld 317 mm (290–340,5), vrouw 302 mm (267–320); overlap groot; vleugellengte alleen niet betrouwbaar | "Zwarte kop, keel, vleugels en staart; grijs lichaam en buik" | **C**. Voorstel: "Zwarte kop, keel en bovenborst, vleugels en staart; rug, mantel, onderzijde en onderstaartdekveren grijs, zonder zwarte vlekken op onderstaart en dijen. Versleten kleed: grijs bruiniger, vleugels en staart bruinzwart. Mannetje en vrouwtje hebben hetzelfde kleed; vleugellengte alleen geeft geen betrouwbare geslachtsbepaling." `adult_f` blijft leeg |
| 12 | `plumage.juv` | DUQUET_2012: grijs van de bovendelen duidelijk bruin getint, minder egaal, soms vaag licht gevlekt; keelstrepen minder duidelijk. Tweede bron ontbreekt | "Matter; minder contrasterend grijs" | **C** met voorbehoud (één bron): "Grijs van rug en mantel bruiner en minder egaal; zwarte keelstrepen minder duidelijk." Eerstvolgende controle: tweede bron (LPO, BTO-ID of Svensson) |
| 13 | `plumage.jaarling` | Geen ageing-fiche voor *C. cornix* gevonden. Een analogie met *C. corone* (B16) is niet bewezen | leeg | **O** (B17-2). Leeg laten |
| 14 | `size.length` | VB_BKR 44–51 cm; NATURALIS 46 cm (één waarde); OIS 54 cm (één waarde, afwijkend) | 45–47 cm (geen bron) | **O/C** (B17-3). §1.1 vraagt twee uitgevers met een bereik: nu alleen VB. Voorlopige weergave vanuit VB is "ca. 45–50 cm"; besluit volgt na een tweede bron (LPO) |
| 15 | `size.wingspan` | VB_BKR 84–100 cm; OIS 84–100 cm (fragment) | 93–104 cm (geen bron; dit is het LPO-bereik voor de Zwarte Kraai) | **C**. Voorstel volgens §1.1: gemiddelde 84–100, stap 5 cm → **ca. 85–100 cm**. OIS is alleen als fragment gelezen: volledig lezen vóór acceptatie |
| 16 | `size.weight` | BTO_BKR: "505g" in Key Stats, zonder bereik, percentiel of n (biometrie volgens Cramp & Perrins 1994). OIS: 450–600 g (fragment). VB en Sovon: geen gewicht | 370–600 g (geen bron) | **O** (B17-4). Geen twee bereiken. Voorstel: zichtbaar gewicht laten vervallen via `guideReview.dimensions` = lengte en spanwijdte, net als bij sp016/sp017/sp019/sp020. Alternatief: 370–600 laten staan als bronloos. Standaard en precedent bestaan, dus geen eigenaarkeuze nodig |
| 17 | Leefwijze `period` | VB_BKR: broedt begin april tot juni. SOV_BKR: eileg april of begin mei | apr–jun | **B** |
| 18 | Leefwijze `nest` | VB_BKR: meestal hoog in een boom, vooral door het vrouwtje gebouwd | "Takkennest in een boom" | **C** (klein): "Nest meestal hoog in een boom, vooral door het vrouwtje gebouwd" |
| 19 | Leefwijze `eggs` | VB_BKR: meestal 4–6, soms 7. SOV_BKR: meestal 3–6. BTO_BKR: 3–6 (2–7) | 4–6 | **C**. Voorstel uit de NL-bronnen: **"Meestal 4–6 (3–7)"**; Sovon 3–6 en BTO in `discrepancies` |
| 20 | Leefwijze `incubation` | VB_BKR 17–20 dagen; SOV_BKR 17–22; BTO 18–19 | 18–20 dagen | **C**: "17–20 dagen" (VB, NL); Sovon en BTO in `discrepancies` |
| 21 | Leefwijze `fledging` | VB_BKR: uitvliegen na 3–5 weken; BTO 28–30 dagen | 28–35 dagen | **C**: "3–5 weken" (VB); BTO in `discrepancies` |
| 22 | Leefwijze `diet` | VB_BKR: alleseter en opportunist; insecten, aas, kleine zoogdieren, slakken, aangespoelde zeedieren, menselijk afval | "Alleseter: aas, afval, schelpdieren en eieren" | **C**: "Alleseter en opportunist: insecten, aas, kleine zoogdieren, slakken, aangespoelde zeedieren en afval." "Eieren" en "schelpdieren" zijn niet gelezen; vervallen tot een bron ze steunt |
| 23 | Leefwijze `behaviour` | Bronnen:<br>- VB_BKR: territoriaal; beide ouders voeren; families meestal laat in de zomer uit elkaar; sterke vlieger en dagtrekker;<br>- SOV_BKR-telrichtlijn: "Nederlandse broedvogels vertonen vaak hybride kenmerken" | "Langs de kust; vormt soms gemengde paren met de Zwarte Kraai" | **C**: "Territoriaal broedpaar; beide ouders voeren de jongen, families gaan laat in de zomer uiteen. In Nederland tonen broedvogels vaak hybride kenmerken (gemengde paren met de Zwarte Kraai)." "Langs de kust" vervalt hier (zie #9) |
| 24 | Leefwijze `migration` | VB_BKR: dagtrekker, vooral in het noorden van het areaal; Scandinavische vogels komen in late herfst en winter; zuidelijker populaties vaker standvogel | "Wintergast uit Scandinavië en Oost-Europa (okt–mrt); zeer zelden broedvogel" | **C** gedeeltelijk: "Wintergast vooral uit Scandinavië; komt in de late herfst en winter. Zeer zelden broedvogel." "Oost-Europa" en "okt–mrt" vervallen tot B17-1 is opgelost |
| 25 | Leefwijze `voice` | VB_BKR: "Gelijk aan zwarte kraai", typisch "kraaah, kraaah" | "Rauw \"kraa\", als de Zwarte Kraai" | **B** (formulering kan naar VB) |
| 26 | Kennisprofiel | ontbreekt | — | **C**. Nieuw profiel in het bestaande schema:<br>- `summary`;<br>- `keyMarks`: grijze rug en onderzijde tegen zwarte kop/bef, vleugels en staart;<br>- `critical` vs sp022 (#27);<br>- `similar` sp022;<br>- `detail`: geslacht, leeftijd, kleed/slijtage, hybriden;<br>- `status`: huidig, historisch, trend;<br>- `habitat`, `life`, `discrepancies`;<br>- bronnen als §2.<br>Geen gevolgen voor F3-velden van andere soorten |

## 4. Bonte Kraai ↔ Zwarte Kraai (beide richtingen) en hybriden

| Richting | Kenmerk | Bron | Betrouwbaarheid |
|---|---|---|---|
| Bonte → Zwarte | Zuivere Bonte Kraai: grijze rug, mantel, onderzijde, onderstaartdekveren en dijen; zwart alleen op kop/bef, vleugels en staart. Zwarte Kraai is geheel zwart, ook in vlucht | VB_BKR, DUQUET_2012, BTO_KRAAIEN_ID | doorslaggevend bij goed zicht (twee uitgevers) |
| Zwarte → Bonte | Een geheel zwarte kraai zonder grijs is geen Bonte Kraai. Grijze vlekken, vooral aan de halszijden, wijzen op een hybride (type 3), niet op een zuivere Zwarte Kraai | DUQUET_2012 (Saino & Villa 1992) | ondersteunend (één bron) |
| Bouw en roep | gelijk; geen onderscheid | BTO_KRAAIEN_ID ("same size and build"), VB_BKR (roep gelijk) | — |
| **Identificatiegrens hybriden** | Hybriden variëren van bijna Bonte tot bijna Zwarte Kraai:<br>- **Type 2** (duidelijk gemengd, vaak zwarte onderstaart en dijen) en **type 3** (bijna zwart met wat grijs) zijn herkenbaar;<br>- **type 1** (bijna Bonte, met wat zwart, vooral op de onderstaartdekveren, daarna schouders, dijen en mantel) kan voor een zuivere Bonte Kraai doorgaan.<br><br>Pas een vogel waarvan **onderstaartdekveren en dijen geheel grijs** zijn gezien, als "Bonte Kraai". In vlucht hebben zuivere vogels grijze kleine en middelste ondervleugeldekveren; bij hybriden zijn die sterk zwart gemarkeerd. Zonder dit zicht: "Bonte Kraai (hybride niet uitgesloten)". BTO: hybriden lijken op een "dark, less contrasting Hooded Crow". RSPB: "mixed grey and black body plumage" | DUQUET_2012; BTO_BKR; RSPB_BKR (fragment); SOV_BKR-telrichtlijn | criterium onderstaart/dijen: één detailbron (Duquet, op Saino & Villa). Bestaan en algemeen beeld: drie uitgevers. **O** (B17-5): tweede detailbron voor de onderstaart/dijen-regel |
| Nederland | NL-broedvogels vertonen vaak hybride kenmerken (Sovon); hybriden op Vlieland (VB) | SOV_BKR, VB_BKR | bevestigd (twee NL-bronnen) |

**Gevolgen voor vergelijking:**
- Geen nieuw vergelijkingsblok in deze ronde.
- Voorstellen:
  - (a) `similar` sp022 in het nieuwe sp023-profiel;
  - (b) `critical` "Onderstaart en dijen" vs sp022, met de hybridegrens als `exceptions`;
  - (c) B16-4 blijft open: sp023 als suggestie bij sp022 zou de suggestievolgorde van sp022 veranderen (Roek, Kauw, Raaf). Alleen na een eigenaarbesluit, met voor/na-controle op 320/390 in beide richtingen.
- **sp022 niet gewijzigd of heropend.** Conflict met sp022: geen gevonden. Het sp022-profiel noemt de Bonte Kraai niet. Dat is een lacune, geen tegenstrijdigheid (B16-4).

## 5. Open punten B17

| ID | Punt | Eerstvolgende controle |
|---|---|---|
| B17-1 | Maanden okt–apr (record) tegen okt–mrt (Leefwijze); geen actuele vertrekmaand gelezen | Sovon-fenologie / geaggregeerde maandverdeling |
| B17-2 | Jaarling: geen ageing-bron voor *C. cornix* | ringersbron (Svensson, Demongin) |
| B17-3 | Lengte: één uitgever met bereik (VB 44–51) | LPO-fiche lezen |
| B17-4 | Gewicht: geen twee bereiken. Voorstel: verbergen via `guideReview` | — |
| B17-5 | Hybridegrens onderstaart/dijen: één detailbron | tweede veld-ID-bron (bv. Dutch Birding, BirdGuides) |
| B17-6 | Juveniel: één bron (Duquet) | tweede bron |
| B17-7 | LPO NOT TESTED; ANWB NOT TESTED; RSPB, OIS en Naturalis alleen als fragment; werkwijze v1.7, bronindex v1.20 en Innovatieregister v1.14 NOT FOUND | zie §0 en §2 |
| B16-4 | sp023 als suggestie of `similar` bij sp022 | eigenaarbesluit, daarna schermcontrole |

## 6. Bewijslagen

- **Bronbewijs:** §2–§4. Live gelezen: Sovon, GBIF, Van Manen 2017 en Duquet 2012. Opgeslagen kopieën: Vogelbescherming (13-12), BTO (14-12) en Giammarino 2012. Fragmenten: RSPB, OIS en Naturalis.
- **Lokaal datavergelijk:** sp023-record en -Leefwijze op 1.27.225 `33b5195` zijn byte-gelijk aan de catalogustak. Geen kennisprofiel; 0 vergelijkingsblokken.
- **Schermcontrole:** **NOT TESTED** in deze ronde. Geen app- of toesteltest uitgevoerd of geclaimd.

## 7. B17-R1 · gerichte correcties (14-12-2026)

Basis `16a24dd4da22cec2b7865575cfccbea943b32437`: lokaal = remote = PR-head, werkboom schoon, writerclaim Claude. Alleen sp023 in soortrecord en Leefwijze. Vaste app (1.27.225) en `APP_VERSION` ongewijzigd.

### 7.1 Kennisprofiel: niet toegestaan

KB-01 (eigenaarsbesluit 10-11-2026, `tests/test_kennisbaseline.mjs`): een profiel mag alleen bij een soort met gidsfoto. sp023 heeft geen gidsfoto (geen `GUIDE_PHOTOS`, `GUIDE_HEROES`, `GUIDE_PLUMAGE` of `GUIDE_POSES`). Daarom komt er geen profiel.

Verdeling van de geverifieerde tekst:

| Tekst | Plaats |
|---|---|
| Kenmerken, kleed, hybridegrens, slijtage, geslacht | `fieldmarks`, `plumage.adult_m`, `plumage.juv` |
| Huidige NL-status, aantallen met periode, broedgevallen, hybride paren | `distribution` (Waar) |
| Broedbiologie, nest, dieet, gedrag, trek, roep | Leefwijze |
| Bronnen, maatregel, verborgen gewicht | `guideReview` (bestaand veld, zelfde vorm als sp016–sp020) |
| **Alleen in het dossier:** historische overwintering (§3 #6), trend niet-broedvogels (§3 #7), taxonomische notitie (§3 #1), verspreiding elders (§3 #8), Knief e.a. 2019 (genetica), bronverschillen | dit dossier; pas zichtbaar na een gidsfoto en een kennisprofiel |

### 7.2 Oud → nieuw

| Veld (scherm) | Oud | Nieuw | Bron (regio · leeftijd/kleed · voorbehoud) |
|---|---|---|---|
| `nameSci` | *Corvus cornix* | **ongewijzigd** | Sovon voert *C. cornix* (Bonte Kraai op stats.sovon.nl 15673); Vogelbescherming *C. corone cornix*. De algemene splitsingsclaim (§3 #1) vervalt |
| `fieldmarks` (Overzicht · Snel herkennen) | "Grijs lichaam, zwarte kop/vleugels/staart." | "Grijze mantel, rug en onderzijde tegenover zwarte kop, keel, bovenborst, vleugels en staart. Zelfde formaat en bouw als de Zwarte Kraai, die typisch geheel zwart is. Kleurverschillen zijn het best te zien bij goed licht; de roep is gelijk en helpt niet bij het onderscheid." | VB (NL; "lichtgrijze rug, mantel en buik contrasteren met zwarte kop, vleugels en staart"); Duquet 2012 (Europa; adult); BTO Bird Table 111 (VK; "same size and build"); Oiseaux.net (zelfde silhouet; contrast slecht te zien bij slecht licht); VB (roep gelijk) |
| `size.length` | 45–47 cm | **ca. 45–50 cm** | §1.1: VB 44–51 cm (NL) en Irish Aviation Authority, *Bird & Wildlife Strike Management at Aerodromes*, Issue 1, maart 2021, §4.6 p. 16: "Length 44-51cm, wingspan 84-100cm" (Ierland). Gemiddelde 44–51, stap 5. **Apart:** Oiseaux.net "Taille 48 à 54 cm", niet gebruikt |
| `size.wingspan` | 93–104 cm | **ca. 85–100 cm** | VB 84–100 en IAA 84–100 cm; Oiseaux.net ook 84–100 |
| `size.weight` | 370–600 g, zichtbaar | 370–600 g **verborgen** via `guideReview.dimensions = ['length','wingspan']` | geen herleidbare bron. Oiseaux.net "Poids 450 à 426.5 g" is incoherent en niet gebruikt; BTO Key Stats noemt alleen "505g" (zonder bereik). Geen nieuw bereik |
| `plumage.adult_m` (Herkenning · Volwassen) | "Zwarte kop, keel, vleugels en staart; grijs lichaam en buik" | Wat er nu staat:<br>- zwart kop/keel/bovenborst/vleugels/staart; grijze mantel, rug en onderzijde;<br>- bij twijfel en goed zicht: onderstaartdekveren, dijbevedering en in vlucht de kleine en middelste ondervleugeldekveren grijs bij een typische Bonte Kraai;<br>- zwarte vlekken daar kunnen op een hybride wijzen; een typisch bont kleed bewijst geen genetische zuiverheid;<br>- bij onvoldoende zicht: "Bonte Kraai, hybride niet uitgesloten";<br>- slijtage maakt het grijs bruiniger;<br>- geslachten gelijk; vleugellengte alleen niet betrouwbaar | Duquet 2012 (Europa; adult; hybridetypen volgens Saino & Villa 1992); Knief e.a. 2019 (Europese hybridezones; 14 van 49 vogels met het lichte genotype toch intermediair; genoomwijde genenstroom reikt verder dan de zichtbare zone); Giammarino e.a. 2012 (NW-Italië, 159 vogels, DNA/gonaden; kleed niet verschillend per geslacht; vleugel man 317 mm (290–340,5), vrouw 302 mm (267–320), alle leeftijden samen; leeftijd vereist vóór gebruik van maten) |
| Badge Volwassen | geen | "Man en vrouw lijken op elkaar" (`guideReview.similarSexes`) | Giammarino 2012: "sexually monomorphic in plumage" |
| `plumage.juv` | "Matter; minder contrasterend grijs" | "Grijs van de bovendelen bruiner en minder egaal dan bij volwassen vogels; de zwarte keelstreepjes zijn minder duidelijk. Let op: ook volwassen veren worden door slijtage bruiniger." | Duquet 2012 (juveniel; één detailbron, B17-6) |
| `plumage.jaarling` | leeg | **leeg** | geen toepasbare soortbron (B17-2) |
| `distribution` (Waar) | "…meer in het noorden en oosten" | Wat er nu staat:<br>- zeer schaarse wintergast en incidentele broedvogel;<br>- overwinteraars vooral in de noordelijke provincies, doorgaans losse vogels; geschat wintermaximum 50–80 (2012/13–2014/15);<br>- broedgevallen vooral op de Waddeneilanden (2–4 paren in 2025), volgens Sovon vaak gemengde paren met de Zwarte Kraai of vogels met hybride kenmerken.<br>"oosten" vervalt | Sovon 15673 (NL; live 14-12-2026, geen versiedatum): "2-4 (2025)", "50-80 (2012/13-2014/15)", broedgevallen "meestal op de Waddeneilanden", telrichtlijn "Nederlandse broedvogels vertonen vaak hybride kenmerken". VB (NL): overwinteraars "vooral in de noordelijke provincies", "vooral om solitaire vogels" |
| `status`, `months`, `frequency`, `breeding`, `regions` | — | **ongewijzigd** | zie B17-1 |
| Leefwijze `eggs` | 4–6 | **Meestal 3–6** | Sovon (NL broedbiologie) |
| Leefwijze `incubation` | 18–20 dagen | **17–22 dagen** | Sovon |
| Leefwijze `fledging` (tegel "Jongen in nest") | 28–35 dagen | **30–36 dagen** (nestjongenperiode) | Sovon: "nestjongenperiode 30-36 dagen, jongen na uitvliegen nog tot 5 weken verzorgd" |
| Leefwijze `nest` | "Takkennest in een boom" | Wat er nu staat:<br>- nest meestal boven in een boom; het mannetje brengt materiaal aan, het vrouwtje bouwt;<br>- in Nederland meestal in open tot halfopen terrein, doorgaans agrarisch cultuurland of duingebied | VB (algemeen); Sovon (NL-situatie) |
| Leefwijze `diet` | "Alleseter: aas, afval, schelpdieren en eieren" | "Alleseter en opportunist: insecten, aas, kleine zoogdieren, slakken, aangespoelde zeedieren en menselijk afval." | VB. "Eieren" en "schelpdieren" vervallen: niet gelezen |
| Leefwijze `behaviour` | "Langs de kust; vormt soms gemengde paren met de Zwarte Kraai" | "Territoriaal. Het vrouwtje broedt, beide ouders voeren de jongen; na het uitvliegen worden de jongen nog tot 5 weken verzorgd. Families gaan meestal laat in de zomer uiteen." | VB; Sovon (5 weken). Gemengde paren staan nu onder Waar (Sovon) |
| Leefwijze `migration` | "Wintergast uit Scandinavië en Oost-Europa (okt–mrt); zeer zelden broedvogel" | "Sterke vlieger en dagtrekker. Wintergasten uit Scandinavië komen in de late herfst en winter. Zeer zelden broedvogel in Nederland; elders zijn zuidelijkere populaties vaker standvogel." | VB ("dagtrekker"; Scandinavische vogels "in de late herfst en winter"). "Oost-Europa" en "okt–mrt" vervallen. Elders en NL in aparte zinnen |
| Leefwijze `voice` | "Rauw \"kraa\", als de Zwarte Kraai" | "Gelijk aan de Zwarte Kraai: het typische "kraaah, kraaah". Niet bruikbaar om beide te onderscheiden." | VB |
| `period` | apr–jun | **ongewijzigd** | VB (begin april tot juni), Sovon (eileg april of begin mei) |

**Bronverschillen (alleen in het dossier):**

| Onderwerp | Bronnen en keuze |
|---|---|
| Eieren | VB 4–6, soms 7; Sovon 3–6 (gebruikt); BTO 3–6 (2–7); Oiseaux.net tekst 4–6, tabel 4–5 |
| Broedduur | VB 17–20; Sovon 17–22 (gebruikt); BTO 18–19 |
| Jongen | VB "Na 3-5 weken zijn jongen vliegvlug" (vliegvlug); Sovon nestjongenperiode 30–36 dagen (gebruikt in de tegel "Jongen in nest"); BTO uitvliegen 28–30; Oiseaux.net 32 en 34 dagen |
| Dijen | Duquet: bij zuivere vogels "culottes" zonder zwarte markering. Oiseaux.net noemt de "tibias" zwart. **Tegenstrijdig**; de app noemt de dijbevedering alleen als aanvullend controlepunt (eigenaarbesluit). B17-8 |
| Wintertrend | Sovon 15673, twee keer gelezen (14-12-2026): niet-broedvogels vanaf 1980 significante afname, meer dan 5% per jaar; laatste 12 jaar "geen trend aantoonbaar (~)". Gelijk aan de onafhankelijke lezing. Niet zichtbaar: er is geen kennisprofiel |

### 7.3 Schermbewijs (lokaal, catalogustak, Chromium)

Route: Soorten → zoeken "Bonte Kraai" → lijstrij sp023 → soortkaart. 320 en 390 px, dezelfde route en toestand vóór (`16a24dd`) en na.

| Scherm | Vóór | Na (320 en 390 gelijk) |
|---|---|---|
| Overzicht · Snel herkennen | "Grijs lichaam, zwarte kop/vleugels/staart." | nieuwe `fieldmarks` zichtbaar |
| Overzicht · tegels | Lengte 45–47 cm · Spanwijdte 93–104 cm · **Gewicht 370–600 g** · Broedperiode apr – jun | Lengte ca. 45–50 cm · Spanwijdte ca. 85–100 cm · Broedperiode apr – jun. **Gewicht niet meer zichtbaar** |
| Herkenning | Volwassen en Juveniel met de oude tekst | Wat er nu staat:<br>- Volwassen met badge "Man en vrouw lijken op elkaar" en de nieuwe tekst;<br>- Juveniel met de nieuwe tekst;<br>- geen kaart Jaarling |
| Leefwijze | oude waarden | Wat er nu staat:<br>- Eieren "Meestal 3–6", Broedduur 17–22 dagen, Jongen in nest 30–36 dagen, Broedsels 1;<br>- nest, voedsel, gedrag, trek en roep nieuw;<br>- "Wanneer in Nederland" blijft "januari, februari, maart, april, oktober, november, december" (B17-1) |
| Waar | oude verspreiding | nieuwe verspreiding; filters Boerenland, Kust, Polder ongewijzigd |
| Fouten en overloop | 0 paginafouten, geen overloop | 0 paginafouten, geen overloop |

Bewijs: `b17/r1/voor/` en `b17/r1/na/` (`sp023-{overzicht,herkenning,status,waar}-{voor,na}-{320,390}.png`, `veldbewijs-{voor,na}.json` met de getoonde tekst per scherm).

### 7.4 Vergelijking per richting (320 en 390, vóór = na)

| Richting | Route | Wat de app toont |
|---|---|---|
| sp023 → sp022 | soortkaart Bonte Kraai → "Vergelijk met…" (geen eerste suggestie) → soortkiezer → Zwarte Kraai | vergelijkingspaneel met 5 rollen (Portret, Mannetje, Vrouwtje, In vlucht, Juveniel). Tekst: "Losse gidsbeelden. Voor deze weergave is geen gecontroleerd fotopaar beschikbaar. Voor deze weergave zijn geen gecontroleerde verschillen vastgelegd." Dat is de terugvalweergave: **er is geen vergelijkingsblok voor dit paar** |
| sp022 → sp023 | soortkaart Zwarte Kraai → "Vergelijk met Roek" (eerste suggestie, ongewijzigd) → "Wijzig soort" → Bonte Kraai | dezelfde terugvalweergave, 5 rollen. Geen eigen blok |
| Suggestievolgorde | sp022: Roek, Kauw, Raaf (vóór = na); sp023: geen | ongewijzigd |

Ontbrekende stap: een eigen vergelijkingsblok Bonte ↔ Zwarte Kraai, voorstel B16-4/B17-9. De vergelijking staat nu alleen als tekst in de sp023-kenmerken en het Volwassen-kleed. Bewijs: `b17/r1/{voor,na}/vergelijking-*.json` en `sp023-sp022-r0-*` / `sp022-sp023-r0-*`.

### 7.5 Controles

| Controle | Uitkomst |
|---|---|
| 597-vergelijking t.o.v. `16a24dd` | Wat er verschilt:<br>- soortrecords: alleen sp023 (aanbevelingsrecord);<br>- suggesties en vergelijkingsdata: 0 verschillen;<br>- kaart: 0.<br><br>Diff: alleen `species.js`, `species_life.json` en `speciesLife.js` |
| Generatoren | `build_life.py`: alleen sp023. `build_knowledge.py --check`: 108 profielen, 515 bronnen, gelijk |
| Node `tests/*.mjs` | 76/76 PASS |
| Browser (eerste run) | **14/14 PASS**:<br>- `kennisbaseline_browser` (KBB-01..08), `soortaudit_browser` (101);<br>- `species_data` (I1–I5), `species_detail` (H2–H4), `shared_species_detail`, `species_catalog_baseline`;<br>- `guide_search_update`, `lookalike_r11_browser`, `f3_rev2_r01_browser`;<br>- `species_redesign`, `season_filter` (I6), `aviandra_month_map`, `fot_wee_ux` (35/35), `guide_3d_comparison` |
| CI | zie PR-checks op de eind-SHA |

### 7.6 Open punten na R1

| ID | Punt |
|---|---|
| B17-1 | Maanden okt–apr zichtbaar via `months`/statusregel ("Wintergast · oktober–april") en de maandbalk; actuele vertrekmaand maart of april onbewezen. Bewust ongewijzigd |
| B17-2 | Jaarling leeg (geen soortbron) |
| B17-5 | Hybridegrens onderstaart/dijen: detailbron Duquet; Knief bevestigt de variatie, niet de veldregel |
| B17-6 | Juveniel: één bron |
| B17-7 | LPO en ANWB NOT TESTED; RSPB en Naturalis alleen als fragment; IAA als opgeslagen kopie |
| B17-8 | Dijen: Duquet (grijs bij zuiver) tegen Oiseaux.net ("tibias" zwart) |
| B17-9 / B16-4 | Geen vergelijkingsblok Bonte ↔ Zwarte Kraai; geen suggestie |
| B17-10 | Kennisprofiel geblokkeerd door KB-01 (geen gidsfoto); historie, trend en verspreiding elders alleen in het dossier |

## 8. B17-R2 · twee tekstcorrecties (14-12-2026)

Revisieakkoord van de eigenaar op twee correcties uit de onafhankelijke eindcontrole van B17-R1. Catalogusacceptatie volgt na controle van deze oplevering.

Basis `f716fd58ea023783330096216cb05e8eb8003a9d`: lokaal = remote = PR-head #490, werkboom schoon, writerclaim Claude actief, geen ander werk op de tak. Alleen `species.js` sp023 (`plumage.adult_m`, `distribution`) gewijzigd. sp022, vergelijkingsdata, suggesties, status- en maandvelden, kaart, Leefwijze, `guideReview`, ontwerp, appwerking, media en `APP_VERSION` ongewijzigd.

### 8.1 Bronvindplaatsen (gelezen 14-12-2026)

| Bron | Vindplaats | Wat er staat |
|---|---|---|
| Duquet 2012, *Ornithos* 19(1): 57–67 | [pdf faune-savoie](https://cdnfiles2.biolovision.net/www.faune-savoie.org/pdffiles/news/DuquetCorneillehybride_%281%29-6780.pdf), opgeslagen kopie | p. 62, foto 8 (adult *C. cornix*, Vardø, Noorwegen, juni 2004): onderstaartdekveren, "culottes" en buik uniform grijs. Typisch kleed met geheel grijze onderstaartdekveren: p. 58. Hybridetype 1 met zwart op onder meer de culottes en controle op zwart in de onderstaartdekveren: p. 61. **Vindplaats p. 60 niet bevestigd**: in de tekstextractie behandelt p. 60 gedrag, roep en habitat, met het bijschrift van foto 7. De paginering in de extractie is onzeker; foto 8 op p. 62 komt overeen met de opdracht |
| Oiseaux.net, Corneille mantelée | [oiseaux.net](https://www.oiseaux.net/oiseaux/corneille.mantelee.html), opgeslagen kopie, sectie "Identification" (geen kop "Description identification" gevonden) | "La tête, le haut de la poitrine, les ailes, la queue et les tibias sont noirs, le reste du plumage est gris." |
| Sovon 15673 | [stats.sovon.nl](https://stats.sovon.nl/stats/soort/15673), live | Landelijke aantallen: broedpopulatie "2-4 (2025)", wintermaximum "50-80 (2012/13-2014/15)". Broedtijd: broedgevallen "meestal op de Waddeneilanden"; "doorgaans mengparen met Zwarte Kraai of vogels met hybride kenmerken" |

### 8.2 Oud → nieuw

| Veld (scherm) | Oud | Nieuw |
|---|---|---|
| `plumage.adult_m` (Herkenning · Volwassen) | "…Bij twijfel, en bij goed zicht: onderstaartdekveren **en dijbevedering, en** in vlucht de kleine en middelste ondervleugeldekveren zijn bij een typische Bonte Kraai grijs. …" | "…Bij twijfel, en bij goed zicht: onderstaartdekveren **en, in vlucht,** de kleine en middelste ondervleugeldekveren zijn bij een typische Bonte Kraai grijs. …" De overige kleedtekst (hybride-zin, geen genetische zekerheid, "Bonte Kraai, hybride niet uitgesloten", slijtage, geslacht) is ongewijzigd |
| `distribution` (Waar · Leefgebied) | "…Incidentele broedgevallen vooral op de Waddeneilanden (2–4 paren in 2025), volgens Sovon vaak gemengde paren met de Zwarte Kraai of vogels met hybride kenmerken." | "…Incidentele broedgevallen worden vooral op de Waddeneilanden vastgesteld, volgens Sovon vaak gemengde paren met de Zwarte Kraai of vogels met hybride kenmerken. Voor heel Nederland schat Sovon de broedpopulatie in 2025 op 2–4 paren." De wintertekst is ongewijzigd |

Waarom: het landelijke broedcijfer stond tussen haakjes achter de Waddeneilanden en leek daardoor alleen voor de Waddeneilanden te gelden. De dijbevedering is uit de actieve check gehaald omdat de twee bronnen elkaar tegenspreken (B17-8).

### 8.3 B17-8 · dijbevedering

| Bron | Uitspraak | Beoordeling |
|---|---|---|
| Duquet 2012 | grijze "culottes" bij het afgebeelde Noorse exemplaar (foto 8, p. 62); zwarte culottes als hybridekenmerk (p. 61) | één afgebeeld exemplaar plus hybridebeschrijving |
| Oiseaux.net | "tibias" zwart, in de beschrijving van het normale kleed | algemene beschrijving |

Het is niet vast te stellen of "culottes" en "tibias" dezelfde veerzone aanduiden: culottes = bevedering van het onderbeen/de dij zichtbaar onder de flank; tibias = onderbeen, mogelijk inclusief of exclusief die bevedering. **Besluit (eigenaar):** dijbevedering is geen actief controlepunt in de app. B17-8 blijft open. Eerstvolgende controle: een veld-ID-bron die de zone benoemt en afbeeldt (bijvoorbeeld Svensson, Dutch Birding of BirdGuides).

### 8.4 Schermbewijs (lokaal, Chromium 158, dezelfde route en toestand vóór en na)

Route: Soorten → zoeken "Bonte Kraai" → lijstrij sp023 → soortkaart → tab → kaart openklikken (Herkenning: Volwassen; Waar: Leefgebied) → kaart bovenaan in beeld. 320 en 390 px, viewporthoogte 844, `reduced_motion`, service worker geblokkeerd.

| Scherm | 320 | 390 |
|---|---|---|
| Herkenning · Volwassen | nieuwe zin zichtbaar; "dijbevedering" niet meer in het paneel. Kaart volledig boven de navigatiebalk (onderkant 652 px, balk 772 px) | idem (572 / 772) |
| Waar · Leefgebied | aparte zin "Voor heel Nederland schat Sovon de broedpopulatie in 2025 op 2–4 paren." zichtbaar; wintertekst en filters Boerenland, Kust, Polder gelijk (708 / 772) | idem (673 / 772) |
| Overloop | geen horizontale overloop in document, paneel of kaart | geen |
| Paginafouten | 0 (vóór en na) | 0 (vóór en na) |

Bestanden: `b17/r2/{voor,na}/sp023-{herkenning,waar}-{voor,na}-{320,390}.png` (schermbeeld), `…-volledig.png` (hele kaart), `veldbewijs-{voor,na}.json` (route, getoonde tekst, overloop, posities).

Beperking: cdnjs.cloudflare.com is in deze sandbox niet bereikbaar (HTTP 403 via de proxy). Dat gaf geen paginafouten en raakt de getoonde tekst niet. Toestel- en previewtest: **NOT TESTED**.

### 8.5 Bonte Kraai ↔ Zwarte Kraai (320 en 390, beide richtingen)

| Richting | Route | Vóór = na |
|---|---|---|
| sp023 → sp022 | soortkaart Bonte Kraai → "Vergelijk met…" (geen eerste suggestie) → soortkiezer → Zwarte Kraai | gelijk: 5 rollen (Portret, Mannetje, Vrouwtje, In vlucht, Juveniel), 0 verschilrijen, terugvaltekst "Losse gidsbeelden. Voor deze weergave is geen gecontroleerd fotopaar beschikbaar. Voor deze weergave zijn geen gecontroleerde verschillen vastgelegd." Kiezer-top-8 gelijk |
| sp022 → sp023 | soortkaart Zwarte Kraai → "Vergelijk met Roek" (eerste suggestie) → "Wijzig soort" → Bonte Kraai | gelijk: zelfde 5 rollen, 0 verschilrijen, zelfde terugvaltekst. Suggesties sp022: Roek, Kauw, Raaf |

Schermbeelden met de rol Portret actief: 390 px beide richtingen en 320 px sp022 → sp023 pixelgelijk vóór en na. 320 px sp023 → sp022: één strook van 2 px antialiasing op de kaartrand (y 453–455); tekst, rollen en suggesties gelijk. Al bestaand en niet door deze ronde veroorzaakt: op 320 px breekt het rollabel "Mannetje" af als "Mannetj/e".

**Beperking:** voor dit paar zijn geen verschilrijen vastgelegd. Het scherm toont alleen de terugvalweergave (B17-9/B16-4). Bestanden: `b17/r2/{voor,na}/sp023-sp022-*`, `sp022-sp023-*`, `vergelijking-{voor,na}.json`.

### 8.6 Controles

| Controle | Uitkomst |
|---|---|
| 597-vergelijking t.o.v. `f716fd5` (`b17/r2/diff597.json`) | 597 = 597. Soortrecords: alleen sp023, velden `plumage.adult_m` en `distribution`. Leefwijze, kennisprofielen, vergelijkingsdata, suggesties (0 van 597 gewijzigd) en kaart (verspreiding, maand-, broed-, winter- en extra kaarten): gelijk |
| Node `tests/*.mjs` | 76/76 PASS. Eerste run 75/76: `test_photo_feedback.mjs` vond `sharp` niet, omdat afhankelijkheden in de sandbox nog niet waren geïnstalleerd. Na `npm ci` PASS. Faalt op het herstelpunt op dezelfde manier: omgeving, geen regressie |
| Browser | **14/14 PASS**, dezelfde set als R1:<br>- `kennisbaseline_browser` (KBB-01..08), `soortaudit_browser` (101 soorten), `species_data` (I1–I5), `species_detail` (H2–H4);<br>- `shared_species_detail`, `species_catalog_baseline`, `guide_search_update`, `lookalike_r11_browser`, `f3_rev2_r01_browser`;<br>- `species_redesign`, `season_filter` (I6), `aviandra_month_map`, `fot_wee_ux` (35/35), `guide_3d_comparison`.<br>Herhaling: de eerste achtergrondrun liep tegen de tijdslimiet van de sessie aan na 4 PASS, tijdens `shared_species_detail`. De overige 10 zijn opnieuw gestart en geslaagd. Geen inhoudelijk falen |
| Testartefacten | 17 gegenereerde bestanden teruggezet (`tests/screenshots/species_*`, `docs/fotokwaliteit/soortaudit/browser.json`); `tests/screenshots/lookalike_r11/` verwijderd. Gecommit: alleen sp023-data, dossier, register en `b17/r2/` |
| CI | zie PR-checks op de eind-SHA |
| Reproductie | `b17/r2/script/capture.py` (schermbewijs) en `b17/r2/script/diff597.mjs` (597-vergelijking) |

### 8.7 Open punten na R2

| ID | Punt |
|---|---|
| B17-1 | Maanden okt–apr; actuele vertrekmaand maart of april onbewezen |
| B17-2 | Jaarling leeg (geen soortbron) |
| B17-5 | Hybridegrens onderstaart/ondervleugel: één detailbron (Duquet) |
| B17-6 | Juveniel: één bron |
| B17-7 | LPO en ANWB NOT TESTED; RSPB en Naturalis alleen als fragment; Oiseaux.net als opgeslagen kopie |
| B17-8 | Dijbevedering: niet meer actief in de app. Bronconflict Duquet ("culottes" grijs) tegen Oiseaux.net ("tibias" zwart) open; zone-equivalentie onbewezen |
| B17-9 / B16-4 | Geen vergelijkingsblok en geen suggestie Bonte ↔ Zwarte Kraai |
| B17-10 | Kennisprofiel geblokkeerd door KB-01 (geen gidsfoto) |
| ~~B17-11~~ | **Gesloten (§9).** Duquet-vindplaats "p. 60": in de tekstextractie niet bevestigd (§8.1); de gedrukte p. 60 is daarna onafhankelijk op het paginabeeld bevestigd |

Teller na R2: technisch getoetst 23 · eigenaar geaccepteerd 22. Na §9: **23**.

## 9. Eigenaarakkoord B17-R2 (14-12-2026)

| | |
|---|---|
| Besluit | Eigenaar accepteert B17-R2 sp023 Bonte Kraai als **cataloguscheckpoint** op `80bdcbb1c47585efde5ea413ee609702919a6aa8` |
| Grondslag | Onafhankelijke eindcontrole geslaagd; CI 64/64 op `80bdcbb` |
| Gecontroleerd vóór vastleggen | Kop catalogustak = PR-head #490 = `80bdcbb`; writerclaim Claude actief, alleen deze tak; werkboom schoon |
| B17-11 | **Gesloten.** De gedrukte p. 60 van Duquet 2012 is onafhankelijk bevestigd op het paginabeeld |
| Open | B17-1, B17-2, B17-5, B17-6, B17-7, B17-8, B17-9/B16-4, B17-10 blijven open |
| App | sp023 kan mee met de volgende geautoriseerde appintegratie. Geen appintegratie in deze ronde |
| Teller | **23/597 eigenaar geaccepteerd** · 0 volledig geverifieerd · release HOLD |
| Datawijziging | geen |
