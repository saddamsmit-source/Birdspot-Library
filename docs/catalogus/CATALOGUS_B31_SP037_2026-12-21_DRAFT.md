# Cataloguscontrole 597 · B31 · sp037 Putter (*Carduelis carduelis*)

| | |
|---|---|
| Opdracht | Eigenaar 21-12-2026: B30-R1 afronden en B31 starten voor alleen sp037 volgens cataloguswerkwijze §7.1. Kenmerken per kleed, leeftijd en geslacht moeten aansluiten tussen Snel herkennen, kleedteksten, kernkenmerken, samenvatting en detailteksten. Onbewezen of strijdige claims blijven open. De ronde is beperkt tot catalogusinhoud en toetsing van bestaande vergelijkingen |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief |
| Basis | `682671f599e0fa7b64c3deaa02bd6521d2310b61` (B30-afronding). Lokaal = remote = PR-head; werkboom schoon |
| Omvang | Alleen sp037: `species.js` (record), Leefwijze (`species_life.json` → `speciesLife.js`), kennisprofiel (`knowledge.json` → `speciesKnowledge.js`). Bronregister: VB_PUTTER en BZH_PUTTER (`checked`), nieuw SOV_PUTTER, NAT_PUTTER, BTO_PUTTER en MME_PUTTER. Ongewijzigd: vergelijkingsdata, suggesties, kaart, ontwerp, appwerking, schema, tests, generatoren, media en `APP_VERSION` |
| Status | **KANDIDAAT · TECHNISCH GETOETST · WACHT OP ONAFHANKELIJKE EINDCONTROLE B31**. Teller blijft 36/597 eigenaar geaccepteerd; release HOLD |

## 1. Bronnen (gelezen 21-12-2026)

| Code | Bron | Reikwijdte | Leesstatus |
|---|---|---|---|
| VB_PUTTER | Vogelbescherming, Putter (herkenning, lengte, leefgebied, voedsel, broeden, gedrag, trek, geluid, aantallen) | Nederland | live |
| SOV_PUTTER (nieuw) | Sovon, stats.sovon.nl/stats/soort/16530 (Beschrijving voorkomen; Aantallen; Trend; Broedbiologie; Trek) | Nederland | live |
| BZH_PUTTER | Blasco-Zumeta & Heinze, 16530 Goldfinch (Identification, Sexing, Ageing, Moult) | Europa | live |
| NAT_PUTTER (nieuw) | Naturalis, Birds of Europe: *Carduelis carduelis*, nsr_taxon id=131025 (Field characters, Voice, Habitat, Food) | Europa | live |
| BTO_PUTTER (nieuw) | BTO BirdFacts Goldfinch (ringgegevens, broedgegevens, trend) | VK | live |
| MME_PUTTER (nieuw) | MME, madáradatbázis carcar (lengte 12 cm, spanwijdte 21–26 cm, gewicht 14–19 g) | Hongarije | live |
| GBIF | species/match (Animalia, Aves): *Carduelis carduelis* (Linnaeus, 1758), usageKey 2494686, ACCEPTED, EXACT, Fringillidae | taxonomie | live |
| VB_SIJS | Vogelbescherming, Sijs (in `critical` en `similar`) | Nederland | **niet opnieuw gelezen** (vergelijkingstoets, B31-11) |
| ANWB | — | — | **NOT TESTED** |

Leesgrens: alle pagina's zijn gelezen via WebFetch-samenvattingen met korte letterlijke fragmenten. Er zijn geen volledige paginateksten geciteerd. De Naturalis-URL is gevonden via WebSearch. Lokale WebFetch-instelling: geen (`.claude/` ontbreekt in deze werkruimte). Alle hosts waren in deze sessie al toegestaan en werkten zonder nieuwe vraag: www.vogelbescherming.nl, stats.sovon.nl, www.blascozumeta.com, www.bto.org, api.gbif.org, birds-europe.linnaeus.naturalis.nl en www.mme.hu. Forumbronnen uit de zoekresultaten (BirdForum) zijn niet gebruikt.

## 2. Claims per veld (oud → nieuw)

Legenda: **B** = bevestigd · **C** = gecorrigeerd · **O** = open.

Aansluiting tussen de velden, per kleed en geslacht:
- **Volwassen kop en vleugel**: "rood gezicht binnen een zwart-witte kop" en "brede gele vleugelband op de zwarte vleugel". Dit geldt in `fieldmarks`, `adult_m`, `adult_f` (via "als bij het mannetje"), `summary`, `keyMarks[0–1]` en `critical.this` (VB: "rood gezicht en een verder zwart met witte kop"; vleugels "zwart met een brede gele vleugelstreep").
- **Geslacht**: één set BZH-criteria in `adult_m`, `adult_f` en `detail[1]`. Het masker reikt bij het mannetje duidelijk, bij het vrouwtje net achter het oog; de neusborstels zijn zwart tegen grijs of grijszwart; de kleine dekveren zwart tegen breed grijsbruin getopt. De overlap staat in dezelfde drie velden en in `caution`. Naturalis noemt "Male and female similar in plumage" en BTO "Males and females look alike"; dat strookt met "niet elke vogel is op kleed te seksen".
- **Juveniel**: "grijsbruine (fijn gestreepte) kop zonder het rood, zwart en wit van de volwassen kop, met al de gele vleugelband". Dit geldt in `fieldmarks`, `juv`, `summary`, `keyMarks[2]`, `detail[0]`, `critical.exceptions` en de bestaande vergelijkingsteksten (BZH "grey-brown head, without red, black and white colours"; Naturalis "grey-isabelline head and upper parts, with brown streaks and spots").
- **Leeftijd**: één set BZH-criteria in `jaarling` en `detail[0]` (ruigrens, staartpunten, volledige rui bij sommige jonge vogels; in de hand).

| Veld (scherm) | Oud | Nieuw | Bron · vindplaats · populatie / bewijsgrens |
|---|---|---|---|
| `nameSci`, `family`, `category`, `status`, `statusExtra`, `months`, `breeding`, `frequency` | *Carduelis carduelis* · Vinken · standvogel · Standvogel, ook wintergast · wintergast · jan-dec · ja · algemeen | **B** | GBIF ACCEPTED (Fringillidae); VB "Gedeeltelijk standvogel, gedeeltelijk (korte-afstands)trekvogel"; SOV: een deel overwintert in Nederland, aangevuld met buitenlandse vogels |
| `nameEN` | European Goldfinch | **B** (O, B31-10) | Niet tegen IOC getoetst |
| `regions` | stedelijk, agrarisch, struweel | **B** (O, B31-7) | SOV: groene stadswijken; boerenland met erf- en wegbeplanting of boomgaarden. `struweel` alleen indirect: Naturalis "sometimes in hedges and bushes" (nestplaats) |
| `redList` | geen | **B** | SOV Rode Lijst "-" |
| `fieldmarks` (Overzicht · Snel herkennen) | "Rood gezicht, gele vleugelband, zwart-witte kop." | **C**: "Rood gezicht binnen een zwart-witte kop en een brede gele vleugelband op de zwarte vleugel; witte stuit en zwarte staart met witte vlekken. Een juveniel mist het rode gezicht, maar heeft al de gele vleugelband." | VB (rood gezicht en zwart-witte kop; vleugels zwart met brede gele vleugelstreep; stuit wit; staart "zwart met witte vlekken"); BZH (juvenile grey-brown head without red, black and white); BTO ("Juveniles lack the red facial plumage", VK) |
| `size.length` (Overzicht) | ca. 11–13 cm | **B** | VB 10,5–13,5; BZH 11–13; Naturalis en MME 12 (§1.1 `basis`) |
| `size.wingspan` (Overzicht) | 21–25 cm | **ongewijzigd, O** (B31-1) | Alleen MME geeft een spanwijdte, 21–26 cm (Hongarije); VB, BZH, Naturalis en BTO geven er geen. Geen tweede uitgever voor een gemiddelde (§1.1) |
| `size.weight` (Overzicht) | 14–19 g | **ongewijzigd, zichtbaar, O** (B31-2) | MME 14–19 g voor man en vrouw (Hongarije). BTO (VK): volwassen vogels 15,8 ± 1,2 g, 5e–95e percentiel 14–18 g (n = 22.144); man 16,1 ± 1,2 g (14,3–18,1, n = 12.823); vrouw 15,3 ± 1,2 g (13,6–17,3, n = 7.930). De twee bronnen gebruiken verschillende maten (bereik tegen percentiel); het maatbesluit is aan de eigenaar (B20-1) |
| `plumage.adult_m` (Mannetje) | "Rood gezicht, zwart-witte kop en brede gele vleugelband. Het rode masker reikt vaak verder achter het oog." | **C**: rood gezicht binnen een zwart-witte kop, bruine rug en zwarte vleugel met brede gele vleugelband; het rode masker reikt vaak duidelijk achter het oog; de borsteltjes boven de snavelbasis en de kleine vleugeldekveren zijn zwart; geslachten overlappen, niet elke vogel is op kleed te seksen | VB (bovendelen bruin); BZH Sexing (male "extensive red patch on head, going behind the eye; black nasal bristles"; lesser coverts "black, sometimes narrowly tipped brown"; "distinction is not always possible due to overlap"). Grens: neusborstels en dekveren vragen dichtbij zicht of de hand |
| `plumage.adult_f` (Vrouwtje) | "De kop- en vleugeltekening lijken op die van het mannetje. Het rode masker is vaak beperkter, met overlap tussen beide geslachten." | **C**: kop- en vleugeltekening als bij het mannetje; het rode masker is vaak kleiner en reikt maar net achter het oog; borsteltjes grijs of grijszwart; kleine dekveren meestal breed grijsbruin getopt; overlap | BZH Sexing (female "small red patch on head, going slightly behind the eye; grey or black-grey nasal bristles"; lesser coverts "broadly tipped grey-brown (sometimes as narrow as in males)"); Naturalis "Male and female similar in plumage" |
| `plumage.juv` (Juveniel) | "Grijsbruine kop zonder volwassen masker. De brede gele vleugelband is al zichtbaar." | **C**: grijsbruine kop en bovendelen met bruine streepjes en vlekjes, zonder het rood, zwart en wit van de volwassen kop; brede gele vleugelband en zwart-witte staart al zichtbaar; staartpennen met spitse punten; op kleed niet te seksen | BZH Ageing ("grey-brown head, without red, black and white colours; tail feathers with pointed tips"); BZH Sexing ("cannot be sexed using plumage characteristics"); Naturalis ("grey-isabelline head and upper parts, with brown streaks and spots"); BZH ("juveniles are easily recognized by their wing and tail pattern") |
| `plumage.jaarling` (Jaarling) | leeg | **C (nieuw)**: eerstejaars (herfst tot het tweede voorjaar) met meestal een ruigrens in de grote dekveren (vernieuwde glanzend zwarte binnenste met gele toppen naast doffere oude buitenste met witachtige toppen); bij volledig vernieuwde grote dekveren een grens tussen grote dekveren en handpendekveren, binnen de tertials of tussen tertials en armpennen. Volwassen: alle vleugelveren even oud, staartpennen met afgeronde punten; handpendekveren vaak iets minder diep zwart. Sommige jonge vogels ruien volledig; het ontbreken van een ruigrens is op zichzelf onvoldoende. **In de hand, aanvullend** | BZH Ageing ("1st year autumn/2nd year spring"; ruigrens-formuleringen; adult "complete moult with all feathers on wing with the same age, without moult limits", "tail feathers with rounded tips", "often black on primary coverts looking slightly less intense") en Moult (postjuveniel "usually partial", bij sommige vogels "being a complete moult"). Formulering van de volledige rui gelijk aan de Groenling (B30-R1) |
| `plumage.breeding`, `winter`, `eclipse` | leeg | **B (leeg)** | Geen sp037-regel in `seasonal_plumage.json`; geen seizoenskleed in de gelezen bronnen |
| `distribution` (Waar) | "Heel Nederland; ruige bermen, struwelen en tuinen" | **C**: broedt door het hele land, het meest in Laag-Nederland, in groene stadswijken en boerenland met erf- en wegbeplanting of boomgaarden; sinds 1975 sterk naar het oosten uitgebreid, vooral op kleigronden; voorkeur voor droge, schrale plekken zoals spoortaluds; 46.000–58.000 broedparen (2018–2020); in trektijd en winter in lariks- en elzenbossen en op voedselrijke plekken in open boerenland, vaak met andere vinkachtigen; geschat wintermaximum 100.000–200.000 vogels (2012/13–2014/15) | SOV Broedtijd, Buiten broedtijd en Aantallen; VB (spoortaluds; aantallen gelijk aan SOV). "Ruige bermen" en "struwelen" staan niet als zodanig in de bronnen |
| Leefwijze `period` + `months` | mei–aug (afgeleid mei-aug) | **C: "april tot begin augustus"**, `months` apr-aug | VB Broeden "April tot begin augustus"; SOV eileg "van eind april tot begin augustus"; BTO eerste legsel gem. 25 mei (26 apr–19 jul, VK). Beide Nederlandse bronnen beginnen in april. `months` staat expliciet, omdat `build_life.py` geen tekst omzet; zelfde werkwijze als sp021, sp030 en sp036 |
| Leefwijze `eggs` | 4–6 | **C: 4–6, meestal 4–5** | VB 4–6; SOV "meestal 4-5 eieren"; BTO typisch 5 (gem. 4,81, 2–7, VK) |
| Leefwijze `incubation` | 12–14 dagen | **ongewijzigd, O** (B31-3) | **Strijdig**: VB 9–12 d; SOV 11–13 d; BTO 12–14 d (gem. 13,55; 10–17,5; VK). De huidige waarde volgt alleen BTO |
| Leefwijze `fledging` | 13–16 dagen | **C: 13–18 dagen; de ouders voeren daarna nog ongeveer 10 dagen bij en het gezin blijft zo'n drie weken bijeen** | VB (13–18 dagen tot uitvliegen, daarna nog ongeveer 10 dagen voeding door ouders); SOV (nestjongenperiode 13–18 d; familie blijft drie weken bijeen); BTO 13,5–16,5 d (VK) |
| Leefwijze `broods` | 2–3 | **C: 2, soms 3** | VB "Twee per jaar"; SOV "twee tot drie"; BTO typisch 2, uitzonderlijk 3 (VK) |
| Leefwijze `nest` | "Klein komnestje hoog aan het uiteinde van een tak" | **C**: klein komnest van grassprieten, mos en veertjes, gebouwd door het vrouwtje; ver van de stam aan de buitenste dunne twijgen van een boomkruin, verstopt tussen de bladeren en meestal lager dan 10 meter; soms in een heg of struik | VB (vrouwtje bouwt, mannetje levert materiaal "grassprieten, mos, veertjes"; "lager dan 10 meter van de grond"; "verstopt tussen bladeren in de dunne twijgen"); SOV ("in de buitenste periferie van boomkruinen"); Naturalis ("far from the trunk, sometimes in hedges and bushes"). "Hoog" botste met VB "lager dan 10 meter" |
| Leefwijze `diet` | "Zaden van distels, kaardebollen en berken" | **C**: vooral rijpe en onrijpe zaden van distels, teunisbloemen, zonnebloemen en paardenbloemen; in de winter ook van els en lariks; insecten, vooral voor de jongen; bezoekt af en toe voedertafels | VB (Voedsel); Naturalis ("Mainly seeds, but also insects, especially in summer"). "Kaardebollen" en "berken" staan niet in de gelezen bronnen (O, B31-4) |
| Leefwijze `behaviour` | "In groepjes op distels en elzen; acrobatisch" | **C**: in de broedtijd meestal territoriaal (broedterritorium ongeveer 250 m²); paarvorming met een baltsritueel in grotere wintergroepen; buiten de broedtijd in groepen op ruderale ruigten, vaak met andere vinkachtigen; golvende, 'dansende' vlucht | VB (monogaam, meestal territoriaal, "250 m2", balts in wintergroepen, wintergroepen op ruderale ruigten); SOV (vaak met andere vinkachtigen); Naturalis ("Flight undulating and 'dancing'. Gregarious"). "Acrobatisch" staat niet in de gelezen bronnen (O, B31-4) |
| Leefwijze `migration` | "Standvogel; deels trekvogel naar het zuidwesten" | **C**: gedeeltelijk standvogel, gedeeltelijk korte-afstandstrekker; een deel van de Nederlandse broedvogels trekt zuidwestwaarts, vrouwtjes en jongen verder dan mannetjes; buitenlandse vogels vullen het winterbestand aan; dagtrekker; najaarstrek half september–eind november met piek half oktober; voorjaarstrek begin maart–half mei | VB (gedeeltelijk standvogel/korte-afstandstrekvogel; vrouwtjes en jongen verder; dagtrekker, vooral oktober); SOV (zuidwestwaarts; aanvulling buitenlandse vogels; trektijden). Bestemmingen worden door VB en SOV niet genoemd; BTO noemt Frankrijk en Iberië voor Britse trekkers, niet overgenomen |
| Leefwijze `voice` | Vrolijk tjilpend "stiglit" | **C**: hoog, tinkelend en kwetterend; roep een vloeiend "tswit-wit-wit-wit" of "steegeleet"; zang een kanarieachtig gekwetter met roepjes ertussen, ook in vlucht. **Niet zichtbaar** (B20-7) | VB ("Hoog, tinkelend en kwetterend"; "Gevarieerde zang, ook in vlucht"); Naturalis Voice (klanknabootsingen letterlijk overgenomen; "Song a canary-like twitter, mixed with call") |
| Profiel `summary`, `keyMarks[1]`, `keyMarks[2]` (Meer kenmerken) | "…rood gezicht en zwart-witte kop. De brede gele band op de donkere vleugel helpt ook bij een juveniel." · "Brede gele vleugelband op een donkere vleugel." · "Verse juvenielen hebben een grijsbruine kop en missen het volwassen rode masker." | **C**: "Volwassen Putter met een rood gezicht binnen een zwart-witte kop en een brede gele vleugelband op de zwarte vleugel. Een juveniel mist het rode gezicht, maar heeft dezelfde vleugelband en zwart-witte staart." · "Brede gele vleugelband op een zwarte vleugel." · "Verse juvenielen hebben een grijsbruine, fijn gestreepte kop en missen het rood, zwart en wit van de volwassen kop." | VB, BZH, Naturalis. `keyMarks[0]`, `caution`, `critical` en `similar` ongewijzigd en in lijn met de nieuwe teksten |
| Profiel `detail[0]` (leeftijd) | "Een verse juveniel heeft al een gele vleugelband. De kop is nog grijsbruin." | **C**: juveniel (grijsbruine, gestreepte kop, spitse staartpunten); eerstejaars met ruigrens in de grote dekveren tegen volwassen (alles even oud, afgeronde staartpunten); volledige rui bij sommige jonge vogels; zicht op de veren of in de hand | BZH Ageing en Moult; Naturalis |
| Profiel `detail[1]` (geslacht) | "Bij mannetjes reikt het rode masker vaak verder achter het oog. Kopkleur, veren rond de snavel en dekveren helpen samen bij beoordeling." | **C**: masker, neusborstels en kleine dekveren per geslacht; overlap; juvenielen op kleed niet te seksen | BZH Sexing |
| Profiel `voice` (Herkenning · Zang en roep) | "Hoge, tinkelende en kwetterende roep, ook in vlucht." | **C**: "Hoog, tinkelend en kwetterend; gevarieerde zang, ook in vlucht." | VB: "ook in vlucht" hoort bij de zang, niet bij de roep |
| Profiel `habitat`, `status` (+ aantal, trend), `life` (+ broeden, trek) | habitat: "Ruigtes met zaaddragende planten, boomgaarden en parken."; status: alleen voorkomen; life: alleen voedsel | **C/nieuw**: habitat volgens VB, SOV en Naturalis. Status nieuw met aantallen en trend: broedvogels sinds 1990 "significante toename, >5% per jaar (minimaal verdubbeling in 15 jaar)", de laatste 12 jaar "significante toename, <5% per jaar"; wintervogels sinds 1980 "significante toename, <5% per jaar", de laatste 12 jaar "geen significante aantalsverandering". Sovon noemt geen oorzaak. Life: voedsel bijgewerkt; broeden en trek nieuw | SOV Trend; VB ("sinds 1975 flink aan het stijgen"). `life.broeden` noemt de **eileg** (SOV "eind april tot begin augustus"); Leefwijze noemt de **broedperiode** (VB "april tot begin augustus"). Beide vallen in april–augustus |
| Bronregister | — | **nieuw** SOV_PUTTER (NL01), NAT_PUTTER (Naturalis), BTO_PUTTER (EU · VK), MME_PUTTER (EU · HU); `checked` 21-12-2026 voor VB_PUTTER en BZH_PUTTER. BTO_PUTTER en MME_PUTTER worden alleen als maatbron in dit dossier gebruikt | — |

## 3. Bestaande vergelijkingen (beide richtingen, 320/390)

| Paar | Blokken | Route | Toets (alleen gelezen, niet gewijzigd) |
|---|---|---|---|
| Putter ↔ Sijs (sp038) | mannetjes in rust; juvenielen in rust; in vlucht | Putter: eerste suggestie Sijs · Sijs: eerste suggestie Groenling → "Wijzig soort" → kiezer → Putter | Inhoud past bij de nieuwe soortteksten (rood masker, brede gele vleugelband, spits-driehoekige snavel volgens VB; juveniel zonder rood masker). Twee taalfouten in de vergelijkingsdata: "vleugel**baan**" (marks Putter, mannetjes in rust) en "zonder rode masker" (rij Kop, juvenielen). Beide zijn niet gewijzigd, want vergelijkingsblokken vallen buiten deze ronde (B31-8) |

- Rollen (Mannetje, Vrouwtje, In vlucht, Juveniel), getoonde soorten, eerste suggestie en de top acht van de kiezer zijn vóór = na in 4 opnamen (2 richtingen × 320/390).
- VB noemt Vink, Appelvink en Keep als soorten die op de Putter lijken; daarvoor bestaat geen vergelijkingsblok (B31-9).
- De vergelijkingsknop toont "Foto ontbreekt". Dat is een bestaande mediaregel buiten deze ronde.

## 4. Schermbewijs (lokaal Chromium, 320 en 390)

Route: Soorten → zoeken "Putter" → lijstrij sp037 → soortkaart → tab. Het script is `b31/script/capture.py` (afgeleid van B30-R1). Het opent alle kaarten en accordeons onder Herkenning, Leefwijze en Waar, en legt de feitentegels op Overzicht vast. Vóór = `682671f`, na = kandidaat. Bestanden: `b31/voor`, `b31/na` (veldbewijs- en vergelijking-JSON plus schermen).

| Scherm | Na (320 en 390) |
|---|---|
| Overzicht | Nieuwe Snel herkennen. Tegels: "Lengte ca. 11–13 cm · Spanwijdte 21–25 cm · Gewicht 14–19 g · Broedperiode apr – aug" (was "mei – aug") |
| Herkenning | Mannetje, Vrouwtje en Juveniel nieuw; **Jaarling nieuw**. Meer kenmerken (samenvatting, kernkenmerken, leeftijd, geslacht) nieuw en onderling gelijk geformuleerd. Zang en roep: "Hoog, tinkelend en kwetterend; gevarieerde zang, ook in vlucht." |
| Leefwijze → Broeden | "mei–aug" → "april tot begin augustus"; maandbalk "april, mei, juni, juli, augustus". Tegels: Eieren "4–6, meestal 4–5" · Broedduur 12–14 dagen (ongewijzigd, B31-3) · Jongen in nest "13–18 dagen; de ouders voeren daarna nog ongeveer 10 dagen bij en het gezin blijft zo'n drie weken bijeen" · Broedsels "2, soms 3". Status en trend en Voedsel, broeden en trek (accordeons) nieuw |
| Waar | Nieuwe verspreidingstekst; Leefgebied in detail nieuw; kaart en filters gelijk |
| Onzichtbaar | De stemtekst uit Leefwijze ("tswit-wit-wit-wit") staat vóór en na op geen scherm (B20-7) |
| Overlap | "Kaardebollen", "berken", "acrobatisch", "hoog aan het uiteinde" en "mei–aug" staan op geen scherm meer. "Eerstejaars", "borsteltjes", "spoortaluds", "46.000–58.000" en "april tot begin augustus" staan nu wel op het scherm |
| Overloop / fouten | 0 paginafouten; geen overloop vóór of na, op alle tabbladen |

## 5. Kaart

Buiten deze ronde. De 597-diff toont dat kaartdata en kaartlogica ongewijzigd zijn. Er is geen nieuwe GBIF-telling uitgevoerd (B01-8).

## 6. Controles

| Controle | Uitkomst |
|---|---|
| 597-vergelijking t.o.v. `682671f` (`b31/diff597.json`) | 597 = 597. Gewijzigd: soortrecord sp037 (`fieldmarks`, `plumage.adult_m/adult_f/juv/jaarling`, `distribution`), Leefwijze sp037 en profiel sp037 (`summary`, `keyMarks`, `detail`, `voice`, `habitat`, `status`, `life`). Bronregister: VB_PUTTER, BZH_PUTTER, SOV_PUTTER, NAT_PUTTER, BTO_PUTTER, MME_PUTTER. Vergelijkingsdata gelijk, suggesties 0/597 gewijzigd, kaart gelijk |
| Generatoren | `build_life.py`: 301 soorten. `build_knowledge.py`: 108 profielen, 544 bronnen; `--check` gelijk aan de bron |
| Node | 76/76 PASS bij de eerste run, waaronder `test_lookalike_r10` (Putter ↔ Sijs wederzijds) |
| Browser | 14/14 PASS bij de eerste run, in één sequentiële reeks zonder herhalingen: kennisbaseline_browser, soortaudit_browser (o.a. Putter/Sijs-juvenielpaar), species_data, species_detail, shared_species_detail, species_catalog_baseline, guide_search_update, lookalike_r11, f3_rev2_r01, species_redesign, season_filter, aviandra_month_map, fot_wee_ux en guide_3d_comparison. Testartefacten (`tests/screenshots`, `docs/fotokwaliteit/soortaudit/browser.json`) zijn teruggezet |
| CI | zie PR-rij B31 |

## 7. Open punten B31

| ID | Punt | Eerstvolgende controle |
|---|---|---|
| B31-1 | Spanwijdte 21–25 cm (zonder "ca."), alleen MME (21–26 cm, Hongarije); geen tweede uitgever | volgende bronronde / maatbesluit B20-1 |
| B31-2 | Gewicht 14–19 g blijft zichtbaar: MME 14–19 g (HU); BTO 15,8 ± 1,2 g, 5e–95e percentiel 14–18 g (n = 22.144, VK). Verschillende maten | maatbesluit B20-1 |
| B31-3 | Broedduur strijdig: VB 9–12 d, SOV 11–13 d, BTO 12–14 d (VK); de app houdt 12–14 dagen | eigenaarbesluit |
| B31-4 | "Kaardebollen", "berken" (voedsel) en "acrobatisch" (gedrag) staan niet in VB, SOV, BZH, Naturalis of BTO en zijn uit Leefwijze gehaald | bron die deze claims noemt |
| B31-5 | Broedperiode: VB "april tot begin augustus" (getoond), SOV eileg "eind april tot begin augustus" (in `life.broeden`). Overzicht toont maandbereik "apr – aug" (zelfde weergavegrens als B30-14) | eigenaarbesluit (weergave) |
| B31-6 | Geslachtskenmerken (neusborstels, kleine dekveren) vragen dichtbij zicht of de hand; de overlap staat in de teksten | — |
| B31-7 | Regio `struweel` alleen indirect (Naturalis nest "sometimes in hedges and bushes"); `stedelijk` en `agrarisch` bevestigd (SOV) | eigenaarbesluit |
| B31-8 | Taalfouten in de bestaande vergelijkingsdata Putter ↔ Sijs: "vleugelbaan" (moet "vleugelband") en "zonder rode masker" (moet "zonder rood masker"). Niet gewijzigd, want vergelijkingsblokken vallen buiten deze ronde | vergelijkingsronde (eigenaarbesluit) |
| B31-9 | VB noemt ook Vink, Appelvink en Keep als soorten die op de Putter lijken; daarvoor bestaat geen vergelijkingsblok | vergelijkingsronde |
| B31-10 | `nameEN` niet tegen IOC getoetst | taxonomiecontrole |
| B31-11 | VB_SIJS (in `critical.other`: "andere koptekening en meestal meer zichtbare flankstreping") niet opnieuw gelezen | toets bij Sijs (sp038) |
| B31-12 | Leesstatus: ANWB NOT TESTED | — |
| B27-8 | CI `species-data` r. 149 (Kuifeend-thumbnail); B31-uitslag in PR-rij B31 | testherstel apart besluit |
| B30-12 | `tests/test_lookalike_r09_browser.py` faalt lokaal op het Huismus-paneel (bestaand) | testherstel apart besluit |
| B01-8 | Kaart niet opnieuw tegen GBIF getoetst | kaartherbouw |

Teller: technisch getoetst **37** · eigenaar geaccepteerd 36 · 0 volledig geverifieerd. Volgende ID: sp038 (Sijs).
