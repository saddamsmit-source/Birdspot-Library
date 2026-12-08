// Body length uses the documented bill-to-tail measurement in the guide.
// Leg classes describe the visible leg in the field. The source photos support
// a relative estimate. An isolated tarsus measurement would describe a different trait.
// Each color set describes one applicable plumage.
// Habitat and behavior entries are documented ways to encounter a bird.
// An omitted entry is unknown. Tail shape can vary with posture.
const vogelgids = name => 'https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/' + name;

export const IDENTIFICATION_TRAITS = {
  sp004: {
    sources: [vogelgids('turkse-tortel'), 'https://www.allaboutbirds.org/guide/Eurasian_collared-dove/id'],
    tailLength: 'long', tailShape: ['straight', 'rounded'],
    habitat: ['towns', 'parksGardens'],
  },
  sp005: {
    sources: [vogelgids('buizerd'), 'https://birds-europe.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/nsr_taxon.php?id=130491'],
    tailLength: 'short', tailShape: ['rounded'],
    habitat: ['woods', 'farmland', 'heathDunes'],
    behavior: ['soars'],
  },
  sp008: {
    sources: [vogelgids('torenvalk')],
    tailLength: 'long', habitat: ['farmland'], behavior: ['hovers'],
  },
  sp016: {
    sources: [vogelgids('grote-bonte-specht')],
    habitat: ['woods', 'parksGardens'], behavior: ['climbsTrunk'],
  },
  sp021: {
    sources: [vogelgids('ekster')],
    bill: 'other', tailLength: 'long', habitat: ['parksGardens', 'towns', 'farmland'],
    plumages: [{ label: 'Volwassen', colors: ['black', 'white'] }],
  },
  sp029: {
    sources: [vogelgids('koolmees')],
    habitat: ['woods', 'parksGardens'],
    plumages: [{ label: 'Volwassen', colors: ['black', 'white', 'yellow', 'green', 'gray'] }],
  },
  sp030: {
    sources: [vogelgids('pimpelmees')],
    habitat: ['woods', 'parksGardens', 'towns'],
    plumages: [{ label: 'Volwassen', colors: ['blue', 'yellow', 'black'] }],
  },
  sp043: {
    sources: [vogelgids('huismus')],
    visibleLegClasses: ['short', 'medium'], bill: 'conical',
    habitat: ['parksGardens', 'towns', 'farmland'],
    plumages: [
      { label: 'Volwassen mannetje', colors: ['gray', 'brown', 'black', 'white'] },
      { label: 'Volwassen vrouwtje', colors: ['brown', 'beige'] },
    ],
  },
  sp045: {
    sources: [
      vogelgids('merel'),
      'https://www.nzbirdsonline.org.nz/species/eurasian-blackbird',
      'https://datastore.landcareresearch.co.nz/dataset/3dc191d4-e902-486d-8b6c-6daf2cd7d543/resource/8c7dab45-00e2-4959-aea7-1b8739c5ae44/download/cusersmacleodcgoogle-drivenzgbs_sharedgraphicsgbs-contact-sheetsnzgbs_contact_sheet_1.3.pdf#page=3',
    ],
    tailLength: 'medium', habitat: ['woods', 'parksGardens', 'towns'], behavior: ['groundFeeds'],
    plumages: [
      { label: 'Volwassen mannetje', colors: ['black'] },
      { label: 'Volwassen vrouwtje', colors: ['brown'] },
      { label: 'Juveniel', colors: ['brown'] },
    ],
  },
  sp055: {
    sources: [vogelgids('winterkoning')],
    bill: 'fine', tailLength: 'short', habitat: ['woods', 'heathDunes'], behavior: ['groundFeeds'],
    plumages: [{ label: 'Gebruikelijk kleed', colors: ['brown'] }],
  },
  sp065: {
    sources: [vogelgids('boomklever'), 'https://www.wildlifetrusts.org/wildlife-explorer/birds/thrushes-chats-flycatchers-starling-dipper-and-wren/nuthatch'],
    tailLength: 'short', habitat: ['woods', 'parksGardens'], behavior: ['climbsTrunk'],
  },
  sp075: {
    sources: [vogelgids('ijsvogel'), 'https://birds-europe.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/taxon.php?id=130758'],
    bill: 'long', tailLength: 'short', habitat: ['freshwater'], behavior: ['dives'],
    plumages: [{ label: 'Volwassen', colors: ['blue', 'orange'] }],
  },
  sp081: {
    sources: [vogelgids('blauwe-reiger')],
    visibleLegClasses: ['long', 'veryLong'], bill: 'long', behavior: ['wades'],
    habitat: ['freshwater', 'farmland'],
    plumages: [{ label: 'Volwassen', colors: ['gray', 'black'] }],
  },
  sp082: {
    sources: [vogelgids('kleine-zilverreiger')],
    visibleLegClasses: ['medium', 'long', 'veryLong'], bill: 'long', behavior: ['wades'],
    habitat: ['freshwater', 'reedMarsh', 'coast'],
    plumages: [{ label: 'Volwassen', colors: ['white'] }],
  },
  sp089: {
    sources: [vogelgids('wilde-eend')],
    habitat: ['freshwater'], behavior: ['swims'],
    plumages: [
      { label: 'Mannetje in prachtkleed', colors: ['green', 'white', 'brown', 'black', 'blue', 'gray'] },
      { label: 'Volwassen vrouwtje', colors: ['brown', 'blue', 'white'] },
    ],
  },
  sp098: {
    sources: [vogelgids('scholekster')],
    bill: 'long', habitat: ['coast', 'farmland'],
    plumages: [{ label: 'Volwassen', colors: ['black', 'white'] }],
  },
  sp109: {
    sources: [vogelgids('kleine-karekiet')],
    habitat: ['reedMarsh'],
  },
  sp114: {
    sources: [vogelgids('boerenzwaluw')],
    tailLength: 'long', tailShape: ['forked'], habitat: ['farmland'], behavior: ['aerialInsects'],
    plumages: [{ label: 'Volwassen', colors: ['blue', 'brown', 'red'] }],
  },
  sp126: {
    sources: [vogelgids('knobbelzwaan')],
    habitat: ['freshwater', 'parksGardens'], behavior: ['swims'],
    plumages: [
      { label: 'Volwassen', colors: ['white'] },
      { label: 'Juveniel · bruine vorm', colors: ['brown'] },
    ],
  },
  sp131: {
    sources: [vogelgids('pijlstaart'), 'https://www.allaboutbirds.org/guide/Northern_Pintail/id/'],
    tailShape: ['pointed'], habitat: ['freshwater', 'coast'],
  },
  sp143: {
    sources: [vogelgids('kluut')],
    visibleLegClasses: ['long', 'veryLong'], behavior: ['wades'],
    habitat: ['coast', 'farmland'],
    plumages: [{ label: 'Volwassen', colors: ['black', 'white'] }],
  },
  sp165: {
    sources: [vogelgids('visdief')],
    bill: 'long', tailShape: ['forked'], habitat: ['freshwater', 'coast', 'reedMarsh'],
    plumages: [{ label: 'Volwassen in broedkleed', colors: ['gray', 'black'] }],
  },
  sp170: {
    sources: [vogelgids('ooievaar')],
    visibleLegClasses: ['long', 'veryLong'], bill: 'long', behavior: ['soars'],
    habitat: ['farmland'],
    plumages: [{ label: 'Volwassen', colors: ['black', 'white'] }],
  },
  sp172: {
    sources: [vogelgids('lepelaar')],
    visibleLegClasses: ['long', 'veryLong'], bill: 'other', behavior: ['wades'],
    habitat: ['reedMarsh', 'coast', 'heathDunes'],
    plumages: [
      { label: 'Volwassen buiten broedkleed', colors: ['white'] },
      { label: 'Volwassen in broedkleed', colors: ['white', 'yellow'] },
    ],
  },
  sp198: {
    sources: [vogelgids('nachtzwaluw')],
    habitat: ['heathDunes', 'woods'], behavior: ['aerialInsects'],
  },
};
