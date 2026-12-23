import { existsSync, readFileSync, statSync } from "node:fs";
import { expect, it } from "vitest";
import { caracteres } from "../../pipeline/caracteres.ts";
import { assemble } from "../../vite.config.ts";

it("la police contient tous les caractères affichés (sinon : npm run police)", () => {
  const police = new Set(readFileSync("app/src/polices/klee.txt", "utf8"));
  expect([...caracteres()].filter((c) => !police.has(c))).toEqual([]);
});

const c = assemble(true);

it("chaque son annoncé existe, et une leçon tient dans son budget hors ligne", () => {
  for (const f of Object.values(c.audio)) expect(existsSync(`public/audio/${f}`), f).toBe(true);
  const sons = Object.values(c.audio).reduce((s, f) => s + statSync(`public/audio/${f}`).size, 0);
  expect(sons / 1024 / 1024).toBeLessThan(2);
});

it("chaque mot, objet et kanji affiché a sa fiche en français", () => {
  for (const w of [...c.plans.flatMap((p) => p.words), ...Object.values(c.lieux).flatMap((l) => l.objects.map((o) => o.w))]) {
    expect(c.fiches[w]?.fr.length, w).toBeGreaterThan(0);
    expect(c.audio[`mot:${w}`], w).toBeTruthy();
  }
  for (const k of c.plans.flatMap((p) => p.kanji)) expect(c.kanji[k]!.fr.length && c.traces[k]!.length, k).toBeGreaterThan(0);
});

it("aucune leçon non publiée n'entre dans l'app", () => {
  const publiees = JSON.parse(readFileSync("content/published.json", "utf8")) as string[];
  expect(assemble(false).lecons.map((l) => l.id)).toEqual(publiees);
});
