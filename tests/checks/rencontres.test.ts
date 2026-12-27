import { describe, expect, it } from "vitest";
import { runChecks } from "../../checks/checks.ts";
import { analyse, loadContent } from "../../checks/load.ts";
import type { Input } from "../../checks/types.ts";
import type { Encounter } from "../../schema/content.ts";

const vrai = loadContent(), j01 = vrai.encounters.find((j) => (j as Encounter).id === "J01") as Encounter;
/** Seule la scène est contrôlée ; les lectures viennent des mots du programme. */
const codes = (f: (j: Encounter) => void, plus: Partial<Input> = {}) => {
  const j = structuredClone(j01);
  f(j);
  return runChecks({ ...vrai, lessons: [], tests: [], stories: [], encounters: [j], published: [], ...plus }, analyse).filter((i) => /^(J01|j01-)/.test(i.where)).map((i) => i.code);
};
const etape = (j: Encounter, id: string) => j.steps.find((e) => e.id === id)!;

describe("scènes à embranchements", () => {
  it("la scène réelle passe", () => expect(codes(() => {})).toEqual([]));
  it.each<[string, string, (j: Encounter) => void]>([
    ["champ inventé", "S01", (j) => { (j as unknown as Record<string, unknown>)["x"] = 1; }],
    ["leçon inconnue", "I01", (j) => { j.after = "L99"; }],
    ["étape inconnue", "J01", (j) => { etape(j, "gare").to = "nulle-part"; }],
    ["étape jamais atteinte", "J01", (j) => { j.steps.push({ id: "perdue", says: [], end: { title: "Fin", text: "Fin." } }); }],
    ["la scène tourne en rond", "J01", (j) => { etape(j, "gare").to = "debut"; }],
    ["étape sans suite", "J01", (j) => { delete etape(j, "gare").to; }],
    ["tous les choix mènent au même endroit", "J01", (j) => { for (const c of etape(j, "dimanche").choices!) c.to = "gare"; }],
    ["deux choix identiques", "J01", (j) => { const c = etape(j, "dimanche").choices!; c[1]!.sentence = c[0]!.sentence; }],
    ["chemin trop court", "J01", (j) => { etape(j, "debut").choices![0]!.to = "fin-samedi"; }],
    ["phrase jamais dite", "J02", (j) => { etape(j, "gare").says = []; }],
    ["grammaire pas encore vue", "G01", (j) => { j.after = "L09"; }],
    ["mot pas encore vu", "V01", (j) => { j.after = "L09"; }],
  ])("%s → %s", (_, code, f) => expect(codes(f)).toContain(code));
  it("jamais publiée avant sa leçon", () => expect(codes(() => {}, { published: ["J01"] })).toContain("J02"));
});
