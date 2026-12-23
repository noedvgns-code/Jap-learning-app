/** Fête d'été, la nuit. Tour de bois et son tambour, stands à auvents rayés, lanternes, feux d'artifice, baquets de poissons rouges et de ballons à eau. Aucune écriture. */
import { amas, courbe, lisse, poly, rect, rond, trait, union, type Forme, type Pt } from "../lib/formes.ts";
import { bande } from "../lib/objets.ts";
import type { Couleur } from "../lib/palette.ts";
import type { Plan } from "../lib/plan.ts";
import { allege, type Scene } from "../lib/scene.ts";
import { ampoules, anneau, fumee, lampion } from "../yatai/scene.ts";

/* Ciel */

/** Feu d'artifice en fleur : deux couronnes de pétales et un cœur clair. */
function fleur(p: Plan, x: number, y: number, r: number, c: Couleur, c2: Couleur, n = 16, d = 0) {
  p.halo(x, y, r * 1.5, c, 0.42);
  const at = (t: number, k: number): Pt => [x + Math.cos(t) * k * r, y + Math.sin(t) * k * r + k * k * r * 0.06], e = r / 130;
  for (let i = 0; i < n; i++) {
    const t = d + (i * Math.PI * 2) / n, u = t + Math.PI / n, long = i % 2 ? 0.93 : 1;
    p.peins(trait([at(t, 0.5), at(t, 0.68), at(t, 0.86 * long)], 4 * e, 10 * e), c, { bord: 1.8 }); p.peins(rond(...at(t, 0.99 * long), 7.5 * e), "lampeVive", { bord: 1.7 });
    if (i % 2) p.peins(trait([at(t, 0.2), at(t, 0.42)], 4 * e, 8.5 * e), c2, { bord: 1.8 }); else p.peins(rond(...at(t, 0.36), 6 * e), "lampe", { bord: 1.7 });
    p.peins(rond(...at(u, 0.74), 4.5 * e), c2, { bord: 1.5 });
  }
  p.peins(rond(x, y, r * 0.11), "lampeVive", { bord: 2 });
}

/** Feu en boule de points. */
function boule(p: Plan, x: number, y: number, r: number, c: Couleur, c2: Couleur) {
  p.halo(x, y, r * 1.5, c, 0.38);
  for (const [k, n, q] of [[1, 18, 0.075], [0.72, 13, 0.068], [0.42, 8, 0.06]] as [number, number, number][]) for (let i = 0; i < n; i++) { const t = (i * Math.PI * 2) / n + k; p.peins(rond(x + Math.cos(t) * r * k, y + Math.sin(t) * r * k, r * q), k === 0.72 ? c2 : c, { bord: 1.7 }); }
  p.peins(rond(x, y, r * 0.1), "lampeVive", { bord: 1.8 });
}

/** Une rangée de lanternes sur sa corde. */
function guirlande(p: Plan, a: Pt, b: Pt, creux: number, n: number, s: number, fond: Plan, d = 0) {
  p.peins(trait([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + creux], b], 4), "ardoiseClaire", { bord: 1.3 });
  for (let i = 1; i <= n; i++) { const t = i / (n + 0.6); lampion(p, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + creux * 4 * t * (1 - t) * 0.94, s, false, (i + d) % 2 === 0, 8, fond); }
}

/* La tour */

/** Grand tambour couché sur son chevalet, vu de trois quarts, une baguette dressée. Origine : milieu du bas. */
function tambour(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(union(trait([[-34, 2], [-10, -46]], 13), trait([[66, 2], [46, -46]], 13), rect(-46, -14, 124, 11, 3)), "boisSombre");
    const f = courbe([[-30, -138], [10, -146], [50, -140], [74, -124], [82, -84], [74, -44], [50, -30], [10, -24], [-30, -30]]);
    p.peins(f, "vermillon"); p.peins(courbe([[-40, -56], [20, -50], [90, -62], [90, -10], [-40, -10]]), "vermillonSombre", { dans: f, opacite: 0.85 }); p.peins(trait([[-6, -128], [26, -132], [56, -124]], 9, 5), "vermillonClair", { dans: f, bord: 2 });
    for (const [a, r] of [[18, 48], [52, 44]] as Pt[]) for (let i = -3; i <= 3; i++) p.peins(rond(a + 12 - i * i * 1.3, -84 + i * r * 0.36, 3), "lampe", { bord: 1.3 });
    p.peins(rond(-30, -84, 41, 58), "vermillonSombre"); p.peins(rond(-33, -84, 36, 52), "creme"); p.peins(rond(-38, -92, 22, 34), "blanc", { opacite: 0.8, bord: 6 });
    for (let i = 0; i < 16; i++) { const t = (i * Math.PI) / 8; p.peins(rond(-31 + Math.cos(t) * 37, -84 + Math.sin(t) * 53.5, 3), "lampe", { bord: 1.3 }); }
    p.peins(union(trait([[-104, -122], [-52, -92]], 9, 7), trait([[-108, -66], [-56, -72]], 9, 7)), "boisClair", { bord: 1.8 }); p.peins(union(rond(-51, -91, 6), rond(-55, -72, 6)), "paille", { bord: 1.8 });
  });
}

/** Tenture rayée rouge et blanc, bord en feston. */
function raye(p: Plan, x: number, y: number, l: number, h: number, n: number, c: Couleur, ombre: Couleur) {
  const f = poly([[x, y], [x + l, y], ...Array.from({ length: n * 2 + 1 }, (_, i): Pt => [x + l - (i * l) / (n * 2), y + h - (i % 2 ? 0 : 7)])], 4);
  const g = poly([[x + 2.5, y + 2], [x + l - 2.5, y + 2], ...Array.from({ length: n * 2 + 1 }, (_, i): Pt => [x + l - 2.5 - (i * (l - 5)) / (n * 2), y + h - 3 - (i % 2 ? 0 : 7)])], 4);
  p.peins(f, "blanc"); for (let i = 0; i < n; i += 2) p.peins(rect(x + (i * l) / n, y - 4, l / n, h + 10, 0), c, { dans: g, bord: 1.8 });
  p.peins(rect(x + l * 0.8, y - 4, l * 0.24, h + 10, 0), ombre, { dans: g, opacite: 0.28, bord: 3 });
}

/** Origine : milieu du bas. 320 de large, 590 de haut. */
function tour(p: Plan, x: number, y: number, s: number, fond: Plan) {
  fond.halo(x, y - 370 * s, 330 * s, "ambre", 0.5);
  p.en(x, y, s, () => {
    p.peins(rond(6, 2, 190, 18), "nuit", { opacite: 0.45 });
    // pieds et croisillons
    for (const a of [-84, 72]) p.peins(rect(a, -236, 12, 232, 2), "boisSombre");
    p.peins(union(trait([[-132, -12], [120, -196]], 10), trait([[132, -12], [-120, -196]], 10)), "boisSombre"); p.peins(rect(-140, -112, 280, 12, 3), "bois");
    // échelle
    p.peins(union(trait([[-34, 4], [-22, -230]], 9), trait([[34, 4], [22, -230]], 9)), "boisClair", { bord: 2 }); for (let i = 0; i < 7; i++) p.peins(rect(-33 + i * 1.5, -22 - i * 31, 66 - i * 3, 8, 2), "boisClair", { bord: 1.8 });
    for (const m of [-1, 1]) { p.peins(trait([[m * 146, 4], [m * 126, -240]], 20, 17), "bois"); p.peins(trait([[m * 146 + 6, 4], [m * 126 + 5, -240]], 7, 6), "boisSombre", { bord: 1.8 }); p.peins(rect(m * 146 - 18, -10, 36, 14, 3), "ardoiseSombre", { bord: 2 }); }
    // plateforme
    p.peins(rect(-162, -262, 324, 20, 4), "boisClair"); p.peins(rect(-162, -250, 324, 8, 2), "bois", { bord: 2 });
    raye(p, -156, -246, 312, 46, 13, "vermillon", "nuit");
    for (const a of [-140, 128]) { p.peins(rect(a, -466, 13, 210, 2), "bois"); p.peins(rect(a + 8, -466, 5, 210, 1), "boisSombre", { bord: 1.8 }); }
    tambour(p, 6, -322, 0.94);
    raye(p, -156, -334, 312, 74, 13, "vermillon", "nuit"); p.peins(rect(-164, -342, 328, 13, 4), "boisClair", { bord: 2 });
    // toit
    const cote: Pt[] = [[-206, -462], [-150, -482], [-86, -522], [-24, -572]], f: Forme = poly([...lisse(cote), ...lisse(cote.map(([a, b]): Pt => [-a, b]).reverse()), [120, -458], [0, -452], [-120, -458]], 4);
    p.peins(f, "rideau"); p.peins(poly([[-210, -450], [-70, -450], [-14, -580], [-60, -580]], 3), "tuile", { dans: f, opacite: 0.8 }); for (let i = -5; i <= 5; i++) p.peins(trait([[i * 4.4, -572], [i * 21, -512], [i * 37, -454]], 3, 4), "nuit", { dans: f, opacite: 0.4, bord: 1.6 });
    p.peins(trait([[-206, -463], [-120, -455], [0, -450], [120, -455], [206, -463]], 11), "ambre", { bord: 2 }); p.peins(rect(-32, -582, 64, 16, 6), "ambre", { bord: 2 }); p.peins(rond(0, -592, 12), "lampe", { bord: 2 });
    for (const a of [-178, 178]) lampion(p, a, -456, 0.56, false, true, 6);
  });
}

/* Les stands */

/** Stand à auvent rayé. Origine : milieu, au sol. 340 de large, 350 de haut. `garnit` dessine la marchandise ; comptoir à -120. */
function stand(p: Plan, x: number, y: number, s: number, c: Couleur, ombre: Couleur, jupe: Couleur, plis: Couleur, garnit: () => void, devant?: () => void) {
  p.en(x, y, s, () => {
    p.peins(rond(6, 2, 182, 16), "nuit", { opacite: 0.45 });
    p.peins(rect(-146, -290, 292, 174, 3), "ambre"); p.peins(rect(-130, -262, 260, 140, 18), "lampe", { bord: 7 }); p.peins(rond(0, -208, 96, 58), "lampeVive", { opacite: 0.8, bord: 8 });
    garnit();
    for (const a of [-156, 143]) { p.peins(rect(a, -300, 13, 302, 2), "bois"); p.peins(rect(a + 8, -300, 5, 302, 1), "boisSombre", { bord: 1.8 }); }
    const f = rect(-152, -112, 304, 108, 4); p.peins(f, jupe); for (let i = 0; i < 7; i++) p.peins(rect(-134 + i * 44, -112, 15, 112, 4), plis, { dans: f, opacite: 0.55, bord: 3 }); p.peins(rect(-152, -30, 304, 10, 1), "creme", { dans: f, bord: 1.8 });
    p.peins(rect(-168, -124, 336, 17, 5), "boisClair"); p.peins(rect(-168, -113, 336, 7, 2), "bois", { bord: 1.8 });
    devant?.();
    // auvent : une pente rayée et un bord en feston
    const n = 9, haut = (i: number) => -146 + (i * 292) / n, bas = (i: number) => -186 + (i * 372) / n;
    for (let i = 0; i < n; i++) {
      const t = i % 2 ? "blanc" : c, o = i % 2 ? "nuageOmbre" : ombre;
      p.peins(union(rect(bas(i), -278, bas(1) - bas(0), 14, 0), rond((bas(i) + bas(i + 1)) / 2, -266, (bas(1) - bas(0)) / 2, 15)), o, { bord: 2 });
      p.peins(poly([[haut(i), -348], [haut(i + 1), -348], [bas(i + 1), -274], [bas(i), -274]], 1), t, { bord: 2 });
    }
    p.peins(rect(-150, -354, 300, 12, 5), "blanc", { bord: 2 }); p.peins(rect(-186, -279, 372, 6, 1), ombre, { opacite: 0.5, bord: 2 });
    for (const a of [-172, 172]) lampion(p, a, -262, 0.62, false, a > 0, 6);
  });
}

/** Pomme d'amour sur son bâton. Origine : centre de la pomme. */
function pomme(p: Plan, x: number, y: number, r: number) {
  p.en(x, y, r / 24, () => {
    p.peins(rect(-3, -58, 6, 42, 2), "boisClair", { bord: 1.5 });
    const f = courbe([[0, -20], [12, -25], [25, -14], [25, 6], [12, 23], [0, 20], [-12, 23], [-25, 6], [-25, -14], [-12, -25]]);
    p.peins(f, "vermillon", { bord: 2 }); p.peins(rond(14, 8, 17, 22), "vermillonSombre", { dans: f, opacite: 0.75, bord: 2.4 }); p.peins(rond(-11, -7, 5, 8, 0.5), "blanc", { bord: 1.7 }); p.peins(rond(-13, 7, 2.6), "blanc", { bord: 1.3 });
  });
}

function pommes(p: Plan) {
  // présentoir en gradins
  p.peins(poly([[-124, -226], [124, -226], [132, -210], [-132, -210]], 2), "boisClair", { bord: 2 }); for (let i = 0; i < 6; i++) { p.peins(rect(-104 + i * 41 - 9, -232, 18, 8, 2), "creme", { bord: 1.5 }); pomme(p, -104 + i * 41, -246, 14); }
}
const pommesDevant = (p: Plan) => {
  for (const [i, a] of [-116, -58, 0].entries()) { p.peins(poly([[a - 23, -124], [a + 23, -124], [a + 18, -138], [a - 18, -138]], 3), i % 2 ? "menthe" : "azur", { bord: 1.8 }); pomme(p, a, -154, 25); }
  // sucre rose et bocal
  p.peins(rect(52, -178, 40, 54, 8), "cielClair", { bord: 2 }); p.peins(rect(57, -160, 30, 32, 5), "rose", { bord: 1.8 }); p.peins(rect(50, -186, 44, 11, 4), "vermillon", { bord: 1.8 }); p.peins(rect(108, -168, 34, 44, 7), "cielClair", { bord: 2 }); p.peins(rect(112, -154, 26, 26, 4), "citron", { bord: 1.8 }); p.peins(rect(106, -175, 38, 10, 4), "rideau", { bord: 1.8 });
};

/** Masques très simples : chat, lapin, ours, rond de lune. */
function masque(p: Plan, x: number, y: number, s: number, genre: number) {
  p.en(x, y, s, () => {
    const [fond, trait2] = ([["blanc", "vermillon"], ["rose", "blanc"], ["boisClair", "creme"], ["citron", "corail"]] as [Couleur, Couleur][])[genre]!;
    if (genre === 0) p.peins(union(poly([[-26, -8], [-24, -36], [-4, -22]], 3), poly([[26, -8], [24, -36], [4, -22]], 3)), fond, { bord: 2 });
    if (genre === 1) p.peins(union(rond(-11, -34, 8, 21, -0.12), rond(11, -34, 8, 21, 0.12)), fond, { bord: 2 });
    if (genre === 2) p.peins(union(rond(-20, -19, 11), rond(20, -19, 11)), fond, { bord: 2 });
    p.peins(rond(0, 0, 28, 26), fond, { bord: 2 }); if (genre === 2) p.peins(rond(0, 9, 13, 10), trait2, { bord: 1.8 }); else p.peins(union(rond(-17, 8, 5.5, 4.5), rond(17, 8, 5.5, 4.5)), trait2, { bord: 1.7 });
    p.peins(union(rond(-10, -3, 3.4, 4.6), rond(10, -3, 3.4, 4.6)), "cheveux", { bord: 1.3 }); p.peins(rond(0, 6, 3.4, 2.6), genre === 0 ? "corail" : "cheveux", { bord: 1.3 });
  });
}
function masques(p: Plan) {
  p.peins(rect(-126, -262, 252, 132, 3), "bois", { opacite: 0.55 });
  for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) masque(p, -92 + i * 61, -218 + j * 62, 0.98, (i + j * 2) % 4);
}

/** Brochettes qui grillent. */
const grillades = (p: Plan) => {
  p.halo(-20, -150, 130, "corail", 0.6); p.peins(rect(-130, -166, 216, 44, 6), "ardoise"); p.peins(rect(-120, -174, 196, 17, 4), "vermillon", { bord: 2 }); for (let i = 0; i < 7; i++) p.peins(rond(-108 + i * 29, -165, 11, 6), i % 2 ? "ambre" : "lampe", { bord: 1.8 }); p.peins(rect(-134, -178, 224, 6, 2), "ardoiseClaire", { bord: 1.6 });
  for (let i = 0; i < 6; i++) { const X = -106 + i * 34; p.peins(trait([[X, -210], [X + 3, -132]], 4), "creme", { bord: 1.4 }); for (let j = 0; j < 3; j++) { p.peins(rect(X - 11 + j, -208 + j * 19, 23, 18, 6), j === 1 && i % 2 ? "feuille" : j % 2 ? "boisClair" : "bois", { bord: 1.8 }); p.peins(rect(X - 6 + j, -205 + j * 19, 9, 4, 2), "ambre", { bord: 1.4, opacite: 0.8 }); } }
  p.peins(poly([[104, -124], [146, -124], [138, -164], [112, -164]], 4), "vermillonSombre", { bord: 2 }); p.peins(rect(108, -152, 34, 9, 1), "creme", { bord: 1.6 }); p.peins(trait([[126, -162], [136, -196]], 6), "boisClair", { bord: 1.6 });
};

/** Petit poisson rouge vu de dessus. Longueur : 60. */
function poissonRouge(p: Plan, x: number, y: number, s: number, d: number, c: Couleur, voile: Couleur) {
  const R = (l: Pt[]): Pt[] => l.map(([a, b]) => [a * Math.cos(d) - b * Math.sin(d), a * Math.sin(d) + b * Math.cos(d)]);
  p.en(x, y, s, () => {
    p.peins(union(poly(R([[12, 0], [44, -20], [36, 0], [44, 20]]), 5), poly(R([[-8, -8], [4, -24], [12, -8]]), 3), poly(R([[-8, 8], [4, 24], [12, 8]]), 3)), voile, { bord: 1.8 });
    p.peins(courbe(R([[-30, 0], [-20, -11], [0, -13], [18, -5], [18, 5], [0, 13], [-20, 11]])), c, { bord: 2 }); p.peins(rond(...R([[-4, -3]])[0]!, 9, 4, d), voile, { bord: 1.7 }); for (const m of [-1, 1]) p.peins(rond(...R([[-22, m * 7]])[0]!, 2.6), "cheveux", { bord: 1.1 });
  });
}
/** Sachets d'eau suspendus, un poisson dans chacun, et cuve sur le comptoir. */
const sachets = (p: Plan) => { for (const [i, a] of [-104, -52, 0, 52, 104].entries()) {
  const b = -188 + (i % 2) * 10; p.peins(rect(a - 1.5, -270, 3, b + 246, 1), "vermillon", { bord: 1.2 }); const f = courbe([[a - 7, b - 28], [a + 7, b - 28], [a + 21, b - 2], [a + 17, b + 21], [a, b + 26], [a - 17, b + 21], [a - 21, b - 2]]);
  p.peins(f, "cielClair", { bord: 2 }); p.peins(rect(a - 30, b - 8, 60, 50, 0), "azur", { dans: f, bord: 1.8 }); p.peins(rect(a - 9, b - 34, 18, 9, 3), "vermillon", { bord: 1.6 }); poissonRouge(p, a, b + 8, 0.5, i % 2 ? 0.1 : 3.2, i % 2 ? "citron" : "vermillon", i % 2 ? "ambre" : "corail"); } };
const cuve = (p: Plan) => { p.peins(rect(-126, -156, 252, 34, 7), "rideau", { bord: 2 }); p.peins(rond(0, -156, 126, 13), "tuile", { bord: 2 }); p.peins(rond(0, -155, 116, 9), "azur", { bord: 2 }); for (const [i, a] of [-80, -34, 16, 70].entries()) p.peins(rond(a, -155 + (i % 2) * 3, 12, 4), i === 2 ? "citron" : "vermillon", { bord: 1.6 }); };

/* Au sol */

/** Baquet rond et bas, vu d'en haut. Origine : milieu de l'eau. */
function baquet(p: Plan, x: number, y: number, s: number, c: Couleur, ombre: Couleur, dedans: () => void) {
  p.en(x, y, s, () => {
    p.peins(rond(6, 58, 206, 34), "nuit", { opacite: 0.45 });
    p.peins(union(rond(0, 34, 186, 58), rect(-198, -4, 396, 40, 4)), ombre); p.peins(rect(-198, 14, 250, 12, 2), c, { bord: 2, opacite: 0.75 });
    p.peins(rond(0, 0, 202, 68), c); const e = rond(0, 4, 184, 57); p.peins(e, "tuile"); p.peins(rond(-4, 9, 174, 50), "azur", { dans: e, bord: 5 });
    for (const [a, b, l] of [[-90, -22, 34], [64, -28, 44], [6, 38, 40]] as [number, number, number][]) p.peins(trait([[a - l, b], [a, b - 5], [a + l, b]], 5, 3), "cielClair", { opacite: 0.85, bord: 1.8 });
    dedans();
  });
}

const poissons = (p: Plan) => {
  for (const [a, b, d, i] of [[-122, 0, 0.3, 0], [-54, -24, 3.3, 1], [-34, 22, -0.2, 0], [34, -8, 0.5, 0], [112, -16, 3.0, 0], [84, 26, 0.1, 1]] as [number, number, number, number][]) poissonRouge(p, a, b, 0.92, d, i ? "citron" : "vermillon", i ? "ambre" : "vermillonClair");
  // épuisette de papier
  p.peins(trait([[150, -34], [214, -96]], 11), "menthe", { bord: 1.8 }); p.peins(rond(132, -18, 36, 24, -0.5), "menthe", { bord: 2 }); p.peins(rond(132, -18, 28, 17, -0.5), "blanc", { bord: 2 });
};

/** Ballon à eau et son élastique. */
function ballonEau(p: Plan, x: number, y: number, r: number, c: Couleur, ombre: Couleur, raie: Couleur) {
  p.en(x, y, r / 34, () => {
    p.peins(trait([[4, -34], [16, -52], [2, -66], [-10, -54], [2, -46]], 3), "blanc", { bord: 1.3 });
    const f = rond(0, 0, 34, 33); p.peins(f, c, { bord: 2.2 }); p.peins(rond(18, 12, 22, 30), ombre, { dans: f, opacite: 0.6, bord: 3 });
    p.peins(union(trait([[-36, 4], [-10, 14], [16, 10], [38, -4]], 5), trait([[-34, 14], [-8, 24], [18, 20], [36, 8]], 4)), raie, { dans: f, bord: 1.5 }); for (const [a, b] of [[-14, -4], [4, -12], [18, -6]] as Pt[]) p.peins(rond(a, b, 3.4), raie, { bord: 1.3 });
    p.peins(rond(-13, -17, 7, 5, -0.6), "blanc", { opacite: 0.9, bord: 1.7 }); p.peins(rond(3, -34, 5, 4), ombre, { bord: 1.5 });
  });
}
const ballons = (p: Plan) => { for (const [a, b, c, o, r] of [[-126, -6, "corail", "vermillon", "citron"], [-52, -28, "citron", "ambre", "rideau"], [28, -30, "menthe", "collineProche", "blanc"], [104, -20, "rose", "lueur", "blanc"], [-76, 24, "lueur", "nuitBas", "rose"], [4, 22, "blanc", "nuageOmbre", "corail"], [82, 24, "vermillon", "vermillonSombre", "blanc"]] as [number, number, Couleur, Couleur, Couleur][]) ballonEau(p, a, b, 33, c, o, r); };

/** Éventail rond à manche plat, posé au sol. Origine : bas du manche. */
const eventail = (p: Plan, x: number, y: number, s: number, c: Couleur, m: Couleur, miroir = false) => p.en(x, y, s, () => {
  const R = (l: Pt[]): Pt[] => l.map(([a, b]) => [a * 0.88 - b * 0.47, a * 0.36 + b * 0.68]), f = courbe(R([[-30, -72], [-74, -104], [-86, -156], [-56, -200], [0, -214], [56, -200], [86, -156], [74, -104], [30, -72], [0, -64]]));
  p.en(8, 9, 1, () => p.peins(f, "nuit", { opacite: 0.4 })); p.peins(poly(R([[-9, 0], [9, 0], [13, -84], [-13, -84]]), 4), "boisClair"); p.peins(f, c);
  for (let i = -4; i <= 4; i++) p.peins(trait(R([[i * 4, -72], [i * 15, -140], [i * 21, -210]]), 2.4), "pierreClaire", { dans: f, opacite: 0.75, bord: 1.2 });
  p.peins(poly(R([[-60, -70], [60, -70], [30, -96], [0, -104], [-30, -96]]), 4), m, { dans: f, bord: 2 }); p.peins(rond(...R([[14, -160]])[0]!, 30, 24), m, { dans: f, bord: 2 }); p.peins(rond(...R([[-38, -138]])[0]!, 13, 10), m, { dans: f, bord: 2 });
}, miroir);

export const scene: Scene = {
  dessine({ ciel, lointain, sujet, avant }, format) {
    const L = format === "paysage", { w, h } = ciel, hor = L ? 640 : 850, ax = w / 2;

    // nuit d'été et feux d'artifice
    ciel.peins(bande(w, -20, hor + 40), "nuit");
    ciel.peins(courbe([[-80, -80], [w + 80, -80], [w + 80, hor * 0.16], [w * 0.6, hor * 0.24], [w * 0.3, hor * 0.15], [-80, hor * 0.26]]), "nuitHaut", { opacite: 0.7, bord: 16 });
    ciel.peins(courbe([[-80, hor * 0.5], [w * 0.35, hor * 0.42], [w * 0.7, hor * 0.52], [w + 80, hor * 0.42], [w + 80, hor + 90], [-80, hor + 90]]), "nuitBas", { opacite: 0.8, bord: 16 });
    ciel.halo(ax, hor - 40, L ? 760 : 560, "lueur", 0.85);
    for (const [x, y, r] of (L ? [[70, 60, 4], [470, 240, 3.5], [640, 50, 4], [760, 210, 3], [1010, 60, 4], [1060, 190, 3.5], [1400, 60, 4], [1330, 260, 3], [1740, 50, 4]] : [[60, 70, 4], [470, 60, 4], [120, 420, 3.5], [560, 300, 4], [500, 210, 3], [980, 370, 4], [1030, 60, 3.5], [400, 380, 3]]) as [number, number, number][]) ciel.peins(rond(x, y, r), "lampeVive", { bord: 1.4, opacite: 0.9 });
    const tige = (x: number, y: number, r: number) => ciel.peins(trait([[x + 8, y + r * 1.9], [x - 4, y + r * 1.5], [x, y + r * 1.16]], 2, 5), "lampe", { opacite: 0.55, bord: 1.8 });
    if (L) { tige(288, 176, 140); fleur(ciel, 288, 176, 146, "corail", "citron", 18); tige(1500, 170, 140); fleur(ciel, 1500, 170, 150, "citron", "rose", 18, 0.1); fleur(ciel, 1186, 120, 96, "azur", "menthe", 14); boule(ciel, 588, 128, 82, "rose", "lampe"); boule(ciel, 1716, 306, 56, "menthe", "blanc"); boule(ciel, 96, 330, 52, "azur", "blanc"); }
    else { tige(276, 214, 150); fleur(ciel, 276, 214, 158, "corail", "citron", 18); tige(802, 200, 170); fleur(ciel, 802, 200, 174, "citron", "rose", 18, 0.1); boule(ciel, 540, 96, 66, "azur", "blanc"); boule(ciel, 164, 468, 62, "menthe", "blanc"); boule(ciel, 936, 474, 70, "rose", "lampe"); }

    // ruban d'arbres sombres, quelques lueurs entre les troncs
    const cime: [number, number, number][] = []; for (let x = -30, i = 0; x < w + 60; x += L ? 74 : 66, i++) cime.push([x, hor - 78 - 34 * Math.sin(i * 1.3) - (i % 3) * 13, 56 + (i % 4) * 7]);
    const bois = union(amas(cime), rect(-20, hor - 90, w + 40, 130, 0));
    lointain.peins(bois, "feuilleSombre"); lointain.peins(bois, "nuit", { opacite: 0.5 }); lointain.peins(amas(cime.map(([x, y, r]) => [x - 10, y - r * 0.34, r * 0.5])), "feuilleSombre", { dans: bois, opacite: 0.85 });
    ciel.halo(ax, hor - 60, L ? 620 : 420, "ambre", 0.3);
    for (let i = 0; i < (L ? 13 : 8); i++) { const x = (w * (i + 0.5)) / (L ? 13 : 8), y = hor - 34 - (i % 3) * 9; lointain.halo(x, y, 34, "lampe", 0.6); lointain.peins(rond(x, y, 8, 9), i % 2 ? "lampe" : "corail", { bord: 1.7 }); }

    // place de terre battue, claire sous les lanternes
    sujet.peins(bande(w, hor - 4, h + 20), "lueur"); sujet.peins(courbe([[-80, hor + 160], [w * 0.4, hor + 120], [w + 80, hor + 170], [w + 80, h + 80], [-80, h + 80]]), "nuitBas", { opacite: 0.6, bord: 16 });
    sujet.halo(ax, hor + 200, L ? 300 : 300, "ambre", 0.4); for (const X of L ? [236, 578, 1222, 1564] : [200, 880]) sujet.halo(X, L ? 960 : 1250, L ? 250 : 270, "ambre", 0.4); sujet.halo(ax, h * 0.86, L ? 700 : 560, "corail", 0.2);
    for (const [a, b, r] of (L ? [[0.5, 0.68, 230], [0.3, 0.86, 170], [0.7, 0.88, 190], [0.5, 0.97, 260], [0.1, 0.94, 150], [0.92, 0.95, 140]] : [[0.5, 0.52, 170], [0.4, 0.66, 190], [0.68, 0.72, 170], [0.3, 0.88, 210], [0.76, 0.93, 190]]) as [number, number, number][]) sujet.peins(rond(w * a, h * b, r, r * 0.11), "tuileRouge", { opacite: 0.22, bord: 9 });
    for (let i = 0; i < (L ? 26 : 24); i++) { const x = ((i * 367) % 1000) / 1000 * w, y = hor + 90 + (((i * 211) % 100) / 100) * (h - hor - 110); sujet.peins(rond(x, y, 8 + (i % 3) * 4, 3), i % 2 ? "nuitBas" : "tuileRouge", { opacite: 0.6, bord: 2 }); }

    // tour, lanternes, stands du fond, puis stands proches
    const [ty, ts] = L ? [752, 0.96] : [964, 1.0], ey = ty - 474 * ts;
    if (L) {
      ampoules(sujet, [ax - 20, ty - 588 * ts], [-20, 214], 46, 10, 1.0, ciel); ampoules(sujet, [ax + 20, ty - 588 * ts], [1820, 214], 46, 10, 1.0, ciel);
      guirlande(sujet, [ax - 196 * ts, ey + 6], [-20, 372], 46, 8, 0.66, ciel); guirlande(sujet, [ax + 196 * ts, ey + 6], [1820, 372], 46, 8, 0.66, ciel, 1);
      stand(sujet, 578, 800, 0.82, "azur", "tuile", "citron", "ambre", () => masques(sujet)); stand(sujet, 1222, 800, 0.82, "rose", "corail", "menthe", "collineProche", () => sachets(sujet), () => cuve(sujet));
      tour(sujet, ax, ty, ts, ciel);
      stand(sujet, 236, 936, 1.2, "vermillon", "vermillonSombre", "rideau", "nuit", () => pommes(sujet), () => pommesDevant(sujet)); stand(sujet, 1564, 936, 1.2, "feuille", "feuilleSombre", "vermillon", "vermillonSombre", () => {}, () => grillades(sujet));
      fumee(sujet, 1520, 660, 330, 96);
      baquet(avant, 640, 976, 0.86, "vermillonClair", "vermillonSombre", () => poissons(avant)); baquet(avant, 1160, 976, 0.86, "citron", "ambre", () => ballons(avant));
      eventail(avant, 288, 1130, 0.92, "blanc", "corail"); eventail(avant, 1512, 1130, 0.92, "citron", "vermillon", true);
    } else {
      ampoules(sujet, [ax - 20, ty - 588 * ts], [-20, 330], 40, 6, 1.1, ciel); ampoules(sujet, [ax + 20, ty - 588 * ts], [1100, 330], 40, 6, 1.1, ciel);
      guirlande(sujet, [ax - 196 * ts, ey + 6], [-20, 560], 44, 4, 0.7, ciel); guirlande(sujet, [ax + 196 * ts, ey + 6], [1100, 560], 44, 4, 0.7, ciel, 1);
      stand(sujet, 288, 936, 0.68, "azur", "tuile", "citron", "ambre", () => masques(sujet)); stand(sujet, 792, 936, 0.68, "rose", "corail", "menthe", "collineProche", () => sachets(sujet), () => cuve(sujet));
      tour(sujet, ax, ty, ts, ciel);
      stand(sujet, 178, 1236, 1.02, "vermillon", "vermillonSombre", "rideau", "nuit", () => pommes(sujet), () => pommesDevant(sujet)); stand(sujet, 902, 1236, 1.02, "feuille", "feuilleSombre", "vermillon", "vermillonSombre", () => {}, () => grillades(sujet));
      fumee(sujet, 870, 1000, 300, 86);
      baquet(avant, 318, 1420, 1.0, "vermillonClair", "vermillonSombre", () => poissons(avant)); baquet(avant, 770, 1590, 1.0, "citron", "ambre", () => ballons(avant));
      eventail(avant, 150, 1770, 1.25, "blanc", "corail");
    }
    allege([ciel, lointain, sujet, avant]);
  },
};
