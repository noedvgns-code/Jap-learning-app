<script lang="ts">
  /** Test au hasard sur les mots déjà vus. Une erreur fait revenir le mot plus tôt ; une réussite ne repousse rien. */
  import Barre from "../lib/Barre.svelte";
  import { fiches, lecons } from "../lib/contenu.ts";
  import { etat, ui } from "../lib/etat.svelte.ts";
  import Icone from "../lib/Icone.svelte";
  import MotJa from "../lib/MotJa.svelte";
  import QuestionMot from "../lib/QuestionMot.svelte";
  import { va } from "../lib/route.svelte.ts";
  import { prepare } from "../lib/son.svelte.ts";
  import { oublies, tirage } from "../lib/vocabulaire.ts";

  const COMBIEN = 20;
  let tire = $state.raw<ReturnType<typeof tirage>>([]);
  let rates = $state.raw<string[]>([]);
  let n = $state(0);
  let enCours = false;
  let defile = $state<HTMLElement>();
  const q = $derived(tire[n]);
  const choix = $derived([
    { titre: "Tous mes mots", mots: etat.mots },
    { titre: "Mes derniers mots", mots: etat.mots.slice(-COMBIEN) },
    { titre: "Ceux que j'oublie", mots: oublies(etat.mots, etat.journal) },
    ...lecons.map((l) => ({ titre: l.title, mots: l.bases.flatMap((b) => (b.startsWith("mot:") && etat.appris.has(b) ? [b.slice(4)] : [])) })),
  ].filter((c, i) => c.mots.length && !(i === 1 && etat.mots.length <= COMBIEN)));

  function lance(mots: string[]) { tire = tirage(mots, COMBIEN); rates = []; n = 0; prepare(tire.map((x) => `mot:${x.mot}`)); }
  async function fini(juste: boolean) {
    if (enCours) return;
    enCours = true;
    const { mot, palier } = q!;
    await etat.note({ k: "essai", mot, palier, juste });
    if (!juste) {
      rates = [...rates, mot];
      // Le mot revient plus tôt. Une carte jamais révisée attend simplement son tour.
      const c = `mot:${mot}:${palier === "retour" ? "dire" : "lire"}`, la = etat.cartes.has(c) ? c : `mot:${mot}:lire`;
      if (etat.cartes.has(la)) await etat.note({ k: "revue", carte: la, note: 1 });
    }
    n++;
    defile?.scrollTo(0, 0);
    enCours = false;
  }
</script>

<Barre titre="Test au hasard" retour={{ vers: "mots", nom: "Retour aux mots" }} />
<main bind:this={defile}>
  {#if q}
    <p class="discret">Question {n + 1} sur {tire.length}</p>
    {#key n}<QuestionMot mot={q.mot} palier={q.palier} {fini} />{/key}
  {:else if tire.length}
    <h2>{tire.length - rates.length} sur {tire.length}</h2>
    {#if rates.length}
      <p>{rates.length > 1 ? "Ces mots reviendront" : "Ce mot reviendra"} plus tôt dans tes révisions.</p>
      <ul>{#each rates as m}<li><button class="mot" onclick={() => (ui.mot = m)}><MotJa f={fiches[m]!} /><span>{fiches[m]!.fr.join("\u00a0; ")}</span></button></li>{/each}</ul>
      <button class="bouton" onclick={() => lance(rates)}>Refaire ces mots</button>
    {:else}<p>Tout est juste. Les dates de tes révisions ne changent pas.</p>{/if}
    <button class="bouton second" onclick={() => (tire = [])}>Un autre test</button>
  {:else if choix.length}
    <p>{COMBIEN} questions au plus, tirées au hasard. Un mot raté reviendra plus tôt dans tes révisions.</p>
    <ul>{#each choix as c}<li><button class="ligne" onclick={() => lance(c.mots)}><strong>{c.titre}</strong><small>{c.mots.length} {c.mots.length > 1 ? "mots" : "mot"}</small><Icone nom="droite" taille={20} /></button></li>{/each}</ul>
  {:else}
    <p>Tu n'as pas encore de mots à tester. Fais une première leçon, ou apprends une série de mots.</p>
    <button class="bouton" onclick={() => va("mots/apprendre")}>Apprendre des mots</button>
  {/if}
</main>

<style>
  main { overflow-y: auto; padding: 14px 22px calc(24px + env(safe-area-inset-bottom)); }
  main > :global(*) { max-width: 560px; margin-inline: auto; }
  main > :global(* + *) { margin-top: 14px; }
  main > .bouton { display: block; width: 100%; }
  h2 { font-size: 1.9rem; }
  li { border-bottom: 2px dotted var(--trait); }
  .ligne { width: 100%; min-height: 58px; display: flex; align-items: center; gap: 10px; }
  .ligne strong { flex: 1; font-size: 1.2rem; line-height: 1.2; } small { font-size: 1rem; color: var(--encre-2); }
  .mot { width: 100%; min-height: 48px; display: flex; flex-wrap: wrap; align-items: baseline; column-gap: 12px; padding: 8px 0; }
  .mot :global(.ja) { font-size: 1.4rem; line-height: 1.7; }
</style>
