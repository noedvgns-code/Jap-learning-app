<script lang="ts">
  /** Texte français qui contient du japonais : police, langue et lectures. Les lectures sont déjà dans le texte, voir schema/lectures. */
  import { parties } from "../../../schema/lectures.ts";
  import { etat } from "./etat.svelte.ts";
  import { decoupe } from "./furigana.ts";

  let { t, lectures = etat.reglages.lectures !== "jamais" }: { t: string; lectures?: boolean } = $props();
  type Bout = [texte: string, lecture?: string];
  const JA = /([\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]+)/u;
  /** Suites de japonais, coupées après la ponctuation ; le reste est du français. */
  const blocs = $derived.by(() => {
    const out: (string | Bout[])[] = [];
    const pose = (b: Bout) => { const d = out.at(-1); if (Array.isArray(d) && !/[。、！？]$/.test(d.at(-1)![0])) d.push(b); else out.push([b]); };
    for (const [x, r] of parties(t)) {
      if (r) pose([x, r]);
      else x.split(JA).forEach((s, i) => { if (!s) return; if (i % 2) for (const y of s.split(/(?<=[。、！？])/u)) { if (y) pose([y]); } else out.push(s); });
    }
    return out;
  });
</script>

{#each blocs as p}{#if typeof p === "string"}{p}{:else}<span class={["ja", { uni: p.map(([x]) => x).join("").length < 11 }]} lang="ja">{#each p as [m, r]}{#if r && lectures}{const [a, k, l, b] = $derived(decoupe(m, r))}{a}<ruby>{k}<rt>{l}</rt></ruby>{b}{:else}{m}{/if}{/each}</span><wbr />{/if}{/each}

<style>
  /* Un mot court ne se coupe pas en bout de ligne. */
  .uni { white-space: nowrap; }
</style>
