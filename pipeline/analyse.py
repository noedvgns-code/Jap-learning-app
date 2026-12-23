"""Analyse des phrases pour checks/. JSON sur stdin, JSON sur stdout.

Entrée  : {"sentences": [{"id", "text"}], "words": [id JMdict]}
Sortie  : {"sentences": {id: {"tokens", "grammar"}}, "words": {id: {"pairs", "gloss"}}}
"""
import json
import sys

import grammar
import sources_io as src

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


def main() -> None:
    data = json.load(sys.stdin)
    tokenize, compiled, jm = grammar.make_tokenizer(), grammar.load(), src.jmdict()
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
    words = {
        i: {"pairs": pairs(jm[i]), "gloss": jm[i]["sense"][0]["gloss"][0]["text"]}
        for i in data["words"] if i in jm
    }
    json.dump({"sentences": sentences, "words": words}, sys.stdout, ensure_ascii=False)


if __name__ == "__main__":
    main()
