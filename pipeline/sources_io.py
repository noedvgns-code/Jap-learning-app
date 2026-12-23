"""Lecture des sources brutes mises en cache par fetch.py."""
import bz2
import csv
import io
import json
import re
import tarfile
import zipfile
from functools import lru_cache

from fetch import ROOT, fetch

LEVELS = ("n5", "n4", "n3")


def _zip_json(name: str) -> dict:
    with zipfile.ZipFile(fetch(name)) as z:
        return json.loads(z.read(z.namelist()[0]))


@lru_cache
def jmdict() -> dict[str, dict]:
    # 9999999 n'est pas un mot : JMdict y note sa date de création.
    return {w["id"]: w for w in _zip_json("jmdict_en")["words"] if w["id"] != "9999999"}


@lru_cache
def jmdict_fr() -> dict[str, list[str]]:
    """Sens français par entrée. JMdict n'aligne pas les sens entre langues."""
    out = {}
    for w in _zip_json("jmdict_fr")["words"]:
        out[w["id"]] = ["; ".join(g["text"] for g in s["gloss"]) for s in w["sense"] if s["gloss"]]
    return out


@lru_cache
def common_ids() -> frozenset[str]:
    return frozenset(w["id"] for w in _zip_json("jmdict_common")["words"])


@lru_cache
def kanjidic() -> dict[str, dict]:
    return {c["literal"]: c for c in _zip_json("kanjidic")["characters"]}


def jlpt() -> list[dict]:
    """Listes JLPT, avec les identifiants JMdict corrigés (voir jlpt_corrections.json)."""
    fixes = json.loads((ROOT / "pipeline" / "jlpt_corrections.json").read_text("utf-8"))
    wrong = {"しかる": "1394730", "そう": "1006610"}  # homographes : ne corriger que la ligne fautive
    rows = []
    for level in LEVELS:
        with fetch(f"jlpt_{level}").open(encoding="utf-8") as f:
            for r in csv.DictReader(f):
                kana = r["kana"]
                applies = kana in fixes and not (r["kanji"] and kana not in wrong)
                if applies and wrong.get(kana, r["jmdict_seq"]) == r["jmdict_seq"]:
                    if fixes[kana][0] is None:
                        continue
                    r["jmdict_seq"] = fixes[kana][0]
                rows.append({**r, "level": level.upper()})
    return rows


@lru_cache
def strokes() -> dict[str, list[str]]:
    """Tracés KanjiVG, dans l'ordre d'écriture, repère 109 x 109."""
    out = {}
    with tarfile.open(fetch("kanjivg")) as t:
        for m in t:
            hit = re.search(r"/kanji/([0-9a-f]{5})\.svg$", m.name)
            if not hit:
                continue
            svg = t.extractfile(m).read().decode("utf-8")
            paths = re.findall(r'<path id="kvg:[0-9a-f]+-s(\d+)"[^>]*?\sd="([^"]+)"', svg)
            if [int(n) for n, _ in paths] != list(range(1, len(paths) + 1)):
                raise ValueError(f"ordre des traits inattendu : {m.name}")
            out[chr(int(hit[1], 16))] = [d for _, d in paths]
    return out


def _bz2_rows(name: str):
    with bz2.open(fetch(name), "rt", encoding="utf-8") as f:
        for line in f:
            yield line.rstrip("\n").split("\t")


def native_users() -> set[str]:
    """Contributeurs qui déclarent le japonais comme langue maternelle (niveau 5)."""
    with tarfile.open(fetch("tatoeba_users")) as t:
        member = next(m for m in t if m.isfile())
        text = io.TextIOWrapper(t.extractfile(member), encoding="utf-8")
        rows = (line.rstrip("\n").split("\t") for line in text)
        return {r[2] for r in rows if len(r) > 2 and r[0] == "jpn" and r[1] == "5"}


def native_sentences(max_len: int):
    natives = native_users()
    jpn = {r[0]: (r[2], r[3]) for r in _bz2_rows("tatoeba_jpn") if r[3] in natives and len(r[2]) <= max_len}
    links = {}
    for j, f in _bz2_rows("tatoeba_links"):
        if j in jpn:
            links.setdefault(j, f)
    wanted = set(links.values())
    fra = {r[0]: (r[2], r[3]) for r in _bz2_rows("tatoeba_fra") if r[0] in wanted}
    for jid, (text, author) in sorted(jpn.items(), key=lambda x: int(x[0])):
        fid = links.get(jid, "")
        yield jid, author, text, fid if fid in fra else "", *(fra.get(fid, ("", "")))
