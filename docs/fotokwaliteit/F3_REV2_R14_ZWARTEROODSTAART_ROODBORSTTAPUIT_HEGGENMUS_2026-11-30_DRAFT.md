# Aviandra · F3-REV2-R14 Zwarte Roodstaart, Roodborsttapuit en Heggenmus

**Ronde:** tweede F3-ronde, batch R14 · **Datum:** 30 november 2026 · **Base:** `2c394f0` (#420, R13b) · **PR:** #421
**Beoordelaar:** Claude (Opus 5.5, Claude Code cloud), eigen beoordeling; geen onafhankelijke review.
**Status:** PARTIALLY TESTED · eigenaarbesluit open · Release HOLD.

## 1 · Bronnen, tekst en status

Toegangsgrens deze sessie: geen shell-netwerk naar Vogelbescherming, Sovon, Commons, xeno-canto of iNaturalist. Bronnen zijn gelezen als zoekfragmenten (PARTIALLY TESTED). De Rode Lijst is gelezen in de PDF van Staatscourant 2017, nr. 68427: geen van de drie soorten staat erop, en de app toont ook geen status (VERIFIED). ANWB: NOT TESTED.

| Soort | Gelezen bronfragmenten | Oordeel |
|---|---|---|
| Zwarte Roodstaart `sp051` | Vogelbescherming-stadsvogelfactsheet, [De Gierzwaluw 2001](https://natuurtijdschriften.nl/pub/683680/GIER2001039001006.pdf) (winterwaarnemingen Amsterdam), [Fitis 2021](https://natuurtijdschriften.nl/pub/1019456/FIT2021057001020.pdf) | Kenmerken kloppen. **Statusdata tegenstrijdig:** het label zegt "Zomergast, ook wintergast", wat door Vogelbescherming wordt gedragen (overwintert in toenemende mate in Nederland). Maar de maanden zijn maart–november, dus de seizoensfilter toont de soort niet van december tot en met februari. |
| Roodborsttapuit `sp053` | [Sovon Nieuws 2020](https://natuurtijdschriften.nl/pub/1023054/SVNN2020033002009.pdf), [Sovon-bouwsteen A276 (2024)](https://stats.sovon.nl/static/publicaties/A276_Roodborsttapuit_broedvogel_versie_okt_2024.pdf), VroegeVogels 2021 (onderzoek Christiaan Both), [Natura 2000-profiel](https://www.natura2000.nl/sites/default/files/profielen/Vogels_oud/Profiel_vogel_A276.pdf) | Kenmerken kloppen; het witte nekje en de ontbrekende wenkbrauwstreep (tegenover Paapje) worden gedragen. **Status wijkt af:** de app zegt "Standvogel, ook zomergast"; de bronnen noemen een trekvogel waarvan 1–3% hier overwintert. |
| Heggenmus `sp054` | Zoekfragment dat Vogelbescherming citeert: blauwgrijze kop en borst, spitse snavel | Kenmerken kloppen. Status deze sessie niet getoetst. |

## 2 · Beeld

Alle negen lokale bestanden hebben dezelfde blob-SHA als in de eerste ronde. Herkomst en licentie steunen op origcheck R14/R15 en de intake R15-media (16-11-2026); de sha256 van de Heggenmus-juveniel is lokaal gelijk aan het intakebewijs.

| Bestand | Rol | Oordeel |
|---|---|---|
| `sp051-hero-male` · Luiz Lapa · CC BY 2.0 | Hoofdfoto mannetje | Uitstekend. |
| `sp051` · El Golli Mohamed · CC BY-SA 4.0 | Vrouwtje, lijstminiatuur | Goed. |
| `sp051-juv` · Marie-Lan Taÿ Pamart · CC BY 4.0 | Juveniel | **Rol twijfelachtig.** Glad grijsbruin kleed zonder jeugdschubben of -vlekken; de vogel draagt rupsen in de snavel zoals een voerende ouder; opname van 12 mei. Eerder een vrouwtje of eerstejaars vogel. De bron noemt het een juveniel. Staat niet in een vergelijkingspaneel. |
| `sp053-hero-male` · Charles J. Sharp · CC BY-SA 4.0 | Hoofdfoto mannetje | Uitstekend. |
| `sp053` · Fernando Losada Rodríguez · CC BY-SA 4.0 | Mannetje, lijstminiatuur | Goed. |
| `sp053-female-review` · Caroline Legg · CC BY 2.0 | Vrouwtje | Goed. |
| `sp053-juv-review` · Vcebollada · CC BY-SA 4.0 | Juveniel | Goed. |
| `sp054` · Hobbyfotowiki · CC0 | Hoofdfoto | Goed. |
| `sp054-juv` · caroline legg · CC BY 2.0 | Juveniel | Goed; gele mondhoek en gestreepte kop. |

Geen van de drie soorten heeft een vrije-vluchtfoto.

## 3 · Vergelijkingen

Negen fotoparen, alle in beide richtingen geopend (18 paneelweergaven):
- Zwarte ↔ Gekraagde Roodstaart (LK-024): mannetjes en vrouwtjes.
- Roodborsttapuit ↔ Roodborst (LK-023): drie panelen.
- Heggenmus ↔ Roodborst (geen LK-ID), Huismus (LK-026), Ringmus (LK-027) en Winterkoning (LK-028).
- Roodborsttapuit ↔ Paapje (LK-025) staat alleen als tekst in de kaart; het fotopaneel is terecht verborgen.

## 4 · Audio en tests

- **Audio:** geen van de drie soorten heeft een gidsopname. De zoektocht naar kandidaten is BLOCKED zonder netwerk. De app toont geen audiospeler.
- **Browser:** `tests/test_f3_rev2_r14_browser.py` PASS. Lokale Chromium op 320/360/390 px: 18 paneelweergaven met gedecodeerde foto's naast elkaar, zoom en terug, tekst; het Paapje-paneel is verborgen. Op 390 px offline heropening vanuit alle drie de kaarten.
- **Structuur:** `tests/test_f3_rev2_r14.mjs`.
- **Samsung en preview:** NOT TESTED.

## 5 · Eigenaarbesluit

1. **Zwarte Roodstaart, seizoensdata.** Zet de maanden op jan–dec en het label op "Zomergast, ook wintergast · jaarrond", zoals bij de Tjiftjaf. Gevolg: de soort verschijnt ook in de winterfilter. Alternatief: "ook wintergast" weghalen en maart–november houden.
2. **Roodborsttapuit, status.** Wijzig "Standvogel, ook zomergast" in "Zomergast, ook wintergast · jaarrond". Dit raakt de statusfilter, de statustegel en de Home-badge; de seizoensfilter blijft jan–dec. Alternatief: meenemen in de datasetbrede statuscontrole.
3. **Zwarte Roodstaart, rol jonge vogel.** Verplaats `sp051-juv` naar Overige herkenningsfoto's als "Vrouwtje of eerstejaars met voer" en registreer juveniel als open materiaalgat. Geen nieuwe media.
4. **Vervolg R14.**
   - **A:** eerst verdiepen (vluchtfoto's, opnamen, soortpagina's); vraagt hostgoedkeuring.
   - **B:** voer de gekozen punten 1–3 uit in R14b met versieverhoging, registreer de rest en ga door naar R15: Winterkoning, Tjiftjaf en Fitis (sp055, sp056, sp057).

**Advies:** ja op punt 1 (jan–dec), punt 2 en punt 3, en B op punt 4.

Stand na deze herbeoordeling: **42/140** in de tweede ronde, **39** vastgelegde besluiten, **3** open, **0** volledige F3-aftekeningen.

<a id="r14b"></a>
## R14b · Uitgevoerd als Aviandra 1.27.80 (30 november 2026)

De eigenaar keurde punten 1–3 goed en koos B (bericht 12:40, PR #421). R14 blijft **PARTIALLY TESTED**; R15 (Winterkoning, Tjiftjaf, Fitis) is vrijgegeven.

**Wijzigingen (via brondata en generatoren, niets handmatig in gegenereerde bestanden):**
1. **Zwarte Roodstaart.** `docs/data/vogellijst-nederland.json`: maanden jan-dec → `apply_status.py` → status "Zomergast, ook wintergast · jaarrond". Kennisprofiel (`knowledge.json` → `speciesKnowledge.js`): "Overwintering in Nederland is schaars en komt vooral in zachte winters voor.", met twee nieuwe bronnen (Vogelbescherming-factsheet, De Gierzwaluw 2001). Leefwijze (`species_life.json` → `speciesLife.js`): trektekst gelijkgetrokken.
2. **Roodborsttapuit.** Vogellijst: status Zomergast, extra Wintergast, maanden jan-dec → "Zomergast, ook wintergast · jaarrond". Het kennisprofiel-bronverschil over de status is opgelost en verwijderd; de leefwijze-trektekst noemt niet langer "Standvogel".
3. **sp051-juv.** `field-guide-media.json` → `build.py`: van Verenkleed (Juveniel) naar Overige herkenningsfoto's, bijschrift "Zwarte Roodstaart met voer", zonder leeftijds- of geslachtslabel. Juveniel toont nu alleen tekst; een passende juvenielfoto staat open. Beeldinventaris en soortaudit (M8, status) gericht bijgewerkt.
4. `sw.js` 1.27.79 → 1.27.80; README-regel.

**Tests:**
- `tests/test_f3_rev2_r14b_browser.py` PASS:
  - Winterselectie toont de Zwarte Roodstaart.
  - Met "Zonder jaarrondvogels" verdwijnen Zwarte Roodstaart en Roodborsttapuit; dat is het directe gevolg van jan–dec.
  - Roodborsttapuit staat niet meer onder Standvogel, wel onder Zomergast (badge "Zomergast") en onder Wintergast (badge "Ook wintergast"). De Zwarte Roodstaart heeft onder Wintergast de badge "Ook wintergast".
  - Statustegel "Zomergast · ook wintergast" en "Jaarrond in Nederland" voor beide, op 320/360/390 px.
  - De overwinteringszin is zichtbaar.
  - De foto met voer staat onder Overige en niet onder Juveniel.
- Structuurtest controleert ook de Home-statusregel ("In Nederland: Zomergast, ook wintergast · het hele jaar").
- Bestaande browsertests seizoensfilter, soortaudit, lookalike R14/R15/R43 PASS.
- `test_lookalike_r15.mjs` aangepast: het bronverschil mag verdwijnen zodra het bij eigenaarbesluit is opgelost.

**Geregistreerd voor later (met ontbrekend bewijs):**
- Zwarte Roodstaart: passende juvenielfoto.
- Vrije-vluchtfoto's en gidsopnamen voor alle drie.
- Heggenmus: statusbron.
- Roodborsttapuit ↔ Paapje: fotopaar zodra Paapje een gidsfoto heeft.
- ANWB, Vogelbescherming-soortpagina's, Sovon en onafhankelijke review.

Teller na R14b: **42/140** in de tweede ronde, **42** vastgelegde besluiten, **0** open, **0** volledige F3-aftekeningen.

**Eindmarkering · F3-REV2-R14b · PARTIALLY TESTED · besluit B uitgevoerd in 1.27.80 · R15 vrijgegeven.**
