#!/usr/bin/env python3
"""Fetch the Monster's character table from the GAP Character Table Library
(Thomas Breuer, ctbllib; the table's origin line reads "ATLAS of finite groups")
and write docs/modular-forms/data/12-monster-characters.json with:

  degrees       all 194 irreducible degrees chi_k(1), as decimal strings
  classes       the first six classes in ATLAS order, 1A 2A 2B 3A 3B 3C,
                with their centraliser orders as printed in the table
  heads         chi_1 .. chi_8 on those six classes (integers)

Usage: python3 scripts/mf-12-monster-characters.py
"""
import io, json, os, re, tarfile, urllib.request

URL = "https://www.math.rwth-aachen.de/~Thomas.Breuer/ctbllib/ctbllib-1.3.11.tar.gz"
OUT = os.path.join(os.path.dirname(__file__), "..", "docs", "modular-forms", "data", "12-monster-characters.json")
CLASS_NAMES = ["1A", "2A", "2B", "3A", "3B", "3C"]
HEADS = 8


def top_level_lists(s, start):
    """Split the GAP list beginning at s[start] == '[' into its top-level items."""
    assert s[start] == "["
    depth, item, items, i = 0, "", [], start
    while True:
        ch = s[i]
        if ch == "[":
            depth += 1
            if depth > 1:
                item += ch
        elif ch == "]":
            depth -= 1
            if depth == 0:
                items.append(item)
                return items, i + 1
            item += ch
        elif ch == "," and depth == 1:
            items.append(item)
            item = ""
        else:
            item += ch
        i += 1


def main():
    raw = urllib.request.urlopen(URL, timeout=120).read()
    with tarfile.open(fileobj=io.BytesIO(raw), mode="r:gz") as tar:
        member = next(m for m in tar.getmembers() if m.name.endswith("data/ctomonst.tbl"))
        text = tar.extractfile(member).read().decode("latin-1")
    body = text[text.index('MOT("M",'):]
    body = re.sub(r"\s+", "", body)
    # MOT(name, [text], [centralizers], [powermaps], [irreducibles], ...)
    pos = body.index("[", len('MOT("M",'))
    _, pos = top_level_lists(body, pos)          # text
    pos = body.index("[", pos)
    cents, pos = top_level_lists(body, pos)      # centraliser orders
    pos = body.index("[", pos)
    _, pos = top_level_lists(body, pos)          # power maps
    pos = body.index("[", pos)
    irr, pos = top_level_lists(body, pos)        # irreducibles
    chars = [c[1:-1].split(",") for c in irr]
    assert len(chars) == 194, len(chars)
    # A Galois conjugate is stored as GALOIS,[k,m]: same degree as character k.
    degrees = []
    for c in chars:
        if c[0] == "GALOIS":
            degrees.append(degrees[int(c[1].strip("[")) - 1])
        else:
            degrees.append(int(c[0]))
    order = int(cents[0])
    assert sum(d * d for d in degrees) == order, "sum of squared degrees != |M|"
    heads = [[int(v) for v in c[:len(CLASS_NAMES)]] for c in chars[:HEADS]]
    data = {
        "source": "GAP Character Table Library ctbllib 1.3.11, data/ctomonst.tbl, table \"M\" (origin: ATLAS of finite groups)",
        "url": URL,
        "order": str(order),
        "classes": [{"name": n, "centraliser": cents[i]} for i, n in enumerate(CLASS_NAMES)],
        "heads": heads,
        "degrees": [str(d) for d in degrees],
    }
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print("wrote", os.path.normpath(OUT), "with", len(degrees), "degrees; sum of squares = |M| checked")


if __name__ == "__main__":
    main()
