"""Chaque détecteur doit reconnaître sa forme et ignorer ses faux amis."""
import json
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "pipeline"))
import grammar

tokens = grammar.make_tokenizer()
compiled = grammar.load()


def found(text):
    return {h["id"] for h in grammar.detect(tokens(text), compiled)}


@pytest.mark.parametrize("text,gid", [
    ("フランスから来ました。", "kara-kimashita"),
    ("学生じゃないです。", "ja-nai-desu"),
    ("学生ではありません。", "ja-nai-desu"),
    ("水をください。", "wo-kudasai"),
    ("行きませんか。", "masen-ka"),
    ("食べに行く。", "ni-iku"),
    ("それから、寝ました。", "sorekara"),
    ("それで、どうした？", "sorede"),
    ("入ってはいけません。", "te-wa-ikenai"),
    ("見ないでください。", "nai-de-kudasai"),
    ("行ったことがある。", "ta-koto-ga-aru"),
    ("飲んだり食べたりする。", "tari-tari"),
    ("食べちゃった。", "te-shimau"),
    ("降るかもしれない。", "kamo-shirenai"),
    ("行かなければなりません。", "nakereba-naranai"),
    ("行かなきゃ。", "nakereba-naranai"),
    ("食べたほうがいい。", "ta-hou-ga-ii"),
    ("雨が降りそうだ。", "sou-da-apparence"),
    ("雨が降るそうだ。", "sou-da-ouidire"),
    ("子供みたいだ。", "mitai"),
    ("話せるようになった。", "you-ni-naru"),
    ("行けばよかった。", "ba-yokatta"),
    ("いるかどうか分からない。", "ka-dou-ka"),
    ("入るな。", "na-interdiction"),
    ("書いてある。", "te-aru"),
    ("高すぎる。", "sugiru"),
    ("これは肉を切るのに使う。", "noni-usage"),
    ("財布を盗まれた。", "passif"),
    ("飲ませる。", "causatif"),
    ("私にやらせてください。", "sasete-kudasai"),
    ("お書きになる。", "o-ni-naru"),
    ("お持ちします。", "o-suru"),
    ("食べ始める。", "hajimeru-owaru"),
    ("行くことになっている。", "koto-ni-natte-iru"),
    ("だから、行かない。", "connecteurs-recit"),
    ("昨日は勉強しませんでした。", "mashita-masen"),
    ("駅から家まで歩く。", "kara-made"),
    ("雨がやむまで待つ。", "made-madeni"),
    ("六時までに帰る。", "made-madeni"),
    ("食事の前に手を洗う。", "mae-ato"),
    ("店の前に猫がいます。", "positions"),
    ("買い物に行く。", "ni-iku"),
    ("私は映画が好きです。", "ga-suki"),
    ("象は鼻が長い。", "wa-ga"),
])
def test_reconnait(text, gid):
    assert gid in found(text)


@pytest.mark.parametrize("text,gid", [
    ("水をください。", "nasai-ordre"),
    ("店の前に猫がいます。", "mae-ato"),
    ("八時まで働きます。", "made-madeni"),
    ("一緒に行きませんか。", "ni-iku"),
    ("水をください。", "sonkeigo"),
    ("ありがとうございます。", "kenjougo"),
    ("雨が降るそうだ。", "sou-da-apparence"),
    ("雨が降りそうだ。", "sou-da-ouidire"),
    ("きれいな花だ。", "na-interdiction"),
    ("家から駅まで歩く。", "kara-cause"),
    ("歌いながら歩く。", "te-forme"),
    ("昨日、友達と話しました。", "te-forme"),
    ("私は映画が好きです。", "wa-ga"),
    ("私は宿題が嫌いです。", "wa-ga"),
])
def test_ignore_les_faux_amis(text, gid):
    assert gid not in found(text)


def test_identifiants_uniques_et_detecteur_ou_raison():
    points = json.loads(grammar.GRAMMAR.read_text("utf-8"))
    assert len({p["id"] for p in points}) == len(points) == 168
    for p in points:
        assert bool(p["detect"]) != bool(p.get("why_no_detector")), p["id"]


def test_deux_phrases_de_natifs_par_forme():
    import gzip
    with gzip.open(grammar.ROOT / "data" / "natives.tsv.gz", "rt", encoding="utf-8") as f:
        natives = {r[0]: r[2] for r in (line.split("\t") for line in f)}
    for p in json.loads(grammar.GRAMMAR.read_text("utf-8")):
        if not p["detect"]:
            continue
        assert len(set(p["examples"])) >= 2, p["id"]
        for i in p["examples"]:
            assert p["id"] in found(natives[i]), (p["id"], natives[i])
