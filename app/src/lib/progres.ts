/** Où en est l'élève, déduit du journal. Fonctions pures : aucun point, aucune série, seulement ce qui est su. */
import { State, type Card } from "ts-fsrs";
import type { Evenement } from "./journal.ts";
import { carte, decompose } from "./revisions.ts";

export const GENRES = ["mot", "kana", "kanji", "gram"] as const;
export type Genre = (typeof GENRES)[number];
export interface Memoire { genre: Genre; total: number; solides: number; encours: number }
/** Trois semaines après la dernière révision, encore neuf chances sur dix de s'en souvenir. */
const SOLIDE = 21;

export function memoire(appris: Iterable<string>, cartes: ReadonlyMap<string, Card>): Memoire[] {
  const out = new Map<Genre, Memoire>(GENRES.map((genre) => [genre, { genre, total: 0, solides: 0, encours: 0 }]));
  for (const base of appris) {
    const m = out.get(base.slice(0, base.indexOf(":")) as Genre);
    if (!m) continue;
    m.total++;
    const c = cartes.get(carte(base, "lire")) ?? cartes.get(carte(base, "ecrire"));
    if (c?.state === State.Review && c.stability >= SOLIDE) m.solides++;
    else if (c) m.encours++;
  }
  return [...out.values()].filter((m) => m.total);
}

/** Cartes déjà vues qui reviendront, jour par jour. Le retard compte pour aujourd'hui ; le jour change à 4 h. */
export function semaine(cartes: readonly string[], etats: ReadonlyMap<string, Card>, maintenant: number): { debut: number; n: number }[] {
  const d = new Date(maintenant - 4 * 3600e3), debuts = Array.from({ length: 8 }, (_, i) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, 4).getTime());
  return debuts.slice(0, 7).map((debut, i) => ({ debut, n: cartes.filter((c) => { const t = etats.get(c)?.due.getTime(); return t !== undefined && t < debuts[i + 1]! && (i === 0 || t >= debut); }).length }));
}

/** Ce qui a été oublié au moins deux fois, le plus tenace d'abord. */
export function resiste(cartes: readonly string[], etats: ReadonlyMap<string, Card>, n: number): { base: string; oublis: number }[] {
  const oublis = new Map<string, number>();
  for (const c of cartes) { const l = etats.get(c)?.lapses ?? 0, { base } = decompose(c); if (l) oublis.set(base, (oublis.get(base) ?? 0) + l); }
  return [...oublis].filter(([, l]) => l >= 2).sort((a, b) => b[1] - a[1]).slice(0, n).map(([base, l]) => ({ base, oublis: l }));
}

/** Leçons où une réponse sur quatre au moins était fausse la dernière fois. `deTest` : la leçon que vérifie chaque question de test. */
export function aReprendre(journal: readonly Evenement[], deTest: Readonly<Record<string, string>>): { lecon: string; faux: number; total: number }[] {
  const dernier = new Map<string, boolean>();
  for (const e of journal) if (e.k === "exercice") dernier.set(e.exercice, e.juste);
  const out = new Map<string, { lecon: string; faux: number; total: number }>();
  for (const [ex, juste] of dernier) {
    const lecon = deTest[ex] ?? /^(l\d+)-/.exec(ex)?.[1]?.toUpperCase();
    if (!lecon) continue;
    const l = out.get(lecon) ?? { lecon, faux: 0, total: 0 };
    l.total++; if (!juste) l.faux++;
    out.set(lecon, l);
  }
  return [...out.values()].filter((l) => l.faux >= 2 && l.faux * 4 >= l.total).sort((a, b) => b.faux / b.total - a.faux / a.total || a.lecon.localeCompare(b.lecon));
}
