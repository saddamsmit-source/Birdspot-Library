// Reviewed fields only. An absent field means that the catalog has no confirmed
// value for this filter. Each color set describes one applicable plumage.
const vogelgids = name => 'https://www.vogelbescherming.nl/ontdek-vogels/kennis-over-vogels/vogelgids/vogel/' + name;

export const IDENTIFICATION_TRAITS = {
  sp005: {
    sources: [vogelgids('buizerd')],
    size: 'large', behavior: ['soars'],
  },
  sp021: {
    sources: [vogelgids('ekster')],
    bill: 'other', tail: 'long', plumages: [{ label: 'Volwassen', colors: ['black', 'white'] }],
  },
  sp029: {
    sources: [vogelgids('koolmees')],
    size: 'small',
    plumages: [{ label: 'Volwassen', colors: ['black', 'white', 'yellow', 'green', 'gray'] }],
  },
  sp030: {
    sources: [vogelgids('pimpelmees')],
    size: 'small',
    plumages: [{ label: 'Volwassen', colors: ['blue', 'yellow', 'black'] }],
  },
  sp043: {
    sources: [vogelgids('huismus')],
    size: 'small', legs: 'short', bill: 'conical',
    plumages: [
      { label: 'Volwassen mannetje', colors: ['gray', 'brown', 'black', 'white'] },
      { label: 'Volwassen vrouwtje', colors: ['brown', 'beige'] },
    ],
  },
  sp045: {
    sources: [vogelgids('merel')],
    size: 'medium',
    plumages: [
      { label: 'Volwassen mannetje', colors: ['black'] },
      { label: 'Volwassen vrouwtje', colors: ['brown'] },
      { label: 'Juveniel', colors: ['brown'] },
    ],
  },
  sp055: {
    sources: [vogelgids('winterkoning')],
    size: 'small', bill: 'fine', tail: 'short',
    plumages: [{ label: 'Gebruikelijk kleed', colors: ['brown'] }],
  },
  sp075: {
    sources: [vogelgids('ijsvogel')],
    size: 'small', bill: 'long',
    plumages: [{ label: 'Volwassen', colors: ['blue', 'orange'] }],
  },
  sp081: {
    sources: [vogelgids('blauwe-reiger')],
    size: 'veryLarge', legs: 'long', bill: 'long', behavior: ['wades'],
    plumages: [{ label: 'Volwassen', colors: ['gray', 'black'] }],
  },
  sp082: {
    sources: [vogelgids('kleine-zilverreiger')],
    size: 'large', legs: 'long', bill: 'long', behavior: ['wades'],
    plumages: [{ label: 'Volwassen', colors: ['white'] }],
  },
  sp089: {
    sources: [vogelgids('wilde-eend')],
    size: 'large', behavior: ['swims'],
    plumages: [
      { label: 'Mannetje in prachtkleed', colors: ['green', 'white', 'brown', 'black', 'blue', 'gray'] },
      { label: 'Volwassen vrouwtje', colors: ['brown', 'blue', 'white'] },
    ],
  },
  sp098: {
    sources: [vogelgids('scholekster')],
    size: 'large', bill: 'long',
    plumages: [{ label: 'Volwassen', colors: ['black', 'white'] }],
  },
  sp114: {
    sources: [vogelgids('boerenzwaluw')],
    tail: 'forked',
    plumages: [{ label: 'Volwassen', colors: ['blue', 'brown', 'red'] }],
  },
  sp126: {
    sources: [vogelgids('knobbelzwaan')],
    size: 'veryLarge', behavior: ['swims'],
    plumages: [
      { label: 'Volwassen', colors: ['white'] },
      { label: 'Juveniel · bruine vorm', colors: ['brown'] },
    ],
  },
  sp143: {
    sources: [vogelgids('kluut')],
    size: 'large', legs: 'long', behavior: ['wades'],
    plumages: [{ label: 'Volwassen', colors: ['black', 'white'] }],
  },
  sp165: {
    sources: [vogelgids('visdief')],
    size: 'medium', bill: 'long', tail: 'forked',
    plumages: [{ label: 'Volwassen in broedkleed', colors: ['gray', 'black'] }],
  },
  sp170: {
    sources: [vogelgids('ooievaar')],
    size: 'veryLarge', legs: 'long', bill: 'long', behavior: ['soars'],
    plumages: [{ label: 'Volwassen', colors: ['black', 'white'] }],
  },
  sp172: {
    sources: [vogelgids('lepelaar')],
    size: 'veryLarge', legs: 'long', bill: 'other', behavior: ['wades'],
    plumages: [
      { label: 'Volwassen buiten broedkleed', colors: ['white'] },
      { label: 'Volwassen in broedkleed', colors: ['white', 'yellow'] },
    ],
  },
};
