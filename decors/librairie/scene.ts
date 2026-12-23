/** Librairie de quartier, un après-midi clair. Rayonnages jusqu'au plafond, rue derrière la vitrine. Aucune écriture. */
import { courbe, poly, rect, rond, trait, union, type Pt } from "../lib/formes.ts";
import { feuillage, nuage } from "../lib/objets.ts";
import type { Couleur } from "../lib/palette.ts";
import { hasard, type Plan } from "../lib/plan.ts";
import { allege, type Scene } from "../lib/scene.ts";

const TONS: [Couleur, Couleur][] = [["corail", "creme"], ["tuile", "creme"], ["ambre", "vermillonSombre"], ["feuille", "creme"], ["creme", "corail"], ["rideau", "lampe"], ["menthe", "blanc"], ["vermillonSombre", "paille"], ["paille", "bois"], ["azur", "blanc"], ["feuilleSombre", "paille"], ["vermillonClair", "blanc"], ["sable", "tuile"], ["lueur", "creme"]];

/** Livres debout, par petites séries ; quelques-uns penchent, d'autres sont couchés. */
function rang(p: Plan, x: number, b: number, l: number, H: number, r: () => number) {
  const fin = x + l;
  let a = x;
  while (a < fin - 14) {
    const v = r();
    if (v > 0.9 && fin - a > 80) {
      const n = 2 + Math.floor(r() * 3), t = Math.floor(r() * 14);
      for (let i = 0; i < n; i++) p.peins(rect(a + 2 + (i % 2) * 5, b - (i + 1) * 15, 62 - i * 3, 14, 3), TONS[(t + i * 3) % 14]![0], { bord: 1.7 });
      a += 74; continue;
    }
    if (v > 0.84) { a += 10 + r() * 14; continue; }
    const n = 1 + Math.floor(r() * 4), e = 15 + r() * 11, h = H * (0.68 + r() * 0.24), [c, m] = TONS[Math.floor(r() * 14)]!, haut = r() > 0.5;
    for (let i = 0; i < n && a + e <= fin; i++, a += e) {
      p.peins(rect(a, b - h, e - 1, h, 3), c, { bord: 1.7 });
      p.peins(haut ? rect(a + 2, b - h * 0.84, e - 5, 7, 1) : rect(a + 2, b - h * 0.62, e - 5, h * 0.3, 2), m, { bord: 1.3, opacite: 0.85 });
    }
    if (r() > 0.72 && fin - a > e + 26) { p.peins(poly([[a + 20, b], [a + 20 + e, b], [a + e + 2, b - h * 0.94], [a + 2, b - h * 0.94]], 3), TONS[Math.floor(r() * 14)]![0], { bord: 1.7 }); a += e + 24; }
  }
}

/** Rayonnage de bois, placards en bas. Origine : bas gauche. */
function rayonnage(p: Plan, x: number, y: number, l: number, h: number, travees: number, rangs: number, graine: number) {
  const r = hasard(graine), bas = 124, lt = (l - 16) / travees, pas = (h - bas - 24) / rangs;
  p.en(x, y, 1, () => {
    p.peins(rect(-14, -10, l + 28, 30, 8), "bois", { opacite: 0.35 });
    p.peins(rect(0, -h, l, h, 4), "bois");
    for (let t = 0; t < travees; t++) {
      const a = 16 + t * lt, L = lt - 16;
      p.peins(rect(a, -h + 16, L, h - bas - 20, 3), "boisSombre");
      for (let i = 0; i < rangs; i++) {
        const b = -h + 20 + pas * (i + 1) - 14;
        rang(p, a + 5, b + 1, L - 8, pas - 18, r);
        p.peins(rect(a, b - pas + 14, L, 11, 1), "ardoiseSombre", { opacite: 0.4, bord: 2.4 });
        p.peins(rect(a - 4, b, L + 8, 14, 3), "boisClair", { bord: 2 });
      }
      p.peins(rect(a + 3, -bas + 16, L / 2 - 6, bas - 40, 4), "boisClair", { opacite: 0.55 }); p.peins(rect(a + L / 2 + 3, -bas + 16, L / 2 - 6, bas - 40, 4), "boisClair", { opacite: 0.55 });
      p.peins(union(rond(a + L / 2 - 14, -bas / 2 - 6, 6), rond(a + L / 2 + 14, -bas / 2 - 6, 6)), "ambre", { bord: 1.8 });
    }
    p.peins(rect(-6, -bas - 4, l + 12, 16, 4), "boisClair"); p.peins(rect(-4, -18, l + 8, 18, 3), "boisSombre");
    p.peins(rect(-12, -h - 16, l + 24, 32, 6), "boisClair"); p.peins(rect(-12, -h + 6, l + 24, 9, 3), "boisSombre", { opacite: 0.55, bord: 2 });
  });
}

/** Échelle appuyée au rayonnage. x1, y1 : milieu du haut ; x2, y2 : milieu du bas. */
function echelle(p: Plan, x1: number, y1: number, x2: number, y2: number, l1: number, l2: number, n: number) {
  p.peins(rond(x2 + 6, y2, l2 * 0.8, 10), "bois", { opacite: 0.35 });
  const q = (t: number, c: number): Pt => [x1 + (x2 - x1) * t + (c * (l1 + (l2 - l1) * t)) / 2, y1 + (y2 - y1) * t];
  for (let i = 0; i < n; i++) { const t = 0.06 + (i * 0.88) / (n - 1), [a, b] = [q(t, -1), q(t, 1)]; p.peins(rect(a[0], a[1] - 7, b[0] - a[0], 15, 4), "paille", { bord: 2 }); p.peins(rect(a[0], a[1] + 3, b[0] - a[0], 6, 2), "bois", { bord: 1.8, opacite: 0.6 }); }
  for (const c of [-1, 1]) { p.peins(trait([q(-0.03, c), q(1, c)], 17, 21), "paille"); p.peins(trait([q(-0.03, c + 0.1), q(1, c + 0.1)], 5, 6), "boisClair", { bord: 1.8 }); }
}

/** Suspension. Origine : bas de l'abat-jour ; f : longueur du fil. */
function lampe(p: Plan, x: number, y: number, s: number, f: number) {
  p.halo(x, y + 10, 250 * s, "lampe", 0.6);
  p.peins(rect(x - 3, y - f, 6, f - 60 * s, 1), "ardoiseSombre", { bord: 1.8 });
  p.en(x, y, s, () => {
    p.peins(rond(0, 0, 58, 17), "lampeVive", { bord: 2 }); p.peins(rond(0, 8, 24, 20), "blanc", { bord: 2 });
    const d = courbe([[-84, 0], [-76, -34], [-46, -66], [-16, -80], [16, -80], [46, -66], [76, -34], [84, 0], [40, -7], [0, -9], [-40, -7]]);
    p.peins(d, "vermillon"); p.peins(courbe([[20, -90], [60, -70], [96, -10], [90, 10], [46, 0], [44, -44]]), "vermillonSombre", { dans: d, opacite: 0.85 });
    p.peins(trait([[-56, -28], [-40, -50], [-20, -62]], 9, 5), "vermillonClair", { dans: d, bord: 2 }); p.peins(rect(-13, -98, 26, 24, 6), "ardoise", { bord: 2 });
  });
}

/** Pile de livres couchés. Origine : milieu de la base. Rend la hauteur. */
function pile(p: Plan, x: number, y: number, l: number, n: number, graine: number, e = 21) {
  const r = hasard(graine);
  let b = y, t = Math.floor(r() * 14);
  for (let i = 0; i < n; i++) {
    const L = l * (0.88 + r() * 0.12), d = (r() - 0.5) * l * 0.1, [c, m] = TONS[(t += 1 + Math.floor(r() * 4)) % 14]!, g = x + d - L / 2;
    p.peins(rect(g, b - e, L, e, 4), c, { bord: 2 });
    if (r() > 0.55) p.peins(rect(g + L * 0.12, b - e + 5, L * 0.88, e - 10, 2), "blanc", { bord: 1.6 });
    else { p.peins(rect(g + 12, b - e + 3, 8, e - 5, 1), m, { bord: 1.4, opacite: 0.9 }); p.peins(rect(g + L * 0.36, b - e + 7, L * 0.34, e - 14, 2), m, { bord: 1.4, opacite: 0.9 }); }
    p.peins(rect(g, b - 5, L, 5, 1), "ardoise", { opacite: 0.22, bord: 1.6 });
    b -= e;
  }
  return y - b;
}

/** Revue debout sur son petit chevalet : une image, aucun titre. */
function revue(p: Plan, x: number, y: number, s: number, c: Couleur, fond: Couleur, image: (q: Plan) => void) {
  p.en(x, y, s, () => {
    p.peins(rond(6, 0, 62, 9), "bois", { opacite: 0.4 }); p.peins(poly([[42, -4], [62, -2], [34, -120], [22, -116]], 3), "boisSombre", { bord: 2 });
    p.peins(poly([[-52, -8], [58, -8], [55, -152], [-49, -152]], 4), "blanc", { bord: 2 }); p.peins(poly([[-52, -8], [52, -8], [49, -154], [-49, -154]], 4), c, { bord: 2 });
    const f = poly([[-43, -18], [43, -18], [41, -118], [-41, -118]], 4);
    p.peins(f, fond, { bord: 2 }); p.peins(rect(-38, -142, 52, 13, 3), "blanc", { bord: 1.6, opacite: 0.9 });
    image(p);
    p.peins(rect(-60, -12, 122, 14, 4), "boisClair", { bord: 2 });
  });
}
const fleur = (q: Plan) => { for (let i = 0; i < 5; i++) q.peins(rond(Math.cos(i * 1.257) * 19, -66 + Math.sin(i * 1.257) * 19, 14), "blanc", { bord: 1.8 }); q.peins(rond(0, -66, 11), "ambre", { bord: 1.8 }); };
const collines = (q: Plan) => { const f = rect(-41, -118, 82, 100, 3); q.peins(rond(18, -92, 13), "lampeVive", { bord: 1.8 }); q.peins(rond(-26, -18, 48, 46), "collineProche", { dans: f, bord: 2 }); q.peins(rond(34, -12, 44, 38), "feuille", { dans: f, bord: 2 }); };
const tasse = (q: Plan) => { q.peins(trait([[22, -70], [38, -62], [22, -48]], 7), "blanc", { bord: 1.6 }); q.peins(courbe([[-28, -78], [28, -78], [22, -44], [0, -36], [-22, -44]]), "blanc", { bord: 1.8 }); q.peins(rond(0, -77, 24, 6), "bois", { bord: 1.6 }); q.peins(trait([[-8, -92], [-2, -100], [-8, -108]], 5, 3), "blanc", { bord: 1.4 }); };

/** Chat roulé en boule, endormi. */
function chat(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(0, 0, 94, 7), "ardoise", { opacite: 0.3 });
    const c = courbe([[-96, -4], [-112, -42], [-82, -88], [-10, -110], [62, -98], [112, -54], [108, -10], [50, 2], [-40, 2]]);
    p.peins(c, "ambre"); p.peins(rond(20, 2, 110, 26), "boisClair", { dans: c, opacite: 0.55 });
    for (const [a, b, d] of [[-14, -112, -30], [20, -114, 10], [54, -106, 48], [84, -88, 82]] as [number, number, number][]) p.peins(trait([[a, b], [a + 7, b + 20], [d + 14, b + 42]], 12, 5), "bois", { dans: c, opacite: 0.6, bord: 2 });
    const cuisse = rond(62, -34, 44, 36); p.peins(cuisse, "ambre"); p.peins(trait([[22, -46], [44, -72], [80, -68]], 6, 4), "boisClair", { opacite: 0.8, bord: 2 });
    p.peins(trait([[104, -26], [84, -4], [24, -4], [-24, -12]], 26, 19), "ambre"); p.peins(rond(-26, -12, 15, 11), "blanc", { bord: 2 }); p.peins(union(rect(48, -18, 11, 26, 3), rect(16, -18, 11, 26, 3)), "bois", { dans: trait([[104, -26], [84, -4], [24, -4], [-24, -12]], 26, 19), opacite: 0.6, bord: 1.8 });
    // tête
    for (const m of [-1, 1]) { p.peins(poly([[-66 + m * 44, -62], [-66 + m * 38, -104], [-66 + m * 8, -80]], 6), "ambre"); p.peins(poly([[-66 + m * 38, -68], [-66 + m * 34, -92], [-66 + m * 17, -78]], 4), "vermillonClair", { bord: 1.8 }); }
    const t = rond(-66, -44, 50, 39); p.peins(rond(-60, -40, 53, 40), "boisClair", { opacite: 0.6, dans: c }); p.peins(t, "ambre");
    p.peins(union(rond(-79, -27, 18, 14), rond(-54, -27, 18, 14)), "blanc", { dans: t, bord: 2 });
    for (const a of [-80, -66, -52]) p.peins(trait([[a, -86], [a * 0.5 - 33, -64]], 8, 4), "bois", { dans: t, opacite: 0.65, bord: 1.8 });
    for (const a of [-88, -45]) p.peins(trait([[a - 10, -46], [a, -40], [a + 10, -46]], 5), "boisSombre", { bord: 1.4 });
    p.peins(rond(-66, -34, 6, 4.5), "corail", { bord: 1.4 });
  });
}

function fauteuil(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(10, 0, 190, 19), "bois", { opacite: 0.4 });
    for (const a of [-132, 116]) p.peins(poly([[a - 4, -46], [a + 22, -46], [a + 16, 2], [a + 2, 2]], 4), "boisSombre", { bord: 2 });
    const d = courbe([[-128, -70], [-140, -250], [-112, -330], [-50, -356], [50, -356], [112, -330], [140, -250], [128, -70]]);
    p.peins(d, "collineProche"); p.peins(poly([[80, -370], [160, -370], [160, -60], [104, -60]], 8), "feuilleSombre", { dans: d, opacite: 0.35 });
    p.peins(trait([[-104, -280], [-74, -326], [-10, -338]], 15, 9), "menthe", { dans: d, opacite: 0.85 });
    p.peins(trait([[-112, -226], [0, -214], [112, -226]], 6), "feuilleSombre", { dans: d, bord: 2, opacite: 0.5 });
    p.peins(rect(-118, -166, 236, 74, 22), "menthe"); p.peins(rect(-118, -118, 236, 30, 10), "collineProche"); p.peins(rect(-128, -100, 256, 62, 10), "collineProche"); p.peins(rect(-120, -58, 240, 18, 6), "feuilleSombre", { opacite: 0.4 });
    const k = poly([[6, -146], [98, -162], [112, -250], [18, -236]], 16); p.peins(k, "lampe"); p.peins(union(poly([[36, -140], [50, -142], [62, -254], [48, -252]], 2), poly([[70, -145], [84, -147], [96, -259], [82, -257]], 2)), "vermillonClair", { dans: k, bord: 2 });
    for (const m of [-1, 1]) {
      const f = courbe([[m * 172, -40], [m * 180, -160], [m * 166, -198], [m * 138, -206], [m * 112, -194], [m * 106, -150], [m * 108, -40]]);
      p.peins(f, "collineProche"); p.peins(rond(m * 142, -178, 24, 17), "menthe", { dans: f }); if (m > 0) p.peins(rect(150, -210, 40, 180, 4), "feuilleSombre", { dans: f, opacite: 0.35 });
    }
  });
}

/** Bac à disques : pochettes à formes simples, un disque dépasse. */
function bac(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(8, 0, 188, 17), "bois", { opacite: 0.4 });
    for (const a of [-150, 128]) p.peins(rect(a, -70, 22, 72, 4), "boisSombre");
    const dos: Couleur[] = ["rideau", "paille", "corail", "menthe", "lueur", "creme", "tuile"];
    dos.forEach((c, i) => p.peins(poly([[-140 + i * 6, -150], [92 + i * 8, -150], [90 + i * 8, -352 + i * 9], [-138 + i * 6, -352 + i * 9]], 4), c, { bord: 2 }));
    p.peins(rond(76, -196, 88), "ardoiseSombre"); for (const q of [70, 52]) p.peins(rond(76, -196, q), "ardoise", { opacite: 0.55, bord: 2 }); p.peins(rond(76, -196, 40), "ardoiseSombre", { bord: 2 }); p.peins(rond(76, -196, 27), "corail", { bord: 2 }); p.peins(rond(76, -196, 5), "creme", { bord: 1.4 });
    const f = rect(-136, -290, 196, 200, 5);
    p.peins(f, "ambre"); for (const [i, c] of (["creme", "corail", "rideau"] as const).entries()) p.peins(poly([[-150 + i * 62, -80], [-104 + i * 62, -80], [16 + i * 62, -300], [-30 + i * 62, -300]], 2), c, { dans: f, bord: 2 });
    p.peins(rect(-166, -158, 332, 108, 7), "boisClair"); p.peins(rect(-166, -158, 332, 11, 4), "paille", { bord: 2 });
    p.peins(union(rect(-160, -124, 320, 6, 1), rect(-160, -88, 320, 6, 1)), "bois", { opacite: 0.6, bord: 2 }); p.peins(union(rect(-166, -158, 24, 108, 3), rect(142, -158, 24, 108, 3)), "bois"); p.peins(rect(-46, -132, 92, 22, 10), "boisSombre", { bord: 2 });
  });
}

/** Table basse de libraire : plateau, étagère du dessous garnie. Origine : milieu de la base. Plateau de y-h-46 à y-h. */
function table(p: Plan, x: number, y: number, l: number, h: number) {
  p.en(x, y, 1, () => {
    const d = l / 2;
    p.peins(rond(10, 0, d * 1.06, 20), "bois", { opacite: 0.4 });
    p.peins(rect(-d + 40, -h + 20, l - 80, h - 50, 3), "boisSombre");
    const r = hasard(8); rang(p, -d + 54, -46, l - 108, h - 76, r);
    p.peins(rect(-d + 30, -h + 26, l - 60, 13, 1), "ardoiseSombre", { opacite: 0.4 });
    p.peins(rect(-d + 26, -48, l - 52, 22, 4), "boisClair"); for (const a of [-d + 14, d - 46]) p.peins(rect(a, -h + 10, 32, h - 6, 5), "bois");
    p.peins(poly([[-d, -h], [d, -h], [d - 44, -h - 66], [-d + 44, -h - 66]], 8), "boisClair"); p.peins(poly([[-d + 60, -h - 12], [d * 0.2, -h - 12], [d * 0.1, -h - 54], [-d + 84, -h - 54]], 6), "paille", { opacite: 0.4, bord: 6 });
    p.peins(rect(-d - 4, -h - 6, l + 8, 30, 7), "bois"); p.peins(rect(-d - 4, -h - 6, l + 8, 8, 3), "boisClair", { bord: 2 });
  });
}

/** Petite maison-boutique d'en face, avec son store rayé et sa vitrine allumée. */
function boutique(p: Plan, x: number, bas: number, l: number, h: number, mur: Couleur, toit: Couleur, store: Couleur) {
  p.peins(rect(x, bas - h, l, h, 3), mur); p.peins(poly([[x - 12, bas - h + 6], [x + l + 12, bas - h + 6], [x + l - 6, bas - h - 34], [x + 6, bas - h - 34]], 6), toit);
  for (const a of [0.12, 0.56]) { p.peins(rect(x + l * a, bas - h + 34, l * 0.32, 50, 3), "tuile", { bord: 2 }); p.peins(rect(x + l * a + 5, bas - h + 39, l * 0.32 - 10, 40, 2), "cielClair", { bord: 1.8 }); p.peins(rect(x + l * (a + 0.16) - 2, bas - h + 36, 4, 46, 1), "blanc", { bord: 1.4 }); }
  p.peins(rect(x + 12, bas - 82, l - 24, 82, 3), "boisSombre", { bord: 2 }); p.peins(rect(x + 20, bas - 74, l * 0.44, 56, 2), "lampe", { bord: 2 }); p.peins(rect(x + l * 0.64, bas - 74, l * 0.24, 74, 2), "lampeVive", { bord: 2 });
  const f = poly([[x + 4, bas - 104], [x + l - 4, bas - 104], [x + l + 6, bas - 72], [x - 6, bas - 72]], 4); p.peins(f, "blanc", { bord: 2 });
  for (let a = x - 6; a < x + l + 6; a += 36) p.peins(rect(a, bas - 108, 18, 40, 1), store, { dans: f, bord: 1.6 });
}

function plante(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    for (const [a, b, c] of [[-46, -120, -0.45], [48, -116, 0.5], [-16, -152, -0.1], [20, -146, 0.2]] as [number, number, number][]) { p.peins(rond(a, b, 21, 60, c), a < 0 ? "feuilleSombre" : "feuille"); p.peins(rond(a - 5, b - 8, 7, 40, c), "feuilleClaire", { opacite: 0.7, bord: 2 }); }
    const f = poly([[-48, -78], [48, -78], [36, 0], [-36, 0]], 8); p.peins(f, "corail"); p.peins(poly([[16, -80], [52, -80], [40, 4], [12, 4]], 3), "vermillonSombre", { dans: f, opacite: 0.6 }); p.peins(rect(-54, -88, 108, 18, 6), "vermillonClair");
  });
}

export const scene: Scene = {
  dessine({ ciel, lointain, sujet, avant }, format) {
    const L = format === "paysage", { w, h } = ciel;
    // plafond, sol, vitrine (V), rayonnages (à partir de R)
    const yc = L ? 74 : 130, ys = L ? 856 : 1076, V = L ? { x: -40, y: 196, d: 420, b: 640 } : { x: -40, y: 300, d: 392, b: 820 }, R = L ? 706 : 446;
    const vx = L ? 940 : 560, vy = L ? 400 : 560;

    // la rue
    const dv = L ? 700 : V.d + 30, hr = L ? 596 : 748;
    ciel.peins(rect(-20, V.y - 40, dv + 40, ys - V.y + 40, 0), "ciel"); ciel.peins(rect(-20, hr - 200, dv + 40, 240, 0), "cielClair", { opacite: 0.8, bord: 16 });
    if (L) { nuage(ciel, 150, 292, 0.5); nuage(ciel, 566, 330, 0.42, true); } else { nuage(ciel, 190, 408, 0.5); }
    if (L) { boutique(lointain, -30, hr, 196, 226, "mur", "tuile", "corail"); boutique(lointain, 172, hr, 176, 190, "blanc", "tuileRouge", "feuille"); boutique(lointain, 470, hr, 230, 212, "creme", "tuile", "ambre"); feuillage(lointain, [[372, hr - 110, 44], [430, hr - 120, 50], [402, hr - 158, 48]], ["feuilleSombre", "feuille", "feuilleClaire"]); lointain.peins(rect(396, hr - 80, 13, 84, 3), "bois", { bord: 2 }); }
    else { boutique(lointain, -60, hr, 190, 250, "mur", "tuile", "corail"); boutique(lointain, 236, hr, 190, 216, "blanc", "tuileRouge", "feuille"); feuillage(lointain, [[154, hr - 118, 42], [206, hr - 126, 46], [180, hr - 166, 46]], ["feuilleSombre", "feuille", "feuilleClaire"]); lointain.peins(rect(174, hr - 88, 13, 92, 3), "bois", { bord: 2 }); }
    lointain.peins(rect(-20, hr - 2, dv + 40, ys - hr, 0), "pierreClaire"); lointain.peins(rect(-20, hr + 16, dv + 40, ys - hr, 0), "ardoiseClaire", { opacite: 0.75 });
    if (L) { lointain.peins(rect(-20, 700, dv + 40, ys - 700, 0), "pierreClaire"); lointain.peins(rect(-20, 694, dv + 40, 10, 1), "blanc", { bord: 2 }); }

    // mur percé de la vitrine et de la porte
    const mur = (x: number, y: number, l: number, H: number) => sujet.peins(rect(x, y, l, H, 0), "creme");
    const P = { x: 480, d: 652, y: 230 };
    mur(-20, yc - 10, w + 40, V.y - yc + 12);
    if (L) { mur(V.d, V.y - 4, P.x - V.d, ys - V.y + 10); mur(P.x - 2, V.y - 4, P.d - P.x + 4, P.y - V.y + 6); mur(P.d, V.y - 4, w - P.d, ys - V.y + 10); } else mur(V.d, V.y - 4, w - V.d + 20, ys - V.y + 10);
    mur(-20, V.b, V.d + 24, ys - V.b + 6);
    sujet.peins(rect(-20, V.b + 40, V.d + 26, ys - V.b - 30, 0), "bois"); for (let a = 24; a < V.d - 20; a += 118) sujet.peins(rect(a, V.b + 62, 98, ys - V.b - 100, 4), "boisClair", { opacite: 0.45 });
    // plafond de planches
    sujet.peins(rect(-20, -20, w + 40, yc + 20, 0), "sableClair"); for (let y = L ? 30 : 38; y < yc - 10; y += L ? 30 : 44) sujet.peins(rect(-20, y, w + 40, 4, 1), "sableOmbre", { opacite: 0.7, bord: 2 });
    sujet.peins(rect(-20, yc - 12, w + 40, 24, 3), "bois"); sujet.peins(rect(-20, yc - 12, w + 40, 7, 2), "boisClair", { bord: 2 });

    // sol
    sujet.peins(rect(-20, ys, w + 40, h - ys + 20, 0), "mur"); sujet.peins(rect(-20, ys, w + 40, h - ys + 20, 0), "boisClair", { opacite: 0.35 });
    const S = (x: number, y: number): Pt => [vx + (x - vx) * ((y - vy) / (ys - vy)), y], plancher = rect(-20, ys, w + 40, h, 0);
    for (let i = -10, r = hasard(5); i <= 10; i++) { const a = vx + i * (L ? 112 : 92); sujet.peins(trait([S(a, ys), S(a, h + 20)], 3, 6), "bois", { opacite: 0.4, bord: 2, dans: plancher }); for (let k = 0; k < 2; k++) { const y = ys + (h - ys) * (0.12 + k * 0.45 + r() * 0.3), [x1] = S(a, y), [x2] = S(a + (L ? 112 : 92), y); sujet.peins(rect(x1, y, x2 - x1, 4, 1), "bois", { opacite: 0.4, bord: 2 }); } }
    for (const [a, b, u] of (L ? [[40, 900, 1], [470, 900, 0.9]] : [[40, 1120, 1]]) as [number, number, number][]) sujet.peins(poly([[a, b], [a + 230 * u, b], [a + 330 * u, b + 120], [a + 70 * u, b + 120]], 6), "lampeVive", { opacite: 0.6, bord: 5 });

    // vitrine : cadre, montant, reflets, appui
    const vitre = rect(V.x, V.y, V.d - V.x, V.b - V.y, 0), lv = V.b - V.y;
    for (const a of L ? [30, 230] : [40, 210]) sujet.peins(poly([[a, V.b], [a + lv * 0.36, V.y], [a + lv * 0.45, V.y], [a + lv * 0.09, V.b]], 2), "blanc", { dans: vitre, opacite: 0.22, bord: 2 });
    sujet.peins(union(rect(V.x, V.y - 16, V.d - V.x + 16, 28, 4), rect(V.d - 12, V.y - 14, 28, lv + 30, 4)), "bois"); sujet.peins(rect(L ? 196 : 176, V.y, 15, lv, 2), "bois"); sujet.peins(rect(V.x, V.y + (L ? 92 : 112), V.d - V.x, 12, 2), "bois");
    sujet.peins(rect(V.x, V.b - 6, V.d - V.x + 34, 34, 7), "boisClair"); sujet.peins(rect(V.x, V.b + 16, V.d - V.x + 34, 13, 4), "boisSombre", { opacite: 0.7 });
    if (L) { pile(sujet, 336, V.b - 4, 104, 4, 4, 18); plante(sujet, 48, V.b - 2, 0.66); } else { pile(sujet, 306, V.b - 4, 110, 5, 4, 19); plante(sujet, 72, V.b - 2, 0.7); }
    // porte vitrée
    if (L) {
      const o = { bord: 2.4 };
      sujet.peins(union(rect(P.x - 14, P.y - 14, P.d - P.x + 28, 22, 4), rect(P.x - 14, P.y - 14, 16, ys - P.y + 14, 3), rect(P.d - 2, P.y - 14, 16, ys - P.y + 14, 3)), "boisSombre", o);
      sujet.peins(union(rect(P.x + 2, P.y + 6, P.d - P.x - 4, 26, 3), rect(P.x - 4, P.y + 6, 28, ys - P.y - 6, 3), rect(P.d - 24, P.y + 6, 28, ys - P.y - 6, 3), rect(P.x + 2, 684, P.d - P.x - 4, ys - 684, 3)), "vermillon", o);
      sujet.peins(rect(P.x + 34, 710, P.d - P.x - 68, 116, 4), "vermillonSombre", o); sujet.peins(poly([[P.x + 40, 684], [P.x + 100, 262], [P.x + 124, 262], [P.x + 64, 684]], 2), "blanc", { opacite: 0.25, bord: 2 });
      sujet.peins(rect(P.d - 19, 540, 12, 78, 5), "lampe", { bord: 2 });
    }
    sujet.peins(rect(-20, ys - 14, R + 30, 20, 2), "boisSombre");

    // rayonnages, échelle, suspensions
    if (L) { rayonnage(sujet, R, ys + 4, 1130, ys - 128, 4, 5, 11); echelle(sujet, 1356, 150, 1420, 880, 84, 108, 9); for (const [a, b] of [[250, 162], [850, 176], [1190, 176], [1610, 176]] as Pt[]) lampe(sujet, a, b, 0.86, b); }
    else { rayonnage(sujet, R, ys + 4, 660, ys - 208, 2, 6, 11); echelle(sujet, 900, 222, 972, 1108, 92, 118, 10); for (const [a, b] of [[214, 262], [610, 282]] as Pt[]) lampe(sujet, a, b, 1.05, b); }

    // premier plan : tapis, fauteuil, table garnie, bac à disques
    const tapis = (x: number, y: number, a: number, b: number) => { sujet.peins(rond(x, y, a, b), "vermillonSombre", { opacite: 0.9 }); sujet.peins(rond(x, y - 2, a * 0.88, b * 0.82), "vermillonClair"); sujet.peins(rond(x, y - 3, a * 0.72, b * 0.64), "creme", { opacite: 0.8 }); };
    if (L) {
      tapis(262, 1010, 300, 70); fauteuil(avant, 250, 1012, 0.96);
      table(avant, 960, 1160, 780, 196);
      pile(avant, 640, 946, 132, 6, 3); pile(avant, 792, 954, 128, 3, 17);
      const H = pile(avant, 966, 950, 196, 3, 21); chat(avant, 966, 950 - H + 2, 0.98);
      revue(avant, 1146, 956, 0.98, "vermillon", "menthe", fleur); revue(avant, 1272, 956, 0.98, "rideau", "cielClair", collines);
      bac(avant, 1604, 1120, 1.02);
    } else {
      tapis(214, 1262, 270, 58); fauteuil(avant, 206, 1262, 0.94);
      table(avant, 650, 1560, 790, 206);
      pile(avant, 340, 1338, 128, 5, 3);
      const H = pile(avant, 540, 1344, 212, 3, 21, 23); chat(avant, 540, 1344 - H + 2, 1.08);
      revue(avant, 760, 1348, 1.12, "vermillon", "menthe", fleur); revue(avant, 926, 1348, 1.12, "rideau", "ambre", tasse);
      bac(avant, 236, 1800, 1.06);
    }
    allege([ciel, lointain, sujet, avant]);
  },
};
