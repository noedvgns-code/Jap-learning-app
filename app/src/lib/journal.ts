/**
 * Le journal : on ajoute, on ne réécrit jamais. Tout l'état (révisions, étapes) s'en déduit,
 * donc importer un journal venu d'un autre appareil fusionne au lieu d'écraser.
 */
import { z } from "zod";

const commun = { id: z.string().min(8), t: z.number().int().positive(), d: z.string().min(1) };
export const Evenement = z.discriminatedUnion("k", [
  /** Étape d'une leçon terminée. */
  z.object({ ...commun, k: z.literal("etape"), lecon: z.string(), etape: z.string() }),
  /** Mots, kanji et grammaire d'une leçon rejoignent les révisions. */
  z.object({ ...commun, k: z.literal("apprend"), lecon: z.string() }),
  /** Mot ramassé dans un décor. */
  z.object({ ...commun, k: z.literal("ajoute"), lecon: z.string(), mot: z.string() }),
  z.object({ ...commun, k: z.literal("revue"), carte: z.string(), note: z.number().int().min(1).max(4) }),
  z.object({ ...commun, k: z.literal("exercice"), exercice: z.string(), juste: z.boolean() }),
  /** Remarque sur une phrase, à montrer à un natif. */
  z.object({ ...commun, k: z.literal("signale"), phrase: z.string(), texte: z.string(), remarque: z.string() }),
  z.object({ ...commun, k: z.literal("retire"), cible: z.string() }),
]);
export type Evenement = z.infer<typeof Evenement>;

export const Sauvegarde = z.object({ app: z.literal("japonais"), version: z.literal(1), journal: z.array(Evenement) });

/** Union des deux journaux, sans doublon, dans l'ordre du temps. */
export function fusionne(a: readonly Evenement[], b: readonly Evenement[]): Evenement[] {
  const tout = new Map([...a, ...b].map((e) => [e.id, e]));
  return [...tout.values()].sort((x, y) => x.t - y.t || (x.id < y.id ? -1 : 1));
}
