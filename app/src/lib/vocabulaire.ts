/** Apprendre des mots hors des leçons, et tirer des questions sur les mots déjà vus. Fonctions pures. */
import type { Fiche, Vocabulaire } from "../../../schema/paquet.ts";
import type { Evenement } from "./journal.ts";

/** Quatre paliers, du plus facile au plus utile : reconnaître, entendre, retrouver, puis dire sans aide. */
export const PALIERS = ["sens", "oreille", "retour", "memoire"] as const;
export type Palier = (typeof PALIERS)[number];
/** Assez pour varier, assez peu pour que le premier mot ne soit pas oublié à la fin. */
export const SERIE = 8;

/** Mots découverts mais pas encore acquis, avec leur palier, dans l'ordre de découverte. */
export function entrainement(journal: readonly Evenement[]): Map<string, number> {
  const out = new Map<string, number>();
  for (const e of journal) {
    if (e.k === "decouvre") { if (!out.has(e.mot)) out.set(e.mot, 0); }
    else if (e.k === "essai") {
      const n = out.get(e.mot);
      // Seule compte la réponse au palier en cours : un test au hasard ne fait pas sauter une étape.
      if (n !== undefined && e.palier === PALIERS[n]) out.set(e.mot, Math.max(0, n + (e.juste ? 1 : -1)));
    } else if (e.k === "acquis" || e.k === "ajoute") out.delete(e.mot);
    else if (e.k === "retire" && e.cible.startsWith("mot:")) out.delete(e.cible.slice(4));
  }
  return out;
}

/** Mot suivant : le moins avancé, sans reposer l'un des deux derniers tant qu'il en reste d'autres. */
export function suivant(restants: readonly (readonly [mot: string, palier: number])[], derniers: readonly string[]): string | undefined {
  const tri = [...restants].sort((a, b) => a[1] - b[1]);
  return (tri.find(([m]) => !derniers.slice(-2).includes(m)) ?? tri.find(([m]) => m !== derniers.at(-1)) ?? tri[0])?.[0];
}

const VIDES = new Set("les des une aux dans avec pour par sur sans que qui son ses mon mes quelque chose quelqu etre avoir faire tres plus".split(" "));
const lisse = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
/** Mots français pleins d'une traduction, sans accents ni pluriel. */
const pleins = (f: Fiche) => new Set((lisse(f.fr.join(" ")).match(/[a-z0-9]{3,}/g) ?? []).filter((m) => !VIDES.has(m)).map((m) => m.replace(/[sx]$/, "")));

/** Deux mots trop proches pour être opposés : même son, même écriture, ou un mot français en commun. */
export function proches(a: Fiche, b: Fiche): boolean {
  if (a.id === b.id || a.kana.some((k) => b.kana.includes(k)) || a.kanji.some((k) => b.kanji.includes(k))) return true;
  const pb = pleins(b);
  return [...pleins(a)].some((m) => pb.has(m));
}

export function melange<T>(l: readonly T[], alea: () => number = Math.random): T[] {
  const out = [...l];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(alea() * (i + 1)); [out[i], out[j]] = [out[j]!, out[i]!]; }
  return out;
}

/** Trois mauvaises réponses plausibles : même nature et même thème d'abord, jamais un presque synonyme. */
export function leurres(mot: string, fiches: Readonly<Record<string, Fiche>>, infos: Vocabulaire["mots"], alea: () => number = Math.random): string[] {
  const f = fiches[mot]!, ici = infos[mot], out: string[] = [];
  const note = (id: string) => { const i = infos[id]; return i && ici ? (i.nature === ici.nature ? 2 : 0) + (i.theme === ici.theme ? 1 : 0) : 0; };
  const rangs = melange(Object.keys(fiches), alea).map((id) => [id, note(id)] as const).sort((a, b) => b[1] - a[1]);
  for (const [id] of rangs) {
    if (out.length === 3) break;
    if (!proches(f, fiches[id]!) && !out.some((o) => proches(fiches[o]!, fiches[id]!))) out.push(id);
  }
  return out;
}

/** Mots dont l'une des trois dernières réponses, en révision ou en test, était fausse. */
export function oublies(mots: readonly string[], journal: readonly Evenement[]): string[] {
  const reponses = new Map<string, boolean[]>();
  for (const e of journal) {
    const m = e.k === "essai" ? e.mot : e.k === "revue" && e.carte.startsWith("mot:") ? e.carte.split(":")[1]! : null;
    if (m) reponses.set(m, [...(reponses.get(m) ?? []), e.k === "essai" ? e.juste : e.k === "revue" && e.note > 1].slice(-3));
  }
  return mots.filter((m) => reponses.get(m)?.includes(false));
}

/** Tirage d'un test au hasard : des mots différents, chacun avec une façon d'être demandé. */
export function tirage(mots: readonly string[], n: number, alea: () => number = Math.random): { mot: string; palier: Palier }[] {
  return melange(mots, alea).slice(0, n).map((mot, i) => ({ mot, palier: PALIERS[i % 3]! }));
}
