# Aviandra 3D-veldproef · Koolmees en Pimpelmees

Aviandra 1.27.108 toont bij beide soorten één volwassen vogel op een tak. Op de eigen soortkaart opent **3D bekijken** de vergelijking via `?3dtest=1`. Wissel tussen **Mannetje** en **Vrouwtje** met behoud van kijkhoek en vergroting. Beide soorten zijn AI-modellen in de veldproef.

## Herkenning

Bij de Koolmees blijft de borststreep verbonden met de donkere keel. Het mannelijke voorbeeld heeft een bredere streep, vooral op de buik. Bij de vrouwtjesweergave zijn de flanken van die streep ingevuld met de gele veren van dezelfde basistextuur. De witte wangen, olijfgroene rug en lichte vleugelstreep blijven herkenbaar. [Vogelbescherming Nederland](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/koolmees) · [Blasco-Zumeta en Heinze, fotovergelijking borststreep](https://www.blascozumeta.com/specie_files/14640_ENG_Parus_major_aranzadi.pdf)

De Pimpelmees heeft een blauwe kruin, donkere oogstreep en witte wangen. Het mannelijke voorbeeld toont wat dieper blauw op kruin, hals en vleugeldekveren. Het vrouwelijke voorbeeld heeft een grijzere tint op deze delen. De verschillen overlappen in het veld. De afgebeelde tinten zijn voorbeelden binnen het zichtbare spectrum. [Ringers Digiguide, vergelijkingsbeelden](https://ringersdigiguide.ottenby.se/species/cyanistes-caeruleus/sexing/) · [Vogelbescherming Nederland](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/pimpelmees)

## Werkwijze en bevindingen

- Per soort is één eigen gegenereerd invoerbeeld gebruikt voor Tripo H3.1 High. De gidsfoto’s zijn bekeken voor houding, bouw en veertekening. De twee referentiebeelden kostten samen 560 credits. De twee GLB-generaties kostten samen 3.600 credits.
- Voor de beoordeling zijn beide geslachtsvoorbeelden met dezelfde camera en belichting gerenderd. Van voren is de Koolmeesstreep het duidelijkst. Bij de Pimpelmees helpt het kruinaanzicht om het kleinere kleurverschil te zien. De modellen zijn ook opzij, van achteren en van boven bekeken.
- De kijkrichtingen volgen het snavelvlak en de langsas van de vogel. De aanwijzers van de vleugelstrepen zijn op de zichtbare lichte veren geplaatst met een doorsnede van de werkelijke geometrie. Een uitstekende streng in de nek van de Pimpelmees is dichter naar de nek gebracht.
- Elk paar deelt een soortspecifiek GLB en wisselt de kleurtextuur. Dit houdt de vorm en camera consistent. Het optionele offline pakket bewaart de GLB, de vrouwelijke textuur en het terugvalbeeld per soort.
- De Artlist-uitvoer kon via de bestaande downloadroute worden opgehaald toen de statusaanvraag geen resultaat gaf. De oorspronkelijke generaties en het creditverbruik bleven gelijk.

Gebruik `tools/models3d/mezen_tripo.py` met de twee oorspronkelijke Tripo-GLB’s voor herhaalbare textuurcorrecties en geometrische uitlijning. Oorspronkelijke SHA-256 Koolmees `3d797fb074063fb05666a1b9f1f82109172b14d9258473d6035977784b82fb6b`. Oorspronkelijke SHA-256 Pimpelmees `0fb2c768ebcae9bd356e44082a2fae5082c50806473ddd7c971ba3199a533dfd`.

## Verfijning in 1.27.109

- Beoordeel het geslachtsverschil eerst op de hoek die de gebruiker bij het openen ziet. De Koolmees opent meer van voren met zicht op de buikstreep. De Pimpelmees opent hoger met zicht op de kruin. In de vergelijking blijft de camera op precies dezelfde plek staan.
- De vrouwelijke Koolmees heeft een smallere buikstreep. De gele veertextuur loopt door tot de rand van de streep. Bij de Pimpelmees zijn kruin, halsband en dekveren dieper blauw bij het mannetje en grijzer blauw bij het vrouwtje. De tinten zijn gekozen binnen de variatie van volwassen vogels.
- Beide modellen gebruiken de oorspronkelijke Tripo-uitvoer met 3200 px kleurtexturen en een normal map van 3072 px. Controleer het veerdetail op mobiele openingsgrootte en in een uitsnede onder hetzelfde licht. De optionele offline pakketten bevatten circa 7,4 MB voor de Koolmees en 7,7 MB voor de Pimpelmees, exclusief de gedeelde viewer. Extra Artlist-tegoed was niet nodig.
- Als hoofdfoto van de Koolmees is een scherpe opname van een mannetje gekozen met de hele vogel groot in beeld. Controleer bij vervanging ook het beeld in de mobiele kaart, de vergroting en de foto-informatie. De opname van TRinaud is uitgesneden rond de vogel en als 1542 × 1600 px WebP opgeslagen. [Fotobron en licentie](https://commons.wikimedia.org/wiki/File:Great_tit_%28Parus_major%29_2020.jpg)
