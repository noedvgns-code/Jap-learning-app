/** Hall d'un petit hôtel, au lever du jour : comptoir et casier à clés, ascenseur, fauteuil devant la baie, un taxi attend dans la rue. Lieu vide, aucune écriture. Zone calme : le sol, au milieu et en bas. */
import { courbe, poly, rect, rond, trait, union, type Forme, type Pt } from "../lib/formes.ts";
import { feuillage } from "../lib/objets.ts";
import type { Couleur } from "../lib/palette.ts";
import { hasard, type Plan } from "../lib/plan.ts";
import { allege, type Scene } from "../lib/scene.ts";

const ombre = (p: Plan, x: number, y: number, a: number, b = 9) => p.peins(rond(x, y, a, b), "boisSombre", { opacite: 0.32 });

/* Sur le comptoir. Origine : milieu de la base. */

/** Sonnette de comptoir. */
function sonnette(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    ombre(p, 5, 0, 66); p.peins(rect(-60, -20, 120, 20, 8), "boisSombre"); p.peins(rect(-56, -20, 112, 7, 3), "bois", { bord: 2 });
    const d = courbe([[-52, -20], [-50, -46], [-32, -70], [0, -79], [32, -70], [50, -46], [52, -20], [0, -17]]);
    p.peins(d, "ambre"); p.peins(poly([[16, -90], [64, -80], [64, -10], [4, -10], [30, -44]], 8), "boisClair", { dans: d, opacite: 0.75 }); p.peins(rect(-60, -30, 120, 8, 1), "boisClair", { dans: d, bord: 2, opacite: 0.8 });
    p.peins(trait([[-36, -38], [-30, -54], [-14, -65]], 9, 5), "blanc", { bord: 2, opacite: 0.9 });
    p.peins(rect(-5, -92, 10, 16, 2), "boisClair", { bord: 1.8 }); p.peins(rond(0, -94, 13, 8), "paille", { bord: 2 });
  });
}

/** Téléphone à touches, combiné posé à gauche. */
function telephone(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    ombre(p, 5, 0, 88); const c = poly([[-82, 0], [82, 0], [66, -76], [-66, -76]], 12);
    p.peins(rect(-82, -16, 164, 16, 6), "boisClair"); p.peins(poly([[-82, -8], [82, -8], [66, -82], [-66, -82]], 12), "creme"); p.peins(poly([[-10, -84], [70, -84], [84, -8], [-10, -8]], 8), "paille", { dans: c, opacite: 0.45 });
    p.peins(poly([[4, -58], [58, -58], [56, -72], [6, -72]], 3), "collineProche", { bord: 1.8 });
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) p.peins(rect(5 + k * 20 + r * 0.8 * (k - 1), -50 + r * 13, 14, 9, 3), "ardoiseClaire", { bord: 1.5 });
    p.peins(trait([[-46, -88], [-54, -50], [-60, -14]], 24), "vermillon"); p.peins(union(rond(-45, -90, 21, 15, 0.1), rond(-61, -14, 23, 15, 0.1)), "vermillonSombre"); p.peins(trait([[-52, -84], [-60, -48], [-65, -26]], 6, 5), "vermillonClair", { bord: 2 });
    p.peins(trait([[-80, -8], [-98, -4], [-104, -14], [-96, -20], [-90, -8], [-112, -3]], 5), "vermillonSombre", { bord: 1.6 });
  });
}

/** Registre ouvert, stylo posé en travers. */
function registre(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    ombre(p, 6, 0, 124); p.peins(poly([[-126, 0], [126, 0], [106, -56], [-106, -56]], 6), "vermillonSombre");
    for (const m of [-1, 1]) {
      const f = courbe([[0, -8], [m * 30, -13], [m * 80, -10], [m * 116, -8], [m * 98, -58], [m * 60, -62], [m * 24, -62], [0, -54]]);
      p.peins(f, "blanc"); if (m > 0) p.peins(rond(6, -30, 20, 40), "nuageOmbre", { dans: f }); else p.peins(rond(-4, -30, 12, 40), "nuageOmbre", { dans: f });
      for (let i = 0; i < 4; i++) p.peins(trait([[m * (22 + i * 0.5), -50 + i * 11], [m * (88 + i * 5), -48 + i * 11]], 3), i ? "pierreClaire" : "azur", { dans: f, bord: 1.4 });
    }
    // stylo
    p.peins(trait([[14, -10], [92, -68]], 9), "boisSombre", { opacite: 0.25, bord: 2.4 });
    p.peins(trait([[24, -24], [104, -94]], 15), "corail"); p.peins(trait([[56, -58], [102, -99]], 5), "vermillonClair", { bord: 1.8 }); p.peins(trait([[58, -54], [66, -61]], 17), "ambre", { bord: 1.8 }); p.peins(poly([[30, -20], [18, -32], [2, -5]], 2), "ardoiseSombre", { bord: 1.6 }); p.peins(trait([[80, -88], [104, -108]], 5), "ambre", { bord: 1.6 });
  });
}

/** Vase blanc et fleurs roses. */
function vase(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    ombre(p, 5, 0, 48);
    const T: [number, number, number][] = [[-58, -190, 1], [-14, -226, 1.15], [38, -206, 1.05], [70, -158, 0.9], [-30, -162, 0.85]];
    for (const [a, b] of T) p.peins(trait([[0, -84], [a * 0.35, -130], [a, b]], 6, 4), "feuilleSombre", { bord: 1.8 });
    for (const [a, b, t] of [[-46, -128, 0.6], [44, -126, -0.6], [18, -160, -1.1], [-66, -150, 0.2], [66, -120, -0.2]] as [number, number, number][]) p.peins(rond(a, b, 25, 10, t), a < 0 ? "feuille" : "feuilleClaire", { bord: 2 });
    for (const [a, b, k] of T) { for (let i = 0; i < 6; i++) p.peins(rond(a + Math.cos(i * 1.047 + a) * 16 * k, b + Math.sin(i * 1.047 + a) * 15 * k, 13 * k), i % 2 ? "rose" : "corail", { bord: 2 }); p.peins(rond(a, b, 9 * k), "citron", { bord: 1.8 }); }
    const c = courbe([[-28, 0], [-42, -28], [-38, -62], [-20, -84], [-24, -98], [24, -98], [20, -84], [38, -62], [42, -28], [28, 0]]);
    p.peins(c, "blanc"); p.peins(poly([[10, -100], [60, -100], [60, 8], [6, 8], [22, -40]], 8), "nuageOmbre", { dans: c }); p.peins(rect(-60, -46, 120, 10, 1), "tuile", { dans: c, bord: 2 });
  });
}

/* Le hall */

function horloge(p: Plan, x: number, y: number, r: number) {
  p.en(x, y, r / 60, () => {
    p.peins(rond(4, 6, 62), "boisSombre", { opacite: 0.28 }); p.peins(rond(0, 0, 60), "bois"); p.peins(rond(0, 0, 49), "blanc");
    for (let k = 0; k < 12; k++) p.peins(rond(Math.cos(k * 0.5236) * 39, Math.sin(k * 0.5236) * 39, k % 3 ? 2.6 : 4.6), "ardoise", { bord: 1 });
    // six heures et quart
    p.peins(trait([[0, 0], [-3, 25]], 8, 6), "ardoiseSombre", { bord: 1.4 }); p.peins(trait([[0, 0], [34, 0]], 6, 4), "ardoiseSombre", { bord: 1.4 }); p.peins(rond(0, 0, 5), "corail", { bord: 1.2 });
  });
}

/** Suspension de laiton. Origine : l'ampoule. */
function suspension(p: Plan, x: number, y: number, s: number, fil: number) {
  p.en(x, y, s, () => {
    p.halo(0, 6, 190, "lampeVive", 0.55); p.peins(rect(-2.5, -fil, 5, fil - 50, 1), "ardoiseSombre", { bord: 1.4 }); p.peins(rond(0, 2, 26, 20), "lampeVive", { bord: 2 });
    const f = courbe([[-62, 0], [-54, -34], [-22, -62], [22, -62], [54, -34], [62, 0], [0, 5]]); p.peins(f, "ambre"); p.peins(courbe([[16, -70], [70, -40], [72, 8], [32, 4], [34, -34]]), "boisClair", { dans: f, opacite: 0.8 }); p.peins(trait([[-42, -20], [-32, -38], [-16, -50]], 7, 4), "lampeVive", { bord: 2 }); p.peins(rect(-11, -76, 22, 18, 4), "ardoiseSombre", { bord: 2 });
  });
}

/** Clé et son porte-clé, pendus à un crochet. Origine : le crochet. */
function cle(p: Plan, x: number, y: number, s: number, c: Couleur, sombre: Couleur) {
  p.en(x, y, s, () => {
    p.peins(rond(0, 0, 5), "lampeVive", { bord: 1.4 });
    p.peins(trait([[0, 4], [-9, 20]], 3), "pierreClaire", { bord: 1.2 }); const e = rond(-16, 40, 14, 23, 0.25); p.peins(e, c, { bord: 2 }); p.peins(rond(-8, 46, 12, 22, 0.25), sombre, { dans: e, opacite: 0.5, bord: 2 }); p.peins(rond(-12, 25, 3), "creme", { bord: 1.2 });
    p.peins([rond(12, 18, 13)[0]!, [...rond(12, 17, 5.5)[0]!].reverse()], "ambre", { bord: 1.7 }); p.peins(union(rect(8.5, 28, 8, 38, 2), rect(14, 48, 12, 6, 1.5), rect(14, 58, 9, 6, 1.5)), "ambre", { bord: 1.6 });
  });
}

/** Casier à clés : une case par chambre. */
function casier(p: Plan, x: number, y: number, cols: number, rangs: number, cl: number, ch: number) {
  const l = cols * cl + 24, h = rangs * ch + 24, T = [["corail", "vermillonSombre"], ["menthe", "collineProche"], ["citron", "ambre"], ["azur", "tuile"]] as [Couleur, Couleur][];
  p.peins(rect(x + 8, y + 12, l, h, 6), "nuitBas", { opacite: 0.35, bord: 4 }); p.peins(rect(x, y, l, h, 6), "bois"); p.peins(rect(x, y, l, 8, 3), "boisClair", { bord: 2 });
  for (let r = 0; r < rangs; r++) for (let k = 0; k < cols; k++) {
    const a = x + 16 + k * cl, b = y + 16 + r * ch, f = rect(a, b, cl - 8, ch - 8, 4);
    p.peins(f, "boisSombre"); p.peins(rect(a, b + ch - 32, cl - 8, 26, 1), "boisClair", { dans: f }); p.peins(rect(a, b, cl - 8, 16, 0), "ardoiseSombre", { dans: f, opacite: 0.35, bord: 5 });
    if ((k * 2 + r * 3) % 7 !== 4) { const [c, o] = T[(k + r * 2) % 4]!; cle(p, a + (cl - 8) / 2, b + 13, Math.min(cl / 92, ch / 112), c, o); }
    else { p.peins(poly([[a + 18, b + ch - 26], [a + cl - 24, b + ch - 26], [a + cl - 18, b + 42], [a + 26, b + 36]], 3), "blanc", { bord: 2 }); p.peins(rond(a + cl / 2 - 2, b + 60, 7), "corail", { bord: 1.6 }); }
  }
}

/** Ascenseur, portes à demi ouvertes sur la cabine éclairée. Origine : milieu du seuil. */
function ascenseur(p: Plan, x: number, y: number, l: number, h: number) {
  const g = x - l / 2, e = 20, f = rect(g, y - h, l, h, 2), d = l * 0.25;
  p.peins(rect(g - e, y - h - e, l + 2 * e, h + e, 5), "pierreSombre"); p.peins(rect(g - e, y - h - e, 7, h + e, 3), "pierreClaire", { bord: 2 }); p.peins(rect(g - e, y - h - e, l + 2 * e, 7, 3), "pierreClaire", { bord: 2 });
  // cabine
  p.peins(f, "creme"); p.peins(poly([[g, y - h], [g + l, y - h], [g + l - 44, y - h + 30], [g + 44, y - h + 30]], 1), "lampeVive", { dans: f }); p.peins(rect(g + d + 14, y - h + 46, l - 2 * d - 28, h * 0.42, 4), "cielClair", { dans: f }); p.peins(trait([[x - 18, y - h * 0.58], [x + 22, y - h * 0.86]], 13, 9), "blanc", { dans: rect(g + d + 14, y - h + 46, l - 2 * d - 28, h * 0.42, 4), opacite: 0.75 });
  p.peins(rect(g + d, y - h * 0.4, l - 2 * d, 10, 3), "ambre", { dans: f, bord: 2 }); p.peins(rect(g, y - h * 0.32, l, h * 0.32, 0), "mur", { dans: f }); p.peins(poly([[g, y], [g + l, y], [g + l - 40, y - 34], [g + 40, y - 34]], 1), "vermillonSombre", { dans: f });
  // portes
  for (const m of [0, 1]) { const a = m ? g + l - d : g; p.peins(rect(a, y - h, d, h, 1), "pierreClaire", { dans: f }); p.peins(poly([[a + d * 0.2, y - h], [a + d * 0.55, y - h], [a + d * 0.35, y], [a, y]], 1), "nuage", { dans: rect(a, y - h, d, h, 1), opacite: 0.55, bord: 5 }); p.peins(rect(m ? a : a + d - 7, y - h, 7, h, 1), "pierre", { dans: f, bord: 2 }); }
  p.peins(rect(g - 4, y - 5, l + 8, 11, 2), "pierreSombre", { bord: 2 });
  // étage : cinq points, un allumé, et une flèche
  p.peins(rect(x - 74, y - h - e - 44, 148, 34, 9), "ardoiseSombre"); for (let i = 0; i < 5; i++) { if (i === 1) p.halo(x - 46 + i * 21, y - h - e - 27, 26, "lampe", 0.7); p.peins(rond(x - 50 + i * 21, y - h - e - 27, 6.5), i === 1 ? "lampe" : "pierreSombre", { bord: 1.5 }); } p.peins(poly([[x + 50, y - h - e - 20], [x + 66, y - h - e - 20], [x + 58, y - h - e - 35]], 1), "corail", { bord: 1.4 });
}

/** Boutons d'appel : deux flèches. Origine : centre. */
function boutons(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => { p.peins(rect(-19, -38, 38, 76, 8), "pierreClaire"); for (const m of [-1, 1]) { p.peins(rond(0, m * 17, 13), m < 0 ? "lampe" : "blanc", { bord: 1.8 }); p.peins(poly([[-7, m * 17 - m * 4], [7, m * 17 - m * 4], [0, m * 17 + m * 7]], 1), "ardoise", { bord: 1.3 }); } });
}

function fauteuil(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(10, 0, 184, 19), "boisSombre", { opacite: 0.3 }); for (const a of [-136, 118]) p.peins(poly([[a - 4, -46], [a + 22, -46], [a + 16, 2], [a + 2, 2]], 4), "boisSombre", { bord: 2 });
    const d = courbe([[-124, -70], [-132, -230], [-108, -290], [-50, -306], [50, -306], [108, -290], [132, -230], [124, -70]]);
    p.peins(d, "ambre"); p.peins(poly([[76, -320], [160, -320], [160, -60], [100, -60]], 8), "vermillonClair", { dans: d, opacite: 0.5 }); p.peins(trait([[-100, -246], [-78, -278], [-14, -290]], 15, 9), "lampe", { dans: d });
    p.peins(rect(-114, -164, 228, 72, 22), "lampe"); p.peins(rect(-114, -118, 228, 30, 10), "ambre"); p.peins(rect(-124, -100, 248, 62, 10), "ambre"); p.peins(rect(-118, -56, 236, 18, 6), "vermillonClair", { opacite: 0.55 });
    const k = poly([[-92, -160], [2, -146], [-10, -232], [-104, -246]], 16); p.peins(k, "rideau"); p.peins(union(poly([[-80, -204], [-4, -192], [-5, -180], [-82, -192]], 2)), "cielClair", { dans: k, bord: 2 });
    for (const m of [-1, 1]) { const f = courbe([[m * 168, -38], [m * 176, -146], [m * 162, -182], [m * 136, -190], [m * 110, -180], [m * 104, -138], [m * 106, -38]]); p.peins(f, "ambre"); p.peins(rond(m * 139, -166, 23, 15), "lampe", { dans: f }); p.peins(rect(m > 0 ? 148 : -118, -200, 40, 180, 4), "vermillonClair", { dans: f, opacite: 0.45 }); }
  });
}

/** Valise à roulettes, poignée sortie. */
function valise(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    ombre(p, 8, 0, 104, 14); p.peins(union(rect(-40, -326, 9, 100, 3), rect(31, -326, 9, 100, 3)), "pierre", { bord: 2 }); p.peins(rect(-50, -340, 100, 21, 9), "ardoise");
    for (const a of [-62, 62]) { p.peins(rect(a - 13, -30, 26, 16, 4), "ardoiseSombre", { bord: 2 }); p.peins(rond(a, -9, 13, 11), "ardoiseSombre", { bord: 2 }); p.peins(rond(a, -9, 5), "pierreClaire", { bord: 1.4 }); }
    const f = rect(-88, -240, 176, 218, 28); p.peins(f, "corail"); p.peins(rect(50, -250, 60, 240, 4), "vermillon", { dans: f }); p.peins(rect(-100, -44, 200, 30, 2), "vermillon", { dans: f, opacite: 0.8 });
    for (const a of [-52, -18, 16, 50]) p.peins(rect(a - 3, -222, 7, 178, 3), "vermillonSombre", { dans: f, bord: 2, opacite: 0.6 }); p.peins(trait([[-74, -176], [-72, -212], [-52, -227]], 9, 5), "vermillonClair", { dans: f, bord: 2 });
    p.peins(rect(-26, -254, 52, 17, 7), "ardoise"); p.peins(rect(74, -156, 20, 50, 7), "ardoise", { bord: 2 });
    // étiquette de voyage
    p.peins(trait([[-22, -244], [-40, -214]], 4), "creme", { bord: 1.6 }); p.peins(poly([[-56, -218], [-28, -212], [-38, -160], [-66, -166]], 6), "citron", { bord: 2 }); p.peins(rond(-40, -206, 4), "vermillonSombre", { bord: 1.2 });
  });
}

/** Grande plante verte en pot. */
function plante(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    ombre(p, 8, 0, 78, 12);
    for (const [a, b, t, k] of [[-96, -236, -0.95, 0.9], [96, -226, 0.95, 0.9], [-66, -310, -0.45, 1.05], [68, -304, 0.5, 1.05], [2, -356, 0.05, 1.15], [-52, -196, -0.8, 0.75], [54, -188, 0.8, 0.75]] as [number, number, number, number][]) {
      p.peins(trait([[0, -100], [a * 0.3, -170], [a, b]], 9, 5), "feuilleSombre", { bord: 2 }); const f = rond(a, b, 31 * k, 74 * k, t); p.peins(f, a < 0 ? "feuilleSombre" : "feuille"); p.peins(rond(a - 11 * k, b - 6 * k, 17 * k, 62 * k, t), a < 0 ? "feuille" : "feuilleClaire", { dans: f }); p.peins(trait([[a - Math.sin(t) * 64 * k, b + Math.cos(t) * 64 * k], [a + Math.sin(t) * 58 * k, b - Math.cos(t) * 58 * k]], 5, 2), "tilleul", { dans: f, bord: 1.7 });
    }
    const f = poly([[-62, -112], [62, -112], [48, 0], [-48, 0]], 12); p.peins(f, "blanc"); p.peins(poly([[20, -114], [70, -114], [56, 6], [14, 6]], 5), "nuageOmbre", { dans: f }); p.peins(rect(-80, -62, 160, 13, 1), "tuile", { dans: f, bord: 2 }); p.peins(rect(-68, -122, 136, 20, 8), "blanc"); p.peins(rect(-68, -108, 136, 6, 3), "nuageOmbre", { bord: 2 });
  });
}

/** Table ronde et dépliants, avec une tasse ou des fleurs. */
function gueridon(p: Plan, x: number, y: number, s: number, fleurs: boolean) {
  p.en(x, y, s, () => {
    ombre(p, 8, 0, 104, 14); p.peins(rond(0, -6, 62, 12), "boisSombre"); p.peins(rect(-10, -146, 20, 140, 4), "bois"); p.peins(rond(0, -146, 142, 32), "bois"); p.peins(rond(0, -156, 142, 32), "boisClair"); p.peins(rond(-20, -160, 104, 19), "paille", { opacite: 0.4, bord: 6 });
    p.peins(poly([[-100, -148], [-34, -142], [-24, -172], [-84, -177]], 3), "azur"); p.peins(poly([[-90, -154], [-44, -150], [-38, -164], [-80, -168]], 2), "blanc", { bord: 1.8 }); p.peins(poly([[-74, -160], [-10, -166], [-20, -192], [-80, -186]], 3), "menthe"); p.peins(rond(-46, -176, 13, 8), "citron", { bord: 1.8 });
    if (fleurs) { vase(p, 60, -152, 0.92); return; }
    p.peins(rond(62, -152, 44, 10), "tuile"); p.peins(trait([[88, -186], [108, -186], [104, -166], [84, -164]], 8), "blanc", { bord: 2 }); const c = courbe([[30, -200], [34, -172], [48, -154], [76, -154], [90, -172], [94, -200], [62, -204]]); p.peins(c, "blanc"); p.peins(rect(74, -210, 30, 70, 3), "nuageOmbre", { dans: c }); p.peins(rond(62, -200, 32, 9), "nuageOmbre", { bord: 2 }); p.peins(rond(62, -199, 25, 6), "bois", { bord: 1.8 });
    for (const a of [50, 72]) p.peins(trait([[a, -214], [a + 7, -228], [a - 4, -242], [a + 4, -258]], 7, 3), "blanc", { opacite: 0.75, bord: 2.2 });
  });
}

function rideau(p: Plan, x: number, y: number, l: number, h: number) {
  const f = poly([[x, y], [x + l, y], [x + l - 4, y + h], [x + 4, y + h]], 4); p.peins(f, "menthe"); const n = Math.max(2, Math.round(l / 34));
  for (let i = 0; i < n; i++) p.peins(rect(x + ((i + 0.62) * l) / n, y, (l / n) * 0.3, h, 2), "collineProche", { dans: f, bord: 2.4 }); p.peins(rect(x - 4, y + h * 0.62, l + 8, 15, 6), "ambre", { bord: 2 });
}

/* La rue */

/** Immeuble du matin : une face au soleil, l'autre encore bleue. */
function immeuble(p: Plan, x: number, bas: number, l: number, h: number, mur: Couleur, vitre: Couleur, graine: number, pas = 40) {
  const f = rect(x, bas - h, l, h + 10, 3); p.peins(f, mur); p.peins(rect(x, bas - h, l * 0.26, h + 10, 0), "nuitBas", { dans: f, opacite: 0.2 }); p.peins(rect(x - 4, bas - h - 6, l + 8, 12, 3), "creme", { bord: 2 });
  const r = hasard(graine), n = Math.max(2, Math.floor(l / 38)), q = (l - 14) / n;
  for (let y = bas - h + 24; y < bas - 40; y += pas) for (let k = 0; k < n; k++) p.peins(rect(x + 7 + k * q + q * 0.17, y, q * 0.66, pas * 0.52, 2), r() > 0.72 ? "lampe" : vitre, { bord: 1.7 });
}

function taxi(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(0, 2, 150, 13), "nuitBas", { opacite: 0.5 }); p.peins(courbe([[-88, -70], [-60, -122], [48, -122], [88, -70]]), "taxi"); p.peins(union(poly([[-66, -72], [-46, -110], [-6, -110], [-6, -72]], 6), poly([[6, -72], [6, -110], [40, -110], [68, -72]], 6)), "rideau"); p.peins(poly([[-50, -72], [-32, -110], [-20, -110], [-38, -72]], 1), "cielClair", { opacite: 0.7, bord: 2 });
    const c = poly([[-140, -14], [-140, -58], [-108, -78], [98, -78], [138, -62], [142, -14]], 16); p.peins(c, "taxi"); p.peins(rect(-150, -36, 300, 30, 2), "vermillonClair", { dans: c, opacite: 0.6 }); p.peins(rect(-2, -74, 4, 44, 1), "vermillonClair", { bord: 1.5 }); p.peins(rect(12, -64, 18, 5, 2), "blanc", { bord: 1.4 });
    for (const a of [-82, 84]) { p.peins(rond(a, -12, 27), "ardoiseSombre"); p.peins(rond(a, -12, 12), "pierreClaire", { bord: 2 }); } p.peins(rect(-24, -142, 44, 20, 7), "lampeVive", { bord: 2 }); p.peins(rect(-24, -128, 44, 6, 2), "corail", { bord: 1.6 }); p.peins(rond(132, -48, 10, 12), "lampeVive", { bord: 2 }); p.peins(rond(-134, -48, 7, 11), "corail", { bord: 2 });
  });
}

function reverbere(p: Plan, x: number, y: number, h: number) {
  p.halo(x + 44, y - h + 12, 90, "lampe", 0.65); p.peins(rect(x - 5, y - h, 9, h, 3), "ardoise", { bord: 2 }); p.peins(trait([[x, y - h + 6], [x + 14, y - h - 8], [x + 48, y - h - 6]], 8), "ardoise", { bord: 2 }); p.peins(rond(x + 48, y - h + 3, 18, 8), "lampeVive", { bord: 2 }); p.peins(rect(x + 26, y - h - 9, 46, 11, 5), "ardoise", { bord: 2 });
}

export const scene: Scene = {
  dessine({ ciel, lointain, sujet, avant }, format) {
    const L = format === "paysage", { w, h } = ciel, bas = h + 20;
    // yc : plafond ; ys : bas des murs ; V : baie ; A : ascenseur ; N : bord gauche de la réception ; C : comptoir
    const yc = L ? 76 : 150, ys = L ? 850 : 1080, V = L ? { x: -40, d: 600, y: 178, b: 762 } : { x: -40, d: 338, y: 280, b: 962 };
    const A = L ? { x: 828, l: 216, h: 440 } : { x: 500, l: 184, h: 460 }, N = L ? 1020 : 664, C = L ? { x: 1046, y: 694, b: 968 } : { x: 668, y: 1012, b: 1352 };
    const vx = L ? 900 : 540, vy = L ? 420 : 560, S = (x: number, y: number): Pt => [vx + (x - vx) * ((y - vy) / (ys - vy)), y];

    /* le jour se lève sur la rue */
    const hr = L ? 640 : 830, lo = V.d - V.x;
    ciel.peins(rect(V.x, V.y - 20, lo + 20, V.b - V.y + 40, 0), "ciel"); ciel.peins(rect(V.x - 20, V.y + (hr - V.y) * 0.2, lo + 60, 500, 0), "cielClair", { bord: 16, opacite: 0.9 }); ciel.peins(rect(V.x - 20, V.y + (hr - V.y) * 0.4, lo + 60, 500, 0), "rose", { bord: 18, opacite: 0.75 }); ciel.peins(rect(V.x - 20, V.y + (hr - V.y) * 0.62, lo + 60, 500, 0), "lampe", { bord: 18, opacite: 0.9 });
    const [mx, my, mr] = L ? [318, 520, 50] : [196, 690, 46]; ciel.halo(mx, my, mr * 4.4, "lampeVive", 0.95); ciel.peins(rond(mx, my, mr), "lampeVive"); ciel.peins(rond(mx, my, mr * 0.7), "blanc", { bord: 8, opacite: 0.8 });
    for (const [a, b, l] of L ? [[150, 316, 120], [250, 338, 90], [430, 282, 130], [500, 304, 80]] : [[110, 440, 100], [186, 460, 80], [240, 376, 110]]) ciel.peins(trait([[a! - l! / 2, b!], [a!, b! - 7], [a! + l! / 2, b!]], 15, 7), "blanc", { opacite: 0.85, bord: 3 });
    // toits lointains, puis les immeubles de la rue
    if (L) {
      for (const [x, l, k] of [[196, 60, 100], [250, 54, 64], [360, 50, 82], [404, 56, 120]] as [number, number, number][]) ciel.peins(rect(x, hr - k, l, k + 10, 2), "lueur", { opacite: 0.75 });
      immeuble(lointain, -30, hr, 128, 380, "tuile", "nuitBas", 3); immeuble(lointain, 104, hr, 106, 270, "vermillonClair", "rideau", 5); immeuble(lointain, 414, hr, 98, 236, "mur", "tuile", 8); immeuble(lointain, 508, hr, 130, 350, "colline", "rideau", 11);
    } else {
      for (const [x, l, k] of [[150, 40, 90], [184, 44, 56], [226, 40, 96]] as [number, number, number][]) ciel.peins(rect(x, hr - k, l, k + 10, 2), "lueur", { opacite: 0.75 });
      immeuble(lointain, 40, hr, 110, 330, "vermillonClair", "rideau", 5); immeuble(lointain, 252, hr, 110, 410, "colline", "rideau", 11);
    }
    // arbres, trottoir, chaussée
    for (const [i, x] of (L ? [214, 296, 388] : [168, 236]).entries()) { lointain.peins(rect(x - 4, hr - 46, 9, 56, 2), "boisSombre", { bord: 2 }); feuillage(lointain, [[x - 20, hr - 58, 23], [x + 18, hr - 60, 24], [x, hr - 82 - i * 4, 27]], ["feuilleSombre", "feuille", "tilleul"]); }
    lointain.peins(rect(V.x, hr - 2, lo + 20, 28, 0), "sableOmbre"); lointain.peins(rect(V.x, hr + 20, lo + 20, 200, 0), "ardoiseClaire"); lointain.peins(rect(V.x, hr + 18, lo + 20, 7, 0), "sableClair", { bord: 2 });
    for (let i = 0; i < 4; i++) { const x = (L ? 96 : 96) + i * 44; lointain.peins(poly([[x + 14, hr + 32], [x + 38, hr + 32], [x + 24, hr + 124], [x - 8, hr + 124]], 2), "blanc", { opacite: 0.85, bord: 2 }); }
    lointain.peins(rond(mx + 30, hr + 60, 130, 20), "lampe", { opacite: 0.35, bord: 8 }); reverbere(lointain, L ? 392 : 112, hr + 18, L ? 190 : 200); taxi(lointain, L ? 452 : 204, hr + (L ? 98 : 108), L ? 0.64 : 0.6);

    /* plafond, murs */
    sujet.peins(rect(V.d, yc - 10, w - V.d + 30, ys - yc + 20, 0), "creme"); sujet.peins(rect(-20, yc - 10, V.d + 40, V.y - yc + 16, 0), "creme"); sujet.peins(rect(-20, V.b, V.d + 40, ys - V.b + 10, 0), "creme"); sujet.peins(rect(-20, yc, w + 40, L ? 40 : 60, 0), "mur", { bord: 14, opacite: 0.75 });
    sujet.peins(rect(-20, -20, w + 40, yc + 20, 0), "sableClair"); for (const x of L ? [330, 860, 1420] : [230, 690]) { const l = L ? 150 : 130, y = yc * 0.42; sujet.peins(poly([[x - l, y + 20], [x + l, y + 20], [x + l * 1.16, y - 20], [x - l * 1.16, y - 20]], 8), "lampeVive"); }
    sujet.peins(rect(-20, yc - 9, w + 40, 20, 3), "bois"); sujet.peins(rect(-20, yc - 9, w + 40, 6, 2), "boisClair", { bord: 2 });
    // soubassement de bois sous la baie et autour de l'ascenseur
    sujet.peins(rect(V.d, ys - 116, N - V.d, 116, 0), "boisClair"); sujet.peins(rect(V.d, ys - 122, N - V.d, 12, 2), "bois", { bord: 2 }); for (let x = V.d + 40; x < N; x += 46) sujet.peins(rect(x, ys - 108, 4, 100, 1), "bois", { bord: 1.8, opacite: 0.6 });
    // réception : panneau bleu, tasseaux
    sujet.peins(rect(N, yc + 8, w, ys - yc, 0), "tuile"); const ta: Forme[] = []; for (let x = N + 24; x < w + 20; x += 38) ta.push(rect(x, yc + 8, 5, ys - yc, 1)); sujet.peins(union(...ta), "rideau", { opacite: 0.45, bord: 2 });
    sujet.peins(rect(N - 12, yc + 8, 26, ys - yc - 8, 3), "bois"); sujet.peins(rect(N + 5, yc + 8, 9, ys - yc - 8, 2), "boisSombre", { opacite: 0.6, bord: 2 }); sujet.peins(rect(N, yc + 8, w, 26, 0), "nuitBas", { opacite: 0.3, bord: 8 });

    /* baie : montants fins, allège, rideaux */
    sujet.peins(poly([[V.d - 210, V.y], [V.d - 130, V.y], [V.d - (L ? 420 : 340), V.b], [V.d - (L ? 520 : 440), V.b]], 0), "blanc", { opacite: 0.13, bord: 3 });
    const mont = L ? [276] : []; for (const x of mont) sujet.peins(rect(x - 7, V.y, 14, V.b - V.y, 2), "bois", { bord: 2.2 });
    sujet.peins(rect(-20, V.y + (L ? 104 : 126), V.d + 20, 11, 2), "bois", { bord: 2.2 });
    sujet.peins(union(rect(-20, V.y - 18, V.d + 40, 24, 3), rect(V.d - 4, V.y - 18, 22, V.b - V.y + 40, 3)), "bois"); sujet.peins(rect(-20, V.b - 4, V.d + 52, 30, 4), "boisClair"); sujet.peins(rect(-20, V.b + 16, V.d + 48, 11, 2), "bois", { bord: 2 });
    rideau(sujet, V.d - (L ? 48 : 40), V.y - 6, L ? 84 : 70, V.b - V.y + 66); if (L) rideau(sujet, -20, V.y - 6, 96, V.b - V.y + 66); sujet.peins(rect(-20, V.y - 24, V.d + 74, 13, 6), "boisSombre", { bord: 2 }); sujet.peins(rond(V.d + 58, V.y - 17, 13), "ambre", { bord: 2 });

    /* sol : grandes dalles claires, soleil rasant */
    const sol = rect(-60, ys, w + 120, bas - ys, 0); sujet.peins(sol, "sable"); sujet.peins(sol, "sableClair", { opacite: 0.55 });
    const dl: Forme[] = []; for (let i = -7; i < 8; i++) { const X = vx + (i + 0.5) * (L ? 190 : 170); dl.push(trait([S(X, ys), S(X, bas)], 2.5, 6)); } for (const k of L ? [1.22, 1.52, 1.95] : [1.16, 1.4, 1.72, 2.12, 2.6]) dl.push(rect(-20, vy + (ys - vy) * k, w + 40, 2.5 + k, 1)); sujet.peins(union(...dl), "sableOmbre", { dans: sol, bord: 2, opacite: 0.9 });
    const lum = (a: number, b: number, d: number, e: number) => sujet.peins(poly([[a, ys + 6], [b, ys + 6], [b + d, ys + e], [a + d - 40, ys + e]], 4), "lampe", { dans: sol, opacite: 0.42, bord: 7 }); if (L) { lum(90, 262, 260, 190); lum(300, 520, 320, 190); } else { lum(-60, 270, 230, 300); }
    sujet.peins(rect(-20, ys - 13, w + 40, 17, 2), "bois"); sujet.peins(rect(-20, ys - 13, w + 40, 6, 2), "boisClair", { bord: 2 });

    ascenseur(sujet, A.x, ys, A.l, A.h); horloge(sujet, A.x, L ? 228 : 426, L ? 54 : 64); boutons(sujet, A.x + A.l / 2 + (L ? 46 : 36), ys - (L ? 206 : 220), L ? 0.95 : 0.74);

    /* réception */
    if (L) casier(sujet, 1262, 262, 4, 2, 94, 116); else casier(sujet, 702, 452, 3, 2, 98, 124);
    if (L) { suspension(sujet, 1146, 262, 1, 184); suspension(sujet, 1748, 262, 1, 184); } else { suspension(sujet, 770, 336, 0.9, 200); suspension(sujet, 926, 336, 0.9, 200); }
    { // comptoir : dessus en fuite, flanc gauche, façade
      const k = 0.82, B = (x: number, y: number): Pt => [vx + (x - vx) * k, vy + (y - vy) * k], d = w + 200, [xb, yb] = B(C.x, C.y), [, bb] = B(C.x, C.b);
      sujet.peins(poly([[xb - 10, bb], [C.x, C.b + 12], [d, C.b + 12], [d, bb]], 4), "boisSombre", { opacite: 0.3 }); sujet.peins(poly([[C.x + 12, C.y], [xb + 10, yb], [xb + 10, bb], [C.x + 12, C.b]], 2), "boisSombre");
      sujet.peins(rect(C.x + 10, C.y, d, C.b - C.y, 3), "bois"); for (let x = C.x + 30; x < w; x += 52) { sujet.peins(rect(x, C.y + 48, 40, C.b - C.y - 88, 4), "boisClair", { bord: 2.2 }); sujet.peins(rect(x + 30, C.y + 48, 10, C.b - C.y - 88, 3), "bois", { bord: 2, opacite: 0.55 }); }
      sujet.peins(rect(C.x + 10, C.b - 26, d, 28, 2), "boisSombre"); sujet.peins(rect(C.x + 10, C.y + 22, d, 13, 2), "boisSombre", { opacite: 0.55 });
      sujet.peins(poly([[C.x - 14, C.y], [xb - 14, yb], [d, yb], [d, C.y]], 6), "sableClair"); sujet.peins(rect(C.x - 14, C.y - 8, d, 34, 8), "blanc"); sujet.peins(rect(C.x - 12, C.y + 12, d, 14, 5), "nuageOmbre");
      sujet.halo((C.x + w) / 2, C.y - 10, L ? 260 : 200, "lampe", 0.3);
    }
    if (L) { telephone(sujet, 1160, C.y - 20, 0.96); sonnette(sujet, 1324, C.y - 14, 1.05); registre(sujet, 1512, C.y - 12, 0.96); vase(sujet, 1704, C.y - 24, 0.94); }
    else { telephone(sujet, 840, C.y - 60, 0.92); sonnette(sujet, 722, C.y - 18, 0.92); registre(sujet, 884, C.y - 10, 0.8); }

    /* premier plan */
    const tapis = (x: number, y: number, a: number, b: number) => { avant.peins(rond(x, y, a, b), "rideau"); avant.peins(rond(x, y - 2, a * 0.92, b * 0.88), "cielClair"); avant.peins(rond(x, y - 2, a * 0.78, b * 0.72), "tuile"); };
    if (L) { plante(sujet, 678, 890, 0.72); tapis(330, 1036, 330, 66); fauteuil(avant, 262, 1024, 1.0); valise(avant, 540, 1062, 0.86); gueridon(avant, 1260, 1160, 1.0, false); }
    else { plante(sujet, 352, 1138, 0.62); tapis(330, 1506, 370, 84); fauteuil(avant, 268, 1486, 1.08); valise(avant, 560, 1572, 0.98); gueridon(avant, 836, 1772, 1.15, true); }
    allege([ciel, lointain, sujet, avant]);
  },
};
