<script lang="ts">
  /** Jeu de rôle à embranchements : toutes les réponses se disent, chacune mène la conversation ailleurs. */
  import { tick } from "svelte";
  import type { PaquetSuite } from "../../../schema/paquet.ts";
  import Barre from "../lib/Barre.svelte";
  import { paquetsSuites, personnages, phrases } from "../lib/contenu.ts";
  import Ecouter from "../lib/Ecouter.svelte";
  import { etat, ui } from "../lib/etat.svelte.ts";
  import { gardeTest } from "../lib/horsligne.svelte.ts";
  import Icone from "../lib/Icone.svelte";
  import Phrase from "../lib/Phrase.svelte";
  import Plateau from "../lib/Plateau.svelte";
  import { va } from "../lib/route.svelte.ts";
  import { arrete, joue, prepare } from "../lib/son.svelte.ts";
  import Texte from "../lib/Texte.svelte";

  let { id }: { id: string } = $props();
  // svelte-ignore state_referenced_locally
  const { jeu } = paquetsSuites.get(id) as Extract<PaquetSuite, { jeu: unknown }>;
  const fins = jeu.steps.filter((e) => e.end);
  const vues = $derived(fins.filter((e) => etat.etapes.has(`${id}/${e.id}`)).length);

  let etape = $state<string | null>(null);
  /** Réplique affichée dans l'étape ; au-delà de la dernière, l'élève répond ou la scène finit. */
  let l = $state(0);
  /** Réponse qu'on vient de choisir : elle se dit, et son effet s'explique, avant que l'autre reprenne. */
  let dit = $state<{ sentence: string; next: string; note: string } | null>(null);
  let traduit = $state(false);
  let sens = $state(false);
  let panneau = $state<HTMLElement>();
  const e = $derived(jeu.steps.find((x) => x.id === etape));
  const ligne = $derived(dit ? { speaker: jeu.role, sentence: dit.sentence } : e ? e.lines[Math.min(l, e.lines.length - 1)]! : null);
  const p = $derived(ligne ? phrases.get(ligne.sentence)! : null);
  const auBout = $derived(!!e && l >= e.lines.length - 1);
  const autre = $derived((e ?? jeu.steps[0]!).lines.findLast((x) => x.speaker !== jeu.role)?.speaker);
  const presents = $derived([...new Set([...(ligne && ligne.speaker !== jeu.role ? [ligne.speaker] : autre ? [autre] : []), jeu.role])]);

  $effect(() => { gardeTest(id).catch(() => {}); prepare(jeu.sentences.map((s) => `phrase:${s.id}`)); return arrete; });
  function montre(phrase: string) {
    traduit = sens = false;
    joue(`phrase:${phrase}`);
    // Le bouton touché disparaît : sans cela, le clavier repartirait du haut de la page.
    tick().then(() => { if (document.activeElement === document.body) panneau?.focus({ preventScroll: true }); });
  }
  async function entre(k: string) {
    dit = null; etape = k; l = 0;
    const x = jeu.steps.find((y) => y.id === k)!;
    montre(x.lines[0]!.sentence);
    if (x.end && !etat.etapes.has(`${id}/${k}`)) await etat.note({ k: "etape", lecon: id, etape: k });
    if (x.end && !etat.etapes.has(`${id}/fin`)) await etat.note({ k: "etape", lecon: id, etape: "fin" });
  }
  function repond(c: NonNullable<typeof dit>) { dit = c; montre(c.sentence); }
</script>

<Barre titre={jeu.title} />
<main>
  <Plateau cote lieu={jeu.place} {presents} parle={ligne?.speaker ?? null} cle={ligne?.sentence} bulle={p ? bulle : undefined}>
    {#snippet bas()}
      <div class="panneau" tabindex="-1" bind:this={panneau}>
        {#if !e}
          <h2>{jeu.title}</h2>
          <p><Texte t={jeu.intro} /></p>
          <p class="discret">Tu joues {personnages[jeu.role]!.name}. Aucune réponse n'est fausse, et certaines changent la suite. {fins.length} fins possibles{#if vues}, {vues} déjà {vues > 1 ? "vues" : "vue"}{/if}.</p>
          <button class="bouton" onclick={() => entre(jeu.steps[0]!.id)}>Commencer</button>
        {:else if dit}
          <p class="note"><Texte t={dit.note} /></p>
          <button class="bouton" onclick={() => entre(dit!.next)}>Suite</button>
        {:else if !auBout}
          <button class="bouton" onclick={() => { l++; montre(e.lines[l]!.sentence); }}>Suite</button>
        {:else if e.choices}
          <p class="discret">Que réponds-tu&#8239;?</p>
          <ul class="options">{#each e.choices as c (c.sentence)}<li><button class="option" onclick={() => repond(c)}><Phrase phrase={phrases.get(c.sentence)!} nue />{#if sens}<small>{phrases.get(c.sentence)!.fr}</small>{/if}</button></li>{/each}</ul>
          {#if !sens}<button class="lien" onclick={() => (sens = true)}>Voir les réponses en français</button>{/if}
        {:else}
          <h2>{jeu.able}</h2>
          <p><Texte t={e.end!} /></p>
          <p class="discret">{vues < fins.length ? `Tu as vu ${vues} ${vues > 1 ? "fins" : "fin"} sur ${fins.length}. D'autres réponses mènent à une autre fin.` : "Tu as vu toutes les fins."}</p>
          <button class="bouton" onclick={() => entre(jeu.steps[0]!.id)}>Rejouer autrement</button>
          <button class="bouton second" onclick={() => va("")}>Accueil</button>
        {/if}
      </div>
    {/snippet}
  </Plateau>
</main>

{#snippet bulle()}
  {#if p && ligne}
    <div class="tete"><span class="qui">{personnages[ligne.speaker]!.name}</span><Ecouter id={`phrase:${p.id}`} lent /><button class="rond" onclick={() => (ui.phrase = p.id)} aria-label="À propos de cette phrase"><Icone nom="drapeau" taille={22} /></button></div>
    <p class="jp"><Phrase phrase={p} /></p>
    {#if traduit}<p class="fr">{p.fr}</p>{:else}<button class="lien" onclick={() => (traduit = true)}>Voir en français</button>{/if}
  {/if}
{/snippet}

<style>
  .panneau { min-height: 0; max-height: 50dvh; overflow-y: auto; display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; padding: 10px 20px calc(14px + env(safe-area-inset-bottom)); width: 100%; max-width: 680px; margin: auto; outline: none; }
  @media (max-height: 520px) and (orientation: landscape) { .panneau { max-height: 100%; } }
  h2 { font-size: 1.5rem; line-height: 1.2; }
  .tete { display: flex; align-items: center; } .qui { flex: 1; font-weight: 700; color: var(--accent); }
  .jp { font-size: 1.4rem; line-height: 1.95; } .fr { min-height: 44px; padding-top: 8px; }
  .option { font-size: 1.05rem; min-height: 48px; padding-block: 6px; } .option small { display: block; font-size: 1rem; line-height: 1.35; color: var(--encre-2); }
  .note { padding-left: 14px; border-left: 4px solid var(--trait); }
</style>
