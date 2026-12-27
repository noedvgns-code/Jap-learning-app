/**
 * Lectures des mots japonais cités dans un texte français.
 * Elles sont posées à la construction, sous la forme {学生|がくせい}, puis affichées telles quelles.
 * Un auteur peut écrire lui-même {人|じん} quand la lecture dépend du contexte.
 */
import type { Unit } from "./content.ts";

export type Lexique = [ecrit: string, lu: string][];
const KANJI = /[\u3400-\u9fff々]/;
const MARQUE = /(\{[^{}|]+\|[ぁ-ゖァ-ヶー]+\})/u;

/** Mots de la leçon d'abord : 何 se lit comme dans sa scène. Puis ce qui a déjà été vu, du plus récent au plus ancien. */
export function lexiqueDe(vues: readonly Pick<Unit, "sentences">[], mots: readonly { kanji: string[]; kana: string[]; usually_kana: boolean }[]): Lexique {
  const out = new Map<string, string>();
  const pose = (t: string | undefined, r: string | undefined) => { if (t && r && KANJI.test(t) && !out.has(t)) out.set(t, r); };
  for (const l of [...vues].reverse()) for (const s of l.sentences) for (const g of s.seg) pose(g.t, g.r);
  for (const m of mots) if (!m.usually_kana) pose(m.kanji[0], m.kana[0]);
  return [...out].sort((a, b) => b[0].length - a[0].length);
}

/** Pose les lectures, les mots les plus longs d'abord. Ce qui est déjà marqué ne bouge pas. */
export function annote(t: string, lexique: Lexique): string {
  if (!KANJI.test(t) || !lexique.length) return t;
  const lus = new Map(lexique), re = new RegExp(lexique.map(([e]) => e).join("|"), "gu");
  return t.split(MARQUE).map((s, i) => (i % 2 ? s : s.replace(re, (m) => `{${m}|${lus.get(m)!}}`))).join("");
}

/** Morceaux à afficher : du texte, ou un mot avec sa lecture. */
export const parties = (t: string): [texte: string, lecture?: string][] =>
  t.split(MARQUE).filter(Boolean).map((s) => (MARQUE.test(s) ? (s.slice(1, -1).split("|") as [string, string]) : [s]));

export const sansMarques = (t: string) => parties(t).map(([x]) => x).join("");

/** Applique `f` à chaque texte libre d'une leçon. Les phrases et les réponses à écrire ont leur propre forme. */
export function surTextes<T extends Unit>(l: T, f: (t: string, ou: string) => string): T {
  return {
    ...l,
    ...(l.textes && { textes: Object.fromEntries(Object.entries(l.textes).map(([ou, t]) => [ou, f(t, ou)])) }),
    explanations: l.explanations.map((e) => ({ ...e, title: f(e.title, `${e.grammar}/title`), body: f(e.body, `${e.grammar}/body`), trap: f(e.trap, `${e.grammar}/trap`), register: f(e.register, `${e.grammar}/register`) })),
    guided: l.guided && { ...l.guided, intro: f(l.guided.intro, "guide/intro"), steps: l.guided.steps.map((s, i) => ({ ...s, text: f(s.text, `guide/${i + 1}`) })) },
    exercises: l.exercises.map((e) => {
      const g = (t: string, ou: string) => f(t, `${e.id}/${ou}`);
      const base = { instruction: g(e.instruction, "instruction"), because: g(e.because, "because") };
      if (e.type === "choice") return { ...e, ...base, ...(e.context && { context: g(e.context, "context") }), options: e.options.map((o) => ({ ...o, text: g(o.text, "option"), ...(o.why && { why: g(o.why, "why") }) })) };
      if (e.type === "input") return { ...e, ...base, mistakes: e.mistakes.map((m) => ({ ...m, why: g(m.why, "why") })) };
      return { ...e, ...base, pieces: e.pieces.map((p) => g(p, "piece")), accepted: e.accepted.map((a) => a.map((p) => g(p, "piece"))), mistakes: e.mistakes.map((m) => ({ order: m.order.map((p) => g(p, "piece")), why: g(m.why, "why") })) };
    }),
  };
}
