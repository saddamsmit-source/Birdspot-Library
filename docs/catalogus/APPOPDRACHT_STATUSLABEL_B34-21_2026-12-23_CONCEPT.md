# Appopdracht (concept) · Consistente statusweergave via `statusLabel` · B34-21

| | |
|---|---|
| Status | **VASTGELEGD, NIET GESTART.** Onderzoek en eventuele bouw vragen een aparte opdracht van Kevin, op een eigen app-tak. Geen onderdeel van de cataloguscontrole of van een B-ronde |
| Aanleiding | B34-21 (Zanglijster sp046), eigenaaropdracht 23-12-2026. B34-21 blijft open tot Kevins besluit |
| Peilpunt | `1f2fbe47c62ef36415cf6bfe5ee49a8eb766136e`; codeplekken en soortenlijst op deze SHA uitgelezen |
| Buiten deze vastlegging | Code, tests, data, filtercategorieën, #511, APP_VERSION, appintegratie, uitrol |

## 1. Vraag

Kan de app overal dezelfde status tonen als een soort een `statusLabel` heeft, zonder dat filtercategorie en filteruitkomsten veranderen?

## 2. Huidige weergave

| Plek | Code | Leest | Zanglijster toont |
|---|---|---|---|
| Soortenlijst, badge | `src/features/species/view.js` r.518–520 | `statusLabel`, anders `category`; onder een nevenfilter "Ook …" | Deels trekvogel, ook doortrekker |
| Leefwijze, statustegel | `src/features/species/detailSections.js` r.686–687 | `statusLabel`, anders `category` + `statusExtra` | Deels trekvogel, ook doortrekker |
| Soortkaart, kopchip | `src/features/species/speciesDetailTemplate.js` r.17 | `category` | Standvogel |
| Waar, kaartcontext | `src/features/species/guideMonthMap.js` r.192 | `category` | Standvogel |
| Home, carrousel | `src/features/home/featuredCarousel.js` r.27–28 | `category` + `statusExtra` | Standvogel, ook doortrekker (codecontrole, niet in beeld) |
| Leefwijze, maandbalk | `src/features/species/detailSections.js` `monthBar` | `category` voor kleur én begin van het aria-label | standvogelkleur; aria-label begint met "Standvogel" |

## 3. Betrokken soorten (14 van 597)

| ID | Soort | category | statusExtra | statusAlso | statusLabel |
|---|---|---|---|---|---|
| sp030 | Pimpelmees | standvogel | wintergast | - | Standvogel, ook doortrekker en wintergast |
| sp046 | Zanglijster | standvogel | trekvogel | - | Deels trekvogel, ook doortrekker |
| sp064 | Vuurgoudhaan | standvogel | trekvogel | - | Broedvogel, doortrekker en wintergast |
| sp068 | Witte Kwikstaart | zomergast | trekvogel | - | Zomergast, ook doortrekker en schaarse wintergast |
| sp070 | Veldleeuwerik | standvogel | wintergast | trekvogel | Standvogel, ook doortrekker en wintergast |
| sp072 | Graspieper | standvogel | wintergast | trekvogel | Standvogel, ook doortrekker en wintergast |
| sp077 | Fuut | standvogel | wintergast | trekvogel | Standvogel, ook doortrekker en wintergast |
| sp078 | Meerkoet | standvogel | wintergast | trekvogel | Standvogel, ook doortrekker en wintergast |
| sp079 | Waterhoen | standvogel | wintergast | trekvogel | Standvogel, ook doortrekker en wintergast |
| sp081 | Blauwe Reiger | standvogel | wintergast | trekvogel | Standvogel, ook doortrekker en wintergast |
| sp082 | Kleine Zilverreiger | standvogel | wintergast | trekvogel | Standvogel, ook doortrekker en wintergast |
| sp083 | Grote Zilverreiger | standvogel | wintergast | trekvogel | Standvogel, ook doortrekker en wintergast |
| sp085 | Kwak | zomergast | - | wintergast | Zomergast, enkele tientallen overwinteren |
| sp086 | Grauwe Gans | standvogel | wintergast | trekvogel | Standvogel, ook doortrekker en wintergast |

Zanglijster plus 13 andere soorten. De tekst wijkt niet bij elke soort even sterk van de categorie af. Zo begint Vuurgoudhaan met "Broedvogel" terwijl de categorie standvogel is; bij de meeste andere is het label een uitbreiding van de categorienaam.

## 4. Te onderzoeken

1. Per plek uit §2: `statusLabel` tonen, een korte variant tonen, of de categorie bewust laten staan.
2. Lengte op 320 en 390 px. Het langste label ("Zomergast, ook doortrekker en schaarse wintergast") moet in kopchip, kaartcontext en carrousel passen zonder overflow of afkapping.
3. Maandbalk: of het aria-label `statusLabel` volgt, en of de kleur aan `category` gekoppeld blijft.
4. Effect op bestaande tests die de categorietekst in deze plekken vastleggen. Testwijzigingen apart voorleggen.
5. Alternatief zonder codewijziging: de categorie-opties voor Zanglijster in het B34-dossier §8.4.

## 5. Acceptatiecriteria voor een latere uitvoering

- Alle 14 soorten zijn op alle plekken uit §2 vóór en ná vergeleken, op 320 en 390 px.
- De ID-sets per filtercategorie zijn vóór en ná gelijk over alle 597 soorten.
- De 583 soorten zonder `statusLabel` tonen dezelfde tekst als vóór de wijziging.
- Zichtbare tekst en aria-label spreken elkaar niet tegen.

## 6. Besluit van Kevin nodig

Of deze opdracht start, en op welke app-basis en tak.
