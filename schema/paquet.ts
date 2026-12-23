/** Ce que la construction remet à l'app : un sommaire, et un paquet par leçon. */
import type { Lesson, ModuleTest, Place, Speaker } from "./content.ts";
import type { Lexique } from "./lectures.ts";

export interface Fiche { id: string; kanji: string[]; kana: string[]; usually_kana: boolean; fr: string[]; fr_source: "jmdict" | "generated" | null; level: string | null; note?: string }
export interface Kanji { k: string; fr: string[]; on: string[]; kun: string[]; ecrire: boolean }
export interface Plan { id: string; words: string[]; kanji: string[]; grammar: string[] }
export interface Apercu { id: string; module: string; title: string; place: string; goal: string; able: string; bases: string[] }
export interface Module { id: string; titre: string; but: string; prevues: number }
export interface Sommaire {
  /** Empreinte et poids de chaque fichier du dictionnaire. */
  dico: Record<"courants" | "reste", { v: string; octets: number }>;
  lecons: Apercu[];
  modules: Module[];
  /** Tests de module : la leçon que vérifie chaque question. */
  tests: Record<string, { place: string; questions: Record<string, string> }>;
  lieux: Record<string, Place>;
  /** Mots qui ont une fiche sans être au programme : objets des décors. */
  ajoutables: string[];
  aEcrire: string;
  traces: Record<string, string[]>;
  audio: Record<string, string>;
  personnages: Record<string, Speaker>;
}
export interface Paquet {
  lecon: Lesson;
  plan: Plan;
  fiches: Record<string, Fiche>;
  kanji: Record<string, Kanji>;
  traces: Record<string, string[]>;
  audio: Record<string, string>;
  lexique: Lexique;
}
export interface PaquetTest { test: ModuleTest; audio: Record<string, string>; lexique: Lexique }
