# Aviandra 1.27.198 · Geïntegreerde eigenaarstest

[Concept-PR #505](https://github.com/saddamsmit-source/Birdspot-Library/pull/505) registreert de actieve schrijver en het bewijs op de eind-SHA.

| Referentie | Bron |
|---|---|
| PR-base | #500 · 1.27.192 · 2023bd7fe85fd3a909c70354d80992970b0747d0 |
| Start integratietak | #501 · 1.27.193 · 9804fe1347718b795820d859af3e81ea5f9296c2 |
| Werktak | codex/aviandra-integratie-20261208 |
| Vaste uitgangsversie en herstelpunt | #497 · 1.27.189 · a3b80e0f24dd4cc6971147cfe4ef83815d8176e4 · dpl_6YdYRusM5WuWqxW1bMipLvDBHcKU |
| Broncheckpoint catalogus | #502 0697698889b94c472d9a3d622a1858f6f3d2fae4 en #490 B06-R1 4c10fda1e68666378c898caebc6c49194650f112 |
| Mijn soorten en taal | #503 · 1.27.196 · 45b33fe1102c5c5d62997d1ff2b29556cceaca7b |
| Stadsduif | #504 2dcc644cf068b1fd273ca3745a01a28ab64f3040 met testrevisie 856ba4cc80dbeed1510ba035210ebd26374809c7 |
| Versie | APP_VERSION in sw.js · birdspot-app-v1.27.198 |

De [fotorelease](../1.27.193/KANDIDAAT_1.27.193.md) en het [catalogusdossier](../1.27.193/catalogus/KANDIDAAT_1.27.193.md) bewaren elk hun bewijs op de eigen bronversie. De [B06-R1-bron](../../catalogus/CATALOGUS_B06_SP012_2026-12-08_DRAFT.md) legt de geaccepteerde Kerkuiltekst en tekstvergelijking vast. De Bosuil valt buiten dit pakket.

| Pakket | Toets |
|---|---|
| Mijn soorten | Ongebroken knoptekst op 390 px, drie ingangen naar dezelfde groep, 150 schaarse bezoekers, 91 extreem zeldzame soorten, twee historische vermeldingen en Ringsnaveleend met zoek- en focusherstel. |
| Vogel vinden | Vijf stappen, overslaan, terug, chips verwijderen, keuzes wissen en herstel na soortkaart. Controleer 35 illustraties, tien kleurstalen en maximaal vier unieke resultaten. |
| Galerij | Merel zes foto’s. Controleer gekozen foto, zoom, draaiing en focus. Twee onafhankelijke fotovakken in Deze soort. Gedeelde wissel Koolmees–Huismus en ontbrekende fotodekking Merel–Beflijster. |
| Stadsduif | Zes originele illustraties, AI · Artlist, referentie en rechten. Controleer volgorde, volledige online afbeelding en offline voorvertoning. De gecontroleerde fotopaarkeuzes sluiten AI-illustraties uit. |
| Catalogus en taal | 597 soorten, goedgekeurde B01–B06-R1, generatoren en drie tabbladen. Beide richtingen voor Wouwen en uilen. Controleer Engelse en Duitse velden van Slechtvalk, Slobeend, Gele Kwikstaart en Buizerd. |
| Update en gegevens | Eén afgeschermde proeforigin, echte aanmelding, bestaande 1.27.189, upgrade en terugval, offline herstart en controle van waarnemingen, plekken, concepten, voorkeuren en media. |

De eerste integratiebuild 1.27.197 (3d28b18f611ee9fdd1e4fc262988a8ab4031fdac) slaagde voor fotovergelijking en Stadsduif. De 320-px-proef vond woordbreuk in de tekstvergelijking van de Kerkuil. De smalleschermweergave geeft het kenmerk een eigen rij boven de twee vogelkolommen. De drie woorden die op 320 px zijn gecontroleerd komen uit de goedgekeurde brontekst.

De offline herstart van de eerste integratiebuild bracht bij 320 px Duitse labels voor formaat en poten buiten hun tegel. De correctie houdt het label binnen de beschikbare breedte met de lettertypen die offline beschikbaar zijn. De browserproef controleert de grenzen van de getekende tekst naast de grenzen van de tegel.

De historische updatefout is met echte Vercel-aanmelding op de proeforigin gereproduceerd. Het aangeboden workerbestand was 1.27.191, terwijl Appstatus 1.27.189 bleef tonen en de profielknop een fout meldde. De HTTP-status van het interne workerverzoek is niet vastgesteld. De kandidaat geeft /sw.js een no-store-header, weigert een omgeleide of onvolledige offlinebasis en legt de foutinformatie scherper vast. De echte upgrade en terugval bepalen of het vaste testadres mag worden gekoppeld. Het vaste adres, publieke productie en merge naar main hebben afzonderlijke vrijgavevoorwaarden.

L-025, L-027, L-078 en L-080 blijven van toepassing. Fysieke Samsung Chrome, geïnstalleerde Samsung-PWA en TalkBack worden afzonderlijk geregistreerd.
