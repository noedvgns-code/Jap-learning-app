/** Supérette, deux heures du matin. Lumière chaude dedans, rue bleue derrière la vitre. Aucune écriture. */
import { amas, courbe, poly, rect, rond, trait, union, type Pt } from "../lib/formes.ts";
import type { Couleur } from "../lib/palette.ts";
import { hasard, type Plan } from "../lib/plan.ts";
import { allege, type Scene } from "../lib/scene.ts";

/* Articles. Origine : milieu de la base. */

function bouteille(p: Plan, x: number, y: number, s: number, c: Couleur, etiquette: Couleur, bouchon: Couleur) {
  p.en(x, y, s, () => {
    const f = union(rect(-13, -52, 26, 52, 7), poly([[-13, -44], [13, -44], [6, -64], [-6, -64]], 4));
    p.peins(f, c, { bord: 1.8 }); p.peins(rect(-14, -36, 28, 18, 1), etiquette, { dans: f, bord: 1.4 });
    p.peins(rect(-8, -72, 16, 11, 3), bouchon, { bord: 1.4 }); p.peins(rect(-9, -48, 4, 42, 2), "blanc", { bord: 1.2, opacite: 0.55 });
  });
}

function canette(p: Plan, x: number, y: number, s: number, c: Couleur, motif: Couleur) {
  p.en(x, y, s, () => {
    p.peins(rect(-13, -44, 26, 44, 6), c, { bord: 1.6 }); p.peins(rect(-11, -47, 22, 7, 3), "pierreClaire", { bord: 1.3 });
    p.peins(rond(0, -21, 8), motif, { bord: 1.4 }); p.peins(rect(-10, -38, 4, 30, 2), "blanc", { bord: 1.2, opacite: 0.5 });
  });
}

/** Brique de lait ou de jus, à toit plié. */
function brique(p: Plan, x: number, y: number, s: number, c: Couleur) {
  p.en(x, y, s, () => {
    p.peins(rect(-14, -46, 28, 46, 3), "blanc", { bord: 1.6 }); p.peins(rect(-14, -24, 28, 24, 2), c, { bord: 1.6 });
    p.peins(poly([[-14, -45], [14, -45], [9, -60], [-9, -60]], 2), c, { bord: 1.6 }); p.peins(rect(-10, -67, 20, 8, 2), "blanc", { bord: 1.3 });
  });
}

function sachet(p: Plan, x: number, y: number, s: number, c: Couleur, coeur: Couleur) {
  p.en(x, y, s, () => {
    const f = courbe([[-27, -2], [-24, -36], [-28, -72], [0, -70], [28, -72], [24, -36], [27, -2], [0, -3]]);
    p.peins(f, c, { bord: 2 }); p.peins(union(rect(-30, -76, 60, 10, 1), rect(-30, -8, 60, 10, 1)), "blanc", { dans: f, opacite: 0.55, bord: 1.4 });
    p.peins(rond(0, -36, 16, 14), "creme", { bord: 1.6 }); p.peins(rond(1, -35, 9, 8), coeur, { bord: 1.6 });
    p.peins(trait([[-17, -58], [-19, -20]], 4, 3), "blanc", { bord: 1.2, opacite: 0.6 });
  });
}

function boite(p: Plan, x: number, y: number, s: number, c: Couleur, coeur: Couleur) {
  p.en(x, y, s, () => {
    p.peins(rect(-24, -56, 48, 56, 4), c, { bord: 1.8 }); p.peins(rect(14, -56, 11, 56, 2), "ardoise", { opacite: 0.2, bord: 1.4 });
    p.peins(rect(-24, -20, 38, 9, 1), "blanc", { bord: 1.4, opacite: 0.85 }); p.peins(rond(-5, -37, 10), coeur, { bord: 1.6 });
  });
}

/** Gobelet de nouilles instantanées. */
function gobelet(p: Plan, x: number, y: number, s: number, c: Couleur) {
  p.en(x, y, s, () => {
    const f = poly([[-25, -52], [25, -52], [18, 0], [-18, 0]], 4);
    p.peins(f, "blanc", { bord: 1.8 }); p.peins(rect(-30, -38, 60, 22, 1), c, { dans: f, bord: 1.5 }); p.peins(rect(-28, -58, 56, 9, 4), c, { bord: 1.6 });
  });
}

/** Boulette de riz triangulaire et sa feuille d'algue. */
function boulette(p: Plan, x: number, y: number, s: number, coeur: Couleur) {
  p.en(x, y, s, () => {
    p.peins(rond(3, 0, 36, 6), "ardoise", { opacite: 0.25, bord: 2 });
    const f = courbe([[-36, -4], [-37, -16], [-10, -58], [0, -63], [10, -58], [37, -16], [36, -4], [24, 0], [-24, 0]]);
    p.peins(f, "blanc", { bord: 2 }); p.peins(poly([[8, -66], [44, -8], [30, 4], [18, 4]], 3), "nuageOmbre", { dans: f, opacite: 0.8, bord: 2 });
    p.peins(rect(-16, -30, 32, 34, 2), "ardoiseSombre", { dans: f, bord: 1.8 }); p.peins(rond(0, -42, 6), coeur, { bord: 1.5 });
  });
}

/** Panier-repas : riz et prune, omelette, saumon, brocoli. */
function bento(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(4, 0, 74, 8), "ardoise", { opacite: 0.25, bord: 2 });
    p.peins(poly([[-72, 0], [72, 0], [64, -64], [-64, -64]], 9), "ardoiseSombre", { bord: 2 });
    const riz = poly([[-61, -9], [-3, -9], [-3, -56], [-55, -56]], 7);
    p.peins(riz, "blanc", { bord: 2 }); p.peins(rond(-30, -33, 8), "vermillon", { bord: 1.6 });
    for (const [a, b] of [[-46, -46], [-14, -46], [-48, -20], [-14, -18]] as Pt[]) p.peins(rond(a, b, 2.4), "ardoise", { bord: 1 });
    p.peins(poly([[4, -34], [58, -34], [55, -56], [4, -56]], 6), "vermillonClair", { bord: 1.8 });
    for (const a of [16, 30, 44]) p.peins(trait([[a, -54], [a + 4, -36]], 3), "creme", { bord: 1.2 });
    p.peins(union(rect(5, -28, 14, 20, 4), rect(21, -28, 14, 20, 4)), "citron", { bord: 1.6 });
    p.peins(amas([[44, -22, 8], [54, -20, 7], [48, -13, 7]]), "feuille", { bord: 1.6 });
  });
}

function sandwich(p: Plan, x: number, y: number, s: number, garni: Couleur) {
  p.en(x, y, s, () => {
    const f = poly([[-34, 0], [34, 0], [34, -54]], 5);
    p.peins(f, "blanc", { bord: 2 }); p.peins(trait([[-36, -2], [36, -58]], 13), "boisClair", { dans: f, bord: 1.6 });
    p.peins(rect(-40, -15, 80, 8, 1), garni, { dans: f, bord: 1.4 }); p.peins(rect(-40, -23, 80, 8, 1), "feuille", { dans: f, bord: 1.4 });
  });
}

/* Mobilier */

/** Frigo à portes vitrées. Origine : coin haut gauche. */
function frigo(p: Plan, x: number, y: number, h: number, portes: number, lp: number, etages: number, graine: number) {
  const l = portes * lp + 24, r = hasard(graine);
  p.en(x, y, 1, () => {
    p.peins(rect(-6, -34, l + 12, h + 34, 8), "blanc"); p.peins(rect(-6, -34, l + 12, 32, 8), "azur");
    for (let i = 0; i < l; i += 96) p.peins(rond(i + 40, -18, 7), "cielClair", { bord: 1.8 });
    p.peins(rect(-6, h - 40, l + 12, 40, 4), "pierreClaire"); for (let i = 22; i < l; i += 26) p.peins(rect(i, h - 28, 14, 16, 3), "pierreSombre", { bord: 1.6, opacite: 0.8 });
    for (let d = 0; d < portes; d++) {
      const a = 12 + d * lp, haut = 10, bas = h - 54, pas = (bas - haut - 8) / etages, dedans = rect(a + 12, haut + 10, lp - 24, bas - haut - 20, 4);
      p.peins(rect(a + 2, haut, lp - 4, bas - haut, 7), "pierreClaire"); p.peins(dedans, "cielBas", { bord: 2 });
      p.peins(union(rect(a + 12, haut + 10, 9, bas - haut - 20, 3), rect(a + lp - 21, haut + 10, 9, bas - haut - 20, 3)), "lampeVive", { bord: 2 });
      for (let e = 0; e < etages; e++) {
        const b = haut + 6 + pas * (e + 1) - 12, s = Math.min(1.12, (pas - 20) / 74), n = Math.floor((lp - 46) / (31 * s)), e0 = (lp - 46) / n;
        p.peins(rect(a + 12, b - pas + 16, lp - 24, 14, 1), "cielClair", { opacite: 0.8, bord: 2 });
        const genre = (e + d) % 3, c1 = (["feuille", "azur", "ambre", "corail", "rose", "menthe"] as const)[Math.floor(r() * 6)]!, c2 = (["bois", "feuilleClaire", "vermillon", "tuile", "citron"] as const)[Math.floor(r() * 5)]!;
        for (let i = 0; i < n; i++) {
          const X = a + 23 + (i + 0.5) * e0, c = i < n / 2 ? c1 : c2;
          if (genre === 0) bouteille(p, X, b, s, c, i < n / 2 ? "blanc" : "creme", i < n / 2 ? "blanc" : "vermillon");
          else if (genre === 1) canette(p, X, b, s * 1.12, c, i < n / 2 ? "blanc" : "lampe");
          else brique(p, X, b, s, c);
        }
        p.peins(rect(a + 12, b, lp - 24, 9, 2), "pierre", { bord: 1.8 });
        for (let i = 0; i < 3; i++) p.peins(rect(a + 24 + i * ((lp - 40) / 3), b + 1, 18, 7, 1), i % 2 ? "citron" : "blanc", { bord: 1.2 });
      }
      p.peins(union(poly([[a + lp * 0.2, bas - 12], [a + lp * 0.62, haut + 12], [a + lp * 0.76, haut + 12], [a + lp * 0.34, bas - 12]], 2), poly([[a + lp * 0.44, bas - 12], [a + lp * 0.86, haut + 12], [a + lp * 0.9, haut + 12], [a + lp * 0.48, bas - 12]], 1)), "blanc", { dans: dedans, opacite: 0.26, bord: 2 });
      p.peins(rect(d % 2 ? a + 6 : a + lp - 14, h * 0.36, 9, h * 0.26, 4), "ardoiseClaire", { bord: 2 });
    }
  });
}

/** Vitrine chauffante : brioches vapeur, poulet frit, croquettes, brochettes. */
function vitrine(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.halo(0, -140, 300, "ambre", 0.55);
    p.peins(rect(-150, -272, 300, 272, 12), "vermillon"); p.peins(rect(120, -268, 30, 266, 8), "vermillonSombre", { opacite: 0.8 });
    p.peins(rect(-150, -272, 300, 14, 6), "vermillonClair", { bord: 2 });
    const v = rect(-134, -240, 256, 204, 6);
    p.peins(v, "ambre"); p.peins(rect(-134, -240, 256, 84, 4), "lampe", { dans: v, bord: 8 }); p.peins(rect(-120, -240, 228, 14, 5), "lampeVive", { bord: 2 });
    const plaque = (b: number) => { p.peins(rect(-134, b, 256, 9, 2), "pierreSombre", { bord: 1.8 }); p.peins(rect(-134, b, 256, 4, 1), "pierreClaire", { bord: 1.2 }); };
    for (let i = 0; i < 4; i++) {
      const X = -98 + i * 61, f = courbe([[-29, 0], [-31, -16], [-14, -34], [0, -39], [14, -34], [31, -16], [29, 0]]).map((k) => k.map(([a, b]): Pt => [a + X, b - 172]));
      p.peins(f, "blanc", { bord: 2 }); p.peins(rond(X + 16, -182, 16, 18), "sable", { dans: f, opacite: 0.9, bord: 2 });
      for (const a of [-9, 0, 9]) p.peins(trait([[X, -209], [X + a, -198]], 3, 2), "boisClair", { bord: 1.2 });
    }
    plaque(-172);
    for (const [i, X] of [-104, -70, -38, -4].entries()) { const f = amas([[X, -122 - (i % 2) * 5, 19, 16], [X + 11, -128, 13], [X - 10, -118, 12]]); p.peins(f, "bois", { bord: 2 }); p.peins(rond(X - 4, -130, 11, 7), "boisClair", { dans: f, bord: 2 }); }
    for (let i = 0; i < 4; i++) { const X = 40 + i * 21; p.peins(rect(X - 1.5, -164, 4, 60, 1), "paille", { bord: 1.1 }); for (let k = 0; k < 3; k++) p.peins(rond(X, -115 - k * 14, 9, 7.5), k === 1 ? "feuille" : "boisSombre", { bord: 1.5 }); }
    plaque(-104);
    for (let i = 0; i < 4; i++) { const X = -100 + i * 40; p.peins(rond(X, -56, 23, 15), "bois", { bord: 2 }); p.peins(rond(X - 3, -60, 17, 9), "boisClair", { bord: 2 }); }
    for (let i = 0; i < 3; i++) { p.peins(rect(66 + i * 20, -72, 14, 34, 7), "vermillonClair", { bord: 1.6 }); p.peins(rect(66 + i * 20 + 3, -68, 4, 22, 2), "creme", { bord: 1, opacite: 0.8 }); }
    plaque(-40);
    p.peins(poly([[-92, -36], [-18, -240], [14, -240], [-60, -36]], 2), "blanc", { dans: v, opacite: 0.28, bord: 2 });
    for (let i = 0; i < 4; i++) p.peins(rect(-124 + i * 62, -27, 42, 17, 4), i % 2 ? "lampe" : "blanc", { bord: 1.8 });
  });
}

/** Caisse enregistreuse : tiroir, touches de couleur, écran, ticket. */
function caisse(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(6, 0, 108, 8), "bois", { opacite: 0.35 });
    p.peins(rect(-14, -152, 28, 60, 4), "ardoiseClaire");
    p.peins(rect(-92, -238, 176, 106, 12), "ardoise"); p.peins(rect(-80, -227, 152, 82, 5), "azur", { bord: 2 });
    p.peins(rect(-72, -219, 70, 24, 3), "blanc", { bord: 1.8 }); p.peins(rect(-72, -188, 70, 34, 3), "cielClair", { bord: 1.8 });
    for (let i = 0; i < 6; i++) p.peins(rect(6 + (i % 3) * 21, -219 + Math.floor(i / 3) * 33, 16, 26, 3), (["citron", "corail", "menthe", "blanc", "ambre", "rose"] as const)[i]!, { bord: 1.5 });
    // ticket
    p.peins(courbe([[62, -98], [64, -136], [74, -158], [98, -156], [98, -126], [94, -98]]), "blanc", { bord: 2 });
    for (let i = 0; i < 3; i++) p.peins(rect(72, -138 + i * 12, 18, 3, 1), "pierre", { bord: 1 });
    const pupitre = poly([[-104, -50], [104, -50], [84, -108], [-84, -108]], 8);
    p.peins(pupitre, "pierreClaire"); p.peins(rect(56, -104, 40, 14, 3), "ardoise", { bord: 1.8 });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) p.peins(rect(-78 + c * 18 - r * 3, -101 + r * 16, 13, 11, 3), c > 5 ? (["corail", "citron", "feuille"] as const)[r]! : c > 4 ? "azur" : "blanc", { bord: 1.3 });
    p.peins(rect(-108, -54, 216, 54, 7), "ardoiseClaire"); p.peins(rect(-98, -40, 196, 32, 4), "ardoise", { bord: 2 }); p.peins(rect(-24, -30, 48, 8, 4), "pierreClaire", { bord: 1.8 });
  });
}

/** Machine à café et gobelet. */
function cafetiere(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rect(-54, -212, 108, 212, 10), "boisSombre"); p.peins(rect(34, -208, 20, 206, 6), "ardoiseSombre", { opacite: 0.45 });
    p.peins(rect(-40, -196, 72, 42, 5), "lampe", { bord: 2 });
    p.peins(union(rect(-18, -188, 20, 20, 5), rect(-20, -166, 26, 5, 2)), "bois", { bord: 1.6 });
    for (const [i, c] of (["menthe", "corail", "blanc"] as const).entries()) p.peins(rond(-28 + i * 24, -139, 7), c, { bord: 1.6 });
    p.peins(rect(-42, -120, 78, 100, 6), "ardoiseSombre"); p.peins(rect(-14, -122, 22, 18, 3), "pierreClaire", { bord: 1.8 });
    p.peins(poly([[-24, -78], [18, -78], [12, -22], [-18, -22]], 4), "blanc", { bord: 2 }); p.peins(rect(-24, -62, 44, 20, 1), "boisClair", { bord: 1.6 });
    p.peins(rect(-46, -20, 88, 9, 3), "pierre", { bord: 2 });
  });
}

/** Horloge : des points, sans chiffres. Il est deux heures. */
function horloge(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(3, 6, 62), "boisClair", { opacite: 0.5 }); p.peins(rond(0, 0, 60), "corail"); p.peins(rond(0, 0, 48), "blanc");
    for (let k = 0; k < 12; k++) p.peins(rond(Math.cos(k * 0.5236) * 38, Math.sin(k * 0.5236) * 38, k % 3 ? 2.6 : 4.6), "ardoise", { bord: 1 });
    p.peins(union(trait([[0, 0], [20, -12]], 8, 6), trait([[0, 0], [0, -33]], 6, 4)), "ardoiseSombre", { bord: 1.4 }); p.peins(rond(0, 0, 5), "vermillon", { bord: 1.2 });
  });
}

/** Présentoir réfrigéré ouvert : boulettes de riz, sandwichs, paniers-repas. Origine : milieu de la base. */
function presentoir(p: Plan, x: number, y: number, s: number, l: number) {
  p.en(x, y, s, () => {
    const g = -l / 2;
    p.peins(rond(8, 2, l * 0.54, 15), "bois", { opacite: 0.35 });
    p.peins(rect(g, -372, l, 372, 14), "blanc"); p.peins(rect(g, -372, l, 36, 12), "feuille"); p.peins(rect(g + 10, -368, l - 20, 9, 4), "feuilleClaire", { bord: 2 });
    p.peins(rect(g + 18, -338, l - 36, 262, 4), "ciel"); p.peins(rect(g + 22, -336, l - 44, 14, 5), "lampeVive", { bord: 2 });
    const etage = (b: number) => { p.peins(rect(g + 14, b, l - 28, 20, 4), "pierreClaire"); p.peins(rect(g + 14, b, l - 28, 6, 2), "blanc", { bord: 1.6 }); for (let a = g + 30; a < -g - 50; a += 74) p.peins(rect(a, b + 7, 34, 11, 2), (a - g) % 148 < 74 ? "citron" : "blanc", { bord: 1.4 }); };
    const n = Math.floor((l - 40) / 78), pas = (l - 40) / n;
    p.peins(rect(g + 18, -322, l - 36, 70, 1), "azur", { opacite: 0.5 });
    for (let i = 0; i < n; i++) boulette(p, g + 20 + (i + 0.5) * pas, -250, 1, (["vermillon", "ambre", "feuille", "rose", "bois"] as const)[Math.floor(i * 0.7) % 5]!);
    etage(-252);
    const m = Math.floor((l - 40) / 146), q = (l - 40) / m;
    for (let i = 0; i < m; i++) bento(p, g + 20 + (i + 0.5) * q, -160, 0.93);
    etage(-162);
    const t = Math.floor((l - 40) / 82), u = (l - 40) / t;
    for (let i = 0; i < t; i++) sandwich(p, g + 20 + (i + 0.5) * u, -84, 0.98, i % 2 ? "corail" : "citron");
    etage(-86);
    p.peins(rect(g, -62, l, 62, 8), "blanc"); p.peins(rect(g, -34, l, 14, 2), "feuille", { bord: 2 }); p.peins(rect(g, -14, l, 14, 5), "pierre");
  });
}

/** Rayon de friandises. Origine : milieu de la base. */
function rayon(p: Plan, x: number, y: number, s: number, l: number, etages: number, graine: number) {
  p.en(x, y, s, () => {
    const g = -l / 2, pas = 112, h = etages * pas + 52, r = hasard(graine);
    p.peins(rond(8, 2, l * 0.54, 16), "bois", { opacite: 0.35 });
    p.peins(rect(g, -h, l, h, 8), "tuile"); p.peins(rect(g + 16, -h + 10, l - 32, h - 40, 3), "rideau", { opacite: 0.75 });
    const tons: [Couleur, Couleur][] = [["corail", "ambre"], ["citron", "feuille"], ["menthe", "vermillon"], ["rose", "corail"], ["ambre", "bois"], ["azur", "rideau"], ["feuilleClaire", "feuilleSombre"], ["vermillon", "citron"]];
    for (let e = 0; e < etages; e++) {
      const b = -h + 30 + pas * (e + 1) - 22, genre = (e + graine) % 3, n = Math.floor((l - 36) / [64, 56, 62][genre]!), d = (l - 36) / n, t = Math.floor(r() * 8);
      for (let i = 0; i < n; i++) {
        const X = g + 18 + (i + 0.5) * d, [c, m] = tons[(t + Math.floor((i * 3) / n) * 3) % 8]!;
        if (genre === 0) sachet(p, X, b, 1.08, c, m); else if (genre === 1) boite(p, X, b, 1.2, c, m); else gobelet(p, X, b, 1.15, c);
      }
      p.peins(rect(g + 4, b, l - 8, 22, 4), "blanc"); p.peins(rect(g + 4, b + 14, l - 8, 8, 2), "nuageOmbre", { bord: 2 });
      for (let a = g + 28; a < -g - 50; a += 84) p.peins(rect(a, b + 4, 38, 13, 2), r() > 0.5 ? "citron" : "vermillonClair", { bord: 1.4 });
    }
    p.peins(union(rect(g - 4, -h, 20, h, 5), rect(-g - 16, -h, 20, h, 5)), "blanc"); p.peins(rect(-g - 4, -h, 8, h, 3), "nuageOmbre", { bord: 2 });
    p.peins(rect(g - 10, -h - 34, l + 20, 46, 14), "corail"); p.peins(rect(g + 4, -h - 28, l - 8, 9, 4), "vermillonClair", { bord: 2 });
    for (let a = g + 40; a < -g - 20; a += 70) p.peins(rond(a, -h - 6, 8), "lampeVive", { bord: 1.8 });
    p.peins(rect(g - 4, -20, l + 8, 20, 5), "pierreSombre");
  });
}

/** Pile de paniers à provisions. */
function paniers(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(8, 2, 128, 15), "bois", { opacite: 0.35 });
    for (const [i, b] of [0, -34, -68].entries()) {
      const f = poly([[-122, b - 104], [122, b - 104], [100, b], [-100, b]], 12);
      p.peins(f, i % 2 ? "tuile" : "azur"); p.peins(poly([[72, b - 106], [128, b - 106], [106, b + 4], [58, b + 4]], 4), "rideau", { dans: f, opacite: 0.35 });
      if (i < 2) p.peins(trait([[-105, b - 29], [105, b - 29]], 8), "cielClair", { bord: 2 });
    }
    const h = -172;
    p.peins(rond(0, h, 112, 17), "rideau");
    for (let r = 0; r < 3; r++) for (let i = -4; i < 5; i++) p.peins(rect(i * 23 - 8 - r * i * 0.7, h + 26 + r * 21, 16, 13, 3), r === 0 || Math.abs(i) < 5 ? "rideau" : "azur", { bord: 1.6, opacite: 0.75 });
    p.peins(trait([[-124, h], [0, h + 17], [124, h]], 15), "cielClair");
    p.peins(trait([[-106, h + 4], [-84, h - 66], [0, h - 88], [84, h - 66], [106, h + 4]], 11), "ardoise", { bord: 2 }); p.peins(rect(-34, h - 98, 68, 19, 8), "corail");
  });
}

/** Porte-parapluies : la pluie est passée. */
function parapluies(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(8, 2, 84, 12), "bois", { opacite: 0.35 });
    for (const [a, i, c, o] of [[-38, -0.14, "corail", "vermillon"], [4, 0.02, "citron", "ambre"], [42, 0.15, "azur", "tuile"]] as [number, number, Couleur, Couleur][]) {
      const t = (u: number, v: number): Pt => [a + u * Math.cos(i) - v * Math.sin(i), v * Math.cos(i) + u * Math.sin(i)];
      p.peins(trait([t(0, -200), t(0, -262), t(10, -278), t(24, -272), t(25, -256)], 9), "bois", { bord: 2 });
      const f = poly([t(-10, -226), t(10, -226), t(17, -112), t(-17, -112)], 7);
      p.peins(f, c); p.peins(poly([t(3, -230), t(14, -230), t(22, -108), t(5, -108)], 2), o, { dans: f, opacite: 0.8, bord: 2 }); p.peins(poly([t(-17, -150), t(17, -150), t(18, -136), t(-18, -136)], 2), o, { bord: 1.8 });
    }
    const f = poly([[-72, -118], [72, -118], [60, 0], [-60, 0]], 8);
    p.peins(f, "pierreClaire"); p.peins(poly([[34, -120], [80, -120], [66, 4], [28, 4]], 3), "pierre", { dans: f });
    p.peins(rect(-80, -126, 160, 16, 6), "pierreSombre"); for (const a of [-38, -8, 22]) p.peins(rect(a, -92, 10, 66, 4), "pierreSombre", { opacite: 0.55, bord: 2 });
  });
}

/* La rue, derrière la vitre */

const arc = (x: number, y: number, r: number, a: number, b: number): Pt[] => Array.from({ length: 25 }, (_, i): Pt => { const t = a + ((b - a) * i) / 24; return [x + Math.cos(t) * r, y + Math.sin(t) * r]; });

function immeuble(p: Plan, x: number, bas: number, l: number, h: number, ton: Couleur, graine: number) {
  p.peins(rect(x, bas - h, l, h + 10, 5), ton);
  const r = hasard(graine), nc = Math.max(2, Math.floor((l - 18) / 34)), pas = (l - 18) / nc;
  for (let y = bas - h + 26; y < bas - 46; y += 40) for (let c = 0; c < nc; c++) {
    const v = r();
    p.peins(rect(x + 9 + c * pas + pas * 0.16, y, pas * 0.68, 21, 2), v > 0.86 ? "lampe" : v > 0.72 ? "ambre" : "tourSombre", { bord: 1.6, opacite: v > 0.72 ? 0.95 : 0.65 });
  }
}

function taxi(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(0, 4, 150, 16), "nuitHaut", { opacite: 0.7 }); p.peins(courbe([[-84, -70], [-58, -122], [48, -122], [86, -70]]), "taxi");
    p.peins(poly([[-62, -72], [-44, -108], [-6, -108], [-6, -72]], 6), "nuitBas"); p.peins(poly([[6, -72], [6, -108], [40, -108], [66, -72]], 6), "nuitBas");
    const c = poly([[-140, -14], [-140, -58], [-108, -78], [98, -78], [138, -62], [142, -14]], 16);
    p.peins(c, "taxi"); p.peins(rect(-150, -36, 300, 30, 2), "ambre", { dans: c, opacite: 0.7 });
    for (const a of [-82, 84]) { p.peins(rond(a, -12, 27), "nuitHaut"); p.peins(rond(a, -12, 12), "pierreClaire", { bord: 2 }); }
    p.peins(rect(-20, -140, 40, 18, 6), "lampeVive", { bord: 2 }); p.peins(rond(132, -48, 10, 12), "lampeVive", { bord: 2 }); p.peins(rond(-134, -48, 7, 11), "corail", { bord: 2 });
    p.halo(150, -48, 90, "lampe", 0.55);
  });
}

function reverbere(p: Plan, x: number, y: number, h: number) {
  p.halo(x + 44, y - h + 14, 150, "lampe", 0.6);
  p.peins(rect(x - 5, y - h, 10, h, 3), "ardoiseClaire", { bord: 2 }); p.peins(trait([[x, y - h + 6], [x + 14, y - h - 8], [x + 48, y - h - 6]], 8), "ardoiseClaire", { bord: 2 });
  p.peins(rect(x + 22, y - h - 8, 52, 14, 6), "ardoiseClaire", { bord: 2 }); p.peins(rond(x + 48, y - h + 8, 20, 9), "lampeVive", { bord: 2 });
}

export const scene: Scene = {
  dessine({ ciel, lointain, sujet, avant }, format) {
    const L = format === "paysage", { w, h } = ciel;
    // plafond, sol, vitre, comptoir, frigo
    const yc = L ? 116 : 226, ys = L ? 850 : 1050, V = L ? { x: -40, y: 160, l: 900, h: 520 } : { x: -40, y: 286, l: 690, h: 600 };
    const C = L ? { x: -40, y: 588, l: 960, b: 900 } : { x: -40, y: 790, l: 705, b: 1140 };
    const vx = w / 2, vy = L ? 440 : 620;

    // dehors : la nuit bleue
    const hr = L ? 520 : 690, vb = V.y + V.h;
    ciel.peins(rect(V.x - 30, V.y - 40, V.l + 70, V.h + 60, 0), "nuit");
    ciel.peins(rect(V.x - 30, V.y - 40, V.l + 70, 110, 0), "nuitHaut", { opacite: 0.75, bord: 20 });
    ciel.peins(rect(V.x - 30, hr - 210, V.l + 70, 260, 0), "nuitBas", { opacite: 0.8, bord: 24 });
    ciel.halo(L ? 470 : 330, hr - 30, 330, "lueur", 0.75);
    const [lx, ly] = L ? [424, 236] : [300, 376];
    ciel.halo(lx, ly, 100, "lampe", 0.4); ciel.peins(poly([...arc(lx, ly, 32, 0.43, 4.71), ...arc(lx + 14, ly - 9, 27, 4.16, 0.98)], 2), "lampeVive", { bord: 2 });
    for (const [a, b] of (L ? [[330, 212], [540, 258], [612, 206], [500, 206], [668, 282], [344, 290]] : [[190, 350], [395, 340], [440, 430], [236, 440], [555, 366]]) as Pt[]) ciel.peins(rond(a, b, 3.6), "lampeVive", { bord: 1.2 });
    const tours: [number, number, number, Couleur][] = L
      ? [[-50, 150, 300, "tourClaire"], [104, 116, 220, "tour"], [224, 150, 262, "tourLoin"], [380, 110, 180, "tour"], [494, 130, 236, "tourClaire"], [628, 120, 164, "tour"], [752, 150, 226, "tourLoin"]]
      : [[-50, 200, 330, "tourClaire"], [154, 116, 200, "tour"], [274, 120, 264, "tourLoin"], [398, 104, 180, "tour"], [506, 180, 290, "tourClaire"]];
    tours.forEach(([x, l, H, c], i) => immeuble(lointain, x, hr, l, H, c, 21 + i));
    lointain.peins(rect(V.x - 30, hr - 4, V.l + 70, vb - hr + 30, 0), "trottoir"); lointain.peins(rect(V.x - 30, hr + 22, V.l + 70, vb - hr, 0), "route");
    for (let a = V.x + 20; a < V.x + V.l; a += 120) lointain.peins(rect(a, hr + 56, 66, 8, 2), "pierreClaire", { bord: 2, opacite: 0.8 });
    lointain.peins(rect(V.x - 30, hr + 88, V.l + 70, vb - hr, 0), "ambre", { opacite: 0.45, bord: 12 });
    if (L) { reverbere(lointain, 640, hr + 14, 226); taxi(lointain, 702, hr + 38, 0.44); }
    else { reverbere(lointain, 452, hr + 14, 236); }

    // murs autour de la vitre
    const mur = (x: number, y: number, l: number, H: number) => sujet.peins(rect(x, y, l, H, 0), "creme");
    mur(-20, yc - 20, w + 40, V.y - yc + 20); mur(V.x + V.l, yc - 20, w, ys - yc + 40); mur(-20, vb, w + 40, ys - vb + 20);
    // plafond et dalles lumineuses
    sujet.peins(rect(-20, -20, w + 40, yc + 24, 0), "sableClair");
    const T = (x: number, y: number): Pt => [vx + (x - vx) * ((y - vy) / (yc - vy)), y];
    for (let x = vx - 2000; x < vx + 2000; x += L ? 200 : 180) sujet.peins(trait([T(x, yc), T(x, -10)], 4), "sableOmbre", { opacite: 0.5, bord: 2 });
    for (const y of L ? [54] : [150, 62]) sujet.peins(rect(-20, y, w + 40, 4, 1), "sableOmbre", { opacite: 0.5, bord: 2 });
    const dalles: [number, number, number, number][] = L ? [[210, 510, 22, 88], [750, 1050, 22, 88], [1290, 1590, 22, 88]] : [[150, 430, 168, 206], [650, 930, 168, 206], [150, 430, 56, 128], [650, 930, 56, 128]];
    for (const [a, b, y0, y1] of dalles) {
      sujet.peins(poly([T(a - 10, y1 + 8), T(b + 10, y1 + 8), T(b + 10, y0 - 8), T(a - 10, y0 - 8)], 4), "pierreClaire"); sujet.peins(poly([T(a, y1), T(b, y1), T(b, y0), T(a, y0)], 5), "lampeVive");
      sujet.halo((T(a, y1)[0] + T(b, y1)[0]) / 2, (y0 + y1) / 2, L ? 270 : 220, "lampeVive", 0.6);
    }
    // frise
    sujet.peins(rect(-20, yc, w + 40, 26, 2), "corail"); sujet.peins(rect(-20, yc + 24, w + 40, 9, 2), "lampe", { bord: 2 });

    // vitre : cadre, montants, reflets
    const m = V.x + V.l;
    sujet.peins(union(rect(V.x, V.y - 12, V.l + 12, 24, 4), rect(m - 12, V.y - 12, 26, vb - V.y + 20, 4)), "pierreClaire"); sujet.peins(rect(m + 6, V.y - 8, 8, vb - V.y + 10, 2), "pierre", { bord: 2 });
    for (const a of L ? [276, 572] : [350]) { sujet.peins(rect(a - 8, V.y, 16, V.h, 2), "pierreClaire"); sujet.peins(rect(a + 3, V.y, 5, V.h, 1), "pierre", { bord: 1.8 }); }
    for (const a of L ? [60, 350, 660] : [120, 430]) sujet.peins(union(poly([[a, vb], [a + 190, V.y + 12], [a + 236, V.y + 12], [a + 46, vb]], 2), poly([[a + 74, vb], [a + 264, V.y + 12], [a + 276, V.y + 12], [a + 86, vb]], 1)), "cielClair", { dans: rect(V.x, V.y + 10, V.l - 10, V.h, 0), opacite: 0.16, bord: 2 });

    // sol : carreaux clairs et reflets des dalles
    const S = (x: number, y: number): Pt => [vx + (x - vx) * ((y - vy) / (ys - vy)), y];
    sujet.peins(rect(-20, ys, w + 40, h - ys + 20, 0), "sable");
    for (let x = vx - 1500; x <= vx + 1500; x += L ? 150 : 140) sujet.peins(trait([S(x, ys), S(x, h + 10)], 4, 6), "sableOmbre", { opacite: 0.7, bord: 2 });
    for (let k = 1, y = ys; y < h; k++) { y = vy + (ys - vy) / (1 - k * 0.115); if (y > h || y < ys) break; sujet.peins(rect(-20, y, w + 40, 4 + k * 0.4, 1), "sableOmbre", { opacite: 0.7, bord: 2 }); }
    for (const [a, b, q] of (L ? [[1250, 1130, 210], [620, 1010, 190], [700, 1165, 170]] : [[560, 1290, 190], [600, 1560, 220], [520, 1800, 240]]) as [number, number, number][]) sujet.peins(rond(a, b, q, q * 0.13), "lampeVive", { opacite: 0.38, bord: 8 });
    sujet.peins(rect(m, ys - 16, w, 20, 2), "boisClair");

    // frigo et horloge
    if (L) { frigo(sujet, 926, 290, ys - 286, 3, 168, 5, 6); horloge(sujet, 1190, 200, 0.86); }
    else { frigo(sujet, 690, 470, ys - 466, 2, 196, 5, 6); horloge(sujet, 868, 346, 1.06); }

    // panneaux lumineux au-dessus du comptoir : des images, aucun mot
    const panneau = (x: number, y: number, c: Couleur, quoi: () => void) => {
      sujet.peins(union(rect(x - 62, y - 62, 5, 30, 1), rect(x + 56, y - 62, 5, 30, 1)), "pierre", { bord: 1.6 });
      sujet.peins(rect(x - 84, y - 40, 168, 80, 9), c); sujet.peins(rect(x - 75, y - 31, 150, 62, 6), "lampeVive", { bord: 2 }); sujet.en(x, y, 1, quoi);
    };
    const [px, py] = L ? [[200, 772], 196] : [[190, 500], 322];
    const images: [Couleur, () => void][] = [
      ["corail", () => { const f = courbe([[-34, 22], [-36, 4], [-16, -16], [0, -22], [16, -16], [36, 4], [34, 22]]); sujet.peins(f, "blanc", { bord: 2 }); sujet.peins(rond(20, 10, 18, 16), "sableOmbre", { dans: f, bord: 2, opacite: 0.7 }); for (const a of [-9, 0, 9]) sujet.peins(trait([[0, -20], [a, -8]], 3, 2), "boisClair", { bord: 1.2 }); }],
      ["menthe", () => { sujet.peins(poly([[-20, -20], [20, -20], [14, 24], [-14, 24]], 4), "blanc", { bord: 2 }); sujet.peins(rect(-19, -8, 38, 18, 1), "bois", { bord: 1.6 }); sujet.peins(rect(-24, -26, 48, 9, 4), "boisSombre", { bord: 1.6 }); }],
    ];
    px.forEach((x, i) => panneau(x, py, ...images[i]!));

    // comptoir
    const cd = C.x + C.l;
    sujet.peins(rect(C.x, C.b - 8, C.l + 24, 24, 8), "bois", { opacite: 0.35 });
    sujet.peins(rect(C.x, C.y + 10, C.l, C.b - C.y - 10, 5), "boisClair");
    for (let x = C.x + 70; x < cd - 30; x += 74) sujet.peins(rect(x, C.y + 20, 5, C.b - C.y - 40, 1), "bois", { opacite: 0.45, bord: 2 });
    sujet.peins(rect(C.x, C.y + 58, C.l, 30, 1), "menthe"); sujet.peins(rect(C.x, C.y + 94, C.l, 9, 1), "blanc", { bord: 2 });
    sujet.peins(rect(cd - 24, C.y + 16, 24, C.b - C.y - 20, 3), "bois", { opacite: 0.6 }); sujet.peins(rect(C.x, C.b - 34, C.l, 34, 3), "boisSombre");
    sujet.peins(rect(C.x, C.y - 12, C.l + 20, 34, 9), "blanc"); sujet.peins(rect(C.x, C.y + 8, C.l + 20, 14, 5), "nuageOmbre", { bord: 2 });
    if (L) { vitrine(sujet, 226, C.y - 4, 1.0); caisse(sujet, 520, C.y - 4, 1.06); cafetiere(sujet, 822, C.y - 4, 1.0); }
    else { vitrine(sujet, 262, C.y - 4, 0.96); caisse(sujet, 530, C.y - 4, 0.98); }
    // premier plan
    const bonbons = (x: number, y: number, s: number) => avant.en(x, y, s, () => {
      avant.peins(rond(6, 2, 100, 11), "bois", { opacite: 0.35 }); avant.peins(rect(-92, -196, 184, 196, 8), "citron"); avant.peins(rect(74, -192, 18, 190, 4), "ambre", { opacite: 0.8 });
      for (let e = 0; e < 3; e++) { avant.peins(rect(-80, -184 + e * 60, 152, 48, 4), "bois", { bord: 2 }); for (let i = 0; i < 5; i++) boite(avant, -64 + i * 30, -140 + e * 60, 0.62, (["rose", "menthe", "corail", "azur", "blanc"] as const)[(i + e * 2) % 5]!, "lampe"); avant.peins(rect(-86, -142 + e * 60, 164, 12, 3), "blanc", { bord: 2 }); }
    });
    if (L) {
      bonbons(452, 936, 1.0); presentoir(avant, 1206, 976, 0.92, 500); rayon(avant, 1656, 1010, 1.0, 372, 5, 3);
      parapluies(avant, 690, 985, 0.9); paniers(avant, 216, 1120, 0.92);
    } else {
      presentoir(avant, 868, 1210, 1.06, 400); bonbons(200, 1172, 0.95);
      parapluies(avant, 520, 1270, 0.9); rayon(avant, 236, 1800, 1.0, 470, 4, 3); paniers(avant, 830, 1620, 1.1);
    }
    allege([ciel, lointain, sujet, avant]);
  },
};
