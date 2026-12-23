/** Adresses après le # : elles marchent sur un site statique et laissent le bouton Retour fonctionner. */
const lit = () => decodeURIComponent(location.hash.replace(/^#\/?/, "")).split("/").filter(Boolean);
export const route = $state<{ morceaux: string[] }>({ morceaux: lit() });
/** Fenêtres ouvertes, la dernière au-dessus : le bouton Retour ferme celle-là au lieu de changer de page. */
const fenetres: HTMLDialogElement[] = [];
export function fenetreOuverte(boite: HTMLDialogElement): () => void {
  fenetres.push(boite);
  return () => { const i = fenetres.indexOf(boite); if (i >= 0) fenetres.splice(i, 1); };
}
let voulu = false;
addEventListener("hashchange", (e) => {
  // « open » : une fenêtre qu'on vient de fermer peut rester un instant dans la liste.
  const dessus = fenetres.findLast((b) => b.open);
  if (!voulu && dessus) {
    history.pushState(null, "", e.oldURL);
    dessus.close();
    return;
  }
  voulu = false;
  for (const b of [...fenetres]) b.close();
  route.morceaux = lit();
  scrollTo(0, 0);
});
export const va = (chemin: string) => {
  const avant = location.hash;
  location.hash = `#/${chemin}`;
  voulu = location.hash !== avant;
};

export const ETAPES = [
  { id: "scene", titre: "La scène", seance: 1 },
  { id: "recap", titre: "Le récap", seance: 1 },
  { id: "guide", titre: "Exemple guidé", seance: 1 },
  { id: "entrainement", titre: "Entraînement", seance: 1 },
  { id: "ecoute", titre: "Écoute et production", seance: 2 },
  { id: "ecriture", titre: "Écriture", seance: 2 },
  { id: "jeu", titre: "Jeu de rôle", seance: 2 },
  { id: "bilan", titre: "Bilan", seance: 2 },
] as const;
export type Etape = (typeof ETAPES)[number]["id"];
