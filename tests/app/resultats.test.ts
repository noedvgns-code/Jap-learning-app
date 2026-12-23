import { expect, it } from "vitest";
import type { Evenement } from "../../app/src/lib/journal.ts";
import { resultatDe } from "../../app/src/lib/resultats.ts";

let t = 0;
const rep = (exercice: string, juste: boolean): Evenement => ({ id: `evenement-${++t}`, t, d: "x", k: "exercice", exercice, juste });
const fin = (): Evenement => ({ id: `evenement-${++t}`, t, d: "x", k: "etape", lecon: "M1", etape: "test" });
const Q = { a: "L01", b: "L01", c: "L02" };

it("pas de résultat avant la fin du premier essai", () => expect(resultatDe("M1", Q, [rep("a", true)])).toBeNull());
it("le résultat dit quelles leçons revoir", () => {
  const r = resultatDe("M1", Q, [rep("a", true), rep("b", false), rep("c", true), rep("autre", true), fin()])!;
  expect(r).toEqual({ total: 3, justes: 2, parLecon: [{ lecon: "L01", total: 2, justes: 1 }, { lecon: "L02", total: 1, justes: 1 }] });
});
it("un nouvel essai remplace l'ancien une fois fini, pas avant", () => {
  const un = [rep("a", false), rep("b", true), rep("c", true), fin()], deux = [rep("a", true), rep("b", true), rep("c", true)];
  expect(resultatDe("M1", Q, [...un, ...deux.slice(0, 1)])!.justes).toBe(2);
  expect(resultatDe("M1", Q, [...un, ...deux, fin()])!.justes).toBe(3);
});
