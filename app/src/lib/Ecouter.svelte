<script lang="ts">
  import Icone from "./Icone.svelte";
  import { joue, son } from "./son.svelte.ts";
  let { id, lent = false, quoi = "la phrase" }: { id: string; lent?: boolean; quoi?: string } = $props();
</script>

<button class="rond" aria-pressed={son.en === id} onclick={(e) => { e.stopPropagation(); joue(id); }} aria-label={`Écouter ${quoi}`}><Icone nom="son" /></button>
{#if lent}<button class="rond" onclick={(e) => { e.stopPropagation(); joue(id, true); }} aria-label={`Écouter ${quoi} lentement`}><Icone nom="lent" taille={26} /></button>{/if}
