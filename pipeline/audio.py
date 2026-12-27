"""Fabrique les fichiers audio de l'app avec VOICEVOX Nemo.

Usage : audio.py [--tout]   sans --tout, ne refait que ce qui manque ou a changé.
Préparation : fetch.py voix, puis pip install de la roue voicevox_core de .cache/.

La lecture prononcée est comparée à la lecture écrite dans le contenu. Au moindre
écart le script s'arrête : la bonne lecture s'écrit alors dans content/accents.json,
en notation VOICEVOX. « noms » donne au moteur l'écriture en kanji d'un prénom, pour
qu'il ne le confonde pas avec un mot courant (ゆき, « neige »). Une phrase finie par か monte, sauf
celles de « retombe », qui prennent acte d'une nouvelle (そうですか). L'intonation est calculée par le logiciel : elle n'est pas une référence.
"""
import hashlib
import json
import os
import re
import subprocess
import sys
import tarfile
from multiprocessing import get_context
from pathlib import Path

from fetch import CACHE, ROOT, fetch

OUT = ROOT / "public" / "audio"
GOJUON = "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん"
VITESSE = 0.92
PAR_DEFAUT = "yuki"  # voix des mots et des kana


def katakana(s: str) -> str:
    return re.sub("[ぁ-ゖ]", lambda m: chr(ord(m[0]) + 0x60), s)


VOYELLE = {c: v for v, row in {
    "ア": "アカサタナハマヤラワガザダバパァャヮ", "イ": "イキシチニヒミリギジヂビピィ", "ウ": "ウクスツヌフムユルグズヅブプゥュヴ",
    "エ": "エケセテネヘメレゲゼデベペェ", "オ": "オコソトノホモヨロヲゴゾドボポォョ",
}.items() for c in row}


def sons(s: str) -> str:
    """Ce qui s'entend : せんせい et センセエ donnent la même chose, comme レオ et れお."""
    s = re.sub(r"[^ァ-ヴー]", "", katakana(s)).replace("ヲ", "オ").replace("ヂ", "ジ").replace("ヅ", "ズ")
    s = s.replace("ヘェ", "ヘエ")
    out = ""
    for c in s:
        v = VOYELLE.get(out[-1]) if out else None
        long = c == "ー" or (c == "イ" and v == "エ") or (c == "ウ" and v == "オ")
        out += v if long and v else c
    return out


def attendu(segments: list[dict]) -> str:
    """Lecture à entendre : は et へ, seuls dans leur segment, sont des particules ; こんにちは, 実は et または finissent par « wa », comme le では de ではありません."""
    out = ""
    for s in segments:
        r = s.get("r") or s["t"]
        out += {"は": "ワ", "へ": "エ"}.get(r) or re.sub("^(こんにち|こんばん|それで|じつ|また|あるい)は$|^(で)は(?=$|あり)", lambda m: (m[1] or m[2]) + "わ", r)
    return sons(out)


def lecture(segments: list[dict]) -> str:
    return "".join(s.get("r") or re.sub("[ァ-ヶ]", lambda m: chr(ord(m[0]) - 0x60), s["t"]) for s in segments)


def demandes() -> list[dict]:
    speakers = json.loads((ROOT / "content/speakers.json").read_text("utf-8"))
    programme = {p["id"]: p for p in json.loads((ROOT / "content/programme.json").read_text("utf-8"))}
    words = {w["id"]: w for w in json.loads((ROOT / "data/words.json").read_text("utf-8"))}
    voice = speakers[PAR_DEFAUT]["voice"]
    reglages = json.loads((ROOT / "content/accents.json").read_text("utf-8"))
    names, retombe = reglages.get("noms", {}), set(reglages.get("retombe", []))
    out, ids = [], []
    for f in [*sorted((ROOT / "content/lessons").glob("*.json")), *sorted((ROOT / "content/tests").glob("*.json")), *sorted((ROOT / "content/stories").glob("*.json")), *sorted((ROOT / "content/encounters").glob("*.json"))]:
        lesson = json.loads(f.read_text("utf-8"))
        # Une phrase est dite par le personnage qui la prononce dans la leçon.
        who = {t["sentence"]: t["speaker"] for t in lesson.get("dialogue", []) + lesson.get("roleplay", []) + lesson.get("lines", [])}
        # Dans une scène à embranchements, les choix sont dits par le personnage qu'on joue.
        for e in lesson.get("steps", []):
            who |= {t["sentence"]: t["speaker"] for t in e["says"]} | {c["sentence"]: lesson["role"] for c in e.get("choices", [])}
        ids += lesson.get("words", [])
        for s in lesson["sentences"]:
            v = speakers[who.get(s["id"]) or s.get("speaker") or PAR_DEFAUT]["voice"]
            text = "".join(names.get(x["t"], x["t"]) if x.get("name") else x["t"] for x in s["seg"])
            out.append({"id": f"phrase:{s['id']}", "text": text, "autres": [text.replace(x["t"], x["r"]) for x in s["seg"] if x.get("r") and not x.get("name")], "monte": text.endswith("か。") and f"phrase:{s['id']}" not in retombe, "reading": lecture(s["seg"]), "sound": attendu(s["seg"]), "voice": v})
        if lesson["id"] in programme:
            ids += programme[lesson["id"]]["words"]
    voc = [v for v in json.loads((ROOT / "content/vocabulaire.json").read_text("utf-8")) if v["review"] != "rejected"]
    ids += [v["id"] for v in voc]
    for x in {v["example"]["id"]: v["example"] for v in voc if "example" in v}.values():
        text = "".join(s["t"] for s in x["seg"])
        out.append({"id": f"phrase:t{x['id']}", "text": text, "autres": [text.replace(s["t"], s["r"]) for s in x["seg"] if s.get("r")], "monte": text.endswith("か。") and f"phrase:t{x['id']}" not in retombe, "reading": lecture(x["seg"]), "sound": attendu(x["seg"]), "voice": voice})
    for f in sorted((ROOT / "content/places").glob("*.json")):
        ids += [o["w"] for o in json.loads(f.read_text("utf-8"))["objects"]]
    for i in dict.fromkeys(ids):
        w = words[i]
        text = w["kana"][0] if w["usually_kana"] or not w["kanji"] else w["kanji"][0]
        out.append({"id": f"mot:{i}", "text": text, "reading": w["kana"][0], "sound": attendu([{"t": w["kana"][0]}]), "autres": [w["kana"][0]], "voice": voice})
    seances = [s for s in json.loads((ROOT / "content/kana.json").read_text("utf-8"))["sessions"] if s["review"] != "rejected"]
    # ア et あ se prononcent pareil : une seule voix, rangée sous l'hiragana.
    autres = [re.sub("[ァ-ヶ]", lambda m: chr(ord(m[0]) - 0x60), k) for s in seances for g in s["groups"] for k in g]
    for k in dict.fromkeys([*GOJUON, *autres]):
        out.append({"id": f"kana:{k}", "text": k, "reading": k, "sound": sons(k), "kana": sons(k) + "'", "voice": voice})
    return out


def moteur():
    from voicevox_core.blocking import Onnxruntime, OpenJtalk, Synthesizer, VoiceModelFile

    for name, folder in (("voix_onnx", "voicevox_onnxruntime-linux-x64-1.23.2"), ("voix_dictionnaire", "open_jtalk_dic_utf_8-1.11")):
        if not (CACHE / folder).exists():
            with tarfile.open(fetch(name)) as t:
                t.extractall(CACHE, filter="data")
    lib = next((CACHE / "voicevox_onnxruntime-linux-x64-1.23.2/lib").glob("libvoicevox_onnxruntime.so*"))
    # Un seul fil par processus : c'est le partage entre processus qui occupe la machine.
    synth = Synthesizer(Onnxruntime.load_once(filename=str(lib)), OpenJtalk(str(CACHE / "open_jtalk_dic_utf_8-1.11")), cpu_num_threads=1)
    with VoiceModelFile.open(str(fetch("voix_nemo"))) as m:
        synth.load_voice_model(m)
    return synth


def requete(synth, d: dict, kana: str | None, style: int):
    """Un mot que le moteur lit autrement (二十歳, « nijussai ») lui est redonné en kana ; le contrôle qui suit reste le même."""
    if kana:
        return synth.create_audio_query_from_kana(kana, style)
    q = synth.create_audio_query(d["text"], style)
    if sons(q.kana) != d["sound"]:
        q = next((r for t in d.get("autres", []) if sons((r := synth.create_audio_query(t, style)).kana) == d["sound"]), q)
    return q


_synth = None


def prepare(d: dict) -> tuple[str, str]:
    """Rend la prononciation du moteur, ou un message si elle ne dit pas ce qui est écrit."""
    global _synth
    _synth = _synth or moteur()
    q = requete(_synth, d, d["accent"], d["voice"]["style"])
    return (q.kana, "") if sons(q.kana) == d["sound"] else (q.kana, f"{d['id']} « {d['text']} » : VOICEVOX dit {q.kana}, attendu {d['sound']}")


def fabrique(d: dict) -> None:
    global _synth
    _synth = _synth or moteur()
    style = d["voice"]["style"]
    q = requete(_synth, d, d["accent"], style)
    if d.get("monte"):
        q = _synth.create_audio_query_from_kana(q.kana + "？", style)
    q.speed_scale = VITESSE
    # Écrit à côté puis renommé : un arrêt en route ne laisse jamais un fichier coupé.
    tmp = OUT / f".{d['file']}.tmp"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "-", "-map_metadata", "-1", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "48k", "-f", "mp3", str(tmp)], input=_synth.synthesis(q, style), check=True)
    tmp.rename(OUT / d["file"])


def main() -> None:
    accents = json.loads((ROOT / "content/accents.json").read_text("utf-8"))
    index = ROOT / "content/audio.json"
    OUT.mkdir(parents=True, exist_ok=True)
    tout, todo = demandes(), []
    for d in tout:
        d["accent"], style = accents.get(d["id"]) or d.get("kana"), d["voice"]["style"]
        # Le nom change avec tout ce qui change le son : le téléphone ne garde jamais une ancienne version.
        key = hashlib.sha256(json.dumps([d["text"], d["sound"], d["accent"], style, VITESSE] + (["monte"] if d.get("monte") else [])).encode()).hexdigest()[:10]
        name = re.sub(r"[^a-z0-9-]", "", d["id"].split(":")[1]) or "-".join(f"{ord(c):x}" for c in d["id"].split(":")[1])
        d["file"] = f"{d['id'][0]}-{name}.{key}.mp3"
        if "--tout" in sys.argv or not (OUT / d["file"]).exists():
            todo.append(d)
    if todo:
        moteur()  # télécharge et déballe une seule fois, avant le partage
        with get_context("spawn").Pool(min(4, os.cpu_count() or 1, len(todo))) as p:
            lus = p.map(prepare, todo, chunksize=8)
            wrong = [m for _, m in lus if m]
            if wrong:
                raise SystemExit("Lectures à corriger dans content/accents.json :\n" + "\n".join(wrong))
            for d, (kana, _) in zip(todo, lus):
                print(d["id"], d["text"], kana)
            for _ in p.imap_unordered(fabrique, todo, chunksize=4):
                pass
    entries = [{"id": d["id"], "file": d["file"], "reading": d["reading"], "voice": d["voice"]["label"]} for d in tout]
    index.write_text("[\n" + ",\n".join(json.dumps(e, ensure_ascii=False) for e in entries) + "\n]\n", "utf-8")
    garde = {e["file"] for e in entries}
    for old in OUT.glob("*.mp3"):  # versions remplacées : ce script est le seul à écrire ici
        if old.name not in garde:
            old.unlink()
    print(f"{len(entries)} fichiers, {len(todo)} refaits, {sum(f.stat().st_size for f in OUT.glob('*.mp3')) // 1024} Ko")


if __name__ == "__main__":
    main()
