/** Contenu validé au moment de la construction. Rien n'est relu ni corrigé ici. */
import type { Lesson, Place, Sentence, Speaker } from "../../../schema/content.ts";
import contenu from "virtual:contenu";

export interface Fiche { id: string; kanji: string[]; kana: string[]; usually_kana: boolean; fr: string[]; fr_source: "jmdict" | "generated" | null; level: string | null; note?: string }
export interface Kanji { k: string; fr: string[]; on: string[]; kun: string[]; ecrire: boolean }
export interface Plan { id: string; title: string; words: string[]; kanji: string[]; grammar: string[] }
export interface Contenu {
  lecons: Lesson[];
  plans: Plan[];
  prevues: number;
  fiches: Record<string, Fiche>;
  kanji: Record<string, Kanji>;
  traces: Record<string, string[]>;
  audio: Record<string, string>;
  personnages: Record<string, Speaker>;
  lieux: Record<string, Place>;
  lexique: [string, string][];
}

export const { lecons, plans, prevues, fiches, kanji, traces, audio, personnages, lieux, lexique } = contenu;

export const phrases = new Map<string, Sentence>(lecons.flatMap((l) => l.sentences.map((s) => [s.id, s] as const)));
export const texteDe = (s: Sentence) => s.seg.map((x) => x.t).join("");
export const ecrit = (f: Fiche) => (f.usually_kana || !f.kanji.length ? f.kana[0]! : f.kanji[0]!);
export const estKanji = (c: string) => /[\u4e00-\u9fff]/.test(c);

/** Points de grammaire, avec la leçon qui les explique. */
export const points = new Map(lecons.flatMap((l) => l.explanations.map((e) => [e.grammar, { ...e, lecon: l }] as const)));
export const exemplesDe = (mot: string) => [...phrases.values()].filter((s) => s.seg.some((x) => x.w === mot));

const portraits = import.meta.glob<string>("../../../decors/interface/*.webp", { eager: true, query: "?url", import: "default" });
export const portrait = (nom: string) => portraits[`../../../decors/interface/${nom}.webp`]!;
const decors = import.meta.glob<string>("../../../decors/*/rendu/*.webp", { eager: true, query: "?url", import: "default" });
export const PLANS = ["ciel", "lointain", "sujet", "avant"] as const;
export const decor = (lieu: string, format: "portrait" | "paysage", plan: string) => decors[`../../../decors/${lieu}/rendu/${format}-${plan}.webp`]!;
