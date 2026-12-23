/** Grande avenue de Tokyo, le soir, sous la pluie. La nuit est faite de bleus et de violets, jamais de noir. */
import { courbe, poly, rect, rond, trait, union, type Pt } from "../lib/formes.ts";
import { bande, passant } from "../lib/objets.ts";
import type { Couleur } from "../lib/palette.ts";
import { hasard, type Plan } from "../lib/plan.ts";
import type { Scene } from "../lib/scene.ts";

/** Immeuble lointain, fenêtres allumées au hasard mais toujours les mêmes. */
function tour(p: Plan, x: number, bas: number, l: number, h: number, ton: Couleur, graine: number, taille = 16) {
  p.peins(rect(x, bas - h, l, h + 10, 5), ton);
  const r = hasard(graine), nc = Math.floor((l - 18) / (taille * 1.75)), pas = (l - 18) / nc;
  for (let y = bas - h + 24; y < bas - 30; y += taille * 1.9) for (let c = 0; c < nc; c++) {
    const v = r();
    if (v > 0.52) p.peins(rect(x + 9 + c * pas + pas * 0.16, y, pas * 0.68, taille, 2), v > 0.94 ? "azur" : v > 0.72 ? "lampe" : "ambre", { bord: 1.4, opacite: v > 0.72 ? 0.95 : 0.7 });
  }
}

interface Enseigne { t: string; y: number; fond: Couleur; encre: Couleur; larg?: number }

/** Façade proche, en légère perspective, avec ses enseignes en drapeau. `cote` : 1 à gauche de la rue, -1 à droite. */
function facade(p: Plan, bord: number, larg: number, haut: number, bas: number, fuite: number, cote: 1 | -1, ton: Couleur, clair: Couleur, graine: number) {
  const x = (d: number) => bord + cote * d;
  const mur = poly([[x(0), haut], [x(larg), haut + fuite], [x(larg), bas - fuite * 0.35], [x(0), bas]], 4);
  p.peins(mur, ton);
  p.peins(poly([[x(larg - 14), haut + fuite - 10], [x(larg), haut + fuite], [x(larg), bas - fuite * 0.35], [x(larg - 14), bas]], 2), clair, { dans: mur, opacite: 0.8 });
  const r = hasard(graine), etages = Math.floor((bas - haut - 250) / 78);
  for (let e = 0; e < etages; e++) for (let c = 0; c < 3; c++) {
    const k0 = (0.1 + c * 0.29) * larg, k1 = k0 + larg * 0.2, y = haut + 40 + e * 78, v = r();
    const f0 = (k0 / larg) * fuite * (1 - e / etages), f1 = (k1 / larg) * fuite * (1 - e / etages);
    p.peins(poly([[x(k0), y + f0], [x(k1), y + f1], [x(k1), y + f1 + 42], [x(k0), y + f0 + 44]], 3), v > 0.62 ? "lampe" : v > 0.42 ? "ambre" : "tourSombre", { bord: 2, opacite: v > 0.42 ? 0.92 : 0.8 });
  }
}

function drapeau(p: Plan, x: number, { t, y, fond, encre, larg = 74 }: Enseigne, s = 1) {
  const n = [...t].length, h = n * larg * 0.76 + larg * 0.5;
  p.en(x, y, s, () => {
    p.halo(0, h / 2, h * 0.85, fond, 0.3);
    p.peins(rect(-larg / 2, 0, larg, h, 12), fond);
    p.peins(rect(-larg / 2 + 6, 6, larg - 12, h - 12, 8), "blanc", { opacite: 0.14, bord: 2 });
    p.texte(t, 0, larg * 0.62, larg * 0.7, encre, { vertical: true });
  });
}

/** Boutique au rez-de-chaussée : lumière chaude, auvent, rideau de tissu. */
function boutique(p: Plan, x: number, y: number, l: number, auvent: Couleur, s = 1) {
  p.en(x, y, s, () => {
    p.halo(l / 2, -70, l * 0.95, "ambre", 0.45);
    p.peins(rect(0, -168, l, 170, 5), "bois");
    p.peins(rect(12, -150, l - 24, 150, 4), "lampe");
    p.peins(rect(22, -112, l - 44, 90, 4), "lampeVive");
    for (let k = 0; k < 3; k++) p.peins(rect(26 + (k * (l - 60)) / 3, -64, (l - 90) / 3, 40, 4), (["corail", "menthe", "ambre"] as const)[k]!, { bord: 2, opacite: 0.75 });
    p.peins(rect(12, -26, l - 24, 28, 3), "boisSombre");
    const toile = poly([[-14, -128], [l + 14, -128], [l, -186], [0, -186]], 6);
    p.peins(toile, auvent);
    for (let k = 0; k < 5; k += 2) p.peins(rect((k * l) / 5, -190, l / 5, 66, 2), "blanc", { dans: toile, opacite: 0.75, bord: 2 });
  });
}

function taxi(p: Plan, x: number, y: number, s: number, miroir = false) {
  p.en(x, y, s, () => {
    p.peins(rond(0, 4, 150, 16), "nuitHaut", { opacite: 0.7 });
    p.peins(courbe([[-84, -70], [-58, -122], [48, -122], [86, -70]]), "taxi");
    p.peins(poly([[-62, -72], [-44, -108], [-6, -108], [-6, -72]], 6), "nuitBas");
    p.peins(poly([[6, -72], [6, -108], [40, -108], [66, -72]], 6), "nuitBas");
    const caisse = poly([[-140, -14], [-140, -58], [-108, -78], [98, -78], [138, -62], [142, -14]], 16);
    p.peins(caisse, "taxi");
    p.peins(rect(-150, -36, 300, 30, 2), "ambre", { dans: caisse, opacite: 0.7 });
    for (const a of [-82, 84]) { p.peins(rond(a, -12, 27), "nuitHaut"); p.peins(rond(a, -12, 12), "pierreClaire", { bord: 2 }); }
    p.peins(rect(-20, -140, 40, 18, 6), "lampeVive", { bord: 2 });
    p.peins(rond(132, -48, 10, 12), "lampeVive", { bord: 2 });
    p.peins(rond(-134, -48, 7, 11), "corail", { bord: 2 });
    p.halo(150, -48, 90, "lampe", 0.55);
  }, miroir);
}

/** Traînée de lumière sur la chaussée mouillée : des touches fines, de plus en plus courtes et espacées. */
function reflet(p: Plan, x: number, y: number, l: number, h: number, c: Couleur, force = 0.4) {
  const r = hasard(Math.round(x * 7 + y)), n = Math.max(6, Math.round(h / 22));
  for (let k = 0; k < n; k++) {
    const t = k / n, a = l * (0.62 - t * 0.38) * (0.65 + r() * 0.6);
    p.peins(rond(x + (r() - 0.5) * l * 0.34, y + h * t, a, 3.5 + r() * 4), c, { opacite: force * (1.25 - t), bord: 2 });
  }
}

export const scene: Scene = {
  dessine({ ciel, lointain, sujet, avant }, format) {
    const L = format === "paysage", { w, h } = ciel;
    const hor = L ? 730 : 830, axe = L ? 640 : 540;

    ciel.peins(bande(w, -20, h + 20), "nuit");
    ciel.peins(courbe([[-80, -80], [w + 80, -80], [w + 80, hor * 0.2], [w * 0.6, hor * 0.28], [w * 0.3, hor * 0.2], [-80, hor * 0.3]]), "nuitHaut", { opacite: 0.8, bord: 16 });
    ciel.peins(courbe([[-80, hor * 0.62], [w * 0.35, hor * 0.52], [w * 0.7, hor * 0.6], [w + 80, hor * 0.5], [w + 80, h], [-80, h]]), "nuitBas", { opacite: 0.75, bord: 16 });
    ciel.halo(axe, hor - 40, L ? 620 : 560, "lueur", 0.75);
    ciel.halo(axe, hor, 300, "ambre", 0.35);

    // fond de la rue
    const tours: [number, number, number, Couleur][] = L
      ? [[380, 130, 300, "tourLoin"], [500, 96, 400, "tourClaire"], [590, 106, 250, "tourLoin"], [690, 110, 350, "tourClaire"], [796, 94, 270, "tourLoin"], [880, 130, 430, "tourClaire"], [1010, 120, 300, "tourLoin"]]
      : [[250, 110, 330, "tourLoin"], [350, 92, 470, "tourClaire"], [440, 70, 280, "tourLoin"], [560, 86, 400, "tourClaire"], [645, 80, 300, "tourLoin"], [720, 120, 500, "tourClaire"]];
    tours.forEach(([x, l, H, c], i) => tour(lointain, x, hor + 4, l, H, c, 11 + i, 11));
    lointain.halo(axe, hor - 10, 190, "lampe", 0.4);

    // chaussée et trottoirs
    sujet.peins(bande(w, hor, h + 20), "trottoir");
    const rue: Pt[] = [[axe - 60, hor], [axe + 60, hor], [axe + (L ? 780 : 560), h + 40], [axe - (L ? 640 : 560), h + 40]];
    const sol = poly(rue, 4);
    sujet.peins(sol, "route");
    sujet.peins(courbe([[axe - 26, hor], [axe + 26, hor], [axe + (L ? 260 : 190), h + 40], [axe - (L ? 220 : 190), h + 40]]), "routeClaire", { dans: sol, opacite: 0.65, bord: 10 });

    // façades
    if (L) {
      facade(sujet, -30, 260, 40, 960, 150, 1, "tour", "tourClaire", 3); facade(sujet, 228, 170, 230, 880, 110, 1, "tourClaire", "tourLoin", 5);
      facade(sujet, 1840, 430, -40, 1000, 150, -1, "tour", "tourClaire", 7); facade(sujet, 1412, 280, 150, 900, 130, -1, "tourClaire", "tourLoin", 9);
      facade(sujet, 1134, 170, 330, 830, 80, -1, "tour", "tourLoin", 13);
      boutique(sujet, 6, 948, 210, "corail"); boutique(sujet, 244, 868, 140, "menthe", 0.92);
      boutique(sujet, 1440, 978, 330, "rideau"); boutique(sujet, 1150, 890, 240, "corail", 0.92); boutique(sujet, 980, 815, 150, "menthe", 0.72);
    } else {
      facade(sujet, -30, 235, 60, 1120, 170, 1, "tour", "tourClaire", 3); facade(sujet, 203, 165, 330, 990, 130, 1, "tourClaire", "tourLoin", 5);
      facade(sujet, 1110, 235, -20, 1120, 170, -1, "tour", "tourClaire", 7); facade(sujet, 877, 165, 280, 990, 130, -1, "tourClaire", "tourLoin", 9);
      boutique(sujet, 0, 1106, 196, "corail"); boutique(sujet, 214, 972, 132, "menthe", 0.9);
      boutique(sujet, 886, 1106, 196, "rideau"); boutique(sujet, 734, 972, 132, "corail", 0.9);
    }
    const drapeaux: [number, Enseigne, number][] = L
      ? [[250, { t: "ラーメン", y: 360, fond: "corail", encre: "blanc" }, 1], [418, { t: "本", y: 470, fond: "blanc", encre: "rideau" }, 0.8],
         [955, { t: "薬", y: 500, fond: "menthe", encre: "nuit", larg: 104 }, 0.85], [1112, { t: "カラオケ", y: 300, fond: "rose", encre: "blanc" }, 0.95], [1392, { t: "居酒屋", y: 330, fond: "citron", encre: "nuit" }, 1.2]]
      : [[214, { t: "ラーメン", y: 430, fond: "corail", encre: "blanc" }, 1.12], [386, { t: "本", y: 640, fond: "blanc", encre: "rideau" }, 0.85],
         [694, { t: "薬", y: 580, fond: "menthe", encre: "nuit", larg: 104 }, 0.95], [862, { t: "カラオケ", y: 350, fond: "rose", encre: "blanc" }, 1.12]];
    for (const [x, e, s] of drapeaux) drapeau(sujet, x, e, s);

    // passage piéton, au premier tiers de la chaussée
    const y0 = L ? 905 : 1160, H = L ? 74 : 104;
    const demi = (y: number, c: 0 | 1) => { const k = (y - hor) / (h + 40 - hor); return axe + (rue[c]![0] - axe) + (rue[c ? 2 : 3]![0] - rue[c]![0]) * k; };
    for (let i = 0; i < 9; i++) {
      const u = (y: number, t: number) => demi(y, 0) + (demi(y, 1) - demi(y, 0)) * t, t = 0.04 + i * 0.104;
      sujet.peins(poly([[u(y0, t), y0], [u(y0, t + 0.056), y0], [u(y0 + H, t + 0.056), y0 + H], [u(y0 + H, t), y0 + H]], 3), "pierreClaire", { opacite: 0.75 });
    }
    // reflets
    const refl: [number, number, number, number, Couleur][] = L
      ? [[330, 900, 90, 230, "corail"], [560, 1000, 150, 170, "lampe"], [760, 990, 110, 200, "rose"], [950, 880, 80, 160, "menthe"], [1080, 960, 130, 220, "rose"], [1290, 1010, 150, 180, "citron"], [650, 760, 60, 130, "lampe"]]
      : [[250, 1290, 130, 330, "corail"], [390, 1040, 60, 110, "lampe"], [540, 1310, 150, 300, "lampe"], [700, 1040, 60, 110, "menthe"], [820, 1290, 130, 330, "rose"], [540, 870, 50, 150, "lampe"], [420, 1620, 200, 260, "azur"], [700, 1660, 200, 230, "corail"]];
    for (const [x, y, l, H2, c] of refl) reflet(sujet, x, y, l, H2, c, 0.55);

    // feu, voiture, passants
    const feu = (x: number, y: number, s: number) => sujet.en(x, y, s, () => {
      sujet.peins(rect(-5, -330, 10, 332, 2), "ardoiseClaire", { bord: 2 });
      sujet.peins(rect(-5, -330, 116, 9, 2), "ardoiseClaire", { bord: 2 });
      sujet.peins(rect(56, -344, 96, 38, 12), "nuitHaut");
      sujet.peins(rond(76, -325, 11), "menthe", { bord: 2 }); sujet.peins(rond(104, -325, 11), "tour", { bord: 2 }); sujet.peins(rond(132, -325, 11), "tour", { bord: 2 });
      sujet.halo(76, -325, 60, "menthe", 0.6);
    });
    if (L) {
      feu(452, 860, 0.92); taxi(sujet, 800, 880, 0.78, true);
      passant(sujet, 420, 1000, 0.95, "rideau", "corail", "nuitBas"); passant(sujet, 560, 985, 0.88, "lueur", "citron", "ambre", true);
      passant(sujet, 1010, 1000, 0.95, "feuilleSombre", "azur", "rideau");
    } else {
      feu(330, 1100, 1); taxi(sujet, 640, 1090, 0.72, true);
      passant(sujet, 300, 1290, 1.12, "rideau", "corail", "nuitBas"); passant(sujet, 460, 1262, 1.02, "lueur", "citron", "ambre", true);
      passant(sujet, 800, 1290, 1.12, "feuilleSombre", "azur", "rideau");
    }

    // premier plan : distributeur de boissons, plantes en pot, flaques
    const distributeur = (x: number, y: number, s: number) => avant.en(x, y, s, () => {
      avant.halo(0, -170, 260, "azur", 0.4);
      avant.peins(rond(0, 4, 104, 14), "nuitHaut", { opacite: 0.6 });
      avant.peins(rect(-86, -316, 172, 318, 10), "rideau"); avant.peins(rect(62, -316, 26, 318, 6), "nuitBas", { opacite: 0.7 });
      avant.peins(rect(-70, -298, 126, 166, 8), "lampeVive");
      for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++)
        avant.peins(rect(-62 + c * 23, -290 + r * 53, 15, 34, 5), (["corail", "menthe", "ambre", "azur", "feuille"] as const)[(r * 2 + c) % 5]!, { bord: 1.6 });
      avant.peins(rect(-70, -114, 72, 14, 4), "azur", { bord: 2 }); avant.peins(rect(16, -122, 36, 44, 5), "nuit", { bord: 2 });
      avant.peins(rect(-62, -62, 110, 40, 8), "nuitHaut");
    });
    const pot = (x: number, y: number, s: number) => avant.en(x, y, s, () => {
      for (const [a, b, c] of [[-46, -120, -0.4], [-14, -150, 0], [22, -146, 0.2], [50, -112, 0.5]] as [number, number, number][])
        avant.peins(rond(a, b, 20, 58, c), a < 0 ? "feuilleSombre" : "feuille");
      avant.peins(poly([[-50, -78], [50, -78], [38, 0], [-38, 0]], 8), "corail"); avant.peins(rect(-56, -88, 112, 20, 6), "vermillonSombre");
    });
    if (L) { distributeur(1640, 1090, 1.12); pot(1460, 1110, 0.95); pot(90, 1150, 1.15); }
    else { distributeur(915, 1480, 1.02); pot(170, 1470, 1.0); }
    const flaques: [number, number, number][] = L ? [[640, 1130, 170], [1120, 1140, 150]] : [[400, 1540, 150], [640, 1790, 210], [200, 1800, 130]];
    for (const [x, y, r] of flaques) {
      avant.peins(rond(x, y, r, r * 0.17), "nuitBas", { opacite: 0.75 });
      avant.peins(union(trait([[x - r * 0.6, y - 4], [x - r * 0.1, y - r * 0.08], [x + r * 0.3, y - 6]], 7, 3)), "azur", { opacite: 0.6, bord: 2 });
    }
  },
};
