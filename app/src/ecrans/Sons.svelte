<script lang="ts">
  /** Sons proches : deux mots qu'un seul temps sépare, on entend l'un des deux. */
  import { untrack } from "svelte";
  import Barre from "../lib/Barre.svelte";
  import { audio, fiches } from "../lib/contenu.ts";
  import { choisit } from "../lib/dictee.ts";
  import Ecouter from "../lib/Ecouter.svelte";
  import { etat } from "../lib/etat.svelte.ts";
  import { clePaire, paires, temps, type Cause } from "../lib/paires.ts";
  import { va } from "../lib/route.svelte.ts";
  import { joue, prepare, son } from "../lib/son.svelte.ts";

  const PAR_SEANCE = 10;
  const toutes = paires(fiches, (id) => !!audio[`mot:${id}`]), parCle = new Map(toutes.map((p) => [clePaire(p), p]));
  const CAUSES: Record<Cause, { nom: string; regle: string }> = {
    longue: { nom: "Voyelles longues", regle: "La voyelle longue dure un temps de plus." },
    tsu: { nom: "Petit っ", regle: "Le petit っ dure un temps : la consonne se fait attendre." },
    n: { nom: "ん", regle: "ん dure un temps à lui seul." },
  };
  const dernieres = () => new Map(etat.journal.flatMap((e) => (e.k === "exercice" && parCle.has(e.exercice) ? [[e.exercice, { t: e.t, juste: e.juste }] as const] : [])));

  let liste = $state.raw<{ dit: string; cle: string; ordre: string[] }[]>([]);
  let n = $state(0);
  let choix = $state<string | null>(null);
  let bilan = $state<{ cause: Cause; juste: boolean }[]>([]);
  let page = $state<HTMLElement>();
  let retour = $state<HTMLElement>();
  const q = $derived(liste[n]), p = $derived(q ? parCle.get(q.cle)! : null);

  function commence() {
    liste = choisit([...parCle.keys()], dernieres(), PAR_SEANCE).map((cle) => {
      const { moins, plus } = parCle.get(cle)!;
      return { cle, dit: Math.random() < 0.5 ? moins : plus, ordre: Math.random() < 0.5 ? [moins, plus] : [plus, moins] };
    });
    n = 0; choix = null; bilan = [];
    prepare(liste.flatMap((x) => x.ordre.map((m) => `mot:${m}`)));
  }
  $effect(() => { const x = q; if (x) untrack(() => joue(`mot:${x.dit}`)); });
  $effect(() => { if (choix) { retour?.focus({ preventScroll: true }); retour?.scrollIntoView({ block: "nearest" }); } });
  async function repond(m: string) {
    if (choix) return;
    choix = m;
    bilan = [...bilan, { cause: p!.cause, juste: m === q!.dit }];
    await etat.note({ k: "exercice", exercice: q!.cle, juste: m === q!.dit });
  }
  function passe() { choix = null; n++; page?.scrollTo(0, 0); }
</script>

<Barre titre="Sons proches" retour={{ vers: "ecoute", nom: "Retour à l'écoute" }} />
<main bind:this={page}>
  {#if q && p}
    {#key n}
      <div class="question" data-dit={q.dit}>
        <p class="discret">Paire {n + 1} sur {liste.length}</p>
        <h2>Quel mot entends-tu&#8239;?</h2>
        <p class="ecoute"><Ecouter id={`mot:${q.dit}`} quoi="le mot" lent /></p>
        {#if son.muet}<p class="non">Le son n'a pas pu être chargé. Vérifie ta connexion.</p>{/if}
        <ul class="options">{#each q.ordre as m}<li><button data-mot={m} class={["option", choix && (m === q.dit ? "juste" : m === choix && "faux")]} disabled={!!choix} onclick={() => repond(m)}><span class="ja" lang="ja">{fiches[m]!.kana[0]}</span></button></li>{/each}</ul>
        <div class="retour" tabindex="-1" bind:this={retour} aria-live="polite">
          {#if choix}
            <p>{#if choix === q.dit}<strong class="oui">Oui.</strong>{:else}<strong class="non">Non.</strong> Écoute les deux à la suite.{/if} {CAUSES[p.cause].regle}</p>
            {#each q.ordre as m}{const f = $derived(fiches[m]!)}
              <div class="mot"><p><span class="ja" lang="ja">{f.kana[0]}</span><small>{temps(f.kana[0]!)} temps</small></p><p>{f.fr.join("\u00a0; ")}</p><Ecouter id={`mot:${m}`} quoi={f.kana[0]!} lent /></div>
            {/each}
            <button class="bouton" onclick={passe}>{n + 1 < liste.length ? "Paire suivante" : "Terminer"}</button>
          {/if}
        </div>
      </div>
    {/key}
  {:else if liste.length}
    <h2>{bilan.filter((b) => b.juste).length} sur {liste.length}</h2>
    <ul class="bilan">{#each Object.entries(CAUSES) as [c, { nom }]}{const ici = $derived(bilan.filter((b) => b.cause === c))}{#if ici.length}<li><span>{nom}</span><small>{ici.filter((b) => b.juste).length} sur {ici.length}</small></li>{/if}{/each}</ul>
    <p>{bilan.every((b) => b.juste) ? "Tu as entendu toutes les différences." : "Les paires ratées reviendront avant celles que tu as réussies."}</p>
    <button class="bouton" onclick={commence}>Encore une séance</button>
    <button class="bouton second" onclick={() => va("ecoute")}>Retour à l'écoute</button>
  {:else}
    <h2>Un temps de plus, et le mot change</h2>
    <p>En japonais, la durée compte autant que le son. Une voyelle longue, un petit っ ou un ん ajoutent un temps, et c'est un autre mot. Tu entends un mot, tu choisis entre deux.</p>
    <p class="discret">{toutes.length} paires, {Math.min(PAR_SEANCE, toutes.length)} par séance, environ 3 min. Les mots peuvent être nouveaux : seule ton oreille travaille.</p>
    <button class="bouton" onclick={commence}>Commencer</button>
  {/if}
</main>

<style>
  main { overflow-y: auto; display: grid; grid-template-columns: minmax(0, 620px); justify-content: center; align-content: start; gap: 14px; padding: 16px 22px calc(28px + env(safe-area-inset-bottom)); }
  h2 { font-size: 1.6rem; line-height: 1.2; }
  .question, .retour { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; outline: none; }
  .ecoute { display: flex; gap: 8px; }
  .option .ja { font-size: 1.6rem; }
  .mot { display: grid; grid-template-columns: minmax(0, 1fr) auto auto; align-items: center; padding: 4px 0 4px 14px; border-left: 4px solid var(--trait); }
  .mot p { grid-column: 1; } .mot p:first-child { display: flex; align-items: baseline; gap: 12px; } .mot .ja { font-size: 1.5rem; }
  .mot > :global(.rond) { grid-row: 1 / span 2; } .mot > :global(.rond:nth-of-type(1)) { grid-column: 2; } .mot > :global(.rond:nth-of-type(2)) { grid-column: 3; }
  small { font-size: 1rem; color: var(--encre-2); }
  .bilan li { display: flex; justify-content: space-between; min-height: 48px; align-items: center; border-bottom: 2px dotted var(--trait); }
</style>
