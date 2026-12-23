/**
 * Recherche dans les sources, pour rédiger et relire. N'invente rien : tout vient de data/.
 *   npm run cherche -- mot 食べる            mot, lecture, identifiant ou sens français
 *   npm run cherche -- phrases "から来ま" 20  phrases de natifs contenant ce motif, les plus courtes d'abord
 *   npm run cherche -- lecon L03            tout ce qu'il faut pour écrire la leçon
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";

const ROOT = join(import.meta.dirname, "..");
const lis = <T>(f: string) => JSON.parse(readFileSync(join(ROOT, f), "utf8")) as T;
interface Mot { id: string; kanji: string[]; kana: string[]; pos: string[]; usually_kana: boolean; fr: string[]; fr_source: string; en: string[]; level: string | null }
const mots = lis<Mot[]>("data/words.json"), parId = new Map(mots.map((m) => [m.id, m]));
const natifs = () => gunzipSync(readFileSync(join(ROOT, "data/natives.tsv.gz"))).toString("utf8").trimEnd().split("\n").map((l) => l.split("\t"));
const ecrit = (m: Mot) => (m.usually_kana || !m.kanji.length ? m.kana[0]! : `${m.kanji[0]}（${m.kana[0]}）`);
const long = (m: Mot) => `${m.id}  ${m.kanji.join("・") || "-"}  ${m.kana.join("・")}${m.usually_kana ? "  [en kana]" : ""}  <${m.pos.join(",")}>\n    fr (${m.fr_source}) : ${m.fr.join(" | ")}\n    en : ${m.en.slice(0, 4).join(" | ")}`;

const [quoi, q = "", n = "15"] = process.argv.slice(2);
if (quoi === "mot") {
  const r = mots.filter((m) => m.id === q || m.kanji.includes(q) || m.kana.includes(q));
  for (const m of r.length ? r : mots.filter((m) => [...m.kanji, ...m.kana, ...m.fr].some((x) => x.includes(q))).slice(0, Number(n))) console.log(long(m));
} else if (quoi === "phrases") {
  const re = new RegExp(q, "u"), r = natifs().filter((l) => re.test(l[2]!));
  r.sort((a, b) => Number(!a[4]) - Number(!b[4]) || a[2]!.length - b[2]!.length);
  console.log(`${r.length} phrases de natifs. Celles qui ont une traduction française d'abord.`);
  for (const l of r.slice(0, Number(n))) console.log(`${l[0]}  ${l[1]}  ${l[2]}${l[4] ? `  → ${l[4]}` : ""}`);
} else if (quoi === "lecon") {
  const prog = lis<{ id: string; title: string; place: string; situation: string; words: string[]; kanji: string[]; grammar: string[] }[]>("content/programme.json");
  const gram = lis<{ id: string; title: string; lesson: string; detect: string[]; examples?: string[] }[]>("content/grammar.json");
  const i = prog.findIndex((p) => p.id === q), p = prog[i]!;
  const rang = new Map(prog.map((x, k) => [x.id, k])), ph = new Map(natifs().map((l) => [l[0], l]));
  console.log(`# ${p.id} · ${p.title}\nLieu : ${p.place}\nSituation : ${p.situation}\nKanji : ${p.kanji.join(" ")}\n\n## Mots nouveaux (${p.words.length})`);
  for (const w of p.words) console.log(long(parId.get(w)!));
  console.log("\n## Grammaire nouvelle");
  for (const g of gram.filter((x) => p.grammar.includes(x.id))) {
    console.log(`${g.id} : ${g.title}   détecteur : ${g.detect.join(" ; ") || "aucun"}`);
    for (const e of g.examples ?? []) { const l = ph.get(e); if (l) console.log(`    ${e}  ${l[1]}  ${l[2]}${l[4] ? `  → ${l[4]}` : ""}`); }
  }
  console.log("\n## Grammaire déjà vue");
  console.log(gram.filter((x) => (rang.get(x.lesson) ?? 99) < i).map((g) => `${g.id} (${g.lesson}) ${g.title}`).join("\n") || "aucune");
  console.log("\n## Mots grammaticaux permis\n" + lis<{ surface: string; lesson: string }[]>("content/particles.json").filter((x) => (rang.get(x.lesson) ?? 99) <= i).map((x) => `${x.surface} (${x.lesson})`).join(" · "));
  console.log("\n## Mots déjà vus");
  for (const x of prog.slice(0, i)) console.log(`${x.id} : ${x.words.map((w) => `${ecrit(parId.get(w)!)} ${w}`).join(" · ")}`);
} else throw new Error("Usage : cherche.ts mot|phrases|lecon …");
