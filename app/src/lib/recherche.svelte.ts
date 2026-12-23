/** Recherche dans le dictionnaire. Le fil n'est créé qu'à la première ouverture de l'écran. */
import { dico } from "./contenu.ts";
import type { Entree } from "./dico.ts";
import type { Demande, Reponse } from "./dico.worker.ts";

type Nom = "courants" | "reste";
type Etat = "absent" | "encours" | "pret" | "rate";
export const recherche = $state<{ courants: Etat; reste: Etat; tape: string; entrees: Entree[]; pour: string }>({ courants: "absent", reste: "absent", tape: "", entrees: [], pour: "" });
let fil: Worker | undefined, n = 0;
const envoie = (d: Demande) => fil!.postMessage(d);

function cherche() { envoie({ n: ++n, tape: recherche.tape }); }
export function tape(t: string) { recherche.tape = t; if (recherche.courants === "pret") cherche(); }

export function charge(nom: Nom) {
  if (recherche[nom] === "encours" || recherche[nom] === "pret") return;
  if (!fil) {
    fil = new Worker(new URL("./dico.worker.ts", import.meta.url), { type: "module" });
    fil.onmessage = ({ data }: MessageEvent<Reponse>) => {
      if ("pret" in data) { recherche[data.pret] = "pret"; if (recherche.courants === "pret") cherche(); }
      else if ("rate" in data) recherche[data.rate] = "rate";
      // Une réponse en retard ne remplace pas la plus récente.
      else if (data.n === n) { recherche.entrees = data.entrees; recherche.pour = recherche.tape; }
    };
  }
  recherche[nom] = "encours";
  envoie({ charge: { nom, url: new URL(`dico/${nom}.bin?v=${dico[nom].v}`, document.baseURI).href } });
}
/** Le reste du dictionnaire est-il déjà gardé sur l'appareil ? Alors il s'ouvre sans rien demander. */
export async function dejaGarde(): Promise<boolean> {
  if (!("caches" in globalThis)) return false;
  return !!(await (await caches.open("dico")).match(new URL("dico/reste.bin", document.baseURI).href, { ignoreSearch: true }));
}
