/** Rend les décors en WebP. Usage : tsx decors/rendu.ts [décor…] [--apercu dossier] */
import { mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { poly } from "./lib/formes.ts";
import { ALLURES, personnage } from "./lib/personnages.ts";
import { Plan } from "./lib/plan.ts";
import { FORMATS, nouveauxPlans, PLANS, type Format, type Scene } from "./lib/scene.ts";

const ICI = import.meta.dirname;
if (!GlobalFonts.registerFromPath(join(ICI, "../.cache/zen-maru-gothic-bold.ttf"), "Enseigne")) throw new Error("police des enseignes absente : npm run sources");
const args = process.argv.slice(2), k = args.indexOf("--apercu"), apercu = k >= 0 ? args.splice(k, 2)[1] : undefined;
const noms = args.length ? args : readdirSync(ICI, { withFileTypes: true }).filter((d) => d.isDirectory() && !["lib", "interface"].includes(d.name)).map((d) => d.name);

for (const nom of noms) {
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
    console.log(`${nom} ${format} : ${Math.round(total / 1024)} Ko`);
  }
}

// Personnages et bords de papier : la même matière, pour l'interface.
if (!args.length) {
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
}
