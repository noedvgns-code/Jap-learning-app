import { gunzipSync } from "node:zlib";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { aplati, cherche } from "../../app/src/lib/dico.ts";

const texte = (f: string) => { const brut = gunzipSync(readFileSync(`public/dico/${f}.bin`)).toString("utf8"); return { brut, plat: aplati(brut) }; };
const courants = texte("courants"), reste = texte("reste");
const mots = (...q: string[]) => cherche([courants], q).map((e) => e.ecrits[0] ?? e.lus[0]);

describe("dictionnaire", () => {
  it("aplatir ne déplace rien", () => expect(courants.plat.length).toBe(courants.brut.length));
  it("le mot exact passe devant", () => {
    expect(mots("猫")[0]).toBe("猫");
    expect(mots("ねこ")[0]).toBe("猫");
    expect(mots("食べる")[0]).toBe("食べる");
  });
  it("trouve par le français, avec ou sans accent", () => {
    expect(mots("chat").slice(0, 3)).toContain("猫");
    expect(mots("ecole").slice(0, 5)).toContain("学校");
    expect(mots("école")).toEqual(mots("ecole"));
  });
  it("cherche ne confond pas un mot et un morceau de mot", () => expect(cherche([courants], ["chat"])[0]!.sens).toMatch(/\bchat\b/));
  it("les signes spéciaux ne cassent rien", () => { for (const q of ["(", "*", "[a", "\\", "?"]) expect(() => mots(q)).not.toThrow(); });
  it("tout le dictionnaire répond vite, mots courants d'abord", () => {
    const t = performance.now(), r = cherche([courants, reste], ["みず"]);
    expect(r[0]!.ecrits[0]).toBe("水");
    expect(performance.now() - t).toBeLessThan(1500);
  });
});
