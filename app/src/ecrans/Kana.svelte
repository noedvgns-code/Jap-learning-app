<script lang="ts">
  /** Les séances de kana, dans l'ordre. Toutes ouvertes : on commence où l'on veut. */
  import Barre from "../lib/Barre.svelte";
  import { kanas } from "../lib/contenu.ts";
  import { etat } from "../lib/etat.svelte.ts";
  import Icone from "../lib/Icone.svelte";
  import { va } from "../lib/route.svelte.ts";
  const lus = (g: readonly string[][]) => g.flat().filter((k) => etat.appris.has(`kana:${k}`)).length;
</script>

<Barre titre="Lire et écrire les kana" />
<main>
  <div>
    <p>Six séances pour les hiragana, trois pour les katakana. Tu entends, tu lis, tu écris de mémoire, puis tu lis de vrais mots.</p>
    <ol>
      {#each kanas.sessions as s (s.id)}{const n = $derived(lus(s.groups))}{const total = $derived(s.groups.flat().length)}
        <li><button onclick={() => va(`kana/${s.id}`)}>
          <span class={["ja", { deux: s.groups[0]![0]!.length > 1 }]} lang="ja" aria-hidden="true">{s.groups[0]![0]}</span>
          <span><strong>{s.title}</strong><small>{s.goal}</small></span>
          <small class={{ oui: n === total }}>{#if n === total}<Icone nom="coche" taille={18} />{:else if n}{n} sur {total}{:else}{total} signes{/if}</small>
        </button></li>
      {/each}
    </ol>
  </div>
</main>

<style>
  main { overflow-y: auto; padding: 14px 22px calc(24px + env(safe-area-inset-bottom)); }
  main > div { max-width: 620px; margin-inline: auto; display: grid; gap: 10px; }
  li button { width: 100%; min-height: 68px; display: grid; grid-template-columns: 2.6em minmax(0, 1fr) auto; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 2px dotted var(--trait); text-align: left; }
  .ja { font-size: 1.7rem; line-height: 1.2; color: var(--mot); white-space: nowrap; }
  .deux { font-size: 1.3rem; }
  strong { display: block; font-size: 1.15rem; line-height: 1.25; }
  small { font-size: 1rem; color: var(--encre-2); } .oui { color: var(--juste); }
</style>
