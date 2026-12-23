"""Dictionnaire de l'app, à part des leçons : tout JMdict, une entrée par ligne.

identifiant, écritures, lectures, repère, sens ; séparés par des tabulations.
Le repère : langue de la traduction (f ou e), k si le mot s'écrit d'ordinaire en kana, et combien
des premières lectures valent pour la première écriture. Les autres servent à la recherche.
Deux fichiers : les mots courants, lus à l'ouverture de la recherche, et le reste, sur demande.
"""
import gzip
import json

import sources_io as src
from build_data import FRENCH
from fetch import ROOT

SORTIE = ROOT / "public" / "dico"
ETIQUETTES = {"vulg": "vulgaire", "X": "vulgaire", "derog": "méprisant", "sl": "argot", "arch": "archaïque", "obs": "vieilli", "sens": "à éviter"}
CACHEES = {"sK", "sk", "iK", "ik"}


def etiquette(sens: dict) -> str:
    vues = dict.fromkeys(ETIQUETTES[m] for m in sens["misc"] if m in ETIQUETTES)
    return f"({', '.join(vues)}) " if vues else ""


def ligne(e: dict) -> str:
    ecrits, lus = ([x for x in l if not CACHEES & set(x["tags"])] for l in (e["kanji"], e["kana"]))
    lus = lus or list(e["kana"])  # des entrées n'ont que des formes marquées irrégulières : みんなさん
    vaut = lambda r: (not ecrits or "*" in r["appliesToKanji"] or ecrits[0]["text"] in r["appliesToKanji"]) and not {"ok", "rk"} & set(r["tags"])
    montrees = sum(map(vaut, lus))
    assert montrees or ecrits and lus, e["id"]
    if not montrees:  # rien de sûr pour cette écriture : on montre la première lecture donnée
        montrees = 1
    else:
        lus.sort(key=lambda r: not vaut(r))
    kana = "k" if "uk" in e["sense"][0]["misc"] else ""
    formes = lambda l: "・".join(x["text"] for x in l)
    fr = [FRENCH[e["id"]]] if e["id"] in FRENCH else src.jmdict_fr().get(e["id"])
    if fr:
        langue, sens = "f", etiquette(e["sense"][0]) + " / ".join(fr)
    else:
        langue, sens = "e", " / ".join(etiquette(s) + "; ".join(g["text"] for g in s["gloss"]) for s in e["sense"][:4])
    return "\t".join([e["id"], formes(ecrits), formes(lus), f"{langue}{kana}{montrees}", " ".join(sens.split())])


def main() -> None:
    courants, tout = src.common_ids(), src.jmdict()
    # Les mots de base d'abord : « chat » donne 猫 avant les mots rares.
    niveau = {w["id"]: "N5 N4 N3".find(w["level"]) for w in json.loads((ROOT / "data" / "words.json").read_text()) if w["level"]}
    SORTIE.mkdir(parents=True, exist_ok=True)
    for nom, garde in (("courants", lambda i: i in courants), ("reste", lambda i: i not in courants)):
        lignes = [ligne(e) for i, e in sorted(tout.items(), key=lambda x: niveau.get(x[0], 99)) if garde(i)]
        # Sans date, pour que deux fabrications identiques donnent le même fichier.
        paquet = gzip.compress(("\n".join(lignes) + "\n").encode(), 9, mtime=0)
        (SORTIE / f"{nom}.bin").write_bytes(paquet)
        print(nom, len(lignes), f"{len(paquet) // 1024} Ko", sum(x.split("\t")[3][0] == "f" for x in lignes), "en français")


if __name__ == "__main__":
    main()
