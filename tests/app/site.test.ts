import { readFileSync } from "node:fs";
import { loadImage } from "@napi-rs/canvas";
import { describe, expect, it } from "vitest";
import { dernierGratuit, payant, prix } from "../../app/src/lib/acces.ts";
import { lienAvis } from "../../app/src/lib/avis.ts";
import { navigateurInterne } from "../../app/src/lib/navigateur.ts";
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

describe("navigateur interne", () => {
  const iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)";
  const android = "Mozilla/5.0 (Linux; Android 14; SM-A546B Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/126.0.0.0 Mobile Safari/537.36";
  it("reconnaît TikTok et Instagram, sur iPhone et Android", () => {
    expect(navigateurInterne(`${iphone} Mobile/15E148 musical_ly_35.3.0 JsSdk/2.0 NetType/WIFI Channel/App Store ByteLocale/fr Region/FR`)).toBe("TikTok");
    expect(navigateurInterne(`${android} trill_2023503030 BytedanceWebview/d8a21c6`)).toBe("TikTok");
    expect(navigateurInterne(`${iphone} Mobile/22F76 Instagram 385.0.0.31.71 (iPhone15,4; iOS 18_5; fr_FR)`)).toBe("Instagram");
    expect(navigateurInterne(`${android} Instagram 340.0.0.22.109 Android`)).toBe("Instagram");
  });
  it("ne dérange pas les vrais navigateurs", () => {
    for (const a of [`${iphone} Version/18.5 Mobile/15E148 Safari/604.1`, `${iphone} CriOS/126.0.0.0 Mobile/15E148 Safari/604.1`, "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36", "Mozilla/5.0 (X11; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0"]) expect(navigateurInterne(a), a).toBeNull();
  });
});
