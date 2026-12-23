"""Construit content/programme.json : mots et kanji de chaque leçon, avec identifiants JMdict.

Refuse d'écrire si un mot est introuvable ou ambigu, enseigné deux fois,
ou si un mot N5/N4 a été oublié.
"""
import json
import sys

import sources_io as src
from fetch import ROOT

WORDS = ROOT / "content" / "words-by-lesson.txt"
CHOICES = ROOT / "content" / "word-choices.json"


def read_allocation() -> dict[str, list[str]]:
    out = {}
    for line in WORDS.read_text("utf-8").splitlines():
        if line and not line.startswith("#"):
            key, *words = line.split()
            out[key] = words
    return out


def resolver():
    jm = src.jmdict()
    by_form: dict[str, list[str]] = {}
    for i, e in jm.items():
        for f in {k["text"] for k in e["kanji"] + e["kana"]}:
            by_form.setdefault(f, []).append(i)
    listed = {}
    for r in src.jlpt():
        if r["level"] in ("N5", "N4"):
            for key in {r["kanji"] or r["kana"], f"{r['kanji'] or r['kana']}/{r['kana']}", r["kana"]}:
                listed.setdefault(key, set()).add(r["jmdict_seq"])
    choices = json.loads(CHOICES.read_text("utf-8")) if CHOICES.exists() else {}

    def resolve(token: str) -> list[str]:
        if token in choices:
            return [choices[token]]
        if len(listed.get(token, ())) == 1:
            return list(listed[token])
        form, _, kana = token.partition("/")
        ids = [i for i in by_form.get(form, []) if not kana or any(k["text"] == kana for k in jm[i]["kana"])]
        if len(ids) > 1:
            common = [i for i in ids if i in src.common_ids()]
            ids = common or ids
        return ids

    return resolve


def build(verbose: bool = False):
    jm, resolve = src.jmdict(), resolver()
    n54 = {r["jmdict_seq"]: r["kanji"] or r["kana"] for r in src.jlpt() if r["level"] in ("N5", "N4")}
    seen: dict[str, str] = {}
    lessons, unknown, ambiguous, repeated = {}, [], [], []
    for lesson, tokens in read_allocation().items():
        ids = []
        for t in tokens:
            found = resolve(t)
            if not found:
                unknown.append(f"{lesson} {t}")
            elif len(found) > 1:
                ambiguous.append((lesson, t, found))
            elif found[0] in seen:
                repeated.append(f"{t} : {seen[found[0]]} puis {lesson}")
            else:
                seen[found[0]] = lesson
                ids.append(found[0])
        lessons[lesson] = ids
    forgotten = [w for i, w in n54.items() if i not in seen]
    return lessons, unknown, ambiguous, repeated, forgotten, jm


PLAN = ROOT / "content" / "programme.txt"
TO_WRITE = ROOT / "content" / "kanji-to-write.txt"
OUT = ROOT / "content" / "programme.json"
PLACES = {
    "sanctuaire de quartier": "sanctuaire", "salle de classe": "salle-de-classe", "rue de quartier": "rue-de-quartier",
    "toit d'immeuble": "toit", "marché aux poissons": "marche-aux-poissons", "konbini": "konbini",
    "quai de gare de campagne": "quai-de-gare", "intérieur de train": "train", "shōtengai": "shotengai",
    "librairie de Jinbōchō": "librairie", "plage d'Okinawa": "plage", "salon de thé": "salon-de-the",
    "ruelle d'izakaya": "ruelle-izakaya", "yatai": "yatai", "temple de montagne": "temple",
    "festival d'été": "festival", "sentō": "sento", "grande avenue de Tokyo la nuit": "tokyo-nuit",
    "réception d'hôtel": "reception-hotel", "chambre de ryokan": "ryokan", "port d'Hokkaidō sous la neige": "port-hokkaido",
}


def plan() -> list[dict]:
    grammar = json.loads((ROOT / "content" / "grammar.json").read_text("utf-8"))
    out, module = [], ""
    for line in PLAN.read_text("utf-8").splitlines():
        if not line or line.startswith("# "):
            continue
        if line.startswith("#"):
            module = line[1:].split("|")[0]
            continue
        title, place, situation, titles, kanji = line.split("|")
        lid = f"L{len(out) + 1:02d}"
        points = [g for g in grammar if g["lesson"] == lid]
        if [g["title"] for g in points] != titles.split(" ; "):
            raise SystemExit(f"{lid} : grammar.json et programme.txt ne concordent pas")
        out.append({"id": lid, "module": module, "title": title, "place": PLACES[place], "situation": situation,
                    "kanji": kanji.split(), "grammar": [g["id"] for g in points]})
    return out


def main() -> None:
    lessons, unknown, ambiguous, repeated, forgotten, jm = build()
    rows = [{**p, "words": lessons[p["id"]]} for p in plan()]
    kanji = [k for r in rows for k in r["kanji"]]
    write = [c for line in TO_WRITE.read_text("utf-8").split() for c in line]
    base = {c for c, k in src.kanjidic().items() if k["misc"]["jlptLevel"] in (3, 4)}
    problems = [
        *(f"mot introuvable : {w}" for w in unknown),
        *(f"mot ambigu : {l} {t} {f}" for l, t, f in ambiguous),
        *(f"mot enseigné deux fois : {w}" for w in repeated),
        *(f"mot N5/N4 oublié : {w}" for w in forgotten),
        *(f"kanji en double : {k}" for k in set(kanji) if kanji.count(k) > 1),
        *(f"kanji de base oublié : {k}" for k in base - set(kanji)),
        *(f"kanji à écrire hors programme : {k}" for k in set(write) - set(kanji)),
    ]
    if len(write) != 100 or len(set(write)) != 100:
        problems.append(f"{len(set(write))} kanji à écrire au lieu de 100")
    if problems:
        sys.exit("\n".join(problems))
    body = ",\n".join(json.dumps(r, ensure_ascii=False) for r in rows)
    OUT.write_text(f"[\n{body}\n]\n", "utf-8")
    print(f"{len(rows)} leçons, {sum(len(r['words']) for r in rows)} mots, {len(kanji)} kanji dont {len(write)} à écrire, "
          f"{sum(len(r['grammar']) for r in rows)} points de grammaire")


if __name__ == "__main__":
    main()
