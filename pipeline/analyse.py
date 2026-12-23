"""Analyse des phrases pour checks/. JSON sur stdin, JSON sur stdout.

Entrée  : {"sentences": [{"id", "text"}], "words": [id JMdict]}
Sortie  : {"sentences": {id: {"tokens", "grammar"}}, "words": {id: {"pairs", "gloss"}}}
"""
import hashlib
import json
import os
import sys
from pathlib import Path

import grammar
import sources_io as src
from fetch import CACHE, load_sources

# Mots grammaticaux : couverts par les points de grammaire, pas par le vocabulaire.
FUNCTION = ("助詞", "助動詞", "補助記号", "空白", "記号", "接頭辞", "接尾辞・名詞的", "接尾辞・形状詞的")


def hiragana(s: str) -> str:
    return "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in s)


def pairs(entry: dict) -> list[list[str]]:
    """Couples écriture/lecture admis par JMdict."""
    out = [[k["text"], k["text"]] for k in entry["kana"]]
    for r in entry["kana"]:
        for k in entry["kanji"]:
            if "*" in r["appliesToKanji"] or k["text"] in r["appliesToKanji"]:
                out.append([k["text"], r["text"]])
    return [[w, hiragana(r)] for w, r in out]


def word_index() -> dict:
    """Couples et premier sens de chaque mot. Gardé en cache, car JMdict entier est long à relire.

    Le nom du fichier porte l'empreinte de JMdict et celle de ce script : jamais périmé.
    """
    code = hashlib.sha256(Path(__file__).read_bytes() + Path(src.__file__).read_bytes()).hexdigest()[:8]
    path = CACHE / f"index-{load_sources()['jmdict_en']['sha256'][:12]}-{code}.json"
    if path.exists():
        return json.loads(path.read_text("utf-8"))
    index = {i: {"pairs": pairs(e), "gloss": e["sense"][0]["gloss"][0]["text"]} for i, e in src.jmdict().items()}
    tmp = path.with_suffix(f".{os.getpid()}.tmp")
    tmp.write_text(json.dumps(index, ensure_ascii=False), "utf-8")
    tmp.replace(path)
    return index


def main() -> None:
    data = json.load(sys.stdin)
    tokenize, compiled, index = grammar.make_tokenizer(), grammar.load(), word_index()
    sentences = {}
    for s in data["sentences"]:
        toks = tokenize(s["text"])
        sentences[s["id"]] = {
            "tokens": [
                {
                    "surface": t.surface, "dict": t.dict, "reading": hiragana(t.reading),
                    "pos": t.pos, "begin": t.begin, "end": t.end,
                    "content": not t.pos.startswith(FUNCTION),
                }
                for t in toks
            ],
            "grammar": grammar.detect(toks, compiled),
        }
    words = {i: index[i] for i in data["words"] if i in index}
    json.dump({"sentences": sentences, "words": words}, sys.stdout, ensure_ascii=False)


if __name__ == "__main__":
    main()
