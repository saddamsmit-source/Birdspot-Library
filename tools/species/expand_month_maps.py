"""Verify additional EOD month series without changing the existing pilot.

Run from the repository root with the dependencies of build_distribution.py:
    python tools/species/expand_month_maps.py /path/to/empty-cache
The cache and review report contain aggregates only, with no occurrence locations.
"""
import argparse
import json
import subprocess
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

from build_distribution import BASE, COLUMNS, EXCLUDED, MIN_RECORDS
from build_month_maps import SPECIES as PILOT, gbif, in_view, tile_cells

# These species are the owner's required annual / breeding / no-map reference cases.
REFERENCE_CASES = {"sp007", "sp026", "sp029"}
MIN_SERIES_CELLS = 3
OUTPUT = Path("src/data/speciesExtraMonthMaps.js")


def species_source():
    return json.loads(subprocess.check_output(
        ["node", "--input-type=module", "-e", """
            import { SPECIES } from './src/data/species.js';
            import { DISTRIBUTION } from './src/data/speciesDistribution.js';
            console.log(JSON.stringify(SPECIES.map(({id, nameSci, category}) =>
                ({id, nameSci, category, key: DISTRIBUTION[id]?.[0]}))));
        """], text=True,
    ))


def month_counts(taxon_query):
    response = json.loads(gbif("v1/occurrence/search", dict(
        BASE, **taxon_query, limit=1, facet="month", facetLimit=12,
    )))
    result = next(iter(response["results"]), {})
    counts = {int(row["name"]): row["count"] for facet in response["facets"]
              if facet["field"] == "MONTH" for row in facet["counts"]}
    if any(month not in range(1, 13) for month in counts) or sum(counts.values()) != response["count"]:
        raise ValueError("The monthly facets do not reconcile with the search total")
    return result, [counts.get(month, 0) for month in range(1, 13)]


def grid_for_month(query, count):
    visible, suppressed = [], []
    for (x, y), total in sorted(tile_cells(query, count).items(), key=lambda entry: (entry[0][1], entry[0][0])):
        if not (0 <= x < COLUMNS and 0 <= y < COLUMNS and type(total) is int and total > 0):
            raise ValueError("Invalid cell index or count")
        if in_view(x, y):
            index = y * COLUMNS + x
            if total >= MIN_RECORDS:
                visible.append([index, total])
            else:
                suppressed.append(index)
    return [visible, suppressed]


def confirmed_taxon(key, expected_name, actual_name):
    if expected_name == actual_name:
        return True
    result = json.loads(gbif("v1/species/match", {"name": expected_name, "kingdom": "Animalia", "class": "Aves"}))
    return (result.get("rank") == "SPECIES" and result.get("matchType") == "EXACT"
            and result.get("confidence", 0) >= 95
            and (result.get("acceptedUsageKey") or result.get("usageKey")) == key)


def verify_species(species, cache, known_keys, retry_taxonomy):
    sid, expected_name = species["id"], species["nameSci"]
    path = cache / f"{sid}-verified-series.json"
    if path.exists():
        cached = json.loads(path.read_text())
        if not retry_taxonomy or cached["status"] != "TAXON_REVIEW":
            return cached
    expected_key = species.get("key")
    lookup = {"taxonKey": expected_key} if expected_key else {"scientificName": expected_name}
    record, counts = month_counts(lookup)
    key = record.get("speciesKey")
    actual_name = record.get("species")
    result = {"id": sid, "taxon": key, "taxonName": actual_name, "totals": counts}
    if not record:
        result["status"] = "NO_RECORDS"
    elif (record.get("month", 0) not in range(1, 13) or not confirmed_taxon(key, expected_name, actual_name)
          or (expected_key and key != expected_key) or (not expected_key and key in known_keys)):
        result["status"] = "TAXON_REVIEW"
    elif max(counts) < MIN_SERIES_CELLS * MIN_RECORDS:
        result["status"] = "BELOW_THRESHOLD"
    else:
        base = dict(BASE, taxonKey=key)
        if not expected_key:
            checked_record, checked_counts = month_counts({"taxonKey": key})
            if checked_record.get("species") != actual_name or checked_counts != counts:
                result["status"] = "TAXON_REVIEW"
                path.write_text(json.dumps(result), encoding="utf-8")
                return result
        series = [grid_for_month(dict(base, month=month), total)
                  for month, total in enumerate(counts, 1)]
        if max(len(visible) for visible, _ in series) >= MIN_SERIES_CELLS:
            result.update(status="VERIFIED", series=series)
        else:
            result["status"] = "BELOW_THRESHOLD"
    path.write_text(json.dumps(result, separators=(",", ":")), encoding="utf-8")
    return result


def write_module(candidates, cache):
    lines = ["// Afgeleid uit EOD via GBIF. Zie docs/data/SPECIES_DISTRIBUTION.md.",
             "export const EXTRA_MONTH_MAPS = {"]
    for bird in candidates:
        sid = bird["id"]
        path = cache / f"{sid}-verified-series.json"
        if not path.exists():
            continue
        result = json.loads(path.read_text())
        if result["status"] == "VERIFIED":
            series = json.dumps(result["series"], separators=(",", ":"))
            lines.append(f"  {sid}: {series},")
    OUTPUT.write_text("\n".join([*lines, "};", ""]), encoding="utf-8")
    print(f"{len(lines) - 2} month series written to {OUTPUT}", flush=True)


def main(cache, write_only, retry_taxonomy):
    cache.mkdir(parents=True, exist_ok=True)
    all_species = species_source()
    keys = {bird["key"] for bird in all_species if "key" in bird}
    candidates = [bird for bird in all_species if bird["category"] not in EXCLUDED
                  and bird["id"] not in PILOT and bird["id"] not in REFERENCE_CASES]
    if write_only:
        write_module(candidates, cache)
        return
    with ThreadPoolExecutor(max_workers=8) as executor:
        jobs = {executor.submit(verify_species, bird, cache, keys, retry_taxonomy): bird["id"] for bird in candidates}
        for job in as_completed(jobs):
            sid = jobs[job]
            try:
                result = job.result()
                print(sid, result["status"], sum(result["totals"]), flush=True)
            except (OSError, ValueError, KeyError) as error:
                print(sid, "SOURCE_ERROR", str(error), flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cache", type=Path)
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument("--write-only", action="store_true", help="bundle already verified series")
    modes.add_argument("--retry-taxonomy", action="store_true", help="review cached taxonomic differences")
    args = parser.parse_args()
    main(args.cache, args.write_only, args.retry_taxonomy)
