"""Dictionnaire de l'app, à part des leçons : tout JMdict, une entrée par ligne.

identifiant, écritures, lectures, langue de la traduction (f ou e), sens ; séparés par des tabulations.
Deux fichiers : les mots courants, lus à l'ouverture de la recherche, et le reste, sur demande.
"""
import gzip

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
    formes = lambda l: "・".join(x["text"] for x in l if not CACHEES & set(x["tags"]))
    fr = [FRENCH[e["id"]]] if e["id"] in FRENCH else src.jmdict_fr().get(e["id"])
    if fr:
        langue, sens = "f", etiquette(e["sense"][0]) + " / ".join(fr)
    else:
        langue, sens = "e", " / ".join(etiquette(s) + "; ".join(g["text"] for g in s["gloss"]) for s in e["sense"][:4])
    return "\t".join([e["id"], formes(e["kanji"]), formes(e["kana"]), langue, " ".join(sens.split())])


def main() -> None:
    courants, tout = src.common_ids(), src.jmdict()
    SORTIE.mkdir(parents=True, exist_ok=True)
    for nom, garde in (("courants", lambda i: i in courants), ("reste", lambda i: i not in courants)):
        lignes = [ligne(e) for i, e in tout.items() if garde(i)]
        # Sans date, pour que deux fabrications identiques donnent le même fichier.
        paquet = gzip.compress(("\n".join(lignes) + "\n").encode(), 9, mtime=0)
        (SORTIE / f"{nom}.bin").write_bytes(paquet)
        print(nom, len(lignes), f"{len(paquet) // 1024} Ko", sum("\tf\t" in x for x in lignes), "en français")


if __name__ == "__main__":
    main()
