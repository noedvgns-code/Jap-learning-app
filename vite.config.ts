import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig, type Plugin } from "vite";
import { generateSW } from "workbox-build";
import { z } from "zod";
import { Lesson, Place, Speaker } from "./schema/content.ts";

const ici = import.meta.dirname;
const lis = <T>(f: string) => JSON.parse(readFileSync(join(ici, f), "utf8")) as T;

/** Espaces insécables de la typographie française. */
const typo = (s: string) => s.replace(/« /g, "«\u00a0").replace(/ »/g, "\u00a0»").replace(/ ([?!;])/g, "\u202f$1").replace(/ :/g, "\u00a0:");
const typoTout = <T>(v: T): T => JSON.parse(JSON.stringify(v), (_, x: unknown) => (typeof x === "string" ? typo(x) : x)) as T;

/**
 * Rassemble le contenu des leçons publiées, et rien d'autre.
 * BROUILLONS=1 montre aussi les leçons pas encore relues, pour les essais seulement.
 */
export function assemble(brouillons: boolean) {
  interface Mot { id: string; kanji: string[]; kana: string[]; usually_kana: boolean; fr: string[]; fr_source: string | null; level: string | null }
  const publiees = lis<string[]>("content/published.json");
  const lecons = readdirSync(join(ici, "content/lessons")).sort().filter((f) => brouillons || publiees.includes(f.replace(".json", ""))).map((f) => typoTout(Lesson.parse(lis(`content/lessons/${f}`))));
  const programme = lis<{ id: string; title: string; words: string[]; kanji: string[]; grammar: string[] }[]>("content/programme.json");
  const plans = programme.filter((p) => lecons.some((l) => l.id === p.id)).map(({ id, title, words, kanji, grammar }) => ({ id, title, words, kanji, grammar }));
  const lieux = Object.fromEntries([...new Set(lecons.map((l) => l.place))].map((l) => [l, Place.parse(lis(`content/places/${l}.json`))]));
  const utiles = new Set([...plans.flatMap((p) => p.words), ...lecons.flatMap((l) => l.sentences.flatMap((s) => s.seg.flatMap((g) => g.w ?? []))), ...Object.values(lieux).flatMap((l) => l.objects.map((o) => o.w))]);
  // Notes communes, puis celles de chaque leçon : deux rédacteurs n'écrivent jamais dans le même fichier.
  const notes: Record<string, string> = Object.assign({}, lis("content/word-notes.json"), ...readdirSync(join(ici, "content/notes")).sort().map((f) => lis(`content/notes/${f}`)));
  const mots = lis<Mot[]>("data/words.json").filter((m) => utiles.has(m.id));
  const fiches = Object.fromEntries(mots.map(({ id, kanji, kana, usually_kana, fr, fr_source, level }) => [id, { id, kanji, kana, usually_kana, fr: fr.map(typo), fr_source, level, ...(notes[id] && { note: typo(notes[id]) }) }]));
  const enseignes = new Set(plans.flatMap((p) => p.kanji));
  const caracteres = new Set([...enseignes, ...mots.flatMap((m) => [...(m.kanji[0] ?? "")])]);
  const aEcrire = new Set(readFileSync(join(ici, "content/kanji-to-write.txt"), "utf8").replace(/\s/g, ""));
  const kanji = Object.fromEntries(lis<{ k: string; on: string[]; kun: string[]; fr: string[] }[]>("data/kanji.json").filter((x) => caracteres.has(x.k)).map(({ k, on, kun, fr }) => [k, { k, on, kun, fr, ecrire: enseignes.has(k) && aEcrire.has(k) }]));
  const traces = Object.fromEntries(lis<[string, string[]][]>("data/strokes.json").filter(([c]) => enseignes.has(c) || /^[ぁ-ゖァ-ヶ]$/.test(c)));
  const lexique = [...new Map([...lecons.flatMap((l) => l.sentences.flatMap((s) => s.seg.flatMap((g): [string, string][] => (g.r ? [[g.t, g.r]] : [])))), ...mots.flatMap((m): [string, string][] => (m.kanji[0] && !m.usually_kana ? [[m.kanji[0], m.kana[0]!]] : []))].reverse())];
  const audio = Object.fromEntries(lis<{ id: string; file: string }[]>("content/audio.json").map((a) => [a.id, a.file]));
  return { lecons, plans, prevues: programme.length, fiches, kanji, traces, audio, personnages: z.record(z.string(), Speaker).parse(lis("content/speakers.json")), lieux, lexique };
}

function contenu(): Plugin {
  const nom = "virtual:contenu", id = `\0${nom}`;
  return {
    name: "contenu",
    resolveId: (s) => (s === nom ? id : undefined),
    load(s) {
      if (s === id) return `export default JSON.parse(${JSON.stringify(JSON.stringify(assemble(process.env["BROUILLONS"] === "1")))})`;
    },
  };
}

/** Retire les polices .woff : tous les navigateurs visés lisent le .woff2. */
const sansWoff: Plugin = {
  name: "sans-woff",
  enforce: "pre",
  transform: (code, id) => (/@fontsource.*\.css$/.test(id) ? code.replace(/,\s*url\([^)]*\.woff\)\s*format\(['"]woff['"]\)/g, "") : undefined),
};

/** L'app s'ouvre sans réseau. Les décors et les voix sont gardés leçon par leçon, voir lib/horsligne. */
const travailleur: Plugin = {
  name: "service-worker",
  apply: "build",
  closeBundle: {
    sequential: true,
    async handler() {
      const leconsEn = { handler: "CacheFirst" as const, options: { cacheName: "lecons" } };
      const { warnings } = await generateSW({
        globDirectory: join(ici, "dist"),
        globPatterns: ["**/*.{html,js,css,woff2,webmanifest,png}", `assets/{${readdirSync(join(ici, "decors/interface")).map((f) => f.replace(".webp", "")).join(",")}}-*.webp`],
        swDest: join(ici, "dist/sw.js"),
        inlineWorkboxRuntime: true,
        sourcemap: false,
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        ignoreURLParametersMatching: [/.*/],
        runtimeCaching: [{ urlPattern: /\/audio\/.*\.mp3$/, ...leconsEn }, { urlPattern: /\/assets\/(portrait|paysage)-.*\.webp$/, ...leconsEn }],
      });
      for (const w of warnings) this.warn(w);
    },
  },
};

export default defineConfig({
  root: join(ici, "app"),
  publicDir: join(ici, "public"),
  base: "./",
  plugins: [svelte(), contenu(), sansWoff, travailleur],
  build: { outDir: join(ici, "dist"), emptyOutDir: true, target: "es2022" },
  server: { fs: { allow: [ici] } },
});
