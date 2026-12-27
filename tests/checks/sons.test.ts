import { describe, expect, it } from "vitest";
import { checkSounds, ecartAnnonce } from "../../checks/sons.ts";
import { loadContent } from "../../checks/load.ts";
import type { Input } from "../../checks/types.ts";
import { serie, sues } from "../../app/src/lib/sons.ts";
import type { Evenement } from "../../app/src/lib/journal.ts";
import type { SoundFamily } from "../../schema/content.ts";

const vrai = loadContent(), sons = vrai.sounds as SoundFamily[];
const tente = (f: (s: SoundFamily[]) => void, plus: Partial<Input> = {}) => { const s = structuredClone(sons); f(s); return checkSounds({ ...vrai, sounds: s, ...plus }).map((i) => i.code); };

describe("sons proches", () => {
  it("le contenu réel passe", () => expect(tente(() => {})).toEqual([]));
  it.each<[string, string, (s: SoundFamily[]) => void]>([
    ["champ inventé", "S01", (s) => { (s[0] as unknown as Record<string, unknown>)["x"] = 1; }],
    ["mot inconnu", "P01", (s) => { s[0]!.pairs[0]![0] = "0000000"; }],
    ["paire inversée", "P02", (s) => { s[0]!.pairs[0]!.reverse(); }],
    ["paire d'une autre famille", "P02", (s) => { s[1]!.pairs[0] = s[2]!.pairs[0]!; }],
  ])("%s → %s", (_, code, f) => expect(tente(f)).toContain(code));
  it("voix absente → A01", () => expect(tente(() => {}, { audio: [] })).toContain("A01"));
  it("un seul écart, celui qui est annoncé", () => {
    expect(ecartAnnonce("longue", "ビール", "ビル")).toBe(true);
    expect(ecartAnnonce("longue", "コーヒー", "こひ")).toBe(false);
    expect(ecartAnnonce("petit-tsu", "きって", "きて")).toBe(true);
    expect(ecartAnnonce("h", "はな", "あな")).toBe(true);
    expect(ecartAnnonce("tsu", "つき", "すき")).toBe(true);
  });
});

describe("série de sons", () => {
  const f = sons.find((s) => s.id === "longue")!, garde = <T>(l: readonly T[]) => [...l];
  const e = (mot: string, juste: boolean, t: number) => ({ id: `evenement-${t}`, t, d: "a", k: "exercice", exercice: `son:longue:${mot}`, juste }) as Evenement;
  it("dix questions, jamais la même paire deux fois de suite", () => {
    const s = serie(f, [], garde);
    expect(s).toHaveLength(10);
    expect(s.every((q, i) => !i || q.paire !== s[i - 1]!.paire)).toBe(true);
    expect(new Set(s.map((q) => q.dit)).size).toBe(10);
  });
  it("un mot manqué revient, un mot su laisse la place", () => {
    const [a, b] = f.pairs.at(-1)!, [c] = f.pairs[0]!;
    const dits = serie(f, [e(a, true, 1), e(a, false, 2), e(c, true, 3), e(b, true, 4)], garde).map((q) => q.dit);
    expect(dits).toContain(a);
    expect(dits).not.toContain(c);
  });
  it("une paire est sue quand ses deux mots sont reconnus", () => {
    const [a, b] = f.pairs[0]!;
    expect(sues(f, [e(a, true, 1)])).toBe(0);
    expect(sues(f, [e(a, true, 1), e(b, true, 2)])).toBe(1);
    expect(sues(f, [e(a, true, 1), e(b, true, 2), e(a, false, 3)])).toBe(0);
  });
});
