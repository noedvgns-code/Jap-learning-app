<script lang="ts">
  /** Une petite histoire : presque tout est connu. On lit, on écoute, on répond, puis les mots nouveaux rejoignent les révisions. */
  import Barre from "../lib/Barre.svelte";
  import { ecrit, fiches, histoires, paquetsHistoires, personnages, phrases } from "../lib/contenu.ts";
  import Ecouter from "../lib/Ecouter.svelte";
  import { etat, ui } from "../lib/etat.svelte.ts";
  import Exercice from "../lib/Exercice.svelte";
  import Feuille from "../lib/Feuille.svelte";
  import { gardeTest } from "../lib/horsligne.svelte.ts";
  import Icone from "../lib/Icone.svelte";
  import Phrase from "../lib/Phrase.svelte";
  import { va } from "../lib/route.svelte.ts";
  import { arrete, enchaine, prepare, son } from "../lib/son.svelte.ts";

  let { id }: { id: string } = $props();
  // svelte-ignore state_referenced_locally
  const { histoire: h, lexique } = paquetsHistoires.get(id)!, suivante = histoires[histoires.findIndex((x) => x.id === id) + 1];
  type Ligne = (typeof h.lines)[number];
  const paragraphes = h.lines.reduce<Ligne[][]>((l, x) => { if (x.para || !l.length) l.push([x]); else l.at(-1)!.push(x); return l; }, []);
  const son1 = (l: Ligne) => `phrase:${l.sentence}`;
  const tout = h.lines.map(son1);
  const lit = $derived(son.en !== null && tout.includes(son.en));

  /** -1 : lecture. Ensuite les questions, puis la fin. */
  let n = $state(-1);
  let justes = $state(0);
  let traduits = $state<boolean[]>([]);
  let defile = $state<HTMLElement>();
  const q = $derived(h.questions[n]);
  const neufs = $derived(h.words.filter((w) => !etat.appris.has(`mot:${w}`)));

  $effect(() => { gardeTest(id).catch(() => {}); prepare(tout); return arrete; });
  function passe(k: number) { arrete(); n = k; defile?.scrollTo(0, 0); }
  async function fini(juste: boolean) {
    if (juste) justes++;
    if (n === h.questions.length - 1) await etat.note({ k: "etape", lecon: id, etape: "lue" });
    passe(n + 1);
  }
  async function garde() { for (const mot of neufs) await etat.note({ k: "ajoute", lecon: id, mot }); }
</script>

<Barre titre={h.title} />
<main>
  <Feuille lieu={h.place} haut={q ? 18 : 34} bind:defile>
    {#if q}
      <p class="discret compte">Question {n + 1} sur {h.questions.length}</p>
      {#key n}<Exercice ex={q} {lexique} {fini} />{/key}
    {:else if n < 0}
      <div class="pile">
        <p>{h.pitch}</p>
        {#if h.words.length}
          <h2>{h.words.length > 1 ? "Les mots nouveaux" : "Le mot nouveau"}</h2>
          <ul>{#each h.words as w}{const f = $derived(fiches[w]!)}<li><button onclick={() => (ui.mot = w)}><span class="ja" lang="ja">{ecrit(f)}</span>{#if ecrit(f) !== f.kana[0]}<small class="ja" lang="ja">{f.kana[0]}</small>{/if}<span>{f.fr[0]}</span></button><Ecouter id={`mot:${w}`} quoi="le mot" /></li>{/each}</ul>
        {/if}
        <button class="lien ecoute" onclick={() => (lit ? arrete() : enchaine(tout))}><Icone nom="son" /> {lit ? "Arrêter la lecture" : "Écouter toute l'histoire"}</button>
        {#each paragraphes as p, i}
          <section class="para" data-para={i}>
            {#each p as l}{const s = $derived(phrases.get(l.sentence)!)}
              {#if l.speaker === "recit"}<span class={["ligne", { dite: son.en === son1(l) }]}><Phrase phrase={s} /></span>
              {:else}<p class={["replique", { dite: son.en === son1(l) }]}><small>{personnages[l.speaker]!.name}</small><Phrase phrase={s} /></p>{/if}
            {/each}
            <div class="outils"><button class="rond" onclick={() => enchaine(p.map(son1))} aria-label="Écouter ce passage"><Icone nom="son" /></button><button class="lien" aria-expanded={!!traduits[i]} onclick={() => (traduits[i] = !traduits[i])}>{traduits[i] ? "Cacher le français" : "Voir en français"}</button></div>
            {#if traduits[i]}<p class="discret">{p.map((l) => phrases.get(l.sentence)!.fr).join(" ")}</p>{/if}
          </section>
        {/each}
      </div>
    {:else}
      <div class="pile fin">
        <h2>Tu as lu une histoire en japonais</h2>
        <p>{justes} sur {h.questions.length} aux questions.</p>
        {#if neufs.length}<p>{neufs.length > 1 ? "Ses mots nouveaux peuvent" : "Son mot nouveau peut"} rejoindre tes révisions.</p><button class="bouton second" onclick={garde}>{neufs.length > 1 ? `Ajouter ces ${neufs.length} mots` : "Ajouter ce mot"}</button>{/if}
        <button class="bouton second" onclick={() => { justes = 0; passe(-1); }}>Relire l'histoire</button>
      </div>
    {/if}
    {#snippet pied()}
      {#if n < 0}<button class="bouton suite" onclick={() => passe(0)}>Répondre aux questions</button>
      {:else if !q}<button class="bouton suite" onclick={() => va(suivante ? `histoire/${suivante.id}` : "")}>{suivante ? `Lire «\u00a0${suivante.titre}\u00a0»` : "Accueil"}</button>{/if}
    {/snippet}
  </Feuille>
</main>

<style>
  .compte { margin-bottom: 6px; }
  .pile { display: grid; gap: 14px; padding-top: 8px; }
  h2 { font-size: 1.3rem; } .fin h2 { font-size: 1.7rem; }
  li { display: flex; align-items: center; gap: 8px; } li + li { border-top: 2px dotted var(--trait); }
  li button:first-child { flex: 1; min-height: 52px; display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 10px; padding: 8px 0; text-align: left; }
  li .ja { font-size: 1.4rem; color: var(--mot); } li small.ja { font-size: 1rem; color: var(--encre-2); }
  .ecoute { display: inline-flex; align-items: center; gap: 8px; justify-self: start; min-height: 44px; }
  .para { padding-top: 10px; border-top: 2px dotted var(--trait); }
  .ligne, .replique { font-size: 1.45rem; line-height: 2.15; }
  .replique { padding-left: 14px; border-left: 4px solid var(--trait); margin-block: 6px; } .replique small { display: block; font-size: 1rem; line-height: 1.3; color: var(--encre-2); }
  .dite { background: var(--papier-2); border-radius: 8px; box-decoration-break: clone; -webkit-box-decoration-break: clone; }
  .outils { display: flex; align-items: center; gap: 10px; }
</style>
