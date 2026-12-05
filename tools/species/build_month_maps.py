"""Build the three-species pilot from the same GBIF EOD snapshot filters as the annual map.

Run from repository root with the dependencies of build_distribution.py installed:
    python tools/species/build_month_maps.py /path/to/cache
Only public, aggregated grid cells are written to the application.
"""
import json
import sys
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urlencode

import mapbox_vector_tile

from build_distribution import BASE, CELL, COLUMNS, MIN_RECORDS, TILE_EXTENT, VIEW_BOX, read, tile_xy

SPECIES = {"sp030": 2487879, "sp114": 9515886, "sp130": 8000602}
BIRD_KEY = 212
MIN_ACTIVITY = 30
BREEDING_DATASET = "4a050a38-ef04-47ef-9a70-88f9241a762a"
WINTER_DATASET = "7f9eb622-c036-44c6-8be9-5793eaa1fa1e"
WINTER_MONTHS = (10, 11, 12, 1, 2, 3)


def gbif(path, query):
    return read("https://api.gbif.org/" + path + "?" + urlencode(query))


def to_cell(lon, lat):
    x, y = tile_xy(lon, lat)
    return int(x // CELL), int(y // CELL)


def direct_cells(query, count):
    if count > 10000:
        raise ValueError(f"Too many records to reconcile unexpected tile totals ({count})")
    records = {}
    for offset in range(0, count, 300):
        page = json.loads(gbif("v1/occurrence/search", dict(query, limit=300, offset=offset)))
        for item in page["results"]:
            if item.get("month") != query["month"]:
                raise ValueError("Occurrence date does not match the requested month")
            records[item["key"]] = to_cell(item["decimalLongitude"], item["decimalLatitude"])
    if len(records) != count:
        raise ValueError(f"Occurrence count mismatch ({len(records)} != {count})")
    return Counter(records.values())


def tile_cells(query, count):
    if count == 0:
        return {}
    raw = gbif("v2/map/occurrence/adhoc/4/8/5.mvt", dict(query, srs="EPSG:3857", bin="square", squareSize=CELL))
    layer = mapbox_vector_tile.decode(raw, default_options={"y_coord_down": True}).get("occurrence", {})
    if layer.get("extent", TILE_EXTENT) != TILE_EXTENT:
        raise ValueError("Unexpected GBIF tile extent")
    cells = {}
    for f in layer.get("features", []):
        x, y = map(min, zip(*f["geometry"]["coordinates"][0]))
        if x % CELL or y % CELL or (x // CELL, y // CELL) in cells:
            raise ValueError("Unexpected GBIF grid coordinates")
        cells[x // CELL, y // CELL] = f["properties"]["total"]
    if sum(cells.values()) != count:
        return direct_cells(query, count)
    return cells


def in_view(x, y):
    left, top, width, height = VIEW_BOX
    return (left < (x + .5) * CELL < left + width
            and top < (y + .5) * CELL < top + height)


def aggregate(key, month, cache):
    path = cache / f"eod-nl-2020-2025-{key}-{month}.json"
    if path.exists():
        return json.loads(path.read_text())
    query = dict(BASE, taxonKey=key, month=month)
    count = json.loads(gbif("v1/occurrence/search", dict(query, limit=0)))["count"]
    threshold = MIN_ACTIVITY if key == BIRD_KEY else MIN_RECORDS
    cells, suppressed = [], []
    for (x, y), total in sorted(tile_cells(query, count).items(), key=lambda item: (item[0][1], item[0][0])):
        if not in_view(x, y):
            continue
        index = y * COLUMNS + x
        if key == BIRD_KEY:
            if total >= threshold:
                cells.append(index)
        elif total >= threshold:
            cells.append([index, total])
        else:
            suppressed.append(index)
    data = cells if key == BIRD_KEY else [cells, suppressed]
    path.write_text(json.dumps(data))
    print(key, month, count, len(cells), flush=True)
    return data


def survey(query, cache, filename, metric):
    """Aggregate designated monitoring programmes, separately from eBird reports."""
    path = cache / filename
    if path.exists():
        return json.loads(path.read_text())
    query = dict(query, hasCoordinate="true", hasGeospatialIssue="false")
    total = json.loads(gbif("v1/occurrence/search", dict(query, limit=0)))["count"]
    records, cells = set(), Counter()
    for offset in range(0, total, 300):
        page = json.loads(gbif("v1/occurrence/search", dict(query, limit=300, offset=offset)))
        for item in page["results"]:
            if item["key"] in records:
                raise ValueError("Duplicate record in monitoring programme")
            records.add(item["key"])
            x, y = to_cell(item["decimalLongitude"], item["decimalLatitude"])
            if in_view(x, y):
                cells[y * COLUMNS + x] += metric(item)
    if len(records) != total:
        raise ValueError("Monitoring programme count mismatch")
    data = [[index, count] for index, count in sorted(cells.items()) if count >= MIN_RECORDS]
    path.write_text(json.dumps(data))
    print(filename, total, len(data), flush=True)
    return data


def breeding_pairs(record):
    if record.get("organismQuantityType") != "breeding pairs":
        raise ValueError("Unexpected unit in the NIOO nest-box study")
    return int(record["organismQuantity"])


def survey_layers(executor, cache):
    breeding = {sid: executor.submit(
        survey, dict(datasetKey=BREEDING_DATASET, country="NL", taxonKey=key, year=2023, license="CC_BY_4_0"),
        cache, f"nioo-2023-{sid}.json", breeding_pairs)
        for sid, key in {"sp029":9705453, "sp030":2487879}.items()}
    winter = {month: executor.submit(
        survey, dict(datasetKey=WINTER_DATASET, country="BE", taxonKey=SPECIES["sp130"],
                     year="2010,2016", month=month, license="CC0_1_0"),
        cache, f"inbo-2010-2016-sp130-{month}.json",
        lambda record: int(record.get("individualCount", 0) > 0))
        for month in WINTER_MONTHS}
    return ({sid: job.result() for sid, job in breeding.items()},
            {"sp130": {month: job.result() for month, job in winter.items()}})


def main(cache):
    cache.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(max_workers=5) as executor:
        jobs = {(key, month): executor.submit(aggregate, key, month, cache)
                for key in [BIRD_KEY, *SPECIES.values()] for month in range(1, 13)}
        def months(key):
            return [jobs[key, month].result() for month in range(1, 13)]

        def compact(value):
            return json.dumps(value, separators=(",", ":"), ensure_ascii=False)

        breeding, winter = survey_layers(executor, cache)
        output = ("// Generated by tools/species/build_month_maps.py. See docs/data/SPECIES_DISTRIBUTION.md.\n"
                  "import { EXTRA_MONTH_MAPS } from './speciesExtraMonthMaps.js';\n"
                  f"export const MONTH_COVERAGE = {compact(months(BIRD_KEY))};\n"
                  "export const MONTH_MAPS = {\n  ...EXTRA_MONTH_MAPS,\n"
                  + "".join(f"  {sid}: {compact(months(key))},\n" for sid, key in SPECIES.items())
                  + "};\n"
                  + f"export const BREEDING_MAPS = {compact(breeding)};\n"
                  + f"export const WINTER_MAPS = {compact(winter)};\n")
    Path("src/data/speciesMonthMaps.js").write_text(output)


if __name__ == "__main__":
    main(Path(sys.argv[1]))
