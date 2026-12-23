import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).parents[2] / "pipeline"))
import build_data  # noqa: E402


def test_la_forme_choisie_passe_en_tete():
    assert build_data.choose("1579470", ["四"], ["し", "よん", "よ"]) == (["四"], ["よん", "し", "よ"])


def test_une_forme_absente_du_dictionnaire_est_refusee():
    with pytest.raises(SystemExit):
        build_data.choose("1579470", ["四"], ["し"])
