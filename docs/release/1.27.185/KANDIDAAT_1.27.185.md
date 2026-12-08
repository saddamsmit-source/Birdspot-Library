# Aviandra 1.27.185 · Vervolgupdate

Eigenaarsreview via [concept-PR #494](https://github.com/saddamsmit-source/Birdspot-Library/pull/494).
Basis en bouwherstelpunt zijn #493 · 1.27.184 · `0b4c1695db25ce63b9dfa5cf3ad05e6c253d0482`.
Vrijgaveherstelpunt is #488 · 1.27.180 · `05893eb692478e8260fa1c677528a7f32e217c94`.
Vast appadres en publieke vrijgave staan op **HOLD**.

## Productkeuzes

- Formaat gebruikt de gemeten lichaamslengte uit de gids met overlappende schatklassen. De pootkeuze gaat over de zichtbare poten in het veld. De onderbouwde relatieve klassen tellen mee. Een andere pootschatting kan nog steeds een soort opleveren die op andere kenmerken past.
- Dwaalgasten gebruikt de 243 al bestaande Aviandra-ID's met een aanvaard geval op de CDNA/CSNA-lijst van 7 december 2026, inclusief 24 taxonomische naamkoppelingen. Vaker gemeld begint bij tien gepubliceerde gevallen. De telling kan eindigen toen de CDNA ophield een taxon te beoordelen.
- Historische vermeldingen toont Oostelijke Kraagtrap en Bandijsvogel met hun aanvaarde laatste waarneming in de negentiende eeuw. Siberische Lijster hoort bij de overige dwaalgasten door het aanvaarde geval uit 2022. Persoonlijke registraties blijven aan dezelfde soort-ID's gekoppeld.
- Nederlands is de basistaal. De geselecteerde taal en weergave worden bij de bestaande lokale instellingen bewaard. Bij de eerste start behoudt Aviandra zijn bestaande systeemgedrag voor weergave totdat de gebruiker een stand kiest.
- Duitse soortnamen komen uit de IOC-meertalige lijst 15.2 (CC BY 3.0) en waar nodig uit de DO-G-naamgeving voor oudere taxonomie of vormen. De taxonomie van de Steppeklapekster blijft open. In EN en DE toont Aviandra hier de wetenschappelijke naam. EN en DE bevatten nog Nederlandse doorlopende gids-, les- en beheerteksten.
- B01-8 blijft open op [#490](https://github.com/saddamsmit-source/Birdspot-Library/pull/490). Deze kandidaat gebruikt de bestaande Waarnemingen, Jaarrondkaart, Broedkaart en Overwintering met hun eigen bron en peildatum.

[CDNA/CSNA-soortenlijst](https://www.dutchavifauna.nl/list) · [Oostelijke Kraagtrap](https://www.dutchavifauna.nl/record/2494) · [Bandijsvogel](https://www.dutchavifauna.nl/record/8454) · [Siberische Lijster](https://www.dutchavifauna.nl/record/69244) · [IOC 15.2](https://www.worldbirdnames.org/ioc-lists/master-list-2/) · [DO-G](https://www.do-g.de/fachkommissionen/kommission-vogelnamen/)

## Rode CI op de basis

De laatste stand van #493 was 52 van 64 workflows geslaagd en 12 mislukt.

| Oorzaak | Gebruikersroute en herproef |
|---|---|
| Volgorde van de oude Home-kaarten in Signature en Mobile Editorial. Ronde 2B liep ook tegen de Signature-assertie aan. | Kop, dagfotokader, Vogel vinden, Meer ontdekken en Vogelfotografie gemeten in de browser. Afstanden, centrale plus, navigatie en bestemmingen blijven getoetst. |
| Weer & gouden uur wachtte in CI op een CSS-klasse na een tijdelijke lettervergroting. | De browser laat titel en plekkeuze op basis van de beschikbare ruimte naar een volgende regel lopen. De toets meet de knoppen zelf bij geweigerde locatie, bredere letters en herstel, en opent de plekkeuze. |
| Navigatieherstel eiste maximum-scale=1. UX-01 en de offlinepilot voeren dezelfde controle uit. | De viewport laat vergroting toe. De proef meet 200% zoom, focus, Back/Forward en kaartgebaren en doorloopt nog steeds vastleggen, annuleren en bewaren. |
| UX-03B zocht uitleg over onzekerheid op Profiel, terwijl die achter Mijn lijsten staat. | De proef opent Mijn lijsten en bewaart de assertions voor tellingen, historische records en oorspronkelijke bron. |
| Species Data en Waarnemingenraster verwachtten een privéfoto of omslagknop in Soorten. | De gids toont redactionele assets. Persoonlijke routes openen dezelfde oude eigen foto, eigen registraties en hun bijlagen. De rondreis omvat ZIP, herhaalde import, foto en video. |
| Guide Photos controleerde de legenda via een te brede selector. | Bron en kaartdekking, Legenda en Bronlinks krijgen elk een rechtstreeks getoetste bediening. |
| De catalogusbrede browserproef verwachtte een uploadknop op iedere gidskaart en verborgen laagknoppen bij afwezige data. De Waar-kop heeft bewust ruimte voor de kaart en laat de miniatuurfoto weg. | De proef toetst redactionele media, de eigen mediaroute, drie kaartknoppen, expliciete lege lagen, bronlabels, punten per vak, maandbediening, houvast rond de kop, terugnavigatie en focus. |

## Herproeven van de vervolgupdate

| Controle | Correctie |
|---|---|
| Mobile Field & Wildlife Editorial mat de foto onder de bestaande minimumhoogte en las het transparante tekstvlak als achtergrond. | Het fotokader voldoet weer aan de minimumhoogte, met behoud van `contain`. De test meet de nieuwe volgorde, afstand tot Vogel vinden en het contrast tegen de zichtbare achtergrond in alle weergaven. |
| De voorbeeldmodus las taal en weergave uit persoonlijke opslag. | Beide instellingen gebruiken in de voorbeeldmodus hun beginwaarde zonder toegang tot de persoonlijke opslag. De proef instrumenteert lezen en schrijven en vergelijkt de ZIP-inhoud van het testprofiel. |
| De gidsfotofout was afhankelijk van de browsercache. | De herproef gebruikt een leeg browserprofiel, blokkeert aantoonbaar de werkelijke foto-URL en controleert de foutmelding én het verborgen defecte beeld. |
| De kaartkop werd gemeten nadat Waar was gesloten. De broedkalenderproef verwachtte in alle weergaven een donker vlak. | De meting loopt met de kaart geopend. De kalender controleert de juiste broedmaanden en de contrasterende lijn en legenda per weergave. |
| UX-03 verwachtte Nu bijwerken binnen de bovenste 315 px van Profiel. | De proef opent de knop bij Appstatus onder Mijn gegevens. Ze controleert het aanraakdoel en doorloopt geen update beschikbaar, offline, bijwerken, gegevensbehoud en offline heropenen. |
| De fotografietest in GPS-01 verwachtte Vogelfotografie direct na het fotokader. | De proef meet de nieuwe volgorde en de scrollpositie wanneer de knop volledig bereikbaar is. Na teruggaan blijven die positie en de focus op Vogelfotografie behouden. |
| De mobiele contrastproef kon tijdens een weergavewissel de vorige achtergrond meten. | De proef laat de browser twee beeldframes verwerken vóór het meten van de tekst tegen het zichtbare vlak. De grens van 4,5:1 blijft gelden. |

[CI op de basis](https://github.com/saddamsmit-source/Birdspot-Library/pull/493/checks) · [CI op de kandidaat](https://github.com/saddamsmit-source/Birdspot-Library/pull/494/checks)

Fysieke Samsung Chrome, geïnstalleerde PWA en TalkBack per route blijven onderdeel van de vrijgaveproef.

**EINDE KANDIDAATDOSSIER 1.27.185**
