import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig, type Plugin } from "vite";

const ici = import.meta.dirname;

/** N'embarque que les fiches des mots présents dans les leçons, pas tout data/words.json. */
function fiches(): Plugin {
  const nom = "virtual:fiches", id = `\0${nom}`;
  return {
    name: "fiches",
    resolveId: (s) => (s === nom ? id : undefined),
    load(s) {
      if (s !== id) return;
      const dossier = join(ici, "content/lessons");
      const utiles = new Set(readdirSync(dossier).flatMap((f) => {
        const brut = readFileSync(join(dossier, f), "utf8");
        return [...brut.matchAll(/"w":\s*"(\d{7})"/g)].map((m) => m[1]!);
      }));
      const mots = JSON.parse(readFileSync(join(ici, "data/words.json"), "utf8")) as { id: string }[];
      return `export default ${JSON.stringify(Object.fromEntries(mots.filter((m) => utiles.has(m.id)).map((m) => [m.id, m])))}`;
    },
  };
}

/** Retire les polices .woff : tous les navigateurs visés lisent le .woff2. */
const sansWoff: Plugin = {
  name: "sans-woff",
  enforce: "pre",
  transform: (code, id) => (/@fontsource.*\.css$/.test(id) ? code.replace(/,\s*url\([^)]*\.woff\)\s*format\(['"]woff['"]\)/g, "") : undefined),
};

export default defineConfig({
  root: join(ici, "app"),
  base: "./",
  plugins: [svelte(), fiches(), sansWoff],
  build: { outDir: join(ici, "dist"), emptyOutDir: true, target: "es2022" },
  server: { fs: { allow: [ici] } },
});
