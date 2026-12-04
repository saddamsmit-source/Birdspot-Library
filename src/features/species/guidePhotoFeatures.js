import { GUIDE_PHOTOS } from './guidePhotos.js';

// Coordinates are fractions of the uncropped app photo. The byte hashes
// protect the calibration if a guide photo is replaced at the same path.
export const FEATURE_PHOTOS = {
  sp031: {
    image: '/assets/species/sp031.webp', view: 'Zijaanzicht', width: 1600, height: 1067,
    hash: 'f38ef00bbb2955e4265e000a37a0c9569586e7b711bd7092e64ec5a29d061272',
  },
  sp032: {
    image: '/assets/species/sp032.webp', view: 'Zijaanzicht', width: 1000, height: 667,
    hash: '9f80e1380dc95ca26527b9afa09feb5bd540a2aa3895da94a80363af5d61b262',
  },
  sp063: {
    image: '/assets/species/sp063.webp', view: 'Zijaanzicht', width: 1600, height: 1067,
    hash: '8537cc6935c9c927ee0dac7d5d7c023f77ebc12caa50bec6a9a5013d48a3ddbe',
  },
  sp064: {
    image: '/assets/species/sp064.webp', view: 'Zijaanzicht', width: 1600, height: 1067,
    hash: '109110089e938a0165b05760768253f818cee9f470f0ce29794f5f895c4b7043',
  },
};

const pairs = [
  {
    birds: ['sp031', 'sp032'],
    first: 'wang',
    tip: 'Bekijk meerdere kenmerken samen. Een duidelijke contactroep geeft extra houvast.',
    features: [
      {id:'snavelbasis', label:'Snavelbasis', text:[
        'De bovensnavelbasis is meestal geheel donker.',
        'Aan de bovensnavelbasis is vaak een licht vlekje te zien bij een scherp zijaanzicht.',
      ], points:[[.724,.348,.025],null]},
      {id:'wang', label:'Wang', text:[
        'Lichte wang onder de matzwarte kap. Op deze foto is de wang naar achteren breed zichtbaar.',
        'Lichte wang onder de donkere kap. Op deze foto grenst de wang aan de kleine donkere bef.',
      ], points:[[.637,.369,.049],[.608,.317,.047]]},
      {id:'vleugel', label:'Vleugel', text:[
        'Op de gevouwen vleugel is vaak een licht vleugelveld te zien.',
        'De gevouwen vleugel is meestal vrij egaal.',
      ], points:[[.404,.405,.071],[.404,.353,.070]]},
      {id:'kruin', label:'Kruin', text:[
        'De donkere kap ligt boven de lichte wang.',
        'De donkere kap vormt samen met de lichte wang een duidelijk contrast.',
      ], points:[[.650,.259,.050],[.610,.219,.049]]},
    ],
  },
  {
    birds: ['sp063', 'sp064'],
    first: 'wenkbrauw',
    tip: 'Bekijk de wenkbrauw en oogstreek samen. Beide soorten kunnen geel of oranje op de kruin tonen.',
    features: [
      {id:'wenkbrauw', label:'Wenkbrauw', text:[
        'Een vrij egaal licht gezicht zonder brede witte wenkbrauw.',
        'Een brede witte wenkbrauw boven de zwarte oogstreep.',
      ], points:[[.577,.295,.042],[.538,.414,.051]]},
      {id:'oogstreek', label:'Oogstreek', text:[
        'Het donkere oog ligt in een vrij egaal licht gezicht.',
        'De donkere oogstreep en lichte wenkbrauw geven meer contrast rond het oog.',
      ], points:[[.571,.331,.040],[.544,.448,.047]]},
    ],
  },
];

export function checkedPortrait(id) {
  const photo = GUIDE_PHOTOS[id];
  const evidence = FEATURE_PHOTOS[id];
  return photo && evidence && photo.image === evidence.image &&
    photo.width === evidence.width && photo.height === evidence.height &&
    photo.author && photo.license && photo.source ? {...photo,view:evidence.view} : null;
}

export function guidePhotoFeatures(leftId, rightId) {
  return pairs.find(pair => pair.birds.includes(leftId) && pair.birds.includes(rightId) &&
    pair.birds.every(id => checkedPortrait(id)));
}

export function guidePhotoPoint(pair, feature, id, photo) {
  if (!pair || !feature) return null;
  const checked = checkedPortrait(id);
  const point = feature.points[pair.birds.indexOf(id)];
  if (!point || !checked || photo?.image !== checked.image || photo.source !== checked.source) return null;
  const [x,y,radius] = point;
  return {x,y,radius,width:checked.width,height:checked.height,label:feature.label};
}
