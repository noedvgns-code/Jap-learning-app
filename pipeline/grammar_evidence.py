"""Compte chaque point de grammaire dans les phrases de natifs → data/grammar-evidence.json.

Sert de preuve que la forme existe, et de réserve d'exemples pour les rédacteurs.
Un exemple n'est qu'un candidat : il reste à relire avant tout usage.
"""
import gzip
import json
from collections import defaultdict
from multiprocessing import Pool

import grammar
from fetch import ROOT

KEEP = 12


def work(rows):
    tokenize, compiled = grammar.make_tokenizer(), grammar.load()
    return [(i, len(text), {h["id"] for h in grammar.detect(tokenize(text), compiled)}) for i, text in rows]


def main():
    with gzip.open(ROOT / "data" / "natives.tsv.gz", "rt", encoding="utf-8") as f:
        rows = [(r[0], r[2]) for r in (line.split("\t") for line in f)]
    found = defaultdict(list)
    with Pool() as pool:
        for chunk in pool.map(work, [rows[k::16] for k in range(16)]):
            for i, length, ids in chunk:
                for g in ids:
                    found[g].append((length, int(i)))
    points = json.loads(grammar.GRAMMAR.read_text("utf-8"))
    out = []
    for p in points:
        if p["detect"]:
            hits = sorted(x for x in found[p["id"]] if x[0] >= 7)
            out.append({"id": p["id"], "count": len(found[p["id"]]), "candidates": [str(i) for _, i in hits[:KEEP]]})
    body = ",\n".join(json.dumps(o) for o in out)
    (ROOT / "data" / "grammar-evidence.json").write_text(f"[\n{body}\n]\n", "utf-8")
    rare = [f"{o['id']} ({o['count']})" for o in out if o["count"] < 20]
    print(f"{len(out)} formes cherchées dans {len(rows)} phrases ; moins de 20 occurrences : {', '.join(rare) or 'aucune'}")


if __name__ == "__main__":
    main()
