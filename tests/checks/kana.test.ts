import { describe, expect, it } from "vitest";
import { checkKana } from "../../checks/kana.ts";
import { loadContent } from "../../checks/load.ts";
import type { Input } from "../../checks/types.ts";
import { aTracer, difference, leurresSigne } from "../../app/src/lib/kana.ts";
import type { Kana } from "../../schema/content.ts";

const vrai = loadContent(), kana = vrai.kana as Kana;
const tente = (f: (k: Kana) => void, plus: Partial<Input> = {}) => { const k = structuredClone(kana); for (const s of k.sessions) s.review = "pending"; f(k); return checkKana({ ...vrai, kana: k, ...plus }).map((i) => i.code); };

describe("séances de kana", () => {
  it("le contenu réel passe", () => expect(tente(() => {})).toEqual([]));
  it.each<[string, string, (k: Kana) => void]>([
    ["champ inventé", "S01", (k) => { (k.sessions[0] as unknown as Record<string, unknown>)["x"] = 1; }],
    ["signe enseigné deux fois", "K01", (k) => { k.sessions[1]!.groups[0]![0] = "あ"; }],
    ["mot inconnu", "K02", (k) => { k.sessions[0]!.words[0] = "0000000"; }],
    ["mot trop tôt", "K03", (k) => { k.sessions[0]!.words[0] = k.sessions[3]!.words[0]!; }],
    ["katakana trop tôt", "K03", (k) => { k.sessions[6]!.words[0] = k.sessions[7]!.words[0]!; }],
    ["paire identique", "K04", (k) => { const p = k.sessions[4]!.pairs[0]!; p[1] = p[0]; }],
    ["voisin jamais enseigné", "K04", (k) => { k.lookalikes[0]!.signs[0] = "ゐ"; }],
    ["voix absente", "A01", (k) => { k.sessions[0]!.review = "ok"; }],
  ])("%s → %s", (nom, code, f) => expect(tente(f, nom === "voix absente" ? { audio: [] } : {})).toContain(code));
});

describe("mauvaises réponses", () => {
  const garde = <T>(l: readonly T[]) => [...l];
  it("les signes ressemblants passent d'abord, jamais un signe au même son", () => {
    expect(leurresSigne("シ", ["サ", "シ", "ス", "セ", "ソ"], ["ツ", "ン"], kana.lookalikes, garde).slice(0, 2)).toEqual(["ツ", "ン"]);
    const l = leurresSigne("じ", ["だ", "ぢ", "づ", "で", "ど"], ["ジ"], kana.lookalikes, garde);
    expect(l).toHaveLength(3);
    expect(l).not.toContain("ぢ");
    expect(leurresSigne("ず", ["づ", "お", "を", "あ"], [], kana.lookalikes, garde)).toEqual(["お", "あ"]);
  });
  it("chaque signe de chaque séance trouve trois autres choix", () => {
    const vus: string[] = [];
    for (const s of kana.sessions) for (const g of s.groups) { for (const k of g) if (g.length > 3 || vus.length) expect(leurresSigne(k, g, vus, kana.lookalikes, garde), k).toHaveLength(3); vus.push(...g); }
  });
  it("seuls les 92 signes simples s'écrivent de mémoire, et une différence se lit dans les deux sens", () => {
    expect(kana.sessions.flatMap((s) => s.groups.flat()).filter(aTracer)).toHaveLength(92);
    expect(difference("ち", "さ", kana.lookalikes)).toBe(difference("さ", "ち", kana.lookalikes));
  });
});
