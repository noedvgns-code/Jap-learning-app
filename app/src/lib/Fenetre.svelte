<script lang="ts">
  import type { Snippet } from "svelte";
  import { fenetreOuverte } from "./route.svelte.ts";
  let { titre, ferme, large = false, children }: { titre: string; ferme: () => void; large?: boolean; children: Snippet } = $props();
  let boite: HTMLDialogElement;
  $effect(() => { boite.showModal(); return fenetreOuverte(boite); });
</script>

<!-- Toucher à côté ferme, comme la touche Échap. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog bind:this={boite} class={{ large }} aria-label={titre} onclose={ferme} onclick={(e) => e.target === boite && boite.close()}>
  <div class="corps">
    {@render children()}
    <button class="bouton second fermer" onclick={() => boite.close()}>Fermer</button>
  </div>
</dialog>

<style>
  dialog { margin: auto auto 0; width: min(100%, 560px); max-width: none; max-height: 92dvh; border: 0; padding: 0; color: var(--encre); background: var(--papier); border-radius: 22px 26px 0 0; overflow-y: auto; overscroll-behavior: contain; }
  dialog.large { width: min(100%, 940px); }
  dialog::backdrop { background: rgb(30 32 70 / 0.5); }
  .corps { display: grid; gap: 10px; padding: 24px 22px calc(18px + env(safe-area-inset-bottom)); }
  .fermer { position: sticky; bottom: 0; }
  @media (min-width: 700px) { dialog { margin: auto; border-radius: 22px 26px 21px 27px; } }
</style>
