/** Contrôles bloquants du vocabulaire hors des leçons. Mêmes exigences que pour une phrase de leçon, sauf l'ordre des acquis. */
import { EVERYWHERE, VocabularyWord } from "../schema/content.ts";
import { hasKanji, isNumber, matchesWord, normalize, numberReadings, readingOf, textOf } from "./japanese.ts";
import type { Analyse, Input, Issue } from "./types.ts";

export function checkVocabulary(input: Input, analyse: Analyse): Issue[] {
  const issues: Issue[] = [], add = (code: string, where: string, message: string) => issues.push({ code, where, message });
  const words: VocabularyWord[] = [];
  for (const [i, raw] of input.vocabulary.entries()) {
    const r = VocabularyWord.safeParse(raw);
    if (r.success) { if (r.data.review !== "rejected") words.push(r.data); }
    else for (const e of r.error.issues) add("S01", `vocabulaire n° ${i + 1}`, `${e.path.join(".")} : ${e.message}`);
  }
  const vus = new Set<string>(), textes = new Map<string, string>();
  const analysis = analyse({
    sentences: words.flatMap((v) => (v.example ? [{ id: v.id, text: textOf(v.example.seg) }] : [])),
    words: [...new Set(words.flatMap((v) => [v.id, ...(v.example?.seg.flatMap((s) => s.w ?? []) ?? [])]))],
  });
  const audio = new Map(input.audio.map((a) => [a.id, a]));
  const lu = (id: string, reading: (r: string) => boolean, at: string) => {
    const f = audio.get(id);
    if (!f || !input.hasFile(f.file)) add("A01", at, `audio manquant : ${id}`);
    else if (!reading(f.reading)) add("A02", at, `audio lu « ${f.reading} »`);
  };

  for (const v of words) {
    const mot = input.mots.get(v.id), at = `${v.id} ${mot?.kanji[0] ?? mot?.kana[0] ?? ""}`;
    if (vus.has(v.id)) add("W01", at, "mot présent deux fois");
    vus.add(v.id);
    if (!mot) { add("W01", at, "mot absent de data/words.json"); continue; }
    if (!mot.fr?.length) add("W01", at, "mot sans traduction française");
    if (!input.themes.includes(v.theme)) add("W03", at, `thème inconnu : ${v.theme}`);
    if (v.review === "ok") lu(`mot:${v.id}`, (r) => mot.kana.some((k) => normalize(k) === normalize(r)), at);
    const x = v.example;
    if (!x) continue;
    if (v.review === "ok") lu(`phrase:t${x.id}`, (r) => normalize(r) === normalize(readingOf(x.seg)), at);
    // Une phrase partagée par deux mots n'a qu'une découpe et qu'une traduction.
    const forme = JSON.stringify([x.seg, x.fr]);
    if ((textes.get(x.id) ?? forme) !== forme) add("W04", at, `la phrase ${x.id} est écrite de deux façons`);
    textes.set(x.id, forme);
    const src = input.tatoeba.get(x.id);
    if (!src) add("I03", at, `phrase Tatoeba ${x.id} absente des phrases de natifs`);
    else if (src[0] !== x.author) add("I03", at, `auteur crédité ${x.author}, source : ${src[0]}`);
    else if (src[1] !== textOf(x.seg)) add("I03", at, `texte différent de la source : ${src[1]}`);
    if (!x.seg.some((s) => s.w === v.id)) add("W02", at, "l'exemple ne contient pas le mot");

    const { tokens } = analysis.sentences[v.id]!;
    let pos = 0;
    for (const [i, s] of x.seg.entries()) {
      const begin = pos, end = (pos += s.t.length), inside = tokens.filter((t) => t.begin >= begin && t.end <= end);
      if (inside.reduce((n, t) => n + t.surface.length, 0) !== s.t.length) { add("F03", at, `« ${s.t} » coupe un mot en deux`); continue; }
      if (hasKanji(s.t) && !s.r) add("F02", at, `kanji sans lecture : ${s.t}`);
      if (isNumber(s.t) && !numberReadings(s.t).includes(s.r ?? "")) add("F05", at, `nombre ${s.t} : lecture ${s.r ?? "absente"}`);
      if (s.t === "何" && s.r === "なん" && /^[をがにも]/.test(x.seg[i + 1]?.t ?? "")) add("F06", at, "何 se lit なに devant を, が, に et も");
      const sudachi = inside.map((t) => t.reading).join("");
      if (s.r && normalize(sudachi) !== normalize(s.r) && !input.exceptions.some((e) => e.sentence === EVERYWHERE && e.segment === s.t && e.written === s.r)) add("F01", at, `${s.t} : lecture écrite ${s.r}, analyse ${sudachi}`);
      if (!s.w) continue;
      const w = analysis.words[s.w];
      if (!w) add("M01", at, `${s.t} : ${s.w} n'existe pas dans JMdict`);
      else if (!matchesWord(s, inside, w.pairs)) add("M02", at, `${s.t} (${s.r ?? s.t}) n'est pas une forme de ${w.pairs[0]?.[0]} « ${w.gloss} »`);
    }
  }
  return issues;
}
