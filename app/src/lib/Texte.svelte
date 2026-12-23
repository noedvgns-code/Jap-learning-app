<script lang="ts">
  /** Texte français qui contient du japonais : police, langue et lectures sont posées automatiquement. */
  import { lexique } from "./contenu.ts";
  import { etat } from "./etat.svelte.ts";
  import { decoupe } from "./furigana.ts";

  let { t, lectures = etat.reglages.lectures !== "jamais" }: { t: string; lectures?: boolean } = $props();
  const mots = [...lexique].filter(([e]) => /[\u4e00-\u9fff]/.test(e)).sort((a, b) => b[0].length - a[0].length);
  const lus = new Map(mots);
  const re = new RegExp(`(${mots.map(([e]) => e).join("|")})`, "u");
  const parts = $derived<(string | string[])[]>(t.split(/([\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]+)/u).flatMap((s, i): (string | string[])[] => (i % 2 ? s.split(/(?<=[。、！？])/u).map((x) => x.split(re).filter(Boolean)) : [s])));
</script>

{#each parts as p}{#if typeof p === "string"}{p}{:else}<span class={["ja", { uni: p.join("").length < 11 }]} lang="ja">{#each p as m}{const r = $derived(lus.get(m))}{#if r && lectures}{const [a, k, l, b] = $derived(decoupe(m, r))}{a}<ruby>{k}<rt>{l}</rt></ruby>{b}{:else}{m}{/if}{/each}</span><wbr />{/if}{/each}

<style>
  /* Un mot court ne se coupe pas en bout de ligne. */
  .uni { white-space: nowrap; }
</style>
