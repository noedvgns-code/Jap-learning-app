import { Plan } from "./plan.ts";

export const FORMATS = { portrait: { w: 1080, h: 1920 }, paysage: { w: 1800, h: 1200 } } as const;
export type Format = keyof typeof FORMATS;

/** Les quatre plans, du fond vers l'avant. */
export const PLANS = ["ciel", "lointain", "sujet", "avant"] as const;
export type Plans = Record<(typeof PLANS)[number], Plan>;

export interface Scene {
  dessine: (p: Plans, f: Format) => void;
}

export function nouveauxPlans(f: Format): Plans {
  const { w, h } = FORMATS[f];
  return Object.fromEntries(PLANS.map((n, i) => [n, new Plan(w, h, i + 1)])) as Plans;
}

/** Efface, par blocs, ce qu'un plan supérieur opaque recouvre : l'image ne change pas, les fichiers maigrissent. */
export function allege(plans: Plan[]) {
  const { w, h } = plans[0]!, B = 16, nx = Math.ceil(w / B), ny = Math.ceil(h / B);
  let couvert = new Uint8Array(nx * ny);
  for (const p of [...plans].reverse()) {
    const g = p.toile.getContext("2d"), d = g.getImageData(0, 0, w, h).data, plein = Uint8Array.from(couvert);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      let ok = 1;
      for (let y = j * B; ok && y < Math.min(h, j * B + B); y++) for (let x = i * B; x < Math.min(w, i * B + B); x++) if (d[(y * w + x) * 4 + 3]! < 255) { ok = 0; break; }
      if (couvert[j * nx + i]) g.clearRect(i * B, j * B, B, B); else plein[j * nx + i] = ok;
    }
    couvert = plein;
  }
}
