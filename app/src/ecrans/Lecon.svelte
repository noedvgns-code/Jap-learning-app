<script lang="ts">
  import type { Lesson } from "../../../schema/content.ts";
  import Barre from "../lib/Barre.svelte";
  import { planDe } from "../lib/contenu.ts";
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
  $effect(() => { garde(lecon.id); prepare(lecon.sentences.map((s) => `phrase:${s.id}`)); });
  $effect(() => { void etape; return arrete; });

  async function apres() {
    // Pendant l'enregistrement, la page peut changer (double appui, bouton Retour) : on retient d'où l'on part.
    const ici = etape, s = ETAPES[n + 1];
    if (!etat.etapes.has(`${lecon.id}/${ici}`)) await etat.note({ k: "etape", lecon: lecon.id, etape: ici });
    // Les mots entrent dans les révisions à la fin de la première séance.
    if (ici === "entrainement" && !etat.journal.some((e) => e.k === "apprend" && e.lecon === lecon.id)) {
      await etat.note({ k: "apprend", lecon: lecon.id });
      navigator.storage?.persist?.().catch(() => {});
    }
    if (etape === ici) va(s ? `lecon/${lecon.id}/${s.id}` : "");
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
