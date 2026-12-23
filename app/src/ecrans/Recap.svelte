<script lang="ts">
  import type { Lesson } from "../../../schema/content.ts";
  import { ecrit, fiches, personnages, phrases, plans } from "../lib/contenu.ts";
  import Ecouter from "../lib/Ecouter.svelte";
  import { ui } from "../lib/etat.svelte.ts";
  import Feuille from "../lib/Feuille.svelte";
  import Icone from "../lib/Icone.svelte";
  import Phrase from "../lib/Phrase.svelte";
  import Texte from "../lib/Texte.svelte";

  let { lecon, apres, suite }: { lecon: Lesson; apres: () => void; suite: string } = $props();
  const PAGES = ["Dialogue", "Explications", "Mots"] as const;
  let page = $state(0);
  let feuille = $state<HTMLElement>();
  const tourne = (n: number) => { page = n; feuille?.scrollTo(0, 0); };
  const mots = $derived(plans.find((p) => p.id === lecon.id)!.words.map((w) => fiches[w]!));
  const site = (u: string) => new URL(u).hostname.replace("www.", "");
</script>

<Feuille lieu={lecon.place} haut={30} bind:defile={feuille}>
  <h2 class="grand">{lecon.title}</h2>
  <div class="onglets" role="group" aria-label="Pages du récap">{#each PAGES as t, i}<button aria-pressed={page === i} onclick={() => tourne(i)}>{t}</button>{/each}</div>
  {#if page === 0}
    <ol>
      {#each lecon.dialogue as d}{const p = $derived(phrases.get(d.sentence)!)}
        <li>
          <span class="qui">{personnages[d.speaker]!.name}</span>
          <div><p class="jp"><Phrase phrase={p} /></p><p class="discret">{p.fr}</p></div>
          <span class="outils"><Ecouter id={`phrase:${p.id}`} /><button class="rond" onclick={() => (ui.phrase = p.id)} aria-label="À propos de cette phrase"><Icone nom="drapeau" taille={22} /></button></span>
        </li>
      {/each}
    </ol>
  {:else if page === 1}
    {#each lecon.explanations as e}
      <article class="texte">
        <h3><Texte t={e.title} /></h3>
        <p><Texte t={e.body} /></p>
        <ul class="exemples">{#each e.examples as x}{const p = $derived(phrases.get(x)!)}<li><div><p class="jp"><Phrase phrase={p} /></p><p class="discret">{p.fr}</p></div><Ecouter id={`phrase:${p.id}`} /></li>{/each}</ul>
        <p><strong>Le piège en français.</strong> <Texte t={e.trap} /></p>
        <p><strong>Selon la personne.</strong> <Texte t={e.register} /></p>
        <p class="discret sources">Vérifié avec {#each e.refs as r, i}{i ? ", " : ""}<a href={r} target="_blank" rel="noreferrer">{site(r)}</a>{/each} (en anglais).</p>
      </article>
    {/each}
  {:else}
    <p class="discret">Touche un mot pour ouvrir sa fiche.</p>
    <ul class="mots">{#each mots as m (m.id)}<li><button onclick={() => (ui.mot = m.id)}><span class="ja" lang="ja">{ecrit(m)}</span>{#if ecrit(m) !== m.kana[0]}<small class="ja" lang="ja">{m.kana[0]}</small>{/if}<span class="sens">{m.fr[0]}</span></button><Ecouter id={`mot:${m.id}`} quoi="le mot" /></li>{/each}</ul>
  {/if}
  {#snippet pied()}
    {#if page > 0}<button class="bouton second" onclick={() => tourne(page - 1)}>{PAGES[page - 1]}</button>{/if}
    {#if page < 2}<button class="bouton suite" onclick={() => tourne(page + 1)}>{PAGES[page + 1]}</button>{:else}<button class="bouton suite" onclick={apres}>{suite}</button>{/if}
  {/snippet}
</Feuille>

<style>
  .grand { font-size: 1.9rem; line-height: 1.15; }
  .onglets { display: flex; gap: 6px; margin: 8px 0 10px; }
  .onglets button { flex: 1; min-height: 44px; text-align: center; font-weight: 700; color: var(--encre-2); border-radius: 13px 16px 12px 17px; }
  .onglets button[aria-pressed="true"] { background: var(--papier-2); color: var(--encre); }
  ol li { display: grid; grid-template-columns: minmax(0, 1fr) auto; column-gap: 8px; align-items: center; padding: 8px 0; }
  li + li { border-top: 2px dotted var(--trait); }
  .qui { grid-column: 1 / -1; font-weight: 700; color: var(--accent); }
  .outils { display: flex; margin-right: -10px; }
  .jp { font-size: 1.32rem; line-height: 1.95; }
  li .discret { line-height: 1.3; }
  article { display: grid; gap: 12px; margin-bottom: 34px; }
  h3 { font-size: 1.45rem; line-height: 1.5; }
  .exemples { border-left: 4px solid var(--trait); padding-left: 14px; }
  .exemples li { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; padding: 4px 0; }
  .sources { font-size: 0.98rem; }
  .mots li { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; }
  .mots button:first-child { display: flex; flex-wrap: wrap; column-gap: 10px; align-items: baseline; padding: 9px 0; min-height: 52px; }
  .mots .ja { font-size: 1.25rem; } .mots small.ja { font-size: 1rem; color: var(--encre-2); }
  .sens { flex: 1 0 100%; line-height: 1.3; }
</style>
