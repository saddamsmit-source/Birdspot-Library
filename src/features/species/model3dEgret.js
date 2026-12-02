const byKleed = (broedkleed, winter) => ({ tripo: broedkleed, winter });

const egrets = {
  koereiger: {
    species: 'sp245',
    winterAlbedo: 'assets/models3d/sp245-tripo-winter-albedo.webp',
    note: 'Wissel bij Sierveren tussen mannetje en vrouwtje om de pluimen van dichtbij te vergelijken. Mannetjes hebben gemiddeld langere broedpluimen. Bij beide is de variatie groot.',
    fallback: 'De Koereiger heeft een stevige, gele snavel en een korte hals. In broedkleed kleuren kruin, borst en mantel okergeel.',
    features: {
      snavel: 'De snavel is relatief kort en breed aan de basis, meestal geel tot oranjegeel.',
      tenen: byKleed('Poten en tenen kunnen in broedkleed een lichtere tint krijgen.', 'Poten en tenen zijn buiten broedkleed doorgaans beide donker.'),
      hals: 'De korte, stevige hals komt uit een volle borst. In rust trekt de vogel zijn hals vaak in.',
      romp: 'Een compacte romp, volle borst en relatief korte poten geven de vogel een gedrongen silhouet.',
      poot: 'Bekijk het spronggewricht en de relatief korte loopbenen onder de volle romp.',
      kruin: byKleed('In broedkleed krijgt de ronde kruin okerkleurige sierveren.', 'Buiten broedkleed is de ronde kruin overwegend wit.'),
      sierveren: byKleed('Beide geslachten krijgen okeren sierveren. De borst- en kruinveren zijn bij het vrouwtje in dit voorbeeld korter.', 'Buiten broedkleed is de vogel overwegend wit, soms met een lichte buffzweem.'),
    },
  },
  'kleine-zilverreiger': {
    species: 'sp082',
    note: 'Wissel bij Snavel of Poten en schubben tussen mannetje en vrouwtje. Het vrouwtje in dit voorbeeld heeft een fijnere snavel en kortere loopbenen. De maten overlappen in het veld.',
    fallback: 'De Kleine Zilverreiger heeft een lange, donkere snavel en gele tenen aan donkere poten. De sierveren van het broedkleed zijn wit.',
    features: {
      snavel: 'De lange, donkere snavel is bij het vrouwtje in dit voorbeeld iets korter en smaller.',
      tenen: 'De gele tot geelgroene tenen steken af tegen de donkere poten.',
      hals: 'De slanke hals heeft een duidelijke S-vorm boven de smalle borst.',
      romp: 'De smalle romp staat hoog op lange poten. De hals en snavel versterken het ranke silhouet.',
      poot: 'Het loopbeen tussen het zichtbare gewricht en de gele tenen is bij dit vrouwtje wat korter.',
      kruin: byKleed('Twee lange, smalle witte sierveren steken achter de kop uit.', 'Buiten broedkleed ontbreken doorgaans de lange nekveren.'),
      sierveren: byKleed('Witte sierveren hangen over borst, mantel en schouders.', 'Buiten broedkleed zijn de witte sierveren korter en minder opvallend.'),
    },
  },
};

// Ook oudere offline-installaties bewaren deze modelgegevens onder 'reigers'.
// Per soort gebruiken we alleen de eigen GLB's en de eigen herkenningstekst.
export function egretModel(models, id) {
  if (!Object.hasOwn(egrets, id)) return;
  const { species, winterAlbedo, note, fallback, features } = egrets[id];
  const pair = models.find(model => model.id === 'reigers');
  const bird = [pair?.a, pair?.b].find(bird => bird?.species === species);
  const source = bird?.variants.find(variant => variant.key === 'tripo');
  if (!source) return;
  return {
    ...bird,
    id,
    mode: 'single',
    pose: pair.pose,
    egretGeometry: true,
    sexes: [
      { key: 'male', label: 'Mannetje' },
      { key: 'female', label: 'Vrouwtje' },
    ],
    variants: [
      { ...source, label: 'Broedkleed', aiGenerated: true },
      { ...source, key: 'winter', label: 'Buiten broedkleed', albedo: winterAlbedo, aiGenerated: true },
    ],
    legacyFiles: bird.variants.filter(variant => variant.key !== 'tripo').map(variant => variant.file),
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
