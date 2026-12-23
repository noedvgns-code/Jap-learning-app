export interface Fiche {
  id: string;
  kanji: string[];
  kana: string[];
  fr: string[];
  fr_source: "jmdict" | "generated" | null;
  level: string | null;
}
export type Lieu = "sanctuaire" | "tokyo-nuit";
export type Lecture = "toujours" | "jamais";
