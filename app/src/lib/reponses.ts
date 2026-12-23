/** Jugement des réponses. Une réponse inconnue n'est jamais déclarée fausse. */
import { normalize } from "../../../checks/japanese.ts";
import type { Exercise } from "../../../schema/content.ts";

export type Lexique = readonly (readonly [ecrit: string, lu: string])[];
export type Jugement = { etat: "juste" } | { etat: "faux"; pourquoi: string } | { etat: "inconnu" };

/** Ce qui a été répondu, et le jugement. Texte vide : la question a été passée. */
export interface Rendu { texte: string; jugement: Jugement }

/** La réponse à montrer dans un corrigé. */
export const attendue = (ex: Exercise): string => (ex.type === "input" ? ex.accepted[0]! : ex.type === "order" ? ex.accepted[0]!.join("") : ex.options.find((o) => o.correct)!.text);

/** Remplace les mots écrits en kanji par leur lecture, les plus longs d'abord. */
export function enKana(texte: string, lexique: Lexique): string {
  return [...lexique].sort((a, b) => b[0].length - a[0].length).reduce((t, [e, l]) => t.replaceAll(e, l), texte);
}

export function juge(reponse: string, ex: Extract<Exercise, { type: "input" }>, lexique: Lexique): Jugement {
  const cle = (s: string) => normalize(enKana(s, lexique)), r = cle(reponse);
  if (ex.accepted.some((a) => cle(a) === r)) return { etat: "juste" };
  const m = ex.mistakes.find((x) => cle(x.text) === r);
  return m ? { etat: "faux", pourquoi: m.why } : { etat: "inconnu" };
}

export function jugeOrdre(ordre: readonly string[], ex: Extract<Exercise, { type: "order" }>): Jugement {
  const pareil = (a: readonly string[]) => a.length === ordre.length && a.every((x, i) => x === ordre[i]);
  if (ex.accepted.some(pareil)) return { etat: "juste" };
  const m = ex.mistakes.find((x) => pareil(x.order));
  return m ? { etat: "faux", pourquoi: m.why } : { etat: "inconnu" };
}
