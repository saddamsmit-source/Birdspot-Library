# Cataloguscontrole 597 · B17 · sp023 Bonte Kraai (*Corvus cornix*) · reviewpakket

| | |
|---|---|
| Opdracht | Eigenaar 14-12-2026: B17-reviewpakket. Geen data-, code- of appwijziging, geen build, deploy of alias |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude · basis `704a9c3c5afe25eec0531a92b1dd44799d2602b9` |
| Werkelijke vaste basis (teruggelezen 14-12-2026, Vercel) | 1.27.225 · `33b51951f96ca92c6d7d293b2bb9c0bdd3339da9` · `dpl_BDfQ8Aju8Nh3QvWtdypampNip6ej` (READY), sp001–sp022. T5/T6 PASS volgens #511 en #512 (comments 7704142312, 7704224908, 7704229267) |
| sp023 in de app | soortrecord en Leefwijze op 1.27.225 **gelijk** aan de catalogustak. Geen kennisprofiel, geen vergelijkingsblok, geen suggesties ("Vergelijk met…") |
| Status | **REVIEWPAKKET — voorstellen, geen datawijziging.** 22/597 geaccepteerd; sp023 niet behandeld als data |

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
