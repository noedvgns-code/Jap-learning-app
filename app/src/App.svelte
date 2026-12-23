<script lang="ts">
  import FicheMot from "./lib/FicheMot.svelte";
  import type { Lecture, Lieu } from "./lib/types.ts";
  import Album from "./maquettes/Album.svelte";
  import Cahier from "./maquettes/Cahier.svelte";
  import DansLaScene from "./maquettes/DansLaScene.svelte";
  import bord from "../../decors/interface/bord.webp";

  const MAQUETTES = { album: ["Album", Album], scene: ["Scène", DansLaScene], cahier: ["Cahier", Cahier] } as const;
  type Nom = keyof typeof MAQUETTES;
  const [a, b] = location.hash.slice(1).split("-");
  let nom = $state<Nom>(a && a in MAQUETTES ? (a as Nom) : "album");
  let lieu = $state<Lieu>(b === "nuit" ? "tokyo-nuit" : "sanctuaire");
  let lecture = $state<Lecture>("toujours");
  let mot = $state<string | null>(null);
  $effect(() => history.replaceState(null, "", `#${nom}-${lieu === "sanctuaire" ? "jour" : "nuit"}`));
  const Vue = $derived(MAQUETTES[nom][1]);
</script>

<div class={["app", { nuit: lieu === "tokyo-nuit" }]} style:--bord={`url(${bord})`}>
  <!-- Barre d'essai, absente de la future app -->
  <div class="essai" role="toolbar" aria-label="Choisir la maquette">
    {#each Object.entries(MAQUETTES) as [k, [titre]]}<button aria-pressed={nom === k} onclick={() => (nom = k as Nom)}>{titre}</button>{/each}
    <span></span>
    <button aria-pressed={lieu === "tokyo-nuit"} onclick={() => (lieu = lieu === "sanctuaire" ? "tokyo-nuit" : "sanctuaire")}>Nuit</button>
    <button aria-pressed={lecture === "toujours"} onclick={() => (lecture = lecture === "toujours" ? "jamais" : "toujours")}>Lectures</button>
  </div>
  <main>{#key nom}<Vue {lieu} {lecture} ouvre={(m: string) => (mot = m)} />{/key}</main>
  {#if mot}<FicheMot {mot} ferme={() => (mot = null)} />{/if}
</div>

<style>
  .app { height: 100dvh; display: grid; grid-template-rows: auto 1fr; }
  .essai { display: flex; gap: 2px; padding: calc(4px + env(safe-area-inset-top)) 6px 4px; background: #1b1f4f; color: #fffdf6; font-size: 0.98rem; }
  .essai span { flex: 1; }
  .essai button { min-height: 40px; padding: 4px 9px; border-radius: 9px; }
  .essai button[aria-pressed="true"] { background: #fffdf6; color: #1b1f4f; font-weight: 700; }
  main { position: relative; min-height: 0; overflow: hidden; }
</style>
