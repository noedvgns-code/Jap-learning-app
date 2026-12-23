/** Petite image de chaque décor, pour le sommaire. Tirée des rendus existants. Usage : tsx decors/vignettes.ts */
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import { FORMATS, PLANS } from "./lib/scene.ts";

const ICI = import.meta.dirname, [W, H] = [540, 360], { w, h } = FORMATS.paysage;
for (const nom of readdirSync(ICI)) {
  const d = join(ICI, nom, "rendu");
  if (!PLANS.every((p) => existsSync(join(d, `paysage-${p}.webp`)))) continue;
  const c = createCanvas(W, H), g = c.getContext("2d");
  g.imageSmoothingQuality = "high";
  // Un peu resserrée, et sans le bas du décor qui sert de sol aux personnages.
  const k = 0.9, y = h * 0.02;
  for (const p of PLANS) g.drawImage(await loadImage(join(d, `paysage-${p}.webp`)), (w * (1 - k)) / 2, y, w * k, h * k, 0, 0, W, H);
  const img = c.toBuffer("image/webp", 72);
  writeFileSync(join(d, "vignette.webp"), img);
  console.log(`${nom} : ${Math.round(img.length / 1024)} Ko`);
}
