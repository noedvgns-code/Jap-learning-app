/** Contrôles bloquants des paires de sons proches. */
import { z } from "zod";
import { SoundFamily } from "../schema/content.ts";
import type { Input, Issue } from "./types.ts";

const VOYELLE = new Map(Object.entries({ あ: "あかさたなはまやらわがざだばぱゃ", い: "いきしちにひみりぎじぢびぴ", う: "うくすつぬふむゆるぐずづぶぷゅ", え: "えけせてねへめれげぜでべぺ", お: "おこそとのほもよろをごぞどぼぽょ" }).flatMap(([v, l]) => [...l].map((c) => [c, v] as const)));
/** Hiragana, et la voyelle répétée à la place du trait ー. */
export const son = (mot: string) => [...mot.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))].reduce((s, c) => s + (c === "ー" ? (VOYELLE.get(s.at(-1)!) ?? "") : c), "");
const longue = (avant: string, c: string) => { const v = VOYELLE.get(avant); return !!v && (c === v || (v === "お" && c === "う") || (v === "え" && c === "い")); };
const SANS_H: Record<string, string> = { は: "あ", ひ: "い", へ: "え", ほ: "お" };

/** Vrai si `a` devient `b` quand on lui retire, une seule fois, le son de la famille. */
export function ecartAnnonce(famille: SoundFamily["id"], a: string, b: string): boolean {
  const x = [...son(a)], y = son(b);
  return x.some((c, i) => {
    const r = famille === "longue" ? (i > 0 && longue(x[i - 1]!, c) ? "" : null) : famille === "petit-tsu" ? (c === "っ" ? "" : null) : famille === "n" ? (c === "ん" ? "" : null) : famille === "h" ? (SANS_H[c] ?? null) : c === "つ" ? "す" : null;
    return r !== null && [...x.slice(0, i), r, ...x.slice(i + 1)].join("") === y;
  });
}

export function checkSounds(input: Input): Issue[] {
  const issues: Issue[] = [], add = (code: string, where: string, message: string) => issues.push({ code, where, message });
  const r = z.array(SoundFamily).safeParse(input.sounds);
  if (!r.success) return r.error.issues.map((e) => ({ code: "S01", where: "sons", message: `${e.path.join(".")} : ${e.message}` }));
  const audio = new Map(input.audio.map((a) => [a.id, a]));
  const fiches = new Set((input.vocabulary as { id: string; review: string }[]).filter((v) => v.review === "ok").map((v) => v.id));
  for (const f of r.data) for (const [i, p] of f.pairs.entries()) {
    const at = `sons/${f.id}/${i + 1}`, mots = p.map((id) => input.mots.get(id));
    if (!mots[0]?.fr?.length || !mots[1]?.fr?.length || !p.every((id) => fiches.has(id))) { add("P01", at, "mot inconnu, sans traduction ou sans fiche"); continue; }
    const [a, b] = mots.map((m) => m!.kana[0]!) as [string, string];
    if (!ecartAnnonce(f.id, a, b)) add("P02", at, `${a} et ${b} ne diffèrent pas seulement par ce son`);
    for (const [j, id] of p.entries()) {
      const v = audio.get(`mot:${id}`);
      if (!v || !input.hasFile(v.file)) add("A01", at, `audio manquant : mot:${id}`);
      else if (son(v.reading) !== son(j ? b : a)) add("A02", at, `audio lu « ${v.reading} »`);
    }
  }
  return issues;
}
