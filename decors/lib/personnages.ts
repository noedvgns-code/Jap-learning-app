/** Personnages des dialogues : bonshommes simples, cadrés à mi-corps. Origine : bas du buste. */
import type { Couleur } from "./palette.ts";
import { amas, courbe, poly, rect, rond, trait, union } from "./formes.ts";
import type { Plan } from "./plan.ts";

export interface Allure { haut: Couleur; hautOmbre: Couleur; col: Couleur; cheveux: Couleur; coupe: "carre" | "court" | "chignon" | "queue"; sac?: Couleur; lunettes?: boolean; cravate?: Couleur; tablier?: Couleur; bandeau?: Couleur; joues?: Couleur }

export function personnage(p: Plan, x: number, y: number, s: number, a: Allure) {
  p.en(x, y, s, () => {
    if (a.coupe === "carre") p.peins(courbe([[-118, -430], [-104, -560], [0, -632], [104, -560], [118, -430], [112, -318], [60, -300], [-60, -300], [-112, -318]]), a.cheveux);
    if (a.coupe === "chignon") p.peins(union(rond(0, -574, 50, 44), rond(0, -450, 112, 104)), a.cheveux);
    if (a.coupe === "queue") p.peins(union(courbe([[70, -520], [150, -500], [168, -400], [140, -290], [104, -330], [112, -430]]), rond(0, -450, 110, 106)), a.cheveux);
    if (a.sac) p.peins(rect(-150, -250, 300, 250, 50), a.sac);
    // buste et bras
    const buste = courbe([[-150, 30], [-158, -120], [-126, -236], [-50, -278], [50, -278], [126, -236], [158, -120], [150, 30]]);
    p.peins(buste, a.haut);
    p.peins(courbe([[60, -280], [130, -240], [170, -120], [160, 40], [84, 40], [104, -100]]), a.hautOmbre, { dans: buste, opacite: 0.7 });
    p.peins(union(trait([[-106, -150], [-98, -60], [-104, 30]], 7, 5), trait([[106, -150], [98, -60], [104, 30]], 7, 5)), a.hautOmbre, { dans: buste, opacite: 0.8, bord: 2 });
    if (a.sac) p.peins(union(trait([[-76, -274], [-84, -150], [-80, 30]], 26), trait([[76, -274], [84, -150], [80, 30]], 26)), a.sac, { dans: buste });
    p.peins(poly([[-52, -282], [52, -282], [0, -206]], 14), a.col);
    if (a.tablier) p.peins(union(poly([[-78, -170], [78, -170], [112, 40], [-112, 40]], 16), trait([[-70, -160], [-60, -270]], 14), trait([[70, -160], [60, -270]], 14)), a.tablier, { dans: buste });
    if (a.cravate) p.peins(poly([[-15, -262], [15, -262], [22, -90], [0, -62], [-22, -90]], 5), a.cravate, { dans: buste });
    p.peins(rect(-30, -330, 60, 68, 22), "peau"); p.peins(rect(-30, -318, 60, 22, 10), "boisClair", { opacite: 0.4 });
    // tête
    p.peins(union(rond(-98, -420, 18, 24), rond(98, -420, 18, 24)), "peau");
    p.peins(rond(0, -430, 98, 108), "peau");
    p.peins(union(rond(-54, -392, 20, 13), rond(54, -392, 20, 13)), "corail", { opacite: 0.45, bord: 5 });
    p.peins(union(rond(-36, -424, 8, 11), rond(36, -424, 8, 11)), "cheveux", { bord: 1.6 });
    if (a.lunettes) {
      const verre = (x0: number) => trait([[-27, -4], [-20, -24], [0, -28], [20, -24], [27, -4], [20, 17], [0, 22], [-20, 17], [-27, -4]].map(([u, v]) => [x0 + u!, -424 + v!] as [number, number]), 5, 5);
      p.peins(union(verre(-37), verre(37), trait([[-10, -428], [10, -428]], 5, 5), trait([[-64, -430], [-94, -436]], 5, 5), trait([[64, -430], [94, -436]], 5, 5)), "boisSombre", { bord: 1.5 });
    }
    p.peins(trait([[-18, -384], [0, -374], [18, -384]], 6, 6), "vermillonSombre", { bord: 1.5 });
    if (a.coupe === "carre") {
      p.peins(courbe([[-116, -400], [-112, -520], [-40, -596], [44, -596], [112, -520], [116, -400], [92, -440], [84, -486], [20, -492], [-40, -474], [-86, -486], [-94, -440]]), a.cheveux);
      p.peins(trait([[-70, -540], [-20, -572], [40, -570]], 14, 5), "ardoiseClaire", { opacite: 0.5 });
    } else if (a.coupe === "chignon") {
      p.peins(courbe([[-112, -416], [-106, -506], [-52, -556], [0, -566], [52, -556], [106, -506], [112, -416], [90, -462], [46, -506], [0, -520], [-46, -506], [-90, -462]]), a.cheveux);
      p.peins(trait([[-66, -520], [-24, -544], [30, -546]], 12, 5), "blanc", { opacite: 0.35 });
    } else if (a.coupe === "queue") {
      p.peins(courbe([[-112, -412], [-108, -510], [-44, -566], [44, -566], [108, -510], [112, -412], [94, -458], [58, -498], [-14, -504], [-70, -484], [-96, -450]]), a.cheveux);
      p.peins(trait([[-66, -524], [-20, -550], [36, -550]], 12, 5), "boisClair", { opacite: 0.45 });
    } else {
      p.peins(union(amas([[-70, -510, 44], [-20, -540, 50], [42, -532, 50], [84, -498, 34], [-98, -462, 26], [102, -456, 24], [-52, -490, 34], [6, -494, 34], [58, -488, 34]]), rect(-104, -520, 208, 40, 18)), a.cheveux);
      p.peins(trait([[-60, -548], [-14, -572], [36, -566]], 12, 5), "boisClair", { opacite: 0.55 });
    }
    if (a.bandeau) p.peins(courbe([[-108, -478], [-60, -520], [0, -530], [60, -520], [108, -478], [106, -510], [60, -556], [0, -566], [-60, -556], [-106, -510]]), a.bandeau);
  });
}

export const ALLURES = {
  yuki: { haut: "ambre", hautOmbre: "vermillonClair", col: "blanc", cheveux: "cheveux", coupe: "carre" },
  leo: { haut: "rideau", hautOmbre: "nuitBas", col: "blanc", cheveux: "boisSombre", coupe: "court", sac: "feuilleSombre" },
  tanaka: { haut: "pierreSombre", hautOmbre: "ardoise", col: "blanc", cheveux: "pierre", coupe: "court", lunettes: true, cravate: "vermillonSombre" },
  sato: { haut: "lueur", hautOmbre: "nuitBas", col: "creme", cheveux: "pierreClaire", coupe: "chignon" },
  ken: { haut: "blanc", hautOmbre: "nuageOmbre", col: "nuageOmbre", cheveux: "ardoiseSombre", coupe: "court", cravate: "rideau" },
  mori: { haut: "menthe", hautOmbre: "collineProche", col: "blanc", cheveux: "boisSombre", coupe: "queue", tablier: "rideau", bandeau: "blanc" },
} as const satisfies Record<string, Allure>;
