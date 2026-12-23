/** La boîte de crayons, commune à tous les décors. Un décor n'invente pas de couleur. */
export const C = {
  // jour
  ciel: "#8fd6f6", cielClair: "#b9e8fb", cielBas: "#dcf3f6", nuage: "#ffffff", nuageOmbre: "#dcedf8",
  colline: "#7fb4d6", collineProche: "#74bfa6",
  feuille: "#4fae5e", feuilleClaire: "#86cb5c", feuilleSombre: "#2f8659", tilleul: "#b4d957",
  sable: "#ecdfc6", sableOmbre: "#d9c8aa", sableClair: "#f6eedd",
  pierre: "#a7a4b2", pierreClaire: "#c8c5cf", pierreSombre: "#7e7a8e",
  vermillon: "#ee6040", vermillonSombre: "#cf4632", vermillonClair: "#f98a63",
  ardoise: "#56546a", ardoiseClaire: "#73718a", ardoiseSombre: "#3f3d53",
  bois: "#9a6a48", boisSombre: "#704a38", boisClair: "#c99a68", paille: "#e8c878",
  creme: "#fbeecb", blanc: "#fffdf6", mur: "#f3dcb8", tuile: "#6f8fb5", tuileRouge: "#d98a6a",
  // lumières
  lampe: "#ffdc72", lampeVive: "#fff0ae", ambre: "#ffb547",
  // nuit : colorée, jamais noire
  nuit: "#232a63", nuitHaut: "#1b1f4f", nuitBas: "#4a4a96", lueur: "#8b62a8",
  tour: "#343a7c", tourClaire: "#454c94", tourSombre: "#292e68", tourLoin: "#4b4f9b",
  route: "#30345f", routeClaire: "#464b82", trottoir: "#5a5c92",
  corail: "#ff7a66", rose: "#ff9ac0", menthe: "#6fe0c0", azur: "#62bdf5", citron: "#ffe45e",
  taxi: "#f5b72f", peau: "#f4c7a4", cheveux: "#3a3350", rideau: "#3e5fa8",
} as const;
export type Couleur = keyof typeof C;
