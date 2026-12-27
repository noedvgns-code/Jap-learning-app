/** Mini-programme et leçon valides, réservés aux tests. Ce n'est pas du contenu de l'app. */
import type { Lesson, ModuleTest } from "../../schema/content.ts";
import type { Input } from "../../checks/types.ts";
import { loadGrammar, loadParticles } from "../../checks/load.ts";
import { readingOf } from "../../checks/japanese.ts";

const plan = (id: string, words: string[], grammar: string[] = [], kanji: string[] = []) => ({
  id, module: "M1", title: id, place: "sanctuaire", situation: "essai", words, grammar, kanji,
});

export function validLesson(): Lesson {
  return {
    id: "L39",
    title: "Essai",
    place: "sanctuaire",
    goal: "Vérifier les contrôles",
    sentences: [
      {
        id: "s-gakusei", fr: "Je suis étudiant.", register: "poli", origin: { type: "generated" }, shows: ["desu"], review: "ok",
        seg: [{ t: "私", r: "わたし", w: "1311110" }, { t: "は" }, { t: "学生", r: "がくせい", w: "1206900" }, { t: "です" }, { t: "。" }],
      },
      {
        id: "s-atta", fr: "Hier, j'ai vu un ami.", register: "familier", origin: { type: "generated" }, shows: ["ta-familier"], review: "ok",
        seg: [{ t: "昨日", r: "きのう", w: "1579260" }, { t: "、" }, { t: "友達", r: "ともだち", w: "1540170" }, { t: "に" }, { t: "会った", r: "あった", w: "1198180" }, { t: "。" }],
      },
      {
        id: "s-karai", fr: "J'aime les plats épicés.", register: "poli", origin: { type: "generated" }, shows: ["ga-suki"], review: "ok",
        seg: [{ t: "辛い", r: "からい", w: "1365850" }, { t: "料理", r: "りょうり", w: "1554310" }, { t: "が" }, { t: "好き", r: "すき", w: "1277450" }, { t: "です" }, { t: "。" }],
      },
      {
        id: "s-kita", fr: "Marie est venue.", register: "poli", origin: { type: "generated" }, shows: [], review: "ok",
        seg: [{ t: "マリー", name: true }, { t: "さん" }, { t: "が" }, { t: "来ました", r: "きました", w: "1547720" }, { t: "。" }],
      },
    ],
    dialogue: [{ speaker: "leo", sentence: "s-gakusei" }, { speaker: "yuki", sentence: "s-atta" }],
    explanations: [{ grammar: "desu", title: "Titre", body: "Corps.", trap: "Piège.", register: "Registre.", examples: ["s-gakusei"], refs: ["https://example.org/"] }],
    guided: { sentence: "s-gakusei", intro: "Intro.", steps: [{ upto: 2, text: "Thème." }, { upto: 4, text: "Fin." }] },
    roleplay: [{ speaker: "yuki", sentence: "s-atta" }, { exercise: "e-jeu", speaker: "leo", sentence: "s-gakusei" }],
    able: "Tu sais essayer.",
    exercises: [
      {
        id: "e-choix", part: "A", listen: false, because: "Raison.", type: "choice", instruction: "Complète.", sentence: "s-gakusei",
        options: [{ text: "です", correct: true }, { text: "ます", correct: false, why: "ます s'attache à un verbe." }],
      },
      { id: "e-saisie", part: "B", listen: false, because: "Raison.", type: "input", instruction: "Traduis.", accepted: ["学生です", "私は学生です"], mistakes: [{ text: "学生ます", why: "ます s'attache à un verbe." }] },
      { id: "e-jeu", part: "jeu", listen: false, because: "Raison.", type: "choice", instruction: "Réponds.", options: [{ text: "私は学生です。", correct: true }, { text: "私は学生ます。", correct: false, why: "ます s'attache à un verbe." }] },
      { id: "e-ordre", part: "A", listen: false, because: "Raison.", type: "order", instruction: "Remets en ordre.", pieces: ["私", "は", "学生", "です"], accepted: [["私", "は", "学生", "です"]], mistakes: [{ order: ["学生", "は", "私", "です"], why: "Autre sens." }] },
    ],
  };
}

export function validInput(): Input {
  const lesson = validLesson();
  return {
    lessons: [lesson],
    tests: [],
    stories: [],
    encounters: [],
    sounds: [],
    vocabulary: [],
    kana: { sessions: [], lookalikes: [] },
    themes: ["gens"],
    programme: [
      plan("L01", ["1311110", "1206900", "1579260", "1540170", "1198180", "1365850", "1554310", "1277450", "1547720"]),
      ...Array.from({ length: 37 }, (_, i) => plan(`L${String(i + 2).padStart(2, "0")}`, [])),
      plan("L39", ["1473740"], ["desu"]),
      plan("L40", ["1358340"]),
      ...Array.from({ length: 20 }, (_, i) => plan(`L${i + 41}`, [])),
    ],
    grammar: loadGrammar(),
    particles: loadParticles(),
    exceptions: [
      { sentence: "*", segment: "私", written: "わたし", sudachi: "わたくし", reason: "Lecture courante, admise par JMdict pour 私." },
      { sentence: "s-karai", segment: "辛い", written: "からい", sudachi: "つらい", reason: "Avec un plat, 辛い signifie « épicé » et se lit からい." },
    ],
    audio: [
      ...lesson.sentences.map((s) => ({ id: `phrase:${s.id}`, file: `${s.id}.mp3`, reading: readingOf(s.seg), voice: "a" })),
      { id: "mot:1473740", file: "m.mp3", reading: "かう", voice: "a" },
    ],
    tatoeba: new Map([["4702", ["mookeee", "何かしてみましょう。"]]]),
    mots: new Map([["1206900", { kanji: ["学生"], kana: ["がくせい"], usually_kana: false }]]),
    notes: { L39: {} },
    hasFile: () => true,
    published: ["L39"],
    speakers: ["yuki", "leo"],
    places: ["sanctuaire"],
  };
}

/** Test d'un module réduit à la leçon L39. À placer dans un programme où L39 est seule en « M9 ». */
export function withTest(): Input {
  const input = validInput();
  input.programme.find((p) => p.id === "L39")!.module = "M9";
  const q = (id: string) => ({ lesson: "L39", exercise: { id, part: "B" as const, listen: false, because: "Raison.", type: "choice" as const, instruction: "Complète.", options: [{ text: "です", correct: true }, { text: "ます", correct: false, why: "ます s'attache à un verbe." }] } });
  const test: ModuleTest = {
    id: "M9", place: "sanctuaire", questions: [q("m9-a"), q("m9-b")],
    sentences: [{ id: "m9-tomodachi", fr: "C'est un ami.", register: "poli", origin: { type: "generated" }, shows: ["desu"], review: "ok", seg: [{ t: "友達", r: "ともだち", w: "1540170" }, { t: "です" }, { t: "。" }] }],
  };
  input.tests = [test];
  input.published.push("M9");
  input.audio.push({ id: "phrase:m9-tomodachi", file: "t.mp3", reading: "ともだちです", voice: "a" });
  return input;
}
