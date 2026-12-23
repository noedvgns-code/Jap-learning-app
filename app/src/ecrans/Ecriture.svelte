<script lang="ts">
  import type { Lesson } from "../../../schema/content.ts";
  import AtelierSigne from "../lib/AtelierSigne.svelte";
  import Feuille from "../lib/Feuille.svelte";

  let { lecon, signes, apres, suite }: { lecon: Lesson; signes: string[]; apres: () => void; suite: string } = $props();
  let n = $state(0);
  let faits = $state<string[]>([]);
</script>

<Feuille lieu={lecon.place} haut={12}>
  <div class="table">
  <div class="choix" role="group" aria-label="Kanji de la leçon">{#each signes as s, i}<button class={["ja", { fait: faits.includes(s) }]} lang="ja" aria-pressed={n === i} onclick={() => (n = i)}>{s}</button>{/each}</div>
  {#key signes[n]}<AtelierSigne signe={signes[n]!} su={() => (faits = [...new Set([...faits, signes[n]!])])} />{/key}
  </div>
  {#snippet pied()}
    {#if n < signes.length - 1}<button class="bouton second" onclick={apres}>{suite}</button><button class="bouton suite" onclick={() => n++}>Kanji suivant</button>
    {:else}<button class="bouton suite" onclick={apres}>{suite}</button>{/if}
  {/snippet}
</Feuille>

<style>
  .choix { display: flex; justify-content: center; gap: 8px; margin-bottom: 8px; }
  .choix button { width: 50px; height: 50px; text-align: center; font-size: 1.5rem; border-radius: 13px 16px 12px 17px; color: var(--encre-2); }
  .choix button[aria-pressed="true"] { background: var(--papier-2); color: var(--encre); }
  @media (max-height: 700px) { .choix { margin-bottom: 0; } .choix button { height: 44px; } }
  @media (max-height: 520px) { .table { display: flex; justify-content: center; gap: 26px; } .choix { flex-direction: column; justify-content: flex-start; gap: 0; } }
  .choix .fait { color: var(--juste); }
</style>
