/** Forme de tout le contenu. L'app et les contrôles partagent ces types. */
import { z } from "zod";

const wordId = z.string().regex(/^\d{7}$/, "identifiant JMdict attendu");
const slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const lessonId = z.string().regex(/^[A-Z]\d{1,2}$/);
const text = z.string().trim().min(1);

/** Un morceau de phrase qui se touche d'un bloc : 会った → lecture あった, mot 会う. */
export const Segment = z.strictObject({
  t: z.string().min(1),
  /** Lecture en hiragana du morceau entier. Obligatoire s'il contient un kanji. */
  r: z.string().regex(/^[ぁ-ゖー]+$/).optional(),
  w: wordId.optional(),
  /** Nom propre : pas de fiche, pas de contrôle de vocabulaire. */
  name: z.literal(true).optional(),
});

/** Un mot de vocabulaire hors des leçons. Sa traduction est dans content/french.json ou JMdict, comme pour tous les mots. */
export const VocabularyWord = z.strictObject({
  id: wordId,
  theme: slug,
  /** Tournures utiles et nuances, avec leurs lectures : {疲|つか}れている. Jamais dans la traduction, qui sert de question. */
  note: text.optional(),
  /** Phrase d'un natif, recopiée telle quelle de Tatoeba. */
  example: z.strictObject({ id: z.string().regex(/^\d+$/), author: text, seg: z.array(Segment).min(1), fr: text }).optional(),
  /** Seul « ok » entre dans l'app. */
  review: z.enum(["pending", "ok", "rejected"]),
});
export type VocabularyWord = z.infer<typeof VocabularyWord>;

const kanaText = z.string().regex(/^[ぁ-ゖァ-ヺー]+$/);
/** Une séance de kana : des groupes de signes, puis des mots qui ne demandent que les signes déjà vus. */
export const KanaSession = z.strictObject({
  id: z.string().regex(/^K\d$/),
  title: text,
  goal: text,
  groups: z.array(z.array(kanaText.max(2)).min(3).max(6)).min(1),
  words: z.array(wordId).min(8),
  /** Deux mots qu'un seul signe sépare : on entend l'un des deux. */
  pairs: z.array(z.tuple([wordId, wordId])),
  rules: z.array(z.strictObject({ title: text, text })),
  review: z.enum(["pending", "ok", "rejected"]),
});
export type KanaSession = z.infer<typeof KanaSession>;
export const Kana = z.strictObject({
  sessions: z.array(KanaSession),
  /** Deux signes qui se ressemblent, et ce qui les distingue. */
  lookalikes: z.array(z.strictObject({ signs: z.tuple([kanaText.length(1), kanaText.length(1)]), text })),
});
export type Kana = z.infer<typeof Kana>;

/** Paires de vrais mots qu'un seul son sépare. Le premier mot porte le son difficile, le second ne l'a pas. */
export const SoundFamily = z.strictObject({
  id: z.enum(["longue", "petit-tsu", "n", "h", "tsu"]),
  title: text,
  text,
  pairs: z.array(z.tuple([wordId, wordId])).min(4),
});
export type SoundFamily = z.infer<typeof SoundFamily>;

export const Sentence = z.strictObject({
  id: slug,
  seg: z.array(Segment).min(1),
  fr: text,
  register: z.enum(["neutre", "poli", "familier", "honorifique"]),
  /** Qui la dit, quand elle n'est ni dans le dialogue ni dans le jeu de rôle. */
  speaker: slug.optional(),
  origin: z.discriminatedUnion("type", [
    z.strictObject({ type: z.literal("tatoeba"), id: z.string().regex(/^\d+$/), author: text }),
    z.strictObject({ type: z.literal("generated") }),
  ]),
  /** Points de grammaire que la phrase est censée illustrer. */
  shows: z.array(slug).default([]),
  /** Seul « ok » entre dans l'app. */
  review: z.enum(["pending", "ok", "rejected"]),
});

const base = {
  id: slug,
  /** Séance où l'exercice est proposé : A (comprendre), B (écouter et produire), jeu (réplique du jeu de rôle). */
  part: z.enum(["A", "B", "jeu"]),
  instruction: text,
  sentence: slug.optional(),
  /** La phrase est seulement entendue ; son texte n'apparaît qu'après la réponse. */
  listen: z.boolean().default(false),
  /** Pourquoi la bonne réponse est la bonne. */
  because: text,
};

export const Exercise = z.discriminatedUnion("type", [
  z.strictObject({
    ...base,
    type: z.literal("choice"),
    options: z.array(z.strictObject({ text, correct: z.boolean(), why: text.optional() })).min(2),
    /** Ce qui, dans l'énoncé, exclut une réponse souvent interchangeable (は et が, に et へ…). */
    context: text.optional(),
  }),
  z.strictObject({
    ...base,
    type: z.literal("input"),
    accepted: z.array(text),
    mistakes: z.array(z.strictObject({ text, why: text })).default([]),
  }),
  z.strictObject({
    ...base,
    type: z.literal("order"),
    pieces: z.array(text).min(2),
    accepted: z.array(z.array(text)),
    mistakes: z.array(z.strictObject({ order: z.array(text), why: text })).default([]),
  }),
]);

export const Line = z.strictObject({ speaker: slug, sentence: slug });

/** Jeu de rôle : l'app joue des répliques, l'élève choisit les siennes. */
export const Turn = z.union([Line, z.strictObject({ exercise: slug, speaker: slug, sentence: slug })]);

/** Exemple guidé : la phrase se construit morceau par morceau. `upto` compte les segments déjà posés. */
export const Guided = z.strictObject({
  sentence: slug,
  intro: text,
  steps: z.array(z.strictObject({ upto: z.number().int().min(1), text })).min(2),
});

export const Lesson = z.strictObject({
  id: lessonId,
  title: text,
  place: slug,
  goal: text,
  sentences: z.array(Sentence),
  dialogue: z.array(Line).min(2),
  explanations: z.array(z.strictObject({
    grammar: slug, title: text, body: text, trap: text, register: text,
    /** Phrases de la leçon qui montrent le point. */
    examples: z.array(slug).min(1),
    /** Pages consultées, jamais recopiées. */
    refs: z.array(z.url()).min(1),
  })),
  guided: Guided,
  roleplay: z.array(Turn).min(2),
  /** Ce que l'élève sait faire à la fin : « Tu sais… ». */
  able: text,
  exercises: z.array(Exercise),
});

/** Test de fin de module : phrases inédites, chaque question renvoie à la leçon à revoir. Mêmes contrôles qu'une leçon. */
export const ModuleTest = z.strictObject({
  id: z.string().regex(/^M\d{1,2}$/),
  place: slug,
  sentences: z.array(Sentence),
  questions: z.array(z.strictObject({ lesson: lessonId, exercise: Exercise })).min(1),
});

/**
 * Petite histoire à lire. Tout y est déjà connu à la leçon `after`, sauf `words` : un seul mot nouveau par phrase, et chacun revient.
 * Mêmes contrôles qu'une leçon.
 */
export const Story = z.strictObject({
  id: z.string().regex(/^H\d{1,2}$/),
  after: lessonId,
  place: slug,
  title: text,
  /** De quoi il s'agit, sans dévoiler la fin. */
  pitch: text,
  words: z.array(wordId).max(5),
  sentences: z.array(Sentence).min(6),
  /** Le texte, dans l'ordre. Le personnage « recit » raconte ; les autres parlent. `para` ouvre un paragraphe. */
  lines: z.array(z.strictObject({ speaker: slug, sentence: slug, para: z.literal(true).optional() })).min(6),
  questions: z.array(Exercise).min(3),
});

/**
 * Scène à embranchements : toutes les répliques proposées sont du bon japonais, mais chacune mène ailleurs.
 * `note` dit pourquoi. Aucun mot nouveau : tout est connu à la leçon `after`.
 */
export const Encounter = z.strictObject({
  id: z.string().regex(/^J\d{1,2}$/),
  after: lessonId,
  place: slug,
  title: text,
  /** Qui tu es, à qui tu parles, ce que tu veux obtenir. */
  pitch: text,
  role: slug,
  sentences: z.array(Sentence).min(8),
  /** On commence par la première étape. Une étape finit par des choix, un renvoi ou une fin. */
  steps: z.array(z.strictObject({
    id: slug,
    says: z.array(z.strictObject({ speaker: slug, sentence: slug })).max(4),
    choices: z.array(z.strictObject({ sentence: slug, to: slug, note: text })).min(2).max(3).optional(),
    to: slug.optional(),
    end: z.strictObject({ title: text, text }).optional(),
  })).min(4),
});

export const GrammarPoint = z.strictObject({
  id: slug,
  title: text,
  lesson: lessonId,
  detect: z.array(text),
  why_no_detector: text.optional(),
  /** Phrases de natifs (Tatoeba) qui attestent la forme. Pas encore traduites ni relues pour l'app. */
  examples: z.array(z.string().regex(/^\d+$/)).optional(),
});

/** Leçon à partir de laquelle un mot grammatical est connu dans son usage de base. */
export const Particle = z.strictObject({ surface: text, pos: text, lesson: lessonId });

export const ProgrammeLesson = z.strictObject({
  id: lessonId,
  module: z.string(),
  title: text,
  place: text,
  situation: text,
  words: z.array(wordId),
  kanji: z.array(z.string().length(1)),
  grammar: z.array(slug),
});

/** Pour un écart de lecture sans conséquence sur le sens, partout : 私 lu わたくし par Sudachi. */
export const EVERYWHERE = "*";

/** Écart admis entre la lecture écrite et Sudachi, après examen. */
export const ReadingException = z.strictObject({
  sentence: z.union([slug, z.literal(EVERYWHERE)]),
  segment: text,
  written: text,
  sudachi: text,
  reason: z.string().min(15, "expliquer pourquoi la lecture écrite est la bonne"),
});

/** `id` : phrase:l01-yuki, mot:1311110 ou kana:あ. */
export const AudioEntry = z.strictObject({ id: z.string().regex(/^(phrase|mot|kana):.+$/), file: text, reading: text, voice: text });

/** Personnage d'un dialogue. La voix est un style VOICEVOX. */
export const Speaker = z.strictObject({ name: text, voice: z.strictObject({ style: z.number().int(), label: text }) });

/** Objets à toucher dans un décor : centre et rayon, en pixels du décor. */
const spot = z.tuple([z.number(), z.number(), z.number()]);
export const Place = z.strictObject({ /** Lieu couvert ou bord de mer : pas de feuilles qui tombent. */ sansFeuilles: z.literal(true).optional(), objects: z.array(z.strictObject({ w: wordId, portrait: spot, paysage: spot })) });

/** Nom, adresse publique et contacts. Une valeur nulle cache le bouton. Ce fichier est public. */
export const Site = z.strictObject({ nom: text, adresse: z.url({ protocol: /^https$/ }).endsWith("/"), description: text.max(160), avis: z.email().nullable(), don: z.url({ protocol: /^https$/ }).nullable() });
/** Modules gratuits et prix en euros. Tout module absent de la liste est payant. */
export const Offre = z.strictObject({ gratuits: z.array(z.string().regex(/^M\d+$/)).min(1), prix: z.number().positive() });

export type Site = z.infer<typeof Site>;
export type Offre = z.infer<typeof Offre>;
export type Speaker = z.infer<typeof Speaker>;
export type Place = z.infer<typeof Place>;
export type Segment = z.infer<typeof Segment>;
export type Sentence = z.infer<typeof Sentence>;
export type Exercise = z.infer<typeof Exercise>;
export type Lesson = z.infer<typeof Lesson>;
export type ModuleTest = z.infer<typeof ModuleTest>;
/** Ce que les contrôles et la pose des lectures savent traiter : une leçon, ou un test ramené à la même forme. */
export type Unit = Omit<Lesson, "guided"> & { guided: Lesson["guided"] | null; /** Textes libres d'une scène à embranchements. */ libres?: { ou: string; t: string }[] };
export const unitOf = (t: ModuleTest): Unit => ({ id: t.id, title: t.id, place: t.place, goal: "", able: "", sentences: t.sentences, dialogue: [], explanations: [], guided: null, roleplay: [], exercises: t.questions.map((q) => q.exercise) });
export type Story = z.infer<typeof Story>;
export const unitOfStory = (h: Story): Unit => ({ id: h.id, title: h.title, place: h.place, goal: "", able: "", sentences: h.sentences, dialogue: h.lines.map(({ speaker, sentence }) => ({ speaker, sentence })), explanations: [], guided: null, roleplay: [], exercises: h.questions });
export type Encounter = z.infer<typeof Encounter>;
export const unitOfEncounter = (j: Encounter): Unit => ({ id: j.id, title: j.title, place: j.place, goal: "", able: "", sentences: j.sentences, dialogue: j.steps.flatMap((e) => [...e.says, ...(e.choices ?? []).map((c) => ({ speaker: j.role, sentence: c.sentence }))]), explanations: [], guided: null, roleplay: [], exercises: [], libres: [{ ou: "pitch", t: j.pitch }, ...j.steps.flatMap((e) => [...(e.choices ?? []).map((c) => ({ ou: `${e.id}/${c.sentence}`, t: c.note })), ...(e.end ? [{ ou: `${e.id}/fin`, t: e.end.text }] : [])])] });
export type GrammarPoint = z.infer<typeof GrammarPoint>;
export type Particle = z.infer<typeof Particle>;
export type ProgrammeLesson = z.infer<typeof ProgrammeLesson>;
export type ReadingException = z.infer<typeof ReadingException>;
export type AudioEntry = z.infer<typeof AudioEntry>;
