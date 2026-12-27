<script lang="ts">
  /** Sons proches : on entend un mot, on choisit entre deux qu'un seul son sépare. */
  import Barre from "../lib/Barre.svelte";
  import { fiches, sons } from "../lib/contenu.ts";
  import Ecouter from "../lib/Ecouter.svelte";
  import { etat } from "../lib/etat.svelte.ts";
  import LigneMot from "../lib/LigneMot.svelte";
  import { va } from "../lib/route.svelte.ts";
  import { joue, prepare, son } from "../lib/son.svelte.ts";
  import { serie, type Question } from "../lib/sons.ts";
  import Texte from "../lib/Texte.svelte";

  let { id }: { id: string } = $props();
  // svelte-ignore state_referenced_locally
  const f = sons.find((s) => s.id === id)!, suivante = sons[sons.indexOf(f) + 1];
  const melange = <T,>(l: readonly T[]) => l.map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const exemple = f.pairs[0]!;

  let questions = $state.raw<Question[]>([]);
  let n = $state(0);
  let justes = $state(0);
  let choix = $state<string | null>(null);
  let page = $state<HTMLElement>();
  const q = $derived(questions[n]);
  $effect(() => { if (questions.length || choix) page?.querySelector<HTMLElement>(".retour")?.scrollIntoView({ block: "nearest" }); });

  function commence() {
    questions = serie(f, etat.journal, melange);
    n = justes = 0; choix = null;
    prepare(questions.flatMap((x) => x.paire.map((m) => `mot:${m}`)));
    joue(`mot:${questions[0]!.dit}`);
  }
  function choisit(m: string) {
    choix = m;
    const juste = m === q!.dit;
    if (juste) justes++;
    etat.note({ k: "exercice", exercice: `son:${id}:${q!.dit}`, juste });
  }
  function passe() { choix = null; n++; if (questions[n]) joue(`mot:${questions[n]!.dit}`); }
</script>

<Barre titre={f.title} retour={{ vers: "ecoute", nom: "Retour à l'écoute" }} />
<main bind:this={page}>
  {#if !questions.length}
    <div class="haut">
      <h2>{f.title}</h2>
      <p><Texte t={f.text} /></p>
      <p class="discret">Écoute ces deux mots, l'un après l'autre.</p>
      <ul>{#each exemple as m}<LigneMot f={fiches[m]!} />{/each}</ul>
    </div>
    <div class="pied"><button class="bouton" onclick={commence}>Commencer</button></div>
  {:else if q}
    {#key n}
      <div class="haut" data-dit={q.dit}>
        <p class="discret">Mot {n + 1} sur {questions.length}</p>
        <h2>Quel mot entends-tu&#8239;?</h2>
        <div class="sons"><Ecouter id={`mot:${q.dit}`} quoi="le mot" lent /></div>
        {#if son.muet}<p class="non">Le son n'a pas pu être chargé. Vérifie ta connexion.</p>{/if}
        <div class="deux">{#each q.paire as m}<button data-mot={m} class={["option", choix && (m === q.dit ? "juste" : m === choix && "faux")]} disabled={!!choix} onclick={() => choisit(m)}><span class="ja" lang="ja">{fiches[m]!.kana[0]}</span></button>{/each}</div>
        <div class="retour" aria-live="polite">
          {#if choix}<p>{#if choix === q.dit}<strong class="oui">Oui.</strong>{:else}<strong class="non">Non.</strong> Écoute les deux à la suite, puis lentement.{/if}</p><ul>{#each q.paire as m}<LigneMot f={fiches[m]!} />{/each}</ul>{/if}
        </div>
      </div>
      <div class="pied">{#if choix}<button class="bouton" onclick={passe}>Suite</button>{/if}</div>
    {/key}
  {:else}
    <div class="fin">
      <h2>{justes} sur {questions.length} du premier coup</h2>
      <p>{justes === questions.length ? "Ton oreille fait la différence." : "Les mots manqués reviendront en premier."}</p>
      <button class="bouton" onclick={commence}>Encore une série</button>
      {#if suivante}<button class="bouton second" onclick={() => va(`sons/${suivante.id}`)}>{suivante.title}</button>{/if}
      <button class="lien" onclick={() => va("ecoute")}>Tous les exercices d'écoute</button>
    </div>
  {/if}
</main>

<style>
  main { overflow-y: auto; display: flex; flex-direction: column; padding: 14px 22px calc(18px + env(safe-area-inset-bottom)); }
  main > div { width: 100%; max-width: 560px; margin-inline: auto; }
  .haut { flex: 1; display: grid; gap: 14px; align-content: start; }
  h2 { font-size: 1.35rem; line-height: 1.25; } .fin h2 { font-size: 1.7rem; }
  .sons { display: flex; justify-content: center; gap: 14px; }
  .deux { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .deux .option { justify-content: center; text-align: center; min-height: 84px; } .deux .ja { font-size: clamp(1.3rem, 6.5vw, 1.9rem); }
  .retour { display: grid; gap: 8px; }
  .pied { display: grid; padding-top: 16px; } .fin { display: grid; gap: 14px; margin-block: auto; }
</style>
