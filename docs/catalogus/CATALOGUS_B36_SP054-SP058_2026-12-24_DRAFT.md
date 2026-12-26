# Cataloguscontrole 597 · B36 · sp054 Heggenmus t/m sp058 Fluiter

| | |
|---|---|
| Opdracht | Eigenaar 24-12-2026: B36, sp054 t/m sp058, volgens cataloguswerkwijze §7.1 |
| Tak / PR | `claude/aviandra-catalogus-b01-20261207` · #490 (concept) · writerclaim Claude actief |
| Basis en herstelpunt | `7de7ca450f930c79f4969ef31950f7446cba6975` (testherstel-afronding, CI 64/64). Lokaal = remote = PR-kop; werkboom schoon |
| Soorten | Uit register (`volgende_id` sp054) en `species.js`: sp054 Heggenmus, sp055 Winterkoning, sp056 Tjiftjaf, sp057 Fitis, sp058 Fluiter |
| Omvang | Alleen deze vijf: `species.js`, Leefwijze, kennisprofielen en bronregister (5 nieuw, 12 bijgewerkt). `guideReview` bijgewerkt bij sp056 en sp057, nieuw bij sp058. Ongewijzigd: vergelijkingsdata, suggesties, kaart, statusvelden, media, audio, tests, generatoren, `APP_VERSION` |
| Status | **KANDIDAAT**, wacht op onafhankelijke eindcontrole en Kevins acceptatie. Teller 53/597 geaccepteerd. Geen CI-uitzondering. #511, appintegratie, merge, deployment, vaste alias en publieke vrijgave HOLD. TH-1 buiten deze ronde |

## 1. Bronnen

Gelezen 24-12-2026. **Leeswijze:** de pagina's zijn opgehaald met WebFetch, dat een samenvatting teruggeeft en niet de volledige brontekst. Voor de eindcontrole blijft de bron zelf leidend. "Kopie" is een door WebFetch opgeslagen eerdere versie van de pagina.

| Code | Vindplaats | Reikwijdte | Peildatum |
|---|---|---|---|
| VB_HEGM, VB_WINTERKONING, VB_TJIF, VB_FITIS, VB_FLUITER | Vogelbescherming Vogelgids, `…/vogelgids/vogel/<naam>` | Nederland | kopie 23-12-2026; Fluiter live |
| SOV_HEGM (10840), SOV_WINTERKONING (10660), SOV_TJIF (13110), SOV_FITIS (13120), SOV_FLUITER (13080) | Sovon, `https://stats.sovon.nl/stats/soort/<code>` | Nederland | live; **Heggenmus kopie 09-10-2026, Fitis kopie 16-10-2026** |
| BZH_HEGM, BZH_WINTERKONING; nieuw BZH_TJIF, BZH_FITIS, BZH_FLUITER | Blasco-Zumeta & Heinze, `…/specie_files/<code>_ENG_…_aranzadi.pdf` | Aragón, Europa | kopie 19-12 (Heggenmus), 23-12 (Tjiftjaf), 20-12 (Fluiter); overige live |
| NABU_FLUITER (nieuw) | NABU, `…/vogelportraets/waldlaubsaenger` | Duitsland | live |
| RSPB_WINTERKONING (nieuw) | RSPB, `…/birds-and-wildlife/wren` | Verenigd Koninkrijk | live |
| MME Fluiter | `https://mme.hu/en/magyarorszagmadarai/madaradatbazis-physib` | Hongarije | live; alleen dossier (B36-10) |
| BG_CHIFF, RSPB_HEGM, BTO Tjiftjaf | — | — | **niet opnieuw gelezen**; steunen op eerdere controle (10-, 16- en 6-11-2026) |
| GBIF, ANWB, audio | — | — | **NOT TESTED** (B36-13) |

Aantallen hebben steeds deze perioden: broedparen 2018–2020, winter 2012/13–2014/15, doortrek 2007/08–2011/12.

### 1.1 Bronnotities

**Heggenmus.** VB: 13–14,5 cm; blauwgrijze kop en borst; hele land behalve grote open landbouwgebieden in Groningen en Friesland; eind april tot in augustus; 2, soms 3 legsels van 3–6; 11–13 d; 11–13 d; stabiel. Sovon: 175.000–225.000 paren, winter 300.000–600.000, doortrek 200.000–1.000.000; broed- en wintertrend − < 5%/jaar (sinds 1990 resp. 1980 en laatste 12 jaar); eileg begin april–eind juni, piek tweede helft april en mei; 2–3 broedsels, meestal 4–6; schaarser in noordoosten. BZH: 13–15 cm; mannetje meestal loodgrijzer, door overlap niet bruikbaar; juveniel gestreepte kop en borst.

**Winterkoning.** VB: 9–10,5 cm; half april–juli, 2 legsels van 5–7; 13–15 d; 15–19 d; mosnest met zijopening, mannetje bouwt er meerdere; insecten, spinnen, rupsen, larven, zaden; samen slapen niet vermeld, roep niet beschreven. Sovon: 410.000–630.000 paren, winter 1–2 miljoen; broed + < 5%/jaar sinds 1990, − laatste 12 jaar; winter − sinds 1980 en 12 jaar; eileg begin april–begin juli; naam *Nannus troglodytes*. BZH: 9–10 cm; geslachten gelijk; juveniel minder contrastrijk. RSPB: roep luid "tic-tic-tic"; één geval van meer dan 60 vogels in een nestkast.

**Tjiftjaf.** VB: 11–12 cm; half april–eind juni, 2 legsels van 5–6; 13–15 d; 14–16 d; trek begin augustus–half oktober; terug april–half mei. Sovon: 310.000–500.000 paren, winter 1.000–2.000, doortrek 50.000–200.000; broed + < 5%/jaar; winter geen trend sinds 1981; meestal 4–6 eieren; 14–15 d; terug vanaf maart. BZH: 11–12 cm; geslachten gelijk; donkere poten.

**Fitis.** VB: 11–12,5 cm; vanaf eind april, 1 legsel van 4–8; 12–14 d; 12–16 d; Afrika ten zuiden van de Sahel. Sovon: 130.000–220.000 paren, doortrek 50.000–200.000; − < 5%/jaar (sinds 1990 en 12 jaar); eileg begin mei tot in juni, meestal 5–7. BZH: 10–12 cm; geslachten gelijk; eerste najaar egaal geel op keel, borst en buik, met overlap.

**Fluiter.** VB: 12 cm; mei t/m juli, doorgaans 1 legsel van 5–7; 12–13 d; 11–12 d; half september alle vogels weg. Sovon: 1.500–2.600 paren, doortrek 100–500; − < 5%/jaar sinds 1990, laatste 12 jaar geen significante verandering; meestal 5–8 eieren; hogere gronden van Oost-, Midden- en Zuid-Nederland; wegtrek waarschijnlijk juli–half augustus. BZH: 12–13 cm; geslachten gelijk. NABU: 11–12,5 cm; roep "djü". MME: 12 cm, 19–24 cm, 8–12 g.

## 2. Wijzigingen per veld (oud → nieuw)

**C** gecorrigeerd/aangevuld · **B** bevestigd · **O** open (§7).

### 2.1 sp054 Heggenmus (*Prunella modularis*)

| Veld | Oud | Nieuw | Bron · bewijsgrens |
|---|---|---|---|
| `fieldmarks`, `plumage.*`, lengte ca. 13–15 cm, eieren, broedduur, broedsels, voedsel, geluid | — | **B** | VB, BZH |
| `distribution` | Heel Nederland … | **C**: vrijwel heel Nederland, talrijkst in bebouwing met groen, schaarser in noordoosten en grote open landbouwgebieden | Sovon, VB |
| Periode + maanden | eind april–augustus; apr-aug | **C**: begin april tot eind juni; apr-jun | Sovon eileg (O, B36-2) |
| Nestjongen | 11–12 | **C: 11–13** | VB, Sovon |
| Nest, trek | algemeen | **C**: lager dan 2 meter; herkomst wintervogels | Sovon, VB |
| Profiel | — | **C**: geslacht (overlap), habitat, aantal, trend, broeden, trek, open | BZH, Sovon, VB |

### 2.2 sp055 Winterkoning (*Troglodytes troglodytes*)

| Veld | Oud | Nieuw | Bron · bewijsgrens |
|---|---|---|---|
| `fieldmarks`, `plumage.*`, lengte ca. 9–10 cm, eieren, broedsels | — | **B** | VB, BZH |
| `distribution` | rietkragen | **C**: plekken met dekking, moerassen | VB |
| Periode + maanden | apr–jul | **C**: begin april tot begin juli (tegel gelijk) | Sovon eileg (O, B36-5) |
| Broedduur · nestjongen | 14–16 · 15–18 | **C: 13–15 · 15–19** | VB, Sovon |
| Nest, voedsel, gedrag | wal, klimop of holte; muisachtig | **C**: volgens bron | VB |
| Trek | groepjes slapen samen in een nestkast | **C**: vervallen, vervangen door doortrek | VB, Sovon (O, B36-4) |
| Roep | "tek-tek" | **C**: luid, herhaald "tik" | alleen RSPB, Britse context (O, B36-14) |
| Profiel | — | **C**: roep, habitat, aantal, broed- en wintertrend, broeden, trek, open | Sovon, VB, RSPB |

### 2.3 sp056 Tjiftjaf (*Phylloscopus collybita*)

| Veld | Oud | Nieuw | Bron · bewijsgrens |
|---|---|---|---|
| `fieldmarks`, `plumage.adult_m`, `distribution`, periode, broedduur, nestjongen, broedsels, voedsel, gedrag, geluid | — | **B** | VB, Sovon, BZH |
| Lengte | 11–12 cm | **C: ca. 11–12 cm** | §1.1: VB en BZH 11–12 (was één uitgever) |
| Eieren | 5–6 | **C: 4–6** | Sovon (O, B36-7) |
| Trek | "in zachte winters" | **C**: periode, bestemming en terugkeer; "zachte winters" niet teruggevonden | VB, Sovon |
| Profiel | — | **C**: geslacht, lengte, habitat, aantal, trend, broeden, trek, open | Sovon, VB, BZH |

### 2.4 sp057 Fitis (*Phylloscopus trochilus*)

| Veld | Oud | Nieuw | Bron · bewijsgrens |
|---|---|---|---|
| `fieldmarks`, `plumage.adult_m`, eieren, broedduur, nestjongen, broedsels, voedsel, gedrag, geluid | — | **B** | VB, Sovon |
| Lengte | 11–12,5 cm | **C: ca. 11–12 cm** | §1.1: VB 11–12,5 en BZH 10–12 (gemiddeld 10,5–12,25) |
| `plumage.juv` | leeg | **C**: eerste najaar vaak egaal geel; leeftijd niet altijd te zien | BZH; BG_CHIFF (eerdere controle) |
| Man en vrouw gelijk | niet vermeld | **C**: vermeld | BZH |
| `distribution` | ook boerenland | **C**: schaars in open boerenland | VB |
| Periode + maanden | vanaf eind april; apr-jun | **C**: begin mei tot in juni; mei-jun | Sovon eileg (O, B36-8) |
| Trek | ten zuiden van de Sahara | **C**: ten zuiden van de Sahel (nu gelijk aan profiel) | VB |
| Profiel | — | **C**: lengte, leeftijd, geslacht, habitat, doortrek, trend, broeden, trek, open | Sovon, VB, BZH |

### 2.5 sp058 Fluiter (*Phylloscopus sibilatrix*)

| Veld | Oud | Nieuw | Bron · bewijsgrens |
|---|---|---|---|
| `fieldmarks` | "brede gele wenkbrauw" | **C**: "gele wenkbrauw"; breedte niet teruggevonden | VB, NABU |
| Lengte 11–13 cm | — | **ongewijzigd, gemarkeerd voor besluit**. §1.1 geeft nu ca. 12–13 cm (BZH 12–13, NABU 11–12,5). De oude band omvat beide bronnen | O, B36-1 |
| Spanwijdte 19–24 cm, gewicht 8–13 g | zichtbaar zonder bron | **C: verborgen** via `guideReview.dimensions:['length']`; waarden bewaard | alleen MME (O, B36-10) |
| `distribution` | Veluwe, Utrecht en Brabant; afnemend | **C**: hogere gronden van Oost-, Midden- en Zuid-Nederland | Sovon |
| Periode + maanden | mei–jun | **C**: mei tot en met juli; mei-jul | alleen VB (O, B36-9) |
| Eieren · broedduur · nestjongen | 5–7 · 12–14 · 11–13 | **C: 5–8 · 12–13 · 11–12** | Sovon, VB |
| Nest, voedsel, gedrag, trek, geluid | rupsen; "sip-sip-sip-sirrrr" | **C**: volgens bron; niet teruggevonden claims vervallen | VB, NABU (roep) |
| Profiel | — | **C**: geslacht, leeftijd, roep, lengte, aantal, trend, voedsel, broeden, open; verschillen lengte en verspreiding bijgewerkt | Sovon, VB, BZH, NABU |

## 3. Samenhang leeftijd, geslacht en seizoen

| Soort | Snel herkennen ↔ kleedkaarten ↔ profiel ↔ vergelijkingen |
|---|---|
| Heggenmus | "Bij volwassen vogels" grijze kop en borst; juveniel minder grijs en gestreept, overal gelijk (#171, #172, #173, #175) |
| Winterkoning | Geslachten gelijk; juveniel minder contrastrijk (#173, #174) |
| Tjiftjaf | Geslachten gelijk; geen veldkenmerk voor jeugdkleed in de bronnen, dus geen kleedkaart (B36-11) |
| Fitis | Geel in het eerste najaar staat nu in kleedkaart en profiel, met dezelfde overlapgrens; sluit aan op de uitzondering bij de Fluiter |
| Fluiter | Geslachten gelijk; leeftijd alleen aan slijtage van veren, daarom alleen in het profiel (B36-11) |

## 4. Bestaande vergelijkingen (beide richtingen, 320/390)

`vergelijkingsdiff.json`: 211 = 211 blokken, **0 cellen** gewijzigd. Alle 48 vastgelegde trajecten vóór = ná (rollen, soorten en volledige paneeltekst), 0 fouten.

| Paar | Toets |
|---|---|
| Heggenmus ↔ Huismus, Ringmus, Winterkoning, Roodborst | Heggenmuskant in lijn met VB en BZH. Roodborst getoetst in B35; Huismus en Ringmus in B33/B34 |
| Winterkoning ↔ Boomkruiper | Winterkoningkant in lijn met VB en BZH; Boomkruiper niet opnieuw getoetst (sp066) |
| Tjiftjaf ↔ Fitis | Zang, vleugelpunt en poten in lijn met VB en BZH |
| Fitis ↔ Fluiter, Tjiftjaf ↔ Fluiter | Kleurcontrast en zang in lijn met VB, BZH en NABU |

## 5. Schermbewijs (lokaal Chromium, 320 en 390)

Script `b36/script/capture.py <root> <voor|na> <outdir> <SID>`; vóór op een worktree van `7de7ca4`, ná op de kandidaat. Alleen **lokaal** bewijs; preview en toestel NOT TESTED. Leesbaar: `b36/{voor,na}/*.json`. PNG's: `b36/schermbewijs-b36.zip` met manifest en `b36/zipcontrole.json`.

0 paginafouten, geen document- of paneeloverflow. Gewijzigde overzichtstegels:

| Soort | Vóór | Ná |
|---|---|---|
| Heggenmus | broedperiode apr – aug | apr – jun |
| Tjiftjaf | 11–12 cm | ca. 11–12 cm |
| Fitis | 11–12,5 cm · apr – jun | ca. 11–12 cm · mei – jun |
| Fluiter | 11–13 cm · 19–24 cm · 8–13 g · mei – jun | 11–13 cm · mei – jul |

## 6. Diff en controles

- `b36/diff597.json` tegen `7de7ca4`: 597 = 597; records, Leefwijze en profielen alleen sp054–sp058; vergelijkingsdata, suggesties en kaart gelijk.
- `build_knowledge.py --check` OK (108 profielen, 578 bronnen); `apply_status.py`, `apply_plumage.py` en `showcase/build.py` zonder extra wijziging.

| Controle | Uitkomst |
|---|---|
| Node `tests/*.mjs` | 76/76 PASS. Eerste run 75/76: `test_lookalike_r16.mjs` legt de lengte van de Fluiter vast; de lengtewijziging is teruggedraaid, de test niet aangepast (B36-1) |
| Vaste browserset (14) | 14/14 PASS in één run, inclusief `aviandra_month_map` |
| f3_rev2_r13, r14, r15, r16, r16b, r18 | PASS |
| species-data: persoonlijke gids en de 12 stappen erna; `species_approved_designs` | lokaal alle PASS |
| lookalike_r15, r16 | FAIL, identiek op basis `7de7ca4` (vergelijkingspaneel niet gevonden); r15 bekend (B35-17), r16 nieuw geregistreerd (B36-15). r09, r10, r12–r14 niet opnieuw gedraaid |
| Testartefacten | teruggezet |
| PR-diff vóór push | 2.831 → **2.861** bestanden tegen merge-base `9a90191` (grens 3.000); 224 PNG's gebundeld |
| CI op de eind-SHA | zie PR-rij B36 |

## 7. Open punten B36

| Code | Soort | Punt |
|---|---|---|
| **B36-1** | Fluiter | **Besluit Kevin.** Lengte 11–13 → ca. 12–13 cm voldoet aan §1.1, maar `tests/test_lookalike_r16.mjs` r. 37 en 39 leggen 11–13 cm en het open lengteverschil vast, met als reden "één uitgever". Die reden geldt niet meer. Wijzigen vraagt akkoord om alleen deze twee verwachtingen aan te passen |
| B36-2 | Heggenmus | Periode: VB eind april tot in augustus, Sovon eileg april–juni (app). Eieren: VB 3–6 (app), Sovon meestal 4–6 |
| B36-3 | Heggenmus | Trend: VB stabiel, Sovon lichte afname (app) |
| B36-4 | Winterkoning | Samen slapen in koude winters: alleen één Brits geval (RSPB); niet meer zichtbaar. ANWB-vraag |
| B36-5 | Winterkoning | Start: VB half april, Sovon begin april (app). Trend: VB geen verandering, Sovon toename en recent afname (app). Statusveld "Standvogel" noemt geen doortrek; apart besluit |
| B36-6 | Winterkoning | Sovon gebruikt *Nannus troglodytes*; app houdt *Troglodytes troglodytes*. Apart besluit over de naamlijst |
| B36-7 | Tjiftjaf | Eieren VB 5–6, Sovon meestal 4–6 (app); broedduur VB 13–15 (app), Sovon 14–15 |
| B36-8 | Fitis | Start: VB eind april, Sovon begin mei (app) |
| B36-9 | Fluiter | Sovon geeft geen legdata; periode alleen VB. Vertrek: VB half september, Sovon juli–half augustus; statusveld april–augustus ongewijzigd, noemt ook geen doortrek (100–500). Apart besluit |
| B36-10 | Fluiter | Spanwijdte en gewicht alleen bij MME (8–12 g, app-data 8–13 g); verborgen |
| B36-11 | Tjiftjaf, Fluiter | Geen in het veld zichtbaar jeugdkleed in de bronnen. ANWB-vraag |
| B36-12 | sp054–sp057 | Spanwijdte en gewicht staan in de data maar zijn verborgen; niet getoetst |
| B36-13 | alle | ANWB, audio en GBIF NOT TESTED |
| B36-14 | Winterkoning | Roep alleen bij RSPB (Britse context) |
| B36-15 | tests | `test_lookalike_r16_browser.py` vindt het vergelijkingspaneel van sp057 (Fitis) niet; identiek op basis (zelfde patroon als B35-17) |
| Overgeërfd | — | TH-1 (aparte appfout), B35-10, B35-12, B35-17, B34-21, B30-12, B32-13, B33-12, B34-18, B01-8 |

## 8. Vragen aan Kevin: fysieke ANWB-gids

Graag titel, editie, paginanummer en de exacte tekst of een foto van:

1. **Winterkoning**: roep, en gedrag in koude winters zoals samen slapen (B36-4, B36-14).
2. **Tjiftjaf en Fluiter**: jeugdkleed of eerste najaarskleed (B36-11).
3. **Fluiter**: lengte, spanwijdte en gewicht als die er staan (B36-1, B36-10).

## 9. ANWB-broncontrole (25-12-2026) · kandidaat, KLAAR VOOR CONTROLE

Aangeleverd door Kevin; Claude heeft de gids niet zelf gezien. Editie en ISBN ontbreken overal, paginanummers bij Winterkoning en Fluiter. Deze aanvulling gaat voor op de regels over ANWB in §1, §2, §7 en §8.

| Soort | Veld | Toegevoegd | Zichtbaar op 320 en 390 px |
|---|---|---|---|
| sp055 | profiel `voice` (alarm), `life.voice` | Bij onraad een harde ratel en een harde, herhaalde klik, soms in dezelfde reeks. | ja: Herkenning → Zang en roep |
| sp056 | profiel `voice` (roep), `life.voice` | Jonge vogels roepen in de late zomer en het najaar soms 'hiep'. Dat kan lijken op de roep van de Siberische Tjiftjaf. | **afgeschermd door de bestaande opnames**: pas na een tik op **i** in Zang en roep |
| sp058 | profiel `detail` (kleed) | De eerste-wintervogel op een gidsplaat heeft lichte tertialranden en een donkere oogstreep met een hoekig uiteinde. Dit beschrijft de afgebeelde vogel; bepaal de leeftijd er niet mee. | ja: Herkenning → Meer kenmerken → Uitgebreide herkenning |

De app toont `life.voice` niet als er een profieltekst is; die is gelijk bijgewerkt. Bronnen, open punten en bronverschillen in het profiel zijn niet zichtbaar in de app.

**Bronadres.** De bestaande controle KB-02 eist voor elke profielbron een https-adres. Een papieren gids heeft dat niet. De drie ANWB-bronnen verwijzen daarom naar `ANWB_GIDSVRAGEN_2026-12-25.md`, met de vermelding dat het een bronverslag is. De controle is niet aangepast.

### 9.1 Besluit B36-1 · lengte Fluiter volgens §1.1

Bereiken: BZH 12–13, NABU 11–12,5, ANWB 11–12,5 cm. Vogelbescherming geeft alleen 12 cm en telt niet mee.

| Keuze | Gemiddelde | Uitkomst |
|---|---|---|
| A. ANWB telt zelfstandig mee | 11,33–12,67 | **ca. 11–13 cm** |
| B. ANWB en NABU tellen als één herkomst | 11,5–12,75 | **ca. 12–13 cm** |

ANWB is formeel een andere uitgever dan NABU en telt volgens KV-13 mee. De bereiken zijn wel identiek. Zonder colofon is niet uit te sluiten dat ze dezelfde herkomst hebben. **Advies: A**, voorlopig; het colofon bevestigt of weerlegt dit. Beide keuzes wijken af van de vastgelegde waarde "11–13 cm" en vragen akkoord voor `tests/test_lookalike_r16.mjs` r. 39; r. 37 alleen als het bronverschil lengte uit het profiel verdwijnt. Tot het besluit blijven lengte, test, spanwijdte en gewicht ongewijzigd.

### 9.2 Punten

- Inhoudelijk bevestigd: B36-14.
- Open: B36-1 (besluit), B36-4 (samen slapen), B36-10, B36-11 (Tjiftjaf: jeugdkleed en eerste najaarskleed; Fluiter: juveniel kleed en leeftijdskenmerken).
- Bewijs: `anwb-r1/`.
