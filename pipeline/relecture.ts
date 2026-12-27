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
const { paquets, tests, histoires, rencontres, sommaire } = assemble(true), p = paquets[id], essai = tests[id]?.test, recit = histoires[id], jeu = rencontres[id]?.rencontre;
if (!(p || essai || recit || jeu) || !dossier) throw new Error("Usage : relecture.ts L02 dossier");
const phrases = (p?.lecon ?? essai ?? jeu ?? recit!.histoire).sentences, qui = (s: string) => sommaire.personnages[s]!.name;
const lu = (t: string) => parties(t).map(([x, r]) => (r ? sansRuby(x, r) : x)).join("");
/** La lecture se pose sur les seuls kanji, comme dans l'app. */
const sansRuby = (x: string, r: string) => { const [a, k, l, b] = decoupe(x, r); return `${a}${k}（${l}）${b}`; };
const phrase = (s: string) => phrases.find((x) => x.id === s)!;
const jp = (s: string) => { const x = phrase(s); return `${textOf(x.seg)}  [lu : ${x.seg.map((g) => g.r ?? g.t).join(" ")}]`; };
const melange = <T>(a: T[]) => a.map((x, i) => [((i + 1) * 7919) % 101, x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
mkdirSync(dossier, { recursive: true });
const echantillon = <T>(a: readonly T[]) => (a.length <= 80 ? a : Array.from({ length: 80 }, (_, i) => a[Math.floor((i * a.length) / 80)]!));
const aveugle = (e: Exercise) => [
  "", `### ${e.id} (${e.type})`, sansMarques(e.instruction), ...(e.type === "choice" && e.context ? [`Contexte : ${sansMarques(e.context)}`] : []),
  ...(e.listen && e.sentence ? [`Phrase entendue : ${textOf(phrase(e.sentence).seg)}`] : []),
  ...(e.type === "choice" ? melange(e.options).map((o) => `- ${sansMarques(o.text)}`) : e.type === "order" ? [`Morceaux : ${melange(e.pieces).map(sansMarques).join(" / ")}`] : ["Réponse à écrire en japonais."]),
];
const corrige = (e: Exercise) => ["", `### ${e.id} (${e.type}, séance ${e.part})`, lu(e.instruction), ...(e.type === "choice" && e.context ? [`Contexte : ${lu(e.context)}`] : []), ...(e.sentence ? [`${e.listen ? "Phrase entendue" : "Phrase liée"} : ${jp(e.sentence)}`] : []),
    ...(e.type === "choice" ? e.options.map((o) => `${o.correct ? "JUSTE" : "FAUX "} ${lu(o.text)}${o.why ? `\n    ${lu(o.why)}` : ""}`) : [`Acceptées (${e.accepted.length}${e.accepted.length > 80 ? ", en voici 80 réparties sur toute la liste" : ""}) : ${echantillon<string | string[]>(e.accepted).map((a) => (Array.isArray(a) ? a.map(sansMarques).join(" ") : a)).join(" | ")}`, ...e.mistakes.map((m) => `FAUX  ${"text" in m ? m.text : m.order.map(sansMarques).join(" ")}\n    ${lu(m.why)}`)]),
    `Pourquoi c'est juste : ${lu(e.because)}`];
const ecritesEn = phrases.map((s) => `${s.id} | ${s.register} | ${s.origin.type === "tatoeba" ? `Tatoeba ${s.origin.id}, ${s.origin.author}` : "écrite pour l'app"}\n    ${jp(s.id)}\n    → ${s.fr}`);

if (essai) {
  const parLecon = essai.questions.map((q) => ({ e: q.exercise, l: sommaire.lecons.find((x) => x.id === q.lesson)!.title }));
  writeFileSync(join(dossier, `${id}-aveugle.md`), [`# Test ${id}, sans corrigé`, ...parLecon.flatMap(({ e, l }) => [...aveugle(e), `(vérifie la leçon « ${l} »)`]), ""].join("\n"));
  writeFileSync(join(dossier, `${id}-relecture.md`), [`# Test ${id}`, "", "## Toutes les phrases", ...ecritesEn, "", "## Questions corrigées", ...parLecon.flatMap(({ e, l }) => [...corrige(e), `Leçon vérifiée : ${l}`]), ""].join("\n"));
} else if (jeu) {
  const tete = [`# ${id} · ${jeu.title}`, lu(jeu.pitch), `Se joue après la leçon « ${sommaire.lecons.find((x) => x.id === jeu.after)!.title} ». Lieu : ${jeu.place}. L'élève joue ${qui(jeu.role)}.`, "Toutes les répliques proposées doivent être du japonais correct ; elles diffèrent par ce qu'elles produisent.", ""];
  const etape = (e: (typeof jeu.steps)[number], tout: boolean) => ["", `## Étape ${e.id}`, ...e.says.map((l) => `${qui(l.speaker)} : ${tout ? `${jp(l.sentence)}\n    → ${phrase(l.sentence).fr}` : textOf(phrase(l.sentence).seg)}`),
    ...(e.choices ?? []).map((c) => `CHOIX → ${c.to} : ${tout ? `${jp(c.sentence)}\n    → ${phrase(c.sentence).fr}\n    Note : ${lu(c.note)}` : textOf(phrase(c.sentence).seg)}`), ...(e.to ? [`(puis étape ${e.to})`] : []), ...(e.end ? [`FIN : ${e.end.title}. ${lu(e.end.text)}`] : [])];
  writeFileSync(join(dossier, `${id}-aveugle.md`), [...tete, ...jeu.steps.flatMap((e) => etape(e, false)), ""].join("\n"));
  writeFileSync(join(dossier, `${id}-relecture.md`), [...tete, "## Toutes les phrases", ...ecritesEn, ...jeu.steps.flatMap((e) => etape(e, true)), ""].join("\n"));
} else if (recit) {
  const h = recit.histoire, apres = sommaire.lecons.find((x) => x.id === h.after)!, texte = h.lines.map((l) => `${l.para ? "\n" : ""}${l.speaker === "recit" ? "" : `${qui(l.speaker)} : `}`);
  const neufs = h.words.map((w) => recit.fiches[w]!).map((f) => `${f.usually_kana || !f.kanji.length ? f.kana[0] : `${f.kanji[0]}（${f.kana[0]}）`} : ${f.fr.join(" ; ")}`);
  const tete = [`# ${id} · ${h.title}`, h.pitch, `Se lit après la leçon « ${apres.title} ». Lieu : ${h.place}.`, "", "## Mots annoncés comme nouveaux", ...neufs, ""];
  writeFileSync(join(dossier, `${id}-aveugle.md`), [...tete, "## Texte", ...h.lines.map((l, i) => `${texte[i]}${textOf(phrase(l.sentence).seg)}`), "", "## Questions sans corrigé", ...h.questions.flatMap(aveugle), ""].join("\n"));
  writeFileSync(join(dossier, `${id}-relecture.md`), [...tete, "## Texte", ...h.lines.map((l, i) => `${texte[i]}${jp(l.sentence)}\n    → ${phrase(l.sentence).fr}`), "", "## Questions corrigées", ...h.questions.flatMap(corrige), ""].join("\n"));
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
