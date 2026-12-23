import { gunzipSync } from "node:zlib";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cherche, demandes } from "../../app/src/lib/dico.ts";

const texte = (f: string) => gunzipSync(readFileSync(`public/dico/${f}.bin`)).toString("utf8");
const courants = texte("courants"), reste = texte("reste");
const trouve = (q: string) => cherche([courants], demandes(q));
const mots = (q: string) => trouve(q).map((e) => e.ecrits[0] ?? e.lus[0]);

describe("dictionnaire", () => {
  it("chaque ligne a ses cinq colonnes", () => {
    for (const t of [courants, reste]) for (const l of t.trimEnd().split("\n")) if (!/^\d+\t[^\t]*\t[^\t]+\t[fe]k?[1-9]\d*\t[^\t]+$/.test(l)) throw new Error(l);
  });
  it("le mot exact passe devant, en kanji, en kana ou en lettres latines", () => {
    for (const q of ["猫", "ねこ", "ネコ", "neko"]) expect(mots(q)[0], q).toBe("猫");
    expect(mots("食べる")[0]).toBe("食べる");
    expect(mots("ame").slice(0, 8)).toContain("雨");
  });
  it("trouve par le français, avec ou sans accent, avant l'anglais", () => {
    expect(mots("chat")[0]).toBe("猫");
    expect(mots("eau")[0]).toBe("水");
    expect(mots("aller")[0]).toBe("行く");
    expect(mots("pain")[0]).toBe("パン");
    expect(mots("ecole").slice(0, 5)).toContain("学校");
    expect(mots("École")).toEqual(mots("ecole"));
  });
  it("ne montre que les lectures de l'écriture montrée", () => {
    expect(trouve("明日").find((e) => e.id === "1584660")!.lus).toEqual(["あした", "あす", "みょうにち"]);
    // びふう ne se lit que 微風 : la fiche montre そよ風, donc そよかぜ seul. La recherche par びふう marche quand même.
    expect(trouve("びふう").find((e) => e.id === "1006960")).toMatchObject({ ecrits: ["そよ風", "微風"], lus: ["そよかぜ"] });
    expect(trouve("これ").find((e) => e.ecrits.includes("此れ") || e.lus.includes("これ"))!.enKana).toBe(true);
  });
  it("les signes spéciaux ne cassent rien", () => { for (const q of ["(", "*", "[a", "\\", "?", " ", "^", "a-b"]) expect(() => mots(q)).not.toThrow(); });
  it("tout le dictionnaire répond vite, même sans résultat", () => {
    const t = performance.now();
    expect(cherche([courants, reste], demandes("mizu"))[0]!.ecrits[0]).toBe("水");
    expect(cherche([courants, reste], demandes("xqzwv"))).toEqual([]);
    expect(performance.now() - t).toBeLessThan(4000);
  });
});
