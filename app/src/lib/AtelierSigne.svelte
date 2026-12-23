<script lang="ts">
  /** Un signe : d'abord repassé sur le modèle, puis de mémoire. */
  import { ecrit, fiches, kanji, traces } from "./contenu.ts";
  import Ecouter from "./Ecouter.svelte";
  import { ui } from "./etat.svelte.ts";
  import { HIRAGANA, enKatakana } from "./kana.ts";
  import Tracer from "./Tracer.svelte";

  let { signe, su }: { signe: string; su?: () => void } = $props();
  let modele = $state(true);
  let resultat = $state<number | null>(null);
  const k = $derived(kanji[signe]);
  const son = $derived(HIRAGANA.flat().find(([x]) => x && (x === signe || enKatakana(x) === signe))?.[0]);
  const mots = $derived(k ? Object.values(fiches).filter((f) => ecrit(f).includes(signe)).slice(0, 3) : []);
</script>

<div class="atelier">
  {#if k}
    <p class="sens">{k.fr.slice(0, 3).join(", ")}</p>
    {#if mots.length}<p class="mots">{#each mots as m}<button class="ja" lang="ja" onclick={() => (ui.mot = m.id)}><ruby>{ecrit(m)}<rt>{m.kana[0]}</rt></ruby></button>{/each}</p>{/if}
  {:else if son}<div class="son"><Ecouter id={`kana:${son}`} quoi="ce kana" /></div>{/if}
  <div class="mode" role="group" aria-label="Façon de s'entraîner">
    <button aria-pressed={modele} onclick={() => { modele = true; resultat = null; }}>Avec le modèle</button>
    <button aria-pressed={!modele} onclick={() => { modele = false; resultat = null; }}>De mémoire</button>
  </div>
  {#key modele}<Tracer {signe} {modele} fini={(e) => { resultat = e; if (!modele && !e) su?.(); }} />{/key}
  <p class="resultat" aria-live="polite">
    {#if resultat !== null}
      {#if modele}<span class="oui">Bien tracé.</span> <button class="lien" onclick={() => { modele = false; resultat = null; }}>Essaie de mémoire</button>
      {:else if resultat === 0}<span class="oui">Juste, {traces[signe]!.length} traits de mémoire.</span>
      {:else}{resultat} {resultat > 1 ? "traits repris" : "trait repris"}. Recommence pour l'ancrer.{/if}
    {/if}
  </p>
</div>

<style>
  .atelier { display: grid; justify-items: center; gap: 6px; }
  .sens { font-size: 1.2rem; font-weight: 500; }
  .mots { display: flex; gap: 22px; } .mots .ja { font-size: 1.35rem; min-width: 44px; min-height: 44px; text-align: center; }
  .mode { display: flex; gap: 6px; margin-bottom: 8px; }
  .mode button { min-height: 44px; padding: 4px 16px; border-radius: 13px 16px 12px 17px; color: var(--encre-2); font-weight: 500; }
  .mode button[aria-pressed="true"] { background: var(--papier-2); color: var(--encre); }
  .resultat { min-height: 44px; text-align: center; }
</style>
