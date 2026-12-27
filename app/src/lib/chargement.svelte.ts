/** Demande les paquets des leçons, une seule fois chacun. */
import { urls } from "virtual:contenu";
import { ajoute, paquets, type Paquet, type PaquetHistoire, type PaquetRencontre, type PaquetTest, type Vocabulaire } from "./contenu.ts";

const la = $state<Record<string, boolean>>({});
export const panne = $state<{ oui: boolean }>({ oui: false });
const enCours = new Map<string, Promise<void>>();

export function charge(id: string): Promise<void> {
  const deja = enCours.get(id);
  if (deja) return deja;
  const p = (async () => {
    const r = await fetch(urls[id]!);
    if (!r.ok) throw new Error(`leçon ${id} : ${r.status}`);
    ajoute((await r.json()) as Paquet | PaquetTest | PaquetHistoire | PaquetRencontre | Vocabulaire);
    la[id] = true;
  })();
  enCours.set(id, p);
  p.then(() => (panne.oui = false), () => { enCours.delete(id); panne.oui = true; });
  return p;
}
export const chargeTout = () => Promise.all(Object.keys(urls).map(charge)).then(() => {});

/** Vrai quand ce qu'il faut est arrivé : une leçon, ou toutes si `id` est absent. */
export const pret = (id?: string) => (id ? !!la[id] : Object.keys(urls).every((u) => la[u]));
export const paquet = (id: string) => (la[id] ? paquets.get(id) : undefined);
