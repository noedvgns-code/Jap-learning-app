<script lang="ts">
  import * as wanakana from "wanakana";
  import type { Exercise } from "../../../schema/content.ts";
  import { lexique, phrases } from "./contenu.ts";
  import Ecouter from "./Ecouter.svelte";
  import { etat, ui } from "./etat.svelte.ts";
  import Icone from "./Icone.svelte";
  import Phrase from "./Phrase.svelte";
  import { juge, jugeOrdre, type Jugement } from "./reponses.ts";
  import { joue, son } from "./son.svelte.ts";
  import Texte from "./Texte.svelte";

  let { ex, fini, suite = "Suite" }: { ex: Exercise; fini: (juste: boolean) => void; suite?: string } = $props();
  // Un exercice garde son état tant qu'il est affiché : le parent le recrée avec {#key}.
  // svelte-ignore state_referenced_locally
  const options = ex.type === "choice" ? [...ex.options].sort(() => Math.random() - 0.5) : [];
  // svelte-ignore state_referenced_locally
  const phrase = ex.sentence ? phrases.get(ex.sentence)! : null;
  let essais = $state<number[]>([]);
  let pose = $state<number[]>([]);
  let champ = $state<HTMLInputElement>();
  let verdict = $state<Jugement | null>(null);
  let abandon = $state(false);
  let premier = $state<boolean | null>(null);
  let retour = $state<HTMLElement>();
  const reussi = $derived(verdict?.etat === "juste");
  const termine = $derived(reussi || abandon);

  // svelte-ignore state_referenced_locally
  if (ex.listen && phrase) joue(`phrase:${phrase.id}`);
  $effect(() => { if (champ) { wanakana.bind(champ); return () => { if (champ) wanakana.unbind(champ); }; } });
  $effect(() => { if (verdict || abandon) retour?.scrollIntoView({ block: "nearest" }); });

  let signale = $state(false);
  async function signaler() {
    await etat.note({ k: "signale", phrase: ex.id, texte: champ!.value, remarque: `Réponse à : ${ex.instruction}` });
    signale = true;
  }
  function rend(v: Jugement) {
    signale = false;
    verdict = v;
    if (premier === null) { premier = v.etat === "juste"; etat.note({ k: "exercice", exercice: ex.id, juste: premier }); }
    if (v.etat === "juste" && phrase) joue(`phrase:${phrase.id}`);
  }
  const attendu = $derived(ex.type === "input" ? ex.accepted[0]! : ex.type === "order" ? ex.accepted[0]!.join("") : ex.options.find((o) => o.correct)!.text);
</script>

<div class="exercice">
  <p class="consigne"><Texte t={ex.instruction} /></p>
  {#if ex.listen && phrase}
    <div class="ecoute"><button class="bouton second" aria-pressed={son.en === `phrase:${phrase.id}`} onclick={() => joue(`phrase:${phrase.id}`)}><Icone nom="son" /> Écouter</button><button class="bouton second" onclick={() => joue(`phrase:${phrase.id}`, true)}><Icone nom="lent" taille={26} /> Lentement</button></div>
    {#if son.muet}<p class="non">Le son n'a pas pu être chargé. Vérifie ta connexion.</p>{/if}
  {/if}

  {#if ex.type === "choice"}
    <ul class="options">
      {#each options as o, i}
        <li><button class={["option", essais.includes(i) && (o.correct ? "juste" : "faux")]} disabled={termine || essais.includes(i)} onclick={() => { essais = [...essais, i]; rend(o.correct ? { etat: "juste" } : { etat: "faux", pourquoi: o.why! }); }}><Texte t={o.text} /></button></li>
      {/each}
    </ul>
  {:else if ex.type === "order"}
    <div class={["ligne", { vide: !pose.length }]} aria-label="Ta phrase">
      {#each pose as i}<button class="morceau" disabled={termine} onclick={() => { pose = pose.filter((x) => x !== i); verdict = null; }}><Texte t={ex.pieces[i]!} /></button>{/each}
    </div>
    <div class="reserve">
      {#each ex.pieces as m, i}<button class={["morceau", { pris: pose.includes(i) }]} disabled={pose.includes(i) || termine} onclick={() => { pose = [...pose, i]; verdict = null; }}><Texte t={m} /></button>{/each}
    </div>
    {#if !termine}<button class="bouton" disabled={pose.length < ex.pieces.length} onclick={() => rend(jugeOrdre(pose.map((i) => ex.pieces[i]!), ex))}>Vérifier</button>{/if}
  {:else}
    <form onsubmit={(e) => { e.preventDefault(); if (champ!.value.trim() && !termine) rend(juge(champ!.value, ex, lexique)); }}>
      <input bind:this={champ} class="ja" lang="ja" aria-label="Ta réponse en japonais" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" readonly={termine} oninput={() => { if (!termine) verdict = null; }} />
      <p class="discret aide">Écris en lettres latines, elles deviennent des kana. Ou utilise un clavier japonais.</p>
      {#if !termine}<button class="bouton">Vérifier</button>{/if}
    </form>
  {/if}

  <div class="retour" bind:this={retour} aria-live="polite">
    {#if verdict?.etat === "faux" && !abandon}<p><strong class="non">Non.</strong> <Texte t={verdict.pourquoi} /></p>{/if}
    {#if verdict?.etat === "inconnu" && !abandon}
      <p>{#if ex.type === "order"}Ce n'est pas l'ordre attendu, et je n'ai pas d'explication toute prête pour celui-ci. Essaie encore, ou regarde la réponse.{:else}Je ne sais pas juger cette réponse. Elle est peut-être juste, mais elle n'est pas dans ma liste.{/if}</p>
      {#if ex.type === "input"}{#if signale}<p class="oui" role="status">Gardée dans les réglages, pour la montrer à un natif.</p>{:else}<button class="lien" onclick={signaler}>Signaler ma réponse</button>{/if}{/if}
    {/if}
    {#if verdict && !termine && ex.type !== "choice"}<button class="lien" onclick={() => (abandon = true)}>Voir la réponse</button>{/if}
    {#if termine}
      {#if reussi}<p><strong class="oui">Oui.</strong> <Texte t={ex.because} /></p>
      {:else}<p class="attendu"><Texte t={attendu} /></p><p><Texte t={ex.because} /></p>{/if}
      {#if phrase}<div class="phrase"><div><p class="jp"><Phrase {phrase} /></p><p class="discret">{phrase.fr}</p></div><Ecouter id={`phrase:${phrase.id}`} /><button class="rond" onclick={() => (ui.phrase = phrase.id)} aria-label="À propos de cette phrase"><Icone nom="drapeau" taille={22} /></button></div>{/if}
      <button class="bouton" onclick={() => fini(premier === true)}>{suite}</button>
    {/if}
  </div>
</div>

<style>
  .exercice { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; }
  .consigne { font-weight: 500; font-size: 1.25rem; line-height: 1.5; }
  .options { display: grid; gap: 9px; }
  .option { width: 100%; min-height: 54px; padding: 8px 18px; font-size: 1.2rem; line-height: 1.7; background: var(--papier-2); border-radius: 14px 18px 15px 20px / 17px 14px 19px 15px; }
  .option :global(.ja) { font-size: 1.12em; }
  .option:disabled { cursor: default; }
  .option.juste { background: var(--juste-fond); color: var(--juste); }
  .option.faux { background: var(--faux-fond); color: var(--faux); }
  .option :global(rt) { color: inherit; }
  .ecoute { display: flex; flex-wrap: wrap; gap: 10px; }
  .ecoute .bouton { display: flex; align-items: center; gap: 8px; }
  .ligne { min-height: 66px; padding: 6px 4px; display: flex; flex-wrap: wrap; gap: 8px; align-items: flex-end; border-bottom: 2px solid var(--trait); }
  .reserve { display: flex; flex-wrap: wrap; gap: 8px; }
  .morceau { min-height: 50px; padding: 4px 16px; font-size: 1.3rem; line-height: 1.7; background: var(--papier-2); border-radius: 13px 16px 12px 18px; }
  .pris { opacity: 0.3; }
  form { display: grid; gap: 10px; } form .ja { font-size: 1.35rem; }
  .aide { font-size: 1rem; line-height: 1.35; }
  .bouton:disabled { opacity: 0.45; }
  .retour { display: grid; gap: 10px; scroll-margin-bottom: 20px; }
  .attendu { font-size: 1.4rem; line-height: 1.8; }
  .phrase { display: grid; grid-template-columns: 1fr auto auto; align-items: center; padding: 4px 0 4px 14px; border-left: 4px solid var(--trait); }
  .jp { font-size: 1.3rem; line-height: 1.9; }
</style>
