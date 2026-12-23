<script lang="ts">
  import Decor from "../lib/Decor.svelte";
  import Ecouter from "../lib/Ecouter.svelte";
  import Phrase from "../lib/Phrase.svelte";
  import Question from "../lib/Question.svelte";
  import { explication, lecon, repliques } from "../lib/lecon.ts";
  import type { Lecture, Lieu } from "../lib/types.ts";

  let { lieu, lecture, ouvre }: { lieu: Lieu; lecture: Lecture; ouvre: (m: string) => void } = $props();
  let choisie = $state(0);
  const r = $derived(repliques[choisie]!);
</script>

<div class="fond"><Decor {lieu} place="50% 22%" /></div>
<div class="cahier">
  <article class="page bord">
    <h1>{lecon.title}</h1>
    <p class="but">{lecon.goal}</p>

    <div class="lecture">
      <!-- Colonnes lues de droite à gauche, comme dans un livre japonais. -->
      <div class="colonnes">
        {#each repliques as q, i}
          <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
          <div class={["colonne", { ici: i === choisie }]} onclick={() => (choisie = i)}>
            <button class="nom" aria-pressed={i === choisie} onclick={() => (choisie = i)}>{q.speaker}</button>
            <Phrase phrase={q.phrase} {lecture} {ouvre} />
          </div>
        {/each}
      </div>
      <div class="marge" aria-live="polite">
        <div><strong>{r.speaker}</strong><p>{r.phrase.fr}</p></div>
        <Ecouter phrase={r.phrase} />
      </div>
    </div>

    <h2>Dire qui tu es</h2>
    <div class="schema">
      <div><span class="ja" lang="ja">レオ</span><small>un nom</small></div>
      <div><span class="ja" lang="ja">です</span><small>« je suis », poli</small></div>
    </div>
    <div class="deux">
      <p>{explication.body}</p>
      <aside><strong>Le piège en français</strong><p>{explication.trap}</p></aside>
    </div>
    <p class="registre">{explication.register}</p>

    <h2>À toi</h2>
    <Question serre />
  </article>
</div>

<style>
  .fond { position: absolute; inset: 0; }
  @media (max-width: 699px) { .fond { bottom: auto; height: 56dvh; } }
  .cahier { position: absolute; inset: 0; overflow-y: auto; }
  .page { position: relative; margin: 27dvh 0 0; background: var(--papier); padding: 10px 22px calc(40px + env(safe-area-inset-bottom)); min-height: 74dvh; }
  h1 { font-size: 2.1rem; line-height: 1.1; }
  .but { margin: 4px 0 18px; max-width: 28em; }
  h2 { font-size: 1.45rem; margin: 30px 0 10px; }
  .colonnes { writing-mode: vertical-rl; display: flex; flex-direction: column; justify-content: space-between; width: 100%; height: 350px; }
  .colonne { cursor: pointer; font-size: 1.16rem; line-height: 1.7; padding: 10px 2px; border-radius: 14px; }
  .colonne.ici { background: var(--papier-2); }
  .nom { writing-mode: horizontal-tb; font-size: 0.95rem; font-weight: 700; margin-bottom: 12px; color: var(--accent); }
  .marge { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 76px; margin-top: 10px; padding-top: 10px; border-top: 2px dotted var(--trait); }
  .schema { display: flex; gap: 6px; margin-bottom: 14px; }
  .schema div { display: grid; text-align: center; background: var(--papier-2); padding: 8px 18px 10px; border-radius: 14px 5px 5px 16px; }
  .schema div + div { border-radius: 5px 16px 14px 5px; }
  .schema .ja { font-size: 1.6rem; } small { font-size: 0.95rem; color: var(--encre-2); }
  .deux { display: grid; gap: 14px; }
  aside { border-left: 4px solid var(--accent); padding-left: 14px; }
  .registre { margin-top: 12px; }
  @media (min-width: 700px) {
    .page { width: min(860px, 86%); margin: 20dvh auto 40px; padding: 18px 52px 48px; }
    .colonnes { height: 380px; justify-content: space-around; } .colonne { font-size: 1.65rem; }
    .deux { grid-template-columns: 1.5fr 1fr; gap: 30px; }
  }
</style>
