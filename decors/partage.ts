/** Image montrée quand on partage l'adresse de l'app, tirée d'un vrai décor. Usage : tsx decors/partage.ts */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createCanvas, GlobalFonts, loadImage } from "@napi-rs/canvas";
import { FORMATS, PLANS } from "./lib/scene.ts";

const ICI = import.meta.dirname, [W, H] = [1200, 630], { w } = FORMATS.paysage;
const { nom } = JSON.parse(readFileSync(join(ICI, "../content/site.json"), "utf8")) as { nom: string };
GlobalFonts.registerFromPath(join(ICI, "../.cache/zen-maru-gothic-bold.ttf"), "Zen");

const c = createCanvas(W, H), g = c.getContext("2d");
g.imageSmoothingQuality = "high";
// Komichi, le petit chemin : la rue de quartier. Cadrée assez bas pour voir le chemin et le chat.
const haut = 315, large = w;
for (const p of PLANS) g.drawImage(await loadImage(join(ICI, `rue-de-quartier/rendu/paysage-${p}.webp`)), (w - large) / 2, haut, large, (large * H) / W, 0, 0, W, H);

// La même feuille de papier que dans l'app, avec son bord friable.
const feuille = 452, bord = await loadImage(join(ICI, "interface/bord.webp")), papier = createCanvas(W, 24), b = papier.getContext("2d");
for (let x = 0; x < W; x += 880) b.drawImage(bord, x, 0, 880, 22);
b.globalCompositeOperation = "source-in"; b.fillStyle = "#fffdf6"; b.fillRect(0, 0, W, 24);
g.drawImage(papier, 0, feuille - 21);
g.fillStyle = "#fffdf6"; g.fillRect(0, feuille, W, H - feuille);
g.textBaseline = "alphabetic";
g.fillStyle = "#bf3a24"; g.font = "88px Zen"; g.fillText(nom, 64, 548);
g.fillStyle = "#2b2a4a"; g.font = "36px Zen"; g.fillText("Le japonais à partir de zéro, en français", 68, 602);
g.fillStyle = "#3a5aa3"; g.font = "88px Zen"; g.textAlign = "right"; g.fillText("小道", W - 64, 566);

const img = c.toBuffer("image/jpeg", 86);
writeFileSync(join(ICI, "../public/partage.jpg"), img);
console.log(`partage.jpg : ${Math.round(img.length / 1024)} Ko`);
