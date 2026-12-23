/** Recherche dans le dictionnaire : le fichier reste un seul texte, une entrée par ligne. */
export interface Entree { id: string; ecrits: string[]; lus: string[]; anglais: boolean; sens: string }

/** Sans accents ni majuscules, caractère pour caractère : les positions restent celles du texte d'origine. */
const PLAT: Record<string, string> = Object.fromEntries("àâä:a,éèêë:e,îï:i,ôö:o,ùûü:u,ç:c".split(",").flatMap((x) => { const [de = "", vers = ""] = x.split(":"); return [...de].map((c) => [c, vers]); }));
export const aplati = (t: string) => t.toLowerCase().replace(/[àâäéèêëîïôöùûüç]/g, (c) => PLAT[c]!);

const lit = (l: string): Entree => {
  const [id = "", k = "", r = "", langue, sens = ""] = l.split("\t");
  return { id, ecrits: k ? k.split("・") : [], lus: r.split("・"), anglais: langue === "e", sens };
};
const sur = (q: string) => q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Du plus proche au plus lointain, sans doublon. `demandes` : la même question sous plusieurs formes (« neko », ねこ).
 * Les textes sont parcourus dans l'ordre : les mots courants d'abord.
 */
export function cherche(textes: readonly { brut: string; plat: string }[], demandes: readonly string[], max = 60): Entree[] {
  const out = new Map<string, Entree>();
  const passe = (motif: (q: string) => string, japonais: boolean) => {
    for (const { brut, plat } of textes) for (const q of demandes) {
      if (!q || /[\u3040-\u30ff\u3400-\u9fff]/.test(q) !== japonais) continue;
      for (const m of plat.matchAll(new RegExp(motif(sur(aplati(q))), "g"))) {
        if (out.size >= max) return;
        const debut = plat.lastIndexOf("\n", m.index) + 1, fin = plat.indexOf("\n", m.index + 1);
        const e = lit(brut.slice(debut, fin < 0 ? undefined : fin));
        if (!out.has(e.id)) out.set(e.id, e);
      }
    }
  };
  // Japonais : le mot exact, puis ceux qui commencent ainsi, puis ceux qui le contiennent.
  passe((q) => `[\\t・]${q}(?=[\\t・])`, true);
  passe((q) => `[\\t・]${q}`, true);
  passe((q) => `(?<=[^\\t・\\n])${q}`, true);
  // Français d'abord : « chat » est aussi un mot anglais. Le sens entier, puis le mot dans un sens, puis un début de mot.
  passe((q) => `(?<=\\tf\\t(?:[^\\n]*[;/,] )?)${q}(?= ?[;,/(\\n]|$)`, false);
  passe((q) => `(?:\\t[fe]\\t|[;,/] )(?:to )?${q}(?= ?[;,/(\\n]|$)`, false);
  passe((q) => `(?<=[ '(\\t])${q}(?=[ ;,/)\\n]|$)`, false);
  if (demandes.some((q) => q.length > 2)) passe((q) => `(?<=[ '(\\t])${q}`, false);
  return [...out.values()];
}
