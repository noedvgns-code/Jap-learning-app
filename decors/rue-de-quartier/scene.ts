/** Petite rue résidentielle, un après-midi clair. Deux maisons basses au coin d'une ruelle. Aucune écriture. */
import { amas, courbe, poly, rect, rond, trait, union, type Forme, type Pt } from "../lib/formes.ts";
import { bande, buisson, feuillage, nuage } from "../lib/objets.ts";
import type { Couleur } from "../lib/palette.ts";
import type { Plan } from "../lib/plan.ts";
import type { Scene } from "../lib/scene.ts";

/** Anneau : le contour intérieur tourne à l'envers, il reste donc vide. */
const anneau = (x: number, y: number, r: number, e: number): Forme => [rond(x, y, r)[0]!, [...rond(x, y, r - e)[0]!].reverse()];

type Tons = [Couleur, Couleur, Couleur];

/** Toit de tuiles vu de face. `demi` : demi-largeur à l'égout ; `rentre` : retrait au faîte. */
function toit(p: Plan, x: number, bas: number, haut: number, demi: number, rentre: number, [sombre, moyen, clair]: Tons) {
  p.en(x, 0, 1, () => {
    const f = demi - rentre, m = (demi + f) / 2 - rentre * 0.09, c = (bas + haut) / 2 + 4;
    const pan = poly([[-demi - 8, bas - 10], [-m, c], [-f, haut - 4], [f, haut - 4], [m, c], [demi + 8, bas - 10], [demi - 10, bas], [-demi + 10, bas]], 14);
    p.peins(pan, moyen);
    p.peins(poly([[-demi, bas - 22], [-f - 6, haut - 6], [-f * 0.35, haut - 6], [-demi * 0.62, bas - 22]], 8), clair, { dans: pan, opacite: 0.45, bord: 5 });
    const n = Math.round(demi / 24);
    for (let i = -n + 1; i < n; i++) p.peins(trait([[(i / n) * f, haut], [(i / n) * demi, bas]], 4, 6), sombre, { dans: pan, opacite: 0.42, bord: 2 });
    for (let k = 1; k < 3; k++) { const y = haut + ((bas - haut) * k) / 3; p.peins(trait([[-demi, y + 4], [0, y], [demi, y + 4]], 6), sombre, { dans: pan, opacite: 0.35, bord: 2 }); }
    p.peins(rect(-demi - 4, bas - 13, 2 * demi + 8, 15, 6), sombre);
    for (let i = -n; i <= n; i++) p.peins(rond((i / n) * (demi - 6), bas - 6, 8, 8), clair, { bord: 1.8 });
    p.peins(rect(-f - 12, haut - 16, 2 * f + 24, 22, 9), sombre);
    p.peins(rect(-f, haut - 13, 2 * f, 7, 3), clair, { opacite: 0.6, bord: 2 });
    for (const a of [-1, 1]) p.peins(rond(a * (f + 10), haut - 10, 15, 17), sombre);
  });
}

function fenetre(p: Plan, x: number, y: number, l: number, h: number) {
  p.peins(rect(x - 8, y - 8, l + 16, h + 16, 5), "bois");
  p.peins(rect(x, y, l, h, 3), "cielClair", { bord: 2 });
  p.peins(poly([[x + l * 0.08, y + h], [x + l * 0.3, y], [x + l * 0.42, y], [x + l * 0.2, y + h]], 2), "blanc", { opacite: 0.7, bord: 2 });
  p.peins(poly([[x, y], [x + l * 0.2, y], [x + l * 0.12, y + h * 0.6], [x, y + h]], 4), "creme", { opacite: 0.95, bord: 2 });
  p.peins(poly([[x + l, y], [x + l * 0.8, y], [x + l * 0.88, y + h * 0.6], [x + l, y + h]], 4), "creme", { opacite: 0.95, bord: 2 });
  p.peins(rect(x + l / 2 - 4, y, 8, h, 2), "bois", { bord: 2 });
}

/** Porte coulissante à croisillons, éclairée de l'intérieur. */
function porte(p: Plan, x: number, l: number, h: number) {
  p.peins(rect(x - 10, -h - 10, l + 20, h + 12, 4), "boisSombre");
  for (const k of [0, 1]) {
    const a = x + k * (l / 2) + 2, m = l / 2 - 4;
    p.peins(rect(a, -h, m, h - 4, 3), "bois");
    p.peins(rect(a + 7, -h + 9, m - 14, h * 0.62, 2), "lampe", { bord: 2, opacite: 0.9 });
    for (let i = 1; i < 4; i++) p.peins(rect(a + 7 + ((m - 14) * i) / 4 - 2, -h + 9, 4, h * 0.62, 1), "bois", { bord: 1.4 });
  }
}

/** Maison à étage : balcon et linge, auvent de tuiles, bas des murs en bois. */
function maisonEtage(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    const T: Tons = ["rideau", "tuile", "ciel"];
    p.peins(rect(-290, -240, 580, 242, 4), "creme");
    p.peins(rect(-290, -240, 580, 46, 2), "sableOmbre", { opacite: 0.75 });
    p.peins(rect(-290, -72, 580, 74, 3), "bois");
    for (let i = 1; i < 15; i++) p.peins(rect(-290 + i * 39, -72, 4, 72, 1), "boisSombre", { opacite: 0.55, bord: 1.6 });
    for (const a of [-292, 276]) p.peins(rect(a, -240, 18, 242, 3), "boisSombre");
    fenetre(p, -238, -182, 200, 104);
    porte(p, 112, 136, 178);
    p.peins(rect(52, -212, 24, 36, 7), "lampe", { bord: 2 }); p.peins(rect(58, -205, 12, 21, 4), "lampeVive", { bord: 2 });
    p.peins(rect(-216, -450, 432, 180, 4), "creme");
    p.peins(rect(-216, -450, 432, 36, 2), "sableOmbre", { opacite: 0.75 });
    for (const a of [-218, 204]) p.peins(rect(a, -450, 15, 180, 3), "boisSombre");
    fenetre(p, -165, -402, 140, 94);
    fenetre(p, 40, -402, 118, 94);
    toit(p, 0, -222, -298, 348, 78, T);
    // balcon et linge
    for (let i = 0; i < 13; i++) p.peins(rect(-190 + i * 14.6, -342, 6, 50, 2), "boisSombre", { bord: 1.8 });
    p.peins(rect(-198, -350, 194, 12, 4), "boisSombre"); p.peins(rect(-198, -298, 194, 9, 3), "boisSombre");
    p.peins(rect(18, -386, 162, 6, 3), "pierreClaire", { bord: 1.6 });
    for (const [a, l, h, c] of [[30, 42, 72, "corail"], [80, 38, 56, "blanc"], [126, 44, 66, "menthe"]] as [number, number, number, Couleur][]) {
      const drap = poly([[a, -388], [a + l, -388], [a + l + 2, -386 + h], [a - 2, -390 + h]], 5);
      p.peins(drap, c); p.peins(rect(a + l * 0.62, -390, l * 0.5, h + 6, 2), "nuageOmbre", { dans: drap, opacite: 0.3 });
    }
    toit(p, 0, -432, -560, 296, 96, T);
  });
}

/** Maison de plain-pied, grand toit d'ardoise, baie vitrée. */
function maisonBasse(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rect(-300, -220, 600, 222, 4), "mur");
    p.peins(rect(-300, -220, 600, 46, 2), "boisClair", { opacite: 0.5 });
    p.peins(rect(-300, -40, 600, 42, 3), "pierre");
    for (const a of [-302, -10, 286]) p.peins(rect(a, -220, 17, 222, 3), "bois");
    fenetre(p, -244, -166, 190, 100);
    fenetre(p, 56, -166, 190, 100);
    toit(p, 0, -204, -380, 372, 150, ["ardoiseSombre", "ardoise", "ardoiseClaire"]);
  });
}

/** Petite maison du fond de la rue. */
function maisonLoin(p: Plan, x: number, y: number, s: number, t: Couleur) {
  p.en(x, y, s, () => {
    p.peins(rect(-85, -100, 170, 110, 4), "mur");
    for (const a of [-60, 16]) p.peins(rect(a, -76, 42, 36, 4), "ciel", { bord: 2 });
    p.peins(poly([[-114, -92], [114, -92], [66, -160], [-66, -160]], 10), t);
    p.peins(poly([[-114, -92], [114, -92], [108, -106], [-108, -106]], 3), "ardoiseClaire", { opacite: 0.45, bord: 2 });
  });
}

/** Mur de parpaings avec son chapeau. Origine : pied gauche. */
function muret(p: Plan, x: number, y: number, l: number, h = 100) {
  p.en(x, y, 1, () => {
    p.peins(rect(-4, -4, l + 24, 18, 6), "pierre", { opacite: 0.55 });
    const f = rect(0, -h, l, h + 4, 4);
    p.peins(f, "pierreClaire");
    for (let r = 0; r < 3; r++) {
      const b = -h + 14 + ((h - 14) / 3) * r;
      p.peins(rect(0, b - 2, l, 4, 1), "pierre", { dans: f, opacite: 0.8, bord: 1.6 });
      for (let a = r % 2 ? 38 : 76; a < l; a += 76) p.peins(rect(a, b, 4, (h - 14) / 3, 1), "pierre", { dans: f, opacite: 0.8, bord: 1.6 });
    }
    p.peins(rect(-8, -h - 10, l + 16, 22, 6), "pierre");
    p.peins(rect(-6, -h - 10, l + 12, 9, 4), "sableClair", { opacite: 0.6, bord: 2 });
  });
}

function poteau(p: Plan, x: number, y: number, h: number) {
  p.en(x, y, 1, () => {
    p.peins(rond(14, 2, 52, 9), "pierre", { opacite: 0.7 });
    const mat = poly([[-17, 0], [17, 0], [11, -h], [-11, -h]], 4);
    p.peins(mat, "pierre"); p.peins(poly([[4, 0], [20, 0], [14, -h], [3, -h]], 2), "pierreSombre", { dans: mat, opacite: 0.75 });
    // bande jaune et noire du pied
    const bague = rect(-18, -168, 36, 104, 3);
    p.peins(bague, "citron");
    for (let i = 0; i < 4; i++) p.peins(poly([[-24, -66 - i * 30], [24, -92 - i * 30], [24, -78 - i * 30], [-24, -52 - i * 30]], 1), "ardoiseSombre", { dans: bague, bord: 1.8 });
    for (const [b, l] of [[h - 34, 92], [h - 92, 74]] as Pt[]) {
      p.peins(rect(-l, -b, 2 * l, 13, 3), "ardoiseClaire");
      for (const a of [-l + 12, -l * 0.45, l * 0.45, l - 12]) p.peins(rect(a - 6, -b - 17, 12, 20, 5), "blanc", { bord: 2 });
    }
    p.peins(rect(14, -h + 142, 50, 84, 14), "pierreClaire"); p.peins(rect(42, -h + 142, 24, 84, 10), "pierre", { opacite: 0.8 });
    p.peins(rect(10, -h + 160, 14, 10, 2), "ardoiseClaire", { bord: 2 });
    for (let i = 0; i < 5; i++) p.peins(rect(i % 2 ? 8 : -26, -230 - i * 46, 18, 7, 3), "ardoiseClaire", { bord: 1.8 });
  });
}

const fil = (p: Plan, a: Pt, b: Pt, creux: number, e = 4) =>
  p.peins(trait([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + creux], b], e), "ardoiseClaire", { bord: 1.2, opacite: 0.9 });

/** Miroir de carrefour : mât orange, casquette, reflet de la rue. */
function miroir(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(8, 2, 40, 8), "pierre", { opacite: 0.7 });
    p.peins(rect(-9, -330, 18, 332, 4), "ambre"); p.peins(rect(2, -330, 8, 332, 2), "vermillonClair", { opacite: 0.8, bord: 2 });
    p.peins(rond(0, -372, 80, 80), "ambre"); p.peins(rond(3, -366, 74, 74), "vermillonClair", { opacite: 0.6 });
    const g = rond(0, -370, 63);
    p.peins(g, "cielClair");
    p.peins(rect(-70, -356, 140, 70, 2), "pierreClaire", { dans: g });
    p.peins(poly([[-70, -348], [-70, -384], [-44, -402], [-14, -382], [-14, -346]], 4), "tuileRouge", { dans: g, bord: 2 });
    p.peins(amas([[24, -366, 18], [46, -372, 20]]), "feuille", { dans: g, bord: 2 });
    p.peins(trait([[-44, -398], [-22, -418], [6, -422]], 9, 4), "blanc", { bord: 2 });
    p.peins(courbe([[-84, -388], [-58, -442], [0, -466], [58, -442], [84, -388], [50, -424], [0, -440], [-50, -424]]), "vermillonClair");
  });
}

/** Distributeur de boissons, sans aucune inscription. Même objet que dans la rue de Tokyo, en plein jour. */
function distributeur(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(10, 3, 112, 14), "pierre", { opacite: 0.8 });
    p.peins(rect(-86, -316, 172, 318, 10), "blanc"); p.peins(rect(58, -316, 30, 318, 6), "nuageOmbre");
    p.peins(rect(-86, -316, 172, 26, 8), "vermillon");
    p.peins(rect(-72, -280, 126, 146, 8), "azur"); p.peins(rect(-66, -274, 114, 134, 6), "lampeVive", { bord: 2 });
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) p.peins(rect(-60 + c * 22, -268 + r * 45, 14, 30, 5), (["corail", "menthe", "ambre", "azur", "feuille"] as const)[(r * 2 + c) % 5]!, { bord: 1.6 });
      p.peins(rect(-64, -237 + r * 45, 110, 5, 2), "pierreClaire", { bord: 1.6 });
    }
    p.peins(rect(-70, -116, 72, 14, 4), "azur", { bord: 2 }); p.peins(rect(14, -122, 34, 42, 5), "ardoise", { bord: 2 });
    p.peins(rect(-64, -64, 112, 42, 8), "ardoiseSombre"); p.peins(rect(-56, -58, 96, 12, 4), "ardoiseClaire", { bord: 2, opacite: 0.8 });
  });
}

/** Boîte aux lettres de rue, rouge, sur pied. */
function boite(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(8, 2, 66, 11), "pierre", { opacite: 0.8 });
    p.peins(rect(-40, -20, 80, 22, 5), "pierreSombre"); p.peins(rect(-20, -92, 40, 78, 4), "pierreSombre");
    const c = rect(-62, -240, 124, 152, 16);
    p.peins(c, "vermillon"); p.peins(rect(34, -244, 34, 160, 4), "vermillonSombre", { dans: c, opacite: 0.85 });
    p.peins(rect(-68, -252, 136, 30, 12), "vermillonSombre"); p.peins(rect(-58, -250, 92, 9, 4), "vermillonClair", { bord: 2 });
    p.peins(rect(-46, -208, 76, 16, 5), "ardoiseSombre", { bord: 2 }); p.peins(rect(-46, -186, 76, 5, 2), "vermillonClair", { bord: 1.6 });
    p.peins(rect(-40, -166, 62, 46, 5), "blanc", { bord: 2 });
    p.peins(rond(-9, -106, 6), "paille", { bord: 1.6 });
  });
}

/** Vélo de ville à panier, appuyé contre le mur. */
function velo(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(0, 2, 170, 10), "pierre", { opacite: 0.75 });
    for (const a of [-98, 98]) {
      for (let i = 0; i < 4; i++) { const t = (i * Math.PI) / 4 + 0.3, u = Math.cos(t) * 50, v = Math.sin(t) * 50; p.peins(trait([[a - u, -58 - v], [a + u, -58 + v]], 2.5), "blanc", { bord: 1, opacite: 0.9 }); }
      p.peins(anneau(a, -58, 58, 10), "ardoiseSombre", { bord: 2 }); p.peins(rond(a, -58, 8), "ardoiseClaire", { bord: 2 });
    }
    const cadre: Couleur = "feuilleSombre";
    p.peins(union(trait([[-98, -58], [-46, -122]], 9), trait([[-98, -58], [-12, -52]], 9), trait([[-12, -52], [-52, -146]], 10), trait([[-12, -52], [66, -118]], 11), trait([[-44, -112], [10, -106], [70, -138]], 9), trait([[98, -58], [62, -170]], 10)), cadre, { bord: 2 });
    p.peins(trait([[-154, -74], [-136, -112], [-98, -128], [-60, -112]], 8), cadre, { bord: 2 });
    p.peins(rond(-12, -52, 15), "ardoiseClaire", { bord: 2 }); p.peins(trait([[-12, -52], [6, -26]], 6), "ardoiseSombre", { bord: 1.6 }); p.peins(rect(-6, -28, 28, 8, 3), "ardoiseSombre", { bord: 1.6 });
    p.peins(courbe([[-88, -160], [-50, -164], [-18, -156], [-26, -144], [-56, -142], [-86, -146]]), "boisSombre");
    p.peins(trait([[62, -168], [50, -186], [22, -184]], 8), "ardoiseClaire", { bord: 2 }); p.peins(rect(10, -190, 24, 12, 5), "boisSombre", { bord: 2 });
    const panier = poly([[74, -172], [150, -172], [138, -110], [84, -110]], 6);
    p.peins(panier, "paille");
    for (let i = 1; i < 5; i++) p.peins(trait([[74 + i * 15, -172], [84 + i * 11, -110]], 3), "bois", { dans: panier, bord: 1.4, opacite: 0.8 });
    p.peins(rect(70, -178, 84, 10, 4), "boisClair", { bord: 2 });
  });
}

/** Chat assis, tricolore. */
function chat(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(trait([[34, -10], [66, -4], [80, -26], [70, -48]], 15, 10), "ambre");
    const corps = courbe([[-38, 0], [-40, -38], [-24, -78], [18, -78], [42, -38], [40, 0]]);
    p.peins(corps, "blanc"); p.peins(rond(34, -40, 24, 32), "ambre", { dans: corps });
    const tete = union(rond(-6, -100, 38, 32), poly([[-42, -106], [-38, -144], [-10, -124]], 6), poly([[30, -106], [26, -144], [-2, -124]], 6));
    p.peins(tete, "blanc");
    p.peins(poly([[2, -150], [40, -150], [40, -100], [14, -106]], 8), "ambre", { dans: tete }); p.peins(poly([[-46, -150], [-16, -150], [-22, -112], [-46, -106]], 8), "boisSombre", { dans: tete });
    p.peins(union(rond(-20, -100, 4, 6), rond(9, -100, 4, 6)), "cheveux", { bord: 1.4 });
    p.peins(rond(-5, -90, 5, 3.5), "corail", { bord: 1.4 });
    p.peins(union(rond(-18, -2, 13, 7), rond(12, -2, 13, 7)), "nuageOmbre", { bord: 2 });
  });
}

/** Pot de terre fleuri. */
function pot(p: Plan, x: number, y: number, s: number, fleur: Couleur, terre: Couleur = "tuileRouge") {
  p.en(x, y, s, () => {
    p.peins(rond(6, 1, 54, 9), "pierre", { opacite: 0.7 });
    feuillage(p, [[-30, -92, 32], [30, -92, 32], [0, -114, 38]], ["feuilleSombre", "feuille", "feuilleClaire"]);
    for (const [a, b] of [[-38, -104], [-8, -132], [28, -118], [6, -98], [44, -90], [-20, -80]] as Pt[]) { p.peins(rond(a, b, 11), fleur, { bord: 2 }); p.peins(rond(a, b, 4), "lampeVive", { bord: 1.4 }); }
    const f = poly([[-42, -66], [42, -66], [32, 0], [-32, 0]], 7);
    p.peins(f, terre); p.peins(poly([[12, -70], [46, -70], [36, 4], [10, 4]], 3), "vermillonSombre", { dans: f, opacite: 0.4 });
    p.peins(rect(-48, -76, 96, 18, 6), terre); p.peins(rect(-46, -62, 92, 6, 2), "vermillonSombre", { opacite: 0.45, bord: 2 });
  });
}

/** Hortensia : un buisson et de grosses boules de fleurs. */
function hortensia(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    feuillage(p, [[-130, -50, 74], [-40, -96, 92], [70, -90, 88], [150, -40, 66], [10, -30, 90]], ["feuilleSombre", "feuille", "feuilleClaire"]);
    for (const [a, b, r, c, d] of [[-120, -84, 40, "azur", "cielClair"], [-28, -142, 45, "rose", "blanc"], [72, -124, 42, "azur", "cielClair"], [150, -62, 34, "rose", "blanc"], [18, -58, 40, "azur", "cielClair"], [-70, -20, 34, "rose", "blanc"]] as [number, number, number, Couleur, Couleur][]) {
      const boule = amas(Array.from({ length: 8 }, (_, i): [number, number, number] => [a + Math.cos(i * 0.785) * r * 0.62, b + Math.sin(i * 0.785) * r * 0.56, r * 0.42]).concat([[a, b, r * 0.72]]));
      p.peins(boule, c);
      for (let i = 0; i < 7; i++) { const t = i * 2.4, q = r * 0.27 * Math.sqrt(i) ; p.peins(rond(a - r * 0.1 + Math.cos(t) * q, b - r * 0.12 + Math.sin(t) * q, r * 0.15), d, { bord: 1.8, opacite: 0.75 }); }
    }
  });
}

/** Arbre de jardin, rond, taillé. */
function arbre(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(poly([[-26, 0], [26, 0], [16, -260], [-16, -260]], 6), "bois");
    feuillage(p, [[-110, -290, 96], [100, -290, 100], [-50, -390, 110], [60, -400, 104], [0, -270, 104]], ["feuilleSombre", "feuille", "feuilleClaire"]);
  });
}

export const scene: Scene = {
  dessine({ ciel, lointain, sujet, avant }, format) {
    const L = format === "paysage", { w, h } = ciel;
    const hor = L ? 690 : 850, axe = L ? 925 : 752;

    ciel.peins(bande(w, -20, hor + 80), "ciel");
    ciel.peins(courbe([[-60, hor * 0.46], [w * 0.3, hor * 0.36], [w * 0.7, hor * 0.44], [w + 60, hor * 0.34], [w + 60, hor + 80], [-60, hor + 80]]), "cielClair", { opacite: 0.7, bord: 14 });
    ciel.peins(courbe([[-60, hor * 0.76], [w * 0.4, hor * 0.68], [w + 60, hor * 0.74], [w + 60, hor + 80], [-60, hor + 80]]), "cielBas", { opacite: 0.8, bord: 14 });
    if (L) { nuage(ciel, 900, 200, 0.95); nuage(ciel, 1610, 170, 1.05, true); }
    else { nuage(ciel, 250, 235, 1.05); nuage(ciel, 930, 340, 0.8, true); }

    // fond de la ruelle
    lointain.peins(courbe([[-80, hor - 130], [w * 0.3, hor - 190], [axe, hor - 150], [w * 0.8, hor - 210], [w + 80, hor - 130], [w + 80, hor + 40], [-80, hor + 40]]), "collineProche");
    const d = L ? 1 : 0.8;
    maisonLoin(lointain, axe - 110 * d, hor + 14, 0.8 * d, "tuileRouge"); maisonLoin(lointain, axe + 96 * d, hor + 10, 0.72 * d, "tuile");
    buisson(lointain, axe - 10, hor + 12, 0.42); buisson(lointain, axe + 150 * d, hor + 30, 0.5);

    // sol : chaussée claire, ruelle, trottoirs
    const base = L ? 800 : 1010, loin = 56;
    sujet.peins(bande(w, hor + 6, h + 20), "pierreClaire");
    sujet.peins(poly([[axe - loin, hor + 4], [axe - 400, hor + 4], [-60, base + 40], [axe - (L ? 156 : 126), base + 40]], 2), "sable");
    sujet.peins(poly([[axe + loin, hor + 4], [axe + 400, hor + 4], [w + 60, base + 40], [axe + (L ? 170 : 134), base + 40]], 2), "sable");
    if (L) arbre(sujet, 1700, 790, 1.15); else arbre(sujet, 985, 960, 0.98);

    const p: Record<"m1" | "m2" | "pot" | "mir" | "mu1" | "mu2", [number, number, number]> = L
      ? { m1: [345, 800, 1.08], m2: [1470, 800, 1.0], pot: [1096, 852, 800], mir: [806, 868, 0.92], mu1: [-20, 870, 476], mu2: [1420, 870, 420] }
      : { m1: [285, 1005, 1.12], m2: [1190, 985, 1.0], pot: [668, 1062, 920], mir: [872, 1078, 0.88], mu1: [-20, 1085, 410], mu2: [1000, 1072, 140] };
    maisonBasse(sujet, ...p.m2); maisonEtage(sujet, ...p.m1);

    // trottoir le long des murs, caniveau, ligne blanche
    const tr = p.mu1[1];
    for (const [a, b] of [[-40, axe - (L ? 156 : 126)], [axe + (L ? 170 : 134), w + 40]] as Pt[]) {
      sujet.peins(rect(a, tr - 34, b - a, 92, 16), "sable");
      sujet.peins(rect(a, tr + 44, b - a, 16, 6), "sableOmbre");
      sujet.peins(rect(a, tr + 86, b - a, 13, 5), "blanc", { opacite: 0.9 });
    }
    // trottoir d'en face, au premier plan
    const pr = L ? 1096 : 1410;
    sujet.peins(bande(w, pr, h + 20), "sable"); sujet.peins(rect(-20, pr - 6, w + 40, 20, 6), "sableOmbre");
    for (const [a, b, q] of (L ? [[0.45, 0.965, 190]] : [[0.5, 0.87, 210], [0.38, 0.965, 160]]) as [number, number, number][]) sujet.peins(rond(w * a, h * b, q, q * 0.09), "sableOmbre", { opacite: 0.35 });
    // bandes d'arrêt de la ruelle
    sujet.peins(poly([[axe - (L ? 136 : 106), tr + 12], [axe + (L ? 150 : 114), tr + 12], [axe + (L ? 154 : 118), tr + 34], [axe - (L ? 140 : 110), tr + 34]], 3), "blanc", { opacite: 0.95 });

    for (let x = p.mu1[0] + 60; x < p.mu1[0] + p.mu1[2] - 60; x += 150) buisson(sujet, x, tr - 78, 0.56, x % 4 ? ["feuilleSombre", "feuille", "feuilleClaire"] : ["feuilleSombre", "feuille", "tilleul"]);
    for (let x = p.mu2[0] + 70; x < w + 80; x += 150) buisson(sujet, x, tr - 78, 0.56);
    muret(sujet, ...p.mu1); muret(sujet, ...p.mu2);

    // poteau et fils
    const [px, py, ph] = p.pot, y1 = py - ph + 20, y2 = py - ph + 78;
    fil(sujet, [px - 80, y1], [-40, y1 - 10], L ? 24 : 44); fil(sujet, [px + 80, y1], [w + 40, y1 - 30], 24);
    fil(sujet, [px - 62, y2], [-40, y2 - 6], L ? 10 : 50); fil(sujet, [px + 62, y2], [w + 40, y2 - 14], 26);
    fil(sujet, [px - 20, y2 + 10], [axe - 10, hor - (L ? 190 : 210)], 34, 3);
    lointain.peins(rect(axe - 14, hor - (L ? 200 : 220), 9, L ? 200 : 220, 2), "ardoiseClaire", { bord: 2 }); lointain.peins(rect(axe - 40, hor - (L ? 192 : 212), 62, 7, 2), "ardoiseClaire", { bord: 1.6 });
    poteau(sujet, px, py, ph); miroir(sujet, ...p.mir);

    if (L) {
      chat(sujet, 398, 764, 0.88);
      pot(sujet, 640, 880, 0.8, "corail"); pot(sujet, 520, 890, 0.66, "citron", "tuile");
      velo(avant, 178, 930, 1.1);
      boite(avant, 1212, 940, 0.98); distributeur(avant, 1372, 940, 0.92);
      hortensia(avant, 110, 1200, 1.25); hortensia(avant, 1690, 1215, 1.3);
    } else {
      chat(sujet, 330, 980, 0.92);
      pot(sujet, 452, 1086, 0.7, "citron", "tuile"); pot(sujet, 575, 1092, 0.82, "corail");
      velo(avant, 195, 1160, 1.0);
      distributeur(avant, 985, 1138, 0.9); boite(avant, 800, 1535, 1.2);
      hortensia(avant, 140, 1560, 1.15); hortensia(avant, 1000, 1905, 1.35); buisson(avant, 40, 1915, 1.5, ["feuille", "feuilleClaire", "tilleul"]);
    }
    // chaussée : plaque ronde, rustine, brins d'herbe
    const [gx, gy] = L ? [900, 1030] : [560, 1285];
    avant.peins(rond(gx, gy, 74, 21), "pierreSombre", { opacite: 0.8 }); avant.peins(rond(gx, gy - 2, 62, 16), "pierre");
    for (const a of [-30, 0, 30]) avant.peins(rect(gx + a - 9, gy - 9, 18, 5, 2), "pierreSombre", { bord: 1.6, opacite: 0.8 });
    for (const [a, b, r] of (L ? [[0.36, 0.875, 150], [0.7, 0.86, 170]] : [[0.24, 0.655, 160]]) as [number, number, number][])
      avant.peins(rond(w * a, h * b, r, r * 0.09), "pierre", { opacite: 0.3 });
    for (const [x, y] of (L ? [[1010, 880]] : [[396, 1092], [612, 1070]]) as Pt[])
      avant.peins(union(trait([[x, y], [x - 9, y - 26]], 7, 3), trait([[x + 5, y], [x + 8, y - 34]], 7, 3), trait([[x + 10, y], [x + 24, y - 20]], 7, 3)), "feuille", { bord: 2 });
  },
};
