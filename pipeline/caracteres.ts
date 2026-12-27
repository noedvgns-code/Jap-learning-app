/** Caractères japonais (et chiffres) que l'app affiche. Sert à réduire la police, et au test qui vérifie qu'il n'en manque aucun. */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const read = (f: string) => readFileSync(join(ROOT, f), "utf8");
const JAPONAIS = /[\u3000-\u30ff\u3400-\u9fff\uf900-\ufaff\uff00-\uffef々〆0-9]/gu;

/** Signes du vocabulaire hors des leçons : dans un second fichier, demandé seulement quand l'un d'eux s'affiche. */
export function caracteresEnPlus(): Set<string> {
  const base = caracteres(), voc = JSON.parse(read("content/vocabulaire.json")) as { id: string; review: string }[];
  const ids = new Set(voc.filter((v) => v.review !== "rejected").map((v) => v.id));
  const texte = JSON.stringify([voc, (JSON.parse(read("data/words.json")) as { id: string; kanji: string[]; kana: string[]; fr: string[] }[]).filter((w) => ids.has(w.id)).map((w) => [w.kanji, w.kana, w.fr])]);
  return new Set((texte.match(JAPONAIS) ?? []).filter((c) => !base.has(c)));
}

export function caracteres(): Set<string> {
  const lessons = readdirSync(join(ROOT, "content/lessons")).filter((f) => f.endsWith(".json"));
  const programme = JSON.parse(read("content/programme.json")) as { id: string; words: string[]; kanji?: string[] }[];
  const plan = programme.filter((p) => lessons.includes(`${p.id}.json`));
  const stories = existsSync(join(ROOT, "content/stories")) ? readdirSync(join(ROOT, "content/stories")).filter((f) => f.endsWith(".json")) : [];
  const words = new Set([...plan.flatMap((p) => p.words), ...stories.flatMap((f) => (JSON.parse(read(`content/stories/${f}`)) as { words: string[] }).words), ...readdirSync(join(ROOT, "content/places")).flatMap((f) => [...read(`content/places/${f}`).matchAll(/"(\d{7})"/g)].map((m) => m[1]!))]);
  const texte = [
    ...lessons.map((f) => read(`content/lessons/${f}`)),
    ...(existsSync(join(ROOT, "content/tests")) ? readdirSync(join(ROOT, "content/tests")).map((f) => read(`content/tests/${f}`)) : []),
    ...stories.map((f) => read(`content/stories/${f}`)),
    ...(existsSync(join(ROOT, "content/encounters")) ? readdirSync(join(ROOT, "content/encounters")).map((f) => read(`content/encounters/${f}`)) : []),
    read("content/word-notes.json"),
    ...readdirSync(join(ROOT, "content/notes")).map((f) => read(`content/notes/${f}`)),
    JSON.stringify((JSON.parse(read("data/words.json")) as { id: string }[]).filter((w) => words.has(w.id))),
    JSON.stringify(plan),
    ...Array.from({ length: 0x30ff - 0x3041 }, (_, i) => String.fromCharCode(0x3041 + i)),
    ...(readdirSync(join(ROOT, "app/src"), { recursive: true }) as string[]).filter((f) => /\.(svelte|ts)$/.test(f)).map((f) => read(`app/src/${f}`)),
  ].join("");
  const kanji = new Set([...texte].filter((c) => /[\u4e00-\u9fff]/.test(c)));
  // Lectures des kanji affichées dans les fiches
  const fiches = (JSON.parse(read("data/kanji.json")) as { k: string }[]).filter((x) => kanji.has(x.k));
  return new Set((texte + JSON.stringify(fiches)).match(JAPONAIS) ?? []);
}
