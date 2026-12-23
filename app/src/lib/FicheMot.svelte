<script lang="ts">
  import fiches from "virtual:fiches";

  let { mot, ferme }: { mot: string; ferme: () => void } = $props();
  const f = $derived(fiches[mot]!);
  let boite: HTMLDialogElement;
  $effect(() => boite.showModal());
</script>

<dialog bind:this={boite} onclose={ferme} onclick={(e) => e.target === boite && boite.close()}>
  <div class="corps">
    <p class="ja entree" lang="ja">{f.kanji[0] ?? f.kana[0]}</p>
    {#if f.kanji.length}<p class="ja lecture" lang="ja">{f.kana[0]}</p>{/if}
    <p class="sens">{f.fr.join(" ; ")}</p>
    <p class="discret source">{f.fr_source === "generated" ? "Traduction faite pour l'app" : "Traduction : JMdict"}{f.level ? `, niveau estimé ${f.level}` : ""}</p>
    <button class="bouton second" onclick={() => boite.close()}>Fermer</button>
  </div>
</dialog>

<style>
  dialog { margin: auto auto 0; width: min(100%, 560px); max-width: none; border: 0; padding: 0; color: var(--encre); background: var(--papier); border-radius: 22px 26px 0 0; }
  dialog::backdrop { background: rgb(30 32 70 / 0.45); }
  @media (min-width: 700px) { dialog { margin: auto; border-radius: 22px 26px 21px 27px; } }
  .corps { display: grid; gap: 6px; padding: 26px 24px calc(22px + env(safe-area-inset-bottom)); }
  .entree { font-size: 2.1rem; line-height: 1.25; }
  .lecture { font-weight: 400; color: var(--encre-2); }
  .sens { font-size: 1.25rem; margin-top: 4px; }
  .source { font-size: 0.95rem; }
  .bouton { margin-top: 12px; }
</style>
