import json
import sys
from pathlib import Path

ROOT = Path(__file__).parents[2]
sys.path.insert(0, str(ROOT / "pipeline"))
import audio  # noqa: E402


def test_une_question_monte_un_echo_retombe():
    monte = {d["id"]: d["monte"] for d in audio.demandes() if "monte" in d}
    assert monte["phrase:l02-dokokara"] and not monte["phrase:l05-soudesuka"] and not monte["phrase:l02-france"]


def test_les_phrases_qui_retombent_existent():
    ids = {f"phrase:{s['id']}" for f in (ROOT / "content/lessons").glob("*.json") for s in json.loads(f.read_text("utf-8"))["sentences"]}
    assert set(json.loads((ROOT / "content/accents.json").read_text("utf-8"))["retombe"]) <= ids


def test_dewa():
    assert audio.attendu([{"t": "学生", "r": "がくせい"}, {"t": "ではありません"}]) == "ガクセエデワアリマセン"
    assert audio.attendu([{"t": "では"}]) == "デワ"


def test_ce_qui_s_entend():
    assert audio.attendu([{"t": "私", "r": "わたし"}, {"t": "は"}, {"t": "先生", "r": "せんせい"}]) == "ワタシワセンセエ"
