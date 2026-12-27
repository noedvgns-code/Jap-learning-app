/** Test de placement : deux questions par leçon, module après module, et on s'arrête dès que ça ne sert plus à rien. Fonctions pures. */
import type { ModuleTest } from "../../../schema/content.ts";
import { melange } from "./vocabulaire.ts";

export type Question = ModuleTest["questions"][number];
export interface Reponse { lecon: string; juste: boolean }
/** Trois erreurs dans un module : c'est là qu'il faut commencer. */
export const ERREURS = 3;

/** D'abord une question sur chaque leçon, puis une seconde : un module inconnu se voit en quelques questions. */
export function questionsDe(test: Pick<ModuleTest, "questions">, alea: () => number = Math.random): Question[] {
  const parLecon = new Map<string, Question[]>();
  for (const q of melange(test.questions, alea)) parLecon.set(q.lesson, [...(parLecon.get(q.lesson) ?? []), q]);
  const lecons = [...parLecon.keys()].sort();
  return [0, 1].flatMap((i) => lecons.flatMap((l) => parLecon.get(l)![i] ?? []));
}
export const cale = (reponses: readonly Reponse[]) => reponses.filter((r) => !r.juste).length >= ERREURS;

export interface Conseil {
  /** Leçon où commencer ; nulle si tout ce qui est testé est su. */
  debut: string | null;
  /** Leçons d'avant, sans aucune erreur : leurs mots peuvent rejoindre les révisions. */
  sues: string[];
  /** Leçons d'avant, avec une erreur : à relire, sans tout refaire. */
  aRevoir: string[];
}
/** `modules` : les réponses de chaque module testé, dans l'ordre. Seul le dernier peut avoir calé. */
export function conseil(modules: readonly (readonly Reponse[])[]): Conseil {
  const dernier = modules.at(-1) ?? [], ratees = new Set(modules.flat().filter((r) => !r.juste).map((r) => r.lecon));
  const debut = cale(dernier) ? [...new Set(dernier.map((r) => r.lecon))].sort().find((l) => ratees.has(l))! : null;
  // Une leçon du dernier module n'a parfois eu qu'une question : trop peu pour dire qu'elle est sue.
  const vues = new Map<string, number>();
  for (const r of modules.flat()) vues.set(r.lecon, (vues.get(r.lecon) ?? 0) + 1);
  const avant = [...vues.keys()].sort().filter((l) => !debut || l < debut);
  return { debut, sues: avant.filter((l) => !ratees.has(l) && vues.get(l)! > 1), aRevoir: avant.filter((l) => ratees.has(l) || vues.get(l)! < 2) };
}
