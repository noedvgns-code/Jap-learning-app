/** État de l'app : journal et réglages, gardés dans le navigateur. Rien ne quitte l'appareil. */
import { openDB, type IDBPDatabase } from "idb";
import { aEcrire, connus, lecons } from "./contenu.ts";
import { fusionne, Sauvegarde, type Evenement } from "./journal.ts";
import { aFaire, carte, rejoue } from "./revisions.ts";
import { State } from "ts-fsrs";
import { entrainement } from "./vocabulaire.ts";

export type Lectures = "toujours" | "inconnus" | "jamais";
export interface Reglages { lectures: Lectures; lumiere: "auto" | "jour" | "nuit"; romaji: boolean; parJour: number; retention: number; /** Une leçon a été ouverte : la présentation de l'accueil a fait son travail. */ commence: boolean }
const DEFAUT: Reglages = { lectures: "toujours", lumiere: "auto", romaji: true, parJour: 10, retention: 0.9, commence: false };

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
      else if ((e.k === "ajoute" || e.k === "acquis") && connus.has(e.mot)) out.add(`mot:${e.mot}`);
      else if (e.k === "signe") out.add(`kana:${e.signe}`);
      else if (e.k === "retire") out.delete(e.cible);
    }
    return out;
  });
  aRevoir = $derived([...this.appris].flatMap((b) => (b.startsWith("kana:") ? [carte(b, "lire"), carte(b, "ecrire")].filter((c) => this.cartes.has(c)) : b.startsWith("kanji:") ? [carte(b, "lire"), ...(aEcrire.includes(b.slice(6)) ? [carte(b, "ecrire")] : [])] : [carte(b, "lire"), carte(b, "dire")])));
  /** Mots en apprentissage hors des leçons, avec leur palier. Une leçon a pu les prendre entre-temps. */
  enCours = $derived(new Map([...entrainement(this.journal)].filter(([m]) => connus.has(m) && !this.appris.has(`mot:${m}`))));
  etapes = $derived(new Set(this.journal.flatMap((e) => (e.k === "etape" ? [`${e.lecon}/${e.etape}`] : []))));
  signalements = $derived.by(() => {
    const ote = new Set(this.journal.flatMap((e) => (e.k === "retire" ? [e.cible] : [])));
    return this.journal.filter((e) => e.k === "signale").filter((e) => !ote.has(e.id));
  });

  connu = (mot: string) => this.cartes.get(`mot:${mot}:lire`)?.state === State.Review;
  /** Tous les mots entrés dans les révisions, du plus ancien au plus récent. */
  mots = $derived([...this.appris].flatMap((b) => (b.startsWith("mot:") ? [b.slice(4)] : [])));
  file = (maintenant: number, mots = false) => aFaire(mots ? this.aRevoir.filter((c) => c.startsWith("mot:")) : this.aRevoir, this.cartes, this.journal, maintenant, this.options);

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

/** Ce qu'une leçon apporte aux révisions, dans l'ordre fixé à la construction. */
export const basesDe = (id: string): string[] => lecons.find((x) => x.id === id)?.bases ?? [];

export const etat = new Etat();

/** Fenêtres communes à tous les écrans. */
export const ui = $state<{ mot: string | null; kana: boolean; phrase: string | null }>({ mot: null, kana: false, phrase: null });
