/** Galerie marchande couverte, en journée. Une verrière verte, des boutiques de chaque côté, des bannières. Aucune écriture. */
import { amas, courbe, poly, rect, rond, trait, union, type Forme, type Pt } from "../lib/formes.ts";
import { buisson, feuillage, nuage } from "../lib/objets.ts";
import type { Couleur } from "../lib/palette.ts";
import type { Plan } from "../lib/plan.ts";
import { allege, type Scene } from "../lib/scene.ts";

/** Anneau : le contour intérieur tourne à l'envers, il reste donc vide. */
const anneau = (x: number, y: number, r: number, e: number): Forme => [rond(x, y, r)[0]!, [...rond(x, y, r - e)[0]!].reverse()];

/* Fruits et légumes. Origine : milieu de la base, environ 40 de large. */

type Etal = (p: Plan, x: number, y: number, s: number) => void;

const feuille = (p: Plan, x: number, y: number, s: number, a: number, c: Couleur = "feuille") => p.en(x, y, s, () => {
  const [u, v] = [Math.sin(a), -Math.cos(a)]; p.peins(rond(u * 24, v * 24, 9, 26, a), c, { bord: 1.8 });
});

const pomme: Etal = (p, x, y, s) => p.en(x, y, s, () => {
  const f = union(rond(-7, -19, 15, 19), rond(7, -19, 15, 19));
  p.peins(f, "vermillon", { bord: 1.8 }); p.peins(rond(14, -14, 11, 18), "vermillonSombre", { dans: f, opacite: 0.75, bord: 1.8 });
  p.peins(rond(-10, -26, 4, 7, 0.4), "vermillonClair", { bord: 1.4 }); p.peins(trait([[0, -34], [4, -45]], 4, 3), "boisSombre", { bord: 1.2 });
});
const mandarine: Etal = (p, x, y, s) => p.en(x, y, s, () => {
  const f = rond(0, -16, 20, 17);
  p.peins(f, "ambre", { bord: 1.8 }); p.peins(rond(14, -9, 13, 14), "vermillonClair", { dans: f, opacite: 0.6, bord: 1.8 });
  p.peins(rond(-7, -23, 5, 3.5), "lampe", { bord: 1.3 }); p.peins(rond(3, -30, 5, 3.4), "feuilleSombre", { bord: 1.2 });
});
const raisin: Etal = (p, x, y, s) => p.en(x, y, s, () => {
  p.peins(trait([[0, -50], [3, -66]], 5, 4), "bois", { bord: 1.3 });
  for (const [i, [a, b]] of ([[-17, -46], [0, -50], [17, -46], [-10, -33], [9, -33], [-18, -34], [19, -32], [0, -20], [-9, -20], [10, -18], [1, -8]] as Pt[]).entries()) { p.peins(rond(a, b, 10), i % 2 ? "lueur" : "nuitBas", { bord: 1.6 }); p.peins(rond(a - 3, b - 3, 2.6), "rose", { bord: 1, opacite: 0.8 }); }
});
const banane: Etal = (p, x, y, s) => p.en(x, y, s, () => {
  for (const [a, b, c] of [[-36, -34, "taxi"], [-33, -19, "lampe"], [-22, -6, "citron"]] as [number, number, Couleur][]) {
    p.peins(trait([[27, -46], [26 + (b + 34) * 0.2, -26 + (b + 34) * 0.35], [6, -15 + (b + 34) * 0.32], [a, b]], 17, 9), c, { bord: 1.6 }); p.peins(rond(a, b, 4.5, 4), "boisSombre", { bord: 1.2 });
  }
  p.peins(rect(20, -60, 14, 19, 4), "bois", { bord: 1.5 });
});
const tomate: Etal = (p, x, y, s) => p.en(x, y, s, () => {
  const f = rond(0, -16, 21, 17);
  p.peins(f, "corail", { bord: 1.8 }); p.peins(rond(13, -9, 14, 14), "vermillon", { dans: f, opacite: 0.8, bord: 1.8 });
  p.peins(union(trait([[-10, -31], [10, -29]], 4), trait([[0, -36], [0, -24]], 4)), "feuilleSombre", { bord: 1.2 });
});
const chou: Etal = (p, x, y, s) => p.en(x, y, s, () => {
  p.peins(amas([[-22, -20, 20], [22, -20, 20], [0, -30, 29]]), "feuille", { bord: 2 }); p.peins(amas([[-10, -26, 20], [12, -28, 19]]), "feuilleClaire", { bord: 2 });
  p.peins(rond(0, -30, 14, 13), "tilleul", { bord: 2 }); for (const a of [-0.8, 0, 0.8]) p.peins(trait([[0, -10], [Math.sin(a) * 26, -10 - Math.cos(a) * 34]], 3, 2), "creme", { bord: 1.2, opacite: 0.75 });
});
const potiron: Etal = (p, x, y, s) => p.en(x, y, s, () => {
  const f = union(rond(-14, -22, 20, 22), rond(14, -22, 20, 22), rond(0, -22, 18, 24));
  p.peins(f, "feuilleSombre", { bord: 2 }); for (const a of [-20, -7, 7, 20]) p.peins(trait([[a * 0.4, -44], [a, -22], [a * 0.5, 0]], 3.5), "feuille", { dans: f, bord: 1.5 });
  p.peins(rect(-5, -54, 10, 13, 3), "boisClair", { bord: 1.5 });
});
const aubergine: Etal = (p, x, y, s) => p.en(x, y, s, () => {
  const f = courbe([[-15, -8], [-16, -30], [-7, -58], [7, -58], [16, -30], [15, -8], [0, 0]]);
  p.peins(f, "nuitBas", { bord: 1.8 }); p.peins(trait([[-7, -44], [-9, -16]], 4, 3), "lueur", { dans: f, bord: 1.4 });
  p.peins(poly([[-11, -52], [11, -52], [6, -66], [-6, -66]], 3), "feuilleSombre", { bord: 1.5 });
});
const carotte: Etal = (p, x, y, s) => p.en(x, y, s, () => {
  for (const a of [-0.4, 0, 0.4]) feuille(p, 0, -52, 0.7, a, a ? "feuille" : "feuilleClaire");
  p.peins(poly([[-12, -58], [12, -58], [4, 0], [-4, 0]], 5), "vermillonClair", { bord: 1.8 }); for (const b of [-44, -30, -18]) p.peins(rect(-8, b, 9, 3, 1), "vermillon", { bord: 1.1, opacite: 0.8 });
});
const radis: Etal = (p, x, y, s) => p.en(x, y, s, () => {
  for (const a of [-0.55, 0.55, -0.2, 0.2]) feuille(p, 0, -74, 1, a, Math.abs(a) > 0.3 ? "feuilleSombre" : "feuille");
  const f = courbe([[-13, -76], [13, -76], [15, -40], [7, -8], [0, 0], [-7, -8], [-15, -40]]);
  p.peins(f, "blanc", { bord: 1.8 }); p.peins(rect(5, -80, 14, 80, 2), "nuageOmbre", { dans: f, bord: 1.8 }); p.peins(rect(-16, -80, 32, 13, 2), "tilleul", { dans: f, opacite: 0.7, bord: 1.8 });
});

/** Cageot garni. Origine : milieu du bas ; les produits dépassent. `rangs` : nombre de produits par rang, du fond vers l'avant. */
function cageot(p: Plan, x: number, y: number, l: number, quoi: Etal, s: number, rangs: number[], h = 44, leve = 24) {
  p.en(x, y, 1, () => {
    p.peins(rect(-l / 2 + 5, -h - 18, l - 10, 30, 4), "boisSombre");
    rangs.forEach((n, r) => { const d = (l - 22) / Math.max(...rangs); for (let i = 0; i < n; i++) quoi(p, (i - (n - 1) / 2) * d, -h + 9 - (rangs.length - 1 - r) * leve, s); });
    p.peins(rect(-l / 2, -h, l, h, 4), "boisClair"); p.peins(rect(-l / 2, -h * 0.55, l, 5, 1), "bois", { bord: 1.8 }); p.peins(union(rect(-l / 2, -h, 13, h, 3), rect(l / 2 - 13, -h, 13, h, 3)), "bois", { bord: 2 });
    p.peins(rect(-21, -h + 7, 42, 25, 3), "blanc", { bord: 1.8 }); p.peins(rect(-13, -h + 16, 26, 6, 2), "corail", { bord: 1.4 });
  });
}

/* Pains */

const miche: Etal = (p, x, y, s) => p.en(x, y, s, () => { const f = rond(0, -14, 25, 15); p.peins(f, "bois", { bord: 1.8 }); p.peins(rond(-2, -18, 20, 10), "boisClair", { dans: f, bord: 1.8 }); for (const a of [-6, 0, 6]) p.peins(rond(a, -20, 1.8), "creme", { bord: 1 }); });
const mie: Etal = (p, x, y, s) => p.en(x, y, s, () => { const f = union(rect(-23, -40, 46, 40, 5), rond(-11, -41, 14, 10), rond(11, -41, 14, 10)); p.peins(f, "bois", { bord: 1.8 }); p.peins(union(rect(-17, -36, 34, 31, 4), rond(-9, -38, 9, 7), rond(9, -38, 9, 7)), "creme", { bord: 1.8 }); });
const croissant: Etal = (p, x, y, s) => p.en(x, y, s, () => {
  const f = courbe([[-34, -4], [-28, -20], [-12, -32], [12, -32], [28, -20], [34, -4], [22, -8], [8, -14], [-8, -14], [-22, -8]]);
  p.peins(f, "ambre", { bord: 1.8 }); for (const a of [-20, -7, 7, 20]) p.peins(trait([[a * 0.6, -8], [a * 1.1, -34]], 3.5), "bois", { dans: f, bord: 1.4 });
});
const melon: Etal = (p, x, y, s) => p.en(x, y, s, () => { const f = courbe([[-27, -2], [-24, -20], [0, -32], [24, -20], [27, -2], [0, 0]]); p.peins(f, "paille", { bord: 1.8 }); for (const a of [-14, 0, 14]) p.peins(union(trait([[a - 14, 0], [a + 10, -34]], 3), trait([[a + 14, 0], [a - 10, -34]], 3)), "bois", { dans: f, bord: 1.2 }); });

/* Fleurs */

const rose: (c: Couleur, o: Couleur) => Etal = (c, o) => (p, x, y, s) => p.en(x, y, s, () => { p.peins(amas([[-7, -3, 10], [7, -3, 10], [0, 6, 10], [0, -8, 10]]), c, { bord: 1.8 }); p.peins(rond(1, -1, 7), o, { bord: 1.6 }); p.peins(rond(-1, -3, 3.4), c, { bord: 1.2 }); });
const petales: (c: Couleur, o: Couleur, n?: number) => Etal = (c, o, n = 7) => (p, x, y, s) => p.en(x, y, s, () => { p.peins(union(...Array.from({ length: n }, (_, i) => { const t = (i / n) * 6.283; return rond(Math.cos(t) * 12, Math.sin(t) * 12, 9, 5.5, t); })), c, { bord: 1.7 }); p.peins(rond(0, 0, 7.5), o, { bord: 1.5 }); });
const tulipe: (c: Couleur, o: Couleur) => Etal = (c, o) => (p, x, y, s) => p.en(x, y, s, () => { const f = courbe([[-13, -14], [-6, -8], [0, -18], [6, -8], [13, -14], [12, 6], [0, 14], [-12, 6]]); p.peins(f, c, { bord: 1.7 }); p.peins(rond(9, 2, 7, 14), o, { dans: f, opacite: 0.75, bord: 1.7 }); });

/** Seau de fleurs coupées. Origine : milieu de la base. */
function seau(p: Plan, x: number, y: number, s: number, fleur: Etal, c: Couleur, o: Couleur) {
  p.en(x, y, s, () => {
    feuillage(p, [[-36, -108, 28], [36, -108, 28], [0, -122, 36]], ["feuilleSombre", "feuille", "feuilleClaire"]);
    for (const [a, b] of [[-46, -122], [44, -126], [-22, -150], [18, -156], [-4, -124], [-32, -98], [28, -98], [-2, -178]] as Pt[]) fleur(p, a, b, 1.2);
    const f = poly([[-42, -84], [42, -84], [32, 0], [-32, 0]], 6);
    p.peins(f, c); p.peins(poly([[16, -88], [48, -88], [38, 4], [12, 4]], 3), o, { dans: f, opacite: 0.7 }); p.peins(rect(-47, -92, 94, 14, 6), o, { bord: 2 });
    p.peins(rect(-44, -48, 88, 7, 1), "blanc", { dans: f, opacite: 0.55, bord: 1.8 });
  });
}

/* Boutiques, vues de face. Origine : milieu du seuil. Hauteur : 600. */

/** Auvent rayé à festons. Origine : milieu du bord haut. */
function auvent(p: Plan, x: number, y: number, l: number, h: number, c: Couleur, ombre: Couleur, n: number) {
  const g = x - l / 2, pas = l / n, e = 24;
  p.peins(union(poly([[g + e, y], [g + l - e, y], [g + l, y + h], [g, y + h]], 4), ...Array.from({ length: n }, (_, i) => rond(g + (i + 0.5) * pas, y + h, pas * 0.5, 23))), "blanc");
  for (let i = 0; i < n; i += 2) {
    const a = (t: number) => g + e + ((l - 2 * e) * t) / n;
    p.peins(union(poly([[a(i), y], [a(i + 1), y], [g + (i + 1) * pas, y + h], [g + i * pas, y + h]], 3), rond(g + (i + 0.5) * pas, y + h, pas * 0.5, 23)), c);
    p.peins(union(rond(g + (i + 0.5) * pas, y + h + 1, pas * 0.48, 21)), ombre, { opacite: 0.6 });
  }
  p.peins(rect(g + e - 8, y - 9, l - 2 * e + 16, 17, 5), "bois");
}

/** Bandeau de façade avec une image, jamais un mot. */
function bandeau(p: Plan, l: number, c: Couleur, o: Couleur, image: () => void, fond: Couleur = "creme") {
  p.peins(rect(-l / 2, -610, l, 92, 8), c); p.peins(rect(-l / 2, -536, l, 18, 4), o); p.peins(rect(-l / 2 + 8, -604, l - 16, 9, 4), "blanc", { opacite: 0.45, bord: 2 });
  p.peins(rond(0, -566, 41), fond); image();
  for (const a of [-1, 1]) for (const k of [0, 1]) p.peins(rond(a * (l * 0.24 + k * l * 0.13), -566, 11), "creme", { bord: 2 });
}

function ampoule(p: Plan, x: number, y: number, s: number, fil: number) {
  p.en(x, y, s, () => { p.halo(0, 0, 130, "lampe", 0.6); p.peins(rect(-2, -fil, 4, fil - 20, 1), "boisSombre", { bord: 1.2 }); p.peins(courbe([[-38, -8], [-24, -28], [0, -36], [24, -28], [38, -8], [0, -4]]), "vermillon", { bord: 2 }); p.peins(rond(0, 0, 14, 13), "lampeVive", { bord: 2 }); });
}

function primeur(p: Plan, x: number, y: number, s: number, l: number) {
  p.en(x, y, s, () => {
    const g = -l / 2, c3 = l / 3 - 6, X = (i: number) => (i - 1) * (l / 3 - 4), c2 = l / 2 - 8;
    p.peins(rond(14, 2, l * 0.54, 18), "bois", { opacite: 0.35 });
    p.peins(rect(g, -540, l, 540, 5), "bois"); p.peins(rect(g + 20, -420, l - 40, 300, 3), "boisSombre");
    p.peins(rect(g + 26, -400, l - 52, 60, 2), "bois", { opacite: 0.6, bord: 6 });
    for (const a of [-l * 0.27, l * 0.27]) ampoule(p, a, -372, 0.86, 70);
    // trois gradins : deux de légumes, un de fruits
    p.peins(poly([[g + 14, -250], [-g - 14, -250], [-g, 0], [g, 0]], 4), "boisSombre");
    cageot(p, X(0), -236, c3, radis, 0.86, [5]); cageot(p, X(1), -236, c3, chou, 0.98, [2, 3], 44, 34); cageot(p, X(2), -236, c3, carotte, 1.02, [6]);
    cageot(p, X(0), -134, c3, tomate, 0.98, [2, 3]); cageot(p, X(1), -134, c3, aubergine, 0.98, [5]); cageot(p, X(2), -134, c3, potiron, 0.76, [3]);
    cageot(p, -l / 4, -26, c2, pomme, 1.02, [4, 5], 46, 25); cageot(p, l / 4, -26, c2, mandarine, 1.12, [4, 5], 46, 23);
    p.peins(rect(g, -26, l, 26, 3), "bois");
    for (const a of [g, -g - 22]) { p.peins(rect(a, -540, 22, 540, 4), "boisClair"); p.peins(rect(a + 14, -540, 8, 540, 2), "bois", { bord: 2 }); }
    auvent(p, 0, -512, l + 50, 84, "feuille", "feuilleSombre", 11);
    bandeau(p, l + 6, "feuilleSombre", "feuille", () => { radis(p, 0, -536, 0.62); }, "ambre");
  });
}

function boulangerie(p: Plan, x: number, y: number, s: number, l: number) {
  p.en(x, y, s, () => {
    const g = -l / 2, v = l - 172;
    p.peins(rond(14, 2, l * 0.54, 16), "bois", { opacite: 0.35 });
    p.peins(rect(g, -540, l, 540, 5), "tuileRouge"); p.peins(rect(g, -96, l, 96, 3), "bois"); for (let a = g + 34; a < -g - 170; a += 44) p.peins(rect(a, -90, 4, 80, 1), "boisSombre", { opacite: 0.5, bord: 1.8 });
    // vitrine
    p.halo(g + 18 + v / 2, -250, 230, "lampe", 0.4);
    p.peins(rect(g + 12, -424, v + 12, 334, 6), "boisSombre"); const vit = rect(g + 24, -412, v - 12, 310, 4);
    p.peins(vit, "lampeVive"); p.peins(rect(g + 24, -190, v - 12, 90, 4), "lampe", { dans: vit, bord: 10 });
    const cx = g + 18 + v / 2, rang = (b: number, q: Etal, n: number, t: number) => { for (let i = 0; i < n; i++) q(p, cx + (i - (n - 1) / 2) * ((v - 26) / n), b, t); p.peins(rect(g + 24, b, v - 12, 13, 2), "bois"); p.peins(rect(g + 24, b, v - 12, 5, 1), "boisClair", { bord: 1.6 }); };
    const n = Math.round(v / 58);
    rang(-322, mie, n, 1.08); rang(-248, croissant, n - 1, 1.02); rang(-180, melon, n, 1.0); rang(-112, miche, n, 1.05);
    p.peins(poly([[g + 50, -100], [g + 130, -414], [g + 164, -414], [g + 84, -100]], 2), "blanc", { dans: vit, opacite: 0.28, bord: 2 });
    p.peins(rect(g + 8, -100, v + 20, 14, 4), "boisClair");
    // porte vitrée
    const d = -g - 136;
    p.peins(rect(d, -424, 122, 424, 6), "boisSombre"); p.peins(rect(d + 10, -414, 102, 412, 4), "boisClair"); p.peins(rect(d + 24, -398, 74, 250, 5), "lampe", { bord: 2 }); p.peins(poly([[d + 28, -152], [d + 62, -396], [d + 80, -396], [d + 46, -152]], 2), "blanc", { opacite: 0.4, bord: 2 });
    p.peins(rect(d + 16, -220, 8, 60, 3), "paille", { bord: 2 }); p.peins(rect(d + 26, -122, 70, 90, 4), "bois", { opacite: 0.6 });
    auvent(p, 0, -512, l + 44, 84, "ambre", "taxi", 9);
    bandeau(p, l + 6, "bois", "boisSombre", () => croissant(p, 0, -548, 0.98));
  });
}

function fleuriste(p: Plan, x: number, y: number, s: number, l: number) {
  p.en(x, y, s, () => {
    const g = -l / 2, X = (i: number) => (i - 1) * (l / 3 - 10);
    p.peins(rond(14, 4, l * 0.54, 18), "bois", { opacite: 0.35 });
    p.peins(rect(g + 10, -520, l - 20, 516, 5), "collineProche"); p.peins(rect(g + 26, -430, l - 52, 60, 3), "feuilleSombre", { opacite: 0.35, bord: 6 });
    for (let a = g + 60; a < -g - 30; a += 56) p.peins(rect(a, -430, 5, 420, 1), "feuilleSombre", { opacite: 0.28, bord: 2 });
    // gradin
    p.peins(rect(g + 16, -166, l - 32, 166, 4), "bois"); p.peins(rect(g + 8, -178, l - 16, 22, 5), "boisClair"); p.peins(rect(g + 30, -120, l - 60, 120, 3), "boisSombre", { opacite: 0.6 });
    seau(p, X(0), -172, 1.0, petales("citron", "bois", 9), "azur", "tuile"); seau(p, X(1), -172, 1.0, tulipe("corail", "vermillon"), "blanc", "nuageOmbre"); seau(p, X(2), -172, 1.0, rose("rose", "corail"), "menthe", "collineProche");
    for (const a of [g, -g - 20]) { p.peins(rect(a, -540, 20, 540, 4), "blanc"); p.peins(rect(a + 13, -540, 7, 540, 2), "nuageOmbre", { bord: 2 }); }
    seau(p, X(0) + 6, 10, 1.12, rose("vermillonClair", "vermillon"), "pierreClaire", "pierre"); seau(p, X(1), 16, 1.12, petales("blanc", "citron", 8), "corail", "vermillon"); seau(p, X(2) - 6, 10, 1.12, tulipe("lueur", "nuitBas"), "citron", "ambre");
    auvent(p, 0, -512, l + 44, 84, "rose", "corail", 9);
    bandeau(p, l + 6, "corail", "vermillon", () => { p.peins(rond(0, -566, 41), "rose"); petales("blanc", "citron", 7)(p, 0, -566, 1.5); });
  });
}

/** Petite boutique du fond. */
function boutique(p: Plan, x: number, y: number, s: number, l: number, mur: Couleur, a: Couleur, o: Couleur, image: () => void) {
  p.en(x, y, s, () => {
    const g = -l / 2;
    p.peins(rect(g, -540, l, 542, 4), mur); p.peins(rect(g + 22, -400, l - 44, 300, 4), "boisSombre"); p.peins(rect(g + 34, -388, l - 68, 276, 3), "lampe"); p.peins(rect(g + 34, -388, l - 68, 90, 3), "lampeVive", { bord: 6 });
    p.peins(rect(g + 34, -240, l - 68, 14, 2), "bois");
    for (let i = 0, n = Math.floor((l - 90) / 62); i < n; i++) { const X = g + 74 + i * 62; p.peins(rect(X - 19, -292 + (i % 2) * 12, 38, 52 - (i % 2) * 12, 5), (["corail", "menthe", "azur", "ambre"] as const)[i % 4]!, { bord: 2 }); p.peins(rect(X - 19, -178 - (i % 3) * 14, 38, 66 + (i % 3) * 14, 5), (["azur", "ambre", "rose", "menthe"] as const)[i % 4]!, { bord: 2 }); }
    auvent(p, 0, -512, l + 40, 92, a, o, 7); bandeau(p, l + 6, a, o, image);
  });
}

/** Enseigne en drapeau, au bout de sa potence. Origine : milieu du haut. */
function enseigne(p: Plan, x: number, y: number, s: number, c: Couleur, o: Couleur, cote: 1 | -1, image: () => void, fond: Couleur = "blanc") {
  p.en(x, y, s, () => {
    p.peins(union(rect(cote > 0 ? -70 : -100, -18, 170, 10, 3), rect(-36, -14, 5, 20, 1), rect(31, -14, 5, 20, 1)), "ardoise", { bord: 1.8 });
    p.peins(rect(-60, 2, 120, 132, 16), c); p.peins(rect(44, 6, 16, 124, 8), o, { opacite: 0.85 }); p.peins(rond(-3, 68, 48), fond); image();
  });
}

const tasse = (p: Plan, x: number, y: number, s: number) => p.en(x, y, s, () => { p.peins(anneau(23, -20, 12, 5), "vermillon", { bord: 1.6 }); p.peins(courbe([[-24, -34], [24, -34], [20, -8], [8, 2], [-8, 2], [-20, -8]]), "vermillon", { bord: 1.8 }); for (const a of [-9, 7]) p.peins(trait([[a, -40], [a + 5, -48], [a, -58]], 4, 2), "boisClair", { bord: 1.2 }); });
const poisson = (p: Plan, x: number, y: number, s: number) => p.en(x, y, s, () => { p.peins(union(rond(-5, 0, 26, 14), poly([[12, 0], [34, -15], [34, 15]], 5)), "rideau", { bord: 1.8 }); p.peins(rond(-18, -3, 3), "blanc", { bord: 1.2 }); });
const livre = (p: Plan, x: number, y: number, s: number) => p.en(x, y, s, () => { p.peins(union(poly([[-28, -16], [-2, -10], [-2, 18], [-28, 12]], 3), poly([[28, -16], [2, -10], [2, 18], [28, 12]], 3)), "rideau", { bord: 1.8 }); });

/** Bannières de tissu suspendues à un câble. */
function bannieres(p: Plan, x: number, y: number, s: number, n: number, pas: number, bout: number, debut = 0) {
  p.en(x, y, s, () => {
    const m = (n - 1) / 2;
    p.peins(trait([[-bout, -26], [0, 6], [bout, -26]], 5), "ardoiseClaire", { bord: 1.3 });
    for (let i = 0; i < n; i++) {
      const [c, o, d] = ([["corail", "vermillon", "blanc"], ["citron", "ambre", "vermillon"], ["azur", "tuile", "blanc"], ["feuilleClaire", "feuille", "blanc"], ["rose", "corail", "blanc"]] as [Couleur, Couleur, Couleur][])[(i + debut) % 5]!, X = (i - m) * pas, Y = 4 - 30 * (((i - m) * pas) / bout) ** 2;
      p.en(X, Y, 1, () => {
        const f = poly([[-46, 0], [46, 0], [44, 172], [0, 146], [-44, 172]], 5);
        p.peins(f, c); p.peins(poly([[22, -4], [50, -4], [48, 180], [20, 160]], 3), o, { dans: f, opacite: 0.55 });
        p.peins(rect(-52, -7, 104, 13, 5), "bois", { bord: 2 });
        if (i % 2) { p.peins(rond(0, 72, 25), d, { bord: 2 }); p.peins(rond(0, 72, 12), c, { bord: 1.8 }); } else petales(d, i ? "citron" : "ambre", 6)(p, 0, 72, 1.65);
        p.peins(rect(-48, 118, 96, 8, 1), d, { dans: f, opacite: 0.85, bord: 1.8 });
      });
    }
  });
}

/** Vélo de ville à panier, appuyé contre le mur. */
function velo(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(0, 2, 170, 10), "bois", { opacite: 0.35 });
    for (const a of [-98, 98]) {
      for (let i = 0; i < 4; i++) { const t = (i * Math.PI) / 4 + 0.3, u = Math.cos(t) * 50, v = Math.sin(t) * 50; p.peins(trait([[a - u, -58 - v], [a + u, -58 + v]], 2.5), "blanc", { bord: 1, opacite: 0.9 }); }
      p.peins(anneau(a, -58, 58, 10), "ardoiseSombre", { bord: 2 }); p.peins(rond(a, -58, 8), "ardoiseClaire", { bord: 2 });
    }
    const cadre: Couleur = "azur";
    p.peins(union(trait([[-98, -58], [-46, -122]], 9), trait([[-98, -58], [-12, -52]], 9), trait([[-12, -52], [-52, -146]], 10), trait([[-12, -52], [66, -118]], 11), trait([[-44, -112], [10, -106], [70, -138]], 9), trait([[98, -58], [62, -170]], 10)), cadre, { bord: 2 });
    p.peins(trait([[-154, -74], [-136, -112], [-98, -128], [-60, -112]], 8), cadre, { bord: 2 });
    p.peins(rond(-12, -52, 15), "ardoiseClaire", { bord: 2 }); p.peins(trait([[-12, -52], [6, -26]], 6), "ardoiseSombre", { bord: 1.6 }); p.peins(rect(-6, -28, 28, 8, 3), "ardoiseSombre", { bord: 1.6 });
    p.peins(courbe([[-88, -160], [-50, -164], [-18, -156], [-26, -144], [-56, -142], [-86, -146]]), "boisSombre");
    p.peins(trait([[62, -168], [50, -186], [22, -184]], 8), "ardoiseClaire", { bord: 2 }); p.peins(rect(10, -190, 24, 12, 5), "boisSombre", { bord: 2 });
    p.peins(trait([[104, -150], [136, -232]], 17, 13), "boisClair", { bord: 2 }); for (const t of [0.35, 0.6, 0.85]) p.peins(trait([[98 + 32 * t, -152 - 82 * t], [112 + 32 * t, -142 - 82 * t]], 4), "creme", { bord: 1.4 });
    feuille(p, 98, -170, 1, -0.35); feuille(p, 86, -168, 0.85, -0.7);
    const panier = poly([[74, -172], [150, -172], [138, -110], [84, -110]], 6);
    p.peins(panier, "paille");
    for (let i = 1; i < 5; i++) p.peins(trait([[74 + i * 15, -172], [84 + i * 11, -110]], 3), "bois", { dans: panier, bord: 1.4, opacite: 0.8 });
    p.peins(rect(70, -178, 84, 10, 4), "boisClair", { bord: 2 });
  });
}

export const scene: Scene = {
  dessine({ ciel, lointain, sujet, avant }, format) {
    const L = format === "paysage", { w, h } = ciel;
    // point de fuite au bout de la galerie ; k : 1 tout près, 0 au loin
    const [vx, vy] = L ? [770, 520] : [545, 700], [A, Ys, R, F] = L ? [900, 330, 420, 560] : [740, 430, 560, 560], fin = L ? 0.14 : 0.13;
    const P = (X: number, Y: number, k: number): Pt => [vx + X * k, vy + Y * k];
    const pan = (X: number, Y0: number, Y1: number, k0: number, k1: number, r = 3): Forme => poly([P(X, Y0, k0), P(X, Y0, k1), P(X, Y1, k1), P(X, Y1, k0)], r);
    const arche = (k: number): Pt[] => Array.from({ length: 13 }, (_, i): Pt => { const t = Math.PI * (i / 12); return P(-Math.cos(t) * A, -Ys - Math.sin(t) * R, k); });
    const seuil = vy + F * fin;

    // le jour, au bout et par la verrière
    ciel.peins(rect(-20, -20, w + 40, seuil + 60, 0), "cielClair");
    ciel.peins(rect(-20, -20, w + 40, L ? 150 : 250, 0), "ciel", { opacite: 0.75, bord: 26 });
    ciel.halo(vx, vy - 10, L ? 260 : 240, "lampeVive", 0.8);
    if (L) { nuage(ciel, 520, 150, 0.8); nuage(ciel, 1290, 120, 0.95, true); nuage(ciel, 800, 330, 0.4); }
    else { nuage(ciel, 250, 190, 0.95); nuage(ciel, 860, 270, 0.85, true); nuage(ciel, 600, 420, 0.42); }
    ciel.peins(courbe([[vx - 240, seuil - 40], [vx - 90, seuil - 64], [vx + 40, seuil - 46], [vx + 230, seuil - 66], [vx + 230, seuil + 40], [vx - 240, seuil + 40]]), "collineProche");
    for (const a of [-86, -30, 40, 96]) buisson(ciel, vx + a, seuil + 8, 0.24);

    // verrière : reflets, pannes, arcs
    for (const [a, b, k0, k1] of [[2.5, 2.75, 0.2, 1.3], [1.85, 1.95, 0.25, 1.2], [0.75, 0.95, 0.2, 1.3], [0.5, 0.56, 0.3, 1.3]] as [number, number, number, number][]) {
      const q = (t: number, k: number) => P(Math.cos(t) * A, -Ys - Math.sin(t) * R, k);
      lointain.peins(poly([q(a, k0), q(b, k0), q(b, k1), q(a, k1)], 2), "blanc", { opacite: 0.3, bord: 3 });
    }
    for (let i = 1; i < 8; i++) { const t = (Math.PI * i) / 8; lointain.peins(trait([P(Math.cos(t) * A, -Ys - Math.sin(t) * R, fin), P(Math.cos(t) * A, -Ys - Math.sin(t) * R, 1.6)], 3, 22), i === 4 ? "feuilleSombre" : "collineProche", { bord: 2, opacite: 0.95 }); }
    for (const k of [fin, 0.18, 0.24, 0.33, 0.46, 0.65, 0.92]) {
      const e = 4 + 40 * k;
      lointain.peins(trait(arche(k), e), "collineProche", { bord: Math.min(2.6, 1 + k * 4) }); lointain.peins(trait(arche(k).map(([x, y]): Pt => [x, y - e * 0.2]), e * 0.4), "menthe", { bord: Math.min(2.6, 1 + k * 3) });
    }

    // étages des immeubles, en fuite
    const murs: [number, number, Couleur, Couleur][] = [[fin, 0.19, "mur", "tuile"], [0.19, 0.27, "creme", "tuileRouge"], [0.27, 0.4, "tuileRouge", "bois"], [0.4, 0.66, "creme", "bois"], [0.66, 1.5, "mur", "tuile"]];
    for (const c of [-1, 1]) for (const [i, [k0, k1, m, cadre]] of murs.entries()) {
      const X = c * A, ton = c > 0 && i % 2 ? "mur" : c > 0 && i !== 2 ? "creme" : m, D = (t: number) => 1 / (1 / k0 + (1 / k1 - 1 / k0) * t);
      lointain.peins(pan(X, -Ys, F + 30, k0, k1 * 1.01, 1), ton); lointain.peins(pan(X, -Ys, -Ys + 46, k0, k1, 1), "sableOmbre", { bord: 2 }); lointain.peins(pan(X, -Ys - 10, -Ys + 14, k0, k1, 1), "collineProche", { bord: 2 });
      lointain.peins(pan(X, -Ys, F, D(0.96), k1, 1), "bois", { opacite: 0.5, bord: 2 });
      for (const [a, b] of i > 3 ? [[0.16, 0.42], [0.58, 0.84]] : [[0.18, 0.46], [0.58, 0.86]]) {
        const [u, v] = [D(a!), D(b!)], [y0, y1] = [-Ys + 82, -Ys + 220], z = D((a! + b!) / 2);
        lointain.peins(pan(X, y0 - 12, y1 + 12, u * 0.985, v * 1.015, 2), cadre, { bord: 2 }); lointain.peins(pan(X, y0, y1, u, v, 1), "ciel", { bord: 1.8 }); lointain.peins(pan(X, y0, y0 + 50, u, v, 1), "cielClair", { bord: 2 });
        lointain.peins(pan(X, y0, y1, z * 0.985, z * 1.015, 1), cadre, { bord: 1.6 });
        if (i > 1) { lointain.peins(pan(X, y1 + 10, y1 + 42, u * 0.97, v * 1.03, 2), "bois", { bord: 2 }); for (const t of [0.15, 0.4, 0.65, 0.88]) { const kk = D(a! + (b! - a!) * t), [x, y] = P(X, y1 + 2, kk); lointain.peins(rond(x, y, 24 * kk, 20 * kk), "feuille", { bord: 2 }); lointain.peins(rond(x, y - 8 * kk, 11 * kk), (["corail", "citron", "rose", "blanc"] as const)[Math.round(t * 5) % 4]!, { bord: 1.6 }); } }
      }
    }

    // sol : pavage clair, allée centrale à losanges
    sujet.peins(rect(-20, seuil, w + 40, h - seuil + 20, 0), "sable");
    const al = (X: number) => [P(-X, F, fin), P(X, F, fin), P(X, F, 4), P(-X, F, 4)] as Pt[];
    sujet.peins(poly(al(330), 1), "sableOmbre", { opacite: 0.8 }); sujet.peins(poly(al(300), 1), "creme");
    const kmax = (h - vy) / F + 0.3;
    for (let z = 1 / kmax; z < 1 / fin; z += 0.2) { const k = 1 / z; sujet.peins(rect(-20, vy + F * k, w + 40, 2 + k * 3, 1), "sableOmbre", { opacite: 0.6, bord: 2 }); }
    for (let z = 1 / kmax + 0.02, i = 0; z < 1 / fin; z += 0.4, i++) { const k = 1 / z, k0 = 1 / (z + 0.13), k1 = 1 / Math.max(0.1, z - 0.13); sujet.peins(poly([P(0, F, k0), P(105, F, k), P(0, F, k1), P(-105, F, k)], 2), i % 2 ? "tuileRouge" : "ambre", { opacite: 0.55, bord: Math.min(2.6, 1 + k * 2) }); }
    for (const X of [-620, 620]) sujet.peins(trait([P(X, F, fin), P(X, F, kmax)], 2, 7), "sableOmbre", { opacite: 0.6, bord: 2 });

    // boutiques, du fond vers l'avant
    const ronde = (c: Couleur) => (p: Plan, x: number, y: number) => p.peins(rond(x, y, 22), c, { bord: 2 });
    for (const [x, y, s, l, m, a, o, im] of (L
      ? [[646, 640, 0.2, 330, "mur", "azur", "tuile", 0], [900, 640, 0.2, 330, "creme", "corail", "vermillon", 0], [604, 676, 0.3, 380, "creme", "menthe", "collineProche", 1], [950, 676, 0.3, 380, "mur", "azur", "tuile", 2], [548, 742, 0.46, 420, "tuileRouge", "corail", "vermillon", 3]]
      : [[446, 806, 0.19, 330, "mur", "azur", "tuile", 0], [646, 806, 0.19, 330, "creme", "corail", "vermillon", 0], [416, 846, 0.29, 400, "tuileRouge", "corail", "vermillon", 3], [690, 846, 0.29, 400, "mur", "azur", "tuile", 2]]) as [number, number, number, number, Couleur, Couleur, Couleur, number][])
      boutique(sujet, x, y, s, l, m, a, o, () => { if (im === 0) ronde(o)(sujet, 0, -566); else if (im === 1) livre(sujet, 0, -566, 0.95); else if (im === 2) poisson(sujet, 0, -566, 1); else tasse(sujet, -2, -550, 1); });
    // bannières
    if (L) { bannieres(sujet, vx, 414, 0.2, 5, 118, 640, 2); bannieres(sujet, vx, 318, 0.42, 5, 128, 526, 1); bannieres(sujet, vx, 78, 0.92, 7, 178, 1180); }
    else { bannieres(sujet, vx, 560, 0.22, 5, 118, 470, 2); bannieres(sujet, vx, 416, 0.48, 5, 128, 330, 1); bannieres(sujet, vx, 156, 1.0, 5, 196, 620); }

    if (L) {
      boulangerie(sujet, 1176, 838, 0.84, 440); enseigne(sujet, 938, 392, 0.74, "bois", "boisSombre", 1, () => croissant(sujet, -3, 86, 1.15));
      primeur(sujet, 236, 912, 0.95, 580); enseigne(sujet, 590, 420, 0.82, "feuille", "feuilleSombre", -1, () => { radis(sujet, -3, 106, 0.72); }, "ambre");
      fleuriste(avant, 1626, 962, 0.98, 420);
      velo(avant, 716, 1010, 1.08);
      cageot(avant, 150, 1084, 280, potiron, 1.2, [2, 3], 62, 40); cageot(avant, 424, 1056, 206, banane, 1.22, [2, 2], 54, 34);
    } else {
      boulangerie(sujet, 884, 985, 0.84, 450); enseigne(sujet, 652, 532, 0.7, "bois", "boisSombre", 1, () => croissant(sujet, -3, 86, 1.15));
      primeur(sujet, 196, 1010, 0.93, 500);
      velo(avant, 330, 1280, 1.15);
      fleuriste(avant, 868, 1620, 0.98, 430);
      cageot(avant, 200, 1560, 290, banane, 1.6, [2, 2], 66, 46); cageot(avant, 230, 1850, 380, potiron, 1.6, [2, 3], 84, 52);
    }
    allege([ciel, lointain, sujet, avant]);
  },
};
