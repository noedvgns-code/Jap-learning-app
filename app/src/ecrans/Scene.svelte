<script lang="ts">
  import type { Lesson } from "../../../schema/content.ts";
  import { ecrit, fiches, lieux, personnages, phrases, points } from "../lib/contenu.ts";
  import Ecouter from "../lib/Ecouter.svelte";
  import { ui } from "../lib/etat.svelte.ts";
  import Icone from "../lib/Icone.svelte";
  import Phrase from "../lib/Phrase.svelte";
  import Plateau from "../lib/Plateau.svelte";
  import { joue } from "../lib/son.svelte.ts";
  import Texte from "../lib/Texte.svelte";

  let { lecon, apres }: { lecon: Lesson; apres: () => void } = $props();
  let n = $state(0);
  let traduit = $state(false);
  let pourquoi = $state(false);
  let explore = $state(false);
  let [w, h] = $state([0, 0]);
  const l = $derived(lecon.dialogue[n]!);
  const p = $derived(phrases.get(l.sentence)!);
  /** À l'image : ceux qui viennent de parler, et celui qui répond. */
  const ordre = $derived([...new Set(lecon.dialogue.map((d) => d.speaker))]);
  const presents = $derived.by(() => { const v = new Set(lecon.dialogue.slice(Math.max(0, n - 2), n + 2).map((d) => d.speaker)); return ordre.filter((o) => v.has(o)); });
  const va = (k: number) => { n = k; traduit = pourquoi = false; joue(`phrase:${lecon.dialogue[k]!.sentence}`); };
  // svelte-ignore state_referenced_locally
  joue(`phrase:${lecon.dialogue[0]!.sentence}`);

  /** Place des objets sur l'écran, l'image étant recadrée comme object-fit: cover. */
  const objets = $derived.by(() => {
    const format = innerWidth >= innerHeight ? "paysage" : "portrait", [iw, ih] = format === "paysage" ? [1800, 1200] : [1080, 1920];
    const e = Math.max(w / iw, h / ih);
    return (lieux[lecon.place]?.objects ?? []).map((o) => { const [x, y, r] = o[format]; return { w: o.w, x: w / 2 + (x - iw / 2) * e, y: h / 2 + (y - ih / 2) * e, r: Math.max(24, r * e) }; }).filter((o) => o.x > 20 && o.x < w - 20 && o.y > 20 && o.y < h - 90);
  });
</script>

<div class="tout" bind:clientWidth={w} bind:clientHeight={h}>
  <Plateau lieu={lecon.place} presents={explore ? [] : presents} parle={l.speaker} cle={n} bulle={explore || pourquoi ? undefined : bulle}>
    {#snippet bas()}
      {#if explore}
        <div class="nav"><p class="discret">Touche un objet pour apprendre son nom.</p><button class="bouton second" onclick={() => (explore = false)}>Revenir au dialogue</button></div>
      {:else if pourquoi}
        <div class="panneau">
          {#each p.shows as g}{const e = $derived(points.get(g))}{#if e}<h2><Texte t={e.title} /></h2><p><Texte t={e.body} /></p><p><strong>Le piège.</strong> <Texte t={e.trap} /></p>{/if}{/each}
        </div>
        <div class="nav"><button class="bouton suite" onclick={() => (pourquoi = false)}>Revenir au dialogue</button></div>
      {:else}
        <div class="nav">
          <button class="bouton second" disabled={n === 0} onclick={() => va(n - 1)} aria-label="Réplique précédente"><Icone nom="gauche" taille={22} /></button>
          {#if p.shows.some((g) => points.has(g))}<button class="bouton second" onclick={() => (pourquoi = true)}>Pourquoi&#8239;?</button>{/if}
          <button class="bouton second" onclick={() => (explore = true)} aria-label="Explorer le décor"><Icone nom="loupe" taille={22} /></button>
          {#if n < lecon.dialogue.length - 1}<button class="bouton suite" onclick={() => va(n + 1)}>Suite</button>
          {:else}<button class="bouton suite" onclick={apres}>Le récap</button>{/if}
        </div>
      {/if}
    {/snippet}
  </Plateau>
  {#if explore}{#each objets as o (o.w)}<button class="objet" style:left={`${o.x}px`} style:top={`${o.y}px`} style:width={`${o.r * 2}px`} style:height={`${o.r * 2}px`} onclick={() => { ui.mot = o.w; joue(`mot:${o.w}`); }} aria-label={`Objet : ${ecrit(fiches[o.w]!)}`}></button>{/each}{/if}
</div>

{#snippet bulle()}
  <div class="tete"><span class="qui">{personnages[l.speaker]!.name}</span><span class="outils"><Ecouter id={`phrase:${p.id}`} lent /><button class="rond" onclick={() => (ui.phrase = p.id)} aria-label="À propos de cette phrase"><Icone nom="drapeau" taille={22} /></button></span></div>
  <p class="jp"><Phrase phrase={p} /></p>
  {#if traduit}<p class="fr">{p.fr}</p>{:else}<button class="lien" onclick={() => (traduit = true)}>Voir en français</button>{/if}
{/snippet}

<style>
  .tout { height: 100%; position: relative; overflow: hidden; }
  .tete { display: flex; align-items: center; justify-content: space-between; }
  .outils { display: flex; margin-right: -8px; }
  .qui { font-weight: 700; color: var(--accent); }
  .jp { font-size: 1.5rem; line-height: 1.95; }
  .fr { min-height: 44px; padding-top: 8px; }
  .nav { display: flex; align-items: center; flex-wrap: wrap; gap: 9px; width: 100%; padding: 8px 14px calc(14px + env(safe-area-inset-bottom)); max-width: 680px; margin: auto; }
  .nav .suite { flex: 1; } .nav p { flex: 1 1 180px; } .nav .bouton { padding: 10px 16px; }
  .nav button:disabled { opacity: 0.4; }
  .panneau { min-height: 0; max-height: 50dvh; overflow-y: auto; padding: 8px 22px 12px; display: grid; gap: 10px; max-width: 680px; margin: auto; font-size: 1.12rem; }
  h2 { font-size: 1.35rem; } p + h2 { margin-top: 8px; }
  .objet { position: absolute; transform: translate(-50%, -50%); border-radius: 50%; border: 3px solid #fffdf6; box-shadow: 0 0 0 3px #2b2a4a, inset 0 0 0 2px #2b2a4a; }
  .objet:active { background: rgb(255 253 246 / 0.35); }
  @media (min-width: 700px) and (min-height: 521px) { .jp { font-size: 1.9rem; } }
  @media (max-height: 520px) { .jp { font-size: 1.3rem; line-height: 1.8; } .nav { padding-block: 4px calc(6px + env(safe-area-inset-bottom)); } }
</style>
