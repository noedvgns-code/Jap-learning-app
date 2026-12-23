import { describe, expect, it } from "vitest";
import { choisit, corrige } from "../../app/src/lib/dictee.ts";
import type { Sentence } from "../../schema/content.ts";

const phrase = (seg: Sentence["seg"]): Sentence => ({ id: "x", seg, fr: "x", register: "poli", origin: { type: "generated" }, shows: [], review: "ok" });
const sensei = phrase([{ t: "先生", r: "せんせい" }, { t: "は" }, { t: "学生", r: "がくせい" }, { t: "ですか" }, { t: "。" }]);
const gakkou = phrase([{ t: "学校", r: "がっこう" }, { t: "です" }, { t: "。" }]);
const age = phrase([{ t: "私", r: "わたし" }, { t: "は" }, { t: "19", r: "じゅうきゅう" }, { t: "歳", r: "さい" }, { t: "です" }, { t: "。" }]);

describe("dictée", () => {
  it("accepte kana, kanji, katakana et chiffres, avec ou sans ponctuation", () => {
    for (const r of ["せんせいはがくせいですか", "先生は学生ですか。", "センセイはがくせいですか？"]) expect(corrige(r, sensei, []).juste, r).toBe(true);
    for (const r of ["わたしは19さいです", "わたしは１９歳です", "私はじゅうきゅうさいです"]) expect(corrige(r, age, []).juste, r).toBe(true);
  });
  it.each([
    ["がこうです", gakkou, "petit っ"],
    ["がっこです", gakkou, "La voyelle de こ est longue"],
    ["せんせいわがくせいですか", sensei, "La particule は se prononce « wa »"],
    ["せせいはがくせいですか", sensei, "Il manque ん"],
    ["せんせいはかくせいですか", sensei, "c'est が, pas か"],
    ["せんせいはがっくせいですか", sensei, "pas de petit っ"],
  ] as const)("%s : la cause est nommée", (r, p, cause) => {
    const c = corrige(r, p, []);
    expect(c.juste).toBe(false);
    expect(c.conseils).toHaveLength(1);
    expect(c.conseils[0]).toContain(cause);
  });
  it("montre un écart sans inventer de cause", () => {
    const c = corrige("がっこうます", gakkou, []);
    expect(c.juste).toBe(false);
    expect(c.conseils).toEqual([]);
  });
  it("ne compare pas kana par kana une réponse sans rapport", () => {
    expect(corrige("あ", sensei, []).loin).toBe(true);
    expect(corrige("せんせはがくせですか", sensei, []).loin).toBe(false);
  });
  it("commence par ce qui n'a jamais été entendu, puis ce qui a été raté", () => {
    const vu = new Map([["a", { t: 5, juste: true }], ["b", { t: 9, juste: false }], ["c", { t: 1, juste: true }]]);
    expect(choisit(["a", "b", "c", "d"], vu, 3)).toEqual(["d", "b", "c"]);
  });
});
