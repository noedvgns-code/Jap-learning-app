<script lang="ts">
  import type { Sentence } from "../../../schema/content.ts";
  import { dis, voix } from "./voix.svelte.ts";
  let { phrase }: { phrase: Sentence } = $props();
</script>

{#if voix.ja}
  <button class={["ecouter", { actif: voix.en === phrase.id }]} onclick={(e) => { e.stopPropagation(); dis(phrase); }} aria-label="Écouter la phrase">
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 9.5v5h3.2L12 18.6V5.4L7.2 9.5z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" /><path d="M15.4 9a4.2 4.2 0 0 1 0 6M18 6.4a8 8 0 0 1 0 11.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" /></svg>
  </button>
{/if}

<style>
  .ecouter { flex: none; width: 44px; height: 44px; display: grid; place-items: center; color: var(--mot); border-radius: 50%; }
  .actif { background: var(--papier-2); }
</style>
