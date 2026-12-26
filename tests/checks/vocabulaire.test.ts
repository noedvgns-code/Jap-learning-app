import { beforeAll, expect, it } from "vitest";
import { analyse, loadContent } from "../../checks/load.ts";
import type { Analyse, Analysis, Input } from "../../checks/types.ts";
import { checkVocabulary } from "../../checks/vocabulaire.ts";
import type { VocabularyWord } from "../../schema/content.ts";
import { validInput } from "./fixture.ts";

/** Un mot et une vraie phrase de Tatoeba : le contrôle compare avec la source. */
const juste = (): VocabularyWord => ({
  id: "1430620", theme: "gens", review: "ok",
  example: { id: "4709", author: "bunbuku", fr: "Je serai bientôt de retour.", seg: [{ t: "すぐに", w: "1430620" }, { t: "戻ります", r: "もどります", w: "1535880" }, { t: "。" }] },
});
let base: Input, codes: string[][];
const CAS: [string, string | null, (v: VocabularyWord, i: Input) => void][] = [
  ["juste", null, () => {}],
  ["champ inventé", "S01", (v) => { (v as unknown as Record<string, unknown>)["remarque"] = "x"; }],
  ["mot sans français", "W01", (_, i) => { i.mots.get("1430620")!.fr = []; }],
  ["mot en double", "W01", (v, i) => { i.vocabulary.push(structuredClone(v)); }],
  ["exemple sans le mot", "W02", (v) => { delete v.example!.seg[0]!.w; }],
  ["thème inconnu", "W03", (v) => { v.theme = "sushi"; }],
  ["phrase découpée de deux façons", "W04", (v, i) => { const w = structuredClone(v); w.example!.fr = "Autre."; i.vocabulary.push(w); }],
  ["texte retouché", "I03", (v) => { v.example!.seg[2]!.t = "！"; }],
  ["mauvais auteur", "I03", (v) => { v.example!.author = "personne"; }],
  ["lecture inventée", "F01", (v) => { v.example!.seg[1]!.r = "かえります"; }],
  ["kanji sans lecture", "F02", (v) => { delete v.example!.seg[1]!.r; }],
  ["mot coupé", "F03", (v) => { v.example!.seg.splice(1, 1, { t: "戻", r: "もど" }, { t: "ります" }); }],
  ["mauvaise fiche", "M02", (v) => { v.example!.seg[1]!.w = "1358280"; }],
  ["audio manquant", "A01", (_, i) => { i.hasFile = () => false; }],
  ["audio qui dit autre chose", "A02", (_, i) => { i.audio.find((a) => a.id === "phrase:t4709")!.reading = "すぐにかえります。"; }],
];
beforeAll(() => {
  const vrai = loadContent();
  const mot = { kanji: ["直ぐに"], kana: ["すぐに"], usually_kana: true, fr: ["tout de suite"] };
  // Le même texte revient dans presque tous les cas : une seule analyse par demande différente.
  const deja = new Map<string, Analysis>();
  const memo: Analyse = (r) => { const k = JSON.stringify(r); if (!deja.has(k)) deja.set(k, analyse(r)); return deja.get(k)!; };
  codes = CAS.map(([, , casse]) => {
    base = { ...validInput(), tatoeba: vrai.tatoeba, exceptions: [], mots: new Map([["1430620", { ...mot, fr: [...mot.fr] }]]) };
    base.audio = [{ id: "mot:1430620", file: "a.mp3", reading: "すぐに", voice: "x" }, { id: "phrase:t4709", file: "b.mp3", reading: "すぐにもどります。", voice: "x" }];
    base.hasFile = () => true;
    const v = juste();
    base.vocabulary = [v];
    casse(v, base);
    return checkVocabulary(base, memo).map((x) => `${x.code} ${x.where} ${x.message}`);
  });
}, 60_000);
it.each(CAS.map(([label, code], i) => [label, code, i] as const))("%s → %s", (_, code, i) => {
  if (code) expect(codes[i]!.map((c) => c.slice(0, 3))).toContain(code);
  else expect(codes[i]).toEqual([]);
});
