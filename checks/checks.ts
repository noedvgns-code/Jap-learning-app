/**
 * Contrôles bloquants. Une leçon ne sort que si la liste rendue est vide.
 * Chaque code a au moins une erreur volontaire dans tests/checks/.
 */
import { Encounter, EVERYWHERE, Lesson, ModuleTest, Story, unitOf, unitOfEncounter, unitOfStory, type Exercise, type Segment, type Unit } from "../schema/content.ts";
import { hasKanji, isNumber, matchesWord, normalize, numberReadings, readingOf, textOf, toHiragana } from "./japanese.ts";
import { annote, lexiqueDe, parties, surTextes } from "../schema/lectures.ts";
import type { Analyse, Input, Issue, Token } from "./types.ts";

/** Réponses souvent justes toutes les deux : l'énoncé doit dire ce qui tranche. */
const INTERCHANGEABLE = [
  ["は", "が"], ["に", "へ"], ["から", "ので"], ["けど", "が"], ["と", "や"], ["に", "で"],
  ["たら", "ば"], ["なら", "たら"], ["と", "たら"], ["みたい", "よう"], ["あげる", "くれる"],
];

/** Noms qui ne servent qu'à construire une forme (ことがある, つもり, ほうがいい…). */
const FORMAL_NOUNS = new Set(["こと", "事", "もの", "つもり", "はず", "ほう", "方", "ため", "とき", "時", "前", "後", "あと", "間"]);
const isFormal = (t: Token) => t.pos.includes("非自立可能") || t.pos.includes("助数詞可能") || t.pos.includes("助動詞語幹") || FORMAL_NOUNS.has(t.dict);

export function runChecks(input: Input, analyse: Analyse): Issue[] {
  const issues: Issue[] = [];
  const add = (code: string, where: string, message: string) => issues.push({ code, where, message });

  const lessons: Lesson[] = [];
  for (const [i, raw] of input.lessons.entries()) {
    const r = Lesson.safeParse(raw);
    if (r.success) lessons.push(r.data);
    else {
      const id = (raw as { id?: unknown } | null)?.id;
      for (const e of r.error.issues) add("S01", String(id ?? `leçon n° ${i + 1}`), `${e.path.join(".")} : ${e.message}`);
    }
  }

  const rank = new Map(input.programme.map((l, i) => [l.id, i]));
  /** Leçons, puis tests de module : un test vient juste après la dernière leçon de son module. */
  const units: Unit[] = [...lessons];
  for (const [i, raw] of input.tests.entries()) {
    const r = ModuleTest.safeParse(raw);
    if (!r.success) {
      const id = (raw as { id?: unknown } | null)?.id;
      for (const e of r.error.issues) add("S01", String(id ?? `test n° ${i + 1}`), `${e.path.join(".")} : ${e.message}`);
      continue;
    }
    const t = r.data, module = input.programme.filter((p) => p.module === t.id), last = module.at(-1);
    if (last) rank.set(t.id, rank.get(last.id)!);
    units.push(unitOf(t));
    for (const q of t.questions) if (!module.some((p) => p.id === q.lesson)) add("T01", `${t.id}/${q.exercise.id}`, `question sur ${q.lesson}, qui n'est pas dans ce module`);
    for (const p of module) if (t.questions.filter((q) => q.lesson === p.id).length < 2) add("T01", t.id, `moins de deux questions sur ${p.id}`);
    if (input.published.includes(t.id)) for (const p of module) if (!input.published.includes(p.id)) add("T01", t.id, `test publié avant la leçon ${p.id}`);
  }

  /** Mots nouveaux de chaque histoire : les seuls qu'elle a le droit d'employer avant leur leçon. */
  const nouveaux = new Map<string, readonly string[]>();
  const wordLesson = new Map(input.programme.flatMap((l) => l.words.map((w) => [w, l.id] as const)));
  for (const [i, raw] of input.stories.entries()) {
    const r = Story.safeParse(raw);
    if (!r.success) {
      const id = (raw as { id?: unknown } | null)?.id;
      for (const e of r.error.issues) add("S01", String(id ?? `histoire n° ${i + 1}`), `${e.path.join(".")} : ${e.message}`);
      continue;
    }
    const h = r.data, ici = rank.get(h.after);
    if (ici === undefined) { add("I01", h.id, `leçon inconnue : ${h.after}`); continue; }
    rank.set(h.id, ici);
    nouveaux.set(h.id, h.words);
    units.push(unitOfStory(h));
    const texte = h.lines.flatMap((l) => h.sentences.filter((s) => s.id === l.sentence));
    for (const s of texte) {
      const n = new Set(s.seg.flatMap((g) => (g.w && h.words.includes(g.w) ? [g.w] : [])));
      if (n.size > 1) add("H01", `${h.id}/${s.id}`, "deux mots nouveaux dans la même phrase");
    }
    for (const w of h.words) {
      if ((rank.get(wordLesson.get(w) ?? "") ?? Infinity) <= ici) add("H02", h.id, `mot annoncé nouveau, mais déjà enseigné : ${w}`);
      if (texte.filter((s) => s.seg.some((g) => g.w === w)).length < 2) add("H02", h.id, `mot nouveau lu moins de deux fois : ${w}`);
      if (!input.mots.get(w)?.fr?.length) add("H02", h.id, `mot nouveau sans traduction française : ${w}`);
    }
    for (const s of h.sentences) if (!h.lines.some((l) => l.sentence === s.id)) add("H03", `${h.id}/${s.id}`, "phrase absente du texte");
    if (input.published.includes(h.id) && !input.published.includes(h.after)) add("H03", h.id, `histoire publiée avant la leçon ${h.after}`);
  }

  for (const [i, raw] of input.encounters.entries()) {
    const r = Encounter.safeParse(raw);
    if (!r.success) {
      const id = (raw as { id?: unknown } | null)?.id;
      for (const e of r.error.issues) add("S01", String(id ?? `scène n° ${i + 1}`), `${e.path.join(".")} : ${e.message}`);
      continue;
    }
    const j = r.data, ici = rank.get(j.after);
    if (ici === undefined) { add("I01", j.id, `leçon inconnue : ${j.after}`); continue; }
    rank.set(j.id, ici);
    units.push(unitOfEncounter(j));
    chemins(j, add);
    if (input.published.includes(j.id) && !input.published.includes(j.after)) add("J02", j.id, `scène publiée avant la leçon ${j.after}`);
  }

  duplicates(input, units, add);

  const grammar = new Map(input.grammar.map((g) => [g.id, g]));
  const cited = units.flatMap((l) => citations(l, units, input, rank));
  const analysis = analyse({
    sentences: [...units.flatMap((l) => l.sentences.map((s) => ({ id: s.id, text: textOf(s.seg) }))), ...cited.map((c, i) => ({ id: `cite:${i}`, text: c.text }))],
    words: [...new Set([
      ...units.flatMap((l) => l.sentences.flatMap((s) => s.seg.flatMap((g) => g.w ?? []))),
      ...input.programme.filter((p) => input.published.includes(p.id)).flatMap((p) => p.words),
    ])],
  });
  const usedExceptions = new Set<number>();
  const audio = new Map(input.audio.map((a) => [a.id, a]));

  // Lectures posées sur le japonais cité dans les textes : 人 se lit ひと seul, じん après un pays.
  for (const [i, c] of cited.entries()) {
    const { tokens } = analysis.sentences[`cite:${i}`]!;
    for (const m of c.marks) {
      if (nanFaux(m.t, m.r, c.text.slice(m.begin + m.t.length))) add("F06", c.at, `« ${c.text} » : 何 se lit なに devant ${c.text[m.begin + 1]}`);
      if (!m.r) { add("F04", c.at, `kanji sans lecture dans un texte : ${m.t}`); continue; }
      const inside = tokens.filter((t) => t.begin >= m.begin && t.end <= m.begin + m.t.length);
      const whole = inside.reduce((n, t) => n + t.surface.length, 0) === m.t.length, read = inside.map((t) => t.reading).join("");
      if (whole && normalize(read) === normalize(m.r)) continue;
      const k = input.exceptions.findIndex((x) => x.sentence === EVERYWHERE && x.segment === m.t && x.written === m.r);
      if (k < 0) add("F04", c.at, `« ${c.text} » : ${m.t} affiché ${m.r}, analyse ${whole ? read : "coupée autrement"}. Écrire {${m.t}|lecture} après vérification`);
    }
  }

  for (const lesson of units) {
    const here = rank.get(lesson.id), isTest = /^[MHJ]/.test(lesson.id), neufs = nouveaux.get(lesson.id) ?? [];
    const plan = here === undefined ? undefined : isTest ? { words: neufs, grammar: [] } : input.programme[here];
    if (here === undefined || !plan) {
      add("I01", lesson.id, isTest ? "module absent du programme" : "leçon absente du programme");
      continue;
    }
    const isKnown = (at: string | undefined) => at !== undefined && (rank.get(at) ?? Infinity) <= here;
    const published = input.published.includes(lesson.id);
    if (!input.places.includes(lesson.place)) add("I01", lesson.id, `décor inconnu : ${lesson.place}`);

    for (const s of lesson.sentences) {
      const at = `${lesson.id}/${s.id}`;
      const a = analysis.sentences[s.id]!;

      if (s.origin.type === "tatoeba") {
        const src = input.tatoeba.get(s.origin.id);
        if (!src) add("I03", at, `phrase Tatoeba ${s.origin.id} absente des phrases de natifs`);
        else if (src[0] !== s.origin.author) add("I03", at, `auteur crédité ${s.origin.author}, source : ${src[0]}`);
        else if (normalize(src[1]) !== normalize(textOf(s.seg))) add("I03", at, `texte différent de la source : ${src[1]}`);
      }

      let pos = 0;
      for (const seg of s.seg) {
        const [begin, end] = [pos, pos + seg.t.length];
        pos = end;
        checkSegment(seg, begin, end, a.tokens, at);
        if (nanFaux(seg.t, seg.r, textOf(s.seg).slice(end))) add("F06", at, "何 se lit なに devant を, が, に et も");
      }

      // Grammaire : une forme encore inconnue n'est tolérée que dans un ensemble déjà appris (お願いします).
      const learned = a.grammar.filter((h) => isKnown(grammar.get(h.id)?.lesson));
      const whole = wholeWords(s.seg);
      for (const h of a.grammar) {
        const lessonOf = grammar.get(h.id)?.lesson;
        // すみません est un mot appris d'un bloc, pas une conjugaison à expliquer.
        if (h.tokens.every((x) => whole.has(x)) && new Set(h.tokens.map((x) => whole.get(x))).size === 1) continue;
        if (isKnown(lessonOf) || learned.some((k) => h.tokens.every((x) => k.tokens.includes(x)))) continue;
        // Le で de ではありません n'est pas le で de lieu : une forme connue plus longue l'explique déjà.
        if (h.literal.length && learned.some((k) => k.literal.length > h.literal.length && h.literal.every((x) => k.literal.includes(x)))) continue;
        add("G01", at, `grammaire pas encore vue : ${grammar.get(h.id)?.title ?? h.id} (${lessonOf})`);
      }
      // Un mot grammatical qu'aucune forme connue n'explique (らしい, ばかり…) ne passe jamais en silence.
      const explained = new Set(a.grammar.flatMap((h) => h.tokens));
      for (const t of a.tokens) {
        if (!/^(助詞|助動詞|接尾辞|接頭辞)/.test(t.pos) || explained.has(t.begin) || whole.has(t.begin)) continue;
        if (input.particles.some((p) => p.surface === t.surface && t.pos.startsWith(p.pos) && isKnown(p.lesson))) continue;
        add("G04", at, `mot grammatical non identifié : ${t.surface} (${t.pos})`);
      }
      for (const g of s.shows) {
        const point = grammar.get(g);
        if (!point) add("I01", at, `point de grammaire inconnu : ${g}`);
        else if (point.detect.length > 0 && !a.grammar.some((h) => h.id === g)) add("G02", at, `n'illustre pas « ${point.title} »`);
      }

      if (published) {
        if (s.review !== "ok") add("R01", at, `phrase publiée sans relecture (${s.review})`);
        const file = audio.get(`phrase:${s.id}`);
        if (!file || !input.hasFile(file.file)) add("A01", at, "audio manquant");
        else if (normalize(file.reading) !== normalize(readingOf(s.seg))) {
          add("A02", at, `audio lu « ${file.reading} », texte lu « ${readingOf(s.seg)} »`);
        }
      }
    }

    /** Positions couvertes par un mot écrit tel quel dans JMdict, avec le rang du morceau : le も de もう一度 n'est pas une particule. */
    function wholeWords(segs: Segment[]) {
      const out = new Map<number, number>();
      let pos = 0;
      for (const [k, seg] of segs.entries()) {
        const whole = seg.name || (seg.w && analysis.words[seg.w]?.pairs.some(([w]) => w === seg.t));
        for (let i = 0; i < seg.t.length; i++) if (whole) out.set(pos + i, k);
        pos += seg.t.length;
      }
      return out;
    }

    function checkSegment(seg: Segment, begin: number, end: number, tokens: Token[], at: string) {
      const sid = at.slice(at.indexOf("/") + 1);
      const inside = tokens.filter((t) => t.begin >= begin && t.end <= end);
      const aligned = inside.reduce((n, t) => n + t.surface.length, 0) === seg.t.length;

      if (isNumber(seg.t) && !numberReadings(seg.t).includes(seg.r ?? "")) add("F05", at, `nombre ${seg.t} : lecture ${seg.r ?? "absente"}, attendu ${numberReadings(seg.t).join(" ou ")}`);
      if (hasKanji(seg.t) && !seg.r) add("F02", at, `kanji sans lecture : ${seg.t}`);
      if (!aligned) add("F03", at, `« ${seg.t} » coupe un mot en deux selon l'analyse`);
      else if (seg.r && hasKanji(seg.t)) {
        const sudachi = inside.map((t) => t.reading).join("");
        if (normalize(sudachi) !== normalize(seg.r)) {
          const k = input.exceptions.findIndex(
            (x) => (x.sentence === sid || x.sentence === EVERYWHERE) && x.segment === seg.t && x.written === seg.r && x.sudachi === sudachi,
          );
          if (k >= 0) usedExceptions.add(k);
          else add("F01", at, `${seg.t} : lecture écrite ${seg.r}, analyse ${sudachi}`);
        }
      }

      if (seg.name) return;
      if (seg.w) {
        const word = analysis.words[seg.w];
        if (!word) add("M01", at, `${seg.t} : ${seg.w} n'existe pas dans JMdict`);
        else if (!matchesWord(seg, inside, word.pairs)) {
          add("M02", at, `${seg.t} (${seg.r ?? toHiragana(seg.t)}) n'est pas une forme de ${word.pairs[0]?.[0]} « ${word.gloss} »`);
        }
        if (!isKnown(wordLesson.get(seg.w)) && !neufs.includes(seg.w)) add("V01", at, `mot pas encore vu : ${seg.t} (${wordLesson.get(seg.w) ?? "hors programme"})`);
      } else {
        const inForm = new Set(
          analysis.sentences[sid]!.grammar.filter((h) => isKnown(grammar.get(h.id)?.lesson)).flatMap((h) => h.literal),
        );
        const orphan = inside.find(
          (t) => t.content && !isNumber(t.surface) && !(inForm.has(t.begin) && isFormal(t)),
        );
        if (orphan) add("V02", at, `mot sans fiche : ${orphan.surface}`);
      }
    }

    const ids = new Set(lesson.sentences.map((s) => s.id));
    for (const l of [...lesson.dialogue, ...lesson.roleplay]) {
      if (!ids.has(l.sentence)) add("I01", lesson.id, `dialogue : phrase inconnue ${l.sentence}`);
      if (!input.speakers.includes(l.speaker)) add("I01", lesson.id, `personnage inconnu : ${l.speaker}`);
    }
    for (const e of lesson.explanations) {
      if (!grammar.has(e.grammar)) add("I01", lesson.id, `explication : point inconnu ${e.grammar}`);
      for (const x of e.examples) {
        if (!ids.has(x)) add("I01", lesson.id, `exemple : phrase inconnue ${x}`);
        else if (!lesson.sentences.some((s) => s.id === x && s.shows.includes(e.grammar))) add("G02", `${lesson.id}/${x}`, `exemple de « ${e.grammar} » qui ne l'annonce pas`);
      }
    }
    // Un seul fichier audio par phrase : deux personnages ne peuvent pas la dire avec la même voix.
    const voix = new Map<string, string>();
    for (const l of [...lesson.dialogue, ...lesson.roleplay]) {
      const deja = voix.get(l.sentence);
      if (deja && deja !== l.speaker) add("A04", `${lesson.id}/${l.sentence}`, `dite par ${deja} et par ${l.speaker} : une seule voix par phrase`);
      voix.set(l.sentence, l.speaker);
    }
    for (const s of lesson.sentences) if (s.speaker && !input.speakers.includes(s.speaker)) add("I01", `${lesson.id}/${s.id}`, `personnage inconnu : ${s.speaker}`);
    const guided = lesson.guided, model = lesson.sentences.find((s) => s.id === guided?.sentence);
    if (!guided) { /* Un test n'a pas d'exemple guidé. */ }
    else if (!model) add("I01", lesson.id, `exemple guidé : phrase inconnue ${guided.sentence}`);
    else {
      const upto = guided.steps.map((x) => x.upto);
      const words = model.seg.filter((x) => !/^[。、！？]+$/.test(x.t)).length;
      if (upto.some((n, i) => n <= (upto[i - 1] ?? 0)) || (upto.at(-1) ?? 0) < words || upto.at(-1)! > model.seg.length) {
        add("E05", `${lesson.id}/guide`, "les étapes ne construisent pas la phrase entière, dans l'ordre");
      }
    }
    checkRoleplay(lesson, add);
    if (published) {
      for (const w of plan.words) {
        const file = audio.get(`mot:${w}`);
        const pairs = analysis.words[w]?.pairs ?? [];
        if (!file || !input.hasFile(file.file)) add("A01", `${lesson.id}/${w}`, `audio du mot manquant : ${pairs[0]?.[0] ?? w}`);
        else if (!pairs.some(([, r]) => normalize(r) === normalize(file.reading))) add("A02", `${lesson.id}/${w}`, `audio lu « ${file.reading} », lecture absente de JMdict`);
      }
    }
    for (const g of plan.grammar) {
      if (!lesson.explanations.some((e) => e.grammar === g)) add("G03", lesson.id, `point annoncé mais jamais expliqué : ${g}`);
    }
    for (const ex of lesson.exercises) {
      const at = `${lesson.id}/${ex.id}`;
      if (ex.sentence && !ids.has(ex.sentence)) add("I01", at, `phrase inconnue : ${ex.sentence}`);
      checkExercise(ex, at, add);
    }
  }

  for (const [k, x] of input.exceptions.entries()) {
    if (!usedExceptions.has(k) && x.sentence !== EVERYWHERE) add("X01", x.sentence, `exception de lecture inutile pour ${x.segment}`);
  }
  for (const id of input.published) {
    if (!units.some((l) => l.id === id)) add("I01", id, "leçon publiée introuvable ou invalide");
  }
  return issues;
}

/** Une scène à embranchements mène toujours à une fin, sans tourner en rond, et ses choix comptent vraiment. */
function chemins(j: Encounter, add: Add) {
  const etapes = new Map(j.steps.map((e) => [e.id, e])), vues = new Set<string>(), longueurs: number[] = [];
  if (etapes.size < j.steps.length) add("J01", j.id, "deux étapes portent le même nom");
  for (const e of j.steps) {
    const at = `${j.id}/${e.id}`;
    if ([e.choices, e.to, e.end].filter(Boolean).length !== 1) add("J01", at, "une étape finit par des choix, un renvoi ou une fin, et un seul des trois");
    for (const c of e.choices ?? []) if (e.choices!.some((x) => x !== c && x.sentence === c.sentence)) add("J01", at, "deux choix identiques");
    if (e.choices && new Set(e.choices.map((c) => c.to)).size < 2) add("J01", at, "tous les choix mènent au même endroit");
    if (e.says.some((l) => l.speaker === j.role) && e.choices) add("J01", at, `${j.role} parle avant de choisir`);
  }
  const suit = (id: string, passe: readonly string[], choix: number): void => {
    const e = etapes.get(id);
    if (!e) { add("J01", `${j.id}/${passe.at(-1)}`, `étape inconnue : ${id}`); return; }
    if (passe.includes(id)) { add("J01", `${j.id}/${id}`, "la scène tourne en rond"); return; }
    vues.add(id);
    if (e.end) longueurs.push(choix);
    if (e.to) suit(e.to, [...passe, id], choix);
    for (const c of e.choices ?? []) suit(c.to, [...passe, id], choix + 1);
  };
  suit(j.steps[0]!.id, [], 0);
  for (const e of j.steps) if (!vues.has(e.id)) add("J01", `${j.id}/${e.id}`, "étape jamais atteinte");
  if (j.steps.filter((e) => e.end).length < 2) add("J01", j.id, "une seule fin");
  if (Math.min(...longueurs) < 2) add("J01", j.id, "un chemin compte moins de deux choix");
  const dites = new Set(unitOfEncounter(j).dialogue.map((l) => l.sentence));
  for (const s of j.sentences) if (!dites.has(s.id)) add("J02", `${j.id}/${s.id}`, "phrase jamais dite");
}

/** Phrases qui donnent leurs lectures aux textes de cette page : les leçons déjà vues, et les siennes. Un test ou une histoire n'influence jamais une leçon. */
export const vuesDe = <T extends { id: string }>(ici: T, toutes: readonly T[], rank: ReadonlyMap<string, number>) => toutes.filter((l) => l.id === ici.id || (!/^[MH]/.test(l.id) && (rank.get(l.id) ?? Infinity) <= rank.get(ici.id)!));

/** 何 se lit なん devant です et les compteurs, なに devant ces particules. Ni l'analyse ni les leçons passées ne le garantissent. */
const nanFaux = (t: string, r: string | undefined, suite: string) => t === "何" && r === "なん" && /^[をがにも]/.test(suite);

interface Citation { at: string; text: string; marks: { t: string; r?: string; begin: number }[] }

/** Suites de japonais citées dans les textes d'une leçon, avec la lecture que l'app affichera. Celles que l'auteur a écrites lui-même ne sont pas comparées. */
function citations(lesson: Unit, units: Unit[], input: Input, rank: Map<string, number>): Citation[] {
  const here = rank.get(lesson.id);
  if (here === undefined) return [];
  const words = input.programme.slice(0, here + 1).reverse().flatMap((p) => p.words.flatMap((w) => input.mots.get(w) ?? []));
  const lexique = lexiqueDe(vuesDe(lesson, units, rank), words);
  const out: Citation[] = [], seen = new Set<string>();
  const cite = (raw: string, ou: string) => {
    let run: Citation | null = null;
    const own = parties(raw).filter(([, r]) => r).map(([t]) => t);
    const push = (t: string, r?: string) => {
      run ??= { at: `${lesson.id}/${ou}`, text: "", marks: [] };
      if (hasKanji(t) && !(r && own.includes(t))) run.marks.push({ t, ...(r && { r }), begin: run.text.length });
      run.text += t;
    };
    const flush = () => { if (run?.marks.length && !seen.has(run.text)) { seen.add(run.text); out.push(run); } run = null; };
    for (const [t, r] of parties(annote(raw, lexique))) {
      if (r) push(t, r);
      else for (const [i, x] of t.split(/([\u3005\u3041-\u30ff\u3400-\u9fff。、？！]+)/u).entries()) { if (!x) continue; if (i % 2) push(x); else flush(); }
    }
    flush();
    return raw;
  };
  surTextes(lesson, cite);
  for (const [w, n] of Object.entries(input.notes[lesson.id] ?? {})) cite(n, `note ${w}`);
  return out;
}

/** Chaque réplique à trouver renvoie à un exercice « jeu » dont la bonne réponse est bien la phrase dite ensuite. */
function checkRoleplay(lesson: Unit, add: Add) {
  const used = new Set<string>();
  for (const turn of lesson.roleplay) {
    if (!("exercise" in turn)) continue;
    used.add(turn.exercise);
    const ex = lesson.exercises.find((e) => e.id === turn.exercise);
    const said = lesson.sentences.find((s) => s.id === turn.sentence);
    if (ex?.type !== "choice" || ex.part !== "jeu") add("I01", `${lesson.id}/${turn.exercise}`, "jeu de rôle : exercice à choix « jeu » introuvable");
    else if (said && !ex.options.some((o) => o.correct && normalize(o.text) === normalize(textOf(said.seg)))) {
      add("E05", `${lesson.id}/${ex.id}`, "la bonne réponse n'est pas la réplique jouée ensuite");
    }
  }
  for (const e of lesson.exercises) if (e.part === "jeu" && !used.has(e.id)) add("I01", `${lesson.id}/${e.id}`, "réplique jamais jouée");
}

type Add = (code: string, where: string, message: string) => void;

function checkExercise(ex: Exercise, at: string, add: Add) {
  if (ex.type === "choice") {
    const right = ex.options.filter((o) => o.correct);
    const wrong = ex.options.filter((o) => !o.correct);
    if (right.length === 0) add("E01", at, "aucune bonne réponse");
    if (wrong.length === 0) add("E01", at, "aucune mauvaise réponse, l'exercice ne demande rien");
    const seen = new Set<string>();
    for (const o of ex.options) {
      const n = normalize(o.text);
      if (seen.has(n)) add("E02", at, `réponse en double : ${o.text}`);
      seen.add(n);
    }
    for (const o of wrong) {
      if (!o.why) add("E03", at, `mauvaise réponse sans explication : ${o.text}`);
      const twin = right.find((r) => INTERCHANGEABLE.some((p) => p.includes(r.text) && p.includes(o.text) && r.text !== o.text));
      if (twin && !ex.context) add("E04", at, `« ${o.text} » peut souvent remplacer « ${twin.text} » : préciser le contexte`);
    }
    return;
  }
  if (ex.accepted.length === 0) add("E01", at, "aucune réponse acceptée");
  // Des milliers de variantes ne se relisent pas : une réponse absente de la liste est dite « inconnue », jamais fausse.
  if (ex.accepted.length > 1200) add("E06", at, `trop de réponses acceptées : ${ex.accepted.length}`);
  const key = (v: string | string[]) => normalize(typeof v === "string" ? v : v.join(""));
  const accepted = new Set(ex.accepted.map(key));
  if (accepted.size < ex.accepted.length) add("E02", at, "deux réponses acceptées identiques");
  for (const m of ex.mistakes) {
    const value = "text" in m ? m.text : m.order;
    if (accepted.has(key(value))) add("E02", at, `« ${[value].flat().join("")} » est à la fois juste et fausse`);
  }
  if (ex.type === "order") {
    const want = [...ex.pieces].sort().join("|");
    for (const o of [...ex.accepted, ...ex.mistakes.map((m) => m.order)]) {
      if ([...o].sort().join("|") !== want) add("E05", at, `« ${o.join(" ")} » n'utilise pas exactement les morceaux donnés`);
    }
  }
}

function duplicates(input: Input, lessons: Unit[], add: Add) {
  const once = (kind: string, ids: string[]) => {
    const seen = new Set<string>();
    for (const id of ids) {
      if (seen.has(id)) add("I02", id, `${kind} en double`);
      seen.add(id);
    }
  };
  once("leçon", lessons.map((l) => l.id));
  once("phrase", lessons.flatMap((l) => l.sentences.map((s) => s.id)));
  once("texte", lessons.flatMap((l) => l.sentences.map((s) => normalize(textOf(s.seg)))));
  once("exercice", lessons.flatMap((l) => l.exercises.map((e) => e.id)));
  once("audio", input.audio.map((a) => a.id));
  once("mot du programme", input.programme.flatMap((l) => l.words));
  once("kanji du programme", input.programme.flatMap((l) => l.kanji));
}
