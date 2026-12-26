/** Révisions espacées (FSRS). Fonctions pures : l'état se recalcule depuis le journal. */
import { createEmptyCard, fsrs, State, type Card, type Grade } from "ts-fsrs";
import type { Evenement } from "./journal.ts";

/** Une carte : quoi (mot:1311110, kanji:人, gram:san) et dans quel sens. */
export type Sens = "lire" | "dire" | "ecrire";
export const carte = (base: string, sens: Sens) => `${base}:${sens}`;
export const decompose = (id: string) => {
  const i = id.lastIndexOf(":");
  return { base: id.slice(0, i), sens: id.slice(i + 1) as Sens };
};

/** Carte ouverte par un entraînement réussi. */
const entree = (e: Extract<Evenement, { k: "acquis" | "signe" }>) => (e.k === "signe" ? carte(`kana:${e.signe}`, e.sens) : carte(`mot:${e.mot}`, "lire"));

export interface Options { retention: number; parJour: number }
const moteur = (o: Options) => fsrs({ request_retention: o.retention, enable_fuzz: false });

export function rejoue(journal: readonly Evenement[], o: Options): Map<string, Card> {
  const f = moteur(o), etats = new Map<string, Card>();
  for (const e of journal) {
    if (e.k === "acquis" || e.k === "signe") {
      // L'entraînement vaut deux « Bien » de suite : la carte revient dans quelques jours, pas dans dix minutes.
      const c = entree(e), t = new Date(e.t);
      if (!etats.has(c)) etats.set(c, f.next(f.next(createEmptyCard(t), t, 3).card, t, 3).card);
      continue;
    }
    if (e.k !== "revue") continue;
    const avant: Card = etats.get(e.carte) ?? createEmptyCard(new Date(e.t));
    etats.set(e.carte, f.next(avant, new Date(e.t), e.note as Grade).card);
  }
  return etats;
}

/** Le jour change à 4 h du matin : une révision à minuit et demi compte pour la veille. */
export const jour = (t: number) => {
  const d = new Date(t - 4 * 3600e3);
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
};

const demain = (t: number) => { const d = new Date(t - 4 * 3600e3); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 4).getTime(); };

export interface File { dues: string[]; nouvelles: string[]; prochaine: number | null }

/**
 * Ce qu'il y a à faire maintenant. `cartes` : toutes les cartes apprises, dans l'ordre des leçons.
 * La production (dire, écrire) n'apparaît qu'une fois la reconnaissance acquise.
 */
export function aFaire(cartes: readonly string[], etats: ReadonlyMap<string, Card>, journal: readonly Evenement[], maintenant: number, o: Options): File {
  const vues = new Set<string>(), aujourdHui = new Set<string>();
  for (const e of journal) {
    // Un mot ou un kana appris à part a été choisi : il ne prend pas la place des nouveautés du jour.
    if (e.k === "acquis" || e.k === "signe") vues.add(entree(e));
    if (e.k !== "revue" || vues.has(e.carte)) continue;
    vues.add(e.carte);
    if (jour(e.t) === jour(maintenant)) aujourdHui.add(e.carte);
  }
  const permise = (id: string) => {
    const { base, sens } = decompose(id);
    return sens === "lire" || etats.get(carte(base, "lire"))?.state === State.Review;
  };
  const connues = cartes.filter((c) => etats.has(c)), du = (c: string) => etats.get(c)!.due.getTime();
  // Une carte en cours d'apprentissage revient dans la même séance : on l'avance de 20 minutes au plus.
  const dues = connues.filter((c) => du(c) <= maintenant + (etats.get(c)!.state === State.Review ? 0 : 20 * 60e3)).sort((a, b) => du(a) - du(b));
  const inedites = cartes.filter((c) => !etats.has(c) && permise(c)), nouvelles = inedites.slice(0, Math.max(0, o.parJour - aujourdHui.size));
  const plusTard = connues.map(du).filter((t) => t > maintenant);
  // Des cartes jamais vues attendent leur tour : elles arrivent au prochain changement de jour.
  if (o.parJour > 0 && inedites.length > nouvelles.length) plusTard.push(demain(maintenant));
  plusTard.sort((a, b) => a - b);
  return { dues, nouvelles, prochaine: plusTard[0] ?? null };
}

/** Délai proposé pour chaque note, en millisecondes. */
export function delais(etat: Card | undefined, maintenant: number, o: Options): Record<Grade, number> {
  const r = moteur(o).repeat(etat ?? createEmptyCard(new Date(maintenant)), new Date(maintenant));
  return Object.fromEntries(([1, 2, 3, 4] as Grade[]).map((g) => [g, r[g].card.due.getTime() - maintenant])) as Record<Grade, number>;
}

export function duree(ms: number): string {
  const min = Math.round(ms / 60e3);
  if (min < 60) return `${Math.max(1, min)} min`;
  const h = Math.round(ms / 3600e3);
  if (h < 24) return `${h} h`;
  const j = Math.round(ms / 86400e3);
  if (j < 31) return j === 1 ? "1 jour" : `${j} jours`;
  const m = Math.round(j / 30.4);
  return m < 24 ? `${m} mois` : `${Math.round(m / 12)} ans`;
}
