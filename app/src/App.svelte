<script lang="ts">
  import bord from "../../decors/interface/bord.webp";
  import Accueil from "./ecrans/Accueil.svelte";
  import EcritureLibre from "./ecrans/EcritureLibre.svelte";
  import Lecon from "./ecrans/Lecon.svelte";
  import Mots from "./ecrans/Mots.svelte";
  import Reglages from "./ecrans/Reglages.svelte";
  import Revisions from "./ecrans/Revisions.svelte";
  import { fiches, lecons, phrases } from "./lib/contenu.ts";
  import { etat, ui } from "./lib/etat.svelte.ts";
  import FicheMot from "./lib/FicheMot.svelte";
  import FichePhrase from "./lib/FichePhrase.svelte";
  import { lumiere } from "./lib/lumiere.svelte.ts";
  import { ETAPES, route, type Etape } from "./lib/route.svelte.ts";
  import TableKana from "./lib/TableKana.svelte";

  const [ecran, a, b] = $derived(route.morceaux);
  const lecon = $derived(ecran === "lecon" ? lecons.find((l) => l.id === a) : undefined);
  const etape = $derived<Etape>(ETAPES.find((e) => e.id === b)?.id ?? "scene");
  // Nouvelle page : le clavier et le lecteur d'écran repartent de son contenu, pas du haut de la barre.
  let premiere = true;
  $effect(() => {
    void route.morceaux;
    if (premiere) { premiere = false; return; }
    const m = document.querySelector("main");
    if (m) { m.tabIndex = -1; m.focus({ preventScroll: true }); }
  });
  const nuit = $derived(lumiere.moment === "nuit");
  $effect(() => {
    document.documentElement.classList.toggle("nuit", nuit);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", nuit ? "#252b5c" : "#fffdf6");
  });
</script>

<div class="app" style:--bord={`url(${bord})`}>
  {#if etat.sansMemoire}<p class="alerte" role="alert">Ce navigateur ne garde pas tes progrès. Quitte la navigation privée ou libère de la place.</p>{/if}
  {#if lecon}{#key lecon.id}<Lecon {lecon} {etape} />{/key}
  {:else if ecran === "revisions"}<Revisions />
  {:else if ecran === "ecriture"}<EcritureLibre signe={a} />
  {:else if ecran === "mots"}<Mots />
  {:else if ecran === "reglages"}<Reglages />
  {:else}<Accueil />{/if}

  {#if ui.phrase && phrases.has(ui.phrase)}<FichePhrase id={ui.phrase} />{/if}
  {#if ui.mot && fiches[ui.mot]}{#key ui.mot}<FicheMot mot={ui.mot} />{/key}{/if}
  {#if ui.kana}<TableKana />{/if}
</div>

<style>
  .app { height: 100dvh; display: flex; flex-direction: column; background: var(--papier); }
  .app > :global(main) { outline: none; flex: 1; min-height: 0; position: relative; }
  .alerte { padding: 8px 16px; background: var(--faux-fond); color: var(--faux); }
</style>
