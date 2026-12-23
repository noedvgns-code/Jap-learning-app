/** Échoppe de nouilles ambulante au bord d'un canal, quand le soleil se couche. Marmite, bols, lanternes, pont et ville qui s'allume. Aucune écriture. */
import { amas, courbe, poly, rect, rond, trait, union, type Forme, type Pt } from "../lib/formes.ts";
import { bande, feuillage } from "../lib/objets.ts";
import type { Couleur } from "../lib/palette.ts";
import { hasard, type Plan } from "../lib/plan.ts";
import { allege, type Scene } from "../lib/scene.ts";

/** Anneau : le contour intérieur tourne à l'envers, il reste donc vide. */
export const anneau = (x: number, y: number, r: number, e: number): Forme => [rond(x, y, r)[0]!, [...rond(x, y, r - e)[0]!].reverse()];

/* Lumières */

/** Lanterne de papier allumée, ronde ou allongée. La même que dans la ruelle. Origine : le crochet. `fil` : longueur de la corde.
 * `fond` : le plan qui reçoit le halo. Sur le ciel, plein, il pèse bien moins que sur un plan transparent. */
export function lampion(p: Plan, x: number, y: number, s: number, longue = false, clair = false, fil = 22, fond = p) {
  fond.en(x, y, s, () => fond.halo(0, fil + (longue ? 74 : 51), longue ? 140 : 124, clair ? "lampe" : "corail", 0.5));
  p.en(x, y, s, () => {
    const [a, b] = longue ? [34, 66] : [47, 43], cy = fil + b + 8, f = longue ? rect(-a, cy - b, 2 * a, 2 * b, 27) : rond(0, cy, a, b);
    p.peins(rect(-2, 0, 4, fil + 6, 1), "ardoiseSombre", { bord: 1.3 });
    p.peins(f, clair ? "creme" : "vermillon"); p.peins(rond(a * 0.62, cy + 6, a * 0.6, b * 1.1), clair ? "ambre" : "vermillonSombre", { dans: f, opacite: 0.65 });
    p.peins(rond(-a * 0.14, cy + b * 0.1, a * 0.55, b * 0.62), clair ? "lampeVive" : "vermillonClair", { dans: f, bord: 6, opacite: 0.95 }); p.peins(rond(-a * 0.14, cy + b * 0.16, a * 0.3, b * 0.36), "lampe", { dans: f, bord: 6, opacite: 0.85 });
    for (let i = -2; i <= 2; i++) { const v = cy + (i * b) / 2.9; p.peins(trait([[-a - 2, v - 3], [0, v + 3], [a + 2, v - 3]], 2.6), clair ? "ambre" : "vermillonSombre", { dans: f, opacite: 0.75, bord: 1.3 }); }
    const c = longue ? 22 : 24;
    p.peins(union(rect(-c, cy - b - 7, 2 * c, 13, 4), rect(-c, cy + b - 6, 2 * c, 13, 4)), "ardoiseSombre", { bord: 2 }); p.peins(trait([[0, cy + b + 6], [0, cy + b + 26]], 5, 8), "ambre", { bord: 1.5 });
  });
}

/** Traînée de lumière : des touches fines, de plus en plus courtes et espacées. */
export function reflet(p: Plan, x: number, y: number, l: number, h: number, c: Couleur, force = 0.5) {
  const r = hasard(Math.round(x * 7 + y)), n = Math.max(5, Math.round(h / 22));
  for (let k = 0; k < n; k++) { const t = k / n; p.peins(rond(x + (r() - 0.5) * l * 0.34, y + h * t, l * (0.62 - t * 0.38) * (0.65 + r() * 0.6), 3.5 + r() * 4), c, { opacite: force * (1.25 - t), bord: 2 }); }
}

/** Vapeur ou fumée, granuleuse et légère. Origine : le bas. */
export function fumee(p: Plan, x: number, y: number, h: number, l: number) {
  const n = 9, q = (t: number): Pt => [x + Math.sin(t * 5.2) * l * 0.42 * (0.4 + t) + l * 0.3 * t, y - h * t];
  p.peins(union(...Array.from({ length: n }, (_, i) => { const t = i / (n - 1), [a, b] = q(t); const g = 0.12 + 0.2 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88)); return rond(a, b, l * g, l * (g + 0.08)); })), "pierreClaire", { opacite: 0.27, bord: 4.5 });
  p.peins(union(...Array.from({ length: n - 1 }, (_, i) => { const t = (i + 0.4) / n, [a, b] = q(t); return rond(a - l * 0.1, b - 6, l * (0.1 + 0.2 * t), l * (0.16 + 0.12 * t)); })), "nuageOmbre", { opacite: 0.42, bord: 4.5 });
  for (const [t0, d] of [[0.12, -0.05], [0.42, 0.12], [0.68, -0.12]] as Pt[]) p.peins(trait([0, 0.09, 0.18, 0.27].map((u, i): Pt => { const [a, b] = q(t0 + u); return [a + d * l + (i % 2 ? 9 : -9), b]; }), 7, 13), "blanc", { opacite: 0.6, bord: 4 });
}

/** Petites ampoules sur un fil. `fond` : comme pour les lanternes. */
export function ampoules(p: Plan, a: Pt, b: Pt, creux: number, n: number, s = 1, fond = p) {
  p.peins(trait([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + creux], b], 4), "ardoiseSombre", { bord: 1.3 });
  for (let i = 1; i <= n; i++) {
    const t = i / (n + 1), x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t + creux * 4 * t * (1 - t);
    fond.halo(x, y + 14 * s, 42 * s, "lampe", 0.6); p.peins(rect(x - 4 * s, y - 2, 8 * s, 9 * s, 2), "ardoiseSombre", { bord: 1.3 }); p.peins(rond(x, y + 15 * s, 9 * s, 11 * s), "lampeVive", { bord: 1.8 });
  }
}

/* Au loin */

function immeuble(p: Plan, x: number, bas: number, l: number, h: number, ton: Couleur, clair: Couleur, graine: number) {
  const f = rect(x, bas - h, l, h + 10, 4);
  p.peins(f, ton); p.peins(rect(x + l * 0.72, bas - h, l * 0.3, h + 10, 2), clair, { dans: f, opacite: 0.55 });
  const r = hasard(graine), n = Math.max(2, Math.round((l - 14) / 25)), pas = (l - 16) / n;
  for (let y = bas - h + 20; y < bas - 44; y += 27) for (let c = 0; c < n; c++) if (r() > 0.42) p.peins(rect(x + 8 + c * pas + pas * 0.2, y, pas * 0.6, 14, 2), r() > 0.45 ? "lampe" : "lampeVive", { bord: 1.4, opacite: 0.9 });
}

/** Pont de pierre à trois arches. Origine : milieu, au ras de l'eau. 900 de large. */
function pont(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    const dos = (a: number) => -118 - 44 * (1 - (a / 470) ** 2), A = [-470, -235, 0, 235, 470];
    const arche = (cx: number, r: number, h: number): Pt[] => Array.from({ length: 21 }, (_, i): Pt => { const t = (i / 20) * Math.PI; return [cx - Math.cos(t) * r, 8 - Math.sin(t) * h]; });
    const f: Forme = [[...A.map((a): Pt => [a, dos(a)]), [470, 8], [377, 8], ...arche(255, 104, 84).reverse(), [131, 8], ...arche(0, 118, 112).reverse(), [-131, 8], ...arche(-255, 104, 84).reverse(), [-377, 8], [-470, 8]]];
    p.peins(f, "pierreSombre");
    for (const [c, r, h] of [[-255, 104, 84], [0, 118, 112], [255, 104, 84]] as [number, number, number][]) {
      const g = arche(c, r + 17, h + 16), d = arche(c, r, h); p.peins([[...g, ...d.reverse()]], "pierre", { bord: 2 });
      for (let i = 2; i < 19; i += 3) p.peins(trait([g[i]!, arche(c, r, h)[i]!], 3), "pierreSombre", { bord: 1.3 });
    }
    p.peins(trait(A.map((a): Pt => [a, dos(a) + 6]), 13), "tuileRouge", { bord: 2 });
    for (let a = -455; a < 470; a += 35) p.peins(rect(a, dos(a) - 34, 7, 38, 2), "pierreSombre", { bord: 1.6 });
    p.peins(trait(A.map((a): Pt => [a, dos(a) - 36]), 9), "pierre", { bord: 2 });
    for (const a of [-340, -115, 115, 340]) { p.peins(rect(a - 3, dos(a) - 112, 7, 80, 2), "ardoiseSombre", { bord: 1.6 }); p.halo(a, dos(a) - 120, 66, "lampe", 0.7); p.peins(rond(a, dos(a) - 120, 14, 15), "lampeVive", { bord: 2 }); p.peins(rect(a - 11, dos(a) - 139, 22, 7, 3), "ardoiseSombre", { bord: 1.6 }); }
  });
}

/** Bateau de promenade à toit long, lanternes sous le toit. Origine : milieu de la ligne d'eau. */
function bateau(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(0, 14, 150, 14), "nuit", { opacite: 0.4 });
    p.peins(rect(-98, -80, 196, 50, 3), "lampe"); p.peins(rect(-88, -72, 176, 34, 6), "lampeVive", { bord: 5 });
    for (let a = -98; a <= 98; a += 28) p.peins(rect(a - 3, -80, 6, 50, 1), "boisSombre", { bord: 1.6 });
    p.peins(poly([[-120, -78], [120, -78], [104, -104], [-104, -104]], 8), "rideau"); p.peins(rect(-114, -84, 228, 7, 2), "azur", { bord: 1.8 });
    const c = courbe([[-156, -46], [-100, -34], [0, -31], [100, -34], [160, -52], [136, 6], [104, 14], [-104, 14], [-134, 4]]);
    p.peins(c, "bois"); p.peins(rect(-170, -8, 340, 30, 0), "boisSombre", { dans: c }); p.peins(trait([[-150, -40], [-90, -29], [0, -26], [90, -29], [152, -45]], 6), "boisClair", { bord: 1.8 });
    for (let i = 0; i < 6; i++) { const a = -90 + i * 36; p.halo(a, -66, 28, "corail", 0.5); p.peins(rond(a, -66, 9, 10), i % 2 ? "creme" : "vermillon", { bord: 1.7 }); }
  });
}

/* L'échoppe */

/** Bol de nouilles, vu un peu d'en haut. Origine : milieu du pied. */
function bol(p: Plan, x: number, y: number, s: number, c: Couleur, ombre: Couleur) {
  p.en(x, y, s, () => {
    const f = courbe([[-50, -50], [50, -50], [44, -24], [24, -6], [-24, -6], [-44, -24]]);
    p.peins(rect(-19, -10, 38, 11, 3), ombre, { bord: 2 }); p.peins(f, c); p.peins(courbe([[10, -56], [58, -56], [50, -14], [12, -2]]), ombre, { dans: f, opacite: 0.6 }); p.peins(trait([[-46, -36], [0, -27], [46, -36]], 5), "creme", { dans: f, bord: 1.6 });
    p.peins(rond(0, -50, 53, 16), "creme"); const b = rond(0, -50, 46, 12); p.peins(b, "ambre", { bord: 2 });
    for (let i = 0; i < 4; i++) p.peins(trait([[-38 + i * 9, -52 + i * 3], [-14 + i * 6, -56 + i * 3], [12 + i * 5, -50 + i * 2]], 3), "lampeVive", { dans: b, bord: 1.2 });
    p.peins(rond(20, -55, 11, 7), "blanc", { bord: 1.7 }); p.peins(rond(20, -55, 5.5, 3.6), "ambre", { bord: 1.3 }); p.peins(rond(-14, -58, 12, 6, 0.2), "tuileRouge", { bord: 1.7 }); p.peins(union(rond(3, -46, 4, 3), rond(-4, -51, 4, 3), rond(34, -47, 4, 3)), "feuille", { bord: 1.3 });
    p.peins(poly([[30, -50], [44, -50], [50, -78], [36, -78]], 2), "feuilleSombre", { bord: 1.8 });
  });
}

/** Grande marmite sur son feu, louche dedans. Origine : milieu du bas. */
function marmite(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.halo(0, -6, 110, "corail", 0.5); p.peins(rect(-66, -20, 132, 21, 4), "ardoiseSombre"); for (let i = 0; i < 6; i++) p.peins(rond(-48 + i * 19, -20, 7, 8), i % 2 ? "ambre" : "azur", { bord: 1.6 });
    p.peins(trait([[30, -112], [58, -168]], 8), "boisClair", { bord: 1.8 });
    const f = rect(-72, -112, 144, 90, 16); p.peins(union(rect(-92, -92, 24, 15, 6), rect(68, -92, 24, 15, 6)), "ardoise", { bord: 2 });
    p.peins(f, "pierre"); p.peins(rect(24, -112, 50, 92, 2), "pierreSombre", { dans: f, opacite: 0.8 }); p.peins(rect(-56, -98, 13, 62, 5), "blanc", { opacite: 0.65, bord: 2.4 }); p.peins(rect(-72, -62, 144, 6, 1), "pierreSombre", { dans: f, opacite: 0.6, bord: 1.8 });
    p.peins(rond(0, -112, 76, 18), "pierreClaire"); p.peins(rond(0, -111, 66, 12), "ambre", { bord: 2 }); p.peins(union(rond(-24, -112, 18, 5), rond(20, -108, 22, 5)), "lampeVive", { bord: 2, opacite: 0.85 });
  });
}

/** Pot de baguettes. Origine : milieu du bas. */
function baguettes(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    for (const [i, [a, b, h]] of ([[-16, -34, 116], [-8, -14, 128], [0, 2, 118], [8, 18, 130], [14, 36, 114]] as [number, number, number][]).entries()) p.peins(trait([[a, -40], [b, -h]], 6.5, 8), i % 2 ? "vermillon" : "boisClair", { bord: 1.6 });
    const f = poly([[-27, -58], [27, -58], [23, 0], [-23, 0]], 5); p.peins(f, "menthe"); p.peins(rect(8, -60, 24, 64, 2), "collineProche", { dans: f, bord: 2 }); p.peins(rect(-30, -40, 60, 7, 1), "blanc", { dans: f, bord: 1.6 });
  });
}

function roue(p: Plan, x: number, y: number, r: number) {
  for (let i = 0; i < 5; i++) { const t = (i * Math.PI) / 5 + 0.2, u = Math.cos(t) * r * 0.86, v = Math.sin(t) * r * 0.86; p.peins(trait([[x - u, y - v], [x + u, y + v]], 8), "bois", { bord: 1.8 }); }
  p.peins(anneau(x, y, r, r * 0.2), "boisSombre"); p.peins(anneau(x, y, r * 0.84, r * 0.07), "boisClair", { bord: 1.7 }); p.peins(rond(x, y, r * 0.2), "boisSombre", { bord: 2 }); p.peins(rond(x, y, r * 0.09), "ambre", { bord: 1.6 });
}

/** Origine : milieu, au sol. 740 de large, 600 de haut. */
function echoppe(p: Plan, x: number, y: number, s: number, fond: Plan) {
  fond.halo(x, y - 300 * s, 470 * s, "ambre", 0.5);
  p.en(x, y, s, () => {
    p.peins(rond(6, 2, 370, 24), "nuit", { opacite: 0.42 });
    // l'intérieur, tout en lumière
    p.peins(rect(-296, -476, 592, 296, 3), "ambre"); p.peins(rect(-270, -420, 540, 230, 24), "lampe", { bord: 7 }); p.peins(rond(0, -350, 190, 100), "lampeVive", { bord: 8, opacite: 0.8 });
    for (let a = -262; a < 290; a += 58) p.peins(rect(a, -470, 4, 280, 1), "bois", { opacite: 0.3, bord: 1.8 });
    p.peins(rect(-70, -318, 350, 11, 2), "bois", { bord: 2 });
    for (const [i, c] of (["rideau", "vermillon", "creme"] as const).entries()) for (let k = 0; k < 4; k++) p.peins(poly([[-52 + i * 62, -320 - k * 11], [2 + i * 62, -320 - k * 11], [6 + i * 62, -336 - k * 11], [-56 + i * 62, -336 - k * 11]], 5), k % 2 ? c : c === "creme" ? "tuileRouge" : "creme", { bord: 1.7 });
    for (const [i, c] of (["feuilleSombre", "boisSombre", "corail", "feuille"] as const).entries()) { const X = 158 + i * 32; p.peins(union(rect(X - 11, -366, 22, 48, 5), rect(X - 5, -386, 10, 26, 2)), c, { bord: 1.8 }); p.peins(rect(X - 11, -350, 22, 17, 1), "creme", { bord: 1.5 }); }
    // meuble et comptoir
    p.peins(rect(-304, -188, 608, 142, 4), "bois"); for (let a = -264; a < 300; a += 44) p.peins(rect(a, -180, 5, 130, 1), "boisSombre", { opacite: 0.65, bord: 1.8 }); p.peins(rect(-304, -188, 608, 22, 1), "boisSombre", { opacite: 0.7, bord: 5 });
    p.peins(rect(-318, -60, 636, 20, 4), "boisSombre"); p.peins(union(rect(-290, -44, 18, 46, 2), rect(272, -44, 18, 46, 2)), "boisSombre");
    for (const a of [-214, 214]) roue(p, a, -72, 74);
    p.peins(rect(-344, -208, 688, 26, 6), "boisClair"); p.peins(rect(-344, -190, 688, 9, 3), "bois", { bord: 2 }); p.peins(rect(-330, -205, 420, 5, 2), "creme", { opacite: 0.7, bord: 1.8 });
    marmite(p, -204, -206, 0.98); bol(p, -30, -204, 0.96, "vermillon", "vermillonSombre"); bol(p, 90, -204, 0.96, "rideau", "nuit"); baguettes(p, 192, -206, 0.94);
    p.en(256, -206, 1, () => { p.peins(poly([[-15, -44], [15, -44], [19, 0], [-19, 0]], 6), "boisSombre", { bord: 2 }); p.peins(union(rect(-12, -56, 24, 14, 4), rect(8, -54, 16, 6, 2)), "vermillon", { bord: 1.7 }); p.peins(rect(-13, -36, 6, 26, 3), "tuileRouge", { bord: 1.6 }); });
    for (const a of [-316, 298]) { p.peins(rect(a, -480, 18, 440, 3), "bois"); p.peins(rect(a + 11, -480, 7, 440, 2), "boisSombre", { bord: 1.8 }); }
    // rideau fendu, orné d'une vague claire
    for (let i = 0; i < 6; i++) {
      const X = -294 + i * 98.4, f = poly([[X + 2, -478], [X + 95, -478], [X + 94 + (i % 2) * 3, -392 - (i % 2) * 5], [X + 2, -396 + (i % 2) * 5]], 4);
      p.peins(f, "vermillon"); p.peins(rect(X + 66, -480, 31, 96, 2), "vermillonSombre", { dans: f, opacite: 0.6, bord: 2.4 });
      p.peins(anneau(X + 49, -396, 36, 8), "creme", { dans: f, bord: 1.8 }); p.peins(rond(X + 49, -396, 16), "creme", { dans: f, bord: 1.8 });
    }
    // toit de toile bleue, tendue sur ses lattes
    const toit = poly([[-384, -470], [384, -470], [318, -592], [-318, -592]], 12);
    p.peins(toit, "rideau"); p.peins(poly([[-390, -466], [-130, -466], [-108, -600], [-330, -600]], 4), "tuile", { dans: toit, opacite: 0.75 }); p.peins(poly([[190, -466], [392, -466], [330, -600], [160, -600]], 4), "nuitBas", { dans: toit, opacite: 0.55 });
    for (let i = -3; i <= 3; i++) p.peins(trait([[i * 92, -590], [i * 111, -474]], 5), "nuit", { dans: toit, opacite: 0.4, bord: 1.8 });
    const vol = poly([[-384, -480], [384, -480], [384, -452], ...Array.from({ length: 24 }, (_, i): Pt => [368 - i * 32, i % 2 ? -454 : -440]), [-384, -452]], 7);
    p.peins(vol, "tuile"); p.peins(rect(-384, -484, 768, 8, 3), "cielClair", { opacite: 0.7, bord: 2 }); p.peins(rect(-330, -604, 660, 20, 8), "boisClair"); p.peins(rect(-330, -592, 660, 8, 3), "bois", { bord: 1.8 });
    p.halo(0, -446, 300, "lampe", 0.16);
    for (const a of [-352, 352]) lampion(p, a, -462, 0.98, true, false, 10);
  });
}

/* Sur le quai */

/** Tabouret à coussin. Origine : milieu, au sol. */
function tabouret(p: Plan, x: number, y: number, s: number, c: Couleur, ombre: Couleur) {
  p.en(x, y, s, () => {
    p.peins(rond(4, 2, 76, 13), "nuit", { opacite: 0.42 });
    p.peins(union(trait([[-26, -112], [-34, -14]], 11), trait([[28, -112], [38, -14]], 11)), "boisSombre"); p.peins(union(trait([[-42, -116], [-58, 0]], 14), trait([[42, -116], [58, 0]], 14)), "bois"); p.peins(rect(-52, -50, 104, 10, 3), "boisClair", { bord: 2 });
    p.peins(rond(0, -112, 60, 20), "boisSombre"); p.peins(union(rond(0, -126, 62, 21), rect(-62, -128, 124, 14, 5)), ombre); p.peins(rond(0, -132, 60, 19), c); p.peins(rond(-14, -137, 32, 7, -0.05), "blanc", { opacite: 0.28, bord: 2.4 });
  });
}

/** Bonbonne de gaz. Origine : milieu, au sol. */
const bonbonne = (p: Plan, x: number, y: number, s: number) => p.en(x, y, s, () => {
  p.peins(rond(6, 0, 52, 10), "nuit", { opacite: 0.42 }); p.peins(union(rect(-22, -168, 44, 26, 7), rect(-34, -12, 68, 14, 3)), "ardoiseClaire");
  const f = rect(-42, -148, 84, 142, 24); p.peins(f, "pierreClaire"); p.peins(rect(12, -150, 34, 150, 2), "pierre", { dans: f }); p.peins(rect(-44, -104, 88, 20, 1), "corail", { dans: f, bord: 2 }); p.peins(rect(-30, -132, 9, 104, 4), "blanc", { opacite: 0.7, bord: 2.4 });
});

/** Cageot de légumes : poireaux, choux, œufs. Origine : milieu du bas. */
function cageot(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(6, 2, 128, 15), "nuit", { opacite: 0.42 });
    for (const [i, a] of [-92, -74, -56, -38].entries()) { p.peins(trait([[a, -60], [a - 8 + i * 4, -148]], 15), "blanc", { bord: 2 }); p.peins(union(trait([[a - 6 + i * 3, -134], [a - 34 + i * 10, -214]], 14, 7), trait([[a - 6 + i * 3, -134], [a + 4 + i * 11, -222]], 14, 7)), i % 2 ? "feuille" : "feuilleSombre", { bord: 2 }); }
    feuillage(p, [[22, -108, 40], [76, -104, 38]], ["feuille", "feuilleClaire", "tilleul"]);
    const f = rect(-116, -92, 232, 92, 5); p.peins(f, "boisSombre"); for (let i = 0; i < 3; i++) p.peins(rect(-120, -92 + i * 32, 240, 24, 4), i % 2 ? "boisClair" : "paille"); p.peins(union(rect(-120, -94, 18, 96, 3), rect(102, -94, 18, 96, 3)), "bois");
  });
}

/** Borne d'amarrage et sa chaîne vers la suivante. */
function borne(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => { p.peins(rond(4, 0, 30, 7), "nuit", { opacite: 0.42 }); p.peins(rect(-17, -74, 34, 76, 9), "ardoise"); p.peins(rect(-11, -66, 9, 56, 4), "ardoiseClaire", { bord: 2 }); p.peins(rond(0, -76, 23, 12), "ardoiseSombre"); p.peins(rect(-17, -50, 34, 9, 1), "citron", { bord: 1.8 }); });
}

/** Rideau de saule : des brins qui pendent. `(x, y)` : d'où ils tombent. */
function brins(p: Plan, x: number, y: number, l: number, h: number, n: number, graine: number) {
  const r = hasard(graine);
  for (let i = 0; i < n; i++) {
    const a = x + (l * (i + 0.5)) / n, H = h * (0.55 + r() * 0.45), d = (r() - 0.4) * 34, c = (["feuilleSombre", "feuille", "feuilleSombre", "feuilleClaire"] as const)[i % 4]!, q = (t: number): Pt => [a + d * t * t, y + H * t];
    p.peins(trait([q(0), q(0.5), q(1)], 5, 2.5), c, { bord: 1.7 });
    p.peins(union(...Array.from({ length: Math.round(H / 24) }, (_, k) => { const t = (k + 1) / Math.round(H / 24), [u, v] = q(t), m = k % 2 ? 1 : -1; return rond(u + m * 9, v, 5.5, 15, -m * 0.55); })), c, { bord: 1.8 });
  }
}

export const scene: Scene = {
  dessine({ ciel, lointain, sujet, avant }, format) {
    const L = format === "paysage", { w, h } = ciel, hz = L ? 500 : 640;
    const [sx, sy, sr] = L ? [1392, 318, 74] : [942, 424, 66];

    // le couchant : mauve en haut, rose, orange, puis or près de l'eau
    ciel.peins(bande(w, -20, hz + 40), "lueur");
    const couche = (t: number, c: Couleur, o: number, b = 16) => ciel.peins(courbe([[-90, hz * t], [w * 0.22, hz * (t - 0.05)], [w * 0.5, hz * (t + 0.03)], [w * 0.78, hz * (t - 0.05)], [w + 90, hz * (t + 0.01)], [w + 90, hz + 160], [-90, hz + 160]]), c, { opacite: o, bord: b });
    ciel.peins(courbe([[-90, -90], [w + 90, -90], [w + 90, hz * 0.1], [w * 0.6, hz * 0.17], [w * 0.3, hz * 0.09], [-90, hz * 0.18]]), "nuitBas", { opacite: 0.6, bord: 16 });
    couche(0.33, "rose", 0.6); couche(0.5, "vermillonClair", 0.9); couche(0.72, "ambre", 0.85);
    ciel.halo(sx, sy, sr * 4.6, "lampe", 0.75); ciel.peins(rond(sx, sy, sr), "lampeVive");
    // nuages en longues écharpes
    for (const [x, y, l, c, o] of (L ? [[330, 96, 230, "rose", 0.7], [1130, 72, 210, "rose", 0.75], [1560, 150, 240, "corail", 0.75], [1210, 226, 170, "corail", 0.8], [1640, 268, 150, "lampe", 0.75], [1330, 352, 130, "corail", 0.8]]
      : [[210, 120, 190, "rose", 0.7], [760, 92, 210, "rose", 0.75], [440, 214, 170, "corail", 0.7], [900, 262, 190, "corail", 0.8], [150, 330, 150, "corail", 0.7], [800, 468, 110, "corail", 0.8]]) as [number, number, number, Couleur, number][])
      ciel.peins(union(rond(x, y, l, 15), rond(x - l * 0.3, y - 13, l * 0.4, 14), rond(x + l * 0.34, y + 12, l * 0.52, 11)), c, { opacite: o, bord: 5 });
    for (const [x, y] of (L ? [[70, 52], [560, 40], [900, 50], [1420, 36], [760, 120]] : [[90, 50], [420, 60], [560, 130], [1000, 44], [320, 30]]) as Pt[]) ciel.peins(rond(x, y, 4), "lampeVive", { bord: 1.4, opacite: 0.9 });

    // la ville qui s'allume
    const loin: [number, number, number, Couleur, Couleur][] = L
      ? [[-20, 120, 330, "nuitBas", "tour"], [96, 96, 250, "tourLoin", "nuitBas"], [186, 110, 380, "nuitBas", "tour"], [930, 96, 250, "tourLoin", "nuitBas"], [1020, 82, 330, "nuitBas", "tour"], [1112, 120, 210, "tourLoin", "nuitBas"], [1240, 74, 150, "nuitBas", "tour"], [1500, 92, 170, "tourLoin", "nuitBas"], [1586, 104, 290, "nuitBas", "tour"], [1696, 130, 220, "tourLoin", "nuitBas"]]
      : [[-20, 110, 330, "nuitBas", "tour"], [84, 80, 240, "tourLoin", "nuitBas"], [664, 84, 300, "nuitBas", "tour"], [742, 74, 200, "tourLoin", "nuitBas"], [1022, 100, 270, "nuitBas", "tour"]];
    loin.forEach(([x, l, H, a, b], i) => immeuble(lointain, x, hz + 6, l, H, a, b, 21 + i));
    for (let x = L ? 900 : 640, i = 0; x < w + 60; x += 62, i++) lointain.peins(amas([[x, hz - 16, 38], [x + 34, hz - 8, 30]]), i % 2 ? "feuilleSombre" : "collineProche", { opacite: 0.95 });

    // le canal
    lointain.peins(rect(L ? 860 : 560, hz, w, h, 0), "lueur");
    lointain.peins(rect(L ? 860 : 560, hz, w, L ? 90 : 110, 0), "corail", { opacite: 0.6, bord: 9 }); lointain.peins(rect(L ? 860 : 560, hz + (L ? 210 : 260), w, h, 0), "nuitBas", { opacite: 0.6, bord: 16 });
    pont(lointain, L ? 1420 : 900, hz + 14, L ? 0.94 : 0.6);
    const [ox, on] = L ? [1420, 800] : [900, 500];
    for (let i = 0; i < 9; i++) lointain.peins(rond(ox + ((i * 37) % 90) - 45, hz + 24 + i * 6, on * (0.52 - i * 0.03), 4), "nuitBas", { opacite: 0.5 - i * 0.04, bord: 2.4 });
    for (const [x, y, l, H, c, o] of (L ? [[sx, 536, 120, 330, "lampe", 0.95], [1130, 560, 60, 130, "ambre", 0.7], [1640, 560, 80, 190, "ambre", 0.8], [1740, 640, 90, 210, "corail", 0.8], [1520, 760, 100, 190, "rose", 0.65]]
      : [[sx, 680, 84, 420, "lampe", 0.95], [1020, 690, 60, 200, "ambre", 0.8], [1040, 900, 70, 260, "corail", 0.75], [830, 690, 40, 80, "corail", 0.8]]) as [number, number, number, number, Couleur, number][]) reflet(lointain, x, y, l, H, c, o);
    bateau(sujet, L ? 1560 : 925, L ? 702 : 812, L ? 0.98 : 0.68);

    // le quai : dalles qui filent vers le pont, bordure claire, lumière de l'échoppe
    const [vx, vy] = L ? [1010, hz - 6] : [742, hz - 4], bordQ: Pt = L ? [1900, 1130] : [1190, 1530];
    const Q = (t: number, d = 0): Pt => [vx + (bordQ[0] - vx) * t + d * t, vy + (bordQ[1] - vy) * t];
    const quai = poly([[-30, hz], [vx - 20, hz], Q(0.04), Q(1), Q(2.2), [-30, h + 500]], 2);
    sujet.peins(quai, "pierreSombre");
    sujet.peins(quai, "lueur", { opacite: 0.3 });
    for (let i = 0, t = 0.09; t < 2.4; t *= 1.28, i++) {
      const y = vy + (bordQ[1] - vy) * t; if (y > h + 30) break;
      sujet.peins(rect(-30, y, vx + (bordQ[0] - vx) * t + 30, 3 + t * 5, 1), "trottoir", { dans: quai, opacite: 0.65, bord: 2 });
      const y2 = vy + (bordQ[1] - vy) * t * 1.28;
      for (let c = -9; c < 2; c++) { const d = (c + (i % 2) * 0.5) * (L ? 520 : 330) - (L ? 120 : 60); sujet.peins(trait([Q(t, d), [Q(t * 1.28, d)[0], y2]], 2 + t * 4, 3 + t * 5), "trottoir", { dans: quai, opacite: 0.6, bord: 2 }); }
    }
    sujet.peins(poly([Q(0.04, L ? -90 : -60), Q(0.04), Q(2.2), Q(2.2, L ? -90 : -60)], 1), "pierreClaire", { opacite: 0.9 }); sujet.peins(poly([Q(0.04), Q(0.04, 22), Q(2.2, 22), Q(2.2)], 1), "tour", { bord: 2 });
    const [ex, ey, es] = L ? [590, 930, 1.12] : [402, 1036, 0.99];
    sujet.halo(ex, ey + 20, 560 * es, "ambre", 0.5);
    for (const t of L ? [0.17, 0.3, 0.52] : [0.13, 0.25, 0.46]) { const [a, b] = Q(t, L ? -64 : -46); borne(sujet, a, b, 0.42 + t * 1.3); }

    // poteau et guirlande d'ampoules
    const [mx, my, mh] = L ? [1216, 742, 500] : [856, 868, 560];
    sujet.peins(rond(mx + 4, my, 34, 7), "nuit", { opacite: 0.42 }); sujet.peins(rect(mx - 7, my - mh, 14, mh, 3), "boisSombre"); sujet.peins(rect(mx - 7, my - mh, 5, mh, 2), "bois", { bord: 1.6 });
    echoppe(sujet, ex, ey, es, ciel);
    fumee(sujet, ex - 196 * es, ey - 322 * es, L ? 400 : 350, 116);
    // haie au bord du quai
    for (let x = -20, i = 0; x < (L ? 200 : 90); x += 70, i++) lointain.peins(amas([[x, hz - 14, 40], [x + 36, hz - 6, 32]]), i % 2 ? "feuilleSombre" : "collineProche");
    if (L) { ampoules(sujet, [ex + 330 * es, ey - 590 * es], [mx, my - mh + 10], 46, 6, 1.15, ciel); ampoules(sujet, [mx, my - mh + 10], [1830, 90], 84, 10, 1.15, ciel); ampoules(sujet, [ex - 330 * es, ey - 590 * es], [-20, 150], 40, 4, 1.15, ciel); }
    else { ampoules(sujet, [ex - 300 * es, ey - 596 * es], [mx, my - mh + 10], 96, 9, 1.2, ciel); ampoules(sujet, [mx, my - mh + 10], [1100, 210], 34, 3, 1.2, ciel); }

    if (L) {
      bonbonne(sujet, 1076, 922, 1.0);
      tabouret(avant, 440, 1010, 1.02, "corail", "vermillon"); tabouret(avant, 640, 1016, 1.02, "citron", "ambre"); tabouret(avant, 838, 1010, 1.02, "corail", "vermillon");
      cageot(avant, 1186, 1066, 1.05); brins(avant, -40, -30, 230, 560, 11, 4);
      borne(avant, 1512, 1010, 1.35);
    } else {
      bonbonne(sujet, 806, 1050, 0.86);
      tabouret(avant, 236, 1130, 1.0, "corail", "vermillon"); tabouret(avant, 420, 1140, 1.0, "citron", "ambre"); tabouret(avant, 604, 1130, 1.0, "corail", "vermillon");
      cageot(avant, 214, 1560, 1.35); borne(avant, 940, 1400, 1.5); brins(avant, -40, -30, 190, 470, 9, 4);
    }
    // seau de bois, feuilles de saule tombées
    avant.en(L ? 176 : 884, L ? 1110 : 1650, L ? 1.0 : 1.2, () => {
      avant.peins(rond(6, 0, 78, 13), "nuit", { opacite: 0.42 }); avant.peins(trait([[-56, -96], [-34, -156], [34, -156], [56, -96]], 8), "boisSombre", { bord: 2 });
      const f = poly([[-62, -100], [62, -100], [50, 0], [-50, 0]], 6); avant.peins(f, "boisClair"); avant.peins(poly([[20, -104], [70, -104], [56, 6], [16, 6]], 2), "bois", { dans: f, opacite: 0.7 }); for (const a of [-36, -12, 12, 36]) avant.peins(rect(a, -96, 3, 98, 1), "bois", { dans: f, bord: 1.5 });
      for (const b of [-78, -26]) avant.peins(rect(-70, b, 140, 9, 1), "ambre", { dans: f, bord: 1.8 }); avant.peins(rond(0, -100, 63, 14), "boisSombre"); avant.peins(rond(0, -98, 54, 10), "azur", { bord: 2 }); avant.peins(rond(-14, -100, 24, 4), "cielClair", { bord: 1.8 });
    });
    for (const [a, b, d] of (L ? [[96, 1010, 0.4], [170, 930, -0.5], [360, 1130, 0.2], [740, 1120, -0.3], [980, 1070, 0.6], [1340, 1130, 0.1]] : [[120, 1240, 0.4], [420, 1330, -0.5], [560, 1500, 0.2], [700, 1330, -0.3], [600, 1720, 0.6], [300, 1760, 0.1], [90, 1690, -0.4]]) as [number, number, number][]) avant.peins(rond(a, b, 17, 6, d), a % 4 ? "feuille" : "feuilleClaire", { bord: 1.9 });
    allege([ciel, lointain, sujet, avant]);
  },
};
