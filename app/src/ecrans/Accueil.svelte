<script lang="ts">
  import Barre from "../lib/Barre.svelte";
  import { lecons, prevues } from "../lib/contenu.ts";
  import { etat } from "../lib/etat.svelte.ts";
  import Feuille from "../lib/Feuille.svelte";
  import { horsLigne } from "../lib/horsligne.svelte.ts";
  import Icone from "../lib/Icone.svelte";
  import { duree } from "../lib/revisions.ts";
  import { ETAPES, va } from "../lib/route.svelte.ts";

  let maintenant = $state(Date.now());
  $effect(() => { const i = setInterval(() => (maintenant = Date.now()), 30e3); return () => clearInterval(i); });
  const file = $derived(etat.file(maintenant));
  const aFaire = $derived(file.dues.length + file.nouvelles.length);
  const faites = (id: string) => ETAPES.filter((e) => etat.etapes.has(`${id}/${e.id}`)).length;
  const suivante = (id: string) => ETAPES.find((e) => !etat.etapes.has(`${id}/${e.id}`));
  /** La leçon proposée : la première qui n'est pas finie, sinon la dernière. */
  const lecon = $derived(lecons.find((l) => suivante(l.id)) ?? lecons.at(-1));
  const capacites = $derived(lecons.filter((l) => !suivante(l.id)));
</script>

<Barre titre="Japonais" />
<main>
  {#if lecon}
    {const s = $derived(suivante(lecon.id))}
    <Feuille lieu={lecon.place} haut={42}>
      {#if aFaire}
        <section class="tour">
          <div><h2>Révisions</h2><p>{aFaire} {aFaire > 1 ? "cartes t'attendent" : "carte t'attend"}, environ {Math.max(1, Math.round(aFaire * 0.25))} min.</p></div>
          <button class="bouton" onclick={() => va("revisions")}>Réviser</button>
        </section>
      {:else if etat.appris.size}
        <p class="discret calme">Révisions à jour{#if file.prochaine}. Prochaine carte dans {duree(file.prochaine - maintenant)}{/if}.</p>
      {/if}
      <section class="lecon">
        <h2 class="grand">{lecon.title}</h2>
        <p>{lecon.goal}</p>
        {#if s}
          <button class={["bouton", { second: aFaire }]} onclick={() => va(`lecon/${lecon.id}/${s.id}`)}>{faites(lecon.id) ? `Continuer : ${s.titre.toLowerCase()}` : "Entrer dans la scène"}</button>
        {:else}<button class="bouton second" onclick={() => va(`lecon/${lecon.id}/scene`)}>Refaire la leçon</button>{/if}
        <p class="discret">{#if faites(lecon.id)}{faites(lecon.id)} étapes faites sur {ETAPES.length}. {/if}{#if horsLigne[lecon.id] === "oui"}Disponible sans connexion.{:else if horsLigne[lecon.id] === "encours"}Téléchargement pour l'usage sans connexion…{/if}</p>
      </section>
      {#if capacites.length}<section><h2>Ce que tu sais faire</h2><ul class="sait">{#each capacites as l}<li><span class="oui"><Icone nom="coche" taille={20} /></span>{l.able}</li>{/each}</ul></section>{/if}
      <nav>
        <button onclick={() => va("ecriture")}><Icone nom="crayon" /> Écrire</button>
        <button onclick={() => va("mots")}><Icone nom="liste" /> Mes mots</button>
        <button onclick={() => va("reglages")}><Icone nom="reglages" /> Réglages</button>
      </nav>
      <p class="discret">{lecons.length === 1 ? "Première leçon prête" : `${lecons.length} leçons prêtes`} sur {prevues} prévues.</p>
    </Feuille>
  {:else}<p class="vide">Aucune leçon n'est encore publiée.</p>{/if}
</main>

<style>
  .tour { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding-bottom: 14px; margin-bottom: 14px; border-bottom: 2px dotted var(--trait); }
  h2 { font-size: 1.2rem; }
  .grand { font-size: 2.1rem; line-height: 1.15; }
  .calme { margin-bottom: 10px; }
  .lecon { display: grid; gap: 10px; justify-items: start; }
  .lecon .bouton { width: 100%; }
  .sait li { display: flex; gap: 8px; align-items: baseline; margin: 4px 0; } section + section { margin-top: 18px; }
  nav { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin: 18px 0 12px; }
  nav button { min-height: 66px; display: grid; justify-items: center; align-content: center; gap: 2px; color: var(--mot); font-weight: 500; border-radius: 14px 18px 15px 20px; background: var(--papier-2); }
  .vide { padding: 24px; }
</style>
