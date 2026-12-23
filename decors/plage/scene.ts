/** Petite plage en plein été. Le train longe la digue, un îlot planté de pins au large, une cabane de bois ouverte sur le sable. Aucune écriture. */
import { amas, courbe, lisse, poly, rect, rond, trait, union, type Forme, type Pt } from "../lib/formes.ts";
import { bande, buisson, feuillage, nuage } from "../lib/objets.ts";
import type { Couleur } from "../lib/palette.ts";
import type { Plan } from "../lib/plan.ts";
import { allege, type Scene } from "../lib/scene.ts";

/** Anneau : le contour intérieur tourne à l'envers, il reste donc vide. */
const anneau = (x: number, y: number, r: number, e: number): Forme => [rond(x, y, r)[0]!, [...rond(x, y, r - e)[0]!].reverse()];
const VERTS: [Couleur, Couleur, Couleur] = ["feuilleSombre", "feuille", "feuilleClaire"];

/* Au loin */

/** Grand nuage d'été, posé sur l'horizon. Origine : milieu de la base. */
function cumulus(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    const f = union(amas([[-190, -34, 50], [-120, -70, 72], [-50, -128, 84], [28, -186, 88], [84, -112, 86], [160, -58, 62], [220, -26, 40], [-10, -60, 90]]), rect(-236, -40, 490, 60, 20));
    p.peins(f, "nuage");
    p.peins(amas([[-150, -14, 46], [-70, -26, 58], [30, -34, 66], [130, -14, 52], [210, 0, 34]]), "nuageOmbre", { dans: f, opacite: 0.85 });
    p.peins(union(trait([[-64, -108], [-36, -84], [-2, -90]], 12, 5), trait([[36, -150], [66, -122], [104, -130]], 12, 5)), "nuageOmbre", { dans: f, opacite: 0.8 });
  });
}

/** Pin penché par le vent. Origine : pied du tronc. */
function pin(p: Plan, x: number, y: number, s: number, miroir = false) {
  p.en(x, y, s, () => {
    p.peins(union(trait([[0, 6], [8, -50], [-8, -100], [16, -150]], 17, 9), trait([[0, -76], [40, -98], [62, -100]], 8, 5), trait([[-4, -100], [-34, -122]], 7, 4)), "boisSombre", { bord: 2 });
    for (const r of [[[42, -108, 17], [66, -114, 21], [90, -106, 16]], [[-62, -126, 16], [-38, -134, 21], [-14, -128, 17]], [[-22, -164, 19], [6, -178, 26], [38, -170, 22], [60, -160, 15]]] as [number, number, number][][]) feuillage(p, r, VERTS);
  }, miroir);
}

/** Îlot rocheux. Origine : milieu, au ras de l'eau. */
function ilot(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(0, 8, 214, 20), "rideau", { opacite: 0.4 });
    const roc = courbe([[-172, 6], [-160, -42], [-118, -66], [-92, -112], [-30, -128], [34, -120], [78, -92], [112, -52], [150, -36], [166, 6], [60, 14], [-60, 14]]);
    pin(p, -78, -106, 0.9, true); pin(p, 52, -108, 0.82);
    p.peins(roc, "pierre");
    p.peins(courbe([[20, -130], [92, -100], [180, -30], [180, 30], [40, 30], [60, -40]]), "pierreSombre", { dans: roc });
    p.peins(union(poly([[-150, -6], [-124, -52], [-84, -58], [-98, -8]], 8), poly([[-64, -20], [-50, -90], [-8, -98], [2, -34]], 8)), "pierreClaire", { dans: roc, opacite: 0.9 });
    feuillage(p, [[-104, -104, 20], [-74, -118, 26], [-34, -126, 28], [8, -126, 27], [46, -114, 23], [76, -94, 16]], VERTS);
    pin(p, -14, -136, 1.05);
    p.peins(poly([[186, 10], [194, -26], [216, -38], [236, -14], [246, 10]], 8), "pierre"); p.peins(poly([[216, 12], [218, -40], [250, -10], [250, 12]], 4), "pierreSombre", { opacite: 0.8 });
    p.peins(union(trait([[-196, 8], [-130, 13], [-60, 7], [20, 14], [100, 8], [178, 13]], 9, 6), trait([[182, 12], [214, 9], [262, 13]], 7, 4)), "blanc", { bord: 2 });
  });
}

/** Barque de pêche. Origine : milieu de la ligne d'eau. */
function barque(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(4, 10, 108, 11), "rideau", { opacite: 0.38 });
    p.peins(rect(-4, -120, 6, 64, 2), "boisSombre", { bord: 1.6 }); p.peins(poly([[4, -120], [44, -108], [4, -94]], 3), "citron", { bord: 2 });
    p.peins(rect(-34, -78, 58, 50, 6), "blanc"); p.peins(rect(-24, -68, 16, 20, 3), "rideau", { bord: 1.8 }); p.peins(rect(-2, -68, 16, 20, 3), "rideau", { bord: 1.8 }); p.peins(rect(-40, -84, 70, 11, 4), "corail", { bord: 2 });
    const coque = courbe([[-104, -40], [-60, -32], [20, -32], [74, -40], [110, -56], [92, -8], [70, 10], [-78, 10], [-96, -10]]);
    p.peins(coque, "blanc"); p.peins(rect(-120, -12, 240, 34, 0), "vermillon", { dans: coque }); p.peins(rect(-120, -20, 240, 7, 0), "rideau", { dans: coque, bord: 1.8 });
    p.peins(trait([[-118, 10], [-50, 14], [20, 9], [104, 13]], 7, 4), "blanc", { bord: 2 });
  });
}

const mouette = (p: Plan, x: number, y: number, s: number) => p.en(x, y, s, () => {
  p.peins(union(trait([[-46, -10], [-22, -20], [0, 0]], 6, 11), trait([[0, 0], [24, -22], [50, -16]], 11, 5), rond(2, 3, 15, 8, 0.2)), "blanc", { bord: 2 });
  p.peins(union(rond(-45, -10, 6, 4), rond(49, -16, 6, 4)), "ardoiseClaire", { bord: 1.4 }); p.peins(poly([[15, 3], [25, 8], [14, 9]], 1), "ambre", { bord: 1.2 });
});

/** Petit train de la côte, deux voitures vues de côté. Le même que celui du quai de gare. Origine : milieu, au niveau des rails. */
function petitTrain(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(union(trait([[-150, -128], [-122, -146], [-146, -164]], 4), trait([[-172, -166], [-118, -166]], 4)), "ardoiseClaire", { bord: 1.4 });
    p.peins(rect(-10, -96, 20, 74, 2), "ardoiseSombre");
    for (const m of [-1, 1]) {
      const g = m < 0 ? -258 : 6, f = poly([[g, -18], [g + 252, -18], [g + 252, -106], [g + (m < 0 ? 252 : 238), -122], [g + (m < 0 ? 14 : 0), -122], [g, -106]], 9);
      for (const a of [40, 78, 176, 214]) p.peins(rond(g + a, -10, 12), "ardoiseSombre", { bord: 2 });
      p.peins(rect(g + 8, -26, 236, 14, 3), "ardoise", { bord: 2 });
      p.peins(f, "creme"); p.peins(rect(g - 4, -58, 262, 44, 0), "menthe", { dans: f }); p.peins(rect(g - 4, -28, 262, 14, 0), "collineProche", { dans: f, bord: 2 }); p.peins(rect(g - 4, -63, 262, 8, 0), "vermillonClair", { dans: f, bord: 1.8 });
      p.peins(rect(g + 26, -129, 200, 11, 4), "pierre", { bord: 2 });
      for (const a of [12, 84, 118, 200]) p.peins(rect(g + a, -104, 40 - (a === 118 ? 6 : 0), 34, 5), "rideau", { bord: 2 });
      for (const a of [12, 84, 118, 200]) p.peins(poly([[g + a + 8, -70], [g + a + 20, -104], [g + a + 30, -104], [g + a + 18, -70]], 1), "cielClair", { opacite: 0.7, bord: 1.6 });
      for (const a of [57, 157]) { p.peins(rect(g + a, -106, 22, 84, 4), "blanc", { bord: 2 }); p.peins(rect(g + a + 5, -100, 12, 32, 3), "rideau", { bord: 1.5 }); }
    }
    p.peins(rond(252, -48, 6, 8), "lampeVive", { bord: 1.6 }); p.peins(rond(-252, -48, 5, 7), "corail", { bord: 1.6 });
  });
}

function maison(p: Plan, x: number, y: number, s: number, toit: Couleur) {
  p.en(x, y, s, () => {
    p.peins(rect(-80, -78, 160, 88, 4), "creme"); for (const a of [-54, 14]) p.peins(rect(a, -56, 40, 32, 4), "tuile", { bord: 2 });
    p.peins(poly([[-106, -74], [106, -74], [64, -134], [-64, -134]], 10), toit); p.peins(rect(-70, -140, 140, 11, 5), toit === "tuile" ? "rideau" : "vermillonSombre", { opacite: 0.7, bord: 2 });
  });
}

/** Petite camionnette. Origine : milieu, sur la chaussée. */
function camionnette(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(poly([[-62, -12], [-62, -46], [-50, -78], [54, -78], [62, -70], [62, -12]], 9), "citron"); p.peins(rect(-62, -26, 124, 14, 3), "ambre", { bord: 2 });
    p.peins(poly([[-52, -46], [-42, -70], [-20, -70], [-20, -46]], 4), "rideau", { bord: 2 }); p.peins(rect(-12, -70, 28, 24, 4), "rideau", { bord: 2 }); p.peins(rect(24, -70, 28, 24, 4), "rideau", { bord: 2 });
    for (const a of [-36, 36]) { p.peins(rond(a, -10, 14), "ardoiseSombre", { bord: 2 }); p.peins(rond(a, -10, 6), "pierreClaire", { bord: 1.6 }); }
    p.peins(rond(-60, -32, 5, 6), "blanc", { bord: 1.5 });
  });
}

/* Sur le sable */

/** Bouée rayée. Origine : centre. */
function bouee(p: Plan, x: number, y: number, r: number, c: Couleur, ombre: Couleur) {
  p.en(x, y, r / 50, () => {
    const f = anneau(0, 0, 50, 27);
    p.peins(f, "blanc");
    for (let i = 0; i < 4; i++) { const t = (i * Math.PI) / 2 + 0.35, q = (d: number, k: number): Pt => [Math.cos(t + d) * k, Math.sin(t + d) * k]; p.peins(poly([q(-0.36, 16), q(-0.36, 60), q(0, 66), q(0.36, 60), q(0.36, 16)], 1), c, { dans: f, bord: 2 }); }
    p.peins([rond(6, 7, 54)[0]!, [...rond(-4, -5, 47)[0]!].reverse()], ombre, { dans: f, opacite: 0.4, bord: 2 });
    p.peins(trait([[-37, -14], [-28, -28], [-14, -37]], 5, 3), "blanc", { opacite: 0.75, bord: 1.6 });
  });
}

const lampion = (p: Plan, x: number, y: number, s: number, c: Couleur, ombre: Couleur) => p.en(x, y, s, () => {
  const f = rond(0, 0, 22, 20);
  p.peins(rect(-2, -34, 4, 16, 1), "boisSombre", { bord: 1.2 }); p.peins(f, c, { bord: 2 }); p.peins(rond(13, 5, 13, 20), ombre, { dans: f, opacite: 0.55, bord: 2 });
  p.peins(union(rect(-10, -23, 20, 6, 2), rect(-9, 17, 18, 6, 2)), "boisSombre", { bord: 1.4 });
});

/** Cabane de plage : estrade, toit de roseaux, comptoir à sirops. Origine : milieu du bas, au sol. Hauteur : 420. */
function cabane(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(poly([[-250, 0], [262, 0], [300, 26], [-280, 26]], 10), "sableOmbre");
    for (const a of [-222, -80, 66, 204]) p.peins(rect(a, -36, 20, 40, 3), "boisSombre");
    p.peins(rect(-238, -34, 476, 16, 2), "boisSombre", { opacite: 0.8 });
    // fond ouvert : la fenêtre donne sur la mer
    p.peins(rect(-212, -272, 424, 224, 4), "bois"); p.peins(rect(-212, -272, 424, 58, 3), "boisSombre", { opacite: 0.75, bord: 6 });
    for (let a = -190; a < 210; a += 38) p.peins(rect(a, -250, 4, 200, 1), "boisSombre", { opacite: 0.4, bord: 1.8 });
    p.peins(rect(-186, -206, 116, 84, 4), "boisClair"); p.peins(rect(-177, -197, 98, 66, 3), "cielClair", { bord: 2 }); p.peins(rect(-177, -162, 98, 31, 2), "azur", { bord: 2 }); p.peins(rect(-131, -198, 6, 68, 1), "boisClair", { bord: 1.6 });
    // étagère de sirops
    p.peins(rect(0, -150, 196, 10, 2), "boisClair", { bord: 2 });
    for (const [i, c] of (["corail", "menthe", "citron", "azur", "rose", "feuilleClaire"] as const).entries()) { const X = 20 + i * 31; p.peins(union(rect(X - 11, -188, 22, 38, 6), rect(X - 5, -202, 10, 18, 2)), c, { bord: 1.8 }); p.peins(rect(X - 7, -208, 14, 9, 3), "blanc", { bord: 1.4 }); p.peins(rect(X - 7, -182, 4, 24, 2), "blanc", { opacite: 0.65, bord: 1.2 }); }
    // estrade
    p.peins(rect(-244, -56, 488, 26, 5), "boisClair"); p.peins(rect(-244, -40, 488, 10, 3), "bois", { opacite: 0.7, bord: 2 });
    // table basse et coussins
    p.peins(union(rect(-168, -84, 10, 32, 2), rect(-84, -84, 10, 32, 2)), "boisSombre", { bord: 2 }); p.peins(rect(-184, -94, 124, 14, 5), "ambre"); p.peins(rond(-196, -60, 24, 9), "corail", { bord: 2 }); p.peins(rond(-48, -60, 24, 9), "azur", { bord: 2 });
    p.peins(poly([[-146, -120], [-108, -120], [-116, -96], [-138, -96]], 4), "cielClair", { bord: 1.8 }); p.peins(amas([[-137, -122, 9], [-127, -132, 12], [-117, -122, 9]]), "blanc", { bord: 1.8 }); p.peins(rond(-126, -139, 8, 5), "corail", { bord: 1.6 });
    // comptoir
    p.peins(rect(6, -122, 188, 68, 4), "boisClair"); for (let a = 28; a < 190; a += 27) p.peins(rect(a, -114, 4, 58, 1), "bois", { bord: 1.6, opacite: 0.8 }); p.peins(rect(-4, -132, 208, 15, 5), "creme");
    p.peins(poly([[146, -132], [184, -132], [178, -158], [152, -158]], 4), "blanc", { bord: 1.8 }); p.peins(amas([[156, -160, 9], [168, -168, 11], [176, -158, 8]]), "blanc", { bord: 1.8 }); p.peins(rond(167, -173, 9, 6), "citron", { bord: 1.6 });
    for (const a of [-222, -34, 204]) { p.peins(rect(a, -290, 18, 236, 3), "boisClair"); p.peins(rect(a + 11, -290, 7, 236, 2), "bois", { bord: 1.8 }); }
    // rideau court, sans un mot : des vagues blanches
    for (let i = 0; i < 6; i++) {
      const X = -204 + i * 68, f = poly([[X, -286], [X + 64, -286], [X + 63, -222 + (i % 2) * 3], [X + 1, -224]], 4);
      p.peins(f, "rideau"); p.peins(union(trait([[X - 6, -240], [X + 14, -252], [X + 32, -240], [X + 50, -252], [X + 70, -240]], 7)), "blanc", { dans: f, bord: 1.8 });
    }
    // toit de roseaux
    const toit = poly([[-282, -276], [282, -276], [214, -398], [-214, -398]], 14);
    p.peins(toit, "paille"); p.peins(poly([[70, -270], [290, -270], [220, -404], [110, -404]], 4), "boisClair", { dans: toit, opacite: 0.45 });
    for (let i = -9; i < 10; i++) p.peins(trait([[i * 23, -394], [i * 30, -282]], 4), "boisClair", { dans: toit, opacite: 0.7, bord: 1.6 });
    for (const b of [-358, -318]) p.peins(rect(-290, b, 580, 7, 1), "bois", { dans: toit, opacite: 0.65, bord: 1.8 });
    p.peins(poly([...Array.from({ length: 39 }, (_, i): Pt => [-284 + i * 14.95, i % 2 ? -258 : -272]), [284, -290], [-284, -290]], 3), "boisClair");
    p.peins(rect(-226, -412, 452, 24, 10), "bois"); p.peins(rect(-220, -409, 440, 8, 4), "boisClair", { bord: 2 });
    for (const [i, a] of [-250, -150, -50, 50, 150, 250].entries()) lampion(p, a, -232, 1, i % 2 ? "creme" : "vermillon", i % 2 ? "ambre" : "vermillonSombre");
    // paravent de roseaux, bouées
    const natte = poly([[222, 6], [330, 14], [306, -206], [212, -212]], 4);
    p.peins(natte, "paille"); for (let i = 1; i < 8; i++) p.peins(trait([[212 + i * 12, -212], [222 + i * 13.5, 12]], 3.5), "boisClair", { dans: natte, bord: 1.4 }); for (const b of [-160, -84, -14]) p.peins(rect(200, b, 140, 6, 1), "bois", { dans: natte, bord: 1.6 });
    bouee(p, -258, -44, 46, "corail", "vermillon"); bouee(p, -232, -166, 33, "azur", "tuile");
    // marche
    p.peins(rect(-52, -26, 108, 16, 3), "boisClair"); p.peins(union(rect(-46, -12, 12, 18, 2), rect(38, -12, 12, 18, 2)), "bois"); p.peins(rect(-66, -8, 136, 16, 4), "boisClair"); p.peins(rect(-66, 1, 136, 8, 2), "bois", { opacite: 0.8, bord: 2 });
  });
}

/** Parasol planté de biais. Origine : le pied, dans le sable. */
function parasol(p: Plan, x: number, y: number, s: number, c: Couleur, ombre: Couleur) {
  p.en(x, y, s, () => {
    const A = -0.2, R = ([a, b]: Pt): Pt => [a * Math.cos(A) - b * Math.sin(A), a * Math.sin(A) + b * Math.cos(A)], H = -300, rx = 216, ry = 138;
    const m = (u: number, t: number): Pt => R([rx * u * Math.sin(t), H - ry * Math.cos(t)]), U = [-1, -0.8, -0.32, 0.32, 0.8, 1], q = Math.PI / 2;
    p.peins(trait([R([0, 14]), R([0, H - 60])], 13), "blanc"); p.peins(trait([R([4, 14]), R([4, H - 60])], 5), "pierreClaire", { bord: 1.8 });
    p.peins([rond(0, 0, rx - 4, 32)[0]!.map(([a, b]) => R([a, b + H + 4]))], ombre);
    p.peins(trait([R([0, H + 32]), R([0, H - 30])], 11), "pierreClaire", { bord: 2 });
    for (let i = 0; i < 5; i++) {
      const [a, b] = [U[i]!, U[i + 1]!], n = 10, g = Array.from({ length: n + 1 }, (_, k) => m(a, (k / n) * q)), d = Array.from({ length: n + 1 }, (_, k) => m(b, q - (k / n) * q));
      const bas = R([(rx * (a + b)) / 2, H + 26 * Math.sqrt(1 - ((a + b) / 2) ** 2)]);
      p.peins(poly([...g, bas, ...d], 3), i % 2 ? "blanc" : c);
      if (i > 2) p.peins(poly([...g, bas, ...d], 3), i % 2 ? "nuageOmbre" : ombre, { opacite: i % 2 ? 0.9 : 0.65 });
    }
    p.peins(trait([m(-0.5, 0.9), m(-0.52, 0.62), m(-0.5, 0.4)], 9, 4), "vermillonClair", { opacite: 0.9, bord: 2 });
    p.peins(rond(...R([0, H - ry - 6]), 10, 12), ombre, { bord: 2 });
    p.peins(amas([[-20, 8, 13], [0, 4, 17], [20, 9, 12]]), "sableClair");
  });
}

/** Serviette étalée. Origine : milieu. */
function serviette(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    const L = (t: number, u: number): Pt => [-178 + 46 * (1 - u) + (310 + 0 * u) * t, -46 + 92 * u + 7 * Math.sin(t * 7)], q = (a: number, b: number) => poly([...Array.from({ length: 9 }, (_, i) => L(a + ((b - a) * i) / 8, 0)), ...Array.from({ length: 9 }, (_, i) => L(b - ((b - a) * i) / 8, 1))], 3), f = q(0, 1);
    p.en(4, 8, 1, () => p.peins(f, "sableOmbre"));
    for (let i = 0; i < 12; i++) for (const [t, d] of [[0, -9], [1, 9]] as Pt[]) { const [a, b] = L(t, 0.04 + i * 0.084); p.peins(trait([[a, b], [a + d, b + 2]], 4), "blanc", { bord: 1.2 }); }
    p.peins(f, "azur"); for (const [a, b] of [[0.08, 0.14], [0.19, 0.34], [0.39, 0.45], [0.66, 0.72], [0.77, 0.92]] as Pt[]) p.peins(q(a, b), a === 0.19 || a === 0.77 ? "blanc" : "citron", { bord: 2 });
    p.peins(poly([L(0, 0.86), L(0.5, 0.86), L(1, 0.86), L(1, 1.1), L(0, 1.1)], 2), "rideau", { dans: f, opacite: 0.22, bord: 2 });
  });
}

/** Chapeau de paille. Origine : milieu du bord. */
const chapeau = (p: Plan, x: number, y: number, s: number) => p.en(x, y, s, () => {
  p.peins(rond(0, 0, 92, 22, -0.03), "boisClair"); p.peins(rond(-2, -4, 90, 20, -0.03), "paille");
  const f = courbe([[-50, -6], [-48, -40], [-28, -66], [0, -72], [28, -66], [48, -40], [50, -6], [0, 6]]);
  p.peins(f, "paille"); p.peins(poly([[14, -80], [60, -70], [60, 10], [24, 10]], 6), "boisClair", { dans: f, opacite: 0.6 });
  p.peins(poly([[-60, -28], [0, -20], [60, -28], [60, -6], [0, 4], [-60, -6]], 6), "vermillon", { dans: f });
  for (const a of [-46, -58]) p.peins(trait([[-40, a + 4], [0, a + 10], [40, a + 4]], 3), "boisClair", { dans: f, opacite: 0.8, bord: 1.3 });
});

/** Glacière, un chapeau posé dessus. Origine : milieu du bas. */
function glaciere(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(10, 0, 118, 16), "sableOmbre");
    p.peins(rect(-92, -104, 184, 106, 12), "rideau"); p.peins(rect(56, -104, 36, 106, 10), "nuitBas", { opacite: 0.55 }); p.peins(rect(-92, -62, 184, 16, 1), "azur", { bord: 2 });
    p.peins(union(trait([[-100, -96], [-112, -50], [-100, -40]], 9), trait([[100, -96], [112, -50], [100, -40]], 9)), "pierre", { bord: 2 });
    p.peins(rect(-102, -136, 204, 38, 12), "blanc"); p.peins(rect(-102, -112, 204, 14, 5), "nuageOmbre"); p.peins(rect(-16, -114, 32, 24, 5), "corail", { bord: 2 });
    chapeau(p, -6, -142, 0.95);
  });
}

/** Pastèque entière et sa tranche. Origine : milieu du bas. */
function pasteque(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(8, 0, 66, 11), "sableOmbre");
    const f = rond(0, -48, 54, 50);
    p.peins(f, "feuille"); for (const a of [-44, -17, 14, 42]) p.peins(trait([[a * 0.25, -98], [a * 0.95 - 4, -74], [a * 1.08 + 4, -48], [a * 0.95 - 4, -22], [a * 0.25, 2]], 11), "feuilleSombre", { dans: f, bord: 2 });
    p.peins(rond(-24, -72, 11, 7, -0.6), "feuilleClaire", { bord: 2 }); p.peins(trait([[0, -96], [6, -112], [20, -114]], 5, 3), "bois", { bord: 1.5 });
  });
}

/** Ballon de plage. Origine : milieu du bas. */
function ballon(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(12, 0, 62, 11), "sableOmbre");
    const f = rond(0, -56, 56);
    p.peins(f, "blanc");
    const quartier = (a: number, b: number): Forme => { const o: Pt = [-12, -76], c = (t: number): Pt => [Math.cos(t) * 64, -56 + Math.sin(t) * 64]; return poly([...lisse([o, [(o[0] + c(a)[0]) / 2 + Math.sin(a) * 9, (o[1] + c(a)[1]) / 2 - Math.cos(a) * 9], c(a)]), c((a + b) / 2), ...lisse([c(b), [(o[0] + c(b)[0]) / 2 + Math.sin(b) * 9, (o[1] + c(b)[1]) / 2 - Math.cos(b) * 9], o])], 1); };
    for (const [i, c] of (["corail", "citron", "azur"] as const).entries()) p.peins(quartier(0.3 + i * 2.094, 1.347 + i * 2.094), c, { dans: f, bord: 2 });
    p.peins([rond(4, -50, 62)[0]!, [...rond(-10, -66, 56)[0]!].reverse()], "colline", { dans: f, opacite: 0.35 }); p.peins(rond(-12, -76, 9), "blanc", { bord: 1.8 });
  });
}

function crabe(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(4, 34, 92, 13), "sableOmbre");
    for (const m of [-1, 1]) {
      for (const [a, b] of [[-2, 4], [12, 22], [26, 38]] as Pt[]) p.peins(trait([[m * 46, a], [m * 82, a - 12], [m * 100, b]], 11, 6), "vermillonSombre", { bord: 2 });
      p.peins(trait([[m * 46, -14], [m * 78, -30], [m * 74, -58]], 14, 13), "vermillonSombre");
      p.peins(union(rond(m * 72, -72, 22, 18, m * -0.5), rond(m * 58, -88, 9, 16, m * 0.5), rond(m * 84, -90, 9, 15, m * 0.2)), "vermillon");
      p.peins(rect(m * 18 - 3, -48, 6, 22, 2), "vermillonSombre", { bord: 1.6 }); p.peins(rond(m * 18, -50, 7), "cheveux", { bord: 1.6 });
    }
    const f = courbe([[-62, -2], [-46, -30], [0, -40], [46, -30], [62, -2], [40, 28], [0, 36], [-40, 28]]);
    p.peins(f, "vermillon"); p.peins(rond(-10, -18, 36, 13, -0.15), "vermillonClair", { dans: f }); p.peins(union(rond(-24, 10, 5), rond(24, 10, 5), rond(0, 16, 5)), "vermillonSombre", { bord: 2, opacite: 0.8 });
  });
}

/** Coquillage en éventail. Origine : la charnière, en bas. */
function coquillage(p: Plan, x: number, y: number, s: number, c: Couleur, cote: Couleur) {
  p.en(x, y, s, () => {
    p.peins(rond(4, 2, 40, 8), "sableOmbre");
    const f = union(poly([[-10, 2], [10, 2], [40, -34], [-40, -34]], 5), ...[-32, -16, 0, 16, 32].map((a) => rond(a, -36 - (32 - Math.abs(a)) * 0.45, 12)));
    p.peins(f, c); for (const a of [-24, -8, 8, 24]) p.peins(trait([[a * 0.2, -4], [a, -50 + Math.abs(a) * 0.3]], 3, 4), cote, { dans: f, bord: 1.5 }); p.peins(rect(-14, -6, 28, 10, 4), cote, { bord: 1.8 });
  });
}

const etoile = (p: Plan, x: number, y: number, s: number) => p.en(x, y, s, () => {
  const f = poly(Array.from({ length: 10 }, (_, i): Pt => { const t = (i * Math.PI) / 5 - 1.35, r = i % 2 ? 19 : 46; return [Math.cos(t) * r, Math.sin(t) * r * 0.8]; }), 9);
  p.en(4, 6, 1, () => p.peins(f, "sableOmbre")); p.peins(f, "ambre"); for (let i = 0; i < 5; i++) { const t = (i * Math.PI * 2) / 5 - 1.35; p.peins(rond(Math.cos(t) * 20, Math.sin(t) * 16, 3.5), "lampeVive", { bord: 1.3 }); } p.peins(rond(0, 0, 4), "lampeVive", { bord: 1.3 });
});

/** Seau et pelle d'enfant. Origine : milieu du bas. */
function seau(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(10, 0, 58, 10), "sableOmbre");
    p.peins(trait([[-40, -78], [-24, -118], [24, -118], [40, -78]], 6), "blanc", { bord: 1.8 });
    const f = poly([[-42, -80], [42, -80], [30, 2], [-30, 2]], 7);
    p.peins(f, "citron"); p.peins(poly([[14, -84], [48, -84], [36, 6], [8, 6]], 3), "ambre", { dans: f, opacite: 0.75 }); p.peins(rect(-47, -88, 94, 14, 6), "ambre", { bord: 2 }); p.peins(rect(-46, -48, 92, 11, 1), "corail", { dans: f, bord: 2 });
    p.peins(trait([[66, 0], [84, -84]], 9), "corail", { bord: 2 }); p.peins(trait([[70, -92], [100, -84]], 11), "vermillon", { bord: 2 }); p.peins(amas([[52, 2, 12], [70, -4, 17], [88, 3, 11]]), "sableClair");
  });
}

/** Touffe d'herbes de dune et liserons roses. Origine : milieu du bas. */
function dune(p: Plan, x: number, y: number, s: number, miroir = false) {
  p.en(x, y, s, () => {
    for (const [i, [a, b, h]] of ([[-90, -60, 150], [-60, -34, 190], [-30, -26, 160], [0, 14, 214], [32, 40, 176], [64, 90, 196], [92, 130, 140], [-10, -70, 126], [50, 128, 112]] as [number, number, number][]).entries())
      p.peins(trait([[a, 0], [a + (b - a) * 0.3, -h * 0.6], [b, -h]], 17, 5), i % 3 === 0 ? "feuilleSombre" : i % 3 === 1 ? "feuille" : "feuilleClaire", { bord: 2.2 });
    buisson(p, 0, 14, 0.9, ["feuilleSombre", "feuille", "feuilleClaire"]);
    for (const [a, b, k] of [[-78, -46, 1], [-14, -80, 1.15], [52, -34, 1.05], [96, -10, 0.85], [-34, -14, 0.9]] as [number, number, number][]) { p.peins(union(...Array.from({ length: 5 }, (_, i) => { const t = (i * 6.283) / 5 + a; return rond(a + Math.cos(t) * 11 * k, b + Math.sin(t) * 10 * k, 12 * k); })), "rose", { bord: 2 }); p.peins(rond(a, b, 9 * k), "blanc", { bord: 2 }); p.peins(rond(a, b, 4 * k), "citron", { bord: 1.4 }); }
  }, miroir);
}

export const scene: Scene = {
  dessine({ ciel, lointain, sujet, avant }, format) {
    const L = format === "paysage", { w, h } = ciel, hz = L ? 440 : 590;

    // ciel d'été
    ciel.peins(bande(w, -20, hz + 40), "ciel");
    ciel.peins(courbe([[-60, hz * 0.5], [w * 0.3, hz * 0.42], [w * 0.7, hz * 0.54], [w + 60, hz * 0.44], [w + 60, hz + 120], [-60, hz + 120]]), "cielClair", { opacite: 0.75, bord: 14 });
    ciel.peins(courbe([[-60, hz * 0.8], [w * 0.4, hz * 0.76], [w + 60, hz * 0.82], [w + 60, hz + 120], [-60, hz + 120]]), "cielBas", { opacite: 0.85, bord: 14 });
    if (L) { cumulus(ciel, 700, hz + 8, 1.12); nuage(ciel, 230, 170, 0.8); nuage(ciel, 1190, 150, 0.72, true); mouette(ciel, 480, 130, 0.95); mouette(ciel, 590, 80, 0.7); }
    else { cumulus(ciel, 478, hz + 8, 1.0); nuage(ciel, 270, 196, 0.98); nuage(ciel, 850, 170, 0.66, true); mouette(ciel, 520, 250, 0.9); mouette(ciel, 620, 200, 0.66); }

    // mer : du bleu profond au large jusqu'au vert d'eau du bord. `rive` : la ligne du rivage, de la digue à la gauche de l'image
    const rive: Pt[] = L ? [[880, 548], [1010, 590], [1050, 650], [930, 735], [700, 800], [430, 846], [160, 905], [-80, 930]] : [[470, 668], [600, 726], [640, 800], [560, 890], [420, 960], [240, 1012], [80, 1066], [-80, 1090]];
    const bord = (dx: number, dy: number): Pt[] => lisse(rive.map(([x, y], i): Pt => { const k = i / (rive.length - 1), o = 0.45 + 0.55 * Math.min(1, k * 2); return [x + dx * o, Math.max(hz + 6, y + dy * o)]; }));
    const eau = (dx: number, dy: number): Forme => poly([[-80, hz], [rive[0]![0] + dx * 0.45, hz], ...bord(dx, dy)], 1);
    sujet.peins(bande(w, hz + (L ? 90 : 60), h + 20), "sable");
    const mer = rect(-20, hz, w + 40, (L ? 240 : 230), 0);
    lointain.peins(mer, "azur"); lointain.peins(rect(-20, hz, w + 40, L ? 44 : 50, 0), "rideau", { opacite: 0.55, bord: 5 }); lointain.peins(rect(-20, hz + 30, w + 40, L ? 50 : 56, 0), "tuile", { opacite: 0.5, bord: 9 });
    for (const [d, c, o] of [[34, "sableOmbre", 1], [10, "blanc", 1], [-10, "ciel", 1]] as [number, Couleur, number][]) sujet.peins(eau(d * 0.5, d), c, { opacite: o });
    sujet.peins(eau(-14, -34), "menthe", { opacite: 0.5, bord: 6 }); sujet.peins(eau(-60, -84), "azur", { bord: 9 });
    sujet.peins(eau(-190, L ? -196 : -250), "tuile", { opacite: 0.42, bord: 12 }); sujet.peins(rect(-20, hz, rive[0]![0] + 40, L ? 46 : 54, 0), "rideau", { opacite: 0.62, bord: 6 });
    // écume qui avance
    for (const [d, e, o] of [[-46, 7, 0.95], [-104, 6, 0.8]] as [number, number, number][]) { const l = bord(d * 0.6, d); for (let i = 6; i + 13 < l.length; i += 17) sujet.peins(trait(l.slice(i, i + 13).filter((_, k) => k % 3 === 0), e, 3), "blanc", { opacite: o, bord: 2.2 }); }
    // vaguelettes
    const large = L ? [[90, 520], [170, 566], [640, 512], [760, 552], [90, 640], [400, 600], [560, 560], [860, 600], [60, 740], [440, 690]] : [[70, 690], [330, 700], [430, 740], [90, 770], [320, 800], [470, 810], [60, 880], [270, 890], [400, 860], [130, 960]];
    for (const [i, [x, y]] of (large as Pt[]).entries()) { const k = 0.7 + ((y - hz) / (L ? 400 : 480)) * 0.7; sujet.peins(trait([[x - 34 * k, y], [x - 17 * k, y - 9 * k], [x, y], [x + 17 * k, y - 9 * k], [x + 34 * k, y]], 6 * k, 4 * k), i % 3 ? "cielClair" : "blanc", { opacite: 0.85, bord: 2 }); }
    ilot(sujet, L ? 370 : 236, hz + (L ? 32 : 40), L ? 1.02 : 0.86);
    barque(sujet, L ? 236 : 214, L ? 676 : 846, L ? 0.92 : 0.84);

    // cap boisé, village, voie ferrée sur la digue
    const X0 = L ? 850 : 466, y0 = hz + 14, H = L ? 128 : 124;
    lointain.peins(courbe([[X0 - 60, hz + 10], [X0 + 60, hz - 40], [X0 + 240, hz - (L ? 120 : 96)], [w * (L ? 0.72 : 0.78), hz - (L ? 210 : 190)], [w * 0.9, hz - (L ? 250 : 236)], [w + 90, hz - 260], [w + 90, hz + 60], [X0, hz + 60]]), "collineProche");
    lointain.peins(courbe([[X0 + 130, hz + 10], [X0 + (L ? 400 : 300), hz - 84], [w * 0.88, hz - (L ? 140 : 130)], [w + 90, hz - 176], [w + 90, hz + 60], [X0 + 100, hz + 60]]), "feuille", { opacite: 0.75 });
    for (const [x, y, s, t] of (L ? [[1240, hz - 64, 0.56, "tuileRouge"], [1420, hz - 112, 0.6, "tuile"], [1585, hz - 96, 0.66, "tuileRouge"], [1730, hz - 150, 0.62, "tuile"]] : [[760, hz - 74, 0.5, "tuile"], [890, hz - 116, 0.56, "tuileRouge"], [1010, hz - 84, 0.6, "tuile"]]) as [number, number, number, Couleur][]) maison(lointain, x, y, s, t);
    for (let x = X0 + 60, i = 0; x < w + 90; x += L ? 104 : 88, i++) buisson(lointain, x, hz + 14, 0.36 + (i % 3) * 0.07);
    for (const x of L ? [930, 1210, 1490, 1770] : [545, 770, 995]) { lointain.peins(rect(x - 5, hz - 194, 10, 190, 2), "ardoiseClaire", { bord: 1.8 }); lointain.peins(union(rect(x - 6, hz - 184, 46, 6, 2), rect(x - 26, hz - 198, 52, 6, 2)), "ardoiseClaire", { bord: 1.5 }); }
    lointain.peins(trait([[X0 + 50, hz - 172], [w + 40, hz - 172]], 3), "ardoiseClaire", { bord: 1.2, opacite: 0.8 });
    // talus de la voie, puis la route côtière
    lointain.peins(rect(X0 + 24, hz - 26, w, 60, 6), "sableOmbre"); lointain.peins(rect(X0 + 24, hz - 28, w, 6, 2), "bois", { bord: 1.8 });
    petitTrain(sujet, L ? 1180 : 748, hz - 24, L ? 0.92 : 0.78);
    sujet.peins(rect(X0 + 4, hz - 14, w, 40, 6), "ardoiseClaire"); sujet.peins(rect(X0 + 4, hz - 14, w, 5, 1), "blanc", { bord: 1.6 });
    if (L) camionnette(sujet, 1590, hz + 6, 0.9);
    // digue de béton, garde-corps, escalier
    const mur = poly([[X0, y0 - 14], [w + 30, y0 - 14], [w + 30, y0 + H], [X0 + 150, y0 + H * 0.86], [X0 - 40, y0 + H * 0.52]], 4);
    sujet.peins(mur, "pierreClaire"); sujet.peins(poly([[X0 - 60, y0 + 54], [w + 40, y0 + 54], [w + 40, y0 + H + 10], [X0 - 60, y0 + H + 10]], 1), "pierre", { dans: mur, opacite: 0.5 });
    for (let x = X0 + 66, i = 0; x < w + 30; x += 92, i++) sujet.peins(rect(x, y0 + 10, 4, H, 1), "pierreSombre", { dans: mur, opacite: 0.4, bord: 1.8 });
    sujet.peins(rect(X0 - 20, y0 + 52, w, 4, 1), "pierreSombre", { dans: mur, opacite: 0.4, bord: 1.8 });
    sujet.peins(rect(X0 - 12, y0 - 18, w - X0 + 50, 20, 4), "sableClair"); sujet.peins(rect(X0 - 12, y0 - 2, w - X0 + 50, 6, 1), "pierreSombre", { opacite: 0.5, bord: 2 });
    for (let x = X0 + 6; x < w + 30; x += 46) sujet.peins(rect(x, y0 - 50, 6, 36, 2), "blanc", { bord: 1.6 });
    sujet.peins(union(rect(X0, y0 - 52, w, 6, 2), rect(X0, y0 - 35, w, 5, 2)), "blanc", { bord: 1.6 });
    // des pins cachent le virage de la voie
    pin(sujet, X0 + 34, hz - 4, L ? 0.92 : 0.8, true); buisson(sujet, X0 + 26, hz + 14, L ? 0.42 : 0.36); buisson(sujet, X0 + (L ? 92 : 78), hz + 14, 0.27);
    const ex = L ? 1130 : 606;
    for (let i = 0; i < 6; i++) { sujet.peins(rect(ex - 40 - i * 3, y0 + 2 + i * 19, 80 + i * 6, 22, 2), "pierre", { bord: 2 }); sujet.peins(rect(ex - 40 - i * 3, y0 + 2 + i * 19, 80 + i * 6, 10, 2), "blanc", { bord: 2 }); }
    for (let x = X0 + (L ? 340 : 240), i = 0; x < w + 60; x += 120, i++) buisson(sujet, x, y0 + H + 14, 0.3 + (i % 2) * 0.08);

    // sable : creux et bosses
    for (const [a, b, r] of (L ? [[0.72, 0.76, 210], [0.33, 0.86, 170], [0.86, 0.9, 200], [0.5, 0.97, 190]] : [[0.62, 0.56, 150], [0.3, 0.82, 190], [0.76, 0.86, 170], [0.4, 0.95, 200]]) as [number, number, number][]) { sujet.peins(rond(w * a, h * b, r, r * 0.13), "sableClair", { opacite: 0.75, bord: 6 }); sujet.peins(rond(w * a + 40, h * b + r * 0.12, r * 0.8, r * 0.05), "sableOmbre", { opacite: 0.35, bord: 5 }); }
    if (L) {
      cabane(sujet, 1476, 836, 0.98);
      avant.peins(rond(880, 1006, 250, 40), "sableOmbre", { opacite: 0.9 }); serviette(avant, 836, 1010, 1.0); parasol(avant, 690, 992, 1.06, "corail", "vermillon"); pasteque(avant, 560, 1044, 0.84);
      glaciere(avant, 1122, 1000, 0.86); ballon(avant, 1190, 1130, 0.95); crabe(avant, 1420, 1010, 0.86); seau(avant, 372, 1012, 0.86);
      etoile(avant, 1300, 930, 0.62); coquillage(avant, 960, 1130, 0.86, "rose", "corail"); coquillage(avant, 250, 1096, 0.9, "blanc", "sableOmbre"); coquillage(avant, 1590, 990, 0.7, "vermillonClair", "vermillon");
      dune(avant, 76, 1206, 1.05); dune(avant, 1700, 1210, 1.2, true);
    } else {
      cabane(sujet, 772, 1036, 0.9);
      avant.peins(rond(500, 1448, 240, 38), "sableOmbre", { opacite: 0.9 }); serviette(avant, 520, 1452, 1.06); parasol(avant, 366, 1428, 1.0, "corail", "vermillon"); pasteque(avant, 256, 1500, 0.9);
      glaciere(avant, 792, 1350, 1.0); crabe(avant, 806, 1580, 1.0); ballon(avant, 604, 1236, 0.8); seau(avant, 330, 1690, 1.0);
      etoile(avant, 556, 1610, 0.75); coquillage(avant, 610, 1756, 1.0, "rose", "corail"); coquillage(avant, 160, 1620, 0.8, "blanc", "sableOmbre"); coquillage(avant, 940, 1450, 0.75, "vermillonClair", "vermillon");
      dune(avant, 70, 1924, 1.25); dune(avant, 990, 1930, 1.35, true);
    }
    allege([ciel, lointain, sujet, avant]);
  },
};
