"""Fetch the Sandia 18650 cycling data (Preger et al., J. Electrochem. Soc. 167,
120532, 2020) from Battery Archive and reduce it to discharge capacity against
equivalent full cycles, one short series per cell.

    python3 scripts/li-03-sandia-fade.py [cache-dir]

Writes docs/lithium-ion/data/03-sandia-fade.js (window.LI_SANDIA = {...}, a
script so the page also works from file://). The raw per-cycle rows come
from batteryarchive.org's public query API (the same queries its cell pages
draw from); pass a cache dir to keep them between runs.

Reduction, per cell (ah_d is the discharge capacity of one cycle, in Ah):
  - throughput: cumulative ah_d over every row, divided by the cell's rated
    capacity, gives equivalent full cycles (EFC), so cells cycled over 20-80%
    or 40-60% SOC windows share an axis with full-depth cells;
  - reference: the median ah_d of cycles 1-3, the initial full-depth cycles
    every cell starts with; capacity is reported as a fraction of it;
  - full-depth cells (0-100%): rows outside 0.4 to 1.3 times the rated
    capacity are dropped from the capacity series (an ah_d near twice the
    rating is two cycles logged as one, and a few cells end in runs of
    near-zero rows), then the rest is cut into at most 80 bins of equal
    cycle count and each bin's median is kept;
  - partial-window cells: the cycling rows only show the window's charge,
    so the capacity series is the periodic full-depth check cycles, taken as
    rows above 1.15 times the window's charge and below 1.3 times the rating,
    grouped where consecutive (gap of 3 cycles or less), one median per group.
"""
import json, os, sys, time, urllib.request

API = "https://database.batteryarchive.org/api/queries/{q}/results?api_key={k}"
LIST_KEY = "dG5C30gXNzH77rMeApZ4lIOrjy0m7pencFScWFA5"   # cycle-test cell list dashboard
CELL_KEY = "61PzyYn9u56njtPDOh37VVBFasGusUlxc7WZ1FSj"   # per-cell cycle data dashboard
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "docs", "lithium-ion", "data", "03-sandia-fade.js")
cache = sys.argv[1] if len(sys.argv) > 1 else None


def post(q, key, params, cache_name=None):
    if cache and cache_name:
        p = os.path.join(cache, cache_name)
        if os.path.exists(p):
            return json.load(open(p))
    body = json.dumps({"parameters": params, "max_age": -1}).encode()
    req = urllib.request.Request(API.format(q=q, k=key), data=body,
                                 headers={"Content-Type": "application/json"})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                d = json.load(r)
            if "query_result" in d:
                break
        except Exception as e:  # network hiccup: retry
            d = {"error": str(e)}
        time.sleep(2 + 3 * attempt)
    if "query_result" not in d:
        raise SystemExit("query %s failed: %s" % (q, d))
    if cache and cache_name:
        os.makedirs(cache, exist_ok=True)
        json.dump(d, open(os.path.join(cache, cache_name), "w"))
    return d


# The list query takes every filter; these are the values its dashboard offers.
LIST_PARAMS = {
    "cathode": ["LCO", "LFP", "NCA", "NMC", "NMC-LCO", "NMC  "], "anode": ["graphite"],
    "ah": ["1.35", "2.36", "2.8", "3", "3.2", "3.3", "3.4", "5", "1.1", "0.74"],
    "temperature": ["15", "23", "25", "35", "40", "-5", "45"],
    "crate_c": ["0.5", "1", "0.2", "1.5", "2.0"], "crate_d": ["0.5", "1", "1.5", "1.84", "2", "3"],
    "soc_max": ["60", "80", "96.5", "100"], "soc_min": ["2.5", "20", "40", "0", "50"],
    "source": ["HNEI", "UL-PUR", "calce", "oxford", "snl"], "form_factor": ["18650", "pouch", "prismatic"],
}
cells = [r for r in post(29, LIST_KEY, LIST_PARAMS, "list.json")["query_result"]["data"]["rows"]
         if r["cell_id"].startswith("SNL_")]
cells.sort(key=lambda r: r["cell_id"])


def median(v):
    s = sorted(v); n = len(s)
    return s[n // 2] if n % 2 else 0.5 * (s[n // 2 - 1] + s[n // 2])


out, skipped = [], []
for c in cells:
    cid = c["cell_id"]
    rows = post(26, CELL_KEY, {"cell_id": [cid]}, cid.replace("/", "-") + ".json")["query_result"]["data"]["rows"]
    ah = sorted((int(r["cycle_index"]), float(r["value"])) for r in rows if r["series"].startswith("ah_d:"))
    ah = [(i, v) for i, v in ah if v == v and v > 0]
    if len(ah) < 10 or ah[0][0] > 3:
        # no initial cycles to normalise against (one cell's record starts at cycle 415)
        print(cid, "skipped: record starts at cycle", ah[0][0] if ah else None, file=sys.stderr)
        skipped.append(cid)
        continue
    rated = float(c["ah"])
    lo_soc, hi_soc = int(float(c["soc_min"])), int(float(c["soc_max"]))
    ref = median([v for i, v in ah if i <= 3])
    cum, efc = 0.0, {}
    for i, v in ah:
        cum += v
        efc[i] = cum / rated
    if hi_soc - lo_soc >= 100:
        good = [(i, v) for i, v in ah if 0.4 * rated <= v <= 1.3 * rated]
        n = len(good); nb = min(80, n)
        groups = [good[b * n // nb:(b + 1) * n // nb] for b in range(nb)]
    else:
        window = (hi_soc - lo_soc) / 100 * rated
        chk = [(i, v) for i, v in ah if 1.15 * window < v <= 1.3 * rated]
        groups = []
        for i, v in chk:
            if groups and i - groups[-1][-1][0] <= 3:
                groups[-1].append((i, v))
            else:
                groups.append([(i, v)])
    pts = [[round(efc[g[-1][0]], 1), g[-1][0], round(median([v for _, v in g]) / ref, 4)] for g in groups if g]
    out.append({
        "id": cid,
        "chem": c["cathode"].strip(),
        "T": int(float(c["temperature"])),
        "soc": [lo_soc, hi_soc],
        "crateC": float(c["crate_c"]), "crateD": float(c["crate_d"]),
        "ratedAh": rated,
        "refAh": round(ref, 4),
        "cycles": ah[-1][0],
        # [equivalent full cycles, last cycle index of the bin or check group, capacity / reference]
        "pts": pts,
    })
    print(cid, len(ah), "rows", len(pts), "pts, end", pts[-1], file=sys.stderr)

meta = {
    "source": "Sandia National Laboratories 18650 cycling study via batteryarchive.org (cycle data, ah_d per cycle)",
    "paper": "Preger et al., Degradation of Commercial Lithium-Ion Cells as a Function of Chemistry and Cycling Conditions, J. Electrochem. Soc. 167, 120532 (2020)",
    "reduction": "EFC = cumulative discharge Ah / rated Ah; capacity = discharge Ah / median of cycles 1-3; full-depth cells: median of up to 80 equal-count bins after dropping rows outside 0.4-1.3x rated; partial-window cells: median of each group of full-depth check cycles",
    "fetched": time.strftime("%Y-%m-%d"),
    "skipped": skipped,
}
os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, "w", encoding="utf-8") as f:
    f.write("// Generated by scripts/li-03-sandia-fade.py; see meta for the source.\nwindow.LI_SANDIA = ")
    json.dump({"meta": meta, "cells": out}, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")
print("wrote", OUT, len(out), "cells", os.path.getsize(OUT), "bytes", file=sys.stderr)
