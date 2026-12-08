const silhouettes = {
  small: {
    body: 'M23 32 15 18Q20 17 26 25c5-2 9-2 14-1 2-6 7-9 12-6l6 3-6 2c-2 9-9 14-18 14-5 0-9-2-11-5Z',
    wing: 'M27 29q9-4 18-3-4 7-15 7Z',
    legs: 'm35 36-2 7h-5m13-7-1 7h5', eye: [50, 21],
  },
  medium: {
    body: 'M12 37 26 28c5-4 12-6 20-7 3-7 11-11 17-5l7 4-8 2c-1 9-9 16-21 17-6 0-11-1-15-3l-12 4Z',
    wing: 'M28 31q9-7 24-7-4 10-20 11Z',
    legs: 'm40 38-3 6h-6m17-7 1 7h6', eye: [60, 19],
  },
  large: {
    body: 'M7 36 21 26c6-8 15-12 24-12 4-8 12-10 19-5l10 4-10 5c-1 10-11 19-25 21-7 0-13-1-18-4l-12 5Z',
    wing: 'M23 30q10-11 31-12-5 13-27 17Z',
    legs: 'm36 38-4 6h-7m20-7 2 7h7', eye: [61, 13],
  },
  veryLarge: {
    body: 'M5 38 18 29c7-8 17-11 27-9l7 2q-7-7-4-12c3-5 10-7 16-3l13 3-14 3c-3 0-4 2-2 5l4 4c3 7-7 13-19 15-10 2-20 1-27-1l-11 4Z',
    wing: 'M20 31q12-9 30-7-6 11-26 11Z',
    legs: 'm35 37-3 6-1 4h-9m23-12 5 7 9 2', eye: [61, 9.5],
  },
};

const bills = {
  fine: 'M35 21 19 25l16 1 2-3Z',
  conical: 'M36 17 14 29l23-1 2-6Z',
  hooked: 'M36 16c-10-2-21 1-23 13l1 5 5-7 16 1 5-6Z',
  long: 'M36 18 5 27l33-1 2-5Z',
};

const tails = {
  straight: 'M33 8h14l10 33H23Z',
  rounded: 'M33 8h14l12 28q-19 16-38 0Z',
  pointed: 'M33 8h14l8 25-15 12-15-12Z',
  forked: 'M33 8h14l13 36-20-14-20 14Z',
};

function svg(content) {
  return `<svg class="identify-art" viewBox="0 0 80 50" aria-hidden="true" focusable="false">${content}</svg>`;
}

export function traitIcon(field, key) {
  if (field === 'size') {
    const { body, wing, legs, eye: [x, y] } = silhouettes[key];
    return svg(`<path class="identify-art__line" d="${legs}"/><path class="identify-art__body" d="${body}"/>
      <path class="identify-art__inset" d="${wing}"/><circle class="identify-art__eye" cx="${x}" cy="${y}" r="1.45"/>`);
  }
  if (field === 'legs') {
    const belly = { short: 25, medium: 19, long: 12, veryLong: 7 }[key];
    const hip = belly + 3;
    const hock = (hip + 40) / 2;
    const rim = Math.max(6, belly - 4);
    const depth = belly + 6 - rim;
    return svg(`<path class="identify-art__body" d="M19 ${rim}q17-7 40 0-8 ${depth} -23 ${depth} -11 0 -17 ${-depth}Z"/>
      <path class="identify-art__line" d="M48 ${hip} 52 ${hock - 1} 49 40l-8 3m8-3 8 2"/>
      <path class="identify-art__accent-line" d="M34 ${hip} 38 ${hock} 31 43m0 0-10 3m10-3 9 3"/>`);
  }
  if (field === 'bill') {
    return svg(`<path class="identify-art__body" d="M32 17C38 5 54 4 63 13c4 4 5 10 5 16l5 8H47c-6-4-10-9-13-15Z"/>
      <path class="identify-art__accent" d="${bills[key]}"/>
      <path class="identify-art__inset" d="M49 29q9-2 16 3l2 3H51Z"/>
      <circle class="identify-art__eye" cx="46" cy="16" r="2.3"/>`);
  }
  if (field === 'tailShape') {
    return svg(`<path class="identify-art__body" d="${tails[key]}"/><path class="identify-art__line" d="m37 12-7 23m13-23 7 23"/>`);
  }
  return '';
}
