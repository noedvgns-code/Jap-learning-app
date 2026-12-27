<script lang="ts">
  /** Test de placement : un signe par séance de kana, puis les questions des tests de module, jusqu'à ce que ça cale. */
  import { untrack } from "svelte";
  import Barre from "../lib/Barre.svelte";
  import { kanas, lecons, modules, paquetsTests, tests } from "../lib/contenu.ts";
  import Ecouter from "../lib/Ecouter.svelte";
  import { etat } from "../lib/etat.svelte.ts";
  import Exercice from "../lib/Exercice.svelte";
  import Icone from "../lib/Icone.svelte";
  import { leurresSigne, voixKana } from "../lib/kana.ts";
  import { cale, conseil, questionsDe, type Reponse } from "../lib/placement.ts";
  import { va } from "../lib/route.svelte.ts";
  import { arrete, joue, prepare, son } from "../lib/son.svelte.ts";
  import { melange } from "../lib/vocabulaire.ts";

  const testes = modules.filter((m) => tests[m.id]);
  const signes = kanas.sessions.map((s, i) => {
    const signe = melange(s.groups.flat())[0]!, vus = kanas.sessions.slice(0, i + 1).flatMap((x) => x.groups.flat());
    return { seance: s, signe, options: melange([signe, ...leurresSigne(signe, s.groups.find((g) => g.includes(signe))!, vus, kanas.lookalikes, melange)]) };
  });
  /** Sans les hiragana, les questions suivantes seraient illisibles. */
  const hiragana = (id: string) => kanas.sessions.findIndex((s) => s.id === id) < 6;

  type Phase = "debut" | "kana" | "modules" | "fin";
  let phase = $state<Phase>("debut");
  let n = $state(0);
  let manques = $state<string[]>([]);
  let demandes = $state(0);
  let m = $state(0);
  let questions = $state.raw<ReturnType<typeof questionsDe>>([]);
  let reponses = $state<Reponse[][]>([]);
  let choix = $state<string | null>(null);
  let page = $state<HTMLElement>();
  const illisible = $derived(manques.filter(hiragana).length >= 3);
  const signe = $derived(phase === "kana" ? signes[n] : undefined), question = $derived(phase === "modules" ? questions[n] : undefined);
  const bilan = $derived(conseil(reponses.map((r) => $state.snapshot(r))));
  const lecon = (id: string) => lecons.find((l) => l.id === id)!;
  /** Première leçon à suivre : celle qui bloque, ou la première que ces tests ne couvrent pas. */
  const depart = $derived(illisible ? lecons[0] : bilan.debut ? lecon(bilan.debut) : lecons.find((l) => !tests[l.module]));
  const inscrite = (l: string) => etat.journal.some((e) => e.k === "apprend" && e.lecon === l);
  const aInscrire = $derived(bilan.sues.filter((l) => !inscrite(l)));

  $effect(() => arrete);
  $effect(() => { const s = signe; if (s) untrack(() => joue(voixKana(s.signe))); });
  const haut = () => page?.scrollTo(0, 0);
  function commence() { phase = signes.length ? "kana" : "modules"; n = demandes = 0; manques = []; reponses = []; m = 0; prepare(signes.map((s) => voixKana(s.signe))); if (phase === "modules") ouvre(); }
  function ouvre() {
    questions = questionsDe(paquetsTests.get(testes[m]!.id)!.test);
    reponses = [...reponses, []];
    n = 0;
    prepare(questions.flatMap((q) => (q.exercise.sentence ? [`phrase:${q.exercise.sentence}`] : [])));
  }
  async function finit() { phase = "fin"; haut(); await etat.note({ k: "etape", lecon: "placement", etape: "test" }); }
  async function signeSuivant(juste: boolean) {
    const s = signe!;
    demandes++;
    if (!juste) manques = [...manques, s.seance.id];
    choix = null; haut();
    if (illisible) return finit();
    if (n + 1 < signes.length) n++;
    else if (testes.length) { phase = "modules"; ouvre(); }
    else await finit();
  }
  async function suivante(juste: boolean) {
    reponses[m]!.push({ lecon: question!.lesson, juste });
    haut();
    if (cale(reponses[m]!)) return finit();
    if (n + 1 < questions.length) n++;
    else if (testes[m + 1]) { m++; ouvre(); }
    else await finit();
  }
  async function inscrit() { for (const l of [...aInscrire]) await etat.note({ k: "apprend", lecon: l }); }
</script>

<Barre titre="Trouver où commencer" />
<main bind:this={page}>
  {#if signe}
    {#key n}
      <div class="bloc" data-signe={signe.signe}>
        <p class="discret">Les kana, {n + 1} sur {signes.length}</p>
        <h2>Quel signe entends-tu&#8239;?</h2>
        <p class="ecoute"><Ecouter id={voixKana(signe.signe)} quoi="ce son" lent /></p>
        {#if son.muet}<p class="non">Le son n'a pas pu être chargé. Vérifie ta connexion.</p>{/if}
        <div class="signes">{#each signe.options as o}<button class={["option", { choisie: choix === o }]} aria-pressed={choix === o} onclick={() => (choix = o)}><span class="ja" lang="ja">{o}</span></button>{/each}</div>
        <button class="bouton" disabled={!choix} onclick={() => signeSuivant(choix === signe.signe)}>Valider</button>
        <button class="lien" onclick={() => signeSuivant(false)}>Je ne sais pas</button>
      </div>
    {/key}
  {:else if question}
    <p class="discret">{testes[m]!.titre}, question {n + 1}</p>
    {#key `${m}/${n}`}<Exercice ex={question.exercise} lexique={paquetsTests.get(testes[m]!.id)!.lexique} fini={suivante} cle={`placement:${question.exercise.id}`} examen />{/key}
  {:else if phase === "fin"}
    <h2>{depart ? `Commence par « ${depart.title} »` : "Tu maîtrises toutes les leçons testées"}</h2>
    {#if illisible}<p>Plusieurs hiragana te manquent encore. Mène les séances de kana en même temps que les premières leçons : les deux avancent bien ensemble.</p>
    {:else if bilan.debut}<p>C'est la première leçon où une de tes réponses n'était pas la bonne, dans le module où le test s'est arrêté.</p>
    {:else if depart}<p>Tu as passé tous les tests disponibles. Cette leçon est la première qu'ils ne couvrent pas.</p>
    {:else}<p>Choisis la leçon ou les mots qui te tentent : tout est ouvert.</p>{/if}
    {#if depart}<button class="bouton" onclick={() => va(`lecon/${depart.id}/scene`)}>Ouvrir la leçon</button>{/if}
    {#if manques.length}{const s = $derived(kanas.sessions.find((x) => manques.includes(x.id))!)}
      <section><h3>Kana</h3><p>{manques.length > 1 ? `${manques.length} signes ratés sur ${demandes}` : "Un signe raté"}. Reprends à partir de la séance « {s.title} ».</p><button class="bouton second" onclick={() => va(`kana/${s.id}`)}>Ouvrir la séance</button></section>
    {/if}
    {#if bilan.aRevoir.length}
      <section><h3>À relire</h3><p>Une réponse y a manqué, ou il y a eu trop peu de questions pour en être sûr. Le récap suffit sans doute.</p>
        <ul>{#each bilan.aRevoir as l}<li><button class="ligne" onclick={() => va(`lecon/${l}/recap`)}><strong>{lecon(l).title}</strong><Icone nom="droite" taille={20} /></button></li>{/each}</ul>
      </section>
    {/if}
    {#if aInscrire.length}<section><h3>Déjà su</h3><p>{aInscrire.length > 1 ? `Aucune erreur sur ${aInscrire.length} leçons` : "Aucune erreur sur une leçon"}. Leurs mots peuvent rejoindre tes révisions : ceux que tu sais s'espaceront vite.</p><button class="bouton second" onclick={inscrit}>Ajouter ces mots à mes révisions</button></section>{/if}
    <button class="lien" onclick={() => va("")}>Accueil</button>
  {:else}
    <h2>Tu connais déjà un peu de japonais&#8239;?</h2>
    <p>Quelques kana à reconnaître, puis des questions de plus en plus avancées. Le test s'arrête dès qu'il sait où te placer : une minute si tu débutes, un quart d'heure au plus.</p>
    <p>Si tu ne sais pas, dis-le : deviner te ferait sauter une leçon utile. Il n'y a pas de corrigé, pour garder les phrases des tests de module.</p>
    <button class="bouton" onclick={commence}>Commencer</button>
    <button class="lien" onclick={() => va("lecon/L01/scene")}>Je pars de zéro</button>
  {/if}
</main>

<style>
  main { overflow-y: auto; display: grid; grid-template-columns: minmax(0, 620px); justify-content: center; align-content: start; gap: 14px; padding: 16px 22px calc(28px + env(safe-area-inset-bottom)); }
  h2 { font-size: 1.6rem; line-height: 1.2; } h3 { font-size: 1.2rem; }
  .bloc, section { display: grid; gap: 12px; } section { padding-top: 14px; border-top: 2px dotted var(--trait); }
  .ecoute { display: flex; gap: 8px; }
  .signes { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
  .signes button { min-height: 92px; padding: 0; text-align: center; }
  .signes .ja { font-size: 2.1rem; line-height: 1.2; white-space: nowrap; }
  .choisie { outline: 3px solid var(--mot); outline-offset: -3px; }
  .bouton:disabled { opacity: 0.45; }
  .ligne { width: 100%; min-height: 52px; display: flex; align-items: center; justify-content: space-between; gap: 10px; border-bottom: 2px dotted var(--trait); }
  .lien { justify-self: start; }
</style>
