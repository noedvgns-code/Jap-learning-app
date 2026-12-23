/** Le dictionnaire vit dans un fil à part : l'écran reste fluide pendant la lecture et la recherche. */
import { cherche, demandes, type Entree } from "./dico.ts";

export interface Fichier { nom: "courants" | "reste"; url: string }
export type Demande = { charge: Fichier } | { n: number; tape: string };
export type Reponse = { pret: Fichier["nom"] } | { rate: Fichier["nom"] } | { n: number; entrees: Entree[] };

const CACHE = "dico", textes: { courants?: string; reste?: string } = {};
const repond = (r: Reponse) => postMessage(r);

/** D'abord la copie gardée. Sans réseau, une version plus ancienne vaut mieux que rien. */
async function lit(url: string): Promise<Response> {
  const c = "caches" in self ? await caches.open(CACHE) : null;
  const garde = await c?.match(url);
  if (garde) return garde;
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error(String(r.status));
    await c?.delete(url, { ignoreSearch: true });
    await c?.put(url, r.clone()).catch(() => {}); // plus de place : la recherche marche quand même
    return r;
  } catch (e) {
    const ancien = await c?.match(url, { ignoreSearch: true });
    if (ancien) return ancien;
    throw e;
  }
}

onmessage = async ({ data }: MessageEvent<Demande>) => {
  if ("tape" in data) {
    const qs = demandes(data.tape);
    return repond({ n: data.n, entrees: qs.length ? cherche([textes.courants, textes.reste].filter((t) => t !== undefined), qs) : [] });
  }
  const { nom, url } = data.charge;
  try {
    textes[nom] = await new Response((await lit(url)).body!.pipeThrough(new DecompressionStream("gzip"))).text();
    repond({ pret: nom });
  } catch { repond({ rate: nom }); }
};
