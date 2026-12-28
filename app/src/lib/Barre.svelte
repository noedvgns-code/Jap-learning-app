<script lang="ts">
  import { site } from "./contenu.ts";
  import { ETAPES, va, type Etape } from "./route.svelte.ts";
  import { etat, ui } from "./etat.svelte.ts";
  import Fenetre from "./Fenetre.svelte";
  import Icone from "./Icone.svelte";
  /** Une seule barre partout : accueil, où l'on est, table des kana. */
  let { titre, lecon, etape, retour }: { /** Page au-dessus, quand ce n'est pas l'accueil. */ retour?: { vers: string; nom: string }; titre: string; lecon?: string; etape?: Etape } = $props();
  let plan = $state(false);
  const n = $derived(ETAPES.findIndex((e) => e.id === etape));
  $effect(() => { document.title = titre === site.nom ? titre : `${titre}, ${site.nom}`; });
</script>

<header class="barre">
  {#if retour}<button class="rond" onclick={() => va(retour.vers)} aria-label={retour.nom}><Icone nom="gauche" /></button>
  {:else}<button class="rond" onclick={() => va("")} aria-label="Accueil"><Icone nom="maison" /></button>{/if}
  {#if etape}<h1><button class="titre" onclick={() => (plan = true)} aria-haspopup="dialog"><span>{titre}</span><small>{n + 1} sur {ETAPES.length}</small></button></h1>
  {:else}<h1 class="titre">{titre}</h1>{/if}
  <button class="kana" onclick={() => (ui.kana = true)} aria-haspopup="dialog" aria-label="Table des kana"><span class="ja" lang="ja">あア</span></button>
</header>

{#if plan && lecon}
  <Fenetre titre="Étapes de la leçon" ferme={() => (plan = false)}>
    {#each [1, 2] as s}
      <h2>{s === 1 ? "Première séance" : "Deuxième séance"}</h2>
      <ol>
        {#each ETAPES.filter((e) => e.seance === s) as e}
          <li><button class={{ ici: e.id === etape }} onclick={() => { plan = false; va(`lecon/${lecon}/${e.id}`); }}><span>{e.titre}</span>{#if etat.etapes.has(`${lecon}/${e.id}`)}<span class="oui" aria-label="déjà fait"><Icone nom="coche" taille={20} /></span>{/if}</button></li>
        {/each}
      </ol>
    {/each}
    <p class="discret">Tu peux aller où tu veux, dans l'ordre que tu veux.</p>
  </Fenetre>
{/if}

<style>
  .barre { position: relative; z-index: 3; display: flex; align-items: center; gap: 6px; padding: calc(4px + env(safe-area-inset-top)) 10px 4px; background: var(--papier); }
  h1 { flex: 1; min-width: 0; font: inherit; } h1 .titre { width: 100%; }
  .titre { flex: 1; min-width: 0; min-height: 44px; display: flex; align-items: baseline; gap: 10px; font-weight: 700; font-size: 1.15rem; line-height: 44px; }
  .titre span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  small { font-size: 0.95rem; font-weight: 400; color: var(--encre-2); white-space: nowrap; }
  .kana { min-width: 58px; min-height: 40px; text-align: center; border-radius: 13px 16px 12px 17px; background: var(--papier-2); color: var(--mot); font-size: 1.1rem; }
  h2 { font-size: 1.1rem; margin-top: 4px; }
  li button { display: flex; justify-content: space-between; align-items: center; width: 100%; min-height: 46px; padding: 6px 14px; border-radius: 13px 16px 12px 17px; }
  .ici { background: var(--papier-2); font-weight: 700; }
</style>
