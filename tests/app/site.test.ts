import { readFileSync } from "node:fs";
import { loadImage } from "@napi-rs/canvas";
import { describe, expect, it } from "vitest";
import { dernierGratuit, payant, prix } from "../../app/src/lib/acces.ts";
import { lienAvis } from "../../app/src/lib/avis.ts";
import { Sauvegarde } from "../../app/src/lib/journal.ts";
import { Offre, Site } from "../../schema/content.ts";

const lit = (f: string) => JSON.parse(readFileSync(f, "utf8")) as unknown;
const site = Site.parse(lit("content/site.json")), offre = Offre.parse(lit("content/offre.json"));

describe("offre", () => {
  const modules = [...readFileSync("content/programme.txt", "utf8").matchAll(/^#(M\d+)\|/gm)].map((m) => m[1]!);
  it("seul le module 1 est gratuit, tous les autres sont payants", () => {
    expect(modules).toHaveLength(10);
    expect(modules.filter((m) => !payant(offre, m))).toEqual(["M1"]);
    expect(dernierGratuit(offre)).toBe("M1");
  });
  it("un module ajouté plus tard est payant sans rien changer", () => expect(payant(offre, "M11")).toBe(true));
  it("affiche le prix à la française", () => {
    expect(prix(offre)).toBe("5\u00a0€");
    expect(prix({ ...offre, prix: 4.5 })).toBe("4,5\u00a0€");
  });
});

describe("site", () => {
  it("le nom est le même partout", () => {
    const m = lit("public/manifest.webmanifest") as { name: string; short_name: string };
    expect([m.name, m.short_name]).toEqual([site.nom, site.nom]);
    expect(readFileSync("app/index.html", "utf8")).not.toContain("noindex");
  });
  it("refuse une adresse incomplète ou sans https", () => {
    for (const adresse of ["https://exemple.fr", "http://exemple.fr/", "exemple.fr/"]) expect(Site.safeParse({ ...site, adresse }).success, adresse).toBe(false);
  });
  it("l'image de partage a la taille annoncée", async () => {
    const i = await loadImage("public/partage.jpg");
    expect([i.width, i.height]).toEqual([1200, 630]);
  });
  it("prépare un e-mail lisible, accents et retours à la ligne compris", () => {
    const u = new URL(lienAvis("avis@exemple.fr", "Komichi"));
    expect(u.protocol + u.pathname).toBe("mailto:avis@exemple.fr");
    expect(u.searchParams.get("subject")).toBe("Komichi : mon avis");
    expect(u.searchParams.get("body")).toContain("gêné");
    expect(u.search).not.toContain("+");
  });
  it("une sauvegarde d'avant le changement de nom reste lisible", () => {
    const ancienne = { app: "japonais", version: 1, journal: [{ k: "etape", lecon: "L01", etape: "scene", id: "ancien-1", t: 1766500000000, d: "vieux" }] };
    expect(Sauvegarde.parse(ancienne)).toEqual(ancienne);
  });
});
