# Aviandra

Persoonlijke bibliotheek van vogelwaarnemingen — App 002 in Kevins App Development
Handbook. Kickoff-baseline per App Kickoff Gate (Handbook §1.3); vastgelegd
retroactief, na reeds afgeronde en nog openstaande featurewerk, zodat de
baseline alsnog klopt met de werkelijke stand van de app.

## Aviandra 1.27.224 · Mobiele soortacties

De labels Soortkaart en Mijn waarnemingen blijven volledig leesbaar in de Top 5 en Recente ontdekkingen. De beschikbare breedte en tekstgrootte bepalen wanneer de acties en kaarten onder elkaar komen. De soortkaart en de persoonlijke registraties blijven afzonderlijke bestemmingen. De browserproef controleert per woord de werkelijke tekstpositie op 320 en 390 px bij 100% en 200% tekst.

## Aviandra 1.27.222 · Mijn Inzichten 2.0 R03

De indigo-vormgeving van Mijn Inzichten krijgt gelijkwaardige soortacties, fotografische ontdekkingskaarten, meer nadruk op de leefgebiedenring en compactere jaarmijlpalen. Het Birding Journal gebruikt de offline beschikbare gidsfoto van de Tureluur met broncredit. De bestaande Pimpelmeesfoto op riet blijft de tijdelijke kopfoto. De waarnemingen, filters en navigatie hergebruiken de bestaande routes. Op aanraakschermen houdt de gidskaart zijn verticale positie bij terugkeer uit de soortkaart.

[Voortgang UX08 en afzonderlijke uitrolcontroles](https://github.com/saddamsmit-source/Birdspot-Library/pull/515).

## Aviandra 1.27.221 · Mijn Inzichten 2.0 en weergave Bijzondere gasten

Mijn Inzichten krijgt grotere vogelminiaturen, zichtbare soortacties en consistentere ontdekkingskaarten. Na een eigen beeld heeft een goedgekeurde gidsfoto voorrang. Een vrijgegeven AI-illustratie van dezelfde soort is beschikbaar als terugval en krijgt ook in de Top 5 een zichtbaar label. De bestaande telregels, filters, diagrammen en dagboekroutes blijven leidend. De gecrediteerde Pimpelmeesfoto op riet blijft offline beschikbaar. Basis 1.27.217 behoudt de goedgekeurde groepscovers en eerdere data- en mediafixes. Status en bewijs in [PR #515](https://github.com/saddamsmit-source/Birdspot-Library/pull/515).

Bij Bijzondere gasten worden het groepsmenu en de soortresultaten in lijst- of rastervorm getoond volgens de bestaande gidsvoorkeur. De gekozen categorie, zoekterm en soortroutes blijven behouden bij omschakelen.

## Aviandra 1.27.217 · Review van grotere groepscovers

De Soortengids toont grotere groepscovers met hun volledige beeldverhouding.
Op mobiel blijft een deel van de volgende kaart zichtbaar. Tikken behoudt
de exacte horizontale positie en swipen behoudt de actieve groepsfilter.
De grote kaarten gebruiken dezelfde dertien bestanden uit de offlinebasis.
Deze versie is uitsluitend voor de afgeschermde ontwerpreview.

## Aviandra 1.27.216 · Dertien groepscovers

De Soortengids gebruikt de dertien goedgekeurde groepscovers, inclusief
de R03-cover voor de Zangers, rietvogels en zwaluwen. De groepsknoppen
behouden hun filterfunctie en tonen de volledige cover in de mobiele
miniatuur. Bij de gekozen groep staat de Artlist-herkomst, ook bij
Bijzondere gasten. De groepscovers maken deel uit van de offlinebasis.
Het [mediaregister](assets/species/field-guide-media.json) legt de bronhashes
vast.

## Aviandra 1.27.215 · Twee groepscovers

De Soortengids gebruikt de R01-cover voor Roofvogels en uilen (groep 5)
en Lijsters, vliegenvangers en kwikstaarten (groep 8). De groepsknoppen
behouden hun gebruikelijke filterfunctie. De volledige cover past in de
mobiele miniatuur en toont de Artlist-herkomst bij de geselecteerde groep.
Het [mediaregister](assets/species/field-guide-media.json) legt de bronhashes
vast. De elf overige groepen behouden hun bestaande weergave.

## Aviandra 1.27.214 · Vier Havikillustraties

De Havik (sp007) toont het zittende mannetje uit R04 als hoofdfoto en
lijst- en rasterminiatuur. Galerij 01–04 bevat achtereenvolgens het mannetje,
het vrouwtje, de juveniel in zit en het mannetje in glijvlucht. De kijker
opent de volledige bestanden met AI-label en Artlist-credit. De bestaande
gidsfoto’s blijven beschikbaar voor herkenning en vergelijking. Het
[mediaregister](assets/species/field-guide-media.json) bevat hun brongegevens
en de vier geïllustreerde rollen. R04-shots 05–07 wachten op beeldcorrectie.

## Aviandra 1.27.212 · Zeven Sperwerillustraties

De Sperwer (sp006) toont de zittende man als hoofdfoto en als
lijst- en rasterminiatuur. De manrol verwijst naar hetzelfde beeld.
De galerij opent de zeven goedgekeurde Artlist-illustraties in
shotvolgorde. De echte herkennings- en vergelijkingsfoto’s blijven
beschikbaar met hun eigen credits. De kijker laadt de volledige
4K-bestanden op aanvraag. Compacte varianten gebruiken de bestaande
offline mediacache. Het [mediaregister](assets/species/field-guide-media.json)
legt per beeld de bronhash, herkomst, licentie en rol vast.

## Aviandra 1.27.210 · Elf Buizerdillustraties

Op de kaart van de Buizerd (sp005) staat de goedgekeurde C01-hoofdfoto.
Soorten gebruikt de compacte variant als lijst- en rasterminiatuur.
De galerij toont de elf gekozen beelden in oplopende shotvolgorde.
Foto-informatie vermeldt de AI-herkomst en bij bewerkte bronfoto’s
de bronmaker, bronlink, licentie en bewerking. Herkenning en
vergelijking gebruiken de bestaande gidsfoto’s. De twee volwassen
illustraties tonen afzonderlijk de man- en vrouwrol. Man en vrouw
lijken sterk op elkaar. De compacte beelden gebruiken de bestaande
offline mediacache.

## Aviandra 1.27.208 · Beelden van de Turkse Tortel

De Turkse Tortel opent met het volwassen zijaanzicht. Dat beeld staat ook als
miniatuur in de Soortenlijst en het raster. De soortkaart toont de zes
goedgekeurde testillustraties in shotvolgorde. Bij iedere illustratie vermeldt
Foto-informatie AI · Artlist, de bronmaker, de bronpagina, de licentie en de
bewerking. De bestaande gidsfoto’s zijn beschikbaar voor Herkenning en
fotografische vergelijking. De compacte versies gebruiken de bestaande
offline mediacache.

De [vluchtillustratie](assets/species/illustrations/sp004/04.webp) en haar
[voorvertoning](assets/species/illustrations/sp004/04-preview.webp) en
[miniatuur](assets/species/illustrations/sp004/04-thumb.webp) worden aangeboden
onder [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Aviandra
bewerkte [Tourterelle turque en vol près de Chambéry (avril 2020)](https://commons.wikimedia.org/wiki/File:Tourterelle_turque_en_vol_pr%C3%A8s_de_Chamb%C3%A9ry_(avril_2020).JPG)
van Florian Pépellin met Artlist Nano Banana Pro en zette de uitvoer om naar
WebP. De beeldcredits van alle zes staan in het
[mediaregister](assets/species/field-guide-media.json).

## Aviandra 1.27.207 · Bijwerken bij volle browseropslag

Bij een volle browseropslag maakt de worker ruimte vrij uit opnieuw
downloadbare gids- en diashowmedia. De volledige offlinebasis wordt opgeslagen
voordat de nieuwe worker kan activeren. Bij activering toetst een tijdelijke
cacheschrijfproef de ruimte voor een volgende update of terugval. De proefcache
wordt direct verwijderd. Waarnemingen, eigen media, instellingen en de
offlinebasis van de actieve versie blijven tijdens de installatie beschikbaar.
Als de installatie bij een handmatige updatecontrole faalt, kan de actieve
worker eerst schrijfruimte vrijmaken en de controle één keer herhalen.
[Concept-PR #507](https://github.com/saddamsmit-source/Birdspot-Library/pull/507)

## Aviandra 1.27.201 · Holenduif in de Soortenlijst

De lijst- en rasterweergave tonen bij Holenduif de compacte miniatuur van
het gekozen volwassen zijaanzicht. Bij een laadfout verschijnt de bestaande
echte gidsfoto. [Concept-PR #507](https://github.com/saddamsmit-source/Birdspot-Library/pull/507)

## Aviandra 1.27.200 · Holenduifbeelden

De soortkaart van Holenduif begint met het volwassen zijaanzicht. Daarna volgen
het schuine portret, het juveniel, de bestaande echte vluchtfoto, de grasrand
en het beeld bij de boomholte. De vijf illustraties tonen hun AI-herkomst en
de referentiecredits. De echte gidsfoto's behouden hun herkenningsrollen.
De compacte beeldvarianten zijn beschikbaar via de bestaande mediacache.
[Bouwbasis 1.27.199](https://github.com/saddamsmit-source/Birdspot-Library/pull/506)

## Aviandra 1.27.199 · Houtduifillustraties

De Houtduifkaart toont zes Artlist-illustraties in shotvolgorde, met het
volwassen zijaanzicht als hoofdfoto. Foto-informatie vermeldt de beeldherkomst
en de maker en licentie van de referentiefoto. De bestaande gidsfoto’s blijven
beschikbaar in de galerij, bij Herkenning en voor vergelijking. De compacte
beeldbestanden worden met de bestaande gidsmedia voor offline gebruik bewaard.
[Concept-PR #506](https://github.com/saddamsmit-source/Birdspot-Library/pull/506)
gebruikt 1.27.198 uit #505 als bouwbasis en legt test- en uitrolbewijs vast.

## Aviandra 1.27.198 · Geïntegreerde eigenaarstest

[Concept-PR #505](https://github.com/saddamsmit-source/Birdspot-Library/pull/505)
bundelt Vogel vinden, Bijzondere gasten, gidsfotovergelijking, zes
Stadsduifillustraties, Mijn soorten en de goedgekeurde catalogusdata B01–B06-R1.
De eerdere catalogus- en fotoversies bewaren aparte kandidaatdossiers.
Het [integratiedossier](docs/release/1.27.198/KANDIDAAT_1.27.198.md)
legt de bouwbasis, broncommits en herstelmapping vast.

## Aviandra 1.27.193 · Gidsfoto’s bekijken en vergelijken

De soortkaart opent met de bekende hoofdfoto. Een tik in de horizontale fotostrook opent die opname in de kijker. Met **Vergelijk foto’s** kan de gebruiker twee soorten onder elkaar beoordelen met één categoriebediening, of binnen één soort twee opnamen kiezen. [Kandidaatdossier, fotodekking en toetsroutes](docs/release/1.27.193/KANDIDAAT_1.27.193.md).

## Aviandra 1.27.192 · Vogel vinden in vijf stappen en taalcorrecties

[Concept-PR #500](https://github.com/saddamsmit-source/Birdspot-Library/pull/500)
bundelt de vijf uitklapstappen, verwijderbare kenmerken en inhoudelijke correcties
voor Engels en Duits. De resultaten blijven gebaseerd op de gidsgegevens en
de bestaande rangschikking. [Kandidaatdossier en toetsdekking](docs/release/1.27.192/KANDIDAAT_1.27.192.md).
Vast appadres en publieke vrijgave **HOLD**.

## Aviandra 1.27.191 · Vogel vinden en Bijzondere gasten

[Concept-PR #499](https://github.com/saddamsmit-source/Birdspot-Library/pull/499)
gebruikt de vrijgegeven #498-build als basis en herstelpunt. Vogel vinden
gebruikt 35 lokale veldillustraties en tien egale kleurstalen. Dezelfde
gecontroleerde soortkenmerken blijven de mogelijke soorten bepalen.
Bijzondere gasten staat naast de bestaande groepen van Mijn soorten en de
Soortengids. De bestaande Dwaalgasten-ingang opent dezelfde groep.

[Ontwerpreferenties, bronindeling en testmatrix](docs/release/1.27.191/KANDIDAAT_1.27.191.md).
Het vaste appadres en de publieke vrijgave staan op **HOLD**.

## Aviandra 1.27.190 · Taal en correcties

[Concept-PR #498](https://github.com/saddamsmit-source/Birdspot-Library/pull/498)
breidt Engels en Duits uit voor de soortkaarten en bediening. Recent bekeken
geeft lange soortnamen meer ruimte. De test voor soortgroepen controleert beide
routes voor Dwaalgasten. De Signature-test opent het plusmenu na een koude en
warme start. Goudlogo, installatie-iconen en keuze-illustraties komen uit de
uitgeleverde #497-build.

[Kandidaatdossier](docs/release/1.27.190/KANDIDAAT_1.27.190.md).
Vast appadres en publieke vrijgave **HOLD**.

## Aviandra 1.27.189 · Geïntegreerde vervolgkandidaat

De vervolgupdate vanaf [#493](https://github.com/saddamsmit-source/Birdspot-Library/pull/493)
staat in [concept-PR #494](https://github.com/saddamsmit-source/Birdspot-Library/pull/494).
Home, beide ingangen voor Dwaalgasten, taal en Weergave zijn gebundeld met
de uitgebreidere filters voor Habitat, Staart en Gedrag en de correcties op de
kaartbronproef en het contrast van de gids. Engels en Duits zijn uitgebreid.
Een deel van de doorlopende gidsinhoud blijft Nederlands en draagt een Nederlands taallabel.

[Kandidaatdossier, bewijsgrens en herstelpunten](docs/release/1.27.189/KANDIDAAT_1.27.189.md).
Vast appadres en publieke vrijgave staan op **HOLD**.

## Aviandra 1.27.185 · Vervolgupdate voor eigenaarreview

Home begint met het volledige dagfotokader en daarna Vogel vinden, Meer ontdekken
en Vogelfotografie. Vogel vinden toont geschatte maatklassen, vergelijkt maximaal
twee kleuren binnen één gedocumenteerd kleed en behoudt de selectie bij teruggaan.

Dwaalgasten is bereikbaar via Mijn soorten en Soorten → Groepen. Beide routes
gebruiken dezelfde soort-ID’s en de gepubliceerde CDNA-gevallen. De taalkeuze onder
de profielkop en Weergave onder Instellingen worden lokaal onthouden.

Basis en herstelpunt voor deze bouw: [#493](https://github.com/saddamsmit-source/Birdspot-Library/pull/493)
· 1.27.184 · `0b4c1695db25ce63b9dfa5cf3ad05e6c253d0482`.
B01-8 blijft open op [#490](https://github.com/saddamsmit-source/Birdspot-Library/pull/490).
Vast appadres en publieke vrijgave: **HOLD**.

## Aviandra 1.27.184 · Vijf schermen in één kandidaat

Home opent Zoeken, Vogel vinden en Profiel elk direct. Zoeken gebruikt de lokale
appindex, inclusief Nederlandse, wetenschappelijke en Engelse soortnamen en
routes naar Vogelfotografie. Vogel vinden rangschikt maximaal vier bestaande
soorten op gecontroleerde kenmerken uit `src/data/identificationTraits.js`.
Toevoegingen aan deze deelset volgen het catalogusspoor en krijgen een
controleerbare bron per soort en, indien relevant, per kleed.

De soortengids en zoekresultaten voor kenmerken tonen redactionele gidsmedia.
Persoonlijke bestanden blijven vindbaar via Mijn waarnemingen en Media Studio,
ook na herstel van een oudere back-up. Waar toont de beschikbare lokale
waarnemings-, jaarrond- en broedlagen met hun bron en peildatum.

Basis: [#492](https://github.com/saddamsmit-source/Birdspot-Library/pull/492) ·
1.27.183 · `01195f169fc7d26d9d29a3e66871b69977d5e12e`.
Vrijgave en vast appadres: **HOLD**.
[Kandidaatdossier](docs/release/1.27.184/KANDIDAAT_1.27.184.md).

## Aviandra 1.27.183 · Home, Soortengids en Bird ID samengebracht

Kandidaat op basis van 1.27.180 (#488). Eén preview met vier onderdelen; vrijgave **HOLD**.

**Home (akkoordbeelden 01–02).** Meer ontdekken staat direct onder de kop, boven de foto van de dag.
Foto, naam en Veldkenmerken delen één gouden kader. Daarna volgen Vogelfotografie, Weer & gouden uur
(ingeklapt; *Kies zelf een plek* in de kop als er geen GPS-locatie is), Mijn waarnemingen (maximaal twee),
Media, Waarnemingen per maand (ingeklapt) en Mijn hotspots als compacte lijst met **Bekijk volledige kaart**.
De kernknoppen en teltegels zijn vervallen; Soorten, Waarnemen en Mijn waarnemingen staan in de ondernavigatie.

**Soortengids (#489, akkoordbeelden 03–05) op de zwart-gouden vormgeving.** **Lijst** of **Raster** naast
*Ga naar letter*, **Recent bekeken** (drie soorten, inklapbaar, wissen) en **Vorige/volgende soort** binnen de
gekozen resultaten. Het tabblad loopt mee; de pijlen staan ook in de compacte koppen van Leefwijze, Waar en
Mijn waarnemingen. Groepen volgt dezelfde Lijst/Raster-keuze.

**Bird ID-afrondscherm (akkoordbeeld 06).** Na **Stop opname** staan alle soorten van de opname in één lijst,
ook de onbevestigde suggesties. **Bevestig soort** en **Ook gezien** staan in dezelfde rij; Ook gezien bevestigt
de soort mee. **Wijzigingen opslaan** legt alles in één keer vast op de bestaande waarnemingen. Opname,
registratie-ID's en detectiemomenten blijven gelijk.

**Live herkenning (#491).** Bird ID bewaart maximaal twintig analysevensters van drie seconden terwijl BirdNET
laadt of bezig is en verwerkt die tijdens de opname zodra het model gereed is. Na Stop analyseert Aviandra
overgeslagen vensters uit de bewaarde audio. *Nannus troglodytes* verwijst naar Winterkoning.

Fysieke Samsung Chrome-, PWA- en TalkBack-proeven: **NIET GETEST**. Kandidaatdossier:
`docs/release/1.27.183/KANDIDAAT_1.27.183.md`.

## Aviandra 1.27.180 · Doorlopende Soorten-vormgeving

De Soortengids, Mijn soorten, soortkaart en Vergelijk soorten delen een warm
antraciet uiterlijk met gouden besturing. In Leefwijze, Waar en Mijn waarnemingen
staat dezelfde compacte soortkop boven de gekozen inhoud. Groep 8 en 9 tonen een
neutraal vogelicoon. Groep 10 gebruikt de bestaande gidsfoto van de Pimpelmees.

De catalogus, kaartlagen, vergelijkingsmodi en eigen gegevens gebruiken de
bestaande bronnen. De kandidaat en het beeld- en testbewijs horen bij
[concept-PR #488](https://github.com/saddamsmit-source/Birdspot-Library/pull/488).

## Aviandra 1.27.179 · Mijn waarnemingen

Mijn waarnemingen groepeert de gefilterde registraties per soort, standaard in twee kolommen.
De kaart telt registraties, gezien, gehoord en unieke eigen fotobijlagen. De soortgeschiedenis
gebruikt dezelfde selectie. Open een afzonderlijke registratie om die te bewerken, media te
bekijken of via het waarnemings-ID naar de opgeslagen pin op Kaarten te gaan.

De bestaande opslag, Bird ID-bevestiging en privé-ZIP blijven de bron voor deze schermen.
De kandidaat en het testbewijs staan bij [concept-PR #487](https://github.com/saddamsmit-source/Birdspot-Library/pull/487).

## Aviandra 1.27.178 · Ook gezien na Bird ID

Na **Stop opname** rondt Bird ID de bestaande opslag af en opent **Welke heb je ook gezien?**.
Het scherm toont één rij per zelf gecontroleerde soort in die opname. Een onbevestigde suggestie
blijft bereikbaar via **Bekijk opname en suggesties**. Na **Bevestig soort** kun je vanuit de opname
terug naar de selectie. De herkenningsbron en de eigen controle blijven aan de waarneming gekoppeld.

**Wijzigingen opslaan** zet de geselecteerde bestaande registraties op **Gezien en gehoord**.
Opname, detectiefragmenten, GPS, eigen kaartpin en bijlagen blijven gekoppeld aan dezelfde ID’s.
De waarnemingswijze is zichtbaar in Lijst, Raster en het opnamedetail. De rasterkaarten tonen een
compacte telling en benoemen de verdeling ook voor schermlezers. De privé-ZIP gebruikt het
bestaande gegevensformaat. [Concept-PR #486](https://github.com/saddamsmit-source/Birdspot-Library/pull/486).

## Aviandra 1.27.176 · Bird ID met live spectrogram

Bird ID toont tijdens de opname de laatste acht seconden van het microfoonsignaal als grijs
spectrogram tot 8 kHz. De frequentie staat verticaal en de tijd horizontaal. Een oranje streepje
markeert het midden van een vogelgeluidfragment dat BirdNET heeft herkend. Het model analyseert
vensters van drie seconden. De balk toont **Mogelijk vogelgeluid** bij een voorlopige modelscore
vanaf 0,60. **Vogelgeluid · soort onbekend** gebruikt de bestaande drempel van 0,72 voor een
vogelklasse zonder gekoppelde gidssoort. Een sterkere niet-vogelklasse onderdrukt die twee
meldingen. Bij een gekoppelde soort begint de bestaande soortmatch op 0,72.

Het opnamescherm gebruikt warm ivoor, een smalle herkenningsbalk en een vaste bosgroene knop
**Stop opname**. De soortregels tonen een kleine gidsfoto, het laatste detectietijdstip en
**Nu hoorbaar** of **Eerder gehoord**. Automatisch bewaren en terugluisteren via Sound ID
gebruiken de bestaande lokale opslag.

## Aviandra 1.27.174 · Handmatige waarneming

Open de gouden **+** en kies **Waarneming toevoegen**. Kies de vogel en hoe je die waarnam. Pas de datum en optionele tijd aan. Kies daarna een locatie via GPS, de kaart of een bestaande plek. Opslaan zonder pin blijft mogelijk. Na opslaan opent die registratie in **Mijn waarnemingen**. De bestaande uitgebreide invoer op de kaart en de Bird ID-route blijven beschikbaar.

In **Mijn waarnemingen** toont **Lijst** recente registraties en **Raster** de bestaande groepen per soort. De omslag volgt een gekozen eigen foto, de eerste bruikbare gekoppelde foto, de eigen soortfoto en de gidsfoto. Het bronlabel toont waar de omslag vandaan komt. De fotobadge geeft een gekoppelde foto aan. **Media toevoegen** koppelt film, foto of geluid aan de open registratie of plek. De optionele omslagvoorkeur gebruikt een bestaande foto-ID en gaat mee in de ZIP.

Deze kandidaat bevat ook de fotografie uit #480 en #482. [Concept-PR #484](https://github.com/saddamsmit-source/Birdspot-Library/pull/484).

## Aviandra 1.27.173 · Bird ID en Mijn waarnemingen volgens de akkoordbeelden

Bird ID toont meteen de witte opnamekaart met 00:00. De microfoon start via **Start opname**.
De signaallijn gebruikt het opgenomen geluid. Saliegroen toont rustiger delen en goud de pieken.
De volgorde van de soorten blijft staan terwijl de indicator **Nu hoorbaar** wisselt. De herkenning,
automatische opslag en doorklik naar **Sound ID** gebruiken de bestaande route.

**Mijn waarnemingen** gebruikt een donker, tweekoloms raster met de goedgekeurde gidsfoto’s.
Persoonlijke hoofdfoto’s met een afwijkende verhouding blijven volledig in beeld. In de beschermde
reviewdeployment opent `?voorbeeld=waarnemingen` een leesbaar raster met vier soorten en twee
voorbeeldregistraties voor Pimpelmees. Het voorbeeld gebruikt alleen gegevens uit het geheugen.
Het vaste appadres opent de eigen verzameling. [Concept-PR #483](https://github.com/saddamsmit-source/Birdspot-Library/pull/483).

## Aviandra 1.27.172 · Waarnemingenraster en lichte Bird ID

**Mijn waarnemingen** toont één kaart per canoniek soort-ID. Open een kaart en kies de registratie
waarvan je de datum, bron, locatie, opname of bijlagen wilt zien. Het raster volgt de naam en
hoofdfoto van dezelfde soort in de gids. **Mijn soorten** verwijst met **Bekijk mijn waarnemingen**
naar die selectie. Home en het raster gebruiken dezelfde cijfers voor bevestigde soorten,
opgeslagen registraties en aanwezige foto’s. Video’s zijn afzonderlijke bijlagen.

Bird ID houdt tijdens het opnemen een wit scherm. **Nu hoorbaar** markeert actuele detecties.
**Eerder gehoord** blijft zichtbaar wanneer de detectie afloopt. Na Stop opent **Bekijk mijn
waarnemingen** de sessie onder Sound ID. De opnamepositie kan op Kaarten worden bekeken.
Een zelf gekozen kaartpin wordt apart bij de registratie bewaard.

De foto- en videokiezers koppelen een bestand aan de gekozen registratie. De hoofdfotovoorkeur
wordt via de soortkaart beheerd. **Opname verwijderen** vraagt bevestiging en verwijdert de audio
van de sessie. De detecties, bevestiging, positie, foto’s, video’s en pins blijven bij hun eigen
registraties. De privé-ZIP bewaart de overige opnamen, media en posities. Deze kandidaat is bedoeld
voor afgeschermde review. [Concept-PR #481](https://github.com/saddamsmit-source/Birdspot-Library/pull/481).

## Aviandra 1.27.169 · Bird ID, Mijn waarnemingen en Accountinstellingen

Open **+ → Waarneming toevoegen** voor het bekende formulier of **+ → Bird ID** voor lokale geluidsherkenning. Bird ID bewaart één privéopname per sessie, ook zonder detecties. Herhaalde soortvoorstellen worden als afzonderlijke detectiemomenten bewaard wanneer de modelvensters elkaar niet overlappen. Elk voorstel blijft onbevestigd totdat je de soort zelf bevestigt. Bird ID leidt geen aantal vogels af.

Open **Mijn waarnemingen → Sound ID** voor je soorten, detecties en opnamen per gebied. Betrouwbare opnameposities vormen groepen waarin alle toestellenposities maximaal 150 m van elkaar liggen. Aviandra gebruikt hiervoor GPS met een nauwkeurigheid van 75 m of beter. Een opnamepositie blijft privé. Je kiest zelf een plek voordat er een pin op Kaarten verschijnt. In het soortdetail kun je de opname en de detectiefragmenten terugluisteren en per waarneming een foto of pin toevoegen.

**Accountinstellingen** opent via de persoonsknop rechtsboven. De profielfoto wordt lokaal in de bestaande instellingen bewaard. Nieuwe profiel- en Bird ID-foto’s worden als JPEG zonder oorspronkelijke fotometadata opgeslagen. De back-up bevat de nieuwe opnamen, koppelingen en profielfoto. Oude back-ups blijven leesbaar. Open een nieuw ZIP-bestand met Bird ID of een profielfoto in 1.27.169 of hoger.

Bird ID gebruikt het bestaande model en kan audio opnemen wanneer dat model niet beschikbaar is. Er worden geen opnamen naar de herkenner gestuurd. Eerder handmatig bewaarde concepten blijven via Bird ID te openen. **Nu bijwerken** staat bovenaan Accountinstellingen.

[Concept-PR #479](https://github.com/saddamsmit-source/Birdspot-Library/pull/479).

## Aviandra 1.27.171 · Vogelfotografie onderaan Herkenning

Bij elke soort staat **Fotograferen bij dit weer**, gevolgd door **Vogelfotografie** met het onderschrift **Leer vogels fotograferen**, onderaan **Herkenning**. Het weeradvies wordt ook opgehaald als je de soortkaart rechtstreeks opent. Zonder beschikbare locatie of weergegevens kies je het licht zelf in de gids.

**Terug** vanuit Vogelfotografie herstelt de soort, fotokeuze, scrollpositie en focus op de ingang. **Waar** opent met de compacte soortkop en de verspreidingskaart. De ingangen voor fotografie en weer op Home blijven beschikbaar. [Concept-PR #482](https://github.com/saddamsmit-source/Birdspot-Library/pull/482).

## Aviandra 1.27.170 · IJsvogel en omgeving boven Tips & tricks

Boven **Niveau** zie je de IJsvogel bij water en riet. De brede uitsnede uit de 4K-compositiemaster is onderdeel van de offline appcache. [Fotolijst en herkomst](docs/design/AVIANDRA_VOGELFOTOGRAFIE_A3_BEELDEN_2026-12-05.md).

## Aviandra 1.27.168 · Vogelfotografie volgens de drie A3-ontwerpen

Open **Vogelfotografie** direct na **Meer ontdekken** op Home of via **Waar** op een soortkaart.
**Fotograferen bij dit weer** geeft advies voor nu. Bij ontbrekend of verouderd weer blijven
de handmatige keuzes in de gids bruikbaar. De gids toont zes thema’s, oefeningen op drie niveaus,
licht per uur en startwaarden voor je camera. In vier quizvragen oefen je een situatie. Terug
herstelt de herkomst, inclusief het soorttabblad en de kaartstand.

De zes thema’s en twee quizsituaties hebben eigen beelden. De compositieles toont twee
uitsneden van hetzelfde 4K-bronbeeld. De app gebruikt lichte WebP-varianten en bewaart
ze met de app-shell voor offline gebruik.

[A3-beeldtoets](docs/design/AVIANDRA_VOGELFOTOGRAFIE_A3_VOORAF_2026-12-05.md) ·
[Fotolijst en herkomst](docs/design/AVIANDRA_VOGELFOTOGRAFIE_A3_BEELDEN_2026-12-05.md) ·
[Concept-PR #478](https://github.com/saddamsmit-source/Birdspot-Library/pull/478).

## Aviandra 1.27.165 · Vaste kop bij korte soortkaarten

De kop en tabbladen van elke soortkaart blijven bovenaan. Ook bij soorten zoals Havik houdt **Waar** dezelfde positie en past de melding over ontbrekende kaartgegevens in één compacte rij. Zie [concept-PR #476](https://github.com/saddamsmit-source/Birdspot-Library/pull/476).

## Aviandra 1.27.164 · Soorten en de maandkaart

Op **Waar** staat de gouden maandschuif direct boven de kaart. **Seizoen** kiest met één tik een representatieve maand. Via **Bron en kaartdekking** zijn de meting, legenda, rechten en beperkingen te zien. Alleen beschikbare lagen krijgen bediening. Lege maandkaarten behouden de ondergrond en de soortstatus. Wanneer een soort uitsluitend jaarrondgegevens heeft, opent die kaart direct.

Bij **Foto-instellingen** opent hetzelfde fotografieoverzicht als op Home. Terug herstelt de kaartlaag, maand, zoom, positie en focus. Bij **Herkenning** blijft de foto-uitleg bij de geselecteerde opname staan. **Naar foto** vanuit Verenkleed en vlucht kiest en focust de bedoelde gidsfoto. De afspraken en broncontrole staan bij [de soortkaartdata](docs/data/SPECIES_DISTRIBUTION.md) en [concept-PR #475](https://github.com/saddamsmit-source/Birdspot-Library/pull/475).

## Aviandra 1.27.163 · Vogelfotografie in zeven schermtoestanden

**Fototip** op Home en **Waar → Foto-instellingen** op de soortkaart tonen het actuele lichtadvies. Ze openen hetzelfde fotografieoverzicht op **Tips & tricks**. Kies een niveau en een thema, of open Camera-instellingen voor het advies bij **Nu** en de beschikbare uurverwachting. Terug herstelt het niveau en daarna de oorspronkelijke ingang, kaartstand en focus.

De **Instellingenquiz** geeft in vier vragen een startadvies op basis van dezelfde instellingenregels. **Pas situatie aan** heropent de antwoorden. Het introbeeld wordt gebruikt voor beide compositiekaders. De vluchtquiz gebruikt de gecontroleerde bestaande foto van de Blauwe Reiger. [Beeldmaatstaf](docs/design/AVIANDRA_VOGELFOTOGRAFIE_REFERENTIE_2026-12-05.md) · [Concept-PR #474](https://github.com/saddamsmit-source/Birdspot-Library/pull/474).

## Aviandra 1.27.161 · Eén kaart voor alle soorten

De foto-uitleg, gouden vergelijkingskaart en rij **Zang en roep** met **3D bekijken** volgen bij iedere soort dezelfde opbouw. De 3D-knop is beschikbaar zodra voor die soort een model is vrijgegeven. Een ontbrekend model of opname heeft een zichtbare status op de vaste plek.

Een gecontroleerde tekstvergelijking kan de vergelijkingskaart vullen. Bij **Gaai** opent **Vergelijk met Pestvogel** rechtstreeks de kenmerken. **Wijzig soort** toont **Hop** bovenaan. Foto’s in de vergelijking houden hun eigen kleedlabel en een uitgesloten vluchtfotopaar kan niet als gecontroleerd paar verschijnen. Teststatus en afgeschermde kandidaat staan bij [concept-PR #473](https://github.com/saddamsmit-source/Birdspot-Library/pull/473).

## Aviandra 1.27.160 · Vogelfotografie

Open op Home **Fototip** voor het huidige licht of op een soortkaart **Waar → Foto-instellingen** voor advies bij die soort. **Licht vandaag** gebruikt dezelfde weergegevens als Home. Een later uur staat als **Verwachting** aangegeven. Onder **Licht en afstand aanpassen** blijft handmatig licht bruikbaar zonder gps of internet.

**Tips & tricks** bevat veldoefeningen op drie niveaus. Met de **Instellingenquiz** oefen je een situatie en krijg je merkneutraal startadvies op basis van dezelfde instellingenregels. De pagina gebruikt het IJsvogelbeeld uit de bestaande Aviandra-intro. De afgeschermde kandidaat en teststatus staan bij [concept-PR #472](https://github.com/saddamsmit-source/Birdspot-Library/pull/472).

**Waar** toont kaartlagen waarvoor de soort kaartgegevens heeft. Bij ontbrekende maandgegevens opent de beschikbare jaarrondkaart meteen. Bij terugkeer uit Vogelfotografie blijven de gekozen laag, maand en zoom bewaard.

## Aviandra 1.27.156 · Soorten afronden in vier stappen

Bij **Pimpelmees** staat **Vergelijk met Koolmees** onder de foto-uitleg. Bekijk beide soorten via **Foto’s**, **Geluid** en **3D**. Bij **Matkop → Vergelijk met Glanskop** opent het gecontroleerde zijaanzicht met markeringen rond de wang. Kies een ander kenmerk of zet **Markeringen** uit. **Goudhaantje → Vergelijk met Vuurgoudhaan** gebruikt dezelfde fotobediening voor de wenkbrauw en oogstreek.

De eigen 4K-set van de Pimpelmees wacht op de definitieve bestanden en vrijgave. De bestaande gidsfoto’s en de afzonderlijke 4K-proef blijven beschikbaar. [Ontwerpdossier en 4K-aanlevering](docs/design/BIRDSPOT_V10_VERENKLEED_VERGELIJKING_DRAFT.md#4-december-2026--soorten-afronden-in-vier-stappen) · [Concept-PR #470](https://github.com/saddamsmit-source/Birdspot-Library/pull/470).

## Aviandra 1.27.135 · Drie nieuwe spechten op de soortkaarten

Zoek **Kleine Bonte Specht**, **Zwarte Specht** of **Middelste Bonte Specht**
onder **Soorten** en tik op **3D bekijken**. Op de Middelste Bonte Specht
vergelijkt **Kruin** twee volwassen voorbeelden onder dezelfde kijkhoek.
Beide hebben een rode kruin. Met **Bewaar offline** kun je elke soort zonder
netwerk heropenen. Zie de [veldtoets](docs/3d/spechten-veldtoets.md).

## Aviandra 1.27.134 · Besloten 3D-proef voor twee spechten

Open de proef met `?3dtest=1`. Zoek **Kleine Bonte Specht** of **Zwarte Specht**
onder **Soorten** en tik op **3D bekijken**. **Kruin** vergroot het onderscheid
tussen **Mannetje** en **Vrouwtje**. Met **Bewaar offline** kun je beide
weergaven van de gekozen soort zonder netwerk heropenen. Zie de
[model- en broncontrole](docs/3d/spechten-veldtoets.md).

## Aviandra 1.27.129 · De app-update op één adres

Open de gewone soortkaart en tik op **3D bekijken**. Er zijn dertien 3D-ingangen: IJsvogel, Buizerd, Ruigpootbuizerd, Koereiger, Kleine Zilverreiger, Koolmees, Pimpelmees, Matkop, Glanskop, Goudhaantje, Vuurgoudhaan, Grote Bonte Specht en Groene Specht. Koolmees gebruikt de geverifieerde hoofdfoto van Charles J. Sharp met bron en licentie. De afgeronde soortkaartcorrecties tot R23 zijn opgenomen.

Bovenaan **Profiel** staan **Nu bijwerken** en het versienummer. De knop installeert een beschikbare release van het appadres dat je hebt geopend of geïnstalleerd. De app behoudt lokaal opgeslagen waarnemingen, foto's en instellingen. **Foto-instellingen** staat in **Weer & gouden uur** op Home en bovenaan **Waar** op de soortkaart.

De soortengids bewaart je zoekterm als je tussen gevonden soorten teruggaat. De zoektoets sluit de invoer. **Filters** blijft bij de zoekbalk tijdens het scrollen. Favorieten gebruiken een gouden ster, waarnemingen een blauw klembord en de fotocollectie een violet foto-icoon.

## Aviandra 1.27.121 · Matkop en Glanskop in 3D en fotoadvies voor vandaag

Op de soortkaarten van Matkop en Glanskop opent **3D bekijken** het volwassen mannetje of vrouwtje. Bij wisselen blijft de kijkhoek gelijk. Onder **Vleugel** staan de gemiddelde ringmaten en de overlap. Met **Bewaar offline** is het modelpaar per soort zonder netwerk te openen.

Onder **Home** en **Waar** geeft **Foto-instellingen** merkneutraal startadvies voor sluitertijd, diafragma en ISO. De lokale uurverwachting van vandaag is beschikbaar zodra er weerdata zijn. Handmatige lichtkeuze werkt ook zonder locatie of verbinding.

## Aviandra 1.27.115 · 3D op de soortkaarten van de goudhanen

Open **3D bekijken** op de gewone soortkaart van **Goudhaantje** of **Vuurgoudhaan**. Elk model opent met zicht op het gezicht en de kruin. Met **Kruin** vergroot je het oranje van het volwassen mannetje of het overwegend geel van het volwassen vrouwtje. Bij Vuurgoudhaan blijft de witte wenkbrauw naast de zwarte oogstreep het duidelijkste soortkenmerk. [Veldtoets](docs/3d/goudhanen-veldtoets.md)

## Aviandra 1.27.113 · Afzonderlijke 3D-goudhanen en gidsupdates

Open met `?3dtest=1` en kies **3D bekijken** op de eigen soortkaart van Goudhaantje of Vuurgoudhaan. Elke soort heeft een eigen Artlist-model, volwassen mannetje en vrouwtje, een bovenaanzicht en afzonderlijke offline opslag. **Vergelijk met** staat als vervolgwens geregistreerd. [3D-veldtoets](docs/3d/goudhanen-veldtoets.md)

De gids bevat de beschikbare correcties voor Koolmees, Pimpelmees, Vuurgoudhaan en Boomklever uit [#443](https://github.com/saddamsmit-source/Birdspot-Library/pull/443). Het Sharp-origineel voor de Koolmees-hoofdfoto en de inhoudelijke besluiten over Taigaboomkruiper, Witte Kwikstaart en Gele Kwikstaart staan open. [Integratie en bewijs](https://github.com/saddamsmit-source/Birdspot-Library/pull/446)

## Aviandra 1.27.104 · Zoeken en seizoensfilters

Het zoekvenster toont bij het typen één lichte rand rond het zoekveld. De invoer en zoekknop hebben ruimere tikvlakken. In de soortengids krijgen de vier seizoenen duidelijkere kleuren en een gekleurde vulling met vinkje bij selectie.

## Aviandra 1.27.102 · Soortengids, foto-advies en reigers in 3D

De foto van de Baardman heeft een lichtere overgang. Seizoenen krijgen een eigen kleur en de gebiedsfilters gebruiken herkenbare lijniconen. Foto-instellingen op Home en op de soortkaart geven een merkneutraal startadvies op basis van beweging, afstand, de soort en het geschatte lokale licht. De keuze voor handmatig licht werkt ook zonder weerdata.

Bij **Sierveren** kun je in het 3D-broedkleed van de Koereiger twee voorbeelden vergelijken. In onderzoek aan de Koereiger waren de pluimen van mannetjes gemiddeld langer en donkerder, met een ruime overlap. De voorbeelden van de Kleine Zilverreiger laten bij **Snavel** en **Poten en schubben** verschillen in lengte en breedte zien op basis van metingen in één populatie. Deze kenmerken zijn hulpmiddelen om de voorbeelden te vergelijken. [Krebs, Hunte en Green, 2004](https://www.jstor.org/stable/4536142) · [Nota, 2000, tabel 1](https://doi.org/10.3838/jjo.49.51)

## Aviandra 1.27.100 · Elke reiger op zijn eigen soortkaart

Open **3D bekijken** op de kaart van de **Koereiger** of **Kleine Zilverreiger** en wissel tussen **Mannetje** en **Vrouwtje**. Eén vogel vult het 3D-venster. Je kunt beide voorbeeldvogels in broedkleed en buiten broedkleed bekijken. De geslachtskeuze en kijkhoek blijven behouden bij een kleedwissel. Per soort zijn herkenningsdetails, een terugvalbeeld en optionele offline opslag beschikbaar.

De twee geslachtsweergaven per soort gebruiken de bestaande, getextureerde GLB's met verschillende voorbeeldmaten. Het oker van de Koereiger en de witte sierveren van de Kleine Zilverreiger horen bij het broedkleed van beide geslachten. De voorbeeldmaten zijn geen identificatiegrens: voor de Koereiger is vrijwel gelijke schaal gebruikt, voor de Kleine Zilverreiger de verhouding van de gemiddelde lengtes in één gemeten populatie. [Koereiger · Blasco-Zumeta en Heinze](https://www.blascozumeta.com/specie_files/01110_ENG_Bubulcus_ibis_aranzadi.pdf) · [Kleine Zilverreiger · Blasco-Zumeta en Heinze](https://www.blascozumeta.com/specie_files/01190_Egretta_garzetta_E.pdf) · [Nota 2000, tabel 1](https://doi.org/10.3838/jjo.49.51)

## Aviandra 1.27.96 · Vogels bekijken in 3D

Op de soortkaarten van IJsvogel, Koereiger en Kleine Zilverreiger staat boven de hoofdfoto **3D bekijken**. De modellen openen naast elkaar en delen bij draaien en zoomen dezelfde kijkhoek. Gebruik **Zijaanzicht**, **Driekwart**, **Vooraanzicht** of de knoppen voor herkenningskenmerken. Bij de IJsvogel toont **Ondersnavel** het mannetje en vrouwtje naast elkaar. Bij de reigers kun je tussen Tripo High, Rodin Fast en het model **Buiten broedkleed** wisselen. Okerkleur bij de Koereiger hoort bij het broedkleed en is geen betrouwbaar geslachtskenmerk.

De modellen laden op aanvraag. Met **Bewaar offline** kun je deze vergelijking op het toestel beschikbaar maken. De viewer heeft een softwaremodus voor toestellen zonder WebGL. De release gebruikt de door de eigenaar goedgekeurde AI-uitvoer uit Artlist en lokale modelvarianten voor het kleed buiten de broedtijd.

## Aviandra 1.27.92 · Kop, hals en snavel van de IJsvogel

De 3D-proef heeft een natuurlijkere overgang van kruin naar nek. De oranje oorstreek, witte halsvlek en witte keel zijn afzonderlijk zichtbaar. De snavelnaad en de donker uitlopende ondersnavel van het vrouwtje zijn uitgewerkt. Met **Bekijk snavels** zie je beide snavels schuiner van opzij. De proef blijft bedoeld voor visuele beoordeling.

## Aviandra 1.27.91 · Kortere, gelaagde staart van de IJsvogel

De 3D-proef heeft een korte ruststaart met overlappende pennen en stuitdekveren. Een diepere blauwe staart sluit aan op de turquoise rug. Ook de structuur op borst en gevouwen vleugels is verfijnd. Beide volwassen varianten delen dezelfde vorm en hebben elk hun eigen snavelkleur. De proef blijft bedoeld voor visuele beoordeling.

## Aviandra 1.27.90 · Kop en gevouwen vleugel in 3D

De besloten IJsvogelproef toont de ooglens en het ooglid in 3D, onregelmatigere kruinveren en overlappende slagpennen en dekveren. Hetzelfde vleugelontwerp sluit aan op beide flanken van het mannetje en het vrouwtje. De vorm van de kop en het verschil aan de ondersnavel blijven gelijk aan de vorige proef. Het model is bedoeld voor visuele beoordeling.

## Aviandra 1.27.89 · Meer detail in de besloten IJsvogelproef

De twee draaibare Artlist-varianten krijgen een fijnere gestippelde kruin, meer tekening op borst en vleugels, een langere slanke snavel en een kortere staart. De kijker kadert de vogels groter in en houdt het onderscheid aan de ondersnavel zichtbaar. De intro is de visuele referentie. Dit model blijft een proef voor beoordeling.

## Aviandra 1.27.88 · Direct naar de besloten 3D-proef

De link met `?proef=ijsvogel-3d` opent in de besloten preview direct de IJsvogelkaart. **Bekijk IJsvogel in 3D** staat boven de hoofdfoto. Via Soorten kun je de kaart ook op de gebruikelijke manier openen.

## Aviandra 1.27.87 · Besloten 3D-proef IJsvogel

Op de soortkaart van **IJsvogel** staat in het besloten testproject **Bekijk IJsvogel in 3D**. Het Artlist-proefbestand bevat twee varianten. Je kunt beide naast elkaar bekijken of wisselen tussen mannetje en vrouwtje. Het model is bedoeld voor visuele beoordeling en wordt pas op aanvraag geladen. Het proefbestand wordt alleen in de afgeschermde Vercel-build geplaatst. Bij de build wordt de SHA-256 van het oorspronkelijke ZIP-bestand gecontroleerd. Bij een laadfout kun je terug naar de gidsfoto’s.

## Aviandra 1.27.86 · Foto-instellingen en gps

Bij **Weer & gouden uur** en op elke soortkaart onder **Waar** kies je of de vogel stilzit of vliegt, hoe dichtbij hij is en welk licht je hebt. Aviandra geeft een startadvies voor sluitertijd, diafragma en ISO. Het lokale weer vult de lichtinschatting in. Je kunt het licht ook zelf kiezen, ook offline. Op de kaart probeert het doelkruis opnieuw gps op te vragen na een mislukte eerste meting. Bij een blokkade legt de kaart uit waar je de toestemming kunt herstellen.

## Aviandra 1.27.85 · Kies je eerste foto per soort

De eigen foto blijft naast de gidsfoto. Onder de hoofdfoto bepalen **Gidsfoto** en **Mijn foto** welk beeld in de soortenlijst en bij het openen van de soortkaart eerst verschijnt. De gidsfoto is de standaard. Je keuze blijft op je toestel en gaat mee in een ZIP-back-up. Het fotovenster staat midden in beeld en gebruikt neutrale tinten met een warm accent.

## Aviandra 1.27.84 · Eigen gidsfoto kiezen

Via **Foto toevoegen** open je de fotokiezer. Je ziet de gekozen foto direct en kunt die vervangen voordat je opslaat. Het venster toont **Gebruik in mijn gids** met de privacytekst **Alleen op dit toestel**. Een voorstel aan de beheerder blijft een afzonderlijke actie met toestemming.

## Aviandra 1.27.83 · Gearchiveerde gidsmedia nooit meer offline (30 november 2026)

De gearchiveerde Tjiftjaf-fladderfoto en de verborgen Fitis-roep komen niet meer in de offline cache, ook niet als ze los online worden opgevraagd. Offline zijn ze niet beschikbaar. De Fitis-zang, de overige gidsmedia en je eigen waarnemingen, foto's en opnamen blijven gewoon offline werken. [GitHub](https://github.com/saddamsmit-source/Birdspot-Library/pull/427).

## Aviandra 1.27.82 · Offline cache volgt de gids (30 november 2026)

Na een update verdwijnen de gearchiveerde Tjiftjaf-fladderfoto en de verborgen Fitis-roep nu ook uit de offline cache. De Fitis-zang, de overige gidsmedia en je eigen waarnemingen, foto's en opnamen blijven staan. Onder een subpad (zoals een GitHub Pages-projectpagina) worden gidsfoto's en gidsopnamen nu ook echt offline bewaard. [GitHub](https://github.com/saddamsmit-source/Birdspot-Library/pull/425).

In je dagboek tik je een waarnemingswijze aan om alleen die waarnemingen te zien; het actieve filter staat bovenaan en wis je met één tik. De overzichtstegels openen je soortenlijst, je resultaten, de kaart of je waarnemingen met beeld of geluid. Een camera- of microfoonicoon naast de waarnemingswijze toont of je eigen foto of opname hebt gekoppeld. In Mijn Inzichten opent elk kleurvlak van de maandgrafiek die maand en wijze in je dagboek, ook via de tabel eronder. Op de soortkaart zie je onder Mijn waarnemingen hoeveel keer je de soort alleen zag, alleen hoorde of allebei; elke telling opent je dagboek.

## Aviandra 1.27.81 · Zwartkop jaarrond, Tjiftjaf- en Fitis-media (30 november 2026)

De Zwartkop staat nu jaarrond in de gids als zomergast die ook overwintert; de soortkaart vermeldt dat overwintering schaars is en vooral bij voederplaatsen in tuinen te zien is. Bij de Tjiftjaf is de fladderfoto zonder soortvermelding en met kleurzweem uit Overige gehaald. De Fitis-roep is verborgen tot een onafhankelijke luistercontrole; de Fitis-zang blijft beschikbaar. [R16b op GitHub](https://github.com/saddamsmit-source/Birdspot-Library/pull/423).

## Aviandra 1.27.80 · Zwarte Roodstaart en Roodborsttapuit (30 november 2026)

De Zwarte Roodstaart staat nu jaarrond in de gids als zomergast die ook overwintert; de soortkaart vermeldt dat overwintering in Nederland schaars is en vooral in zachte winters voorkomt. De Roodborsttapuit is een zomergast die ook overwintert, niet langer een standvogel. De foto van een Zwarte Roodstaart met voer staat bij Overige herkenningsfoto's zonder leeftijdslabel. [R14b op GitHub](https://github.com/saddamsmit-source/Birdspot-Library/pull/421).

## Aviandra 1.27.79 · Kramsvogel-staart in de vogelgids (30 november 2026)

De Kramsvogel heeft een lange, zwartachtige staart; de grijze stuit steekt daar duidelijk tegen af. Het vluchtpaneel Zanglijster en Kramsvogel en de soorttekst zeiden eerder "donker uiteinde". [R12b op GitHub](https://github.com/saddamsmit-source/Birdspot-Library/pull/419).

## Aviandra 1.27.78 · Putter in de vogelgids (29 november 2026)

Een volwassen rustfoto toont het rode gezicht en de brede gele vleugelband meteen. Het eerdere portret blijft bij Mannetje. In vlucht toont het beeld van Bengt Nyman. De opname met sterke kleurzweem staat bij Overige herkenningsfoto’s. [R09b op GitHub](https://github.com/saddamsmit-source/Birdspot-Library/pull/416).

## Aviandra 1.27.77 · Waarnemingskleuren en invoer (29 november 2026)

Gezien is blauw, Gehoord geel en Gezien en gehoord oranje. De kaart gebruikt dezelfde kleuren als het formulier, de lijst, de soortkaart, het Dagboek en de grafieken. In het formulier krijgen datum, locatie en bijlagen een eigen groep op een warm, neutraal vlak. Opslaan blijft onderaan bereikbaar.

## Aviandra 1.27.76 · Gebieden combineren (29 november 2026)

In Soorten kun je meerdere gebieden tegelijk aanvinken. Een vogel verschijnt als hij in minstens één gekozen gebied past en aan de andere filters voldoet. Wadden gebruikt de bestaande wadlabels. Kust & zee bevat die soorten ook, naast andere kust- en zeevogels.

## Aviandra 1.27.75 · Directe vogelherkenning (29 november 2026)

Geluid herkennen bereidt BirdNET+ voor zodra je het opnamescherm opent. Mogelijk gehoorde soorten verschijnen tijdens het opnemen. Fragmenten die nog niet aan bod kwamen, worden na stoppen op hetzelfde toestel geanalyseerd. Vergelijken en delen met Merlin zijn uit Geluid herkennen verwijderd. De eerste voorbereiding heeft verbinding nodig. Waarnemingen en eigen opnames blijven ook zonder het model bruikbaar.

## Aviandra 1.27.74 · Handmatige kaartinvoer (29 november 2026)

Als de kaartenbibliotheek laadt terwijl een coördinaat geselecteerd is, blijft die selectie staan. De ingevoerde breedte- en lengtegraad komen samen in de waarneming terecht.

## Aviandra 1.27.73 · Geluid herkennen (29 november 2026)

Het nieuwe opnamescherm toont een live spectrogram van 0–12 kHz. Na het stoppen volgt het beeld het afspelen in fragmenten van acht seconden. BirdNET blijft soortvoorstellen geven en bewaren vereist een expliciete keuze.

## Aviandra 1.27.72 · Compactere bovenrand op Home (29 november 2026)

De kop op Home begint dichter onder de statusbalk op telefoons. De profielknop houdt zijn tikvlak van 44 × 44 px.

## Aviandra 1.27.71 · Minikaart op Home (29 november 2026)

Tik op de minikaart bij Mijn hotspots om de volledige kaart te openen. Het voorbeeld op Home is vast. Plekrijen openen nog steeds de gekozen plek.

## Aviandra 1.27.70 · Handmatige kaartpin (29 november 2026)

- Handmatige coördinaten blijven staan tijdens het laden en vergroten of verkleinen van de kaart. Een nieuwe beweging op de kaart kan de pin opnieuw verplaatsen.

## Aviandra 1.27.69 · Inzichten op compacte telefoons (29 november 2026)

Op een kort, smal scherm begint Inzichten dichter bij de bovenkant. Titel, link naar het Dagboek en jaarkeuze blijven zichtbaar. De vier kengetallen krijgen ruimte boven de navigatie. [Concept-PR #408](https://github.com/saddamsmit-source/Birdspot-Library/pull/408) bevat de meting van GitHub en de vrijgavecontroles.

## Aviandra 1.27.68 · favoriete plekken en mobiele vrijgavecontrole (29 november 2026)

Home toont maximaal drie favoriete plekken per kalenderjaar. Markeer een pin met de ster op Kaart. Alle gemarkeerde plekken staan onder Favoriete plekken. Favorieten horen bij de lokale plekken en gaan mee met de ZIP-back-up. Het hotspotblok laat de achtergrond doorschijnen.

De maandelijks aanklikbare grafiek is op smalle schermen horizontaal te vegen. Elke maandknop heeft minimaal 44 px breedte. Het Dagboek houdt de vier mijlpalen boven de navigatie op compacte schermen. De jaarcontrole in Profiel toetst elk gekozen jaar afzonderlijk.

[Concept-PR #407](https://github.com/saddamsmit-source/Birdspot-Library/pull/407) bevat de actuele kandidaat-SHA, testuitslagen, het besloten installatieadres en terugvalpunt.

## Aviandra 1.27.60 · beter zichtbare introknop (29 november 2026)

Open Aviandra heeft een goudkleurig vlak, een groter tikgebied en ruimte boven de onderste schermrand. Het Android-icoon zit rechtstreeks in het bestaande manifest, zodat de besloten preview geen afzonderlijk icoonverzoek van Chrome nodig heeft. Het bronbeeld blijft icons/aviandra-launcher-maskable.png. Android installeert wijzigingen aan het startschermicoon via Chrome. [Concept-PR #400](https://github.com/saddamsmit-source/Birdspot-Library/pull/400).

## Aviandra 1.27.59 · snel terug uit een waarneming (28 november 2026)

Terug sluit het waarnemingsvenster ook als de openingsanimatie nog niet is gestart. Na sluiten staan het veldfilter en de resultaten weer in beeld. [Concept-PR #399](https://github.com/saddamsmit-source/Birdspot-Library/pull/399).

## Aviandra 1.27.58 · veldcijfers, gefilterd Dagboek en foto (28 november 2026)

Veldcijfers hebben een eigen icoon en een gouden pijl. Via In het veld staan het aantal resultaten en het actieve filter direct bovenaan in het Dagboek. Wis extra filters behoudt het gekozen jaar en Terug herstelt het aangeklikte veldcijfer. Foto van de dag toont de soorttekst rechtstreeks op de foto met tekstschaduw. [Concept-PR #399](https://github.com/saddamsmit-source/Birdspot-Library/pull/399).

## Aviandra 1.27.57 · woordmerk en telefoonicoon (28 november 2026)

Home en de intro tonen Aviandra in Cormorant Garamond met een warme goudtint. De drie installatie-iconen gebruiken het bestaande vogelbeeldmerk tegen hetzelfde bosgroen als de appkop. Het manifest zoekt online eerst de nieuwste installatiegegevens en blijft offline beschikbaar. [Concept-PR #398](https://github.com/saddamsmit-source/Birdspot-Library/pull/398).

## Aviandra 1.27.56 · beeldmerk en intro (28 november 2026)

Het beeldmerk combineert de A met een herkenbaar vogelprofiel in goud en groen op Home, in de intro en op de installatie-iconen. De ijsvogelintro toont ‘Jouw veldboek voor vogels’ en de knop ‘Open Aviandra’. De stilstaande intro toont een beeld uit de video met dezelfde opmaak. De app opent offline direct. [Concept-PR #397](https://github.com/saddamsmit-source/Birdspot-Library/pull/397).

## Aviandra 1.27.55 · opstarten en terugnavigeren (28 november 2026)

De online intro toont de video vanaf het eerste afspeelbare beeld. Bij uitval of verminderde beweging verschijnt de stilstaande versie. Het goedgekeurde logo heeft nieuwe bestandsadressen voor de geïnstalleerde app. Gelinkte schermen hebben een terugknop. De app herstelt onder meer de plek, het soorttabblad en de Dagboekselectie waar je vandaan kwam. Maanden op Home en jaarlijsten in Profiel zijn aanklikbaar. [Concept-PR #396](https://github.com/saddamsmit-source/Birdspot-Library/pull/396).

## Aviandra 1.27.54 · doorklikken vanuit Inzichten (28 november 2026)

Jaarcijfers, waarnemingswijzen, veldcijfers, leefgebieden en mijlpalen leiden naar het Dagboek, de soortgids, de kaart of de betreffende waarneming. Het Dagboek kan per dag of maand groeperen en laat actieve filters zien. De webintro gaat direct naar de ijsvogel. Het goudkleurige en smaragdgroene beeldmerk zit ook in de installatie-iconen. [Concept-PR #395](https://github.com/saddamsmit-source/Birdspot-Library/pull/395).

## Aviandra 1.27.53 · veldstatistieken en contrast (28 november 2026)

Meer ontdekken krijgt een stevige goudkleurige rand en grotere uitklappijl. Inzichten toont per maand de aantallen gezien, gehoord en beide, plus velddagen, actieve maanden, GPS, notities, opnames en zelf gecontroleerde geluidssuggesties. Dagboek toont dezelfde waarnemingswijzen voor de huidige selectie. De kleuren van cijfers, iconen en navigatie helpen de onderdelen onderscheiden. [Concept-PR #394](https://github.com/saddamsmit-source/Birdspot-Library/pull/394).

## Aviandra 1.27.52 · Meer ontdekken (28 november 2026)

De compacte ingang Meer ontdekken op Home krijgt een goudkleurige titel, lichtaccent en uitklappijl. [Concept-PR #393](https://github.com/saddamsmit-source/Birdspot-Library/pull/393).

## Aviandra 1.27.51 · vogelmerk en maandgrafiek (28 november 2026)

Het logo in Home en het installatie-icoon gebruiken hetzelfde vogelprofiel met kop, snavel, oog en subtiel reliëf. De grafiek op Home stapelt per maand Alleen gezien, Alleen gehoord en Gezien en gehoord. Bij oudere records zonder vastgelegde wijze blijft het aantal zichtbaar in grijs. Onder de legenda staan de exacte aantallen per maand. [Concept-PR #392](https://github.com/saddamsmit-source/Birdspot-Library/pull/392).

## Aviandra 1.27.50 · foto van de dag en ijsvogelintro (28 november 2026)

Home toont één van de 100 foto's per lokale kalenderdag, ook na opnieuw openen. Als je de foto vergroot of de informatie leest, blijft die open tot je klaar bent.

De ijsvogelintro speelt bij online openen en bij terugkeer naar Home in de geïnstalleerde app na minimaal 30 seconden op de achtergrond. Direct openen is meteen beschikbaar. Bij verminderde beweging of een afspeelfout verschijnt de stilstaande ijsvogel. Offline opent Aviandra direct. De locatievraag kan direct na de intro verschijnen. [Concept-PR #391](https://github.com/saddamsmit-source/Birdspot-Library/pull/391).

## Aviandra 1.27.49 · locatie bij openen en kaartbediening (28 november 2026)

Bij de eerste opening kan de browser om locatietoestemming vragen. Bij al verleende toestemming gebruikt Aviandra GPS direct tijdens gebruik van de app. Wie de vraag wegklikt, kan locatie later activeren via het locatie-icoon op Kaart. Daar zitten de laagwissel en het locatie-icoon compact rechtsonder. Kaart toont je locatie zodra die beschikbaar is. Tik op het locatie-icoon om daarheen te springen.

Weer en zon delen één locatieaanvraag. Waarnemen en Geluid herkennen vullen de plek automatisch in met toestemming. Zelf een plek of pin kiezen blijft mogelijk en een gekozen of gewiste pin heeft voorrang. De app vraagt geen doorlopende achtergrondpositie op. Open-Meteo ontvangt afgeronde coördinaten zoals voorheen. [Concept-PR #390](https://github.com/saddamsmit-source/Birdspot-Library/pull/390) geeft testbewijs en releasevoorwaarden.

## Aviandra 1.27.47 · Velduil op Home en mobiele QA (28 november 2026)

Concept-PR [#388](https://github.com/saddamsmit-source/Birdspot-Library/pull/388), boven 1.27.46 op `50168e0bee9396723b44e54792ecc3757301d858`. De Velduil op Home krijgt een afzonderlijke vluchtfoto uit Ria Formosa van Norberto Esteves. Bij vergroting van het origineel is geen pootring zichtbaar. Het origineel van 3952 × 2635 px komt van [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Short_eared_Owl_flying.jpg). De gedownloade SHA-1 `e6a20fb4100230aa52505f8e0be79442071a3832` komt overeen met de bronregistratie. De uitsnede in WebP valt onder [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) en heeft een nieuw pad voor bestaande PWA-mediacaches. De IJsvogel-hoofdfoto in Soorten is die van Andy Morffew.

De mobiele formulier- en lay-outtest wacht op het automatische sluiten van de intro bij verminderde beweging. De aparte introtest controleert de knop Direct openen. Release HOLD, zie #388 voor het bewijs op de kandidaat en de resterende toestel- en previewcontroles.

## Aviandra 1.27.46 · gecombineerde releasekandidaat (28 november 2026)

Concept-PR [#387](https://github.com/saddamsmit-source/Birdspot-Library/pull/387). Combineert Aviandra 1.27.45 op `332b9dcf076b5c97140e37c2a95b8d47b161c2a1` (#385, 53/53 CI) met F3-R08b op `f0a9ca78b431a68bffa83e61056d466dbbffe626` (#386, CI nog niet definitief bij start integratie). Gemeenschappelijke basis `1cb52274ce39dce19d22b69864063025efe6917d`. Alle uitsluitend op een van beide sporen gewijzigde bestanden zijn behouden. Acht overlappende bestanden zijn samengevoegd door de exacte, tegen de gemeenschappelijke basis gereconstrueerde Aviandra-wijzigingen toe te passen op de F3-versies. Bronregister en gegenereerde media zijn inhoudelijk gelijk; F3-bewijspayload ongewijzigd.

- Alle eerdere Aviandra-interfacefuncties, 100 Home-foto's, intro, filters, GPS en updatepop-up behouden. De verbeterde IJsvogel-hoofdfoto blijft actief.
- F3-REV2-R05–R08b geïntegreerd: 24/140 herbeoordeeld, 24 eigenaarbesluiten, 0 volledige F3-PASS. Open bron- en luisterbewijzen zijn niet afgetekend. Nieuwe R08b-correcties: Kuifmees/Glanskop, Staartmees-geluidslabel, Vink-houdingsrol.
- Velduil-vervanging blijft BLOCKED; geen onbewezen nieuwe foto. Geen nieuwe mediabytes of persoonlijke gegevens in de integratie. Nieuwe app-cacheversie 1.27.46; productie- of privéalias niet gewijzigd.
- Eigenaar heeft expliciet 'zet live' gezegd op 28-11. **Release HOLD** tot geïntegreerde CI, beveiligde interactieve preview, fysieke Samsung-kernroute inclusief update/offline/opslag/ZIP-herstel, toepasselijke privacy-/security- en hostinggates en rollbackbewijs op de exacte kandidaat. Geen automatische productiepromotie of uitzondering uit eigenaarbesluit afgeleid.

[Integratiedossier](docs/release/AVIANDRA_1.27.46_INTEGRATIE_2026-11-28_DRAFT.md).

## Aviandra 1.27.45 · gerichte fotocorrectie IJsvogel (28 november 2026)

Concept-PR [#385](https://github.com/saddamsmit-source/Birdspot-Library/pull/385), basis 1.27.44 op `85d17742d2a478ebc20c68e1dc699628bae6b7d3`. Eigenaar heeft de vorige taak gestopt en overname vrijgegeven. De bestaande IJsvogel (sp075) krijgt het scherpere portret van Andy Morffew (CC BY 2.0) als hoofdfoto, uit het bestaande verenkleed. De oude hoofdfoto van Luiz Lapa blijft eenmaal onder Mannetje beschikbaar. Geen nieuwe foto, geen verwijderde bytes en geen wijziging aan Home, intro, observaties, locatie of opslag. De twee fotoposities zijn in de audit en het actuele F3-assetregister omgewisseld; de eerste F3-bewijzen blijven intact. De nieuwe hoofdfoto is geen nieuwe opname in de gids.

Bronbewijs: [R21 metadata en beeldmatch](docs/media-intake/2026-11-19/origcheck-r21/origcheck.json), [visuele review met lokale SHA-256](docs/media-intake/2026-11-19/origcheck-r21/visual-review.json) en [individuele fotovergelijking](docs/media-intake/2026-11-19/origcheck-r21/sp075-male-review_vs_source.jpg). De bestaande bron en licentie zijn eerder gecontroleerd; deze ronde is het lokale beeld en de bewaarde vergelijking opnieuw bekeken. Nieuwe directe Commons-bestandspagina niet bereikbaar (cache miss), lokaal extern ophalen geblokkeerd (DNS/download). Geen nieuwe bronverificatie of volledige F3-PASS geclaimd.

Velduil sp255: huidige Home-foto met zichtbare pootring afgekeurd door eigenaar; vervanging **BLOCKED** omdat geen nieuwe originele bronbytes veilig konden worden opgehaald en gecontroleerd. De huidige foto is nog ongewijzigd; geen ongetoetste externe URL of AI-beeld toegevoegd. Kandidaten: [Short-eared owl.jpg](https://commons.wikimedia.org/wiki/File:Short-eared_owl.jpg) (Bex Ross, CC BY 2.0) en [Short-eared Owl (Asio flammeus).jpg](https://commons.wikimedia.org/wiki/File:Short-eared_Owl_(Asio_flammeus).jpg), nog individueel beoordelen op ring, soort, compositie en rechten. Geen volledige fotobatch- of release-PASS. Lokale browser/toestel/preview niet getest in deze host; CI op de exacte nieuwe SHA afwachten. R07b blijft op afzonderlijke PR #384; geen samenvoeging van sporen of publicatie.

## Aviandra 1.27.40 · intro en gidsfoto (27 november 2026)

De korte ijsvogelintro gebruikt een mobiele MP4 en gaat na afspelen of overslaan direct weg. Als de video uitvalt, sluit de intro vanzelf. Bij verminderde beweging toont Aviandra kort de welkomstfoto. Offline opent de app direct. Na de update kan de herstelde clip één keer worden getoond, ook als de vorige intro al was gezien.

Op Home staat de soortnaam met de wetenschappelijke naam onderin de grotere gidsfoto. Alleen achter de tekst staat een donker vlak voor contrast. Soortkaart en uitklapbare veldkenmerken staan onder de foto. **Release HOLD.**

## Aviandra fase 2 — Home en logo (26 november 2026)

Kandidaat **1.27.37** in [#374](https://github.com/saddamsmit-source/Birdspot-Library/pull/374) volgt het door de eigenaar bevestigde mobiele ontwerp uit [#372](https://github.com/saddamsmit-source/Birdspot-Library/pull/372). De bovenbalk, zoekknop, drie kernacties, vogelkaart, persoonlijke tellingen en weerkaart volgen de volgorde uit de referentie. De bestaande diashow levert de vogel en fotocredits. De weerkaart gebruikt de bestaande gedeelde locatie voor weer en zon. Media telt mee en is bereikbaar via de eigen knop op Home onder Mijn waarnemingen.

De installatie-iconen gebruiken de aangeleverde merkafbeelding. De bovenbalk gebruikt de lichte variant van hetzelfde beeldmerk. De app-shell heeft een nieuwe cacheversie voor de opmaak en iconen. De PWA-identiteit en gebruikersopslag gebruiken de bestaande sleutels en paden. **Release HOLD.**

## Aviandra fase 1 — naamswijziging (26 november 2026)

Aviandra is de nieuwe naam van App 002, voorheen Birdspot Library. Kandidaat **1.27.36** bouwt op GPS-herstel en F3 R04b in [#370](https://github.com/saddamsmit-source/Birdspot-Library/pull/370). De naam is zichtbaar in de app, op het installatiekaartje en bij nieuwe exports. De door de eigenaar gekozen referentielayout, het logo en het kleurenpalet horen bij fase 2.

De app blijft op de bestaande adressen werken. De repositoryslug draagt de oude naam omdat de actieve [GitHub Pages-reviewversie](https://saddamsmit-source.github.io/Birdspot-Library/) dit pad gebruikt. De opslag, ZIP- en feedbackformaten en PWA-identiteit gebruiken hun bestaande technische sleutels, zodat een update op hetzelfde adres bestaande gegevens kan blijven gebruiken. De kandidaat heeft een nieuwe versie van de app-cache.

**Release HOLD.** De kandidaat is bestemd voor beoordeling op GitHub. Samsung, een beveiligde preview en de openbare versies volgen de bestaande vrijgaveprocedure.

## Geïntegreerde kandidaat 1.27.35 (26 november 2026)

**Release HOLD.** Concept-PR [#370](https://github.com/saddamsmit-source/Birdspot-Library/pull/370) bundelt GPS-herstel en F3-REV2-R04b op de vastgelegde basis van #369. De kandidaat krijgt een eigen app-cache. Een handmatig gekozen weerlocatie blijft bij volle opslag voor de sessie bruikbaar. Bij uitval van de weerservice blijven de locatieknoppen beschikbaar als GPS ontbreekt. [GPS-dossier](docs/release/GPS01_WEERLOCATIE_2026-11-26_DRAFT.md)

- Lokale QA op de kandidaat dekt GPS, opslag en heropening, vergelijkingskaarten op mobiel en offline en de upgrade vanaf het 1.27.34-codecheckpoint. Een beveiligde preview op deze commit, echte GPS op Samsung en opslaan na herkenning van een echte vogel staan open.
- F3 staat op 140/140 inhoudelijk bekeken, 12/140 herbeoordeeld en 0 volledige F3-PASS. Het besluit voor de drie spechten is verwerkt. R05 wacht op een afzonderlijk eigenaarbesluit. [R04b-dossier](docs/fotokwaliteit/F3_REV2_R04_SPECHTEN_2026-11-24_DRAFT.md) · [F3-register](docs/fotokwaliteit/F3_140_HERCONTROLE_V0.1_DRAFT.json)

## Historisch checkpoint 1.27.34 (26 november 2026)

**Peildatum** 26 november 2026. **Appcode-kandidaat `e438bfc449f70ac2965ed581d6843927146a68b1`** (versie **1.27.34**), concept-PR #367 op de keten #354 → … → #365 (1.27.33, `3a03c84`) → #366 (AS-01, `ca9e388`). Deze README en de releasenotities horen bij PR #367 en wijzigen geen appcode. `main` blijft op Release 1.14.0 (`5bf6704`); GitHub Pages toont nog de openbare reviewversie 1.27.31 (`0f9f631`). **Release HOLD.** [Releasenotities 1.27.34](docs/release/RELEASE_1.27.33_CANDIDATE.md)

- **AS-01 — geluidsopnamemenu altijd te verlaten (nieuw in 1.27.34).** Eigenaarmelding op de beveiligde preview 1.27.33 (Samsung): het menu liep vast bij sluiten. Lokaal gereproduceerd: tijdens een opname werd elke sluitroute geblokkeerd met alleen een statusregel die vaak buiten beeld stond. Nu toont sluiten tijdens opnemen de vraag **De opname loopt nog** (Stop opname / Doorgaan met opnemen), daarna de bestaande keuze verder bewerken / concept bewaren / verwijderen. Sluiten tijdens het starten van de microfoon mag direct; blijft het stop-signaal van de recorder uit, dan rondt Birdspot na 5 s zelf af. Geen automatische conceptopslag, geen BirdNET-verificatie, geen wijziging aan waarnemingen. **De echte Samsung-hertest staat nog open.** [Dossier](docs/release/AS01_AUDIOSLUITEN_2026-11-26_DRAFT.md)
- **UX-01 — veilig vastleggen.** Het formulier bewaart een onderbroken invoer als concept (apart van je waarnemingen, niet in CSV of ZIP) en vraagt bij weggaan: verder bewerken, concept bewaren of verwerpen. Na opslaan: **Nog één toevoegen** zonder overname van soort, zekerheid, aantal of media; recente soorten staan bovenaan de soortkiezer. [Dossier](docs/release/UX01_VASTLEGGEN_2026-11-25_DRAFT.md)
- **UX-02 — terugvinden en beheren.** Zoeken op soortnaam (ook wetenschappelijk en Engels), plek, datum en notitie, ook in perioden; filters op waarnemingswijze, media, zekerheid en herkenning, te combineren; zoekopdracht, filters en scrollpositie blijven bij teruggaan. Automatische plekken krijgen een naam via het detail. [Dossier](docs/release/UX02_WAARNEMINGEN_2026-11-25_DRAFT.md)
- **UX-03 — navigatie en verificatiestatus.** Home opent met **Ontdekken · Waarnemen · Mijn collectie**. Eén herkenningsstatus, overal gelijk: *Eigen herkenning*, *BirdNET · suggestie*, *BirdNET · zelf gecontroleerd*, *Merlin · suggestie*, *Merlin · zelf gecontroleerd*, *Controle onbekend*. Een ongecontroleerde suggestie heet nooit 'Zeker' en krijgt geen vinkje. Meldingen hebben een vaste vorm per soort (info, succes, waarschuwing, fout); tikdoelen ≥ 44 px; contrast ≥ 4,5:1 in licht en donker. [Dossier](docs/release/UX03_INTERFACE_2026-11-25_DRAFT.md)
- **UX-03R — tellingen, zelfcontrole en CSV.** Zie de telregel hieronder. Een oud record met 'Controle onbekend' telt pas mee na **Identificatie zelf controleren** met een aangevinkte bevestiging; de BirdNET-suggestie blijft als bewijs bewaard en alleen opslaan bevestigt niets. De CSV houdt dezelfde 13 kolommen; `waarnemingswijze` markeert '(BirdNET, controle onbekend)'. [Dossier](docs/release/UX03R_HERSTEL_2026-11-25_DRAFT.md)
- **Eigenaarbesluit optie A (25-11-2026, [PR #363](https://github.com/saddamsmit-source/Birdspot-Library/pull/363#issuecomment-7172540560)).** Historische BirdNET-suggesties waarvan de eigen controle onbekend is, blijven ongewijzigd bewaard, heten *Controle onbekend* en tellen niet mee in persoonlijke soorten- en jaarlijsten tot een geldige eigen controle is vastgelegd. Geen automatische conversie of verwijdering.
- **Telregel: meetellend versus geregistreerd.** Een getal dat **"soorten"** heet zonder toevoeging (Home, Profiel › Mijn lijsten, jaarlijsten, nieuwe soorten, Inzichten, Dagboek, de soortgids-teller en 'Waargenomen') telt alleen soorten met minstens één waarneming die meetelt. Niet mee tellen: zekerheid *mogelijk*, een suggestie van BirdNET of Merlin zonder eigen controle, en *Controle onbekend*. Een ruw soortaantal heet altijd **"geregistreerd"** (Profiel › Overzicht, Topplekken, plekkaartje op de kaart). Waarnemingsaantallen tellen alle registraties. Een lager aantal meetellende soorten betekent niet dat er waarnemingen zijn verwijderd.
- **BirdNET en Merlin.** BirdNET (+ → Geluid herkennen) en Merlin (delen of handmatig) **stellen alleen voor**. Zelf gecontroleerd is een bewuste keuze van de gebruiker en geen onafhankelijke wetenschappelijke verificatie. Het BirdNET-model en ONNX Runtime worden bij eerste gebruik extern geladen en zijn offline niet gegarandeerd; handmatig vastleggen werkt altijd. Echte Merlin-overdracht op een toestel is NOT TESTED.
- **Versie en offline.** `sw.js` is de enige versiebron (`APP_VERSION` → app-cache `birdspot-app-v1.27.34`); de mediacache blijft over releases bewaard. 1.27.33 is als beveiligde preview uitgerold, dus de reparatie krijgt een eigen, hoger nummer. Upgrade 1.27.33 → 1.27.34 en 1.27.32 → 1.27.34 op dezelfde origin zijn in Chromium getest zonder verlies van waarnemingen, plekken, concepten, foto's of opnamen (`tests/test_rb01_upgrade.py --base 3a03c84` / `--base 521fba8`).
- **Open gates.** Samsung-hertest van AS-01 (sluiten tijdens opnemen, stoppen en afronden) op een nieuwe beveiligde preview van exact deze kandidaat (apart eigenaarakkoord), fysiek Android/PWA met TalkBack, echte Merlin-overdracht, branchbescherming van `main` (eigenaar) en het eigenaarbesluit `zet live`. Bekend UX-punt M2 (soortkaart → eigen waarneming → terug komt op de gidslijst; bestond al vóór UX-01) is geen releaseblokkade.

## Historische werkstand — kandidaat na vier rondes (19 november 2026, niet meer actueel)

**Peildatum** 19 november 2026. De kandidaat staat op `ed810ae8de34bccc26e6f759a3e815323f893a95`. GitHub Pages toont de openbare reviewversie **1.27.31** op `0f9f631`. De kandidaat heeft hetzelfde versienummer. [Kandidaatbewijs en open toestelproeven](docs/release/RELEASE_1.27.31.md#kandidaat-na-vier-rondes)

- **Waarneming toevoegen.** Het formulier haalt GPS automatisch op als locatietoestemming al is verleend. Een handmatige pin of het wissen van de locatie heeft voorrang op een laat GPS-antwoord.
- **Vaste plekken.** De zoekstraal staat standaard op 250 m en kan op 100, 250 of 500 m. Eén kandidaat en een bekende nauwkeurigheid van maximaal 50 m geven een voorselectie met de optie **Aparte spot**. Bij meerdere kandidaten of onzekerheid kiest de gebruiker zelf. Elke waarneming bewaart haar eigen datum, tijd en coördinaten.
- **Omgevingsfoto’s en ZIP.** Privé-omgevingsfoto’s horen bij een plek en gaan mee in een eigen ZIP-export. IndexedDB is leidend voor plekken. ZIP-import vereist Web Locks en één open Birdspot-venster. **Terugzetten** vereist Web Locks. De kaart wacht op herstel en stelt automatische plektoewijzing uit zolang de plekmigratie onzeker is.
- **Opname bij een waarneming.** Via **+ Geluidsopname** voeg je een bestand toe, bijvoorbeeld een Merlin-WAV. De eigen opname is afspeelbaar in het waarnemingsdetail. Een ZIP-back-up bewaart het oorspronkelijke bestand en de koppeling.
- **Geluid herkennen.** Via **+ → Geluid herkennen** open je de BirdNET-route. Het blok **Controleer met Merlin** biedt delen op een geschikte browser en uitleg voor handmatig openen. Birdspot bewaart eerst het bijgewerkte concept en geeft alleen de WAV door aan het systeemdeelmenu. Je legt per gekozen soort vast wat Merlin voorstelde, wat je zelf controleerde en of je de vogel ook zag. [Bediening en bewijsgrenzen](docs/roadmap/BIRDSPOT_PLUS_MERLIN_SNELWAARNEMEN_V0.1_DRAFT.md#huidige-kandidaat)
- **Versie.** Het profiel toont de appversie en de offline-status afzonderlijk.

## Inhoudelijk F3-checkpoint (ongewijzigd door UX-01 t/m RB-02)

**Actueel inhoudelijk F3-checkpoint — 22 november 2026, F3-R47 (PR #349):** de eerste F3-inhoudsronde is afgerond: **140/140 individueel inhoudelijk bekeken, 0 te starten, 0 volledige F3-PASS**. Laatst gecontroleerde content-head `b34d527a7e21dfa429ce894c7e9b91b8155c4dde`. ANWB-soortpassages zijn NOT TESTED; 75/140 soorten hebben nog geen lokaal geregistreerde gidsaudio; definitieve onafhankelijke soort-/mediacontrole en de fysieke Samsung/PWA-pilot blijven OPEN. De tweede F3-verificatieronde start uitsluitend na een afzonderlijk eigenaarbesluit; eigenaarbesluiten over voorlopig doorgaan zijn geen inhoudelijke FULL PASS. [F3-R47 en overdracht](https://github.com/saddamsmit-source/Birdspot-Library/pull/349) · [R47-dossier](docs/fotokwaliteit/F3_R47_ROZE_SPREEUW_GROTE_GELE_KWIKSTAART_2026-11-22_DRAFT.md) · [F3-tracker](docs/fotokwaliteit/F3_140_HERCONTROLE_V0.1_DRAFT.json). **Release HOLD.**

**Historisch F3-R41-peilpunt (22 november 2026, PR #342, niet meer de actuele beslisteller).** 123/140 individueel inhoudelijk bekeken, 17 nog te starten, **0 volledige F3-PASS**. Laatst gecontroleerde content-head `326665c796f9a2a8a74a4abfd37d0a8ae1f15b37`; deze documentrevisie is afzonderlijk en verandert de appcode niet. ANWB-soortpassages, definitieve onafhankelijke soort-/mediacontrole en fysieke Samsung/PWA-pilot blijven OPEN. [F3-R41 en overdracht](https://github.com/saddamsmit-source/Birdspot-Library/pull/342). **Release HOLD.**

**Historisch F3-R24-peilpunt (20 november 2026, niet meer de actuele beslisteller).** F3-R24 heeft Kwak, Grauwe Gans en Wilde Eend inhoudelijk opnieuw bekeken: **72/140, 0 volledig afgetekend**. De actuele Kwak-fotoinventaris is hersteld van nul naar drie bestaande beelden, zonder nieuwe foto’s. Lengtes volgen de afgesproken bronmethode; Kolgans-tekst werkt wederkerig en de vrouwtjesvergelijking Wilde Eend/Krakeend heeft expliciete verschillen. Na alle 140 volgen brede praktijktests, inclusief Samsung/PWA en Merlin; daarna fotoaanvulling bij goede resultaten. Release **HOLD**. [R24-broncontrole en open punten](docs/fotokwaliteit/F3_R24_KWAK_GRAUWE_GANS_WILDE_EEND_2026-11-20_DRAFT.md) · [De Visdief als aanvullende bron](docs/bronnen/VISDIEF_VOGELGIDSEN_BRONNOTITIE_2026-11-19.md)

## Identiteit

- **App**: Aviandra (App 002, voorheen Birdspot Library)
- **Repository**: `saddamsmit-source/Birdspot-Library`
- **Eigenaar**: Kevin Smit (Project Owner)
- **Status**: in actieve ontwikkeling. `main` staat op Release 1.14.0 (zoeken op
  plek en koppelingen, K5). Een groot aantal verdere features (kaart-inzichten
  K6, profiel/export K7, uitgebreide gidsfoto-audit) staat als losse, op elkaar
  gestapelde pull requests klaar en is nog niet naar `main` gemerged.

## Probleem en gebruiker

Eén gebruiker (Kevin) legt zijn eigen vogelwaarnemingen vast: welke soort, waar,
wanneer, hoe (gezien/gehoord), en met welk bewijs (foto, geluidsopname). De app
vervangt losse foto's/notities door één overzichtelijke, doorzoekbare, offline
werkende bibliotheek, met een ingebouwde veldgids van Nederlandse vogelsoorten
als naslagwerk erbij.

## Primaire taken

1. Een waarneming vastleggen: soort, plek (kaart), moment, methode (gezien/
   gehoord), en optioneel foto's of een geluidsopname.
2. Terugvinden wat eerder is waargenomen: per soort, per plek, op de kaart, of
   via het profiel (lijsten, statistieken, CSV-export).
3. Een soort opzoeken in de veldgids: herkenning (kleden, vergelijking met
   gelijkende soorten), leefwijze, waar en wanneer, zang/roep.

## Scope

**MUST**

- Offline bruikbaar: waarnemingen vastleggen, bekijken en doorzoeken zonder
  internet.
- Eigen waarnemingen zijn gebruikersdata; de ingebouwde soorten- en gidsdata is
  alleen-lezen en wordt nooit door een update overschreven (Handbook §3.3).
- Eén back-up- en één herstelactie die alle opslag dekt (Handbook §3.5).
- Elke claim in de gids (foto, kenmerk, verspreiding) is herleidbaar naar een
  bron; niets wordt verzonnen (Handbook §1.1/L-018/L-019).

**SHOULD**

- Kaart met plekken, clustering en filters (seizoen, status, bijzondere
  waarnemingen).
- Profiel met lijsten, statistieken en CSV-export van eigen waarnemingen.
- Eigen geluidsopnamen (bijvoorbeeld via Merlin geëxporteerd) toevoegen per
  waarneming.

**MAY**

- Waarnemingen later delen met waarneming.nl via een API.
- Online gaan zodra er een reden is voor functies die een server nodig hebben
  (delen, sync tussen toestellen).

**Non-goals (eerste releases)**

- Geen account, geen login, geen meerdere gebruikers.
- Geen automatische verzending van waarnemingen naar externe diensten.
- Geen automatische verwijdering van data (dubbele foto's e.d. worden hoogstens
  voorgesteld, nooit automatisch verwijderd — Handbook §1.1).

## Data

- **Eigen waarnemingen** (`src/data/sightings.js`, `src/data/places.js`) en
  **media** (`src/data/db.js`, IndexedDB) zijn gebruikersdata: lokaal, op het
  eigen toestel, eigendom van Kevin.
- **Soortendatabase** (`src/data/species.js`, 597 Nederlandse vogelsoorten) is
  vaste, alleen-lezen inhoud. Bron en methode staan in
  `docs/data/METHODE.md` en `docs/data/vogellijst-nederland.json` (CSNA/CDNA-
  soortenlijst, Sovon-broedvogelatlassen, Rode Lijst 2016); statusvelden worden
  nooit met de hand aangepast, alleen via `tools/species/apply_status.py`.
- **Gidsfoto's** (hoofdfoto, mannetje/vrouwtje/juveniel/vlucht per soort) zijn
  foto's van derden met bron, auteur, licentie en SHA-1 per bestand,
  vastgelegd bij import (zie de bronaudit-commits en `tests/
  test_guide_photo_verification.mjs`).
- **Gevoeligheid**: laag. Geen persoonsgegevens van anderen; de enige
  gebruikersdata is Kevins eigen waarnemingen en media, lokaal op zijn eigen
  toestel.
- **Omvang**: bescheiden (tekst + een beperkt aantal eigen foto's/
  geluidsopnamen per waarneming); de gidsfoto's zijn het grootste mediadeel
  van de app.

## Offline / netwerk

- Offline-first: de app-shell (HTML/CSS/JS) en de volledige soorten- en
  gidsdata zijn lokaal beschikbaar via een service worker (`sw.js`,
  network-first met ~3 s time-out, aparte media-cache die releases overleeft —
  Handbook §3.6).
- Alleen de kaart heeft een netwerkafhankelijkheid: Leaflet + MarkerCluster en
  de kaartlagen worden van cdnjs geladen; zonder netwerk werkt de rest van de
  app door, de kaart zelf niet.
- Suncalc (voor zonsopkomst/-ondergang-achtige berekeningen bij seizoenslogica)
  wordt ook van cdnjs geladen.

## Doelplatformen

- Mobiel eerst, basis-viewport 390 px (ook getest op 360/430 px), one-hand use.
- Primair een PWA in de mobiele browser; nog niet op een echt toestel
  gecontroleerd — **NOT TESTED — REAL DEVICE REQUIRED** voor installatie,
  camera/foto-upload en geluidsopname-import op een echt toestel.
- Automatische testen draaien in headless Chromium (Playwright) via CI; een
  volledige browser-supportmatrix is nog niet vastgelegd.

## Architectuur / stack

- **Vanilla JS ES-modules, geen framework, geen build-stap** (geen
  `package.json`): past bij een offline-first, single-user PWA zonder server
  (Handbook §3.1, zelfde basisrichting als case 001).
- Structuur volgt de modulestandaard uit Handbook §3.2: `core/` (impliciet via
  `src/app.js` en routering), `src/data/` (opslag en vaste data), `src/
  features/<naam>/` (view + logica per scherm/domein: map, profile, sightings,
  species), `styles/`, `tests/`, `tools/species/` (databuild- en
  auditscripts).
- Persistentie: eigen waarnemingen/instellingen in `localStorage`/
  `src/data/settings.js`, media (foto's) in IndexedDB via `src/data/db.js`.
- Kaart: Leaflet.js + Leaflet.markercluster (CDN).
- **Alternatief overwogen**: geen — een server-backed stack (Handbook-
  referentie Next.js/Supabase/Vercel) is bewust niet gekozen omdat er geen
  meerdere gebruikers, rollen of gedeelde data zijn; een statische PWA dekt
  alle MUST-eisen met de minste beheerlast en zonder vendor lock-in.

## Externe afhankelijkheden

- **CDN (alleen online nodig)**: cdnjs — Leaflet, Leaflet.markercluster,
  Suncalc.
- **Openbare reviewversie**: [Birdspot op GitHub Pages](https://saddamsmit-source.github.io/Birdspot-Library/)
  wordt gepubliceerd vanaf `preview/birdspot-review`. De appversie komt uit
  `APP_VERSION` in `sw.js`. Vercel Git-deploys zijn uitgeschakeld. Zie de
  [releasenotities voor 1.27.31](docs/release/RELEASE_1.27.31.md) (vorige: [1.27.6](docs/release/RELEASE_1.27.6.md)).
  **Feature-reconciliatie** (afspraak ↔ gebouwd ↔ gepubliceerd ↔ getest ↔ geaccepteerd): [§ Feature-reconciliatie 1.27.31](docs/release/RELEASE_1.27.31.md#feature-reconciliatie-1-27-31-17-11-2026).
- **Geen accounts, geen betaalde diensten, geen eigen backend.**
- Fotobronnen voor de gids: diverse, per foto vastgelegd met auteur, licentie
  en bron-SHA-1 (zie de bronaudit-commits in de git-historie).

## Risico's

- **Data-integriteit van de gids**: gidsfoto's en kenmerken moeten herleidbaar
  blijven naar hun bron; bewaakt door `tests/test_guide_photo_verification.mjs`
  en `tools/species/guide_coverage.mjs`, maar blijft een doorlopend
  aandachtspunt bij elke nieuwe foto-import.
- **Branch-sprawl**: er staat een lange keten van op elkaar gestapelde open
  pull requests (tientallen) die nog niet naar `main` zijn gemerged. Dat werkt
  zolang de keten lineair en op elkaar aangesloten blijft; het risico is dat
  een PR per ongeluk op een verkeerde of verouderde basis terechtkomt. Zie
  Handbook §1.7/§1.7A voor het synchronisatiecontract hiervoor.
- **Geen echte-toestel-tests**: functionaliteit is alleen in headless
  Chromium gecontroleerd; installatiegedrag, camera-opname en
  geluidsbestand-import op een echt toestel zijn nog niet bevestigd.
- **Online gaan**: zodra de app online gaat (ook alleen als preview) komt er
  een nieuw risico bij: wie de link kan zien, en dat Kevins eigen
  waarnemingen-testdata niet per ongeluk als "echt" wordt gelezen. Tot nu toe
  bewust vermeden; alleen op Kevins expliciete verzoek.
- **Geen vendor lock-in**: vanilla JS zonder framework/build-stap houdt dit
  risico laag.

## Succescriteria (eerste bruikbare release)

- Een waarneming vastleggen (soort, plek, moment, methode, optioneel foto/
  geluid) kost op een telefoon enkele tikken, geen omwegen.
- Terugvinden van een eerdere waarneming werkt vanuit minstens drie plekken in
  de app: soortkaart, kaart, en profiel/lijsten.
- De app werkt volledig offline voor alles behalve de kaart zelf.
- Een back-up maken en diezelfde back-up herstellen levert exact dezelfde data
  op (round-trip getest).
- Geen enkele foto, kenmerk of claim in de gids is verzonnen; alles is
  herleidbaar naar een bron.

## Reviewmethode

- Automatische controles: Playwright-gebaseerde Python- en Node-testsuites in
  `tests/` (controleer de actuele inventaris in `tests/`), uitgevoerd via `python tests/<bestand>.py`
  respectievelijk `node tests/<bestand>.mjs`; CI draait relevante suites per PR
  op basis van gewijzigde paden (`.github/workflows/*.yml`).
- Visuele controle: screenshots op 390 px (`tests/screenshots/`), bijgewerkt
  per relevante testrun.
- Livegang vereist Kevins expliciete "zet live" en groene releasecontroles.
  Wijzigingen voor de openbare reviewversie gaan via een release-PR naar
  `preview/birdspot-review`. Een release naar `main` heeft eigen productiecriteria.

## Draaien en testen

```bash
# Lokaal bekijken: open index.html via een lokale webserver (geen build-stap)
python3 -m http.server 8000   # en open http://localhost:8000

# Testen (Python/Playwright)
python3 -m pip install -r tests/requirements.txt
python3 -m playwright install --with-deps chromium
python3 tests/test_species_detail.py       # voorbeeld; zie tests/ voor alle suites

# Testen (Node)
node tests/test_guide_poses.mjs            # voorbeeld; zie tests/ voor alle suites

# Soortendata bijwerken vanuit de bron
python3 tools/species/apply_status.py
```

## Actuele S1-releasekandidaat — 13 november 2026 (GEEN publicatie)

- **Actuele ontwikkelfase:** S1 praktijkpilot; een ontwikkelbatch of CI-PASS is geen productie-PASS.
- **Baselines:** `main` `5bf67043e830e977749f0ee593cf9f41f0e2822b` en bestaande reviewbranch `21ce9060f789103cfbba98fa78f6b53f4b9cea5b` blijven behouden.
- **Nieuwe kandidaat:** op afzonderlijke QA-branch met **`APP_VERSION = '1.27.7'`**, alleen voor niet-gepubliceerde integratietesten; exacte eind-SHA, CI en owner-besluit vastleggen in `docs/release/RELEASE_1.27.7_CANDIDATE.md`.
- **Verplichte releaseproef:** echte 1.27.6-review → 1.27.7 serviceworker-upgrade op dezelfde origin, exacte lokale gebruikersdata/IDB behouden, nieuwe media en JS offline beschikbaar, plus bestaande 1.14/1.27.5 regressies.
- **Nog niet vrijgegeven:** fysieke Android/PWA, camerabestandskiezer, tweede toestel ZIP-herstel, latere release/privacy/hostingchecks. Geen merge, GitHub Pages-update of Vercel-deploy.
- **Herstel:** huidige publieke review `21ce9060` als code-/cachebaseline behouden. Een code-rollback wist of herstelt geen gebruikersgegevens: ZIP-back-up en herstel zijn afzonderlijke acties.

### Kostenregister — S1 basis, bewijs- en beslisgrenzen

| Provider / onderdeel | Gratis of betaald | Laag/normaal/piek en werkelijke kosten | Waarschuwing/stop | Fallback |
|---|---|---|---|---|
| GitHub repository en Actions | Bestaand account; actuele quota/voorwaarden opnieuw controleren | Gebruik en daadwerkelijke kosten **UNKNOWN** | Waarschuw bij naderend account-/CI-limiet; betaalupgrade alleen na eigenaarbesluit; harde drempel **UNKNOWN** | Tests lokaal uitvoeren en CI-batches verkleinen |
| Lokale Python/Playwright/Chromium/Node | Bestaande open tooling | Werkelijke tijd/kosten **UNKNOWN**, geen eigen abonnementsclaim | Vermijd dubbele runs, grote media-batches of onbegrensde herpogingen | Kleinste gerichte test plus vastgezette bron-SHA |
| Vercel / publieke app | `git.deploymentEnabled = false` in deze kandidaat | Huidige werkelijke hostingkosten/voorwaarden **UNKNOWN** | Geen wijziging van abonnement of deployment zonder eigenaarbesluit | Offline localhost/PWA-test in S1 |
| Kaarttegels en externe bronnen/CDN | Licentie, quota en commercieel gebruik per bron controleren | Bedragen en pieklast **UNKNOWN** | Externe verzoeken beperken; geen herpublicatie zonder rechten | Kaart offline begrensd; eigen logboek en gecachete gids blijven bruikbaar |

Deelcategorieën en drempels worden vóór een betaalde dienst of schaalfase vanuit echte Usage-gegevens ingevuld. Geen omzet- of kostenbesparingsclaim zonder meting.

## Vogelfoto-audit: volgorde vastgesteld op 13 november 2026

**Aanvullend eigenaarbesluit 22 november 2026 — kwaliteitsnorm v1.10 FINAL als documentuitgave, app-/hostactivering afzonderlijk te controleren.** Voor de huidige F3-herbeoordeling (laatst bewezen R41: 123/140 inhoudelijk bekeken, 17 te starten, 0 F3 FULL PASS) is de **foto de belangrijkste snelle determinatiehulp**. Een minder goede of ontbrekende foto vraagt bijzonder nauwkeurige, brongedragen tekst, met name over verwarringssoorten. Vogelbescherming Nederland en de **daadwerkelijk gelezen** ANWB-soortpassage zijn leidende herkenningsreferenties; als de ANWB-passage ontbreekt, vermeld dat als `NOT TESTED`, zonder schijnverificatie. Bijkomende vakbronnen en Sovon dienen hun specifieke bewijsdoel. **De eigenaar krijgt vóór een volgende F3-batch ieder materieel inhoudelijk of fotografisch gat te zien en beslist expliciet: dieper zoeken, gericht verbeteren of voorlopig doorgaan met geregistreerd open punt.** Een eigenaarbesluit over werkvolgorde geeft geen inhoudelijke, rechten- of release-PASS. Eerst de eerste beoordeling van alle 140 voltooien; de tweede diepgaande controle met eigenaar-fotoreview start **pas als de eigenaar de appfase voldoende afgerond vindt en die ronde expliciet vrijgeeft**; bestaande 123 dossiers en oude F1/F2-bewijzen blijven intact. De volledige procedure en beslisregistratie staan uitsluitend in **[kwaliteitsnorm v1.10 FINAL §§2.3 en 3.5](docs/BIRDSPOT_KWALITEITSNORM.md)** in [de aparte document-PR](https://github.com/saddamsmit-source/Birdspot-Library/pull/343). De **documentvrijgave** bewijst niet dat de v1.10-norm al naar de integratie-/releasebranch, het effectieve projectveld of alle agentbronnen is overgezet. De vorige repo-kwaliteitsnorm v1.7 blijft het laatst bewezen integratiecheckpoint tot expliciete gecontroleerde activering; voer bij bronplaatsing de **SYNC-CHECK** uit. Geen productie-, preview-, appcode- of mediamutatie door dit documentbesluit.

**Integratiestatus 23 november 2026 (concept-PR #350, niet gemerged).** Op eigenaarbesluit van 23-11-2026 is kwaliteitsnorm v1.10 FINAL uit #343 (`ff245372`) ongewijzigd samengevoegd met de F3-R47-lijn (`b34d527`); `docs/BIRDSPOT_KWALITEITSNORM.md` is daar byte-gelijk aan de v1.10-uitgave. Op deze integratiekandidaat is v1.10 de enige Birdspot-inhoudsnorm; v1.7 en eerdere versies blijven alleen als historie in de normtekst. De zinnen hierboven over v1.7 als laatst bewezen integratiecheckpoint en over R41 (123/140) beschrijven de stand bij het besluit van 22-11-2026. Actuele teller: F3-R47, 140/140 inhoudelijk bekeken, 0 volledige F3-PASS. Index v3.14 FINAL en Veldhandboek v0.10 FINAL zijn de bijbehorende documentuitgaven. Merge, preview en release vragen een afzonderlijk eigenaarbesluit; release HOLD.

**Historisch audit- en voortgangscontract uit 13 november 2026:** de onderstaande F1/F2-tekst blijft als eerdere fasebeschrijving behouden. Voor de actuele F3-inhoudsroute, lacune-eigenaarbesluiten en de tweede diepgaande controle geldt de hierboven aangewezen v1.10-documentnorm. Oude en nieuwe tellers mogen niet worden opgeteld.

Op eigenaarbesluit geldt deze uitvoeringsvolgorde voor de **140 soorten met bestaande gidsfoto's**:

1. **Fase F1:** eerst alle 140 soorten een **individuele eerste beoordeling** geven, in afzonderlijk toetsbare batches van maximaal drie soorten. Foto's openen, identiteit/rol/vlucht en bronregistratie beoordelen; open punten, ontbrekende rollen en verbeterwensen vastleggen. Een eerste beoordeling kan PARTIALLY TESTED blijven.
2. **Fase F2:** zodra alle 140 aan bod kwamen, **alle 140 opnieuw volledig en onafhankelijk verifiëren** tegen `docs/BIRDSPOT_KWALITEITSNORM.md`: originele fotograaf/licentie/herpublicatierechten, soortidentiteit, individuele leeftijd/geslacht, vlucht, kwaliteit, kennisclaims, biometrie, vergelijking, source-to-app-continuïteit en browserbediening. Niets op VERIFIED promoveren zonder bijbehorend bewijs.
3. **Daarna pas** nieuwe of overige nog niet behandelde soorten buiten deze 140 oppakken. Geen voortijdige brede fotoimport of publieke release.

**Tellers expliciet gescheiden houden:** `docs/fotokwaliteit/soortaudit-status.json` en `SOORTAUDIT_TRACKER.md` zijn de canonieke negenpunts-audit; zij melden momenteel 101/140. Het aparte, bewijsgebonden **eerste-beoordelingregister** `docs/fotokwaliteit/F1_VOORTGANG_TOT_140.json` telt al behandelde overige soorten uit M12 en later zonder de canonieke status onterecht te veranderen. De actuele F1-teller komt uit die registercontrole, niet uit losse chatclaims. Een volledige onafhankelijke F2-PASS volgt pas in F2.

**Hervatten in F2.** Zie [F2-voortgang](docs/fotokwaliteit/F2_VOORTGANG_TOT_140.md) voor per soort uitgevoerde hercontroles, bewijs, open punten en het volgende batchcheckpoint. Een technische scan over 140 kaarten telt niet als 140 handmatige controles.

**Kleine-zangvogelfoto’s (eigenaarbesluit 14-11-2026).** Herkenbare rust-/kleedfoto's op een tak of ondergrond én vergelijkingen krijgen voorrang op moeilijk bruikbare vluchtfoto's. Ontbrekende vluchtfoto = uitgesteld fotoonderzoek, niet automatisch batchblokkade; een bestaande goede vrije-vluchtfoto blijft. Geen concessie aan soortidentiteit, leeftijd/geslacht, originele beeldinspectie, broncredits of herpublicatierechten voor daadwerkelijk getoonde foto's. De norm staat uitsluitend in `docs/BIRDSPOT_KWALITEITSNORM.md` §3.3; concrete restpunten staan in `docs/fotokwaliteit/F2_OPEN_PUNTEN_REGISTER_2026-11-14.md`.

**Voorkeursreferenties voor gevonden foto’s en soorttekst (eigenaarverduidelijking 14-11-2026).** Bij de beoordeling van een elders gevonden gidsfoto of een geschreven herkenningsbeschrijving gaan **Vogelbescherming Nederland en ANWB-vogelgids** voor wanneer de relevante soortinformatie feitelijk toegankelijk is. Gebruik die kenmerken om de *kandidaatfoto* te toetsen; Birdspot hoeft hun eigen afbeeldingen niet over te nemen. ANWB-soortinhoud van de boekgids was in deze sessie **NOT TESTED**; de winkelvermelding alleen is geen soortbewijs. Kloppen soort, geslacht/leeftijd, gedrag of cruciale kenmerken niet aantoonbaar, raadpleeg andere bevoegde bronnen en laat het onzekere label open. Fotoherkomst en herpublicatierechten blijven afzonderlijke vereisten; Sovon/CDNA blijven voor hun eigen soortstatistiek en formele status voorgaan. **De regel staat uitsluitend in** `docs/BIRDSPOT_KWALITEITSNORM.md` §2.1 (v1.4), en de nog niet gemaakte bewijzen in het F2-openpuntenregister.

**Bronvermeldingen in de app (eigenaarbesluit 14-11-2026).** De openbare soortgids toont geen optionele bronlijst bij vogelherkenning, vergelijkingen of kennisprofielen. De bron-URL's, oorspronkelijke maatwaarden en QA-bewijzen blijven volledig intern opgeslagen. Verplichte maker-, licentie-, fotobron-, audio- en kaartdata-attributies blijven bereikbaar; broninformatie verbergen geeft nooit recht een onbewezen foto te publiceren. Eén normhouder: `docs/BIRDSPOT_KWALITEITSNORM.md` §2.2 (v1.5).

**Fotovergelijking (14-11-2026).** Een vergelijking onder ‘Lijkt op’ toont beide vogels naast elkaar, ook op mobiel, en mag passende gidsfoto’s hergebruiken. De eigen hoofd-, kleed- en vluchtsecties blijven vrij van dubbele opnamen. De herkenningstest controleert expliciet twee volwassen en twee juveniele vluchtfoto’s bij Buizerd en Ruigpootbuizerd, twee rustfoto’s bij Fitis en Tjiftjaf en het openlaten van een ontbrekende foto. Zie de fotonorm §3.3.

De fysieke Android-praktijkpilot is door de eigenaar uitgesteld en blijft NOT TESTED; geen merge, GitHub Pages-/Vercel-deploy of livegang zonder apart eigenaarbesluit.

### Interactieve app-preview en eigenaarreview — 15 november 2026

**Eigenaarbesluit / Birdspot-werkafspraak.** Bij iedere relevante zichtbare of functionele update ontvangt de eigenaar een **direct te openen, werkende Birdspot-app-preview** in dezelfde compacte kaart-/knopvorm als de door de eigenaar goedgekeurde ChatGPT-weergave **'Birdspot Library — Open app-preview'**. Geen losse screenshot als vervanging van echte bediening. Een reviewlink moet aantoonbaar naar de **geteste, actuele kandidaat-SHA** verwijzen; noem daarnaast appversie, gewijzigde functies/soorten en teststatus. Een verouderde publieke preview is **geen** bewijs van de nieuwste wijzigingen; documentatie-only werk hoeft niet als nieuw appdeployment te worden voorgesteld.

- Test zo mogelijk op een **afgeschermde staging-preview** met onafhankelijke toegangscontrole en geïsoleerde test-/gebruikersdata; controleer de URL en SHA vóór aanbieden. Kan een passende interactieve preview niet worden gemaakt of geopend: meld **BLOCKED / NOT TESTED**, toon de bestaande preview uitsluitend met het expliciete label **oudere versie**, en lever niet enkel screenshots als equivalent.
- Bij review test de eigenaar zelf de volledige route **openen → zoeken/navigeren → betreffende vogel/feature → foto/vergelijking/handeling → terug/annuleren → waar relevant opslaan/heropenen**. CI en screenshots zijn aanvullend bewijs, geen vervanging van eigenaarreview/fysieke toesteltest.
- Verzamel opmerkingen direct per **soort-ID, foto-/rolslot, feature, versie/SHA, verwachte en feitelijke uitkomst**. Koppel correcties aan één issue/PR, herstel herhaalbare gedeelde componenten of regels op één plek en hertest relevante gevallen. Zo hoeven eerder behandelde soorten **niet van vooraf aan opnieuw**; laat dezelfde geteste verbetering ook gelden voor latere soorten en controleer bestaande soorten met gerichte regressie. Bestaande bron-, rechten- en volledigheidsgates blijven staan.
- Een tussentijdse wijziging kan een nieuwe **reviewkandidaat** opleveren zonder volledige F1/F2-rondes opnieuw te doen, maar de **geïntegreerde releasegate** blijft vereist voor publieke release. De eigenaar beoordeelt het werkende resultaat; geen automatische merge/livegang.
- Deze afspraak is specifiek Birdspot-reviewgedrag en werkt de algemene previewregel (Handbook L-068 / §§3.12, 4.11) uit, zonder een tweede algemene norm te maken.


## Toekomstige eigenaarapp / hoofdapp — pas na volwassen gebruikerskern

**Vastgelegd eigenaarbesluit 15 november 2026:** **nu niet ontwikkelen en nu niet koppelen**. Zodra de huidige Birdspot-gebruikersapp volgens de eigenaar redelijk af en stabiel is, volgt een **aparte kickoff** voor een persoonlijke **eigenaarapp**. Die start als een **volwaardige kopie van de dan geteste gebruikersapp**: dezelfde vogelgids, kaarten, waarnemingen, media, collecties, navigatie, uitstraling en alle overige gebruikersfuncties, **plus** afzonderlijke beheermogelijkheden. Geen los dashboard dat de gebruikersfunctionaliteit vervangt.

Beheerkandidaten: feedback ontvangen en opvolgen; positieve/negatieve feedback in tabellen/diagrammen en trends; contact bij toestemming; bug-/verbeterregister per soort/versie; privacybewuste gebruiksstatistieken; moderatie van community-bijdragen; overzicht van optionele landenpakketten (o.a. Frankrijk/Duitsland); later prijzen, aankopen, omzet, kosten en restituties; campagnes, aanbiedingen en opt-in pushmeldingen; release-/incident-/hersteloverzicht. Niet elk voorstel is al goedgekeurd als uitvoeringsscope: kies later een kleine feedbackbeheerroute als eerste pilot. Accounts, datakoppelingen, providerkeuze en betaalfunctionaliteit blijven **OPEN** tot de latere fase.

De eigenaarapp mag **niet** automatisch privéwaarnemingen, exacte GPS of originele klantfoto's inzien. Scheid eigenaarrechten van gebruikersrechten; bij toekomstige gedeelde data zijn server-side A/B-autorisatie, auditlogs, privacy, herstel, moderatie en kosten harde gates. Ontwerp een onderhoudbare manier om gebruikersfuncties later consistent te houden, maar kies **nu geen technische app-/codekoppeling**.

**Uitwerking en backlog (DRAFT, geen code of release):** [Toekomstige Birdspot-eigenaarapp v0.1](docs/roadmap/BIRDSPOT_EIGENAARAPP_VISIE_V0.1_DRAFT.md).

## Eigen gidsfoto's, bijdragen en betaalde extra's — richting 15 november 2026

**De persoonlijke fotovervanging en vrijwillige foto-inzending zijn technisch opgenomen in de afgeschermde 1.27.11-releasekandidaat, nog niet publiek of fysiek getest:** gebruikers moeten later **voor zichzelf** een eigen foto kunnen kiezen voor een bestaande gidspositie (hoofdfoto, mannetje, vrouwtje, juveniel of vlucht waar toepasselijk) zonder de officiële gidsbron, overige gebruikersmedia of andermans weergave te veranderen. `Herstel originele foto` blijft mogelijk. Een gebruiker moet bovendien **afzonderlijk, vrijwillig** een eigen betere foto kunnen aanbieden aan Birdspot voor beoordeling; geen automatische upload van privéfoto's, locatie of EXIF. Soort, leeftijd, geslacht, rechten, credit en echte vlucht worden vóór centrale publicatie beoordeeld volgens `docs/BIRDSPOT_KWALITEITSNORM.md`. Een niet-gecontroleerde privéfoto krijgt geen officiële kwaliteitsclaim.

**Toekomstkandidaten:** eerlijk punten-/bedanksysteem voor daadwerkelijk goedgekeurde/gepubliceerde, originele inzendingen, mogelijk inwisselbaar voor korting of een gratis land-/mediapakket; aparte betaalde geavanceerde diashow- en filmtemplates/renderopties; mogelijk betaalde geïntegreerde Merlin-achtige **geluidsherkenning met eigen rechtmatig gelicentieerde technologie**. Geen punten voor ruwe uploadvolumes of positieve appreviews. Bestaande gratis Media/Film Studio-, waarnemings-, ZIP-/restore- en Merlin-bestandsdeelroutes niet stilzwijgend beperken. De exacte free/Plus-afbakening, techniek, licenties, terugkerende kosten, beloningswaarden, prijzen, betaalprovider en startfase zijn **OPEN/CANDIDATE**.

**Volgorde:** huidige F2-vogelcontrole en S1-kernroute eerst; daarna eventueel een kleine offline privéfoto-override; inzendingen pas met veilige ontvangst/moderatie; betalingen en beloningen uitsluitend bij latere S4-gates en eigenaarbesluit. De toekomstige eigenaarapp blijft **niet gestart/niet gekoppeld** en krijgt pas later beheer van inzendingen en beloningen bovenop een volledige gebruikersapp-kopie.

**Uitwerking (DRAFT, geen appwijziging):** [Eigen foto's, bijdrages, beloningen en Media/Sound Plus v0.1](docs/roadmap/BIRDSPOT_EIGEN_FOTOS_BIJDRAGEN_BELONINGEN_MEDIA_PLUS_V0.1_DRAFT.md). Eerdere LOCKS voor gidsbijdragen en credits blijven ongewijzigd; alleen nieuwe productwensen zijn toegevoegd.

## Actuele geluidsroute — releasekandidaat 1.27.20 (15-11-2026, nog niet vrijgegeven)

**Geïntegreerde ontwikkelroute:** de bestaande `+` biedt twee concrete keuzes: **Waarneming toevoegen** (bestaande handmatige waarneming) en **Geluid herkennen** (opnamesessie). De geluidsessie neemt na uitdrukkelijke microfoontoestemming op, toont een realtime geluidsniveau-tijdbalk, vraagt tijdens de actieve opname een scherm-wake-lock aan en stopt bij achtergrondwissel. BirdNET Live V3.0 stelt lokaal mogelijke vogels voor; **suggesties worden nooit automatisch zekere waarnemingen**. De gebruiker kan zelf soorten toevoegen, voorstellen selecteren, terugluisteren en één of meerdere bevestigde soorten als afzonderlijke **Gehoord**-waarnemingen opslaan.

**Automatische metadata en kaart:** datum, tijd en GPS worden bij openen ingevuld en gaan voor nieuwe opnamen uit van het werkelijke opnamemoment. Een eenduidig bestaande plek binnen 50 meter wordt hergebruikt met behoud van de per-waarneming gemeten coördinaten; bij meerdere kandidaatpinnen of GPS-onzekerheid moet de gebruiker kiezen. Alle waarden blijven in het detailscherm te corrigeren. Bewaarproblemen mogen geen nieuwe losse kaartpin achterlaten en houden het heropenbare lokale concept intact.

**Kosten, offline en herstel:** model en ONNX Runtime worden bij eerste herkenning extern gedownload (circa 82 MB; werkelijk mobiel verkeer/accuverbruik UNKNOWN). Zonder model/netwerk blijft opnemen, tijdbalk en handmatige soortkeuze bruikbaar. Het **losse concept met audio blijft op dit toestel** en valt **niet automatisch** onder ZIP-back-up van gepinde waarnemingen; de gepinde waarnemingen zelf wel. Dit is een expliciet open herstelpunt voor toekomstig productgebruik; behandel een opgeslagen concept niet als exporteerbaar archief. Privé-audio/GPS wordt niet door Birdspot naar de herkenner verstuurd; de modelbestanden worden gedownload. Modellicentie en broncommit staan in het [Veldluistermodus-dossier](docs/roadmap/BIRDSPOT_VELDLUISTERMODUS_V0.1_DRAFT_2026-11-15.md). De eerdere gratis externe Merlin-handoff blijft als ontwerpbesluit vastgelegd en is **niet gelijk aan** het lokale BirdNET-model.

**Bewijsstatus:** featurecode samengevoegd op eigen releasebranch vanuit PR #258 en #248, nog geen aantoonbaar geverifieerde gezamenlijke release-SHA voor toestel/ZIP/offline/live. Android/iOS-microfoon/GPS, echte PWA-update, tweede-toestel ZIP-herstel, rechten en onafhankelijke UI-/fotocontrole blijven afzonderlijke releasechecks. Oudere plannen hieronder zijn historisch en vormen geen bewijs van een extra actuele functie. Herstelpunten: bestaande reviewbranch `preview/birdspot-review` op `21ce9060`, `main` op `5bf67043`; controleer deze exact opnieuw vóór publicatie.

## Historisch besluit — Snel waarnemen via de centrale + knop en Merlin — eigenaarbesluit 15 november 2026

**Gewenste kern-UX (op de geïntegreerde releasebranch technisch geïmplementeerd; geïntegreerde CI en fysieke praktijkproef zijn nog releasegates):** achter de bestaande centrale **+ / Waarnemen**-knop komt een duidelijke tweekeuze: **`Vogel gezien / waarneming toevoegen`** of **`Geluid herkennen met Merlin`**. De eerste keuze opent zonder Merlin de huidige Birdspot-waarnemingsroute; de tweede laat de gebruiker Merlin Bird ID als **gratis externe herkenningshulp** gebruiken en daarna via dezelfde Birdspot-formulier-/kaartpinroute een soort **zelf bevestigen en registreren**. Dit moet op het hoofdscherm direct werken en mag de bestaande appbrede + functie, datum/locatie, Gezien/Gehoord/Beide, persoonlijke kaart, offline opslag, ZIP-herstel, terugnavigatie of bronstatus niet verstoren.

**Bewijsgrens:** de huidige code heeft al `seen/heard/both`, `identificationSource=merlin`, handmatige `merlinVerification` en `openPinPicker`, en de geïntegreerde + knop toont nu de twee keuzes **Vogel gezien** / **Geluid herkennen** met afzonderlijke herkenbare pictogrammen, en de huidige waarnemingsbestandskiezer accepteert **foto/video, geen audio**. Merlin ondersteunt bestandsdelen/importeren; een **officieel automatische resultaat-API, direct openen naar Sound ID of terugkeer met soort-ID naar Birdspot** is niet aangetoond. Ontwerp daarom eerst **veilige handmatige terugkeer/soortkeuze**, met expliciete status `suggestie` tegenover `zelf gecontroleerd`. Alleen een daadwerkelijk **geziene** vogel mag als `Gezien` worden geteld; na uitsluitend gehoord geluid blijft het `Gehoord`. Een privépin komt uitsluitend van Birdspot/GPS/gebruikerskeuze, niet uit Merlin.

De gratis externe Merlin-route wordt **niet achter een paywall geplaatst**. Een later zelfstandig, commercieel gelicentieerd Birdspot Sound Plus is een ander kandidaatproduct. **Uitvoering in aparte kleine, toetsbare batches** na remote writer-/HEAD-check en actuele F2-afweging; geen koppeling, opname-import of release claimen vóór fysieke Android/iOS- en offline/restoretests. [Uitwerking en acceptatiecriteria: Birdspot + / Merlin Snelwaarnemen v0.1 DRAFT](docs/roadmap/BIRDSPOT_PLUS_MERLIN_SNELWAARNEMEN_V0.1_DRAFT.md).

## Historische ontwerpbrief — Veldluistermodus (15 november 2026)

**Eigenaarwens geregistreerd — later te bouwen, NOT TESTED.** Birdspot moet uiteindelijk een **Veldluistermodus** hebben: telefoon bewust op luisteren zetten, automatisch **meerdere mogelijke vogelsoorten tijdens één sessie** verzamelen, eerdere detecties van dezelfde soort samenvoegen, soorten markeren als **nog niet geregistreerd** of **wel gehoord maar nog niet gezien**, en de **zelf bevestigde** soorten gezamenlijk via bestaande Birdspot-waarnemingen als afzonderlijke privérecords op de kaart pinnen. Herkende geluiden bewijzen **niet** dat de vogel visueel is gezien of hoeveel individuele vogels aanwezig zijn. Alle microfoondetecties blijven suggesties tot de gebruiker ze controleert. Doorlopende luistermodus start alleen na expliciete toestemming, is stopbaar, geeft een hoor-/zichtbare sessiestatus en deelt geen GPS met andere gebruikers.

**Technische grens:** de bestaande vogelgids heeft volgens een gedateerde PR #236-broncontrole **120 geregistreerde audio-items voor 59 soorten**, maar die voorbeelden zijn **geen herkenningsmodel**. Media-/modelrechten moeten afzonderlijk worden getoetst. BirdNET Live is een *onderzoeksoptie* met voor specifieke inbegrepen modelgewichten Apache-2.0; andere BirdNET-modellen zoals BirdNET-Analyzer zijn CC BY-NC-SA en niet automatisch commercieel inzetbaar. De huidige offline-first PWA kan op het **zichtbare scherm** een lokale microfoon-/modelproef krijgen, maar **achtergrondluisteren met het scherm uit is NOT PROVEN** en kan een andere architectuur vergen. Geen server/native rewrite of gekocht model zonder noodzaak, bewijs en eigenaarbesluit.

**UX-volgorde:** de eerder afgesproken snelle **tweekeuze achter +** blijft. Een toekomstige Veldluistermodus kan als vervolgkeuze in de geluidstak worden gepresenteerd; de definitieve schermstructuur volgt uit een aparte design-/toestelproef. De bestaande visuele waarnemingsroute en gratis Merlin-handoff mogen niet worden vertraagd of achter Premium verdwijnen. Batches van maximaal drie soorten voor geluids-/mediaonderzoek, bestaande foto-F2 en kernroute eerst. **Uitwerking:** [Veldluistermodus v0.1 DRAFT](docs/roadmap/BIRDSPOT_VELDLUISTERMODUS_V0.1_DRAFT_2026-11-15.md), met bron-/modelresearch, status, offlinegrenzen, privacy, hersteltests, kosten en acceptatiecriteria.


## Audio- en eBird-controle voor de eerste 140 soorten (eigenaarbesluit 15 november 2026)

Naast de F2-fotocontrole geldt voortaan per soort ook bronvast **geluids- en verspreidingsonderzoek**. Bij iedere nog open F2-batch worden aanwezige zang en roep, correcte soort en geluidsrol, bron/licentie/commercieel/offline hergebruik, werkelijke appweergave en passende **eBird**-waarnemingen/seizoensinformatie gecontroleerd. De eerste 84 eerder opgepakte soorten worden **gericht nagecontroleerd**, zonder hun fotografie opnieuw vanaf nul te doen. Eerst de bestaande 140 tot een afzonderlijk bewijsbaar inhoudelijk niveau; pas daarna de andere soorten 141–597.

**Peilpunt 15-11-2026:** het gidsregister kent 120 audio-items bij 59 van deze 140 soorten, **81 hebben geen opname**; 84 soorten hebben F2-fotowerk, waarvan 40 met geluidsregistratie en 44 zonder. Telling is **geen onafhankelijke geluid-, licentie- of offline-PASS**. [Audittracker](docs/audio/AUDIO_140_AUDIT_REGISTER_V0.1_DRAFT.json) en [eBird/Sovon/ANWB-werkprotocol](docs/audio/BIRDSPOT_EBIRD_SOVON_AUDIO_BRONPROTOCOL_V0.1_DRAFT.md) zijn de vindplaatsen. Vogelbescherming en daadwerkelijk gelezen ANWB-soortpassages blijven eerste herkenningsreferenties, Sovon voor Nederlandse status en verspreiding, eBird als aanvullende actuele internationale waarnemings-/seizoensbron, en Macaulay voor te toetsen geluiden. Zonder afzonderlijk recht **geen** Macaulay/eBird-gegevensbestanden of beschermde bronmedia commercieel herpubliceren.

**Pilot:** maximaal drie soorten Merel, Tjiftjaf en Fitis; geregistreerde zang en roep met juiste bron en rechten controleren, Chrome offline afspelen testen, vervolgens modellicentie en herkenningsprestatie gescheiden op echte telefoon testen. Een bestaand geluidsfragment is niet hetzelfde als een automatisch herkennend model. Onzekere soort of vergunning blijft expliciet open; nooit vervangen door een gok.

## F3-herijking van de eerste 140 — eigenaarbesluit 15 november 2026

### Uitvoeringsprecisering · UI/UX eerst, praktijkproef later (eigenaar 15 november 2026)

**Nieuwe actuele werkvolgorde:** behandel in kleine batches van maximaal **3 vogelsoorten** eerst de **feitelijke gidsinhoud, beelden, kloppende kleed-/vliegrollen, geluiden waar een juiste gelicentieerde opname is, vergelijkingen en mobiele UI/UX**. Controleer originele herkomst en noodzakelijke maker-/licentierechten vóór publieke media. Een ontbrekende passende media-opname krijgt een afzonderlijk open punt en **blokkeert niet** het beoordelen van de volgende soorten binnen de 140. Goede eerdere foto's en gegevens hergebruiken; geen herhaling vanaf nul zonder specifieke reden.

De **praktische, brede functionele tests** (echte Android/iOS, microfoon/Merlin/BirdNET, grote offline/ZIP-restore, update/rollback en eindrelease) vinden **later als geïntegreerde ronde** plaats, nadat inhoud en UI/UX van deze 140 zijn uitgewerkt. Kleine lokale/CI-checks blijven nodig na codewijzigingen om regressie of dataverlies vroeg te ontdekken. De bedoeling is centrale fixes eenmaal te maken en op alle soorten toe te passen; een definitieve garantie dat alle latere bugs in één ronde herstelbaar zijn kan niet worden gegeven. **CONTENT REVIEWED / OPEN** ≠ **CONTENT COMPLETE** ≠ **APP-RELEASE PASS**. Ontbrekende rechten of daadwerkelijke foutieve soort kunnen niet met een uitgestelde test worden weggestreept.

**UI-bronregel:** gewone vogel-, foto- en geluidskaarten tonen geen lange bronlijst, MP3-bestandsnamen of herhaalde makersnamen. **ⓘ** is het vaste, toetsenbordtoegankelijke informatiepunt waar **maker, individuele bron, licentie en bewerking** te vinden zijn. Een licentie of fotograaf die uitdrukkelijk een credit permanent zichtbaar verlangt vormt de noodzakelijke uitzondering. De volledige bewijsregistratie blijft ongewijzigd volgens kwaliteitsnorm §2.2. De aparte UX-bron-ⓘ-PR #250 heeft twee gerichte CI-PASS-controles, maar mag pas als onderdeel van de F3-app geclaimd worden op één later geïntegreerde geteste SHA.

**R02 gestart:** na Houtduif/Holenduif/Turkse Tortel nu **Buizerd, Wespendief en Ruigpootbuizerd**; 6 + 4 + 4 daadwerkelijk bestaande foto's visueel nagekeken. Nieuwe Buizerd-hoofdfoto gebruikt een al geregistreerde natuurlijke boomtakfoto met CC BY 4.0 en maakt niets aan foto's kwijt. De lopende aparte F3-teller en foto-/audio-status staan in [F3-R02 drie roofvogels](docs/fotokwaliteit/F3_R02_DRIE_ROOFVOGELS_2026-11-15_DRAFT.md).

**F3-R03 inhoudelijk beoordeeld:** Sperwer, Havik en Torenvalk. 17 bestaande foto’s visueel nagekeken en zeven bestaande opnamen vergeleken met de oorspronkelijke geluidsbestanden. De mobiele fotoparen zijn gecontroleerd. De [F3-R03-bevindingen](docs/fotokwaliteit/F3_R03_SPERWER_HAVIK_TORENVALK_2026-11-15_DRAFT.md) vermelden de ontbrekende foto’s en broncontroles. Stand: 9/140 inhoudelijk beoordeeld, 131 te starten, 0 volledig afgetekend. Geïntegreerde basis: PR #252.

**F3-R04 inhoudelijk beoordeeld:** Slechtvalk, Grote Bonte Specht en Kleine Bonte Specht. Een brongecontroleerde foto van de jonge Slechtvalk in vrije vlucht is toegevoegd. De geluidsuitleg onderscheidt roep en roffel. Nederlandse status en trends zijn bijgewerkt tegen Sovon. [F3-R04-bevindingen](docs/fotokwaliteit/F3_R04_SLECHTVALK_EN_BONTE_SPECHTEN_2026-11-15_DRAFT.md). Stand: 12/140 inhoudelijk beoordeeld, 128 te starten, 0 volledig afgetekend.

**F3-R05 inhoudelijk beoordeeld:** Zwarte Specht, Groene Specht en Middelste Bonte Specht. Scherpere versie van de vrouwtjesfoto van Zwarte Specht, aparte lachende roep bij Groene Specht en brononderbouwde Nederlandse status voor alle drie. [F3-R05-bevindingen](docs/fotokwaliteit/F3_R05_DRIE_SPECHTEN_2026-11-15_DRAFT.md). Stand: 15/140 inhoudelijk beoordeeld, 125 te starten, 0 volledig afgetekend.

**F3-R06 inhoudelijk beoordeeld:** Ekster, Zwarte Kraai en Kauw. Alle drie hebben een brongecontroleerde juvenielenfoto en een eerste eigen roepopname. Kauw heeft een afzonderlijke vrije-vluchtfoto en een rust- en vluchtvergelijking met Zwarte Kraai. [F3-R06-bevindingen](docs/fotokwaliteit/F3_R06_EKSTER_KRAAI_KAUW_2026-11-15_DRAFT.md). Stand: 18/140 inhoudelijk beoordeeld, 122 te starten, 0 volledig afgetekend.

**F3-R07 inhoudelijk beoordeeld:** Gaai, Koolmees en Pimpelmees. Nieuwe juvenielenfoto voor de Gaai, vier extra zang- en roepopnamen, een apart juvenielentabblad voor de twee mezen en bijgewerkte Sovon-status. [F3-R07-bevindingen](docs/fotokwaliteit/F3_R07_GAAI_EN_MEZEN_2026-11-15_DRAFT.md). Stand: 21/140 inhoudelijk beoordeeld, 119 te starten, 0 volledig afgetekend.

**F3-R08 — individuele inhoudsinspectie (16 november 2026):** Matkop (`sp031`), Glanskop (`sp032`) en Kuifmees (`sp033`). Alle tien *huidige lokale WebP-rollen* afzonderlijk visueel bekeken, de bestaande gidsinformatie tegenover Vogelbescherming gelezen; géén nieuw fotobestand of geluidsfragment geplaatst. De Matkop/Glanskop-verwarring vraagt betere kop-/snavelfoto's en afzonderlijke contactroepen; de Kuifmees verdient een echte roep en onafhankelijke leeftijd-/flightbevestiging. Originele fotograafbestanden, individual mediarechten, audiowaveforms, ANWB-passage, browser- en fysieke toets blijven open. [F3-R08-dossier](docs/fotokwaliteit/F3_R08_MATKOP_GLANSKOP_KUIFMEES_2026-11-16_DRAFT.md). Stand: **24/140 inhoudelijk bekeken, 116 niet gestart, 0 volledige F3-PASS**.

**Nieuwe eigenaarregel — soortdubbelgangers (16 november 2026).** Bij soorten die sterk op elkaar lijken zijn **duidelijke echte foto's én brongedragen onderscheidende tekst** vereist, met aandacht voor vrouwtjes, juvenielen, seizoen en ondersoorten. Complete fotoparen onder 'Lijkt op' blijven tweezijdig en rolzuiver; bij ontbrekende foto blijft de waarschuwing in de herkenningstekst zichtbaar maar het onvolledige fotopaneel verborgen. Eén register houdt per paar bewijzen en open punten bij. **Enige normhouder**: [Birdspot-kwaliteitsnorm v1.7 §3.4](docs/BIRDSPOT_KWALITEITSNORM.md); [toepassings- en dubbelgangersregister](docs/fotokwaliteit/SOORTVERWARRING_REGISTER_V0.1_DRAFT.json). Dit geldt vanaf nu voor elke F3-batch, niet slechts deze drie vogels.

**F3-R09 — individuele inhoudsinspectie (16 november 2026):** Staartmees (`sp034`), Vink (`sp035`) en Groenling (`sp036`). Elf bestaande lokale foto's daadwerkelijk geopend. Vink–Huismus-vrouwtjesvergelijking verduidelijkt, volwassen mannetjes Groenling–Sijs als extra rustfotopaar toegevoegd, en Vink–Keep/Staartmees-witkopvariant met expliciete onzekerheid beschreven. **Geen fotopaar gefingeerd voor Keep (`sp181`) en geen nieuwe media geïmporteerd.** Groenling mist nog een gelicenseerde eigen zang/roep. Originele externe fotobytes, audio, onafhankelijke rechten/ANWB en fysieke pilottest blijven open. [F3-R09-bron- en fotodossier](docs/fotokwaliteit/F3_R09_STAARTMEES_VINK_GROENLING_2026-11-16_DRAFT.md). Stand: **27/140 inhoudelijk bekeken, 113 niet gestart, 0 volledige F3-PASS**. Technische wijzigingen uitsluitend op de nieuwe reviewbranch; live/public review `main` en `preview/birdspot-review` zijn niet bijgesteld.

**F3-R10 — individuele inhoudsinspectie (16 november 2026):** Putter (`sp037`), Sijs (`sp038`) en Kneu (`sp039`). Elf bestaande lokale foto's geopend; nieuw brongedragen kennisprofiel voor de Kneu met dubbelgangers Frater, barmsijzen en Roodmus; Sijs-waarschuwing aangevuld met Europese kanarie; statusafwijking Kneu ('Standvogel' in de canonieke vogellijst tegenover overwintering in Zuidwest-Europa volgens Vogelbescherming) als open punt geregistreerd. Fotoparen alleen waar beide foto's bestaan (Putter–Sijs, Kneu–Roodmus); Frater, barmsijs en Europese kanarie alleen als tekst. Geen nieuwe foto's of geluid: media-import was in deze sessie geblokkeerd. Open: foto's vrouwtje/juveniel Kneu, zang/roep voor alle drie, hercontrole vluchtfoto's. [F3-R10-bevindingen](docs/fotokwaliteit/F3_R10_PUTTER_SIJS_KNEU_2026-11-16_DRAFT.md). Stand: **30/140 inhoudelijk bekeken, 110 te starten, 0 volledig afgetekend.**

**F3-R10b-media (16 november 2026):** media-intake aangescherpt (auteur tegen Commons-metadata, padbewaking, nooit overschrijven, audio pas na menselijke luistercontrole; negatieve tests). Putter kreeg een extra vrije-vluchtfoto (Holger Uwe Schmitt, CC BY-SA 4.0), **voorwaardelijk** wegens sterke kleurbewerking; de bestaande vluchtfoto blijft. De Sijs-vluchtfoto bleek een landing en staat nu onder Verenkleed; vluchtparen met de Sijs worden niet meer als fotopaar getoond. Audiokandidaten staan ongehoord en ongepubliceerd in `docs/media-intake/`. [F3-R10b-bevindingen](docs/fotokwaliteit/F3_R10b_MEDIA_2026-11-16_DRAFT.md).

**F3-R11 (16 november 2026):** Goudvink (`sp040`), Appelvink (`sp041`) en Roodmus (`sp042`). Negen bestaande lokale foto's geopend; rollen kloppen, Goudvink-vluchtfoto is echte vrije vlucht, Appelvink-vluchtfoto blijft voorwaardelijk (klein). Nieuw brongedragen kennisprofiel voor de Roodmus; fotoparen Goudvink–Vink, Appelvink–Vink en Kneu–Roodmus, Grauwe Gors alleen als tekst. Open: Roodmus vrouwtje/juveniel/vlucht, zang/roep voor alle drie. [F3-R11-bevindingen](docs/fotokwaliteit/F3_R11_GOUDVINK_APPELVINK_ROODMUS_2026-11-16_DRAFT.md). Stand: **33/140 inhoudelijk bekeken, 107 te starten, 0 volledig afgetekend.**

**F3-R12 (16 november 2026):** Huismus, Ringmus, Merel. Alle 14 getoonde foto's tegen het bronbeeld gecontroleerd (nieuwe origcheck-route). Ringmus-vluchtfoto bleek een luchtgevecht → uit de vluchtrol, echte vrije-vluchtfoto toegevoegd. Audio volgens het nieuwe audiocheck-protocol: Merel-zang bevestigd, Huismus-roep toegevoegd (niet door mens beluisterd), overige niet gepubliceerd. [F3-R12-bevindingen](docs/fotokwaliteit/F3_R12_HUISMUS_RINGMUS_MEREL_2026-11-16_DRAFT.md) · [audiocheck-protocol](docs/media-intake/AUDIOCHECK_PROTOCOL.md). Stand: **36/140 inhoudelijk bekeken, 104 te starten, 0 volledig afgetekend.**

**F3-R12b (16 november 2026):** audiocontrole herzien na onafhankelijke review. De spectrale maat bleek de soorten niet betrouwbaar te onderscheiden. Alle opnamen staan op "alleen bronlabel" en de soortkaart toont dat zichtbaar. **F3-R13:** Zanglijster, Kramsvogel en Koperwiek; alle 9 foto's tegen het bronbeeld gecontroleerd, 2 auteursnotaties gecorrigeerd, vrije-vluchtfoto Koperwiek niet gevonden (open). [F3-R13-bevindingen](docs/fotokwaliteit/F3_R13_ZANGLIJSTER_KRAMSVOGEL_KOPERWIEK_2026-11-16_DRAFT.md). Stand: **39/140 inhoudelijk bekeken, 101 te starten, 0 volledig afgetekend.**

**F3-R13b/R14 (16 november 2026):** audioprotocol v0.2 (automatische check nooit VERIFIED) en padcontrole van de media-import op directorygrenzen. Grote Lijster, Roodborst en Zwarte Roodstaart: alle 8 foto's tegen het bronbeeld gecontroleerd, 3 auteursnotaties gecorrigeerd; vrije-vluchtfoto's gezocht maar niet gevonden (open). [F3-R14-bevindingen](docs/fotokwaliteit/F3_R14_GROTELIJSTER_ROODBORST_ZWARTEROODSTAART_2026-11-16_DRAFT.md). Stand: **42/140 inhoudelijk bekeken, 98 te starten, 0 volledig afgetekend.**

**F3-R15 (16 november 2026):** Roodborsttapuit, Heggenmus, Winterkoning. Alle 7 foto's tegen het bronbeeld gecontroleerd; juvenielenfoto Heggenmus toegevoegd; Heggenmus-lengte gecorrigeerd naar ca. 13–15 cm (twee uitgevers); vergelijking Heggenmus–Ringmus toegevoegd; drie bronverschillen (status/trend) vastgelegd; eBird BLOCKED (botcontrole). [F3-R15-bevindingen](docs/fotokwaliteit/F3_R15_ROODBORSTTAPUIT_HEGGENMUS_WINTERKONING_2026-11-16_DRAFT.md). Stand: **45/140 inhoudelijk bekeken, 95 te starten, 0 volledig afgetekend.**

**F3-R16 (16 november 2026):** Tjiftjaf, Fitis, Fluiter. 5 foto's tegen het bronbeeld en 4 opnamen op rechten gecontroleerd (geluid blijft alleen bronlabel); nieuw kennisprofiel Fluiter met drie open bronverschillen; geen vlucht- of juvenielenfoto die aan de norm voldoet. [F3-R16-bevindingen](docs/fotokwaliteit/F3_R16_TJIFTJAF_FITIS_FLUITER_2026-11-16_DRAFT.md). Stand: **48/140 inhoudelijk bekeken, 92 te starten, 0 volledig afgetekend.**

**F3-R17 (17 november 2026):** Zwartkop, Tuinfluiter, Grasmus volgens de fotoprioriteit voor kleine zangvogels. 8 foto's tegen het bronbeeld; nieuw kennisprofiel Tuinfluiter met neutrale volwassen foto; twee juvenielen voor onafhankelijke beoordeling. [F3-R17-bevindingen](docs/fotokwaliteit/F3_R17_ZWARTKOP_TUINFLUITER_GRASMUS_2026-11-17_DRAFT.md). Stand: **51/140 inhoudelijk bekeken, 89 te starten, 0 volledig afgetekend.**

**F3-R18 (17 november 2026):** Braamsluiper, Goudhaantje, Vuurgoudhaan. 8 foto's tegen het bronbeeld; nieuw kennisprofiel Braamsluiper; Goudhaantje-label "Vrouwtje" en Vuurgoudhaan-juveniel voor onafhankelijke beoordeling; getoetste uitzonderingsregel voor ontbrekende optionele foto's. [F3-R18-bevindingen](docs/fotokwaliteit/F3_R18_BRAAMSLUIPER_GOUDHAANTJE_VUURGOUDHAAN_2026-11-17_DRAFT.md). Stand: **54/140 inhoudelijk bekeken, 86 te starten, 0 volledig afgetekend.**

**F3-R19 (17 november 2026):** Boomklever, Boomkruiper, Taigaboomkruiper. 8 foto's tegen het bronbeeld; Boomkruiper-juveniel niet vrijgegeven (soort niet bewijsbaar); nieuwe dubbelgangers Boomkruiper–Taigaboomkruiper en Boomklever–Boomkruiper. Eerder: QA-fix F3-R18 (Vuurgoudhaan-juveniel en juvenielenpaar verborgen, Goudhaantje neutraal gelabeld). [F3-R19-bevindingen](docs/fotokwaliteit/F3_R19_BOOMKLEVER_BOOMKRUIPER_TAIGABOOMKRUIPER_2026-11-17_DRAFT.md). Stand: **57/140 inhoudelijk bekeken, 83 te starten, 0 volledig afgetekend.**

**F3-R20 (17 november 2026):** Witte Kwikstaart, Gele Kwikstaart, Veldleeuwerik. 8 foto's tegen het bronbeeld; Gele Kwikstaart-juveniel niet vrijgegeven; dubbelgangers Witte–Gele Kwikstaart en Veldleeuwerik–Graspieper. Media-audit: Commons-auteurs alleen bij herleidbare vormen gelijk (Flickr-/accountachtervoegsel, recordist + copyright holder). [F3-R20-bevindingen](docs/fotokwaliteit/F3_R20_WITTE_GELE_KWIKSTAART_VELDLEEUWERIK_2026-11-17_DRAFT.md). Stand: **60/140 inhoudelijk bekeken, 80 te starten, 0 volledig afgetekend.**
 Deze documentatie-only inhoudsronde is **geen extra appdeployment**; de werkende 1.27.21-hotspotpreview hoort bij PR #261 op de oudere app-SHA.


De eigenaar wil **opnieuw controleren vanaf de eerste van de bestaande 140 vogelsoorten** totdat de kaarten daadwerkelijk voldoen aan **alle laatst bevestigde afspraken**. **Geen nieuwe foto-/geluidsuitbreidingen voor soorten buiten deze 140**, inclusief bestaande soorten 141–597, vóórdat de eerste groep volledig volgens het bijgewerkte bewijscontract is afgetekend. Dit verbiedt geen correctie van een kritieke bug elders, maar stelt de inhoudelijke groeivolgorde vast.

**Herijking ≠ eerdere successen weggooien.** Behoud de bestaande F1/F2-bron- en auditregistraties, originele media, credits en historie. De oude F2-teller **84/140 opgepakt**, eerdere 101 `audited:true` en 15 oude `VERIFIED` zijn historische bewijsstanden, **geen nieuwe F3-FULL PASS**. Begin de nieuwe afzonderlijke F3-gate bij **0/140 volledig opnieuw afgetekend**, en doorloop de soorten vanaf `sp002` in kleine, onafhankelijke batches van maximaal drie; recheck eerder bewezen onderdelen alleen waar de bron/regel, vergelijkingsfoto, rechten of gebruikersweergave dat vereist.

**Alle relevante controles per soort:** herkomst/licentie/daadwerkelijke soort en rol van originele foto's, hoofdfoto/kleden/vlucht, correcte man/vrouw/juveniel-evidentie, complete twee-fotopaar-vergelijkingen, compacte foto's naast elkaar, rustig zang-/roepblok (met verplichte credits bereikbaar), audio herkomst/soort/rol/recht en offline speler, Vogelbescherming en werkelijk gelezen ANWB-passage, biometrie, Sovon en eBird met waarnemingsbias, persoonlijke vervangfoto/feedback, echte mobiele schermroute, bronnenbehoud en onafhankelijke hercontrole. Geen verkeerd zang-/roepfragment, veronderstelde toestemming of denkbeeldig geslachts-/leeftijdsetiket om een kaart compleet te verklaren; biologische niet-toepasselijkheid kan alleen met onderbouwd en controleerbaar uitzonderingsbesluit.

**Status en vindplaats:** [F3-140 nieuwe checklist](docs/fotokwaliteit/F3_140_HERCONTROLE_V0.1_DRAFT.json), [eerste batch sp002/003/004](docs/fotokwaliteit/F3_R01_DUIVEN_HERCONTROLE_2026-11-15_DRAFT.md) en bestaand [geluids-/eBird-protocol](docs/audio/BIRDSPOT_EBIRD_SOVON_AUDIO_BRONPROTOCOL_V0.1_DRAFT.md). **F3-R01 (Houtduif, Holenduif, Turkse Tortel) is IN REVIEW / BLOCKED** omdat geluidsopnamen ontbreken en bron-/UX-/toestelbewijzen openstaan. PR #241 (foto's naast elkaar, één rustige audio-creditsuitklap) en PR #244 (Home-afstanden) zijn niet onderdeel van de geïntegreerde kandidaat-PR #242; voeg niet stilzwijgend losse CI-scores samen tot één app-PASS. Dat is een integratie-/preview- en releasegate.

**Releasegrens:** document- en F3-register-PASS of een groene CI betekent nog niet dat de actuele kandidaten publiek live zijn. Openbare review 1.27.6 blijft een andere SHA; werkelijke Android/PWA, offline/dataherstel, publicatierechten, beveiligde feedback/backend en gebruikersreview vallen onder de bestaande releasegates. `main`, preview en gebruikersdata worden niet zonder afzonderlijke gecontroleerde release gemuteerd.

## Afwijkingen van het Handbook

Geen bekende afwijkingen op dit moment.

## Openstaand

- Deze README is retroactief toegevoegd (de Kickoff Gate liep achter de
  featurewerk aan); een cross-document sync-controle tussen deze README, de
  Index en de werkelijke repo-status (Handbook §4.11) is nog niet apart
  uitgevoerd.
- Supportmatrix (browsers/toestellen, Handbook §4.5) nog niet vastgelegd.
- Definitieve productiehosting en de fysieke toesteltest staan open.

## Eigen gidsfoto’s en fotovoorstellen

Een vogelaar kan op de soortkaart via **Eigen foto** een zelfgemaakt beeld naast de hoofdfoto toevoegen en kiezen welk beeld in Soorten eerst verschijnt. **Verwijder mijn foto** verwijdert dat eigen beeld. Bij kleed- en vluchtrollen werkt het eigen beeld per slot en brengt **Herstel standaardfoto** het gidsbeeld terug. De gidsfoto’s en verplichte credits blijven beschikbaar. De app bewaart de verkleinde JPEG zonder originele bestandsnaam of camerametadata in de bestaande IndexedDB-mediaopslag. Een ZIP-back-up herstelt de foto en fotovoorkeur naar een leeg profiel. Persoonlijke gidsfoto’s zijn geen waarnemingen, worden niet gedeeld met andere gebruikers en verschijnen niet als bronfoto in vergelijkingen.

Via **Foto voorstellen aan de beheerder** kiest de maker bewust voor insturen. Het voorstel bevat de soort, het beelddoel, de opgeschoonde foto en een optionele toelichting. Er is geen automatische overdracht van accountgegevens, waarnemingen, GPS of contactinfo. Een voorstel wordt pas bevestigd na een succesvolle opslagreactie. Bij een onzekere ontvangst kan de gebruiker opnieuw proberen met dezelfde melding-ID of het fotovoorstel als bestand downloaden. Insturen geeft toestemming voor beoordeling. Publicatie blijft een afzonderlijke beslissing over determinatie en rechten.

De afzonderlijke, mobiel bruikbare beoordelingsweergave staat op `feedback-inbox.html`. Voor de afgeschermde preview gebruikt `/api/photo-feedback` een private Vercel Blob-store in Parijs. De API is uitsluitend ingeschakeld in de previewomgeving. Lijst en foto’s vereisen de versleuteld geconfigureerde `BIRDSPOT_FEEDBACK_OWNER_KEY`; leestoegang en cachegedrag worden apart getest. De sleutel is uitsluitend beschikbaar in de instellingen van het beschermde previewproject. De beheerder kan ook een gedownload voorstel openen zonder server. Een voorstel wijzigt nooit automatisch de centrale gids. De volledige eigenaarapp en publieke ontvangst blijven aan de bestaande releasegates onderworpen.

**Kosten en herstel.** De preview controleert een grens van 40 voorstellen en een invoergrens van 2,1 MB per bericht. De werkelijke verbruiksstand blijft afzonderlijk te meten. De privéopslag draait in het bestaande previewproject. Bij ontoereikend tegoed kan de gebruiker een voorstel downloaden en de beheerder het bestand openen. Herstel van de appcode via de basis-PR. Voor lokale beelden bieden de slotreset en ZIP-back-up de herstelroute.

## Mobiele review van hoofdfoto, contrast en iconen

De startfoto vult de kaart tot onder **Bekijk soortkaart** en **Veldkenmerken**. Naam, groep en wetenschappelijke naam staan rechtstreeks op het beeld. Een donkere letterrand houdt de tekst leesbaar. De knoppen laten het beeld doorschijnen. Op een klein scherm snijdt de Home-uitsnede de foto bij. **Vergroot foto** toont het volledige beeld met de bijbehorende maker en licentie.

De gedeelde soortkaart gebruikt een compacte kop met de vogelfamilie, Nederlandse naam en een regel voor de wetenschappelijke en Engelse naam. **Media Studio** staat naast **Eigen vogelfoto’s**. Als een waarnemingsfoto de lege hoofdfoto invult, blijft de knop voor een persoonlijke gidsfoto bereikbaar.

De tip bij een vergelijking en het label **Helpt** gebruiken dezelfde bosgroene leesstijl. **Let op** is een inhoudelijke determinatiewaarschuwing en krijgt een warm amberkleurig kader. Kleurparen voor tekst en achtergrond zijn als tokens vastgelegd voor licht, donker en systeemthema. De regressietest opent precies Wielewaal, Holenduif en Steppekiekendief en controleert de foto tot onder de actie, het contrast en de habitatpictogrammen op mobiel.

De pictogramcontrole omvat hoofdnavigatie, Home, soortdetail en leefgebied, waarnemingsformulier en -lijst, kaart, profiel, dagboek, inzichten, media, film en feedback. Boerenland, Heide, Polder, Kust, Wad en Moeras krijgen afzonderlijke pictogrammen. Waarnemingen krijgen een klembord, locaties een kaartpin, film een filmstrook en het dagboek een open boek. In formulier, lijst en kaart verwijzen oog, oor, gecombineerd pictogram en geluidsgolf naar dezelfde zicht- en geluidsbetekenissen. De woorden bij de pictogrammen blijven zichtbaar. Herstelpunt en testbewijs staan in de bijbehorende concept-PR.

### Vervolg voor soorten zonder gidsfoto

Beoordeel per soort de eerste gidsfoto en de volledige mobiele ervaring in dezelfde review. Controleer soort, kleed, houding, maker, licentie, zichtbare credits en beeldkwaliteit. Open vervolgens de soortkaart in licht en donker thema, toets contrast, leefgebiediconen en eventuele complete fotovergelijkingen. Zorg dat de gebruiker open fotosecties kan vullen, een gidsfoto voor zichzelf kan vervangen, de standaardfoto kan herstellen en de ZIP naar een tweede profiel kan terugzetten. Test de vrijwillige foto-inzending afzonderlijk van lokaal opslaan, inclusief foutmelding en ontvangst in de afgeschermde inbox. Bewijs ieder deel op de gebruikte commit en lever de mobiele preview bij dezelfde batch.
