<script lang="ts">
  /** Dictée sur les phrases des leçons déjà ouvertes, puis répétition à voix haute. */
  import * as wanakana from "wanakana";
  import Barre from "../lib/Barre.svelte";
  import { audio, lecons, paquets, phrases, sons } from "../lib/contenu.ts";
  import { choisit, corrige } from "../lib/dictee.ts";
  import { etat } from "../lib/etat.svelte.ts";
  import Icone from "../lib/Icone.svelte";
  import Phrase from "../lib/Phrase.svelte";
  import { va } from "../lib/route.svelte.ts";
  import { joue, prepare, son } from "../lib/son.svelte.ts";
  import { sues } from "../lib/sons.ts";
  import Voix from "../lib/Voix.svelte";

  const PAR_SEANCE = 8;
  const ouvertes = $derived(lecons.filter((l) => etat.etapes.has(`${l.id}/scene`)));
  const parPhrase = $derived(new Map(ouvertes.flatMap((l) => paquets.get(l.id)!.lecon.sentences.map((s) => [s.id, l.id] as const))));
  const dernieres = () => new Map(etat.journal.flatMap((e) => (e.k === "exercice" && e.exercice.startsWith("dictee:") ? [[e.exercice.slice(7), { t: e.t, juste: e.juste }] as const] : [])));

  let liste = $state.raw<string[]>([]);
  let n = $state(0);
  let justes = $state(0);
  let champ = $state<HTMLInputElement>();
  let retour = $state<HTMLElement>();
  let resultat = $state.raw<ReturnType<typeof corrige> | null>(null);
  const id = $derived(liste[n]);
  const phrase = $derived(id ? phrases.get(id)! : null);

  function commence() {
    liste = choisit([...parPhrase.keys()].filter((p) => audio[`phrase:${p}`]), dernieres(), PAR_SEANCE);
    n = justes = 0; resultat = null;
    prepare(liste.map((p) => `phrase:${p}`));
    joue(`phrase:${liste[0]}`);
  }
  function verifie(e: SubmitEvent) {
    e.preventDefault();
    if (resultat || !champ!.value.trim()) return;
    resultat = corrige(champ!.value, phrase!, paquets.get(parPhrase.get(id!)!)!.lexique);
    if (resultat.juste) justes++;
    etat.note({ k: "exercice", exercice: `dictee:${id}`, juste: resultat.juste });
  }
  function passe() { n++; resultat = null; if (liste[n]) joue(`phrase:${liste[n]}`); }
  $effect(() => { const c = champ; if (c) { wanakana.bind(c); return () => wanakana.unbind(c); } });
  $effect(() => { if (resultat) { retour?.focus({ preventScroll: true }); retour?.scrollIntoView({ block: "nearest" }); } });
</script>

{#snippet proches()}
  <h2>Sons proches</h2>
  <p>Deux vrais mots, un seul son d'écart. Tu en entends un&nbsp;: lequel&nbsp;?</p>
  <ul class="familles">{#each sons as f (f.id)}{const n = $derived(sues(f, etat.journal))}<li><button onclick={() => va(`sons/${f.id}`)}><strong>{f.title}</strong><small class={{ oui: n === f.pairs.length }}>{#if n === f.pairs.length}<Icone nom="coche" taille={18} />{:else if n}{n} sur {f.pairs.length}{:else}{f.pairs.length} paires{/if}</small><Icone nom="droite" taille={20} /></button></li>{/each}</ul>
{/snippet}

<Barre titre="Écouter" />
<main>
  {#if !ouvertes.length}
    {@render proches()}
    <h2>Dictée</h2>
    <p>La dictée reprend les phrases des scènes que tu as déjà vues. Va d'abord au bout d'une scène.</p>
    <button class="bouton second" onclick={() => va("")}>Choisir une leçon</button>
  {:else if !liste.length}
    <h2>Dictée</h2>
    <p>Tu entends une phrase que tu connais, tu l'écris en kana. L'app te montre ce que ton oreille a manqué&nbsp;: une voyelle longue, un petit っ, un ん.</p>
    <p class="discret">{parPhrase.size} phrases disponibles, {Math.min(PAR_SEANCE, parPhrase.size)} par séance, environ 5&nbsp;min.</p>
    <button class="bouton" onclick={commence}>Commencer la dictée</button>
    {@render proches()}
  {:else if phrase}
    <p class="discret">Phrase {n + 1} sur {liste.length}</p>
    <div class="ecoute"><button class="bouton second" aria-pressed={son.en === `phrase:${id}`} onclick={() => joue(`phrase:${id}`)}><Icone nom="son" /> Écouter</button><button class="bouton second" onclick={() => joue(`phrase:${id}`, true)}><Icone nom="lent" taille={26} /> Lentement</button></div>
    {#if son.muet}<p class="non">Le son n'a pas pu être chargé. Vérifie ta connexion.</p>{/if}
    {#key n}
      <form onsubmit={verifie}>
        <input bind:this={champ} class="ja" lang="ja" aria-label="Ce que tu entends" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" readonly={!!resultat} />
        {#if !resultat}<p class="discret">Écris en lettres latines, elles deviennent des kana. La ponctuation ne compte pas.</p><button class="bouton">Vérifier</button>{/if}
      </form>
    {/key}
    <div class="retour" tabindex="-1" bind:this={retour} aria-live="polite">
      {#if resultat}
        {#if resultat.juste}<p><strong class="oui">Oui.</strong> Tout est là.</p>
        {:else if resultat.loin}<p>C'est encore loin de la phrase. Réécoute-la lentement, en la suivant des yeux.</p>
        {:else}
          <p class="ja pas" lang="ja" aria-label="Ta réponse, comparée à la phrase">{#each resultat.pas as p}{#if p.voulu === p.ecrit}<span>{p.voulu}</span>{:else}<span class="ecart">{#if p.ecrit}<s>{p.ecrit}</s>{/if}{#if p.voulu}<b>{p.voulu}</b>{/if}</span>{/if}{/each}</p>
          {#if resultat.conseils.length}<ul>{#each resultat.conseils as c}<li>{c}</li>{/each}</ul>{:else}<p>Réécoute en suivant la phrase des yeux.</p>{/if}
        {/if}
        <div class="phrase"><p class="jp"><Phrase {phrase} /></p><p class="discret">{phrase.fr}</p></div>
        {#key id}<Voix id={`phrase:${id}`} />{/key}
        <button class="bouton" onclick={passe}>{n + 1 < liste.length ? "Phrase suivante" : "Terminer"}</button>
      {/if}
    </div>
  {:else}
    <h2>{justes} sur {liste.length} sans écart</h2>
    <p>{justes === liste.length ? "Tu as tout entendu juste." : "Les phrases ratées reviendront en premier la prochaine fois."}</p>
    <button class="bouton" onclick={commence}>Encore une séance</button>
    <button class="bouton second" onclick={() => va("")}>Accueil</button>
  {/if}
</main>

<style>
  main { overflow-y: auto; display: grid; grid-template-columns: minmax(0, 620px); justify-content: center; align-content: start; gap: 14px; padding: 16px 22px calc(28px + env(safe-area-inset-bottom)); }
  h2 { font-size: 1.6rem; }
  .ecoute { display: flex; flex-wrap: wrap; gap: 10px; } .ecoute .bouton { display: flex; align-items: center; gap: 8px; }
  form { display: grid; gap: 10px; } form .ja { font-size: 1.35rem; }
  .retour { outline: none; display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; }
  .pas { font-size: 1.5rem; line-height: 1.7; overflow-wrap: anywhere; }
  .ecart { background: var(--faux-fond); border-radius: 6px; padding: 0 3px; margin: 0 1px; }
  s { color: var(--encre-2); font-size: 0.8em; } b { color: var(--faux); text-decoration: underline; text-underline-offset: 0.25em; }
  .familles button { width: 100%; min-height: 56px; display: grid; grid-template-columns: minmax(0, 1fr) auto auto; align-items: center; gap: 10px; text-align: left; border-bottom: 2px dotted var(--trait); } .familles strong { font-size: 1.15rem; } .familles small { font-size: 1rem; color: var(--encre-2); } .familles .oui { color: var(--juste); }
  .retour li { padding-left: 14px; border-left: 4px solid var(--trait); } .retour li + li { margin-top: 8px; }
  .phrase { padding: 4px 0 4px 14px; border-left: 4px solid var(--trait); } .jp { font-size: 1.3rem; line-height: 1.9; }
</style>
