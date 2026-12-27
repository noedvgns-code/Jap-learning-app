<script lang="ts">
  /** Lecture i+1 : l'histoire avance phrase par phrase, avec un seul mot nouveau à la fois, puis quelques questions. */
  import { untrack } from "svelte";
  import type { PaquetSuite } from "../../../schema/paquet.ts";
  import Barre from "../lib/Barre.svelte";
  import { fiches, paquetsSuites, personnages, phrases } from "../lib/contenu.ts";
  import Ecouter from "../lib/Ecouter.svelte";
  import { etat, ui } from "../lib/etat.svelte.ts";
  import Exercice from "../lib/Exercice.svelte";
  import Feuille from "../lib/Feuille.svelte";
  import { gardeTest } from "../lib/horsligne.svelte.ts";
  import Icone from "../lib/Icone.svelte";
  import MotJa from "../lib/MotJa.svelte";
  import Phrase from "../lib/Phrase.svelte";
  import { va } from "../lib/route.svelte.ts";
  import { arrete, joue, prepare } from "../lib/son.svelte.ts";
  import Texte from "../lib/Texte.svelte";

  let { id }: { id: string } = $props();
  // svelte-ignore state_referenced_locally
  const { histoire: h, lexique } = paquetsSuites.get(id) as Extract<PaquetSuite, { histoire: unknown }>;
  /** Mot nouveau de chaque phrase, à sa première apparition. */
  const neufs = h.sentences.map((s, i) => h.news.find((w) => s.seg.some((g) => g.w === w) && !h.sentences.slice(0, i).some((x) => x.seg.some((g) => g.w === w))));

  type Phase = "debut" | "lecture" | "questions" | "fin";
  let phase = $state<Phase>("debut");
  let n = $state(0);
  let q = $state(0);
  let justes = $state(0);
  let traduites = $state<Record<string, boolean>>({});
  let defile = $state<HTMLElement>();
  let derniere = $state<HTMLElement>();
  const reste = $derived(h.news.filter((w) => !etat.appris.has(`mot:${w}`)));

  $effect(() => { gardeTest(id).catch(() => {}); prepare(h.sentences.map((s) => `phrase:${s.id}`)); return arrete; });
  function avance(k: number) { n = k; joue(`phrase:${h.sentences[k]!.id}`); }
  function commence() { phase = "lecture"; q = justes = 0; traduites = {}; avance(0); }
  $effect(() => { void n; if (phase === "lecture") untrack(() => derniere?.scrollIntoView({ block: "nearest" })); });
  $effect(() => { void q; if (phase !== "lecture") untrack(() => defile?.scrollTo(0, 0)); });
  async function repond(juste: boolean) {
    if (juste) justes++;
    if (q + 1 < h.questions.length) { q++; return; }
    phase = "fin";
    if (!etat.etapes.has(`${id}/fin`)) await etat.note({ k: "etape", lecon: id, etape: "fin" });
  }
  async function garde() { for (const w of [...reste]) await etat.note({ k: "ajoute", lecon: id, mot: w }); }
</script>

{#snippet texte(jusqua: number)}
  <ol class="recit">
    {#each h.sentences.slice(0, jusqua) as s, i (s.id)}
      <li class={{ ici: phase === "lecture" && i === n }}>
        {#if s.speaker}<p class="qui">{personnages[s.speaker]!.name}</p>{/if}
        <div class="ligne"><p class="jp"><Phrase phrase={phrases.get(s.id)!} /></p><Ecouter id={`phrase:${s.id}`} /></div>
        {#if phase === "lecture" && neufs[i]}{const f = $derived(fiches[neufs[i]!]!)}<button class="neuf" onclick={() => (ui.mot = f.id)}><span class="discret">Mot nouveau</span> <MotJa {f} /> <span>{f.fr.join("\u00a0; ")}</span></button>{/if}
        {#if traduites[s.id]}<p class="fr">{s.fr}</p>{:else}<button class="lien" onclick={() => (traduites[s.id] = true)}>Voir en français</button>{/if}
      </li>
    {/each}
  </ol>
{/snippet}

<Barre titre={h.title} />
<main>
  <Feuille lieu={h.place} haut={phase === "debut" ? 38 : 18} bind:defile>
    {#if phase === "debut"}
      <div class="pile">
        <h2>{h.title}</h2>
        <p><Texte t={h.intro} /></p>
        <p class="discret">{h.sentences.length} phrases{#if h.news.length}, {h.news.length} {h.news.length > 1 ? "mots nouveaux, un à la fois" : "mot nouveau"}{/if}. Lis d'abord, écoute ensuite, et ne regarde le français que si tu bloques.</p>
      </div>
    {:else if phase === "lecture"}
      {@render texte(n + 1)}
      <div bind:this={derniere}></div>
    {:else if phase === "questions"}
      <p class="discret">Question {q + 1} sur {h.questions.length}</p>
      {#key q}<Exercice ex={h.questions[q]!} {lexique} fini={repond} />{/key}
      <details><summary>Relire l'histoire</summary>{@render texte(h.sentences.length)}</details>
    {:else}
      <div class="pile">
        <h2>{h.able}</h2>
        <p>{justes} {justes > 1 ? "réponses justes" : "réponse juste"} du premier coup sur {h.questions.length}.</p>
        {#if h.news.length}
          <h3>Les mots nouveaux</h3>
          <ul>{#each h.news as w}<li><button class="mot" onclick={() => (ui.mot = w)}><MotJa f={fiches[w]!} /><span>{fiches[w]!.fr.join("\u00a0; ")}</span></button></li>{/each}</ul>
          {#if reste.length}<button class="bouton second" onclick={garde}>{reste.length > 1 ? "Ajouter ces mots à mes révisions" : "Ajouter ce mot à mes révisions"}</button>{:else}<p class="oui garde"><Icone nom="coche" taille={20} /> Dans tes révisions.</p>{/if}
        {/if}
        <h3>L'histoire entière</h3>
        {@render texte(h.sentences.length)}
      </div>
    {/if}
    {#snippet pied()}
      {#if phase === "debut"}<button class="bouton suite" onclick={commence}>Commencer</button>
      {:else if phase === "lecture"}
        {#if n + 1 < h.sentences.length}<button class="bouton suite" onclick={() => avance(n + 1)}>Phrase suivante</button>
        {:else}<button class="bouton suite" onclick={() => { arrete(); phase = "questions"; }}>As-tu tout compris&#8239;?</button>{/if}
      {:else if phase === "fin"}<button class="bouton second" onclick={commence}>Relire</button><button class="bouton suite" onclick={() => va("")}>Accueil</button>{/if}
    {/snippet}
  </Feuille>
</main>

<style>
  .pile { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; justify-items: start; }
  h2 { font-size: 1.7rem; line-height: 1.2; } h3 { font-size: 1.25rem; margin-top: 10px; }
  ol, ul { width: 100%; }
  .recit li { padding: 8px 0; } .recit li + li { border-top: 2px dotted var(--trait); }
  .qui { font-weight: 700; color: var(--accent); }
  .ligne { display: flex; align-items: start; gap: 8px; } .jp { flex: 1; min-width: 0; font-size: 1.4rem; line-height: 1.95; }
  .ici .jp { font-size: 1.55rem; }
  .neuf { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 10px; width: 100%; min-height: 44px; margin: 4px 0; padding: 6px 14px; background: var(--papier-2); border-radius: 12px 15px 13px 16px; }
  .neuf :global(.ja), .mot :global(.ja) { font-size: 1.3rem; line-height: 1.7; }
  .fr { min-height: 44px; padding-top: 8px; color: var(--encre-2); }
  .mot { width: 100%; min-height: 48px; display: flex; flex-wrap: wrap; align-items: baseline; column-gap: 12px; padding: 6px 0; border-bottom: 2px dotted var(--trait); }
  .garde { display: flex; align-items: center; gap: 6px; }
  details { margin-top: 24px; } summary { min-height: 44px; line-height: 44px; color: var(--mot); cursor: pointer; }
</style>
