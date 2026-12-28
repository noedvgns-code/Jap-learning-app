<script lang="ts">
  /** Test de module : des phrases jamais vues, puis les leçons à revoir. Sert aussi à sauter ce que l'on sait déjà. */
  import { dernierGratuit, prix } from "../lib/acces.ts";
  import { lienAvis } from "../lib/avis.ts";
  import Barre from "../lib/Barre.svelte";
  import { lecons, modules, offre, paquetsTests, site, tests } from "../lib/contenu.ts";
  import { etat } from "../lib/etat.svelte.ts";
  import Exercice from "../lib/Exercice.svelte";
  import Feuille from "../lib/Feuille.svelte";
  import { gardeTest } from "../lib/horsligne.svelte.ts";
  import Icone from "../lib/Icone.svelte";
  import { resultatDe } from "../lib/resultats.ts";
  import { va } from "../lib/route.svelte.ts";
  import Ecouter from "../lib/Ecouter.svelte";
  import { attendue, type Rendu } from "../lib/reponses.ts";
  import Texte from "../lib/Texte.svelte";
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
  /** Réponses de cet essai, pour le corrigé de la fin. */
  let rendus = $state<Rendu[]>([]);
  const aRevoir = $derived(test.questions.flatMap((x, i) => { const r = rendus[i]; return r && r.jugement.etat !== "juste" ? [{ i, ex: x.exercise, r }] : []; }));
  const clos = () => etat.note({ k: "etape", lecon: id, etape: "test" });
  function commence() { rendus = []; n = 0; defile?.scrollTo(0, 0); }
  async function suivante(_: boolean, r: Rendu) {
    rendus[n] = r;
    if (n === test.questions.length - 1) await clos();
    n++;
    defile?.scrollTo(0, 0);
  }
  /** L'app ne connaît pas toutes les bonnes réponses : l'élève compare et tranche. */
  async function avaitJuste(i: number, exercice: string) {
    rendus[i] = { ...rendus[i]!, jugement: { etat: "juste" } };
    await etat.note({ k: "exercice", exercice, juste: true });
    await clos();
  }
  async function inscrit() { for (const l of [...sues]) await etat.note({ k: "apprend", lecon: l }); }
</script>

<Barre titre="Test du module" />
<main>
  <Feuille lieu={test.place} haut={q ? 18 : 30} bind:defile>
    {#if q}
      <p class="discret compte">Question {n + 1} sur {test.questions.length}</p>
      {#key n}<Exercice ex={q.exercise} {lexique} fini={suivante} examen />{/key}
    {:else if n < 0}
      <div class="texte pile">
        <h2>{module.titre}</h2>
        <p>{test.questions.length} questions, une seule réponse à chacune. Le corrigé vient à la fin, avec les leçons à revoir.</p>
        <p>Tu connais déjà un peu de japonais&nbsp;? Commence par là&nbsp;: tu pourras sauter les leçons que tu maîtrises.</p>
        {#if resultat}<p class="discret">Dernier résultat&nbsp;: {resultat.justes} sur {resultat.total}.</p>{/if}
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
        {#if id === dernierGratuit(offre)}
          <h3>Et la suite&nbsp;?</h3>
          <p>Les modules suivants sont ouverts pendant l'essai. Plus tard, ils seront payants&nbsp;: {prix(offre)}, un seul paiement, sans abonnement. Ce que tu as fait jusqu'ici restera gratuit.</p>
          {#if site.avis}<p>Est-ce que tu aurais envie de continuer&nbsp;? <a href={lienAvis(site.avis, site.nom)}>Donne ton avis</a>.</p>{/if}
        {/if}
        {#if aRevoir.length}
          <h3>Le corrigé</h3>
          <ol>
            {#each aRevoir as { i, ex, r } (ex.id)}
              <li class="faute">
                <p class="discret">Question {i + 1}</p>
                <p><Texte t={ex.instruction} /></p>
                {#if r.texte}<p><span class="discret">Ta réponse&nbsp;:</span> <Texte t={r.texte} /></p>{/if}
                {#if r.jugement.etat === "faux"}<p><Texte t={r.jugement.pourquoi} /></p>{/if}
                <div class="bonne"><p class="attendu"><Texte t={attendue(ex)} /></p>{#if ex.sentence}<Ecouter id={`phrase:${ex.sentence}`} />{/if}</div>
                <p><Texte t={ex.because} /></p>
                {#if r.texte && r.jugement.etat === "inconnu"}<p class="discret">Ta réponse n'est pas dans ma liste. Elle est peut-être juste quand même&nbsp;: compare.</p><button class="lien" onclick={() => avaitJuste(i, ex.id)}>J'avais juste</button>{/if}
              </li>
            {/each}
          </ol>
        {/if}
      </div>
    {/if}
    {#snippet pied()}
      {#if n < 0}<button class="bouton suite" onclick={commence}>{resultat ? "Refaire le test" : "Commencer"}</button>
      {:else if !q}<button class="bouton suite" onclick={() => va("")}>Accueil</button>{/if}
    {/snippet}
  </Feuille>
</main>

<style>
  .compte { margin-bottom: 6px; }
  .pile { display: grid; gap: 12px; justify-items: start; }
  h2 { font-size: 1.7rem; line-height: 1.2; }
  h3 { font-size: 1.3rem; margin-top: 14px; }
  ol { width: 100%; } .faute { display: grid; gap: 6px; padding: 16px 0; } .faute + .faute { border-top: 2px dotted var(--trait); }
  .bonne { display: flex; align-items: center; justify-content: space-between; padding-left: 14px; border-left: 4px solid var(--juste); } .attendu { font-size: 1.3rem; line-height: 1.8; }
  .faute .lien { justify-self: start; }
  ul { width: 100%; } ul li { display: flex; align-items: center; gap: 10px; min-height: 56px; } ul li + li { border-top: 2px dotted var(--trait); }
  .oui { color: var(--juste); } .non { color: var(--encre-2); } ul li > span:first-child { display: grid; }
  .nom { flex: 1; font-weight: 700; line-height: 1.2; } small { display: block; font-size: 1rem; font-weight: 400; color: var(--encre-2); }
  .cache { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
