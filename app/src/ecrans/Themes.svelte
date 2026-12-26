<script lang="ts">
  /** Les thèmes, ou un thème et ses mots. */
  import Barre from "../lib/Barre.svelte";
  import { ecrit, fiches, themes } from "../lib/contenu.ts";
  import Ecouter from "../lib/Ecouter.svelte";
  import { etat, ui } from "../lib/etat.svelte.ts";
  import Icone from "../lib/Icone.svelte";
  import { va } from "../lib/route.svelte.ts";
  import { SERIE } from "../lib/vocabulaire.ts";

  let { theme }: { theme?: string | undefined } = $props();
  const t = $derived(themes.find((x) => x.id === theme));
  const su = (m: string) => etat.appris.has(`mot:${m}`);
  const neufs = $derived(t ? t.mots.filter((m) => !su(m) && !etat.enCours.has(m)).length : 0);
  const total = themes.reduce((n, x) => n + x.mots.length, 0);
</script>

{#if t}
  <Barre titre={t.titre} retour={{ vers: "mots/apprendre", nom: "Retour aux thèmes" }} />
  <main>
    <p class="discret">{t.mots.filter(su).length} sur {t.mots.length} dans tes révisions.</p>
    {#if neufs}<button class="bouton" onclick={() => va(`mots/serie/${t.id}`)}>Apprendre {neufs === 1 ? "le dernier mot" : `${Math.min(SERIE, neufs)} mots`}</button>{/if}
    <ul class="mots">{#each t.mots as m (m)}{const f = $derived(fiches[m]!)}<li><button onclick={() => (ui.mot = m)}><span class="ja" lang="ja">{ecrit(f)}</span>{#if ecrit(f) !== f.kana[0]}<small class="ja" lang="ja">{f.kana[0]}</small>{/if}<span class="sens">{f.fr.join("\u00a0; ")}</span>{#if su(m)}<span class="etat oui"><Icone nom="coche" taille={18} /> dans tes révisions</span>{:else if etat.enCours.has(m)}<span class="etat discret">en cours</span>{/if}</button><Ecouter id={`mot:${m}`} quoi="le mot" /></li>{/each}</ul>
  </main>
{:else}
  <Barre titre="Apprendre des mots" retour={{ vers: "mots", nom: "Retour aux mots" }} />
  <main>
    <p>{total.toLocaleString("fr-FR")} mots, par petites séries de {SERIE}. Dans chaque thème, les plus utiles viennent d'abord.</p>
    <ul>{#each themes as x (x.id)}{const n = $derived(x.mots.filter(su).length)}<li><button class="theme" onclick={() => va(`mots/apprendre/${x.id}`)}><strong>{x.titre}</strong><small>{n ? `${n} sur ${x.mots.length}` : `${x.mots.length} mots`}</small><Icone nom="droite" taille={20} /></button></li>{/each}</ul>
  </main>
{/if}

<style>
  main { overflow-y: auto; padding: 14px 22px calc(24px + env(safe-area-inset-bottom)); }
  main > :global(*) { max-width: 620px; margin-inline: auto; }
  main > .bouton { display: block; width: 100%; margin-block: 14px 8px; }
  li { border-bottom: 2px dotted var(--trait); }
  .theme { width: 100%; min-height: 58px; display: flex; align-items: center; gap: 10px; }
  .theme strong { flex: 1; font-size: 1.2rem; line-height: 1.2; } small { font-size: 1rem; color: var(--encre-2); }
  .mots li { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; }
  .mots button { display: flex; flex-wrap: wrap; column-gap: 10px; align-items: baseline; padding: 10px 0; }
  .ja { font-size: 1.3rem; } small.ja { font-size: 1rem; }
  .sens, .etat { flex: 1 0 100%; line-height: 1.3; } .etat { display: flex; align-items: center; gap: 4px; font-size: 1rem; }
</style>
