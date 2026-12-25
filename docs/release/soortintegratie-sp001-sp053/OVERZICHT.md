# Soortintegratie sp001–sp053 · overzicht per soort

Stand 25-12-2026. Klaar voor overdracht aan de App Builder. **Geen releasekandidaat:** `APP_VERSION` is niet opgehoogd; preview, merge en uitrol volgen later.

| | |
|---|---|
| Integratietak | `claude/aviandra-integratie-sp001-sp053-20261225` |
| Basis | #516 `68bdb6a08785da21e032e85bf95cdd6630e47b40`, op appbron 1.27.226 (`feacbeee4b3169b9f60d519dbef6c6e4db7622cc`) |
| Catalogus | geaccepteerd `7de7ca450f930c79f4969ef31950f7446cba6975`, plus IP-3 en B35-12 op #490 |
| Uitkomst | Alle geaccepteerde gegevens van sp001–sp053 staan bij de juiste soort: 53 soorten, 85 vergelijkingsblokken, 186 regels, **0 afwijkingen** |

De app leest de soortdata uit vier bestanden: `src/data/species.js`, `speciesLife.js`, `speciesKnowledge.js` en `src/features/species/guideComparisons.js`. De appdata zijn gelijk aan #516, **behalve sp052 Blauwborst**: het juveniele kleed is op 25-12-2026 bijgewerkt na de ANWB-broncontrole (B35-12). Deze tak voegt verder de controle, het bewijs en dit overzicht toe.

## 1. Al aanwezig in de vaste app (1.27.233)

**sp001 t/m sp026.** `species.js`, `speciesLife.js` en `speciesKnowledge.js` zijn live byte-gelijk (SHA-1) aan de catalogusstand `a916e24`, waarin deze soorten hun geaccepteerde gegevens hebben. Niets toegevoegd.

## 2. Toegevoegd: sp027 t/m sp053

520 velden ten opzichte van de vaste app. Kolom 2 telt soortkaart · Leefwijze · kennisprofiel. De exacte oude en nieuwe waarden staan in `../soortpakket-sp023-sp053/velden.json`.

| Soort | Velden | Onderdelen | Open voor de ANWB-gids |
|---|---|---|---|
| sp027 Raaf | 13 · 7 · 0 | filter leefgebied, herkenning, maten, verenkleed, verspreiding, maten/bronnen, broeden, voedsel, gedrag, trek, geluid | B21-1, B21-2, B21-6 |
| sp028 Notenkraker | 14 · 4 · 0 | Engelse naam, filter leefgebied, herkenning, maten, verenkleed, verspreiding, maten/bronnen, voedsel, gedrag, trek, geluid | B22-2, B22-7 |
| sp029 Koolmees | 10 · 6 · 8 | herkenning, maten, verenkleed, maten/bronnen, verspreiding, broeden, voedsel, gedrag, trek, geluid, profiel | B23-5, maten (B20-1) |
| sp030 Pimpelmees | 9 · 5 · 9 | herkenning, maten, verenkleed, maten/bronnen, verspreiding, broeden, voedsel, gedrag, trek, geluid, profiel | B24-5, maten (B20-1) |
| sp031 Matkop | 8 · 5 · 10 | filter leefgebied, herkenning, verenkleed, maten/bronnen, verspreiding, broeden, voedsel, gedrag, trek, geluid, profiel | B25-3, maten (B20-1) |
| sp032 Glanskop | 9 · 4 · 11 | filter leefgebied, herkenning, verenkleed, maten/bronnen, verspreiding, voedsel, gedrag, trek, geluid, profiel | maten (B20-1) |
| sp033 Kuifmees | 9 · 6 · 10 | filter leefgebied, herkenning, verenkleed, maten/bronnen, verspreiding, broeden, voedsel, gedrag, trek, geluid, profiel | maten (B20-1) |
| sp034 Staartmees | 9 · 6 · 11 | filter leefgebied, herkenning, verenkleed, maten/bronnen, verspreiding, broeden, voedsel, gedrag, trek, geluid, profiel | maten (B20-1) |
| sp035 Vink | 12 · 7 · 6 | herkenning, verenkleed, verspreiding, maten/bronnen, broeden, voedsel, gedrag, trek, geluid, profiel | B29-1, B29-2, B29-4 |
| sp036 Groenling | 11 · 11 · 6 | herkenning, verenkleed, verspreiding, maten/bronnen, broeden, voedsel, gedrag, trek, geluid, profiel | B30-1, B30-2, B30-4, B30-8, B30-13 |
| sp037 Putter | 7 · 11 · 7 | herkenning, maten, verenkleed, verspreiding, broeden, voedsel, gedrag, trek, geluid, profiel | B31-4 |
| sp038 Sijs | 6 · 9 · 8 | herkenning, verenkleed, verspreiding, broeden, voedsel, gedrag, trek, geluid, profiel | B32-1, B32-2, B32-3, B32-4 |
| sp039 Kneu | 6 · 7 · 6 | herkenning, maten, verenkleed, broeden, voedsel, trek, profiel | B33-3 |
| sp040 Goudvink | 3 · 9 · 6 | herkenning, verenkleed, verspreiding, broeden, voedsel, trek, profiel | B33-4 |
| sp041 Appelvink | 5 · 5 · 5 | herkenning, verenkleed, verspreiding, broeden, trek, profiel | — |
| sp042 Roodmus | 3 · 6 · 4 | maten, verspreiding, broeden, voedsel, trek, profiel | B33-8 |
| sp043 Huismus | 4 · 8 · 4 | herkenning, maten, verenkleed, broeden, gedrag, trek, profiel | B33-9 |
| sp044 Ringmus | 1 · 9 · 4 | verspreiding, broeden, voedsel, gedrag, trek, profiel | B34-1 |
| sp045 Merel | 6 · 5 · 10 | herkenning, maten, verenkleed, verspreiding, broeden, trek, profiel | gewicht |
| sp046 Zanglijster | 6 · 4 · 8 | maten, verenkleed, verspreiding, status, broeden, trek, profiel | B34-8 |
| sp047 Kramsvogel | 3 · 7 · 5 | maten, verenkleed, verspreiding, broeden, trek, profiel | B34-11, B34-12 |
| sp048 Koperwiek | 1 · 0 · 7 | maten, profiel | B34-15 |
| sp049 Grote Lijster | 1 · 8 · 5 | verspreiding, broeden, voedsel, gedrag, trek, geluid, profiel | B35-16 |
| sp050 Roodborst | 1 · 2 · 4 | verspreiding, voedsel, trek, profiel | B35-16 |
| sp051 Zwarte Roodstaart | 3 · 9 · 5 | herkenning, verenkleed, verspreiding, broeden, voedsel, gedrag, trek, geluid, profiel | B35-16 |
| sp052 Blauwborst | 11 · 9 · 0 | herkenning, maten, verenkleed, verspreiding, maten/bronnen, broeden, voedsel, gedrag, trek, geluid | B35-10, B35-12 |
| sp053 Roodborsttapuit | 5 · 9 · 7 | herkenning, verenkleed, verspreiding, broeden, voedsel, gedrag, trek, geluid, profiel | B35-16 |

**Vergelijkingen:** 8 regels aangevuld in Putter ↔ Sijs (man en juveniel), Appelvink ↔ Vink en Vink ↔ Huismus. De overige regels zijn gelijk gebleven.

## 3. Bewust niet opgenomen

| Onderdeel | Reden |
|---|---|
| sp054 Heggenmus t/m sp058 Fluiter | B36 is nog niet geaccepteerd |
| Blauwborst: spanwijdte en gewicht | B35-10 niet bevestigd; blijven verborgen |
| Overige verborgen maten | geen tweede uitgever; zie de gidsvragen |

Alle resterende ANWB-vragen per soort en kenmerk: `docs/catalogus/ANWB_GIDSVRAGEN_2026-12-25.md` op #490.

### Aanvulling 25-12-2026 · Blauwborst (B35-12)

| Veld | Nieuw |
|---|---|
| `plumage.juv` | Fijngevlekt en daardoor gemakkelijk te verwarren met een jonge Roodborst. Let op de roodbruine basis van de staart. |
| `guideReview` | bron ANWB Vogelgids p. 290–291 toegevoegd; **editie ontbreekt** |

Gelijk aan #490. Zichtbaar op 320 en 390 px onder Herkenning → Juveniel; geen opname in de weg. Spanwijdte en gewicht blijven verborgen. `toepassen.py`, `pakket.json` en `velden.json` op **deze tak** bevatten de nieuwe tekst; de versie op #516 nog niet. Gebruik dus het pakket van #517.

## 4. Nog te controleren tegen de actuele appbron

| Onderdeel | Stand |
|---|---|
| Alle velden in `species.js`, `speciesLife.js`, `speciesKnowledge.js` | Voor 1.27.233 en 1.27.237 bekend via SHA-1. Vervallen als de App Builder een nieuwere basis kiest |
| **`guideComparisons.js`** | **Onbekend.** Het live bestand is niet gelijk aan een catalogusversie en was niet uitleesbaar. Controleer alle 85 blokken, en in elk geval de 8 aangevulde regels |
| Weergave van soortkaart en vergelijking | `detailSections.js`, de kaart en opslagcode zijn live gewijzigd; het schermbewijs hieronder geldt voor 1.27.226 |

Zo controleert de App Builder zijn eigen boom, voor en na het toepassen:

    python3 -I docs/release/soortpakket-sp023-sp053/toepassen.py <appboom> <clone> [--schrijf]
    node docs/release/soortintegratie-sp001-sp053/controle.mjs <appboom>

`controle.mjs` noemt elke afwijking per soort en veld. De uitkomst moet 0 zijn.

## 5. Bewijs

| Controle | Uitkomst |
|---|---|
| `controle.mjs` op deze tak en op #490 | 0 afwijkingen. Tegenproef op de live catalogusstand: 354 afwijkingen, dus de controle slaat aan |
| 27 soortkaarten, 320 en 390 px | zelfde appdata als #516: 0 paginafouten, geen overflow, IP-1-teksten elk 1× zichtbaar (`../soortpakket-sp023-sp053/bewijs/`) |
| Vergelijkingen met sp027–sp053, 320 en 390 px | 25 paren in beide richtingen: 408 van 408 waarden zichtbaar per breedte, 0 fouten, geen overflow |
| Zelfde vergelijkingen op de oude app (1.27.226) | 44 van 50 richtingen tekstgelijk; alleen de 6 bedoelde wijken af: sp035-sp041, sp041-sp035, sp035-sp043, sp043-sp035, sp037-sp038, sp038-sp037 |
| Node | 78/78 |
| CI | zie de PR |
| Preview, offline, gegevensbehoud, T5, T6, Samsung | NOT TESTED |

## 6. Aandachtspunt: Engels en Duits (IP-4)

De app koppelt vertalingen aan de exacte Nederlandse zin. Door de nieuwe teksten vallen bij sp027–sp053 **434 van 717** teksten in het Engels en Duits terug op Nederlands. Vóór het pakket was dat 0. Bij sp023–sp026 zijn het er 60 van 88 en bij sp001–sp022 341 van 566; die soorten staan zo al live. De Nederlandse app is compleet. Geteld op 1.27.226. Vertalen of zo laten is een besluit van Kevin.
