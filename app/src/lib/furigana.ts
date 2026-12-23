const kana = /[ぁ-ゖァ-ヺー]/;
const lisse = (c: string) => c.replace(/[ァ-ヶ]/, (x) => String.fromCharCode(x.charCodeAt(0) - 0x60));

/** Garde la lecture au-dessus des seuls kanji : お願いします → お | 願(ねが) | いします. */
export function decoupe(t: string, r: string): [avant: string, kanji: string, lecture: string, apres: string] {
  let a = 0, b = 0;
  while (a < t.length && kana.test(t[a]!) && lisse(t[a]!) === r[a]) a++;
  while (b < t.length - a && kana.test(t[t.length - 1 - b]!) && lisse(t[t.length - 1 - b]!) === r[r.length - 1 - b]) b++;
  return [t.slice(0, a), t.slice(a, t.length - b), r.slice(a, r.length - b), t.slice(t.length - b)];
}
