/** Sons proches : quelles paires faire entendre, et lequel des deux mots. Fonctions pures. */
import type { SoundFamily } from "../../../schema/content.ts";
import type { Evenement } from "./journal.ts";

export interface Question { dit: string; paire: readonly [string, string] }
const PAR_SERIE = 10;
/** Dernière réponse donnée pour chaque mot entendu. */
export const entendus = (famille: string, journal: readonly Evenement[]) => new Map(journal.flatMap((e) => (e.k === "exercice" && e.exercice.startsWith(`son:${famille}:`) ? [[e.exercice.split(":")[2]!, e.juste] as const] : [])));

/** Paires sues : les deux mots reconnus la dernière fois. */
export const sues = (f: SoundFamily, journal: readonly Evenement[]) => { const v = entendus(f.id, journal); return f.pairs.filter((p) => p.every((m) => v.get(m))).length; };

/** Les mots manqués d'abord, puis les jamais entendus, puis les autres. Jamais deux fois la même paire de suite quand on peut l'éviter. */
export function serie(f: SoundFamily, journal: readonly Evenement[], melange: <T>(l: readonly T[]) => T[]): Question[] {
  const v = entendus(f.id, journal), rang = (m: string) => (v.get(m) === false ? 0 : v.has(m) ? 2 : 1);
  const choisies = melange(f.pairs.flatMap((p) => p.map((dit) => ({ dit, paire: p })))).sort((a, b) => rang(a.dit) - rang(b.dit)).slice(0, PAR_SERIE);
  // D'abord un mot de chaque paire, puis l'autre : deux questions de suite ne portent pas sur la même paire.
  const ordre = melange(choisies), second = (q: (typeof choisies)[number]) => ordre.findIndex((x) => x.paire === q.paire) !== ordre.indexOf(q);
  return [...ordre.filter((q) => !second(q)), ...ordre.filter(second)];
}
