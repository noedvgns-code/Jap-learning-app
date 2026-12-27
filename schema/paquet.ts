/** Ce que la construction remet à l'app : un sommaire, et un paquet par leçon. */
import type { Kana, Lesson, ModuleTest, Place, Scenario, Sentence, Speaker, Story } from "./content.ts";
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
  /** Vocabulaire par thème : les mots dans l'ordre où les leçons les amènent. */
  themes: Theme[];
  /** Séances de kana relues, et ce qui distingue les signes voisins. */
  kana: Kana;
  /** Tests de module : la leçon que vérifie chaque question. */
  tests: Record<string, { place: string; questions: Record<string, string> }>;
  /** Histoires et jeux de rôle, dans l'ordre des leçons qu'ils suivent. */
  suites: Suite[];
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
export interface Theme { id: string; titre: string; mots: string[] }
/** Tout le vocabulaire hors des leçons : fiches, exemples de natifs et voix. */
export interface Vocabulaire {
  mots: Record<string, { theme: string; nature: "verbe" | "adjectif" | "autre"; exemple?: string }>;
  fiches: Record<string, Fiche>;
  phrases: Sentence[];
  audio: Record<string, string>;
}
export interface Suite { id: string; genre: "histoire" | "jeu"; module: string; title: string; place: string; after: string; intro: string; /** Mots employés, nouveaux compris. */ mots: string[] }
/** Une histoire ou un jeu de rôle, avec les fiches de ses mots nouveaux. */
export type PaquetSuite = { fiches: Record<string, Fiche>; audio: Record<string, string>; lexique: Lexique } & ({ histoire: Story } | { jeu: Scenario });
export interface PaquetTest { test: ModuleTest; audio: Record<string, string>; lexique: Lexique }
