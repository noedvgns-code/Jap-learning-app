import { describe, expect, it } from "vitest";
import type { Evenement } from "../../app/src/lib/journal.ts";
import { Evenement as Schema } from "../../app/src/lib/journal.ts";
import { aFaire, rejoue } from "../../app/src/lib/revisions.ts";
import { entrainement, leurres, oublies, PALIERS, proches, suivant, tirage } from "../../app/src/lib/vocabulaire.ts";
import type { Fiche } from "../../schema/paquet.ts";

const t0 = new Date(2027, 0, 5, 10).getTime(), J = 24 * 3600e3;
let n = 0;
type Brut = Evenement extends infer E ? (E extends unknown ? Omit<E, "id" | "t" | "d"> : never) : never;
const ev = (e: Brut, t = t0 + n): Evenement => Schema.parse({ ...e, id: `essai-${n++}`.padEnd(8, "0"), t, d: "a" });
const essai = (mot: string, palier: (typeof PALIERS)[number], juste = true) => ev({ k: "essai", mot, palier, juste });

describe("entraînement", () => {
  it("monte d'un palier par bonne réponse, redescend d'un seul par erreur, jamais sous zéro", () => {
    const j = [ev({ k: "decouvre", mot: "1" }), essai("1", "sens", false)];
    expect(entrainement(j).get("1")).toBe(0);
    j.push(essai("1", "sens"), essai("1", "oreille"));
    expect(entrainement(j).get("1")).toBe(2);
    j.push(essai("1", "retour", false));
    expect(entrainement(j).get("1")).toBe(1);
  });
  it("ignore une réponse d'un autre palier et un mot jamais découvert", () => {
    const j = [ev({ k: "decouvre", mot: "1" }), essai("1", "retour"), essai("2", "sens")];
    expect([...entrainement(j)]).toEqual([["1", 0]]);
  });
  it("un mot découvert deux fois garde son palier ; acquis ou retiré, il sort", () => {
    const j = [ev({ k: "decouvre", mot: "1" }), essai("1", "sens"), ev({ k: "decouvre", mot: "1" }), ev({ k: "decouvre", mot: "2" })];
    expect([...entrainement(j)]).toEqual([["1", 1], ["2", 0]]);
    expect([...entrainement([...j, ev({ k: "acquis", mot: "1" }), ev({ k: "retire", cible: "mot:2" })])]).toEqual([]);
  });
  it("alterne les mots et finit toujours", () => {
    expect(suivant([["1", 0], ["2", 1], ["3", 0]], ["1"])).toBe("3");
    expect(suivant([["1", 0], ["2", 2], ["3", 1]], ["1", "3"])).toBe("2");
    expect(suivant([["1", 0], ["2", 2]], ["2", "1"])).toBe("2");
    expect(suivant([["1", 3]], ["1"])).toBe("1");
    expect(suivant([], ["1"])).toBeUndefined();
  });
});

describe("un mot acquis rejoint les révisions", () => {
  const o = { retention: 0.9, parJour: 2 }, cartes = ["mot:9:lire", "mot:9:dire", "mot:1:lire", "mot:2:lire", "mot:3:lire"];
  const j = [ev({ k: "acquis", mot: "9" }, t0)], etats = rejoue(j, o), f = aFaire(cartes, etats, j, t0 + 60e3, o);
  it("déjà reconnu : il revient dans quelques jours et ouvre « dire »", () => {
    const d = etats.get("mot:9:lire")!.due.getTime() - t0;
    expect(d).toBeGreaterThanOrEqual(J); expect(d).toBeLessThan(6 * J);
    expect(f.dues).toEqual([]);
    expect(f.nouvelles[0]).toBe("mot:9:dire");
  });
  it("ne prend pas la place d'une nouveauté du jour, même revu le jour même", () => {
    expect(f.nouvelles).toHaveLength(2);
    const k = [...j, ev({ k: "revue", carte: "mot:9:lire", note: 1 }, t0 + 60e3)];
    expect(aFaire(cartes, rejoue(k, o), k, t0 + 120e3, o).nouvelles).toHaveLength(2);
  });
  it("n'efface pas un historique de révision", () => {
    const k = [ev({ k: "revue", carte: "mot:9:lire", note: 4 }, t0), ev({ k: "acquis", mot: "9" }, t0 + 1)];
    expect(rejoue(k, o).get("mot:9:lire")).toEqual(rejoue(k.slice(0, 1), o).get("mot:9:lire"));
  });
});

it("un mot raté sort de « ceux que j'oublie » après trois bonnes réponses", () => {
  const j = [ev({ k: "revue", carte: "mot:1:lire", note: 1 }), essai("2", "sens", false), ev({ k: "revue", carte: "kanji:人:lire", note: 1 }), ...Array.from({ length: 3 }, () => ev({ k: "revue", carte: "mot:2:dire", note: 3 }))];
  expect(oublies(["1", "2", "3"], j)).toEqual(["1"]);
});

describe("questions", () => {
  const f = (id: string, kana: string, fr: string, kanji: string[] = []): Fiche => ({ id, kana: [kana], kanji, fr: [fr], usually_kana: false, fr_source: "generated", level: null });
  const fiches = Object.fromEntries([f("1", "きる", "porter, mettre (un vêtement)", ["着る"]), f("2", "はく", "mettre (des chaussures)"), f("3", "いぬ", "chien"), f("4", "ねこ", "chat"), f("5", "たべる", "manger"), f("6", "のむ", "boire"), f("7", "きる", "couper", ["切る"]), f("8", "ねる", "dormir")].map((x) => [x.id, x]));
  const infos = Object.fromEntries(Object.keys(fiches).map((id) => [id, { theme: "x", nature: ["3", "4"].includes(id) ? ("autre" as const) : ("verbe" as const) }]));
  it("reconnaît les mots trop proches : même son, ou sens commun", () => {
    expect(proches(fiches["1"]!, fiches["2"]!)).toBe(true);
    expect(proches(fiches["1"]!, fiches["7"]!)).toBe(true);
    expect(proches(fiches["1"]!, fiches["5"]!)).toBe(false);
  });
  it("ne propose jamais une seconde bonne réponse, et préfère la même nature", () => {
    for (let i = 0; i < 40; i++) {
      const l = leurres("1", fiches, infos);
      expect(new Set(l).size).toBe(3);
      expect([...l].sort()).toEqual(["5", "6", "8"]);
    }
  });
  it("tire des mots différents, en variant la question", () => {
    const t = tirage(["1", "2", "3", "4", "5", "6"], 5);
    expect(new Set(t.map((x) => x.mot)).size).toBe(5);
    expect(new Set(t.map((x) => x.palier)).size).toBe(3);
    expect(tirage(["1"], 20)).toHaveLength(1);
  });
});
