<script lang="ts">
  import { State } from "ts-fsrs";
  import Barre from "../lib/Barre.svelte";
  import { ecrit, fiches } from "../lib/contenu.ts";
  import Ecouter from "../lib/Ecouter.svelte";
  import { etat, ui } from "../lib/etat.svelte.ts";
  import { duree } from "../lib/revisions.ts";

  const mots = $derived([...etat.appris].filter((b) => b.startsWith("mot:")).map((b) => fiches[b.slice(4)]!));
  function ou(id: string) {
    const c = etat.cartes.get(`mot:${id}:lire`);
    return !c ? "pas encore vu" : c.state === State.Review ? `connu, revient dans ${duree(Math.max(0, c.due.getTime() - Date.now()))}` : "en cours";
  }
</script>

<Barre titre="Mes mots" />
<main>
  {#if mots.length}<ul>{#each mots as m (m.id)}<li><button onclick={() => (ui.mot = m.id)}><span class="ja" lang="ja">{ecrit(m)}</span>{#if ecrit(m) !== m.kana[0]}<small class="ja" lang="ja">{m.kana[0]}</small>{/if}<span class="sens">{m.fr[0]}</span><span class="discret ou">{ou(m.id)}</span></button><Ecouter id={`mot:${m.id}`} quoi="le mot" /></li>{/each}</ul>
  {:else}<p>Tes mots arrivent ici à la fin de la première séance d'une leçon. Tu peux aussi en ajouter depuis une fiche, ou en touchant un objet dans une scène.</p>{/if}
</main>

<style>
  main { overflow-y: auto; padding: 12px 22px calc(24px + env(safe-area-inset-bottom)); }
  ul, p { max-width: 620px; margin: auto; }
  li { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; border-bottom: 2px dotted var(--trait); }
  li button:first-child { display: flex; flex-wrap: wrap; column-gap: 10px; align-items: baseline; padding: 10px 0; }
  .ja { font-size: 1.3rem; } small.ja { font-size: 1rem; color: var(--encre-2); }
  .sens, .ou { flex: 1 0 100%; line-height: 1.3; } .ou { font-size: 1rem; }
</style>
