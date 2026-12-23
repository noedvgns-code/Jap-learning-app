/** Formes de base. Une forme est une liste de contours, tous tournés dans le même sens. */
export type Pt = [number, number];
export type Forme = Pt[][];

const sens = (c: Pt[]): Pt[] => {
  let a = 0;
  for (let i = 0; i < c.length; i++) {
    const [x1, y1] = c[i]!, [x2, y2] = c[(i + 1) % c.length]!;
    a += x1 * y2 - x2 * y1;
  }
  return a < 0 ? [...c].reverse() : c;
};

export const union = (...f: Forme[]): Forme => f.flat();

export function rond(x: number, y: number, rx: number, ry = rx, angle = 0): Forme {
  const n = 48, c = Math.cos(angle), s = Math.sin(angle);
  return [Array.from({ length: n }, (_, i): Pt => {
    const t = (i / n) * Math.PI * 2, u = Math.cos(t) * rx, v = Math.sin(t) * ry;
    return [x + u * c - v * s, y + u * s + v * c];
  })];
}

/** Ensemble de ronds : nuages, feuillages. */
export const amas = (ronds: [number, number, number, number?][]): Forme => ronds.flatMap(([x, y, r, ry]) => rond(x, y, r, ry));

/** Polygone aux coins adoucis. */
export function poly(pts: Pt[], r = 6): Forme {
  const out: Pt[] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[(i + n - 1) % n]!, q = pts[i]!, s = pts[(i + 1) % n]!;
    const a = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, b = Math.hypot(s[0] - q[0], s[1] - q[1]) || 1;
    const k = Math.min(r, a / 2.1, b / 2.1);
    const d: Pt = [q[0] + ((p[0] - q[0]) / a) * k, q[1] + ((p[1] - q[1]) / a) * k];
    const e: Pt = [q[0] + ((s[0] - q[0]) / b) * k, q[1] + ((s[1] - q[1]) / b) * k];
    for (let j = 0; j <= 5; j++) {
      const t = j / 5, m = 1 - t;
      out.push([m * m * d[0] + 2 * m * t * q[0] + t * t * e[0], m * m * d[1] + 2 * m * t * q[1] + t * t * e[1]]);
    }
  }
  return [sens(out)];
}

export const rect = (x: number, y: number, w: number, h: number, r = 6): Forme =>
  poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);

/** Points d'une courbe souple passant par tous les points donnés. */
export function lisse(pts: Pt[], ferme = false): Pt[] {
  const n = pts.length, out: Pt[] = [];
  const at = (i: number) => (ferme ? pts[(i + n) % n]! : pts[Math.max(0, Math.min(n - 1, i))]!);
  for (let i = 0; i < (ferme ? n : n - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let j = 0; j < 14; j++) {
      const t = j / 14, t2 = t * t, t3 = t2 * t;
      const f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
      out.push([f(0), f(1)]);
    }
  }
  if (!ferme) out.push(pts[n - 1]!);
  return out;
}

export const courbe = (pts: Pt[]): Forme => [sens(lisse(pts, true))];

/** Trait d'épaisseur variable, de e1 à e2. */
export function trait(pts: Pt[], e1: number, e2 = e1): Forme {
  const l = pts.length > 2 ? lisse(pts) : pts;
  const g: Pt[] = [], d: Pt[] = [];
  l.forEach(([x, y], i) => {
    const [a, b] = [l[Math.max(0, i - 1)]!, l[Math.min(l.length - 1, i + 1)]!];
    const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
    const e = (e1 + ((e2 - e1) * i) / (l.length - 1)) / 2;
    g.push([x - (dy / n) * e, y + (dx / n) * e]);
    d.push([x + (dy / n) * e, y - (dx / n) * e]);
  });
  return [sens([...g, ...d.reverse()])];
}
