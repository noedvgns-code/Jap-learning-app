/** Sanctuaire de quartier, un matin de début d'été. Derrière : des toits et des fils électriques. */
import { amas, courbe, poly, rect, rond, trait, union, type Pt } from "../lib/formes.ts";
import { bande, buisson, feuillage, lanterne, nuage } from "../lib/objets.ts";
import type { Plan } from "../lib/plan.ts";
import type { Scene } from "../lib/scene.ts";

function maison(p: Plan, x: number, y: number, s: number, toit: "tuile" | "tuileRouge", miroir = false) {
  p.en(x, y, s, () => {
    p.peins(rect(-85, -80, 170, 90, 4), "mur");
    p.peins(rect(-58, -58, 40, 34, 4), "ciel", { bord: 2 });
    p.peins(rect(14, -58, 40, 34, 4), "ciel", { bord: 2 });
    p.peins(poly([[-112, -76], [112, -76], [66, -142], [-66, -142]], 10), toit);
    p.peins(poly([[-112, -76], [112, -76], [106, -90], [-106, -90]], 3), "ardoiseClaire", { opacite: 0.45, bord: 2 });
  }, miroir);
}

function pavillon(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rect(-150, -34, 300, 38, 4), "pierreClaire");
    p.peins(rect(-150, -14, 300, 18, 4), "pierre", { opacite: 0.8 });
    p.peins(rect(-126, -180, 252, 150, 4), "creme");
    p.peins(rect(-52, -164, 104, 134, 4), "boisSombre");
    p.peins(rect(-40, -120, 36, 90, 3), "lampe", { opacite: 0.55 });
    p.peins(rect(4, -120, 36, 90, 3), "lampe", { opacite: 0.55 });
    for (const a of [-126, -62, 48, 112]) p.peins(rect(a, -184, 15, 152, 3), "vermillon");
    p.peins(rect(-130, -186, 260, 16, 3), "vermillonSombre");
    // corde et papiers pliés de l'entrée
    p.peins(trait([[-52, -160], [0, -146], [52, -160]], 11), "paille", { bord: 2 });
    for (const a of [-28, 0, 28]) p.peins(poly([[a - 6, -150], [a + 6, -150], [a + 9, -132], [a + 2, -132], [a + 5, -116], [a - 7, -122]], 2), "blanc", { bord: 1.5 });
    const toit = courbe([[-196, -170], [-150, -200], [-104, -250], [-62, -286], [62, -286], [104, -250], [150, -200], [196, -170], [110, -184], [0, -190], [-110, -184]]);
    p.peins(toit, "ardoise");
    p.peins(courbe([[-150, -206], [-96, -254], [-58, -280], [20, -280], [-30, -230], [-80, -200]]), "ardoiseClaire", { dans: toit, opacite: 0.7 });
    p.peins(rect(-74, -298, 148, 18, 8), "ardoiseSombre");
    for (const a of [-1, 1]) p.peins(trait([[a * 46, -296], [a * 78, -336]], 11, 7), "ardoiseSombre", { bord: 2 });
  });
}

export function torii(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(union(rond(-172, 4, 84, 15), rond(200, 4, 84, 15)), "sableOmbre", { opacite: 0.9 });
    for (const a of [-1, 1]) {
      const pied = poly([[a * 158, 0], [a * 214, 0], [a * 196, -520], [a * 152, -520]], 6);
      p.peins(pied, "vermillon");
      p.peins(poly([[a * 158 + (a > 0 ? 36 : -20), 0], [a * 158 + (a > 0 ? 62 : 6), 0], [a * 152 + (a > 0 ? 44 : 2), -520], [a * 152 + (a > 0 ? 24 : -14), -520]], 4), "vermillonSombre", { dans: pied, opacite: 0.75 });
      p.peins(poly([[a * 186 - 40, 6], [a * 186 + 40, 6], [a * 186 + 34, -58], [a * 186 - 34, -58]], 8), "ardoiseSombre");
    }
    p.peins(rect(-26, -516, 52, 90, 4), "vermillonSombre");
    p.peins(rect(-262, -432, 524, 48, 8), "vermillon");
    p.peins(rect(-262, -400, 524, 18, 4), "vermillonSombre", { opacite: 0.7 });
    const poutre: Pt[] = [[-292, -578], [-150, -556], [0, -550], [150, -556], [292, -578], [278, -524], [140, -506], [0, -502], [-140, -506], [-278, -524]];
    p.peins(courbe(poutre), "vermillon");
    p.peins(courbe([[-318, -622], [-160, -592], [0, -584], [160, -592], [318, -622], [304, -566], [150, -546], [0, -540], [-150, -546], [-304, -566]]), "ardoise");
    p.peins(trait([[-300, -606], [-160, -582], [0, -575], [160, -582], [300, -606]], 13), "ardoiseClaire", { opacite: 0.8, bord: 2 });
  });
}

function camphrier(p: Plan, avant: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    feuillage(p, [[-250, -610, 120], [-150, -740, 150], [10, -820, 170], [180, -760, 160], [290, -630, 140], [-60, -640, 150], [120, -620, 160], [-190, -520, 90], [240, -520, 110]], ["feuilleSombre", "feuille", "feuilleClaire"]);
    p.peins(rond(0, 6, 190, 24), "sableOmbre", { opacite: 0.85 });
    const tronc = courbe([[-120, 8], [-78, -60], [-66, -220], [-92, -380], [-170, -500], [-120, -520], [-40, -430], [-6, -540], [40, -540], [40, -430], [120, -520], [160, -490], [82, -360], [70, -200], [86, -60], [130, 8], [40, -8], [0, 10], [-50, -8]]);
    p.peins(tronc, "bois");
    p.peins(courbe([[20, 10], [50, -160], [30, -330], [150, -520], [180, -480], [96, -340], [90, -100], [140, 12]]), "boisSombre", { dans: tronc, opacite: 0.75 });
    p.peins(union(trait([[-58, -90], [-44, -190], [-60, -300]], 9, 4), trait([[-16, -40], [-6, -130]], 8, 4)), "boisClair", { dans: tronc, opacite: 0.6, bord: 2 });
    // corde sacrée
    const corde = trait([[-84, -262], [-30, -232], [30, -228], [86, -254]], 34);
    p.peins(corde, "paille");
    for (let i = 0; i < 8; i++) p.peins(trait([[-78 + i * 22, -280], [-62 + i * 22, -212]], 5), "boisClair", { dans: corde, opacite: 0.8, bord: 1.5 });
    for (const [a, b] of [[-46, -222], [2, -212], [50, -218]] as Pt[]) p.peins(poly([[a - 11, b], [a + 11, b], [a + 17, b + 32], [a + 4, b + 30], [a + 12, b + 64], [a - 14, b + 52], [a - 4, b + 28]], 2), "blanc", { bord: 2 });
  });
  avant.en(x, y, s, () => feuillage(avant, [[-150, -575, 78], [-60, -590, 86], [40, -600, 96], [150, -580, 90], [230, -560, 84]], ["feuilleSombre", "feuille", "feuilleClaire"]));
}

/** Porte-plaquettes de vœux. */
function plaquettes(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(4, 2, 120, 12), "sableOmbre", { opacite: 0.8 });
    for (const a of [-104, 92]) p.peins(rect(a, -170, 14, 172, 3), "boisSombre");
    p.peins(rect(-104, -142, 208, 118, 3), "bois", { opacite: 0.95 });
    for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) {
      const [a, b] = [-88 + c * 37 + (r ? 5 : 0), -134 + r * 54];
      p.peins(poly([[a, b + 10], [a + 15, b], [a + 30, b + 10], [a + 30, b + 40], [a, b + 40]], 3), (r + c) % 3 ? "boisClair" : "creme", { bord: 2 });
      p.peins(rond(a + 15, b + 25, 7, 6), (["vermillon", "feuille", "tuile"] as const)[(r * 2 + c) % 3]!, { bord: 1.5 });
    }
    p.peins(poly([[-132, -160], [132, -160], [104, -198], [-104, -198]], 8), "ardoise");
  });
}

export const scene: Scene = {
  dessine({ ciel, lointain, sujet, avant }, format) {
    const L = format === "paysage", { w, h } = ciel;
    const hor = L ? 690 : 770, axe = L ? 520 : 450;

    ciel.peins(bande(w, -20, h + 20), "ciel");
    ciel.peins(courbe([[-60, hor * 0.42], [w * 0.3, hor * 0.36], [w * 0.7, hor * 0.46], [w + 60, hor * 0.38], [w + 60, h], [-60, h]]), "cielClair", { opacite: 0.7, bord: 14 });
    ciel.peins(courbe([[-60, hor * 0.74], [w * 0.4, hor * 0.68], [w + 60, hor * 0.76], [w + 60, h], [-60, h]]), "cielBas", { opacite: 0.8, bord: 14 });
    if (L) { nuage(ciel, 190, 190, 1.05); nuage(ciel, 880, 260, 0.75, true); nuage(ciel, 1560, 170, 1.15, true); }
    else { nuage(ciel, 230, 210, 1.05); nuage(ciel, 660, 330, 0.62, true); }

    lointain.peins(courbe([[-80, hor - 130], [w * 0.18, hor - 235], [w * 0.4, hor - 160], [w * 0.62, hor - 270], [w * 0.85, hor - 170], [w + 80, hor - 220], [w + 80, hor + 60], [-80, hor + 60]]), "colline");
    lointain.peins(courbe([[-80, hor - 60], [w * 0.25, hor - 120], [w * 0.55, hor - 80], [w * 0.8, hor - 130], [w + 80, hor - 70], [w + 80, hor + 60], [-80, hor + 60]]), "collineProche");
    const maisons: [number, number, number, "tuile" | "tuileRouge"][] = L
      ? [[90, hor + 6, 0.95, "tuile"], [890, hor + 4, 0.8, "tuileRouge"], [1040, hor + 6, 0.95, "tuile"], [1450, hor + 2, 0.9, "tuileRouge"], [1640, hor + 6, 1.05, "tuile"]]
      : [[120, hor + 4, 0.86, "tuileRouge"], [690, hor + 2, 0.72, "tuile"]];
    const poteaux = L ? [225, 960, 1760] : [205, 760];
    for (const x of poteaux) {
      lointain.peins(rect(x - 6, hor - 290, 12, 300, 2), "ardoiseClaire", { bord: 2 });
      lointain.peins(union(rect(x - 44, hor - 272, 88, 9, 2), rect(x - 34, hor - 244, 68, 8, 2)), "ardoiseClaire", { bord: 1.5 });
      lointain.peins(rect(x + 8, hor - 226, 20, 36, 6), "pierre", { bord: 2 });
    }
    const fils = [-60, ...poteaux, w + 60];
    for (let i = 0; i + 1 < fils.length; i++) for (const d of [-268, -240]) {
      const [a, b] = [fils[i]!, fils[i + 1]!];
      lointain.peins(trait([[a, hor + d], [(a + b) / 2, hor + d + (b - a) * 0.06], [b, hor + d]], 4), "ardoiseClaire", { bord: 1, opacite: 0.75 });
    }
    for (const [x, y, s, t] of maisons) maison(lointain, x, y, s, t);
    for (let x = -40; x < w + 80; x += 170) buisson(lointain, x, hor + 34, 0.72 + ((x * 7) % 5) / 14, ["feuilleSombre", "feuille", "feuilleClaire"]);

    // sol : gravier clair, allée, pelouses
    sujet.peins(bande(w, hor + 8, h + 20), "sable");
    sujet.peins(poly([[axe - 120, hor + 60], [axe + 120, hor + 60], [axe + (L ? 560 : 520), h + 40], [axe - (L ? 420 : 330), h + 40]], 10), "sableClair");
    for (const [a, b, r] of (L ? [[0.42, 0.95, 160], [0.72, 0.9, 120]] : [[0.36, 0.72, 120], [0.55, 0.86, 170]]) as [number, number, number][])
      sujet.peins(rond(w * a, h * b, r, r * 0.09), "sableOmbre", { opacite: 0.22 });
    const vert = L ? [[-60, 860, 330, 95], [1290, 850, 620, 100]] : [[-40, 960, 230, 80], [1010, 960, 330, 90]];
    for (const [x, y, a, b] of vert as [number, number, number, number][]) {
      sujet.peins(rond(x, y, a, b), "feuille"); sujet.peins(rond(x - 14, y - 12, a * 0.94, b * 0.8), "feuilleClaire", { opacite: 0.75 });
    }
    // marches, pavillon, portique
    const [px, py, ps] = L ? [axe, hor + 26, 1] : [axe, hor + 16, 0.92];
    for (let i = 5; i >= 0; i--) {
      const y = py - 2 + i * 15, d = 118 + i * 13;
      sujet.peins(rect(px - d, y, 2 * d, 19, 3), "pierre", { bord: 2 });
      sujet.peins(rect(px - d, y, 2 * d, 9, 3), "pierreClaire", { bord: 2 });
    }
    buisson(sujet, px - 250, py + 62, 0.8); buisson(sujet, px + 250, py + 62, 0.8, ["feuilleSombre", "feuille", "tilleul"]);
    pavillon(sujet, px, py, ps);
    if (L) { plaquettes(sujet, 1010, 868, 0.92); camphrier(sujet, avant, 1400, 905, 1.0); }
    else camphrier(sujet, avant, 965, 1010, 0.92);
    torii(sujet, axe, L ? 930 : 985, L ? 1.12 : 1.0);

    // premier plan
    if (L) {
      lanterne(avant, 205, 1040, 1.12); lanterne(avant, 838, 1050, 1.12);
      buisson(avant, 40, 1210, 1.5, ["feuille", "feuilleClaire", "tilleul"]); buisson(avant, 1690, 1215, 1.7, ["feuille", "feuilleClaire", "tilleul"]);
      buisson(avant, 1420, 1235, 1.1);
    } else {
      lanterne(avant, 170, 1190, 1.05); lanterne(avant, 760, 1200, 1.05);
      plaquettes(avant, 905, 1420, 1.0);
      buisson(avant, 60, 1890, 1.7, ["feuille", "feuilleClaire", "tilleul"]); buisson(avant, 1010, 1930, 1.6, ["feuille", "feuilleClaire", "tilleul"]);
      buisson(avant, 20, 1440, 0.9);
    }
    // feuilles tombées
    for (const [a, b] of [[0.3, 0.7], [0.46, 0.78], [0.62, 0.68], [0.55, 0.9], [0.36, 0.95], [0.7, 0.84]] as Pt[])
      avant.peins(union(rond(w * a, h * b, 13, 6, 0.4), amas([])), a > 0.5 ? "tilleul" : "feuilleClaire", { bord: 2 });
  },
};
