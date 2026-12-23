/** Réduit Klee One aux caractères affichés par l'app. À relancer quand le contenu change ; un test le rappelle. */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import subset from "subset-font";
import { caracteres } from "./caracteres.ts";

const ROOT = join(import.meta.dirname, ".."), out = join(ROOT, "app/src/polices");
const texte = [...caracteres()].sort().join("");
const woff2 = await subset(readFileSync(join(ROOT, ".cache/klee-one-semibold.ttf")), texte, { targetFormat: "woff2" });
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "klee.woff2"), woff2);
writeFileSync(join(out, "klee.txt"), `${texte}\n`);
console.log(`${[...texte].length} caractères, ${Math.round(woff2.length / 1024)} Ko`);
