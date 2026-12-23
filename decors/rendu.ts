/** Rend les décors en WebP. Usage : tsx decors/rendu.ts [décor…|interface] [--apercu dossier] */
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { bande, nuage } from "./lib/objets.ts";
import { poly, rect, rond } from "./lib/formes.ts";
import { torii } from "./sanctuaire/scene.ts";
import { ALLURES, personnage } from "./lib/personnages.ts";
import { Plan } from "./lib/plan.ts";
import { FORMATS, nouveauxPlans, PLANS, type Format, type Scene } from "./lib/scene.ts";

const ICI = import.meta.dirname;
if (!GlobalFonts.registerFromPath(join(ICI, "../.cache/zen-maru-gothic-bold.ttf"), "Enseigne")) throw new Error("police des enseignes absente : npm run sources");
const args = process.argv.slice(2), k = args.indexOf("--apercu"), apercu = k >= 0 ? args.splice(k, 2)[1] : undefined;
const noms = args.length ? args : readdirSync(ICI, { withFileTypes: true }).filter((d) => d.isDirectory() && !["lib", "interface"].includes(d.name)).map((d) => d.name);

for (const nom of noms.filter((n) => n !== "interface")) {
  const { scene } = (await import(`./${nom}/scene.ts`)) as { scene: Scene };
  for (const format of Object.keys(FORMATS) as Format[]) {
    const plans = nouveauxPlans(format), { w, h } = FORMATS[format];
    scene.dessine(plans, format);
    let total = 0;
    const tout = createCanvas(w, h), g = tout.getContext("2d");
    if (!apercu) mkdirSync(join(ICI, nom, "rendu"), { recursive: true });
    for (const p of PLANS) {
      const img = plans[p].toile.toBuffer("image/webp", p === "ciel" ? 60 : 68);
      total += img.length;
      g.drawImage(plans[p].toile, 0, 0);
      if (!apercu) writeFileSync(join(ICI, nom, "rendu", `${format}-${p}.webp`), img);
    }
    if (apercu) writeFileSync(join(apercu, `${nom}-${format}.png`), tout.toBuffer("image/png"));
    // Un trou transparent se verrait comme une tache sombre dans l'app.
    const px = g.getImageData(0, 0, w, h).data;
    let trous = 0;
    for (let i = 3; i < px.length; i += 4) if (px[i]! < 250) trous++;
    console.log(`${nom} ${format} : ${Math.round(total / 1024)} Ko${trous > 50 ? `, ${trous} PIXELS TRANSPARENTS` : ""}`);
  }
}

// Personnages et bords de papier : la même matière, pour l'interface.
if (!args.length || args.includes("interface")) {
  const dossier = apercu ?? join(ICI, "interface");
  mkdirSync(dossier, { recursive: true });
  for (const [nom, allure] of Object.entries(ALLURES)) {
    const p = new Plan(420, 700, 3);
    personnage(p, 210, 690, 1.05, allure);
    writeFileSync(join(dossier, `${nom}.webp`), p.toile.toBuffer("image/webp", 78));
  }
  const bord = new Plan(1600, 40, 5);
  bord.peins(poly(Array.from({ length: 41 }, (_, i) => [i * 41 - 20, 15 + Math.sin(i * 1.7) * 2.2 + Math.sin(i * 0.6) * 2] as [number, number]).concat([[1640, 60], [-20, 60]]), 2), "blanc", { bord: 4 });
  writeFileSync(join(dossier, "bord.webp"), bord.toile.toBuffer("image/webp", 80));

  // Icône : le torii du premier décor. Le sujet tient dans le cercle que certains téléphones découpent.
  const icone = new Plan(512, 512, 7);
  icone.peins(rect(-20, -20, 552, 552, 0), "cielClair");
  icone.peins(rond(256, 236, 168), "lampe");
  nuage(icone, 96, 372, 0.7); nuage(icone, 428, 350, 0.6, true);
  icone.peins(bande(512, 398, 540), "feuille"); icone.peins(bande(512, 432, 540), "sable");
  torii(icone, 256, 428, 0.5);
  const icones = apercu ?? join(ICI, "../public/icones");
  mkdirSync(icones, { recursive: true });
  for (const n of [512, 192, 180]) {
    const c = createCanvas(n, n), x = c.getContext("2d");
    x.imageSmoothingQuality = "high";
    x.drawImage(icone.toile, 0, 0, n, n);
    writeFileSync(join(icones, `icone-${n}.png`), c.toBuffer("image/png"));
  }
}
