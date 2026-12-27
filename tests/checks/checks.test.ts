import { beforeAll, describe, expect, it } from "vitest";
import { runChecks } from "../../checks/checks.ts";
import { analyse } from "../../checks/load.ts";
import type { Analysis, Input } from "../../checks/types.ts";
import type { Lesson, ModuleTest, Scenario, Story } from "../../schema/content.ts";
import { validInput, withStories, withTest } from "./fixture.ts";

type Edit = (lesson: Lesson, input: Input) => void;
const sentence = (l: Lesson, id: string) => l.sentences.find((s) => s.id === id)!;
const seg = (l: Lesson, id: string, i: number) => sentence(l, id).seg[i]!;
const exercise = <T extends string>(l: Lesson, type: T) => l.exercises.find((e) => e.type === type) as Extract<Lesson["exercises"][number], { type: T }>;

/** Repousse un point de grammaire après la leçon testée. */
const later = (i: Input, id: string) => { i.grammar = i.grammar.map((g) => (g.id === id ? { ...g, lesson: "L40" } : g)); };
const set = (l: Lesson, i: Input, seg: Lesson["sentences"][number]["seg"]) => { sentence(l, "s-kita").seg = seg; i.audio.find((a) => a.id === "phrase:s-kita")!.reading = seg.map((g) => g.r ?? g.t).join(""); };

/** Ce qui est juste et ne doit pas être refusé. */
const FINE: [string, Edit][] = [
  ["mot figé qui contient une conjugaison pas encore vue", (l, i) => { i.grammar = i.grammar.map((g) => (g.id === "mashita-masen" ? { ...g, lesson: "L40" } : g)); i.programme.find((p) => p.id === "L01")!.words.push("1295060"); sentence(l, "s-kita").seg = [{ t: "すみません", w: "1295060" }, { t: "。" }]; i.audio.find((a) => a.id === "phrase:s-kita")!.reading = "すみません"; }],
  ["ではありません n'est pas un で de lieu", (l, i) => { later(i, "de-lieu"); later(i, "mashita-masen"); set(l, i, [{ t: "学生", r: "がくせい", w: "1206900" }, { t: "ではありません" }, { t: "。" }]); }],
  ["année d'études, avec la lecture よねんせい", (l, i) => { i.exceptions.push({ sentence: "*", segment: "四年生", written: "よねんせい", sudachi: "よんねんせい", reason: "Devant 年, quatre se lit よ." }); set(l, i, [{ t: "四年生", r: "よねんせい" }, { t: "です" }, { t: "。" }]); }],
  ["âge en chiffres et en kanji", (l, i) => { set(l, i, [{ t: "19", r: "じゅうきゅう" }, { t: "歳", r: "さい" }, { t: "と" }, { t: "十六", r: "じゅうろく" }, { t: "歳", r: "さい" }, { t: "です" }, { t: "。" }]); }],
  ["lecture écrite par l'auteur dans un texte", (l) => { l.explanations[0]!.body = "L'adjectif {辛い|からい}."; }],
];

/** [ce qui est faux, code attendu, erreur introduite] */
const ERRORS: [string, string, Edit][] = [
  ["champ obligatoire absent", "S01", (l) => { delete (l as Partial<Lesson>).goal; }],
  ["champ inventé", "S01", (l) => { (l as unknown as Record<string, unknown>)["note"] = "x"; }],
  ["mot absent de JMdict", "M01", (l) => { seg(l, "s-gakusei", 2).w = "9999999"; }],
  ["mot de JMdict inventé", "M01", (l) => { seg(l, "s-gakusei", 2).w = "1000001"; }],
  ["mot relié à la mauvaise entrée", "M02", (l) => { seg(l, "s-gakusei", 2).w = "1554310"; }],
  ["verbe conjugué relié à un autre verbe", "M02", (l) => { seg(l, "s-atta", 4).w = "1547720"; }],
  ["lecture inventée", "F01", (l) => { seg(l, "s-gakusei", 2).r = "がくしょう"; }],
  ["lecture inventée, aussi refusée par JMdict", "M02", (l) => { seg(l, "s-gakusei", 2).r = "がくしょう"; }],
  ["homographe sans exception motivée", "F01", (_, i) => { i.exceptions.pop(); }],
  ["mauvaise lecture d'un homographe", "M02", (l) => { seg(l, "s-karai", 0).r = "つらい"; }],
  ["kanji sans lecture", "F02", (l) => { delete seg(l, "s-gakusei", 0).r; }],
  ["kanji cité dans un texte, sans lecture connue", "F04", (l) => { l.explanations[0]!.body = "On dit 先生."; }],
  ["lecture affichée dans un texte et démentie par l'analyse", "F04", (l) => { l.explanations[0]!.body = "L'adjectif 辛い."; }],
  ["何 lu なん devant une particule, dans un texte", "F06", (l) => { l.explanations[0]!.body = "{何|なん}を."; l.explanations[0]!.trap = "何が."; l.sentences[0]!.seg[0] = { t: "何", r: "なん", w: "1311110" }; }],
  ["note de mot sans lecture", "F04", (_, i) => { i.notes["L39"] = { "1206900": "Vient de 先生." }; }],
  ["âge en chiffres lu de travers", "F05", (l) => { sentence(l, "s-kita").seg = [{ t: "19", r: "じゅうに" }, { t: "歳", r: "さい" }, { t: "です" }, { t: "。" }]; }],
  ["nombre sans lecture", "F05", (l) => { sentence(l, "s-kita").seg = [{ t: "19" }, { t: "歳", r: "さい" }, { t: "です" }, { t: "。" }]; }],
  ["で de lieu avant sa leçon", "G01", (l, i) => { later(i, "de-lieu"); sentence(l, "s-gakusei").seg = [{ t: "学生", r: "がくせい", w: "1206900" }, { t: "で" }, { t: "。" }]; }],
  ["découpage au milieu d'un mot", "F03", (l) => { sentence(l, "s-gakusei").seg.splice(2, 1, { t: "学", r: "がく", w: "1206900" }, { t: "生", r: "せい" }); }],
  ["mot enseigné plus tard", "V01", (l) => { sentence(l, "s-gakusei").seg.splice(2, 1, { t: "食べ物", r: "たべもの", w: "1358340" }); }],
  ["mot sans fiche", "V02", (l) => { delete seg(l, "s-gakusei", 2).w; }],
  ["grammaire enseignée plus tard", "G01", (l) => { sentence(l, "s-atta").seg.splice(4, 1, { t: "会わされた", r: "あわされた", w: "1198180" }); }],
  ["phrase qui n'illustre pas le point annoncé", "G02", (l) => { sentence(l, "s-gakusei").shows = ["tari-tari"]; }],
  ["mot grammatical qu'aucune leçon n'explique", "G04", (l) => { sentence(l, "s-gakusei").seg.splice(3, 1, { t: "ばかり" }, { t: "です" }); }],
  ["point annoncé jamais expliqué", "G03", (l) => { l.explanations = []; }],
  ["choix sans bonne réponse", "E01", (l) => { exercise(l, "choice").options[0]!.correct = false; }],
  ["choix sans mauvaise réponse", "E01", (l) => { exercise(l, "choice").options[1]!.correct = true; }],
  ["saisie sans réponse acceptée", "E01", (l) => { exercise(l, "input").accepted = []; }],
  ["distracteur identique à la réponse en kana", "E02", (l) => { exercise(l, "choice").options[1]!.text = "デス"; }],
  ["erreur listée qui est aussi une bonne réponse", "E02", (l) => { exercise(l, "input").mistakes[0]!.text = "学生です。"; }],
  ["mauvaise réponse sans explication", "E03", (l) => { delete exercise(l, "choice").options[1]!.why; }],
  ["particules interchangeables sans contexte", "E04", (l) => { const o = exercise(l, "choice").options; o[0]!.text = "は"; o[1]!.text = "が"; }],
  ["ordre avec un morceau manquant", "E05", (l) => { exercise(l, "order").accepted[0]!.pop(); }],
  ["audio manquant", "A01", (_, i) => { i.audio.shift(); }],
  ["audio d'un mot manquant", "A01", (_, i) => { i.audio.pop(); }],
  ["mot prononcé autrement", "A02", (_, i) => { i.audio.at(-1)!.reading = "うる"; }],
  ["explication sans référence", "S01", (l) => { l.explanations[0]!.refs = []; }],
  ["exercice sans raison de la bonne réponse", "S01", (l) => { delete (l.exercises[0] as { because?: string }).because; }],
  ["exemple qui n'illustre pas le point", "G02", (l) => { l.explanations[0]!.examples = ["s-atta"]; }],
  ["exemple inexistant", "I01", (l) => { l.explanations[0]!.examples = ["s-inconnue"]; }],
  ["personnage inconnu", "I01", (l) => { l.dialogue[0]!.speaker = "fantome"; }],
  ["voix d'un personnage inconnu", "I01", (l) => { l.sentences[0]!.speaker = "fantome"; }],
  ["exemple guidé incomplet", "E05", (l) => { l.guided.steps.pop(); l.guided.steps.unshift({ upto: 1, text: "x" }); }],
  ["exemple guidé dans le désordre", "E05", (l) => { l.guided.steps.reverse(); }],
  ["jeu de rôle vers un exercice absent", "I01", (l) => { l.roleplay[1] = { exercise: "e-choix", speaker: "leo", sentence: "s-gakusei" }; }],
  ["réplique jouée différente de la bonne réponse", "E05", (l) => { l.roleplay[1]!.sentence = "s-atta"; }],
  ["fichier audio absent du disque", "A01", (_, i) => { i.hasFile = () => false; }],
  ["audio qui prononce autre chose", "A02", (_, i) => { i.audio[2]!.reading = "つらいりょうりがすきです。"; }],
  ["même phrase dite par deux personnages", "A04", (l) => { l.dialogue.push({ sentence: l.dialogue[0]!.sentence, speaker: l.dialogue.find((x) => x.speaker !== l.dialogue[0]!.speaker)!.speaker }); }],
  ["dialogue vers une phrase inexistante", "I01", (l) => { l.dialogue[0]!.sentence = "s-inconnue"; }],
  ["exercice vers une phrase inexistante", "I01", (l) => { exercise(l, "choice").sentence = "s-inconnue"; }],
  ["décor inexistant", "I01", (l) => { l.place = "lune"; }],
  ["leçon hors programme", "I01", (l, i) => { l.id = "Z99"; i.published = []; }],
  ["leçon publiée introuvable", "I01", (_, i) => { i.published.push("L40"); }],
  ["même phrase écrite deux fois", "I02", (l) => { l.sentences.push({ ...structuredClone(sentence(l, "s-atta")), id: "s-copie" }); }],
  ["identifiant de phrase réutilisé", "I02", (l) => { l.sentences.push(structuredClone(sentence(l, "s-atta"))); }],
  ["mot enseigné dans deux leçons", "I02", (_, i) => { i.programme[1]!.words.push("1311110"); }],
  ["phrase Tatoeba inventée", "I03", (l) => { sentence(l, "s-atta").origin = { type: "tatoeba", id: "1", author: "x" }; }],
  ["mauvais auteur crédité", "I03", (l) => { sentence(l, "s-atta").origin = { type: "tatoeba", id: "4702", author: "x" }; }],
  ["phrase Tatoeba modifiée", "I03", (l) => { sentence(l, "s-atta").origin = { type: "tatoeba", id: "4702", author: "mookeee" }; }],
  ["phrase publiée sans relecture", "R01", (l) => { sentence(l, "s-atta").review = "pending"; }],
  ["phrase rejetée mais publiée", "R01", (l) => { sentence(l, "s-atta").review = "rejected"; }],
  ["exception qui ne sert plus", "X01", (_, i) => { i.exceptions.push({ ...i.exceptions[1]!, sentence: "s-atta" }); }],
];

/** Erreurs dans un test de module ; la première ligne n'en contient aucune. */
const MODULE: [string, string, (t: ModuleTest, input: Input) => void][] = [
  ["test juste", "", () => {}],
  ["forme fausse", "S01", (t) => { t.questions = []; }],
  ["module inconnu", "I01", (t) => { t.id = "M8"; }],
  ["question sur la leçon d'un autre module", "T01", (t) => { t.questions[0]!.lesson = "L40"; }],
  ["leçon presque pas vérifiée", "T01", (t) => { t.questions.pop(); }],
  ["test publié avant une leçon du module", "T01", (_, i) => { i.programme.find((p) => p.id === "L38")!.module = "M9"; }],
  ["mot pas encore vu", "V01", (_, i) => { i.programme.find((p) => p.id === "L01")!.words = i.programme[0]!.words.filter((w) => w !== "1540170"); i.programme.find((p) => p.id === "L40")!.words.push("1540170"); }],
  ["phrase déjà employée dans une leçon", "I02", (t, i) => { t.sentences.push({ ...structuredClone((i.lessons[0] as Lesson).sentences[0]!), id: "m9-copie" }); }],
  ["phrase sans relecture", "R01", (t) => { t.sentences[0]!.review = "pending"; }],
  ["voix absente", "A01", (_, i) => { i.audio = i.audio.filter((a) => a.id !== "phrase:m9-tomodachi"); }],
  ["mauvaise réponse sans explication", "E03", (t) => { const e = t.questions[0]!.exercise; if (e.type === "choice") delete e.options[1]!.why; }],
];
/** Erreurs dans une histoire ou un jeu de rôle ; la première ligne n'en contient aucune. */
const SUITES: [string, string, (h: Story, s: Scenario, input: Input) => void][] = [
  ["histoire et jeu de rôle justes", "", () => {}],
  ["histoire de forme fausse", "S01", (h) => { h.id = "h1"; }],
  ["jeu de rôle de forme fausse", "S01", (_, s) => { delete (s as Partial<Scenario>).role; }],
  ["leçon d'attache inconnue", "I01", (h) => { h.after = "L99"; }],
  ["publiée avant sa leçon", "H01", (h) => { h.after = "L38"; }],
  ["mot nouveau non annoncé", "V01", (h) => { h.news = []; }],
  ["mot annoncé mais déjà vu", "H01", (h) => { h.news.push("1540170"); }],
  ["mot annoncé jamais employé", "H01", (h) => { h.sentences.pop(); }],
  ["mot nouveau sans traduction", "H01", (_h, _s, i) => { i.mots.delete("1358340"); }],
  ["deux mots nouveaux dans une phrase", "H01", (h, _, i) => { i.programme.find((p) => p.id === "L01")!.words = i.programme[0]!.words.filter((w) => w !== "1277450"); i.programme.find((p) => p.id === "L40")!.words.push("1277450"); i.mots.set("1277450", { kanji: ["好き"], kana: ["すき"], usually_kana: false, fr: ["aimé"] }); h.news.push("1277450"); }],
  ["trop peu de questions", "H01", (h) => { h.questions.pop(); }],
  ["voix du mot nouveau absente", "A01", (_h, _s, i) => { i.audio.pop(); }],
  ["phrase d'histoire sans relecture", "R01", (h) => { h.sentences[0]!.review = "pending"; }],
  ["phrase écrite deux fois dans l'histoire", "I02", (h) => { h.sentences.push({ ...structuredClone(h.sentences[0]!), id: "h01-copie" }); }],
  ["kanji sans lecture dans la note d'un choix", "F04", (_, s) => { s.steps[0]!.choices![0]!.note = "On dit 先生."; }],
  ["étape inconnue", "J01", (_, s) => { s.steps[0]!.choices![0]!.next = "nulle-part"; }],
  ["étape jamais atteinte", "J01", (_, s) => { s.steps[0]!.choices![0]!.next = "fin-b"; }],
  ["conversation qui tourne en rond", "J01", (_, s) => { const { end: _fin, ...e } = s.steps[1]!; s.steps[1] = { ...e, choices: [{ sentence: "s01-ami", next: "debut", note: "x" }, { sentence: "s01-etudiant", next: "fin-b", note: "x" }] }; }],
  ["étape sans suite ni fin", "J01", (_, s) => { delete s.steps[1]!.end; }],
  ["un seul choix", "J01", (_, s) => { s.steps[0]!.choices!.pop(); }],
  ["phrase jamais dite", "J01", (_, s) => { s.steps[0]!.lines[0]!.sentence = "s01-ami"; for (const e of s.steps) e.lines[0]!.sentence = "s01-ami"; }],
  ["réplique inconnue", "I01", (_, s) => { s.steps[1]!.lines[0]!.sentence = "s01-rien"; }],
  ["une phrase, deux voix", "A04", (_, s) => { s.steps[1]!.lines.unshift({ speaker: "yuki", sentence: "s01-ami" }); }],
];
const buildSuite = (edit: (typeof SUITES)[number][2]) => { const input = withStories(); edit(input.stories[0] as Story, input.scenarios[0] as Scenario, input); return input; };
const buildTest = (edit: (typeof MODULE)[number][2]) => { const input = withTest(); edit(input.tests[0] as ModuleTest, input); return input; };

const build = (edit: Edit) => {
  const input = validInput();
  edit(input.lessons[0] as Lesson, input);
  return input;
};
const inputs = [() => {}, ...ERRORS.map((e) => e[2]), ...FINE.map((e) => e[1])].map(build).concat(MODULE.map((e) => buildTest(e[2])), SUITES.map((e) => buildSuite(e[2])));
let codes: string[][];

beforeAll(() => {
  // Charger l'analyseur prend plusieurs secondes : un seul appel pour tous les cas.
  const requests: { sentences: { id: string; text: string }[]; words: string[] }[] = [];
  const empty = { get: () => ({ tokens: [], grammar: [] }) };
  for (const input of inputs) {
    runChecks(input, (req) => {
      requests.push(req);
      return { sentences: new Proxy({}, empty), words: {} };
    });
  }
  const all = analyse({
    sentences: requests.flatMap((r, i) => r.sentences.map((s) => ({ id: `${i}:${s.id}`, text: s.text }))),
    words: [...new Set(requests.flatMap((r) => r.words))],
  });
  codes = inputs.map((input, i) => {
    const sentences: Analysis["sentences"] = {};
    for (const s of requests[i]!.sentences) sentences[s.id] = all.sentences[`${i}:${s.id}`]!;
    return runChecks(input, () => ({ sentences, words: all.words })).map((x) => `${x.code} ${x.where} ${x.message}`);
  });
}, 60_000);

it("une leçon juste passe sans aucun problème", () => expect(codes[0]).toEqual([]));

it.each(FINE.map(([label], i) => [label, ERRORS.length + 1 + i] as const))("%s : accepté", (_, i) => expect(codes[i]).toEqual([]));

describe("tests de module", () => {
  const debut = 1 + ERRORS.length + FINE.length;
  it("un test juste passe sans aucun problème", () => expect(codes[debut]).toEqual([]));
  it.each(MODULE.slice(1).map(([label, code], i) => [label, code, debut + 1 + i] as const))("%s → %s", (_, code, i) => {
    expect(codes[i]!.map((c) => c.slice(0, 3))).toContain(code);
  });
});

describe("histoires et jeux de rôle", () => {
  const debut = 1 + ERRORS.length + FINE.length + MODULE.length;
  it("ce qui est juste passe sans aucun problème", () => expect(codes[debut]).toEqual([]));
  it.each(SUITES.slice(1).map(([label, code], i) => [label, code, debut + 1 + i] as const))("%s → %s", (_, code, i) => {
    expect(codes[i]!.map((c) => c.slice(0, 3))).toContain(code);
  });
});

describe("chaque erreur volontaire est attrapée", () => {
  it.each(ERRORS.map(([label, code], i) => [label, code, i + 1] as const))("%s → %s", (_, code, i) => {
    expect(codes[i]!.map((c) => c.slice(0, 3))).toContain(code);
  });
});
