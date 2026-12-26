<script lang="ts">
  /** Écrire un signe trait par trait. `modele` : le dessin reste visible en dessous. `fini` dit aussi si le tracé a été montré. */
  import { traces } from "./contenu.ts";
  import { COTE, juge, points, rang, type Pt } from "./traits.ts";

  let { signe, modele, fini }: { signe: string; modele: boolean; fini: (erreurs: number, montre: boolean) => void } = $props();
  const chemins = $derived(traces[signe]!);
  const modeles = $derived(chemins.map((d) => points(d)));
  let faits = $state(0);
  let erreurs = $state(0);
  let surCeTrait = $state(0);
  let message = $state("");
  let dessin = $state.raw<Pt[]>([]);
  let montre = $state(-1);
  let svg: SVGSVGElement;
  let stylet = false;
  let minuterie = 0;
  let aide = false;

  const recommence = () => { clearTimeout(minuterie); faits = erreurs = surCeTrait = 0; message = ""; dessin = []; montre = -1; };
  $effect(() => { void signe; void modele; aide = false; recommence(); return () => clearTimeout(minuterie); });

  const pt = (e: PointerEvent): Pt => { const r = svg.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * COTE, ((e.clientY - r.top) / r.height) * COTE]; };
  function pose(e: PointerEvent) {
    if (e.pointerType === "pen") stylet = true;
    // Avec un stylet, la paume posée sur l'écran ne compte pas.
    if (!e.isPrimary || (stylet && e.pointerType === "touch") || faits === chemins.length) return;
    clearTimeout(minuterie);
    montre = -1;
    svg.setPointerCapture(e.pointerId);
    dessin = [pt(e)];
  }
  function bouge(e: PointerEvent) {
    if (!dessin.length || !svg.hasPointerCapture(e.pointerId)) return;
    dessin = [...dessin, ...(e.getCoalescedEvents?.() ?? [e]).map(pt)];
  }
  function leve(e: PointerEvent) {
    if (!dessin.length || !svg.hasPointerCapture(e.pointerId)) return;
    const v = juge(dessin, modeles, faits, e.pointerType === "pen" ? 11 : e.pointerType === "mouse" ? 13 : 15);
    dessin = [];
    if (v.ok) {
      faits++; surCeTrait = 0; message = "";
      if (faits === chemins.length) fini(erreurs, aide);
    } else {
      erreurs++; surCeTrait++; message = v.message;
      if (surCeTrait >= 2) montre = faits;
    }
  }
  /** Montre les traits l'un après l'autre. */
  function demontre(i = 0) {
    clearTimeout(minuterie);
    aide = true;
    if (!i) recommence();
    montre = i < chemins.length ? i : -1;
    faits = Math.min(i, chemins.length);
    if (i < chemins.length) minuterie = window.setTimeout(() => demontre(i + 1), 850);
    else minuterie = window.setTimeout(recommence, 700);
  }
  const ligne = (p: Pt[]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
</script>

<div class="tracer">
  <!-- Au-dessus de la zone : la main ne cache pas le message. -->
  <p class="etat" aria-live="polite">{#if message}<span class="non">{message}</span>{:else if faits < chemins.length}<span class="discret">Trace le {rang(faits)} trait sur {chemins.length}.</span>{/if}</p>
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <svg bind:this={svg} viewBox={`0 0 ${COTE} ${COTE}`} role="img" aria-label={`Zone pour écrire ${signe}, ${chemins.length} traits`} onpointerdown={pose} onpointermove={bouge} onpointerup={leve} onpointercancel={() => (dessin = [])}>
    <path class="grille" d="M54.5 3v103M3 54.5h103" />
    {#each chemins as d, i}
      {#if i < faits}<path class="fait" {d} />{:else if modele}<path class="modele" {d} />{/if}
    {/each}
    {#if montre >= 0}{#key montre}<path class="montre" d={chemins[montre]} pathLength="1" /><circle class="depart" cx={modeles[montre]![0]![0]} cy={modeles[montre]![0]![1]} r="3.4" />{/key}{/if}
    {#if dessin.length}<polyline class="dessin" points={ligne(dessin)} />{/if}
  </svg>
  <div class="outils">
    <button class="lien" onclick={() => demontre()}>Montre-moi</button>
    <button class="lien" onclick={recommence}>Recommencer</button>
  </div>
</div>

<style>
  .tracer { display: grid; justify-items: center; }
  svg { width: min(100%, 46dvh, 420px); aspect-ratio: 1; touch-action: none; cursor: crosshair; background: var(--papier); border: 2px solid var(--trait); border-radius: 18px 22px 17px 24px; user-select: none; -webkit-user-select: none; }
  path, polyline { fill: none; stroke-linecap: round; stroke-linejoin: round; stroke-width: 5; }
  .grille { stroke: var(--trait); stroke-width: 1; stroke-dasharray: 3 4; }
  .modele { stroke: var(--modele); }
  .fait { stroke: var(--encre); }
  .dessin { stroke: var(--mot); stroke-width: 4.5; }
  .montre { stroke: var(--accent); stroke-dasharray: 1; animation: trace 0.7s ease-out both; }
  .depart { fill: var(--accent); }
  @keyframes trace { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
  .etat { min-height: 3em; display: grid; align-content: center; text-align: center; line-height: 1.35; }
  .outils { display: flex; gap: 26px; }
  @media (max-height: 700px) { svg { width: min(100%, 35dvh, 420px); } .etat { min-height: 2.7em; } }
  @media (max-height: 520px) {
    .tracer { grid-template: 1fr auto / auto 15em; column-gap: 22px; }
    svg { grid-area: 1 / 1 / 3 / 2; width: 52dvh; }
    .etat { grid-area: 1 / 2; } .outils { grid-area: 2 / 2; justify-content: center; }
  }
</style>
