<script lang="ts">
  import { etat, ui } from "./etat.svelte.ts";
  import Fenetre from "./Fenetre.svelte";
  import { enKatakana, HIRAGANA, KATAKANA } from "./kana.ts";
  import { joue, prepare, son } from "./son.svelte.ts";

  let onglet = $state<"hiragana" | "katakana">("hiragana");
  /** Les voix sont enregistrées une fois : ア et あ se prononcent pareil. */
  const voix = new Map(HIRAGANA.flat().flatMap(([k]) => (k ? [[k, `kana:${k}`], [enKatakana(k), `kana:${k}`]] as [string, string][] : [])));
  prepare([...new Set(voix.values())]);
</script>

<Fenetre titre="Table des kana" ferme={() => (ui.kana = false)} large>
  <div class="onglets" role="group" aria-label="Écriture affichée">
    {#each ["hiragana", "katakana"] as const as o}<button aria-pressed={onglet === o} onclick={() => (onglet = o)}>{o === "hiragana" ? "Hiragana" : "Katakana"}</button>{/each}
  </div>
  <div class="tables">
    {#each [["hiragana", HIRAGANA], ["katakana", KATAKANA]] as const as [nom, lignes]}
      <section class={{ cache: onglet !== nom }} aria-label={nom}>
        <h2>{nom === "hiragana" ? "Hiragana" : "Katakana"}</h2>
        <div class="grille">
          {#each lignes as l}{#each l as [k, s]}
            {#if k}<button class={{ actif: son.en === voix.get(k) }} onclick={() => joue(voix.get(k)!)}><span class="ja" lang="ja">{k}</span>{#if etat.reglages.romaji}<small>{s}</small>{/if}</button>{:else}<span></span>{/if}
          {/each}{/each}
        </div>
      </section>
    {/each}
  </div>
  <div class="pied">
    <p class="discret">Touche un kana pour l'entendre.</p>
    <button class="lien" onclick={() => etat.regle({ romaji: !etat.reglages.romaji })}>{etat.reglages.romaji ? "Cacher les lettres latines" : "Montrer les lettres latines"}</button>
  </div>
</Fenetre>

<style>
  h2 { display: none; font-size: 1.2rem; margin-bottom: 6px; }
  .onglets { display: flex; gap: 8px; }
  .onglets button { flex: 1; min-height: 44px; font-weight: 700; text-align: center; border-radius: 13px 16px 12px 17px; color: var(--encre-2); }
  .onglets button[aria-pressed="true"] { background: var(--papier-2); color: var(--encre); }
  .cache { display: none; }
  .grille { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; }
  .grille button { display: flex; align-items: baseline; justify-content: center; gap: 6px; min-height: 46px; padding: 2px; border-radius: 10px 12px 9px 13px; background: var(--papier-2); }
  .grille button.actif { background: var(--mot); color: var(--papier); }
  .grille .ja { font-size: 1.55rem; line-height: 1.3; }
  small { font-size: 0.85rem; color: var(--encre-2); min-width: 1.4em; }
  .actif small { color: inherit; }
  .pied { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 0 16px; }
  @media (min-width: 760px) {
    .onglets { display: none; } h2 { display: block; } .cache { display: block; }
    .tables { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; }
  }
</style>
