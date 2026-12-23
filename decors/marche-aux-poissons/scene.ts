/** Marché aux poissons, le matin. Une allée couverte, des étals de glace, des lampes chaudes, et le jour au bout. */
import { courbe, poly, rect, rond, trait, union, type Forme, type Pt } from "../lib/formes.ts";
import { bande, nuage } from "../lib/objets.ts";
import type { Couleur } from "../lib/palette.ts";
import { hasard, type Plan } from "../lib/plan.ts";
import type { Scene } from "../lib/scene.ts";

/** Poisson entier, tête à gauche. Longueur 200. */
function poisson(p: Plan, x: number, y: number, s: number, dos: Couleur, flanc: Couleur, nageoire: Couleur, o: { raye?: boolean; haut?: number; angle?: number } = {}, miroir = false) {
  const k = o.haut ?? 1, t = o.angle ?? 0, c = Math.cos(t), d = Math.sin(t);
  const tourne = (f: Forme): Forme => f.map((l) => l.map(([u, v]): Pt => [u * c - v * d, u * d + v * c]));
  p.en(x, y, s, () => {
    p.peins(tourne(rond(4, 30 * k, 92, 13)), "colline", { opacite: 0.35 });
    p.peins(tourne(union(courbe([[62, 0], [84, -10], [112, -38], [106, 0], [114, 36], [84, 12]]), courbe([[-34, -28 * k], [0, -56 * k], [44, -34 * k], [36, -16 * k]]), courbe([[-6, 24 * k], [16, 46 * k], [34, 34 * k], [28, 16 * k]]))), nageoire);
    const corps = tourne(courbe([[-100, 4], [-76, -22 * k], [-26, -38 * k], [32, -26 * k], [80, -6], [80, 8], [30, 24 * k], [-28, 32 * k], [-76, 20 * k]]));
    p.peins(corps, dos);
    p.peins(tourne(courbe([[-110, 8], [-60, 2], [0, 6], [90, 2], [80, 40 * k], [-30, 50 * k], [-90, 34 * k]])), flanc, { dans: corps });
    if (o.raye) for (let i = 0; i < 5; i++) p.peins(tourne(trait([[-34 + i * 22, -36 * k], [-28 + i * 22, -20 * k], [-34 + i * 22, -4]], 7, 3)), "rideau", { dans: corps, bord: 2 });
    p.peins(tourne(trait([[-48, -26 * k], [-39, 0], [-48, 22 * k]], 5, 5)), nageoire, { dans: corps, bord: 2 });
    p.peins(tourne(courbe([[-30, 4], [-2, 0], [6, 12], [-14, 18]])), nageoire, { bord: 2, opacite: 0.85 });
    p.peins(tourne(rond(-70, -6, 9)), "blanc", { bord: 1.6 }); p.peins(tourne(rond(-71, -6, 4.5)), "cheveux", { bord: 1 });
  }, miroir);
}

function crevette(p: Plan, x: number, y: number, s: number, miroir = false) {
  p.en(x, y, s, () => {
    p.peins(union(trait([[-26, -16], [-52, -30], [-70, -22]], 3, 2), trait([[-26, -12], [-56, -14], [-72, -2]], 3, 2)), "vermillon", { bord: 1.2 });
    const f = trait([[-28, -8], [-6, -24], [20, -16], [28, 8], [14, 24]], 27, 11);
    p.peins(union(poly([[8, 18], [24, 22], [16, 42], [-6, 36]], 5)), "vermillon", { bord: 2 });
    p.peins(f, "vermillonClair");
    for (const [a, b, c, d] of [[-8, -40, -4, -8], [12, -36, 6, -6], [40, -14, 14, 2], [40, 12, 16, 12]] as [number, number, number, number][]) p.peins(trait([[a, b], [c, d]], 4), "creme", { dans: f, bord: 1.4 });
    p.peins(rond(-27, -11, 3.4), "cheveux", { bord: 1 });
  }, miroir);
}

/** Coquillage en éventail. */
function coquille(p: Plan, x: number, y: number, s: number, c: Couleur, cote: Couleur) {
  p.en(x, y, s, () => {
    const f = courbe([[-9, 20], [-30, 4], [-33, -16], [-14, -32], [14, -32], [33, -16], [30, 4], [9, 20]]);
    p.peins(rect(-14, 12, 28, 13, 4), cote, { bord: 2 }); p.peins(f, c);
    for (const a of [-22, -8, 8, 22]) p.peins(trait([[a * 0.2, 18], [a, -32]], 3, 5), cote, { dans: f, bord: 1.6 });
  });
}

function crabe(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(4, 34, 86, 13), "colline", { opacite: 0.35 });
    for (const m of [-1, 1]) {
      for (const [a, b] of [[-2, 4], [12, 22], [26, 38]] as Pt[]) p.peins(trait([[m * 46, a], [m * 82, a - 12], [m * 100, b]], 11, 6), "vermillonSombre", { bord: 2 });
      p.peins(trait([[m * 46, -14], [m * 78, -30], [m * 74, -58]], 14, 13), "vermillonSombre");
      p.peins(union(rond(m * 72, -72, 22, 18, m * -0.5), rond(m * 58, -88, 9, 16, m * 0.5), rond(m * 84, -90, 9, 15, m * 0.2)), "vermillon");
      p.peins(rect(m * 18 - 3, -48, 6, 22, 2), "vermillonSombre", { bord: 1.6 }); p.peins(rond(m * 18, -50, 7), "cheveux", { bord: 1.6 });
    }
    const f = courbe([[-62, -2], [-46, -30], [0, -40], [46, -30], [62, -2], [40, 28], [0, 36], [-40, 28]]);
    p.peins(f, "vermillon"); p.peins(rond(-10, -18, 36, 13, -0.15), "vermillonClair", { dans: f });
    p.peins(union(rond(-24, 10, 5), rond(24, 10, 5), rond(0, 16, 5)), "vermillonSombre", { bord: 2, opacite: 0.8 });
  });
}

/** Glace pilée : un aplat pâle et des éclats. */
function glace(p: Plan, f: Forme, [x0, y0, x1, y1]: [number, number, number, number], graine: number, pas = 46) {
  p.peins(f, "cielBas");
  const r = hasard(graine);
  for (let y = y0; y < y1; y += pas * 0.62) for (let x = x0; x < x1; x += pas) {
    const [a, b, t] = [x + r() * pas, y + r() * pas * 0.6, 6 + r() * 9], v = r();
    p.peins(poly([[a - t, b + t * 0.4], [a - t * 0.2, b - t * 0.8], [a + t, b - t * 0.2], [a + t * 0.4, b + t * 0.8]], 3), v > 0.55 ? "blanc" : v > 0.25 ? "cielClair" : "nuageOmbre", { dans: f, bord: 1.8 });
  }
}

/** Lampe à abat-jour émaillé, au bout de son fil. Origine : bas de l'ampoule. */
function lampe(p: Plan, x: number, y: number, s: number, c: Couleur, ombre: Couleur, fil: number) {
  p.en(x, y, s, () => {
    p.halo(0, -6, 175, "lampe", 0.62);
    p.peins(rect(-2.5, -fil, 5, fil - 60, 1), "boisSombre", { bord: 1.2 });
    p.peins(rond(0, -8, 23, 21), "lampeVive", { bord: 2 });
    const f = courbe([[-66, -16], [-50, -48], [-18, -68], [18, -68], [50, -48], [66, -16], [0, -10]]);
    p.peins(f, c); p.peins(courbe([[20, -74], [74, -44], [74, -8], [34, -12], [36, -44]]), ombre, { dans: f, opacite: 0.75 });
    p.peins(trait([[-40, -36], [-20, -54]], 7, 4), "blanc", { opacite: 0.65, bord: 2 });
    p.peins(rect(-11, -82, 22, 18, 4), "boisSombre", { bord: 2 });
  });
}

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

function balance(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    const f = poly([[-54, 0], [54, 0], [40, -104], [-40, -104]], 14);
    p.peins(f, "menthe"); p.peins(poly([[26, 4], [60, 4], [44, -110], [18, -110]], 8), "collineProche", { dans: f, opacite: 0.85 });
    p.peins(rond(0, -52, 35), "blanc");
    for (let k = 0; k < 8; k++) p.peins(rond(Math.cos(k * 0.785) * 26, -52 + Math.sin(k * 0.785) * 26, 2.8), "ardoise", { bord: 1 });
    p.peins(trait([[0, -52], [13, -72]], 6, 3), "vermillon", { bord: 1.4 }); p.peins(rond(0, -52, 5), "vermillonSombre", { bord: 1.4 });
    p.peins(rect(-7, -122, 14, 20, 2), "ardoiseClaire", { bord: 2 });
    p.peins(courbe([[-80, -138], [80, -138], [58, -118], [0, -112], [-58, -118]]), "pierreClaire"); p.peins(rect(-80, -142, 160, 9, 4), "blanc", { bord: 2 });
  });
}

/** Horloge murale : des points, sans chiffres. */
function horloge(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(3, 5, 62), "boisSombre", { opacite: 0.4 }); p.peins(rond(0, 0, 60), "rideau"); p.peins(rond(0, 0, 48), "blanc");
    for (let k = 0; k < 12; k++) p.peins(rond(Math.cos(k * 0.5236) * 38, Math.sin(k * 0.5236) * 38, k % 3 ? 2.6 : 4.6), "ardoise", { bord: 1 });
    p.peins(union(trait([[0, 0], [-15, 18]], 8, 6), trait([[0, 0], [0, -32]], 6, 4)), "ardoiseSombre", { bord: 1.4 }); p.peins(rond(0, 0, 5), "corail", { bord: 1.2 });
  });
}

function tablier(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(0, -8, 8), "ambre", { bord: 2 });
    p.peins(trait([[-28, 38], [-14, 4], [0, -6], [14, 4], [28, 38]], 7), "nuitBas", { bord: 2 });
    const f = courbe([[-32, 34], [32, 34], [40, 88], [72, 116], [76, 218], [40, 230], [-4, 222], [-42, 232], [-76, 216], [-72, 116], [-40, 88]]);
    p.peins(f, "rideau"); p.peins(courbe([[34, 30], [90, 110], [90, 240], [46, 240], [50, 130]]), "nuitBas", { dans: f, opacite: 0.65 });
    p.peins(rect(-38, 134, 76, 50, 9), "tuile"); p.peins(rect(-38, 134, 76, 9, 3), "cielClair", { bord: 2, opacite: 0.8 });
  });
}

/** Caisse vue de face et un peu de dessus. `garni` dessine le contenu, dans le repère de la caisse. */
function caisse(p: Plan, x: number, y: number, s: number, genre: "bois" | "blanche", garni?: () => void) {
  p.en(x, y, s, () => {
    p.peins(rond(12, 2, 160, 15), "pierreSombre", { opacite: 0.4 });
    const B = genre === "bois";
    p.peins(poly([[-140, -96], [140, -96], [118, -156], [-118, -156]], 8), B ? "bois" : "blanc");
    const fond = poly([[-124, -100], [124, -100], [106, -146], [-106, -146]], 6);
    if (B && !garni) p.peins(fond, "boisSombre"); else glace(p, fond, [-124, -150, 124, -96], 31, 40);
    garni?.();
    p.peins(rect(-142, -100, 284, 102, B ? 5 : 13), B ? "boisClair" : "blanc");
    if (B) { p.peins(union(rect(-142, -70, 284, 9, 2), rect(-142, -36, 284, 9, 2)), "boisSombre", { bord: 2, opacite: 0.75 }); p.peins(union(rect(-142, -100, 24, 102, 4), rect(118, -100, 24, 102, 4)), "bois"); }
    else { p.peins(rect(-142, -26, 284, 28, 12), "nuageOmbre"); p.peins(rect(-142, -100, 284, 14, 7), "nuageOmbre", { opacite: 0.8, bord: 2 }); p.peins(rect(-34, -66, 68, 19, 9), "cielClair", { bord: 2 }); }
  });
}

function seau(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(14, 0, 92, 14), "pierreSombre", { opacite: 0.4 });
    p.peins(trait([[-78, -138], [-56, -204], [0, -226], [56, -204], [78, -138]], 8), "pierreSombre", { bord: 2 }); p.peins(rect(-24, -236, 48, 18, 8), "creme");
    const f = poly([[-80, -138], [80, -138], [60, 0], [-60, 0]], 14);
    p.peins(f, "azur"); p.peins(poly([[34, -140], [90, -140], [70, 6], [26, 6]], 6), "tuile", { dans: f, opacite: 0.85 }); p.peins(rect(-90, -52, 180, 12, 2), "cielClair", { dans: f, opacite: 0.75, bord: 2 });
    p.peins(rond(0, -138, 84, 22), "tuile"); p.peins(rond(0, -136, 70, 15), "cielClair"); p.peins(trait([[-40, -138], [-8, -142], [22, -138]], 5, 3), "blanc", { bord: 1.6 });
  });
}

/** Panier d'osier rempli de coquillages. */
function panier(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(8, 0, 118, 14), "pierreSombre", { opacite: 0.4 });
    p.peins(rond(0, -92, 116, 34), "boisSombre");
    for (const [a, b, c, d] of [[-66, -106, "creme", "boisClair"], [62, -108, "creme", "boisClair"], [0, -124, "rose", "corail"], [-30, -96, "vermillonClair", "vermillon"], [34, -94, "creme", "boisClair"], [82, -92, "rose", "corail"], [-86, -86, "rose", "corail"]] as [number, number, Couleur, Couleur][]) coquille(p, a, b, 1, c, d);
    const f = courbe([[-120, -88], [0, -70], [120, -88], [104, -10], [60, 0], [-60, 0], [-104, -10]]);
    p.peins(f, "paille");
    for (let r = 0; r < 4; r++) for (let k = -6; k < 7; k++) p.peins(rect(k * 26 + (r % 2) * 13 - 9, -76 + r * 20, 18, 8, 4), "boisClair", { dans: f, bord: 1.8 });
    p.peins(trait([[-122, -90], [0, -68], [122, -90]], 17), "boisClair");
  });
}

export const scene: Scene = {
  dessine({ ciel, lointain, sujet, avant }, format) {
    const L = format === "paysage", { w, h } = ciel;
    // point de fuite au bout de l'allée ; P place un point du premier plan à la profondeur k (1 : tout près, 0 : au loin)
    const [vx, vy] = L ? [1270, 500] : [800, 660];
    const P = (X: number, Y: number, k: number): Pt => [vx + (X - vx) * k, vy + (Y - vy) * k];
    const pan = (X0: number, Y0: number, X1: number, Y1: number, k0: number, k1: number, r = 3) => poly([P(X0, Y0, k0), P(X0, Y0, k1), P(X1, Y1, k1), P(X1, Y1, k0)], r);
    const DX = L ? 1060 : 760, CX = L ? 600 : 490, G = vx - DX, D = vx + DX, solY = L ? 1560 : 1990, toitY = L ? -780 : -1050, fond = 0.13;

    // le matin, vu au bout de l'allée et par la verrière
    const quai = vy + (solY - vy) * fond;
    ciel.peins(bande(w, -20, vy + 20), "cielClair");
    ciel.peins(rect(vx - DX * 0.3, vy - 130, DX * 0.6, 150, 0), "cielBas", { bord: 30 });
    ciel.halo(vx, vy - 10, L ? 300 : 260, "lampeVive", 0.9);
    if (L) { nuage(ciel, 1290, 130, 0.7); nuage(ciel, 330, 90, 0.7, true); }
    else { nuage(ciel, 760, 200, 0.75); nuage(ciel, 240, 130, 0.8, true); }
    ciel.peins(rect(vx - 170, vy + 4, 340, quai - vy + 16, 0), "azur"); ciel.peins(rect(vx - 170, vy + 3, 340, 30, 0), "ciel", { opacite: 0.8 });
    for (const [a, b, l] of [[-70, 24, 40], [24, 40, 56], [-40, 60, 48], [60, 74, 36]] as [number, number, number][]) ciel.peins(rect(vx + a, vy + b, l, 5, 2), "blanc", { opacite: 0.75, bord: 1.6 });
    ciel.peins(rect(vx - 170, quai - 26, 340, 50, 2), "sable");
    // ce que le sol et le grand étal cachent ne ferait qu'alourdir l'image
    const gc = ciel.toile.getContext("2d");
    gc.clearRect(0, quai + 20, w, h); if (L) gc.clearRect(0, 170, 1000, h); else gc.clearRect(0, 330, 620, h);

    // charpente et verrière
    const M = vx;
    for (const [X0, X1] of [[G, M], [D, M]] as Pt[]) {
      for (const t of [0, 0.34, 0.68]) {
        const X = X0 + (X1 - X0) * t, Y = toitY * (0.62 + 0.38 * t);
        lointain.peins(trait([P(X, Y, fond), P(X, Y, 1.05)], 6, 34), "bois", { bord: 2 });
      }
    }
    for (const k of [0.15, 0.2, 0.28, 0.4, 0.58, 0.84]) {
      const e = 74 * k + 3, a = P(G, toitY * 0.62, k), b = P(M, toitY, k), c = P(D, toitY * 0.62, k);
      lointain.peins(union(trait([a, b], e), trait([b, c], e)), k > 0.3 ? "boisClair" : "bois");
      lointain.peins(union(trait([[a[0], a[1] + e * 0.42], [b[0], b[1] + e * 0.42]], e * 0.3), trait([[b[0], b[1] + e * 0.42], [c[0], c[1] + e * 0.42]], e * 0.3)), "bois", { bord: 2 });
    }
    // murs de l'allée et sol
    // derrière le grand étal, le mur de gauche n'est peint que là où il se voit
    const [k1, Yb] = L ? [0.5, 290] : [0.42, 450];
    lointain.peins(union(pan(G, toitY * 0.6, G, solY, fond, k1), pan(G, toitY * 0.6, G, Yb, k1 - 0.01, 1.7)), "mur");
    lointain.peins(pan(D, toitY * 0.6, D, solY, fond, 1.1), "mur");
    for (const k of [0.15, 0.2, 0.28, 0.4, 0.58, 0.84]) for (const X of [G, D]) lointain.peins(pan(X, toitY * 0.62, X, X === G && k > 0.41 ? Yb : solY, k, k * 1.07), "sableOmbre");
    const gl = lointain.toile.getContext("2d");
    if (L) gl.clearRect(0, 170, 1000, h); else gl.clearRect(0, 330, 620, h);
    sujet.peins(rect(-20, L ? 930 : 1090, vx, h, 0), "pierreClaire");
    sujet.peins(poly([P(G, solY, fond), P(D, solY, fond), P(D * 1.6, solY, 1.6), P(G * 1.6 - 900, solY, 1.6)], 3), "pierreClaire");
    sujet.peins(poly([P(vx - 230, solY, fond), P(vx + 230, solY, fond), P(vx + 260, solY, 1.4), P(vx - 420, solY, 1.4)], 6), "cielBas", { opacite: 0.75, bord: 8 });
    for (const k of [0.2, 0.27, 0.36, 0.48, 0.64, 0.86]) sujet.peins(rect(-20, vy + (solY - vy) * k, w + 40, 3 + k * 4, 1), "pierre", { opacite: 0.38, bord: 2 });

    // étals en enfilade ; cote : 1 à droite, -1 à gauche
    const etal = (cote: 1 | -1, k0: number, k1: number, c: Couleur, o: Couleur, graine: number) => {
      const X = vx + cote * DX, C = vx + cote * CX, haut = L ? 1060 : 1180, bord = L ? 1160 : 1330;
      sujet.peins(pan(X, L ? 60 : -60, X, haut, k0, k1), "boisClair");
      sujet.peins(pan(X, L ? 300 : 250, X, L ? 340 : 300, k0, k1), "bois");
      const r = hasard(graine);
      for (let i = 0; i < 6; i++) { const a = k0 + ((k1 - k0) * (i + 0.12)) / 6, b = a + ((k1 - k0) * 0.72) / 6, H = 70 + r() * 90, y = L ? 300 : 250; sujet.peins(pan(X, y - H, X, y, a, b), (["blanc", "menthe", "corail", "citron", "azur"] as const)[(i * 2 + graine) % 5]!); }
      const plateau = poly([P(X, haut, k0), P(X, haut, k1), P(C, bord, k1), P(C, bord, k0)], 4);
      const [a, b] = [P(C, haut, k0), P(X, bord, k1)];
      glace(sujet, plateau, [a[0], a[1], b[0], b[1]], graine, 34);
      for (let i = 0; i < 4; i++) for (const u of [0.3, 0.72]) {
        const k = k0 + ((k1 - k0) * (i + 0.55)) / 4, [x, y] = P(C + (X - C) * u, bord + (haut - bord) * u, k);
        if (x > w + 60) continue;
        if ((i + graine) % 3 === 0) coquille(sujet, x, y - 4, 1.5 * k, u > 0.5 ? "rose" : "creme", u > 0.5 ? "corail" : "boisClair");
        else poisson(sujet, x, y - 4, 1.15 * k, (i + graine) % 2 ? "tuile" : "corail", "blanc", (i + graine) % 2 ? "rideau" : "vermillon", { angle: 0.25 });
      }
      sujet.peins(pan(C, bord, C, solY - 60, k0, k1), "bois"); sujet.peins(pan(C, bord, C, bord + 60, k0, k1), c);
      for (const t of [0.42, 0.72]) sujet.peins(pan(C, bord + (solY - bord) * t, C, bord + (solY - bord) * t + 16, k0, k1), "boisSombre", { bord: 2 });
      // auvent en fuite : on en voit le dessous et le lambrequin
      const A = C - cote * 50, [Y0, Y1, Y2] = L ? [80, 160, 290] : [130, 210, 380], n = 6;
      sujet.peins(poly([P(X, Y0, k0), P(X, Y0, k1), P(A, Y1, k1), P(A, Y1, k0)], 2), o);
      for (let i = 0; i < n; i++) {
        const u = k0 + ((k1 - k0) * i) / n, v = k0 + ((k1 - k0) * (i + 1)) / n, m = P(A, Y2, (u + v) / 2), d = Math.abs(P(A, 0, v)[0] - P(A, 0, u)[0]);
        sujet.peins(union(pan(A, Y1, A, Y2, u, v, 1), rond(m[0], m[1], d / 2, 26 * v)), i % 2 ? "blanc" : c, { bord: Math.min(2.6, 1 + v * 3) });
      }
    };
    etal(-1, 0.17, 0.235, "azur", "tuile", 3); etal(-1, 0.27, L ? 0.4 : 0.34, "corail", "vermillon", 7);
    etal(1, 0.17, 0.25, "ambre", "taxi", 4); etal(1, 0.28, 0.42, "menthe", "collineProche", 6); etal(1, 0.48, 0.86, "rideau", "nuitBas", 5);
    // lampes de l'allée, chacune pendue à une ferme
    for (const [k, dx, c, o] of [[0.2, 90, "corail", "vermillon"], [0.28, -120, "menthe", "collineProche"], [0.4, 80, "corail", "vermillon"]] as [number, number, Couleur, Couleur][]) {
      const [x, y] = P(vx + dx, L ? -260 : -420, k); lampe(sujet, x, y, k * 1.9, c, o, L ? 252 : 304);
    }

    // le grand étal, de face
    const [x0, x1, ya, yh, yb, yp] = L ? [-30, 1050, 120, 420, 700, 960] : [-60, 670, 270, 560, 880, 1120];
    const m = (x0 + x1) / 2, l = x1 - x0;
    sujet.peins(poly([[x0 - 10, yp - 6], [x1 + 10, yp - 6], [x1 + 60, yp + 22], [x0 + 30, yp + 22]], 8), "pierreSombre", { opacite: 0.45 });
    sujet.peins(rect(x0 + 16, ya + 30, l - 32, yp - ya - 40, 4), "boisClair");
    sujet.peins(rect(x0 + 16, ya + 30, l - 32, 130, 4), "bois", { opacite: 0.55 });
    for (let x = x0 + 90; x < x1 - 30; x += 88) sujet.peins(rect(x, ya + 60, 5, yh - ya - 40, 1), "bois", { opacite: 0.5, bord: 2 });
    for (const x of [x0 + 16, x1 - 42]) { sujet.peins(rect(x, ya + 20, 26, yp - ya - 20, 4), "bois"); sujet.peins(rect(x + 17, ya + 20, 9, yp - ya - 20, 2), "boisSombre", { opacite: 0.7 }); }
    // la glace, inclinée vers le client
    const lit = poly([[x0 + 40, yh], [x1 - 40, yh], [x1 + 14, yb], [x0 - 14, yb]], 10);
    glace(sujet, lit, [x0 - 14, yh, x1 + 14, yb], 17, 52);
    sujet.peins(rect(x0 + 34, yh - 14, l - 68, 20, 6), "blanc");
    const F = (x: number, y: number, s: number, g: 0 | 1 | 2 | 3, angle = -0.12) => {
      const [d, f, n, o] = ([["corail", "rose", "vermillon", { haut: 1.25, angle }], ["tuile", "blanc", "rideau", { raye: true, haut: 0.8, angle }], ["ambre", "creme", "taxi", { haut: 1.05, angle }], ["ardoiseClaire", "nuageOmbre", "ardoise", { haut: 0.95, angle }]] as const)[g];
      poisson(sujet, x, y, s, d, f, n, o);
    };
    const feuille = (x: number, y: number, s: number) => { for (const a of [-0.9, -0.3, 0.3]) sujet.peins(rond(x + a * 34 * s, y - 10 * s, 13 * s, 34 * s, a), a < 0 ? "feuille" : "feuilleClaire", { bord: 2 }); };
    if (L) {
      feuille(395, 505, 1.1); feuille(676, 486, 1.0);
      F(235, 500, 1.35, 0); F(545, 480, 1.2, 1); F(545, 538, 1.2, 1); F(808, 500, 1.15, 3);
      F(200, 632, 1.3, 2); F(850, 626, 1.2, 1);
      for (const [a, b] of [[430, 598], [530, 600], [630, 596], [480, 648], [580, 650], [680, 646]] as Pt[]) crevette(sujet, a, b, 0.92);
    } else {
      feuille(330, 660, 1.1);
      F(165, 655, 1.35, 0); F(462, 636, 1.08, 1); F(462, 696, 1.08, 1); F(150, 800, 1.3, 2);
      for (const [a, b] of [[385, 772], [485, 774], [585, 770], [435, 828], [535, 830], [635, 826]] as Pt[]) crevette(sujet, a, b, 0.92);
    }
    // devant de l'étal
    sujet.peins(rect(x0 - 18, yb - 6, l + 36, yp - yb + 6, 5), "tuile"); sujet.peins(rect(x0 - 18, yp - 40, l + 36, 40, 4), "rideau", { opacite: 0.7 });
    for (let x = x0 + 110; x < x1; x += 142) sujet.peins(rect(x, yb + 10, 6, yp - yb - 16, 1), "rideau", { opacite: 0.55, bord: 2 });
    sujet.peins(rect(x0 - 28, yb - 16, l + 56, 28, 9), "blanc"); sujet.peins(rect(x0 - 28, yb + 1, l + 56, 11, 5), "nuageOmbre", { bord: 2 });
    // au mur et sous l'auvent
    if (L) { horloge(sujet, 550, 322, 0.92); tablier(sujet, 1021, 300, 0.9); balance(sujet, 180, 416, 0.98); }
    else { horloge(sujet, 343, 478, 0.82); tablier(sujet, 641, 468, 0.8); balance(sujet, 84, 556, 0.9); }
    auvent(sujet, m, ya, l + 70, L ? 110 : 116, "corail", "vermillon", L ? 13 : 9);
    for (const x of L ? [345, 760] : [226, 460]) lampe(sujet, x, (L ? 330 : 486), L ? 0.95 : 0.85, "menthe", "collineProche", 150);

    // premier plan
    if (L) {
      caisse(avant, 210, 1010, 0.98, "blanche", () => { crabe(avant, 0, -146, 1.05); });
      caisse(avant, 540, 1020, 0.95, "bois"); caisse(avant, 552, 922, 0.88, "bois", () => { for (const a of [-66, 6, 76]) coquille(avant, a, -132, 1.2, a ? "creme" : "rose", a ? "boisClair" : "corail"); });
      panier(avant, 860, 1030, 1.05); seau(avant, 1130, 1020, 0.95);
      caisse(avant, 60, 1260, 1.4, "bois"); caisse(avant, 1640, 1250, 1.5, "blanche", () => { for (const [a, b] of [[-70, -130], [0, -138], [70, -128]] as Pt[]) crevette(avant, a, b, 1.2); });
    } else {
      caisse(avant, 175, 1230, 1.0, "blanche", () => { crabe(avant, 0, -146, 1.05); });
      caisse(avant, 510, 1260, 0.95, "bois"); caisse(avant, 520, 1162, 0.88, "bois", () => { for (const a of [-66, 6, 76]) coquille(avant, a, -132, 1.2, a ? "creme" : "rose", a ? "boisClair" : "corail"); });
      panier(avant, 250, 1500, 1.15); seau(avant, 830, 1420, 1.1);
      caisse(avant, 80, 1960, 1.6, "bois"); caisse(avant, 960, 1960, 1.6, "blanche", () => { for (const [a, b] of [[-70, -130], [0, -138], [70, -128]] as Pt[]) crevette(avant, a, b, 1.2); });
    }
    const flaques: [number, number, number][] = L ? [[1330, 1100, 150], [760, 1130, 130]] : [[620, 1600, 150], [560, 1790, 170]];
    for (const [x, y, r] of flaques) { avant.peins(rond(x, y, r, r * 0.16), "cielClair", { opacite: 0.8 }); avant.peins(trait([[x - r * 0.6, y - 4], [x - r * 0.1, y - r * 0.08], [x + r * 0.3, y - 6]], 7, 3), "blanc", { opacite: 0.8, bord: 2 }); }
  },
};
