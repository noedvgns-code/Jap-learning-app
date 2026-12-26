/** Chambre d'auberge, à la tombée du soir : alcôve et sa fleur, table servie, cloisons de papier ouvertes sur un petit jardin éclairé. Aucune écriture. */
import { courbe, poly, rect, rond, trait, union, type Forme, type Pt } from "../lib/formes.ts";
import { buisson, feuillage, lanterne } from "../lib/objets.ts";
import type { Couleur } from "../lib/palette.ts";
import { hasard, type Plan } from "../lib/plan.ts";
import { allege, type Scene } from "../lib/scene.ts";

const SOIR: [Couleur, Couleur, Couleur] = ["feuilleSombre", "feuille", "feuilleClaire"];
const ombre = (p: Plan, x: number, y: number, a: number, b = 9) => p.peins(rond(x, y, a, b), "boisSombre", { opacite: 0.35 });
const vapeur = (p: Plan, x: number, y: number) => { for (const a of [-11, 11]) p.peins(trait([[x + a, y], [x + a + 8, y - 16], [x + a - 5, y - 32], [x + a + 5, y - 50]], 8, 3), "blanc", { opacite: 0.75, bord: 2.2 }); };

/* Sur la table et autour. Origine : milieu de la base. */

/** Petite théière de terre rouge, manche sur le côté. */
function theiere(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    ombre(p, 6, 0, 88);
    p.peins(poly([[-58, -66], [-70, -40], [-104, -74], [-122, -96], [-102, -104], [-84, -86]], 7), "vermillonSombre"); p.peins(trait([[52, -62], [92, -84], [132, -98]], 26, 20), "vermillonSombre"); p.peins(rond(132, -98, 7, 11, -0.4), "boisSombre", { bord: 2 });
    const c = courbe([[-48, 0], [-78, -28], [-76, -62], [-46, -88], [0, -95], [46, -88], [76, -62], [78, -28], [48, 0]]);
    p.peins(c, "vermillon"); p.peins(poly([[30, -110], [100, -110], [100, 10], [12, 10], [46, -40]], 10), "vermillonSombre", { dans: c, opacite: 0.7 }); p.peins(trait([[-58, -36], [-54, -60], [-34, -76]], 11, 6), "vermillonClair", { dans: c, bord: 2 });
    p.peins(rond(0, -90, 42, 11), "vermillonSombre"); p.peins(rond(0, -95, 37, 9), "vermillonClair", { bord: 2 }); p.peins(rond(0, -109, 11), "vermillonSombre", { bord: 2 });
  });
}

/** Tasse sans anse, sur sa soucoupe de bois, pleine de thé vert. */
function tasse(p: Plan, x: number, y: number, s: number, c: Couleur, sombre: Couleur) {
  p.en(x, y, s, () => {
    ombre(p, 5, 0, 60); p.peins(rond(0, -6, 62, 13), "bois"); p.peins(rond(0, -10, 54, 9), "boisClair", { bord: 2 });
    const f = courbe([[-43, -80], [-42, -40], [-28, -12], [28, -12], [42, -40], [43, -80], [0, -86]]);
    p.peins(f, c); p.peins(poly([[14, -90], [60, -90], [56, 0], [2, 0]], 6), sombre, { dans: f, opacite: 0.6 }); p.peins(rect(-60, -46, 120, 9, 1), sombre, { dans: f, bord: 2 });
    p.peins(rond(0, -80, 44, 12), c); p.peins(rond(0, -78, 36, 8), "feuille", { bord: 2 }); p.peins(rond(-7, -80, 21, 4), "tilleul", { bord: 1.8 });
  });
}

/** Coupe de mandarines. */
function mandarines(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    ombre(p, 6, 0, 78);
    for (const [a, b] of [[-44, -66], [44, -66], [0, -72], [-22, -108], [24, -106]] as Pt[]) {
      const f = rond(a, b, 32, 28); p.peins(f, "ambre"); p.peins(poly([[a + 6, b - 34], [a + 40, b - 34], [a + 40, b + 34], [a - 8, b + 34], [a + 14, b]], 8), "vermillonClair", { dans: f, opacite: 0.6 }); p.peins(rond(a - 10, b - 10, 8, 6), "lampeVive", { bord: 2.4 }); p.peins(rond(a + 2, b - 21, 5, 3), "feuilleSombre", { bord: 1.4 });
    }
    p.peins(union(rond(38, -136, 18, 8, -0.5), rond(14, -138, 12, 6, 0.5)), "feuille", { bord: 2 });
    const c = courbe([[-88, -62], [-70, -26], [-34, -6], [34, -6], [70, -26], [88, -62], [40, -50], [-40, -50]]);
    p.peins(rect(-34, -14, 68, 14, 4), "rideau", { bord: 2 }); p.peins(c, "tuile"); p.peins(poly([[26, -70], [100, -70], [80, 0], [4, 0]], 6), "rideau", { dans: c, opacite: 0.6 }); p.peins(trait([[-84, -58], [-40, -46], [0, -44], [40, -46], [84, -58]], 8), "cielClair", { bord: 2 });
  });
}

function coussin(p: Plan, x: number, y: number, s: number, c: Couleur, clair: Couleur, sombre: Couleur) {
  p.en(x, y, s, () => {
    ombre(p, 6, 4, 152, 22); const f = courbe([[-150, -10], [-138, -34], [-116, -78], [-60, -90], [60, -90], [116, -78], [138, -34], [150, -10], [90, 6], [-90, 6]]);
    p.peins(f, c); p.peins(rect(-170, -20, 340, 40, 4), sombre, { dans: f, opacite: 0.75 }); p.peins(courbe([[-120, -34], [-98, -74], [-50, -82], [50, -82], [98, -74], [120, -34], [60, -26], [-60, -26]]), clair, { opacite: 0.38 });
    p.peins(rond(0, -54, 8, 5), sombre, { bord: 2 }); for (const m of [-1, 1]) p.peins(trait([[m * 144, -14], [m * 158, 2]], 9, 6), "lampe", { bord: 2 });
  });
}

/** Table basse laquée. Dessus à y-h. */
function tableBasse(p: Plan, x: number, y: number, l: number, h: number) {
  p.en(x, y, 1, () => {
    const d = l / 2; p.peins(rond(10, 0, d * 1.02, 24), "boisSombre", { opacite: 0.35 });
    for (const m of [-1, 1]) { p.peins(rect(m * (d - 120) - 14, -h, 28, h - 22, 4), "boisSombre", { opacite: 0.8 }); p.peins(poly([[m * (d - 56) - 24, -h], [m * (d - 56) + 24, -h], [m * (d - 48) + 17, 0], [m * (d - 48) - 17, 0]], 6), "boisSombre"); }
    p.peins(rect(-d + 40, -h + 16, l - 80, 26, 4), "boisSombre");
    p.peins(poly([[-d, -h], [d, -h], [d - 62, -h - 100], [-d + 62, -h - 100]], 14), "bois"); p.peins(poly([[-d * 0.5, -h], [-d * 0.18, -h], [-d * 0.05, -h - 100], [-d * 0.32, -h - 100]], 4), "boisClair", { opacite: 0.4, bord: 5 }); p.peins(poly([[d * 0.4, -h], [d * 0.5, -h], [d * 0.55, -h - 100], [d * 0.46, -h - 100]], 4), "boisClair", { opacite: 0.35, bord: 5 });
    p.peins(rect(-d - 4, -h - 10, l + 8, 34, 11), "boisSombre"); p.peins(rect(-d - 2, -h - 10, l + 4, 9, 4), "boisClair", { bord: 2, opacite: 0.9 });
  });
}

/** Lampe de papier posée au sol. */
function lampe(p: Plan, fond: Plan, x: number, y: number, s: number) {
  fond.en(x, y, s, () => fond.halo(0, -150, 330, "lampe", 0.6));
  p.en(x, y, s, () => {
    ombre(p, 6, 0, 84, 12); p.peins(rect(-74, -22, 148, 22, 5), "boisSombre");
    const f = poly([[-62, -24], [62, -24], [56, -268], [-56, -268]], 4); p.peins(f, "lampeVive"); p.peins(rond(0, -130, 44, 90), "blanc", { dans: f, bord: 10 }); p.peins(union(rect(-70, -70, 140, 50, 0), rect(-70, -272, 140, 26, 0)), "ambre", { dans: f, opacite: 0.45, bord: 10 });
    p.peins(union(rect(-2.5, -268, 5, 244, 1), rect(-62, -110, 124, 5, 1), rect(-60, -190, 120, 5, 1)), "boisClair", { bord: 1.8 });
    p.peins(union(poly([[-68, -22], [-56, -22], [-51, -276], [-62, -276]], 2), poly([[68, -22], [56, -22], [51, -276], [62, -276]], 2), rect(-70, -284, 140, 15, 4), rect(-66, -34, 132, 13, 3)), "boisSombre", { bord: 2 });
  });
}

/** Téléphone à cadran, de face. */
function telephone(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    ombre(p, 5, 0, 78, 9);
    const c = courbe([[-72, 0], [-70, -26], [-46, -70], [-36, -96], [36, -96], [46, -70], [70, -26], [72, 0], [0, 3]]); p.peins(c, "rideau"); p.peins(poly([[24, -100], [90, -100], [90, 10], [40, 10]], 6), "nuitBas", { dans: c, opacite: 0.7 });
    p.peins(rond(0, -42, 34), "creme", { bord: 2 }); for (let i = 0; i < 9; i++) { const a = -2.4 + i * 0.6; p.peins(rond(Math.cos(a) * 24, -42 + Math.sin(a) * 24, 5), "rideau", { bord: 1.3 }); } p.peins(rond(0, -42, 11), "ambre", { bord: 1.8 });
    p.peins(union(rect(-30, -108, 12, 18, 3), rect(18, -108, 12, 18, 3)), "nuitBas", { bord: 1.8 });
    p.peins(union(trait([[-66, -108], [-30, -126], [30, -126], [66, -108]], 20), rond(-70, -100, 20, 17), rond(70, -100, 20, 17)), "rideau"); p.peins(trait([[-54, -122], [-24, -132], [24, -132]], 6, 4), "tuile", { bord: 2 });
  });
}

/** Meuble bas à tiroirs. Origine : milieu de la base. */
function commode(p: Plan, x: number, y: number, l: number, h: number) {
  p.en(x, y, 1, () => {
    ombre(p, 8, 0, l * 0.54, 12); p.peins(rect(-l / 2, -h, l, h, 5), "bois"); p.peins(rect(l / 2 - 22, -h, 22, h, 3), "boisSombre", { opacite: 0.5 });
    const n = l > 180 ? 2 : 1, q = (l - 28) / n; for (let i = 0; i < n; i++) for (const v of [0, 1]) { const a = -l / 2 + 14 + i * q, b = -h + 24 + v * ((h - 34) / 2); p.peins(rect(a + 3, b, q - 6, (h - 34) / 2 - 8, 4), "boisClair", { bord: 2.2 }); p.peins(rond(a + q / 2, b + (h - 34) / 4 - 4, 8, 6), "ardoiseSombre", { bord: 1.8 }); }
    p.peins(rect(-l / 2 - 10, -h - 8, l + 20, 20, 5), "boisSombre"); p.peins(rect(-l / 2 - 8, -h - 8, l + 16, 7, 3), "boisClair", { bord: 2 });
  });
}

/** Sac de voyage. */
function sac(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    ombre(p, 6, 0, 116, 13); p.peins(trait([[-46, -108], [-38, -162], [0, -178], [38, -162], [46, -108]], 13), "boisSombre", { bord: 2.2 });
    const c = courbe([[-106, -8], [-112, -56], [-92, -104], [-50, -122], [50, -122], [92, -104], [112, -56], [106, -8], [0, 4]]); p.peins(c, "menthe"); p.peins(poly([[50, -130], [130, -130], [130, 10], [34, 10], [70, -50]], 10), "collineProche", { dans: c });
    p.peins(rect(-130, -26, 260, 40, 2), "bois", { dans: c }); p.peins(trait([[-84, -98], [0, -112], [84, -98]], 7), "blanc", { bord: 2 });
    for (const m of [-1, 1]) { p.peins(rect(m * 46 - 10, -118, 20, 100, 3), "bois", { dans: c, bord: 2.2 }); p.peins(rect(m * 46 - 13, -74, 26, 20, 4), "ambre", { bord: 2 }); }
  });
}

/* L'alcôve */

/** Rouleau peint : un oiseau sur une branche, sans un mot. */
function rouleau(p: Plan, x: number, y: number, l: number, h: number) {
  p.peins(rect(x - l / 2 + 8, y + 10, l, h, 2), "boisSombre", { opacite: 0.25, bord: 4 }); p.peins(trait([[x - 26, y], [x, y - 34], [x + 26, y]], 4), "boisSombre", { bord: 1.6 });
  p.peins(rect(x - l / 2, y, l, h, 2), "rideau"); p.peins(union(rect(x - l * 0.34, y, 7, h * 0.16, 0), rect(x + l * 0.34 - 7, y, 7, h * 0.16, 0)), "ambre", { bord: 1.8 });
  const [a, b, c, d] = [x - l * 0.39, y + h * 0.16, l * 0.78, h * 0.66], f = rect(a, b, c, d, 1); p.peins(f, "blanc"); p.peins(rect(a, b + d * 0.5, c, d, 0), "sableClair", { dans: f, bord: 8 });
  p.en(a, b, c / 120, () => {
    const g = rect(0, 0, 120, (d * 120) / c, 0), [m, n] = [62, (d * 60) / c + 6];
    p.peins(trait([[-8, n + 62], [34, n + 44], [78, n + 32], [130, n - 2]], 10, 5), "bois", { dans: g, bord: 1.8 }); p.peins(union(trait([[30, n + 46], [20, n + 76], [30, n + 98]], 6, 3), trait([[92, n + 26], [84, n - 40], [98, n - 76]], 5, 3)), "bois", { dans: g, bord: 1.6 });
    for (const [q, v, t] of [[16, n + 72, 0.9], [38, n + 92, 0.4], [26, n + 106, 1.5], [100, n - 72, -0.8], [80, n - 50, 0.5], [100, n - 38, 0.4], [14, n + 42, -0.6]] as [number, number, number][]) p.peins(rond(q, v, 14, 6, t), "feuille", { dans: g, bord: 1.7 });
    p.peins(poly([[m - 26, n + 14], [m - 54, n + 30], [m - 48, n + 38], [m - 18, n + 26]], 4), "rideau", { bord: 1.8 }); const o = courbe([[m - 32, n + 18], [m - 18, n - 10], [m + 8, n - 26], [m + 28, n - 12], [m + 24, n + 14], [m, n + 32]]); p.peins(o, "azur", { bord: 2 }); p.peins(rond(m + 14, n + 18, 22, 15), "creme", { dans: o, bord: 2 }); p.peins(courbe([[m - 34, n + 18], [m - 12, n - 4], [m + 4, n + 4], [m - 6, n + 22]]), "rideau", { dans: o, bord: 2 });
    p.peins(poly([[m + 25, n - 12], [m + 42, n - 5], [m + 25, n + 1]], 2), "ambre", { bord: 1.6 }); p.peins(rond(m + 14, n - 11, 3.6), "ardoiseSombre", { bord: 1.2 });
  });
  p.peins(rect(x - l / 2 - 4, y - 7, l + 8, 14, 4), "boisClair", { bord: 2 }); p.peins(rect(x - l / 2 - 16, y + h - 6, l + 32, 18, 7), "boisSombre", { bord: 2 }); for (const m of [-1, 1]) p.peins(rond(x + m * (l / 2 + 16), y + h + 3, 8, 10), "ambre", { bord: 2 });
}

/** Vase sombre, un grand camélia, un bouton, quelques feuilles. */
function vase(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    ombre(p, 6, 0, 58);
    p.peins(trait([[0, -120], [-14, -180], [-4, -236]], 9, 6), "boisSombre", { bord: 2 }); p.peins(trait([[4, -130], [44, -192], [66, -270]], 8, 4), "boisSombre", { bord: 2 }); p.peins(trait([[-4, -150], [-48, -180]], 6, 4), "boisSombre", { bord: 2 });
    for (const [a, b, t, k] of [[-62, -186, 0.35, 1.1], [30, -176, -0.8, 1], [66, -214, 0.5, 1], [42, -246, -2.4, 0.9], [-52, -232, 0.5, 1.15], [46, -140, 0.3, 0.9]] as [number, number, number, number][]) { p.peins(rond(a, b, 30 * k, 14 * k, t), "feuilleSombre", { bord: 2 }); p.peins(rond(a - 2, b - 4, 22 * k, 7 * k, t), "feuille", { bord: 2 }); }
    // camélia
    for (let i = 0; i < 6; i++) { const t = i * 1.047 + 0.3; p.peins(rond(-6 + Math.cos(t) * 25, -250 + Math.sin(t) * 22, 25, 23), i % 2 ? "vermillon" : "corail", { bord: 2.2 }); } p.peins(rond(-6, -250, 21, 19), "vermillonSombre", { bord: 2.4 }); p.peins(rond(-6, -251, 13, 12), "citron", { bord: 2 }); p.peins(rond(-6, -253, 5), "ambre", { bord: 1.4 });
    p.peins(rond(68, -282, 14, 18, 0.2), "corail", { bord: 2 }); p.peins(rond(67, -270, 10, 7), "feuille", { bord: 1.8 });
    const c = courbe([[-32, 0], [-54, -32], [-52, -72], [-24, -100], [-17, -132], [17, -132], [24, -100], [52, -72], [54, -32], [32, 0]]); p.peins(c, "tuile"); p.peins(poly([[12, -140], [70, -140], [70, 8], [8, 8], [32, -46]], 8), "rideau", { dans: c, opacite: 0.8 }); p.peins(trait([[-37, -34], [-35, -62], [-18, -82]], 9, 5), "cielClair", { dans: c, opacite: 0.8, bord: 2 }); p.peins(rect(-24, -140, 48, 13, 6), "rideau", { bord: 2 });
  });
}

/* Cloisons et jardin */

/** Panneau de papier, bleui par le soir et réchauffé par la lampe. */
function shoji(p: Plan, x: number, y: number, l: number, h: number, cols: number, rangs: number, chaud = 0.5) {
  const f = rect(x, y, l, h, 2), bas = 74, H = h - bas;
  p.peins(f, "creme"); p.peins(rect(x - 30, y - 30, l + 60, H * 0.34 + 30, 0), "lueur", { dans: f, opacite: 0.16, bord: 16 }); p.peins(rect(x - 30, y + H * 0.3, l + 60, H * 0.3, 0), "rose", { dans: f, opacite: 0.3, bord: 16 }); p.peins(rect(x - 40, y + H * 0.52, l + 80, H * 0.6, 0), "lampe", { dans: f, opacite: chaud, bord: 16 });
  for (let i = 1; i < cols; i++) p.peins(rect(x + (l * i) / cols - 3, y, 7, H, 1), "boisClair", { bord: 2 }); for (let i = 1; i < rangs; i++) p.peins(rect(x, y + (H * i) / rangs - 3, l, 7, 1), "boisClair", { bord: 2 });
  p.peins(rect(x, y + H, l, bas, 2), "boisClair"); p.peins(rect(x + 22, y + H + 18, l - 44, bas - 40, 3), "bois", { opacite: 0.4 });
  p.peins(union(rect(x, y, 16, h, 2), rect(x + l - 16, y, 16, h, 2), rect(x, y, l, 15, 2), rect(x, y + H - 6, l, 14, 2), rect(x, y + h - 14, l, 14, 2)), "bois", { bord: 2.2 });
}

/** Pin taillé en nuages, penché vers l'eau. Origine : pied du tronc. */
function pin(p: Plan, x: number, y: number, s: number, miroir = false) {
  p.en(x, y, s, () => {
    p.peins(union(trait([[0, 6], [16, -60], [-16, -130], [22, -210], [6, -270]], 28, 12), trait([[2, -100], [70, -132], [124, -136]], 14, 8), trait([[-6, -150], [-60, -190], [-96, -196]], 13, 7), trait([[14, -220], [66, -244]], 10, 6)), "boisSombre", { bord: 2.2 });
    for (const t of [[[84, -140, 32], [124, -156, 38], [166, -140, 28]], [[-128, -198, 28], [-92, -216, 36], [-54, -200, 28]], [[52, -250, 26], [84, -264, 32], [114, -250, 24]], [[-40, -288, 34], [4, -312, 44], [50, -290, 32]]] as [number, number, number][][]) feuillage(p, t, SOIR);
  }, miroir);
}

function pierre(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    const f = courbe([[-84, 4], [-88, -28], [-54, -60], [-6, -70], [46, -56], [82, -24], [80, 4]]); p.peins(f, "pierre"); p.peins(poly([[20, -80], [100, -50], [100, 14], [16, 14], [38, -30]], 8), "pierreSombre", { dans: f, opacite: 0.85 }); p.peins(courbe([[-66, -38], [-46, -58], [-6, -64], [18, -54], [-14, -46], [-44, -36]]), "pierreClaire", { dans: f }); p.peins(rond(-50, 4, 34, 12), "feuille", { dans: f, bord: 2 });
  });
}

export const scene: Scene = {
  dessine({ ciel, lointain, sujet, avant }, format) {
    const L = format === "paysage", { w, h } = ciel;
    // yc : plafond ; yl : linteau ; ys : bas des murs ; A : alcôve ; O : baie sur le jardin
    const yc = L ? 72 : 136, yl = L ? 160 : 250, ys = L ? 770 : 970, A = L ? { x: 300, d: 640 } : { x: -30, d: 330 }, O = L ? { x: 836, d: 1376 } : { x: 372, d: 850 };
    const vx = L ? 900 : 540, vy = L ? 400 : 560, lo = O.d - O.x, seuil = ys - (L ? 58 : 66), hr = L ? 520 : 690, bas = h + 20, u = (a: number) => O.x + lo * a;

    /* jardin, ciel du soir */
    ciel.peins(rect(O.x - 40, yl - 20, lo + 80, seuil - yl + 40, 0), "nuitBas"); ciel.peins(rect(O.x - 40, yl + (hr - yl) * 0.24, lo + 80, 400, 0), "lueur", { bord: 16 }); ciel.peins(rect(O.x - 40, yl + (hr - yl) * 0.56, lo + 80, 400, 0), "rose", { bord: 16, opacite: 0.75 }); ciel.peins(rect(O.x - 40, yl + (hr - yl) * 0.78, lo + 80, 400, 0), "vermillonClair", { bord: 14, opacite: 0.85 });
    const [mx, my, mr] = L ? [1000, 262, 40] : [500, 372, 42]; ciel.halo(mx, my, mr * 3.6, "lampe", 0.5); ciel.peins(rond(mx, my, mr), "lampeVive"); ciel.peins(rond(mx + mr * 0.2, my + mr * 0.2, mr * 0.6), "lampe", { opacite: 0.5, bord: 6 });
    for (const [a, b] of [[0.08, 0.1], [0.5, 0.08], [0.62, 0.24], [0.14, 0.34], [0.86, 0.12], [0.48, 0.33]] as Pt[]) ciel.peins(rond(u(a), yl + 14 + (hr - yl) * b, 3.4), "lampeVive", { bord: 1.4 });
    ciel.peins(trait([[u(0.04), yl + (hr - yl) * 0.52], [u(0.2), yl + (hr - yl) * 0.48], [u(0.4), yl + (hr - yl) * 0.52]], 16, 6), "corail", { opacite: 0.65 });
    // collines, haie, palissade
    lointain.peins(courbe([[O.x - 60, hr], [u(0.1), hr - 124], [u(0.32), hr - 168], [u(0.6), hr - 118], [u(0.86), hr - 156], [O.d + 60, hr - 100], [O.d + 60, hr + 20], [O.x - 60, hr + 20]]), "tourClaire");
    feuillage(lointain, Array.from({ length: L ? 8 : 7 }, (_, i): [number, number, number] => [O.x - 10 + (i * (lo + 20)) / (L ? 7 : 6), hr - 82 - (i % 3) * 13, 50]), ["tour", "feuilleSombre", "collineProche"]);
    lointain.peins(rect(O.x - 30, hr - 84, lo + 60, 100, 0), "boisSombre"); const pal: Forme[] = [], palo: Forme[] = []; for (let x = O.x - 10; x < O.d + 10; x += 23) { pal.push(rect(x, hr - 92, 21, 110, 5)); palo.push(rect(x + 13, hr - 90, 7, 106, 2)); } lointain.peins(union(...pal), "boisClair", { bord: 2 }); lointain.peins(union(...palo), "bois", { bord: 1.8, opacite: 0.75 }); lointain.peins(union(rect(O.x - 20, hr - 74, lo + 40, 12, 3), rect(O.x - 20, hr - 24, lo + 40, 12, 3)), "bois", { bord: 2 });
    // mousse et étang
    lointain.peins(rect(O.x - 30, hr, lo + 60, ys - hr, 0), "feuilleSombre"); lointain.peins(union(rond(u(0.2), hr + 34, lo * 0.34, 28), rond(u(0.86), hr + 40, lo * 0.3, 30)), "feuille", { opacite: 0.75 });
    const [ex, ey, er, eh] = L ? [1010, 634, 150, 44] : [532, 830, 142, 46], etang = courbe([[ex - er, ey], [ex - er * 0.7, ey - eh * 0.8], [ex, ey - eh], [ex + er * 0.7, ey - eh * 0.72], [ex + er, ey + 4], [ex + er * 0.6, ey + eh * 0.8], [ex - er * 0.1, ey + eh * 0.86], [ex - er * 0.75, ey + eh * 0.66]]);
    lointain.peins(courbe(etang[0]!.filter((_, i) => i % 7 === 0).map(([a, b]): Pt => [ex + (a - ex) * 1.09, ey + 3 + (b - ey) * 1.2])), "pierreSombre"); lointain.peins(etang, "nuitBas"); lointain.peins(rond(ex - 10, ey - 16, er * 0.8, 20), "lueur", { dans: etang, bord: 8, opacite: 0.85 });
    lointain.peins(union(rond(ex - 12, ey - 4, 30, 6), rond(ex - 6, ey + 8, 21, 4), rond(ex - 16, ey + 18, 13, 3)), "lampeVive", { dans: etang, bord: 2 }); for (const [a, b] of [[-0.62, 0.1], [0.5, -0.3], [0.62, 0.24]] as Pt[]) lointain.peins(rond(ex + er * a, ey + eh * b, 19, 7), "feuilleClaire", { dans: etang, bord: 2 }); lointain.peins(rond(ex + er * 0.52, ey - eh * 0.42, 8, 6), "rose", { bord: 1.8 });
    if (L) {
      pin(lointain, 1190, hr + 34, 0.94); buisson(lointain, 880, hr + 40, 0.42, SOIR); buisson(lointain, 1340, hr + 72, 0.5, SOIR); lointain.halo(1262, hr + 34, 150, "ambre", 0.55); lanterne(lointain, 1258, hr + 150, 0.62); pierre(lointain, 880, hr + 134, 0.5); pierre(lointain, 1130, hr + 82, 0.4); pierre(lointain, 1156, hr + 158, 0.46);
    } else {
      pin(lointain, 676, hr + 34, 0.94); buisson(lointain, 408, hr + 44, 0.4, SOIR); buisson(lointain, 846, hr + 84, 0.5, SOIR); lointain.halo(752, hr + 56, 160, "ambre", 0.55); lanterne(lointain, 750, hr + 184, 0.68); pierre(lointain, 420, hr + 190, 0.5); pierre(lointain, 640, hr + 100, 0.36); pierre(lointain, 650, hr + 196, 0.46);
    }
    // lucioles
    for (const [a, b] of [[0.12, -36], [0.3, 26], [0.46, -20], [0.93, 26], [0.6, 60]] as Pt[]) { lointain.halo(u(a), hr + b, 22, "citron", 0.7); lointain.peins(rond(u(a), hr + b, 4), "lampeVive", { bord: 1.4 }); }
    // galerie de bois
    lointain.peins(rect(O.x - 30, seuil, lo + 60, ys - seuil + 10, 0), "bois"); lointain.peins(union(rect(O.x - 30, seuil + 20, lo + 60, 4, 1), rect(O.x - 30, seuil + 42, lo + 60, 4, 1)), "boisSombre", { opacite: 0.6, bord: 2 }); lointain.peins(rect(O.x - 30, seuil - 4, lo + 60, 9, 2), "boisClair", { bord: 2 });

    /* murs, plafond */
    sujet.peins(rect(-20, yc - 10, w + 40, yl - yc + 20, 0), "mur"); sujet.peins(rect(-20, yl - 6, O.x + (L ? -190 : -20), ys - yl + 20, 0), "mur");
    sujet.peins(rect(-20, -20, w + 40, yc + 20, 0), "boisClair"); const pl: Forme[] = []; for (let x = vx - 1400; x < vx + 1400; x += 128) pl.push(poly([[x, yc], [x + 14, yc], [vx + (x + 14 - vx) * 1.4, -20], [vx + (x - vx) * 1.4, -20]], 1)); sujet.peins(union(...pl), "bois", { opacite: 0.75 });
    sujet.peins(rect(-20, yc - 12, w + 40, 24, 3), "bois"); sujet.peins(rect(-20, yc + 6, w + 40, 7, 2), "boisSombre", { bord: 2, opacite: 0.7 });
    sujet.peins(rect(-20, -20, w + 40, yl + 10, 0), "lueur", { opacite: 0.16 });
    // cloisons, à moitié tirées
    if (L) { shoji(sujet, 660, yl + 8, 180, ys - yl - 8, 2, 6, 0.35); shoji(sujet, 1370, yl + 8, 222, ys - yl - 8, 3, 6, 0.6); shoji(sujet, 1588, yl + 8, 232, ys - yl - 8, 3, 6, 0.6); }
    else shoji(sujet, 844, yl + 8, 262, ys - yl - 8, 3, 7, 0.6);
    // alcôve : renfoncement vert, plancher surélevé
    const fa = ys - (L ? 92 : 100), marche = ys - 34, al = A.d - A.x;
    sujet.peins(rect(A.x, yl - 4, al, ys - yl, 0), "collineProche"); sujet.peins(poly([[A.x, yl - 4], [A.x + 34, yl - 4], [A.x + 34, fa], [A.x, marche]], 0), "feuilleSombre", { opacite: 0.55 }); sujet.peins(rect(A.x, yl, al, 60, 0), "feuilleSombre", { opacite: 0.4, bord: 14 });
    sujet.peins(poly([[A.x, marche], [A.d, marche], [A.d, fa], [A.x + 34, fa]], 0), "boisClair"); sujet.peins(rect(A.x + 60, fa + 22, al - 110, 4, 1), "bois", { opacite: 0.6, bord: 2 }); sujet.peins(rect(A.x - 6, marche - 4, al + 12, 40, 3), "boisSombre"); sujet.peins(rect(A.x - 6, marche - 4, al + 12, 8, 2), "bois", { bord: 2 });
    const rx = L ? 420 : 112; rouleau(sujet, rx, yl + (L ? 58 : 76), L ? 150 : 156, L ? 352 : 420); vase(sujet, L ? 546 : 236, fa + 32, L ? 0.88 : 0.9);
    // linteau et poteaux
    sujet.peins(rect(-20, yl - 14, w + 40, 28, 3), "bois"); sujet.peins(rect(-20, yl - 14, w + 40, 8, 2), "boisClair", { bord: 2 });
    for (const [x, e] of (L ? [[276, 28], [634, 34]] : [[326, 34]]) as Pt[]) { sujet.peins(rect(x, yc, e, ys - yc, 4), "bois"); sujet.peins(rect(x + e * 0.66, yc, e * 0.34, ys - yc, 2), "boisSombre", { opacite: 0.6, bord: 2 }); sujet.peins(rect(x + 5, yc + 16, 5, ys - yc - 20, 2), "boisClair", { bord: 2, opacite: 0.7 }); }
    if (L) { // fenêtre ronde au-dessus du meuble
      const [cx, cy, r] = [156, 366, 84], f = rond(cx, cy, r); sujet.peins(rond(cx, cy, r + 13), "boisSombre"); sujet.peins(f, "lueur"); sujet.peins(rect(cx - r, cy, 2 * r, r, 0), "rose", { dans: f, bord: 12 }); sujet.peins(rect(cx - r, cy + r * 0.5, 2 * r, r, 0), "vermillonClair", { dans: f, bord: 10 });
      for (const [a, k] of [[-46, 13], [-8, 16], [40, 12]] as Pt[]) { sujet.peins(trait([[cx + a, cy + r + 8], [cx + a + 8, cy], [cx + a + 2, cy - r - 8]], k), "feuilleSombre", { dans: f, bord: 2 }); for (const b of [-50, 8, 56]) { sujet.peins(rect(cx + a - 6, cy + b, 24, 4, 1), "collineProche", { dans: f, bord: 1.6 }); sujet.peins(union(rond(cx + a + 24, cy + b + 12, 21, 6, 0.6), rond(cx + a - 12, cy + b + 10, 19, 6, -0.7)), "feuille", { dans: f, bord: 2 }); } }
      sujet.peins(union(rect(cx - 3, cy - r, 6, 2 * r, 1), rect(cx - r, cy - 3, 2 * r, 6, 1)), "bois", { dans: f, bord: 2 });
    }

    /* tatamis : lattes de paille et bordures, vers un point de fuite */
    const S = (x: number, y: number): Pt => [vx + (x - vx) * ((y - vy) / (ys - vy)), y], tatami = rect(-60, ys, w + 120, bas - ys, 0), B = L ? 900 : 540;
    sujet.peins(tatami, "paille"); sujet.peins(tatami, "tilleul", { opacite: 0.3 }); sujet.peins(tatami, "sableClair", { opacite: 0.16 });
    { const r = hasard(9), t: Forme[] = []; for (let y = ys + 12; y < h; y += 13) for (let k = 0; k < 3; k++) t.push(rect(r() * w, y, 90 + r() * 160, 3, 1)); sujet.peins(union(...t), "boisClair", { dans: tatami, opacite: 0.4, bord: 1.8 }); }
    const large = L ? 360 : 330, rangs = L ? [1, 1.42, 2.1, 3] : [1, 1.55, 2.4, 3.6], yk = (k: number) => vy + (ys - vy) * k, lisieres: Forme[] = [];
    for (let i = -4; i < 5; i++) { const X = B + (i + 0.5) * large; lisieres.push(poly([S(X - 5, ys), S(X + 5, ys), S(X + 5, bas), S(X - 5, bas)], 0)); for (const [j, k] of rangs.entries()) if (j && (i + j) % 2) { const [a] = S(X, yk(k)), [b] = S(X + large, yk(k)); lisieres.push(rect(a, yk(k) - 2, b - a, 5 + k * 1.5, 1)); } }
    sujet.peins(union(...lisieres), "rideau", { dans: tatami, opacite: 0.75, bord: 2 });
    // clair de lune près du jardin, puis plinthe
    sujet.peins(poly([S(O.x + 30, ys), S(O.d - 40, ys), [S(O.d - 40, ys)[0] + (L ? 20 : 30), ys + (L ? 120 : 150)], [S(O.x + 30, ys)[0] - (L ? 90 : 90), ys + (L ? 120 : 150)]], 4), "lampeVive", { dans: tatami, opacite: 0.4, bord: 8 });
    sujet.peins(rect(-20, ys - 7, w + 40, 14, 2), "bois"); sujet.peins(rect(-20, ys - 7, w + 40, 5, 1), "boisClair", { bord: 2, opacite: 0.8 });

    /* meubles et objets */
    if (L) {
      commode(sujet, 158, 812, 210, 132); telephone(sujet, 160, 676, 0.92);
      lampe(avant, sujet, 1660, 860, 1.1); sac(avant, 1452, 886, 0.9);
      coussin(avant, 420, 924, 0.86, "lueur", "rose", "nuitBas"); coussin(avant, 1190, 924, 0.86, "lueur", "rose", "nuitBas");
      tableBasse(avant, 820, 1150, 900, 136);
      theiere(avant, 560, 984, 1); tasse(avant, 760, 992, 1, "cielClair", "tuile"); vapeur(avant, 760, 896); mandarines(avant, 936, 988, 1); tasse(avant, 1112, 992, 1, "rose", "corail"); vapeur(avant, 1112, 896);
    } else {
      commode(avant, 930, 1052, 176, 132); telephone(avant, 928, 916, 0.86);
      lampe(avant, sujet, 146, 1206, 0.9); sac(avant, 760, 1206, 0.94);
      coussin(avant, 420, 1210, 0.92, "lueur", "rose", "nuitBas"); tableBasse(avant, 540, 1580, 920, 142);
      theiere(avant, 262, 1408, 1); tasse(avant, 462, 1416, 1, "cielClair", "tuile"); vapeur(avant, 462, 1320); mandarines(avant, 640, 1410, 1); tasse(avant, 820, 1416, 1, "rose", "corail"); vapeur(avant, 820, 1320);
      coussin(avant, 640, 1800, 1.18, "lueur", "rose", "nuitBas");
    }
    allege([ciel, lointain, sujet, avant]);
  },
};
