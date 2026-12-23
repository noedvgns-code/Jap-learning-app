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

export const Sentence = z.strictObject({
  id: slug,
  seg: z.array(Segment).min(1),
  fr: text,
  register: z.enum(["neutre", "poli", "familier", "honorifique"]),
  origin: z.discriminatedUnion("type", [
    z.strictObject({ type: z.literal("tatoeba"), id: z.string().regex(/^\d+$/), author: text }),
    z.strictObject({ type: z.literal("generated") }),
  ]),
  /** Points de grammaire que la phrase est censée illustrer. */
  shows: z.array(slug).default([]),
  /** Seul « ok » entre dans l'app. */
  review: z.enum(["pending", "ok", "rejected"]),
});

const base = { id: slug, instruction: text, sentence: slug.optional() };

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

export const Line = z.strictObject({ speaker: text, voice: text, sentence: slug });

export const Lesson = z.strictObject({
  id: lessonId,
  title: text,
  place: slug,
  goal: text,
  sentences: z.array(Sentence),
  dialogue: z.array(Line).min(2),
  explanations: z.array(z.strictObject({ grammar: slug, body: text, trap: text, register: text })),
  exercises: z.array(Exercise),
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

export const AudioEntry = z.strictObject({ sentence: slug, file: text, reading: text, voice: text });

export type Segment = z.infer<typeof Segment>;
export type Sentence = z.infer<typeof Sentence>;
export type Exercise = z.infer<typeof Exercise>;
export type Lesson = z.infer<typeof Lesson>;
export type GrammarPoint = z.infer<typeof GrammarPoint>;
export type Particle = z.infer<typeof Particle>;
export type ProgrammeLesson = z.infer<typeof ProgrammeLesson>;
export type ReadingException = z.infer<typeof ReadingException>;
export type AudioEntry = z.infer<typeof AudioEntry>;
