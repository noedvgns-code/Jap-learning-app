/** Grande salle d'un bain public de quartier, le soir, avant l'ouverture. Bassin fumant, peinture murale sur carreaux, robinets et miroirs. Lieu vide, aucune écriture. */
import { amas, courbe, poly, rect, rond, trait, union, type Forme, type Pt } from "../lib/formes.ts";
import { feuillage, nuage } from "../lib/objets.ts";
import type { Couleur } from "../lib/palette.ts";
import type { Plan } from "../lib/plan.ts";
import { allege, type Scene } from "../lib/scene.ts";

const VERTS: [Couleur, Couleur, Couleur] = ["feuilleSombre", "feuille", "feuilleClaire"];
const ombre = (p: Plan, x: number, y: number, a: number, b = 10) => p.peins(rond(x, y, a, b), "tuile", { opacite: 0.42 });

/* Objets de bain. Origine : milieu de la base. */

/** Bassine de plastique jaune, vide ou pleine d'eau. */
function bassine(p: Plan, x: number, y: number, s: number, eau = false) {
  p.en(x, y, s, () => {
    ombre(p, 8, 0, 82, 12);
    const f = courbe([[-88, -72], [-80, -36], [-62, -6], [-30, 3], [30, 3], [62, -6], [80, -36], [88, -72], [0, -84]]);
    p.peins(f, "citron"); p.peins(poly([[26, -90], [100, -90], [100, 14], [6, 14], [44, -30]], 10), "ambre", { dans: f, opacite: 0.75 }); p.peins(trait([[-66, -52], [-58, -28], [-44, -12]], 10, 5), "blanc", { dans: f, opacite: 0.7, bord: 2 });
    p.peins(rond(0, -74, 92, 23), "lampe"); p.peins(rond(0, -72, 78, 16), eau ? "azur" : "ambre", { bord: 2 });
    if (eau) { p.peins(rond(-8, -75, 58, 9), "cielClair", { bord: 2 }); p.peins(trait([[-34, -76], [-14, -80], [8, -76]], 4, 2), "blanc", { bord: 1.5 }); }
    else p.peins(rond(10, -66, 56, 9), "citron", { bord: 2.4, opacite: 0.85 });
  });
}

/** Pile de bassines retournées, rangées contre le mur. */
function pile(p: Plan, x: number, y: number, s: number, n: number) {
  p.en(x, y, s, () => {
    ombre(p, 6, 0, 74, 9);
    for (let i = 0; i < n; i++) {
      const v = -i * 21, f = poly([[-66, v], [66, v], [50, v - 46], [-50, v - 46]], 12);
      p.peins(f, "citron"); p.peins(poly([[18, v + 4], [74, v + 4], [60, v - 50], [30, v - 50]], 4), "ambre", { dans: f, opacite: 0.75 }); p.peins(rect(-70, v - 11, 140, 13, 6), "lampe", { bord: 2 }); p.peins(rect(-64, v - 1, 128, 4, 1), "ambre", { bord: 1.6 });
    }
    p.peins(rond(0, -(n - 1) * 21 - 44, 46, 8), "lampe", { bord: 2 });
  });
}

/** Seau de bois cerclé, son anse, l'eau dedans. */
function seau(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    ombre(p, 8, 0, 78, 12);
    const f = poly([[-76, -104], [76, -104], [64, 2], [-64, 2]], 10);
    p.peins(f, "boisClair"); p.peins(poly([[26, -110], [84, -110], [72, 8], [18, 8]], 4), "bois", { dans: f, opacite: 0.6 });
    for (const a of [-52, -26, 0, 26, 52]) p.peins(trait([[a * 1.1, -106], [a * 0.94, 2]], 4), "bois", { dans: f, opacite: 0.7, bord: 1.8 });
    for (const v of [-84, -28]) p.peins(rect(-90, v, 180, 12, 1), "ambre", { dans: f, bord: 2 });
    p.peins(rond(0, -104, 78, 18), "paille"); p.peins(rond(0, -102, 66, 12), "azur", { bord: 2 }); p.peins(rond(-10, -104, 44, 6), "cielClair", { bord: 2 });
    p.peins(trait([[-72, -102], [-66, -168], [0, -196], [66, -168], [72, -102]], 13), "bois", { bord: 2.2 }); p.peins(trait([[-60, -164], [0, -192], [50, -176]], 5, 3), "paille", { bord: 1.8 });
  });
}

/** Petit tabouret de bois, bas et large. */
function tabouret(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    ombre(p, 8, 0, 92, 13);
    p.peins(rect(-52, -66, 104, 44, 3), "boisSombre", { opacite: 0.9 });
    for (const m of [-1, 1]) { const j = poly([[m * 58 - 17, -76], [m * 58 + 17, -76], [m * 68 + 17, 2], [m * 68 - 17, 2]], 5); p.peins(j, m < 0 ? "boisClair" : "bois"); }
    p.peins(rect(-60, -34, 120, 13, 3), "bois", { bord: 2 });
    p.peins(poly([[-94, -74], [94, -74], [74, -116], [-74, -116]], 10), "paille"); for (const [a, b, c] of [[-60, 30, -104], [-30, 66, -90]] as [number, number, number][]) p.peins(trait([[a, c], [(a + b) / 2, c - 3], [b, c]], 4, 2), "boisClair", { bord: 1.8 });
    p.peins(rect(-95, -82, 190, 20, 6), "boisClair"); p.peins(rect(-95, -83, 190, 7, 3), "lampeVive", { bord: 2, opacite: 0.75 });
  });
}

/** Serviettes pliées, l'une sur l'autre. */
function serviettes(p: Plan, x: number, y: number, s: number, haut: Couleur = "corail", bas: Couleur = "azur") {
  p.en(x, y, s, () => {
    ombre(p, 6, 0, 92, 9);
    for (const [v, l, c, c2] of [[0, 88, "blanc", bas], [-34, 82, "blanc", haut]] as [number, number, Couleur, Couleur][]) {
      const f = rect(-l, v - 36, 2 * l, 36, 15); p.peins(f, c); p.peins(union(rect(-l * 0.62, v - 40, 20, 44, 1), rect(-l * 0.62 + 30, v - 40, 9, 44, 1)), c2, { dans: f, bord: 2 });
      p.peins(rect(-l + 14, v - 20, 2 * l, 5, 2), "nuageOmbre", { dans: f, bord: 1.8 }); p.peins(rect(-l, v - 8, 2 * l, 10, 1), "nuageOmbre", { dans: f });
    }
    const t = poly([[-78, -64], [78, -64], [64, -86], [-62, -86]], 9); p.peins(t, "blanc"); p.peins(union(poly([[-52, -62], [-32, -62], [-26, -88], [-44, -88]], 1), poly([[-22, -62], [-13, -62], [-9, -88], [-17, -88]], 1)), haut, { dans: t, bord: 2 });
  });
}

/** Savon et sa mousse, sur une petite coupelle. */
function savon(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    ombre(p, 6, 0, 80, 11); p.peins(courbe([[-84, -22], [-60, 0], [60, 0], [84, -22], [0, -34]]), "menthe"); p.peins(rond(0, -24, 84, 17), "cielClair", { bord: 2 }); p.peins(rond(0, -23, 70, 11), "collineProche", { bord: 2 });
    const f = rect(-56, -66, 112, 46, 21); p.peins(f, "rose"); p.peins(rect(-70, -36, 140, 20, 4), "corail", { dans: f, opacite: 0.55 }); p.peins(rond(0, -58, 44, 9), "blanc", { opacite: 0.55, bord: 2.4 });
    p.peins(amas([[44, -30, 14], [60, -24, 11], [30, -24, 10], [-52, -24, 10]]), "blanc", { bord: 2 });
    for (const [a, b, r] of [[66, -74, 12], [88, -98, 8], [48, -98, 7]] as [number, number, number][]) { p.peins(rond(a, b, r), "azur", { bord: 1.8 }); p.peins(rond(a - r * 0.3, b - r * 0.3, r * 0.4), "blanc", { bord: 1.2 }); }
  });
}

/** Horloge ronde. Origine : centre. */
function horloge(p: Plan, x: number, y: number, r: number) {
  p.peins(rond(x + 5, y + 7, r * 1.02), "sableOmbre", { opacite: 0.8 }); p.peins(rond(x, y, r), "bois"); p.peins(rond(x, y, r * 0.82), "blanc", { bord: 2 });
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; p.peins(rond(x + Math.cos(a) * r * 0.65, y + Math.sin(a) * r * 0.65, i % 3 ? r * 0.045 : r * 0.08), i % 3 ? "pierre" : "ardoise", { bord: 1.2 }); }
  p.peins(union(trait([[x, y], [x - r * 0.18, y + r * 0.36]], r * 0.12), trait([[x, y], [x + r * 0.02, y - r * 0.56]], r * 0.08)), "ardoiseSombre", { bord: 1.4 }); p.peins(rond(x, y, r * 0.1), "vermillon", { bord: 1.4 });
}

/* La peinture murale : une côte imaginaire, des montagnes rondes et vertes, sans neige. */

function pin(p: Plan, x: number, y: number, s: number, miroir = false) {
  p.en(x, y, s, () => {
    p.peins(union(trait([[0, 6], [10, -50], [-8, -100], [18, -152]], 17, 9), trait([[0, -78], [46, -100], [66, -102]], 8, 5), trait([[-4, -104], [-38, -124]], 7, 4)), "boisSombre", { bord: 2 });
    for (const t of [[[-62, -128, 22], [-34, -138, 26], [-8, -128, 20]], [[42, -106, 20], [70, -114, 24], [96, -104, 18]], [[-16, -168, 24], [18, -182, 30], [52, -168, 24]]] as [number, number, number][][]) feuillage(p, t, VERTS);
  }, miroir);
}

function voilier(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(0, 6, 84, 8), "rideau", { opacite: 0.5 }); p.peins(rect(-4, -138, 8, 118, 2), "boisSombre", { bord: 1.8 });
    const v = courbe([[-52, -134], [54, -134], [64, -84], [54, -34], [-52, -34], [-40, -84]]); p.peins(v, "blanc"); for (const a of [-20, 8, 36]) p.peins(trait([[a, -136], [a + 9, -84], [a, -32]], 4), "nuageOmbre", { dans: v, bord: 1.8 }); p.peins(rect(-60, -96, 130, 15, 1), "corail", { dans: v, bord: 2 });
    const c = courbe([[-82, -28], [-60, 2], [52, 2], [86, -34], [40, -22], [-40, -20]]); p.peins(c, "bois"); p.peins(rect(-90, -8, 180, 14, 1), "boisSombre", { dans: c, opacite: 0.7 });
  });
}

/** Peinture sur carreaux, de (x, y) à (x+l, y+h). */
function fresque(p: Plan, x: number, y: number, l: number, h: number, L: boolean) {
  const f = rect(x, y, l, h, 3), hz = y + h * 0.66, u = (a: number) => x + l * a, v = (b: number) => y + h * b;
  p.peins(f, "ciel"); p.peins(rect(x, v(0.32), l, h * 0.4, 0), "cielClair", { dans: f, bord: 14 }); p.peins(rect(x, v(0.5), l, h * 0.2, 0), "cielBas", { dans: f, bord: 12, opacite: 0.9 });
  const ns = L ? 1 : 0.86;
  nuage(p, u(L ? 0.83 : 0.8), v(0.26), 0.62 * ns); nuage(p, u(L ? 0.13 : 0.2), v(0.2), 0.5 * ns, true);
  // massif : trois sommets inégaux, arrondis
  const loin = courbe([[u(-0.05), hz + 10], [u(0.02), v(0.5)], [u(0.12), v(0.42)], [u(0.22), v(0.5)], [u(0.3), hz + 10]]); p.peins(loin, "colline", { dans: f }); p.peins(courbe([[u(0.6), hz + 10], [u(0.7), v(0.5)], [u(0.8), v(0.44)], [u(0.92), v(0.5)], [u(1.05), hz + 10]]), "colline", { dans: f });
  const mont: Forme = courbe([[u(0.14), hz + 14], [u(0.22), v(0.46)], [u(0.29), v(0.28)], [u(0.35), v(0.25)], [u(0.4), v(0.36)], [u(0.45), v(0.3)], [u(0.51), v(0.12)], [u(0.57), v(0.1)], [u(0.63), v(0.26)], [u(0.69), v(0.42)], [u(0.75), v(0.46)], [u(0.86), hz + 14]]);
  p.peins(mont, "collineProche", { dans: f });
  p.peins(union(courbe([[u(0.55), v(0.08)], [u(0.66), v(0.3)], [u(0.78), v(0.46)], [u(0.9), hz + 20], [u(0.6), hz + 20], [u(0.64), v(0.44)], [u(0.58), v(0.28)]]), courbe([[u(0.34), v(0.24)], [u(0.42), v(0.4)], [u(0.45), hz + 10], [u(0.36), hz + 10], [u(0.37), v(0.44)]])), "feuilleSombre", { dans: mont, opacite: 0.6 });
  p.peins(union(trait([[u(0.3), v(0.33)], [u(0.265), v(0.45)], [u(0.25), v(0.56)]], 20, 7), trait([[u(0.51), v(0.18)], [u(0.485), v(0.33)], [u(0.49), v(0.46)]], 24, 8), trait([[u(0.56), v(0.36)], [u(0.545), v(0.5)]], 14, 6)), "tilleul", { dans: mont, opacite: 0.85 });
  // mer
  p.peins(rect(x, hz, l, y + h - hz, 0), "azur", { dans: f }); p.peins(rect(x, hz, l, h * 0.06, 0), "rideau", { dans: f, opacite: 0.5, bord: 4 }); p.peins(rect(x, v(0.88), l, h * 0.2, 0), "menthe", { dans: f, opacite: 0.6, bord: 10 });
  for (const [i, [a, b]] of ([[0.1, 0.78], [0.3, 0.75], [0.44, 0.82], [0.56, 0.76], [0.2, 0.92], [0.38, 0.93], [0.6, 0.91], [0.9, 0.78], [0.76, 0.94]] as Pt[]).entries()) p.peins(trait([[u(a) - 30, v(b)], [u(a) - 15, v(b) - 7], [u(a), v(b)], [u(a) + 15, v(b) - 7], [u(a) + 30, v(b)]], 5, 3), i % 3 ? "cielClair" : "blanc", { dans: f, bord: 1.8 });
  // îlot planté de pins
  const ix = u(L ? 0.86 : 0.84), iy = v(0.84), k = L ? 1 : 0.86;
  p.peins(courbe([[ix - 116 * k, iy + 4], [ix - 84 * k, iy - 44 * k], [ix - 20 * k, iy - 66 * k], [ix + 52 * k, iy - 50 * k], [ix + 112 * k, iy + 4]]), "pierre", { dans: f }); p.peins(poly([[ix + 10 * k, iy - 70 * k], [ix + 120 * k, iy - 60 * k], [ix + 130 * k, iy + 8], [ix + 24 * k, iy + 8]], 8), "pierreSombre", { dans: courbe([[ix - 116 * k, iy + 4], [ix - 84 * k, iy - 44 * k], [ix - 20 * k, iy - 66 * k], [ix + 52 * k, iy - 50 * k], [ix + 112 * k, iy + 4]]), opacite: 0.7 });
  p.peins(rect(ix - 124 * k, iy - 1, 248 * k, 7, 3), "blanc", { dans: f, bord: 2 }); pin(p, ix - 26 * k, iy - 56 * k, 0.72 * k); feuillage(p, [[ix - 58 * k, iy - 46 * k, 18 * k], [ix - 26 * k, iy - 58 * k, 21 * k], [ix + 14 * k, iy - 54 * k, 17 * k]], VERTS);
  voilier(p, u(L ? 0.36 : 0.37), v(0.88), L ? 0.8 : 0.74);
  // joints des carreaux, puis cadre
  const g = L ? 46 : 48, jx: Forme[] = [], jy: Forme[] = [];
  for (let a = x + g; a < x + l; a += g) jx.push(rect(a - 1.2, y, 2.4, h, 0)); for (let b = y + g; b < y + h - 6; b += g) jy.push(rect(x, b - 1.2, l, 2.4, 0));
  p.peins(union(...jx), "blanc", { dans: f, opacite: 0.3, bord: 1.2 }); p.peins(union(...jy), "blanc", { dans: f, opacite: 0.3, bord: 1.2 });
  p.peins(union(rect(x - 10, y - 12, l + 20, 14, 3), rect(x - 10, y + h - 2, l + 20, 14, 3), rect(x + l - 2, y - 12, 14, h + 24, 3)), "rideau", { bord: 2.2 });
}

/** Haute fenêtre sur le ciel du soir. */
function fenetre(p: Plan, x: number, y: number, l: number, h: number) {
  const f = rect(x, y, l, h, 3); p.peins(rect(x - 11, y - 11, l + 22, h + 22, 4), "boisSombre"); p.peins(f, "ambre"); p.peins(rect(x, y, l, h * 0.4, 0), "corail", { dans: f, bord: 10, opacite: 0.8 }); p.peins(rect(x, y + h * 0.62, l, h * 0.5, 0), "lampe", { dans: f, bord: 10 });
  p.peins(union(trait([[x + l * 0.1, y + h * 0.36], [x + l * 0.32, y + h * 0.3], [x + l * 0.52, y + h * 0.36]], h * 0.1, h * 0.05)), "lampeVive", { dans: f, opacite: 0.9 });
  p.peins(union(rect(x + l / 2 - 4, y, 8, h, 1), rect(x, y + h * 0.5 - 3, l, 6, 1)), "bois", { bord: 2 });
}

/** Robinet vu de côté, bec vers la gauche. Origine : le mur. */
function robinet(p: Plan, x: number, y: number, s: number, c: Couleur) {
  p.en(x, y, s, () => {
    p.peins(rond(-2, 0, 6, 12), "pierreSombre", { bord: 1.6 }); p.peins(trait([[0, 0], [-26, -1], [-40, 4], [-43, 22]], 12, 10), "pierre", { bord: 1.8 }); p.peins(trait([[-4, -4], [-26, -5], [-37, -1]], 4, 3), "blanc", { bord: 1.4 });
    p.peins(rect(-24, -18, 8, 15, 2), "pierreSombre", { bord: 1.5 }); p.peins(rond(-20, -22, 14, 7), c, { bord: 1.8 });
  });
}

/** Vapeur : un banc rond au ras de l'eau, puis de larges rubans qui montent et s'effacent. */
function vapeur(p: Plan, ronds: [number, number, number][]) {
  p.peins(amas(ronds.map(([x, y, r]) => [x, y, r, r * 0.52])), "blanc", { opacite: 0.42, bord: 9 });
  p.peins(amas(ronds.map(([x, y, r]) => [x - r * 0.1, y + r * 0.1, r * 0.66, r * 0.32])), "blanc", { opacite: 0.5, bord: 8 });
}
function ruban(p: Plan, x: number, y: number, s: number, miroir = false) {
  p.en(x, y, s, () => {
    p.peins(trait([[0, 10], [34, -46], [10, -104], [44, -162], [30, -218], [52, -262]], 74, 12), "blanc", { opacite: 0.36, bord: 9 });
    p.peins(trait([[-4, 0], [24, -46], [2, -104], [34, -160], [24, -204]], 34, 6), "blanc", { opacite: 0.42, bord: 6 });
  }, miroir);
}

export const scene: Scene = {
  dessine({ ciel, lointain, sujet, avant }, format) {
    const L = format === "paysage", { w, h } = ciel;
    // Un seul point de fuite. X, Y : position sur le mur du fond ; k : agrandissement, 1 au fond, plus grand vers nous.
    const vx = L ? 820 : 430, vy = L ? 400 : 560, D = 1100, Yc = L ? 66 : 150, Yf = L ? 700 : 1000, Bx = L ? 1270 : 800, kmax = L ? 2.9 : 3.8;
    const P = (X: number, Y: number, k: number): Pt => [vx + (X - vx) * k, vy + (Y - vy) * k], W = (z: number, Y: number): Pt => P(Bx, Y, 1 / z);
    const mur = (z1: number, z2: number, Y1: number, Y2: number, r = 2): Forme => poly([W(z1, Y1), W(z2, Y1), W(z2, Y2), W(z1, Y2)], r);
    const carre = L ? 250 : 420; // haut des carreaux du mur de droite

    // plafond de bois
    ciel.peins(rect(-20, -20, w + 40, h + 40, 0), "creme"); ciel.peins(rect(-20, -20, w + 40, Yc + 20, 0), "boisClair");
    const lames: Forme[] = []; for (let X = vx - 1300; X < Bx + 30; X += 78) lames.push(poly([P(X, Yc, 1), P(X + 7, Yc, 1), P(X + 7, Yc, 3), P(X, Yc, 3)], 0)); ciel.peins(union(...lames), "bois", { opacite: 0.7, bord: 2 });
    // mur de droite
    ciel.peins(poly([[Bx, Yc], P(Bx, Yc, 4), P(Bx, Yf, 4), [Bx, Yf]], 0), "mur");
    // bas du mur du fond, carrelé
    ciel.peins(rect(-20, L ? 560 : 800, Bx + 20, 300, 0), "cielBas");

    // hautes fenêtres du fond
    const [fy, fh] = L ? [96, 84] : [196, 118];
    for (const [x, l] of (L ? [[-60, 216], [196, 216], [452, 216], [708, 216], [964, 216]] : [[-100, 190], [126, 190], [352, 190], [578, 190]]) as Pt[]) fenetre(lointain, x, fy, l, fh);
    for (const x of L ? [300, 820] : [270]) ciel.halo(x, fy + fh, L ? 330 : 360, "ambre", 0.4);
    lointain.peins(rect(-20, Yc - 10, Bx + 26, 20, 2), "bois"); 
    fresque(lointain, -30, L ? 226 : 372, L ? 1090 : 640, L ? 346 : 440, L);

    // coin du fond : mur nu, horloge, bassines rangées
    const cx = L ? 1172 : 716;
    lointain.peins(rect(Bx - (L ? 196 : 176), L ? 452 : 700, L ? 200 : 180, L ? 250 : 302, 0), "blanc"); 
    const j: Forme[] = []; for (let x = Bx - 160; x < Bx; x += 40) j.push(rect(x, L ? 452 : 700, 3, L ? 250 : 300, 0)); for (let y = L ? 492 : 740; y < Yf; y += 40) j.push(rect(Bx - 196, y, 196, 3, 0)); lointain.peins(union(...j), "sableOmbre", { opacite: 0.55, bord: 1.6 });
    lointain.peins(rect(Bx - (L ? 196 : 176), L ? 440 : 688, L ? 200 : 180, 15, 2), "tuile", { bord: 2 });
    horloge(lointain, cx, L ? 322 : 490, L ? 56 : 58);

    // mur de droite : carreaux, filet bleu, miroirs, tablette et robinets
    const zs = L ? [0.85, 0.68, 0.51] : [0.86, 0.69, 0.52], pro = 0.4;
    const bas = mur(1, pro, carre, Yf, 0); sujet.peins(bas, "blanc"); sujet.peins(bas, "creme", { opacite: 0.6 });
    const jj: Forme[] = []; for (let Y = carre + 40; Y < Yf; Y += 40) jj.push(mur(1, pro, Y, Y + 3, 0)); for (let z = 0.97; z > pro; z -= 0.036) jj.push(mur(z, z - 0.0035, carre, Yf, 0)); sujet.peins(union(...jj), "sableOmbre", { opacite: 0.55, bord: 1.6 });
    sujet.peins(mur(1, pro, carre - 14, carre, 0), "tuile", { bord: 2 });
    // fenêtre haute de côté
    for (const [a, b] of (L ? [[0.95, 0.8], [0.76, 0.58]] : [[0.95, 0.77], [0.72, 0.52]]) as Pt[]) { const y1 = fy, y2 = fy + fh; sujet.peins(mur(a + 0.012, b - 0.012, y1 - 9, y2 + 9), "boisSombre"); const f = mur(a, b, y1, y2); sujet.peins(f, "ambre"); sujet.peins(mur(a, b, y1 + fh * 0.6, y2), "lampe", { dans: f, bord: 8 }); sujet.peins(union(mur((a + b) / 2 + 0.004, (a + b) / 2 - 0.004, y1, y2, 0), mur(a, b, (y1 + y2) / 2 - 2, (y1 + y2) / 2 + 3, 0)), "bois", { bord: 2 }); }
    // sol carrelé
    const S = (X: number, z: number) => P(X, Yf, 1 / z), sol = poly([[-20, Yf], [Bx, Yf], S(Bx, 1 / kmax), [w + 900, h + 30], [-20, h + 30]], 0);
    sujet.peins(sol, "creme"); sujet.peins(sol, "sableClair", { opacite: 0.5 });
    const T = 62 / D, damier: Forme[] = [], joints: Forme[] = [];
    for (let i = 0; 1 - i * T > 1 / kmax; i++) { const z = 1 - i * T, z2 = Math.max(0.24, z - T); joints.push(poly([S(-900, z), S(Bx, z), S(Bx, z - 0.0022), S(-900, z - 0.0022)], 0)); for (let q = 0; q < 34; q++) { const X = Bx - (q + 1) * 62; if ((q + i) % 2 === 0) damier.push(poly([S(X, z), S(X + 62, z), S(X + 62, z2), S(X, z2)], 0)); } }
    for (let q = 0; q < 34; q++) joints.push(poly([S(Bx - q * 62 - 1, 1), S(Bx - q * 62 + 1, 1), S(Bx - q * 62 + 1, 0.24), S(Bx - q * 62 - 1, 0.24)], 0));
    sujet.peins(union(...damier), "cielClair", { opacite: 0.72, bord: 2 }); sujet.peins(union(...joints), "blanc", { bord: 1.6 });
    // lumière du soir tombée des fenêtres de côté
    const LUMIERE = (L ? [[0.62, 0.5, 700, 980], [0.44, 0.36, 700, 940]] : [[0.62, 0.51, 340, 610], [0.44, 0.35, 330, 570]]) as [number, number, number, number][], tache = (z1: number, z2: number, a: number, b: number) => {
      // les quatre carreaux d'une fenêtre, séparés par l'ombre des montants
      const q = (u: number, v: number) => S(a + 60 * (1 - v) + (b - a) * u, z1 + (z2 - z1) * v);
      return union(...([[0, 0.47, 0, 0.45], [0.53, 1, 0, 0.45], [0, 0.47, 0.55, 1], [0.53, 1, 0.55, 1]] as [number, number, number, number][]).map(([u1, u2, v1, v2]) => poly([q(u1, v1), q(u2, v1), q(u2, v2), q(u1, v2)], 3)));
    };
    for (const [z1, z2, a, b] of LUMIERE) sujet.peins(tache(z1, z2, a, b), "lampeVive", { opacite: 0.72, bord: 6 });
    for (const [z1, z2, a, b] of LUMIERE) sujet.peins(tache(z1, z2, a, b), "ambre", { opacite: 0.3, bord: 6 });

    // miroirs, tablette basse et robinets
    for (const z of zs) { const m = 0.066, [y1, y2] = L ? [318, 470] : [492, 690]; sujet.peins(mur(z + m + 0.006, z - m - 0.006, y1 - 7, y2 + 7, 5), "tuile"); const f = mur(z + m, z - m, y1, y2, 4); sujet.peins(f, "cielClair"); const [a, b] = [W(z + m, y1), W(z - m, y2)], q = b[0] - a[0]; sujet.peins(union(poly([[a[0] + q * 0.12, b[1]], [a[0] + q * 0.34, b[1]], [a[0] + q * 0.8, a[1] - 60], [a[0] + q * 0.58, a[1] - 60]], 1), poly([[a[0] + q * 0.46, b[1]], [a[0] + q * 0.54, b[1]], [a[0] + q, a[1] - 60], [a[0] + q * 0.92, a[1] - 60]], 1)), "blanc", { dans: f, opacite: 0.85 }); sujet.peins(mur(z + m, z - m, y2 - (y2 - y1) * 0.22, y2, 0), "creme", { dans: f, opacite: 0.75, bord: 8 }); }
    const [Yt, sail] = L ? [592, 44] : [850, 40]; // dessus de la tablette, avancée vers la salle
    const dessus = poly([P(Bx - sail, Yt, 1.0), W(1, Yt), W(pro, Yt), P(Bx - sail, Yt, 1 / pro)], 1), face = poly([P(Bx - sail, Yt, 1.0), P(Bx - sail, Yt, 1 / pro), P(Bx - sail, Yf, 1 / pro), P(Bx - sail, Yf, 1.0)], 1);
    sujet.peins(face, "tuile"); const fj: Forme[] = []; for (let z = 0.97; z > pro; z -= 0.036) fj.push(poly([P(Bx - sail, Yt, 1 / z), P(Bx - sail, Yt, 1 / (z - 0.004)), P(Bx - sail, Yf, 1 / (z - 0.004)), P(Bx - sail, Yf, 1 / z)], 0)); for (const Y of [Yt + 36, Yt + 72, Yt + 108]) if (Y < Yf) fj.push(poly([P(Bx - sail, Y, 1), P(Bx - sail, Y, 1 / pro), P(Bx - sail, Y + 3, 1 / pro), P(Bx - sail, Y + 3, 1)], 0)); sujet.peins(union(...fj), "colline", { dans: face, bord: 1.8 });
    sujet.peins(dessus, "blanc"); sujet.peins(poly([P(Bx - sail, Yt, 1.0), P(Bx - sail, Yt, 1 / pro), P(Bx - sail, Yt + 9, 1 / pro), P(Bx - sail, Yt + 9, 1.0)], 1), "nuageOmbre", { bord: 2 });
    for (const z of zs) for (const [d, c] of [[0.03, "azur"], [-0.03, "vermillon"]] as [number, Couleur][]) { const [x, y] = W(z + d, Yt - 40); robinet(sujet, x, y, (L ? 1.0 : 1.12) / (z + d), c); }

    // bassin, adossé à la peinture
    const Xb = L ? 1046 : 596, kf = L ? 1.56 : 1.52, Yb = L ? 612 : 868, k2 = kf - 0.085, fond = 1.03;
    const [bx, by] = P(Xb, Yb, kf), bs = P(Xb, Yf, kf)[1];
    sujet.peins(poly([[-30, bs - 8], [bx + 6, bs - 8], [bx + 34, bs + 14], [-30, bs + 14]], 6), "tuile", { opacite: 0.45 });
    sujet.peins(poly([[-30, P(0, Yb, 1)[1] - 6], [P(Xb, Yb, 1)[0], P(0, Yb, 1)[1] - 6], [bx, by], [-30, by]], 6), "blanc");
    const ex = P(Xb - 34, Yb, fond), ef = P(Xb - 34, Yb, k2), onde = poly([[-30, ex[1] + 4], [ex[0], ex[1] + 4], ef, [-30, ef[1]]], 6);
    sujet.peins(onde, "tuile"); const eau = poly([[-30, ex[1] + 14], [ex[0] - 2, ex[1] + 14], [ef[0] - 6, ef[1]], [-30, ef[1]]], 6); sujet.peins(eau, "azur"); sujet.peins(rect(-30, ex[1] + (ef[1] - ex[1]) * 0.55, bx + 40, 100, 0), "menthe", { dans: eau, opacite: 0.65, bord: 10 });
    for (const [a, b, l, c] of [[0.1, 0.35, 70, "blanc"], [0.34, 0.62, 90, "cielClair"], [0.58, 0.32, 70, "cielClair"], [0.78, 0.7, 80, "blanc"], [0.16, 0.84, 90, "cielClair"], [0.52, 0.86, 100, "blanc"], [0.72, 0.46, 50, "lampeVive"], [0.42, 0.44, 60, "lampeVive"]] as [number, number, number, Couleur][]) { const x = bx * a, y = ex[1] + 14 + (ef[1] - ex[1] - 14) * b; sujet.peins(trait([[x - l, y], [x - l * 0.4, y - 5], [x + l * 0.3, y + 3], [x + l, y - 2]], 6, 3), c, { dans: eau, opacite: 0.9, bord: 2 }); }
    // face du bassin : petits carreaux et frise
    const fa = rect(-30, by, bx + 30, bs - by, 4); sujet.peins(fa, "cielClair"); const m: Forme[] = [], pas = L ? 38 : 36; for (let x = bx - pas; x > -30; x -= pas) m.push(rect(x, by, 3, bs - by, 0)); for (let y = by + pas; y < bs; y += pas) m.push(rect(-30, y, bx + 30, 3, 0)); 
    const fr: Forme[] = []; for (let x = bx - pas, i = 0; x > -70; x -= pas, i++) if (i % 2) fr.push(rect(x, by + pas * 1.0, pas, pas, 1)); sujet.peins(rect(-30, by + pas, bx + 30, pas, 0), "blanc", { dans: fa }); sujet.peins(union(...fr), "corail", { dans: fa, bord: 2 }); sujet.peins(union(...m), "blanc", { dans: fa, bord: 1.7 });
    sujet.peins(rect(-30, bs - 16, bx + 30, 18, 2), "tuile", { dans: fa, opacite: 0.6, bord: 5 });
    sujet.peins(rect(-30, by - 12, bx + 38, 28, 9), "blanc"); sujet.peins(rect(-30, by + 6, bx + 38, 11, 4), "nuageOmbre", { bord: 2 });
    // bec de pierre et eau chaude qui coule
    const gx = L ? 930 : 520, gy = P(0, Yb, 1)[1]; sujet.peins(courbe([[gx - 74, gy + 22], [gx - 66, gy - 26], [gx - 28, gy - 58], [gx + 26, gy - 56], [gx + 66, gy - 22], [gx + 76, gy + 22]]), "pierre"); sujet.peins(courbe([[gx - 56, gy - 18], [gx - 26, gy - 50], [gx + 16, gy - 50], [gx - 6, gy - 32]]), "pierreClaire"); sujet.peins(poly([[gx - 18, gy - 34], [gx + 18, gy - 34], [gx + 22, gy - 18], [gx - 22, gy - 18]], 3), "boisClair");
    sujet.peins(poly([[gx - 13, gy - 24], [gx + 13, gy - 24], [gx + 20, gy + 40], [gx - 20, gy + 40]], 5), "cielClair"); sujet.peins(trait([[gx - 3, gy - 22], [gx - 5, gy + 36]], 6, 5), "blanc", { bord: 1.8 }); sujet.peins(rond(gx, gy + 42, 44, 9), "blanc", { bord: 2.4, opacite: 0.9 });
    // vapeur
    const nappes: [number, number, number][][] = L ? [[[60, 628, 70], [140, 606, 78], [236, 612, 84], [330, 630, 66]], [[560, 630, 66], [640, 608, 80], [736, 616, 74]]] : [[[-10, 884, 60], [66, 862, 72], [158, 876, 66]], [[290, 884, 58], [360, 864, 68], [430, 882, 52]]];
    for (const n of nappes) vapeur(sujet, n);
    for (const [x, y, k, m] of (L ? [[180, 596, 1.0, 0], [670, 600, 1.12, 1], [880, 560, 0.6, 0]] : [[74, 856, 1.05, 0], [380, 858, 1.0, 1]]) as [number, number, number, number][]) ruban(sujet, x, y, k, m === 1);

    pile(sujet, cx - (L ? 32 : 20), Yf + (L ? 24 : 30), L ? 0.9 : 0.84, 5);
    // postes de lavage : tabouret et bassine devant chaque robinet
    const devant = (z: number, X: number) => S(X, z);
    if (L) {
      for (const [i, z] of zs.entries()) { const [x, y] = devant(z - 0.01, Bx - 108); if (i < 2) { tabouret(sujet, x, y, 0.56 / z); } }
      { const [x, y] = devant(0.62, Bx - 84); bassine(sujet, x + 40, y + 16, 0.7); }
      serviettes(avant, 470, by - 2, 0.82);
      tabouret(avant, 250, 1100, 1.3); bassine(avant, 566, 1120, 1.12, true); savon(avant, 800, 1092, 0.92); seau(avant, 1040, 1064, 1.02); 
    } else {
      for (const [i, z] of zs.entries()) { const [x, y] = devant(z - 0.01, Bx - 104); if (i < 2) tabouret(sujet, x, y, 0.56 / z); }
      serviettes(avant, 250, by - 2, 0.86);
      seau(avant, 170, 1400, 1.06); savon(avant, 884, 1460, 0.94); tabouret(avant, 330, 1590, 1.34); bassine(avant, 670, 1600, 1.2, true); bassine(avant, 200, 1800, 1.24);
    }
    allege([ciel, lointain, sujet, avant]);
  },
};
