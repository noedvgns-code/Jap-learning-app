<script lang="ts">
  /** Page d'album : l'image du lieu, puis une feuille de papier. À côté l'une de l'autre sur grand écran. */
  import type { Snippet } from "svelte";
  import Decor from "./Decor.svelte";
  let { lieu, haut = 30, children, pied, defile = $bindable() }: { lieu: string; haut?: number; children: Snippet; pied?: Snippet; defile?: HTMLElement | undefined } = $props();
</script>

<div class="album" style:--haut={`${haut}%`}>
  <div class="image"><Decor {lieu} place="50% 27%" anime={haut > 24} /></div>
  <section class="feuille bord">
    <div class="defile" bind:this={defile}><div class="contenu">{@render children()}</div></div>
    {#if pied}<div class="pied">{@render pied()}</div>{/if}
  </section>
</div>

<style>
  .album { height: 100%; display: grid; grid-template-rows: var(--haut) minmax(0, 1fr); overflow: hidden; }
  .image { position: relative; margin-bottom: -4px; }
  .feuille { position: relative; background: var(--papier); min-height: 0; display: grid; grid-template-rows: minmax(0, 1fr) auto; }
  .defile { overflow-y: auto; overscroll-behavior: contain; padding: 8px 22px 24px; }
  .contenu { max-width: 40em; margin: auto; }
  .pied { display: flex; gap: 10px; padding: 10px 22px calc(14px + env(safe-area-inset-bottom)); width: 100%; max-width: 44em; margin: auto; }
  .pied > :global(.suite) { flex: 1; }
  @media (min-width: 700px) and (max-aspect-ratio: 1/1) { .album { grid-template-rows: calc(var(--haut) * 1.45) minmax(0, 1fr); } }
  @media (max-height: 520px) { .album { grid-template-rows: 0 minmax(0, 1fr); } .bord::before { display: none; } }
  @media (min-aspect-ratio: 1/1) and (min-width: 900px) {
    .album { grid-template: 100% / 1fr minmax(440px, 50%); }
    .image { margin: 0 calc(-1 * max(440px, 50vw)) 0 0; }
    .feuille { margin: 34px 26px 26px 0; }
    .defile { padding: 12px 34px 24px; } .pied { padding: 12px 34px 24px; }
  }
</style>
