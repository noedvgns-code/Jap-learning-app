<script lang="ts">
  import type { Sentence } from "../../../schema/content.ts";
  import { decoupe } from "./furigana.ts";
  import type { Lecture } from "./types.ts";

  let { phrase, lecture, ouvre }: { phrase: Sentence; lecture: Lecture; ouvre: (mot: string) => void } = $props();
  /** Une ligne ne se coupe jamais dans un mot ni avant ce qui s'y attache (です, particules, ponctuation). */
  const blocs = $derived(phrase.seg.reduce<Sentence["seg"][]>((l, s) => {
    if (s.w || s.name || !l.length) l.push([s]);
    else l[l.length - 1]!.push(s);
    return l;
  }, []));
</script>

{#snippet texte(t: string, r: string | undefined)}
  {#if r && lecture === "toujours"}
    {#each [decoupe(t, r)] as [a, k, l, b]}{a}<ruby>{k}<rt>{l}</rt></ruby>{b}{/each}
  {:else}{t}{/if}
{/snippet}

<span class="ja" lang="ja">{#each blocs as b}<span class="bloc">{#each b as s}{#if s.w}<button class="mot" onclick={(e) => { e.stopPropagation(); ouvre(s.w!); }}>{@render texte(s.t, s.r)}</button>{:else}{@render texte(s.t, s.r)}{/if}{/each}</span><wbr />{/each}</span>

<style>
  .bloc { white-space: nowrap; }
  .mot { font: inherit; display: inline; text-decoration: underline dotted 2px color-mix(in srgb, var(--mot) 55%, transparent); text-underline-offset: 0.28em; }
  .mot:active { color: var(--mot); }
  rt { font-size: 0.5em; font-weight: 400; color: var(--encre-2); user-select: none; }
</style>
