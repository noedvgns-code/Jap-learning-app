/** Garde les images et les voix d'une leçon sur l'appareil. L'app elle-même est gardée par le service worker. */
import { chargeTout } from "./chargement.svelte.ts";
import { audio, decor, lecons, paquets, PLANS } from "./contenu.ts";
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

export async function garde(id: string) {
  if (!("caches" in globalThis) || horsLigne[id] === "encours") return;
  horsLigne[id] = "encours";
  try {
    const c = await caches.open(CACHE), urls = fichiers(id);
    const manque = (await Promise.all(urls.map(async (u) => ((await c.match(u)) ? null : u)))).filter((u) => u !== null);
    await Promise.all([c.addAll(manque), installee()]);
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
  const utiles = new Set(lecons.flatMap((l) => fichiers(l.id)));
  await Promise.all([...la].filter((u) => !utiles.has(u)).map((u) => c.delete(u)));
  await installee();
  for (const l of lecons) if (horsLigne[l.id] !== "encours") horsLigne[l.id] = fichiers(l.id).every((u) => la.has(u)) ? "oui" : "non";
}
