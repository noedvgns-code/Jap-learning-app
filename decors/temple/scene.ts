/** Temple de montagne, un matin clair d'automne. Pagode, grand toit, brûleur d'encens, cloche sous son abri, érables, bassin aux carpes. Aucune écriture. */
import { amas, courbe, lisse, poly, rect, rond, trait, union, type Forme, type Pt } from "../lib/formes.ts";
import { bande, buisson, feuillage, lanterne, nuage } from "../lib/objets.ts";
import type { Couleur } from "../lib/palette.ts";
import type { Plan } from "../lib/plan.ts";
import { allege, type Scene } from "../lib/scene.ts";
import { anneau, fumee } from "../yatai/scene.ts";

type Tons = [Couleur, Couleur, Couleur];
const VERTS: Tons = ["feuilleSombre", "feuille", "feuilleClaire"], ROUGE: Tons = ["vermillonSombre", "vermillon", "vermillonClair"], OR: Tons = ["ambre", "taxi", "lampe"], ORANGE: Tons = ["vermillon", "vermillonClair", "ambre"];

/** Toit courbe aux coins relevés, avec ses rangs de tuiles. Origine : milieu du bord bas. `d` : demi-largeur, `f` : demi-faîte, `h` : hauteur. */
function toit(p: Plan, y: number, d: number, f: number, h: number, rangs: number, creux = 0.42) {
  const g = (t: number): Pt => [-d + (d - f) * Math.pow(t, 0.72), y - 16 - (h - 16) * Math.pow(t, 1 + creux * 1.6)];
  const cote = [0, 0.14, 0.3, 0.5, 0.7, 0.87, 1].map(g), bas: Pt[] = [[d, y - 16], [d * 0.72, y - 3], [d * 0.36, y + 3], [0, y + 4], [-d * 0.36, y + 3], [-d * 0.72, y - 3], [-d, y - 16]];
  const forme = poly([...lisse(cote), ...lisse(cote.map(([a, b]): Pt => [-a, b]).reverse()), ...lisse(bas).slice(1, -1)], 2);
  p.peins(forme, "ardoise");
  p.peins(poly([[-d - 6, y + 10], [-d * 0.3, y + 10], [-f * 0.3, y - h - 6], [-f - 6, y - h - 6]], 3), "ardoiseClaire", { dans: forme, opacite: 0.6 });
  for (let i = -rangs; i <= rangs; i++) { const t = i / (rangs + 0.4); p.peins(trait([[t * f, y - h], [t * (f + (d - f) * 0.36), y - h * 0.5], [t * d * 0.97, y + 6 - Math.abs(t) ** 3 * 18]], 2.6, 4), "ardoiseSombre", { dans: forme, opacite: 0.55, bord: 1.6 }); }
  p.peins(trait([[-d, y - 17], [-d * 0.72, y - 4], [-d * 0.36, y + 2], [0, y + 3], [d * 0.36, y + 2], [d * 0.72, y - 4], [d, y - 17]], 8), "ardoiseSombre", { bord: 2 });
}

/** Pagode à trois étages. Origine : milieu du bas. 400 de large, 640 de haut. */
function pagode(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rect(-128, -26, 256, 30, 4), "pierreClaire"); p.peins(rect(-128, -9, 256, 13, 3), "pierre", { bord: 2 });
    const etage = (b: number, d: number, h: number, grand: boolean) => {
      p.peins(rect(-d, b - h, 2 * d, h, 2), "creme"); p.peins(rect(d * 0.5, b - h, d * 0.5, h, 1), "mur", { bord: 2 }); p.peins(rect(-d, b - h, 2 * d, h * 0.2, 1), "boisClair", { opacite: 0.55, bord: 4 });
      const l = d * 0.27; p.peins(rect(-l, b - h, 2 * l, h, 1), "vermillonSombre", { bord: 2 });
      if (grand) { p.peins(union(rect(-l + 6, b - h + 14, l - 9, h - 18, 2), rect(3, b - h + 14, l - 9, h - 18, 2)), "boisSombre", { bord: 1.7 }); p.peins(union(rond(-6, b - h * 0.42, 3), rond(6, b - h * 0.42, 3)), "lampe", { bord: 1.3 }); }
      for (const m of [-1, 1]) { const c = m * d * 0.63; p.peins(rect(c - d * 0.17, b - h * 0.76, d * 0.34, h * 0.46, 2), "feuilleSombre", { bord: 1.7 }); for (let i = -1; i <= 1; i++) p.peins(rect(c + i * d * 0.09 - 1.5, b - h * 0.76, 3, h * 0.46, 1), "creme", { bord: 1.2 }); }
      for (const a of [-1, -0.34, 0.34, 1]) p.peins(rect(a * d - 5.5, b - h - 4, 11, h + 4, 2), "vermillon", { bord: 2 });
      p.peins(rect(-d - 6, b - h - 2, 2 * d + 12, 12, 2), "vermillon", { bord: 2 }); p.peins(rect(-d - 6, b - 10, 2 * d + 12, 10, 2), "vermillonSombre", { bord: 2 });
      // consoles sous l'avancée du toit
      p.peins(poly([[-d - 34, b - h - 12], [d + 34, b - h - 12], [d + 8, b - h + 4], [-d - 8, b - h + 4]], 2), "vermillonSombre", { bord: 2 }); for (let a = -d - 18; a <= d + 20; a += 18) p.peins(rect(a - 3.5, b - h - 13, 7, 9, 1), "lampe", { bord: 1.4 });
    };
    etage(-26, 92, 112, true); toit(p, -146, 206, 88, 62, 9);
    p.peins(rect(-96, -218, 192, 14, 2), "vermillon", { bord: 2 }); for (let a = -92; a < 96; a += 23) p.peins(rect(a, -214, 5, 14, 1), "vermillonSombre", { bord: 1.4 });
    etage(-204, 76, 62, false); toit(p, -272, 184, 74, 60, 8);
    p.peins(rect(-82, -340, 164, 13, 2), "vermillon", { bord: 2 }); for (let a = -78; a < 82; a += 22) p.peins(rect(a, -336, 5, 13, 1), "vermillonSombre", { bord: 1.4 });
    etage(-328, 63, 58, false); toit(p, -392, 168, 15, 92, 7);
    // flèche dorée
    p.peins(rect(-19, -496, 38, 16, 3), "ambre", { bord: 2 }); p.peins(rond(0, -498, 15, 11), "taxi", { bord: 2 }); p.peins(rect(-3.5, -632, 7, 136, 2), "ambre", { bord: 1.7 });
    for (let i = 0; i < 7; i++) p.peins(rond(0, -520 - i * 12, 18 - i * 1.5, 4), i % 2 ? "taxi" : "ambre", { bord: 1.7 });
    p.peins(courbe([[0, -644], [11, -618], [5, -604], [-5, -604], [-11, -618]]), "lampe", { bord: 1.8 }); p.peins(rond(0, -646, 6), "ambre", { bord: 1.6 });
    for (const m of [-1, 1]) { p.peins(union(rect(m * 200 - 2, -160, 4, 12, 1), rond(m * 200, -143, 6, 7)), "ambre", { bord: 1.5 }); p.peins(rond(m * 178, -272, 5, 6), "ambre", { bord: 1.5 }); }
  });
}

/** Le grand bâtiment, son toit large et son rideau aux cinq couleurs. Origine : milieu du bas des marches. */
function grandToit(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rect(-300, -84, 600, 66, 5), "pierreClaire"); p.peins(rect(-300, -52, 600, 34, 3), "pierre", { opacite: 0.85 }); for (let a = -260; a < 300; a += 74) p.peins(rect(a, -80, 4, 60, 1), "pierreSombre", { opacite: 0.4, bord: 1.8 });
    p.peins(rect(-258, -250, 516, 170, 3), "bois"); p.peins(rect(-258, -250, 516, 46, 2), "boisSombre", { opacite: 0.8, bord: 5 });
    for (const m of [-1, 1]) for (const a of [118, 200]) { const X = m * a - 33; p.peins(rect(X, -196, 66, 84, 3), "creme", { bord: 2 }); p.peins(rect(X, -196, 66, 26, 2), "sableOmbre", { bord: 4, opacite: 0.8 }); for (let i = 1; i < 5; i++) p.peins(rect(X + i * 13.2 - 1.5, -196, 3, 84, 1), "boisSombre", { bord: 1.3 }); p.peins(rect(X, -146, 66, 3, 1), "boisSombre", { bord: 1.3 }); }
    p.peins(rect(-76, -210, 152, 128, 3), "boisSombre"); p.halo(0, -130, 100, "lampe", 0.7); p.peins(rect(-30, -150, 60, 64, 4), "ambre", { bord: 4, opacite: 0.85 }); for (const a of [-44, 44]) { p.peins(rect(a - 5, -112, 10, 28, 2), "creme", { bord: 1.8 }); p.peins(rond(a, -121, 6, 9), "lampeVive", { bord: 1.7 }); } p.peins(rond(0, -122, 20, 24), "lampe", { bord: 5 });
    p.peins(rect(-300, -96, 600, 15, 3), "boisClair"); for (const m of [-1, 1]) { p.peins(union(rect(m > 0 ? 88 : -296, -128, 208, 8, 2), rect(m > 0 ? 88 : -296, -112, 208, 5, 1)), "boisSombre", { bord: 1.8 }); for (let i = 0; i < 6; i++) p.peins(rect(m * (92 + i * 40) - 3, -130, 6, 38, 1), "boisSombre", { bord: 1.7 }); }
    for (const a of [-258, -84, 72, 246]) p.peins(rect(a, -252, 13, 170, 2), "boisSombre", { bord: 2 });
    // rideau aux cinq couleurs
    const cinq = ["feuille", "citron", "vermillon", "blanc", "lueur"] as const, tenture = poly([[-262, -246], [262, -246], [262, -214], [200, -204], [130, -214], [70, -204], [0, -214], [-70, -204], [-130, -214], [-200, -204], [-262, -214]], 6);
    for (let i = 0; i < 20; i++) p.peins(rect(-264 + i * 26.4, -250, 27, 60, 0), cinq[i % 5]!, { dans: tenture, bord: 1.8 });
    p.peins(poly([[-310, -266], [310, -266], [268, -242], [-268, -242]], 3), "boisSombre"); for (let a = -288; a <= 290; a += 24) p.peins(rect(a - 4, -264, 8, 9, 1), "creme", { bord: 1.5 });
    toit(p, -262, 398, 168, 172, 15, 0.5);
    p.peins(rect(-184, -452, 368, 24, 8), "ardoiseSombre"); p.peins(rect(-178, -450, 356, 7, 3), "ardoiseClaire", { bord: 2 });
    for (const m of [-1, 1]) p.peins(courbe([[m * 166, -432], [m * 172, -478], [m * 208, -492], [m * 194, -470], [m * 200, -432]]), "ardoiseSombre"); for (const a of [-90, 0, 90]) p.peins(rond(a, -440, 7), "lampe", { bord: 1.6 });
    // auvent d'entrée, en accolade
    for (const a of [-112, 98]) { p.peins(rect(a, -222, 15, 196, 3), "bois"); p.peins(rect(a + 9, -222, 6, 196, 2), "boisSombre", { bord: 1.8 }); p.peins(rect(a - 5, -34, 25, 14, 3), "pierreSombre", { bord: 2 }); }
    p.peins(rect(-120, -232, 240, 18, 3), "boisSombre");
    const acc: Pt[] = [[-162, -222], [-118, -238], [-70, -262], [-30, -290], [0, -298], [30, -290], [70, -262], [118, -238], [162, -222]], f: Forme = poly([...lisse(acc), ...lisse(acc.map(([a, b]): Pt => [a * 0.93, b + 26 + (1 - Math.abs(a) / 162) * 10]).reverse())], 3);
    p.peins(poly([...lisse(acc), [150, -216], [-150, -216]], 2), "boisSombre"); p.peins(f, "ardoiseClaire"); p.peins(trait(acc.map(([a, b]): Pt => [a, b + 2]), 9), "ardoiseSombre", { bord: 2 }); p.peins(rond(0, -244, 11), "lampe", { bord: 2 });
    // marches
    for (let i = 5; i >= 0; i--) { const b = -88 + i * 15, d = 92 + i * 7; p.peins(rect(-d, b, 2 * d, 19, 3), "pierre", { bord: 2 }); p.peins(rect(-d, b, 2 * d, 9, 3), "sableClair", { bord: 2 }); }
  });
}

/** Abri de la cloche. Origine : milieu du bas. */
function clocher(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(6, 2, 178, 16), "feuilleSombre", { opacite: 0.55 });
    p.peins(poly([[-158, 0], [158, 0], [142, -42], [-142, -42]], 5), "pierre"); p.peins(poly([[-146, -30], [146, -30], [140, -46], [-140, -46]], 4), "pierreClaire"); for (const [a, b] of [[-90, -14], [-20, -12], [56, -14], [112, -13]] as Pt[]) p.peins(rect(a, b - 8, 40, 5, 2), "pierreSombre", { opacite: 0.5, bord: 1.8 });
    for (const m of [-1, 1]) p.peins(trait([[m * 78, -270], [m * 92, -42]], 13), "boisSombre");
    p.peins(rect(-120, -262, 240, 16, 3), "boisSombre");
    // la cloche de bronze et sa poutre
    p.peins(rect(-4, -262, 8, 34, 1), "ardoiseSombre", { bord: 1.8 }); p.peins(anneau(0, -226, 14, 6), "ardoiseSombre", { bord: 1.8 });
    const c = courbe([[-40, -208], [-24, -220], [24, -220], [40, -208], [48, -150], [54, -92], [58, -78], [0, -74], [-58, -78], [-54, -92], [-48, -150]]);
    p.peins(c, "feuilleSombre"); p.peins(poly([[-60, -230], [-14, -230], [-20, -70], [-66, -70]], 6), "collineProche", { dans: c, opacite: 0.75 }); for (const b of [-184, -146, -104]) p.peins(rect(-70, b, 140, 6, 1), "ardoiseClaire", { dans: c, bord: 1.7, opacite: 0.8 });
    for (let i = 0; i < 4; i++) for (const b of [-200, -192]) p.peins(rond(-21 + i * 14, b + 3, 3), "tilleul", { bord: 1.3, opacite: 0.9 }); p.peins(rond(0, -124, 12), "ambre", { bord: 2 });
    p.peins(union(rect(66, -262, 3, 128, 1), rect(142, -250, 3, 116, 1)), "paille", { bord: 1.4 }); p.peins(rect(58, -138, 104, 19, 8), "boisClair"); p.peins(rect(58, -127, 104, 8, 4), "bois", { bord: 2 });
    for (const m of [-1, 1]) { p.peins(trait([[m * 104, -270], [m * 126, -40]], 17), "bois"); p.peins(rect(m * 126 - 15, -52, 30, 14, 3), "pierreSombre", { bord: 2 }); }
    p.peins(poly([[-158, -286], [158, -286], [128, -262], [-128, -262]], 3), "boisSombre");
    toit(p, -280, 212, 66, 108, 8, 0.5); p.peins(rect(-78, -402, 156, 19, 7), "ardoiseSombre"); p.peins(union(rond(-76, -396, 13), rond(76, -396, 13)), "ardoiseSombre");
  });
}

/** Grand brûleur de bronze sur trois pieds, bâtons d'encens allumés. Origine : milieu du bas. */
function encensoir(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(6, 2, 128, 14), "sableOmbre"); p.peins(rect(-104, -24, 208, 27, 4), "pierre"); p.peins(rect(-104, -26, 208, 11, 3), "pierreClaire", { bord: 2 });
    for (const a of [-58, 0, 58]) p.peins(trait([[a, -62], [a * 1.16, -40], [a * 1.06, -24]], 21, 14), "ardoiseSombre");
    for (const m of [-1, 1]) p.peins(union(trait([[m * 84, -122], [m * 116, -132], [m * 114, -166]], 13, 11)), "ardoiseSombre");
    const f = courbe([[-98, -140], [98, -140], [96, -104], [70, -62], [30, -48], [-30, -48], [-70, -62], [-96, -104]]);
    p.peins(f, "ardoise"); p.peins(rond(-46, -104, 30, 36, 0.4), "ardoiseClaire", { dans: f, opacite: 0.8, bord: 5 }); for (const a of [-52, 0, 52]) { p.peins(rond(a, -96, 15), "ambre", { bord: 2 }); p.peins(rond(a, -96, 7), "ardoise", { bord: 1.8 }); }
    p.peins(rond(0, -142, 108, 21), "ardoiseSombre"); p.peins(rond(0, -145, 96, 15), "sableClair", { bord: 2 });
    for (const [i, a] of [-62, -44, -24, -6, 14, 32, 54, 68].entries()) { const h = 44 + (i * 13) % 26; p.peins(rect(a - 2.5, -146 - h, 5, h, 1), i % 2 ? "feuilleSombre" : "vermillonSombre", { bord: 1.4 }); p.peins(rond(a, -148 - h, 4.5), "ambre", { bord: 1.3 }); }
  });
}

/** Érable. Origine : pied du tronc. */
function erable(p: Plan, x: number, y: number, s: number, tons: Tons, miroir = false) {
  p.en(x, y, s, () => {
    p.peins(rond(0, 2, 90, 12), "feuilleSombre", { opacite: 0.5 });
    p.peins(union(trait([[-4, 6], [6, -90], [-14, -190], [-8, -300]], 42, 20), trait([[0, -120], [66, -210], [120, -270]], 21, 10), trait([[-8, -160], [-80, -240], [-124, -290]], 18, 9)), "boisSombre"); p.peins(trait([[-10, -8], [-6, -90], [-20, -180]], 9, 5), "bois", { bord: 2 });
    feuillage(p, [[-168, -300, 66], [-104, -368, 82], [-10, -432, 94], [92, -388, 86], [164, -306, 70], [36, -318, 78], [-66, -292, 64]], tons);
    for (const [a, b] of [[-236, -286], [-190, -388], [-60, -522], [70, -500], [186, -398], [236, -290], [-120, -214], [130, -222]] as Pt[]) p.peins(feuilleErable(a, b, 11, a * 0.01), tons[1], { bord: 1.6 });
  }, miroir);
}

const feuilleErable = (x: number, y: number, r: number, d: number): Forme => poly(Array.from({ length: 10 }, (_, i): Pt => { const t = (i * Math.PI) / 5 + d, k = i % 2 ? r * 0.45 : r; return [x + Math.cos(t) * k, y + Math.sin(t) * k * 0.8]; }), 1.5);

/** Pin taillé en nuages. Origine : pied du tronc. */
function pin(p: Plan, x: number, y: number, s: number, miroir = false) {
  p.en(x, y, s, () => {
    p.peins(rond(0, 2, 70, 10), "feuilleSombre", { opacite: 0.5 });
    p.peins(union(trait([[0, 6], [18, -100], [-16, -200], [24, -310]], 34, 14), trait([[4, -140], [70, -180], [116, -186]], 14, 8), trait([[-10, -200], [-76, -236]], 13, 7)), "bois"); p.peins(trait([[8, 4], [26, -100], [-6, -200], [30, -300]], 11, 5), "boisSombre", { bord: 2 });
    for (const r of [[[74, -196, 33], [120, -208, 42], [164, -192, 31]], [[-126, -240, 32], [-80, -258, 42], [-34, -244, 33]], [[-34, -330, 37], [22, -358, 50], [80, -338, 40]]] as [number, number, number][][]) feuillage(p, r, VERTS);
  }, miroir);
}

const rocher = (p: Plan, x: number, y: number, s: number, mousse = false) => p.en(x, y, s, () => {
  const f = courbe([[-58, 4], [-50, -34], [-16, -56], [28, -50], [56, -20], [58, 6], [0, 14]]);
  p.peins(f, "pierre"); p.peins(courbe([[14, -60], [64, -30], [70, 16], [10, 18], [26, -20]]), "pierreSombre", { dans: f, opacite: 0.8 }); p.peins(rond(-20, -34, 22, 12, -0.4), "pierreClaire", { dans: f });
  if (mousse) p.peins(union(rond(-6, -54, 42, 14), rond(26, -42, 24, 12)), "feuille", { dans: f });
});

/** Carpe vue de dessus. Longueur : 130. */
function carpe(p: Plan, x: number, y: number, s: number, d: number, fond: Couleur, tache: Couleur) {
  const R = (l: Pt[]): Pt[] => l.map(([a, b]) => [a * Math.cos(d) - b * Math.sin(d), a * Math.sin(d) + b * Math.cos(d)]);
  p.en(x, y, s, () => {
    p.en(5, 12, 1, () => p.peins(courbe(R([[-62, 0], [-30, -20], [18, -21], [50, 0], [18, 21], [-30, 20]])), "rideau", { opacite: 0.4, bord: 4 }));
    p.peins(union(poly(R([[2, -14], [-14, -38], [20, -20]]), 4), poly(R([[2, 14], [-14, 38], [20, 20]]), 4), poly(R([[46, 0], [82, -22], [74, 0], [84, 20]]), 5)), fond === "blanc" ? "nuageOmbre" : "vermillonClair", { bord: 2 });
    const f = courbe(R([[-62, 0], [-44, -17], [-10, -23], [28, -14], [56, -3], [56, 3], [28, 14], [-10, 23], [-44, 17]]));
    p.peins(f, fond); p.peins(union(courbe(R([[-52, -8], [-34, -20], [-20, -4], [-34, 10], [-48, 6]])), courbe(R([[4, -22], [26, -16], [28, 4], [8, 10], [-4, -6]]))), tache, { dans: f, bord: 2 });
    for (const m of [-1, 1]) p.peins(rond(...R([[-48, m * 10]])[0]!, 3.4), "cheveux", { bord: 1.2 });
  });
}

export const scene: Scene = {
  dessine({ ciel, lointain, sujet, avant }, format) {
    const L = format === "paysage", { w, h } = ciel, hor = L ? 640 : 800;

    // ciel du matin
    ciel.peins(bande(w, -20, hor + 60), "ciel");
    ciel.peins(courbe([[-60, hor * 0.24], [w * 0.3, hor * 0.18], [w * 0.7, hor * 0.28], [w + 60, hor * 0.2], [w + 60, hor + 120], [-60, hor + 120]]), "cielClair", { opacite: 0.8, bord: 16 });
    ciel.peins(courbe([[-60, hor * 0.5], [w * 0.4, hor * 0.44], [w + 60, hor * 0.52], [w + 60, hor + 120], [-60, hor + 120]]), "cielBas", { opacite: 0.95, bord: 16 });
    if (L) { nuage(ciel, 690, 128, 0.7); nuage(ciel, 1470, 104, 0.56, true); } else { nuage(ciel, 300, 196, 0.86); nuage(ciel, 500, 330, 0.44, true); }

    // montagnes dans la brume, puis la pente boisée
    const crete = (l: Pt[], c: Couleur, o = 1) => lointain.peins(courbe([[-90, hor + 90], ...l.map(([a, b]): Pt => [w * a, hor - b * (L ? 1 : 1.12)]), [w + 90, hor + 90]]), c, { opacite: o });
    const brume = (y: number, l: Pt[], o: number) => { for (const [a, b] of l) lointain.peins(union(rond(w * a, y, b, b * 0.11), rond(w * a - b * 0.4, y + b * 0.08, b * 0.7, b * 0.09)), "blanc", { opacite: o, bord: 12 }); };
    crete([[-0.06, 330], [0.08, 420], [0.2, 330], [0.32, 384], [0.46, 262], [0.62, 300], [0.78, 420], [0.92, 356], [1.06, 440]], "colline", 0.62);
    brume(hor - (L ? 262 : 300), [[0.24, 330], [0.8, 360]], 0.62);
    crete([[-0.06, 250], [0.1, 284], [0.26, 196], [0.44, 232], [0.6, 164], [0.78, 262], [0.94, 214], [1.06, 270]], "colline");
    brume(hor - (L ? 158 : 178), [[0.06, 330], [0.5, 380], [0.94, 330]], 0.8);
    crete([[-0.06, 116], [0.12, 160], [0.3, 100], [0.5, 128], [0.7, 96], [0.88, 158], [1.06, 128]], "collineProche");
    const pente = L ? 24 : 16;
    for (let i = 0; i < pente; i++) { const x = (w * (i + 0.5)) / pente, b = hor - 74 - 26 * Math.sin(i * 1.7) - (i % 3) * 12, t = ([VERTS, ORANGE, OR, VERTS, ROUGE] as const)[(i * 3) % 5]!; lointain.peins(amas([[x, b, 40], [x + 26, b + 16, 34], [x - 24, b + 18, 34]]), t[1]); lointain.peins(amas([[x - 10, b - 12, 20], [x + 14, b - 6, 15]]), t[2], { opacite: 0.75 }); }
    brume(hor - 40, [[0.2, 260], [0.72, 300]], 0.55);

    // mousse, puis l'allée de dalles
    sujet.peins(bande(w, hor - 6, h + 20), "feuille");
    sujet.peins(courbe([[-80, hor + 40], [w * 0.4, hor + 16], [w + 80, hor + 50], [w + 80, h + 60], [-80, h + 60]]), "feuilleClaire", { opacite: 0.75, bord: 12 });
    for (const [a, b, r] of (L ? [[0.06, 0.78, 170], [0.62, 0.68, 150], [0.94, 0.9, 200], [0.12, 0.96, 190], [0.6, 0.96, 160]] : [[0.08, 0.6, 130], [0.94, 0.63, 140], [0.9, 0.93, 190], [0.05, 0.86, 150]]) as [number, number, number][]) sujet.peins(rond(w * a, h * b, r, r * 0.22), "tilleul", { opacite: 0.5, bord: 9 });
    const [gx, gy, gs] = L ? [560, 768, 0.98] : [352, 914, 0.72], bx = L ? 560 : 400, d0 = L ? 128 : 92, d1 = L ? 330 : 312;
    const A = (t: number, u: number): Pt => [gx + (bx - gx) * t + u * (d0 + (d1 - d0) * t), gy - 4 + (h + 40 - gy) * t], allee = poly([A(0, -1), A(0, 1), A(1, 1), A(1, -1)], 3);
    sujet.peins(poly([A(0, -1.09), A(0, 1.09), A(1, 1.09), A(1, -1.09)], 3), "feuilleSombre", { opacite: 0.6 }); sujet.peins(allee, "sable");
    const n = L ? 7 : 10, T = (i: number) => (i / n) ** 1.45;
    for (let i = 0; i < n; i++) {
      const [t0, t1] = [T(i), T(i + 1)]; sujet.peins(poly([A(t0, -1), A(t0, 1), A(t0 + 0.006, 1), A(t0 + 0.006, -1)], 1), "sableOmbre", { bord: 2 });
      for (const u of i % 2 ? [-0.56, 0.06, 0.6] : [-0.28, 0.34]) sujet.peins(trait([A(t0, u), A(t1, u)], 3 + t0 * 4, 4 + t1 * 5), "sableOmbre", { bord: 2 });
      const u = [-0.9, 0.1, -0.2, 0.42][i % 4]!, m = (t1 - t0) * 0.18; sujet.peins(poly([A(t0 + m, u), A(t0 + m, u + 0.42), A(t1 - m, u + 0.42), A(t1 - m, u)], 6), i % 2 ? "sableClair" : "pierreClaire", { opacite: i % 2 ? 0.9 : 0.35, bord: 3 });
    }

    // arbres derrière, pagode, grand bâtiment
    if (L) {
      erable(sujet, 846, 716, 0.72, OR); pin(sujet, 1372, 720, 0.8); erable(sujet, 130, 750, 0.98, ROUGE);
      for (const [x, s] of [[1000, 0.5], [1240, 0.55], [1540, 0.6]] as Pt[]) buisson(sujet, x, hor + 62, s);
      pagode(sujet, 1118, 718, 1.0);
      for (const [x, s, t] of [[966, 0.46, 0], [1040, 0.34, 1], [1218, 0.4, 0]] as [number, number, number][]) buisson(sujet, x, 734, s, t ? ORANGE : VERTS);
    } else {
      erable(sujet, 566, 842, 0.52, OR); erable(sujet, 84, 880, 0.76, ROUGE); pin(sujet, 1010, 860, 0.76, true);
      pagode(sujet, 748, 858, 1.0);
      for (const [x, s, t] of [[590, 0.4, 0], [660, 0.32, 1], [872, 0.42, 0]] as [number, number, number][]) buisson(sujet, x, 876, s, t ? ORANGE : VERTS);
    }
    grandToit(sujet, gx, gy, gs);
    for (const m of [-1, 1]) buisson(sujet, gx + m * 226 * gs, gy + 6, 0.52 * gs, m > 0 ? VERTS : ORANGE);
    if (L) { erable(sujet, 1716, 850, 1.12, ROUGE, true); clocher(sujet, 1452, 884, 0.94); }
    else { erable(sujet, 1070, 1080, 0.92, ROUGE, true); clocher(sujet, 852, 1118, 0.8); }

    // bassin aux carpes
    const [px, py, pr, pk] = L ? [1236, 1000, 300, 0.3] : [846, 1500, 236, 0.5], bassin = (k: number): Forme => courbe([[-1, 0.1], [-0.82, -0.62], [-0.3, -0.92], [0.2, -0.78], [0.66, -0.94], [1, -0.3], [0.9, 0.5], [0.36, 0.86], [-0.2, 0.74], [-0.7, 0.9]].map(([a, b]): Pt => [px + a! * (pr + k), py + b! * (pr * pk + k * 0.7)]));
    avant.peins(bassin(20), "feuilleSombre", { opacite: 0.7 }); avant.peins(bassin(8), "pierreSombre"); avant.peins(bassin(0), "tuile"); avant.peins(bassin(-24), "azur", { opacite: 0.7, bord: 8 });
    for (const [a, b, l] of [[-0.5, -0.4, 60], [0.3, -0.5, 74], [0.56, 0.3, 54], [-0.26, 0.5, 66]] as [number, number, number][]) avant.peins(trait([[px + a * pr - l, py + b * pr * pk], [px + a * pr, py + b * pr * pk - 7], [px + a * pr + l, py + b * pr * pk]], 6, 3), "cielClair", { opacite: 0.8, bord: 2 });
    const k = L ? 0.92 : 1.12;
    carpe(avant, px - pr * 0.42, py + pr * pk * 0.12, k, 0.24, "vermillon", "blanc"); carpe(avant, px + pr * 0.14, py - pr * pk * 0.32, k * 0.9, -0.2, "blanc", "vermillon"); carpe(avant, px + pr * 0.42, py + pr * pk * 0.36, k * 0.9, 3.4, "taxi", "lampeVive");
    for (const [a, b, s] of [[-0.98, 0.3, 0.7], [-0.86, -0.62, 0.86], [-0.42, -0.98, 0.6], [0.92, -0.56, 0.95], [1.04, 0.12, 0.7], [0.72, 0.84, 0.66]] as [number, number, number][]) rocher(avant, px + a * pr, py + b * pr * pk + 14, s * (L ? 0.8 : 0.95), s > 0.8);
    rocher(avant, L ? 1500 : 682, L ? 966 : 1606, L ? 1.3 : 1.35, true);
    // pas de pierre vers la cloche
    for (const [i, [a, b]] of ((L ? [[776, 912], [872, 880], [968, 862], [1066, 872], [1162, 890], [1254, 902]] : [[566, 1176], [640, 1214], [722, 1230], [806, 1216]]) as Pt[]).entries()) { sujet.peins(rond(a, b + 6, 42, 14), "feuilleSombre", { opacite: 0.7 }); sujet.peins(rond(a, b, 41, 13), i % 2 ? "pierreClaire" : "pierre"); sujet.peins(rond(a - 8, b - 3, 26, 6), i % 2 ? "sableClair" : "pierreClaire", { opacite: 0.7, bord: 2 }); }
    // touffes d'herbe
    for (const [a, b] of (L ? [[210, 880], [330, 940], [60, 960], [730, 1010], [900, 1090], [1300, 1150], [1600, 960], [1690, 905], [1060, 800], [250, 1090]] : [[70, 1150], [160, 1240], [80, 1300], [100, 1560], [600, 1300], [900, 1230], [960, 1280], [560, 1090], [700, 1700], [860, 1690]]) as Pt[]) for (const [d, e] of [[-12, 24], [0, 32], [11, 22]] as Pt[]) sujet.peins(trait([[a + d * 0.4, b], [a + d * 1.6, b - e]], 7, 3), "feuille", { bord: 1.8 });
    if (L) { lanterne(avant, 972, 984, 0.82); encensoir(avant, 566, 984, 0.98); fumee(avant, 566, 784, 430, 128); }
    else { lanterne(avant, 664, 1408, 0.86); encensoir(avant, 372, 1142, 0.86); fumee(avant, 372, 966, 400, 112); }

    // coins : fougères et mousse, feuilles rouges au sol
    if (L) { buisson(avant, 60, 1206, 1.3, ORANGE); buisson(avant, 226, 1226, 0.8); buisson(avant, 1730, 1214, 1.35); buisson(avant, 1556, 1232, 0.72, OR); }
    else { buisson(avant, 40, 1920, 1.5, ORANGE); buisson(avant, 1020, 1930, 1.6); buisson(avant, 20, 1390, 0.76); }
    for (const [i, [a, b]] of ((L ? [[120, 900], [230, 960], [330, 1050], [90, 1010], [420, 1130], [690, 1110], [760, 1010], [640, 850], [880, 880], [1010, 820], [1640, 960], [1720, 1000], [1560, 1100], [1100, 1010], [1330, 1000], [860, 1120]]
      : [[90, 1080], [200, 1190], [120, 1260], [560, 1250], [330, 1330], [250, 1500], [420, 1650], [600, 1740], [180, 1700], [980, 1200], [640, 1180], [900, 1340], [760, 1720], [880, 1470], [690, 1440]]) as Pt[]).entries()) avant.peins(feuilleErable(a, b, 13 + (i % 3) * 3, i * 1.3), (["vermillon", "ambre", "corail", "taxi"] as const)[i % 4]!, { bord: 1.8 });
    allege([ciel, lointain, sujet, avant]);
  },
};
