/** Résultats d'un test de module, déduits du journal : la dernière réponse donnée à chaque question. */
import type { Evenement } from "./journal.ts";

export interface Resultat { total: number; justes: number; parLecon: { lecon: string; total: number; justes: number }[] }

/** `questions` associe chaque question à sa leçon. Nul tant que le test n'a pas été fini une fois. */
export function resultatDe(test: string, questions: Record<string, string>, journal: readonly Evenement[]): Resultat | null {
  const fin = journal.findLastIndex((e) => e.k === "etape" && e.lecon === test && e.etape === "test");
  if (fin < 0) return null;
  const derniere = new Map<string, boolean>();
  // Un nouvel essai commencé puis abandonné ne change pas le dernier résultat.
  for (const e of journal.slice(0, fin)) if (e.k === "exercice" && questions[e.exercice]) derniere.set(e.exercice, e.juste);
  const parLecon = [...new Set(Object.values(questions))].sort().map((lecon) => {
    const q = Object.keys(questions).filter((x) => questions[x] === lecon);
    return { lecon, total: q.length, justes: q.filter((x) => derniere.get(x)).length };
  });
  return { total: Object.keys(questions).length, justes: parLecon.reduce((n, l) => n + l.justes, 0), parLecon };
}
