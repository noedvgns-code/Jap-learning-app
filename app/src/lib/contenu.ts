/**
 * Contenu validé au moment de la construction. Rien n'est relu ni corrigé ici.
 * Le sommaire est là dès l'ouverture. Les paquets des leçons s'ajoutent à la demande : voir chargement.svelte.ts.
 */
import type { Lesson, Sentence } from "../../../schema/content.ts";
import type { Fiche, Kanji, Paquet, PaquetSuite, PaquetTest, Vocabulaire } from "../../../schema/paquet.ts";
import { sommaire } from "virtual:contenu";

export type { Apercu, Fiche, Kanji, Paquet, PaquetSuite, PaquetTest, Plan, Sommaire, Suite, Theme, Vocabulaire } from "../../../schema/paquet.ts";

export const { dico, lecons, modules, suites, tests, themes, lieux, personnages, aEcrire, kana: kanas } = sommaire;
export const connus = new Set([...sommaire.ajoutables, ...themes.flatMap((t) => t.mots), ...lecons.flatMap((l) => l.bases.flatMap((b) => (b.startsWith("mot:") ? [b.slice(4)] : [])))]);

export const paquets = new Map<string, Paquet>();
export const paquetsTests = new Map<string, PaquetTest>();
export const paquetsSuites = new Map<string, PaquetSuite>();
/** Thème, nature et exemple de chaque mot de vocabulaire. */
export const infos: Vocabulaire["mots"] = {};
export const fiches: Record<string, Fiche> = {};
export const kanji: Record<string, Kanji> = {};
export const traces: Record<string, string[]> = { ...sommaire.traces };
export const audio: Record<string, string> = { ...sommaire.audio };
export const phrases = new Map<string, Sentence>();
/** Points de grammaire, avec la leçon qui les explique. */
export const points = new Map<string, Lesson["explanations"][number] & { lecon: Lesson }>();

export function ajoute(p: Paquet | PaquetTest | PaquetSuite | Vocabulaire) {
  if ("histoire" in p || "jeu" in p) {
    const s = "histoire" in p ? p.histoire : p.jeu;
    paquetsSuites.set(s.id, p);
    for (const [id, f] of Object.entries(p.fiches)) fiches[id] ??= f;
    Object.assign(audio, p.audio);
    for (const x of s.sentences) phrases.set(x.id, x);
    return;
  }
  if ("mots" in p) {
    Object.assign(infos, p.mots);
    // La fiche d'une leçon porte une note en plus : elle passe toujours devant.
    for (const [id, f] of Object.entries(p.fiches)) fiches[id] ??= f;
    Object.assign(audio, p.audio);
    for (const s of p.phrases) phrases.set(s.id, s);
    return;
  }
  if ("test" in p) {
    paquetsTests.set(p.test.id, p);
    Object.assign(audio, p.audio);
    for (const s of p.test.sentences) phrases.set(s.id, s);
    return;
  }
  paquets.set(p.lecon.id, p);
  Object.assign(fiches, p.fiches);
  for (const [k, v] of Object.entries(p.kanji)) kanji[k] = { ...v, ecrire: v.ecrire || !!kanji[k]?.ecrire };
  Object.assign(traces, p.traces);
  Object.assign(audio, p.audio);
  for (const s of p.lecon.sentences) phrases.set(s.id, s);
  for (const e of p.lecon.explanations) points.set(e.grammar, { ...e, lecon: p.lecon });
}
export const planDe = (id: string) => paquets.get(id)!.plan;

export const texteDe = (s: Sentence) => s.seg.map((x) => x.t).join("");
export const ecrit = (f: Fiche) => (f.usually_kana || !f.kanji.length ? f.kana[0]! : f.kanji[0]!);
export const estKanji = (c: string) => /[\u4e00-\u9fff]/.test(c);

/** Exemples pris dans les leçons, puis dans le vocabulaire : les phrases d'un test restent inédites. */
export const exemplesDe = (mot: string) => {
  const e = phrases.get(infos[mot]?.exemple ?? "");
  return [...[...paquets.values()].flatMap((p) => p.lecon.sentences).filter((s) => s.seg.some((x) => x.w === mot)), ...(e ? [e] : [])];
};

const portraits = import.meta.glob<string>("../../../decors/interface/*.webp", { eager: true, query: "?url", import: "default" });
export const portrait = (nom: string) => portraits[`../../../decors/interface/${nom}.webp`]!;
const decors = import.meta.glob<string>("../../../decors/*/rendu/*.webp", { eager: true, query: "?url", import: "default" });
export const PLANS = ["ciel", "lointain", "sujet", "avant"] as const;
export const decor = (lieu: string, format: "portrait" | "paysage", plan: string) => decors[`../../../decors/${lieu}/rendu/${format}-${plan}.webp`]!;
const vignettes = import.meta.glob<string>("../../../decors/*/rendu/vignette.webp", { eager: true, query: "?url", import: "default" });
export const vignette = (lieu: string) => vignettes[`../../../decors/${lieu}/rendu/vignette.webp`]!;
