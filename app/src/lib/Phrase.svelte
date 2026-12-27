<script lang="ts">
  import type { Sentence } from "../../../schema/content.ts";
  import { etat, ui } from "./etat.svelte.ts";
  import { decoupe } from "./furigana.ts";

  /** `jusqua` : nombre de segments affichés, pour l'exemple guidé. `nue` : sans fiches ni lectures. `fixe` : lectures, sans fiches, pour une phrase déjà dans un bouton. */
  let { phrase, jusqua = 99, nue = false, fixe = false }: { phrase: Sentence; jusqua?: number; nue?: boolean; fixe?: boolean } = $props();
  type Seg = Sentence["seg"][number];
  /** Une ligne ne se coupe jamais dans un mot ni avant ce qui s'y attache (です, particules, ponctuation). */
  const blocs = $derived(phrase.seg.slice(0, jusqua).reduce<Seg[][]>((l, s) => {
    if (s.w || s.name || !l.length) l.push([s]);
    else l[l.length - 1]!.push(s);
    return l;
  }, []));
  const lu = (s: Seg) => !nue && s.r && (etat.reglages.lectures === "toujours" || (etat.reglages.lectures === "inconnus" && !(s.w && etat.connu(s.w))));
</script>

{#snippet texte(s: Seg)}{#if s.r && lu(s)}{#each [decoupe(s.t, s.r)] as [a, k, l, b]}{a}<ruby>{k}<rt>{l}</rt></ruby>{b}{/each}{:else}{s.t}{/if}{/snippet}

<span class="ja" lang="ja">{#each blocs as b}<span class="bloc">{#each b as s}{#if s.w && !nue && !fixe}<button class="mot" onclick={(e) => { e.stopPropagation(); ui.mot = s.w!; }}>{@render texte(s)}</button>{:else}{@render texte(s)}{/if}{/each}</span><wbr />{/each}</span>

<style>
  .bloc { white-space: nowrap; }
  .mot { font: inherit; display: inline; text-decoration: underline dotted 2px color-mix(in srgb, var(--mot) 55%, transparent); text-underline-offset: 0.28em; }
  .mot:active { color: var(--mot); }
</style>
