/** Le seul endroit qui dit ce qui est gratuit. Un module absent de la liste est payant : ce qui sortira plus tard l'est donc d'office. */
import type { Offre } from "../../../schema/content.ts";

export const payant = (offre: Offre, module: string) => !offre.gratuits.includes(module);
/** Dernier module gratuit : c'est à la fin de celui-là qu'on parle de la suite. */
export const dernierGratuit = (offre: Offre) => offre.gratuits.at(-1);
export const prix = (offre: Offre) => `${offre.prix.toLocaleString("fr-FR")}\u00a0€`;
