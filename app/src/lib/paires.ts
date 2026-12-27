/** Paires de mots qu'un seul temps sépare : voyelle longue, petit っ ou ん. Trouvées dans les fiches, jamais écrites à la main. */
import type { Fiche } from "../../../schema/paquet.ts";
import { allonge } from "./dictee.ts";
import { enHiragana } from "./kana.ts";
import { proches } from "./vocabulaire.ts";

export type Cause = "longue" | "tsu" | "n";
/** `plus` a un temps de plus que `moins`. */
export interface Paire { moins: string; plus: string; cause: Cause }
export const clePaire = (p: Paire) => `sons:${p.moins}-${p.plus}`;

/** Le mot tel qu'il s'entend : とけい et トケー donnent la même suite. */
function entendu(kana: string): string {
  let out = "", avant = "";
  for (const k of enHiragana(kana)) {
    const long = !!avant && allonge(avant, k);
    out += long ? "ー" : k;
    if (!long) avant = k;
  }
  return out;
}
/** おもう (penser) : la terminaison う du verbe se dit à part, ce n'est pas une voyelle longue. */
const trompeur = (f: Fiche) => f.kana[0]!.endsWith("う") && f.kanji.some((k) => k.endsWith("う"));

export function paires(fiches: Readonly<Record<string, Fiche>>, audible: (id: string) => boolean): Paire[] {
  const parSon = new Map<string, Fiche[]>();
  for (const f of Object.values(fiches)) if (audible(f.id) && !trompeur(f)) { const s = entendu(f.kana[0]!); parSon.set(s, [...(parSon.get(s) ?? []), f]); }
  const out = new Map<string, Paire>();
  for (const [son, plus] of parSon) for (const [i, c] of [...son].entries()) {
    const cause = ({ ー: "longue", っ: "tsu", ん: "n" } as const)[c as "ー" | "っ" | "ん"], court = son.slice(0, i) + son.slice(i + 1);
    if (!cause || [...court].length < 2) continue;
    // Deux mots de même sens (そして, そうして) n'apprennent rien l'un contre l'autre.
    for (const m of parSon.get(court) ?? []) for (const p of plus) if (!out.has(`${court}/${son}`) && !proches(m, p)) out.set(`${court}/${son}`, { moins: m.id, plus: p.id, cause });
  }
  return [...out.values()];
}

/** Nombre de temps d'un mot : きゃ en fait un, っ, ん et ー aussi. */
export const temps = (kana: string) => [...enHiragana(kana)].filter((k) => !"ゃゅょぁぃぅぇぉゎ".includes(k)).length;
