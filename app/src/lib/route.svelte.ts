/** Adresses après le # : elles marchent sur un site statique et laissent le bouton Retour fonctionner. */
const lit = () => decodeURIComponent(location.hash.replace(/^#\/?/, "")).split("/").filter(Boolean);
export const route = $state<{ morceaux: string[] }>({ morceaux: lit() });
addEventListener("hashchange", () => { route.morceaux = lit(); scrollTo(0, 0); });
export const va = (chemin: string) => { location.hash = `#/${chemin}`; };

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
