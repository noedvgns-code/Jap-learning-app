/** Recherche dans le dictionnaire : chaque fichier reste un seul texte, une entrée par ligne (voir pipeline/dictionnaire.py). */
import { toHiragana } from "wanakana";
import { enKatakana } from "./kana.ts";

export interface Entree { id: string; ecrits: string[]; lus: string[]; enKana: boolean; anglais: boolean; sens: string }

const ACCENTS = ["aàâä", "eéèêë", "iîï", "oôö", "uùûü", "cç"];
const PLAT = new Map(ACCENTS.flatMap((g) => [...g].map((c) => [c, g[0]!] as const)));
/** Chaque lettre accepte ses accents : le texte n'a pas besoin d'être copié sans eux. */
const motif = (q: string) => [...q].map((c) => {
  const g = ACCENTS.find((x) => x[0] === PLAT.get(c));
  return g ? `[${g}]` : c.replace(/[.*+?^${}()|[\]\\]/, "\\$&");
}).join("");

function lit(l: string): Entree {
  const [id = "", k = "", r = "", repere = "", sens = ""] = l.split("\t");
  return { id, ecrits: k ? k.split("・") : [], lus: r.split("・").slice(0, Number(repere.replace(/\D/g, ""))), enKana: repere.includes("k"), anglais: repere.startsWith("e"), sens };
}
const japonais = (q: string) => /[\u3040-\u30ff\u3400-\u9fff]/.test(q);

/** Ce qu'on a tapé, et ce que ça donnerait en kana : « neko » cherche aussi ねこ et ネコ. */
export function demandes(tape: string): string[] {
  const q = tape.trim().toLowerCase().replace(/’/g, "'");
  const h = toHiragana(q, { passRomaji: false });
  return [...new Set([q, ...(/^[ぁ-ゖー]+$/.test(h) ? [h, enKatakana(h)] : [])])].filter(Boolean);
}

/**
 * Du plus proche au plus lointain, sans doublon. Le français passe avant l'anglais : « chat » est aussi un mot anglais.
 * Les textes sont parcourus dans l'ordre, les mots courants d'abord.
 */
export function cherche(textes: readonly string[], qs: readonly string[], max = 60): Entree[] {
  const out = new Map<string, Entree>();
  const passe = (sur: "ja" | "f" | "e", forme: (q: string) => string) => {
    for (const texte of textes) for (const q of qs) {
      if (japonais(q) !== (sur === "ja")) continue;
      for (const m of texte.matchAll(new RegExp(forme(motif(q)), "gi"))) {
        if (out.size >= max) return;
        const debut = texte.lastIndexOf("\n", m.index) + 1, fin = texte.indexOf("\n", m.index + 1);
        const e = lit(texte.slice(debut, fin < 0 ? undefined : fin));
        if (!out.has(e.id) && (sur === "ja" || e.anglais === (sur === "e"))) out.set(e.id, e);
      }
    }
  };
  const entier = (q: string) => `(?<=\\d\\t|[;,/)] )(?:to )?${q}(?= ?[;,/(\\n]|$)`, mot = (q: string) => `(?<=[ '(\\t])${q}(?=[ ;,/)\\n]|$)`;
  passe("f", entier);
  passe("ja", (q) => `(?<=[\\t・])${q}(?=[\\t・])`);
  passe("f", mot);
  passe("ja", (q) => `(?<=[\\t・])${q}`);
  if (japonais(qs[0] ?? "")) passe("ja", (q) => `(?<=[^\\t・\\n])${q}`);
  passe("e", entier);
  passe("e", mot);
  if ((qs[0]?.length ?? 0) > 2) for (const l of ["f", "e"] as const) passe(l, (q) => `(?<=[ '(\\t])${q}`);
  return [...out.values()];
}
