import { Lesson } from "../../../schema/content.ts";
import brut from "../../../content/lessons/L01.json";

/** Espaces insécables de la typographie française : « mot », pourquoi ? */
const typo = (_: string, v: unknown) =>
  typeof v === "string" ? v.replace(/« /g, "«\u202f").replace(/ (»|[?!;])/g, "\u202f$1").replace(/ :/g, "\u00a0:") : v;

export const lecon = Lesson.parse(JSON.parse(JSON.stringify(brut), typo));
const phrases = new Map(lecon.sentences.map((s) => [s.id, s]));
export const repliques = lecon.dialogue.map((l) => ({ ...l, phrase: phrases.get(l.sentence)! }));
export const explication = lecon.explanations.find((e) => e.grammar === "desu")!;
export const question = lecon.exercises.find((e) => e.type === "choice")!;
