"""Télécharge les sources épinglées dans .cache/ et vérifie leur empreinte.

Une source dont le contenu a changé arrête l'import : on ne mélange jamais
des versions sans le savoir. `--pin` note les empreintes de nouvelles versions.

Les sources `volatile` (Tatoeba, republiée chaque semaine à la même adresse) ne
servent qu'à fabriquer les extraits de data/ : elles ne sont prises qu'avec `--all`.
"""
import hashlib
import json
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / ".cache"
SOURCES = ROOT / "pipeline" / "sources.json"


class HashMismatch(Exception):
    pass


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            h.update(block)
    return h.hexdigest()


def verify(path: Path, expected: str) -> None:
    actual = sha256(path)
    if actual != expected:
        raise HashMismatch(f"{path.name} : empreinte {actual[:12]}…, attendue {expected[:12]}…")


def load_sources() -> dict:
    return json.loads(SOURCES.read_text("utf-8"))


def fetch(name: str, pin: bool = False) -> Path:
    src = load_sources()[name]
    path = CACHE / src["file"]
    if not path.exists():
        CACHE.mkdir(exist_ok=True)
        tmp = path.with_suffix(path.suffix + ".part")
        req = urllib.request.Request(src["url"], headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=120) as r, tmp.open("wb") as f:
            while block := r.read(1 << 20):
                f.write(block)
        tmp.rename(path)
    if not pin:
        try:
            verify(path, src["sha256"])
        except HashMismatch:
            path.unlink()  # sinon un fichier abîmé resterait en cache
            raise
    return path


def main() -> None:
    pin = "--pin" in sys.argv
    sources = load_sources()
    every = pin or "--all" in sys.argv
    # « voix » ne prend que les sources dont le nom commence ainsi : le moteur de synthèse, inutile sinon.
    voulues = tuple(a for a in sys.argv[1:] if not a.startswith("--"))
    names = [n for n, s in sources.items() if (n.startswith(voulues) if voulues else every or not s.get("volatile"))]
    with ThreadPoolExecutor(6) as ex:
        paths = dict(zip(names, ex.map(lambda n: fetch(n, pin), names)))
    if pin:
        for n, p in paths.items():
            sources[n]["sha256"] = sha256(p)
        SOURCES.write_text(json.dumps(sources, ensure_ascii=False, indent=2) + "\n", "utf-8")
    for n, p in paths.items():
        print(f"{n:16} {p.stat().st_size / 1e6:7.1f} Mo  {'épinglé' if pin else 'vérifié'}")


if __name__ == "__main__":
    main()
