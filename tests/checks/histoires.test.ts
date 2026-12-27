import { describe, expect, it } from "vitest";
import { runChecks } from "../../checks/checks.ts";
import { analyse, loadContent } from "../../checks/load.ts";
import type { Input } from "../../checks/types.ts";
import type { Story } from "../../schema/content.ts";

const vrai = loadContent(), h06 = vrai.stories.find((h) => (h as Story).id === "H06") as Story;
/** Seule l'histoire est contrôlée ; les lectures viennent des mots du programme. */
const codes = (f: (h: Story) => void, plus: Partial<Input> = {}) => {
  const h = structuredClone(h06);
  f(h);
  return runChecks({ ...vrai, lessons: [], tests: [], stories: [h], published: [], ...plus }, analyse).filter((i) => /^(H06|h06-)/.test(i.where) || i.code.startsWith("H")).map((i) => i.code);
};

describe("petites histoires", () => {
  it("l'histoire réelle passe", () => expect(codes(() => {})).toEqual([]));
  it.each<[string, string, (h: Story) => void]>([
    ["champ inventé", "S01", (h) => { (h as unknown as Record<string, unknown>)["x"] = 1; }],
    ["leçon inconnue", "I01", (h) => { h.after = "L99"; }],
    ["deux mots nouveaux dans une phrase", "H01", (h) => { const de = (w: string) => h.sentences.find((s) => s.seg.some((g) => g.w === w))!; de(h.words[0]!).seg.push(structuredClone(de(h.words[1]!).seg.find((g) => g.w === h.words[1])!)); }],
    ["mot annoncé nouveau, déjà enseigné", "H02", (h) => { h.words.push("1467640"); }],
    ["mot nouveau lu une seule fois", "H02", (h) => { const [, ...autres] = h.sentences.filter((s) => s.seg.some((g) => g.w === h.words[0])); h.lines = h.lines.filter((l) => !autres.some((s) => s.id === l.sentence)); }],
    ["mot nouveau jamais annoncé", "V01", (h) => { h.words = h.words.slice(1); }],
    ["phrase absente du texte", "H03", (h) => { h.lines.pop(); }],
    ["grammaire pas encore vue", "G01", (h) => { h.after = "L09"; }],
    ["mauvaise réponse sans explication", "E03", (h) => { const q = h.questions[0]!; if (q.type === "choice") delete q.options.find((o) => !o.correct)!.why; }],
  ])("%s → %s", (_, code, f) => expect(codes(f)).toContain(code));
  it("jamais publiée avant sa leçon", () => expect(codes(() => {}, { published: ["H06"] })).toContain("H03"));
});
