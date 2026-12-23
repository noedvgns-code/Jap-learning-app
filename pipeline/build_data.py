"""Produit les extraits de data/ à partir des sources vérifiées."""
import csv
import gzip
import io
import json
import re

import programme
import sources_io as src
from fetch import ROOT

DATA = ROOT / "data"
# Traductions faites pour le projet, depuis l'anglais, quand JMdict n'a pas de français ou qu'il trompe
FRENCH = json.loads((ROOT / "content" / "french.json").read_text("utf-8"))
MAX_SENTENCE = 40
FORMS = json.loads((ROOT / "content/forms.json").read_text("utf-8"))
KANA = [chr(c) for c in (*range(0x3041, 0x3097), *range(0x30A1, 0x30FB), 0x30FC)]
KANJI_RE = re.compile(r"[㐀-鿿々]")


def choose(ident: str, kanji: list[str], kana: list[str]) -> tuple[list[str], list[str]]:
    """content/forms.json met en tête l'écriture et la lecture à montrer, parmi celles du dictionnaire
    seulement. Un troisième élément « kana » : le mot se montre en kana."""
    out = []
    for forms_, want in zip((kanji, kana), FORMS.get(ident, (None, None))[:2]):
        if want and want not in forms_:
            raise SystemExit(f"content/forms.json : {want} n'est pas une forme de {ident} ({'、'.join(forms_)})")
        out.append([want, *(f for f in forms_ if f != want)] if want else forms_)
    return out[0], out[1]


def forms(entry: dict) -> tuple[list[str], list[str]]:
    """Écritures et lectures usuelles ; les formes rares ou fautives restent dans le dictionnaire complet."""
    rare = {"rK", "sK", "iK", "oK", "ok", "sk", "ik", "rk"}
    kanji = [k["text"] for k in entry["kanji"] if not rare & set(k["tags"])]
    kana = [k["text"] for k in entry["kana"] if not rare & set(k["tags"])]
    return kanji, kana


def word(entry: dict, level: str | None) -> dict:
    kanji, kana = choose(entry["id"], *forms(entry))
    fr, source = src.jmdict_fr().get(entry["id"], []), "jmdict"
    if entry["id"] in FRENCH:
        fr, source = [FRENCH[entry["id"]]], "generated"
    return {
        "id": entry["id"],
        "kanji": kanji,
        "kana": kana,
        "pos": sorted({p for s in entry["sense"] for p in s["partOfSpeech"]}),
        "usually_kana": "uk" in entry["sense"][0]["misc"] or "kana" in FORMS.get(entry["id"], ()),
        "fr": fr,
        "fr_source": source if fr else None,
        "en": ["; ".join(g["text"] for g in s["gloss"]) for s in entry["sense"]],
        "level": level,
    }


def write(name: str, value) -> None:
    body = ",\n".join(json.dumps(v, ensure_ascii=False, separators=(",", ":")) for v in value)
    (DATA / name).write_text(f"[\n{body}\n]\n", "utf-8")


def main() -> None:
    DATA.mkdir(exist_ok=True)
    jm = src.jmdict()
    levels: dict[str, str] = {}
    missing = []
    for r in src.jlpt():  # du plus facile au plus difficile : le premier niveau gagne
        if r["jmdict_seq"] in jm:
            levels.setdefault(r["jmdict_seq"], r["level"])
        else:
            missing.append(f"{r['kana']} {r['kanji']} ({r['level']})")
    # Mots enseignés hors des listes JLPT (conversation, vie pratique)
    taught = {i for ids in programme.build()[0].values() for i in ids}
    # Objets à toucher dans les décors
    shown = {o["w"] for f in (ROOT / "content" / "places").glob("*.json") for o in json.loads(f.read_text("utf-8"))["objects"]}
    taught |= shown
    for i in sorted(taught - levels.keys()):
        levels[i] = None
    write("words.json", [word(jm[i], lv) for i, lv in levels.items()])

    untranslated = [i for i in taught if i not in src.jmdict_fr() and i not in FRENCH]
    if untranslated:
        raise SystemExit(f"mots enseignés sans français : {untranslated}")

    kd, st = src.kanjidic(), src.strokes()
    in_words = {c for i in levels for f in forms(jm[i])[0] for c in KANJI_RE.findall(f)}
    base = {c for c, k in kd.items() if k["misc"]["jlptLevel"] in (3, 4)}
    chosen = sorted(c for c in in_words | base if c in kd and c in st)
    rows = []
    for c in chosen:
        k = kd[c]
        groups = (k.get("readingMeaning") or {}).get("groups", [])
        rows.append({
            "k": c,
            "strokes": len(st[c]),
            "grade": k["misc"]["grade"],
            "old_jlpt": k["misc"]["jlptLevel"],
            "on": [r["value"] for g in groups for r in g["readings"] if r["type"] == "ja_on"],
            "kun": [r["value"] for g in groups for r in g["readings"] if r["type"] == "ja_kun"],
            "fr": [m["value"] for g in groups for m in g["meanings"] if m["lang"] == "fr"],
            "en": [m["value"] for g in groups for m in g["meanings"] if m["lang"] == "en"],
        })
    write("kanji.json", rows)
    write("strokes.json", [[c, st[c]] for c in [*(k for k in KANA if k in st), *chosen]])

    buf = io.StringIO()
    out = csv.writer(buf, delimiter="\t", lineterminator="\n", quoting=csv.QUOTE_NONE, escapechar="\\")
    n = fr = 0
    for row in src.native_sentences(MAX_SENTENCE):
        out.writerow(row)
        n += 1
        fr += bool(row[3])
    # mtime=0 : même contenu, même fichier
    (DATA / "natives.tsv.gz").write_bytes(gzip.compress(buf.getvalue().encode("utf-8"), 9, mtime=0))

    print(f"mots {len(levels)} (sans français : {sum(i not in src.jmdict_fr() for i in levels)}), absents de JMdict : {missing}")
    print(f"kanji {len(rows)} (sans français : {sum(not r['fr'] for r in rows)}), sans tracé : {sorted(in_words - set(chosen))}")
    print(f"kana sans tracé : {[k for k in KANA if k not in st]}")
    print(f"phrases de natifs {n}, dont {fr} avec traduction française")


if __name__ == "__main__":
    main()
