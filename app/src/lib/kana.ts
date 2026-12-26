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
export const enHiragana = (s: string) => s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));
export const KATAKANA: readonly Ligne[] = HIRAGANA.map((r) => r.map(([k, s]) => [k && enKatakana(k), s] as [string | null, string]));

/** Les voix sont enregistrées une fois : ア et あ se prononcent pareil. */
export const voixKana = (signe: string) => `kana:${enHiragana(signe)}`;
/** Les 46 signes simples s'écrivent de mémoire ; les autres s'en déduisent. */
const SIMPLES = new Set([...HIRAGANA, ...KATAKANA].flat().flatMap(([k]) => k ?? []));
export const aTracer = (signe: string) => SIMPLES.has(signe);
export const ecriture = (signe: string) => (/^[ァ-ヶー]/.test(signe) ? "katakana" : "hiragana");

/** Écrits autrement, mais dits pareil : jamais l'un contre l'autre. */
const PAREILS: Record<string, string> = { ぢ: "じ", づ: "ず", を: "お" };
const dit = (s: string) => { const h = enHiragana(s); return PAREILS[h] ?? h; };

type Voisins = readonly { signs: readonly [string, string]; text: string }[];
/** Ce qui distingue deux signes faciles à confondre. */
export const difference = (a: string, b: string, voisins: Voisins) => voisins.find(({ signs: [x, y] }) => (x === a && y === b) || (x === b && y === a))?.text;

/** Trois autres signes : d'abord ceux qui ressemblent, puis ceux du même groupe, puis d'autres déjà vus. Jamais deux fois le même son. */
export function leurresSigne(signe: string, groupe: readonly string[], vus: readonly string[], voisins: Voisins, melange: <T>(l: readonly T[]) => T[]): string[] {
  const ressemble = voisins.flatMap(({ signs: [a, b] }) => (a === signe ? [b] : b === signe ? [a] : []));
  const connus = new Set([...groupe, ...vus]), out: string[] = [], sons = new Set([dit(signe)]);
  for (const s of [...melange(ressemble.filter((x) => connus.has(x))), ...melange(groupe), ...melange(vus.filter((v) => ecriture(v) === ecriture(signe)))]) {
    if (out.length === 3) break;
    if (!sons.has(dit(s))) { sons.add(dit(s)); out.push(s); }
  }
  return out;
}
