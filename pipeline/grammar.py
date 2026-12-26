"""Détection des points de grammaire dans une phrase découpée par Sudachi (mode A).

Un motif est une suite d'éléments séparés par des espaces :
  食べる          forme du dictionnaire ou forme écrite
  =なら           forme écrite exacte
  方=ホウ         forme et lecture
  か#助詞・終助詞  forme et début de la nature grammaticale
  [動詞:連用形]    nature (et forme de conjugaison), quel que soit le mot
  [サ変!一緒]      la même chose, sauf ce mot
  …               n'importe quelle suite de mots, sans changer de phrase
  ^               début de phrase
  !好き/嫌い       le mot qui suit n'est aucun de ceux-là (ne consomme rien)
"""
import json
import re
from dataclasses import dataclass
from functools import lru_cache

from fetch import ROOT

ENDS = ("。", "！", "？", "!", "?")
GRAMMAR = ROOT / "content" / "grammar.json"
SHORT = {"数詞": "名詞・数詞", "サ変": "名詞・普通名詞・サ変可能"}


@dataclass(frozen=True)
class Token:
    surface: str
    dict: str
    reading: str  # katakana, telle que lue dans la phrase
    pos: str  # natures jointes par « ・ »
    form: str
    begin: int
    end: int


def make_tokenizer():
    from sudachipy import Dictionary, SplitMode

    tk = Dictionary().tokenizer()

    def tokens(text: str) -> list[Token]:
        out = []
        for m in tk.tokenize(text, SplitMode.A):
            p = m.part_of_speech()
            pos = "・".join(x for x in p[:4] if x != "*")
            out.append(Token(m.surface(), m.dictionary_form(), m.reading_form(), pos, p[5], m.begin(), m.end()))
        return out

    return tokens


@lru_cache(maxsize=None)
def compile_element(spec: str):
    if spec == "…":
        return None
    if spec == "^":
        return spec
    if spec.startswith("!"):
        return frozenset(spec[1:].split("/"))
    if spec.startswith("["):
        pos, _, form = spec[1:-1].partition(":")
        pos, _, sauf = pos.partition("!")
        if pos == "、":
            return True, lambda t: t.surface == "、"
        pos = SHORT.get(pos, pos)
        return False, lambda t: t.pos.startswith(pos) and t.form.startswith(form) and t.dict != (sauf or None)
    body, _, pos = spec.partition("#")
    if body.startswith("="):
        want = body[1:]
        return True, lambda t: t.surface == want and t.pos.startswith(pos)
    word, _, reading = body.partition("=")
    return True, lambda t: (t.dict == word or t.surface == word) and t.pos.startswith(pos) and (not reading or t.reading == reading)


def match_at(pattern: list, tokens: list[Token], i: int) -> list[int] | None:
    """Indices des mots reconnus par la première correspondance commençant à i (sans ceux de « … »)."""
    if not pattern:
        return []
    head, rest = pattern[0], pattern[1:]
    if head == "^":
        return match_at(rest, tokens, i) if i == 0 or tokens[i - 1].surface in ENDS else None
    if isinstance(head, frozenset):
        return None if i < len(tokens) and tokens[i].dict in head else match_at(rest, tokens, i)
    if head is None:
        for j in range(i, len(tokens)):
            if tokens[j].surface in ENDS:
                return None
            if (found := match_at(rest, tokens, j)) is not None:
                return found
        return None
    if i < len(tokens) and head[1](tokens[i]):
        found = match_at(rest, tokens, i + 1)
        return None if found is None else [i, *found]
    return None


def load() -> list[tuple[str, list[list]]]:
    points = json.loads(GRAMMAR.read_text("utf-8"))
    return [(p["id"], [[compile_element(e) for e in pat.split()] for pat in p["detect"]]) for p in points if p["detect"]]


def detect(tokens: list[Token], compiled) -> list[dict]:
    """Toutes les occurrences. `tokens` : mots reconnus ; `literal` : ceux que le motif nomme
    (dans « [名詞] です », seul です fait partie de la forme). Repérés par leur position."""
    hits = {}
    for gid, patterns in compiled:
        for pat in patterns:
            literal_flags = [e[0] for e in pat if isinstance(e, tuple)]
            for i in range(len(tokens)):
                found = match_at(pat, tokens, i)
                if found:
                    where = tuple(tokens[k].begin for k in found)
                    literal = {tokens[k].begin for k, lit in zip(found, literal_flags) if lit}
                    hits.setdefault((gid, where), set()).update(literal)
    return [{"id": g, "tokens": list(w), "literal": sorted(lit)} for (g, w), lit in hits.items()]
