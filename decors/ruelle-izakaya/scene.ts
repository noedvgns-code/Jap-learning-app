/** Ruelle de petits restaurants, le soir, après la pluie. Lanternes rouges, rideaux de tissu, fumée de grillades. Aucune écriture. */
import { amas, courbe, poly, rect, rond, trait, union, type Forme, type Pt } from "../lib/formes.ts";
import { bande, feuillage } from "../lib/objets.ts";
import type { Couleur } from "../lib/palette.ts";
import { hasard, type Plan } from "../lib/plan.ts";
import { allege, type Scene } from "../lib/scene.ts";

/** Anneau : le contour intérieur tourne à l'envers, il reste donc vide. */
const anneau = (x: number, y: number, r: number, e: number): Forme => [rond(x, y, r)[0]!, [...rond(x, y, r - e)[0]!].reverse()];

/* Lumières */

/** Lanterne de papier allumée, ronde ou allongée. Origine : le crochet. `fil` : longueur de la corde. */
function lampion(p: Plan, x: number, y: number, s: number, longue = false, clair = false, fil = 22) {
  p.en(x, y, s, () => {
    const [a, b] = longue ? [34, 66] : [47, 43], cy = fil + b + 8, f = longue ? rect(-a, cy - b, 2 * a, 2 * b, 27) : rond(0, cy, a, b);
    p.halo(0, cy, longue ? 140 : 124, clair ? "lampe" : "corail", 0.5);
    p.peins(rect(-2, 0, 4, fil + 6, 1), "ardoiseSombre", { bord: 1.3 });
    p.peins(f, clair ? "creme" : "vermillon"); p.peins(rond(a * 0.62, cy + 6, a * 0.6, b * 1.1), clair ? "ambre" : "vermillonSombre", { dans: f, opacite: 0.65 });
    p.peins(rond(-a * 0.14, cy + b * 0.1, a * 0.55, b * 0.62), clair ? "lampeVive" : "vermillonClair", { dans: f, bord: 6, opacite: 0.95 }); p.peins(rond(-a * 0.14, cy + b * 0.16, a * 0.3, b * 0.36), "lampe", { dans: f, bord: 6, opacite: 0.85 });
    for (let i = -2; i <= 2; i++) { const v = cy + (i * b) / 2.9; p.peins(trait([[-a - 2, v - 3], [0, v + 3], [a + 2, v - 3]], 2.6), clair ? "ambre" : "vermillonSombre", { dans: f, opacite: 0.75, bord: 1.3 }); }
    const c = longue ? 22 : 24;
    p.peins(union(rect(-c, cy - b - 7, 2 * c, 13, 4), rect(-c, cy + b - 6, 2 * c, 13, 4)), "ardoiseSombre", { bord: 2 }); p.peins(trait([[0, cy + b + 6], [0, cy + b + 26]], 5, 8), "ambre", { bord: 1.5 });
  });
}

/** Traînée de lumière sur le sol mouillé, comme dans la grande avenue. */
function reflet(p: Plan, x: number, y: number, l: number, h: number, c: Couleur, force = 0.5) {
  const r = hasard(Math.round(x * 7 + y)), n = Math.max(5, Math.round(h / 22));
  for (let k = 0; k < n; k++) { const t = k / n; p.peins(rond(x + (r() - 0.5) * l * 0.34, y + h * t, l * (0.62 - t * 0.38) * (0.65 + r() * 0.6), 3.5 + r() * 4), c, { opacite: force * (1.25 - t), bord: 2 }); }
}

/* Dessins des enseignes */

const poisson = (p: Plan, x: number, y: number, s: number, c: Couleur) => p.en(x, y, s, () => { p.peins(union(rond(-5, 0, 28, 15), poly([[12, 0], [36, -17], [36, 17]], 5)), c, { bord: 1.8 }); p.peins(rond(-19, -4, 3.4), "blanc", { bord: 1.2 }); });
const bol = (p: Plan, x: number, y: number, s: number, c: Couleur) => p.en(x, y, s, () => { p.peins(courbe([[-30, -6], [30, -6], [22, 16], [10, 24], [-10, 24], [-22, 16]]), c, { bord: 1.8 }); for (const a of [-12, 2, 16]) p.peins(trait([[a, -14], [a + 5, -23], [a, -34]], 4.5, 2.5), c, { bord: 1.3 }); });
const flacon = (p: Plan, x: number, y: number, s: number, c: Couleur) => p.en(x, y, s, () => { p.peins(courbe([[-7, -32], [7, -32], [6, -16], [15, 0], [13, 22], [-13, 22], [-15, 0], [-6, -16]]), c, { bord: 1.8 }); p.peins(poly([[20, 6], [38, 6], [34, 22], [24, 22]], 3), c, { bord: 1.6 }); });

/** Caisson lumineux en drapeau, avec une image. Origine : milieu du haut. */
function caisson(p: Plan, x: number, y: number, s: number, c: Couleur, image: () => void) {
  p.en(x, y, s, () => {
    p.halo(0, 62, 170, c, 0.42); p.peins(rect(-62, -14, 124, 9, 2), "ardoiseSombre", { bord: 1.8 });
    p.peins(rect(-54, -4, 108, 132, 15), "ardoiseSombre"); p.peins(rect(-46, 4, 92, 116, 11), c); p.peins(rect(-38, 12, 76, 60, 9), "blanc", { opacite: 0.35, bord: 5 }); image();
  });
}

/* La maison du fond, vue de face */

/** Toit de tuiles. Origine : milieu du bord bas. */
function toit(p: Plan, y: number, demi: number, h: number, rentre: number) {
  const f = poly([[-demi, y], [demi, y], [demi - rentre, y - h], [-demi + rentre, y - h]], 8);
  p.peins(f, "ardoise"); p.peins(poly([[-demi, y], [-demi * 0.3, y], [-demi * 0.42, y - h], [-demi + rentre, y - h]], 4), "ardoiseClaire", { dans: f, opacite: 0.6 });
  for (let i = -8; i <= 8; i++) p.peins(trait([[(i * (demi - rentre)) / 8.4, y - h + 4], [(i * demi) / 8.4, y - 2]], 3.5), "ardoiseSombre", { dans: f, opacite: 0.55, bord: 1.6 });
  p.peins(union(...Array.from({ length: 18 }, (_, i) => rond(-demi + ((i + 0.5) * demi) / 9, y, demi / 19, 7))), "ardoiseClaire", { bord: 2 }); p.peins(rect(-demi + rentre - 8, y - h - 9, 2 * (demi - rentre) + 16, 16, 7), "ardoiseSombre");
}

/** Fenêtre à croisillons, éclairée du dedans. */
function fenetre(p: Plan, x: number, y: number, l: number, h: number, n = 4) {
  p.halo(x + l / 2, y + h / 2, l * 0.95, "ambre", 0.35); p.peins(rect(x - 9, y - 9, l + 18, h + 18, 5), "boisSombre"); p.peins(rect(x, y, l, h, 3), "lampe"); p.peins(rect(x + l * 0.12, y + h * 0.2, l * 0.76, h * 0.66, 12), "lampeVive", { bord: 6 });
  for (let i = 1; i < n; i++) p.peins(rect(x + (l * i) / n - 2.5, y, 5, h, 1), "bois", { bord: 1.8 }); p.peins(rect(x, y + h * 0.42, l, 5, 1), "bois", { bord: 1.8 });
}

/** Rideau d'entrée fendu, orné d'un rond clair. Origine : milieu du haut. */
function rideau(p: Plan, x: number, y: number, l: number, h: number, n: number, c: Couleur, ombre: Couleur, motif: Couleur) {
  p.peins(rect(x - l / 2 - 12, y - 8, l + 24, 9, 4), "boisClair", { bord: 2 });
  const pans = union(...Array.from({ length: n }, (_, i) => poly([[x - l / 2 + (i * l) / n + 2, y], [x - l / 2 + ((i + 1) * l) / n - 2, y], [x - l / 2 + ((i + 1) * l) / n - 3 + (i % 2) * 3, y + h - (i % 2) * 5], [x - l / 2 + (i * l) / n + 1, y + h - ((i + 1) % 2) * 5]], 4)));
  p.peins(pans, c); for (let i = 0; i < n; i++) p.peins(rect(x - l / 2 + ((i + 0.68) * l) / n, y, (l / n) * 0.3, h, 2), ombre, { dans: pans, opacite: 0.6, bord: 2.4 });
  p.peins(rond(x, y + h * 0.54, h * 0.27), motif, { dans: pans, bord: 2 }); p.peins(rect(x - l / 2, y + h * 0.08, l, 5, 1), motif, { dans: pans, opacite: 0.8, bord: 1.6 });
}

/** Origine : milieu du seuil. 480 de large, 500 de haut. */
function auberge(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    // étage
    p.peins(rect(-200, -440, 400, 200, 4), "tourClaire"); for (const a of [-200, -10, 184]) p.peins(rect(a, -440, 16, 200, 2), "boisSombre"); p.peins(rect(-200, -300, 400, 10, 2), "boisSombre", { bord: 2 });
    fenetre(p, -160, -398, 120, 84, 4); fenetre(p, 40, -398, 120, 84, 4);
    p.peins(rect(-190, -298, 380, 9, 2), "bois", { bord: 2 }); for (let a = -184; a < 190; a += 23) p.peins(rect(a, -296, 6, 38, 1), "bois", { bord: 1.8 });
    toit(p, -428, 244, 78, 66);
    // rez-de-chaussée
    p.peins(rect(-216, -232, 432, 234, 4), "bois"); p.peins(rect(-216, -60, 432, 62, 2), "boisSombre"); p.halo(0, -100, 260, "ambre", 0.5);
    for (const a of [-216, 198]) p.peins(rect(a, -232, 18, 234, 2), "boisSombre");
    fenetre(p, -184, -170, 92, 92, 5); fenetre(p, 104, -170, 78, 92, 4);
    p.peins(rect(-72, -196, 158, 198, 4), "boisSombre"); p.peins(rect(-62, -186, 68, 184, 3), "lampeVive"); p.peins(rect(10, -186, 66, 184, 3), "lampe");
    for (const g of [-62, 10]) { for (const a of [16, 33, 50]) p.peins(rect(g + a - 2, -186, 4, 140, 1), "bois", { bord: 1.6 }); for (const b of [-140, -94]) p.peins(rect(g, b, 67, 4, 1), "bois", { bord: 1.6 }); p.peins(rect(g, -46, 67, 44, 2), "bois", { bord: 2 }); }
    rideau(p, 7, -200, 176, 84, 4, "rideau", "nuit", "creme");
    p.peins(rect(-84, -4, 184, 13, 3), "pierre");
    toit(p, -226, 262, 46, 34);
  });
}

/* Sur le sol */

/** Tabouret de bar à coussin. Origine : milieu, au sol. */
function tabouret(p: Plan, x: number, y: number, s: number, c: Couleur, ombre: Couleur) {
  p.en(x, y, s, () => {
    p.peins(rond(4, 2, 76, 13), "nuitHaut", { opacite: 0.6 });
    p.peins(union(trait([[-26, -112], [-34, -14]], 11), trait([[28, -112], [38, -14]], 11)), "boisSombre"); p.peins(union(trait([[-42, -116], [-58, 0]], 14), trait([[42, -116], [58, 0]], 14)), "bois"); p.peins(rect(-52, -50, 104, 10, 3), "boisClair", { bord: 2 });
    p.peins(rond(0, -112, 60, 20), "boisSombre"); const f = union(rond(0, -126, 62, 21), rect(-62, -128, 124, 14, 5)); p.peins(f, ombre); p.peins(rond(0, -132, 60, 19), c); p.peins(rond(-14, -137, 32, 7, -0.05), "blanc", { opacite: 0.28, bord: 2.4 });
  });
}

/** Bouteille. Origine : milieu du bas. Hauteur : 118. */
const bouteille = (p: Plan, x: number, y: number, s: number, c: Couleur, reflets: Couleur, capsule: Couleur, etiquette = false) => p.en(x, y, s, () => {
  const f = union(rect(-19, -76, 38, 76, 9), poly([[-19, -66], [19, -66], [8, -96], [-8, -96]], 7), rect(-7.5, -114, 15, 30, 3));
  p.peins(f, c, { bord: 2 }); p.peins(rect(-13, -66, 6, 54, 3), reflets, { bord: 1.6, opacite: 0.85 }); p.peins(rect(-9, -120, 18, 13, 4), capsule, { bord: 1.6 });
  if (etiquette) { p.peins(rect(-19, -58, 38, 36, 2), "creme", { dans: f, bord: 1.8 }); p.peins(rond(0, -40, 9), "vermillon", { bord: 1.6 }); }
});

/** Caisse de plastique à alvéoles. `garnie` : des bouteilles dépassent. Origine : milieu du bas. */
function caisse(p: Plan, x: number, y: number, s: number, c: Couleur, ombre: Couleur, garnie: boolean) {
  p.en(x, y, s, () => {
    if (garnie) { p.peins(rect(-88, -112, 176, 30, 4), ombre); for (let i = 0; i < 4; i++) bouteille(p, -57 + i * 38, -52, 0.92, i % 2 ? "feuille" : "feuilleSombre", "feuilleClaire", "citron"); for (let i = 0; i < 5; i++) bouteille(p, -72 + i * 36, -30, 1, i % 2 ? "boisSombre" : "bois", "ambre", i % 2 ? "corail" : "creme"); }
    p.peins(rect(-96, -92, 192, 94, 9), c); p.peins(rect(58, -92, 38, 94, 8), ombre, { opacite: 0.6 });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) p.peins(rect(-80 + i * 42, -64 + j * 30, 32, 21, 5), ombre, { bord: 2 });
    p.peins(rect(-100, -96, 200, 17, 6), c); p.peins(rect(-92, -93, 130, 5, 2), "blanc", { opacite: 0.4, bord: 1.8 });
  });
}

/** Grill à brochettes sur son meuble. Origine : milieu, au sol. */
function grill(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(4, 2, 148, 15), "nuitHaut", { opacite: 0.6 });
    p.peins(rect(-126, -118, 252, 120, 5), "bois"); p.peins(rect(82, -118, 44, 120, 4), "boisSombre", { opacite: 0.65 }); for (let a = -96; a < 120; a += 34) p.peins(rect(a, -106, 4, 100, 1), "boisSombre", { opacite: 0.6, bord: 1.8 });
    p.peins(rect(-138, -132, 276, 20, 5), "boisClair");
    p.halo(0, -170, 190, "ambre", 0.55); p.peins(rect(-116, -176, 232, 46, 7), "ardoise"); p.peins(rect(-104, -186, 208, 20, 4), "vermillon"); for (let i = 0; i < 7; i++) p.peins(rond(-88 + i * 29, -176 + (i % 2) * 3, 11, 6), i % 2 ? "ambre" : "lampe", { bord: 1.8 });
    p.peins(rect(-122, -190, 244, 7, 2), "ardoiseClaire", { bord: 1.6 });
    for (let i = 0; i < 6; i++) { const X = -90 + i * 36; p.peins(trait([[X, -216], [X + 4, -150]], 4), "creme", { bord: 1.3 }); for (let j = 0; j < 3; j++) p.peins(rect(X - 10 + j * 1.2, -218 + j * 19, 21, 17, 6), i % 3 === 1 && j === 1 ? "feuille" : j % 2 ? "boisClair" : "bois", { bord: 1.8 }); }
    p.peins(trait([[-134, -122], [-134, -40], [-130, -18]], 26, 24), "creme"); p.peins(rect(-150, -58, 32, 8, 1), "corail", { bord: 1.8 });
  });
}

/** Fumée qui monte, granuleuse et légère. Origine : le bas. */
function fumee(p: Plan, x: number, y: number, h: number, l: number) {
  const n = 9, q = (t: number): Pt => [x + Math.sin(t * 5.2) * l * 0.42 * (0.4 + t) + l * 0.3 * t, y - h * t];
  p.peins(union(...Array.from({ length: n }, (_, i) => { const t = i / (n - 1), [a, b] = q(t); return rond(a, b, l * (0.17 + 0.24 * t), l * (0.26 + 0.16 * t)); })), "pierreClaire", { opacite: 0.27, bord: 4.5 });
  p.peins(union(...Array.from({ length: n - 1 }, (_, i) => { const t = (i + 0.4) / n, [a, b] = q(t); return rond(a - l * 0.1, b - 6, l * (0.1 + 0.2 * t), l * (0.16 + 0.12 * t)); })), "nuageOmbre", { opacite: 0.42, bord: 4.5 });
  for (const [t0, d] of [[0.12, -0.05], [0.42, 0.12], [0.68, -0.12]] as Pt[]) p.peins(trait([0, 0.09, 0.18, 0.27].map((u, i): Pt => { const [a, b] = q(t0 + u); return [a + d * l + (i % 2 ? 9 : -9), b]; }), 7, 13), "blanc", { opacite: 0.6, bord: 4 });
}

function velo(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(0, 2, 170, 11), "nuitHaut", { opacite: 0.65 });
    for (const a of [-98, 98]) {
      for (let i = 0; i < 4; i++) { const t = (i * Math.PI) / 4 + 0.3, u = Math.cos(t) * 50, v = Math.sin(t) * 50; p.peins(trait([[a - u, -58 - v], [a + u, -58 + v]], 2.5), "pierreClaire", { bord: 1, opacite: 0.8 }); }
      p.peins(anneau(a, -58, 58, 10), "nuitHaut", { bord: 2 }); p.peins([rond(a, -58, 52)[0]!, [...rond(a, -58, 47)[0]!].reverse()], "pierre", { bord: 1.4 }); p.peins(rond(a, -58, 8), "pierreClaire", { bord: 2 });
    }
    const cadre: Couleur = "menthe";
    p.peins(union(trait([[-98, -58], [-46, -122]], 9), trait([[-98, -58], [-12, -52]], 9), trait([[-12, -52], [-52, -146]], 10), trait([[-12, -52], [66, -118]], 11), trait([[-44, -112], [10, -106], [70, -138]], 9), trait([[98, -58], [62, -170]], 10)), cadre, { bord: 2 });
    p.peins(trait([[-154, -74], [-136, -112], [-98, -128], [-60, -112]], 8), cadre, { bord: 2 });
    p.peins(rond(-12, -52, 15), "pierre", { bord: 2 }); p.peins(trait([[-12, -52], [6, -26]], 6), "nuitHaut", { bord: 1.6 }); p.peins(rect(-6, -28, 28, 8, 3), "nuitHaut", { bord: 1.6 });
    p.peins(courbe([[-88, -160], [-50, -164], [-18, -156], [-26, -144], [-56, -142], [-86, -146]]), "bois"); p.peins(trait([[62, -168], [50, -186], [22, -184]], 8), "pierre", { bord: 2 }); p.peins(rect(10, -190, 24, 12, 5), "bois", { bord: 2 });
    const panier = poly([[74, -172], [150, -172], [138, -110], [84, -110]], 6);
    p.peins(panier, "paille"); for (let i = 1; i < 5; i++) p.peins(trait([[74 + i * 15, -172], [84 + i * 11, -110]], 3), "bois", { dans: panier, bord: 1.4, opacite: 0.8 }); p.peins(rect(70, -178, 84, 10, 4), "boisClair", { bord: 2 });
    p.halo(134, -96, 70, "lampe", 0.6); p.peins(rond(128, -96, 11), "lampeVive", { bord: 2 });
  });
}

/** Chat assis, tricolore. Le cousin de celui de la rue de quartier. */
function chat(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(8, 0, 66, 10), "nuitHaut", { opacite: 0.55 }); p.peins(trait([[34, -10], [66, -4], [80, -26], [70, -48]], 15, 10), "ambre");
    const corps = courbe([[-38, 0], [-40, -38], [-24, -78], [18, -78], [42, -38], [40, 0]]); p.peins(corps, "creme"); p.peins(rond(34, -40, 24, 32), "ambre", { dans: corps });
    const tete = union(rond(-6, -100, 38, 32), poly([[-42, -106], [-38, -144], [-10, -124]], 6), poly([[30, -106], [26, -144], [-2, -124]], 6));
    p.peins(tete, "creme"); p.peins(poly([[2, -150], [40, -150], [40, -100], [14, -106]], 8), "ambre", { dans: tete }); p.peins(poly([[-46, -150], [-16, -150], [-22, -112], [-46, -106]], 8), "boisSombre", { dans: tete });
    p.peins(union(rond(-20, -100, 4, 6), rond(9, -100, 4, 6)), "cheveux", { bord: 1.4 }); p.peins(rond(-5, -90, 5, 3.5), "corail", { bord: 1.4 }); p.peins(union(rond(-18, -2, 13, 7), rond(12, -2, 13, 7)), "nuageOmbre", { bord: 2 });
  });
}

/** Plante en pot, feuilles longues ou buisson fleuri. Origine : milieu, au sol. */
function pot(p: Plan, x: number, y: number, s: number, c: Couleur, bord: Couleur, fleur?: Couleur) {
  p.en(x, y, s, () => {
    p.peins(rond(4, 1, 64, 11), "nuitHaut", { opacite: 0.6 });
    if (fleur) { feuillage(p, [[-36, -104, 36], [36, -104, 36], [0, -132, 44]], ["feuilleSombre", "feuille", "feuilleClaire"]); for (const [a, b] of [[-46, -116], [-10, -154], [34, -134], [6, -108], [52, -98], [-24, -88]] as Pt[]) { p.peins(rond(a, b, 13), fleur, { bord: 2 }); p.peins(rond(a, b, 5), "lampeVive", { bord: 1.4 }); } }
    else for (const [i, [a, b, d]] of ([[-46, -120, -0.4], [50, -112, 0.5], [-14, -152, -0.08], [22, -144, 0.2]] as [number, number, number][]).entries()) { p.peins(rond(a, b, 21, 60, d), i % 2 ? "feuille" : "feuilleSombre"); p.peins(rond(a - 5, b - 4, 5, 42, d), "feuilleClaire", { opacite: 0.65, bord: 2 }); }
    const f = poly([[-50, -78], [50, -78], [38, 0], [-38, 0]], 8); p.peins(f, c); p.peins(poly([[14, -84], [56, -84], [44, 6], [10, 6]], 3), bord, { dans: f, opacite: 0.65 }); p.peins(rect(-56, -88, 112, 20, 6), bord);
  });
}

export const scene: Scene = {
  dessine({ ciel, lointain, sujet, avant }, format) {
    const L = format === "paysage", { w, h } = ciel;
    // point de fuite ; k : 1 tout près, `fin` au bout de la ruelle
    const [vx, vy] = L ? [890, 500] : [540, 690], [A, F, H] = L ? [860, 500, 800] : [600, 560, 860], fin = L ? 0.4 : 0.36;
    const P = (X: number, Y: number, k: number): Pt => [vx + X * k, vy + Y * k];
    const seuil = vy + F * fin;

    // ciel de nuit, lune, étoiles
    ciel.peins(bande(w, -20, seuil + 40), "nuit");
    ciel.peins(courbe([[-80, -80], [w + 80, -80], [w + 80, vy * 0.2], [w * 0.6, vy * 0.3], [w * 0.3, vy * 0.2], [-80, vy * 0.32]]), "nuitHaut", { opacite: 0.7, bord: 16 });
    ciel.peins(courbe([[-80, vy * 0.56], [w * 0.35, vy * 0.48], [w * 0.7, vy * 0.58], [w + 80, vy * 0.48], [w + 80, seuil + 60], [-80, seuil + 60]]), "nuitBas", { opacite: 0.75, bord: 16 });
    ciel.halo(vx, vy - 60, L ? 520 : 460, "lueur", 0.7);
    const [lx, ly, lr] = L ? [1112, 104, 46] : [612, 260, 54];
    ciel.halo(lx, ly, lr * 3.4, "lampe", 0.42); ciel.peins(rond(lx, ly, lr), "lampeVive"); ciel.peins(union(rond(lx - 15, ly - 10, 11, 9), rond(lx + 13, ly + 14, 14, 11), rond(lx + 16, ly - 20, 6)), "lampe", { opacite: 0.75, bord: 2.4 });
    for (const [x, y, r] of (L ? [[560, 40, 4], [660, 118, 3], [770, 52, 4.5], [870, 128, 3], [960, 40, 3.5], [1270, 44, 4], [610, 176, 3], [1220, 150, 3]] : [[180, 60, 4], [300, 150, 3.5], [420, 70, 4.5], [530, 180, 3], [600, 60, 4], [800, 96, 4], [440, 286, 3], [360, 250, 4], [900, 180, 3]]) as [number, number, number][]) ciel.peins(rond(x, y, r), "lampeVive", { bord: 1.4, opacite: 0.9 });

    // au-delà du croisement : quelques immeubles et leurs fenêtres
    const r = hasard(5);
    for (const [x, l, H2, c] of (L ? [[520, 120, 380, "tourLoin"], [1030, 100, 330, "tourClaire"], [1120, 150, 420, "tourLoin"]] : [[310, 90, 330, "tourLoin"], [660, 110, 380, "tourLoin"]]) as [number, number, number, Couleur][]) {
      lointain.peins(rect(x, seuil - H2, l, H2 + 20, 4), c);
      for (let y = seuil - H2 + 20; y < seuil - 60; y += 27) for (let a = x + 12; a < x + l - 14; a += 25) if (r() > 0.45) lointain.peins(rect(a, y, 13, 14, 2), r() > 0.5 ? "lampe" : "ambre", { bord: 1.4, opacite: 0.85 });
    }

    // sol mouillé : pavés sombres, dalles plus claires au milieu
    sujet.peins(bande(w, seuil - 6, h + 20), "route");
    sujet.peins(poly([P(-250, F, fin), P(250, F, fin), P(250, F, 3.2), P(-250, F, 3.2)], 2), "routeClaire", { opacite: 0.9 });
    const kmax = (h - vy) / F + 0.2;
    for (let z = 1 / kmax, i = 0; z < 1 / fin; z += 0.17, i++) {
      const k = 1 / z, k1 = 1 / (z + 0.17);
      sujet.peins(poly([P(-250, F, k), P(250, F, k), P(250, F, k * 1.012 + 0.002), P(-250, F, k * 1.012 + 0.002)], 1), "tour", { opacite: 0.8, bord: 2 });
      for (const X of i % 2 ? [-125, 125] : [0]) sujet.peins(trait([P(X, F, k1), P(X, F, k)], 3, 4), "tour", { opacite: 0.75, bord: 2 });
      if (i % 2) for (const X of [-520, -380, 380, 520]) sujet.peins(rond(...P(X + (i % 4) * 14, F, k), 44 * k, 7 * k), "routeClaire", { opacite: 0.6, bord: 2.4 });
    }

    // la maison du fond
    const [ax, as] = L ? [774, 0.94] : [506, 0.72];
    auberge(sujet, ax, seuil + 8, as);

    // les façades de chaque côté, du fond vers nous
    const tranches: [number, number][] = L ? [[fin, 0.54], [0.54, 0.78], [0.78, 1.3]] : [[fin, 0.48], [0.48, 0.68], [0.68, 1.2]];
    const styles: [Couleur, Couleur, Couleur, Couleur, Couleur, Couleur][][] = [
      [["tourLoin", "bois", "vermillon", "vermillonSombre", "creme", "ambre"], ["tour", "boisSombre", "rideau", "nuit", "creme", "lampe"], ["tourClaire", "bois", "feuilleSombre", "nuit", "citron", "lampe"]],
      [["tourLoin", "boisSombre", "rideau", "nuit", "blanc", "lampe"], ["tourClaire", "bois", "vermillon", "vermillonSombre", "creme", "lampe"], ["tour", "boisSombre", "lueur", "nuitBas", "creme", "ambre"]],
    ];
    const T = L ? -118 : -128; // haut de la devanture
    for (const [cote, c] of ([[0, -1], [1, 1]] as const)) for (const [i, [k0, k1]] of tranches.entries()) {
      const X = c * A, D = (t: number) => 1 / (1 / k0 + (1 / k1 - 1 / k0) * t), [mur, bas, tissu, pli, motif, lum] = styles[cote]![i]!;
      const pan = (Y0: number, Y1: number, t0: number, t1: number, d = 0, rr = 3): Forme => poly([P(X - c * d, Y0, D(t0)), P(X - c * d, Y0, D(t1)), P(X - c * d, Y1, D(t1)), P(X - c * d, Y1, D(t0))], rr);
      const haut = -H, b = Math.min(2.6, 1.2 + k1 * 1.6);
      sujet.peins(pan(haut, F, 0, 1.01), mur); sujet.peins(pan(haut, T, 0, 0.05), "tourSombre", { bord: b, opacite: 0.8 });
      // étage : fenêtres basses à lattes, balustrade
      for (const [n, [a, z]] of ([[0.12, 0.46], [0.56, 0.9]] as Pt[]).entries()) {
        const allume = (i + n + cote) % 3 !== 1, y0 = -560, y1 = -330;
        sujet.peins(pan(y0 - 16, y1 + 16, a - 0.02, z + 0.02), "boisSombre", { bord: b }); sujet.peins(pan(y0, y1, a, z), allume ? (n ? "ambre" : "lampe") : "tourSombre", { bord: b });
        if (allume) sujet.peins(pan(y0 + 50, y1 - 20, a + 0.05, z - 0.05), "lampeVive", { bord: 5, opacite: 0.8 });
        for (let q = 1; q < 5; q++) { const t = a + ((z - a) * q) / 5; sujet.peins(pan(y0, y1, t - 0.006, t + 0.006, 0, 1), allume ? "bois" : "tour", { bord: 1.5 }); }
        sujet.peins(pan(y1 + 12, y1 + 34, a - 0.04, z + 0.04, 14), "bois", { bord: b });
      }
      // rebord du toit
      sujet.peins(poly([P(X, haut - 30, k0), P(X, haut - 30, k1 * 1.01), P(X - c * 62, haut + 24, k1 * 1.01), P(X - c * 62, haut + 24, k0)], 3), "ardoiseClaire"); sujet.peins(poly([P(X, haut + 10, k0), P(X, haut + 10, k1 * 1.01), P(X - c * 62, haut + 34, k1 * 1.01), P(X - c * 62, haut + 34, k0)], 2), "ardoise", { bord: b });
      // devanture éclairée
      sujet.peins(pan(T, F, 0, 1.01), bas); sujet.peins(pan(T, F, 0, 0.04), "nuitHaut", { bord: b, opacite: 0.55 }); sujet.peins(pan(F - 60, F, 0, 1), "nuitHaut", { bord: b, opacite: 0.5 });
      const [hx, hy] = P(X, 150, D(0.6)); sujet.halo(hx, hy, 420 * D(0.6), "ambre", 0.42);
      const [d0, d1, f0, f1] = i === 1 ? [0.54, 0.94, 0.08, 0.46] : [0.08, 0.46, 0.56, 0.95];
      sujet.peins(pan(-30, 300, f0 - 0.02, f1 + 0.02), "nuitHaut", { bord: b, opacite: 0.7 }); sujet.peins(pan(-14, 284, f0, f1), lum, { bord: b }); sujet.peins(pan(60, 250, f0 + 0.03, f1 - 0.03), "lampeVive", { bord: 6 });
      for (let q = 1; q < 7; q++) { const t = f0 + ((f1 - f0) * q) / 7; sujet.peins(pan(-14, 284, t - 0.006, t + 0.006, 0, 1), "boisSombre", { bord: 1.6 }); } sujet.peins(pan(130, 142, f0, f1, 0, 1), "boisSombre", { bord: 1.6 });
      sujet.peins(pan(-60, F - 14, d0 - 0.02, d1 + 0.02), "nuitHaut", { bord: b, opacite: 0.7 }); sujet.peins(pan(-44, F - 14, d0, d1), "lampe", { bord: b }); sujet.peins(pan(60, F - 110, d0 + 0.03, d1 - 0.03), "lampeVive", { bord: 6 });
      const dm = (d0 + d1) / 2; for (const t of [d0 + 0.09, dm, d1 - 0.09]) sujet.peins(pan(-44, F - 14, t - 0.008, t + 0.008, 0, 1), "bois", { bord: 1.8 }); sujet.peins(pan(F - 130, F - 14, d0, d1), "bois", { bord: b });
      // rideau de tissu, fendu
      for (let q = 0; q < 3; q++) { const t = (n: number) => d0 - 0.02 + ((d1 - d0 + 0.04) * n) / 3, g = pan(-70, 128 - (q % 2) * 10, t(q) + 0.006, t(q + 1) - 0.006, 26, 4); sujet.peins(g, tissu, { bord: b }); sujet.peins(pan(-70, 140, t(q + 0.68), t(q + 1), 26), pli, { dans: g, bord: b, opacite: 0.6 }); sujet.peins(pan(-50, -36, t(q), t(q + 1), 26, 1), motif, { dans: g, bord: 1.6, opacite: 0.85 }); }
      { const k = D(dm), [x, y] = P(X - c * 26, 44, k); sujet.peins(rond(x, y, 17 * k, 34 * k), motif, { bord: b }); }
      sujet.peins(pan(-82, -68, d0 - 0.05, d1 + 0.05, 26, 1), "boisClair", { bord: 1.8 });
      // auvent de tuiles
      const [y0, y1, dd] = [T - 96, T - 6, 118], auv = poly([P(X, y0, k0), P(X, y0, k1 * 1.01), P(X - c * dd, y1, k1 * 1.01), P(X - c * dd, y1, k0)], 3);
      sujet.peins(auv, i === 1 ? "ardoiseClaire" : "ardoise"); for (let q = 1; q < 12; q++) { const k = D(q / 12); sujet.peins(trait([P(X, y0, k), P(X - c * dd, y1, k)], 3 + 3 * k), "ardoiseSombre", { dans: auv, bord: 1.6, opacite: 0.6 }); }
      sujet.peins(trait([P(X - c * dd, y1 + 4, k0), P(X - c * dd, y1 + 4, k1 * 1.01)], 16 * k0, 18 * k1), "ardoiseSombre", { bord: b });
      // lanternes sous l'auvent
      const pose = (t: number, longue: boolean, clair = false) => { const k = D(t), [x, y] = P(X - c * (dd - 16), y1 + 8, k); lampion(sujet, x, y, k * (longue ? 1.2 : 1.16), longue, clair, 14); };
      if (i === 0) { pose(L ? 0.2 : 0.5, false); if (L) pose(0.76, false); }
      if (i === 1) { pose(0.2, true); pose(0.72, true); }
      if (i === 2) { pose(0.13, false); pose(0.42, false, true); }
    }

    // caissons lumineux
    const cais = (c: 1 | -1, Y: number, k: number, s: number, t: Couleur, im: (p: Plan, x: number, y: number, s: number, c: Couleur) => void, e: Couleur) => { const [x, y] = P(c * (A - 84), Y, k); caisson(sujet, x, y, s * k, t, () => im(sujet, 0, 62, 1.15, e)); };
    if (L) { cais(-1, -560, 0.56, 1.35, "citron", bol, "vermillon"); cais(1, -500, 0.6, 1.35, "menthe", poisson, "rideau"); cais(1, -400, 0.9, 1.2, "corail", flacon, "blanc"); }
    else { cais(-1, -540, 0.5, 1.5, "citron", bol, "vermillon"); cais(1, -480, 0.52, 1.5, "menthe", poisson, "rideau"); cais(1, -350, 0.72, 1.25, "corail", flacon, "blanc"); }

    // câbles et guirlande de lanternes
    const fil = (a: Pt, b: Pt, creux: number, e = 4) => sujet.peins(trait([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + creux], b], e), "tourLoin", { bord: 1.3 });
    const guirlande = (a: Pt, b: Pt, creux: number, n: number, s: number, q: Plan) => {
      q.peins(trait([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + creux], b], 4), "ardoiseClaire", { bord: 1.3 });
      for (let i = 1; i <= n; i++) { const t = i / (n + 1); lampion(q, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + creux * 4 * t * (1 - t), s, false, i % 2 === 0, 10); }
    };
    if (L) { fil([330, 30], [1500, 0], 26, 5); fil([470, 150], [1370, 150], 34, 3.5); guirlande([420, 176], [1352, 176], 62, 6, 0.66, sujet); }
    else { fil([60, 60], [1040, 10], 46, 5); fil([150, 158], [930, 138], 34, 3.5); guirlande([212, 316], [872, 316], 54, 5, 0.66, sujet); }

    // reflets des lumières
    for (const [x, y, l, H2, c] of (L ? [[774, 726, 130, 150, "lampe"], [640, 740, 60, 110, "corail"], [905, 740, 60, 110, "corail"], [480, 830, 110, 190, "ambre"], [1290, 830, 110, 190, "ambre"], [330, 960, 130, 200, "corail"], [1480, 990, 140, 190, "corail"], [700, 960, 160, 210, "lampe"], [1040, 940, 130, 220, "corail"], [880, 860, 70, 90, "azur"]]
      : [[506, 916, 110, 170, "lampe"], [400, 930, 50, 110, "corail"], [625, 930, 50, 110, "corail"], [250, 1090, 110, 210, "ambre"], [830, 1090, 110, 210, "ambre"], [500, 1180, 150, 260, "lampe"], [330, 1440, 170, 280, "corail"], [740, 1420, 170, 280, "corail"], [540, 1650, 190, 220, "lampe"], [900, 1660, 130, 180, "azur"]]) as [number, number, number, number, Couleur][]) reflet(sujet, x, y, l, H2, c, 0.5);
    for (const [x, y, q] of (L ? [[760, 1120, 170], [1120, 1080, 130]] : [[520, 1330, 130], [380, 1810, 190], [760, 1760, 150]]) as [number, number, number][]) { sujet.peins(rond(x, y, q, q * 0.17), "nuitBas", { opacite: 0.75 }); sujet.peins(trait([[x - q * 0.6, y - 4], [x - q * 0.1, y - q * 0.08], [x + q * 0.3, y - 6]], 7, 3), "azur", { opacite: 0.6, bord: 2 }); }

    if (L) {
      pot(sujet, 610, 742, 0.52, "tuileRouge", "vermillonSombre", "rose"); pot(sujet, 950, 742, 0.5, "azur", "tuile"); chat(sujet, 1070, 850, 0.86);
      grill(avant, 300, 932, 0.98); fumee(avant, 306, 724, 470, 150);
      tabouret(avant, 520, 960, 0.98, "corail", "vermillon"); tabouret(avant, 668, 1000, 1.04, "corail", "vermillon");
      caisse(avant, 1610, 1096, 1.12, "rideau", "nuit", false); caisse(avant, 1604, 990, 1.12, "citron", "ambre", true); bouteille(avant, 1462, 1108, 1.5, "feuilleSombre", "feuilleClaire", "blanc", true);
      velo(avant, 1268, 960, 1.0); pot(avant, 104, 1130, 1.25, "corail", "vermillonSombre"); pot(avant, 240, 1160, 0.95, "menthe", "collineProche", "citron"); pot(avant, 1762, 1160, 1.2, "tuileRouge", "vermillonSombre", "rose");
    } else {
      pot(sujet, 378, 934, 0.44, "tuileRouge", "vermillonSombre", "rose"); pot(sujet, 642, 934, 0.42, "azur", "tuile"); chat(sujet, 566, 1080, 0.86);
      grill(avant, 214, 1240, 0.98); fumee(avant, 220, 1032, 560, 150);
      tabouret(avant, 250, 1420, 1.1, "corail", "vermillon"); tabouret(avant, 420, 1470, 1.16, "corail", "vermillon");
      velo(avant, 806, 1296, 1.05);
      caisse(avant, 810, 1650, 1.2, "rideau", "nuit", false); caisse(avant, 804, 1537, 1.2, "citron", "ambre", true); bouteille(avant, 646, 1662, 1.6, "feuilleSombre", "feuilleClaire", "blanc", true);
      pot(avant, 130, 1850, 1.6, "corail", "vermillonSombre"); pot(avant, 960, 1880, 1.5, "menthe", "collineProche", "rose");
    }
    allege([ciel, lointain, sujet, avant]);
  },
};
