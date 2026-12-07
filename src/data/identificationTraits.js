// Body length uses the documented bill-to-tail measurement in the guide.
// Leg classes describe the visible leg in the field. The source photos support
// a relative estimate. An isolated tarsus measurement would describe a different trait.
// Each color set describes one applicable plumage.
const vogelgids = name => 'https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/' + name;

export const IDENTIFICATION_TRAITS = {
  sp005: {
    sources: [vogelgids('buizerd')],
    behavior: ['soars'],
  },
  sp021: {
    sources: [vogelgids('ekster')],
    bill: 'other', tail: 'long', plumages: [{ label: 'Volwassen', colors: ['black', 'white'] }],
  },
  sp029: {
    sources: [vogelgids('koolmees')],
    plumages: [{ label: 'Volwassen', colors: ['black', 'white', 'yellow', 'green', 'gray'] }],
  },
  sp030: {
    sources: [vogelgids('pimpelmees')],
    plumages: [{ label: 'Volwassen', colors: ['blue', 'yellow', 'black'] }],
  },
  sp043: {
    sources: [vogelgids('huismus')],
    visibleLegClasses: ['short', 'medium'], bill: 'conical',
    plumages: [
      { label: 'Volwassen mannetje', colors: ['gray', 'brown', 'black', 'white'] },
      { label: 'Volwassen vrouwtje', colors: ['brown', 'beige'] },
    ],
  },
  sp045: {
    sources: [vogelgids('merel')],
    plumages: [
      { label: 'Volwassen mannetje', colors: ['black'] },
      { label: 'Volwassen vrouwtje', colors: ['brown'] },
      { label: 'Juveniel', colors: ['brown'] },
    ],
  },
  sp055: {
    sources: [vogelgids('winterkoning')],
    bill: 'fine', tail: 'short',
    plumages: [{ label: 'Gebruikelijk kleed', colors: ['brown'] }],
  },
  sp075: {
    sources: [vogelgids('ijsvogel')],
    bill: 'long',
    plumages: [{ label: 'Volwassen', colors: ['blue', 'orange'] }],
  },
  sp081: {
    sources: [vogelgids('blauwe-reiger')],
    visibleLegClasses: ['long', 'veryLong'], bill: 'long', behavior: ['wades'],
    plumages: [{ label: 'Volwassen', colors: ['gray', 'black'] }],
  },
  sp082: {
    sources: [vogelgids('kleine-zilverreiger')],
    visibleLegClasses: ['medium', 'long', 'veryLong'], bill: 'long', behavior: ['wades'],
    plumages: [{ label: 'Volwassen', colors: ['white'] }],
  },
  sp089: {
    sources: [vogelgids('wilde-eend')],
    behavior: ['swims'],
    plumages: [
      { label: 'Mannetje in prachtkleed', colors: ['green', 'white', 'brown', 'black', 'blue', 'gray'] },
      { label: 'Volwassen vrouwtje', colors: ['brown', 'blue', 'white'] },
    ],
  },
  sp098: {
    sources: [vogelgids('scholekster')],
    bill: 'long',
    plumages: [{ label: 'Volwassen', colors: ['black', 'white'] }],
  },
  sp114: {
    sources: [vogelgids('boerenzwaluw')],
    tail: 'forked',
    plumages: [{ label: 'Volwassen', colors: ['blue', 'brown', 'red'] }],
  },
  sp126: {
    sources: [vogelgids('knobbelzwaan')],
    behavior: ['swims'],
    plumages: [
      { label: 'Volwassen', colors: ['white'] },
      { label: 'Juveniel · bruine vorm', colors: ['brown'] },
    ],
  },
  sp143: {
    sources: [vogelgids('kluut')],
    visibleLegClasses: ['long', 'veryLong'], behavior: ['wades'],
    plumages: [{ label: 'Volwassen', colors: ['black', 'white'] }],
  },
  sp165: {
    sources: [vogelgids('visdief')],
    bill: 'long', tail: 'forked',
    plumages: [{ label: 'Volwassen in broedkleed', colors: ['gray', 'black'] }],
  },
  sp170: {
    sources: [vogelgids('ooievaar')],
    visibleLegClasses: ['long', 'veryLong'], bill: 'long', behavior: ['soars'],
    plumages: [{ label: 'Volwassen', colors: ['black', 'white'] }],
  },
  sp172: {
    sources: [vogelgids('lepelaar')],
    visibleLegClasses: ['long', 'veryLong'], bill: 'other', behavior: ['wades'],
    plumages: [
      { label: 'Volwassen buiten broedkleed', colors: ['white'] },
      { label: 'Volwassen in broedkleed', colors: ['white', 'yellow'] },
    ],
  },
};
