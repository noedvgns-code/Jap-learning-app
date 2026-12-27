import type { AudioEntry, GrammarPoint, Particle, ProgrammeLesson, ReadingException } from "../schema/content.ts";

export interface Issue {
  code: string;
  where: string;
  message: string;
}

export interface Token {
  surface: string;
  dict: string;
  reading: string;
  pos: string;
  begin: number;
  end: number;
  /** Vrai pour un mot de vocabulaire, faux pour une particule ou un auxiliaire. */
  content: boolean;
}

/** Forme de grammaire trouvée ; les mots sont repérés par leur position dans la phrase. */
export interface Hit {
  id: string;
  tokens: number[];
  /** Mots qui font partie de la forme elle-même : です dans « nom + です ». */
  literal: number[];
}

export interface Analysis {
  sentences: Record<string, { tokens: Token[]; grammar: Hit[] }>;
  words: Record<string, { pairs: [string, string][]; gloss: string }>;
}

export interface Input {
  /** Leçons telles que lues sur le disque, pas encore validées. */
  lessons: unknown[];
  /** Tests de module, dans le même état. */
  tests: unknown[];
  /** Histoires et jeux de rôle à embranchements, dans le même état. */
  stories: unknown[];
  scenarios: unknown[];
  /** Mots hors des leçons, dans le même état, et thèmes admis. */
  vocabulary: unknown[];
  kana: unknown;
  themes: string[];
  programme: ProgrammeLesson[];
  grammar: GrammarPoint[];
  particles: Particle[];
  exceptions: ReadingException[];
  audio: AudioEntry[];
  /** Phrases de natifs importées : identifiant → [auteur, texte]. */
  tatoeba: Map<string, [string, string]>;
  /** Écritures et lectures des mots du programme, et notes affichées dans leurs fiches, par leçon. */
  mots: Map<string, { kanji: string[]; kana: string[]; usually_kana: boolean; fr?: string[] }>;
  notes: Record<string, Record<string, string>>;
  /** Vrai si le fichier audio existe. */
  hasFile: (path: string) => boolean;
  /** Leçons publiées dans l'app. */
  published: string[];
  /** Personnages connus. */
  speakers: string[];
  /** Lieux qui ont un décor. */
  places: string[];
}

export type Analyse = (req: { sentences: { id: string; text: string }[]; words: string[] }) => Analysis;
