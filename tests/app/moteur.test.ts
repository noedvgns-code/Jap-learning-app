import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { decoupe } from "../../app/src/lib/furigana.ts";
import { fusionne, Sauvegarde, type Evenement } from "../../app/src/lib/journal.ts";
import { HIRAGANA, KATAKANA } from "../../app/src/lib/kana.ts";
import { enKana, juge as jugeTexte, jugeOrdre } from "../../app/src/lib/reponses.ts";
import { aFaire, duree, rejoue } from "../../app/src/lib/revisions.ts";
import { juge, longueur, points, reparti, type Pt } from "../../app/src/lib/traits.ts";

const traces = new Map(JSON.parse(readFileSync("data/strokes.json", "utf8")) as [string, string[]][]);
const modele = (k: string) => traces.get(k)!.map((d) => points(d));

describe("tracés", () => {
  it("lit tous les tracés du dépôt, dans le cadre", () => {
    // Une seule comparaison à la fin : un « expect » par point prenait plusieurs secondes.
    const fautes: string[] = [];
    for (const [k, t] of traces) for (const d of t) {
      const p = points(d);
      if (p.length < 2) fautes.push(`${k} : tracé vide`);
      for (const [x, y] of p) if (!(x > -12 && x < 121 && y > -12 && y < 121)) fautes.push(`${k} ${x} ${y}`);
    }
    expect(traces.size).toBeGreaterThan(1500);
    expect(fautes).toEqual([]);
  });
  it("répartit les points à distance égale", () => {
    const r = reparti([[0, 0], [10, 0], [10, 30]], 5);
    expect(r).toHaveLength(5);
    expect(r[1]).toEqual([10, 0]);
    expect(longueur(r)).toBeCloseTo(40);
  });

  // Main hésitante : décalage et tremblement réguliers.
  const tremble = (p: Pt[], n = 4): Pt[] => p.map(([x, y], i) => [x + 3 + Math.sin(i * 1.3) * n, y - 2 + Math.cos(i * 1.7) * n]);
  const essais = ["人", "日", "本", "名", "前", ..."あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんアイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン"];
  it.each(essais)("%s : accepte une main hésitante, au doigt comme au stylet", (k) => {
    const m = modele(k);
    m.forEach((t, i) => {
      expect(juge(tremble(t), m, i, 15)).toEqual({ ok: true });
      expect(juge(tremble(t, 2), m, i, 11)).toEqual({ ok: true });
    });
  });
  it("nomme le sens inversé", () => {
    const m = modele("日");
    expect(juge([...m[2]!].reverse(), m, 2)).toMatchObject({ faute: "sens", message: expect.stringContaining("de gauche à droite") });
  });
  it("nomme l'ordre", () => {
    const m = modele("本");
    expect(juge(m[1]!, m, 0)).toMatchObject({ ok: false, faute: "ordre", message: "C'est le 2e trait. Le 1er vient avant." });
  });
  it("n'accepte jamais un trait à l'envers ni un autre trait du même caractère", () => {
    for (const k of essais) for (const tol of [15, 11]) {
      const m = modele(k);
      m.forEach((t, i) => {
        expect(juge([...t].reverse(), m, i, tol).ok, `${k} trait ${i + 1} à l'envers`).toBe(false);
        m.forEach((u, j) => j !== i && expect(juge(u, m, i, tol).ok, `${k} trait ${j + 1} pour ${i + 1}`).toBe(false));
      });
    }
  });
  it("distingue mauvaise place, mauvaise longueur et mauvaise forme", () => {
    const m = modele("人");
    expect(juge(m[0]!.map(([x, y]): Pt => [x + 30, y + 20]), m, 0)).toMatchObject({ faute: "place" });
    expect(juge(m[0]!.slice(0, 4), m, 0)).toMatchObject({ faute: "longueur" });
    expect(juge([[20, 50], [80, 50]], m, 0)).toMatchObject({ ok: false });
  });
  it("refuse un point ou un gribouillis", () => {
    const m = modele("日");
    expect(juge([[50, 50]], m, 0).ok).toBe(false);
    expect(juge(Array.from({ length: 80 }, (_, i): Pt => [50 + 40 * Math.sin(i), 50 + 40 * Math.cos(i * 1.7)]), m, 0).ok).toBe(false);
  });
});

describe("tableau des kana", () => {
  it("contient les 46 kana simples, une fois chacun, dans les deux écritures", () => {
    for (const [t, attendu] of [[HIRAGANA, "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん"], [KATAKANA, "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン"]] as const) {
      expect(t.flat().map(([k]) => k ?? "").join("")).toBe(attendu);
      expect([...attendu]).toHaveLength(46);
      for (const [k, s] of t.flat()) expect(Boolean(k), `${k} ${s}`).toBe(s !== "");
    }
  });
});

it("furigana : la lecture reste au-dessus des seuls kanji", () => {
  expect(decoupe("よろしくお願いします", "よろしくおねがいします")).toEqual(["よろしくお", "願", "ねが", "いします"]);
  expect(decoupe("学生", "がくせい")).toEqual(["", "学生", "がくせい", ""]);
});

describe("réponses", () => {
  const lex = [["私", "わたし"], ["学生", "がくせい"], ["学", "まな"]] as const;
  const ex = { type: "input", id: "x", part: "B", listen: false, instruction: "x", because: "x", accepted: ["私は学生です"], mistakes: [{ text: "わたしわがくせいです", why: "は" }] } as const;
  const juger = (r: string) => jugeTexte(r, ex as never, lex).etat;
  it("accepte kanji, kana, ponctuation et espaces", () => {
    expect(enKana("私は学生です", lex)).toBe("わたしはがくせいです");
    for (const r of ["私は学生です。", "わたしは がくせいです", "ワタシハガクセイデス"]) expect(juger(r)).toBe("juste");
  });
  it("explique l'erreur prévue et n'invente pas de verdict pour le reste", () => {
    expect(juger("わたしわがくせいです。")).toBe("faux");
    expect(juger("がくせいですよ")).toBe("inconnu");
  });
  it("juge un ordre de morceaux", () => {
    const o = { type: "order", accepted: [["a", "b"]], mistakes: [{ order: ["b", "a"], why: "non" }] } as never;
    expect([jugeOrdre(["a", "b"], o).etat, jugeOrdre(["b", "a"], o).etat, jugeOrdre(["a"], o).etat]).toEqual(["juste", "faux", "inconnu"]);
  });
});

describe("révisions", () => {
  const o = { retention: 0.9, parJour: 3 }, t0 = new Date(2027, 0, 5, 10).getTime(), H = 3600e3, J = 24 * H;
  let n = 0;
  const revue = (carte: string, note: number, t: number): Evenement => ({ id: `essai-${n++}`.padEnd(8, "0"), t, d: "a", k: "revue", carte, note });
  const cartes = ["mot:1:lire", "mot:1:dire", "mot:2:lire", "mot:3:lire", "mot:4:lire"];
  it("limite les nouveautés du jour et cache la production", () => {
    expect(aFaire(cartes, new Map(), [], t0, o).nouvelles).toEqual(["mot:1:lire", "mot:2:lire", "mot:3:lire"]);
    const j = [revue("mot:1:lire", 3, t0)];
    expect(aFaire(cartes, rejoue(j, o), j, t0 + 60e3, o).nouvelles).toEqual(["mot:2:lire", "mot:3:lire"]);
  });
  it("ouvre la production quand le mot est reconnu", () => {
    const j = [revue("mot:1:lire", 4, t0)];
    expect(aFaire(cartes, rejoue(j, o), j, t0 + J, o).nouvelles[0]).toBe("mot:1:dire");
  });
  it("annonce les nouveautés de demain, pas seulement les cartes déjà vues", () => {
    const deux = { ...o, parJour: 2 }, j = [revue("mot:1:lire", 4, t0), revue("mot:2:lire", 4, t0)];
    const f = aFaire(cartes, rejoue(j, deux), j, t0 + 60e3, deux);
    expect([f.dues, f.nouvelles]).toEqual([[], []]);
    expect(f.prochaine! - t0).toBeLessThanOrEqual(J);
    expect(aFaire(cartes, rejoue(j, deux), j, f.prochaine!, deux).nouvelles.length).toBeGreaterThan(0);
    // Tout est vu : seule compte la prochaine échéance.
    const vues = cartes.filter((c) => c.endsWith(":lire")), k = vues.map((c) => revue(c, 4, t0));
    expect(aFaire(vues, rejoue(k, o), k, t0 + 60e3, o).prochaine! - t0).toBeGreaterThan(J);
  });
  it("une carte ratée revient dans la séance, une carte sue s'éloigne", () => {
    const j = [revue("mot:1:lire", 1, t0), revue("mot:2:lire", 4, t0)], f = aFaire(cartes, rejoue(j, o), j, t0 + 60e3, o);
    expect(f.dues).toEqual(["mot:1:lire"]);
    expect(rejoue(j, o).get("mot:2:lire")!.due.getTime()).toBeGreaterThan(t0 + J);
  });
  it("fusionner deux appareils ne perd ni ne double rien, dans les deux sens", () => {
    const a = [revue("mot:1:lire", 3, t0), revue("mot:2:lire", 3, t0 + 2 * H)], b = [a[0]!, revue("mot:3:lire", 2, t0 + H)];
    const ab = fusionne(a, b);
    expect(ab).toEqual(fusionne(b, a));
    expect(ab.map((e) => (e.k === "revue" ? e.carte : ""))).toEqual(["mot:1:lire", "mot:3:lire", "mot:2:lire"]);
    expect(fusionne(ab, ab)).toEqual(ab);
  });
  it("refuse une sauvegarde abîmée", () => {
    expect(Sauvegarde.safeParse({ app: "japonais", version: 1, journal: [{ k: "revue", carte: "x", note: 9 }] }).success).toBe(false);
  });
  it("écrit les délais en clair", () => {
    expect([duree(30e3), duree(10 * 60e3), duree(3 * H), duree(J), duree(8 * J), duree(90 * J)]).toEqual(["1 min", "10 min", "3 h", "1 jour", "8 jours", "3 mois"]);
  });
});
