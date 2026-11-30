# Aviandra · F3-REV2-R15 Winterkoning, Tjiftjaf en Fitis

**Ronde:** tweede F3-ronde, batch R15 · **Datum:** 30 november 2026 · **Base:** `683c8cc` (#421, R14b, 1.27.80) · **PR:** #422
**Beoordelaar:** Claude (Opus 5.5, Claude Code cloud), eigen beoordeling; geen onafhankelijke review.
**Status:** PARTIALLY TESTED · eigenaarbesluit open · Release HOLD.

## 1 · Bronnen en tekst

Toegangsgrens deze sessie: geen shell-netwerk naar Vogelbescherming, Sovon, Commons, xeno-canto of iNaturalist. Bronnen zijn gelezen als zoekfragmenten (PARTIALLY TESTED). Rode Lijst: geen van de drie soorten staat in Staatscourant 2017, nr. 68427, en de app toont ook geen status (VERIFIED). ANWB: NOT TESTED.

| Soort | Gelezen bronfragmenten | Oordeel over de app-tekst |
|---|---|---|
| Winterkoning `sp055` | [stats.sovon.nl](https://stats.sovon.nl/stats/soort/10660), veldgidsfragment (KNNV) | Kenmerken en luide zang kloppen. "Standvogel · jaarrond" klopt voor volwassen vogels; Sovon noemt ook enige doortrek van Noord-Europese vogels (eind oktober), wat de app niet vermeldt. |
| Tjiftjaf `sp056` | [Sovon/CES Tjiftjaf-Fitis](https://pub.sovon.nl/static/publicaties/36-44_tjiftjaf-fitis_web_1.pdf), [Limosa 78](https://pub.sovon.nl/static/publicaties/lim_78-4-1_bergkamp.pdf), VroegeVogels | Zang als zekerste kenmerk, meestal donkere poten en korte vleugelpunt kloppen; de app formuleert de pootkleur terecht voorzichtig. "Zomergast, ook wintergast · jaarrond" klopt: in zachte winters blijven enkele honderden. |
| Fitis `sp057` | [stats.sovon.nl](https://stats.sovon.nl/fitis), VroegeVogels | Aflopende zang, lichte poten en lange vleugelpunt kloppen. "Maart–september" klopt: aankomst vanaf eind maart, na eind september schaars. |

## 2 · Beeld

Alle vijf lokale bestanden hebben dezelfde blob-SHA als in de eerste ronde. Herkomst en licentie steunen op origcheck R15/R16 (16-11-2026).

| Bestand | Rol | Oordeel |
|---|---|---|
| `sp055` · Alexis Lours · CC BY 4.0 | Hoofdfoto | Uitstekend. |
| `sp055-juv` · caroline legg · CC BY 4.0 | Juveniel | Dezelfde opname als het origineel (uitsnede). De leeftijd volgt de bestandsnaam; het kleed geeft bij deze soort weinig zekerheid. |
| `sp056` · Alexis Lours · CC BY 4.0 | Hoofdfoto | Goed: donkere poten, korte vleugelpunt. |
| `sp056-flight` · Falco2022 · CC BY-SA 4.0 | Overige, fladderend tussen riet | **Aandachtspunt:** sterke blauwe kleurzweem op de vleugels, en de bestandsnaam "Flight design.jpg" noemt geen soort. Staat terecht niet als vrije vlucht. |
| `sp057` · Andreas Trepte · CC BY-SA 2.5 | Hoofdfoto | Goed: lichte poten, duidelijke wenkbrauw, lange vleugelpunt. Dit is de enige foto van de soort. |

## 3 · Vergelijkingen

Vijf fotoparen, alle in beide richtingen geopend (10 paneelweergaven): Winterkoning ↔ Heggenmus (LK-028) en ↔ Boomkruiper (LK-029); Tjiftjaf ↔ Fitis (LK-030); Fitis ↔ Fluiter (LK-031); Tjiftjaf ↔ Fluiter (LK-032).

## 4 · Audio en tests

- **Winterkoning:** geen gidsopname, terwijl de luide zang een hoofdkenmerk is. De zoektocht naar kandidaten is BLOCKED zonder netwerk.
- **Tjiftjaf:** twee gidsopnamen (T.Voekler, CC BY-SA 3.0; Benoît Van Hecke, CC BY-SA 4.0). De rechten zijn gelijk aan Commons volgens origcheck R16. Soort en geluidstype volgen alleen het bronlabel; de app toont ze als "Niet gecontroleerd". Menselijke luistercontrole OPEN.
- **Fitis:** twee gidsopnamen (Oona Räisänen, publiek domein; L. Shyamal, CC BY 3.0). **Aandachtspunt:** de roep komt uit "OsloPhylloscopus.ogg", een bestandsnaam die alleen het geslacht noemt. Juist bij het paar Fitis–Tjiftjaf is dat zwak bewijs. Menselijke luistercontrole OPEN.
- **Browser:** `tests/test_f3_rev2_r15_browser.py` PASS. Lokale Chromium op 320/360/390 px: 10 paneelweergaven met gedecodeerde foto's naast elkaar, zoom en terug, tekst, audiostatus. Op 390 px offline heropening vanuit alle drie de kaarten.
- **Structuur:** `tests/test_f3_rev2_r15.mjs`.
- **Samsung en preview:** NOT TESTED.

## 5 · Open punten en eigenaarbesluit

Per open punt het ontbrekende bewijs:
- **Winterkoning:**
  - Gidsopname: een kandidaat met licentie, plus menselijke luistercontrole.
  - Juveniel: een bron met leeftijdsannotatie, of zichtbare jeugdkenmerken.
  - Vrije-vluchtfoto.
  - Doortrek: meenemen in de statuscontrole.
- **Tjiftjaf:**
  - Overige-foto: de Commons-omschrijving nalezen of de foto vervangen.
  - Luistercontrole van beide opnamen.
  - Vrije-vluchtfoto en juvenielfoto.
- **Fitis:**
  - Roep-opname: een Commons-omschrijving die de soort noemt, of een luistercontrole door iemand die Fitis- en Tjiftjafroep onderscheidt.
  - Luistercontrole van beide opnamen.
  - Juvenielfoto en vrije-vluchtfoto.
- **Alle drie:** ANWB, Vogelbescherming-soortpagina en onafhankelijke review.

R15 vraagt geen tekst- of datacorrectie. Besluit:
- **A:** eerst verdiepen. Vraagt hostgoedkeuring voor commons.wikimedia.org en xeno-canto.org: de Fitis-roep en de Tjiftjaf-foto nagaan en kandidaat-opnamen voor de Winterkoning zoeken.
- **B:** registreer de open punten en ga door naar R16: Fluiter, Zwartkop en Tuinfluiter (sp058, sp059, sp060).

**Advies: B**, met de Fitis-roep als eerste punt voor de luistercontrole.

Stand na deze herbeoordeling: **45/140** in de tweede ronde, **42** vastgelegde besluiten, **3** open, **0** volledige F3-aftekeningen.

<a id="r15a"></a>
## R15-A · Verdieping op 30 november 2026 (terugval B geactiveerd)

De eigenaar koos A met B als terugval (bericht 14:03, PR #422). Toegang deze sessie: `commons.wikimedia.org` gaf een sitefout. Een Commons-spiegel was alleen bereikbaar voor pagina's die in de zoekresultaten stonden; de spiegelpagina van de Fitis-roep vroeg hostgoedkeuring, die niet beantwoord werd.

**1. Fitis-roep `OsloPhylloscopus.ogg` (L. Shyamal, CC BY 3.0).**
- Vastgelegd zoals de eigenaar meldde, met bronlink: Commons noemt het bestand nu een Fitis-roep; de uploadhistorie vermeldt de vogel oorspronkelijk als ongedetermineerd.
- Claude kon de pagina niet zelf lezen: BLOCKED.
- Gevolg: het soortlabel berust op een latere toevoeging. Status blijft NOT TESTED; de app toont "Niet gecontroleerd".
- Nodig: een onafhankelijke luistercontrole door iemand die Fitis- en Tjiftjafroep onderscheidt.

**2. Tjiftjaf-foto `Flight design.jpg` (Falco2022, CC BY-SA 4.0).**
- **Oorspronkelijke soortvermelding:** de beschrijving van de uploader noemt geen soort ("The shot for me represents the agility in floating in the air … It can be defined as a perfect design."). De soort berust alleen op de Commons-categorie "Phylloscopus collybita", naast "Phylloscopidae in Italy". De opnamedatum 2 maart 2008 in Italië past bij een Tjiftjaf, maar is geen bewijs. Bron: Commons-API-snapshot van 16-11-2026 in `docs/media-intake/2026-11-16/r16-discover/candidates.json`. Wie de categorie toevoegde en wanneer: uploadhistorie BLOCKED.
- **Kleurzweem:** vergeleken met de Commons-preview zit de blauwe zweem op vleugels en stuit al in het origineel; onze omzetting heeft hem niet veroorzaakt. De vleugels lijken blauwgrijs in plaats van olijfbruin. Pootkleur, vleugelpunt en zang, de kenmerken die van de Fitis scheiden, zijn niet zichtbaar.
- **Oordeel:** de foto is voor herkenning weinig bruikbaar en kan over de kleur misleiden. Kwaliteit: NOT VERIFIED.
- **Voorstel:** uit de gids (naar retired) tot er een kleurgetrouwe foto met soortvermelding is.

**3. Winterkoning, zangopname.** Kandidaat gevonden en via de Commons-spiegel gelezen:
- *Eurasian wren 2023 12 25 02.webm*, Alexis Lours, CC BY 4.0. De beschrijving zegt "An Eurasian wren (Troglodytes troglodytes) singing in Franconville, France." Het is featured media op Commons: 1 min 12 s, WebM-video met geluid, 1080p-versie 54 MB. Dezelfde maker als de hoofdfoto van de Winterkoning.
- Rechten: VERIFIED (gelezen). SHA-1 van het origineel: NOT TESTED.
- Import BLOCKED: om de audio te extraheren is netwerktoegang tot upload.wikimedia.org nodig. Volgens de afspraak komt de opname pas na menselijke luistercontrole in de gids. Luisterstatus: NOT TESTED. Status: kandidaat, niet in de app.
- Xeno-canto heeft vooral Winterkoning-opnamen onder NC-licentie. Die heb ik niet gekozen, omdat de gids tot nu toe alleen CC BY, CC BY-SA, CC0 of publiek domein gebruikt.

**Besluitpunten voor later (geen blokkade voor R16):**
- Tjiftjaf-foto: verwijderen (advies) of houden.
- Fitis-roep: houden met "Niet gecontroleerd" tot de luistercontrole, of tijdelijk verbergen.

Teller na R15-A: **45/140** in de tweede ronde, **45** vastgelegde besluiten, **0** open, **0** volledige F3-aftekeningen.

**Eindmarkering · F3-REV2-R15-A · PARTIALLY TESTED · verdieping deels uitgevoerd, geblokkeerde punten geregistreerd · R16 gestart (terugval B).**
