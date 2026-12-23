<script lang="ts">
  /** Test de module : des phrases jamais vues, puis les leçons à revoir. Sert aussi à sauter ce que l'on sait déjà. */
  import Barre from "../lib/Barre.svelte";
  import { lecons, modules, paquetsTests, tests } from "../lib/contenu.ts";
  import { etat } from "../lib/etat.svelte.ts";
  import Exercice from "../lib/Exercice.svelte";
  import Feuille from "../lib/Feuille.svelte";
  import { gardeTest } from "../lib/horsligne.svelte.ts";
  import Icone from "../lib/Icone.svelte";
  import { resultatDe } from "../lib/resultats.ts";
  import { va } from "../lib/route.svelte.ts";
  import { arrete, prepare } from "../lib/son.svelte.ts";

  let { id }: { id: string } = $props();
  // svelte-ignore state_referenced_locally
  const { test, lexique } = paquetsTests.get(id)!, module = modules.find((m) => m.id === id)!;
  /** -1 : présentation. Au-delà de la dernière question : résultat. */
  let n = $state(-1);
  let defile = $state<HTMLElement>();
  const q = $derived(test.questions[n]);
  const resultat = $derived(resultatDe(id, tests[id]!.questions, etat.journal));
  const lecon = (l: string) => lecons.find((x) => x.id === l)!;
  const inscrite = (l: string) => etat.journal.some((e) => e.k === "apprend" && e.lecon === l);
  /** Leçons réussies sans avoir été suivies : leurs mots peuvent entrer tout de suite dans les révisions. */
  const sues = $derived((resultat?.parLecon ?? []).filter((r) => r.justes === r.total && !inscrite(r.lecon)).map((r) => r.lecon));

  $effect(() => { gardeTest(id).catch(() => {}); prepare(test.sentences.map((s) => `phrase:${s.id}`)); return arrete; });
  async function suivante() {
    if (n === test.questions.length - 1) await etat.note({ k: "etape", lecon: id, etape: "test" });
    n++;
    defile?.scrollTo(0, 0);
  }
  async function inscrit() { for (const l of [...sues]) await etat.note({ k: "apprend", lecon: l }); }
</script>

<Barre titre="Test du module" />
<main>
  <Feuille lieu={test.place} haut={q ? 18 : 30} bind:defile>
    {#if q}
      <p class="discret compte">Question {n + 1} sur {test.questions.length}</p>
      {#key n}<Exercice ex={q.exercise} {lexique} fini={suivante} />{/key}
    {:else if n < 0}
      <div class="texte pile">
        <h2>{module.titre}</h2>
        <p>{test.questions.length} questions sur des phrases que tu n'as jamais vues. À la fin, tu sauras quelles leçons revoir.</p>
        <p>Tu connais déjà un peu de japonais ? Commence par là : tu pourras sauter les leçons que tu maîtrises.</p>
        {#if resultat}<p class="discret">Dernier résultat : {resultat.justes} sur {resultat.total}.</p>{/if}
      </div>
    {:else if resultat}
      <div class="texte pile">
        <h2>{resultat.justes} sur {resultat.total}</h2>
        <ul>
          {#each resultat.parLecon as r (r.lecon)}{const su = $derived(r.justes === r.total)}
            <li><span class={{ oui: su, non: !su }}><Icone nom={su ? "coche" : "refaire"} taille={20} /></span><span class="nom">{lecon(r.lecon).title}<small>{r.justes} sur {r.total}</small></span>{#if !su}<button class="lien" onclick={() => va(`lecon/${r.lecon}/recap`)}>Revoir<span class="cache"> {lecon(r.lecon).title}</span></button>{/if}</li>
          {/each}
        </ul>
        {#if sues.length}<p>{sues.length > 1 ? `Tu maîtrises ${sues.length} leçons que tu n'as pas suivies.` : "Tu maîtrises une leçon que tu n'as pas suivie."} Leurs mots peuvent rejoindre tes révisions, sans refaire le parcours.</p><button class="bouton second" onclick={inscrit}>Ajouter ces mots à mes révisions</button>{/if}
      </div>
    {/if}
    {#snippet pied()}
      {#if n < 0}<button class="bouton suite" onclick={suivante}>{resultat ? "Refaire le test" : "Commencer"}</button>
      {:else if !q}<button class="bouton suite" onclick={() => va("")}>Accueil</button>{/if}
    {/snippet}
  </Feuille>
</main>

<style>
  .compte { margin-bottom: 6px; }
  .pile { display: grid; gap: 12px; justify-items: start; }
  h2 { font-size: 1.7rem; line-height: 1.2; }
  ul { width: 100%; } li { display: flex; align-items: center; gap: 10px; min-height: 56px; } li + li { border-top: 2px dotted var(--trait); }
  .oui { color: var(--juste); } .non { color: var(--encre-2); } li > span:first-child { display: grid; }
  .nom { flex: 1; font-weight: 700; line-height: 1.2; } small { display: block; font-size: 1rem; font-weight: 400; color: var(--encre-2); }
  .cache { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
