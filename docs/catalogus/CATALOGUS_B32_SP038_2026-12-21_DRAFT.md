# Cataloguscontrole 597 · B32 · sp038 Sijs (*Spinus spinus*)

| | |
|---|---|
| Opdracht | Eigenaar 21-12-2026: B31-R1 afronden en B32 starten voor alleen sp038 volgens cataloguswerkwijze §7.1. Kenmerken per kleed, leeftijd en geslacht moeten aansluiten tussen Snel herkennen, kleedteksten, samenvatting, kernkenmerken en details. Onbewezen of strijdige claims blijven open. De goedgekeurde B31-R1-tekst voor Putter ↔ Sijs is het uitgangspunt |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief |
| Basis | `734a56f353669e3acf6f8988921837e2509aee7e` (B31-afronding). Lokaal = remote = PR-head; werkboom schoon |
| Omvang | Alleen sp038: `species.js` (record), Leefwijze (`species_life.json` → `speciesLife.js`), kennisprofiel (`knowledge.json` → `speciesKnowledge.js`). Bronregister: VB_SIJS, BZH_SIJS en SOV_SIJS (`checked`), nieuw NAT_SIJS, BTO_SIJS en MME_SIJS. Ongewijzigd: vergelijkingsdata, suggesties, kaart, `guideReview`, ontwerp, appwerking, schema, tests, generatoren, media en `APP_VERSION` |
| Status | **GEACCEPTEERD ALS CATALOGUSCHECKPOINT** op B32-R1 `46e49307ce3629e5ba8499f10d9fa1c40e58b6da` (eigenaar 22-12-2026, na onafhankelijke eindcontrole; §9). CI 63/64 met eenmalige uitzondering voor deze commit (B27-8). 38/597 geaccepteerd; release HOLD |

## 1. Bronnen (gelezen 21-12-2026)

| Code | Bron | Reikwijdte | Leesstatus |
|---|---|---|---|
| VB_SIJS | Vogelbescherming, Sijs (herkenning, geluid, leefgebied, voedsel, broeden, trek, aantallen, verwarring) | Nederland | live |
| SOV_SIJS | Sovon, stats.sovon.nl/stats/soort/16540 (Beschrijving voorkomen; Aantallen; Trend; Broedbiologie; Trek) | Nederland | live |
| BZH_SIJS | Blasco-Zumeta & Heinze, 16540 Siskin (Identification, Sexing, Ageing, Moult, Similar species) | Europa (Aragón) | live |
| NAT_SIJS (nieuw) | Naturalis, Birds of Europe: *Carduelis spinus*, taxon id=131026 (Field characters, Voice, Habitat, Food) | Europa | live |
| BTO_SIJS (nieuw) | BTO BirdFacts Siskin (ringgegevens, broedgegevens, trend) | VK | live |
| MME_SIJS (nieuw) | MME, madáradatbázis carspi (lengte 12 cm, spanwijdte 20–23 cm, gewicht man en vrouw 11–18 g) | Hongarije | live |
| GBIF | species/match (Animalia, Aves): *Spinus spinus* (Linnaeus, 1758), usageKey 6092830, ACCEPTED, EXACT, Fringillidae | taxonomie | live |
| VB_GROENLING, VB_PUTTER, BZH_PUTTER | in `critical` en `similar` | Nederland / Europa | gelezen in B30 en B31 |
| VB_EUROKANARIE | in `caution` en `similar` | Nederland | **niet opnieuw gelezen** (B32-10) |
| ANWB | — | — | **NOT TESTED** |

Leesgrens: alle pagina's zijn gelezen via WebFetch-samenvattingen met korte letterlijke fragmenten. Er zijn geen volledige paginateksten geciteerd. De Naturalis- en MME-URL's zijn gevonden via WebSearch. BZH beschrijft vogels uit Aragón en noemt juvenielen daar onwaarschijnlijk; er staat geen apart jeugdkleed in. Lokale WebFetch-instelling: geen (`.claude/` ontbreekt in deze werkruimte). Alle hosts waren in deze sessie al toegestaan en werkten zonder nieuwe vraag.

## 2. Claims per veld (oud → nieuw)

Legenda: **B** = bevestigd · **C** = gecorrigeerd · **O** = open.

Aansluiting tussen de velden:
- **Volwassen vleugel en staart**: "gele vleugelstreep op de zwarte vleugel" en "geel aan stuit en staartzijden". Dit geldt in `fieldmarks`, `adult_m`, `summary`, `keyMarks[1]` en `critical.this`. VB noemt een "contrasterende gele vleugelstreep" en een kort, gevorkt staartje met gele staartzijden; Naturalis "yellow wing bar, rump and sides of tail base". De term **vleugelstreep** (VB) wordt voor de Sijs gebruikt, de term **brede gele vleugelband** voor de Putter, gelijk aan de goedgekeurde B31-R1-tekst. De Sijs-kant van de Putter ↔ Sijs-blokken ("gele vleugelstreep op zwarte vleugel"; juveniel "Bruinig en duidelijk gestreept", "Gele streep met donkere tekening") sluit daarop aan en is niet gewijzigd.
- **Geslacht**: één set BZH-criteria in `adult_m`, `adult_f` en `detail[0]`/`detail[2]`:
  - kruin zwart tegen grijsgroen en donker gestreept;
  - kin meestal zwart, in de herfst met grijze toppen, tegen geen zwart;
  - borst en stuit geel en ongestreept tegen geelachtig wit en bruin gestreept;
  - buitenste staartpennen met een brede gele basis tegen grotendeels donker.

  Naturalis bevestigt de beschrijving van het vrouwtje ("without black on head, less yellow, more greyish-green and white and more streaked").
- **Juveniel**: "nog sterker gestreept dan het vrouwtje en met minder geel". Dit geldt in `fieldmarks`, `juv`, `summary`, `keyMarks[2]` en `detail[1]` (Naturalis "Juvenile even more streaked and with less yellow").
- **Leeftijd**: één set BZH-criteria in `jaarling` en `detail[1]`: ruigrens, basis van de binnenste handpennen, staartpunten en volledige rui bij sommige jonge vogels, in de hand. Dit volgt dezelfde formulering als bij Groenling en Putter.

| Veld (scherm) | Oud | Nieuw | Bron · vindplaats · populatie / bewijsgrens |
|---|---|---|---|
| `nameSci`, `family`, `category`, `status`, `statusExtra`, `months`, `breeding`, `frequency`, `redList` | *Spinus spinus* · Vinken · wintergast · Wintergast, ook standvogel · standvogel · jan-dec · ja · vrij-algemeen · geen | **B** | GBIF ACCEPTED (Fringillidae); SOV: broedvogel 300–600 paren, doortrekker en wintergast, Rode Lijst "-". Statusvelden lopen alleen via `apply_status.py` |
| `nameEN` | Eurasian Siskin | **B** (O, B32-9) | Niet tegen IOC getoetst |
| `regions` | bos | **ongewijzigd, O** (B32-6) | SOV en VB: broedt in naaldbos; buiten de broedtijd ook in stedelijk groen, tuinen en parken en in beplanting in boerenland en elzensingels. Een uitbreiding van de leefgebiedfilters is een eigenaarbesluit |
| `fieldmarks` (Overzicht · Snel herkennen) | "Kleine vink met fijne snavel, gestreepte flanken en geel op vleugel en staart. Volwassen mannetjes hebben meestal een zwarte kruin." | **C**: "Kleine vink met een fijne, spitse snavel, een gele vleugelstreep op de zwarte vleugel en geel aan stuit en staartzijden van het korte, gevorkte staartje. Mannetje geelgroen met zwarte kruin en kin; vrouwtje grijsgroener zonder zwart op de kop en sterker gestreept; juveniel nog sterker gestreept en minder geel." | VB ("spitse kegelvormige snavel"; man "opvallend geelgroen gekleurd met zwarte kruin, kin en vleugelstrepen"; vrouw "meer grijsgroen en gestreept"; "kort, gevorkt staartje"); Naturalis (gele stuit en staartbasis; juveniel "even more streaked and with less yellow") |
| `size.length` (Overzicht) | ca. 11–12 cm | **B** | VB 11–12; BZH 11–12; Naturalis en MME 12 (§1.1 `basis`) |
| `size.wingspan` (verborgen) | 20–23 cm | **ongewijzigd, verborgen, O** (B32-1) | `guideReview.dimensions` = ['length'] (sinds 12-11-2026). MME 20–23 cm (Hongarije) is de enige uitgever |
| `size.weight` (verborgen) | 10–18 g | **ongewijzigd, verborgen, O** (B32-2) | MME 11–18 g voor man en vrouw (Hongarije). BTO (VK): volwassen vogels 12,9 ± 1,5 g, 5e–95e percentiel 11,4–14,9 g (n = 51.674); man 11,5–15 g (n = 29.236); vrouw 11,3–14,6 g (n = 22.380); juveniel 10,6–14,1 g (n = 3.107). De datawaarde "10–18 g" komt met geen van beide overeen; ze is niet zichtbaar |
| `plumage.adult_m` (Mannetje) | "Volwassen mannetjes hebben meestal een zwarte kruin en keelvlek, met heldergele accenten." | **C**: geelgroen met zwarte kruin en meestal een zwarte kin (in de herfst met grijze veertoppen), ongestreepte gele borst en gele stuit; gestreepte flanken; zwarte vleugel met gele vleugelstreep; buitenste staartpennen met een brede gele basis en zwarte top | BZH Identification ("yellow underparts with streaked flanks, yellow rump, and black crown and bib") en Sexing ("usually a black bib (autumn birds have grey-tipped feathers)", "outer tail feathers with extensive yellow bases tipped black"); VB; Naturalis |
| `plumage.adult_f` (Vrouwtje) | "Volwassen vrouwtjes missen de zwarte kap van het mannetje. De lichtgroene tot grijzige onderzijde heeft duidelijke donkere strepen." | **C**: geen zwart op de kop; grijsgroene, donker gestreepte kruin; minder geel, grijsgroener en witter, sterker gestreept op bovendelen, borst en flanken; borst en stuit geelachtig wit tot geelgroen met bruine streping; buitenste staartpennen grotendeels donker met kleine gele vlekken | BZH Sexing ("green-grey crown streaked dark, no black bib, a yellowish-white breast and rump streaked brown, and outer tail feathers that are mostly dark with small yellow patches"); BZH Identification (stuit "yellow-greenish"); Naturalis; VB. BZH zegt niet of de criteria ook bij juvenielen werken (B32-4) |
| `plumage.juv` (Juveniel) | "Het juveniel heeft een gestreepte kop en onderzijde, met geel op vleugel en staart." | **C**: nog sterker gestreept dan het vrouwtje, op kop en onderzijde, en met minder geel; wel geel op vleugel en staart | Naturalis ("Juvenile even more streaked and with less yellow"). "Geel op vleugel en staart" bij de juveniel staat niet letterlijk in de gelezen bronnen en is uit de bestaande tekst behouden (O, B32-3) |
| `plumage.jaarling` (Jaarling) | leeg | **C (nieuw)**: eerstejaars (herfst tot het tweede voorjaar) met meestal een ruigrens in de grote dekveren; bij volledig vernieuwde grote dekveren een grens bij de tertials, tussen tertials en armpennen, in de duimvleugel of tussen oude en nieuwe slagpennen; basis van de binnenste handpennen witachtig geel; niet geruide staartpennen versleten en spits. Volwassen: geen ruigrens, basis diepgeel, staart afgerond. Sommige jonge vogels ruien volledig; het ontbreken van een ruigrens is op zichzelf onvoldoende. **In de hand, aanvullend** | BZH Ageing (first year "autumn of year 1 to spring of year 2"; adult "complete moult with no wing moult limits"; "Inner primary bases are deep yellow"; "Tail feathers have rounded tips") en Moult (postjuveniel "often partial", "a few birds moult completely") |
| `plumage.breeding`, `winter`, `eclipse` | leeg | **B (leeg)** | Geen sp038-regel in `seasonal_plumage.json`. BZH noemt alleen herfstvogels met grijs getopte kinveren; geen apart kleed |
| `distribution` (Waar) | "Berken en elzenbossen; meer in winter; heel NL" | **C**: schaarse broedvogel van naaldbossen met veel sparren en lariksen, het talrijkst op de Veluwe en in Drenthe en schaarser in dennenbossen in het zuiden; 300–600 broedparen (2018–2020), sterk wisselend met de zaadzetting; als doortrekker en wintergast uit Noord- en Oost-Europa door het hele land in bosrijke streken, stedelijk groen en beplanting in boerenland, in polders vooral in elzensingels; geschat wintermaximum 100.000–300.000 vogels (2012/13–2014/15) | SOV Broedtijd, Buiten broedtijd en Aantallen; VB (elzensingels; aantallen gelijk aan SOV). "Berken" staat nu in het profiel (Naturalis "in winter especially in birches and alders") |
| Leefwijze `period` + `months` | apr–jul (`months` apr-jul) | **C: "maart tot juni, incidenteel tot augustus"**, `months` mrt-jun | VB Broeden ("maart tot juni, incidenteel tot augustus"); SOV eileg "van eind maart tot juni, incidenteel tot augustus". Overzicht toont "maa – jun" (maandbereik; zelfde weergavegrens als B30-14); de incidentele augustus staat alleen in de tekst (B32-5) |
| Leefwijze `eggs` | 3–5 | **C: Meestal 4–5** | VB en SOV "meestal 4-5 eieren"; BTO 4–5 (waargenomen 3–6, VK) |
| Leefwijze `incubation` | 11–14 dagen | **B** | VB en SOV 11–14 dagen; BTO 12–13 dagen (VK) |
| Leefwijze `fledging` | 13–15 dagen | **C: 13–16 dagen; daarna nog wekenlang gevoerd door beide ouders** | VB en SOV 13–16 dagen, uitgevlogen jongen wekenlang gevoerd; BTO 13–15 (VK) |
| Leefwijze `broods` | 1–2 | **B** | VB "1-2 broedsels per jaar"; SOV "één tot twee"; BTO typisch 2 (VK) |
| Leefwijze `nest` | "Klein komnest hoog in een spar of den" | **C**: nest van takjes en mos op een zijtak van een naaldboom, soms in de top, tot ongeveer 20 meter hoog en altijd goed naar boven afgeschermd; moeilijk te zien | VB ("van takjes en mos, tot ongeveer 20 meter hoog in de boom, moeilijk te zien"); SOV ("zijtakken van naaldbomen, soms in de top, altijd goed naar boven afgeschermd") |
| Leefwijze `diet` | "Zaden van els, berk en sparren" | **C**: zaden uit sparappels, elzenproppen en berkenkatjes, ook van lariks; in de zomer ook insecten; in tuinen zaden, pinda's en vetbollen | VB (Voedsel); Naturalis ("During summer insects and seeds, in winter mainly seeds") |
| Leefwijze `behaviour` | "In de winter acrobatisch in groepen in elzen langs het water" | **C**: buiten de broedtijd in groepen in bomen en op de grond, vaak met andere vinkachtigen, vooral barmsijzen; groepen maken een warrelende indruk; hangt bij het eten in berken en elzen vaak ondersteboven, zoals mezen; broedt in Nederland solitair | Naturalis ("Usually in flocks in trees but also on the ground. Often with other finches, especially Redpolls"; "Often hangs upside down … like tits"); VB ("warrelende indruk"); SOV ("In Nederland solitair"). "Langs het water" staat niet in de gelezen bronnen. VB noemt ook "soms in kolonieverband tot ongeveer twintig paar"; dat is niet overgenomen, omdat SOV de Nederlandse broedvogels solitair noemt (O, B32-7) |
| Leefwijze `migration` | "Wintergast (okt–apr), in wisselende aantallen; kleine broedpopulatie in naaldbos" | **C**: doortrekker en wintergast uit Noord- en Oost-Europa; najaarstrek vooral eind september tot half november met piek half oktober; voorjaarstrek februari tot april; invasies kunnen zich al in mei of juni aankondigen; aantallen wisselen sterk; kleine, wisselende broedpopulatie | VB (eind september–half november; meeste trek in oktober; voorjaar februari–april; "al in mei/juni"); SOV (piek halverwege oktober; invasies "al in juni") |
| Leefwijze `voice` | Klagend "tsie-uu" en snel, piepend gekwetter | **C**: bekendste roep een hoog "plié-è"; ook "tsee zi" en "tsoe ie"; zang snel en brabbelend met nasale tonen en imitaties van andere vogels, vaak in groepjes vanuit boomtoppen. **Niet zichtbaar** (B20-7) | VB (roep "plié-è"; zang "snel en brabbelend, met imitaties van andere vogels"); Naturalis Voice (klanknabootsingen letterlijk; "Song twittering and with nasal tones, often given in flocks from tree tops") |
| Profiel `summary`, `keyMarks[1]`, `keyMarks[2]` (Meer kenmerken) | "Kleine vink met fijne snavel, gestreepte flanken en geel op vleugel en staart. Volwassen mannetjes hebben meestal een zwarte kruin." · "Geel op de gevouwen vleugel en bij de staartbasis." · "Donkere lengtestrepen op de flanken, opvallend bij vrouwtjes en juvenielen." | **C**: "Kleine vink met een fijne, spitse snavel, een gele vleugelstreep op de zwarte vleugel en geel aan stuit en staartzijden. Mannetjes hebben een zwarte kruin en kin; vrouwtjes en juvenielen zijn grijsgroener en sterker gestreept." · "Gele vleugelstreep op de zwarte vleugel en geel aan stuit en staartzijden." · "Donkere lengtestrepen op de flanken, opvallend bij vrouwtjes en nog sterker bij juvenielen." | VB, BZH, Naturalis. `keyMarks[0]` ("Fijne, puntige snavel en een compact lichaam") ongewijzigd; "compact" staat niet letterlijk in de bronnen (O, B32-8) |
| Profiel `detail` (geslacht, leeftijd, geslacht) | mannetje "meestal een zwarte kruin en keelvlek"; leeftijd "gestreepte kop en onderzijde"; vrouwtje gelijk aan `adult_f` | **C**: mannetje en vrouwtje volgens BZH Sexing (§2 aansluiting); leeftijd volgens Naturalis en BZH Ageing en Moult, in de hand | BZH, Naturalis, VB |
| Profiel `voice` (Herkenning · Zang en roep) | "Hoge, korte contactroepjes, vaak ook van overtrekkende groepjes." | **C**: "Bekendste roep een hoog "plié-è"; zang snel en brabbelend, met imitaties van andere vogels." | VB |
| Profiel `habitat`, `status` (+ aantal, trend), `life` | habitat: winter bij elzen en berken, broedt bij naaldbomen; status: alleen voorkomen; life: voedsel, broeden en trek in het kort | **C/nieuw**: habitat volgens VB, SOV en Naturalis ("Mijdt grote open landschappen": VB). Aantal: 300–600 broedparen (2018–2020); winter 100.000–300.000; doortrek 50.000–200.000; in gunstige zaadjaren (1989, 1992) tot enkele duizenden paren; niet op de Rode Lijst. Trend: broedvogels sinds 1990 "significante toename, <5% per jaar", de laatste 12 jaar "geen significante aantalsverandering"; wintervogels sinds 1980 en de laatste 12 jaar "significante afname, <5% per jaar". Sovon noemt geen oorzaak. `life.broeden` noemt de eileg (SOV "eind maart tot juni, incidenteel tot augustus"); Leefwijze noemt het broedseizoen (VB "maart tot juni, incidenteel tot augustus") | SOV Trend, Aantallen en Broedbiologie; VB. VB noemt voor de broedvogel "laatste tien jaar lichte toename"; SOV "geen significante aantalsverandering" over 12 jaar. Het profiel volgt SOV (O, B32-7) |
| Profiel `caution`, `critical`, `similar`, `basis` | — | **B (ongewijzigd)** | `caution` noemt Groenling en Europese kanarie (vereist door `test_lookalike_r10`); BZH bevestigt: Groenling groter (14–15 cm), Citroensijs en Europese Kanarie zonder geel in de staartpennen. `similar` (Groenling, Putter, Europese Kanarie) en de suggestievolgorde ongewijzigd |
| `guideReview` | 12-11-2026, dimensions ['length'], similarSexes false | **B (ongewijzigd)** | Spanwijdte en gewicht blijven verborgen (B32-1/2) |
| Bronregister | — | **nieuw** NAT_SIJS (Naturalis), BTO_SIJS (EU · VK), MME_SIJS (EU · HU); `checked` 21-12-2026 voor VB_SIJS, BZH_SIJS en SOV_SIJS (url zonder slotstreep). BTO_SIJS en MME_SIJS dienen alleen als maatbron in dit dossier | — |

## 3. Bestaande vergelijkingen (beide richtingen, 320/390)

| Paar | Blokken | Route | Toets (alleen gelezen, niet gewijzigd) |
|---|---|---|---|
| Sijs ↔ Groenling (sp036) | volwassen mannetjes in rust; in vlucht; vrouwtje | Sijs: eerste suggestie Groenling · Groenling: eerste suggestie Sijs | Past bij de nieuwe teksten: fijne, spitse snavel tegen forse kegelsnavel; gele dwarsband tegen geel langs de buitenste handpennen (B30); donkere flankstrepen |
| Sijs ↔ Putter (sp037) | mannetjes in rust; juvenielen in rust; in vlucht | Sijs: "Wijzig soort" → kiezer → Putter · Putter: eerste suggestie Sijs | Past bij de goedgekeurde B31-R1-tekst ("brede gele vleugelband", "zonder rood masker") en bij de Sijs-teksten ("gele vleugelstreep op zwarte vleugel"; juveniel "Bruinig en duidelijk gestreept") |

- Rollen (Mannetje, Vrouwtje, In vlucht, Juveniel), getoonde soorten, eerste suggestie en de top acht van de kiezer zijn vóór = na in alle 8 opnamen (4 richtingen × 320/390).
- Er is geen vergelijkingsblok met de Europese Kanarie; die blijft alleen in `similar` en `caution`. VB noemt ook Kleine en Grote Barmsijs als verwarringssoorten; daarvoor bestaat geen blok (B32-11).
- De vergelijkingsknoppen tonen "Foto ontbreekt". Dat is een bestaande mediaregel buiten deze ronde.

## 4. Schermbewijs (lokaal Chromium, 320 en 390)

Route: Soorten → zoeken "Sijs" → lijstrij sp038 → soortkaart → tab. Het script is `b32/script/capture.py` (afgeleid van B31). Het opent alle kaarten en accordeons onder Herkenning, Leefwijze en Waar, en legt de feitentegels op Overzicht vast. Vóór = `734a56f`, na = kandidaat. Bestanden: `b32/voor`, `b32/na` (veldbewijs- en vergelijking-JSON plus schermen).

| Scherm | Na (320 en 390) |
|---|---|
| Overzicht | Nieuwe Snel herkennen. Tegels: "Lengte ca. 11–12 cm · Broedperiode maa – jun" (was "apr – jul"). Spanwijdte en gewicht blijven verborgen; geen badge "Man en vrouw lijken op elkaar" |
| Herkenning | Mannetje, Vrouwtje en Juveniel nieuw; **Jaarling nieuw**. Meer kenmerken (samenvatting, kernkenmerken, geslacht, leeftijd) nieuw en onderling gelijk geformuleerd. Zang en roep: "Bekendste roep een hoog "plié-è"; …" |
| Leefwijze → Broeden | "apr–jul" → "maart tot juni, incidenteel tot augustus"; maandbalk "maart, april, mei, juni". Tegels: Eieren "Meestal 4–5" · Broedduur 11–14 dagen (ongewijzigd) · Jongen in nest "13–16 dagen; daarna nog wekenlang gevoerd door beide ouders" · Broedsels 1–2 (ongewijzigd). Status en trend en Voedsel, broeden en trek (accordeons) nieuw |
| Waar | Nieuwe verspreidingstekst; Leefgebied in detail nieuw; kaart en filter (alleen "bos") gelijk |
| Onzichtbaar | De stemtekst uit Leefwijze ("tsee zi") staat vóór en na op geen scherm (B20-7) |
| Overlap | "Langs het water", "acrobatisch", "Hoge, korte contactroepjes", "heldergele accenten" en "apr–jul" staan op geen scherm meer. "Eerstejaars", "plié-è", "300–600", "Veluwe", "elzensingels" en "maart tot juni" staan nu wel op het scherm. "Europese kanarie" staat er vóór en na |
| Overloop / fouten | 0 paginafouten; geen overloop vóór of na, op alle tabbladen |

## 5. Kaart

Buiten deze ronde. De 597-diff toont dat kaartdata en kaartlogica ongewijzigd zijn. Er is geen nieuwe GBIF-telling uitgevoerd (B01-8).

## 6. Controles

| Controle | Uitkomst |
|---|---|
| 597-vergelijking t.o.v. `734a56f` (`b32/diff597.json`) | 597 = 597. Gewijzigd: soortrecord sp038 (`fieldmarks`, `plumage.adult_m/adult_f/juv/jaarling`, `distribution`), Leefwijze sp038 en profiel sp038 (`summary`, `keyMarks`, `detail`, `voice`, `habitat`, `status`, `life`). Bronregister: VB_SIJS, BZH_SIJS, SOV_SIJS, NAT_SIJS, BTO_SIJS, MME_SIJS. Vergelijkingsdata gelijk, suggesties 0/597 gewijzigd, kaart gelijk |
| Generatoren | `build_life.py`: 301 soorten. `build_knowledge.py`: 108 profielen, 547 bronnen; `--check` gelijk aan de bron |
| Node | 76/76 PASS bij de eerste run, waaronder `test_lookalike_r10` (Europese kanarie in `caution`; Sijs ↔ Putter wederzijds) |
| Browser | Vaste reeks 14/14 PASS. 13 bij de eerste run in één sequentiële reeks: kennisbaseline_browser, soortaudit_browser (o.a. Sijs-vergelijkingen met Putter en Groenling), species_data, species_detail, shared_species_detail, species_catalog_baseline, guide_search_update, lookalike_r11, f3_rev2_r01, species_redesign, season_filter, fot_wee_ux en guide_3d_comparison. `aviandra_month_map` faalde in de reeks op de bekende flake (r. 106) en slaagde bij één losse herhaling. **Extra:** `test_lookalike_r10_browser.py` (Putter, Sijs, Kneu) faalt in `open_pair` r. 25 (`#sdPanel-herkenning .sd-cmp-panel` voor de partner niet gevonden), met dezelfde fout ook op de basis `734a56f`. De fout bestond dus al en ligt buiten deze ronde (B32-13; zelfde patroon als B30-12). Testartefacten zijn teruggezet |
| CI | zie PR-rij B32 |

## 7. Open punten B32

| ID | Punt | Eerstvolgende controle |
|---|---|---|
| B32-1 | Spanwijdte 20–23 cm verborgen; alleen MME (Hongarije) geeft een spanwijdte | maatbesluit B20-1 |
| B32-2 | Gewicht verborgen; de datawaarde "10–18 g" komt niet overeen met MME 11–18 g (man en vrouw) of BTO 11,4–14,9 g (5e–95e percentiel, VK) | maatbesluit B20-1 |
| B32-3 | Juveniele staart: "geel op vleugel en staart" is in B32-R1 uit de soortteksten gehaald (§8). Alleen birdspot.co.uk noemt geel aan de basis van de buitenste staartpennen bij juvenielen; dat is te weinig leeftijdsspecifiek bewijs. Vleugel nu "vaak bleke gele vleugelstreep" | leeftijdsspecifieke bron |
| B32-4 | BZH zegt niet of de geslachtscriteria ook bij juvenielen werken en beschrijft geen jeugdkleed (Aragón) | bron |
| B32-5 | Broedperiode: Overzicht toont maandbereik "maa – jun" (weergavegrens zoals B30-14); "incidenteel tot augustus" staat alleen in de Leefwijze-tekst | eigenaarbesluit (weergave) |
| B32-6 | Leefgebiedfilter alleen "bos"; SOV en VB noemen buiten de broedtijd ook stedelijk groen, tuinen en parken, beplanting in boerenland en elzensingels | eigenaarbesluit |
| B32-7 | Strijdig of niet overgenomen: VB "soms in kolonieverband tot ongeveer twintig paar" tegen SOV "in Nederland solitair, mogelijk met uitzondering van incidenteel voorkomende piekjaren" (R1: Gedrag nu "doorgaans solitair"); VB "laatste tien jaar lichte toename" tegen SOV "geen significante aantalsverandering" (12 jaar) | eigenaarbesluit |
| B32-8 | `keyMarks[0]` "compact lichaam" staat niet letterlijk in de bronnen (ongewijzigd) | bron |
| B32-9 | `nameEN` niet tegen IOC getoetst | taxonomiecontrole |
| B32-10 | VB_EUROKANARIE niet opnieuw gelezen (in `caution` en `similar`) | toets bij Europese Kanarie (sp300) |
| B32-11 | VB noemt Kleine en Grote Barmsijs als verwarringssoorten; geen vergelijkingsblok | vergelijkingsronde |
| B32-12 | Leesstatus: ANWB NOT TESTED | — |
| B27-8 | CI `species-data` r. 149 (Kuifeend-thumbnail): ook op `734a56f` (run 50911492699/job/157157065768) en `46e4930` (run 51014039020/job/157497207376) | testherstel apart besluit |
| B30-12 | `tests/test_lookalike_r09_browser.py` faalt lokaal op het Huismus-paneel (bestaand) | testherstel apart besluit |
| B32-13 | `tests/test_lookalike_r10_browser.py` faalt lokaal in `open_pair` (r. 25: oud `.sd-cmp-panel`-paneel in Herkenning niet gevonden), ook op de basis `734a56f` (bestond al; geen onderdeel van de vaste 14 browsertests) | testherstel apart besluit |
| B32-14 | CI op de B31-afronding `734a56f` (alleen documentatie): behalve `species-data` r. 149 (B27-8) faalde ook `live` ("Birdspot feature reconciliation (live URL)", gepubliceerde site 1.27.31). Eerste run: de live-URL opende niet binnen 90 s (F00) → één keer herhaald: lokale checkout 14 PASS / 0 FAIL; live-URL 9 PASS / 5 FAIL, met F09 ("Vergelijken in beide richtingen", "Element is not attached to the DOM") naast de verwachte F01, F03, F04 en F11. Run 50911492124/job/157162727632. De job slaagde op `a123918` en `85a8458`. Geen uitzondering vastgelegd | eigenaarbesluit (CI live-URL) |
| B01-8 | Kaart niet opnieuw tegen GBIF getoetst | kaartherbouw |

Teller: technisch getoetst **38** · eigenaar geaccepteerd 37 · 0 volledig geverifieerd. Volgende ID: sp039 (Kneu).

## 8. Revisie R1 (eigenaar 22-12-2026)

| | |
|---|---|
| Opdracht | Drie goedgekeurde correcties voor sp038: (1) mannetje, (2) juveniel, (3) broeden en gedrag |
| Basis | `1055e2d3cbc883d9143140ec7560f45cafe75b16`. Bij de start stond lokaal op `a123918` (oude werkruimte); remote en PR-head stonden op `1055e2d`. Lokaal is een voorouder: fast-forward zonder verlies, daarna lokaal = remote = PR-head. Writerclaim actief; werkboom schoon |

### Bronbewijs (gelezen 22-12-2026)

| Bron | Vindplaats | Passage | Populatie / grens |
|---|---|---|---|
| Naturalis, Birds of Europe, *Carduelis spinus* (NAT_SIJS) | https://birds-europe.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/taxon.php?id=131026 → **Field characters** | "Male easy to identify by green and yellow plumage, black head and chin, and yellow wing bar, rump and sides of tail base." · "Juvenile even more streaked and with less yellow." | Europa. Noemt de vleugelstreep alleen bij het mannetje; geen kleurnuance voor juvenielen |
| birdspot.co.uk, Siskin Identification Guide | https://www.birdspot.co.uk/bird-identification/siskin → **What do Siskins look like?**, alinea juvenielen | "Juvenile siskins are similar to females but are duller overall." · "The wing bars are pale." | VK, niet-gespecialiseerde gidssite. Dezelfde alinea noemt geel aan de basis van de buitenste staartpennen; die claim is niet overgenomen (B32-3). Identificatiebron voor de bleke juveniele vleugelstreep |
| BirdGuides, Eurasian Siskin, European Serin and Citril Finch photo ID guide | birdguides.com/articles/eurasian-siskin-european-serin-and-citril-finch-photo-id-guide | **niet bereikbaar** via WebFetch (client_error); zoekfragment noemt juvenielen "much paler and browner … narrow wing-bars", maar het fragment is niet aan een soortparagraaf te koppelen | niet gebruikt |
| Sovon (SOV_SIJS) | https://stats.sovon.nl/stats/soort/16540 → **Broedbiologie** | "Eileg van eind maart tot in juni, incidenteel tot in augustus." · "In het buitenland soms in kleine los-vaste kolonies, maar in Nederland solitair," "mogelijk met uitzondering van incidenteel voorkomende piekjaren." | Nederland. **Mogelijke uitzondering in piekjaren** vastgelegd; aantallen hangen af van de zaadzetting van naaldbomen (tot enkele duizenden paren in 1989 en 1992) |

### Wijzigingen

| Veld (scherm) | Oud | Nieuw |
|---|---|---|
| 1 · `fieldmarks` (Snel herkennen) | "…Mannetje geelgroen met zwarte kruin en kin; … juveniel nog sterker gestreept en minder geel." | "…Mannetje geelgroen met zwarte kruin en meestal een zwarte kin; … juveniel sterker gestreept dan het vrouwtje, met minder geel en een vaak bleke gele vleugelstreep." |
| 1+2 · profiel `summary` (Meer kenmerken) | "Mannetjes hebben een zwarte kruin en kin; vrouwtjes en juvenielen zijn grijsgroener en sterker gestreept." | "Mannetjes hebben een zwarte kruin en meestal een zwarte kin; vrouwtjes zijn grijsgroener en sterker gestreept; juvenielen zijn nog sterker gestreept, met minder geel en een vaak bleke gele vleugelstreep." |
| — · `plumage.adult_m` (Mannetje) | ongewijzigd: "…zwarte kruin en meestal een zwarte kin (in de herfst met grijze veertoppen)…" | Snel herkennen en samenvatting sluiten hierop aan; de nuance over grijze veertoppen staat in Mannetje en `detail[0]` |
| 2 · `plumage.juv` (Juveniel) | "Nog sterker gestreept dan het vrouwtje, op kop en onderzijde, en met minder geel; wel geel op vleugel en staart." | "Sterker gestreept dan het vrouwtje, op kop en onderzijde, met minder geel en een vaak bleke gele vleugelstreep." Staartclaim vervallen |
| 2 · profiel `detail[1]` (leeftijd) | "Juvenielen zijn nog sterker gestreept dan vrouwtjes en hebben minder geel. …" | "Juvenielen zijn nog sterker gestreept dan vrouwtjes, met minder geel en een vaak bleke gele vleugelstreep. …"; rest ongewijzigd |
| 3 · Leefwijze `period` (Broeden) | "maart tot juni, incidenteel tot augustus" | "vanaf eind maart tot in juni, incidenteel tot in augustus". `months` "mrt-jun" ongewijzigd → overzichtstegel blijft "maa – jun" |
| 3 · profiel `life` (broeden) | "…Eileg van eind maart tot juni, incidenteel tot augustus." | "…Eileg vanaf eind maart tot in juni, incidenteel tot in augustus." |
| 3 · Leefwijze `behaviour` (Gedrag) | "…Broedt in Nederland solitair" | "…Broedt in Nederland doorgaans solitair" |

Samenhang juveniel: Snel herkennen, Juveniel, `summary` en `detail[1]` noemen nu alle drie dat de jonge vogel sterker gestreept is, minder geel heeft en een vaak bleke gele vleugelstreep. Geen van die velden noemt nog geel in de juveniele staart. `keyMarks[1]` ("geel aan stuit en staartzijden") en de eerste zin van Snel herkennen beschrijven de soort, niet de juveniel, en zijn ongewijzigd. Het bestaande vergelijkingsblok "Putter en Sijs · juvenielen in rust" ("Gele streep met donkere tekening") bevat geen staartclaim en is ongewijzigd.

### Controle

| | |
|---|---|
| 597-vergelijking t.o.v. `1055e2d` (`b32/r1/diff597.json`) | 597 = 597. Soortrecord sp038: `fieldmarks`, `plumage.juv`. Leefwijze sp038: `period`, `behaviour`. Profiel sp038: `summary`, `detail`, `life`. Bronregister ongewijzigd. Vergelijkingsdata gelijk, suggesties 0/597, kaart gelijk |
| Schermbewijs 320/390 (`b32/r1/voor`, `b32/r1/na`) | Route: Soorten → zoeken "Sijs" → lijstrij sp038. Snel herkennen, Juveniel, Meer kenmerken, Broeden (tekst + accordeon) en Gedrag tonen de nieuwe tekst op beide breedtes. Mannetje is vóór = na en sluit aan. Overzichtstegel "Broedperiode maa – jun" blijft. De oude formuleringen staan op geen scherm meer. Waar vóór = na. Sijs ↔ Groenling en Sijs ↔ Putter in beide richtingen (8 opnamen): data gelijk, schermen ≤ 2/255. 0 paginafouten; overloop vóór = na |
| Generatoren | `build_life.py`: 301 soorten. `build_knowledge.py`: 108 profielen, 547 bronnen; `--check` gelijk aan de bron |
| Node | 76/76 PASS (lokale `.claude/`-map tijdens de reeks opzij gezet; zie B29-R1) |
| Browser | 14/14 PASS. `aviandra_month_map` faalde in de reeks op de bekende flake (r. 106, `verify_month_and_return`) en slaagde bij de eerste losse herhaling |
| CI | 63/64 op `46e49307ce3629e5ba8499f10d9fa1c40e58b6da`. `species-data`: maandkaarttest (r. 106) PASS in CI; `test_personal_guide.py:149` bereikt en FAIL op de Kuifeend-thumbnail (B27-8): https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/51014039020/job/157497207376. `live` (gepubliceerde site) PASS. Geen herstarts |

## 9. Eigenaarakkoord B32 (22-12-2026)

| | |
|---|---|
| Besluit | Eigenaar accepteert B32 sp038 Sijs, inclusief R1, als **cataloguscheckpoint** op `46e49307ce3629e5ba8499f10d9fa1c40e58b6da` na de onafhankelijke eindcontrole van B32-R1 |
| Gecontroleerd vóór vastleggen | Lokaal = remote = PR-head #490 = `46e49307ce3629e5ba8499f10d9fa1c40e58b6da`; writerclaim Claude actief, alleen deze tak; werkboom schoon |
| CI-uitzondering | GitHub 63/64 op `46e49307ce3629e5ba8499f10d9fa1c40e58b6da`. De eigenaar staat 63/64 **eenmalig en uitsluitend toe voor de catalogusacceptatie van deze commit**. De uitzondering geldt niet voor latere commits, appintegratie of release |
| CI-uitslag | `species-data`: de maandkaarttest (`test_aviandra_month_map.py`, r. 106) **slaagde**; `test_personal_guide.py:149` is daarna bereikt en faalde op de Kuifeend-thumbnail (B27-8). Controle op de gepubliceerde site (`live`, Birdspot feature reconciliation) **slaagde**. De eerdere F09-observatie op `734a56f` blijft onder B32-14 |
| B27-8 (open) | Run https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/51014039020/job/157497207376 toegevoegd. Testherstel blijft open (apart besluit) |
| Open (gedocumenteerd) | B32-1 t/m B32-14, B27-8, B30-12 en B01-8 |
| App | sp038 in de wachtrij voor de volgende geautoriseerde appintegratie (met sp023–sp037). Geen appintegratie in deze ronde |
| Teller | **38/597 eigenaar geaccepteerd** · 0 volledig geverifieerd · release HOLD |
| Datawijziging | geen |
