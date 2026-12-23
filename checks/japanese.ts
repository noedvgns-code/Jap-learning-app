import type { Segment } from "../schema/content.ts";
import type { Token } from "./types.ts";

export const hasKanji = (s: string) => /[㐀-鿿々]/.test(s);

export const toHiragana = (s: string) =>
  s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60));

export const textOf = (seg: Segment[]) => seg.map((s) => s.t).join("");

export const readingOf = (seg: Segment[]) => seg.map((s) => s.r ?? toHiragana(s.t)).join("");

/** Deux réponses ne diffèrent pas si seuls changent kana, espaces ou ponctuation. */
export const normalize = (s: string) =>
  toHiragana(s.normalize("NFKC")).replace(/[\s。、.,!?！？「」・〜~]/g, "").toLowerCase();

const CHIFFRES = [["ゼロ", "れい"], ["いち"], ["に"], ["さん"], ["よん", "し", "よ"], ["ご"], ["ろく"], ["なな", "しち"], ["はち"], ["きゅう", "く"]];
const CENT: Record<number, string> = { 1: "ひゃく", 3: "さんびゃく", 6: "ろっぴゃく", 8: "はっぴゃく" };
const MILLE: Record<number, string> = { 1: "せん", 3: "さんぜん", 8: "はっせん" };
export const isNumber = (s: string) => /^([0-9０-９]+|[一二三四五六七八九十百千]+)$/.test(s);

/** Lectures possibles d'un nombre écrit en chiffres ou en kanji, de 0 à 9999. Vide si l'écriture n'est pas un nombre. */
export function numberReadings(s: string): string[] {
  let n = 0;
  if (/^[0-9０-９]+$/.test(s)) n = Number(s.normalize("NFKC"));
  else {
    const m = /^(?:([二三四五六七八九]?)千)?(?:([二三四五六七八九]?)百)?(?:([二三四五六七八九]?)十)?([一二三四五六七八九]?)$/.exec(s);
    if (!m) return [];
    const d = (c: string | undefined) => "一二三四五六七八九".indexOf(c!) + 1;
    n = [1000, 100, 10].reduce((t, k, i) => t + (m[i + 1] === undefined ? 0 : (d(m[i + 1] || "一")) * k), m[4] ? d(m[4]) : 0);
  }
  if (n > 9999) return [];
  if (n < 10) return CHIFFRES[n]!;
  const [a, b, c, u] = String(n).padStart(4, "0").split("").map(Number) as [number, number, number, number];
  const head = (a ? (MILLE[a] ?? `${CHIFFRES[a]![0]}せん`) : "") + (b ? (CENT[b] ?? `${CHIFFRES[b]![0]}ひゃく`) : "");
  const tens = !c ? [""] : c === 1 ? ["じゅう"] : CHIFFRES[c]!.filter((x) => x !== "よ" && x !== "く").map((x) => `${x}じゅう`);
  return tens.flatMap((t) => (u ? CHIFFRES[u]!.map((x) => head + t + x) : [head + t]));
}

/** Verbes dont la partie écrite en kanji change de lecture en se conjuguant. */
const IRREGULAR: [RegExp, string[]][] = [
  [/^来/, ["く", "き", "こ"]],
  [/^為/, ["す", "し", "さ", "せ"]],
];

/** Lecture de la partie en kanji, une fois retirées les kana de la fin. */
function stemReading(text: string, reading: string): string | null {
  const tail = toHiragana(/[^㐀-鿿々]*$/.exec(text)![0]);
  return reading.endsWith(tail) ? reading.slice(0, reading.length - tail.length) : null;
}

/**
 * Formes du dictionnaire possibles pour un morceau : 会った (会っ + た) → 会う.
 * Tout ce qui suit le mot conjugué doit être grammatical.
 */
function lemmas(tokens: Token[]): string[] {
  const out: string[] = [];
  let before = "";
  for (const [i, t] of tokens.entries()) {
    const rest = tokens.slice(i + 1);
    if (rest.every((x) => !x.content || x.pos.includes("非自立可能"))) out.push(before + t.dict, before + t.surface);
    before += t.surface;
  }
  return out;
}

/** Vrai si le morceau, avec sa lecture, est bien une forme de ce mot de JMdict. */
export function matchesWord(seg: Segment, tokens: Token[], pairs: [string, string][]): boolean {
  const reading = seg.r ?? toHiragana(seg.t);
  if (pairs.some(([w, r]) => w === seg.t && r === reading)) return true;
  const candidates = new Set(lemmas(tokens));
  return pairs.some(([w, r]) => {
    if (!candidates.has(w)) return false;
    if (!hasKanji(w)) return true;
    if (!hasKanji(seg.t)) return false;
    const irregular = IRREGULAR.find(([re]) => re.test(w));
    const here = stemReading(seg.t, reading);
    if (irregular) return here !== null && irregular[1].includes(here);
    return here !== null && here === stemReading(w, r);
  });
}
