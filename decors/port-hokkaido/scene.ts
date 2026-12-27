/** Petit port de pêche du nord, un matin clair après la neige : bateau à lampes amarré, hangar et son poêle allumé, montagnes blanches de l'autre côté de l'eau. Lieu vide, aucune écriture. Zone calme : la neige du quai, au milieu et en bas. */
import { amas, courbe, poly, rect, rond, trait, union, type Forme, type Pt } from "../lib/formes.ts";
import { bande, nuage } from "../lib/objets.ts";
import type { Couleur } from "../lib/palette.ts";
import { hasard, type Plan } from "../lib/plan.ts";
import { allege, type Scene } from "../lib/scene.ts";

/** Ombre bleue sur la neige. */
const ombre = (p: Plan, x: number, y: number, a: number, b = 12) => p.peins(rond(x, y, a, b), "colline", { opacite: 0.42 });

/** Bourrelet de neige posé sur une arête, de x1 à x2. `e` : épaisseur. */
function neige(p: Plan, x1: number, x2: number, y: number, e: number, graine = 1) {
  const r = hasard(graine), n = Math.max(2, Math.round((x2 - x1) / (e * 1.9))), q = (x2 - x1) / n;
  const f = union(rect(x1, y - e, x2 - x1, e, e * 0.45), ...Array.from({ length: n }, (_, i) => rond(x1 + (i + 0.5) * q, y - e * 0.12, q * 0.56, e * (0.32 + r() * 0.3))));
  p.peins(f, "nuage"); p.peins(rect(x1 - 10, y - e * 0.2, x2 - x1 + 20, e, 2), "nuageOmbre", { dans: f, bord: 2.4 });
}

/* Au loin */

/** Chaîne enneigée : crêtes irrégulières, versants à l'ombre. */
function montagnes(p: Plan, y: number, cretes: Pt[], force: number) {
  const [a, b] = [cretes[0]!, cretes.at(-1)!];
  // une épaule entre chaque sommet et chaque col : les pentes se cassent
  const ligne = cretes.flatMap((c, i): Pt[] => { const d = cretes[i + 1]; if (!d) return [c]; const k = d[1] > c[1] ? 0.42 : 0.6, m = d[1] > c[1] ? 0.62 : 0.4; return [c, [c[0] + (d[0] - c[0]) * k, c[1] + (d[1] - c[1]) * m]]; });
  const f = poly([[a[0], y], ...ligne, [b[0], y]], 12);
  p.peins(f, "nuage");
  for (let i = 1; i < cretes.length - 1; i++) {
    const [x, t] = cretes[i]!, [xg, tg] = cretes[i - 1]!, [xd, td] = cretes[i + 1]!; if (t > tg || t > td) continue;
    const H = y - t;
    // versant droit à l'ombre, découpé de couloirs
    p.peins(poly([[x + 2, t - 6], [xd + 8, td - 2], [xd - (xd - x) * 0.05, td + H * 0.34], [x + (xd - x) * 0.52, t + H * 0.44], [x + (xd - x) * 0.42, t + H * 0.74], [x + (xd - x) * 0.14, t + H * 0.4], [x - (x - xg) * 0.08, t + H * 0.5], [x + (xd - x) * 0.04, t + H * 0.2]], 8), "colline", { dans: f, opacite: force });
    for (const [u, v, k] of [[0.3, 0.34, 26], [0.52, 0.6, 20]] as [number, number, number][]) p.peins(trait([[x - (x - xg) * u + k, t + H * v - k], [x - (x - xg) * u, t + H * v], [x - (x - xg) * u - k * 0.3, t + H * v + k]], 9, 3), "colline", { dans: f, opacite: force * 0.7 });
  }
  p.peins(rect(a[0], y - 104, b[0] - a[0], 130, 0), "ciel", { dans: f, opacite: 0.55, bord: 18 });
}

/** Sapin poudré. Origine : pied. */
function sapin(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rect(-5, -16, 10, 18, 2), "boisSombre", { bord: 1.8 });
    for (const [b, d, h] of [[-10, 38, 52], [-40, 31, 48], [-70, 22, 44]] as [number, number, number][]) { p.peins(poly([[-d, b], [d, b], [0, b - h]], 6), "feuilleSombre", { bord: 2 }); p.peins(poly([[-d * 0.72, b - 10], [-2, b - 14], [0, b - h - 3]], 5), "nuage", { bord: 2 }); p.peins(rond(d * 0.45, b - 7, d * 0.36, 6, 0.3), "nuageOmbre", { bord: 2 }); }
  });
}

/** Maisonnette sur l'autre rive. Origine : milieu de la base. */
function maison(p: Plan, x: number, y: number, s: number, mur: Couleur) {
  p.en(x, y, s, () => {
    p.peins(rect(-46, -50, 92, 52, 2), mur); p.peins(rect(18, -50, 28, 52, 1), "boisSombre", { opacite: 0.22, bord: 2 }); for (const a of [-32, 2]) p.peins(rect(a, -36, 24, 21, 2), "lampe", { bord: 1.8 });
    p.peins(rect(22, -104, 13, 30, 2), "ardoiseClaire", { bord: 1.8 }); p.peins(poly([[-60, -46], [60, -46], [38, -92], [-38, -92]], 10), "nuage"); p.peins(poly([[-60, -46], [60, -46], [57, -56], [-57, -56]], 4), "nuageOmbre", { bord: 2 });
  });
}

/** Phare rouge et blanc au bout de sa jetée. Origine : milieu de la base. */
function phare(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    const f = poly([[-24, 0], [24, 0], [16, -112], [-16, -112]], 2); p.peins(f, "blanc"); for (const b of [-34, -92]) p.peins(rect(-30, b, 60, 28, 0), "vermillon", { dans: f, bord: 2 }); p.peins(rect(5, -112, 30, 114, 0), "colline", { dans: f, opacite: 0.35, bord: 2 });
    p.halo(0, -126, 60, "lampe", 0.6); p.peins(rect(-22, -118, 44, 8, 2), "ardoiseClaire", { bord: 1.8 }); p.peins(rect(-11, -138, 22, 22, 2), "lampe", { bord: 1.8 }); p.peins(poly([[-17, -136], [17, -136], [0, -156]], 4), "vermillonSombre", { bord: 1.8 }); p.peins(rond(-2, -150, 11, 5), "nuage", { bord: 1.8 });
  });
}

const mouette = (p: Plan, x: number, y: number, s: number, miroir = false) => p.en(x, y, s, () => {
  p.peins(union(trait([[-46, -10], [-22, -20], [0, 0]], 6, 11), trait([[0, 0], [24, -22], [50, -16]], 11, 5), rond(2, 3, 15, 8, 0.2)), "blanc", { bord: 2 });
  p.peins(union(rond(-45, -10, 6, 4), rond(49, -16, 6, 4)), "ardoiseClaire", { bord: 1.4 }); p.peins(poly([[15, 3], [25, 8], [14, 9]], 1), "ambre", { bord: 1.2 });
}, miroir);

/** Mouette posée. Origine : les pattes. */
function mouettePosee(p: Plan, x: number, y: number, s: number, miroir = false) {
  p.en(x, y, s, () => {
    p.peins(union(rect(-8, -20, 5, 21, 1), rect(7, -20, 5, 21, 1)), "ambre", { bord: 1.6 }); p.peins(poly([[-46, -44], [-92, -34], [-86, -24], [-40, -26]], 5), "ardoiseSombre", { bord: 2 });
    const c = courbe([[-56, -38], [-30, -64], [10, -74], [22, -100], [42, -112], [62, -100], [62, -78], [48, -50], [22, -22], [-16, -16]]); p.peins(c, "blanc"); p.peins(courbe([[-60, -40], [-20, -26], [30, -24], [50, -50], [60, -20], [0, -4], [-50, -14]]), "nuageOmbre", { dans: c });
    p.peins(courbe([[-66, -36], [-34, -62], [6, -62], [16, -46], [-6, -32], [-40, -30]]), "pierre", { bord: 2.2 }); p.peins(trait([[-40, -40], [-10, -40]], 4), "pierreSombre", { bord: 1.6, opacite: 0.7 });
    p.peins(poly([[60, -98], [88, -88], [84, -80], [60, -82]], 3), "ambre", { bord: 1.8 }); p.peins(rond(80, -83, 4, 3), "vermillon", { bord: 1.2 }); p.peins(rond(47, -95, 4.6), "cheveux", { bord: 1.2 });
  }, miroir);
}

/* Les bateaux */

/** Bateau de pêche au lamparo, étrave à droite, vu depuis le quai. Origine : milieu du bas de la coque. Largeur 640, hauteur 450. */
function chalutier(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    // mâts et haubans
    p.peins(rect(-14, -452, 12, 300, 3), "ardoiseClaire", { bord: 2 }); p.peins(rect(196, -330, 10, 190, 3), "ardoiseClaire", { bord: 2 }); p.peins(rect(-262, -300, 10, 170, 3), "ardoiseClaire", { bord: 2 });
    p.peins(union(trait([[-8, -440], [-257, -296]], 3.5), trait([[-8, -440], [201, -326]], 3.5), trait([[201, -326], [312, -196]], 3.5)), "ardoiseClaire", { bord: 1.6 });
    p.peins(poly([[-2, -448], [52, -434], [-2, -418]], 3), "vermillon", { bord: 2 }); p.peins(rect(-34, -392, 52, 9, 3), "ardoiseClaire", { bord: 1.8 });
    // guirlande de grosses ampoules
    p.peins(trait([[-257, -270], [-130, -262], [-8, -270], [100, -262], [201, -270]], 5), "ardoise", { bord: 1.8 });
    for (let i = 0; i < 9; i++) { const a = -234 + i * 52, b = -262 + Math.abs(((i * 52) % 250) - 125) * -0.03; p.halo(a, b + 26, 52, "lampe", 0.6); p.peins(rect(a - 6, b - 2, 12, 12, 2), "ardoise", { bord: 1.8 }); p.peins(rond(a, b + 26, 14, 18), "lampeVive", { bord: 2 }); p.peins(rond(a + 3, b + 32, 8, 9), "lampe", { bord: 2.4 }); }
    // passerelle
    p.peins(rect(-176, -232, 206, 130, 8), "blanc"); p.peins(rect(-30, -232, 62, 130, 6), "nuageOmbre"); p.peins(rect(-176, -150, 206, 12, 1), "azur", { bord: 2 });
    for (const [a, l] of [[-164, 44], [-110, 44], [-56, 34], [-12, 34]] as Pt[]) { p.peins(rect(a!, -212, l!, 44, 5), "rideau", { bord: 2 }); p.peins(rect(a! + 4, -208, l! - 8, 36, 3), "lampe", { bord: 2 }); p.peins(poly([[a! + 8, -174], [a! + 16, -206], [a! + 24, -206], [a! + 14, -174]], 1), "lampeVive", { bord: 1.8 }); }
    p.peins(rect(-190, -244, 234, 18, 6), "vermillon"); neige(p, -186, 40, -242, 26, 4); p.peins(rect(-60, -300, 24, 42, 4), "vermillon", { bord: 2 }); p.peins(rect(-60, -290, 24, 9, 1), "blanc", { bord: 1.8 }); neige(p, -64, -32, -298, 10, 2);
    // treuil et filets sur le pont
    p.peins(amas([[90, -140, 32], [128, -150, 34], [164, -136, 28]]), "collineProche"); for (const [a, b] of [[74, -152], [104, -160], [134, -164], [160, -146], [118, -138]] as Pt[]) p.peins(trait([[a - 14, b + 14], [a, b], [a + 16, b + 12]], 4), "feuilleSombre", { bord: 1.8, opacite: 0.7 }); p.peins(amas([[108, -172, 14], [134, -180, 17], [156, -166, 11]]), "nuage", { bord: 2.2 });
    p.peins(rond(76, -128, 17), "vermillon", { bord: 2 }); p.peins(rond(180, -130, 15), "ambre", { bord: 2 });
    // coque
    const c = courbe([[-312, -138], [-200, -124], [-40, -118], [120, -126], [236, -156], [330, -204], [316, -120], [268, -20], [220, 10], [-270, 10], [-304, -30], [-318, -100]]);
    p.peins(c, "blanc"); p.peins(poly([[-330, -52], [40, -46], [340, -80], [340, 30], [-330, 30]], 2), "tuile", { dans: c }); p.peins(poly([[-330, -58], [40, -52], [340, -88], [340, -72], [40, -38], [-330, -44]], 2), "rideau", { dans: c, bord: 2 }); p.peins(poly([[-330, 0], [340, -14], [340, 40], [-330, 40]], 1), "vermillonSombre", { dans: c }); p.peins(courbe([[-330, -110], [-296, -90], [-280, 20], [-330, 20]]), "colline", { dans: c, opacite: 0.35 });
    p.peins(trait([[-312, -134], [-200, -121], [-40, -115], [120, -123], [236, -153], [328, -200]], 12), "rideau", { bord: 2 }); p.peins(union(trait([[-308, -144], [-240, -134], [-190, -130]], 15, 9), trait([[196, -154], [262, -174], [318, -204]], 9, 15), trait([[36, -127], [70, -129], [96, -131]], 8, 6)), "nuage", { bord: 2.4 });
    p.peins(rond(262, -112, 11), "rideau", { bord: 2 }); p.peins(rond(262, -112, 5), "ardoiseSombre", { bord: 1.5 });
    // pare-battage
    for (const [a, k] of [[-236, "vermillon"], [-120, "ambre"], [20, "vermillon"], [150, "ambre"]] as [number, Couleur][]) { p.peins(rect(a - 2, -124, 4, 54, 1), "creme", { bord: 1.5 }); p.peins(rond(a, -56, 19, 23), k, { bord: 2.2 }); p.peins(rond(a + 6, -48, 11, 14), k === "ambre" ? "vermillonClair" : "vermillonSombre", { bord: 2.6, opacite: 0.8 }); p.peins(rond(a - 7, -65, 5, 7), "blanc", { bord: 1.8, opacite: 0.8 }); }
  });
}

/** Petit bateau au mouillage. Origine : milieu de la ligne d'eau. */
function barque(p: Plan, x: number, y: number, s: number, miroir = false) {
  p.en(x, y, s, () => {
    p.peins(rond(4, 12, 116, 11), "rideau", { opacite: 0.45 }); p.peins(rect(-6, -142, 7, 84, 2), "ardoiseClaire", { bord: 1.6 }); p.peins(poly([[1, -142], [36, -132], [1, -122]], 3), "citron", { bord: 1.8 });
    p.peins(rect(-46, -84, 66, 54, 6), "creme"); p.peins(rect(-36, -74, 19, 22, 3), "rideau", { bord: 1.8 }); p.peins(rect(-9, -74, 19, 22, 3), "lampe", { bord: 1.8 }); p.peins(rect(-54, -90, 82, 11, 4), "collineProche", { bord: 2 }); neige(p, -52, 26, -88, 13, 5);
    const c = courbe([[-108, -42], [-60, -34], [20, -34], [76, -42], [116, -60], [96, -8], [72, 10], [-80, 10], [-100, -10]]); p.peins(c, "menthe"); p.peins(rect(-130, -14, 260, 34, 0), "feuilleSombre", { dans: c }); p.peins(rect(-130, -24, 260, 8, 0), "blanc", { dans: c, bord: 1.8 }); p.peins(trait([[-104, -44], [-60, -38], [20, -38], [76, -46], [112, -62]], 9), "nuage", { bord: 2 }); p.peins(trait([[-122, 12], [-50, 16], [20, 11], [110, 15]], 6, 4), "cielClair", { bord: 2 });
  }, miroir);
}

/* Le hangar */

/** Poêle à bois et sa bouilloire. Origine : milieu de la base. */
function poele(p: Plan, x: number, y: number, s: number, tuyau: number) {
  p.en(x, y, s, () => {
    p.halo(0, -46, 150, "ambre", 0.8); p.peins(rect(-9, -tuyau, 18, tuyau - 96, 2), "ardoiseClaire", { bord: 2 }); p.peins(rect(-13, -132, 26, 9, 3), "pierreSombre", { bord: 2 });
    for (const a of [-34, 26]) p.peins(rect(a, -14, 10, 15, 2), "ardoiseSombre", { bord: 2 }); const f = courbe([[-46, -14], [-54, -50], [-44, -92], [0, -98], [44, -92], [54, -50], [46, -14], [0, -9]]); p.peins(f, "ardoise"); p.peins(poly([[22, -100], [60, -100], [60, -6], [18, -6], [34, -50]], 6), "ardoiseSombre", { dans: f }); p.peins(trait([[-40, -34], [-42, -60], [-34, -82]], 6, 4), "pierreSombre", { dans: f, bord: 2 });
    p.peins(rect(-28, -74, 56, 44, 9), "ardoiseSombre", { bord: 2 }); p.peins(rect(-22, -68, 44, 32, 6), "vermillon", { bord: 2 }); p.peins(courbe([[-16, -38], [-14, -52], [-6, -48], [0, -66], [8, -50], [15, -54], [16, -38]]), "lampe", { bord: 1.8 }); p.peins(rond(1, -42, 8, 6), "lampeVive", { bord: 1.8 }); p.peins(rect(-54, -102, 108, 11, 4), "pierreSombre", { bord: 2 });
    // bouilloire, à côté du tuyau
    p.peins(trait([[10, -122], [14, -142], [30, -148], [46, -142], [48, -122]], 4), "boisSombre", { bord: 1.6 }); const b = courbe([[10, -102], [8, -116], [18, -126], [40, -126], [50, -116], [48, -102]]); p.peins(b, "ambre", { bord: 2 }); p.peins(trait([[48, -112], [62, -124]], 7, 5), "ambre", { bord: 1.8 }); p.peins(rond(20, -116, 5, 4), "lampeVive", { bord: 1.6 });
  });
}

/** Moufles rouges pendues à leur cordon. Origine : le clou. */
function moufles(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(union(trait([[0, 0], [-14, 18], [-27, 32]], 4), trait([[0, 0], [16, 22], [29, 40]], 4)), "blanc", { bord: 1.5 }); p.peins(rond(0, 0, 6), "ardoiseSombre", { bord: 1.6 });
    for (const [m, a, b] of [[-1, -30, 30], [1, 31, 38]] as [number, number, number][]) p.en(a, b, 1, () => {
      const f = union(courbe([[-18, 18], [-22, 48], [-18, 72], [0, 80], [18, 72], [22, 48], [18, 18]]), rond(m * 23, 42, 9, 17, m * 0.5)); p.peins(f, "azur"); p.peins(rect(5, 10, 40, 76, 3), "tuile", { dans: f, opacite: 0.8 }); p.peins(rect(-24, 40, 48, 9, 1), "blanc", { dans: f, bord: 1.8 }); p.peins(rect(-20, 0, 40, 20, 7), "blanc", { bord: 2 }); p.peins(rect(-20, 12, 40, 8, 4), "nuageOmbre", { bord: 2 });
    });
  });
}

/** Grosse bouée au bout de sa corde. Origine : le clou. */
const flotteur = (p: Plan, x: number, y: number, r: number, l: number, c: Couleur, o: Couleur) => {
  p.peins(rond(x, y, 5), "ardoiseSombre", { bord: 1.6 }); p.peins(rect(x - 2, y, 4, l - r + 4, 1), "creme", { bord: 1.5 }); const f = rond(x, y + l, r, r * 1.12); p.peins(rect(x - 6, y + l - r * 1.32, 12, 14, 3), o, { bord: 1.8 }); p.peins(f, c); p.peins(rond(x + r * 0.42, y + l + r * 0.3, r * 0.74, r * 0.95), o, { dans: f, opacite: 0.7 }); p.peins(rond(x - r * 0.36, y + l - r * 0.44, r * 0.2, r * 0.28, 0.5), "blanc", { bord: 1.9, opacite: 0.85 });
};

/** Lanterne ronde, sans inscription. Origine : le crochet. */
const lampion = (p: Plan, x: number, y: number, s: number) => p.en(x, y, s, () => {
  p.halo(0, 44, 120, "lampe", 0.6); p.peins(rect(-2, 0, 4, 18, 1), "boisSombre", { bord: 1.4 }); const f = rond(0, 46, 30, 28); p.peins(f, "vermillonClair"); p.peins(rond(-4, 46, 17, 19), "lampe", { dans: f, bord: 6 }); for (const b of [33, 46, 59]) p.peins(trait([[-34, b], [0, b + 3], [34, b]], 3), "vermillon", { dans: f, bord: 1.5, opacite: 0.7 }); p.peins(union(rect(-15, 14, 30, 8, 3), rect(-14, 71, 28, 8, 3)), "boisSombre", { bord: 1.8 });
});

/** Hangar de planches rouges, toit chargé de neige, porte ouverte sur le poêle. Origine : coin bas gauche. */
function hangar(p: Plan, x: number, y: number, s: number, l: number) {
  p.en(x, y, s, () => {
    const H = 262; p.peins(poly([[-26, 10], [l + 20, 10], [l + 20, -8], [0, -8]], 6), "colline", { opacite: 0.4 });
    const m = rect(0, -H, l, H + 4, 2); p.peins(m, "vermillonSombre"); const pl: Forme[] = []; for (let a = 30; a < l; a += 34) pl.push(rect(a, -H, 4, H, 1)); p.peins(union(...pl), "boisSombre", { opacite: 0.45, bord: 1.8 }); p.peins(rect(0, -H, l, 46, 0), "boisSombre", { opacite: 0.4, bord: 6 }); p.peins(union(rect(-4, -H, 18, H + 4, 2), rect(l - 14, -H, 18, H + 4, 2)), "bois");
    // porte coulissante ouverte
    p.peins(rect(30, -226, 204, 230, 3), "bois"); const f = rect(42, -214, 180, 218, 2); p.peins(f, "boisSombre"); p.peins(rect(42, -36, 180, 42, 0), "bois", { dans: f }); p.halo(112, -80, 170, "lampe", 0.5);
    p.peins(rect(152, -158, 66, 9, 2), "boisClair", { bord: 2 }); for (const [i, c] of (["azur", "citron", "menthe"] as const).entries()) p.peins(rect(156 + i * 20, -182, 15, 25, 3), c, { bord: 1.8 }); poele(p, 118, -6, 1.02, 206);
    p.peins(rect(210, -222, 58, 224, 2), "bois"); p.peins(union(rect(218, -214, 42, 96, 2), rect(218, -108, 42, 100, 2)), "boisClair", { bord: 2 }); p.peins(rect(24, -234, 256, 11, 3), "ardoise", { bord: 2 });
    // fenêtre éclairée
    const F = 398; p.peins(rect(F - 10, -206, 132, 112, 4), "boisClair"); p.peins(rect(F, -196, 112, 92, 2), "lampe"); p.peins(rond(F + 50, -146, 40, 32), "lampeVive", { bord: 9 }); p.peins(union(rect(F + 53, -196, 7, 92, 1), rect(F, -154, 112, 7, 1)), "boisClair", { bord: 2 }); p.halo(F + 56, -150, 120, "lampe", 0.35); neige(p, F - 16, F + 128, -92, 15, 6);
    moufles(p, 324, -182, 0.92);
    if (l > 640) { flotteur(p, 574, -204, 31, 74, "vermillon", "vermillonSombre"); flotteur(p, 636, -204, 27, 118, "ambre", "vermillonClair"); }
    // cheminée et fumée
    const c = l * 0.66; p.peins(rect(c, -H - 226, 40, 130, 3), "pierreSombre"); p.peins(rect(c + 26, -H - 226, 14, 130, 2), "ardoise", { bord: 2, opacite: 0.7 }); neige(p, c - 6, c + 46, -H - 222, 15, 3);
    // toit : la tôle dépasse sous la neige
    p.peins(poly([[-44, -H + 14], [l + 44, -H + 14], [l + 34, -H - 14], [-34, -H - 14]], 3), "ardoiseClaire"); const t = poly([[-52, -H - 4], [l + 52, -H - 4], [l - 30, -H - 156], [30, -H - 156]], 30); p.peins(t, "nuage"); p.peins(poly([[-70, -H - 62], [l + 70, -H - 46], [l + 70, -H + 20], [-70, -H + 20]], 1), "nuageOmbre", { dans: t, bord: 6 });
    neige(p, -52, l + 52, -H + 6, 34, 9); for (const [u, v, k] of [[0.16, -122, 60], [0.42, -84, 84], [0.78, -104, 66]] as [number, number, number][]) p.peins(trait([[l * u - k, -H + v + 6], [l * u, -H + v - 5], [l * u + k, -H + v + 4]], 9, 4), "nuageOmbre", { bord: 2.4 });
    const r = hasard(8); for (let a = -34; a < l + 40; a += 21 + r() * 24) { const k = 16 + r() * 30; p.peins(poly([[a - 5, -H + 8], [a + 6, -H + 8], [a + 1, -H + 12 + k]], 2), r() > 0.4 ? "cielClair" : "blanc", { bord: 1.8 }); }
    lampion(p, 322, -H + 4, 0.76);
  });
}

const fumee = (p: Plan, x: number, y: number, s: number) => p.en(x, y, s, () => p.peins(amas([[0, -14, 15], [12, -40, 20], [2, -72, 25], [24, -104, 30], [60, -128, 26]]), "blanc", { opacite: 0.92, bord: 4 }));

/* Sur le quai */

/** Poisson entier, tête à gauche. Longueur 200. */
function poisson(p: Plan, x: number, y: number, s: number, dos: Couleur, flanc: Couleur, nageoire: Couleur, t: number) {
  const c = Math.cos(t), d = Math.sin(t), T = (f: Forme): Forme => f.map((l) => l.map(([u, v]): Pt => [u * c - v * d, u * d + v * c]));
  p.en(x, y, s, () => {
    p.peins(T(union(courbe([[62, 0], [84, -10], [112, -38], [106, 0], [114, 36], [84, 12]]), courbe([[-34, -26], [0, -52], [44, -32], [36, -14]]))), nageoire); const f = T(courbe([[-100, 4], [-76, -22], [-26, -38], [32, -26], [80, -6], [80, 8], [30, 24], [-28, 32], [-76, 20]])); p.peins(f, dos); p.peins(T(courbe([[-110, 8], [-60, 2], [0, 6], [90, 2], [80, 40], [-30, 50], [-90, 34]])), flanc, { dans: f });
    p.peins(T(trait([[-48, -26], [-39, 0], [-48, 22]], 5, 5)), nageoire, { dans: f, bord: 2 }); p.peins(T(courbe([[-30, 4], [-2, 0], [6, 12], [-14, 18]])), nageoire, { bord: 2, opacite: 0.85 }); p.peins(T(rond(-70, -6, 9)), "blanc", { bord: 1.6 }); p.peins(T(rond(-71, -6, 4.5)), "cheveux", { bord: 1 });
  });
}

function crabe(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    for (const m of [-1, 1]) {
      for (const [a, b] of [[-2, 4], [12, 22], [26, 38]] as Pt[]) p.peins(trait([[m * 46, a], [m * 82, a - 12], [m * 100, b]], 11, 6), "vermillonSombre", { bord: 2 });
      p.peins(trait([[m * 46, -14], [m * 78, -30], [m * 74, -58]], 14, 13), "vermillonSombre"); p.peins(union(rond(m * 72, -72, 22, 18, m * -0.5), rond(m * 58, -88, 9, 16, m * 0.5), rond(m * 84, -90, 9, 15, m * 0.2)), "vermillon"); p.peins(rect(m * 18 - 3, -48, 6, 22, 2), "vermillonSombre", { bord: 1.6 }); p.peins(rond(m * 18, -50, 7), "cheveux", { bord: 1.6 });
    }
    const f = courbe([[-62, -2], [-46, -30], [0, -40], [46, -30], [62, -2], [40, 28], [0, 36], [-40, 28]]); p.peins(f, "vermillon"); p.peins(rond(-10, -18, 36, 13, -0.15), "vermillonClair", { dans: f }); p.peins(union(rond(-24, 10, 5), rond(24, 10, 5), rond(0, 16, 5)), "vermillonSombre", { bord: 2, opacite: 0.8 });
  });
}

/** Caisse vue un peu de dessus. `garni` dessine le contenu avant la face avant. */
function caisse(p: Plan, x: number, y: number, s: number, genre: "bois" | "bleue", glace: boolean, garni?: () => void, sol = true) {
  p.en(x, y, s, () => {
    if (sol) ombre(p, 14, 2, 166, 17); const B = genre === "bois"; p.peins(poly([[-140, -96], [140, -96], [118, -156], [-118, -156]], 8), B ? "bois" : "tuile"); const f = poly([[-124, -100], [124, -100], [106, -146], [-106, -146]], 6); p.peins(f, glace ? "cielBas" : "boisSombre");
    if (glace) { const r = hasard(31); for (let v = -146; v < -96; v += 17) for (let u = -120; u < 120; u += 30) { const [a, b, t] = [u + r() * 26, v + r() * 14, 7 + r() * 7]; p.peins(poly([[a - t, b + t * 0.4], [a - t * 0.2, b - t * 0.8], [a + t, b - t * 0.2], [a + t * 0.4, b + t * 0.8]], 3), r() > 0.5 ? "blanc" : "cielClair", { dans: f, bord: 1.8 }); } }
    garni?.();
    if (B) { p.peins(rect(-142, -100, 284, 102, 5), "boisClair"); p.peins(union(rect(-142, -70, 284, 9, 2), rect(-142, -36, 284, 9, 2)), "boisSombre", { bord: 2, opacite: 0.75 }); p.peins(union(rect(-142, -100, 24, 102, 4), rect(118, -100, 24, 102, 4)), "bois"); }
    else { p.peins(rect(-142, -100, 284, 102, 10), "azur"); p.peins(rect(-142, -30, 284, 32, 8), "tuile"); p.peins(rect(-146, -104, 292, 18, 7), "cielClair"); for (const a of [-104, -52, 52, 104]) p.peins(rect(a - 5, -80, 10, 50, 3), "tuile", { bord: 2, opacite: 0.8 }); p.peins(rect(-30, -74, 60, 19, 9), "rideau", { bord: 2 }); }
  });
}

/** Boules de verre dans leur filet. Origine : milieu de la base. */
function boules(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    ombre(p, 10, 2, 168, 17);
    for (const [a, b, r, c, o] of [[-86, -58, 60, "menthe", "collineProche"], [76, -52, 54, "azur", "tuile"], [-4, -120, 50, "feuilleClaire", "feuille"]] as [number, number, number, Couleur, Couleur][]) {
      const f = rond(a, b, r); p.peins(f, o); p.peins(rond(a - r * 0.1, b - r * 0.12, r * 0.86), c, { dans: f }); p.peins(rond(a + r * 0.24, b + r * 0.36, r * 0.46, r * 0.32, -0.5), "cielBas", { dans: f, opacite: 0.55, bord: 6 });
      for (const m of [-1, 1]) for (const k of [-0.55, 0, 0.55]) p.peins(trait([[a + (k - m * 0.75) * r, b - r], [a + k * r * 1.24, b], [a + (k + m * 0.75) * r, b + r]], 5), "paille", { dans: f, bord: 1.7 });
      p.peins(rond(a - r * 0.42, b - r * 0.48, r * 0.2, r * 0.12, -0.7), "blanc", { bord: 2 }); p.peins(rond(a, b - r + 3, 11, 8), "boisClair", { bord: 2 });
    }
    p.peins(trait([[60, -4], [120, -12], [168, 2], [132, 14], [96, 2], [150, -14], [206, 4]], 9), "paille", { bord: 2 });
  });
}

/** Pains de glace empilés. Origine : milieu de la base. */
function glace(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    ombre(p, 12, 2, 150, 16); p.peins(rect(-136, -20, 272, 13, 3), "boisClair"); for (const a of [-108, -10, 88]) p.peins(rect(a, -10, 24, 13, 2), "bois", { bord: 2 });
    for (const [a, b, l] of [[-126, -20, 122], [4, -20, 118], [-62, -100, 122]] as [number, number, number][]) {
      p.peins(poly([[a, b - 74], [a + l, b - 74], [a + l + 16, b - 94], [a + 18, b - 94]], 4), "blanc"); p.peins(poly([[a + l, b - 74], [a + l + 16, b - 94], [a + l + 16, b - 16], [a + l, b]], 3), "tuile"); const f = rect(a, b - 76, l, 76, 5); p.peins(f, "ciel"); p.peins(poly([[a + 14, b], [a + 58, b - 80], [a + 84, b - 80], [a + 40, b]], 1), "cielBas", { dans: f }); p.peins(poly([[a + 62, b], [a + 100, b - 80], [a + 108, b - 80], [a + 72, b]], 1), "blanc", { dans: f, bord: 2 }); p.peins(rect(a, b - 77, l, 7, 2), "blanc", { bord: 2 }); for (const [u, v] of [[0.2, -54], [0.82, -26], [0.62, -58]] as Pt[]) p.peins(rond(a + l * u, b + v, 4), "blanc", { bord: 1.5 });
    }
  });
}

/** Tas de neige et sa pelle. Origine : milieu de la base. */
function tas(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    ombre(p, 14, 2, 214, 24); p.peins(rond(-20, -40, 196, 84), "colline", { opacite: 0.26, bord: 12 }); p.peins(trait([[54, -58], [120, -262]], 13), "boisClair", { bord: 2.2 }); p.peins(trait([[59, -60], [124, -258]], 4), "bois", { bord: 1.6 }); p.peins(trait([[92, -274], [148, -256]], 17), "corail");
    const f = union(courbe([[-186, 4], [-164, -48], [-112, -78], [-66, -134], [-6, -152], [52, -124], [92, -76], [150, -52], [184, 4], [0, 12]])); p.peins(f, "nuage"); p.peins(courbe([[30, -150], [100, -90], [200, -50], [200, 24], [-40, 24], [40, -20], [64, -70]]), "nuageOmbre", { dans: f }); p.peins(courbe([[92, -76], [160, -50], [200, 20], [70, 24], [120, -20]]), "colline", { dans: f, opacite: 0.3, bord: 6 }); for (const [a, b, l] of [[-112, -40, 30], [-46, -88, 36], [-20, -36, 40]] as [number, number, number][]) p.peins(trait([[a - l, b + 5], [a, b - 4], [a + l, b + 3]], 7, 3), "nuageOmbre", { bord: 2.4 });
  });
}

/** Bitte d'amarrage et son cordage. Origine : milieu de la base. */
function bitte(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => { ombre(p, 8, 0, 66, 11); p.peins(poly([[-30, 0], [30, 0], [22, -66], [-22, -66]], 5), "ardoiseClaire"); p.peins(rect(4, -66, 22, 66, 3), "ardoise", { bord: 2, opacite: 0.8 }); p.peins(rect(-42, -84, 84, 24, 10), "ardoise"); for (const b of [-22, -34, -46]) p.peins(trait([[-31, b], [0, b + 6], [31, b]], 10), "paille", { bord: 2 }); neige(p, -40, 40, -80, 15, 7); });
}

export const scene: Scene = {
  dessine({ ciel, lointain, sujet, avant }, format) {
    const L = format === "paysage", { w, h } = ciel;
    // hz : horizon ; E : bord du quai
    const hz = L ? 470 : 660, E = L ? 806 : 1110;

    /* ciel froid, clair, doré près de l'horizon */
    ciel.peins(bande(w, -20, hz + 20), "ciel"); ciel.peins(rect(-20, hz * 0.34, w + 40, hz, 0), "cielClair", { bord: 18, opacite: 0.9 }); ciel.peins(rect(-20, hz * 0.62, w + 40, hz, 0), "cielBas", { bord: 18, opacite: 0.9 }); ciel.halo(L ? 1080 : 660, hz - 90, L ? 460 : 400, "creme", 0.95);
    if (L) { nuage(ciel, 250, 128, 0.72); nuage(ciel, 1020, 104, 0.56, true); } else { nuage(ciel, 250, 214, 0.82); nuage(ciel, 800, 340, 0.6, true); }
    montagnes(lointain, hz + 6, L ? [[-60, 330], [70, 250], [170, 316], [290, 206], [420, 312], [520, 268], [640, 344], [770, 238], [900, 332], [1010, 286], [1130, 364], [1260, 300], [1400, 380], [1860, 390]] : [[-60, 520], [60, 440], [160, 508], [300, 388], [430, 512], [540, 452], [650, 530], [780, 436], [920, 530], [1140, 470]], 0.62);
    // rive d'en face
    lointain.peins(courbe([[-80, hz + 20], [-60, hz - 26], [w * 0.2, hz - 34], [w * 0.45, hz - 20], [w * 0.75, hz - 30], [w + 80, hz - 24], [w + 80, hz + 20]]), "nuageOmbre"); lointain.peins(rect(-20, hz - 6, w + 40, 12, 2), "colline", { bord: 2.4 });
    for (const [x, k] of (L ? [[30, 0.62], [74, 0.78], [420, 0.6], [456, 0.76], [498, 0.62], [706, 0.7], [742, 0.56], [980, 0.74], [1020, 0.6]] : [[20, 0.7], [62, 0.86], [330, 0.66], [372, 0.82], [560, 0.7], [600, 0.58]]) as Pt[]) sapin(lointain, x, hz - 10, k);
    for (const [x, k, c] of (L ? [[180, 0.66, "tuileRouge"], [272, 0.58, "mur"], [592, 0.6, "boisClair"], [858, 0.64, "tuileRouge"], [930, 0.5, "mur"]] : [[150, 0.72, "tuileRouge"], [248, 0.62, "mur"], [470, 0.66, "boisClair"]]) as [number, number, Couleur][]) maison(lointain, x, hz - 6, k, c);

    /* eau */
    lointain.peins(rect(-20, hz, w + 40, E - hz + 30, 0), "azur"); lointain.peins(rect(-20, hz, w + 40, (E - hz) * 0.3, 0), "tuile", { bord: 10, opacite: 0.85 }); lointain.peins(rect(-20, hz + (E - hz) * 0.62, w + 40, E - hz, 0), "rideau", { bord: 16, opacite: 0.6 });
    { const r = hasard(21); for (let i = 0; i < (L ? 34 : 30); i++) { const t = r(), y = hz + 16 + t * t * (E - hz - 30), l = 16 + t * 46, x = r() * (L ? 1240 : w); lointain.peins(trait([[x - l, y], [x, y - 3 - t * 4], [x + l, y]], 3 + t * 4, 2), i % 3 ? "cielClair" : "blanc", { opacite: 0.75, bord: 2 }); } }
    // plaques de glace
    for (const [x, y, r] of (L ? [[90, 640, 74], [214, 700, 56], [1010, 560, 46]] : [[150, 800, 62], [68, 872, 74], [560, 760, 50], [690, 830, 60]]) as [number, number, number][]) { const f = (d: number) => poly([[x - r, y + d], [x - r * 0.6, y - r * 0.2 + d], [x + r * 0.3, y - r * 0.24 + d], [x + r, y - r * 0.05 + d], [x + r * 0.5, y + r * 0.2 + d], [x - r * 0.4, y + r * 0.18 + d]], 6); lointain.peins(f(8), "colline"); lointain.peins(f(0), "nuage"); }
    // jetée et phare
    { const [x, y] = L ? [1030, hz + 34] : [700, hz + 52]; lointain.peins(poly([[x - 74, y + 12], [w + 20, y + 26], [w + 20, y - 12], [x - 58, y - 12]], 6), "pierre"); lointain.peins(rect(x - 60, y - 20, w, 14, 6), "nuage"); phare(lointain, x - 12, y - 14, L ? 1.0 : 1.12); }
    barque(sujet, L ? 1010 : 196, L ? 652 : 806, L ? 0.86 : 0.9, true);

    /* terre-plein qui file à droite, second hangar */
    if (L) { sujet.peins(poly([[1080, E + 10], [1168, hz + 96], [w + 40, hz + 96], [w + 40, E + 40]], 4), "pierre"); sujet.peins(poly([[1100, E + 10], [1180, hz + 88], [w + 40, hz + 88], [w + 40, E + 40]], 4), "nuage"); }
    else { sujet.peins(poly([[560, E + 10], [640, hz + 150], [w + 40, hz + 150], [w + 40, E + 40]], 4), "pierre"); sujet.peins(poly([[582, E + 10], [654, hz + 142], [w + 40, hz + 142], [w + 40, E + 40]], 4), "nuage"); }

    /* bateau, puis le quai qui en cache le bas */
    chalutier(sujet, L ? 560 : 318, E + (L ? 22 : 20), L ? 1.22 : 0.9);
    const quai = rect(-20, E, w + 40, h - E + 20, 0); sujet.peins(quai, "nuageOmbre");
    neige(sujet, -30, L ? 1130 : 600, E + 10, 20, 12);
    // creux et bosses, traces de pas vers le hangar
    for (const [a, b, r] of (L ? [[0.14, 0.77, 330], [0.52, 0.81, 420], [0.86, 0.85, 380], [0.3, 0.9, 470], [0.74, 0.94, 460], [0.06, 1, 330], [0.5, 1.01, 420]] : [[0.24, 0.645, 330], [0.8, 0.735, 320], [0.2, 0.755, 340], [0.62, 0.81, 380], [0.14, 0.87, 350], [0.8, 0.92, 360], [0.3, 0.985, 420]]) as [number, number, number][]) { sujet.peins(rond(w * a + 14, h * b + r * 0.03, r, r * 0.1), "cielClair", { opacite: 0.6, bord: 9 }); sujet.peins(rond(w * a, h * b - r * 0.02, r, r * 0.1), "nuage", { bord: 6 }); }
    { const P: Pt[] = L ? [[800, 1180], [858, 1130], [906, 1090], [966, 1052], [1026, 1018], [1096, 990], [1166, 964], [1238, 942], [1312, 926]] : [[486, 1900], [520, 1830], [556, 1762], [590, 1694], [624, 1628], [654, 1564], [682, 1502], [708, 1442], [730, 1386], [748, 1336]]; for (const [i, [x, y]] of P.entries()) { const k = (y - hz) / (h - hz) * 1.1; sujet.peins(rond(x + (i % 2 ? 15 : -15) * k, y, 20 * k, 11 * k, L ? -0.5 : -1.1), "colline", { opacite: 0.5, bord: 2.4 }); } }

    // bois de sapins derrière le hangar
    const bois = (x1: number, x2: number, y: number, s: number) => { for (let i = 0, x = x1; x < x2; x += 46 * s * 0.8, i++) sapin(sujet, x, y - (i % 2) * 14, s * (1 + ((i * 7) % 5) * 0.08)); };
    if (L) { bois(1268, 1840, 576, 1.75); hangar(sujet, 1204, 930, 1.12, 690); fumee(sujet, 1204 + 1.12 * (690 * 0.66 + 18), 930 - 1.12 * 498, 0.9); }
    else { bois(694, 1090, 934, 1.75); hangar(sujet, 612, 1330, 1.0, 560); fumee(sujet, 612 + 560 * 0.66 + 18, 1330 - 498, 0.9); }
    for (const [x, y, s, m] of (L ? [[700, 150, 1.0, 0], [838, 92, 0.76, 1], [470, 96, 0.7, 0]] : [[560, 160, 1.15, 0], [700, 96, 0.84, 1], [500, 292, 1.05, 0]]) as [number, number, number, number][]) mouette(ciel, x, y, s, !!m);

    /* premier plan */
    const poissons = () => { poisson(avant, -44, -132, 0.86, "corail", "rose", "vermillon", -0.12); poisson(avant, 58, -122, 0.86, "ardoiseClaire", "nuageOmbre", "ardoise", -0.1); };
    const pile = (x: number, y: number, k: number) => { caisse(avant, x, y, k, "bois", false); caisse(avant, x + 10, y - 96 * k, k * 0.94, "bois", false, undefined, false); }, crabes = () => crabe(avant, 0, -140, 1.05);
    if (L) {
      bitte(avant, 134, 900, 1.05); mouettePosee(avant, 134, 802, 0.92); tas(avant, 968, 992, 0.86); caisse(avant, 330, 1010, 0.92, "bleue", true, poissons); caisse(avant, 640, 1010, 0.92, "bois", true, crabes);
      boules(avant, 210, 1170, 0.86); glace(avant, 1330, 1126, 0.92); pile(1622, 1080, 0.86);
    } else {
      bitte(avant, 150, 1226, 1.1); caisse(avant, 440, 1396, 0.88, "bois", true, crabes); caisse(avant, 230, 1530, 0.96, "bleue", true, poissons); pile(880, 1524, 0.84); mouettePosee(avant, 900, 1322, 0.78, true);
      tas(avant, 512, 1672, 0.82); boules(avant, 236, 1790, 0.92); glace(avant, 806, 1702, 0.94);
    }
    // quelques flocons
    { const r = hasard(77); for (let i = 0; i < (L ? 46 : 52); i++) avant.peins(rond(r() * w, r() * (E - 20), 3 + r() * 4.5), "blanc", { bord: 2, opacite: 0.9 }); }
    allege([ciel, lointain, sujet, avant]);
  },
};
