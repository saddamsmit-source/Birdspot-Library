# Aviandra 1.27.190 · Taal en correcties

Writerclaim ACTIEF · ChatGPT Work · [concept-PR #498](https://github.com/saddamsmit-source/Birdspot-Library/pull/498)
Scope: afgeschermde correctiepreview. Vast appadres en publieke vrijgave HOLD.

| Referentie | Exacte waarde |
| --- | --- |
| Bouwbasis en herstelpunt | #494 · 1.27.189 · `4a09b20e5d5b237445f9e0c22f851abceaba3489` · `dpl_GsC3dUxbU54D3PPbcyCyaZFQPVYp` |
| Bij aanvang uitgeleverde goudlogo-build op het vaste testadres | #497 · 1.27.189 · `a3b80e0f24dd4cc6971147cfe4ef83815d8176e4` · `dpl_6YdYRusM5WuWqxW1bMipLvDBHcKU` |
| Referentietest voor soortgroepen | #497 · `fb4efcedaa4a5b9c4e1c9fefbadead0513b7a16f` |

| Controle | Verwacht | Bewijs |
| --- | --- | --- |
| Engelse en Duitse tekst | Alle veldwaarden inventariseren. Feiten, cijfers en onzekerheden behouden. | Taalinventaris per veld en scherm, inhoudelijke steekproef, offline en update |
| Lange soortnamen | Volledige aanklikbare namen over leesbare regels op 320 en 390 px voor NL, EN en DE. | Browserroute, regelmetingen, vóór- en naschermbeelden |
| Species Data QA | Genummerde groepen op volgorde en Dwaalgasten op beide routes; Boerenzwaluw toont bronperiode. | Browserregressies en GitHub-controles |
| Signature QA | Koude en warme Home tonen een bedienbare plus na de intro. | Reproductie, werkend menu en bestaande Signature-regressies |
| Goudlogo | Alle bestaande posities en installatie-iconen zoals in de uitgeleverde referentie. | Bestandsvergelijking, herstart, offline en browserbeelden |
| Upgrade en gegevensbehoud | Beide 1.27.189-bases kunnen op dezelfde proeforigin veilig bijwerken. | Twee geïsoleerde browserproeven, media, voorkeuren en ZIP-herstel |
| Bestaande routes | Bronkaarten, contrast, zoeken, Vogel vinden, Profiel en Bird ID blijven werken. | Testmatrix voor de exacte kandidaat en bijbehorende GitHub-controles |

Catalogus #490 blijft het lopende verificatiespoor voor soortfeiten.

## Uitvoering

De Nederlandse gidsgegevens, bronverwijzingen en soort-ID’s staan in de
bestaande catalogus. De vertalingen staan daarnaast per Nederlandse brontekst.
De woordenlijsten zijn opgenomen in de offline app. De inventaris controleert
getallen, vaste verwijzingen en placeholders automatisch. Voor gemarkeerde
gidsvelden is de voorgestelde vertaling handmatig met de bron vergeleken.
`sp493` toont de bestaande wetenschappelijke naam. De nog open controle op
gangbare soortnamen hoort bij de catalogusverificatie.

Recent bekeken maakt het aantal kolommen afhankelijk van de beschikbare
breedte. De gewone groepen behouden hun numerieke volgorde. Dwaalgasten
houdt ID `vagrants` en is via beide ingangen getest. Signature wacht op een
gebruiksklare Home en toetst de plusknop, het menu en terugkeer van de focus.

In de [PR-controles](https://github.com/saddamsmit-source/Birdspot-Library/pull/498/checks)
en het beeld- en testbewijs horen resultaten bij de exacte previewcommit.

Bij de eerste CI-run van #498 blokkeerde een lokale variabele in de 3D-bediening
de vertaalfunctie voor foutmeldingen. De proef onderbreekt het laden van het
winterkleed van de Koereiger. De foutmelding moet zichtbaar zijn, het broedkleed
en het gekozen vrouwtje blijven actief, en opnieuw kiezen moet lukken.

De taalproef test het wegvallen van het Bird ID-model, de stappen van een
nieuwe waarneming, een onopgeslagen wijziging, het waarnemingsdetail,
seizoenslabels en de filmselectie. Gidsfoto’s en opnamen behouden makers,
licenties en bronlinks. Ook de beschrijving van bewerkingen is vertaald.
Waarnemingen met een bekend soort-ID tonen de actuele taal. Eigen namen
van oudere registraties zonder een bekend soort-ID blijven leesbaar.
