/**
 * Prépare les documents du relecteur. Usage : npm run relecture -- L02 dossier
 *   L02-aveugle.md   exercices sans corrigé, choix mélangés
 *   L02-relecture.md toute la leçon telle que l'élève la verra, lectures comprises
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Exercise } from "../schema/content.ts";
import { assemble } from "../vite.config.ts";
import { textOf } from "../checks/japanese.ts";
import { decoupe } from "../app/src/lib/furigana.ts";
import { parties, sansMarques } from "../schema/lectures.ts";

const [id = "", dossier = ""] = process.argv.slice(2);
const { paquets, tests, suites, sommaire } = assemble(true), p = paquets[id], essai = tests[id]?.test, suite = suites[id];
const histoire = suite && "histoire" in suite ? suite.histoire : null, jeu = suite && "jeu" in suite ? suite.jeu : null;
if (!(p || essai || suite) || !dossier) throw new Error("Usage : relecture.ts L02 dossier");
const phrases = (p?.lecon ?? essai ?? histoire ?? jeu!).sentences, qui = (s: string) => sommaire.personnages[s]!.name;
const lu = (t: string) => parties(t).map(([x, r]) => (r ? sansRuby(x, r) : x)).join("");
/** La lecture se pose sur les seuls kanji, comme dans l'app. */
const sansRuby = (x: string, r: string) => { const [a, k, l, b] = decoupe(x, r); return `${a}${k}（${l}）${b}`; };
const phrase = (s: string) => phrases.find((x) => x.id === s)!;
const jp = (s: string) => { const x = phrase(s); return `${textOf(x.seg)}  [lu : ${x.seg.map((g) => g.r ?? g.t).join(" ")}]`; };
const melange = <T>(a: T[]) => a.map((x, i) => [((i + 1) * 7919) % 101, x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
mkdirSync(dossier, { recursive: true });
const aveugle = (e: Exercise) => [
  "", `### ${e.id} (${e.type})`, sansMarques(e.instruction), ...(e.type === "choice" && e.context ? [`Contexte : ${sansMarques(e.context)}`] : []),
  ...(e.listen && e.sentence ? [`Phrase entendue : ${textOf(phrase(e.sentence).seg)}`] : []),
  ...(e.type === "choice" ? melange(e.options).map((o) => `- ${sansMarques(o.text)}`) : e.type === "order" ? [`Morceaux : ${melange(e.pieces).map(sansMarques).join(" / ")}`] : ["Réponse à écrire en japonais."]),
];
const corrige = (e: Exercise) => ["", `### ${e.id} (${e.type}, séance ${e.part})`, lu(e.instruction), ...(e.type === "choice" && e.context ? [`Contexte : ${lu(e.context)}`] : []), ...(e.sentence ? [`${e.listen ? "Phrase entendue" : "Phrase liée"} : ${jp(e.sentence)}`] : []),
    ...(e.type === "choice" ? e.options.map((o) => `${o.correct ? "JUSTE" : "FAUX "} ${lu(o.text)}${o.why ? `\n    ${lu(o.why)}` : ""}`) : [`Acceptées : ${e.accepted.map((a) => (Array.isArray(a) ? a.map(sansMarques).join(" ") : a)).join(" | ")}`, ...e.mistakes.map((m) => `FAUX  ${"text" in m ? m.text : m.order.map(sansMarques).join(" ")}\n    ${lu(m.why)}`)]),
    `Pourquoi c'est juste : ${lu(e.because)}`];
const ecritesEn = phrases.map((s) => `${s.id} | ${s.register} | ${s.origin.type === "tatoeba" ? `Tatoeba ${s.origin.id}, ${s.origin.author}` : "écrite pour l'app"}\n    ${jp(s.id)}\n    → ${s.fr}`);

if (essai) {
  const parLecon = essai.questions.map((q) => ({ e: q.exercise, l: sommaire.lecons.find((x) => x.id === q.lesson)!.title }));
  writeFileSync(join(dossier, `${id}-aveugle.md`), [`# Test ${id}, sans corrigé`, ...parLecon.flatMap(({ e, l }) => [...aveugle(e), `(vérifie la leçon « ${l} »)`]), ""].join("\n"));
  writeFileSync(join(dossier, `${id}-relecture.md`), [`# Test ${id}`, "", "## Toutes les phrases", ...ecritesEn, "", "## Questions corrigées", ...parLecon.flatMap(({ e, l }) => [...corrige(e), `Leçon vérifiée : ${l}`]), ""].join("\n"));
} else if (histoire) {
  const apres = `À lire après la leçon « ${sommaire.lecons.find((x) => x.id === histoire.after)!.title} ». ${lu(histoire.intro)}`;
  writeFileSync(join(dossier, `${id}-aveugle.md`), [`# ${id} · ${histoire.title}, questions sans corrigé`, apres, "", ...phrases.map((s) => `${s.speaker ? `${qui(s.speaker)} : ` : ""}${jp(s.id)}`), ...histoire.questions.flatMap(aveugle), ""].join("\n"));
  writeFileSync(join(dossier, `${id}-relecture.md`), [`# ${id} · ${histoire.title}`, `Lieu : ${histoire.place}. ${apres} À la fin : ${lu(histoire.able)}`, "", "## L'histoire, dans l'ordre", ...phrases.map((s, i) => `${s.speaker ? `(${qui(s.speaker)}) ` : ""}${ecritesEn[i]}`), "",
    "## Mots nouveaux", ...histoire.news.map((w) => suite!.fiches[w]!).map((f) => `${f.kanji[0] ?? f.kana[0]}（${f.kana[0]}） : ${f.fr.join(" ; ")}`), "", "## Questions corrigées", ...histoire.questions.flatMap(corrige), ""].join("\n"));
} else if (jeu) {
  const etapes = (notes: boolean) => jeu.steps.flatMap((e) => ["", `### Étape ${e.id}`, ...e.lines.map((x) => `${qui(x.speaker)} : ${jp(x.sentence)}`), ...(e.choices ?? []).map((c) => `- ${qui(jeu.role)} peut répondre : ${jp(c.sentence)}  ⇒ étape ${c.next}${notes ? `\n    Effet annoncé : ${lu(c.note)}` : ""}`), ...(e.end ? [`Fin : ${notes ? lu(e.end) : "(la scène s'arrête ici)"}`] : [])]);
  const tete = `À jouer après la leçon « ${sommaire.lecons.find((x) => x.id === jeu.after)!.title} ». ${lu(jeu.intro)}`;
  writeFileSync(join(dossier, `${id}-aveugle.md`), [`# ${id} · ${jeu.title}, sans les commentaires`, tete, ...etapes(false), ""].join("\n"));
  writeFileSync(join(dossier, `${id}-relecture.md`), [`# ${id} · ${jeu.title}`, `Lieu : ${jeu.place}. ${tete} À la fin : ${lu(jeu.able)}`, ...etapes(true), "", "## Toutes les phrases", ...ecritesEn, ""].join("\n"));
} else if (p) {
const l = p.lecon;

const mots = p.plan.words.map((w) => p.fiches[w]!).map((f) => `${f.usually_kana || !f.kanji.length ? f.kana[0] : `${f.kanji[0]}（${f.kana[0]}）`} : ${f.fr.join(" ; ")}`);
writeFileSync(join(dossier, `${id}-aveugle.md`), [
  `# ${id} · ${l.title}, exercices sans corrigé`, `But : ${l.goal}`, "", "## Dialogue déjà étudié par l'élève", ...l.dialogue.map((d) => `${qui(d.speaker)} : ${textOf(phrase(d.sentence).seg)}`), "", "## Exercices",
  ...l.exercises.flatMap(aveugle), "",
].join("\n"));

writeFileSync(join(dossier, `${id}-relecture.md`), [
  `# ${id} · ${l.title}`, `Lieu : ${l.place}. But : ${l.goal} À la fin : ${l.able}`, "",
  "## Dialogue", ...l.dialogue.map((d) => `${qui(d.speaker)} : ${jp(d.sentence)}\n    → ${phrase(d.sentence).fr}`), "",
  "## Toutes les phrases", ...ecritesEn, "",
  "## Explications", ...l.explanations.flatMap((e) => [`### ${e.grammar} : ${lu(e.title)}`, lu(e.body), `Piège : ${lu(e.trap)}`, `Registre : ${lu(e.register)}`, `Exemples : ${e.examples.join(", ")}`, ""]),
  `## Exemple guidé : ${jp(l.guided.sentence)}`, lu(l.guided.intro), ...l.guided.steps.map((s, i) => `${i + 1}. [${phrase(l.guided.sentence).seg.slice(0, s.upto).map((g) => g.t).join("")}] ${lu(s.text)}`), "",
  "## Jeu de rôle", ...l.roleplay.map((t) => `${qui(t.speaker)}${"exercise" in t ? ` (à trouver, ${t.exercise})` : ""} : ${jp(t.sentence)}\n    → ${phrase(t.sentence).fr}`), "",
  "## Exercices corrigés", ...l.exercises.flatMap(corrige), "",
  "## Mots de la leçon et leur traduction", ...mots, "", "## Notes des fiches", ...p.plan.words.map((w) => p.fiches[w]!).filter((f) => f.note).map((f) => `${f.kanji[0] ?? f.kana[0]} : ${lu(f.note!)}`), "",
].join("\n"));
}
console.log(`${dossier}/${id}-aveugle.md et ${id}-relecture.md`);
