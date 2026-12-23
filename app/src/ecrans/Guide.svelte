<script lang="ts">
  import type { Lesson } from "../../../schema/content.ts";
  import { phrases } from "../lib/contenu.ts";
  import Ecouter from "../lib/Ecouter.svelte";
  import Icone from "../lib/Icone.svelte";
  import Phrase from "../lib/Phrase.svelte";
  import Plateau from "../lib/Plateau.svelte";
  import { joue } from "../lib/son.svelte.ts";
  import Texte from "../lib/Texte.svelte";

  let { lecon, apres }: { lecon: Lesson; apres: () => void } = $props();
  let n = $state(-1);
  const g = $derived(lecon.guided), p = $derived(phrases.get(g.sentence)!), fin = $derived(n === g.steps.length - 1);
  const va = (k: number) => { n = k; if (k === g.steps.length - 1) joue(`phrase:${p.id}`); };
</script>

<Plateau cote lieu={lecon.place} presents={["leo"]} parle="leo" bulle={n < 0 ? undefined : bulle}>
  {#snippet bas()}
    <div class="panneau" aria-live="polite">
      <p><Texte t={n < 0 ? g.intro : g.steps[n]!.text} /></p>
      <div class="nav">
        {#if n >= 0}<button class="bouton second" onclick={() => va(n - 1)} aria-label="Morceau précédent"><Icone nom="gauche" taille={22} /></button>{/if}
        {#if fin}<button class="bouton suite" onclick={apres}>À toi maintenant</button>{:else}<button class="bouton suite" onclick={() => va(n + 1)}>{n < 0 ? "Commencer" : "Morceau suivant"}</button>{/if}
      </div>
    </div>
  {/snippet}
</Plateau>

{#snippet bulle()}
  <div class="tete"><p class="jp"><Phrase phrase={p} jusqua={fin ? 99 : g.steps[n]!.upto} />{#if !fin}<span class="reste" aria-hidden="true"></span>{/if}</p>{#if fin}<Ecouter id={`phrase:${p.id}`} lent />{/if}</div>
  {#if fin}<p class="discret">{p.fr}</p>{/if}
{/snippet}

<style>
  .panneau { display: grid; gap: 14px; padding: 10px 22px calc(14px + env(safe-area-inset-bottom)); width: 100%; max-width: 680px; margin: auto; font-size: 1.15rem; }
  .panneau > p { min-height: 5.5em; }
  @media (max-height: 520px) { .panneau > p { min-height: 0; } }
  .nav { display: flex; gap: 10px; } .suite { flex: 1; }
  .tete { display: flex; flex-wrap: wrap; align-items: center; }
  .jp { flex: 1; font-size: 1.6rem; line-height: 1.95; }
  .reste { display: inline-block; width: 2.2em; margin-left: 6px; border-bottom: 3px dotted var(--trait); }
</style>
