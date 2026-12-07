# Aviandra 1.27.184 · vijf schermen

Bouwbasis: concept-PR #492, 1.27.183, `01195f169fc7d26d9d29a3e66871b69977d5e12e`. Deze SHA is ook het terugvalpunt voor de bouw. Het in #492 genoemde vrijgaveherstelpunt is #488, 1.27.180, `05893eb692478e8260fa1c677528a7f32e217c94`.

De preview is uitsluitend bedoeld voor afgeschermde beoordeling. Release en vast appadres: HOLD. #492 en #490 houden hun eigen schrijvers en werkzaamheden.

Bewijs: GitHub CI op de basis was bij aanvang onvolledig. De voortgang en uitgevoerde proeven op de nieuwe kandidaat worden in dit dossier vastgelegd.

## Bouwcheckpoint

- `57d6f396be942dd736496ef6adc07c0e99139d29` is de eerste werkende geïntegreerde versie in [concept-PR #493](https://github.com/saddamsmit-source/Birdspot-Library/pull/493). De 80 bestaande Node-suites slaagden en de eerste Chromium-route opende alle vijf schermen. Verdere controles horen bij de uiteindelijke PR-head.
- Projectbron gebruikt de vrijgegeven versiekaart 3.16, Projectinstructies 2.15, Handbook 2.19, repo-README op de basis en de bestaande kwaliteitsnorm. Technische afstemming op de getoonde Git-SHA's is uitgevoerd. Activering van instructieteksten op andere hosts en branchbescherming blijven UNKNOWN.
- Bij aanvang op de basis: 60 GitHub Actions-workflows aangetroffen, waarvan 42 in de wachtrij, één bezig en 17 geannuleerd. De fysieke Chrome-, geïnstalleerde Samsung-PWA- en TalkBack-proef stonden open.
- De app draait statisch op de bestaande opslag en kaartbestanden. Gidsfoto's en determinatiekaarten gebruiken redactioneel beeld uit de repo. Oudere eigen covers zijn beschikbaar in de persoonlijke collectie en Media Studio. Oudere gegevensformaten blijven bruikbaar.
- Vogel vinden begint met 18 bestaande soort-ID's. De bron staat per record. Afmetingen worden kwalitatief rond Huismus, Merel, Buizerd en Lepelaar ingedeeld. Geselecteerde kleuren tellen samen als één bevestigde herkenningsgroep binnen hetzelfde kleed. Bekende tegenstrijdige morfologie valt af en ontbrekende kenmerken leveren geen score. Nieuwe records volgen het afzonderlijke catalogusspoor.

## B01-8 · gecontroleerde steekproef

7 december 2026 om 22:03:40 CET. Op hetzelfde GBIF-raadpleegmoment zijn de vector-tegel 4/8/5 en de coördinaatfilters van dezelfde twee vakken opgehaald. Taxon: Houtduif 2495455. Bron EOD, Nederland, 2020–2025, aanwezig, met coördinaat, zonder geografisch probleem en CC BY 4.0. Web Mercator, vakbreedte 64 op een extent van 4096. De waarnemingen worden één keer per record geteld. De proef vroeg uitsluitend de totalen op.

| Vak | GBIF vierkante tegel | GBIF coördinaatfilter |
|---|---:|---:|
| 718 | 0 | 75 |
| 782 | 200 | 125 |
| Som | 200 | 200 |

De tegeltelling week in beide cellen af en de som kwam overeen. Beide API-antwoorden hadden dezelfde HTTP-datum. Een identieke onderliggende indexversie wordt zonder GBIF-snapshot-ID niet geclaimd. De opgeslagen appkaarten kennen verschillende historische peildata. Dit is bewijs voor deze twee cellen in deze selectie en dit raadpleegvenster. Het aparte #490-dossier bewaart het bredere onderzoek en de herbouw blijft daar een voorstel. De kaartdata en generatoren zijn bytegelijk aan #492.

## Akkoordbeelden en beeldbron

De vijf originele PNG's zijn gelezen uit het akkoordpakket. De referentiebreedtes zijn 852, 852, 862, 864 en 864 px. De appbeelden worden uitgevoerd op dezelfde pixelbreedtes. Voor de visuele proef is de browserdatum zo gekozen dat de normale dagselectie Visdief toont.

De dagfoto Visdief van caroline legg is een WebP van 960 × 1.344 px in de app. Het Commons-origineel meet 2.101 × 2.942 px. De fotografieknop gebruikt het bestaande IJsvogel-beeld van 300 × 190 px. 4K is de resolutie van de desktopopname. De bronfoto's behouden hun originele appresolutie en de foto van de dag toont het volledige beeld.

**EINDE KANDIDAATDOSSIER 1.27.184**
