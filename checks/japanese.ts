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
