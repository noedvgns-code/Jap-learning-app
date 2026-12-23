/** Garde les images et les voix d'une leçon sur l'appareil. L'app elle-même est gardée par le service worker. */
import { audio, decor, lecons, lieux, plans, PLANS } from "./contenu.ts";
import { urlSon } from "./son.svelte.ts";

const CACHE = "lecons";
export const horsLigne = $state<Record<string, "oui" | "encours" | "non">>({});

function fichiers(id: string): string[] {
  const l = lecons.find((x) => x.id === id)!, p = plans.find((x) => x.id === id)!;
  const sons = [...l.sentences.map((s) => `phrase:${s.id}`), ...p.words.map((w) => `mot:${w}`), ...(lieux[l.place]?.objects ?? []).map((o) => `mot:${o.w}`), ...Object.keys(audio).filter((a) => a.startsWith("kana:"))];
  const images = (["portrait", "paysage"] as const).flatMap((f) => PLANS.map((q) => new URL(decor(l.place, f, q), document.baseURI).href));
  return [...new Set([...images, ...sons.flatMap((s) => urlSon(s) ?? [])])];
}

export async function garde(id: string) {
  if (!("caches" in globalThis) || horsLigne[id] === "encours") return;
  horsLigne[id] = "encours";
  try {
    const c = await caches.open(CACHE), urls = fichiers(id);
    const manque = (await Promise.all(urls.map(async (u) => ((await c.match(u)) ? null : u)))).filter((u) => u !== null);
    await c.addAll(manque);
    horsLigne[id] = "oui";
  } catch {
    horsLigne[id] = "non";
  }
}

/** Retire les fichiers d'anciennes versions, puis dit quelles leçons sont complètes. */
export async function inventaire() {
  if (!("caches" in globalThis)) return;
  const c = await caches.open(CACHE), la = new Set((await c.keys()).map((r) => r.url));
  const utiles = new Set(lecons.flatMap((l) => fichiers(l.id)));
  await Promise.all([...la].filter((u) => !utiles.has(u)).map((u) => c.delete(u)));
  for (const l of lecons) if (horsLigne[l.id] !== "encours") horsLigne[l.id] = fichiers(l.id).every((u) => la.has(u)) ? "oui" : "non";
}
