# Aviandra 1.27.196 · Mijn soorten en soortkaarttaal

De [concept-PR #503](https://github.com/saddamsmit-source/Birdspot-Library/pull/503) houdt het exacte eindcommit, de writerclaim, de GitHub-controles en het providerbewijs bij. De eigenaar heeft op 8 december 2026 een afgeschermde preview geautoriseerd. Vaste eigenaar-testuitrol, merge naar main en publieke vrijgave staan op **HOLD**.

| Referentie | Waarde |
|---|---|
| Werktak | `codex/aviandra-revisie-192-20261208` |
| Bouwbasis en direct codeherstelpunt | #500 · 1.27.192 · `2023bd7fe85fd3a909c70354d80992970b0747d0` · [afgeschermd herstelpunt](https://birdspot-f2-24-private-preview-ksatp6jfk-smittoe.vercel.app/) · `dpl_3Ug5FbKr2pJ8H82YpYfVDSz1xJpz` · 47/47 workflows |
| Behoudsreferentie | #499 · 1.27.191 · `bc15212379081598649a69fe6066aec8f2100342` · 62/62 workflows |
| Uitgeleverde oude versie | #497 · 1.27.189 · `a3b80e0f24dd4cc6971147cfe4ef83815d8176e4` · `dpl_6YdYRusM5WuWqxW1bMipLvDBHcKU` |
| Startcheckpoint en schrijver | `ebdd39e859bea23eba2152d64eda3ad1c2921c6c` · ChatGPT Work |
| App- en cacheversie | `APP_VERSION` 1.27.196 in `sw.js` · `birdspot-app-v1.27.196` |

De GitHub-browserproef van 1.27.194 vond bij 430 px een label buiten zijn knop. De revisie gebruikt gemeten tekstbreedte. De fotovolgordeproef van 1.27.195 vond een toegevoegde punt achter de Nederlandse badge. De kandidaat bewaart de oorspronkelijke badge en vertaalt haar exacte sleutel. 1.27.196 krijgt een afzonderlijke serviceworkerversie en cache na de twee proefbuilds. #501 en #502 gebruiken 1.27.193. Het akkoordbeeld voor de vijf stappen is in dossier 1.27.192 aangeduid als `38688.png`. Het aangeleverde beeld heet `38688.webp` en is byte-identiek aan de vastgelegde SHA-256 `13629679a1817e759c92e40a5a8df523cfc42f19445f55a2c5b0f8ac3f81b3ff`. De bewijsbundels van 1.27.191 en 1.27.192 vormen de referentie voor de gerenderde toestanden en teksten.

## Correcties en regressies

| Eis | Verwacht | Controle |
|---|---|---|
| R1 Mijn soorten | Hele woorden, 44 × 44 CSS-px, bestaand contrast, focus en geselecteerde semantiek | Meet tekstregels met DOM Ranges. Test NL, EN en DE op 320, 360, 389, 390, 391, 430 en 1366 px, in Donker, Medium en Licht. Vergelijk 390 × 844 per thema en geselecteerde staat. |
| R2 soortkaarttaal | Slechtvalk met volwassen kleed, correcte gewichtslabels en fototekst. Slobeend met lokaal vergelijkingslabel. Gele Kwikstaart met drie benoemde vormen en determinatie-onzekerheid. | Ga op de echte soortkaarten naar de zichtbare velden en open het volwassen en vrouwtjeskleed. Toets ook de gewichtsregel van Buizerd en de Nederlandse weergave. |
| R3 goedgekeurde routes | De vijf stappen, rangschikking, resultaten en zoekherstel blijven stabiel. Bijzondere gasten behoudt dezelfde ingangen, bron en groepsleden. | Doorloop de routes en hun grensgevallen. Vergelijk resultaten vóór en na verwijderen van Zwemt met de bouwbasis. Test 150, 91 en 2 groepsleden, archief, Ringsnaveleend, zoekalias en 35 afbeeldingbestanden. |
| R4 update en opslag | In een bestaand browserprofiel activeert Nu bijwerken de kandidaat op dezelfde proeforigin. Uitval bij aanmelding laat de oude app en lokale gegevens bruikbaar. | Proef vanaf de twee exacte oude versies, schoon profiel, offline herstart, ZIP-export en -herstel en terugval naar #500. Vercel-toegang en geserveerde bytes horen bij het previewbewijs. |

Op de bouwbasis hadden de vier Nederlandse knoppen bij 390 px elk ongeveer 74 px tekstruimte. Geregistreerd gebruikt 83 px en Dwaalgasten 77 px. De tabgroep kiest kolommen op basis van haar beschikbare binnenbreedte en de taal. De toetsen gebruiken afzonderlijke tekstfragmenten en de gemeten regels, met letterafbreking op de oude build als verwachte negatieve controle.

| Zichtbaar veld | 1.27.192 | Revisie |
|---|---|---|
| Slechtvalk · badge EN | Man en vrouw lijken op elkaar | Males and females look alike |
| Slechtvalk · badge DE | Man en vrouw lijken op elkaar | Männchen und Weibchen sehen sich ähnlich |
| Slechtvalk · gewicht EN | Man ca. 611 g; vrouw ca. 952 g | Male ca. 611 g; female ca. 952 g |
| Slechtvalk · gewicht DE | Man ca. 611 g; vrouw ca. 952 g | Männchen ca. 611 g; Weibchen ca. 952 g |
| Slechtvalk · fototekst EN | Notice the dark beard stripe and the cross bands on the bottom. Photographed in India. The photographer identifies the sex in the source description. | Note the dark moustachial stripe and the dark barring across the underparts. Photographed in India. The photographer states the bird’s sex in the source description. |
| Slechtvalk · fototekst DE | Beachten Sie die dunkle Bärte und die Querbänder auf der unteren Seite. Fotografiert in Indien. Der Fotograf beschreibt das Geschlecht in der Quellenbeschreibung. | Achte auf den dunklen Bartstreif und die Querbänderung der Unterseite. Fotografiert in Indien. Die Geschlechtsangabe stammt aus der Bildbeschreibung des Fotografen. |
| Slobeend · vergelijkingslabel EN | Photos and geluid | Photos and sound |
| Slobeend · vergelijkingslabel DE | Fotos und geluid | Fotos und Ton |

De bronrecords, determinatieregels, foto’s en fototoewijzing blijven bytegelijk aan #500. Geslachtslabels in gewichtsregels worden alleen bij renderen vertaald. De afbeelding bij de Slechtvalk blijft als volwassen kleed aangeduid met onbevestigd geslacht. Gele Kwikstaart behoudt de drie vormen en terughoudendheid bij vrouwtjes. De brede gidsvertaling en naamcontrole van sp493 volgen hun bestaande sporen.

## Update en vrijgavegrens

De werkelijke T6-proef van #499 mislukte na het aanbieden van een nieuwe serviceworker op het vaste adres. De applicatie toonde 1.27.189 en de profielknop meldde dat de updatecontrole was mislukt. In de geïsoleerde proef geeft een gesimuleerde 302 op het workerverzoek hetzelfde bericht. Met toegang tot het bijgewerkte bestand volgt de profielknop de toestanden geïnstalleerd, activerend en actief. Dit is bewijs voor de proefopstelling. De oorzaak van de eerdere Vercel-fout blijft UNKNOWN. Het vaste adres blijft HOLD.

Fysieke Samsung Chrome, de geïnstalleerde Samsung-PWA en TalkBack per toestel **NIET GETEST**. Bij een latere uitrol horen apart eigenaarakkoord en een geslaagde readback op de geautoriseerde ingang. Opties, quota en werkelijke platformkosten zijn UNKNOWN.

L-025 en L-027 zijn toegepast met overeenkomende beeldparen en één versiebron. L-078 en L-080 zijn toegepast met de vrijgegeven #500-head, een aparte writerclaim en een gerichte foutproef vóór uitrol. De revisie meet de woorden met het werkelijk gebruikte lettertype. Vier kolommen openen pas als alle woorden inclusief knoprand en padding passen. De korte proefvertaling van de Slechtvalk-fotonotitie verplaatste de tekst naar de fotokop. De definitieve formulering houdt de bronzin in de herkenningsrij.
