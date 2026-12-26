# Testherstel B33-13 (maandkaart) en B27-8 (persoonlijke gids)

| | |
|---|---|
| Opdracht | Eigenaar 23-12-2026: beide terugkerende CI-fouten onderzoeken en de tests gericht herstellen, vóór B36 |
| Basis en herstelpunt | `77e20f031f45fb2c3e33b638be985b549b23d375` |
| Status | **GEACCEPTEERD** op `082a027e79335a07f7eb6c842020894db91c593a` (eigenaar 24-12-2026, na onafhankelijke eindcontrole; §5). **B33-13 en B27-8 HERSTELD.** TH-1 blijft open |
| Gewijzigd | `tests/test_aviandra_month_map.py`, `tests/test_personal_guide.py`, één regel in `.github/workflows/species-data-qa.yml`, dit dossier en het register. **Geen app-code, data of catalogusinhoud** |
| Release | B36, #511, appintegratie en uitrol HOLD. Teller 53/597 |

## 1. B33-13 · maandkaart, r.106

**Oorzaak: de test meet te vroeg.** Na terugkeer uit Vogelfotografie zet de app de focus meteen, en corrigeert daarna de scrollpositie met een ResizeObserver, terwijl kop en late kaartgegevens nog hun hoogte krijgen. De test mat één keer, direct na de focus.

| Meting op de basis | Uitkomst |
|---|---|
| 18 terugkeren per frame gevolgd (320, 390, 430 px) | tijdelijk 7,5 tot 42 px afwijking, gedurende circa 10–30 ms; eindstand altijd 0,0 px |
| Echte test met frame-meting op r.106, 20 terugkeren | 2× eerste meting +8 px (1366 px breed), daarna 0 px; 18× direct 0 px |
| Positie die de app bij de klik bewaart | gelijk aan de positie die de test vooraf mat |

De app herstelt dus de juiste positie; geen appfout. Zichtbaar kan de kaart bij terugkeer enkele frames verspringen.

**Herstel:** `settled_top` wacht per frame tot hoogte en positie drie frames gelijk zijn en de kaart haar hoogte van vóór de klik terug heeft. Daarna volgt één keer dezelfde assertie, met dezelfde grens van 2 px. De wachtfunctie beoordeelt de positie niet; blijft de kaart bewegen, dan faalt de test op een time-out.

**De test vangt echte fouten nog steeds:** app met 5 px afwijking FAIL; app zonder herstel FAIL.

## 2. B27-8 · persoonlijke gids, r.149

**Oorzaak: de testopzet kan offline geen gidsfoto laden, en de assertie zag dat maar soms.**

1. De test gaat offline met geblokkeerde service worker, en `page.route` schakelt in Chromium de HTTP-cache uit.
2. In Chromium 161 (CI) gaat de teruggezette gidsthumbnail dan naar het netwerk: `ERR_INTERNET_DISCONNECTED`. De app verwijdert de `<img>` en toont "Foto niet beschikbaar".
3. Tussen plaatsen en fout zit circa 20 ms. Keek de test in dat venster naar `src`, dan slaagde hij; daarna vond hij geen `<img>`. **Een geslaagde uitslag betekende dus niet dat de thumbnail zichtbaar was.**

| Onderscheid uit de opdracht | Uitkomst |
|---|---|
| Vertraagd laden | nee; de laadpoging mislukt definitief |
| Verouderde selector na hertekenen | nee; de locator zoekt steeds opnieuw, de `<img>` is weg |
| Werkelijk ontbrekende thumbnail | ja, maar alleen in deze testopzet; het bestand bestaat en was online geladen |

| CI-diagnose, Chromium 161, 10× per stand (https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/51438943670/job/158950955874) | Testuitslag | Thumbnail aan het eind |
|---|---|---|
| zoals de test: worker geblokkeerd, `page.route` | 5 PASS, 5 FAIL | **0/10 geladen** |
| zonder `page.route` | 10 PASS | 10/10 geladen |
| met service worker | 10 PASS | 10/10 geladen |

Lokaal (Chromium 159) trad de fout niet op, ook niet met CPU-vertraging, geheugendruk of vier tests tegelijk.

**Herstel:** de eerste context gebruikt de service worker, zoals de echte app, en herlaadt nadat die actief is. De controle is **strenger**: `src` moet de foto van sp092 zijn, de afbeelding moet decoderen, zichtbaar zijn en breedte hebben. Dat geldt ook voor de eigen foto (`blob:`). In de workflow draait deze stap ook als een eerdere stap faalt (`if: !cancelled()`); de job blijft dan rood.

**De test vangt echte fouten:** app met ontbrekende gidsfoto FAIL; app met foto van een andere soort FAIL, beide op de thumbnailcontrole.

## 3. Alle pogingen basis en kandidaat

| Test en omgeving | Basis `77e20f0` | Kandidaat |
|---|---|---|
| Maandkaart, lokaal, paren tegelijk | 3 PASS, **3 FAIL** (r.106: poging 1, 3, 5) | 6 PASS, 0 FAIL |
| Maandkaart, CI, paren tegelijk (https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/51440487492/job/158956243120) | 8 PASS, 0 FAIL | 8 PASS, 0 FAIL |
| Persoonlijke gids, CI, paren tegelijk (https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/51440487492/job/158956243422) | 5 PASS, **7 FAIL** (r.149: poging 1, 2, 3, 7, 8, 9, 12) | 12 PASS, 0 FAIL |
| Persoonlijke gids, lokaal | fout treedt niet op in Chromium 159 | 6 PASS, 0 FAIL |

Volledige CI op `910ce43` (zelfde tests en workflow als de eind-SHA): 64/64; species-data met alle stappen geslaagd: https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/51443446927/job/158966479031. CI op de eind-SHA: zie §5.

Bewijsgrens B33-13: in deze CI-reeks faalde ook de basis niet. Eerdere CI-fouten: runs 51379309187 (2×) en 51408651266. Een kleine reeks sluit een restkans niet uit.

De diagnose- en vergelijkingsjobs stonden tijdelijk in de workflow op `0c4be18` en `9385f5f` en zijn verwijderd. Geen tests overgeslagen, geen asserties versoepeld, geen retries of vaste sleeps toegevoegd.

## 4. Apart gevonden appfout · TH-1 · voorstel, niet uitgevoerd

| | |
|---|---|
| Fout | De eigen foto verdwijnt uit de soortenlijst en er staat "Foto niet beschikbaar", hoewel die foto goed geladen was |
| Wanneer | De gidsthumbnail laadt traag en mislukt pas nadat de gebruiker zijn eigen foto vooraan heeft gezet |
| Oorzaak | `mountSpeciesThumb` in `src/features/species/view.js` (r.168): de foutafhandeling van de oude, al vervangen `<img>` overschrijft de hele container |
| Bewijs | Proef op de basis met vastgehouden en daarna afgebroken gidsfoto: 5/5 |
| Relatie met B27-8 | Geen; in de CI-logs hoorde de fout steeds bij de actuele thumbnail |
| Voorstel | In de foutafhandeling alleen de melding tonen als deze `<img>` nog in de container staat, plus een test op dit scenario |
| Besluit | Kevin; raakt app-code en valt buiten deze opdracht |

## 5. Eigenaarakkoord (24-12-2026)

| | |
|---|---|
| Besluit | Kevin accepteert het testherstel. B33-13 (maandkaart) en B27-8 (persoonlijke gids) zijn hersteld op exact `082a027e79335a07f7eb6c842020894db91c593a` |
| Onafhankelijke eindcontrole | Uitgevoerd op deze SHA, volgens de eigenaaropdracht van 24-12-2026. Het controleverslag zelf staat niet in de repo |
| CI | **64/64**, alle 51 workflows gestart, geen herstart en geen uitzondering |
| Species-data | PASS: https://github.com/saddamsmit-source/Birdspot-Library/actions/runs/51450665773/job/158991013880. Beide tests en alle eerder overgeslagen vervolgstappen zijn uitgevoerd en geslaagd: kaartcellen, foto-feedback-API, soortgroepen, showcase (2), kaart K1–K6 (5), profiel/back-up en profiel K7 |
| Register | B27-8 gesloten bij 19 soorten, B33-13 bij 5 soorten; eerdere CI-uitzonderingen blijven als historie staan en gelden alleen voor hun eigen SHA |
| Blijft open | **TH-1** als aparte appfout (§4); de bewijsgrens uit §3 blijft gelden |
| Stand | 53/597 geaccepteerd. B36 begint bij sp054 na Kevins startopdracht. #511, appintegratie en uitrol HOLD |
