<script lang="ts">
  /** S'enregistrer et se réécouter à côté du modèle. L'enregistrement reste en mémoire et disparaît avec la page. */
  import { onDestroy } from "svelte";
  import Icone from "./Icone.svelte";
  import { arrete, joue } from "./son.svelte.ts";

  let { id }: { id: string } = $props();
  const possible = typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices;
  let etape = $state<"repos" | "attend" | "enregistre">("repos");
  let refus = $state(false);
  let url = $state<string | null>(null);
  let micro: MediaRecorder | null = null;
  let parti = false;
  const lecteur = new Audio();
  const coupe = () => micro?.stream.getTracks().forEach((t) => t.stop());

  async function parle() {
    arrete(); lecteur.pause();
    refus = false; etape = "attend";
    try {
      const flux = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (parti) return flux.getTracks().forEach((t) => t.stop());
      const m = (micro = new MediaRecorder(flux)), morceaux: Blob[] = [];
      m.ondataavailable = (e) => morceaux.push(e.data);
      m.onstop = () => {
        coupe();
        if (parti) return;
        if (url) URL.revokeObjectURL(url);
        url = URL.createObjectURL(new Blob(morceaux, { type: m.mimeType }));
        etape = "repos";
        reecoute();
      };
      m.start();
      etape = "enregistre";
      // Une phrase de leçon dure quelques secondes : un oubli ne garde pas le micro ouvert.
      setTimeout(() => { if (m.state === "recording") m.stop(); }, 15_000);
    } catch { refus = true; etape = "repos"; }
  }
  function reecoute() { arrete(); lecteur.src = url!; lecteur.play().catch(() => {}); }
  onDestroy(() => { parti = true; if (micro?.state === "recording") micro.stop(); coupe(); lecteur.pause(); if (url) URL.revokeObjectURL(url); });
</script>

{#if possible}
  <div class="voix">
    {#if etape === "enregistre"}<button class="bouton" onclick={() => micro!.stop()}>J'ai fini</button><span role="status">Parle, je t'enregistre.</span>
    {:else}
      <button class="bouton second" disabled={etape === "attend"} onclick={parle}><Icone nom="micro" /> {url ? "Recommencer" : "Répéter à voix haute"}</button>
      {#if url}<button class="lien" onclick={reecoute}>Ma voix</button><button class="lien" onclick={() => { lecteur.pause(); joue(id); }}>Le modèle</button>{/if}
    {/if}
  </div>
  {#if refus}<p class="discret" role="status">Le micro n'est pas autorisé. Tu peux l'activer pour ce site dans les réglages du navigateur.</p>
  {:else if url}<p class="discret">Compare à l'oreille&nbsp;: longueur des voyelles, petits arrêts, rythme. Ta voix n'est ni gardée ni envoyée.</p>{/if}
{/if}

<style>
  .voix { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 16px; }
  .bouton { display: flex; align-items: center; gap: 8px; }
</style>
