/** La lumière suit l'heure de l'appareil, sauf choix contraire dans les réglages. */
import { etat } from "./etat.svelte.ts";

export type Moment = "matin" | "jour" | "soir" | "nuit";
export const momentDe = (h: number): Moment => (h < 6 || h >= 20 ? "nuit" : h < 9 ? "matin" : h < 17 ? "jour" : "soir");

class Lumiere {
  heure = $state(new Date().getHours());
  moment = $derived<Moment>(etat.reglages.lumiere === "auto" ? momentDe(this.heure) : etat.reglages.lumiere);
}
export const lumiere = new Lumiere();
setInterval(() => (lumiere.heure = new Date().getHours()), 60e3);
