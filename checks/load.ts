/** Lecture du contenu et appel de l'analyseur Python. */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { z } from "zod";
import { Speaker, AudioEntry, GrammarPoint, Particle, ProgrammeLesson, ReadingException } from "../schema/content.ts";
import type { Analyse, Analysis, Input } from "./types.ts";

export const ROOT = join(import.meta.dirname, "..");
const read = (path: string): unknown => JSON.parse(readFileSync(join(ROOT, path), "utf8"));
const readOr = (path: string, fallback: unknown) => (existsSync(join(ROOT, path)) ? read(path) : fallback);

export const loadGrammar = () => z.array(GrammarPoint).parse(read("content/grammar.json"));

export const loadParticles = () => z.array(Particle).parse(read("content/particles.json"));

function loadTatoeba() {
  const rows = gunzipSync(readFileSync(join(ROOT, "data/natives.tsv.gz"))).toString("utf8").trimEnd().split("\n");
  return new Map(rows.map((r) => {
    const [id = "", author = "", text = ""] = r.split("\t");
    return [id, [author, text]] as [string, [string, string]];
  }));
}

const dossier = (d: string) => (existsSync(join(ROOT, d)) ? readdirSync(join(ROOT, d)).filter((f) => f.endsWith(".json")).sort().map((f) => read(`${d}/${f}`)) : []);

export function loadContent(): Input {
  const decors = join(ROOT, "decors");
  return {
    lessons: dossier("content/lessons"),
    tests: dossier("content/tests"),
    stories: dossier("content/stories"),
    encounters: dossier("content/encounters"),
    vocabulary: read("content/vocabulaire.json") as unknown[],
    kana: read("content/kana.json"),
    sounds: read("content/sons.json"),
    themes: (read("content/themes.json") as { id: string }[]).map((t) => t.id),
    programme: z.array(ProgrammeLesson).parse(read("content/programme.json")),
    grammar: loadGrammar(),
    particles: loadParticles(),
    exceptions: z.array(ReadingException).parse(readOr("content/reading-exceptions.json", [])),
    audio: z.array(AudioEntry).parse(readOr("content/audio.json", [])),
    tatoeba: loadTatoeba(),
    mots: new Map((read("data/words.json") as { id: string; kanji: string[]; kana: string[]; usually_kana: boolean; fr: string[] }[]).map((m) => [m.id, m])),
    notes: Object.fromEntries(readdirSync(join(ROOT, "content/notes")).map((f) => [f.replace(".json", ""), z.record(z.string(), z.string()).parse(read(`content/notes/${f}`))])),
    hasFile: (p) => existsSync(join(ROOT, "public/audio", p)),
    published: z.array(z.string()).parse(readOr("content/published.json", [])),
    speakers: Object.keys(z.record(z.string(), Speaker).parse(read("content/speakers.json"))),
    places: readdirSync(decors).filter((d) => existsSync(join(decors, d, "scene.ts"))),
  };
}

export const analyse: Analyse = (req) => {
  const python = join(ROOT, ".venv/bin/python");
  const out = execFileSync(existsSync(python) ? python : "python3", [join(ROOT, "pipeline/analyse.py")], {
    input: JSON.stringify(req),
    encoding: "utf8",
    maxBuffer: 1 << 28,
  });
  return JSON.parse(out) as Analysis;
};
