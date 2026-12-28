import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig, type Plugin } from "vite";
import { generateSW } from "workbox-build";
import { z } from "zod";
import type { Paquet, PaquetHistoire, PaquetRencontre, PaquetTest, Sommaire, Vocabulaire } from "./schema/paquet.ts";
import { Encounter, Kana, Lesson, ModuleTest, Offre, Place, ProgrammeLesson, Site, SoundFamily, Speaker, Story, unitOf, unitOfEncounter, unitOfStory, VocabularyWord } from "./schema/content.ts";
import { annote, lexiqueDe, surTextes } from "./schema/lectures.ts";

const ici = import.meta.dirname;
const lis = <T>(f: string) => JSON.parse(readFileSync(join(ici, f), "utf8")) as T;

const empreinte = (f: string) => { const b = readFileSync(join(ici, `public/dico/${f}.bin`)); return { v: createHash("sha256").update(b).digest("hex").slice(0, 10), octets: b.length }; };

/** Espaces insécables de la typographie française. */
const typo = (s: string) => s.replace(/« /g, "«\u00a0").replace(/ »/g, "\u00a0»").replace(/ ([?!;])/g, "\u202f$1").replace(/ :/g, "\u00a0:");
const typoTout = <T>(v: T): T => JSON.parse(JSON.stringify(v), (_, x: unknown) => (typeof x === "string" ? typo(x) : x)) as T;

export const site = Site.parse(lis("content/site.json"));

/**
 * Rassemble le contenu des leçons publiées, et rien d'autre : un sommaire léger, lu à l'ouverture,
 * et un paquet complet par leçon. BROUILLONS=1 montre aussi les leçons pas encore relues, pour les essais.
 */
export function assemble(brouillons: boolean): { sommaire: Sommaire; paquets: Record<string, Paquet>; tests: Record<string, PaquetTest>; histoires: Record<string, PaquetHistoire>; rencontres: Record<string, PaquetRencontre>; vocabulaire: Vocabulaire } {
  interface Mot { id: string; pos: string[]; kanji: string[]; kana: string[]; usually_kana: boolean; fr: string[]; fr_source: "jmdict" | "generated" | null; level: string | null }
  const publiees = lis<string[]>("content/published.json");
  const lecons = readdirSync(join(ici, "content/lessons")).sort().filter((f) => brouillons || publiees.includes(f.replace(".json", ""))).map((f) => typoTout(Lesson.parse(lis(`content/lessons/${f}`))));
  const programme = z.array(ProgrammeLesson).parse(lis("content/programme.json"));
  const mots = new Map(lis<Mot[]>("data/words.json").map((m) => [m.id, m]));
  const kanjidic = new Map(lis<{ k: string; on: string[]; kun: string[]; fr: string[] }[]>("data/kanji.json").map((x) => [x.k, x]));
  const strokes = lis<[string, string[]][]>("data/strokes.json"), tous = new Map(strokes);
  const son = new Map(lis<{ id: string; file: string }[]>("content/audio.json").map((a) => [a.id, a.file]));
  const sons = (ids: string[]) => Object.fromEntries(ids.flatMap((i) => (son.has(i) ? [[i, son.get(i)!]] : [])));
  const aEcrire = new Set(readFileSync(join(ici, "content/kanji-to-write.txt"), "utf8").replace(/\s/g, ""));
  // Notes communes, puis celles de chaque leçon : deux rédacteurs n'écrivent jamais dans le même fichier.
  const notes: Record<string, string> = Object.assign({}, lis("content/word-notes.json"), ...readdirSync(join(ici, "content/notes")).sort().map((f) => lis(`content/notes/${f}`)));
  const recits = (existsSync(join(ici, "content/stories")) ? readdirSync(join(ici, "content/stories")).sort() : []).filter((f) => f.endsWith(".json") && (brouillons || publiees.includes(f.replace(".json", "")))).map((f) => typoTout(Story.parse(lis(`content/stories/${f}`))));
  const jeux = (existsSync(join(ici, "content/encounters")) ? readdirSync(join(ici, "content/encounters")).sort() : []).filter((f) => f.endsWith(".json") && (brouillons || publiees.includes(f.replace(".json", "")))).map((f) => typoTout(Encounter.parse(lis(`content/encounters/${f}`))));
  const lieux = Object.fromEntries([...new Set([...lecons, ...recits, ...jeux].map((l) => l.place))].map((l) => [l, Place.parse(brouillons && !existsSync(join(ici, `content/places/${l}.json`)) ? { objects: [] } : lis(`content/places/${l}.json`))]));
  const rang = new Map(programme.map((p, i) => [p.id, i]));

  const paquets: Record<string, Paquet> = {}, apercus: Sommaire["lecons"] = [], connus = new Set<string>();
  for (const l of lecons) {
    const i = rang.get(l.id)!, plan = programme[i]!, vus = programme.slice(0, i + 1);
    const utiles = [...new Set([...plan.words, ...l.sentences.flatMap((s) => s.seg.flatMap((g) => g.w ?? [])), ...lieux[l.place]!.objects.map((o) => o.w)])];
    const lexique = lexiqueDe(lecons.filter((x) => rang.get(x.id)! <= i), [...vus].reverse().flatMap((p) => p.words.map((w) => mots.get(w)!)));
    const enseignes = new Set(vus.flatMap((p) => p.kanji));
    const fiches = Object.fromEntries(utiles.map((id) => {
      const { kanji, kana, usually_kana, fr, fr_source, level } = mots.get(id)!;
      return [id, { id, kanji, kana, usually_kana, fr: fr.map(typo), fr_source, level, ...(notes[id] && { note: annote(typo(notes[id]), lexique) }) }];
    }));
    const signes = new Set([...plan.kanji, ...Object.values(fiches).flatMap((f) => [...(f.kanji[0] ?? "")])]);
    const lettres = JSON.stringify([l.exercises, l.sentences, plan.words.map((w) => mots.get(w)!.kanji)]);
    paquets[l.id] = {
      lecon: surTextes(l, (t) => annote(t, lexique)),
      plan: { id: l.id, words: plan.words, kanji: plan.kanji, grammar: plan.grammar },
      fiches,
      kanji: Object.fromEntries([...signes].flatMap((k) => { const x = kanjidic.get(k); return x ? [[k, { ...x, ecrire: enseignes.has(k) && aEcrire.has(k) }]] : []; })),
      traces: Object.fromEntries([...signes].filter((k) => enseignes.has(k)).map((k) => [k, tous.get(k)!])),
      audio: sons([...l.sentences.map((s) => `phrase:${s.id}`), ...utiles.map((w) => `mot:${w}`)]),
      lexique: lexique.filter(([e]) => lettres.includes(e)),
    };
    // D'abord les mots entendus dans la scène, puis les autres.
    const dits = l.dialogue.flatMap((d) => l.sentences.find((s) => s.id === d.sentence)!.seg.flatMap((g) => g.w ?? []));
    const ordre = [...new Set([...dits.filter((w) => plan.words.includes(w)), ...plan.words])];
    const bases = [...ordre.slice(0, 5).map((w) => `mot:${w}`), ...plan.grammar.map((g) => `gram:${g}`), ...ordre.slice(5).map((w) => `mot:${w}`), ...plan.kanji.map((k) => `kanji:${k}`)];
    apercus.push({ id: l.id, module: plan.module, title: l.title, place: l.place, goal: l.goal, able: l.able, bases });
    for (const w of utiles) connus.add(w);
  }
  // Un test arrive après la dernière leçon de son module : il connaît toutes les lectures vues jusque-là.
  const tests = Object.fromEntries((existsSync(join(ici, "content/tests")) ? readdirSync(join(ici, "content/tests")).sort() : []).filter((f) => brouillons || publiees.includes(f.replace(".json", ""))).map((f) => {
    const t = typoTout(ModuleTest.parse(lis(`content/tests/${f}`))), fin = programme.findLastIndex((p) => p.module === t.id), u = unitOf(t);
    const lexique = lexiqueDe([...lecons.filter((x) => rang.get(x.id)! <= fin), u], programme.slice(0, fin + 1).reverse().flatMap((p) => p.words.map((w) => mots.get(w)!)));
    const exercises = surTextes(u, (x) => annote(x, lexique)).exercises, lettres = JSON.stringify([t.questions, t.sentences]);
    return [t.id, { test: { ...t, questions: t.questions.map((q, i) => ({ ...q, exercise: exercises[i]! })) }, audio: sons(t.sentences.map((s) => `phrase:${s.id}`)), lexique: lexique.filter(([e]) => lettres.includes(e)) } satisfies PaquetTest];
  }));
  const histoires = Object.fromEntries(recits.map((h) => {
    const fin = rang.get(h.after)!, u = unitOfStory(h);
    const lexique = lexiqueDe([...lecons.filter((x) => rang.get(x.id)! <= fin), u], programme.slice(0, fin + 1).reverse().flatMap((p) => p.words.map((w) => mots.get(w)!)));
    const questions = surTextes(u, (x) => annote(x, lexique)).exercises, lettres = JSON.stringify([h.questions, h.sentences]);
    const fiches = Object.fromEntries([...new Set(h.sentences.flatMap((s) => s.seg.flatMap((g) => g.w ?? [])))].map((id) => {
      const { kanji, kana, usually_kana, fr, fr_source, level } = mots.get(id)!;
      return [id, { id, kanji, kana, usually_kana, fr: fr.map(typo), fr_source, level, ...(notes[id] && { note: annote(typo(notes[id]), lexique) }) }];
    }));
    for (const w of h.words) connus.add(w);
    return [h.id, { histoire: { ...h, questions }, fiches, audio: sons([...h.sentences.map((s) => `phrase:${s.id}`), ...h.words.map((w) => `mot:${w}`)]), lexique: lexique.filter(([e]) => lettres.includes(e)) } satisfies PaquetHistoire];
  }));
  const rencontres = Object.fromEntries(jeux.map((j) => {
    const fin = rang.get(j.after)!, u = unitOfEncounter(j);
    const lexique = lexiqueDe([...lecons.filter((x) => rang.get(x.id)! <= fin), u], programme.slice(0, fin + 1).reverse().flatMap((p) => p.words.map((w) => mots.get(w)!)));
    const lu = new Map(surTextes(u, (x) => annote(x, lexique)).libres!.map((x) => [x.ou, x.t]));
    const steps = j.steps.map((e) => ({ ...e, ...(e.choices && { choices: e.choices.map((c) => ({ ...c, note: lu.get(`${e.id}/${c.sentence}`)! })) }), ...(e.end && { end: { ...e.end, text: lu.get(`${e.id}/fin`)! } }) }));
    const fiches = Object.fromEntries([...new Set(j.sentences.flatMap((s) => s.seg.flatMap((g) => g.w ?? [])))].map((id) => {
      const { kanji, kana, usually_kana, fr, fr_source, level } = mots.get(id)!;
      return [id, { id, kanji, kana, usually_kana, fr: fr.map(typo), fr_source, level, ...(notes[id] && { note: annote(typo(notes[id]), lexique) }) }];
    }));
    return [j.id, { rencontre: { ...j, pitch: lu.get("pitch")!, steps }, fiches, audio: sons(j.sentences.map((s) => `phrase:${s.id}`)) } satisfies PaquetRencontre];
  }));
  const vocabulaire: Vocabulaire = { mots: {}, fiches: {}, phrases: [], audio: {} };
  const rangMot = new Map([...new Set(programme.flatMap((p) => p.words))].map((w, i) => [w, i]));
  const fiches = z.array(VocabularyWord).parse(lis("content/vocabulaire.json")).filter((v) => v.review === "ok" || (brouillons && v.review === "pending"));
  // Un mot de l'exemple ne s'ouvre au toucher que s'il a une fiche vérifiée.
  const avecFiche = new Set([...connus, ...fiches.map((v) => v.id)]);
  for (const v of fiches) {
    const { id, kanji, kana, usually_kana, fr, fr_source, level, pos } = mots.get(v.id)!;
    vocabulaire.fiches[id] = { id, kanji, kana, usually_kana, fr: fr.map(typo), fr_source, level, ...(v.note && { note: annote(typo(v.note), []) }) };
    vocabulaire.mots[id] = { theme: v.theme, nature: pos.some((p) => p.startsWith("v") && p !== "vs") ? "verbe" : pos.some((p) => p.startsWith("adj-i") || p === "adj-na") ? "adjectif" : "autre", ...(v.example && { exemple: `t${v.example.id}` }) };
    if (v.example && !vocabulaire.phrases.some((p) => p.id === `t${v.example!.id}`)) vocabulaire.phrases.push({ id: `t${v.example.id}`, seg: v.example.seg.map(({ w, ...s }) => (w && avecFiche.has(w) ? { ...s, w } : s)), fr: typo(v.example.fr), register: /(です|ます|ました|ません|でした|ください|ましょう)/.test(v.example.seg.map((s) => s.t).join("")) ? "poli" : "familier", origin: { type: "tatoeba", id: v.example.id, author: v.example.author }, shows: [], review: "ok" });
  }
  vocabulaire.audio = sons([...fiches.map((v) => `mot:${v.id}`), ...vocabulaire.phrases.map((p) => `phrase:${p.id}`)]);
  const parRang = [...fiches].sort((a, b) => (rangMot.get(a.id) ?? 1e6) - (rangMot.get(b.id) ?? 1e6));
  const themes = lis<{ id: string; titre: string }[]>("content/themes.json").map((t) => ({ ...t, titre: typo(t.titre), mots: parRang.filter((v) => v.theme === t.id).map((v) => v.id) })).filter((t) => t.mots.length);
  const modules = readFileSync(join(ici, "content/programme.txt"), "utf8").split("\n").filter((x) => /^#M\d/.test(x)).map((x) => { const [id = "", titre = "", but = ""] = x.slice(1).split("|"); return { id, titre: typo(titre), but: typo(but), prevues: programme.filter((p) => p.module === id).length }; });
  const seances = typoTout(Kana.parse(lis("content/kana.json")));
  const kana = strokes.filter(([c]) => /^[ぁ-ゖァ-ヶ]$/.test(c));
  return {
    sommaire: {
      site, offre: Offre.parse(lis("content/offre.json")),
      dico: { courants: empreinte("courants"), reste: empreinte("reste") },
      lecons: apercus, modules, lieux, themes,
      kana: { ...seances, sessions: seances.sessions.filter((s) => s.review === "ok" || (brouillons && s.review === "pending")) },
      sons: typoTout(z.array(SoundFamily).parse(lis("content/sons.json"))),
      tests: Object.fromEntries(Object.values(tests).map(({ test: t }) => [t.id, { place: t.place, questions: Object.fromEntries(t.questions.map((q) => [q.exercise.id, q.lesson])) }])),
      histoires: recits.map((h) => ({ id: h.id, module: programme[rang.get(h.after)!]!.module, apres: h.after, titre: h.title, place: h.place, accroche: h.pitch, neufs: h.words, mots: [...new Set(h.sentences.flatMap((s) => s.seg.flatMap((g) => g.w ?? [])))] })),
      rencontres: jeux.map((j) => ({ id: j.id, module: programme[rang.get(j.after)!]!.module, apres: j.after, titre: j.title, place: j.place, accroche: j.pitch, fins: j.steps.filter((e) => e.end).map((e) => e.id) })),
      ajoutables: [...connus].filter((w) => !apercus.some((a) => a.bases.includes(`mot:${w}`))),
      aEcrire: [...aEcrire].filter((k) => apercus.some((a) => a.bases.includes(`kanji:${k}`))).join(""),
      traces: Object.fromEntries(kana), audio: sons([...son.keys()].filter((k) => k.startsWith("kana:"))),
      personnages: z.record(z.string(), Speaker).parse(lis("content/speakers.json")),
    },
    paquets, tests, histoires, rencontres, vocabulaire,
  };
}

/** Le sommaire entre dans l'app ; chaque paquet est un fichier à part, demandé quand la leçon s'ouvre. */
function contenu(): Plugin {
  const nom = "virtual:contenu", id = `\0${nom}`;
  let construit = false;
  return {
    name: "contenu",
    configResolved(c) { construit = c.command === "build"; },
    resolveId: (s) => (s === nom ? id : undefined),
    load(s) {
      if (s !== id) return;
      const { sommaire, paquets, tests, histoires, rencontres, vocabulaire } = assemble(process.env["BROUILLONS"] === "1");
      const urls = Object.entries({ ...paquets, ...tests, ...histoires, ...rencontres, vocabulaire }).map(([n, p]) => {
        const source = JSON.stringify(p);
        return `${JSON.stringify(n)}: ${construit ? `import.meta.ROLLUP_FILE_URL_${this.emitFile({ type: "asset", name: `lecon-${n}.json`, source })}` : JSON.stringify(`data:application/json;base64,${Buffer.from(source).toString("base64")}`)}`;
      });
      return `export const sommaire = JSON.parse(${JSON.stringify(JSON.stringify(sommaire))});\nexport const urls = {${urls.join(", ")}};`;
    },
  };
}

/** Nom, description et adresses de la page, pris dans content/site.json. Les aperçus de lien demandent des adresses complètes. */
const entete: Plugin = {
  name: "entete",
  transformIndexHtml: { order: "pre", handler: (html) => html.replace(/\{\{(nom|adresse|description)\}\}/g, (_, c: "nom" | "adresse" | "description") => site[c].replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")) },
};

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
        globPatterns: ["**/*.{html,js,css,woff2,webmanifest,png,json}", "assets/vignette-*.webp", `assets/{${readdirSync(join(ici, "decors/interface")).map((f) => f.replace(".webp", "")).join(",")}}-*.webp`],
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
  plugins: [svelte(), contenu(), entete, sansWoff, travailleur],
  build: { outDir: join(ici, "dist"), emptyOutDir: true, target: "es2022" },
  server: { fs: { allow: [ici] } },
});
