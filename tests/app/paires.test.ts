import { expect, test } from "vitest";
import { paires } from "../../app/src/lib/paires.ts";
import { assemble } from "../../vite.config.ts";
import type { Fiche } from "../../schema/paquet.ts";

const f = (id: string, kana: string, fr: string, kanji: string[] = []): Fiche => ({ id, kanji, kana: [kana], usually_kana: false, fr: [fr], fr_source: "jmdict", level: null });
const cherche = (...l: Fiche[]) => paires(Object.fromEntries(l.map((x) => [x.id, x])), () => true);

test("les trois causes sont reconnues, en hiragana comme en katakana", () => {
  expect(cherche(f("1", "ビル", "immeuble"), f("2", "ビール", "bière"))).toEqual([{ moins: "1", plus: "2", cause: "longue" }]);
  expect(cherche(f("1", "さか", "pente"), f("2", "さっか", "écrivain"))).toEqual([{ moins: "1", plus: "2", cause: "tsu" }]);
  expect(cherche(f("1", "かばん", "sac"), f("2", "かんばん", "enseigne"))).toEqual([{ moins: "1", plus: "2", cause: "n" }]);
  expect(cherche(f("1", "おばさん", "tante"), f("2", "おばあさん", "grand-mère"))).toEqual([{ moins: "1", plus: "2", cause: "longue" }]);
});
test("ni deux écarts, ni deux mots de même sens, ni la terminaison d'un verbe", () => {
  expect(cherche(f("1", "さか", "pente"), f("2", "サッカー", "football"))).toEqual([]);
  expect(cherche(f("1", "そして", "et puis"), f("2", "そうして", "et puis, ainsi"))).toEqual([]);
  expect(cherche(f("1", "おも", "principal"), f("2", "おもう", "penser", ["思う"]))).toEqual([]);
});
test("le contenu publié en fournit assez pour s'entraîner", () => {
  const { paquets, vocabulaire, sommaire } = assemble(false);
  const fiches = Object.assign({}, vocabulaire.fiches, ...Object.values(paquets).map((p) => p.fiches)) as Record<string, Fiche>;
  const sons = Object.assign({}, sommaire.audio, vocabulaire.audio, ...Object.values(paquets).map((p) => p.audio)) as Record<string, string>;
  const l = paires(fiches, (id) => `mot:${id}` in sons);
  expect(l.length).toBeGreaterThanOrEqual(25);
  for (const p of l) expect(fiches[p.moins]!.kana[0]).not.toBe(fiches[p.plus]!.kana[0]);
});
