const directory = '/assets/species/trials/pimpelmees/';
const commons = 'https://commons.wikimedia.org/wiki/File:';

const photos = [
  ['portret', 'Hoofdfoto', 'Blue Tit. Cyanistes caeruleus (36920966354).jpg', 'keith.gallie', 'CC BY 2.0',
    'Volwassen Pimpelmees volledig op een tak, met witte wang, blauwe vleugel, blauwgroene rug en volledige staart.', {age:'adult'}],
  ['zijaanzicht', 'Zijaanzicht', 'Eurasian Blue Tit 2025 04 07.jpg', 'Alexis Lours', 'CC BY 4.0',
    'Volwassen Pimpelmees van opzij op riet. Donkere oogstreep, blauwe kruin en gele onderzijde.', {age:'adult'}],
  ['driekwart', 'Driekwartaanzicht', 'Early bird by Henry Söderlund.jpg', 'Henry Söderlund', 'CC BY 2.0',
    'Volwassen Pimpelmees schuin van voren. Blauwe kruin, donkere keelrand, witte wang en gele borst.', {age:'adult'}],
  ['vlucht', 'In vlucht', 'Blaumeise (54941276186).jpg', 'Ralf Hüsges', 'CC BY 4.0',
    'Pimpelmees los boven een bemoste tak, met uitgespreide vleugels, geel onderlijf en zichtbare koptekening.', {flight:true}],
  ['omgeving', 'Natuurlijke scène', 'Blue Tit - Cyanistes Caeruleus on Branch (9762504462).jpg', 'Jacob Spinks', 'CC BY 2.0',
    'Pimpelmees op een schuine boomtak met bladeren op de voorgrond. Gele borst en donkere oogstreep zijn zichtbaar.'],
  ['juveniel', 'Juveniel', 'Blue Tit (Juvenile) (7570741376).jpg', 'Andy Morffew', 'CC BY 2.0',
    'Jonge Pimpelmees op een tak, met gelige wang, doffe kruin en minder scherp afgetekende koptekening.', {age:'juvenile'}],
].map(([key,label,file,author,license,alt,role]) => ({
  image: `${directory}${key}.webp`,
  thumb: `${directory}${key}-mini.webp`,
  label, file, author, license, alt,
  ...role,
  source: commons + encodeURIComponent(file.replaceAll(' ','_')),
  modifications: 'Verkleind en omgezet naar WebP zonder uitsnede',
}));

export function blueTitTrialPhotos(speciesId) {
  return speciesId === 'sp030' && new URLSearchParams(location.search).get('fotoproef') === 'pimpelmees'
    ? photos : [];
}
