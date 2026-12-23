<script lang="ts">
  import AtelierSigne from "../lib/AtelierSigne.svelte";
  import Barre from "../lib/Barre.svelte";
  import { lecons, traces } from "../lib/contenu.ts";
  import Icone from "../lib/Icone.svelte";
  import { HIRAGANA, KATAKANA } from "../lib/kana.ts";
  import { va } from "../lib/route.svelte.ts";
  let { signe }: { signe?: string | undefined } = $props();
  const valide = $derived(signe && traces[signe] ? signe : null);
  const signes = lecons.flatMap((l) => l.bases.flatMap((b) => (b.startsWith("kanji:") ? [b.slice(6)] : [])));
  const groupes = [["Hiragana", HIRAGANA], ["Katakana", KATAKANA]] as const;
</script>

<Barre titre="Écrire" />
<main class="page">
  {#if valide}
    <div class="tete"><button class="lien retour" onclick={() => va("ecriture")}><Icone nom="gauche" taille={18} /> Tous les signes</button>
    <h2 class="ja signe" lang="ja">{valide}</h2></div>
    {#key valide}<AtelierSigne signe={valide} />{/key}
  {:else}
    <p>Choisis un signe. L'app vérifie l'ordre, le sens et la place de chaque trait.</p>
    <h2>Kanji des leçons</h2>
    <div class="grille">{#each signes as k}<button class="ja" lang="ja" onclick={() => va(`ecriture/${k}`)}>{k}</button>{/each}</div>
    {#each groupes as [nom, t]}
      <h2>{nom}</h2>
      <div class="grille">{#each t.flat() as [k]}{#if k}<button class="ja" lang="ja" onclick={() => va(`ecriture/${k}`)}>{k}</button>{:else}<span></span>{/if}{/each}</div>
    {/each}
  {/if}
</main>

<style>
  main { overflow-y: auto; padding: 12px 22px calc(24px + env(safe-area-inset-bottom)); }
  main > :global(*) { max-width: 620px; margin-inline: auto; }
  h2 { font-size: 1.25rem; margin-block: 20px 8px; }
  .signe { font-size: 2.4rem; text-align: center; margin-block: 0; line-height: 1.3; }
  .retour { display: flex; align-items: center; gap: 4px; width: 100%; }
  @media (max-height: 520px) { main { padding-top: 0; } .tete { display: flex; align-items: center; justify-content: space-between; } .retour { width: auto; } .signe { font-size: 1.6rem; } }
  .grille { display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; }
  .grille button { min-height: 52px; font-size: 1.6rem; text-align: center; background: var(--papier-2); border-radius: 10px 12px 9px 13px; }
</style>
