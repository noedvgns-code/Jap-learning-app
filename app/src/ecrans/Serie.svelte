<script lang="ts">
  /** Une série de mots : on les découvre un par un, puis on s'entraîne jusqu'à les savoir. */
  import { untrack } from "svelte";
  import Barre from "../lib/Barre.svelte";
  import { exemplesDe, fiches, themes } from "../lib/contenu.ts";
  import Ecouter from "../lib/Ecouter.svelte";
  import { etat, ui } from "../lib/etat.svelte.ts";
  import MotJa from "../lib/MotJa.svelte";
  import Phrase from "../lib/Phrase.svelte";
  import QuestionMot from "../lib/QuestionMot.svelte";
  import { duree } from "../lib/revisions.ts";
  import { va } from "../lib/route.svelte.ts";
  import { joue, prepare } from "../lib/son.svelte.ts";
  import Texte from "../lib/Texte.svelte";
  import { PALIERS, SERIE, suivant } from "../lib/vocabulaire.ts";

  /** Sans thème : on reprend les mots en cours. */
  let { theme }: { theme?: string | undefined } = $props();
  // svelte-ignore state_referenced_locally
  const t = themes.find((x) => x.id === theme);
  const neufs = () => (t ? t.mots.filter((m) => !etat.appris.has(`mot:${m}`) && !etat.enCours.has(m)) : []);
  const prends = () => (t ? neufs() : [...etat.enCours.keys()]).slice(0, SERIE);
  let serie = $state.raw(prends());
  // svelte-ignore state_referenced_locally
  let aVoir = $state(t ? 0 : serie.length);
  let derniers = $state.raw<string[]>([]);
  let n = $state(0);
  let enCours = false;
  let defile = $state<HTMLElement>();
  const vu = $derived(serie[aVoir]);
  const restants = $derived(serie.flatMap((m) => (etat.enCours.has(m) ? [[m, etat.enCours.get(m)!] as const] : [])));
  const mot = $derived(vu ? undefined : suivant(restants, derniers));
  const palier = $derived(mot ? PALIERS[Math.min(etat.enCours.get(mot)!, 3)]! : undefined);
  const acquis = $derived(serie.filter((m) => etat.appris.has(`mot:${m}`)));
  const exemple = $derived(vu ? exemplesDe(vu)[0] : undefined);
  const echeance = $derived(Math.min(...acquis.flatMap((m) => etat.cartes.get(`mot:${m}:lire`)?.due.getTime() ?? [])));
  const page = $derived(t ? { vers: `mots/apprendre/${t.id}`, nom: "Retour au thème" } : { vers: "mots", nom: "Retour aux mots" });

  $effect(() => { prepare(serie.map((m) => `mot:${m}`)); });
  $effect(() => { const m = vu; if (m) untrack(() => joue(`mot:${m}`)); });
  /** Un double toucher ne compte pas deux fois. */
  async function une(f: () => Promise<void>) { if (enCours) return; enCours = true; await f(); defile?.scrollTo(0, 0); enCours = false; }
  const passe = (connu: boolean) => une(async () => { await etat.note({ k: connu ? "acquis" : "decouvre", mot: vu! }); aVoir++; });
  const fini = (juste: boolean) => une(async () => {
    const m = mot!, p = palier!;
    await etat.note(juste && p === "memoire" ? { k: "acquis", mot: m } : { k: "essai", mot: m, palier: p, juste });
    derniers = [...derniers, m].slice(-2);
    n++;
  });
  function encore() { serie = prends(); aVoir = t ? 0 : serie.length; derniers = []; }
  const encoreLa = $derived(t ? neufs().length : etat.enCours.size);
</script>

<Barre titre={t ? t.titre : "Mots en cours"} retour={page} />
<main bind:this={defile}>
  {#if vu}
    {const f = $derived(fiches[vu]!)}
    <div class="haut"><p class="discret">Mot {aVoir + 1} sur {serie.length}</p>
      {#key vu}
        <div class="tete"><p class="gros"><MotJa {f} /></p><Ecouter id={`mot:${vu}`} quoi="le mot" lent /></div>
        <p class="sens">{f.fr.join("\u00a0; ")}</p>
        {#if f.note}<p><Texte t={f.note} /></p>{/if}
        {#if exemple}
          <div class="exemple"><div><p class="jp"><Phrase phrase={exemple} /></p><p>{exemple.fr}</p></div><Ecouter id={`phrase:${exemple.id}`} /></div>
          {#if exemple.origin.type === "tatoeba"}<button class="lien source" onclick={() => (ui.phrase = exemple.id)}>Phrase de {exemple.origin.author}, Tatoeba</button>{/if}
        {/if}
      {/key}
    </div>
    <div class="pied"><button class="bouton" onclick={() => passe(false)}>{aVoir + 1 < serie.length ? "Mot suivant" : "S'entraîner"}</button><button class="lien" onclick={() => passe(true)}>Je le connais déjà</button></div>
  {:else if mot && palier}
    <div class="haut">
      <p class="discret">{acquis.length} {acquis.length > 1 ? "mots sus" : "mot su"} sur {serie.length}</p>
      <p class="paliers" role="img" aria-label={`Étape ${PALIERS.indexOf(palier) + 1} sur 4 pour ce mot`}>{#each PALIERS as p, i}<i class={{ fait: i < PALIERS.indexOf(palier), ici: p === palier }}></i>{/each}</p>
      {#key n}<QuestionMot {mot} {palier} {fini} />{/key}
    </div>
  {:else}
    <div class="fin">
      {#if acquis.length}
        <h2>{acquis.length} {acquis.length > 1 ? "mots rejoignent" : "mot rejoint"} tes révisions</h2>
        <p>{acquis.length > 1 ? "Ils reviendront" : "Il reviendra"} dans tes révisions juste avant que {acquis.length > 1 ? "tu les oublies" : "tu l'oublies"}. Premier retour dans {duree(Math.max(0, echeance - Date.now()))}.</p>
        <ul>{#each acquis as m}<li><button onclick={() => (ui.mot = m)}><MotJa f={fiches[m]!} /><span>{fiches[m]!.fr.join("\u00a0; ")}</span></button></li>{/each}</ul>
      {:else}<h2>Rien à travailler ici</h2><p>{t ? "Tu as déjà rencontré tous les mots de ce thème." : "Choisis un thème pour découvrir de nouveaux mots."}</p>{/if}
      {#if encoreLa}<button class="bouton" onclick={encore}>{t ? "Encore des mots" : "Continuer"}</button>{/if}
      <button class={["bouton", { second: encoreLa }]} onclick={() => va("mots")}>Retour aux mots</button>
    </div>
  {/if}
</main>

<style>
  main { overflow-y: auto; display: flex; flex-direction: column; padding: 14px 22px calc(18px + env(safe-area-inset-bottom)); }
  main > div { width: 100%; max-width: 560px; margin-inline: auto; }
  .haut { flex: 1; display: grid; gap: 12px; align-content: start; }
  .tete { display: flex; align-items: center; margin-top: 10px; } .tete p { flex: 1; min-width: 0; }
  .gros { font-size: 3rem; line-height: 1.6; }
  .sens { font-size: 1.5rem; font-weight: 700; line-height: 1.3; }
  .exemple { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; margin-top: 16px; padding-top: 14px; border-top: 2px dotted var(--trait); }
  .jp { font-size: 1.4rem; line-height: 1.95; }
  .source { font-size: 1rem; justify-self: start; }
  .pied { display: grid; padding-top: 16px; } .pied .lien { text-align: center; }
  .paliers { display: flex; gap: 6px; margin-bottom: 4px; }
  .paliers i { width: 34px; height: 6px; border-radius: 4px 6px 5px 7px; background: var(--trait); }
  .paliers .fait { background: var(--juste); } .paliers .ici { background: var(--encre-2); }
  .fin { display: grid; gap: 14px; margin-block: auto; } h2 { font-size: 1.7rem; line-height: 1.2; }
  li button { width: 100%; min-height: 48px; display: flex; flex-wrap: wrap; align-items: baseline; column-gap: 12px; padding: 8px 0; border-bottom: 2px dotted var(--trait); }
  li :global(.ja) { font-size: 1.4rem; line-height: 1.7; }
</style>
