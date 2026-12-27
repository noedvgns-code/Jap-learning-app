<script lang="ts">
  /** D'où vient une phrase, et de quoi signaler un doute à montrer à un natif. */
  import { audio, phrases, texteDe } from "./contenu.ts";
  import { etat, ui } from "./etat.svelte.ts";
  import Fenetre from "./Fenetre.svelte";
  import Phrase from "./Phrase.svelte";

  let { id }: { id: string } = $props();
  const p = $derived(phrases.get(id)!);
  let remarque = $state("");
  let garde = $state(false);
</script>

<Fenetre titre="À propos de cette phrase" ferme={() => (ui.phrase = null)}>
  <p class="jp"><Phrase phrase={p} /></p>
  <p>{p.fr}</p>
  <p class="discret">
    {#if p.origin.type === "tatoeba"}Phrase de {p.origin.author}, prise sur <a href={`https://tatoeba.org/fr/sentences/show/${p.origin.id}`} target="_blank" rel="noreferrer">Tatoeba</a>, CC BY 2.0 FR.
    {:else}Phrase écrite pour cette leçon par une IA, contrôlée par des outils puis relue par une seconde IA. Aucun natif ne l'a relue.{/if}
    {#if audio[`phrase:${p.id}`]}Voix de synthèse&nbsp;: VOICEVOX Nemo. L'intonation est calculée, ce n'est pas un modèle parfait.{/if}
  </p>
  {#if garde}<p class="oui" role="status">C'est noté. Tu retrouveras tes signalements dans les réglages, pour les montrer à un natif.</p>
  {:else}
    <label for="remarque">Un doute sur cette phrase&#8239;?</label>
    <textarea id="remarque" rows="2" bind:value={remarque} placeholder="Ce qui te semble bizarre (facultatif)"></textarea>
    <button class="bouton" onclick={async () => { await etat.note({ k: "signale", phrase: p.id, texte: texteDe(p), remarque: remarque.trim() }); garde = true; }}>Signaler</button>
  {/if}
</Fenetre>

<style>.jp { font-size: 1.4rem; line-height: 1.95; }</style>
