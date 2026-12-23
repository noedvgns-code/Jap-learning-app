<script lang="ts">
  import type { Lesson } from "../../../schema/content.ts";
  import { paquets, planDe } from "../lib/contenu.ts";
  import Exercice from "../lib/Exercice.svelte";
  import Feuille from "../lib/Feuille.svelte";

  let { lecon, partie, apres, suite }: { lecon: Lesson; partie: "A" | "B"; apres: () => void; suite: string } = $props();
  // svelte-ignore state_referenced_locally
  const tous = lecon.exercises.filter((e) => e.part === partie);
  /** Les exercices ratés reviennent une fois à la fin. */
  let liste = $state.raw(tous);
  let n = $state(0);
  let justes = $state(0);
  let feuille = $state<HTMLElement>();
  const ex = $derived(liste[n]);
  function fini(juste: boolean) {
    const reprise = n >= tous.length;
    if (juste && !reprise) justes++;
    if (!juste && !reprise) liste = [...liste, ex!];
    n++;
    feuille?.scrollTo(0, 0);
  }
  const plan = $derived(planDe(lecon.id));
</script>

<Feuille lieu={lecon.place} haut={18} bind:defile={feuille}>
  {#if ex}
    <p class="discret compte">{n < tous.length ? `Question ${n + 1} sur ${tous.length}` : "On reprend celle-ci"}</p>
    {#key n}<Exercice {ex} lexique={paquets.get(lecon.id)!.lexique} {fini} />{/key}
  {:else}
    <div class="texte fin">
      <h2>{justes} sur {tous.length} du premier coup</h2>
      {#if partie === "A"}<p>Fin de la première séance. Les {plan.words.length} mots de la leçon, ses {plan.grammar.length} points de grammaire et ses {plan.kanji.length} kanji rejoignent maintenant tes révisions, quelques-uns par jour.</p><p>Tu peux t'arrêter ici et reprendre demain, ou continuer.</p>
      {:else}<p>Tu as écouté, écrit et construit tes phrases. Place à la main.</p>{/if}
    </div>
  {/if}
  {#snippet pied()}{#if !ex}<button class="bouton suite" onclick={apres}>{suite}</button>{/if}{/snippet}
</Feuille>

<style>
  .compte { margin-bottom: 6px; }
  .fin { display: grid; gap: 12px; padding-top: 10px; }
  h2 { font-size: 1.7rem; }
</style>
