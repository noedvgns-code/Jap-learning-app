<script lang="ts">
  import { tick } from "svelte";
  import type { Lesson } from "../../../schema/content.ts";
  import { paquets, personnages, phrases } from "../lib/contenu.ts";
  import Ecouter from "../lib/Ecouter.svelte";
  import Exercice from "../lib/Exercice.svelte";
  import Phrase from "../lib/Phrase.svelte";
  import Plateau from "../lib/Plateau.svelte";
  import { joue } from "../lib/son.svelte.ts";

  let { lecon, apres }: { lecon: Lesson; apres: () => void } = $props();
  let n = $state(-1);
  let traduit = $state(false);
  const tours = $derived(lecon.roleplay), t = $derived(tours[n]);
  /** Ce qu'on vient d'entendre reste affiché pendant qu'on cherche sa réponse. */
  const entendu = $derived(t && "exercise" in t ? tours.slice(0, n).findLast((x) => x.speaker !== t.speaker) ?? null : t ?? null);
  const p = $derived(entendu ? phrases.get(entendu.sentence)! : null);
  const ex = $derived(t && "exercise" in t ? lecon.exercises.find((e) => e.id === t.exercise)! : null);
  const role = $derived(tours.find((x) => "exercise" in x)!.speaker);
  const presents = $derived([...new Set(n < 0 ? [role] : [entendu?.speaker ?? role, role])]);
  let panneau = $state<HTMLElement>();
  function va(k: number) {
    n = k; traduit = false;
    // Le bouton touché disparaît : sans cela, le clavier repartirait du haut de la page.
    tick().then(() => { if (document.activeElement === document.body) panneau?.focus({ preventScroll: true }); });
    const s = tours[k];
    if (s && !("exercise" in s)) joue(`phrase:${s.sentence}`);
  }
</script>

<Plateau cote lieu={lecon.place} {presents} parle={entendu?.speaker ?? null} cle={entendu?.sentence} bulle={p ? bulle : undefined}>
  {#snippet bas()}
    <div class="panneau" tabindex="-1" bind:this={panneau}>
      {#if n < 0}<p>Tu joues {personnages[role]!.name}. On te parle, tu choisis ta réponse.</p><button class="bouton" onclick={() => va(0)}>Commencer</button>
      {:else if ex}{#key ex.id}<Exercice {ex} lexique={paquets.get(lecon.id)!.lexique} fini={() => va(n + 1)} />{/key}
      {:else if t}<button class="bouton" onclick={() => va(n + 1)}>Suite</button>
      {:else}<h2>Scène jouée jusqu'au bout</h2><p>Tu as tenu ton rôle du début à la fin. Rejoue-la à voix haute pour prendre de l'aisance.</p><button class="bouton" onclick={apres}>Le bilan</button><button class="lien" onclick={() => va(0)}>Rejouer</button>{/if}
    </div>
  {/snippet}
</Plateau>

{#snippet bulle()}
  {#if p && entendu}
    <div class="tete"><span class="qui">{personnages[entendu.speaker]!.name}</span><Ecouter id={`phrase:${p.id}`} lent /></div>
    <p class="jp"><Phrase phrase={p} /></p>
    {#if traduit}<p class="fr">{p.fr}</p>{:else}<button class="lien" onclick={() => (traduit = true)}>Voir en français</button>{/if}
  {/if}
{/snippet}

<style>
  .panneau { min-height: 0; max-height: 50dvh; overflow-y: auto; display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; padding: 10px 20px calc(14px + env(safe-area-inset-bottom)); width: 100%; max-width: 680px; margin: auto; }
  @media (max-height: 520px) and (orientation: landscape) { .panneau { max-height: 100%; } }
  h2 { font-size: 1.5rem; }
  .tete { display: flex; align-items: center; } .qui { flex: 1; font-weight: 700; color: var(--accent); }
  .jp { font-size: 1.4rem; line-height: 1.95; } .fr { min-height: 44px; padding-top: 8px; }
  .panneau :global(.option) { font-size: 1.05rem; min-height: 48px; padding-block: 4px; }
</style>
