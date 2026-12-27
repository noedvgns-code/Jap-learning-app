/** Garde les images et les voix d'une leçon sur l'appareil. L'app elle-même est gardée par le service worker. */
import { chargeTout } from "./chargement.svelte.ts";
import { audio, decor, infos, lecons, paquets, paquetsHistoires, paquetsRencontres, paquetsTests, PLANS } from "./contenu.ts";
import { urlSon } from "./son.svelte.ts";

const CACHE = "lecons";
export const horsLigne = $state<Record<string, "oui" | "encours" | "non">>({});

function fichiers(id: string): string[] {
  const p = paquets.get(id)!, l = p.lecon;
  const sons = [...Object.keys(p.audio), ...Object.keys(audio).filter((a) => a.startsWith("kana:"))];
  const images = (["portrait", "paysage"] as const).flatMap((f) => PLANS.map((q) => new URL(decor(l.place, f, q), document.baseURI).href));
  return [...new Set([...images, ...sons.flatMap((s) => urlSon(s) ?? [])])];
}

/** L'app est installée : sans cela, une leçon gardée ne s'ouvrirait pas hors ligne. */
const installee = async () => { if (import.meta.env.PROD) await navigator.serviceWorker?.ready; };

/** Fichier par fichier : un refus passager du serveur ne fait pas perdre toute la leçon. */
async function telecharge(urls: string[]) {
  const c = await caches.open(CACHE), file = [...urls];
  const un = async (u: string) => {
    for (let essai = 1; !(await c.match(u)); essai++) {
      try { return await c.add(u); } catch (e) {
        if (essai === 3 || !navigator.onLine) throw e;
        await new Promise((r) => setTimeout(r, essai * 1500));
      }
    }
  };
  const suite = async () => { for (let u = file.shift(); u; u = file.shift()) await un(u); };
  await Promise.all(Array.from({ length: 6 }, suite));
}

const fichiersTest = (id: string) => Object.keys((paquetsTests.get(id) ?? paquetsHistoires.get(id) ?? paquetsRencontres.get(id)!).audio).flatMap((s) => urlSon(s) ?? []);
/** Les voix d'un test, d'une histoire ou d'une scène : son décor vient d'une leçon et se garde avec elle. */
export async function gardeTest(id: string) {
  if (!("caches" in globalThis)) return;
  await telecharge(fichiersTest(id));
}

export async function garde(id: string) {
  if (!("caches" in globalThis) || horsLigne[id] === "encours") return;
  horsLigne[id] = "encours";
  try {
    await Promise.all([telecharge(fichiers(id)), installee()]);
    horsLigne[id] = "oui";
  } catch {
    horsLigne[id] = "non";
  }
}

/** Retire les fichiers d'anciennes versions, puis dit quelles leçons sont complètes. */
export async function inventaire() {
  if (!("caches" in globalThis)) return;
  await chargeTout();
  const c = await caches.open(CACHE), la = new Set((await c.keys()).map((r) => r.url));
  const utiles = new Set([...lecons.flatMap((l) => fichiers(l.id)), ...[...paquetsTests.keys(), ...paquetsHistoires.keys(), ...paquetsRencontres.keys()].flatMap(fichiersTest),
    // Les voix du vocabulaire ne sont gardées que si l'élève les a déjà entendues.
    ...Object.entries(infos).flatMap(([m, i]) => [`mot:${m}`, `phrase:${i.exemple}`]).flatMap((s) => urlSon(s) ?? [])]);
  await Promise.all([...la].filter((u) => !utiles.has(u)).map((u) => c.delete(u)));
  await installee();
  for (const l of lecons) if (horsLigne[l.id] !== "encours") horsLigne[l.id] = fichiers(l.id).every((u) => la.has(u)) ? "oui" : "non";
}
