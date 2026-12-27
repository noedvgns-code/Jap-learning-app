<script lang="ts">
  /** Un mot à réécouter : ses kana, son écriture, son sens dessous, et ses deux boutons. */
  import { ecrit, type Fiche } from "./contenu.ts";
  import Ecouter from "./Ecouter.svelte";
  let { f }: { f: Fiche } = $props();
</script>

<li><span class="ja" lang="ja">{f.kana[0]}{#if ecrit(f) !== f.kana[0]}<small>{ecrit(f)}</small>{/if}</span><span>{f.fr[0]}</span><Ecouter id={`mot:${f.id}`} quoi={f.kana[0]!} lent /></li>

<style>
  li { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; align-items: center; column-gap: 8px; padding: 6px 0; } li + :global(li), :global(li) + li { border-top: 2px dotted var(--trait); }
  span { grid-column: 1; } li > :global(button) { grid-row: 1 / 3; } li > :global(button:nth-of-type(1)) { grid-column: 2; } li > :global(button:nth-of-type(2)) { grid-column: 3; }
  .ja { font-size: 1.5rem; } small { font-size: 1.1rem; margin-left: 10px; color: var(--encre-2); }
</style>
