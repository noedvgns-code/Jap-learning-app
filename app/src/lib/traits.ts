/** Lecture des tracés KanjiVG et comparaison avec un trait dessiné. Tout est dans le repère 109 × 109 du modèle. */
export type Pt = readonly [number, number];
export const COTE = 109;

/** Points d'un tracé KanjiVG (commandes M, C, S, en absolu ou relatif). */
export function points(d: string, pas = 12): Pt[] {
  const mots = d.match(/[a-zA-Z]|-?(?:\d+\.\d+|\.\d+|\d+)/g) ?? [];
  const out: Pt[] = [];
  let i = 0, cmd = "", x = 0, y = 0, cx = 0, cy = 0;
  const n = () => Number(mots[i++]);
  while (i < mots.length) {
    if (/[a-zA-Z]/.test(mots[i]!)) cmd = mots[i++]!;
    const rel = cmd === cmd.toLowerCase(), ox = rel ? x : 0, oy = rel ? y : 0;
    switch (cmd.toLowerCase()) {
      case "m":
        x = ox + n(); y = oy + n(); [cx, cy] = [x, y];
        out.push([x, y]);
        break;
      case "c":
      case "s": {
        const [x1, y1] = cmd.toLowerCase() === "c" ? [ox + n(), oy + n()] : [2 * x - cx, 2 * y - cy];
        const x2 = ox + n(), y2 = oy + n(), x3 = ox + n(), y3 = oy + n();
        for (let k = 1; k <= pas; k++) {
          const t = k / pas, u = 1 - t;
          out.push([
            u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
            u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3,
          ]);
        }
        [cx, cy, x, y] = [x2, y2, x3, y3];
        break;
      }
      default:
        throw new Error(`commande de tracé inconnue : ${cmd}`);
    }
  }
  return out;
}

const dist = (a: Pt, b: Pt) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const longueur = (p: readonly Pt[]) => p.reduce((s, q, i) => (i ? s + dist(p[i - 1]!, q) : 0), 0);

/** n points à distance égale le long du trait. */
export function reparti(p: readonly Pt[], n = 24): Pt[] {
  const total = longueur(p);
  if (total === 0) return Array.from({ length: n }, () => p[0]!);
  const out: Pt[] = [p[0]!];
  let fait = 0;
  for (let i = 1; i < p.length; i++) {
    const [a, b] = [p[i - 1]!, p[i]!], d = dist(a, b);
    while (out.length < n && d > 0 && fait + d >= (out.length * total) / (n - 1) - 1e-9) {
      const t = ((out.length * total) / (n - 1) - fait) / d;
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
    fait += d;
  }
  while (out.length < n) out.push(p.at(-1)!);
  return out;
}

/** Efface le tremblement de la main, qui allonge le trait sans changer sa forme. Les bouts ne bougent pas. */
export function lisse(p: readonly Pt[], passes = 3): Pt[] {
  let q = [...p];
  for (let n = 0; n < passes; n++) {
    q = q.map((b, i): Pt => {
      const a = q[i - 1], c = q[i + 1];
      return a && c ? [(a[0] + 2 * b[0] + c[0]) / 4, (a[1] + 2 * b[1] + c[1]) / 4] : b;
    });
  }
  return q;
}

const centre = (p: readonly Pt[]): Pt => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
const ecart = (a: readonly Pt[], b: readonly Pt[]) => a.reduce((s, p, i) => s + dist(p, b[i]!), 0) / a.length;

export type Verdict =
  | { ok: true }
  | { ok: false; faute: "sens" | "ordre" | "place" | "longueur" | "forme"; message: string };

export const rang = (i: number) => (i === 0 ? "1er" : `${i + 1}e`);

function direction(m: readonly Pt[]): string {
  const [a, b] = [m[0]!, m.at(-1)!], dx = b[0] - a[0], dy = b[1] - a[1];
  const h = dx > 0 ? "de gauche à droite" : "de droite à gauche", v = dy > 0 ? "de haut en bas" : "de bas en haut";
  if (Math.abs(dx) > 2.2 * Math.abs(dy)) return h;
  if (Math.abs(dy) > 2.2 * Math.abs(dx)) return v;
  return `${v} et ${h}`;
}

const pasSonTour = (fait: number, i: number) => (fait > i ? `C'est le ${rang(fait)} trait. Le ${rang(i)} vient avant.` : `Ce trait est déjà fait. Trace le ${rang(i)}.`);

/**
 * Compare le trait dessiné au trait attendu. `tolerance` est un écart moyen, dans le repère du modèle :
 * environ 15 au doigt, 11 au stylet.
 */
export function juge(dessin: readonly Pt[], modeles: readonly (readonly Pt[])[], i: number, tolerance = 15): Verdict {
  const propre = lisse(dessin);
  const d = reparti(propre), m = reparti(modeles[i]!);
  const [ld, lm] = [longueur(propre), longueur(modeles[i]!)];
  const taille = ld > lm * 0.45 - 2 && ld < lm * 2 + 12;
  const direct = ecart(d, m), envers = ecart([...d].reverse(), m);
  if (direct <= tolerance && taille && direct <= envers) {
    // Deux petits traits voisins : c'est le plus proche qui compte.
    const j = modeles.findIndex((q, k) => k !== i && ecart(d, reparti(q)) < direct * 0.4);
    return j < 0 ? { ok: true } : { ok: false, faute: "ordre", message: pasSonTour(j, i) };
  }
  const non = (faute: Exclude<Verdict, { ok: true }>["faute"], message: string): Verdict => ({ ok: false, faute, message });
  if (envers < direct && envers <= tolerance && taille) return non("sens", `Le ${rang(i)} trait se trace dans l'autre sens : ${direction(m)}.`);
  const autre = modeles.findIndex((q, j) => {
    if (j === i) return false;
    const r = reparti(q), l = longueur(q);
    return ld > l * 0.6 && ld < l * 1.6 && ecart(d, r) <= tolerance * 0.75;
  });
  if (autre >= 0) return non("ordre", pasSonTour(autre, i));
  const [cd, cm] = [centre(d), centre(m)];
  const pose = d.map(([x, y]): Pt => [x - cd[0] + cm[0], y - cd[1] + cm[1]]);
  if (!taille) return non("longueur", ld < lm ? `Le ${rang(i)} trait est plus long que ça.` : `Le ${rang(i)} trait est plus court que ça.`);
  if (ecart(pose, m) <= tolerance * 0.7) return non("place", `La forme est bonne, mais le ${rang(i)} trait n'est pas à cette place.`);
  return non("forme", `Le ${rang(i)} trait va ${direction(m)}. Regarde bien le modèle.`);
}
