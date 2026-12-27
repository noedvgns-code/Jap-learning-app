<script lang="ts">
  import { ecrit, estKanji, exemplesDe, fiches, kanji, traces } from "./contenu.ts";
  import Ecouter from "./Ecouter.svelte";
  import { etat, ui } from "./etat.svelte.ts";
  import Fenetre from "./Fenetre.svelte";
  import Phrase from "./Phrase.svelte";
  import { route, va } from "./route.svelte.ts";
  import Texte from "./Texte.svelte";

  let { mot }: { mot: string } = $props();
  const f = $derived(fiches[mot]!);
  const signes = $derived([...new Set([...ecrit(f)].filter((c) => estKanji(c) && kanji[c]))]);
  const suivi = $derived(etat.appris.has(`mot:${mot}`));
  const exemples = $derived(exemplesDe(mot).slice(0, 3));
</script>

<Fenetre titre={`Fiche du mot ${ecrit(f)}`} ferme={() => (ui.mot = null)}>
  <header>
    <div>
      <p class="ja entree" lang="ja">{ecrit(f)}</p>
      {#if ecrit(f) !== f.kana[0]}<p class="ja lecture" lang="ja">{f.kana[0]}</p>{/if}
    </div>
    <Ecouter id={`mot:${mot}`} quoi="le mot" lent />
  </header>
  <p class="sens">{f.fr.join(" ; ")}</p>
  {#if f.note}<p><Texte t={f.note} /></p>{/if}
  {#if f.usually_kana && f.kanji[0]}<p class="discret">S'écrit presque toujours en kana. En kanji&nbsp;: <span class="ja" lang="ja">{f.kanji[0]}</span>.</p>{/if}
  {#if signes.length}
    <ul class="signes">
      {#each signes as c}
        <li><span class="ja" lang="ja">{c}</span><span>{kanji[c]!.fr.slice(0, 3).join(", ") || "sens non traduit"}</span>
          {#if traces[c]}<button class="lien" onclick={() => { ui.mot = null; va(`ecriture/${c}`); }}>Écrire</button>{/if}</li>
      {/each}
    </ul>
  {/if}
  {#if exemples.length}
    <ul class="exemples">{#each exemples as p (p.id)}<li><div><p class="jp"><Phrase phrase={p} /></p><p class="discret">{p.fr}</p></div><Ecouter id={`phrase:${p.id}`} /></li>{/each}</ul>
  {/if}
  <p class="discret source">{f.fr_source === "generated" ? "Traduction faite pour l'app" : "Traduction : JMdict"}{f.level ? `. Niveau estimé : ${f.level}` : ""}.</p>
  {#if suivi}<button class="lien" onclick={() => etat.note({ k: "retire", cible: `mot:${mot}` })}>Ne plus réviser ce mot</button>
  {:else}<button class="bouton" onclick={() => etat.note({ k: "ajoute", lecon: route.morceaux[1] ?? "", mot })}>Ajouter à mes mots</button>
    {#if etat.enCours.has(mot)}<p class="discret">En apprentissage. «&nbsp;Ajouter&nbsp;» le passe tout de suite dans tes révisions.</p>
    {:else}<button class="lien" onclick={() => etat.note({ k: "decouvre", mot })}>L'apprendre d'abord avec des exercices</button>{/if}{/if}
</Fenetre>

<style>
  header { display: flex; align-items: center; gap: 4px; }
  header > div { flex: 1; }
  .entree { font-size: 2rem; line-height: 1.25; }
  .lecture { color: var(--encre-2); }
  .sens { font-size: 1.25rem; font-weight: 500; }
  .signes li { display: grid; grid-template-columns: 2.2em 1fr auto; align-items: center; gap: 8px; }
  .signes .ja { font-size: 1.5rem; }
  .exemples li { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; padding: 6px 0; border-top: 2px dotted var(--trait); }
  .jp { font-size: 1.15rem; line-height: 1.9; }
  .source { font-size: 0.95rem; }
</style>
