#!/usr/bin/env python3
"""Fetch and prepare three real 8-dimensional datasets for High-Density Visualization.

Raw downloads are cached in scripts/high-density-viz/.cache/ (gitignored) so
reruns are offline and deterministic. All CSV outputs are written as UTF-8 with
Unix LF line endings to docs/high-density-viz/data/:

cms-dielectron.csv (15,000 rows from 99,915 cleaned events)
    Source: CERN Open Data record 304, "Events with two electrons from 2010"
      https://opendata.cern.ch/record/304
      https://opendata.cern.ch/record/304/files/dielectron.csv
    DOI: 10.7483/OPENDATA.CMS.PCSW.AHVG
    License: CC0-1.0
    Citation: McCauley, T. (2014). Events with two electrons from 2010.
      CERN Open Data Portal (CMS Collaboration).
    Columns:
      E1, px1, py1, pz1  First electron four-momentum (GeV)
      E2, px2, py2, pz2  Second electron four-momentum (GeV)
      M                  Dielectron invariant mass (GeV)
      Q1Q2               Product of electron charges (-1 opposite, 1 same)
      label              Mass window: J/psi [2.9, 3.3], Upsilon [9.0, 10.6],
                         Z [80.0, 100.0] GeV, or continuum otherwise
    Transforms & honesty notes:
      Strips trailing space from source header "px1 " and drops 85 rows where
      M is NaN (100,000 -> 99,915). Subsamples 15,000 rows in original order
      (SEED_CMS = 20261130): 3,000 Z-window events + 12,000 non-Z events
      without replacement (capping Z at 3,000 rather than all 7,936 keeps Z at
      20% instead of 52.9%, preserving the < 0.20 flat standardized PCA
      spectrum while enriching Z ~2.5x over its 7.9% natural share). Continuous
      columns are rounded to 4 decimal places (trailing zeros trimmed).
      Note: `label` is derived from invariant-mass windows on M, not CERN's.

covertype-terrain.csv (15,000 rows from 581,012 cells)
    Source: UCI Machine Learning Repository #31, "Covertype"
      https://archive.ics.uci.edu/dataset/31/covertype
      https://archive.ics.uci.edu/static/public/31/covertype.zip
    DOI: 10.24432/C50K5N
    License: CC BY 4.0
    Citation: Blackard, J. A. (1998). Covertype. UCI Machine Learning
      Repository; Blackard, J. A. & Dean, D. J. (1999), Comput. Electron.
      Agric. 24(3), 131-151.
    Columns (all integers):
      Elevation                         Elevation (m)
      Aspect                            Aspect (deg azimuth, 0-360)
      Slope                             Slope (deg)
      Horizontal_Distance_To_Hydrology  Horizontal distance to water (m)
      Vertical_Distance_To_Hydrology    Vertical distance to water (m)
      Hillshade_9am                     9am summer-solstice hillshade (0-255)
      Hillshade_Noon                    Noon summer-solstice hillshade (0-255)
      Hillshade_3pm                     3pm summer-solstice hillshade (0-255)
      Cover_Type                        1 Spruce/Fir, 2 Lodgepole Pine,
                                        3 Ponderosa Pine, 4 Cottonwood/Willow,
                                        5 Aspen, 6 Douglas-fir, 7 Krummholz
      Wilderness_Area                   1 Rawah, 2 Neota, 3 Comanche Peak,
                                        4 Cache la Poudre (from 4 one-hots)
    Transforms & honesty notes:
      Stratified subsample of 15,000 rows in original order (SEED_COVERTYPE =
      20261131) with a 300-row minimum floor per cover type plus proportional
      largest-remainder allocation of the remaining budget so rare classes
      (e.g. Cottonwood/Willow) do not vanish.
      Note: Hillshade_9am, Hillshade_Noon, and Hillshade_3pm are computed from
      the 30 m digital elevation model, not measured in the field, so the dome
      they form is a property of how the dataset was built.

gas-turbine.csv (all 36,733 hourly rows)
    Source: UCI Machine Learning Repository #551, "Gas Turbine CO and NOx
      Emission Data Set"
      https://archive.ics.uci.edu/dataset/551/gas+turbine+co+and+nox+emission+data+set
      https://archive.ics.uci.edu/static/public/551/gas+turbine+co+and+nox+emission+data+set.zip
    DOI: 10.24432/C5WC95
    License: CC BY 4.0
    Citation: Kaya, H., Tufekci, P., & Uzun, E. (2019). Predicting CO and NOx
      emissions from gas turbines: novel data and a benchmark PEMS. Turkish
      Journal of Electrical Engineering & Computer Sciences 27(6), 4783-4796.
    Columns:
      AT    Ambient temperature (C)
      AP    Ambient pressure (mbar)
      AH    Ambient humidity (%)
      AFDP  Air filter differential pressure (mbar)
      GTEP  Gas turbine exhaust pressure (mbar)
      TIT   Turbine inlet temperature (C)
      TAT   Turbine after temperature (C)
      CDP   Compressor discharge pressure (mbar)
      TEY   Turbine energy yield (MWh)
      CO    Carbon monoxide emissions (mg/m3)
      NOX   Nitrogen oxides emissions (mg/m3)
      year  Measurement year (2011-2015, from source filename gt_YYYY.csv)
    Transforms:
      Concatenates all five yearly CSVs in chronological year order (36,733
      rows total; no subsampling) and formats floats with trimmed physical
      precision (AT:2, AP:1, AH:1, AFDP:3, GTEP:2, TIT:1, TAT:2, CDP:3,
      TEY:2, CO:3, NOX:2 decimal places).

Standard library Python only. Run from anywhere:
    python3 scripts/high-density-viz/fetch-8d.py
"""

import csv
import gzip
import io
import math
import pathlib
import random
import sys
import urllib.request
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[2]
CACHE = pathlib.Path(__file__).resolve().parent / ".cache"
OUT = ROOT / "docs" / "high-density-viz" / "data"

SEED_CMS = 20261130
SEED_COVERTYPE = 20261131

CMS_URL = "https://opendata.cern.ch/record/304/files/dielectron.csv"
COVERTYPE_URL = "https://archive.ics.uci.edu/static/public/31/covertype.zip"
GAS_TURBINE_URL = (
    "https://archive.ics.uci.edu/static/public/551/"
    "gas+turbine+co+and+nox+emission+data+set.zip"
)


def cached(filename, url):
    """Download url into CACHE/filename atomically via a .part file if absent."""
    CACHE.mkdir(parents=True, exist_ok=True)
    path = CACHE / filename
    if not path.exists():
        print(f"downloading {url}", file=sys.stderr)
        tmp = CACHE / f"{filename}.part"
        req = urllib.request.Request(
            url, headers={"User-Agent": "moonshine-high-density-viz/1.0"}
        )
        with urllib.request.urlopen(req, timeout=300) as resp, tmp.open("wb") as fh:
            while chunk := resp.read(1 << 20):
                fh.write(chunk)
        tmp.replace(path)
    return path


def fmt_dec(val, dp):
    """Format val to dp decimal places without trailing zeros or -0."""
    s = f"{val:.{dp}f}"
    if "." in s:
        s = s.rstrip("0").rstrip(".")
    return "0" if s == "-0" else s


def median(vals):
    """Exact median of a non-empty sequence."""
    s = sorted(vals)
    n = len(s)
    mid = n // 2
    return s[mid] if n % 2 else 0.5 * (s[mid - 1] + s[mid])


def pearson_r(xs, ys):
    """Sample Pearson correlation between two equal-length sequences."""
    n = len(xs)
    mx = sum(xs) / n
    my = sum(ys) / n
    sxx = sxy = syy = 0.0
    for x, y in zip(xs, ys):
        dx = x - mx
        dy = y - my
        sxx += dx * dx
        syy += dy * dy
        sxy += dx * dy
    return sxy / math.sqrt(sxx * syy)


def pca_eig(rows, standardize=True):
    """Compute PCA via Jacobi eigendecomposition of the sample cov/corr matrix.

    Returns (eigenvalues_desc, shares_desc, eigenvectors_desc, means, stds).
    """
    n = len(rows)
    d = len(rows[0])
    means = [sum(r[j] for r in rows) / n for j in range(d)]
    if standardize:
        stds = [
            math.sqrt(sum((r[j] - means[j]) ** 2 for r in rows) / (n - 1))
            for j in range(d)
        ]
    else:
        stds = [1.0] * d

    C = [[0.0] * d for _ in range(d)]
    for r in rows:
        z = [(r[j] - means[j]) / stds[j] for j in range(d)]
        for i in range(d):
            zi = z[i]
            for j in range(i, d):
                C[i][j] += zi * z[j]
    for i in range(d):
        for j in range(i, d):
            C[i][j] /= (n - 1)
            C[j][i] = C[i][j]

    V = [[1.0 if i == j else 0.0 for j in range(d)] for i in range(d)]
    A = [row[:] for row in C]
    for _ in range(200):
        p, q, mx = 0, 1, 0.0
        for i in range(d):
            for j in range(i + 1, d):
                v = abs(A[i][j])
                if v > mx:
                    mx, p, q = v, i, j
        if mx < 1e-13:
            break
        if abs(A[p][p] - A[q][q]) < 1e-15:
            theta = math.pi / 4.0
        else:
            theta = 0.5 * math.atan2(2.0 * A[p][q], A[p][p] - A[q][q])
        c, s = math.cos(theta), math.sin(theta)
        app, aqq, apq = A[p][p], A[q][q], A[p][q]
        A[p][p] = c * c * app + 2.0 * c * s * apq + s * s * aqq
        A[q][q] = s * s * app - 2.0 * c * s * apq + c * c * aqq
        A[p][q] = A[q][p] = 0.0
        for k in range(d):
            if k != p and k != q:
                akp, akq = A[k][p], A[k][q]
                A[k][p] = A[p][k] = c * akp + s * akq
                A[k][q] = A[q][k] = -s * akp + c * akq
        for k in range(d):
            vkp, vkq = V[k][p], V[k][q]
            V[k][p] = c * vkp + s * vkq
            V[k][q] = -s * vkp + c * vkq

    evals = [A[i][i] for i in range(d)]
    order = sorted(range(d), key=lambda i: evals[i], reverse=True)
    evals = [evals[i] for i in order]
    tot = sum(evals)
    shares = [e / tot for e in evals]
    evecs = [[V[row][i] for row in range(d)] for i in order]
    return evals, shares, evecs, means, stds


def ols_r2(X, y):
    """Ordinary least squares R^2 via Gaussian elimination on normal equations."""
    n = len(y)
    p = len(X[0])
    XtX = [[0.0] * p for _ in range(p)]
    Xty = [0.0] * p
    for row, yi in zip(X, y):
        for i in range(p):
            Xty[i] += row[i] * yi
            for j in range(i, p):
                XtX[i][j] += row[i] * row[j]
    for i in range(p):
        for j in range(i):
            XtX[i][j] = XtX[j][i]

    A = [XtX[i][:] + [Xty[i]] for i in range(p)]
    for col in range(p):
        piv = max(range(col, p), key=lambda r: abs(A[r][col]))
        A[col], A[piv] = A[piv], A[col]
        assert abs(A[col][col]) > 1e-14, "singular OLS matrix"
        for r in range(p):
            if r != col:
                f = A[r][col] / A[col][col]
                for c in range(col, p + 1):
                    A[r][c] -= f * A[col][c]
    beta = [A[i][p] / A[i][i] for i in range(p)]
    my = sum(y) / n
    sst = sum((yi - my) ** 2 for yi in y)
    sse = sum((yi - sum(b * x for b, x in zip(beta, row))) ** 2 for row, yi in zip(X, y))
    return 1.0 - sse / sst


def cms_label(mass):
    """Assign derived resonance window label from invariant mass M (GeV)."""
    if 2.9 <= mass <= 3.3:
        return "J/psi"
    if 9.0 <= mass <= 10.6:
        return "Upsilon"
    if 80.0 <= mass <= 100.0:
        return "Z"
    return "continuum"


def verify_cms(rows, tag, abs_lc_limit):
    """Compute and assert CMS structural properties."""
    X8 = [r[:8] for r in rows]
    _, sh_std, _, _, _ = pca_eig(X8, standardize=True)
    _, sh_raw, _, _, _ = pca_eig(X8, standardize=False)

    z_px1 = [r[1] for r in rows if 80.0 <= r[8] <= 100.0]
    z_px2 = [r[5] for r in rows if 80.0 <= r[8] <= 100.0]
    lo_px1 = [r[1] for r in rows if r[8] < 20.0]
    lo_px2 = [r[5] for r in rows if r[8] < 20.0]
    r_z = pearson_r(z_px1, z_px2)
    r_lo = pearson_r(lo_px1, lo_px2)

    s1 = [r[0] ** 2 - (r[1] ** 2 + r[2] ** 2 + r[3] ** 2) for r in rows]
    s2 = [r[4] ** 2 - (r[5] ** 2 + r[6] ** 2 + r[7] ** 2) for r in rows]
    med_s1 = median(s1)
    med_s2 = median(s2)
    med_a1 = median([abs(v) for v in s1])
    med_a2 = median([abs(v) for v in s2])
    med_rel1 = median([abs(v) / (r[0] ** 2) for v, r in zip(s1, rows)])
    med_rel2 = median([abs(v) / (r[4] ** 2) for v, r in zip(s2, rows)])

    pair_diff1 = abs(sh_raw[4] - sh_raw[5]) / sh_raw[4]
    pair_diff2 = abs(sh_raw[6] - sh_raw[7]) / sh_raw[6]

    print(f"  [{tag}] n={len(rows)}")
    print(f"    std shares : {[round(x, 4) for x in sh_std]}")
    print(f"    raw shares : {[round(x, 4) for x in sh_raw]} (pair diffs {pair_diff1:.3f}, {pair_diff2:.3f})")
    print(f"    corr(px1,px2): Z={r_z:.4f}, M<20={r_lo:.4f}")
    print(
        f"    light-cone: signed_med=({med_s1:.2e}, {med_s2:.2e}), "
        f"abs_med=({med_a1:.2e}, {med_a2:.2e}) GeV^2, rel_med=({med_rel1:.2e}, {med_rel2:.2e})"
    )

    assert sh_std[0] < 0.20, f"[{tag}] max std share {sh_std[0]:.4f} >= 0.20"
    assert pair_diff1 < 0.05 and pair_diff2 < 0.05, (
        f"[{tag}] raw transverse pairs not near-equal: {pair_diff1:.4f}, {pair_diff2:.4f}"
    )
    assert r_z < -0.50, f"[{tag}] Z corr(px1, px2)={r_z:.4f} not < -0.50"
    assert abs(r_lo) < 0.20, f"[{tag}] M<20 corr(px1, px2)={r_lo:.4f} not near zero"
    assert med_rel1 < 1e-4 and med_rel2 < 1e-4, f"[{tag}] relative E^2-p^2 too large"
    assert med_a1 < abs_lc_limit and med_a2 < abs_lc_limit, (
        f"[{tag}] abs median E^2-p^2 ({med_a1:.2e}, {med_a2:.2e}) >= {abs_lc_limit}"
    )


def build_cms():
    """Fetch, subsample, write, and verify docs/high-density-viz/data/cms-dielectron.csv."""
    print("=== 1. CMS dielectron (CERN Open Data 304) ===")
    src = cached("dielectron.csv", CMS_URL)
    need = ["E1", "px1", "py1", "pz1", "E2", "px2", "py2", "pz2", "M", "Q1", "Q2"]
    full_rows = []
    raw_count = 0
    with src.open("r", encoding="utf-8") as fh:
        rd = csv.reader(fh)
        cols = [h.strip() for h in next(rd)]
        idxs = [cols.index(c) for c in need]
        for r in rd:
            raw_count += 1
            try:
                vals = [float(r[i]) for i in idxs]
            except ValueError:
                continue
            if not all(math.isfinite(v) for v in vals):
                continue
            q1q2 = int(round(vals[9])) * int(round(vals[10]))
            assert q1q2 in (-1, 1), f"unexpected Q1*Q2: {q1q2}"
            full_rows.append(vals[:9] + [q1q2, cms_label(vals[8])])

    assert raw_count == 100000, f"expected 100000 raw rows, got {raw_count}"
    assert len(full_rows) == 99915, f"expected 99915 clean rows, got {len(full_rows)}"
    verify_cms(full_rows, "CMS full 99,915", abs_lc_limit=5e-3)

    z_idx = [i for i, r in enumerate(full_rows) if r[10] == "Z"]
    nz_idx = [i for i, r in enumerate(full_rows) if r[10] != "Z"]
    assert len(z_idx) == 7936, f"expected 7936 Z events, got {len(z_idx)}"

    rng = random.Random(SEED_CMS)
    picked = sorted(rng.sample(z_idx, 3000) + rng.sample(nz_idx, 12000))
    sub_rows = [full_rows[i] for i in picked]

    out = OUT / "cms-dielectron.csv"
    header = ["E1", "px1", "py1", "pz1", "E2", "px2", "py2", "pz2", "M", "Q1Q2", "label"]
    with out.open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh, lineterminator="\n")
        w.writerow(header)
        for r in sub_rows:
            w.writerow([fmt_dec(v, 4) for v in r[:9]] + [str(r[9]), r[10]])

    # Re-read shipped CSV and verify post-rounding values
    shipped = []
    with out.open("r", encoding="utf-8") as fh:
        rd = csv.reader(fh)
        assert next(rd) == header
        for r in rd:
            shipped.append([float(v) for v in r[:9]] + [int(r[9]), r[10]])
    assert len(shipped) == 15000
    counts = {k: sum(1 for r in shipped if r[10] == k) for k in ("J/psi", "Upsilon", "Z", "continuum")}
    q_counts = {q: sum(1 for r in shipped if r[9] == q) for q in (-1, 1)}
    print(f"  wrote {out.relative_to(ROOT)} ({out.stat().st_size:,} B), labels={counts}, Q1Q2={q_counts}")
    verify_cms(shipped, "CMS shipped 15,000", abs_lc_limit=5e-2)


def verify_covertype(rows, tag):
    """Compute and assert Covertype hillshade-sphere and PCA checks."""
    X8 = [[float(v) for v in r[:8]] for r in rows]
    _, sh_std, evecs, _, _ = pca_eig(X8, standardize=True)
    pc8 = evecs[-1]
    hs_sq = sum(pc8[k] ** 2 for k in (5, 6, 7))

    Xd = []
    for r in rows:
        a = math.radians(r[1])
        s = math.radians(r[2])
        Xd.append([1.0, math.cos(s), math.sin(s) * math.cos(a), math.sin(s) * math.sin(a)])
    r2s = [ols_r2(Xd, [float(r[k]) for r in rows]) for k in (5, 6, 7)]

    print(f"  [{tag}] n={len(rows)}")
    print(f"    std shares    : {[round(x, 5) for x in sh_std]}")
    print(f"    PC8 loadings  : {[round(x, 4) for x in pc8]} (hillshade sq sum={hs_sq:.4f})")
    print(f"    Hillshade R^2 : 9am={r2s[0]:.5f}, noon={r2s[1]:.5f}, 3pm={r2s[2]:.5f}")

    assert all(r2 > 0.99 for r2 in r2s), f"[{tag}] hillshade R^2 <= 0.99: {r2s}"
    assert sh_std[-1] < 0.01, f"[{tag}] smallest PC share {sh_std[-1]:.5f} >= 0.01"
    assert hs_sq > 0.80, f"[{tag}] PC8 hillshade loading sq sum {hs_sq:.4f} <= 0.80"


def build_covertype():
    """Fetch, stratify, write, and verify docs/high-density-viz/data/covertype-terrain.csv."""
    print("\n=== 2. Forest Covertype, terrain columns (UCI #31) ===")
    src = cached("covertype.zip", COVERTYPE_URL)
    sel = [0, 1, 2, 3, 4, 6, 7, 8]
    full_rows = []
    with zipfile.ZipFile(src) as zf:
        with gzip.open(io.BytesIO(zf.read("covtype.data.gz")), "rt", encoding="ascii") as gf:
            for line in gf:
                if not line.strip():
                    continue
                parts = [int(x) for x in line.strip().split(",")]
                assert len(parts) == 55, f"expected 55 cols, got {len(parts)}"
                wilds = [i + 1 for i, v in enumerate(parts[10:14]) if v == 1]
                assert len(wilds) == 1, f"invalid wilderness one-hot: {parts[10:14]}"
                full_rows.append([parts[i] for i in sel] + [parts[54], wilds[0]])

    assert len(full_rows) == 581012, f"expected 581012 rows, got {len(full_rows)}"
    by_cls = {c: [] for c in range(1, 8)}
    for idx, r in enumerate(full_rows):
        by_cls[r[8]].append(idx)
    print("  full class counts:", {c: len(v) for c, v in by_cls.items()})
    verify_covertype(full_rows, "Covertype full 581,012")

    floor = 300
    rem = 15000 - 7 * floor
    over = {c: max(0, len(by_cls[c]) - floor) for c in range(1, 8)}
    tot_over = sum(over.values())
    quotas = {c: floor + int(rem * over[c] / tot_over) for c in range(1, 8)}
    left = 15000 - sum(quotas.values())
    rems = sorted(
        range(1, 8),
        key=lambda c: (rem * over[c] / tot_over) - int(rem * over[c] / tot_over),
        reverse=True,
    )
    for c in rems[:left]:
        quotas[c] += 1
    assert sum(quotas.values()) == 15000

    rng = random.Random(SEED_COVERTYPE)
    picked = []
    for c in range(1, 8):
        picked.extend(rng.sample(by_cls[c], quotas[c]))
    picked.sort()
    sub_rows = [full_rows[i] for i in picked]

    out = OUT / "covertype-terrain.csv"
    header = [
        "Elevation",
        "Aspect",
        "Slope",
        "Horizontal_Distance_To_Hydrology",
        "Vertical_Distance_To_Hydrology",
        "Hillshade_9am",
        "Hillshade_Noon",
        "Hillshade_3pm",
        "Cover_Type",
        "Wilderness_Area",
    ]
    with out.open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh, lineterminator="\n")
        w.writerow(header)
        w.writerows(sub_rows)

    shipped = []
    with out.open("r", encoding="utf-8") as fh:
        rd = csv.reader(fh)
        assert next(rd) == header
        for r in rd:
            shipped.append([int(x) for x in r])
    assert len(shipped) == 15000
    ship_counts = {c: sum(1 for r in shipped if r[8] == c) for c in range(1, 8)}
    wild_counts = {w_id: sum(1 for r in shipped if r[9] == w_id) for w_id in range(1, 5)}
    print(
        f"  wrote {out.relative_to(ROOT)} ({out.stat().st_size:,} B), "
        f"classes={ship_counts}, wilderness={wild_counts}"
    )
    verify_covertype(shipped, "Covertype shipped 15,000")


def verify_gas_turbine(rows, tag):
    """Compute and assert Gas Turbine PCA/TEY and 2013->2014 NOx drop checks."""
    X8 = [r[:8] for r in rows]
    ev, sh, evecs, means, stds = pca_eig(X8, standardize=True)
    pc1 = evecs[0]
    scores1 = [
        sum(((r[j] - means[j]) / stds[j]) * pc1[j] for j in range(8)) for r in X8
    ]
    tey = [r[8] for r in rows]
    r_tey = pearson_r(scores1, tey)

    cols8 = ["AT", "AP", "AH", "AFDP", "GTEP", "TIT", "TAT", "CDP"]
    top4 = {cols8[i] for i in sorted(range(8), key=lambda i: abs(pc1[i]), reverse=True)[:4]}
    yr_nox = {}
    for yr in range(2011, 2016):
        vals = [r[10] for r in rows if r[11] == yr]
        yr_nox[yr] = sum(vals) / len(vals)
    drop = yr_nox[2013] - yr_nox[2014]

    print(f"  [{tag}] n={len(rows)}")
    print(f"    std evals    : {[round(x, 4) for x in ev]}")
    print(f"    PC1 loadings : {dict(zip(cols8, [round(x, 4) for x in pc1]))}")
    print(f"    |corr(PC1,TEY)| = {abs(r_tey):.5f}")
    print(f"    yearly mean NOX: " + ", ".join(f"{y}:{m:.2f}" for y, m in yr_nox.items()) + f" (2013->2014 drop {drop:.2f})")

    assert top4 == {"GTEP", "TIT", "CDP", "AFDP"}, f"[{tag}] unexpected PC1 top 4: {top4}"
    for name in top4:
        assert abs(pc1[cols8.index(name)]) > 0.35, f"[{tag}] low loading on {name}"
    assert abs(r_tey) > 0.90, f"[{tag}] |corr(PC1, TEY)|={abs(r_tey):.4f} <= 0.90"
    assert 7.0 <= drop <= 13.0, f"[{tag}] 2013->2014 NOX drop {drop:.2f} outside [7, 13]"


def build_gas_turbine():
    """Fetch, format, write, and verify docs/high-density-viz/data/gas-turbine.csv."""
    print("\n=== 3. Gas turbine CO and NOx emissions (UCI #551) ===")
    src = cached("gas_turbine.zip", GAS_TURBINE_URL)
    cols = ["AT", "AP", "AH", "AFDP", "GTEP", "TIT", "TAT", "CDP", "TEY", "CO", "NOX"]
    dps = [2, 1, 1, 3, 2, 1, 2, 3, 2, 3, 2]
    full_rows = []
    with zipfile.ZipFile(src) as zf:
        for yr in range(2011, 2016):
            rd = csv.reader(io.StringIO(zf.read(f"gt_{yr}.csv").decode("utf-8")))
            hdr = [h.strip() for h in next(rd)]
            imap = [hdr.index(c) for c in cols]
            for r in rd:
                vals = [float(r[i]) for i in imap]
                assert all(math.isfinite(v) for v in vals)
                full_rows.append(vals + [yr])

    assert len(full_rows) == 36733, f"expected 36733 rows, got {len(full_rows)}"
    verify_gas_turbine(full_rows, "Gas turbine raw 36,733")

    out = OUT / "gas-turbine.csv"
    header = cols + ["year"]
    with out.open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh, lineterminator="\n")
        w.writerow(header)
        for r in full_rows:
            w.writerow([fmt_dec(r[j], dps[j]) for j in range(11)] + [str(r[11])])

    shipped = []
    with out.open("r", encoding="utf-8") as fh:
        rd = csv.reader(fh)
        assert next(rd) == header
        for r in rd:
            shipped.append([float(v) for v in r[:11]] + [int(r[11])])
    assert len(shipped) == 36733
    print(f"  wrote {out.relative_to(ROOT)} ({out.stat().st_size:,} B)")
    verify_gas_turbine(shipped, "Gas turbine shipped 36,733")


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    build_cms()
    build_covertype()
    build_gas_turbine()


if __name__ == "__main__":
    main()
