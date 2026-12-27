/** Lecture des voix. Le fichier est chargé en entier : Safari lit mal un son partiel gardé hors ligne. */
import { audio } from "./contenu.ts";

export const son = $state<{ en: string | null; muet: boolean }>({ en: null, muet: false });
export const urlSon = (id: string) => (audio[id] ? new URL(`audio/${audio[id]}`, document.baseURI).href : null);

const lecteur = new Audio();
const prets = new Map<string, string>();
/** Ce qui reste à dire dans une lecture suivie. */
let reste: string[] = [];
lecteur.addEventListener("ended", () => { son.en = null; const id = reste.shift(); if (id) lance(id); });

/** iPhone et iPad n'autorisent le son qu'après un geste : le premier toucher débloque le lecteur. */
const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=";
document.addEventListener("click", () => { if (!lecteur.src) { lecteur.src = SILENCE; lecteur.play().catch(() => {}); } }, { capture: true, once: true });

async function charge(id: string): Promise<string> {
  const deja = prets.get(id), url = urlSon(id);
  if (deja) return deja;
  if (!url) throw new Error(`pas de son : ${id}`);
  const r = await fetch(url);
  if (!r.ok) throw new Error(`son ${r.status}`);
  const blob = URL.createObjectURL(await r.blob());
  prets.set(id, blob);
  return blob;
}

export const prepare = (ids: string[]) => Promise.allSettled(ids.map(charge));

export function joue(id: string, lent = false) {
  if (son.en === id && !lent) return arrete();
  reste = [];
  return lance(id, lent);
}
/** Dit les phrases l'une après l'autre. */
export function enchaine(ids: readonly string[]) {
  const [premier, ...suite] = ids;
  reste = suite;
  if (premier) return lance(premier);
}
async function lance(id: string, lent = false) {
  son.en = id;
  son.muet = false;
  try {
    const src = prets.get(id) ?? (await charge(id));
    if (son.en !== id) return;
    lecteur.src = src;
    lecteur.preservesPitch = true;
    lecteur.defaultPlaybackRate = lecteur.playbackRate = lent ? 0.7 : 1;
    await lecteur.play();
  } catch (e) {
    if (son.en !== id) return;
    son.en = null;
    // Lecture automatique refusée avant tout geste : le bouton reste là, rien n'est cassé.
    if ((e as Error).name !== "NotAllowedError" && (e as Error).name !== "AbortError") son.muet = true;
  }
}
export function arrete() { reste = []; lecteur.pause(); son.en = null; }
