/** Objets partagés entre décors. Origine : milieu de la base. */
import type { Couleur } from "./palette.ts";
import { amas, courbe, poly, rect, rond, trait, union, type Forme } from "./formes.ts";
import type { Plan } from "./plan.ts";

export function nuage(p: Plan, x: number, y: number, s: number, miroir = false) {
  p.en(x, y, s, () => {
    const f = union(amas([[-105, -38, 52], [-30, -78, 72], [62, -52, 58], [120, -30, 40]]), rect(-150, -58, 306, 58, 28));
    p.peins(f, "nuage");
    p.peins(union(rond(-70, 6, 110, 26), rond(80, 8, 90, 24)), "nuageOmbre", { dans: f, opacite: 0.75 });
  }, miroir);
}

/** Feuillage en trois tons, éclairé d'en haut à gauche, avec quelques touffes à l'intérieur. */
export function feuillage(p: Plan, ronds: [number, number, number][], [sombre, moyen, clair]: [Couleur, Couleur, Couleur]) {
  const f = amas(ronds), decale = (dx: number, dy: number, k: number) => amas(ronds.map(([x, y, r]) => [x + r * dx, y + r * dy, r * k]));
  p.peins(f, sombre);
  p.peins(decale(-0.08, -0.12, 0.92), moyen, { dans: f });
  ronds.forEach(([x, y, r], i) => {
    // une touffe claire, puis le ton moyen par-dessus : il ne reste qu'un croissant de lumière
    const [u, v] = [x - r * 0.1, y - r * 0.18], k = i % 3 === 1 ? 0.52 : 0.66;
    const touffe = amas([[u - r * 0.3 * k, v, r * 0.56 * k], [u + r * 0.12 * k, v - r * 0.26 * k, r * 0.62 * k], [u + r * 0.52 * k, v + r * 0.06 * k, r * 0.46 * k]]);
    p.peins(touffe, clair, { dans: f, opacite: 0.8 });
    p.peins(amas([[u - r * 0.22 * k, v + r * 0.26 * k, r * 0.54 * k], [u + r * 0.2 * k, v + r * 0.08 * k, r * 0.62 * k], [u + r * 0.58 * k, v + r * 0.32 * k, r * 0.46 * k]]), moyen, { dans: f });
  });
}

export function buisson(p: Plan, x: number, y: number, s: number, tons: [Couleur, Couleur, Couleur] = ["feuilleSombre", "feuille", "feuilleClaire"]) {
  p.en(x, y, s, () => feuillage(p, [[-95, -38, 58], [-25, -74, 74], [62, -52, 66], [122, -22, 42], [10, -20, 80]], tons));
}

/** Lanterne de pierre. */
export function lanterne(p: Plan, x: number, y: number, s: number) {
  p.en(x, y, s, () => {
    p.peins(rond(8, 0, 88, 14), "sableOmbre", { opacite: 0.9 });
    p.peins(poly([[-62, 0], [62, 0], [54, -34], [-54, -34]], 8), "pierreSombre");
    p.peins(poly([[-27, -30], [27, -30], [22, -140], [-22, -140]], 6), "pierre");
    p.peins(rect(2, -140, 24, 108, 4), "pierreSombre", { dans: poly([[-27, -30], [27, -30], [22, -140], [-22, -140]], 6), opacite: 0.6 });
    p.peins(poly([[-50, -138], [50, -138], [40, -164], [-40, -164]], 8), "pierreSombre");
    p.peins(rect(-36, -224, 72, 64, 6), "pierre");
    p.peins(rect(-19, -212, 38, 42, 5), "lampe", { bord: 2 });
    p.peins(rect(-11, -204, 22, 26, 4), "lampeVive", { bord: 2 });
    const toit = courbe([[-82, -214], [-46, -244], [-16, -276], [16, -276], [46, -244], [82, -214], [40, -222], [0, -224], [-40, -222]]);
    p.peins(toit, "pierreSombre");
    p.peins(rond(-26, -258, 44, 14, -0.6), "pierre", { dans: toit });
    p.peins(union(rond(0, -282, 15), rond(0, -300, 8, 11)), "pierreSombre");
  });
}

/** Personne sous un parapluie, vue de dos ou de face selon les couleurs. Bonshommes simples, sans visage. */
export function passant(p: Plan, x: number, y: number, s: number, manteau: Couleur, parapluie: Couleur, ombre: Couleur, miroir = false) {
  p.en(x, y, s, () => {
    p.peins(union(rect(-24, -62, 18, 62, 6), rect(6, -62, 18, 62, 6)), "nuitHaut");
    p.peins(poly([[-38, -52], [38, -52], [28, -168], [-28, -168]], 20), manteau);
    p.peins(poly([[6, -50], [40, -50], [30, -170], [14, -170]], 10), "nuit", { dans: poly([[-38, -52], [38, -52], [28, -168], [-28, -168]], 20), opacite: 0.28 });
    p.peins(rond(0, -186, 25, 27), "cheveux");
    p.peins(trait([[30, -110], [34, -270]], 5), "pierreClaire", { bord: 1.5 });
    const toile = courbe([[-88, -216], [-62, -262], [0, -290], [66, -268], [106, -216], [60, -226], [10, -220], [-40, -226]]);
    p.peins(toile, parapluie);
    p.peins(courbe([[20, -290], [80, -262], [112, -212], [58, -222], [40, -250]]), ombre, { dans: toile, opacite: 0.55 });
  }, miroir);
}

export const bande = (w: number, y1: number, y2: number): Forme => rect(-20, y1, w + 40, y2 - y1, 0);
