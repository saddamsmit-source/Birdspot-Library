# Cataloguscontrole 597 · B35 · sp049 Grote Lijster t/m sp053 Roodborsttapuit

| | |
|---|---|
| Opdracht | Eigenaar 23-12-2026: B35, sp049 t/m sp053, volgens cataloguswerkwijze §7.1 |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief |
| Basis | `9ff9c707870d0a06079b440f50f41a4f7278f716` (B34-afronding). Lokaal = remote = PR-kop; werkboom schoon |
| Soorten | Uit register (`volgende_id` sp049) en `species.js`: sp049 Grote Lijster, sp050 Roodborst, sp051 Zwarte Roodstaart, sp052 Blauwborst, sp053 Roodborsttapuit |
| Omvang | Alleen deze vijf: `species.js`, Leefwijze, kennisprofielen (niet sp052) en bronregister (1 nieuw, 10 bijgewerkt). Ongewijzigd: vergelijkingsdata, suggesties, kaart, `guideReview`, statusvelden, media, audio, tests, generatoren, `APP_VERSION` |
| Status | **GEACCEPTEERD ALS CATALOGUSCHECKPOINT** op B35-R2 `f3c8c1fa2e2ad4b31594772e04b044f388e8357d` (eigenaar 23-12-2026, na onafhankelijke eindcontrole; §11), inclusief B35, B35-R1 (§9) en B35-R2 (§10). CI 63/64 met eenmalige uitzondering uitsluitend voor deze catalogusacceptatie (B27-8). 53/597 geaccepteerd; B36, #511, appintegratie, merge, deployment, vaste alias en publieke vrijgave HOLD |

## 1. Bronnen

Gelezen 23-12-2026. **Leeswijze:** de pagina's zijn opgehaald met WebFetch, dat een samenvatting van de pagina teruggeeft en niet de volledige brontekst. Voor de eindcontrole blijft de bron zelf leidend.

| Code | Bron en vindplaats | Reikwijdte | Peildatum / opmerking |
|---|---|---|---|
| VB_GROTE_LIJSTER, VB_ROODBORST, VB_ZWARTE_ROODSTAART, VB_ROODBORSTTAPUIT; Blauwborst alleen dossier | Vogelbescherming Vogelgids, `…/vogelgids/vogel/<naam>` | Nederland | live; Roodborst opgeslagen kopie van 22-12-2026 |
| SOV_GROTE_LIJSTER (12020), SOV_ROODBORST (10990, nieuw), SOV_ZWARTE_ROODSTAART (11210), SOV_ROODBORSTTAPUIT (11390); Blauwborst 11060 alleen dossier | Sovon, `https://stats.sovon.nl/stats/soort/<code>` | Nederland | live; **Roodborst kopie van 22-10-2026, Roodborsttapuit kopie van 09-10-2026** |
| BZH_GROTE_LIJSTER, BZH_ZWARTE_ROODSTAART, BZH_ROODBORSTTAPUIT; Blauwborst alleen dossier (`11060_ENG_Luscinia_svecica_aranzadi.pdf`) | Blasco-Zumeta & Heinze | Aragón, Europa | live |
| BZH_ROODBORST | `blascozumeta.wimbitek.com` | — | **niet bereikbaar**; steunt op de controle van 12-11-2026 (B35-7) |
| Naturalis Blauwborst | Birds of Europe, `taxon.php?id=130851` | Europa | live; alleen dossier |
| MME Blauwborst | `https://mme.hu/en/magyarorszagmadarai/madaradatbazis-lussve` | Hongarije | live; één uitgever; alleen dossier |
| GBIF | — | taxonomie | **NOT TESTED**: niet bereikbaar vanuit deze omgeving (B35-19) |
| ANWB | — | — | **NOT TESTED**; vragen aan Kevin in §8 |

Aantallen hebben steeds deze perioden: broedparen 2018–2020, winter 2012/13–2014/15, doortrek 2007/08–2011/12.

### 1.1 Bronnotities

**Grote Lijster.** VB: groter en bleker dan Zanglijster, rondere vlekken, lichte ondervleugel, lichtere oorstreek, vrij lange staart met witte hoekjes; 27–28 cm; zang als Merel maar luider, rollender, eenvoudiger; harde ratel; regenwormen, slakken, kevers, in herfst/winter bessen en zaden; vanaf eind maart, meestal twee legsels van 3–5; 13–15 d; 12–15 d; nest hoog in boom, met modder; trek half september–half november, terug eind februari/half maart–eind april. Sovon: 8.700–10.500 paren, winter 5.000–20.000, doortrek 10.000–50.000; broed- en wintertrend − < 5%/jaar (sinds 1990 resp. 1980 en laatste 12 jaar); Kwetsbaar (2017); eileg half maart–juni, piek april; één of twee broedsels, meestal 4 eieren; lichte voorkeur naaldbos, ontbreekt in grote boomloze gebieden in west en noord, schaars stedelijk. BZH: 26–27 cm; witte ondervleugeldekveren; geslachten gelijk; juveniel sterk licht gevlekt boven met lichte schachtstrepen op dekveren; eerstejaars ruigrens en puntige staartpennen, volwassen geen ruigrens en afgeronde staartpennen.

**Roodborst.** VB: oranjerode borst en gezicht, lichte onderbuik; geslachten gelijk; jong lichtbruin gevlekt; 12,5–14 cm; april t/m juli, twee legsels van 5–7; 12–15 d; 13–15 d; nest op of laag boven de grond; deel trekt augustus–november naar Spanje/Portugal; stabiel sinds 1990. Sovon (kopie): 300.000–430.000 paren, winter 500.000–1.000.000, doortrek 200.000–1.000.000; broedtrend + < 5%/jaar (sinds 1990 en 12 jaar); winter + sinds 1980, − < 5%/jaar laatste 12 jaar; Rode Lijst "-"; najaarstrek vooral half september–eind oktober. Legbegin staat alleen in een grafiek.

**Zwarte Roodstaart.** VB: man zwart-grijs met witte vleugelvlek, vrouw roetkleurig bruingrijs, roestrode staart; 13–14,5 cm; vanaf half april, meestal twee, soms drie legsels van 4–7; 12–14 d; 15–17 d; sterke toename afgelopen decennia, vlakt af, in oosten matig negatief. Sovon: 14.000–22.000 paren, winter 100–400, doortrek 500–2.000; sinds 1990 geen significante verandering, laatste 12 jaar + < 5%/jaar; Rode Lijst "-"; eileg half april–juni, piek eerste helft mei; één of twee broedsels, meestal 4–6; aankomst half maart–eind april, vertrek vooral september–oktober. BZH: 13–15 cm; juvenielen en veel eerstejaars mannetjes als vrouwtje, dan niet te seksen; eerstejaars ruigrens.

**Blauwborst.** VB: blauwe kin en borst met witte vlek (*cyanecula*), daaronder zwarte band, dunnere witte band, roestbruine vlek; zeldzame doortrekker met oranje vlek, vooral uit Scandinavië; vrouwtje zonder blauw, lichte wenkbrauw; oranjebruine staartbasis, brede zwarte eindband; 13–14 cm; april–juli; één of twee legsels van 3–7; 12–14 d; 13–14 d; van de Rode Lijst geschrapt. Sovon: 13.000–17.000 paren; + < 5%/jaar (sinds 1990 en 12 jaar); eileg eind april–half juni, vooral mei; meestal 4–7; terug vanaf half maart, vertrek eind juli–half september; Laag-Nederland, moeras met opslag en agrarisch land met sloten, op hogere gronden lokaal hoogveen, natte heide, beekdalen. BZH: 13–14 cm; vrouwtje witachtige keel, geen of weinig blauw; volwassen man in herfst witachtige keel met blauwe waas. Naturalis: 14 cm; juveniel als jonge Roodborst maar veel donkerder met roodbruine staartbasis. MME: 14 cm; 20–22 cm; man 15–25 g, vrouw 15–22 g.

**Roodborsttapuit.** VB: man zwarte kop, witte halszijden, witte stuitvlek, feloranje borst; vrouw oranje borst, bruin gestreept boven; beide wit op de bovenvleugel; jong lichter bruin; 11,5–13 cm; vanaf maart, tot drie legsels, meestal 4–6; 14–15 d; 13–16 d; vertrek september–oktober, eerste terug in februari. Sovon (kopie): 18.000–22.000 paren, winter 200–1.000; broedtrend + > 5%/jaar sinds 1990, + < 5%/jaar laatste 12 jaar; winter ++ sinds 1983; Rode Lijst "-"; eileg half maart–eind juli; twee tot drie broedsels, meestal 3–6; twee waarden voor de nestjongenperiode. BZH: 13–15 cm; man witte stuitvlek, vrouw zonder; Paapje heeft witte wenkbrauw, witte staartbasis en gevlekte stuit; eerstejaars ruigrens.

## 2. Wijzigingen per veld (oud → nieuw)

**C** gecorrigeerd/aangevuld · **B** bevestigd · **O** open (§7).

### 2.1 sp049 Grote Lijster (*Turdus viscivorus*)

| Veld | Oud | Nieuw | Bron · bewijsgrens |
|---|---|---|---|
| `fieldmarks`, `plumage.*`, lengte ca. 27–28 cm, Kwetsbaar | — | **B** | VB 27–28, BZH 26–27; Sovon |
| `distribution` | Loofbossen en parkachtige omgevingen heel NL | **C**: bos, bosranden, boerenland met bomen; ontbreekt in grote open gebieden west/noord, schaars in steden | Sovon |
| Leefwijze periode | mrt–jun | **C**: half maart tot in juni, piek april (tegel gelijk) | Sovon (O, B35-1) |
| Broedduur · nestjongen | 12–15 · 14–16 | **C: 13–15 · 12–15** | VB, Sovon |
| `eggs` 3–5, `broods` 1–2 | — | **B** | VB, Sovon (O, B35-1) |
| Nest, voedsel, gedrag, trek, geluid | boomvork; maretak, lijsterbes; verdedigt eigen bessenstruik; "Standvogel"; "weemoediger" | **C**: tekst volgens bron; niet teruggevonden claims vervallen | VB, Sovon (O, B35-2, B35-3) |
| Profiel | — | **C**: leeftijd, habitat, aantal, trend, voedsel, trek, open | Sovon, VB, BZH |

### 2.2 sp050 Roodborst (*Erithacus rubecula*)

| Veld | Oud | Nieuw | Bron · bewijsgrens |
|---|---|---|---|
| `fieldmarks`, `plumage.*`, lengte ca. 13–14 cm, broedgegevens, `redList` null | — | **B** | VB, Sovon |
| `distribution` | Bossen met ondergroei, parken en tuinen … | **C**: bijna overal waar bomen staan; talrijkst in bos met struiken en kruiden | Sovon, VB |
| Voedsel, trek | algemeen | **C**: insecten en spinnen genoemd; trekperiode en herkomst wintervogels | VB |
| Profiel | — | **C**: habitat, aantal, trend, broeden, trek, open | Sovon, VB (O, B35-5, B35-6) |

### 2.3 sp051 Zwarte Roodstaart (*Phoenicurus ochruros*)

| Veld | Oud | Nieuw | Bron · bewijsgrens |
|---|---|---|---|
| Lengte ca. 13–15 cm, `adult_m`, `adult_f` | — | **B** | VB, BZH |
| `fieldmarks`, `plumage.juv` | vrouwtje en jong grauwbruin | **C**: ook veel eerstejaars mannetjes | BZH |
| `distribution` | Steden, industrieterreinen en kustgebieden; gefragmenteerd | **C**: vrijwel overal bij gebouwen; dichtheid hoogst in oosten | Sovon, VB |
| Leefwijze periode + maanden | apr–aug | **C**: half april tot juni, piek eerste helft mei; apr-jun | Sovon eileg |
| Nestjongen · broedsels | 12–19 · 2–3 | **C: 15–17 · 1–2, soms 3** | VB, Sovon (O, B35-8) |
| Voedsel, gedrag, trek, geluid | zang voor zonsopkomst; knisperend papier | **C**: volgens bron; niet teruggevonden claims vervallen. Pin "schaars, vooral in zachte winters" intact | VB, Sovon (O, B35-9) |
| Profiel | — | **C**: geslacht en leeftijd eerstejaars, habitat, aantal, trend, broeden, trek, open | BZH, Sovon, VB |

### 2.4 sp052 Blauwborst (*Luscinia svecica*)

| Veld | Oud | Nieuw | Bron · bewijsgrens |
|---|---|---|---|
| `fieldmarks` | "Mannetje blauw keel met rood-witte vlek …" | **C**: meestal witte middenvlek; vrouwtje en gezamenlijke kenmerken toegevoegd | VB, Naturalis, BZH |
| Lengte | 13–15 cm | **C: ca. 13–14 cm** | §1.1: VB en BZH 13–14 |
| Spanwijdte 20–22 cm | — | **B**, alleen MME (O, B35-10) | MME |
| Gewicht | 14–22 g | **C: 15–25 g** | alleen MME, geslachten samen (O, B35-10). **Teruggedraaid naar 14–22 g in B35-R1 (§9.1)** |
| `plumage.adult_m`, `adult_f`, `juv` | "rode of witte middenvlek", "bovenside", "Gestreept bruin" | **C**: banden, witte vlek bij NL-broedvogels, najaarskeel; vrouwtje; juveniel als jonge Roodborst maar donkerder | VB, BZH, Naturalis (juveniel alleen Naturalis; O, B35-12) |
| `distribution` | Noord- en Midden-NL | **C**: Laag-Nederland, op hogere gronden plaatselijk | Sovon |
| Leefwijze | apr–jul · 5–6 · 13–14 · "dziep-dziep" · kale modder | **C**: eind april tot half juni (apr-jun) · 4–7 · 12–14; nest, voedsel, gedrag, trek en zang volgens bron | Sovon; VB (periode april–juli, eieren 3–7) |
| `status`, `months` mrt-sep, `broods` 1–2, nestjongen 13–14, `redList` null | — | **B** | Sovon, VB |
| Kennisprofiel | geen | **niet toegestaan** (KB-01: geen gidsfoto); aantallen en trend alleen in §1.1 (O, B35-11) | — |

### 2.5 sp053 Roodborsttapuit (*Saxicola rubicola*)

| Veld | Oud | Nieuw | Bron · bewijsgrens |
|---|---|---|---|
| Lengte ca. 12–14 cm | — | **B** | VB 11,5–13, BZH 13–15 |
| `fieldmarks`, `plumage.*` | alleen mannetje; geen vleugel of stuit | **C**: vrouwtje; wit in de vleugel bij beide; witte stuitvlek alleen bij het mannetje | VB, BZH |
| `distribution` | Veluwe, kust en agrarische randen | **C**: hoge zandgronden, kust, Waddeneilanden, Zeeland | Sovon, VB |
| Leefwijze periode + maanden | mrt–aug | **C**: half maart tot eind juli; mrt-jul | Sovon eileg |
| Eieren · broedduur | 4–6 · 13–14 | **C: 3–6 · 14–15** | Sovon; VB (O, B35-13) |
| Gedrag, trek, geluid | wipt met de staart; strenge winters dunnen uit | **C**: volgens bron; niet teruggevonden claims vervallen | VB, Sovon (O, B35-14) |
| Profiel | — | **C**: geslacht, leeftijd, habitat, aantal, trend, broeden, open | BZH, Sovon, VB |

## 3. Samenhang leeftijd, geslacht en seizoen

| Soort | Snel herkennen ↔ kleedkaarten ↔ profiel ↔ vergelijkingen |
|---|---|
| Grote Lijster | Geslachten gelijk en juveniel licht gevlekt boven, overal gelijk (#154, #155) |
| Roodborst | Geslachten gelijk; juveniel zonder oranje borst (#169, #170, #171, #187) |
| Zwarte Roodstaart | Bruin kleed ook bij eerstejaars mannetjes; caution, detail, juv en tip #177 zeggen hetzelfde |
| Blauwborst | Kleedkaarten en Snel herkennen op elkaar afgestemd; seizoen (najaarskeel) bij het mannetje |
| Roodborsttapuit | Wit in de vleugel bij beide, stuitvlek alleen man; sluit aan op #170 en #187 |

## 4. Bestaande vergelijkingen (beide richtingen, 320/390)

`vergelijkingsdiff.json`: 211 = 211 blokken, **0 cellen** gewijzigd. Alle 24 vastgelegde trajecten vóór = ná (rollen, soorten en volledige paneeltekst), 0 fouten. Sp050 ↔ sp053 staat in beide soortbestanden.

| Paar | Toets |
|---|---|
| Grote Lijster ↔ Zanglijster | Vlekvorm, rugkleur en ondervleugel in lijn met VB en BZH |
| Roodborst ↔ Heggenmus | Roodborstkant in lijn met VB; Heggenmus niet opnieuw getoetst (sp054) |
| Roodborst ↔ Roodborsttapuit | Oranje vlak en witte vleugelvlek in lijn met VB en BZH |
| Zwarte ↔ Gekraagde Roodstaart | Zwarte Roodstaart in lijn met VB en BZH; Gekraagde alleen via BZH (bruine bovendelen, beige onderdelen) |
| Roodborsttapuit ↔ Paapje | Alleen algemene tekst; het vergelijkingsscherm noemt geen concreet verschil, het kennisprofiel wel (B35-15) |
| Blauwborst | Geen bestaande vergelijking of suggestie (B35-11) |

## 5. Schermbewijs (lokaal Chromium, 320 en 390)

Script `b35/script/capture.py <root> <voor|na> <outdir> <SID>`; vóór op een worktree van `9ff9c70`, ná op de kandidaat. Alleen **lokaal** bewijs; preview en toestel NOT TESTED. Leesbaar: `b35/{voor,na}/*.json`. PNG's: `b35/schermbewijs-b35.zip` met manifest en `b35/zipcontrole.json`.

0 paginafouten, geen document- of paneeloverflow. Overzichtstegels ná: Zwarte Roodstaart broedperiode apr – jun (was aug); Blauwborst ca. 13–14 cm, 15–25 g, apr – jun; Roodborsttapuit maa – jul (was aug); Grote Lijster en Roodborst gelijk. Het tegellabel "Verspreiding" breekt op 320 px midden in het woord (bekend, B34-18).

## 6. Diff en controles

- `b35/diff597.json` tegen `9ff9c70`: 597 = 597; records en Leefwijze alleen sp049–sp053; profielen alleen sp049, sp050, sp051, sp053; vergelijkingsdata, suggesties en kaart gelijk.
- `build_knowledge.py --check` OK (108 profielen, 572 bronnen); `apply_status.py` zonder statuswijziging.

| Controle | Uitkomst |
|---|---|
| Node `tests/*.mjs` | 76/76 PASS |
| Vaste browserset (14) | 14/14 PASS; `aviandra_month_map` r.106 eerste run FAIL, eerste herhaling PASS (B33-13). Alle tests zijn (opnieuw) gedraaid op de definitieve teksten |
| f3_rev2_r12, r13, r14 · lookalike_r43 | PASS |
| lookalike_r09, r10, r12, r13, r14, r15 | FAIL, identiek op basis `9ff9c70`; r13–r15 nieuw geregistreerd (B35-17) |
| Testartefacten | teruggezet |
| PR-diff vóór push | 2.766 → **2.796** bestanden tegen merge-base `9a90191` (204 onder de grens van 3.000); 200 PNG's gebundeld |
| CI op de eind-SHA `ffb7083` | 63/64, 51 workflows gestart; `species-data` FAIL `test_personal_guide.py:149` (B27-8), https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/51366057279/job/158698440614; 12 latere stappen overgeslagen, lokaal 12/12 PASS |

CI op de basis `9ff9c70` (B34-afronding): 63/64, 51 workflows gestart; `species-data` FAIL `test_personal_guide.py:149` (B27-8), https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/51311406870/job/158511248197; `rb02` na één herstart PASS.

## 7. Open punten B35

| Code | Soort | Punt |
|---|---|---|
| B35-1 | Grote Lijster | Broedplaats: VB loofbomen, Sovon lichte voorkeur naaldbos. Broedsels: VB meestal twee, Sovon één of twee. Start: VB eind maart, Sovon half maart |
| B35-2 | Grote Lijster | **Afgehandeld in B35-R1 (§9.2)** met RSPB; maretak blijft niet zichtbaar. Eerder: verdedigen van een bessenstruik en eten van maretak/lijsterbes niet teruggevonden; niet meer zichtbaar. ANWB-vraag |
| B35-3 | Grote Lijster | Statusveld "Standvogel" noemt geen doortrek (10.000–50.000); apart besluit |
| B35-4 | Grote Lijster | Einde najaarstrek: VB half november; Sovon noemt vooral de eerste helft van oktober |
| B35-5 | Roodborst | Trend sinds 1990: VB stabiel, Sovon lichte toename (app) |
| B35-6 | Roodborst | Statusveld noemt geen doortrek (200.000–1.000.000); apart besluit |
| B35-7 | Roodborst | BZH niet bereikbaar; opnieuw lezen |
| B35-8 | Zwarte Roodstaart | Trend, broedsels en eieren verschillen tussen VB en Sovon; app volgt Sovon, met "soms 3" van VB |
| B35-9 | Zwarte Roodstaart | Statusveld noemt geen doortrek (500–2.000); zang voor zonsopkomst niet teruggevonden |
| B35-10 | Blauwborst | Zichtbare spanwijdte en gewicht alleen MME; gewicht 14–22 → 15–25 g. **B35-R1 (§9.1):** gewicht terug naar 14–22 g, niet geverifieerd, besluit Kevin; spanwijdte ongewijzigd, één zelf gelezen uitgever. **B35-R2 (§10):** beide tegels verborgen zolang dit punt openstaat |
| B35-11 | Blauwborst | Geen gidsfoto: geen kennisprofiel (KB-01) en geen vergelijkingen |
| B35-12 | Blauwborst | Juveniel kleed alleen bij Naturalis. ANWB-vraag |
| B35-13 | Roodborsttapuit | Eieren VB 4–6, Sovon 3–6 (app); broedduur alleen VB; Sovon tegenstrijdig over nestjongen |
| B35-14 | Roodborsttapuit | Herkomst overwinteraars onzeker (Sovon); staartwippen niet teruggevonden |
| B35-15 | Roodborsttapuit | **Afgehandeld in B35-R1 (§9.3).** Vergelijking met Paapje noemt in het vergelijkingsscherm geen concreet verschil; aanvullen vraagt een apart besluit |
| B35-16 | sp049, 050, 051, 053 | Spanwijdte en gewicht staan in de data maar zijn in de app verborgen; deze ronde niet getoetst |
| B35-17 | tests | lookalike_r13–r15_browser vinden een vergelijkingspaneel niet; identiek op basis (zelfde patroon als B33-12) |
| B35-18 | alle | ANWB en audio NOT TESTED |
| B35-19 | alle | GBIF-naamcontrole NOT TESTED; namen komen overeen met VB, Sovon en (waar gelezen) BZH |
| Overgeërfd | — | B34-21 (aparte appopdracht), B27-8, B30-12, B32-13, B33-12, B33-13, B34-18, B01-8 |

## 8. Vragen aan Kevin: fysieke ANWB-gids

**Sinds B35-R1 staat alleen vraag 1 open, beperkt tot het juveniele kleed van de Blauwborst (B35-12).** Vraag 2 en 3 zijn vervallen.

Graag titel, editie, paginanummer en de exacte tekst of een foto van:

1. **Blauwborst**: juveniel kleed, en lengte, spanwijdte en gewicht als die er staan (B35-10, B35-12).
2. **Grote Lijster**: wintergedrag bij bessen, zoals het verdedigen van een struik of boom (B35-2).
3. **Roodborsttapuit en Paapje**: het verschil tussen vrouwtjes en jonge vogels (B35-15).

## 9. B35-R1 · drie gerichte correcties (eigenaar 23-12-2026)

Basis en herstelpunt: `ffb7083856e47dd11f114f331e6685f62ba6c9f1`. Alleen B35-10, B35-2 en B35-15. De statusvelden (B35-3, B35-6, B35-9) blijven open. Bronnen gelezen op 23-12-2026 via WebFetch-samenvattingen.

### 9.1 B35-10 · Blauwborst: gewicht en spanwijdte per maat getoetst aan KV-13

KV-13 vraagt minstens twee waarden van verschillende uitgevers.

| Bron | Gewicht | Spanwijdte | Telt voor KV-13 |
|---|---|---|---|
| MME BirdLife Hungary (`madaradatbazis-lussve`) | man 15–25 g, vrouw 15–22 g | 20–22 cm | ja, uitgever 1 |
| BTO BirdFacts | gemiddelde ± SD met **5e–95e percentiel**: volwassen 14,1–20,4 g (N=63), man 14,3–21 g (36), vrouw 13,9–18,9 g (27), juveniel 13,5–25 g (53) | niet vermeld | nee: andere meetmaat, geen minimum–maximum |
| Madeira Birds, met verwijzing "Hume, 2002" | 15–23 g | 20–22 cm | nee: overgenomen waarde, oorspronkelijke publicatie niet gelezen |
| Hume, R. (2002), *RSPB Complete Birds of Britain and Europe*, Dorling Kindersley, Londen, 480 p. | **NOT TESTED** | **NOT TESTED** | nee: passage niet in te zien via Google Books |

De titel van Hume volgt uit de literatuurlijst van Madeira Birds. In de zoekresultaten staat een volledige pdf van het boek op een cursusserver (opencourses.ionio.gr). Omdat niet vaststaat dat die kopie rechtmatig openbaar is, is hij niet geopend.

| Maat | Uitkomst | Zichtbaar in de app |
|---|---|---|
| **Gewicht** | **Onvoldoende onderbouwd.** Eén bruikbare uitgever (MME). De verruiming naar 15–25 g voldoet niet aan KV-13 en is teruggedraaid | **14–22 g** (waarde van vóór B35). **Niet geverifieerd; gemarkeerd voor besluit Kevin** |
| **Spanwijdte** | **Nog onvoldoende onderbouwd.** MME 20–22 cm; Hume noemt volgens Madeira Birds hetzelfde, maar is niet zelf gelezen. Geen tegenspraak | 20–22 cm, ongewijzigd. Wordt pas voldoende met de gelezen passage uit Hume (editie en pagina) |

Rekenvoorbeeld voor het besluit: als Hume 15–23 g zelf wordt bevestigd, geeft §1.1 met MME (15–25 g, geslachten samen) ca. 15–24 g.

### 9.2 B35-2 · Grote Lijster: bessen verdedigen

| Veld | Nieuw | Bron · bewijsgrens |
|---|---|---|
| Leefwijze `behaviour` | + "Kan in de winter een hulst of lijsterbes vol bessen verdedigen tegen andere vogels" | RSPB, Mistle Thrush (`RSPB_GROTE_LIJSTER`, nieuw): bewaakt in de winter vaak hulst of lijsterbes en verjaagt onder meer Merel en Koperwiek. **Britse context**; geen Nederlandse bron |
| Profiel `life` | + gedragsregel met Merel en Koperwiek als voorbeeld | idem |
| Profiel `open` | bijgewerkt: Britse context; maretak niet teruggevonden en niet zichtbaar | — |

### 9.3 B35-15 · Roodborsttapuit ↔ Paapje

Aangepast in het kennisprofiel van sp053 (`similar.why` en het bestaande kritische kenmerk). Het vergelijkingsscherm toont die tekst in beide richtingen en bij elke rol. Geen nieuw vergelijkingsblok; `guideComparisons.js` is ongewijzigd.

Nieuwe tekst: "Paapje heeft in elk kleed een opvallende lichte wenkbrauw en in vlucht wit aan de staartbasis. Het mannetje Roodborsttapuit kan ook wit tonen, maar dat zit op de stuit, boven de donkere staart."

| Kenmerk | Soort | Bruikbaar voor kleden | Kijkhoek | Bron · bewijsgrens |
|---|---|---|---|---|
| Opvallende lichte wenkbrauw | Paapje | alle; mannetje bijna wit, vrouwtje en onvolwassen beigewit | kop van opzij, ook in zit | VB Paapje (kopie van 16-11-2026); BZH 11393 (witte wenkbrauw). Kijkhoek is een afgeleide, geen broncitaat |
| Witte staartbasis | Paapje | alle | in vlucht of bij opengaande staart; in rust vaak bedekt | VB Paapje ("in vlucht", alle kleden, verschil met Roodborsttapuit); BZH 11393. "Opengaande staart" stond al in het profiel |
| Witte stuitvlek | Roodborsttapuit | alleen volwassen mannetje; ontbreekt bij het volwassen vrouwtje | bovenkant, boven de staart | VB Roodborsttapuit (kopie van 22-11-2026); BZH 11393. Zichtbaarheid in zit of vlucht staat niet in de bronnen |
| Donkere/bruine staart zonder witte basis | Roodborsttapuit | volwassen mannetje donker, vrouwtje bruin | als Paapje | BZH 11393 |
| Jonge Roodborsttapuit | — | **niet beschreven** in de bronnen voor wenkbrauw, stuit of staartbasis | — | vastgelegd in `open` van sp053 |

### 9.4 Bewijs en controles

- Schermbewijs 320/390, vóór op `ffb7083`, ná op de kandidaat: `b35/r1/{voor,na}/*.json`; 144 PNG's in `b35/r1/schermbewijs-b35-r1.zip` met manifest en `zipcontrole.json`. 0 paginafouten, geen overflow.
- `b35/r1/vergelijkingscontrole.json`: sp053 ↔ sp286 in beide richtingen met de nieuwe tekst bij alle vijf rollen; rollen, suggesties en navigatie gelijk. Controlepaar sp053 ↔ sp050 volledig gelijk.
- `b35/r1/diff597.json`: records alleen sp052 (`size`); Leefwijze alleen sp049; profielen alleen sp049 (`life`, `open`) en sp053 (`similar`, `critical`, `open`); suggesties en kaart gelijk.
- `b35/r1/vergelijkingsdiff.json`: 211 = 211 blokken, 0 cellen. De nieuwe tekst zit in het profiel en staat daarom in `vergelijkingscontrole.json`.
- `build_knowledge.py --check` OK (108 profielen, 573 bronnen). Node 76/76 PASS.
- Vaste browserset 14/14 PASS (`aviandra_month_map` direct). f3_rev2_r12–r14 en lookalike_r43 PASS. lookalike_r09, r10, r12–r15 FAIL, identiek op basis `ffb7083` (B30-12, B32-13, B33-12, B35-17).
- PR-diff vóór push: 2.819 bestanden (was 2.796; grens 3.000).
- CI op de B35-R1-eind-SHA `b094b9cb6098603b06f4cd07f2ed1eddbc362b08`: 63/64, 51 workflows gestart; species-data FAIL test_aviandra_month_map.py:106 (B33-13) in run https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/51379309187/job/158744556211 en na één herstart opnieuw (job 158771342206); 13 latere stappen overgeslagen, waaronder test_personal_guide.py (B27-8 niet getoetst), lokaal 13/13 PASS; lokaal herhaald: kandidaat 5/7 FAIL, basis ffb7083 4/7 FAIL; r2b PASS; geen CI-uitzondering.

### 9.5 Open na B35-R1

- **B35-10:** gewicht en spanwijdte Blauwborst; Kevin besloot in B35-R2 beide tegels te verbergen (§10).
- **ANWB-vraag:** alleen het juveniele kleed van de Blauwborst (B35-12).
- Statusvelden B35-3, B35-6 en B35-9, en alle overige punten uit §7.

## 10. B35-R2 · maattegels Blauwborst verborgen (eigenaar 23-12-2026)

Basis en herstelpunt: `b094b9cb6098603b06f4cd07f2ed1eddbc362b08`. Kevin geeft akkoord om bij sp052 de tegels Gewicht en Spanwijdte te verbergen zolang B35-10 openstaat.

| | |
|---|---|
| Methode | Bestaand veld `guideReview.dimensions` in `species.js`, zoals bij sp023 (gewicht niet getoond). `dimensionTiles` toont alleen de genoemde maten. Geen code gewijzigd |
| Wijziging | sp052 krijgt `guideReview` met `dimensions:['length']`, de geraadpleegde bronnen en een interne notitie. De app toont die notitie en bronnen niet |
| Zichtbaar | Lengte **ca. 13–14 cm** |
| Bewaard, niet zichtbaar | Spanwijdte 20–22 cm en gewicht 14–22 g in `size`; bronstatus **open** (B35-10). Verbergen is geen verificatie |
| Behouden | Correcties Grote Lijster (§9.2) en Roodborsttapuit ↔ Paapje (§9.3) |
| Blijft open | B35-10; B35-12 (ANWB-passage juveniele Blauwborst); overige punten uit §7 |

### 10.1 Bewijs (`b35/r2/`, lokaal, route Soorten → zoeken → Blauwborst)

| Breedte | Tegels vóór | Tegels ná | Hoogte tegelvak |
|---|---|---|---|
| 320 px | Lengte · Spanwijdte / Gewicht · Broedperiode | Lengte · Broedperiode (naast elkaar, elk 145 px) | 121 → 64 px |
| 390 px | Lengte · Spanwijdte / Gewicht · Broedperiode | Lengte · Broedperiode (naast elkaar, elk 177 px) | 121 → 64 px |

- Eén volle rij, geen lege plek en geen overloop. Posities per tegel staan in `voor/` en `na/` onder `tegelposities`. 0 paginafouten; Herkenning, Leefwijze en Waar vóór = ná.
- `diff597.json` tegen `b094b9c`: alleen sp052, alleen `guideReview`; Leefwijze, profielen, bronregister, suggesties en kaart gelijk. `vergelijkingsdiff.json`: 211 = 211 blokken, 0 cellen.
- 32 PNG's in `schermbewijs-b35-r2.zip` met manifest en `zipcontrole.json`.

### 10.2 Controles

- Node 76/76 PASS. Vaste browserset 14/14 PASS; `aviandra_month_map` 3/3 PASS. f3_rev2_r13 en r14 PASS. De bekende lookalike-uitvallers (r09, r10, r12–r15) zijn niet herhaald.
- De stappen die CI bij B33-13 of B27-8 overslaat, lokaal 13/13 PASS.
- PR-diff vóór push: 2.827 bestanden (was 2.819; grens 3.000).
- CI op de B35-R2-eind-SHA: zie §11. Testherstel van B33-13 en B27-8 blijft een apart besluit.

## 11. Eigenaarakkoord B35 (23-12-2026)

| | |
|---|---|
| Besluit | Kevin accepteert B35 inclusief B35-R1 en B35-R2, sp049 Grote Lijster, sp050 Roodborst, sp051 Zwarte Roodstaart, sp052 Blauwborst en sp053 Roodborsttapuit, als cataloguscheckpoint op exact `f3c8c1fa2e2ad4b31594772e04b044f388e8357d` |
| Onafhankelijke eindcontrole | B35-R2, volgens de eigenaaropdracht van 23-12-2026. Het controleverslag zelf staat niet in de repo |
| CI op deze SHA | **63/64**, alle 51 workflows gestart, geen herstart. `species-data` FAIL op `test_personal_guide.py:149` (Kuifeend, B27-8): https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/51396646111/job/158804874223. De maandkaarttest (B33-13) slaagde in dezelfde job. Daarna zijn 12 stappen **in CI overgeslagen** |
| Lokaal, afzonderlijk bewijs | De 12 overgeslagen stappen slaagden lokaal 12/12: kaartcellen, foto-feedback-API, soortgroepen, showcase (2), kaart K1–K6 (5), profiel/back-up, profiel K7. Dit vervangt de CI-uitslag niet |
| Uitzondering | CI 63/64 eenmalig toegestaan **uitsluitend** voor de catalogusacceptatie van `f3c8c1fa2e2ad4b31594772e04b044f388e8357d`. Geldt niet voor andere commits, ook niet voor deze documentatiecommit, en niet voor appintegratie of B36 |
| Testherstel | B27-8 en B33-13 blijven open; afzonderlijk eigenaarbesluit |
| Open punten | B35-10 blijft een open bronvraag, met gewicht en spanwijdte van Blauwborst verborgen. B35-12 blijft open voor de ANWB-passage over het juveniele kleed. Alle overige punten uit §7 blijven open, behalve B35-2 en B35-15 (afgehandeld in B35-R1) |
| Teller en wachtrij | 53/597 geaccepteerd, 53 behandeld; sp049–sp053 toegevoegd aan de appintegratiewachtrij (sp023–sp053); volgende soort sp054 |
| Release | B36, #511, APP_VERSION, appintegratie, merge, deployment en vaste alias HOLD |

De B27-8-run op `9ff9c70` stond sinds B35-R1 al bij ronde B34 in het register en is nu ook bij sp044–sp048 vastgelegd. CI op de afrondings-SHA staat in de PR-rij "B35-afronding".

## 12. ANWB-broncontrole Blauwborst (25-12-2026) · KLAAR VOOR CONTROLE

Bron: ANWB Vogelgids, p. 290–291. Aangeleverd door Kevin; Claude heeft de pagina's niet zelf gezien. **Editie en ISBN ontbreken** tot het colofon beschikbaar is.

| Veld | Oud | Nieuw |
|---|---|---|
| `plumage.juv` | Lijkt op een jonge Roodborst, maar is veel donkerder en heeft een roodbruine staartbasis. | Fijngevlekt en daardoor gemakkelijk te verwarren met een jonge Roodborst. Let op de roodbruine basis van de staart. |
| `guideReview.sources`, `note` | zes bronnen | ANWB toegevoegd, met ontbrekende editie |

- **B35-12 is inhoudelijk bevestigd.** "Veel donkerder" stond alleen bij Naturalis en is niet meer zichtbaar.
- De plaat toont ook een gevlekte en gestreepte borst; alleen in dit dossier.
- Lengte ca. 13–14 cm ongewijzigd; ANWB ondersteunt 13–14 cm. Spanwijdte en gewicht blijven verborgen (B35-10). Geen kennisprofiel (KB-01).
- Bewijs: `anwb-r1/`. Dezelfde velden staan in #517.
