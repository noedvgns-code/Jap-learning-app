/** Dictée : compare ce qui est écrit à ce qui a été dit, kana par kana, et nomme la différence. */
import { normalize } from "../../../checks/japanese.ts";
import type { Sentence } from "../../../schema/content.ts";
import { enKana, type Lexique } from "./reponses.ts";

/** Un kana attendu : bien écrit, remplacé par un autre, ou oublié. Un kana en trop n'a pas d'attendu. */
export interface Pas { voulu: string | null; ecrit: string | null }

const VOYELLES: Record<string, string> = {
  a: "あかさたなはまやらわがざだばぱゃぁ", i: "いきしちにひみりぎじぢびぴぃ", u: "うくすつぬふむゆるぐずづぶぷゅぅ",
  e: "えけせてねへめれげぜでべぺぇ", o: "おこそとのほもよろをごぞどぼぽょぉ",
};
const voyelle = (k: string | null | undefined) => (k ? Object.keys(VOYELLES).find((v) => VOYELLES[v]!.includes(k)) : undefined);
/** Vrai si ce kana ne fait qu'allonger le précédent : せんせい, おとうさん, ノート. */
export const allonge = (avant: string | null | undefined, k: string) => {
  const v = voyelle(avant);
  return !!v && (k === "ー" || { a: "あ", i: "い", u: "う", e: "えい", o: "おう" }[v]!.includes(k));
};
const nu = (k: string) => k.normalize("NFD")[0]!;
const PARTICULES: Record<string, [string, string]> = { は: ["わ", "wa"], を: ["お", "o"], へ: ["え", "e"] };

/** Alignement au plus court des deux suites de kana. */
export function aligne(voulu: string, ecrit: string): Pas[] {
  const a = [...voulu], b = [...ecrit], d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i ? (j ? 0 : i) : j)));
  // Remplacer coûte un peu moins si les kana se ressemblent (か et が) : l'alignement tombe alors au bon endroit.
  const cout = (x: string, y: string) => (x === y ? 0 : nu(x) === nu(y) || PARTICULES[x]?.[0] === y ? 0.8 : 1);
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i]![j] = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + cout(a[i - 1]!, b[j - 1]!));
  const out: Pas[] = [];
  let i = a.length, j = b.length;
  while (i || j) {
    if (i && j && d[i]![j] === d[i - 1]![j - 1]! + cout(a[i - 1]!, b[j - 1]!)) out.unshift({ voulu: a[--i]!, ecrit: b[--j]! });
    else if (i && d[i]![j] === d[i - 1]![j]! + 1) out.unshift({ voulu: a[--i]!, ecrit: null });
    else out.unshift({ voulu: null, ecrit: b[--j]! });
  }
  return out;
}

/** Ce qui explique les écarts, une seule fois par cause. Un écart sans cause connue est seulement montré. */
export function conseils(pas: readonly Pas[]): string[] {
  const out = new Set<string>();
  pas.forEach((p, i) => {
    if (p.voulu === p.ecrit) return;
    const avant = pas.slice(0, i).findLast((x) => x.voulu)?.voulu;
    const manque = p.voulu && !p.ecrit, trop = !p.voulu && p.ecrit;
    if (p.voulu && p.ecrit && PARTICULES[p.voulu]?.[0] === p.ecrit) out.add(`La particule ${p.voulu} se prononce « ${PARTICULES[p.voulu]![1]} », mais elle s'écrit ${p.voulu}.`);
    else if (p.voulu && p.ecrit && nu(p.voulu) === nu(p.ecrit)) out.add(`Le son est proche, mais c'est ${p.voulu}, pas ${p.ecrit} : regarde les petits signes en haut à droite.`);
    else if (manque && p.voulu === "っ") out.add("Il manque un petit っ : le son se bloque un temps avant la consonne.");
    else if (manque && p.voulu === "ん") out.add("Il manque ん : il compte pour un temps entier.");
    else if (manque && allonge(avant, p.voulu!)) out.add(`La voyelle de ${avant} est longue : elle tient deux temps, et l'allongement s'écrit ${p.voulu}.`);
    else if (trop && p.ecrit === "っ") out.add("Il n'y a pas de petit っ ici : le son ne se bloque pas.");
    else if (trop && allonge(avant, p.ecrit!)) out.add(`La voyelle de ${avant} est courte ici : un seul temps.`);
  });
  return [...out];
}

export function corrige(reponse: string, phrase: Sentence, lexique: Lexique): { juste: boolean; loin: boolean; pas: Pas[]; conseils: string[] } {
  // Qui écrit en kanji ou en chiffres a bien entendu : on compare les lectures.
  const lu = [...phrase.seg.flatMap((s) => (s.r ? [[s.t, s.r] as const] : [])), ...lexique];
  const voulu = normalize(phrase.seg.map((s) => s.r ?? s.t).join("")), ecrit = normalize(enKana(reponse.normalize("NFKC"), lu));
  const pas = aligne(voulu, ecrit);
  // Moins de la moitié de la phrase : comparer kana par kana n'apprendrait rien.
  const loin = pas.filter((p) => p.voulu && p.voulu === p.ecrit).length < [...voulu].length / 2;
  return { juste: voulu === ecrit, loin, pas, conseils: conseils(pas) };
}

/** Ordre d'une séance : jamais entendues, puis ratées la dernière fois, puis les plus anciennes. */
export function choisit(ids: readonly string[], derniere: ReadonlyMap<string, { t: number; juste: boolean }>, n: number, hasard: () => number = Math.random): string[] {
  const rang = (id: string) => { const d = derniere.get(id); return d ? (d.juste ? 2 : 1) : 0; };
  return ids.map((id) => ({ id, h: hasard() })).sort((a, b) => rang(a.id) - rang(b.id) || (rang(a.id) === 2 ? derniere.get(a.id)!.t - derniere.get(b.id)!.t : a.h - b.h)).slice(0, n).map((x) => x.id);
}
