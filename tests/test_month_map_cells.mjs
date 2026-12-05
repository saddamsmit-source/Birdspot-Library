import assert from 'node:assert/strict';
import { SPECIES } from '../src/data/species.js';
import { MAP_CELL, MAP_COLUMNS, MAP_MIN_RECORDS, MAP_VIEW_BOX, DISTRIBUTION } from '../src/data/speciesDistribution.js';
import { MONTH_COVERAGE, MONTH_MAPS, BREEDING_MAPS, WINTER_MAPS } from '../src/data/speciesMonthMaps.js';
import { EXTRA_MONTH_MAPS } from '../src/data/speciesExtraMonthMaps.js';

const birds = new Map(SPECIES.map(bird => [bird.id, bird]));
const [left, top, width, height] = MAP_VIEW_BOX.split(' ').map(Number);
const checked = { annual:0, month:0, suppressed:0, coverage:0, breeding:0, winter:0 };

function checkIds(ids, label) {
  assert.equal(new Set(ids).size, ids.length, `${label} heeft dubbele vakken`);
  for (const id of ids) {
    assert.ok(Number.isInteger(id) && id >= 0 && id < MAP_COLUMNS * MAP_COLUMNS, `${label} / ${id}: ongeldig vak`);
    const x = (id % MAP_COLUMNS + .5) * MAP_CELL;
    const y = (Math.floor(id / MAP_COLUMNS) + .5) * MAP_CELL;
    assert.ok(x > left && x < left + width && y > top && y < top + height, `${label} / ${id}: buiten kaartvenster`);
  }
}

function checkCounts(cells, label) {
  checkIds(cells.map(([id]) => id), label);
  for (const [, total] of cells) {
    assert.ok(Number.isInteger(total) && total >= MAP_MIN_RECORDS, `${label}: telling onder de drempel`);
  }
  return cells.length;
}

for (const [id, [taxon, cells]] of Object.entries(DISTRIBUTION)) {
  assert.ok(birds.has(id) && Number.isInteger(taxon) && taxon > 0);
  assert.ok(cells.length >= 3);
  checked.annual += checkCounts(cells, `${id} jaarrond`);
}
assert.equal(MONTH_COVERAGE.length, 12);
for (const [month, ids] of MONTH_COVERAGE.entries()) {
  checkIds(ids, `Bronactiviteit maand ${month+1}`);
  checked.coverage += ids.length;
}
for (const [id, series] of Object.entries(MONTH_MAPS)) {
  assert.ok(birds.has(id));
  assert.equal(series.length, 12, `${id}: twaalf maanden vereist`);
  if (EXTRA_MONTH_MAPS[id]) {
    assert.ok(!['dwaalgast','ontsnapt','historisch'].includes(birds.get(id).category));
    assert.ok(series.some(([cells]) => cells.length >= 3), `${id}: drempel maandreeks`);
  }
  for (const [month, [cells, suppressed]] of series.entries()) {
    const label = `${id} maand ${month+1}`;
    checked.month += checkCounts(cells, label);
    checkIds([...cells.map(([cell]) => cell), ...suppressed], `${label} inclusief afscherming`);
    checked.suppressed += suppressed.length;
  }
}
for (const [id, cells] of Object.entries(BREEDING_MAPS)) {
  assert.ok(birds.has(id));
  checked.breeding += checkCounts(cells, `${id} broedlaag`);
}
for (const [id, series] of Object.entries(WINTER_MAPS)) {
  assert.ok(birds.has(id));
  assert.deepEqual(Object.keys(series).map(Number), [1,2,3,10,11,12]);
  for (const [month, cells] of Object.entries(series)) checked.winter += checkCounts(cells, `${id} wintertelling ${month}`);
}
assert.equal(MONTH_MAPS.sp114[0][0].length, 0);
assert.ok(MONTH_MAPS.sp114[6][0].length > 0);
assert.ok(MONTH_MAPS.sp030 && BREEDING_MAPS.sp030);
assert.ok(!MONTH_MAPS.sp029 && BREEDING_MAPS.sp029);
assert.ok(!MONTH_MAPS.sp026 && DISTRIBUTION.sp026);
assert.ok(!MONTH_MAPS.sp007 && !DISTRIBUTION.sp007);
console.log('PASS kaartvakken', JSON.stringify(checked), `in ${Object.keys(MONTH_MAPS).length} maandreeksen`);
