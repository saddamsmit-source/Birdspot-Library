# Koereiger en Kleine Zilverreiger in 3D

Beide staan als volwassene, buiten broedkleed en in broedkleed, in dezelfde schaal en met een gedeelde kijkhoek. Een close-up centreert het overeenkomstige kenmerk bij elke vogel afzonderlijk. De vier appmodellen zijn TEST_ONLY. Ze zijn in Blender opgebouwd met afzonderlijke materialen voor veren, snavel, ogen, poten en nagels. De visueel geraadpleegde foto's zijn geen texturen of ingesloten assets.

| Wat | Gebruikte referentie | Bijdrage |
| --- | --- | --- |
| Koereiger, lichaamsbouw en kleur | [Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/Koereiger) en [Andrea Mologni, iNaturalist](https://www.inaturalist.org/photos/116157768), CC BY-SA 4.0 | Gedrongen houding, volle borst, stevige gele snavel, tint buiten broedtijd |
| Kleine Zilverreiger, profiel en voeten | [Vogelbescherming](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/kleine-zilverreiger) en [Florin Feneru, iNaturalist](https://www.inaturalist.org/photos/172413835), CC BY 4.0 | Relatief lange, smalle hals, donkere snavel, donkere loopbenen en contrasterende tenen |
| Kleed en geslacht | [Blasco-Zumeta & Heinze, Koereiger](https://www.blascozumeta.com/specie_files/01110_ENG_Bubulcus_ibis_aranzadi.pdf) en [Blasco-Zumeta & Heinze, Kleine Zilverreiger](https://blascozumeta.wimbitek.com/specie_files/01190_ENG_Egretta_garzetta_aranzadi.pdf) | Gelijk verenkleed bij man en vrouw. Sommige maatverschillen zijn alleen met biometrie bruikbaar. Geen geslachtsvariant op basis van uiterlijk |

## Details

- Koereiger in broedkleed heeft oker op kruin, borst en mantel en lichtere poten. Buiten broedkleed blijven de poten doorgaans donkerder. Op mantel en bovenborst kan een lichte buffzweem aanwezig blijven.
- Kleine Zilverreiger heeft een smalle donkere snavel, donkere loopbenen en gele tot geelgroene tenen. In broedkleed blijven de sierveren wit en zijn twee lange nekveren ontwikkeld. De sierveren op borst en mantel zijn ook apart gemodelleerd.
- De keuze voor broedkleed is een seizoensvariant. De knop **Man of vrouw?** legt gelijk verenkleed en de beperkte rol van een gemeten vleugellengte bij de Koereiger uit.
- De mazen onderscheiden de vier tenen, gebogen nagels, veerlagen, neusopening, iris en gezichtshuid. De gelaagde textuur is met oorspronkelijke geometrie en hoekpuntkleur opgebouwd. Kleur van gezichtshuid, iris en poten varieert. De 3D-proef bevat één staande houding per kleed. Jeugdkleed, baltsverkleuringen en vlucht vallen buiten de proef. Onafhankelijke ornithologische beoordeling en de test op een fysiek toestel staan open.

Voor de visuele beoordeling is ook een besloten beeldproef gemaakt met zelfgegenereerde Artlist-referenties en twee getextureerde broedkleedmodellen. Die hebben een eigen herkomstlabel in de losse viewer. De determinatie blijft gebaseerd op de ornithologische bronnen hierboven. De Artlist-uitvoer is buiten de openbare branch gehouden. [Artlist Terms of Use, Ownership and Assignment of Output](https://artlist.io/help-center/privacy-terms/terms-of-use/#14-ai-services).

## Reproduceerbaar bouwen

```bash
blender -b -t 4 --python-exit-code 1 --python tools/models3d/build_egrets.py
python tools/models3d/build_models.py
node tests/test_models3d_manifest.mjs
python tests/test_models3d_browser.py
```

Open in een testbuild `?3dtest=1`, ga naar **Soorten**, kies **Koereiger** of **Kleine Zilverreiger** en tik onder **Lijkt op** op **Vergelijk in 3D**. De proef blijft afgeschermd voor de gewone gids.
