/** État de l'app : journal et réglages, gardés dans le navigateur. Rien ne quitte l'appareil. */
import { openDB, type IDBPDatabase } from "idb";
import { fiches, kanji, lecons, plans } from "./contenu.ts";
import { fusionne, Sauvegarde, type Evenement } from "./journal.ts";
import { aFaire, carte, rejoue } from "./revisions.ts";
import { State } from "ts-fsrs";

export type Lectures = "toujours" | "inconnus" | "jamais";
export interface Reglages { lectures: Lectures; lumiere: "auto" | "jour" | "nuit"; romaji: boolean; parJour: number; retention: number }
const DEFAUT: Reglages = { lectures: "toujours", lumiere: "auto", romaji: true, parJour: 10, retention: 0.9 };

type SansCommun<T> = T extends unknown ? Omit<T, "id" | "t" | "d"> : never;

let base: IDBPDatabase | null = null;
let appareil = "inconnu";

class Etat {
  pret = $state(false);
  /** Vrai si le navigateur refuse de garder les données (navigation privée, stockage plein). */
  sansMemoire = $state(false);
  journal = $state.raw<Evenement[]>([]);
  reglages = $state<Reglages>({ ...DEFAUT });

  options = $derived({ retention: this.reglages.retention, parJour: this.reglages.parJour });
  cartes = $derived(rejoue(this.journal, this.options));

  /** Tout ce qui est entré dans les révisions, dans l'ordre d'arrivée. */
  appris = $derived.by(() => {
    const out = new Set<string>();
    for (const e of this.journal) {
      if (e.k === "apprend") for (const b of basesDe(e.lecon)) out.add(b);
      else if (e.k === "ajoute" && fiches[e.mot]) out.add(`mot:${e.mot}`);
      else if (e.k === "retire") out.delete(e.cible);
    }
    return out;
  });
  aRevoir = $derived([...this.appris].flatMap((b) => (b.startsWith("kanji:") ? [carte(b, "lire"), ...(kanji[b.slice(6)]?.ecrire ? [carte(b, "ecrire")] : [])] : [carte(b, "lire"), carte(b, "dire")])));
  etapes = $derived(new Set(this.journal.flatMap((e) => (e.k === "etape" ? [`${e.lecon}/${e.etape}`] : []))));
  signalements = $derived.by(() => {
    const ote = new Set(this.journal.flatMap((e) => (e.k === "retire" ? [e.cible] : [])));
    return this.journal.filter((e) => e.k === "signale").filter((e) => !ote.has(e.id));
  });

  connu = (mot: string) => this.cartes.get(`mot:${mot}:lire`)?.state === State.Review;
  file = (maintenant: number) => aFaire(this.aRevoir, this.cartes, this.journal, maintenant, this.options);

  async ouvre() {
    try {
      base = await openDB("japonais", 1, { upgrade(d) { d.createObjectStore("journal", { keyPath: "id" }); d.createObjectStore("divers"); } });
      const [j, r, a] = await Promise.all([base.getAll("journal"), base.get("divers", "reglages"), base.get("divers", "appareil")]);
      this.journal = fusionne(j as Evenement[], []);
      this.reglages = { ...DEFAUT, ...(r as Partial<Reglages> | undefined) };
      appareil = (a as string | undefined) ?? crypto.randomUUID().slice(0, 8);
      if (!a) await base.put("divers", appareil, "appareil");
    } catch {
      this.sansMemoire = true;
    }
    this.pret = true;
  }

  async note(e: SansCommun<Evenement>) {
    const complet = { ...e, id: crypto.randomUUID(), t: Date.now(), d: appareil } as Evenement;
    // Enregistrer d'abord : ce qui est affiché est toujours gardé, même si l'app se ferme juste après.
    try { await base?.add("journal", complet); } catch { this.sansMemoire = true; }
    this.journal = [...this.journal, complet];
  }

  async regle(r: Partial<Reglages>) {
    Object.assign(this.reglages, r);
    try { await base?.put("divers", $state.snapshot(this.reglages), "reglages"); } catch { this.sansMemoire = true; }
  }

  exporte = () => JSON.stringify({ app: "japonais", version: 1, journal: this.journal } satisfies Sauvegarde);

  /** Ajoute ce qui manque, n'efface rien. Renvoie le nombre d'entrées nouvelles. */
  async importe(texte: string): Promise<number> {
    const s = Sauvegarde.parse(JSON.parse(texte)), avant = new Set(this.journal.map((e) => e.id));
    const neuf = s.journal.filter((e) => !avant.has(e.id));
    if (base) {
      const tx = base.transaction("journal", "readwrite");
      await Promise.all([...neuf.map((e) => tx.store.put(e)), tx.done]);
    }
    this.journal = fusionne(this.journal, neuf);
    return neuf.length;
  }
}
type Sauvegarde = { app: "japonais"; version: 1; journal: Evenement[] };

/** Ce qu'une leçon apporte aux révisions : d'abord les mots entendus dans la scène, puis les autres. */
export function basesDe(id: string): string[] {
  const l = lecons.find((x) => x.id === id), p = plans.find((x) => x.id === id);
  if (!l || !p) return [];
  const dits = l.dialogue.flatMap((d) => l.sentences.find((s) => s.id === d.sentence)!.seg.flatMap((g) => g.w ?? []));
  const mots = [...new Set([...dits.filter((w) => p.words.includes(w)), ...p.words])];
  return [...mots.slice(0, 5).map((w) => `mot:${w}`), ...p.grammar.map((g) => `gram:${g}`), ...mots.slice(5).map((w) => `mot:${w}`), ...p.kanji.map((k) => `kanji:${k}`)];
}

export const etat = new Etat();

/** Fenêtres communes à tous les écrans. */
export const ui = $state<{ mot: string | null; kana: boolean; phrase: string | null }>({ mot: null, kana: false, phrase: null });
