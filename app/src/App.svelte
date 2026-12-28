<script lang="ts">
  import bord from "../../decors/interface/bord.webp";
  import Accueil from "./ecrans/Accueil.svelte";
  import APropos from "./ecrans/APropos.svelte";
  import Ecoute from "./ecrans/Ecoute.svelte";
  import EcritureLibre from "./ecrans/EcritureLibre.svelte";
  import Kana from "./ecrans/Kana.svelte";
  import SeanceKana from "./ecrans/SeanceKana.svelte";
  import Histoire from "./ecrans/Histoire.svelte";
  import Rencontre from "./ecrans/Rencontre.svelte";
  import Lecon from "./ecrans/Lecon.svelte";
  import Hasard from "./ecrans/Hasard.svelte";
  import Mots from "./ecrans/Mots.svelte";
  import Placement from "./ecrans/Placement.svelte";
  import Progres from "./ecrans/Progres.svelte";
  import Reglages from "./ecrans/Reglages.svelte";
  import Revisions from "./ecrans/Revisions.svelte";
  import Serie from "./ecrans/Serie.svelte";
  import Themes from "./ecrans/Themes.svelte";
  import { charge, chargeTout, panne, paquet, pret } from "./lib/chargement.svelte.ts";
  import { fiches, histoires, kanas, lecons, phrases, rencontres, site, sons, tests } from "./lib/contenu.ts";
  import Barre from "./lib/Barre.svelte";
  import { etat, ui } from "./lib/etat.svelte.ts";
  import FicheMot from "./lib/FicheMot.svelte";
  import FichePhrase from "./lib/FichePhrase.svelte";
  import { lumiere } from "./lib/lumiere.svelte.ts";
  import { ETAPES, route, type Etape } from "./lib/route.svelte.ts";
  import Sons from "./ecrans/Sons.svelte";
  import Test from "./ecrans/Test.svelte";
  import TableKana from "./lib/TableKana.svelte";

  const [ecran, a, b] = $derived(route.morceaux);
  const demande = $derived(ecran === "lecon" ? lecons.find((l) => l.id === a)?.id : undefined);
  const lecon = $derived(demande ? paquet(demande)?.lecon : undefined);
  /** Les autres pages piochent dans toutes les leçons. */
  const attend = $derived(demande ? !lecon : ["revisions", "kana", "ecriture", "ecoute", "mots", "reglages", "test", "histoire", "scene", "sons", "progres", "placement", "apropos"].includes(ecran ?? "") && !pret());
  const cherche = () => (demande ? charge(demande) : chargeTout()).catch(() => {});
  $effect(() => { if (attend) cherche(); });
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
  {#if attend}<Barre titre={site.nom} /><main class="attente"><p role="status">{panne.oui ? "La suite n'a pas pu être chargée. Vérifie ta connexion." : "Chargement…"}</p>{#if panne.oui}<button class="bouton" onclick={cherche}>Réessayer</button>{/if}</main>
  {:else if lecon}{#key lecon.id}<Lecon {lecon} {etape} />{/key}
  {:else if ecran === "revisions"}<Revisions mots={a === "mots"} />
  {:else if ecran === "kana" && kanas.sessions.some((s) => s.id === a)}{#key a}<SeanceKana id={a!} />{/key}
  {:else if ecran === "kana"}<Kana />
  {:else if ecran === "ecriture"}<EcritureLibre signe={a} />
  {:else if ecran === "progres"}<Progres />
  {:else if ecran === "placement"}<Placement />
  {:else if ecran === "ecoute"}<Ecoute />
  {:else if ecran === "sons" && sons.some((s) => s.id === a)}{#key a}<Sons id={a!} />{/key}
  {:else if ecran === "test" && a && tests[a]}{#key a}<Test id={a} />{/key}
  {:else if ecran === "histoire" && histoires.some((h) => h.id === a)}{#key a}<Histoire id={a!} />{/key}
  {:else if ecran === "scene" && rencontres.some((r) => r.id === a)}{#key a}<Rencontre id={a!} />{/key}
  {:else if ecran === "mots" && a === "apprendre"}<Themes theme={b} />
  {:else if ecran === "mots" && a === "serie"}{#key b}<Serie theme={b} />{/key}
  {:else if ecran === "mots" && a === "hasard"}<Hasard />
  {:else if ecran === "mots"}<Mots />
  {:else if ecran === "reglages"}<Reglages />
  {:else if ecran === "apropos"}<APropos />
  {:else}<Accueil />{/if}

  {#if ui.phrase && phrases.has(ui.phrase)}<FichePhrase id={ui.phrase} />{/if}
  {#if ui.mot && fiches[ui.mot]}{#key ui.mot}<FicheMot mot={ui.mot} />{/key}{/if}
  {#if ui.kana}<TableKana />{/if}
</div>

<style>
  .app { height: 100dvh; display: flex; flex-direction: column; background: var(--papier); }
  .app > :global(main) { outline: none; flex: 1; min-height: 0; position: relative; }
  .attente { display: grid; align-content: center; justify-items: center; gap: 14px; padding: 24px; text-align: center; }
  .alerte { padding: 8px 16px; background: var(--faux-fond); color: var(--faux); }
</style>
