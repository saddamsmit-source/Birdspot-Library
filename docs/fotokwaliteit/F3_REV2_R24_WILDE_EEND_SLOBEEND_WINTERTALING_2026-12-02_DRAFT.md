# F3-REV2-R24 · Wilde Eend, Slobeend en Wintertaling

2 december 2026 · PR #443 · beoordeelde appcommit `f14218ebbb45818bbc542a5b07d530ebd1f674c3` · 1.27.123 · ChatGPT Work / Codex.

**PARTIALLY TESTED.** Na R24 zijn 72/140 soorten hercontroleerd. 66 besluiten zijn vastgelegd, zes staan open (R17 en R24) en nul soorten hebben een volledige F3-PASS. Release HOLD.

## Bevindingen

| Soort | Status en herkenning | Foto’s en vergelijkingen |
| --- | --- | --- |
| Wilde Eend (sp089) | De app noemt Standvogel en Wintergast. Sovon noemt een geschat trekmaximum van 450.000–550.000 in november (2016/17–2020/21). | Zes beelden. Het echte vrijevluchtbeeld en het beeld passend bij landing hebben verschillende rollen. De eclipsfoto heeft een gele snavel. De tegenstrijdige historische labels over geslacht geven aanleiding om de rol voorlopig te laten. De vergelijkingen met Krakeend en Slobeend werken in beide richtingen. |
| Slobeend (sp090) | De app noemt Standvogel en Wintergast. Sovon noemt 35.300–44.400 doortrekkers in oktober–november (2016/17–2020/21). De brede spatelvormige snavel is zichtbaar. | Vier beelden. Het vluchtbeeld toont een luchtgedragen mannetje met poten omlaag. De vliegfase blijft open. Het fotopaneel tegen Wilde Eend heet nu 'mannetjes in vrije vlucht'. De juvenielrol berust op eerdere bronannotatie. De opgenomen roep komt volgens het bronregister van een gehouden vogel. |
| Wintertaling (sp091) | De app noemt Wintergast en Standvogel. Sovon noemt 100.000–140.000 doortrekkers in oktober–november (2016/17–2020/21). | Zeven beelden. De standaardlijst gebruikt de groepsfoto en de detailkaart het Sharp-portret van een man. Met Zomertaling zijn drie fotopanelen per richting getoond. De foto's in eclipskleed tonen verschillende houdingen. Een wederzijdse vergelijking met Wilde Eend ontbreekt. |

## Eigenaarbesluit open

- **A · Registreren.** Bewaar de bevindingen in het register.
- **B · Gerichte correcties.** Voeg Doortrekker toe bij alle drie, met behoud van hun bestaande primaire en aanvullende statussen. Gebruik het gecrediteerde Sharp-portret als standaardlijstfoto van Wintertaling en laat het groepsbeeld bij Overige. Voeg een wederzijdse tekstvergelijking Wintertaling ↔ Wilde Eend toe met formaat en vleugelspiegel als herkenningskenmerken. Noem het bestaande mannetjespaar Wilde Eend ↔ Slobeend 'mannetjes in vlucht' en vermeld de onzekere vliegfase van de Slobeend.
- **C · B met kandidatenonderzoek.** Zoek aanvullend een geschikte vrijevluchtfoto van een mannetjes-Slobeend en een pose-gelijk eclipskleedpaar voor Wintertaling en Zomertaling. Toets bron, rechten, zichtbare kenmerken en rol voordat beelden worden voorgesteld.

## Bewijs per laag

| Laag | Uitkomst |
| --- | --- |
| Vogelbescherming en Sovon | VERIFIED voor de gelezen soort- en aantallenpassages. Schattingen behouden hun meetperiode. |
| ANWB | NOT TESTED. |
| Foto’s | Alle 17 actieve beelden geopend en visueel beoordeeld. De SHA-256 van elk bestand komt overeen met [F2-29](F2_29_BRON_EN_LIMIETEN.json). Voor de zes Wilde Eend-beelden bestaat ook [origcheck-r24](../media-intake/2026-11-20/origcheck-r24/visual-review.json). Rechten en nieuwe origineelvergelijking blijven PARTIALLY TESTED. |
| Audio | Acht bestanden volledig gedecodeerd met ffmpeg en technisch afgespeeld in Chromium. Onafhankelijke soort-, geslachts- en roeptypecontrole NOT TESTED. Rechtenmetadata uit het bestaande register. |
| Browser | Chromium 320 en 390 px, twaalf fotopanelen, zoom en terugnavigatie. Acht technische afspeelbeurten per schermbreedte. |
| Toestel, preview en productie | NOT TESTED. |

## Geraadpleegde bronnen

[Vogelbescherming Wilde Eend](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/wilde-eend) · [Sovon Wilde Eend](https://stats.sovon.nl/stats/soort/1860) · [Vogelbescherming Slobeend](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/slobeend) · [Sovon Slobeend](https://stats.sovon.nl/stats/soort/1940) · [Vogelbescherming Wintertaling](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/wintertaling) · [Sovon Wintertaling](https://stats.sovon.nl/stats/soort/1840)

## Eigenaarbesluit R24 uitgevoerd (2 december 2026, Claude Opus 5.5)

De eigenaar koos **B** (ca. 23:25 CET, vastgelegd in de [writerclaim](https://github.com/saddamsmit-source/Birdspot-Library/pull/443#issuecomment-7360601904)). Uitgevoerd op `0d691a3`. Appversie **1.27.124**: 1.27.125 en 1.27.127 zijn bezet door #453 en #454.

| Soort | Uitgevoerd | Blijft open |
| --- | --- | --- |
| Wilde Eend | Status "Standvogel, ook doortrekker en wintergast"; vindbaar onder Standvogel, Doortrekker en Wintergast. Wederzijdse tekstvergelijking met Wintertaling op formaat (50–65 tegenover 34–38 cm) en vleugelspiegel (donkerblauw met witte randen tegenover glanzend groen); bron [Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/wilde-eend), gelezen 2-12-2026 | geslachtsclaim eclipsbeeld, luistercontrole, ANWB |
| Slobeend | Zelfde status. Het fotopaar heet nu "Wilde Eend en Slobeend · mannetjes in vlucht"; de tip zegt dat de vliegfase van de Slobeend-foto niet is vastgesteld | vrije vliegfase, juvenielleeftijd, luistercontrole (roep van een gehouden vogel), ANWB |
| Wintertaling | Status "Wintergast, ook standvogel en doortrekker"; de primaire status Wintergast blijft. Sharp-portret is de standaardlijstfoto, met dezelfde credits als de hoofdfoto. Het groepsbeeld (gailhampshire, CC BY 2.0) staat als "Groep · rustend" bij Overige | pose-gelijk eclipskleedpaar met Zomertaling, luistercontrole, ANWB |

Teller: 72/140, 69 besluiten, 3 open (R17), 0 volledige F3-PASS.

Ook hersteld: `tests/test_species_detail.py` verwachtte na R23-B nog `sp084.webp` in het paneel Blauwe Reiger ↔ Purperreiger. Dat veroorzaakte de mislukte Species Data QA op `0d691a3`. De verwachting is nu de uitsnede `sp084-portrait-crop.webp`. In `test_lookalike_r24.mjs` sluit de fotocontrole tekstvergelijkingen voortaan uit.
