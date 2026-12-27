import { existsSync, readFileSync, statSync } from "node:fs";
import { expect, it } from "vitest";
import { caracteres, caracteresEnPlus } from "../../pipeline/caracteres.ts";
import { assemble } from "../../vite.config.ts";

it("la police contient tous les caractères affichés (sinon : npm run police)", () => {
  const police = new Set(readFileSync("app/src/polices/klee.txt", "utf8"));
  expect([...caracteres()].filter((c) => !police.has(c))).toEqual([]);
  const plus = new Set(readFileSync("app/src/polices/klee-mots.txt", "utf8"));
  expect([...caracteresEnPlus()].filter((c) => !plus.has(c) && !police.has(c))).toEqual([]);
});

const { sommaire, paquets, tests } = assemble(true);

it("chaque leçon tient dans son budget hors ligne, et chaque son annoncé existe", () => {
  for (const [id, p] of Object.entries(paquets)) {
    let poids = 0;
    for (const f of [...Object.values(p.audio), ...Object.values(sommaire.audio)]) {
      expect(existsSync(`public/audio/${f}`), f).toBe(true);
      poids += statSync(`public/audio/${f}`).size;
    }
    expect(poids / 1024 / 1024, id).toBeLessThan(2.2);
  }
});

it("un paquet se suffit à lui-même : fiches, kanji, tracés, voix", () => {
  const publiees = assemble(false).sommaire.lecons.map((l) => l.id);
  for (const [id, p] of Object.entries(paquets)) {
    const mots = [...p.plan.words, ...p.lecon.sentences.flatMap((s) => s.seg.flatMap((g) => g.w ?? [])), ...sommaire.lieux[p.lecon.place]!.objects.map((o) => o.w)];
    for (const w of mots) {
      expect(p.fiches[w]?.fr.length, `${id} ${w}`).toBeGreaterThan(0);
      if (publiees.includes(id)) expect(p.audio[`mot:${w}`], `${id} ${w}`).toBeTruthy();
    }
    for (const k of p.plan.kanji) expect(p.kanji[k]!.fr.length && p.traces[k]!.length, `${id} ${k}`).toBeGreaterThan(0);
  }
});

it("un test de module n'emploie que des mots dont la fiche existe, et ne montre aucune phrase de leçon", () => {
  const fiches = new Set(Object.values(paquets).flatMap((p) => Object.keys(p.fiches))), dits = new Set(Object.values(paquets).flatMap((p) => p.lecon.sentences.map((s) => s.id)));
  for (const [id, { test }] of Object.entries(tests)) for (const s of test.sentences) {
    expect(dits.has(s.id), `${id} ${s.id}`).toBe(false);
    for (const g of s.seg) if (g.w) expect(fiches.has(g.w), `${id} ${s.id} ${g.t}`).toBe(true);
  }
});

it("le sommaire annonce les mêmes cartes que les paquets", () => {
  for (const l of sommaire.lecons) {
    const p = paquets[l.id]!.plan;
    expect([...l.bases].sort()).toEqual([...p.words.map((w) => `mot:${w}`), ...p.grammar.map((g) => `gram:${g}`), ...p.kanji.map((k) => `kanji:${k}`)].sort());
  }
});

it("chaque lieu a sa petite image", () => {
  for (const l of Object.keys(sommaire.lieux)) expect(existsSync(`decors/${l}/rendu/vignette.webp`), l).toBe(true);
});

it("aucune leçon non publiée n'entre dans l'app", () => {
  const publiees = JSON.parse(readFileSync("content/published.json", "utf8")) as string[], a = assemble(false);
  expect(a.sommaire.lecons.map((l) => l.id)).toEqual(publiees.filter((x) => x.startsWith("L")));
  expect([...Object.keys(a.paquets), ...Object.keys(a.tests), ...Object.keys(a.histoires), ...Object.keys(a.rencontres)]).toEqual(publiees);
  expect(a.sommaire.histoires.map((h) => h.id)).toEqual(Object.keys(a.histoires));
  expect(Object.keys(a.sommaire.tests)).toEqual(Object.keys(a.tests));
});
