<script lang="ts">
  import Decor from "../lib/Decor.svelte";
  import Ecouter from "../lib/Ecouter.svelte";
  import Phrase from "../lib/Phrase.svelte";
  import Question from "../lib/Question.svelte";
  import { explication, repliques } from "../lib/lecon.ts";
  import type { Lecture, Lieu } from "../lib/types.ts";
  import leo from "../../../decors/interface/leo.webp";
  import yuki from "../../../decors/interface/yuki.webp";

  let { lieu, lecture, ouvre }: { lieu: Lieu; lecture: Lecture; ouvre: (m: string) => void } = $props();
  let n = $state(0);
  let traduit = $state(false);
  let panneau = $state<"explication" | "question" | null>(null);
  const r = $derived(repliques[n]!);
  const va = (k: number) => { n = k; traduit = false; };
</script>

<div class="scene">
  <Decor {lieu} place="50% 50%" />
  <div class="jeu">
    {#if !panneau}{#key n}
      <div class={["bulle", { droite: r.speaker === "Léo" }]}>
        <div class="tete"><span class="qui">{r.speaker}</span><Ecouter phrase={r.phrase} /></div>
        <p class="jp"><Phrase phrase={r.phrase} {lecture} {ouvre} /></p>
        {#if traduit}<p class="fr">{r.phrase.fr}</p>{:else}<button class="voir" onclick={() => (traduit = true)}>Voir en français</button>{/if}
      </div>
    {/key}{/if}
    <img class={["yuki", { retrait: r.speaker !== "Yuki" }]} src={yuki} alt="Yuki" />
    <img class={["leo", { retrait: r.speaker !== "Léo" }]} src={leo} alt="Léo" />
  </div>
  <div class="bas bord">
    {#if panneau}
      <div class="panneau">
        {#if panneau === "explication"}
          <h2>Nom + です</h2><p>{explication.body}</p><p><strong>Le piège.</strong> {explication.trap}</p><p><strong>Entre amis.</strong> {explication.register}</p>
        {:else}<Question />{/if}
      </div>
      <nav><button class="bouton second" onclick={() => (panneau = null)}>Revenir au dialogue</button></nav>
    {:else}
      <nav>
        <button class="bouton second" disabled={n === 0} onclick={() => va(n - 1)} aria-label="Réplique précédente">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </button>
        <button class="bouton second" onclick={() => (panneau = "explication")}>Pourquoi です ?</button>
        {#if n < repliques.length - 1}<button class="bouton suite" onclick={() => va(n + 1)}>Suite</button>
        {:else}<button class="bouton suite" onclick={() => (panneau = "question")}>À toi</button>{/if}
      </nav>
    {/if}
  </div>
</div>

<style>
  .scene { position: relative; height: 100%; display: grid; grid-template-rows: 1fr auto; overflow: hidden; }
  .jeu { position: relative; min-height: 0; }
  .jeu img { position: absolute; bottom: 0; height: min(46%, 78vw); transition: transform 0.25s ease; transform-origin: 50% 100%; }
  .yuki { left: 4%; } .leo { right: 4%; }
  .retrait { transform: scale(0.9); }
  .bulle { position: absolute; z-index: 1; left: 16px; right: 16px; bottom: calc(min(46%, 78vw) + 24px); background: var(--papier); padding: 12px 20px 16px; border-radius: 26px 30px 24px 32px / 30px 24px 32px 26px; animation: vient 0.22s ease-out; }
  .bulle::after { content: ""; position: absolute; left: 18%; bottom: -21px; width: 34px; height: 24px; background: var(--papier); clip-path: path("M0 0 H34 C26 8 20 16 12 24 C13 14 9 6 0 0 Z"); }
  .bulle.droite::after { left: auto; right: 18%; transform: scaleX(-1); }
  @keyframes vient { from { transform: translateY(8px) scale(0.98); } }
  .tete { display: flex; align-items: center; justify-content: space-between; min-height: 32px; }
  .qui { font-weight: 700; color: var(--accent); }
  .jp { font-size: 1.55rem; line-height: 1.95; }
  .voir { min-height: 36px; color: var(--encre-2); text-decoration: underline; text-underline-offset: 3px; }
  .fr { min-height: 36px; padding-top: 4px; }
  .bas { position: relative; z-index: 2; background: var(--papier); }
  nav { display: flex; gap: 10px; padding: 8px 16px calc(14px + env(safe-area-inset-bottom)); max-width: 640px; margin: auto; }
  nav .suite { flex: 1; }
  nav button:disabled { opacity: 0.4; }
  nav > :only-child { flex: 1; }
  .panneau { max-height: 58dvh; overflow-y: auto; padding: 10px 22px 12px; display: grid; gap: 10px; max-width: 640px; margin: auto; }
  h2 { font-size: 1.5rem; }
  @media (min-width: 700px) {
    .jeu img { height: min(56%, 46vw); } .yuki { left: 14%; } .leo { right: 14%; }
    .bulle { left: 14%; right: 26%; bottom: calc(min(56%, 46vw) + 20px); padding: 16px 28px 20px; } .bulle.droite { left: 26%; right: 14%; } .jp { font-size: 1.9rem; }
  }
</style>
