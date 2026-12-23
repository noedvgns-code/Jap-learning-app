/** Les 46 kana simples, dans l'ordre du tableau japonais. null : case vide. */
type Ligne = readonly [string | null, string][];
const l = (kana: string, sons: string): Ligne => {
  const s = sons.split(" ");
  return [...kana].map((k, i) => [k === "＿" ? null : k, s[i] === "_" ? "" : s[i]!]);
};

export const HIRAGANA: readonly Ligne[] = [
  l("あいうえお", "a i u e o"),
  l("かきくけこ", "ka ki ku ke ko"),
  l("さしすせそ", "sa shi su se so"),
  l("たちつてと", "ta chi tsu te to"),
  l("なにぬねの", "na ni nu ne no"),
  l("はひふへほ", "ha hi fu he ho"),
  l("まみむめも", "ma mi mu me mo"),
  l("や＿ゆ＿よ", "ya _ yu _ yo"),
  l("らりるれろ", "ra ri ru re ro"),
  l("わ＿＿＿を", "wa _ _ _ o"),
  l("ん＿＿＿＿", "n _ _ _ _"),
];

export const enKatakana = (s: string) => s.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
export const KATAKANA: readonly Ligne[] = HIRAGANA.map((r) => r.map(([k, s]) => [k && enKatakana(k), s] as [string | null, string]));
