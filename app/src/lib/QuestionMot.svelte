<script lang="ts">
  /** Une question sur un mot. Le parent la recrée avec {#key}. */
  import { onMount } from "svelte";
  import { ecrit, fiches, infos } from "./contenu.ts";
  import Ecouter from "./Ecouter.svelte";
  import Icone from "./Icone.svelte";
  import MotJa from "./MotJa.svelte";
  import Texte from "./Texte.svelte";
  import { joue, son } from "./son.svelte.ts";
  import { leurres, melange, type Palier } from "./vocabulaire.ts";

  let { mot, palier, fini }: { mot: string; palier: Palier; fini: (juste: boolean) => void } = $props();
  // svelte-ignore state_referenced_locally
  const f = fiches[mot]!, options = palier === "memoire" ? [] : melange([mot, ...leurres(mot, fiches, infos)]).map((id) => fiches[id]!);
  let choix = $state<string | null>(null);
  let vu = $state(false);
  let consigne: HTMLElement;
  let retour = $state<HTMLElement>();
  const CONSIGNES: Record<Palier, string> = { sens: "Que veut dire ce mot\u202f?", oreille: "Écoute. Que veut dire ce mot\u202f?", retour: "Quel mot veut dire\u2026", memoire: "Dis-le en japonais, à voix haute, puis vérifie." };
  const sens = (id: string) => fiches[id]!.fr.join("\u00a0; ");
  const juste = $derived(choix === mot);

  onMount(() => { consigne.focus({ preventScroll: true }); if (palier === "oreille") joue(`mot:${mot}`); });
  $effect(() => { if (choix || vu) { retour?.focus({ preventScroll: true }); retour?.scrollIntoView({ block: "nearest" }); } });
  function repond(id: string) { choix = id; joue(`mot:${mot}`); }
</script>

<div class="question" data-mot={mot}>
  <p class="consigne" tabindex="-1" bind:this={consigne}>{CONSIGNES[palier]}</p>
  {#if palier === "sens"}<p class="gros"><MotJa {f} /></p>
  {:else if palier === "oreille"}
    <div class="ecoute"><button class="bouton second" aria-pressed={son.en === `mot:${mot}`} onclick={() => joue(`mot:${mot}`)}><Icone nom="son" /> Écouter</button><button class="bouton second" onclick={() => joue(`mot:${mot}`, true)}><Icone nom="lent" taille={26} /> Lentement</button></div>
    <!-- Sans le son, la question reste possible à l'écrit. -->
    {#if son.muet}<p class="non">Le son n'a pas pu être chargé. Voici le mot écrit.</p><p class="gros"><MotJa {f} /></p>{/if}
  {:else}<p class="fr">{sens(mot)}</p>{/if}

  {#if palier === "memoire"}
    {#if !vu}<button class="bouton" onclick={() => { vu = true; joue(`mot:${mot}`); }}>Voir la réponse</button>{/if}
  {:else}
    <ul class="options">{#each options as o (o.id)}<li><button data-mot={o.id} class={["option", choix && (o.id === mot ? "juste" : o.id === choix && "faux")]} disabled={!!choix} onclick={() => repond(o.id)}>{#if palier === "retour"}<MotJa f={o} />{:else}{sens(o.id)}{/if}</button></li>{/each}</ul>
  {/if}

  <div class="retour" tabindex="-1" bind:this={retour} aria-live="polite">
    {#if choix}
      {#if juste}<p><strong class="oui">Oui.</strong></p>
      {:else}<p><strong class="non">Non.</strong> <span class="ja" lang="ja">{ecrit(fiches[choix]!)}</span>{#if ecrit(fiches[choix]!) !== fiches[choix]!.kana[0]}&nbsp;({fiches[choix]!.kana[0]}){/if} veut dire «&nbsp;{sens(choix)}&nbsp;».</p>{/if}
    {/if}
    {#if choix || vu}
      <div class="solution"><p><span class="grand"><MotJa {f} /></span>{#if palier !== "memoire"} {sens(mot)}{/if}</p><Ecouter id={`mot:${mot}`} quoi="le mot" lent /></div>
      {#if f.note}<p class="discret"><Texte t={f.note} /></p>{/if}
    {/if}
    {#if choix}<button class="bouton" onclick={() => fini(juste)}>Suite</button>
    {:else if vu}<div class="deux"><button class="bouton second" onclick={() => fini(false)}>Pas encore</button><button class="bouton" onclick={() => fini(true)}>Je l'avais</button></div>{/if}
  </div>
</div>

<style>
  .question, .retour { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; outline: none; }
  .consigne { font-size: 1.25rem; font-weight: 500; outline: none; }
  .gros { font-size: 2.7rem; line-height: 1.7; }
  .fr { font-size: 1.6rem; font-weight: 700; line-height: 1.3; }
  .grand { font-size: 1.8rem; line-height: 1.7; margin-right: 8px; }
  .ecoute { display: flex; flex-wrap: wrap; gap: 10px; } .ecoute .bouton { display: flex; align-items: center; gap: 8px; }
  .solution { display: flex; align-items: center; } .solution p { flex: 1; min-width: 0; }
  .deux { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
</style>
