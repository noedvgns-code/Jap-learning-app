<script lang="ts">
  /** La scène : décor plein écran, personnages, bulle de celui qui parle, et une feuille en bas. */
  import type { Snippet } from "svelte";
  import { personnages, portrait } from "./contenu.ts";
  import Decor from "./Decor.svelte";

  let { lieu, presents, parle = null, bulle, bas, dessus, cle = 0, cote = false }: { lieu: string; presents: string[]; parle?: string | null; bulle?: Snippet | undefined; bas: Snippet; dessus?: Snippet; cle?: unknown; /** Téléphone couché : panneau à droite plutôt qu'en bas. */ cote?: boolean } = $props();
  const x = $derived(((Math.max(0, presents.indexOf(parle ?? "")) + 0.5) / Math.max(1, presents.length)) * 100);
</script>

<div class={["scene", { cote }]}>
  <Decor {lieu} />
  <div class="jeu">
    {#if dessus}{@render dessus()}{/if}
    {#if bulle}{#key cle}<div class="bulle" style:--x={`${x}%`}>{@render bulle()}</div>{/key}{/if}
    {#if presents.length}
      <div class={["gens", { trois: presents.length > 2 }]}>
        {#each presents as p (p)}<img class={{ retrait: parle && p !== parle }} src={portrait(p)} alt={personnages[p]!.name} />{/each}
      </div>
    {/if}
  </div>
  <div class="bas bord">{@render bas()}</div>
</div>

<style>
  .scene { position: relative; height: 100%; display: grid; grid-template: minmax(0, 1fr) auto / minmax(0, 1fr); overflow: hidden; }
  .jeu { position: relative; min-height: 0; display: flex; flex-direction: column; justify-content: flex-end; }
  .gens { --h: min(38dvh, 74vw); display: flex; justify-content: space-around; align-items: flex-end; flex: 0 1 var(--h); min-height: 0; padding: 0 2%; }
  .gens.trois { --h: min(33dvh, 54vw); }
  .gens img { height: 100%; min-width: 0; object-fit: contain; object-position: 50% 100%; transition: transform 0.25s ease; transform-origin: 50% 100%; }
  /* Trop peu de place : mieux vaut personne que des personnages minuscules. */
  .gens { container-type: size; }
  @container (max-height: 100px) { .gens img { visibility: hidden; } }
  .retrait { transform: scale(0.9); }
  .bulle { flex: none; position: relative; z-index: 1; margin: 0 14px 26px; background: var(--papier); padding: 10px 18px 14px; border-radius: 26px 30px 24px 32px / 30px 24px 32px 26px; animation: vient 0.22s ease-out; }
  .bulle::after { content: ""; position: absolute; left: clamp(24px, calc(var(--x) - 17px), calc(100% - 58px)); bottom: -21px; width: 34px; height: 24px; background: var(--papier); clip-path: path("M0 0 H34 C26 8 20 16 12 24 C13 14 9 6 0 0 Z"); }
  @keyframes vient { from { transform: translateY(8px) scale(0.98); } }
  .bas { position: relative; z-index: 2; background: var(--papier); max-height: 62dvh; min-height: 0; overflow: visible; display: grid; grid-template-columns: minmax(0, 1fr); }
  @media (min-width: 700px) {
    .gens { --h: min(44dvh, 42vw); padding: 0 12%; } .gens.trois { --h: min(40dvh, 34vw); }
    .bulle { width: min(80%, 760px); margin: 0 auto 28px; padding: 14px 28px 20px; }
  }
  /* Téléphone couché : la bulle à côté des personnages, ou le panneau à côté de la scène. */
  @media (max-height: 520px) and (orientation: landscape) {
    .scene:not(.cote) .jeu { flex-direction: row-reverse; justify-content: flex-start; align-items: flex-end; }
    .scene:not(.cote) .gens { flex: 0 0 44%; height: min(100%, 52dvh); padding: 0 1%; }
    .scene:not(.cote) .bulle { flex: 1; width: auto; align-self: center; margin: 0 16px 0 10px; }
    .scene:not(.cote) .bulle::after { left: -24px; bottom: 34px; transform: rotate(90deg); }
    .cote { grid-template: minmax(0, 1fr) / minmax(0, 1fr) minmax(0, 1fr); }
    .cote .bas { max-height: none; align-content: center; } .cote .bas::before { display: none; }
    .cote .bulle { width: auto; margin: 0 12px 24px; padding: 8px 18px 10px; }
  }
</style>
