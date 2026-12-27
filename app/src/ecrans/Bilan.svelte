<script lang="ts">
  import type { Lesson } from "../../../schema/content.ts";
  import { ecrit, fiches, planDe } from "../lib/contenu.ts";
  import { etat, ui } from "../lib/etat.svelte.ts";
  import Feuille from "../lib/Feuille.svelte";
  import Icone from "../lib/Icone.svelte";
  import { ETAPES, va } from "../lib/route.svelte.ts";
  import Texte from "../lib/Texte.svelte";

  let { lecon, apres }: { lecon: Lesson; apres: () => void } = $props();
  const plan = $derived(planDe(lecon.id));
  const restes = $derived(ETAPES.filter((e) => e.id !== "bilan" && !etat.etapes.has(`${lecon.id}/${e.id}`)));
  const inscrite = $derived(etat.journal.some((e) => e.k === "apprend" && e.lecon === lecon.id));
  const aFaire = $derived.by(() => { const f = etat.file(Date.now()); return f.dues.length + f.nouvelles.length; });
  // Terminer ici vaut étape faite, même si l'on part vers les révisions.
  async function revise() { const page = location.hash; if (!etat.etapes.has(`${lecon.id}/bilan`)) await etat.note({ k: "etape", lecon: lecon.id, etape: "bilan" }); if (location.hash === page) va("revisions"); }
</script>

<Feuille lieu={lecon.place} haut={34}>
  <div class="texte bilan">
    <h2>{restes.length ? "Où tu en es" : lecon.able}</h2>
    {#if restes.length}
      <p>Il te reste&nbsp;:</p>
      <ul>{#each restes as e}<li><button class="lien" onclick={() => va(`lecon/${lecon.id}/${e.id}`)}>{e.titre}</button></li>{/each}</ul>
    {/if}
    <h3>Les formes de la leçon</h3>
    <ul>{#each lecon.explanations as e}<li class="ligne"><Icone nom="droite" taille={18} /><span><Texte t={e.title} /></span></li>{/each}</ul>
    <h3>Les kanji</h3>
    <p class="ja kanji" lang="ja">{plan.kanji.join("　")}</p>
    <h3>Les mots</h3>
    <p class="mots">{#each plan.words as w}<button class="ja" lang="ja" onclick={() => (ui.mot = w)}>{ecrit(fiches[w]!)}</button>{/each}</p>
    {#if !inscrite}<button class="bouton second" onclick={() => etat.note({ k: "apprend", lecon: lecon.id })}>Ajouter ces mots à mes révisions</button>{/if}
  </div>
  {#snippet pied()}
    {#if aFaire}<button class="bouton second" onclick={apres}>Accueil</button><button class="bouton suite" onclick={revise}>Réviser</button>
    {:else}<button class="bouton suite" onclick={apres}>Accueil</button>{/if}
  {/snippet}
</Feuille>

<style>
  .bilan { display: grid; gap: 10px; }
  h2 { font-size: 1.6rem; line-height: 1.25; } h3 { font-size: 1.15rem; margin-top: 8px; }
  .ligne { display: flex; gap: 8px; align-items: baseline; }
  .kanji { font-size: 1.7rem; }
  .mots { display: flex; flex-wrap: wrap; gap: 6px; } .mots button { padding: 6px 12px; min-height: 44px; background: var(--papier-2); border-radius: 11px 14px 10px 15px; }
</style>
