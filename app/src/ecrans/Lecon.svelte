<script lang="ts">
  import type { Lesson } from "../../../schema/content.ts";
  import Barre from "../lib/Barre.svelte";
  import { planDe, portrait } from "../lib/contenu.ts";
  import { etat } from "../lib/etat.svelte.ts";
  import { garde } from "../lib/horsligne.svelte.ts";
  import { ETAPES, va, type Etape } from "../lib/route.svelte.ts";
  import { arrete, prepare } from "../lib/son.svelte.ts";
  import Bilan from "./Bilan.svelte";
  import Ecriture from "./Ecriture.svelte";
  import Exercices from "./Exercices.svelte";
  import Guide from "./Guide.svelte";
  import Jeu from "./Jeu.svelte";
  import Recap from "./Recap.svelte";
  import Scene from "./Scene.svelte";

  let { lecon, etape }: { lecon: Lesson; etape: Etape } = $props();
  const n = $derived(ETAPES.findIndex((e) => e.id === etape));
  $effect(() => { for (const p of new Set(lecon.dialogue.map((d) => d.speaker))) new Image().src = portrait(p); });
  $effect(() => { garde(lecon.id); prepare(lecon.sentences.map((s) => `phrase:${s.id}`)); });
  $effect(() => { if (!etat.reglages.commence) etat.regle({ commence: true }); });
  $effect(() => { void etape; return arrete; });

  async function apres() {
    // Pendant l'enregistrement, on peut quitter la page (double appui, bouton Retour) : tout est retenu d'avance.
    const page = location.hash, id = lecon.id, ici = etape, s = ETAPES[n + 1];
    if (!etat.etapes.has(`${id}/${ici}`)) await etat.note({ k: "etape", lecon: id, etape: ici });
    // Les mots entrent dans les révisions à la fin de la première séance.
    if (ici === "entrainement" && !etat.journal.some((e) => e.k === "apprend" && e.lecon === id)) {
      await etat.note({ k: "apprend", lecon: id });
      navigator.storage?.persist?.().catch(() => {});
    }
    if (location.hash === page) va(s ? `lecon/${id}/${s.id}` : "");
  }
  const suite = $derived(ETAPES[n + 1]?.titre ?? "Accueil");
</script>

<Barre titre={ETAPES[n]!.titre} lecon={lecon.id} {etape} />
<main>
  {#key etape}
    {#if etape === "scene"}<Scene {lecon} {apres} />
    {:else if etape === "recap"}<Recap {lecon} {apres} {suite} />
    {:else if etape === "guide"}<Guide {lecon} {apres} />
    {:else if etape === "entrainement"}<Exercices {lecon} partie="A" {apres} {suite} />
    {:else if etape === "ecoute"}<Exercices {lecon} partie="B" {apres} {suite} />
    {:else if etape === "ecriture"}<Ecriture {lecon} signes={planDe(lecon.id).kanji} {apres} {suite} />
    {:else if etape === "jeu"}<Jeu {lecon} {apres} />
    {:else}<Bilan {lecon} {apres} />{/if}
  {/key}
</main>
