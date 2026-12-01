const byKleed = (broedkleed, winter) => ({ tripo: broedkleed, rodin: broedkleed, winter });

const egrets = {
  koereiger: {
    species: 'sp245',
    // Illustratieve voorbeeldmaten, binnen het overlappende bereik van volwassen vogels.
    femaleScale: 252 / 260,
    note: 'Okerkleur hoort bij het broedkleed en komt voor bij mannetjes en vrouwtjes. De 3D-modellen tonen twee voorbeeldmaten.',
    fallback: 'De Koereiger heeft een stevige, gele snavel en een korte hals. In broedkleed kleuren kruin, borst en mantel okergeel.',
    features: {
      snavel: 'De snavel is relatief kort en breed aan de basis, meestal geel tot oranjegeel.',
      tenen: byKleed('Poten en tenen kunnen in broedkleed een lichtere tint krijgen.', 'Poten en tenen zijn buiten broedkleed doorgaans beide donker.'),
      hals: 'De korte, stevige hals komt uit een volle borst. In rust trekt de vogel zijn hals vaak in.',
      romp: 'Een compacte romp, volle borst en relatief korte poten geven de vogel een gedrongen silhouet.',
      poot: 'Bekijk het spronggewricht en de relatief korte loopbenen onder de volle romp.',
      kruin: byKleed('In broedkleed krijgt de ronde kruin okerkleurige sierveren.', 'Buiten broedkleed is de ronde kruin overwegend wit.'),
      sierveren: byKleed('De sierveren op kruin, bovenborst en mantel kunnen okergeel zijn.', 'Buiten broedkleed is de vogel overwegend wit, soms met een lichte buffzweem.'),
    },
  },
  'kleine-zilverreiger': {
    species: 'sp082',
    // Verhouding van de gemiddelde lengtes in Nota (2000), tabel 1, als modelvoorbeeld.
    femaleScale: 578.8 / 618.6,
    note: 'Mannetjes en vrouwtjes dragen hetzelfde witte kleed. De 3D-modellen tonen twee voorbeeldmaten. De maten van echte vogels overlappen.',
    fallback: 'De Kleine Zilverreiger heeft een lange, donkere snavel en gele tenen aan donkere poten. De sierveren van het broedkleed zijn wit.',
    features: {
      snavel: 'De lange donkergrauwe tot zwarte snavel is smal en loopt uit in een fijne punt.',
      tenen: 'De gele tot geelgroene tenen steken af tegen de donkere poten.',
      hals: 'De slanke hals heeft een duidelijke S-vorm boven de smalle borst.',
      romp: 'De smalle romp staat hoog op lange poten. De hals en snavel versterken het ranke silhouet.',
      poot: 'Let op het lange, donkere loopbeen en het contrast met de gele tenen.',
      kruin: byKleed('Twee lange, smalle witte sierveren steken achter de kop uit.', 'Buiten broedkleed ontbreken doorgaans de lange nekveren.'),
      sierveren: byKleed('Witte sierveren hangen over borst, mantel en schouders.', 'Buiten broedkleed zijn de witte sierveren korter en minder opvallend.'),
    },
  },
};

const variantLabels = { tripo: 'Broedkleed', rodin: 'Broedkleed alternatief', winter: 'Buiten broedkleed' };

// Ook oudere offline-installaties bewaren deze modelgegevens onder 'reigers'.
// Per soort gebruiken we alleen de eigen GLB's en de eigen herkenningstekst.
export function egretModel(models, id) {
  if (!Object.hasOwn(egrets, id)) return;
  const { species, femaleScale, note, fallback, features } = egrets[id];
  const pair = models.find(model => model.id === 'reigers');
  const bird = [pair?.a, pair?.b].find(bird => bird?.species === species);
  if (!bird) return;
  return {
    ...bird,
    id,
    mode: 'single',
    pose: pair.pose,
    sexes: [
      { key: 'male', label: 'Mannetje', scale: 1 },
      { key: 'female', label: 'Vrouwtje', scale: femaleScale },
    ],
    variants: bird.variants.map(variant => ({
      ...variant,
      label: variantLabels[variant.key] || variant.label,
      aiGenerated: variant.key === 'tripo' || variant.key === 'rodin',
    })),
    chips: pair.chips.filter(chip => chip.anchor).map(chip => ({
      ...chip,
      text: features[chip.key] ?? chip.text,
    })),
    note,
    fallback: [fallback],
    fallbackImage: `assets/models3d/${id}.jpg`,
    openPoints: pair.openPoints,
  };
}
