<script lang="ts">
  import Decor from "../lib/Decor.svelte";
  import Ecouter from "../lib/Ecouter.svelte";
  import Phrase from "../lib/Phrase.svelte";
  import Question from "../lib/Question.svelte";
  import { explication, lecon, repliques } from "../lib/lecon.ts";
  import type { Lecture, Lieu } from "../lib/types.ts";

  let { lieu, lecture, ouvre }: { lieu: Lieu; lecture: Lecture; ouvre: (m: string) => void } = $props();
  const ETAPES = ["La situation", "Comprendre です", "À toi"];
  let etape = $state(0);
  let feuille = $state<HTMLElement>();
  const va = (n: number) => { etape = n; feuille?.scrollTo(0, 0); };
</script>

<div class="album">
  <div class="image"><Decor {lieu} place="50% 34%" /></div>
  <section class="feuille bord">
    <div class="defile" bind:this={feuille}>
      <header>
        <h1>{etape === 0 ? lecon.title : ETAPES[etape]}</h1>
        {#if etape === 0}<p class="discret">{lecon.goal}</p>{/if}
      </header>
      {#if etape === 0}
        <ol class="dialogue">
          {#each repliques as r}
            <li>
              <span class="qui">{r.speaker}</span>
              <div><p class="jp"><Phrase phrase={r.phrase} {lecture} {ouvre} /></p><p class="discret">{r.phrase.fr}</p></div>
              <Ecouter phrase={r.phrase} />
            </li>
          {/each}
        </ol>
      {:else if etape === 1}
        <div class="texte">
          <p>{explication.body}</p>
          <h2>Le piège en français</h2><p>{explication.trap}</p>
          <h2>Selon la personne</h2><p>{explication.register}</p>
        </div>
      {:else}<Question />{/if}
    </div>
    <nav>
      {#if etape > 0}<button class="bouton second" onclick={() => va(etape - 1)}>Retour</button>{/if}
      {#if etape < 2}<button class="bouton suite" onclick={() => va(etape + 1)}>{ETAPES[etape + 1]}</button>{:else}<button class="bouton suite" onclick={() => va(0)}>Relire le dialogue</button>{/if}
    </nav>
  </section>
</div>

<style>
  .album { height: 100%; display: grid; grid-template-rows: 40% 60%; }
  .image { position: relative; margin-bottom: -4px; }
  .feuille { position: relative; background: var(--papier); min-height: 0; display: grid; grid-template-rows: 1fr auto; }
  .defile { overflow-y: auto; padding: 8px 22px 20px; }
  header { margin-bottom: 14px; }
  h1 { font-size: 1.9rem; line-height: 1.15; font-weight: 700; }
  h2 { font-size: 1.15rem; margin-top: 18px; }
  li { display: grid; grid-template-columns: 46px 1fr auto; gap: 8px; align-items: center; padding: 9px 0; }
  li + li { border-top: 2px dotted var(--trait); }
  .qui { font-weight: 700; align-self: start; padding-top: 0.75em; }
  .jp { font-size: 1.32rem; line-height: 1.95; }
  li .discret { line-height: 1.3; }
  .texte { font-size: 1.2rem; max-width: 36em; }
  nav { display: flex; gap: 10px; padding: 12px 22px calc(14px + env(safe-area-inset-bottom)); }
  .suite { flex: 1; }
  @media (min-aspect-ratio: 1/1) {
    .album { grid-template: 100% / 1fr minmax(400px, 44%); }
    .image { margin: 0 -44% 0 0; margin-right: calc(-1 * max(400px, 44vw)); }
    .feuille { margin: 34px 26px 26px 0; }
    .defile { padding: 12px 34px 20px; } nav { padding: 14px 34px 26px; }
  }
  @media (min-width: 700px) and (max-aspect-ratio: 1/1) { .defile, nav { padding-left: 12vw; padding-right: 12vw; } .jp { font-size: 1.6rem; } }
</style>
