/** Salle de cours, en milieu de journée : grand tableau vert, fenêtres à gauche, rangées de tables. Aucune écriture. */
import { amas, courbe, poly, rect, rond, trait, union, type Forme, type Pt } from "../lib/formes.ts";
import { bande, feuillage, nuage } from "../lib/objets.ts";
import type { Couleur } from "../lib/palette.ts";
import { hasard, type Plan } from "../lib/plan.ts";
import type { Scene } from "../lib/scene.ts";

/** Forme percée : les contours des trous tournent à l'envers. */
const perce = (f: Forme, ...trous: Forme[]): Forme => [...f, ...trous.map((t) => [...t[0]!].reverse())];

function horloge(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(6, 8, 68, 68), "sableOmbre", { opacite: 0.8 });
    p.peins(rond(0, 0, 66), "bois"); p.peins(rond(0, 0, 54), "blanc");
    for (let i = 0; i < 12; i++) { const t = (i * Math.PI) / 6; p.peins(rond(Math.cos(t) * 43, Math.sin(t) * 43, i % 3 ? 3 : 5), "ardoise", { bord: 1.3 }); }
    p.peins(trait([[0, 0], [-21, -16]], 8, 6), "ardoiseSombre", { bord: 1.6 }); p.peins(trait([[0, 0], [12, -36]], 6, 4), "ardoiseSombre", { bord: 1.6 });
    p.peins(rond(0, 0, 6), "vermillon", { bord: 1.6 });
  });
}

/** Tableau vert, cadre de bois, rigole, craies et effaceur. Origine : coin haut gauche. */
function tableau(p: Plan, x: number, y: number, l: number, h: number) {
  p.en(x, y, 1, () => {
    p.peins(rect(-6, 0, l + 24, h + 26, 8), "sableOmbre", { opacite: 0.8 });
    p.peins(rect(-16, -16, l + 32, h + 32, 7), "bois"); p.peins(rect(-16, -16, l + 32, 9, 4), "boisClair", { bord: 2 });
    const f = rect(0, 0, l, h, 4);
    p.peins(f, "feuilleSombre");
    // traces d'effaceur, sans aucun signe
    for (const [a, b, c, e] of [[0.08, 0.3, 0.42, 44], [0.5, 0.62, 0.86, 54], [0.16, 0.78, 0.4, 36], [0.62, 0.22, 0.9, 34]] as [number, number, number, number][])
      p.peins(trait([[l * a, h * b], [l * (a + c) / 2, h * (b - 0.07)], [l * c, h * b]], e, e * 0.7), "collineProche", { dans: f, opacite: 0.22, bord: 8 });
    p.peins(rect(l / 2 - 3, 0, 6, h, 1), "bois", { opacite: 0.7, bord: 2 });
    p.peins(rect(-20, h + 8, l + 40, 18, 5), "boisClair"); p.peins(rect(-20, h + 19, l + 40, 9, 3), "boisSombre", { opacite: 0.8 });
    for (const [a, c] of [[0.1, "blanc"], [0.17, "corail"], [0.24, "citron"]] as [number, Couleur][]) p.peins(rect(l * a, h + 1, 27, 9, 4), c, { bord: 1.6 });
    p.peins(rect(l * 0.76, h - 11, 66, 20, 5), "rideau", { bord: 2 }); p.peins(rect(l * 0.76, h + 1, 66, 9, 3), "creme", { bord: 1.6 });
  });
}

/** Carte du monde très simplifiée, centrée sur le Pacifique comme au Japon. Origine : coin haut gauche, 300 sur 190. */
function carte(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rect(-4, 4, 316, 200, 6), "sableOmbre", { opacite: 0.85 });
    p.peins(rect(-8, -8, 316, 206, 6), "blanc");
    const mer = rect(0, 0, 300, 190, 4);
    p.peins(mer, "azur"); p.peins(rond(170, 40, 120, 50), "ciel", { dans: mer, opacite: 0.45, bord: 8 });
    const o = { dans: mer, bord: 1.8 };
    p.peins(courbe([[8, 48], [22, 26], [60, 18], [110, 14], [146, 24], [140, 42], [122, 52], [118, 72], [98, 92], [84, 82], [72, 102], [60, 82], [40, 72], [18, 70]]), "feuilleClaire", o);
    p.peins(courbe([[10, 82], [36, 78], [52, 94], [50, 116], [38, 150], [26, 148], [20, 116], [6, 102]]), "paille", o);
    p.peins(courbe([[112, 132], [134, 122], [156, 134], [152, 154], [128, 158], [112, 150]]), "tuileRouge", o);
    p.peins(union(rond(100, 108, 9, 6), rond(120, 112, 10, 5)), "feuille", o);
    p.peins(courbe([[178, 28], [206, 16], [246, 18], [262, 38], [240, 58], [228, 76], [216, 78], [202, 58], [184, 44]]), "feuille", o);
    p.peins(courbe([[226, 92], [250, 92], [266, 110], [250, 142], [238, 166], [228, 142], [220, 112]]), "tilleul", o);
    p.peins(rond(276, 18, 15, 9), "blanc", o); p.peins(rect(0, 178, 300, 14, 3), "blanc", o);
    p.peins(trait([[133, 74], [142, 66], [144, 56]], 8, 6), "vermillon", o);
    for (const a of [60, 240]) p.peins(rond(a, -2, 6), "vermillon", { bord: 1.6 });
  });
}

/** Étagère de livres. Origine : bas gauche. */
function etagere(p: Plan, x: number, y: number, l: number, h: number, rangs: number, graine: number) {
  p.en(x, y, 1, () => {
    p.peins(rond(l / 2, 2, l * 0.58, 12), "boisClair", { opacite: 0.8 });
    p.peins(rect(0, -h, l, h, 5), "bois"); p.peins(rect(12, -h + 12, l - 24, h - 28, 3), "boisSombre");
    const r = hasard(graine), pas = (h - 26) / rangs, tons: Couleur[] = ["corail", "tuile", "ambre", "feuille", "creme", "rideau", "menthe", "vermillonSombre", "paille", "lueur"];
    for (let i = 0; i < rangs; i++) {
      const b = -h + 12 + pas * (i + 1) - 10;
      let a = 18;
      while (a < l - 38) {
        const e = 13 + r() * 13, H = pas * (0.6 + r() * 0.2), c = tons[Math.floor(r() * tons.length)]!;
        if (r() > 0.88) { a += 16; continue; }
        p.peins(rect(a, b - H, e, H, 3), c, { bord: 1.8 }); p.peins(rect(a + 2, b - H * 0.8, e - 4, 6, 1), c === "creme" ? "corail" : "creme", { bord: 1.3, opacite: 0.85 });
        a += e + 2;
      }
      p.peins(rect(6, b, l - 12, 11, 3), "boisClair", { bord: 2 });
    }
    p.peins(rect(-8, -h - 8, l + 16, 18, 5), "boisClair");
  });
}

/** Plante verte en pot. */
function plante(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    for (const [a, b, c] of [[-46, -120, -0.45], [48, -116, 0.5], [-16, -152, -0.1], [20, -146, 0.2]] as [number, number, number][]) {
      p.peins(rond(a, b, 21, 60, c), a < 0 ? "feuilleSombre" : "feuille"); p.peins(rond(a - 5, b - 8, 7, 40, c), "feuilleClaire", { opacite: 0.7, bord: 2 });
    }
    const f = poly([[-48, -78], [48, -78], [36, 0], [-36, 0]], 8);
    p.peins(f, "blanc"); p.peins(poly([[16, -80], [52, -80], [40, 4], [12, 4]], 3), "nuageOmbre", { dans: f }); p.peins(rect(-54, -88, 108, 18, 6), "blanc");
  });
}

/** Bureau du professeur, vu de face, avec livres et tasse. */
function bureau(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(10, 2, 225, 16), "boisClair", { opacite: 0.75 });
    p.peins(rect(-190, -138, 380, 140, 5), "bois");
    for (const a of [-178, 66]) for (let i = 0; i < 2; i++) { p.peins(rect(a, -122 + i * 58, 112, 50, 4), "boisClair", { opacite: 0.55 }); p.peins(rect(a + 42, -102 + i * 58, 28, 8, 3), "boisSombre", { bord: 1.8 }); }
    p.peins(rect(-52, -124, 104, 122, 4), "boisSombre", { opacite: 0.7 });
    p.peins(poly([[-212, -138], [212, -138], [186, -176], [-186, -176]], 6), "boisClair"); p.peins(rect(-214, -144, 428, 18, 5), "boisSombre", { opacite: 0.9 });
    p.peins(rect(-150, -174, 104, 17, 3), "rideau", { bord: 2 }); p.peins(rect(-142, -191, 92, 17, 3), "ambre", { bord: 2 }); p.peins(rect(-146, -208, 86, 17, 3), "corail", { bord: 2 });
    p.peins(rect(70, -196, 34, 38, 7), "menthe", { bord: 2 }); p.peins(trait([[103, -188], [116, -180], [103, -168]], 6), "menthe", { bord: 1.6 });
  });
}

/** Table d'étudiant et sa chaise, vues de dos. Origine : au sol, devant la table. */
function table(p: Plan, x: number, y: number, s: number, dessus?: (q: Plan) => void) {
  p.en(x, y, s, () => {
    p.peins(rond(6, 0, 168, 17), "boisClair", { opacite: 0.75 });
    for (const a of [-1, 1]) { p.peins(rect(a * 104 - 5, -140, 10, 122, 3), "pierre", { bord: 2 }); p.peins(rect(a * 126 - 7, -146, 14, 148, 4), "pierreSombre", { bord: 2 }); }
    p.peins(rect(-116, -148, 232, 40, 4), "boisSombre");
    p.peins(poly([[-148, -152], [148, -152], [124, -204], [-124, -204]], 7), "boisClair");
    p.peins(poly([[-118, -164], [-40, -164], [-30, -194], [-100, -194]], 4), "paille", { opacite: 0.6 });
    p.peins(rect(-150, -158, 300, 18, 6), "bois");
    dessus?.(p);
  });
}
function chaise(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(4, 2, 92, 12), "boisClair", { opacite: 0.75 });
    for (const a of [-1, 1]) { p.peins(rect(a * 44 - 4, -100, 9, 84, 3), "pierre", { bord: 2 }); p.peins(poly([[a * 58 - 6, -246], [a * 58 + 6, -246], [a * 66 + 6, 2], [a * 66 - 6, 2]], 4), "pierreSombre", { bord: 2 }); }
    p.peins(poly([[-70, -92], [70, -92], [60, -126], [-60, -126]], 8), "boisClair"); p.peins(rect(-72, -98, 144, 15, 5), "bois");
    const d = courbe([[-76, -178], [-78, -238], [-40, -252], [40, -252], [78, -238], [76, -178], [40, -170], [-40, -170]]);
    p.peins(d, "bois"); p.peins(courbe([[-78, -190], [-80, -244], [-40, -262], [40, -262], [80, -244], [78, -196], [40, -188], [-40, -188]]), "boisClair", { dans: d });
    p.peins(trait([[-52, -232], [0, -238], [46, -234]], 7, 4), "paille", { dans: d, opacite: 0.9, bord: 2 });
  });
}

/** Sac à dos posé par terre. */
function sac(p: Plan, x: number, y: number, s: number, c: Couleur, ombre: Couleur) {
  p.en(x, y, s, () => {
    p.peins(rond(8, 0, 88, 13), "boisClair", { opacite: 0.75 });
    p.peins(trait([[-22, -164], [0, -192], [22, -164]], 11), ombre, { bord: 2 });
    const f = courbe([[-68, -4], [-72, -90], [-48, -152], [0, -168], [48, -152], [72, -90], [68, -4], [0, 4]]);
    p.peins(f, c); p.peins(rect(34, -180, 50, 190, 4), ombre, { dans: f, opacite: 0.75 });
    p.peins(rect(-46, -72, 92, 60, 14), ombre); p.peins(rect(-38, -62, 70, 6, 3), "paille", { bord: 1.8 });
    p.peins(trait([[-52, -108], [0, -118], [52, -108]], 7), "creme", { dans: f, bord: 1.8 });
  });
}

const cahier = (q: Plan) => {
  q.peins(poly([[-34, -166], [34, -166], [30, -194], [-24, -194]], 3), "blanc", { bord: 2 }); q.peins(poly([[-2, -166], [3, -166], [5, -194], [1, -194]], 1), "nuageOmbre", { bord: 1.4 });
  q.peins(trait([[56, -168], [70, -192]], 7), "vermillon", { bord: 1.6 });
};
const livres = (q: Plan) => {
  q.peins(rect(20, -184, 78, 16, 3), "feuille", { bord: 2 }); q.peins(rect(26, -199, 68, 15, 3), "ambre", { bord: 2 });
  q.peins(rect(-92, -200, 58, 30, 9), "azur", { bord: 2 }); q.peins(rect(-92, -188, 58, 5, 2), "rideau", { bord: 1.6 });
};

export const scene: Scene = {
  dessine({ ciel, lointain, sujet, avant }, format) {
    const L = format === "paysage", { w, h } = ciel;
    // coin gauche de la pièce, plafond, sol, point de fuite
    const cx = L ? 440 : 290, haut = L ? 70 : 120, sol = L ? 745 : 960, vx = L ? 1000 : 640, vy = L ? 420 : 600;
    const K = vx / (vx - cx);
    /** Point du mur de gauche : t = 0 au coin, 1 au bord de l'image ; y donné au coin. */
    const g = (t: number, y: number): Pt => { const k = 1 + t * (K - 1); return [vx + (cx - vx) * k, vy + (y - vy) * k]; };
    const pan = (t1: number, t2: number, y1: number, y2: number, r = 4) => poly([g(t1, y1), g(t2, y1), g(t2, y2), g(t1, y2)], r);

    // dehors
    ciel.peins(rect(-20, -20, cx + 60, sol + 60, 0), "ciel");
    ciel.peins(courbe([[-80, 330], [cx * 0.5, 300], [cx + 60, 350], [cx + 60, sol], [-80, sol]]), "cielClair", { opacite: 0.75, bord: 14 });
    if (L) { nuage(ciel, 120, 250, 0.7); nuage(ciel, 335, 330, 0.42, true); } else { nuage(ciel, 60, 390, 0.62); nuage(ciel, 215, 470, 0.38, true); }
    const fy = L ? 560 : 730, fs = L ? 1 : 0.8;
    feuillage(lointain, [[20 * fs, fy + 40, 110 * fs], [130 * fs, fy - 20, 105 * fs], [240 * fs, fy + 40, 90 * fs], [330 * fs, fy + 10, 84 * fs], [410 * fs, fy + 50, 70 * fs]], ["feuilleSombre", "feuille", "feuilleClaire"]);
    lointain.peins(rect(-20, fy + 30, cx + 60, 230, 0), "feuille");

    // murs
    const v1 = L ? 185 : 300, v2 = L ? 545 : 745;
    const vitres: [number, number][] = [[0.1, 0.46], [0.56, 1.1]];
    const mur = poly([g(-0.02, haut), g(1.1, haut), g(1.1, sol), g(-0.02, sol)], 1);
    sujet.peins(perce(mur, ...vitres.map(([a, b]) => pan(a, b, v1, v2))), "mur");
    sujet.peins(rect(cx, haut - 10, w - cx + 30, sol - haut + 20, 0), "creme");
    sujet.peins(rect(cx, haut - 10, w - cx + 30, 40, 0), "mur", { opacite: 0.6, bord: 6 });
    // soubassement de bois
    const plinthe = sol - (L ? 105 : 120);
    sujet.peins(rect(cx, plinthe, w - cx + 30, sol - plinthe + 4, 0), "boisClair", { opacite: 0.75 }); sujet.peins(rect(cx, plinthe - 6, w - cx + 30, 13, 3), "bois");
    sujet.peins(pan(0, 1.1, plinthe, sol, 1), "boisClair", { opacite: 0.9 }); sujet.peins(pan(0, 1.1, plinthe - 6, plinthe + 7, 1), "bois");
    // plafond et lampes
    sujet.peins(poly([[cx, haut], [w + 40, haut], [w + 40, -60], g(1.4, haut)], 1), "blanc");
    sujet.peins(pan(-0.01, 1.1, haut - 8, haut + 13, 1), "boisClair"); sujet.peins(rect(cx - 4, haut - 2, w, 15, 1), "boisClair");
    for (const a of (L ? [760, 1260] : [470, 830])) {
      const q = (x: number, y: number): Pt => [vx + (x - vx) * ((vy - y) / (vy - haut)), y];
      sujet.peins(poly([q(a - 90, haut * 0.68), q(a + 90, haut * 0.68), q(a + 90, haut * 0.16), q(a - 90, haut * 0.16)], 5), "lampeVive");
      sujet.halo(a, haut * 0.6, L ? 210 : 190, "lampe", 0.3);
    }
    // sol : parquet en fuite
    sujet.peins(poly([[cx, sol], [w + 40, sol], [w + 40, h + 40], [-40, h + 40], g(1.2, sol)], 1), "mur");
    sujet.peins(bande(w, L ? 1010 : 1420, h + 40), "boisClair", { opacite: 0.18, bord: 16 });
    const plancher = poly([[cx, sol], [w + 40, sol], [w + 40, h + 40], [-40, h + 40], g(1.2, sol)], 1);
    for (let i = -9; i < 18; i++) { const a = vx + i * (L ? 118 : 92), k = (h + 40 - vy) / (sol - vy); sujet.peins(trait([[a, sol], [vx + (a - vx) * k, h + 40]], 3, 7), "boisClair", { dans: plancher, opacite: 0.6, bord: 2 }); }
    sujet.peins(union(rect(cx, sol - 5, w, 13, 2), pan(0, 1.1, sol - 5, sol + 6, 1)), "bois");
    // taches de soleil venues des fenêtres
    for (const [a, b] of (L ? [[300, 800], [130, 960]] : [[200, 1050], [70, 1290]]) as Pt[]) {
      const u = L ? 1 : 0.95;
      sujet.peins(poly([[a, b], [a + 210 * u, b], [a + 300 * u, b + 110 * u], [a + 40 * u, b + 110 * u]], 6), "lampeVive", { dans: plancher, opacite: 0.75, bord: 5 });
    }

    // fenêtres : cadres et rideaux
    for (const [a, b] of vitres) {
      const e = 0.022, m = (a + b) / 2;
      sujet.peins(perce(pan(a - e, b + e, v1 - 12, v2 + 12), pan(a + e, b - e, v1 + 10, v2 - 10)), "bois");
      sujet.peins(pan(m - 0.014, m + 0.014, v1, v2, 1), "bois"); sujet.peins(pan(a, b, v1 + 104, v1 + 114, 1), "bois");
      sujet.peins(pan(a - 0.05, b + 0.05, v2 + 10, v2 + 26, 3), "blanc");
    }
    for (const [a, b] of [[0.025, 0.13], [0.45, 0.59]] as Pt[]) {
      const f = poly([g(a, v1 - 26), g(b, v1 - 26), g(b - 0.012, (v1 + v2) / 2), g(b, v2 + 34), g(a, v2 + 34), g(a + 0.012, (v1 + v2) / 2)], 8);
      sujet.peins(f, "menthe");
      for (const t of [0.3, 0.62]) sujet.peins(pan(a + (b - a) * t, a + (b - a) * (t + 0.12), v1 - 20, v2 + 34, 2), "collineProche", { dans: f, opacite: 0.7 });
    }
    sujet.peins(pan(-0.0, 1.1, v1 - 36, v1 - 24, 2), "boisSombre");

    // mur du fond
    if (L) {
      tableau(sujet, 530, 200, 700, 320); horloge(sujet, 880, 122, 0.78);
      carte(sujet, 1284, 176, 0.86); etagere(sujet, 1572, 750, 210, 540, 5, 4);
      bureau(sujet, 1010, 800, 0.95); plante(sujet, 1500, 775, 0.92); plante(sujet, 494, 776, 0.8);
      // fiches de couleur sous la carte
      for (const [i, c] of (["corail", "citron", "azur", "menthe"] as const).entries()) { sujet.peins(rect(1290 + i * 66, 400 + (i % 2) * 8, 52, 66, 3), c, { bord: 2 }); sujet.peins(rond(1316 + i * 66, 406 + (i % 2) * 8, 5), "vermillon", { bord: 1.4 }); }
    } else {
      tableau(sujet, 345, 370, 470, 310); horloge(sujet, 580, 262, 0.92);
      carte(sujet, 858, 346, 0.68); etagere(sujet, 862, 968, 210, 440, 4, 4);
      bureau(sujet, 590, 1010, 0.86); plante(sujet, 336, 992, 0.8);
    }

    // rangées de tables ; les chaises de devant passent au premier plan
    if (L) {
      table(sujet, 640, 985, 0.88, cahier); table(sujet, 1070, 985, 0.88, livres); table(sujet, 1500, 985, 0.88, cahier);
      for (const x of [640, 1070, 1500]) chaise(sujet, x, 1035, 0.85);
      table(avant, 330, 1225, 1.2, livres); table(avant, 960, 1225, 1.2, cahier); table(avant, 1590, 1225, 1.2, livres);
      sac(avant, 1276, 1180, 1.05, "vermillon", "vermillonSombre");
    } else {
      table(sujet, 385, 1235, 0.92, cahier); table(sujet, 820, 1235, 0.92, livres);
      chaise(sujet, 385, 1300, 0.9); chaise(sujet, 820, 1300, 0.9);
      table(avant, 250, 1625, 1.28, livres); table(avant, 850, 1625, 1.28, cahier);
      chaise(avant, 250, 1730, 1.25); chaise(avant, 850, 1730, 1.25);
      sac(avant, 548, 1655, 1.0, "vermillon", "vermillonSombre");
    }
  },
};
