/** Toit d'immeuble, fin d'après-midi claire. Le linge sèche, la ville basse s'étend jusqu'aux collines. */
import { courbe, lisse, poly, rect, rond, trait, union, type Pt } from "../lib/formes.ts";
import { bande, nuage } from "../lib/objets.ts";
import type { Couleur } from "../lib/palette.ts";
import { hasard, type Plan } from "../lib/plan.ts";
import type { Scene } from "../lib/scene.ts";

/** Petit immeuble de la ville basse. */
function immeuble(p: Plan, x: number, bas: number, l: number, h: number, mur: Couleur, toit: Couleur, graine: number) {
  p.peins(rect(x, bas - h, l, h + 10, 4), mur);
  p.peins(rect(x + l * 0.76, bas - h, l * 0.24, h + 10, 3), "pierre", { opacite: 0.32 });
  p.peins(rect(x - 5, bas - h - 9, l + 10, 15, 4), toit);
  const r = hasard(graine), n = Math.max(2, Math.floor(l / 34)), pas = (l - 16) / n;
  for (let y = bas - h + 20; y < bas - 26; y += 36) for (let c = 0; c < n; c++) {
    const v = r();
    p.peins(rect(x + 10 + c * pas, y, pas * 0.62, 18, 3), v > 0.78 ? "lampe" : v > 0.4 ? "tuile" : "ciel", { bord: 1.6 });
  }
  if (graine % 3 === 0) p.peins(union(trait([[x + l * 0.3, bas - h], [x + l * 0.3, bas - h - 46]], 4), trait([[x + l * 0.3 - 16, bas - h - 40], [x + l * 0.3 + 16, bas - h - 40]], 3), trait([[x + l * 0.3 - 11, bas - h - 29], [x + l * 0.3 + 11, bas - h - 29]], 3)), "ardoiseClaire", { bord: 1.2 });
}

function maison(p: Plan, x: number, y: number, s: number, toit: Couleur) {
  p.en(x, y, s, () => {
    p.peins(rect(-70, -66, 140, 76, 4), "mur");
    p.peins(union(rect(-48, -48, 34, 28, 4), rect(12, -48, 34, 28, 4)), "lampe", { bord: 2 });
    p.peins(poly([[-92, -62], [92, -62], [54, -116], [-54, -116]], 9), toit);
    p.peins(poly([[-92, -62], [92, -62], [87, -75], [-87, -75]], 3), "ardoiseClaire", { opacite: 0.4, bord: 2 });
  });
}

/** Rambarde : lisse, traverse basse, barreaux. */
function rambarde(p: Plan, w: number, y: number, h: number) {
  p.peins(rect(-20, y + h - 26, w + 40, 34, 4), "pierreClaire"); p.peins(rect(-20, y + h - 6, w + 40, 16, 4), "pierre");
  for (let x = 12; x < w; x += 46) p.peins(rect(x, y + 8, 9, h - 28, 2), "blanc", { bord: 1.8 });
  for (let x = 150; x < w + 40; x += 368) { p.peins(rect(x - 4, y - 4, 20, h - 18, 4), "blanc"); p.peins(rect(x + 8, y + 6, 8, h - 28, 2), "nuageOmbre", { bord: 2 }); }
  p.peins(rect(-20, y, w + 40, 18, 7), "blanc"); p.peins(rect(-20, y + 11, w + 40, 8, 3), "nuageOmbre", { bord: 2 });
  p.peins(rect(-20, y + h - 50, w + 40, 9, 3), "nuageOmbre", { bord: 2 });
}

function cintre(p: Plan, l: number) {
  p.peins(union(trait([[0, -30], [0, -8]], 5), trait([[-l, 16], [0, -9], [l, 16]], 7)), "boisClair", { bord: 1.6 });
}

function chemise(p: Plan, x: number, y: number, s: number, c: Couleur, ombre: Couleur, motif?: Couleur) {
  p.en(x, y, s, () => {
    cintre(p, 56);
    const f = courbe([[-40, 2], [-74, 16], [-118, 78], [-84, 104], [-64, 82], [-62, 150], [-56, 214], [4, 222], [70, 210], [66, 140], [64, 80], [88, 100], [118, 70], [74, 14], [40, 2], [0, 20]]);
    p.peins(f, c);
    if (motif) for (let k = 0; k < 4; k++) p.peins(rect(-130, 62 + k * 40, 260, 15, 3), motif, { dans: f, bord: 2 });
    p.peins(courbe([[30, 10], [80, 10], [124, 70], [90, 110], [76, 220], [36, 226], [48, 120]]), ombre, { dans: f, opacite: 0.65 });
    p.peins(courbe([[-34, 0], [0, 32], [34, 0], [0, 12]]), motif ?? "blanc", { bord: 2 });
  });
}

function drap(p: Plan, x: number, y: number, l: number, h: number, c: Couleur, ombre: Couleur, rayure?: Couleur) {
  const v = l * 0.05, f = courbe([[x, y - 6], [x + l * 0.5, y], [x + l, y - 6], [x + l + 6, y + h * 0.5], [x + l + 12, y + h - 4], [x + l + 4, y + h + v * 0.4], [x + l * 0.7, y + h + v], [x + l * 0.36, y + h - v * 0.3], [x + 14, y + h + v * 0.6], [x + 7, y + h - 6], [x + 2, y + h * 0.5]]);
  p.peins(f, c);
  if (rayure) p.peins(union(rect(x - 20, y + h * 0.72, l + 60, 13, 3), rect(x - 20, y + h * 0.82, l + 60, 13, 3)), rayure, { dans: f, bord: 2 });
  for (const k of l > 130 ? [0.24, 0.52, 0.8] : [0.62]) p.peins(trait([[x + l * k, y + 14], [x + l * k + 4, y + h * 0.5], [x + l * k + 14, y + h + 10]], 7, l > 130 ? 24 : 16), ombre, { dans: f, opacite: l > 130 ? 0.75 : 0.45 });
  for (const k of [0.12, 0.88]) p.peins(rect(x + l * k - 5, y - 15, 11, 30, 3), "corail", { bord: 1.6 });
}

function chaussettes(p: Plan, x: number, y: number, s: number, c: Couleur, bout: Couleur) {
  p.en(x, y, s, () => {
    for (const [a, m] of [[-34, false], [36, false]] as [number, boolean][]) p.en(a, 0, 1, () => {
      const f = courbe([[-20, 0], [20, 0], [21, 62], [30, 90], [58, 104], [56, 130], [14, 132], [-18, 108], [-20, 60]]);
      p.peins(f, c);
      p.peins(union(rect(-30, -4, 60, 20, 2), rond(56, 118, 20)), bout, { dans: f, bord: 2 });
      p.peins(rect(-30, 34, 60, 9, 2), bout, { dans: f, bord: 2 });
      p.peins(rect(-5, -16, 10, 28, 3), "tilleul", { bord: 1.6 });
    }, m);
  });
}

/** Cage d'escalier et réservoir d'eau. Origine : milieu du pied. */
function edicule(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(poly([[-180, -8], [190, -8], [330, 34], [-60, 34]], 10), "pierre", { opacite: 0.7 });
    const mur = rect(-190, -330, 380, 336, 5);
    p.peins(mur, "creme");
    p.peins(rect(96, -330, 100, 340, 4), "mur", { dans: mur });
    p.peins(rect(-190, -24, 380, 30, 3), "sableOmbre", { dans: mur, opacite: 0.8 });
    p.peins(rect(-208, -352, 416, 34, 7), "tuileRouge"); p.peins(rect(-208, -330, 416, 12, 3), "boisClair", { opacite: 0.6, bord: 2 });
    // porte, fenêtre, lampe
    p.peins(rect(-146, -236, 138, 240, 6), "pierreClaire"); p.peins(rect(-134, -224, 114, 228, 5), "rideau");
    p.peins(rect(-116, -204, 78, 72, 5), "lampe", { bord: 2 }); p.peins(rect(-108, -196, 28, 56, 3), "lampeVive", { bord: 2 });
    p.peins(rond(-38, -104, 8), "ambre", { bord: 2 });
    p.halo(-77, -272, 90, "lampe", 0.6); p.peins(union(rect(-92, -288, 30, 12, 3)), "ardoise", { bord: 2 }); p.peins(rond(-77, -268, 13), "lampeVive", { bord: 2 });
    p.peins(rect(34, -232, 112, 84, 6), "blanc"); p.peins(rect(43, -223, 43, 66, 3), "ciel", { bord: 2 }); p.peins(rect(94, -223, 43, 66, 3), "ciel", { bord: 2 });
    p.peins(union(trait([[50, -176], [76, -212]], 7), trait([[104, -172], [128, -206]], 7)), "blanc", { opacite: 0.7, bord: 2 });
    // réservoir sur ses pieds
    p.peins(union(rect(-128, -424, 16, 76, 2), rect(-34, -424, 14, 76, 2), rect(50, -424, 14, 76, 2), rect(116, -424, 16, 76, 2)), "ardoiseClaire");
    p.peins(union(trait([[-120, -354], [-28, -418]], 7), trait([[124, -354], [58, -418]], 7)), "ardoiseClaire", { bord: 2 });
    p.peins(rect(-150, -436, 304, 20, 5), "ardoise");
    const cuve = rect(-138, -640, 276, 208, 26);
    p.peins(cuve, "vermillonClair");
    p.peins(rect(56, -650, 100, 230, 10), "vermillon", { dans: cuve, opacite: 0.75 });
    p.peins(rect(-112, -616, 24, 160, 12), "creme", { dans: cuve, opacite: 0.65 });
    for (const a of [-590, -482]) p.peins(rect(-144, a, 288, 13, 5), "creme", { bord: 2 });
    const dome = courbe([[-148, -632], [-104, -668], [0, -690], [104, -668], [148, -632], [0, -622]]);
    p.peins(dome, "creme"); p.peins(courbe([[30, -700], [160, -660], [160, -616], [70, -622], [70, -664]]), "sableOmbre", { dans: dome, opacite: 0.8 });
    p.peins(rect(-24, -704, 48, 24, 7), "ardoiseClaire");
    // tuyau et échelle
    p.peins(trait([[142, -470], [168, -462], [170, -420], [170, -30]], 13), "pierre");
    p.peins(union(rect(-104, -652, 7, 304, 2), rect(-58, -652, 7, 304, 2), ...Array.from({ length: 9 }, (_, i) => rect(-104, -628 + i * 32, 50, 6, 2))), "ardoiseClaire", { bord: 1.6 });
  });
}

/** Bloc extérieur de climatiseur. */
function clim(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(poly([[-80, -6], [90, -6], [140, 14], [-40, 14]], 6), "pierre", { opacite: 0.7 });
    p.peins(union(rect(-70, -14, 26, 16, 2), rect(48, -14, 26, 16, 2)), "ardoiseClaire");
    p.peins(rect(-90, -132, 180, 122, 9), "blanc"); p.peins(rect(58, -132, 34, 122, 6), "nuageOmbre");
    p.peins(rond(-20, -72, 47), "pierreClaire"); p.peins(rond(-20, -72, 38), "pierreSombre", { bord: 2 });
    for (let k = 0; k < 3; k++) { const t = k * 2.094 + 0.4; p.peins(rond(-20 + Math.cos(t) * 18, -72 + Math.sin(t) * 18, 19, 9, t + 0.5), "pierreClaire", { bord: 2 }); }
    p.peins(rond(-20, -72, 7), "blanc", { bord: 1.6 });
    p.peins(union(...[0, 1, 2].map((k) => rect(64, -112 + k * 16, 20, 6, 2))), "pierre", { bord: 1.4 });
  });
}

type Plante = "longues" | "fleurs";
function pot(p: Plan, x: number, y: number, s: number, genre: Plante, terre: Couleur, bord: Couleur, fleur: Couleur = "corail") {
  p.en(x, y, s, () => {
    p.peins(poly([[-34, -8], [40, -8], [104, 10], [6, 14]], 6), "pierre", { opacite: 0.7 });
    if (genre === "longues") for (const [a, b, c] of [[-46, -120, -0.4], [50, -112, 0.5], [-14, -152, -0.06], [22, -142, 0.2]] as [number, number, number][]) {
      p.peins(rond(a, b, 21, 60, c), a < 0 ? "feuilleSombre" : "feuille");
      p.peins(rond(a - 5, b - 6, 6, 40, c), a < 0 ? "feuille" : "feuilleClaire", { opacite: 0.8, bord: 2 });
    }
    else {
      for (const [a, b, r, c] of [[-44, -108, 34, "feuilleSombre"], [44, -106, 34, "feuilleSombre"], [0, -128, 44, "feuille"], [-24, -104, 30, "feuille"], [30, -100, 28, "feuille"]] as [number, number, number, Couleur][]) p.peins(rond(a, b, r), c);
      for (const [a, b] of [[-46, -120], [-6, -146], [36, -122], [8, -108]] as Pt[]) p.peins(rond(a, b, 17, 9, -0.5), "feuilleClaire", { bord: 2 });
      for (const [a, b] of [[-50, -126], [-10, -164], [38, -140], [-16, -110], [58, -100]] as Pt[]) {
        p.peins(union(...[0, 1, 2, 3, 4].map((k) => rond(a + Math.cos(k * 1.257 - 1.57) * 12, b + Math.sin(k * 1.257 - 1.57) * 12, 10))), fleur, { bord: 2 });
        p.peins(rond(a, b, 7), "citron", { bord: 1.6 });
      }
    }
    const f = poly([[-50, -78], [50, -78], [38, 0], [-38, 0]], 8);
    p.peins(f, terre); p.peins(poly([[18, -80], [54, -80], [44, 4], [14, 4]], 4), bord, { dans: f, opacite: 0.7 });
    p.peins(rect(-56, -90, 112, 22, 7), bord);
  });
}

function chaise(p: Plan, x: number, y: number, s: number, c: Couleur, ombre: Couleur, miroir = false) {
  p.en(x, y, s, () => {
    p.peins(poly([[-50, -8], [60, -8], [130, 14], [0, 14]], 8), "pierre", { opacite: 0.7 });
    p.peins(union(trait([[-54, 0], [-50, -110]], 12), trait([[-18, -16], [-20, -110]], 10), trait([[60, 0], [52, -110]], 12), trait([[34, -16], [30, -110]], 10)), "boisSombre");
    p.peins(union(trait([[-52, -100], [-72, -270]], 13), trait([[-24, -110], [-40, -276]], 11)), "bois");
    p.peins(poly([[-84, -276], [-34, -284], [-22, -186], [-68, -176]], 16), c); p.peins(poly([[-52, -284], [-34, -284], [-22, -186], [-40, -180]], 8), ombre, { opacite: 0.75 });
    p.peins(poly([[-66, -124], [-34, -142], [66, -142], [62, -118]], 8), c); p.peins(rect(-66, -124, 130, 20, 7), ombre);
  }, miroir);
}

function table(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(44, 2, 120, 16), "pierre", { opacite: 0.7 });
    p.peins(union(trait([[-44, 0], [0, -90], [0, -160]], 12), trait([[44, 0], [0, -90]], 12)), "ardoiseClaire");
    p.peins(rond(0, -160, 122, 27), "boisClair"); p.peins(rond(0, -168, 122, 26), "paille");
    p.peins(rond(-26, -172, 74, 12), "creme", { opacite: 0.55 });
    // deux verres de thé froid et une carafe
    for (const [a, b] of [[-62, -164], [58, -160]] as Pt[]) { p.peins(poly([[a - 14, b - 40], [a + 14, b - 40], [a + 11, b], [a - 11, b]], 4), "cielBas", { bord: 2 }); p.peins(poly([[a - 13, b - 26], [a + 13, b - 26], [a + 11, b], [a - 11, b]], 4), "ambre", { bord: 2 }); }
    p.peins(courbe([[-20, -170], [-24, -212], [-12, -246], [12, -246], [24, -212], [20, -170]]), "cielBas"); p.peins(courbe([[-19, -170], [-23, -208], [0, -214], [23, -208], [19, -170]]), "ambre", { bord: 2 });
    p.peins(rect(-15, -258, 30, 15, 5), "rideau", { bord: 2 });
  });
}

function oiseau(p: Plan, x: number, y: number, s: number, miroir = false) {
  p.en(x, y, s, () => {
    p.peins(union(trait([[-6, 0], [-4, -16]], 4), trait([[8, 0], [6, -16]], 4)), "boisSombre", { bord: 1.4 });
    p.peins(poly([[-34, -34], [-86, -16], [-80, -4], [-28, -18]], 6), "boisSombre", { bord: 2 });
    const corps = union(rond(0, -36, 42, 30, -0.2), rond(30, -62, 25));
    p.peins(corps, "bois"); p.peins(union(rond(16, -20, 38, 20, -0.4), rond(40, -52, 13)), "creme", { dans: corps });
    p.peins(courbe([[-46, -28], [-20, -54], [12, -46], [2, -24], [-26, -16]]), "boisSombre", { bord: 2 });
    p.peins(poly([[50, -66], [72, -58], [50, -51]], 3), "ambre", { bord: 1.6 }); p.peins(rond(37, -66, 4), "cheveux", { bord: 1 });
  }, miroir);
}

export const scene: Scene = {
  dessine({ ciel, lointain, sujet, avant }, format) {
    const L = format === "paysage", { w, h } = ciel;
    const hor = L ? 640 : 830, sol = L ? 800 : 1010;

    const bas = hor + 60;
    ciel.peins(bande(w, -20, bas), "ciel");
    ciel.peins(courbe([[-60, hor * 0.44], [w * 0.3, hor * 0.36], [w * 0.7, hor * 0.46], [w + 60, hor * 0.36], [w + 60, bas], [-60, bas]]), "cielClair", { opacite: 0.75, bord: 14 });
    ciel.peins(courbe([[-60, hor * 0.7], [w * 0.4, hor * 0.62], [w + 60, hor * 0.7], [w + 60, bas], [-60, bas]]), "creme", { opacite: 0.6, bord: 46 });
    ciel.halo(w * 0.1, hor * 0.82, L ? 520 : 440, "lampe", 0.55);
    if (L) { nuage(ciel, 1000, 200, 0.95); nuage(ciel, 1690, 270, 0.9, true); nuage(ciel, 80, 170, 0.8, true); nuage(ciel, 520, 120, 0.55); }
    else { nuage(ciel, 250, 250, 1.1); nuage(ciel, 610, 380, 0.6, true); }
    // le ciel caché par la ville et le toit ne ferait qu'alourdir l'image
    ciel.toile.getContext("2d").clearRect(0, bas - 20, w, h);

    // collines, puis ville basse en deux rangs
    lointain.peins(courbe([[-80, hor - 110], [w * 0.2, hor - 190], [w * 0.45, hor - 120], [w * 0.68, hor - 215], [w * 0.88, hor - 130], [w + 80, hor - 180], [w + 80, hor + 60], [-80, hor + 60]]), "colline");
    lointain.peins(courbe([[-80, hor - 60], [w * 0.3, hor - 105], [w * 0.55, hor - 60], [w * 0.8, hor - 110], [w + 80, hor - 60], [w + 80, hor + 60], [-80, hor + 60]]), "collineProche");
    lointain.peins(bande(w, hor + 20, hor + 170), "collineProche");
    const r = hasard(21), murs: Couleur[] = ["mur", "pierreClaire", "creme", "cielClair", "sable"], toits: Couleur[] = ["tuile", "tuileRouge", "pierreSombre", "collineProche"];
    for (let x = -30, i = 0; x < w; i++) { const l = 78 + r() * 62; immeuble(lointain, x, hor + 70, l, 90 + r() * 90, murs[i % 5]!, toits[(i * 3) % 4]!, i + 1); x += l + 8; }
    for (let x = 40, i = 0; x < w + 60; x += 176, i++) maison(lointain, x, hor + 118 + (i % 2) * 12, 0.95, (["tuile", "tuileRouge", "ardoiseClaire"] as const)[i % 3]!);
    for (let x = -20, i = 0; x < w + 60; x += 88, i++) lointain.peins(union(rond(x, hor + 142, 48, 30), rond(x + 36, hor + 130, 32, 28)), i % 3 ? "feuille" : "feuilleClaire");
    lointain.toile.getContext("2d").clearRect(0, sol + 30, w, h);

    // le toit : dalles claires, soleil rasant venu de la gauche
    sujet.peins(bande(w, sol - 4, h + 20), "pierreClaire");
    sujet.peins(poly([[-40, sol + 40], [w * 0.62, sol + 10], [w * 0.9, h + 40], [-40, h + 40]], 20), "sableClair", { opacite: 0.75, bord: 8 });
    const fuite = L ? 860 : 540;
    for (let k = -6; k <= 6; k++) sujet.peins(trait([[fuite + k * (L ? 190 : 150), sol + 4], [fuite + k * (L ? 330 : 300), h + 20]], 3, 6), "pierre", { opacite: 0.4, bord: 2 });
    for (let k = 1, y = sol + 46; y < h; k++, y += 46 + k * 22) sujet.peins(rect(-20, y, w + 40, 4 + k * 0.4, 1), "pierre", { opacite: 0.4, bord: 2 });
    rambarde(sujet, w, L ? 660 : 850, L ? 150 : 170);

    // séchoir : deux pieds, une perche, le linge
    const [x0, x1, yp, pied] = L ? [150, 1010, 262, 880] : [52, 652, 420, 1080];
    for (const x of [x0, x1]) {
      sujet.peins(poly([[x - 30, pied], [x + 40, pied], [x + 190, pied + 26], [x + 60, pied + 28]], 8), "pierre", { opacite: 0.6 });
      sujet.peins(rect(x - 8, yp - 30, 17, pied - yp + 28, 4), "ardoiseClaire"); sujet.peins(rect(x + 2, yp - 24, 7, pied - yp + 20, 2), "ardoise", { bord: 2, opacite: 0.7 });
      sujet.peins(poly([[x - 52, pied + 8], [x + 52, pied + 8], [x + 38, pied - 24], [x - 38, pied - 24]], 8), "pierreSombre");
    }
    sujet.peins(rect(x0 - 44, yp - 8, x1 - x0 + 88, 15, 7), "paille"); sujet.peins(rect(x0 - 44, yp + 1, x1 - x0 + 88, 6, 3), "boisClair", { bord: 2 });
    if (L) {
      chemise(sujet, 290, yp + 30, 1.12, "corail", "vermillon");
      drap(sujet, 440, yp + 4, 190, 290, "blanc", "nuageOmbre");
      drap(sujet, 664, yp + 4, 98, 200, "citron", "ambre", "blanc");
      chaussettes(sujet, 850, yp + 10, 1.0, "blanc", "rideau");
    } else {
      chemise(sujet, 186, yp + 30, 1.0, "corail", "vermillon");
      drap(sujet, 322, yp + 4, 128, 236, "citron", "ambre", "blanc");
      chaussettes(sujet, 540, yp + 10, 0.95, "blanc", "rideau");
    }

    if (L) { edicule(sujet, 1420, 880, 1.0); clim(sujet, 1700, 880, 0.95); clim(sujet, 1130, 862, 0.85); oiseau(sujet, 880, 662, 0.72, true); }
    else { edicule(sujet, 862, 1080, 0.98); }

    // guirlande d'ampoules, du séchoir à la cage d'escalier
    if (L) {
      const fil: Pt[] = [[1010, 240], [1088, 432], [1216, 536]], pts = lisse(fil);
      sujet.peins(trait(fil, 4), "ardoiseClaire", { bord: 1.2 });
      for (const k of [5, 10, 15, 20, 25]) { const [a, b] = pts[k]!; sujet.halo(a, b + 14, 52, "lampe", 0.7); sujet.peins(rect(a - 4, b - 2, 8, 10, 2), "ardoise", { bord: 1.2 }); sujet.peins(rond(a, b + 18, 10, 13), "lampeVive", { bord: 2 }); }
    }

    // premier plan
    if (L) {
      chaise(avant, 480, 1050, 0.95, "azur", "tuile"); table(avant, 660, 1065, 0.95); chaise(avant, 840, 1050, 0.95, "azur", "tuile", true);
      pot(avant, 1070, 1075, 1.0, "fleurs", "corail", "vermillonSombre", "rose"); pot(avant, 1200, 1010, 0.9, "longues", "tuile", "rideau");
      pot(avant, 250, 1050, 1.1, "fleurs", "corail", "vermillonSombre", "blanc");
      pot(avant, 60, 1230, 1.8, "longues", "corail", "vermillonSombre"); pot(avant, 1700, 1235, 1.9, "fleurs", "corail", "vermillonSombre", "ambre"); pot(avant, 1540, 1220, 1.3, "longues", "menthe", "collineProche");
    } else {
      chaise(avant, 330, 1410, 1.0, "azur", "tuile"); table(avant, 520, 1430, 1.0); chaise(avant, 710, 1410, 1.0, "azur", "tuile", true);
      clim(avant, 965, 1190, 0.95);
      pot(avant, 168, 1240, 1.05, "fleurs", "corail", "vermillonSombre", "rose"); pot(avant, 940, 1440, 1.15, "longues", "tuile", "rideau");
      pot(avant, 70, 1930, 2.1, "longues", "corail", "vermillonSombre"); pot(avant, 1000, 1940, 2.1, "fleurs", "corail", "vermillonSombre", "ambre");
      oiseau(avant, 562, 852, 0.7, true);
    }
  },
};
