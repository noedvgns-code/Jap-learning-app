/** Intérieur d'un train de banlieue, le matin, dans l'axe de la voiture. Un sac est resté sur le porte-bagages. Aucune écriture. */
import { courbe, poly, rect, rond, trait, union, type Forme, type Pt } from "../lib/formes.ts";
import { buisson, nuage } from "../lib/objets.ts";
import type { Couleur } from "../lib/palette.ts";
import { hasard, type Plan } from "../lib/plan.ts";
import { allege, type Scene } from "../lib/scene.ts";

/** Immeuble de banlieue, clair sous le soleil du matin. */
function immeuble(p: Plan, x: number, bas: number, l: number, h: number, mur: Couleur, toit: Couleur, graine: number) {
  p.peins(rect(x, bas - h, l, h + 10, 4), mur); p.peins(rect(x + l * 0.74, bas - h, l * 0.26, h + 10, 3), "pierre", { opacite: 0.35 }); p.peins(rect(x - 5, bas - h - 9, l + 10, 16, 4), toit);
  const r = hasard(graine), n = Math.max(2, Math.floor(l / 36)), pas = (l - 16) / n;
  for (let y = bas - h + 22; y < bas - 24; y += 38) for (let c = 0; c < n; c++) p.peins(rect(x + 10 + c * pas, y, pas * 0.62, 20, 3), r() > 0.8 ? "lampe" : r() > 0.5 ? "tuile" : "azur", { bord: 1.7 });
}

/** Sac de voyage souple. Origine : milieu de la base, en centimètres. */
function sac(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(trait([[-13, -24], [-11, -40], [0, -45], [11, -40], [13, -24]], 4.2), "boisSombre", { bord: 2 });
    const f = courbe([[-31, 0], [-33, -14], [-27, -27], [0, -30], [27, -27], [33, -14], [31, 0], [0, 1]]);
    p.peins(f, "rideau"); p.peins(courbe([[14, 4], [16, -32], [40, -30], [40, 4]]), "nuitBas", { dans: f, opacite: 0.75 });
    p.peins(union(rect(-19, -31, 6, 34, 1), rect(13, -31, 6, 34, 1)), "ambre", { dans: f, bord: 1.8 });
    p.peins(rect(-9, -16, 18, 12, 3), "azur", { bord: 1.8 }); p.peins(rect(-24, -26, 48, 2.6, 1), "creme", { bord: 1.3 });
  });
}

/** Poignée suspendue. Origine : la barre, en centimètres. */
function poignee(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    const b = Math.min(2.4, 0.8 + s * 0.4);
    p.peins(rect(-2.6, -2, 5.2, 21, 1), "blanc", { bord: b }); p.peins(rect(0.6, -2, 2, 21, 0.5), "nuageOmbre", { bord: Math.min(1.8, b) });
    const R = 8.4, e = 2.6, o = rond(0, 26, R, R)[0]!, i = rond(0, 26, R - e, R - e)[0]!;
    p.peins([o, [...i].reverse()], "ambre", { bord: b }); p.peins(rect(-4, 15.5, 8, 5, 1.5), "vermillonClair", { bord: b });
  });
}

/** Affiche suspendue : une image, pas un mot. Origine : milieu du haut, en centimètres. */
function affiche(p: Plan, x: number, y: number, s: number, image: "mer" | "fleur") {
  p.en(x, y, s, () => {
    p.peins(rect(-44, -4, 88, 5, 1), "pierre", { bord: 2 });
    for (const [a, c] of [[-42, "azur"], [2, "citron"]] as [number, Couleur][]) {
      p.peins(rect(a - 1.5, 0, 43, 41, 1), "blanc", { bord: 2 }); const f = rect(a + 1, 2.5, 38, 36, 1);
      if (c === "azur") { p.peins(f, image === "mer" ? "cielClair" : "rose", { bord: 2 }); if (image === "mer") { p.peins(rond(a + 27, 13, 6), "ambre", { dans: f, bord: 2 }); p.peins(rect(a, 23, 42, 20, 0), "azur", { dans: f, bord: 2 }); p.peins(poly([[a + 8, 27], [a + 26, 27], [a + 22, 32], [a + 12, 32]], 1), "blanc", { bord: 1.6 }); p.peins(poly([[a + 16, 25], [a + 16, 10], [a + 7, 25]], 1), "corail", { bord: 1.6 }); }
        else for (let k = 0; k < 6; k++) p.peins(rond(a + 20 + Math.cos(k * 1.047) * 8, 20 + Math.sin(k * 1.047) * 8, 6), "blanc", { dans: f, bord: 1.7 });
        if (image === "fleur") p.peins(rond(a + 20, 20, 5), "ambre", { bord: 1.6 }); }
      else { p.peins(f, image === "mer" ? "citron" : "menthe", { bord: 2 }); p.peins(rect(a + 11, 13, 18, 18, 4), image === "mer" ? "vermillonClair" : "blanc", { bord: 1.8 }); p.peins(rect(a + 27, 17, 7, 9, 3), image === "mer" ? "vermillonClair" : "blanc", { bord: 1.7 }); p.peins(rect(a + 8, 31, 24, 3, 1), "bois", { bord: 1.5 }); }
    }
  });
}

/** Parapluie accroché par la crosse. Origine : le crochet, en centimètres. */
function parapluie(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(trait([[-7, 6], [-6, -1], [0, -4], [6, 0], [6, 16]], 3.4), "bois", { bord: 2 });
    const f = poly([[3, 15], [9, 15], [13, 58], [7, 76], [5, 76], [-1, 58]], 2);
    p.peins(f, "citron"); p.peins(poly([[7, 12], [16, 12], [16, 60], [7, 80]], 1), "ambre", { dans: f, bord: 2 }); p.peins(rect(-3, 34, 18, 4, 1), "vermillonClair", { dans: f, bord: 1.7 }); p.peins(rect(4.8, 74, 2.6, 8, 1), "ardoise", { bord: 1.5 });
  });
}

export const scene: Scene = {
  dessine({ ciel, lointain, sujet, avant }, format) {
    const L = format === "paysage", { w, h } = ciel;
    // X et Y en mètres depuis l'œil, z la profondeur ; u pixels par mètre à z = 1
    const [vx, vy, u] = L ? [900, 470, 430] : [540, 700, 400], [A, Yc, Q] = L ? [1.9, -1.3, 1.5] : [1.38, -1.42, 1.5];
    const P = (X: number, Y: number, z: number): Pt => [vx + (X * u) / z, vy + (Y * u) / z];
    const pan = (X: number, Y0: number, Y1: number, z0: number, z1: number, r = 1): Forme => poly([P(X, Y0, z0), P(X, Y0, z1), P(X, Y1, z1), P(X, Y1, z0)], r);
    const plat = (X0: number, X1: number, Y: number, z0: number, z1: number, r = 1): Forme => poly([P(X0, Y, z0), P(X1, Y, z0), P(X1, Y, z1), P(X0, Y, z1)], r);
    const face = (X0: number, X1: number, Y0: number, Y1: number, z: number, r = 6): Forme => { const [a, b] = P(Math.min(X0, X1), Y0, z), [c, d] = P(Math.max(X0, X1), Y1, z); return rect(a, b, c - a, d - b, r); };
    const Z = L ? { p0: 0.3, b1: 1.02, b2: 2.12, d1: 2.2, d2: 2.88, c1: 2.96, c2: 3.92, fin: 4.2 } : { p0: 0.3, b1: 1.3, b2: 2.2, d1: 2.27, d2: 2.96, c1: 3.03, c2: 3.92, fin: 4.2 };
    const [F0, F1, S0, S1] = [-0.74, 0.3, -0.62, 0.42]; // fenêtres, vitres des portes

    // dehors : ciel du matin et ville
    const bas = vy + (F1 * u) / Z.b1 + 60, zone = (y0: number, y1: number, c: Couleur, o = 1, b = 2.6) => ciel.peins(rect(-20, y0, w + 40, y1 - y0, 0), c, { opacite: o, bord: b });
    zone(-20, bas + 40, "ciel"); zone(vy - 190, bas + 40, "cielClair", 1, 26); zone(vy - 70, bas + 40, "creme", 0.8, 20);
    ciel.peins(rect(-20, -20, w + 40, 60, 0), "creme"); ciel.peins(rect(-20, bas + 20, w + 40, h, 0), "sable");
    ciel.halo(L ? 250 : 170, vy - (L ? 110 : 60), L ? 330 : 240, "lampe", 0.8);
    if (L) { nuage(ciel, 330, 330, 0.62); nuage(ciel, 1530, 340, 0.72, true); nuage(ciel, 1330, 390, 0.4); }
    else { nuage(ciel, 250, 560, 0.5); nuage(ciel, 850, 570, 0.52, true); }
    const murs: Couleur[] = ["mur", "pierreClaire", "creme", "tuileRouge", "sable"], toits: Couleur[] = ["tuile", "vermillonClair", "pierreSombre", "collineProche"];
    for (let x = -30, i = 0; x < w; i++) { const l = 60 + ((i * 47) % 40), d = Math.abs(x + l / 2 - vx) / (w / 2); lointain.peins(rect(x, vy - 46 - d * 70 - ((i * 53) % 60), l, 260, 4), i % 2 ? "colline" : "tuile", { opacite: 0.75 }); x += l + 4; }
    for (const c of [-1, 1]) for (let X = L ? 860 : 520, i = c > 0 ? 3 : 0; X > 50; i++) { const t = X / (L ? 860 : 520), l = 44 + 104 * t, H = 40 + 128 * t + ((i * 41) % 5) * 13 * t; immeuble(lointain, vx + c * X - l / 2, vy + 50 + 60 * t, l, H + 60 * t, murs[i % 5]!, toits[(i * 3) % 4]!, i + 5); X -= l * 1.12; }
    for (let x = -10, i = 0; x < w + 50; x += 84, i++) { const d = Math.abs(x - vx) / (w / 2); buisson(lointain, x, vy + 46 + d * (L ? 104 : 74), 0.34 + d * 0.3, i % 3 ? ["feuilleSombre", "feuille", "feuilleClaire"] : ["feuille", "feuilleClaire", "tilleul"]); }
    lointain.peins(rect(-20, vy + (L ? 128 : 100), w + 40, 200, 0), "feuille");
    // la ville file : quelques traits de vitesse
    for (const c of [-1, 1]) for (const [Y, z0, z1] of [[0.16, 1.05, 1.5], [0.2, 1.7, 2.1], [0.05, 1.3, 1.75], [0.12, 3, 3.5]] as [number, number, number][]) lointain.peins(trait([P(c * A, Y, z0), P(c * A, Y, z1)], 9 / z0, 2), "blanc", { opacite: 0.6, bord: 2 });

    // plafond, sol
    sujet.peins(poly([P(-A, Yc, Z.p0), P(A, Yc, Z.p0), P(A, Yc, Z.fin * 1.04), P(-A, Yc, Z.fin * 1.04)], 0), "sableClair");
    sujet.peins(poly([P(-A, Q, Z.p0), P(A, Q, Z.p0), P(A, Q, Z.fin * 1.04), P(-A, Q, Z.fin * 1.04)], 0), "sable");
    sujet.peins(plat(-0.62, 0.62, Q, Z.p0, Z.fin), "sableClair", { bord: 3 });
    for (const X of [-0.62, 0.62]) sujet.peins(trait([P(X, Q, Z.p0), P(X, Q, Z.fin)], 9, 2), "sableOmbre", { opacite: 0.8, bord: 2 });
    for (let z = 0.8; z < Z.fin; z += 0.42) sujet.peins(trait([P(-A, Q, z), P(A, Q, z)], 1 + 3 / z), "sableOmbre", { opacite: 0.55, bord: 2 });

    // parois ; chaque ouverture reste vide et laisse voir la ville
    const mur = (X: number, z0: number, z1: number, c: Couleur, trous: [number, number, number, number][], y0 = Yc) => {
      let z = z0;
      for (const [a, b, Y0, Y1] of trous) { if (a > z) sujet.peins(pan(X, y0, Q, z * 0.988, a * 1.014, 0), c); sujet.peins(pan(X, y0, Y0, a * 0.985, b * 1.015, 0), c); sujet.peins(pan(X, Y1, Q, a * 0.985, b * 1.015, 0), c); z = b; }
      if (z1 > z) sujet.peins(pan(X, y0, Q, z * 0.988, z1 * 1.012, 0), c);
    };
    const inter = (a: number, b: number, t: number) => a + (b - a) * t;
    for (const c of [-1, 1]) {
      const X = c * A, fen = (a: number, b: number): [number, number, number, number][] => [[inter(a, b, 0.05), inter(a, b, 0.47), F0, F1], [inter(a, b, 0.53), inter(a, b, 0.95), F0, F1]];
      const por = (a: number, b: number): [number, number, number, number][] => [[inter(a, b, 0.13), inter(a, b, 0.43), S0, S1], [inter(a, b, 0.57), inter(a, b, 0.87), S0, S1]];
      sujet.peins(pan(X, Yc, Q, Z.p0, Z.b1 * 1.012, 0), "creme"); sujet.peins(pan(X, -0.95, Q, 0.5, Z.b1 - 0.1, 2), "menthe"); sujet.peins(pan(X, -0.95, Q, Z.b1 - 0.125, Z.b1 - 0.06, 1), "collineProche", { bord: 2 });
      for (const [a, b] of [[Z.b1, Z.b2], [Z.c1, Z.c2]] as const) {
        mur(X, a, b, "creme", fen(a, b)); sujet.peins(pan(X, F1 + 0.04, F1 + 0.12, a, b), "boisClair", { bord: 2 });
        for (const [p, q] of fen(a, b)) {
          // cadre, montant, reflet et store
          for (const [m, n, o, v] of [[p, q, F0 - 0.03, F0 + 0.02], [p, q, F1 - 0.02, F1 + 0.035], [p, p * 1.022, F0, F1], [q * 0.98, q, F0, F1]] as const) sujet.peins(pan(X, o, v, m, n), "pierre", { bord: 1.8 });
          sujet.peins(pan(X, F0 + 0.02, F0 + 0.17, p * 1.02, q * 0.982), "blanc", { bord: 2 }); sujet.peins(pan(X, F0 + 0.15, F0 + 0.185, p * 1.02, q * 0.982), "ambre", { bord: 1.6 });
          const [k0, k1] = [inter(p, q, 0.25), inter(p, q, 0.45)]; sujet.peins(poly([P(X, F0 + 0.2, k0 * 1.08), P(X, F0 + 0.2, k1 * 1.08), P(X, F1 - 0.03, k1 * 0.93), P(X, F1 - 0.03, k0 * 0.93)], 1), "blanc", { opacite: 0.3, bord: 2 });
        }
      }
      sujet.peins(pan(X, Yc, Q, Z.b2 * 0.985, Z.d1 * 1.01, 0), "creme"); sujet.peins(pan(X, Yc, Q, Z.d2 * 0.985, Z.c1 * 1.01, 0), "creme"); sujet.peins(pan(X, Yc, Q, Z.c2 * 0.985, Z.fin * 1.02, 0), "creme");
      // porte à deux battants
      sujet.peins(pan(X, Yc, -0.9, Z.d1 * 0.99, Z.d2 * 1.01, 0), "creme"); mur(X, Z.d1, Z.d2, "menthe", por(Z.d1, Z.d2), -0.95);
      const dm = inter(Z.d1, Z.d2, 0.5);
      for (const [p, q] of por(Z.d1, Z.d2)) for (const [m, n, o, v] of [[p, q, S0 - 0.02, S0 + 0.03], [p, q, S1 - 0.03, S1 + 0.02], [p, p * 1.012, S0, S1], [q * 0.988, q, S0, S1]] as const) sujet.peins(pan(X, o, v, m, n), "blanc", { bord: 1.6 });
      sujet.peins(pan(X, -0.95, Q, dm * 0.994, dm * 1.006), "feuilleSombre", { bord: 1.4, opacite: 0.75 }); sujet.peins(pan(X, 1.2, Q, Z.d1, Z.d2), "collineProche", { bord: 2 });
      for (const [m, n] of [[Z.d1 * 0.985, Z.d1 * 1.012], [Z.d2 * 0.99, Z.d2 * 1.012]] as const) sujet.peins(pan(X, -0.98, Q, m, n), "pierreClaire", { bord: 1.8 });
      sujet.peins(pan(X, -1.0, -0.93, Z.d1 * 0.985, Z.d2 * 1.012), "pierreClaire", { bord: 1.8 });
      // au-dessus de la porte : le plan de la ligne, en points
      sujet.peins(pan(X, -1.24, -1.05, Z.d1 * 1.02, Z.d2 * 0.985), "rideau", { bord: 1.8 }); sujet.peins(pan(X, -1.155, -1.13, Z.d1 * 1.05, Z.d2 * 0.965), "blanc", { bord: 1.2 });
      for (let i = 0; i < 5; i++) { const z = inter(Z.d1 * 1.06, Z.d2 * 0.955, i / 4), [x, y] = P(X, -1.142, z); sujet.peins(rond(x, y, 9 / z, 15 / z), i === 2 ? "corail" : "citron", { bord: 1.3 }); }
      sujet.peins(plat(c * (A - 0.34), X, Q, Z.d1 * 1.02, Z.d2 * 0.985), "citron", { bord: 2 });
      // petites images au-dessus des fenêtres
      for (const [a, b] of [[Z.b1, Z.b2], [Z.c1, Z.c2]] as const) for (let i = 0; i < 3; i++) { const p = inter(a, b, 0.07 + i * 0.31), q = inter(a, b, 0.31 + i * 0.31), t = (["rose", "azur", "feuilleClaire", "citron", "corail", "cielClair"] as const)[(i + (c > 0 ? 3 : 0) + (a > 2.5 ? 2 : 0)) % 6]!; sujet.peins(pan(X, Yc + 0.09, -0.96, p, q), "blanc", { bord: 1.8 }); sujet.peins(pan(X, Yc + 0.12, -0.99, p * 1.015, q * 0.988), t, { bord: 1.8 }); const [x, y] = P(X, (Yc - 0.87) / 2, (p + q) / 2); sujet.peins(rond(x, y, 24 / p, 34 / p), i % 2 ? "lampeVive" : "blanc", { bord: 1.7 }); }
      sujet.peins(pan(X, Yc - 0.02, Yc + 0.05, Z.p0, Z.fin), "sableOmbre", { bord: 2 });
      sujet.peins(pan(X, Q - 0.07, Q + 0.01, Z.p0, Z.fin), "bois", { bord: 2, opacite: 0.8 });
    }

    // paroi du bout, porte de communication
    const zf = Z.fin, ff = (a: number, b: number, c: number, d: number, r = 4) => face(a, b, c, d, zf, r);
    sujet.peins(ff(-A - 0.02, A + 0.02, Yc, Q, 1), "creme"); sujet.peins(ff(-A, A, 1.36, Q, 1), "bois"); sujet.peins(ff(-A, A, Yc - 0.02, Yc + 0.09, 1), "sableOmbre", { bord: 2 });
    sujet.peins(ff(-0.6, 0.6, -0.82, Q, 6), "pierreClaire"); sujet.peins(ff(-0.52, 0.52, -0.74, Q, 5), "menthe"); sujet.peins(ff(-0.52, 0.52, 1.18, Q, 2), "collineProche", { bord: 2 });
    sujet.peins(ff(-0.38, 0.38, -0.58, 0.56, 7), "blanc", { bord: 2 }); sujet.peins(ff(-0.32, 0.32, -0.52, 0.5, 6), "lampe", { bord: 2 });
    { const v = ff(-0.32, 0.32, -0.52, 0.5, 6); sujet.peins(ff(-0.34, 0.34, 0.24, 0.52, 1), "sableClair", { dans: v, bord: 2 }); for (const c of [-1, 1]) { sujet.peins(ff(c * 0.34, c * 0.17, -0.3, -0.02, 1), "cielClair", { dans: v, bord: 1.7 }); sujet.peins(poly([P(c * 0.36, 0.02, zf), P(c * 0.16, 0.06, zf), P(c * 0.16, 0.26, zf), P(c * 0.36, 0.46, zf)], 1), "corail", { dans: v, bord: 1.8 }); } sujet.peins(ff(-0.09, 0.09, -0.24, 0.25, 2), "menthe", { dans: v, bord: 1.7 }); }
    sujet.peins(ff(0.4, 0.46, 0.3, 0.66, 2), "ardoiseClaire", { bord: 1.8 });
    sujet.peins(ff(-0.7, 0.7, -1.16, -0.92, 4), "ardoiseSombre", { bord: 2 }); sujet.peins(ff(-0.56, 0.3, -1.055, -1.02, 1), "ambre", { bord: 1.3 }); for (let i = 0; i < 5; i++) { const [x, y] = P(-0.56 + i * 0.215, -1.038, zf); sujet.peins(rond(x, y, i === 3 ? 6.5 : 4.5), i === 3 ? "corail" : "lampeVive", { bord: 1.2 }); } sujet.peins(ff(0.42, 0.6, -1.08, -1, 2), "menthe", { bord: 1.3 });
    for (const c of [-1, 1]) if (L) { sujet.peins(ff(c * 0.92, c * 1.42, -0.5, 0.15, 3), "blanc", { bord: 2 }); sujet.peins(ff(c * 0.97, c * 1.37, -0.45, 0.1, 2), c < 0 ? "cielClair" : "rose", { bord: 1.8 }); const [x, y] = P(c * 1.17, -0.17, zf); sujet.peins(rond(x, y, 11), c < 0 ? "ambre" : "blanc", { bord: 1.7 }); }

    // plafond : deux lignes de lumière, une grille
    sujet.peins(plat(-0.16, 0.16, Yc, Z.p0, zf), "pierreClaire", { opacite: 0.8, bord: 2 }); for (let z = 0.7; z < zf; z += 0.16) sujet.peins(trait([P(-0.13, Yc, z), P(0.13, Yc, z)], 1 + 4 / z), "pierre", { opacite: 0.65, bord: 1.7 });
    for (const c of [-1, 1]) for (const [a, b] of [[0.4, 1.35], [1.5, 2.6], [2.75, 4.05]] as const) { const X = c * (A * 0.36); sujet.peins(plat(X - 0.13, X + 0.13, Yc, a, b, 3), "pierreClaire"); sujet.peins(plat(X - 0.1, X + 0.1, Yc, a * 1.012, b * 0.99, 3), "lampeVive", { bord: 2 }); const [x, y] = P(X, Yc, a < 1 ? 1.1 : (a + b) / 2); sujet.halo(x, y, 260 / Math.max(1, a), "lampeVive", 0.6); }

    // soleil du matin sur le sol, venu des fenêtres de gauche
    for (const [a, b] of L ? [[0.96, 1.2], [1.42, 1.72], [2.3, 2.7]] : [[0.72, 0.9], [1.25, 1.5], [1.75, 2.05]] as const) sujet.peins(poly([P(-A * 0.55, Q, a!), P(-A * 0.55, Q, b!), P(A * 0.6, Q, b! * 0.86), P(A * 0.6, Q, a! * 0.86)], 4), "lampe", { opacite: 0.42, bord: 6 });

    // banquettes, du fond vers l'avant
    const banquette = (p: Plan, c: number, a: number, b: number) => {
      const xd = c * (A - 0.07), xf = c * (A - 0.52), ys = 1.02, yd = 0.4, n = 5, bout = (z: number) => {
        p.peins(face(xf - c * 0.03, c * A, 0.16, Q - 0.02, z, 22 / z), "paille"); p.peins(face(xf - c * 0.03, c * A, 1.2, Q - 0.02, z, 12 / z), "boisClair", { bord: 2 });
        const vit = face(xf + c * 0.05, c * (A - 0.08), 0.26, 0.62, z, 14 / z), [x0, y0] = P(c < 0 ? c * (A - 0.13) : xf + 0.1, 0.64, z), k = u / z;
        p.peins(vit, "cielClair", { bord: 2 }); p.peins(poly([[x0, y0], [x0 + 0.13 * k, y0 - 0.4 * k], [x0 + 0.2 * k, y0 - 0.4 * k], [x0 + 0.07 * k, y0]], 1), "blanc", { dans: vit, opacite: 0.55, bord: 2 });
      }, barre = (z: number) => { const [x, y0] = P(xf, Yc, z), [, y1] = P(xf, Q, z), e = 17 / z; p.peins(rect(x - e / 2, y0, e, y1 - y0, 3), "pierreClaire"); p.peins(rect(x + e * 0.12, y0, e * 0.32, y1 - y0, 1), "pierre", { bord: 1.7 }); p.peins(rect(x - e * 0.38, y0, e * 0.24, y1 - y0, 1), "blanc", { bord: 1.4 }); };
      p.peins(plat(c * (A - 0.62), xd, Q, a, b), "bois", { opacite: 0.35, bord: 4 });
      bout(b); barre(b);
      p.peins(pan(xf + c * 0.1, ys + 0.06, Q - 0.03, a, b), "pierre"); for (let i = 1; i < 12; i++) p.peins(pan(xf + c * 0.1, ys + 0.2, Q - 0.12, inter(a, b, i / 12), inter(a, b, (i + 0.4) / 12)), "pierreSombre", { opacite: 0.7, bord: 1.7 });
      p.peins(pan(xd, yd, ys, a, b, 5), "corail"); p.peins(pan(xd, yd, yd + 0.13, a, b, 5), "vermillonClair", { bord: 2 });
      p.peins(poly([P(xf, ys, a), P(xf, ys, b), P(xd, ys, b), P(xd, ys, a)], 3), "vermillonClair"); p.peins(poly([P(c * (A - 0.16), ys, a), P(c * (A - 0.16), ys, b), P(xd, ys, b), P(xd, ys, a)], 1), "vermillon", { opacite: 0.6, bord: 2 });
      p.peins(pan(xf, ys - 0.01, ys + 0.13, a, b, 3), "vermillon");
      for (let i = 1; i < n; i++) { const z = inter(a, b, i / n), e = 6 / z; p.peins(union(trait([P(xd, yd + 0.03, z), P(xd, ys, z)], e), trait([P(xd, ys, z), P(xf, ys, z)], e)), "vermillonSombre", { bord: 1.7, opacite: 0.75 }); }
      for (let i = 0; i < n; i++) { const z = inter(a, b, (i + 0.5) / n), [x, y] = P(xd, 0.7, z); p.peins(rond(x, y, 20 / z, 30 / z), "creme", { bord: 1.8, opacite: 0.75 }); }
      bout(a); barre(a);
    };
    const porte = (p: Plan, c: number, a: number, b: number, bagage: number) => {
      const xe = c * (A - 0.42), Y = -0.88;
      for (const z of [b, (a + b) / 2, a]) p.peins(trait([P(c * A, Y - 0.12, z), P(xe, Y, z)], 12 / z), "ardoiseClaire", { bord: 1.8 });
      p.peins(plat(xe, c * A, Y, a, b), "nuageOmbre", { opacite: 0.6, bord: 2 });
      if (bagage) { const [x, y] = P(c * (A - 0.23), Y + 0.015, bagage); sac(p, x, y, (u / bagage / 100) * 0.98); }
      for (let i = 0; i < 5; i++) p.peins(trait([P(inter(xe, c * A, i / 5), Y, a), P(inter(xe, c * A, i / 5), Y, b)], (i ? 7 : 13) / a, (i ? 7 : 13) / b), i ? "pierre" : "ardoiseClaire", { bord: 1.9 });
      p.peins(trait([P(xe, Y - 0.02, a), P(xe, Y - 0.02, b)], 4 / a, 4 / b), "cielClair", { bord: 1.4 });
    };
    for (const c of [-1, 1]) { banquette(sujet, c, Z.c1, Z.c2); porte(sujet, c, Z.c1, Z.c2, 0); }
    for (const c of [-1, 1]) { banquette(avant, c, Z.b1, Z.b2); porte(avant, c, Z.b1, Z.b2, c < 0 ? 1.42 : 0); }
    { const [x, y] = P(A - 0.27, 0.12, Z.b1); parapluie(avant, x, y, (u / Z.b1 / 100) * 1.02); }

    // affiches et poignées, du fond vers l'avant
    affiche(sujet, ...P(0, Yc + 0.03, 3.1), u / 310, "fleur"); affiche(avant, ...P(0, Yc + 0.03, L ? 1.72 : 1.85), u / (L ? 172 : 185), "mer");
    const xb = A - (L ? 0.86 : 0.66), yb = Yc + 0.3;
    for (const c of [-1, 1]) {
      for (const z of [3.9, 2.55, 1.18]) avant.peins(trait([P(c * xb, Yc, z), P(c * xb, yb, z)], 11 / z), "pierre", { bord: 1.8 });
      avant.peins(trait([P(c * xb, yb, 0.5), P(c * xb, yb, Z.fin - 0.1)], 20, 3), "pierreClaire", { bord: 2 }); avant.peins(trait([P(c * xb, yb - 0.008, 0.5), P(c * xb, yb - 0.008, Z.fin - 0.1)], 6, 1), "blanc", { bord: 1.4 });
      for (let z = 3.85; z > (L ? 0.98 : 1.3); z -= 0.33) poignee(avant, ...P(c * xb, yb, z), u / z / 100);
    }
    allege([ciel, lointain, sujet, avant]);
  },
};
