import { expect, test } from "vitest";
import { cale, conseil, questionsDe, type Question, type Reponse } from "../../app/src/lib/placement.ts";

const q = (lesson: string, id: string) => ({ lesson, exercise: { id } }) as unknown as Question;
const test18 = { questions: ["L01", "L02", "L03"].flatMap((l) => ["a", "b", "c"].map((x) => q(l, l + x))) };
const r = (s: string): Reponse[] => s.split(" ").map((x) => ({ lecon: x.slice(0, 3), juste: !x.endsWith("-") }));

test("deux questions par leçon, une première tournée puis une seconde, sans doublon", () => {
  const l = questionsDe(test18);
  expect(l.map((x) => x.lesson)).toEqual(["L01", "L02", "L03", "L01", "L02", "L03"]);
  expect(new Set(l.map((x) => x.exercise.id)).size).toBe(6);
});
test("un débutant s'arrête après trois erreurs et commence au début", () => {
  expect(cale(r("L01- L02-"))).toBe(false);
  expect(cale(r("L01- L02- L03-"))).toBe(true);
  expect(conseil([r("L01- L02- L03-")])).toEqual({ debut: "L01", sues: [], aRevoir: [] });
});
test("le départ est la première leçon ratée du module qui bloque", () => {
  const c = conseil([r("L01 L02- L03 L01 L02 L03"), r("L07 L08- L09- L10-")]);
  expect(c).toEqual({ debut: "L08", sues: ["L01", "L03"], aRevoir: ["L02", "L07"] });
});
test("tout su : aucune leçon de départ, seules les erreurs restent à relire", () => {
  expect(conseil([r("L01 L02 L01 L02-")])).toEqual({ debut: null, sues: ["L01"], aRevoir: ["L02"] });
});
