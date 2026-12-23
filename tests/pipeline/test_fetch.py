import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "pipeline"))
import fetch


def test_fichier_altere_est_refuse(tmp_path):
    f = tmp_path / "source.txt"
    f.write_text("original")
    good = fetch.sha256(f)
    fetch.verify(f, good)
    f.write_text("original modifié")
    with pytest.raises(fetch.HashMismatch):
        fetch.verify(f, good)


def test_chaque_source_a_empreinte_et_licence():
    for name, s in fetch.load_sources().items():
        assert len(s["sha256"]) == 64, name
        assert s["license"] and s["license_url"] and s["credit"] and s["version"], name
