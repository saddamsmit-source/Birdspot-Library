# Koereiger en Kleine Zilverreiger in 3D

Beide staan als volwassene buiten broedkleed, in dezelfde schaal en met een gedeelde camera. De modellen zijn TEST_ONLY. Ze komen van twee eigen mazen, met kleur op de hoekpunten en afzonderlijke materialen voor veren, snavel, ogen, poten en nagels. De visueel geraadpleegde foto's zijn geen texturen of ingesloten assets.

| Wat | Gebruikte referentie | Bijdrage |
| --- | --- | --- |
| Koereiger, lichaamsbouw en kleur | [Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/Koereiger) en [Andrea Mologni, iNaturalist](https://www.inaturalist.org/photos/116157768), CC BY-SA 4.0 | Gedrongen houding, volle borst, stevige gele snavel, tint buiten broedtijd |
| Kleine Zilverreiger, profiel en voeten | [Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/kleine-zilverreiger) en [Florin Feneru, iNaturalist](https://www.inaturalist.org/photos/172413835), CC BY 4.0 | Relatief lange, smalle hals, donkere snavel, donkere loopbenen en contrasterende tenen |
| Kleed en geslacht | [Blasco-Zumeta & Heinze, Koereiger](https://www.blascozumeta.com/specie_files/01110_ENG_Bubulcus_ibis_aranzadi.pdf) en [Blasco-Zumeta & Heinze, Kleine Zilverreiger](https://blascozumeta.wimbitek.com/specie_files/01190_ENG_Egretta_garzetta_aranzadi.pdf) | Gelijk verenkleed bij man en vrouw. Sommige maatverschillen zijn alleen met biometrie bruikbaar. Geen geslachtsvariant op basis van uiterlijk |

De vier tenen en kromming van de nagels, veerlagen, neusopening, iris en gezichtshuid zijn gericht gemodelleerde close-updetails. Kleur van gezichtshuid, iris en poten varieert. Buiten broedkleed kan de Koereiger een lichte zweem behouden. Het model toont een overwegend wit exemplaar. Het paar toont één houding per soort. Broedkleed, juveniel en vlucht vallen buiten de proef. Onafhankelijke ornithologische beoordeling en beoordeling op een fysiek toestel staan open.

## Reproduceerbaar bouwen

```bash
blender -b -t 4 --python-exit-code 1 --python tools/models3d/build_egrets.py
python tools/models3d/build_models.py
node tests/test_models3d_manifest.mjs
python tests/test_models3d_browser.py
```

Open in een testbuild `?3dtest=1`, ga naar **Soorten**, kies **Koereiger** of **Kleine Zilverreiger** en tik onder **Lijkt op** op **Vergelijk in 3D**. De proef blijft afgeschermd voor de gewone gids.
