import { describe, expect, it } from "vitest";
import type { Evenement } from "../../app/src/lib/journal.ts";
import { aReprendre, memoire, resiste, semaine } from "../../app/src/lib/progres.ts";
import { rejoue } from "../../app/src/lib/revisions.ts";

const J = 86400e3, T = new Date(2026, 5, 1, 12).getTime(), o = { retention: 0.9, parJour: 10 };
let n = 0;
const ev = (x: object, t: number) => ({ id: `evenement-${++n}`, d: "a", t, ...x }) as Evenement;
const revue = (carte: string, note: number, t: number) => ev({ k: "revue", carte, note }, t);

describe("progression", () => {
  const long = [0, 1, 4, 12, 35].map((j) => revue("mot:1:lire", 3, T + j * J));
  const cartes = rejoue([...long, revue("mot:2:lire", 3, T)], o);
  it("solide, en cours, pas encore vu", () => expect(memoire(["mot:1", "mot:2", "mot:3", "kanji:人"], cartes)).toEqual([
    { genre: "mot", total: 3, solides: 1, encours: 1 }, { genre: "kanji", total: 1, solides: 0, encours: 0 },
  ]));
  it("le retard compte aujourd'hui, le reste à sa date", () => {
    const c = rejoue([revue("a:lire", 4, T - 40 * J), revue("b:lire", 4, T)], o), s = semaine(["a:lire", "b:lire", "c:lire"], c, T);
    expect(s).toHaveLength(7);
    expect(s[0]!.n).toBe(1);
    const jours = Math.round((c.get("b:lire")!.due.getTime() - T) / J);
    if (jours < 7) expect(s[jours]!.n).toBe(1);
    expect(s.reduce((x, y) => x + y.n, 0)).toBe(jours < 7 ? 2 : 1);
  });
  it("à une heure du matin, c'est encore la veille", () => {
    const nuit = new Date(2026, 5, 2, 1).getTime();
    expect(new Date(semaine([], new Map(), nuit)[0]!.debut).getDate()).toBe(1);
  });
  it("deux oublis pour figurer dans ce qui résiste", () => {
    const j = [3, 3, 1, 3, 1, 3].map((note, i) => revue("mot:1:lire", note, T + i * 5 * J)).concat([3, 3, 1].map((note, i) => revue("mot:2:lire", note, T + i * 5 * J)));
    expect(resiste(["mot:1:lire", "mot:2:lire"], rejoue(j, o), 5).map((r) => r.base)).toEqual(["mot:1"]);
  });
  it("une leçon se reprend sur les dernières réponses, tests compris", () => {
    const e = (exercice: string, juste: boolean) => ev({ k: "exercice", exercice, juste }, T);
    expect(aReprendre([e("l07-e1", false), e("l07-e2", false), e("l07-e3", true)], {})).toEqual([{ lecon: "L07", faux: 2, total: 3 }]);
    expect(aReprendre([e("l07-e1", false), e("l07-e2", false), e("l07-e1", true)], {})).toEqual([]);
    expect(aReprendre([e("m1-q1", false), e("m1-q2", false), e("dictee:l07-x", false), e("son:n:1", false)], { "m1-q1": "L02", "m1-q2": "L02" })).toEqual([{ lecon: "L02", faux: 2, total: 2 }]);
  });
});
