# Aviandra 1.27.189 · Geïntegreerde vervolgkandidaat

| Onderdeel | Vastlegging |
| --- | --- |
| Opdrachtbasis en bouwherstelpunt | [#493](https://github.com/saddamsmit-source/Birdspot-Library/pull/493) · 1.27.184 · `0b4c1695db25ce63b9dfa5cf3ad05e6c253d0482` |
| Laatste checkpoint vóór deze correcties | [#494](https://github.com/saddamsmit-source/Birdspot-Library/pull/494) · 1.27.185 · `1cd6613d235a167dab3f1ffbaf5f36608c1fbc91` |
| Werkbranch en testbewijs | `codex/aviandra-vervolg-1-27-185-20261207` · [concept-PR #494](https://github.com/saddamsmit-source/Birdspot-Library/pull/494) · [CI](https://github.com/saddamsmit-source/Birdspot-Library/pull/494/checks) |
| Vrijgaveherstelpunt | [#488](https://github.com/saddamsmit-source/Birdspot-Library/pull/488) · 1.27.180 · `05893eb692478e8260fa1c677528a7f32e217c94` |
| Vast appadres en publieke vrijgave | **HOLD** |

## Wijzigingen en grenzen

- De vier akkoordbeelden bepalen de volgorde op Home, de maatkeuzes, Mijn soorten en de taalkeuze. Groepen en Weergave gebruiken de bestaande Aviandra-bouwstenen. Het huislogo, de dagsortering en het oorspronkelijke gidsbeeld blijven leidend. De screenshotproef zet Visdief vast voor de vergelijking.
- Vogel vinden houdt centimeters zichtbaar onder de silhouetten. De filters voor acht habitats, drie staartlengtes, vier staartvormen en acht gedragingen komen uit de reeds geteste implementatie op [#495](https://github.com/saddamsmit-source/Birdspot-Library/pull/495). De herkenningsset van 25 soorten gebruikt de daar vastgelegde bronkoppelingen. Alleen bevestigde kenmerken tellen mee. De pootklassen blijven een veldschatting. Bewijs voor kleurcombinaties, taxon-ID’s, lege uitkomsten en terugnavigatie staat in de unit- en browserproeven.
- Engels en Duits omvatten de fotografielessen, quiz, camera-ingangen, weer- en pinbediening, alle 82 familielabels en alle dagsoortbeschrijvingen. Er zijn 596 van 597 gangbare soortnamen per taal. Voor de onbesliste taxonomie van `sp493` toont Aviandra de wetenschappelijke naam. Open gidsvelden staan per soort en veld in de taalinventaris bij de testmatrix. Op de aangepaste kaartsecties krijgt overgebleven Nederlands het `lang`-attribuut `nl`.
- B01-8 volgt het afzonderlijke [kaart- en catalogusspoor #490](https://github.com/saddamsmit-source/Birdspot-Library/pull/490). De drie gevraagde lagen gebruiken hun bestaande data. Het hier getoetste gedrag betreft bronbediening, periode, peildatum, gegevensdekking, laagwisseling en kaartgebruik.

## CI-herstel en bewijs

Op de [bouwbasis](https://github.com/saddamsmit-source/Birdspot-Library/pull/493/checks) zijn uiteindelijk 52 van 64 workflows geslaagd en 12 mislukt. Alle 77 joblogs, ook de drie bij de vorige controle openstaande workflows, zijn beoordeeld. De oorzaken en bijbehorende herproeven staan in het [dossier van 1.27.185](../1.27.185/KANDIDAAT_1.27.185.md). Dat checkpoint kwam op 62 van 64 geslaagde workflows.

| Reproductie op 1.27.185 | Correctie en herproef |
| --- | --- |
| Species Data QA verwachtte de jaarperiode in de legenda. De bronkaart toont de periode van de maand daaronder. | Heropent Bron en kaartdekking voor de periode en opent Legenda en Bronlinks apart. De proef behoudt de controles op broedperiode, maandbediening, officiële bron en het lege kaartvlak. |
| Mobile Field & Wildlife Editorial zag bij een weergavewissel een onvoldoende contrastwaarde op Veldkenmerken. | Het gidsvlak definieert tekst en achtergrond als paar. De browserproef rekent zichtbaar gecomponeerde kleuren om naar sRGB en controleert minimaal 4,5:1 per weergave en beide systeemschema’s. |

Het bewijs op de eindcommit is gekoppeld in de concept-PR. De taal- en weergaveproeven onderscheiden selectie, herstart, offline openen en behoud bij een echte serviceworkerwissel. De fysieke Samsung-routes en onafhankelijke vrijgave-QA krijgen elk een eigen status.

## Learnings

L-027 en L-077 toegepast. Meet contrast tegen het werkelijk geschilderde vlak inclusief transparantie en systeemthema. Test bron, legenda en links via hun eigen bediening en de werkelijke inhoud. Houd een soortregister met concrete veldlacunes bij als gidsproza per taal nog in beoordeling is. Vervang bestaande bronclaims pas nadat de formulering en inhoud zijn gecontroleerd.

**EINDE KANDIDAATDOSSIER 1.27.189**
