"""Exemples de natifs pour les mots de vocabulaire.

Usage : exemples.py candidats dossier   cherche les meilleures phrases de chaque mot, à faire relire.
        exemples.py integre dossier     recopie les choix relus (res*.jsonl) dans content/vocabulaire.json et content/french.json.

Une phrase n'est proposée que si Sudachi et Open JTalk, deux moteurs indépendants, la lisent de la même façon.
Le choix final et la traduction restent à un relecteur : content/vocabulaire.json.
"""
import gzip
import json
import re
import sys
from collections import defaultdict
from multiprocessing import Pool
from pathlib import Path

import analyse
import audio
import grammar
from fetch import CACHE, ROOT

KANJI = re.compile(r"[㐀-鿿々]")
CLASSES = {"v": ("動詞",), "adj-i": ("形容詞",), "adj-na": ("形状詞", "名詞"), "n": ("名詞", "代名詞", "形状詞"), "pn": ("代名詞", "名詞"), "adv": ("副詞", "名詞", "形状詞"),
           "int": ("感動詞", "名詞", "副詞"), "conj": ("接続詞", "副詞"), "adj-pn": ("連体詞",), "num": ("名詞",), "ctr": ("名詞", "接尾辞"), "suf": ("接尾辞", "名詞"), "pref": ("接頭辞",), "exp": ()}


def natures(pos: list[str]) -> set[str] | None:
    """Débuts de nature Sudachi compatibles ; None : tout est permis (expressions)."""
    out: set[str] = set()
    for p in pos:
        c = next((c for c in ("adj-i", "adj-na", "adj-pn", "adv", "int", "conj", "num", "ctr", "suf", "pref", "pn", "exp") if p == c or p.startswith(c + "-")), None) or ("v" if p.startswith("v") and p != "vs" else "n" if p == "n" or p.startswith("n-") or p == "vs" else "exp")
        if not CLASSES[c]:
            return None
        out.update(CLASSES[c])
    return out


def mots() -> dict[str, dict]:
    """Mots du programme, puis ceux des niveaux N5 et N4 qui n'y sont pas."""
    tous = {w["id"]: w for w in json.loads((ROOT / "data/words.json").read_text("utf-8"))}
    ordre = [i for p in json.loads((ROOT / "content/programme.json").read_text("utf-8")) for i in p["words"]]
    return {i: tous[i] for i in dict.fromkeys(ordre + [i for i, w in tous.items() if w["level"] in ("N5", "N4")])}


def formes(m: dict[str, dict]) -> dict[str, list[tuple[str, str]]]:
    """Écriture → (mot, lecture) : seulement les couples admis par JMdict."""
    index, out = analyse.word_index(), defaultdict(list)
    for i, w in m.items():
        for ecrit, lu in index[i]["pairs"]:
            if ecrit in w["kanji"] or ecrit in w["kana"]:
                out[ecrit].append((i, lu))
    return out


def racine(ecrit: str, lu: str) -> tuple[str, str]:
    """会った / あった → 会 / あ : ce qui ne change pas quand le mot se conjugue."""
    k = len(ecrit)
    while k and not KANJI.search(ecrit[k - 1]):
        k -= 1
    fin = len(ecrit) - k
    return ecrit[:k], lu[: len(lu) - fin] if fin else lu


def reconnait(tok: list, i: int, table: dict, natures_: dict) -> tuple[int, list[str]]:
    """Plus longue suite de mots, à partir de i, qui est un mot de la liste. Rend sa longueur et les mots possibles."""
    for n in range(min(5, len(tok) - i), 0, -1):
        bouts = tok[i : i + n]
        avant = "".join(t.surface for t in bouts[:-1])
        for fin in dict.fromkeys((bouts[-1].surface, bouts[-1].dict)):
            ids = []
            for ident, lu in table.get(avant + fin, []):
                ecrit = avant + fin
                reel = "".join(t.surface for t in bouts), analyse.hiragana("".join(t.reading for t in bouts))
                if KANJI.search(ecrit):
                    ok = racine(ecrit, lu) == racine(*reel) and (fin == bouts[-1].dict or lu == reel[1])
                    if ecrit == reel[0]:
                        ok = lu == reel[1]
                else:
                    ok = True
                nat = natures_[ident]
                if ok and (n > 1 or nat is None or any(bouts[0].pos.startswith(x) for x in nat)):
                    ids.append(ident)
            if ids:
                return n, list(dict.fromkeys(ids))
    return 0, []


def segments(texte: str, tok: list, table: dict, natures_: dict) -> tuple[list[dict], set[str]]:
    seg, vus, i = [], set(), 0
    while i < len(tok):
        n, ids = reconnait(tok, i, table, natures_)
        if tok[i].pos.startswith(("助詞", "助動詞", "補助記号")) and n == 1:
            n, ids = 0, []
        fin = i + max(n, 1)
        # Un verbe ou un adjectif garde ses terminaisons : 会った, 食べています.
        if tok[fin - 1].pos.startswith(("動詞", "形容詞")):
            verbe = tok[fin - 1].pos.startswith("動詞")
            while fin < len(tok) and (
                (tok[fin].pos.startswith("助動詞") and (verbe or tok[fin].dict not in ("です", "だ")) and tok[fin].dict not in ("らしい", "みたい", "です", "だ"))
                or ("撥音便" in tok[fin - 1].form and tok[fin].surface in ("だ", "だら", "だり", "でる", "じゃう"))
                or (tok[fin].surface in ("て", "で", "ば", "たり", "ちゃ", "じゃ") and tok[fin].pos.startswith("助詞・接続助詞"))
            ):
                fin += 1
        t = "".join(x.surface for x in tok[i:fin])
        r = analyse.hiragana("".join(x.reading for x in tok[i:fin]))
        s: dict = {"t": t}
        if KANJI.search(t):
            s["r"] = r
        if not ids and tok[i].pos.startswith("名詞・固有名詞"):
            s["name"] = True
        elif len(ids) == 1:
            s["w"] = ids[0]
        elif ids:
            s["possibles"] = ids
        vus.update(ids)
        seg.append(s)
        i = fin
    return seg, vus


_jtalk = None


def lu_par_jtalk(texte: str) -> str:
    global _jtalk
    if _jtalk is None:
        from voicevox_core.blocking import OpenJtalk

        _jtalk = OpenJtalk(str(CACHE / "open_jtalk_dic_utf_8-1.11"))
    return audio.sons("".join(m.text for p in _jtalk.analyze(texte) for m in p.moras))


def lot(lignes: list[list[str]]) -> list[dict]:
    m = mots()
    table, nat, decoupe = formes(m), {i: natures(w["pos"]) for i, w in m.items()}, grammar.make_tokenizer()
    out = []
    for ident, auteur, texte, _, fr, *_ in lignes:
        if not 5 <= len(texte) <= 32 or re.search(r"[A-Za-zＡ-Ｚ「」『』（）()…～]", texte) or texte[-1] not in "。！？" or len(re.findall("[。！？]", texte)) > 1:
            continue
        tok = decoupe(texte)
        seg, vus = segments(texte, tok, table, nat)
        if not vus or any(s.get("r") and not re.fullmatch("[ぁ-ゖー]+", s["r"]) for s in seg):
            continue
        try:
            if lu_par_jtalk(texte) != audio.attendu(seg):
                continue
        except Exception:
            continue
        pleins = [t for t in tok if t.pos.startswith(("名詞", "動詞", "形容詞", "形状詞", "副詞")) and "非自立" not in t.pos]
        inconnus = sum(1 for s in seg if KANJI.search(s["t"]) and "w" not in s and "possibles" not in s)
        out.append({"id": ident, "auteur": auteur, "texte": texte, "fr": fr, "seg": seg, "vus": sorted(vus), "cout": inconnus * 4 + abs(len(texte) - 13) * 0.35 + (0 if fr else 5) + len(pleins) * 0.3 + 4 * any(s.get("name") for s in seg)})
    return out


JAPONAIS = r"[〜～ぁ-ゖァ-ヺー一-鿿々！]"


def separe(fr: str) -> tuple[str, str]:
    """La traduction sert de question : le japonais qu'elle contient donnerait la réponse. Il passe dans la note."""
    notes: list[str] = []

    def note(texte: str) -> None:
        texte = texte.strip(" ;,")
        notes.append(texte[0].upper() + texte[1:])

    sens = []
    for s in re.split(r" ; (?![^(]*\))", fr):
        tete = re.match(rf"\(([^()]*{JAPONAIS}[^()]*)\)\s*(.+)", s)
        if tete:  # (〜はず) devoir : la tournure, puis ce qu'elle veut dire
            note(f"{tete[1]} : {tete[2]}")
            sens.append(tete[2])
            continue

        def paren(m: re.Match) -> str:
            garde = []
            for bout in m[1].split(" ; "):
                if not re.search(JAPONAIS, bout):
                    garde.append(bout)
                elif plus := re.fullmatch(rf"(plus \w+|moins \w+) que (?:le )?{JAPONAIS}+", bout):
                    garde.append(plus[1])
                    note(bout)
                else:
                    note(bout)
            return f"({' ; '.join(garde)})" if garde else ""

        s = re.sub(r"\s+", " ", re.sub(r"\(([^()]*)\)", paren, s)).strip()
        if re.search(JAPONAIS, s):
            note(s)
        elif s:
            sens.append(s)
    return " ; ".join(sens), ". ".join(notes) + "." * bool(notes)


def integre(dossier: Path) -> None:
    """Un mot avec un doute, ou sans traduction, n'entre pas. Tout entre « pending » : seule la relecture pose « ok »."""
    phrases = json.loads((dossier / "phrases.json").read_text("utf-8"))
    lis = lambda motif: [json.loads(x) for f in sorted(dossier.glob(motif)) for x in f.read_text("utf-8").splitlines() if x.strip()]  # noqa: E731
    choix, corrige = lis("res*.jsonl"), {}
    for c in lis("corr*.jsonl"):  # corrections de la relecture, la dernière l'emporte
        corrige.setdefault(c["id"], {}).update(c)
    choix = [c | corrige.get(c["id"], {}) for c in choix]
    chemin, francais = ROOT / "content/vocabulaire.json", ROOT / "content/french.json"
    fr, avant = json.loads(francais.read_text("utf-8")), {w["id"]: w["fr"] for w in json.loads((ROOT / "data/words.json").read_text("utf-8"))}
    m, decoupe = mots(), grammar.make_tokenizer()
    table, nat = formes(m), {i: natures(w["pos"]) for i, w in m.items()}

    def lie(ident: str, texte: str) -> list[dict]:
        """Le mot du jour a été choisi à la lecture. Un autre mot écrit en kana n'est relié que s'il s'écrit d'ordinaire ainsi : なる n'est pas 鳴る."""
        out = []
        for s in segments(texte, decoupe(texte), table, nat)[0]:
            ids = s.pop("possibles", None) or ([s.pop("w")] if "w" in s else [])
            ids = [i for i in ids if i == ident or KANJI.search(s["t"]) or m[i]["usually_kana"] or not m[i]["kanji"]]
            if ident in ids or len(ids) == 1:
                s["w"] = ident if ident in ids else ids[0]
            out.append(s)
        return out

    lignes, traduits = [], {}
    for c in choix:
        if c.get("doute") or c.get("exclure"):
            continue
        sens, note = separe(c["fr"])
        note = c["note"] if "note" in c else "".join(f"{{{t.surface}|{analyse.hiragana(t.reading)}}}" if KANJI.search(t.surface) else t.surface for t in decoupe(note))
        ligne: dict = {"id": c["id"], "theme": c["theme"], **({"note": note} if note else {})}
        if c.get("ex"):
            p = phrases[c["ex"]]
            seg = lie(c["id"], p["texte"])
            traduits.setdefault(c["ex"], c.get("exfr") or p["fr"])
            ligne["example"] = {"id": c["ex"], "author": p["auteur"], "seg": seg, "fr": traduits[c["ex"]]}
        lignes.append(ligne | {"review": "pending"})
        if avant[c["id"]] != [sens]:
            fr[c["id"]] = sens
    # Une phrase choisie pour deux mots garde une seule découpe : celle qui relie les deux.
    unies: dict[str, list] = {}
    for x in (v["example"] for v in lignes if "example" in v):
        deja = unies.setdefault(x["id"], x["seg"])
        for a, b in zip(deja, x["seg"]):
            if "w" in b:
                a.setdefault("w", b["w"])
        x["seg"] = deja
    chemin.write_text("[\n" + ",\n".join(json.dumps(v, ensure_ascii=False) for v in lignes) + "\n]\n", "utf-8")
    francais.write_text(json.dumps(fr, ensure_ascii=False, indent=1) + "\n", "utf-8")
    print(len(choix), "choix,", len(lignes), "mots gardés, dont", sum("example" in v for v in lignes), "avec un exemple ;", len(choix) - len(lignes), "doutes écartés")


def main() -> None:
    dossier = Path(sys.argv[2])
    if sys.argv[1] == "integre":
        return integre(dossier)
    dossier.mkdir(parents=True, exist_ok=True)
    lignes = [x.rstrip("\n").split("\t") for x in gzip.open(ROOT / "data/natives.tsv.gz", "rt")]
    lignes = [(x + [""] * 6)[:6] for x in lignes]
    with Pool(4) as p:
        phrases = [x for r in p.imap(lot, [lignes[i::16] for i in range(16)]) for x in r]
    par_mot = defaultdict(list)
    for x in phrases:
        for i in x["vus"]:
            par_mot[i].append(x)
    m = mots()
    choisis = {i: sorted(par_mot[i], key=lambda x: (x["cout"], int(x["id"])))[:5] for i in m}
    (dossier / "phrases.json").write_text(json.dumps({x["id"]: x for l in choisis.values() for x in l}, ensure_ascii=False), "utf-8")
    (dossier / "candidats.json").write_text(json.dumps({i: [x["id"] for x in l] for i, l in choisis.items()}), "utf-8")
    print(len(lignes), "phrases,", len(phrases), "lues pareil par les deux moteurs ;", len(m), "mots, dont", sum(not l for l in choisis.values()), "sans phrase et", sum(any(x["fr"] for x in l) for l in choisis.values()), "avec un exemple déjà traduit")


if __name__ == "__main__":
    main()
