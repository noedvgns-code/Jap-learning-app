/** Quai d'une petite gare de campagne, fin d'après-midi. Le train arrive, l'horloge marque quatre heures et demie. Aucune écriture. */
import { amas, courbe, poly, rect, rond, trait, union, type Forme, type Pt } from "../lib/formes.ts";
import { buisson, feuillage, nuage } from "../lib/objets.ts";
import type { Couleur } from "../lib/palette.ts";
import type { Plan } from "../lib/plan.ts";
import { allege, type Scene } from "../lib/scene.ts";

/** Face avant du train, en centimètres. Origine : milieu, au niveau des rails. */
function motrice(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(union(trait([[-34, -398], [6, -432], [-22, -462]], 5), trait([[34, -398], [-6, -432], [22, -462]], 5), trait([[-52, -464], [52, -464]], 6)), "ardoiseClaire", { bord: 1.8 });
    p.peins(rect(-66, -408, 132, 34, 7), "pierre"); p.peins(rect(20, -406, 46, 32, 5), "pierreSombre", { opacite: 0.6 });
    p.peins(union(rect(-88, -44, 44, 44, 8), rect(44, -44, 44, 44, 8)), "ardoiseSombre"); p.peins(rect(-104, -96, 208, 62, 12), "ardoise");
    const caisse = poly([[-120, -78], [120, -78], [120, -336], [98, -388], [-98, -388], [-120, -336]], 24);
    p.peins(caisse, "creme"); p.peins(rect(-130, -206, 260, 140, 0), "menthe", { dans: caisse }); p.peins(rect(-130, -112, 260, 50, 0), "collineProche", { dans: caisse });
    p.peins(rect(-130, -214, 260, 13, 0), "vermillonClair", { dans: caisse, bord: 2 });
    p.peins(poly([[-124, -400], [-104, -400], [-100, -60], [-124, -60]], 4), "sableOmbre", { dans: caisse, opacite: 0.55 });
    // girouette : un trait de lumière, pas de mot
    p.peins(rect(-50, -378, 100, 32, 7), "ardoiseSombre", { bord: 2 }); p.peins(rond(-32, -362, 8), "corail", { bord: 1.4 }); p.peins(rect(-14, -367, 50, 9, 4), "ambre", { bord: 1.4 });
    // pare-brise
    const vitre = rect(-102, -334, 204, 104, 16);
    p.peins(vitre, "rideau"); p.peins(rect(-104, -290, 208, 64, 0), "tuile", { dans: vitre, bord: 5 });
    p.peins(union(poly([[-84, -226], [-40, -338], [-6, -338], [-50, -226]], 2), poly([[34, -226], [78, -338], [92, -338], [48, -226]], 2)), "cielClair", { dans: vitre, opacite: 0.6, bord: 2 });
    p.peins(rect(-5, -336, 10, 108, 2), "creme", { bord: 2 }); p.peins(union(trait([[-58, -230], [-30, -274]], 4), trait([[58, -230], [30, -274]], 4)), "ardoiseSombre", { bord: 1.3 });
    // feux
    for (const a of [-82, 82]) { p.halo(a, -166, 96, "lampe", 0.75); p.peins(rect(a - 27, -184, 54, 34, 14), "blanc", { bord: 2 }); p.peins(rond(a, -167, 13), "lampeVive", { bord: 1.8 }); p.peins(rond(a, -167, 7), "blanc", { bord: 1.4 }); }
    p.peins(rect(-28, -96, 56, 22, 6), "ardoiseSombre", { bord: 2 }); p.peins(rect(-12, -92, 24, 26, 4), "pierre", { bord: 1.8 });
  });
}

/** Distributeur de boissons, en demi-centimètres. Origine : milieu de la base. */
function distributeur(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(poly([[-112, 0], [112, 0], [40, 34], [-190, 34]], 10), "bois", { opacite: 0.32 });
    p.peins(rect(-108, -370, 216, 366, 12), "corail"); p.peins(rect(-108, -366, 24, 358, 8), "vermillon", { opacite: 0.75 }); p.peins(rect(-100, -364, 196, 10, 5), "vermillonClair", { bord: 2 });
    p.halo(4, -270, 170, "lampeVive", 0.45);
    const vit = rect(-76, -344, 168, 186, 7); p.peins(vit, "cielClair"); p.peins(rect(-76, -344, 168, 24, 5), "lampeVive", { bord: 2 });
    const tons: [Couleur, Couleur][] = [["feuille", "blanc"], ["azur", "blanc"], ["ambre", "vermillon"], ["bois", "creme"], ["citron", "feuille"], ["rose", "blanc"], ["vermillon", "blanc"], ["menthe", "rideau"]];
    for (let e = 0; e < 3; e++) {
      const b = -278 + e * 56;
      for (let i = 0; i < 5; i++) {
        const X = -58 + i * 33, [c, o] = tons[(i + e * 3) % 8]!;
        if (e === 1) { p.peins(rect(X - 11, b - 32, 22, 32, 4), c, { bord: 1.5 }); p.peins(rond(X, b - 15, 6), o, { bord: 1.2 }); }
        else { p.peins(union(rect(X - 10, b - 31, 20, 31, 5), rect(X - 5, b - 38, 10, 12, 2)), c, { bord: 1.5 }); p.peins(rect(X - 10, b - 21, 20, 10, 1), o, { bord: 1.2 }); p.peins(rect(X - 6, b - 43, 12, 7, 2), "blanc", { bord: 1.2 }); }
      }
      p.peins(rect(-76, b, 168, 11, 2), "blanc", { bord: 1.8 });
      for (let i = 0; i < 5; i++) p.peins(rect(-66 + i * 33, b + 3, 16, 6, 2), e === 2 ? "vermillon" : "azur", { bord: 1.1 });
    }
    p.peins(poly([[-46, -158], [16, -344], [44, -344], [-18, -158]], 2), "blanc", { dans: vit, opacite: 0.3, bord: 2 });
    p.peins(rect(30, -146, 62, 58, 6), "blanc", { bord: 2 }); p.peins(rect(40, -136, 24, 16, 3), "ardoise", { bord: 1.5 }); p.peins(rect(74, -138, 6, 24, 2), "ardoiseSombre", { bord: 1.2 }); p.peins(rond(52, -104, 7), "ambre", { bord: 1.4 });
    p.peins(rect(-76, -136, 90, 38, 6), "vermillonClair", { bord: 2 }); for (const a of [-54, -30, -6]) p.peins(rond(a, -117, 9), "creme", { bord: 1.6 });
    p.peins(rect(-76, -74, 168, 44, 8), "ardoise"); p.peins(rect(-68, -56, 152, 20, 4), "ardoiseSombre", { bord: 2 });
    p.peins(rect(-104, -12, 208, 14, 3), "ardoiseClaire");
  });
}

/** Banc de bois et ses deux coussins. Origine : milieu, au sol. */
function banc(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(poly([[-190, 2], [186, 2], [110, 34], [-290, 34]], 12), "bois", { opacite: 0.32 });
    for (const a of [-160, 142]) { p.peins(rect(a, -186, 18, 100, 4), "bois"); p.peins(rect(a + 4, -74, 18, 62, 4), "boisSombre"); }
    for (const b of [-192, -148]) { p.peins(rect(-190, b, 380, 32, 7), "boisClair"); p.peins(rect(-186, b + 22, 372, 9, 3), "bois", { bord: 2 }); }
    p.peins(poly([[-178, -112], [178, -112], [200, -74], [-200, -74]], 6), "boisClair"); p.peins(trait([[-188, -94], [188, -94]], 4), "bois", { bord: 1.8 });
    for (const [a, c, o] of [[-90, "azur", "tuile"], [90, "citron", "ambre"]] as [number, Couleur, Couleur][]) {
      const f = courbe([[a - 66, -110], [a, -118], [a + 66, -110], [a + 76, -92], [a, -84], [a - 76, -92]]);
      p.peins(f, c); p.peins(rect(a - 90, -98, 180, 30, 2), o, { dans: f, bord: 2 }); p.peins(rond(a, -106, 5, 3.5), "blanc", { bord: 1.3 });
    }
    p.peins(rect(-202, -78, 404, 18, 6), "bois");
    for (const a of [-182, 160]) { p.peins(rect(a, -64, 22, 66, 4), "bois"); p.peins(rect(a + 13, -60, 9, 62, 2), "boisSombre", { bord: 2, opacite: 0.8 }); }
  });
}

/** Horloge de quai : traits d'heures, quatre heures et demie. Origine : centre du cadran. */
function horloge(p: Plan, x: number, y: number, s: number, tige: number) {
  p.en(x, y, s, () => {
    p.peins(union(rect(-44, -tige, 8, tige - 60, 2), rect(36, -tige, 8, tige - 60, 2)), "ardoiseClaire", { bord: 2 });
    p.peins(rond(4, 8, 102), "boisSombre", { opacite: 0.28 }); p.peins(rond(0, 0, 100), "rideau"); p.peins(rond(0, 0, 85), "blanc");
    const aig = (a: number, r0: number, r1: number, e: number, e1 = e) => trait([[Math.sin(a) * r0, -Math.cos(a) * r0], [Math.sin(a) * r1, -Math.cos(a) * r1]], e, e1);
    for (let k = 0; k < 12; k++) p.peins(aig(k * Math.PI / 6, k % 3 ? 65 : 57, 75, k % 3 ? 5 : 10), "ardoiseSombre", { bord: 1.3 });
    p.peins(aig(Math.PI, -13, 64, 8, 6), "ardoiseSombre", { bord: 1.5 }); p.peins(aig(Math.PI * 0.75, -12, 50, 13, 10), "ardoiseSombre", { bord: 1.6 });
    p.peins(rond(0, 0, 9), "vermillon", { bord: 1.6 });
  });
}

/** Panneau des départs : voyants et barres de lumière, sans une lettre. Origine : centre. */
function departs(p: Plan, x: number, y: number, s: number, tige: number) {
  p.en(x, y, s, () => {
    p.peins(union(rect(-134, -tige, 8, tige - 80, 2), rect(126, -tige, 8, tige - 80, 2)), "ardoiseClaire", { bord: 2 });
    p.peins(rect(-186, -84, 380, 178, 10), "boisSombre", { opacite: 0.25 }); p.peins(rect(-190, -92, 380, 178, 12), "rideau"); p.peins(rect(-178, -42, 356, 118, 6), "ardoiseSombre", { bord: 2 });
    // pictogramme de train et flèche
    p.peins(rect(-168, -84, 34, 34, 8), "blanc", { bord: 1.8 }); p.peins(rect(-161, -78, 20, 12, 3), "rideau", { bord: 1.2 }); p.peins(union(rond(-157, -58, 3), rond(-145, -58, 3)), "vermillon", { bord: 1 });
    p.peins(union(trait([[128, -67], [164, -67]], 7), trait([[150, -80], [166, -67], [150, -54]], 7)), "blanc", { bord: 1.6 });
    for (const [i, [c, l1, l2]] of ([["corail", 96, 66], ["menthe", 72, 84], ["ambre", 110, 52]] as [Couleur, number, number][]).entries()) {
      const b = -23 + i * 38;
      p.peins(rect(-168, b - 11, 40, 22, 8), c, { bord: 1.8 }); p.peins(rect(-112, b - 7, 62, 14, 5), "ambre", { bord: 1.5 }); p.peins(rect(-30, b - 7, l1, 14, 5), "lampeVive", { bord: 1.5, opacite: 0.9 }); p.peins(rect(164 - l2, b - 7, l2 * 0.75, 14, 5), i === 1 ? "corail" : "menthe", { bord: 1.5 });
    }
  });
}

/** Horaires affichés : un cadran, des rangées de repères. Origine : milieu, au sol. */
function horaires(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(poly([[-96, 0], [96, 0], [40, 24], [-170, 24]], 8), "bois", { opacite: 0.32 });
    for (const a of [-92, 78]) { p.peins(rect(a, -360, 14, 360, 4), "boisSombre"); p.peins(rect(a, -360, 6, 360, 2), "bois", { bord: 2 }); }
    p.peins(poly([[-118, -368], [118, -368], [98, -396], [-98, -396]], 7), "tuileRouge"); p.peins(rect(-118, -374, 236, 10, 4), "bois", { bord: 2 });
    p.peins(rect(-104, -354, 208, 236, 8), "boisClair"); p.peins(rect(-92, -342, 184, 212, 4), "blanc"); p.peins(rect(-92, -342, 184, 48, 4), "feuille", { bord: 2 });
    p.peins(rond(-66, -318, 16), "blanc", { bord: 1.6 }); p.peins(trait([[-66, -329], [-66, -318], [-58, -313]], 4), "ardoise", { bord: 1.1 }); p.peins(rect(-36, -325, 104, 14, 6), "creme", { bord: 1.6 });
    for (let r = 0; r < 6; r++) {
      const b = -280 + r * 24; if (r % 2) p.peins(rect(-88, b - 10, 176, 23, 2), "cielBas", { bord: 1.6 });
      p.peins(rond(-72, b + 1, 7.5), r < 3 ? "azur" : "vermillonClair", { bord: 1.4 });
      for (let i = 0; i < [3, 5, 4, 4, 5, 2][r]!; i++) p.peins(rect(-50 + i * 27, b - 3, 16, 8, 3), (r * 5 + i * 3) % 7 === 1 ? "corail" : "pierreSombre", { bord: 1.1 });
    }
  });
}

/** Jardinière du quai. Origine : milieu de la base. */
function jardiniere(p: Plan, x: number, y: number, s: number, l: number, tons: Couleur[]) {
  p.en(x, y, s, () => {
    p.peins(poly([[-l / 2, 0], [l / 2, 0], [l / 2 - 50, 22], [-l / 2 - 70, 22]], 8), "bois", { opacite: 0.32 });
    const n = Math.round(l / 58), d = l / n;
    feuillage(p, Array.from({ length: n }, (_, i): [number, number, number] => [-l / 2 + (i + 0.5) * d, -78 - (i % 2) * 12, 38]), ["feuilleSombre", "feuille", "feuilleClaire"]);
    for (let i = 0; i < n * 2; i++) {
      const X = -l / 2 + (i + 0.5) * d / 2, Y = -78 - ((i * 37) % 46), c = tons[i % tons.length]!;
      p.peins(amas([[X - 8, Y, 8], [X + 8, Y, 8], [X, Y - 8, 8], [X, Y + 8, 8]]), c, { bord: 1.8 }); p.peins(rond(X, Y, 5), c === "citron" ? "bois" : "citron", { bord: 1.3 });
    }
    p.peins(poly([[-l / 2 - 6, -60], [l / 2 + 6, -60], [l / 2 - 8, 0], [-l / 2 + 8, 0]], 6), "tuileRouge"); p.peins(rect(-l / 2 - 12, -68, l + 24, 18, 6), "vermillonClair"); p.peins(rect(-l / 2 + 6, -14, l - 12, 14, 3), "bois", { opacite: 0.35, bord: 2 });
  });
}

function maison(p: Plan, x: number, y: number, s: number, toit: Couleur, mur: Couleur) {
  p.en(x, y, s, () => {
    p.peins(rect(-70, -66, 140, 80, 4), mur); p.peins(rect(-70, -66, 40, 80, 3), "sableOmbre", { opacite: 0.6 });
    p.peins(union(rect(-46, -46, 32, 27, 4), rect(14, -46, 32, 27, 4)), "lampe", { bord: 2 });
    p.peins(poly([[-92, -62], [92, -62], [54, -116], [-54, -116]], 9), toit); p.peins(poly([[-92, -62], [92, -62], [87, -75], [-87, -75]], 3), "ardoiseClaire", { opacite: 0.4, bord: 2 });
  });
}

export const scene: Scene = {
  dessine({ ciel, lointain, sujet, avant }, format) {
    const L = format === "paysage", { w, h } = ciel;
    // l'œil est à 1,50 m du quai ; X et Y en mètres, u pixels par mètre à k = 1
    const [vx, vy, u] = L ? [1000, 500, 360] : [535, 710, 400];
    const P = (X: number, Y: number, k: number): Pt => [vx + X * u * k, vy + Y * u * k];
    const sol = (X0: number, X1: number, Y: number, k0: number, k1: number, r = 2): Forme => poly([P(X0, Y, k0), P(X1, Y, k0), P(X1, Y, k1), P(X0, Y, k1)], r);
    const pan = (X: number, Y0: number, Y1: number, k0: number, k1: number, r = 2): Forme => poly([P(X, Y0, k0), P(X, Y0, k1), P(X, Y1, k1), P(X, Y1, k0)], r);
    const Q = 1.5, V = 2.45, kf = 0.09, km = (h - vy) / (Q * u) + 0.2, fin = (z: number, b = 2.6) => Math.min(b, 1 + z * 4);

    // ciel de fin de journée, soleil bas à droite
    const [sx, sy] = L ? [1652, 322] : [822, 372];
    ciel.peins(rect(-20, -20, w + 40, vy + 60, 0), "ciel");
    // un grand flou s'efface près des bords de la feuille : on y repasse avec un bord plus fin
    for (const [t, c, b] of [[0.24, "cielClair", 60], [0.48, "creme", 66], [0.76, "lampe", 40]] as [number, Couleur, number][]) {
      ciel.peins(rect(-20, vy * t, w + 40, vy, 0), c, { bord: b }); for (const x of [-20, w - b]) ciel.peins(rect(x, vy * t + 8, b + 20, vy, 0), c, { bord: 9 });
    }
    ciel.halo(sx, sy, L ? 520 : 470, "ambre", 0.85); ciel.halo(sx, sy, 190, "lampeVive", 0.9); ciel.peins(rond(sx, sy, 60), "lampeVive"); ciel.peins(rond(sx - 5, sy - 5, 46), "blanc", { opacite: 0.75, bord: 6 });
    if (L) { nuage(ciel, 1330, 130, 0.72); nuage(ciel, 1716, 170, 0.62, true); nuage(ciel, 60, 350, 0.72); }
    else { nuage(ciel, 830, 200, 0.74); nuage(ciel, 1020, 330, 0.42, true); }

    // collines, village
    const co = (y: number, pts: number[]): Forme => courbe([...pts.map((a, i): Pt => [-100 + ((w + 200) * i) / (pts.length - 1), y - a]), [w + 100, y + 90], [-100, y + 90]]);
    lointain.peins(co(vy, L ? [170, 116, 160, 96, 120, 74, 132] : [150, 110, 176, 100, 158, 108]), "colline"); lointain.peins(co(vy, L ? [70, 104, 60, 84, 46, 78, 60] : [84, 56, 90, 50, 84, 60]), "collineProche");
    for (const [x, s, t, m] of (L ? [[70, 0.8, "tuile", "mur"], [430, 0.7, "tuileRouge", "creme"], [1590, 0.72, "tuileRouge", "creme"], [1742, 0.86, "tuile", "mur"]] : [[36, 0.7, "tuile", "mur"], [1010, 0.62, "tuileRouge", "creme"]]) as [number, number, Couleur, Couleur][]) maison(lointain, x, vy + 8, s, t, m);
    lointain.peins(rect(-20, vy + 4, w + 40, h - vy, 0), "feuille"); lointain.peins(rect(-20, vy + 4, w + 40, 26, 0), "feuilleClaire", { bord: 8 });
    for (let x = -10, i = 0; x < w + 60; x += 74, i++) buisson(lointain, x, vy + 24 + (i % 2) * 9, 0.3 + (i % 3) * 0.05, i % 3 ? ["feuilleSombre", "feuille", "feuilleClaire"] : ["feuille", "feuilleClaire", "tilleul"]);

    // voie : ballast, traverses, rails
    const T0 = 1.0, T1 = 3.45, tm = (T0 + T1) / 2;
    sujet.peins(sol(4.3, 9, V, kf, km), "feuille"); sujet.peins(sol(4.15, 4.9, V, kf, km), "feuilleClaire", { opacite: 0.8 });
    sujet.peins(sol(-1, 4.3, V, kf, km), "pierreClaire"); sujet.peins(sol(-1, 1.5, V, kf, km), "pierre", { opacite: 0.75 });
    for (let z = 0.5; z < 1 / kf; z += 0.2) { const k = 1 / z; sujet.peins(sol(tm - 1.15, tm + 1.15, V, k, 1 / (z + 0.075)), "bois", { bord: fin(k * 0.6) }); }
    for (const X of [tm - 0.7, tm + 0.7]) { sujet.peins(sol(X - 0.06, X + 0.09, V - 0.08, kf, km, 1), "ardoiseClaire", { bord: 2 }); sujet.peins(sol(X - 0.05, X + 0.01, V - 0.1, kf, km, 1), "creme", { bord: 1.4, opacite: 0.85 }); }

    // passerelle, au-dessus des voies
    const kp = 0.2, pb = P(0, -2.35, kp)[1], ph = P(0, -3.55, kp)[1], [p0, p1] = [P(L ? -2.6 : -2.1, 0, kp)[0], P(5.6, 0, kp)[0]];
    for (const X of [4.6, 5.3]) { const [x] = P(X, 0, kp); sujet.peins(rect(x, pb, 13, P(0, V, kp)[1] - pb, 2), "tuile"); }
    sujet.peins(rect(p0, ph, p1 - p0, pb - ph, 3), "cielBas", { opacite: 0.75 });
    for (let x = p0 + 8; x < p1 - 6; x += 17) sujet.peins(rect(x, ph + 4, 6, pb - ph - 12, 1), "tuile", { bord: 1.7 });
    sujet.peins(rect(p0 - 4, pb - 20, p1 - p0 + 8, 26, 4), "tuile"); sujet.peins(rect(p0 - 4, pb - 4, p1 - p0 + 8, 11, 3), "rideau", { bord: 2, opacite: 0.75 }); sujet.peins(rect(p0 - 6, ph - 5, p1 - p0 + 12, 13, 5), "tuile"); sujet.peins(rect(p0 - 4, ph - 4, p1 - p0 + 8, 5, 2), "cielClair", { bord: 1.6 });

    // clôture de l'autre côté
    const cl = (X: number, k0: number, k1: number, Y0: number) => {
      sujet.peins(pan(X, Y0 - 0.86, Y0 - 0.74, k0, k1, 1), "blanc", { bord: 2 }); sujet.peins(pan(X, Y0 - 0.45, Y0 - 0.34, k0, k1, 1), "blanc", { bord: 2 });
      for (let z = 1 / k1; z < 1 / k0; z += 0.16) { const k = 1 / z, [x, y] = P(X, Y0, k); sujet.peins(rect(x - 14 * k, y - 0.98 * u * k, 28 * k, 0.98 * u * k, 2), "blanc", { bord: fin(k) }); sujet.peins(rect(x - 14 * k, y - 0.98 * u * k, 9 * k, 0.98 * u * k, 1), "nuageOmbre", { bord: fin(k, 2) }); }
    };
    cl(4.6, 0.14, L ? 0.72 : 0.5, V);

    // caténaire
    for (const k of [0.27, 0.62]) { const X = 4.05, [x, y] = P(X, V, k), H = 6.4 * u * k, e = 24 * k; if (!L && k > 0.5) continue; sujet.peins(rect(x, y - H, e, H, 2), "pierreSombre", { bord: 2 }); sujet.peins(trait([[x, y - H * 0.9], [P(tm - 0.4, 0, k)[0], y - H * 0.9]], e * 0.5), "pierreSombre", { bord: 1.6 }); sujet.peins(trait([[x, y - H * 0.8], [P(tm, 0, k)[0], y - H * 0.9]], e * 0.35), "pierreSombre", { bord: 1.4 }); }
    sujet.peins(trait([P(tm, -2.5, kf), P(tm, -2.5, 1.5)], 1.6, 4), "ardoiseClaire", { bord: 1.2 });

    // train : flanc en fuite, puis face avant
    const kt = L ? 0.44 : 0.36, top = -1.38, D = (t: number) => 1 / (1 / kt + (1 / 0.1 - 1 / kt) * t);
    sujet.peins(pan(T0, top + 0.12, V - 0.7, 0.1, kt, 1), "creme"); sujet.peins(pan(T0, top + 0.08, top + 0.3, 0.1, kt, 1), "pierre", { bord: 2 });
    sujet.peins(pan(T0, 0.43, V - 0.7, 0.1, kt, 1), "collineProche"); sujet.peins(pan(T0, 0.35, 0.48, 0.1, kt, 1), "vermillon", { bord: 1.6 });
    for (const [a, b, porte] of [[0.03, 0.075, 0], [0.1, 0.17, 1], [0.21, 0.3, 0], [0.35, 0.46, 0], [0.52, 0.64, 1], [0.7, 0.9, 0]] as const) {
      if (porte) sujet.peins(pan(T0, -0.95, 1.35, D(a), D(b), 1), "menthe", { bord: 1.6 });
      sujet.peins(pan(T0, -0.75, porte ? 0.3 : 0.12, D(a + (porte ? 0.013 : 0)), D(b - (porte ? 0.013 : 0)), 1), "rideau", { bord: 1.5 }); sujet.peins(pan(T0, -0.75, -0.42, D(a + 0.013), D(b - 0.013), 1), "lampe", { bord: 1.4, opacite: 0.85 });
    }
    const [mx, my] = P(tm, V, kt);
    sujet.peins(rond(mx - 20, my, 1.5 * u * kt, 14), "ardoise", { opacite: 0.4 });
    motrice(sujet, mx, my, ((T1 - T0) * u * kt) / 240);

    // quai : dalles claires, bordure, ligne jaune
    const E = 0.94, G = L ? -5.2 : -4.2;
    if (L) { sujet.peins(sol(-14, G, Q, kf, km), "feuille"); }
    sujet.peins(sol(G, E, Q, kf, km), "sable"); sujet.peins(sol(-1.5, 0.35, Q, kf, km), "sableClair", { opacite: 0.75, bord: 5 });
    for (let z = 1 / km; z < 1 / kf; z += 0.22) { const k = 1 / z; sujet.peins(trait([P(G, Q, k), P(E, Q, k)], 1.5 + 2.6 * k), "sableOmbre", { opacite: 0.75, bord: 2 }); }
    for (const X of [-3, -2, -1, 0]) sujet.peins(trait([P(X, Q, kf), P(X, Q, km)], 1.5, 5), "sableOmbre", { opacite: 0.7, bord: 2 });
    sujet.peins(sol(0.74, E, Q, kf, km, 1), "pierreClaire"); sujet.peins(sol(E - 0.045, E, Q, kf, km, 1), "blanc", { bord: 2 });
    sujet.peins(sol(0.42, 0.72, Q, kf, km, 1), "taxi"); sujet.peins(sol(0.44, 0.7, Q, kf, km, 1), "citron");
    for (let z = 1 / km + 0.03; z < 1 / 0.24; z += 0.075) { const k = 1 / z; for (const X of [0.505, 0.57, 0.635]) { const [x, y] = P(X, Q, k); sujet.peins(rond(x, y, 8.6 * k, 5.2 * k), "ambre", { bord: Math.min(2, 0.9 + k) }); } }
    // ombre de l'auvent et lumière rasante
    sujet.peins(sol(G, -1.75, Q, 0.3, km, 6), "tuileRouge", { opacite: 0.2, bord: 8 });
    for (const z of L ? [1.05, 1.7] : [0.62, 0.95, 1.5]) sujet.peins(poly([P(E, Q, 1 / z), P(E, Q, 1 / (z + 0.24)), P(-2.2, Q, 1 / (z + 0.05)), P(-2.2, Q, 1 / Math.max(0.3, z - 0.2))], 4), "lampe", { opacite: 0.26, bord: 6 });

    // clôture et jardin, derrière le quai
    if (L) for (const [X, k] of [[-5.9, 0.24], [-5.9, 0.33], [-5.9, 0.46]] as const) { const [x, y] = P(X, Q, k); buisson(sujet, x, y, k * 1.9); }
    cl(G, 0.14, L ? 0.62 : 0.4, Q);

    // escalier de la passerelle
    const ex = L ? -1.95 : -1.3, k0 = 0.31, n = 13, ey0 = P(0, Q, k0)[1], ey1 = pb, le = 0.8;
    const eq = (t: number) => { const k = k0 + (kp - k0) * t; return { x: P(ex, 0, k)[0], y: ey0 + (ey1 - ey0) * t, l: le * u * k }; };
    { const a = eq(0), b = eq(1);
      sujet.peins(poly([[a.x - a.l, a.y], [a.x + a.l, a.y], [b.x + b.l, b.y], [b.x - b.l, b.y]], 2), "pierreSombre");
      for (let i = 0; i < n; i++) { const q = eq(i / n), r = eq((i + 1) / n), m = q.y + (r.y - q.y) * 0.56; sujet.peins(poly([[q.x - q.l, m], [q.x + q.l, m], [r.x + r.l, r.y - 1], [r.x - r.l, r.y - 1]], 1), "sableClair", { bord: 1.7 }); sujet.peins(rect(q.x - q.l, q.y - (q.y - m), q.l * 2, 4, 1), "taxi", { bord: 1.2 }); }
      for (const c of [-1, 1]) {
        const H = (k: number) => 1.0 * u * k, X = (q: { x: number; l: number }) => q.x + c * (q.l + 4);
        sujet.peins(poly([[X(a) - 3, a.y + 4], [X(a) + 3, a.y + 4], [X(b) + 3, b.y + 6], [X(b) - 3, b.y + 6]], 1), "rideau");
        sujet.peins(poly([[X(a), a.y], [X(a), a.y - H(k0)], [X(b), b.y - H(kp)], [X(b), b.y]], 1), "cielBas", { opacite: 0.55, bord: 1.8 });
        for (let i = 0; i <= 6; i++) { const q = eq(i / 6), k = k0 + ((kp - k0) * i) / 6; sujet.peins(rect(X(q) - 3, q.y - H(k), 6, H(k), 1), "tuile", { bord: 1.6 }); }
        sujet.peins(trait([[X(a), a.y - H(k0)], [X(b), b.y - H(kp)]], 12, 8), "tuile", { bord: 2 }); sujet.peins(trait([[X(a) - 1, a.y - H(k0) - 3], [X(b) - 1, b.y - H(kp) - 2]], 4, 3), "cielClair", { bord: 1.4 });
      } }

    // auvent : planches claires, poutres, poteaux de bois
    const A0 = L ? -4.4 : -3.7, A1 = 0.12, Yh = L ? -2.1 : -2.0, ka = 0.35, kb = 1.4;
    for (const [k, X] of (L ? [[0.38, -3.0], [0.54, -3.0]] : [[0.38, -2.9]]) as [number, number][]) {
      const [x, y] = P(X, Q, k), H = y - P(0, Yh, k)[1], e = 60 * k;
      sujet.peins(rect(x - e / 2, y - H, e, H, 2), "bois"); sujet.peins(rect(x + e * 0.12, y - H, e * 0.38, H, 1), "boisClair", { bord: 2 }); sujet.peins(rect(x - e * 0.8, y - e * 0.7, e * 1.6, e * 0.8, 3), "pierreSombre");
      for (const c of [-1, 1]) sujet.peins(trait([[x, y - H + 200 * k], [x + c * 190 * k, y - H + 6]], 26 * k), "bois", { bord: 2 });
    }
    sujet.peins(sol(A0, A1, Yh, ka, kb), "mur");
    for (let i = 1; i < 11; i++) { const X = A0 + ((A1 - A0) * i) / 11; sujet.peins(trait([P(X, Yh, ka), P(X, Yh, kb)], 2.4, 7), "boisClair", { opacite: 0.75, bord: 2 }); }
    sujet.peins(sol(A1 - 1.7, A1, Yh, ka, kb), "lampe", { opacite: 0.4, bord: 8 });
    for (const k of [0.43, 0.54, 0.72, 1.02]) sujet.peins(poly([P(A0, Yh, k), P(A1, Yh, k), P(A1, Yh, k * 1.045), P(A0, Yh, k * 1.045)], 1), "boisClair", { bord: 2.4 });
    { const [x0, y0] = P(A0, Yh, ka), [x1] = P(A1, Yh, ka); sujet.peins(rect(x0 - 6, y0 - 4, x1 - x0 + 14, 17, 4), "bois"); sujet.peins(rect(x0 - 6, y0 + 8, x1 - x0 + 14, 7, 2), "boisSombre", { bord: 2 }); }
    sujet.peins(poly([P(A1, Yh, ka), P(A1, Yh, kb), P(A1 + 0.1, Yh - 0.02, kb), P(A1 + 0.1, Yh - 0.02, ka)], 2), "tuileRouge");
    for (const [X, k] of (L ? [[-1.0, 0.6], [-3.4, 0.6], [-2.1, 0.45]] : [[-0.62, 0.72], [-2.1, 0.44]]) as [number, number][]) { const [x, y] = P(X, Yh, k); sujet.halo(x, y + 16, 210 * k + 40, "lampeVive", 0.75); sujet.peins(rond(x, y + 6, 58 * k, 20 * k), "creme", { bord: 2 }); sujet.peins(rond(x, y + 11 * k, 42 * k, 17 * k), "lampeVive", { bord: 2 }); }

    // sur le quai
    if (L) {
      distributeur(sujet, 236, 842, 1.1);
      horaires(sujet, 560, 770, 0.94);
      banc(avant, 540, 966, 1.08);
      jardiniere(avant, 104, 1130, 1.5, 230, ["rose", "blanc", "corail"]);
      horloge(avant, 874, 196, 0.98, 260); departs(avant, 566, 184, 0.96, 260);
      buisson(avant, 1716, 1240, 1.5, ["feuilleSombre", "feuille", "feuilleClaire"]);
    } else {
      distributeur(sujet, 196, 1052, 1.06);
      banc(avant, 326, 1262, 1.04);
      horaires(avant, 236, 1700, 1.12);
      jardiniere(avant, 190, 1905, 1.7, 230, ["rose", "blanc", "corail"]);
      horloge(avant, 224, 372, 0.98, 420); departs(avant, 492, 352, 0.72, 540);
    }
    allege([ciel, lointain, sujet, avant]);
  },
};
