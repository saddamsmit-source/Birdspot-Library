# Soortpakket sp023–sp053 voor de vaste privé-app

> **Aanvulling op #517 (25-12-2026):** sp052 `plumage.juv` en `guideReview` bijgewerkt (B35-12). `toepassen.py` past dit toe bovenop de catalogusbron. De tekst hieronder beschrijft #516.

**Geen releasekandidaat.** Dit is het overdraagbare datapakket voor de App Builder. De tak staat op 1.27.226, de nieuwste appbron in GitHub. De vaste app draait 1.27.233, waarvan de bron niet in GitHub staat. `APP_VERSION`, appcode, media, tests en vaste ingang zijn niet gewijzigd.

## 1. Teruggelezen stand (24-12-2026, alleen-lezen via Vercel)

| Omgeving | Versie | Deployment | Bron |
|---|---|---|---|
| Vaste privé-ingang `birdspot-f2-24-private-preview.vercel.app` | **1.27.233** | `dpl_3Uaro5jofiBgN8z9JvAv7ksw1Coa` (22-12 09:23, alias laatst gezet 22-12 19:40) | geen Git-metadata; SHA UNKNOWN. In eerdere overdracht genoemd: `bf00643ec3b2db273edd736799f8522bb3ece117`, niet in GitHub |
| Nieuwste build | **1.27.237** | `dpl_Bzgb858PgZahkswxnBZ5ykoF87tF` (22-12 21:24) | geen Git-metadata; SHA UNKNOWN |
| Laatst met bron en T5/T6 bewezen | 1.27.225 | `dpl_BDfQ8Aju8Nh3QvWtdypampNip6ej` | `33b51951f96ca92c6d7d293b2bb9c0bdd3339da9` |
| Aparte proefalias `updateproef-197` | 1.27.214 | `dpl_9WrW7hFCpUsKKPBeaRCVUBMjk4Ep` | `4c7508e6d05197c4585ddd9e8c62d1e33aef1180` |

Terugvalpunt voor deze update is de huidige mapping: 1.27.233, `dpl_3Uaro5…`. T5/T6-bewijs van .233 is in GitHub niet gevonden.

## 2. Wat al live staat

SHA-1 van de live bestanden is gelijk aan de catalogus: `species.js` en `speciesKnowledge.js` = `a916e24`, `speciesLife.js` = `90fbcac` (zelfde inhoud als `a916e24`). .237 heeft dezelfde drie bestanden.

- **sp023 t/m sp026 staan al live** en zijn overgeslagen.
- **sp027 t/m sp053 ontbreken**: 27 soorten, 520 velden, plus 8 regels in de vergelijkingen.
- `guideComparisons.js` is live **niet** gelijk aan een van beide catalogusversies. Daarom alleen regelgericht aanvullen, nooit vervangen.

## 3. Inhoud

| Bestand | Doel |
|---|---|
| `velden.json` | per soort en veld: waarde live, nieuwe waarde, plek op het scherm |
| `pakket.json` | catalogusbron `7de7ca4` (geaccepteerd), SHA-1 vóór en ná per bestand, 8 vergelijkingsregels, 3 labels (IP-1) |
| `toepassen.py` | controleert de basis en stopt vóór elke schrijfactie bij afwijking |
| `veldproef.py`, `ip1proef.py`, `bewijs/` | zichtbaarheid per veld op 320 en 390 px, met nulmeting op 1.27.226 |

Toepassen op de exacte actuele appbron:

    python3 -I toepassen.py <appboom> <clone van Birdspot-Library>            # controle
    python3 -I toepassen.py <appboom> <clone van Birdspot-Library> --schrijf  # toepassen

Daarna: `build_life.py`, `build_knowledge.py --check`, `apply_status.py` en `apply_plumage.py` mogen niets extra wijzigen; nieuwe unieke `APP_VERSION` boven .237.

## 4. Bewijs op deze tak (lokaal; geldt niet voor .233 of .237)

| Controle | Uitkomst |
|---|---|
| Node | 78/78; nulmeting 78/78 |
| Generatoren | geen extra wijziging; 108 profielen, 573 bronnen |
| Veldproef 27 soorten, 320 en 390 px | 727 teksten per breedte, 692 zichtbaar, 0 paginafouten, geen overflow. Verborgen maten blijven verborgen |
| Niet zichtbaar (35) | Komen ook op de onaangepaste .226 niet als één tekst voor: zangtekst bij soorten met brongeluid, status opgesplitst |
| Gewijzigde vergelijkingen | Putter/Sijs, Appelvink/Vink en Vink/Huismus zichtbaar in beide richtingen |
| CI | zie de PR |

## 5. Open

| Code | Punt |
|---|---|
| IP-1 | **Opgelost in dit pakket** (akkoord Kevin 24-12-2026). Zie §7 |
| IP-3 | De catalogus (#490, `df3265d`) heeft bij deze drie zinnen nog het onderwerp `seizoen`. Bij de eerstvolgende catalogusronde overnemen, anders verdwijnen de teksten bij een latere integratie weer |
| IP-2 | Bron van 1.27.233 en 1.27.237 ontbreekt in GitHub. Zonder die bron is geen exacte kandidaat te bouwen of te controleren |
| B36 | sp054–sp058 niet opgenomen: B36 is nog niet onafhankelijk gecontroleerd en geaccepteerd, B36-R1 bestaat niet op de tak |
| B35-10 | Blauwborst: gewicht en spanwijdte blijven verborgen; niet bevestigd |
| B35-12 | juveniel kleed Blauwborst: ANWB-vraag open |
| Buiten scope | TH-1, B34-21 |

## 6. Gates

Preview, T5, T6, offline- en updateproef, gegevensbehoud en Samsung: **NOT TESTED** voor deze update. Publieke vrijgave: **HOLD**.

## 7. IP-1 · drie teksten zichtbaar

Alleen het onderwerplabel is gewijzigd; tekst en bronnen zijn gelijk aan `7de7ca4`. De app toont het onderwerp `seizoen` niet.

| Soort | Label | Zichtbaar onder |
|---|---|---|
| sp039 Kneu | `seizoen` → `kleed` | Herkenning, Uitgebreide herkenning, Kleed |
| sp041 Appelvink | `seizoen` → `bouw` | Herkenning, Uitgebreide herkenning, Bouw (zelfde plek als de snavel bij Ekster en Boomkruiper) |
| sp043 Huismus | `seizoen` → `kleed` | Herkenning, Uitgebreide herkenning, Kleed |

Elke tekst staat op 320 en 390 px precies één keer in de soortkaart (`bewijs/ip1-320.json`, `ip1-390.json`). Snel herkennen vermeldt de snavelkleur van de Appelvink en het doffere rood van de Kneu ook, in eigen bewoording; die geaccepteerde teksten zijn niet gewijzigd.

`toepassen.py` geeft op vier bomen (catalogusstand van live, .226, pakket `eafe2ee`, deze tak) byte-gelijke uitkomst en stopt zonder te schrijven bij een afwijkend bestand. Op de echte bron van .233 is het nog niet gedraaid.
