import { expect, it } from "vitest";
import { annote, parties, sansMarques, type Lexique } from "../../schema/lectures.ts";

const lexique: Lexique = [["日本人", "にほんじん"], ["日本", "にほん"], ["人", "ひと"]];

it("pose la lecture du mot le plus long", () => {
  expect(annote("On dit 日本人, pas 日本の人.", lexique)).toBe("On dit {日本人|にほんじん}, pas {日本|にほん}の{人|ひと}.");
});
it("la lecture écrite par l'auteur passe avant le lexique", () => {
  expect(annote("Le suffixe {人|じん} et le mot 人", lexique)).toBe("Le suffixe {人|じん} et le mot {人|ひと}");
});
it("un texte sans japonais ne change pas", () => expect(annote("Bonjour, {rien} ici.", lexique)).toBe("Bonjour, {rien} ici."));
it("se relit en morceaux, et sans marques", () => {
  expect(parties("a{日本|にほん}b")).toEqual([["a"], ["日本", "にほん"], ["b"]]);
  expect(sansMarques("a{日本|にほん}b")).toBe("a日本b");
});
