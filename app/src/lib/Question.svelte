<script lang="ts">
  import { question } from "./lecon.ts";
  let { serre = false }: { serre?: boolean } = $props();
  let choix = $state<number | null>(null);
  let retour = $state<HTMLElement>();
  $effect(() => { if (choix !== null) retour?.scrollIntoView({ block: "nearest" }); });
  const choisi = $derived(choix === null ? null : question.options[choix]!);
</script>

<div class={["question", { serre }]}>
  <p class="consigne">{question.instruction}</p>
  <ul>
    {#each question.options as o, i}
      <li>
        <button class={["ja option", choix === i && (o.correct ? "juste" : "faux")]} lang="ja" aria-pressed={choix === i} onclick={() => (choix = i)}>{o.text}</button>
      </li>
    {/each}
  </ul>
  <p bind:this={retour} class={["retour", choisi && (choisi.correct ? "juste" : "faux")]} aria-live="polite">
    {#if choisi}<strong>{choisi.correct ? "Oui." : "Non."}</strong> {choisi.correct ? "Son nom, puis です. Rien de plus." : choisi.why}{/if}
  </p>
</div>

<style>
  .question { display: grid; gap: 14px; }
  .consigne { font-weight: 500; font-size: 1.2rem; line-height: 1.35; }
  ul { display: grid; gap: 9px; }
  .option { width: 100%; min-height: 52px; padding: 9px 18px; font-size: 1.3rem; background: var(--papier-2); border-radius: 14px 18px 15px 20px / 17px 14px 19px 15px; }
  .option.juste { background: var(--juste-fond); color: var(--juste); }
  .option.faux { background: var(--faux-fond); color: var(--faux); }
  .retour { min-height: 3em; scroll-margin-bottom: 20px; }
  .retour.juste strong { color: var(--juste); }
  .retour.faux strong { color: var(--faux); }
  .serre { gap: 10px; }
  @media (min-width: 700px) { .serre ul { grid-template-columns: repeat(3, 1fr); } }
</style>
