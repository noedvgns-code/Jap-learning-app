<script lang="ts">
  /** Une scène à embranchements : toutes les répliques sont du bon japonais, mais elles ne mènent pas au même endroit. */
  import { tick } from "svelte";
  import Barre from "../lib/Barre.svelte";
  import { paquetsRencontres, personnages, phrases, rencontres } from "../lib/contenu.ts";
  import Ecouter from "../lib/Ecouter.svelte";
  import { etat } from "../lib/etat.svelte.ts";
  import { gardeTest } from "../lib/horsligne.svelte.ts";
  import Phrase from "../lib/Phrase.svelte";
  import Plateau from "../lib/Plateau.svelte";
  import { va } from "../lib/route.svelte.ts";
  import { arrete, joue, prepare } from "../lib/son.svelte.ts";
  import Texte from "../lib/Texte.svelte";

  let { id }: { id: string } = $props();
  // svelte-ignore state_referenced_locally
  const { rencontre: j } = paquetsRencontres.get(id)!, fins = rencontres.find((r) => r.id === id)!.fins;
  type Etape = (typeof j.steps)[number];
  type Dite = { speaker: string; sentence: string; note?: string };
  const etapes = new Map(j.steps.map((e) => [e.id, e]));

  /** Tout ce qui s'est dit, dans l'ordre ; la dernière réplique est dans la bulle. */
  let dit = $state.raw<Dite[]>([]);
  let etape = $state.raw<Etape | null>(null);
  /** Répliques de l'étape déjà entendues. */
  let k = $state(0);
  /** La dernière réplique a été lue : on peut montrer la fin. */
  let clos = $state(false);
  let traduit = $state(false);
  let panneau = $state<HTMLElement>();
  const ici = $derived(dit.at(-1)), p = $derived(ici && phrases.get(ici.sentence)!);
  /** Une réponse vient d'être dite : on lit ce qu'elle change avant d'entendre la suite. */
  const note = $derived(ici?.note);
  const reste = $derived(etape !== null && k < etape.says.length);
  const choix = $derived(etape && !reste && !note ? (etape.choices ?? null) : null);
  const fin = $derived(clos ? (etape?.end ?? null) : null);
  const presents = $derived([...new Set([...(ici && ici.speaker !== j.role ? [ici.speaker] : dit.findLast((x) => x.speaker !== j.role) ? [dit.findLast((x) => x.speaker !== j.role)!.speaker] : []), j.role])]);
  const vues = $derived(fins.filter((f) => etat.etapes.has(`${id}/fin-${f}`)).length);

  $effect(() => { gardeTest(id).catch(() => {}); return arrete; });
  function repart() { tick().then(() => { if (document.activeElement === document.body) panneau?.focus({ preventScroll: true }); panneau?.scrollTo(0, 0); }); }
  function parle(d: Dite) { dit = [...dit, d]; traduit = false; joue(`phrase:${d.sentence}`); repart(); }
  function entre(e: Etape) {
    etape = e; k = 0; clos = false;
    prepare([...e.says, ...(e.choices ?? [])].map((x) => `phrase:${x.sentence}`));
    if (e.says.length || !e.choices) suite(); else repart();
  }
  function suite() {
    const e = etape!;
    if (k < e.says.length) { const d = e.says[k]!; k++; parle(d); }
    else if (e.to) entre(etapes.get(e.to)!);
    else if (e.end) { clos = true; etat.note({ k: "etape", lecon: id, etape: `fin-${e.id}` }); repart(); }
  }
  function choisit(c: NonNullable<Etape["choices"]>[number]) { vers = c.to; parle({ speaker: j.role, sentence: c.sentence, note: c.note }); }
  let vers = "";
  function continue_() { dit = dit.map((x) => ({ speaker: x.speaker, sentence: x.sentence })); entre(etapes.get(vers)!); }
  function commence() { dit = []; entre(j.steps[0]!); }
</script>

<Barre titre={j.title} />
<Plateau cote lieu={j.place} {presents} parle={ici?.speaker ?? null} cle={dit.length} bulle={p && !fin ? bulle : undefined}>
  {#snippet bas()}
    <div class="panneau" tabindex="-1" bind:this={panneau}>
      {#if !etape}
        <p><Texte t={j.pitch} /></p>
        <p class="discret">Tes réponses changent la suite. Aucune n'est fausse.</p>
        <button class="bouton" onclick={commence}>Commencer</button>
      {:else if note}
        <p class="note"><Texte t={note} /></p>
        <button class="bouton" onclick={continue_}>Suite</button>
      {:else if choix}
        {#each choix as c (c.sentence)}{const s = $derived(phrases.get(c.sentence)!)}
          <button class="option" onclick={() => choisit(c)}><Phrase phrase={s} fixe />{#if traduit}<small>{s.fr}</small>{/if}</button>
        {/each}
      {:else if fin}
        <h2>{fin.title}</h2>
        <p><Texte t={fin.text} /></p>
        <p class="discret">{vues === fins.length ? `Tu as vu les ${fins.length} fins.` : `${vues} ${vues > 1 ? "fins vues" : "fin vue"} sur ${fins.length}.`}</p>
        <button class="bouton" onclick={commence}>{vues === fins.length ? "Rejouer" : "Répondre autrement"}</button>
        <details><summary>Relire l'échange</summary>
          {#each dit as d}{const s = $derived(phrases.get(d.sentence)!)}<div class="redit"><small>{personnages[d.speaker]!.name}</small><Ecouter id={`phrase:${s.id}`} /><p><Phrase phrase={s} /></p><p class="discret">{s.fr}</p></div>{/each}
        </details>
        <button class="lien" onclick={() => va("")}>Accueil</button>
      {:else}<button class="bouton" onclick={suite}>Suite</button>{/if}
    </div>
  {/snippet}
</Plateau>

{#snippet bulle()}
  {#if p && ici}
    <div class="tete"><span class="qui">{personnages[ici.speaker]!.name}</span><Ecouter id={`phrase:${p.id}`} lent /></div>
    <p class="jp"><Phrase phrase={p} /></p>
    {#if traduit}<p class="fr">{p.fr}</p>{:else}<button class="lien" onclick={() => (traduit = true)}>Voir en français</button>{/if}
  {/if}
{/snippet}

<style>
  .panneau { min-height: 0; max-height: 56dvh; overflow-y: auto; display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; padding: 10px 20px calc(14px + env(safe-area-inset-bottom)); width: 100%; max-width: 680px; margin: auto; }
  @media (max-height: 520px) and (orientation: landscape) { .panneau { max-height: 100%; } }
  /* Petit téléphone : la bulle passe avant, les choix défilent. */
  @media (max-height: 640px) and (orientation: portrait) { .panneau { max-height: 40dvh; } .jp { font-size: 1.2rem !important; line-height: 1.85 !important; } }
  h2 { font-size: 1.5rem; }
  .tete { display: flex; align-items: center; } .qui { flex: 1; font-weight: 700; color: var(--accent); }
  .jp { font-size: 1.4rem; line-height: 1.95; } .fr { min-height: 44px; padding-top: 8px; }
  .option { text-align: left; font-size: 1.2rem; line-height: 1.9; min-height: 52px; } .option small { display: block; font-size: 1rem; line-height: 1.4; color: var(--encre-2); }
  summary { line-height: 44px; font-weight: 700; cursor: pointer; }
  .redit { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; padding-block: 8px; border-top: 2px dotted var(--trait); } .redit p { grid-column: 1 / -1; } .redit p:not(.discret) { font-size: 1.25rem; line-height: 1.95; }
</style>
