# Goudhaantje en Vuurgoudhaan in 3D

## Kandidaat 1.27.115

De twee modellen openen via **3D bekijken** op de gewone soortkaarten, ook met de proefmodus uit. Het hogere driekwartbeeld zet zowel het gezicht als de voorzijde van de kruin in beeld. De kleuren komen uit de bestaande, afzonderlijke modeltexturen. In **Kruin** wissel je bij gelijke kijkhoek tussen volwassen mannetje en vrouwtje. De tekst bij het terugvalbeeld noemt de kruintinten van beide geslachten.

## Veldproef 1.27.113

2 december 2026 · Aviandra 1.27.113 · #446 · TEST_ONLY

Open de app met `?3dtest=1` en zoek in de veldgids op Goudhaantje of Vuurgoudhaan. **3D bekijken** opent het afzonderlijk gegenereerde model van die soort. Gebruik **Gezicht** voor de soortkenmerken en **Kruin** om bij dezelfde kijkhoek tussen volwassen mannetje en vrouwtje te wisselen. Elke soort kan zelfstandig offline worden bewaard. **Vergelijk met** is een vervolgwens van de eigenaar.

| Soort | Gezicht | Kruin mannetje | Kruin vrouwtje |
| --- | --- | --- | --- |
| Goudhaantje (`sp063`) | Grijsbeige, lichte zone rond het zwarte oog | Oranje midden, gele randen | Overwegend geel |
| Vuurgoudhaan (`sp064`) | Witte wenkbrauw, zwarte oogstreep en lichte veeg eronder | Feller oranje midden, zwarte zijstrepen | Overwegend goudgeel, soms een zweem van oranje |

De kruin ligt bij een rustige vogel vaak plat. Gele veerranden kunnen het oranje grotendeels afdekken. De modellen tonen volwassen voorbeelden met een licht geopende kruin. De gezichtstekening blijft het belangrijkste soortkenmerk.

## Bronnen en uitvoering

- Soorttekening en maat volgens Vogelbescherming Nederland. De twee Adult/sexing-fotoplaten van Blasco-Zumeta en Heinze zijn op oogtekening en kruin bekeken. [Goudhaan](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/goudhaan) · [Vuurgoudhaan](https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/vuurgoudhaan) · [Ringgids Goudhaantje](https://www.blascozumeta.com/specie_files/13140_ENG_Regulus_regulus_aranzadi.pdf#page=1) · [Ringgids Vuurgoudhaan](https://www.blascozumeta.com/specie_files/13150_ENG_Regulus_ignicapilla_aranzadi.pdf#page=1)
- Twee eigen 4K-invoerbeelden uit Artlist en twee Tripo H3.1 High-modellen, samen 4.160 credits. De modellen zijn hergebruikt bij de hervatting vanuit #444. De veld- en ringfoto’s dienden als beoordelingsreferentie. [Artlist-uitleg over eigen AI-generaties](https://help.artlist.io/hc/en-us/articles/29490991524253-Understanding-Artlist-s-license)
- `tools/models3d/goudhanen_tripo.py` oriënteert beide modellen en werkt de gesloten vleugels, snavel en kruin bij. Per soort blijft het oppervlak bij een geslachtswisseling identiek. De kleurtextuur wisselt. De GLB’s hebben respectievelijk 48.342 en 49.048 driehoeken, met kleur- en normal maps voor veerdetail. De referentielengtes zijn 9,0 en 9,5 cm van snavel tot staart.

## Visuele controle

Van elk geslacht en elke soort zijn het voor-, achter-, boven-, onder- en zijaanzicht en de close-ups van gezicht, kruin en vleugel gerenderd. De oogstrepen zijn op beide zijden beoordeeld. Het onderstaande overzicht is vastgelegd bij gelijke kijkhoek, afstand en belichting. Restpunt bij maximale vergroting is de vorm van enkele naar achteren uitstekende veerpunten.

![Gezicht en kruin van vier volwassen varianten](../../assets/models3d/goudhanen-tripo-veld-preview.jpg)

De automatische browsertest controleert enkelsoortweergave, wisselen bij gelijkblijvende camera, testen op drie schermbreedtes, focusterugkeer, terugvalbeeld en heropenen zonder netwerk. De praktijkproef op een fysiek mobiel toestel staat open.
