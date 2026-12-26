/** Réduit Klee One aux caractères affichés par l'app. À relancer quand le contenu change ; un test le rappelle. */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import subset from "subset-font";
import { caracteres, caracteresEnPlus } from "./caracteres.ts";

const ROOT = join(import.meta.dirname, ".."), out = join(ROOT, "app/src/polices");
const police = readFileSync(join(ROOT, ".cache/klee-one-semibold.ttf"));
mkdirSync(out, { recursive: true });
const trie = (s: Set<string>) => [...s].sort().join("");
async function ecris(nom: string, texte: string) {
  const woff2 = await subset(police, texte, { targetFormat: "woff2" });
  writeFileSync(join(out, `${nom}.woff2`), woff2);
  writeFileSync(join(out, `${nom}.txt`), `${texte}\n`);
  console.log(`${nom} : ${[...texte].length} caractères, ${Math.round(woff2.length / 1024)} Ko`);
}
const plus = trie(caracteresEnPlus());
await Promise.all([ecris("klee", trie(caracteres())), ecris("klee-mots", plus)]);
// La plage dit au navigateur quand demander le second fichier.
const plage = [...plus].map((c) => `U+${c.codePointAt(0)!.toString(16).toUpperCase()}`).join(", ");
writeFileSync(join(out, "klee-mots.css"), `/* Écrit par pipeline/police.ts. */\n@font-face { font-family: "Klee"; src: url("./klee-mots.woff2") format("woff2"); font-weight: 600; font-display: swap; unicode-range: ${plage}; }\n`);
