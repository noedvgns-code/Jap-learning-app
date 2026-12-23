/** Petit salon de thé, un après-midi d'automne : tatamis à gauche, comptoir à droite, jardin au milieu. Aucune écriture. */
import { courbe, poly, rect, rond, trait, union, type Pt } from "../lib/formes.ts";
import { feuillage, nuage } from "../lib/objets.ts";
import type { Couleur } from "../lib/palette.ts";
import { hasard, type Plan } from "../lib/plan.ts";
import { allege, type Scene } from "../lib/scene.ts";

const vapeur = (p: Plan, x: number, y: number) => { for (const a of [-14, 14]) p.peins(trait([[x + a, y], [x + a + 9, y - 18], [x + a - 5, y - 36], [x + a + 5, y - 56]], 9, 3), "blanc", { opacite: 0.75, bord: 2.2 }); };
const ombre = (p: Plan, x: number, y: number, a: number, b = 9) => p.peins(rond(x, y, a, b), "boisSombre", { opacite: 0.35 });

/* Vaisselle et douceurs. Origine : milieu de la base. */

/** Théière de grès, anse de bambou. */
function theiere(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    ombre(p, 6, 0, 84);
    p.peins(trait([[-58, -92], [-46, -146], [0, -166], [46, -146], [58, -92]], 12), "paille", { bord: 2 }); for (const [a, b] of [[-42, -148], [0, -167], [42, -148]] as Pt[]) p.peins(rond(a, b, 5, 8), "bois", { bord: 1.6 });
    p.peins(poly([[50, -66], [58, -30], [96, -62], [116, -96], [98, -102], [80, -78]], 7), "rideau");
    const c = courbe([[-46, 0], [-80, -30], [-80, -62], [-50, -92], [0, -100], [50, -92], [80, -62], [80, -30], [46, 0]]);
    p.peins(c, "tuile"); p.peins(poly([[34, -110], [100, -110], [100, 10], [20, 10], [52, -40]], 10), "rideau", { dans: c, opacite: 0.6 });
    p.peins(trait([[-62, -40], [-58, -64], [-36, -80]], 12, 7), "cielClair", { dans: c, opacite: 0.75, bord: 2 }); p.peins(rect(-90, -26, 180, 8, 1), "cielBas", { dans: c, opacite: 0.75, bord: 2 });
    p.peins(rond(0, -96, 40, 11), "rideau"); p.peins(rond(0, -101, 36, 9), "tuile", { bord: 2 }); p.peins(rond(0, -114, 10), "rideau", { bord: 2 });
  });
}

/** Bol de thé vert mousseux. */
function bol(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    ombre(p, 5, 0, 60); p.peins(rect(-28, -14, 56, 14, 4), "boisSombre", { bord: 2 });
    const c = courbe([[-68, -78], [-64, -38], [-40, -10], [0, -5], [40, -10], [64, -38], [68, -78], [0, -84]]);
    p.peins(c, "sable"); p.peins(courbe([[-72, -90], [72, -90], [66, -52], [46, -38], [30, -52], [8, -40], [-16, -54], [-36, -40], [-62, -54]]), "vermillonSombre", { dans: c }); p.peins(poly([[34, -90], [80, -90], [70, 0], [16, 0]], 6), "boisSombre", { dans: c, opacite: 0.28 });
    p.peins(rond(0, -78, 69, 20), "vermillonClair"); p.peins(rond(0, -76, 59, 15), "feuille", { bord: 2 }); p.peins(rond(-6, -77, 44, 10), "feuilleClaire", { bord: 2 }); for (const [a, b] of [[-24, -78], [8, -74], [18, -81], [-6, -82]] as Pt[]) p.peins(rond(a, b, 5, 3), "tilleul", { bord: 1.4 });
  });
}

function cafe(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    ombre(p, 6, 0, 80); p.peins(rond(0, -8, 82, 15), "azur"); p.peins(rond(0, -12, 60, 9), "cielClair", { bord: 2 });
    p.peins(trait([[48, -70], [82, -74], [84, -42], [40, -30]], 13), "blanc");
    const c = courbe([[-56, -88], [-52, -44], [-32, -14], [32, -14], [52, -44], [56, -88], [0, -94]]);
    p.peins(c, "blanc"); p.peins(poly([[24, -100], [70, -100], [60, 0], [4, 0]], 6), "nuageOmbre", { dans: c }); p.peins(rect(-70, -52, 140, 11, 1), "azur", { dans: c, bord: 2 });
    p.peins(rond(0, -88, 57, 15), "blanc"); p.peins(rond(0, -86, 48, 11), "boisSombre", { bord: 2 }); p.peins(rond(-10, -88, 24, 5), "bois", { bord: 2 });
    p.peins(trait([[-84, -8], [-48, -15]], 6, 6), "pierreClaire", { bord: 1.6 }); p.peins(rond(-88, -7, 12, 6), "pierreClaire", { bord: 1.8 });
  });
}

/** Part de gâteau à la crème et sa fraise. */
function gateau(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    ombre(p, 5, 0, 86); p.peins(rond(0, -8, 90, 16), "blanc"); p.peins(rond(0, -11, 72, 10), "menthe", { bord: 2 });
    const f = poly([[-60, -14], [54, -14], [54, -88], [-60, -88]], 5);
    p.peins(f, "paille"); p.peins(rect(-64, -58, 124, 17, 1), "blanc", { dans: f, bord: 2 }); for (const a of [-42, -14, 14, 40]) p.peins(rond(a, -49, 9, 7), "vermillonClair", { dans: f, bord: 1.8 });
    p.peins(rect(-64, -30, 124, 18, 1), "boisClair", { dans: f, opacite: 0.35 });
    p.peins(poly([[-62, -84], [58, -84], [44, -112], [-30, -112]], 7), "blanc"); p.peins(union(rect(-62, -92, 120, 13, 5), rond(-40, -78, 11, 9), rond(-8, -76, 12, 11), rond(28, -78, 10, 8)), "blanc", { bord: 2 }); p.peins(trait([[-56, -86], [54, -86]], 4), "nuageOmbre", { bord: 1.6 });
    p.peins(rond(8, -112, 25, 10), "blanc"); const q = courbe([[-14, -128], [-6, -146], [8, -152], [24, -146], [30, -128], [18, -110], [8, -106], [-4, -110]]); p.peins(q, "vermillon"); p.peins(poly([[14, -160], [40, -150], [30, -104], [10, -104]], 4), "vermillonSombre", { dans: q, opacite: 0.6 });
    for (const [a, b] of [[0, -132], [12, -138], [8, -122], [20, -126]] as Pt[]) p.peins(rond(a, b, 2.3, 3), "creme", { bord: 1 }); p.peins(union(rond(0, -151, 10, 5, 0.4), rond(16, -151, 10, 5, -0.4)), "feuille", { bord: 1.8 });
  });
}

/** Vase de terre bleue et sa branche. */
function vase(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    ombre(p, 5, 0, 54);
    for (const [pts, e] of [[[[0, -120], [-8, -176], [18, -232], [66, -278], [84, -330]], 10], [[[0, -170], [-34, -214], [-76, -236]], 7], [[[22, -236], [10, -286], [-16, -322]], 6], [[[60, -272], [100, -280]], 5]] as [Pt[], number][]) p.peins(trait(pts, e, e * 0.5), "boisSombre", { bord: 2 });
    for (const [a, b, t] of [[-48, -240, 0.5], [-84, -224, 0.1], [-18, -188, -0.6], [36, -224, 0.7], [8, -262, -0.5], [-32, -312, 0.4], [64, -312, 1.2], [100, -302, -0.7], [84, -262, 0.5]] as [number, number, number][]) p.peins(rond(a, b, 22, 10, t), t > 0.3 ? "feuilleClaire" : "feuille", { bord: 2 });
    for (const [a, b] of [[-76, -248], [-12, -330], [34, -250], [86, -336], [108, -278]] as Pt[]) { for (let i = 0; i < 5; i++) p.peins(rond(a + Math.cos(i * 1.257) * 11, b + Math.sin(i * 1.257) * 11, 9), "citron", { bord: 1.8 }); p.peins(rond(a, b, 6), "ambre", { bord: 1.6 }); }
    const c = courbe([[-34, 0], [-56, -34], [-50, -76], [-22, -106], [-20, -132], [20, -132], [22, -106], [50, -76], [56, -34], [34, 0]]);
    p.peins(c, "vermillonClair"); p.peins(poly([[14, -140], [70, -140], [70, 8], [10, 8], [34, -46]], 8), "vermillonSombre", { dans: c, opacite: 0.65 }); p.peins(rect(-70, -66, 140, 16, 1), "creme", { dans: c, bord: 2, opacite: 0.9 }); p.peins(trait([[-38, -36], [-36, -62], [-20, -86]], 9, 5), "blanc", { dans: c, opacite: 0.6, bord: 2 }); p.peins(rond(0, -132, 24, 7), "vermillonSombre", { bord: 2 });
  });
}

/** Petit bol vide et boîte à thé, pour l'étagère. */
function petitBol(p: Plan, x: number, y: number, s: number, c: Couleur, bande: Couleur) { p.en(x, y, s, () => { const f = courbe([[-32, -40], [-28, -14], [-14, 0], [14, 0], [28, -14], [32, -40], [0, -42]]); p.peins(f, c, { bord: 2 }); p.peins(rect(-40, -30, 80, 9, 1), bande, { dans: f, bord: 1.6 }); p.peins(rond(0, -40, 32, 7), bande, { bord: 1.8, opacite: 0.85 }); }); }
function boiteThe(p: Plan, x: number, y: number, s: number, c: Couleur, bande: Couleur) { p.en(x, y, s, () => { p.peins(rect(-24, -66, 48, 66, 6), c, { bord: 2 }); p.peins(rect(-24, -44, 48, 24, 1), bande, { bord: 1.8 }); p.peins(rect(-26, -74, 52, 17, 5), c, { bord: 2 }); p.peins(rect(-18, -60, 6, 56, 2), "blanc", { opacite: 0.45, bord: 1.6 }); }); }

/** Cloche de verre sur ses petits gâteaux ronds. */
function cloche(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    ombre(p, 4, 0, 84); p.peins(rect(-26, -20, 52, 20, 5), "bois"); p.peins(rect(-88, -30, 176, 15, 6), "boisClair");
    for (const [a, b] of [[-44, -30], [0, -30], [44, -30], [-22, -62], [24, -62]] as Pt[]) { p.peins(rond(a, b - 16, 25, 17), "creme", { bord: 2 }); p.peins(rond(a, b - 22, 24, 11), b < -40 ? "bois" : "boisClair", { bord: 2 }); }
    const c = courbe([[-80, -30], [-80, -90], [-54, -128], [0, -142], [54, -128], [80, -90], [80, -30]]); p.peins(c, "cielClair", { opacite: 0.34 }); p.peins(trait([[-62, -48], [-62, -88], [-42, -114]], 9, 5), "blanc", { opacite: 0.85, bord: 2 }); p.peins(rond(0, -148, 10), "ambre", { bord: 2 });
  });
}

/* La pièce */

/** Feuille d'érable : cinq lobes en éventail, le central plus long, et la queue. */
const LOBES: Pt[] = [[-2.15, 0.62], [-1.6, 0.4], [-1.05, 0.92], [-0.52, 0.45], [0, 1.15], [0.52, 0.45], [1.05, 0.92], [1.6, 0.4], [2.15, 0.62], [2.75, 0.3], [3.02, 0.8], [3.26, 0.8], [3.53, 0.3]];
const feuille = (x: number, y: number, r: number, a: number) => poly(LOBES.map(([t, q]): Pt => [x + Math.cos(a + t) * q * r, y + Math.sin(a + t) * q * r]), 1);

/** Panneau de papier translucide. */
function shoji(p: Plan, x: number, y: number, l: number, h: number, cols: number, rangs: number, branche = false) {
  const f = rect(x, y, l, h, 2), bas = 74, H = h - bas;
  p.peins(f, "blanc"); p.peins(rect(x, y, l, H, 0), "lampeVive", { opacite: 0.55 }); p.peins(rond(x + l * 0.6, y + H * 0.42, l * 0.55, H * 0.34), "blanc", { dans: f, opacite: 0.7, bord: 14 });
  // l'ombre d'une branche du jardin
  if (branche) { p.peins(trait([[x + l + 10, y + H * 0.2], [x + l * 0.6, y + H * 0.32], [x + l * 0.2, y + H * 0.3]], 10, 4), "boisClair", { dans: f, opacite: 0.35, bord: 5 }); for (const [a, b, r] of [[0.82, 0.3, 26], [0.62, 0.22, 24], [0.5, 0.4, 28], [0.3, 0.24, 24], [0.2, 0.37, 20], [0.74, 0.42, 22]] as [number, number, number][]) p.peins(rond(x + l * a, y + H * b, r, r * 0.62, a * 3), "ambre", { dans: f, opacite: 0.3, bord: 5 }); }
  for (let i = 1; i < cols; i++) p.peins(rect(x + (l * i) / cols - 3, y, 7, H, 1), "boisClair", { bord: 2 }); for (let i = 1; i < rangs; i++) p.peins(rect(x, y + (H * i) / rangs - 3, l, 7, 1), "boisClair", { bord: 2 });
  p.peins(rect(x, y + H, l, bas, 2), "boisClair"); p.peins(rect(x + 22, y + H + 18, l - 44, bas - 40, 3), "bois", { opacite: 0.4 });
  p.peins(union(rect(x, y, 16, h, 2), rect(x + l - 16, y, 16, h, 2), rect(x, y, l, 15, 2), rect(x, y + H - 6, l, 14, 2), rect(x, y + h - 14, l, 14, 2)), "bois", { bord: 2.2 });
}

/** Lanterne ronde de papier. Origine : centre ; f : fil. */
function boule(p: Plan, x: number, y: number, r: number, f: number) {
  p.halo(x, y, r * 3.4, "lampe", 0.6); p.peins(rect(x - 3, y - f, 6, f - r + 6, 1), "ardoiseSombre", { bord: 1.8 });
  const c = rond(x, y, r, r * 0.9); p.peins(c, "lampeVive"); p.peins(rond(x - r * 0.1, y - r * 0.05, r * 0.6, r * 0.5), "blanc", { bord: 10, opacite: 0.9 });
  for (const k of [-0.6, -0.3, 0, 0.3, 0.6]) p.peins(trait([[x - r * 1.05, y + k * r * 0.86], [x, y + k * r * 0.86 + r * 0.09], [x + r * 1.05, y + k * r * 0.86]], 4), "ambre", { dans: c, opacite: 0.65, bord: 1.8 });
  p.peins(union(rect(x - r * 0.3, y - r * 0.95, r * 0.6, 12, 3), rect(x - r * 0.3, y + r * 0.82, r * 0.6, 12, 3)), "boisSombre", { bord: 2 });
}

function coussin(p: Plan, x: number, y: number, s: number, c: Couleur, clair: Couleur, sombre: Couleur) {
  p.en(x, y, s, () => {
    ombre(p, 6, 4, 152, 22); const f = courbe([[-150, -10], [-138, -34], [-116, -78], [-60, -90], [60, -90], [116, -78], [138, -34], [150, -10], [90, 6], [-90, 6]]);
    p.peins(f, c); p.peins(rect(-170, -20, 340, 40, 4), sombre, { dans: f, opacite: 0.75 }); p.peins(courbe([[-120, -34], [-98, -74], [-50, -82], [50, -82], [98, -74], [120, -34], [60, -26], [-60, -26]]), clair, { opacite: 0.7 });
    p.peins(rond(0, -54, 8, 5), sombre, { bord: 2 }); for (const m of [-1, 1]) p.peins(trait([[m * 144, -14], [m * 158, 2]], 9, 6), "lampe", { bord: 2 });
  });
}

function tabouret(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    ombre(p, 6, 0, 82, 12); for (const m of [-1, 1]) p.peins(poly([[m * 44 - 10, -150], [m * 44 + 10, -150], [m * 62 + 9, 0], [m * 62 - 9, 0]], 4), "boisSombre"); p.peins(rect(-54, -66, 108, 12, 3), "boisSombre", { bord: 2 });
    p.peins(rect(-70, -164, 140, 22, 8), "paille"); p.peins(courbe([[-66, -162], [-68, -186], [-40, -198], [40, -198], [68, -186], [66, -162]]), "vermillon"); p.peins(rond(-8, -189, 48, 8), "vermillonClair", { bord: 2 });
  });
}

/** Table basse. Origine : milieu de la base ; dessus à y-h. */
function tableBasse(p: Plan, x: number, y: number, l: number, h: number) {
  p.en(x, y, 1, () => {
    const d = l / 2; p.peins(rond(10, 0, d * 1.02, 24), "boisSombre", { opacite: 0.35 });
    for (const m of [-1, 1]) { p.peins(rect(m * (d - 120) - 14, -h, 28, h - 22, 4), "boisSombre"); p.peins(rect(m * (d - 58) - 21, -h, 42, h, 6), "bois"); }
    p.peins(rect(-d + 40, -h + 16, l - 80, 26, 4), "boisSombre");
    p.peins(poly([[-d, -h], [d, -h], [d - 62, -h - 92], [-d + 62, -h - 92]], 12), "boisClair"); for (const [a, b, c] of [[-0.7, 0.1, -24], [-0.2, 0.75, -50], [-0.6, -0.05, -74]] as [number, number, number][]) p.peins(trait([[d * a, -h + c], [(d * (a + b)) / 2, -h + c - 4], [d * b, -h + c]], 5, 3), "bois", { opacite: 0.35, bord: 2 });
    p.peins(rect(-d - 4, -h - 10, l + 8, 34, 9), "bois"); p.peins(rect(-d - 4, -h - 10, l + 8, 9, 4), "paille", { bord: 2, opacite: 0.8 });
  });
}

/* Le jardin */

function bambou(p: Plan, x: number, y: number, h: number, e: number, penche: number, graine: number) {
  const r = hasard(graine), q = (t: number): Pt => [x + penche * t * t, y - h * t];
  p.peins(trait([q(0), q(0.5), q(1)], e, e * 0.7), "feuille", { bord: 2 }); p.peins(trait([q(0), q(0.5), q(1)].map(([a, b]): Pt => [a - e * 0.2, b]), e * 0.35, e * 0.2), "tilleul", { bord: 1.8 });
  for (let t = 0.1; t < 1; t += 0.13) { const [a, b] = q(t); p.peins(rect(a - e * 0.62, b - 3, e * 1.24, 6, 2), "feuilleSombre", { bord: 1.8 }); }
  for (let t = 0.42; t <= 1; t += 0.1) { const [a, b] = q(t); for (const m of [-1, 1]) if (r() > 0.2) for (const d of [0.25, 0.75]) p.peins(rond(a + m * (20 + r() * 10), b + 6 + d * 18, 24, 6.5, m * d), r() > 0.5 ? "feuilleClaire" : "feuille", { bord: 2 }); }
}

function rocher(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(4, 0, 96, 12), "feuilleSombre", { opacite: 0.6 }); const f = courbe([[-84, 2], [-88, -34], [-54, -72], [-6, -84], [46, -66], [82, -28], [80, 2]]);
    p.peins(f, "pierre"); p.peins(poly([[24, -90], [100, -60], [100, 10], [20, 10], [40, -36]], 8), "pierreSombre", { dans: f, opacite: 0.8 }); p.peins(courbe([[-66, -46], [-46, -70], [-6, -78], [18, -66], [-14, -56], [-44, -44]]), "pierreClaire", { dans: f }); p.peins(union(rond(-56, 0, 34, 14), rond(10, 4, 30, 11)), "feuilleClaire", { dans: f, bord: 2 });
  });
}

function erable(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(4, 2, 100, 14), "feuilleSombre", { opacite: 0.5 });
    p.peins(trait([[4, 2], [-6, -70], [16, -140], [4, -220]], 38, 22), "boisSombre"); p.peins(trait([[10, -120], [60, -180], [100, -230]], 20, 12), "boisSombre"); p.peins(trait([[4, -140], [-50, -196], [-90, -230]], 19, 11), "boisSombre"); p.peins(trait([[-4, -10], [-14, -70], [6, -130]], 9, 5), "bois", { bord: 2 });
    feuillage(p, [[-108, -248, 62], [104, -252, 64], [-50, -312, 72], [44, -318, 76], [-4, -252, 66], [152, -218, 40], [-158, -216, 40]], ["vermillonSombre", "vermillon", "vermillonClair"]);
    // un feuillage découpé : des feuilles dépassent en bordure
    const r = hasard(12);
    for (const [a, b, q] of [[-108, -248, 62], [104, -252, 64], [-50, -312, 72], [44, -318, 76], [152, -218, 40], [-158, -216, 40], [-4, -252, 66]] as [number, number, number][]) for (let i = 0; i < 7; i++) { const t = (i / 7) * 6.283 + r(), k = q * (0.8 + r() * 0.24), y1 = b + Math.sin(t) * k; p.peins(feuille(a + Math.cos(t) * k, y1, 15 + r() * 6, r() * 6), y1 > b + q * 0.3 ? "vermillonSombre" : (["vermillon", "vermillonClair"] as const)[Math.floor(r() * 1.6)]!, { bord: 1.4 }); }
  });
}

export const scene: Scene = {
  dessine({ ciel, lointain, sujet, avant }, format) {
    const L = format === "paysage", { w, h } = ciel;
    // plafond, linteau, sol ; O : baie sur le jardin ; B : limite des tatamis au fond de la pièce
    const yc = L ? 72 : 136, yl = L ? 164 : 250, ys = L ? 760 : 940, O = L ? { x: 470, d: 1200 } : { x: 262, d: 776 }, B = L ? 1236 : 730;
    const vx = L ? 900 : 540, vy = L ? 400 : 560, lo = O.d - O.x;

    // jardin
    const hr = L ? 560 : 720, seuil = ys - (L ? 66 : 74);
    ciel.peins(rect(O.x - 30, yl - 20, lo + 60, hr - yl + 40, 0), "ciel"); ciel.peins(rect(O.x - 30, hr - 230, lo + 60, 260, 0), "cielClair", { opacite: 0.85, bord: 16 });
    if (L) { nuage(ciel, 690, 292, 0.52); nuage(ciel, 1130, 340, 0.4, true); } else { nuage(ciel, 400, 372, 0.46); }
    const haie = Array.from({ length: L ? 9 : 7 }, (_, i): [number, number, number] => [O.x - 10 + i * (lo / (L ? 8 : 6)), hr - 128 - (i % 3) * 16, 62]);
    feuillage(lointain, haie, ["feuilleSombre", "collineProche", "feuilleClaire"]);
    // palissade de bambou
    lointain.peins(rect(O.x - 30, hr - 112, lo + 60, 130, 0), "feuilleSombre");
    for (let x = O.x - 10; x < O.d + 10; x += 21) { lointain.peins(rect(x, hr - 126, 20, 146, 5), "paille", { bord: 2 }); lointain.peins(rect(x + 13, hr - 124, 6, 142, 2), "boisClair", { bord: 1.8, opacite: 0.75 }); }
    for (const y of [hr - 104, hr - 40]) { lointain.peins(rect(O.x - 20, y, lo + 40, 14, 4), "boisClair", { bord: 2 }); for (let x = O.x + 22; x < O.d; x += 84) lointain.peins(rect(x, y - 4, 9, 22, 2), "boisSombre", { bord: 1.8 }); }
    // mousse, pierres de gué
    lointain.peins(rect(O.x - 30, hr, lo + 60, ys - hr, 0), "feuille"); lointain.peins(union(rond(O.x + lo * 0.2, hr + 40, lo * 0.34, 34), rond(O.x + lo * 0.82, hr + 30, lo * 0.3, 28)), "feuilleClaire", { opacite: 0.75 });
    if (L) {
      for (const [i, [e, d]] of ([[15, 26], [17, -20], [14, 44], [15, -40]] as Pt[]).entries()) bambou(lointain, 520 + i * 34, hr + 16 + (i % 2) * 12, 470, e, d, 3 + i);
      erable(lointain, 930, hr + 52, 1.02); rocher(lointain, 740, hr + 84, 0.86); rocher(lointain, 1130, hr + 74, 0.66);
      for (const [a, b, r] of [[850, hr + 116, 52], [972, hr + 98, 44], [1064, hr + 122, 50]] as [number, number, number][]) { lointain.peins(rond(a, b + 4, r, 13), "pierreSombre"); lointain.peins(rond(a, b, r, 12), "pierreClaire", { bord: 2 }); }
    } else {
      for (const [i, [e, d]] of ([[15, 20], [16, -24], [14, 36]] as Pt[]).entries()) bambou(lointain, 300 + i * 32, hr + 18 + (i % 2) * 12, 480, e, d, 3 + i);
      erable(lointain, 590, hr + 54, 1.0); rocher(lointain, 432, hr + 104, 0.78); rocher(lointain, 724, hr + 92, 0.56);
      for (const [a, b, r] of [[560, hr + 128, 48], [672, hr + 118, 42]] as [number, number, number][]) { lointain.peins(rond(a, b + 4, r, 13), "pierreSombre"); lointain.peins(rond(a, b, r, 12), "pierreClaire", { bord: 2 }); }
    }
    for (const [a, b] of [[0.4, 58], [0.52, 84], [0.72, 66], [0.86, 96], [0.6, 60], [0.3, 104]] as Pt[]) lointain.peins(feuille(O.x + lo * a, hr + b, 14, a * 9), a > 0.6 ? "vermillon" : "ambre", { bord: 1.4 });
    // galerie de bois
    lointain.peins(rect(O.x - 30, seuil, lo + 60, ys - seuil + 10, 0), "boisClair"); lointain.peins(union(rect(O.x - 30, seuil + 22, lo + 60, 4, 1), rect(O.x - 30, seuil + 46, lo + 60, 4, 1)), "bois", { opacite: 0.6, bord: 2 }); lointain.peins(rect(O.x - 30, seuil - 4, lo + 60, 9, 2), "paille", { bord: 2 });

    // murs, plafond, linteau
    sujet.peins(rect(-20, yc - 10, w + 40, yl - yc + 20, 0), "creme"); sujet.peins(rect(O.d - 2, yl - 6, w - O.d + 30, ys - yl + 20, 0), "mur"); sujet.peins(rect(O.d - 2, yl - 6, w - O.d + 30, 40, 0), "boisClair", { opacite: 0.3, bord: 8 });
    sujet.peins(rect(-20, -20, w + 40, yc + 20, 0), "boisClair"); for (let x = vx - 1400, i = 0; x < vx + 1400; x += 128, i++) sujet.peins(poly([[x, yc], [x + 14, yc], [vx + (x + 14 - vx) * 1.4, -20], [vx + (x - vx) * 1.4, -20]], 1), "bois", { opacite: 0.75 });
    sujet.peins(rect(-20, yc - 12, w + 40, 24, 3), "bois"); sujet.peins(rect(-20, yc + 6, w + 40, 7, 2), "boisSombre", { bord: 2, opacite: 0.7 });
    // cloison de papier, puis un panneau à demi tiré à droite de la baie
    if (L) { shoji(sujet, -30, yl + 8, 252, ys - yl - 8, 3, 6); shoji(sujet, 218, yl + 8, 256, ys - yl - 8, 3, 6, true); shoji(sujet, O.d - 70, yl + 8, 128, ys - yl - 8, 2, 6); }
    else { shoji(sujet, -20, yl + 8, 286, ys - yl - 8, 3, 7, true); shoji(sujet, O.d - 44, yl + 8, 104, ys - yl - 8, 2, 7); }
    sujet.peins(rect(-20, yl - 14, w + 40, 28, 3), "bois"); sujet.peins(rect(-20, yl - 14, w + 40, 8, 2), "boisClair", { bord: 2 });
    for (const x of L ? [O.d + 54] : [O.d + 53]) { sujet.peins(rect(x, yc, 26, ys - yc, 3), "bois"); sujet.peins(rect(x + 17, yc, 9, ys - yc, 2), "boisSombre", { opacite: 0.6, bord: 2 }); }

    // sol : plancher à droite, tatamis à gauche, avec leurs bordures
    const S = (x: number, y: number): Pt => [vx + (x - vx) * ((y - vy) / (ys - vy)), y], bas = h + 20;
    sujet.peins(rect(-20, ys, w + 40, bas - ys, 0), "boisClair"); const plancher = poly([[B, ys], [w + 40, ys], [w + 40, bas], S(B, bas)], 0);
    for (let i = 1; i < 9; i++) sujet.peins(trait([S(B + i * 74, ys), S(B + i * 74, bas)], 3, 6), "bois", { dans: plancher, opacite: 0.55, bord: 2 });
    const tatami = poly([[-60, ys], [B, ys], S(B, bas), [-60, bas]], 0);
    sujet.peins(tatami, "paille"); sujet.peins(tatami, "tilleul", { opacite: 0.22 }); sujet.peins(tatami, "sableClair", { opacite: 0.24 });
    for (let y = ys + 12, r = hasard(9); y < h; y += 13) for (let k = 0; k < 3; k++) { const a = r() * w; sujet.peins(rect(a, y, 90 + r() * 160, 3, 1), "boisClair", { dans: tatami, opacite: 0.4, bord: 1.8 }); }
    const large = L ? 330 : 300, rangs = L ? [1, 1.36, 1.86, 2.5] : [1, 1.5, 2.2, 3.2, 4.4], yk = (k: number) => vy + (ys - vy) * k;
    for (let i = 1; i < 5; i++) sujet.peins(poly([S(B - i * large - 5, ys), S(B - i * large + 5, ys), S(B - i * large + 5, bas), S(B - i * large - 5, bas)], 0), "feuilleSombre", { dans: tatami, opacite: 0.85, bord: 2 });
    for (let i = 0; i < 5; i++) for (const [j, k] of rangs.entries()) if (j && (i + j) % 2) { const [a] = S(B - (i + 1) * large, yk(k)), [b] = S(B - i * large, yk(k)); sujet.peins(rect(a, yk(k) - 2, b - a, 5 + k * 1.5, 1), "feuilleSombre", { dans: tatami, opacite: 0.7, bord: 2 }); }
    // lumière du jardin sur le sol
    sujet.peins(poly([S(O.x + 40, ys), S(O.d - 90, ys), [S(O.d - 90, ys)[0] - (L ? 130 : 90), ys + (L ? 180 : 250)], [S(O.x + 40, ys)[0] - (L ? 230 : 170), ys + (L ? 180 : 250)]], 4), "lampeVive", { dans: tatami, opacite: 0.55, bord: 6 });
    // bord de l'estrade
    sujet.peins(poly([[B, ys], [B + 14, ys], S(B + 20, bas), S(B, bas)], 0), "bois"); sujet.peins(poly([[B + 10, ys], [B + 20, ys], S(B + 34, bas), S(B + 18, bas)], 0), "boisSombre", { opacite: 0.8 });
    sujet.peins(rect(-20, ys - 6, B + 20, 14, 2), "bois");

    // côté comptoir
    const C = L ? { x: 1372, y: 630, b: 912 } : { x: 806, y: 838, b: 1120 }, e1 = L ? { x: 1562, l: 280, y: [358, 474] } : { x: 890, l: 230, y: [492] };
    for (const [i, y] of e1.y.entries()) {
      const n = L ? 4 : 2, pas = (e1.l - 24) / (L ? 4 : 2.6);
      for (let k = 0; k < n; k++) { const X = e1.x + 44 + k * pas; if ((k + i) % 2) boiteThe(sujet, X, y, 1, (["feuille", "corail", "rideau"] as const)[(k + i) % 3]!, "creme"); else petitBol(sujet, X, y, 1.02, (["azur", "blanc", "menthe", "vermillonClair"] as const)[(k + i * 2) % 4]!, (["rideau", "tuile", "collineProche", "vermillonSombre"] as const)[(k + i * 2) % 4]!); }
      sujet.peins(rect(e1.x + 4, y + 10, e1.l, 14, 2), "bois", { opacite: 0.35 }); sujet.peins(rect(e1.x, y, e1.l, 16, 4), "bois"); sujet.peins(rect(e1.x, y, e1.l, 6, 2), "boisClair", { bord: 2 });
    }
    sujet.peins(rect(C.x - 6, C.b - 10, w, 26, 8), "boisSombre", { opacite: 0.35 }); sujet.peins(rect(C.x, C.y + 10, w - C.x + 30, C.b - C.y - 10, 4), "bois");
    for (let x = C.x + 16; x < w; x += 46) { sujet.peins(rect(x, C.y + 40, 34, C.b - C.y - 78, 4), "boisClair", { opacite: 0.75, bord: 2.2 }); }
    sujet.peins(rect(C.x, C.b - 26, w - C.x + 30, 26, 2), "boisSombre"); sujet.peins(rect(C.x - 22, C.y - 14, w - C.x + 60, 34, 8), "boisClair"); sujet.peins(rect(C.x - 22, C.y - 14, w - C.x + 60, 10, 4), "paille", { bord: 2 }); sujet.peins(rect(C.x - 10, C.y + 18, w - C.x + 40, 12, 2), "boisSombre", { opacite: 0.6 });
    if (L) { vase(sujet, 1436, C.y - 6, 0.98); cloche(sujet, 1668, C.y - 6, 0.82); boule(sujet, 1650, 206, 62, 206); }
    else { vase(sujet, 926, C.y - 6, 0.86); boule(sujet, 962, 312, 72, 312); }

    // premier plan : coussins, table garnie, tabourets
    if (L) {
      coussin(avant, 112, 884, 0.8, "rideau", "tuile", "nuitBas"); coussin(avant, 1290, 1062, 0.9, "corail", "vermillonClair", "vermillonSombre");
      tableBasse(avant, 650, 1150, 940, 132);
      theiere(avant, 322, 984, 1); bol(avant, 540, 990, 1); vapeur(avant, 540, 896); gateau(avant, 752, 986, 0.98); cafe(avant, 972, 990, 1); vapeur(avant, 972, 888);
      tabouret(avant, 1500, 1060, 1.05); tabouret(avant, 1716, 1060, 1.05);
    } else {
      coussin(avant, 300, 1176, 0.96, "rideau", "tuile", "nuitBas"); tabouret(avant, 958, 1290, 1.0);
      tableBasse(avant, 510, 1590, 940, 140);
      theiere(avant, 182, 1416, 1); bol(avant, 400, 1422, 1); vapeur(avant, 400, 1328); gateau(avant, 612, 1418, 0.98); cafe(avant, 832, 1422, 1); vapeur(avant, 832, 1320);
      coussin(avant, 720, 1790, 1.16, "corail", "vermillonClair", "vermillonSombre");
    }
    allege([ciel, lointain, sujet, avant]);
  },
};
