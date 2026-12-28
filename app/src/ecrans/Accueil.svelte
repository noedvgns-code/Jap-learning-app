<script lang="ts">
  import { payant } from "../lib/acces.ts";
  import Barre from "../lib/Barre.svelte";
  import { chargeTout } from "../lib/chargement.svelte.ts";
  import { histoires, kanas, lecons, modules, offre, rencontres, site, tests, vignette, type Apercu } from "../lib/contenu.ts";
  import { etat } from "../lib/etat.svelte.ts";
  import Fenetre from "../lib/Fenetre.svelte";
  import Feuille from "../lib/Feuille.svelte";
  import { horsLigne } from "../lib/horsligne.svelte.ts";
  import Icone from "../lib/Icone.svelte";
  import Installer, { iPhone, installee } from "../lib/Installer.svelte";
  import Sortir, { hote } from "../lib/Sortir.svelte";
  import { resultatDe } from "../lib/resultats.ts";
  import { duree } from "../lib/revisions.ts";
  import { ETAPES, va } from "../lib/route.svelte.ts";

  let maintenant = $state(Date.now());
  $effect(() => { const i = setInterval(() => (maintenant = Date.now()), 30e3); return () => clearInterval(i); });
  $effect(() => { chargeTout().catch(() => {}); });
  const file = $derived(etat.file(maintenant));
  const aFaire = $derived(file.dues.length + file.nouvelles.length);
  const faites = (id: string) => ETAPES.filter((e) => etat.etapes.has(`${id}/${e.id}`)).length;
  const suivante = (id: string) => ETAPES.find((e) => !etat.etapes.has(`${id}/${e.id}`));
  const finie = (l: Apercu) => !suivante(l.id);

  /** Leçon proposée : celle qui a été ouverte en dernier si elle n'est pas finie, sinon la première qui reste à faire. */
  const lecon = $derived.by(() => {
    const ouverte = etat.journal.findLast((e) => e.k === "etape" && lecons.some((l) => l.id === e.lecon));
    const derniere = lecons.find((l) => ouverte?.k === "etape" && l.id === ouverte.lecon);
    return derniere && !finie(derniere) ? derniere : (lecons.find((l) => !finie(l)) ?? derniere ?? lecons[0]);
  });
  const prets = modules.map((m) => ({ ...m, lecons: lecons.filter((l) => l.module === m.id) })).filter((m) => m.lecons.length);
  const aVenir = modules.filter((m) => !lecons.some((l) => l.module === m.id));
  /** Un seul module déplié : celui de la leçon proposée, puis celui qu'on touche. */
  let choisi = $state<string | null>();
  const deplie = $derived(choisi === undefined ? lecon?.module : choisi);

  function etatDe(l: Apercu) {
    const n = faites(l.id);
    return n === ETAPES.length ? "finie" : n ? `${n} étapes sur ${ETAPES.length}` : "";
  }
  let installe = $state(false);
  const ouvre = (l: Apercu) => va(`lecon/${l.id}/${suivante(l.id)?.id ?? "scene"}`);
</script>

<Barre titre={site.nom} />
<main>
  {#if lecon}
    {const s = $derived(suivante(lecon.id))}
    <Feuille lieu={lecon.place} haut={42} glisse>
      {#if hote}<section class="accueil sortir"><h2>Ouvre {site.nom} dans ton navigateur</h2><Sortir /></section>{/if}
      {#if !etat.reglages.commence && !etat.journal.length}
        <section class="accueil"><p>Apprends le japonais avec des scènes de la vie au Japon, à lire, à écouter et à jouer. {site.nom} est fait pour toi si tu parles français et que tu pars de zéro.</p><button class="lien" onclick={() => va("apropos")}>En savoir plus</button></section>
      {/if}
      <section class="lecon">
        <h2 class="grand">{lecon.title}</h2>
        <p>{lecon.goal}</p>
        {#if s}
          <button class={["bouton", { second: aFaire }]} onclick={() => ouvre(lecon)}>{faites(lecon.id) ? `Continuer : ${s.titre.toLowerCase()}` : "Entrer dans la scène"}</button>
        {:else}<button class="bouton second" onclick={() => ouvre(lecon)}>Refaire la leçon</button>{/if}
        <p class="discret">{#if faites(lecon.id)}{faites(lecon.id)} {faites(lecon.id) > 1 ? "étapes faites" : "étape faite"} sur {ETAPES.length}. {/if}{#if horsLigne[lecon.id] === "oui"}Disponible sans connexion.{:else if horsLigne[lecon.id] === "encours"}Téléchargement pour l'usage sans connexion…{/if}</p>
      </section>

      {#if aFaire}
        <section class="tour">
          <div><h2>Révisions</h2><p>{aFaire} {aFaire > 1 ? "cartes t'attendent" : "carte t'attend"}, environ {Math.max(1, Math.round(aFaire * 0.25))}&nbsp;min.</p></div>
          <button class="bouton" onclick={() => va("revisions")}>Réviser</button>
        </section>
      {:else if etat.appris.size}
        <section class="tour"><p class="discret">Révisions à jour{#if file.prochaine}. Prochaine carte dans {duree(file.prochaine - maintenant)}{/if}.</p></section>
      {/if}

      <nav aria-label="Outils">
        <button onclick={() => va("ecoute")}><Icone nom="son" /> Écouter</button>
        <button onclick={() => va("ecriture")}><Icone nom="crayon" /> Écrire</button>
        <button onclick={() => va("mots")}><Icone nom="liste" /> Mots</button>
        <button onclick={() => va("reglages")}><Icone nom="reglages" /> Réglages</button>
      </nav>
      {#if etat.appris.size || etat.etapes.size}<button class="test progres" onclick={() => va("progres")}><Icone nom="progres" /><span><strong>Où tu en es</strong><small>Ce que tu sais, ce qui revient bientôt, ce qui résiste</small></span></button>{/if}

      {#if iPhone && !installee && !hote}<button class="test progres" onclick={() => (installe = true)}><Icone nom="maison" /><span><strong>Installer l'app</strong><small>Pour ne pas perdre tes progrès</small></span></button>{/if}

      <section class="parcours">
        <h2>Toutes les leçons</h2>
        <p class="discret">Dans l'ordre, chaque leçon s'appuie sur les précédentes. Tu peux aussi ouvrir celle qui te plaît.</p>
        {#if !lecons.some(finie) && !etat.etapes.has("placement/test")}
          <button class="test" onclick={() => va("placement")}><Icone nom="loupe" /><span><strong>Trouver où commencer</strong><small>Un test court, si tu connais déjà un peu de japonais</small></span></button>
        {/if}
        {#if kanas.sessions.length}{const faits = $derived(kanas.sessions.filter((s) => s.groups.flat().every((k) => etat.appris.has(`kana:${k}`))).length)}
          <button class="test" onclick={() => va("kana")}><Icone nom="crayon" /><span><strong>Lire et écrire les kana</strong><small>{faits ? `${faits} ${faits > 1 ? "séances faites" : "séance faite"} sur ${kanas.sessions.length}` : `${kanas.sessions.length} séances, à mener en parallèle des leçons`}</small></span></button>
        {/if}
        {#each prets as m (m.id)}
          {const ouvert = $derived(deplie === m.id)}{const sait = $derived(m.lecons.filter(finie))}
          <article>
            <h3><button aria-expanded={ouvert} onclick={() => (choisi = ouvert ? null : m.id)}><span>{m.titre}</span><small>{sait.length ? `${sait.length} sur ${m.lecons.length}` : `${m.lecons.length} ${m.lecons.length > 1 ? "leçons" : "leçon"}`}</small><i class={{ bas: ouvert }}><Icone nom="droite" taille={20} /></i></button></h3>
            <p>Pour {m.but}.</p>
            <p class="discret">{payant(offre, m.id) ? "Ouvert pendant l'essai, payant plus tard." : "Gratuit."}</p>
            {#if ouvert}
              <ol>
                {#each m.lecons as l (l.id)}{const e = $derived(etatDe(l))}
                  <li><button onclick={() => ouvre(l)}><img src={vignette(l.place)} alt="" width="540" height="360" loading="lazy" /><strong>{l.title}</strong>{#if e}<small class={{ oui: e === "finie" }}>{#if e === "finie"}<Icone nom="coche" taille={18} />{/if}{e}</small>{/if}</button></li>
                {/each}
              </ol>
              {#each histoires.filter((h) => h.module === m.id) as h (h.id)}{const su = $derived(h.mots.filter((w) => etat.appris.has(`mot:${w}`)).length)}
                <button class="test" onclick={() => va(`histoire/${h.id}`)}><Icone nom="livre" /><span><strong>Lire&nbsp;: {h.titre}</strong><small>{etat.etapes.has(`${h.id}/lue`) ? "Histoire lue" : su ? `Tu connais ${su} de ses ${h.mots.length} mots` : `Une petite histoire, après la leçon «\u00a0${lecons.find((l) => l.id === h.apres)?.title}\u00a0»`}</small></span></button>
              {/each}
              {#each rencontres.filter((r) => r.module === m.id) as r (r.id)}{const vues = $derived(r.fins.filter((f) => etat.etapes.has(`${r.id}/fin-${f}`)).length)}
                <button class="test" onclick={() => va(`scene/${r.id}`)}><Icone nom="bulle" /><span><strong>Jouer&nbsp;: {r.titre}</strong><small>{vues ? `${vues} ${vues > 1 ? "fins vues" : "fin vue"} sur ${r.fins.length}` : `Une scène où tes réponses changent la suite, après la leçon «\u00a0${lecons.find((l) => l.id === r.apres)?.title}\u00a0»`}</small></span></button>
              {/each}
              {#if tests[m.id]}{const r = $derived(resultatDe(m.id, tests[m.id]!.questions, etat.journal))}
                <button class="test" onclick={() => va(`test/${m.id}`)}><Icone nom="coche" /><span><strong>Test du module</strong><small>{r ? `Dernier résultat : ${r.justes} sur ${r.total}` : "Pour vérifier, ou pour sauter ce que tu sais déjà"}</small></span></button>
              {/if}
              {#if m.prevues > m.lecons.length}<p class="discret">{m.prevues - m.lecons.length} {m.prevues - m.lecons.length > 1 ? "autres leçons en préparation" : "autre leçon en préparation"}.</p>{/if}
              {#if sait.length}<h4>Ce que tu sais faire</h4><ul class="sait">{#each sait as l}<li><span class="oui"><Icone nom="coche" taille={20} /></span>{l.able}</li>{/each}</ul>{/if}
            {/if}
          </article>
        {/each}
      </section>
      {#if aVenir.length}
        <section class="venir">
          <h2>En préparation</h2>
          <p class="discret">Ces modules feront partie de la version payante.</p>
          <dl>{#each aVenir as m (m.id)}<div><dt>{m.titre}</dt><dd>Pour {m.but}.</dd></div>{/each}</dl>
        </section>
      {/if}
      <button class="lien pied" onclick={() => va("apropos")}>À propos de {site.nom}</button>
    </Feuille>
  {:else}<p class="vide">Aucune leçon n'est encore publiée.</p>{/if}
</main>
{#if installe}<Fenetre titre="Installer l'app" ferme={() => (installe = false)}><h2>Installer l'app</h2><Installer /></Fenetre>{/if}

<style>
  .accueil { margin-bottom: 14px; padding-bottom: 6px; border-bottom: 2px dotted var(--trait); font-size: 1.15rem; }
  .sortir { display: grid; gap: 10px; padding-bottom: 14px; }
  .pied { margin-top: 22px; }
  .test.progres + .test.progres { margin-top: 8px; }
  h2 { font-size: 1.35rem; line-height: 1.2; }
  .grand { font-size: 2.1rem; line-height: 1.15; }
  .lecon { display: grid; gap: 10px; justify-items: start; }
  .lecon .bouton { width: 100%; }
  .tour { display: flex; align-items: center; justify-content: space-between; gap: 14px; padding: 14px 0; margin-top: 12px; border-top: 2px dotted var(--trait); }
  .tour h2 { font-size: 1.2rem; }
  nav { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; margin: 8px 0 14px; }
  nav button { min-height: 66px; display: grid; justify-items: center; align-content: center; gap: 2px; color: var(--mot); font-weight: 500; border-radius: 14px 18px 15px 20px; background: var(--papier-2); }
  article { padding: 12px 0; } article + article { border-top: 2px dotted var(--trait); }
  h3 { font: inherit; }
  h3 button { width: 100%; min-height: 44px; display: flex; align-items: center; gap: 10px; }
  h3 span { flex: 1; font-size: 1.3rem; font-weight: 700; color: var(--accent); line-height: 1.2; }
  h3 i { display: grid; color: var(--encre-2); transition: transform 0.2s; } .bas { transform: rotate(90deg); }
  small { font-size: 1rem; color: var(--encre-2); }
  ol { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 18px 14px; margin: 14px 0 10px; }
  li button { width: 100%; display: grid; gap: 2px; align-content: start; }
  img { width: 100%; height: auto; aspect-ratio: 3 / 2; object-fit: cover; margin-bottom: 4px; border-radius: 9px 13px 8px 14px / 12px 8px 13px 9px; }
  li strong { font-size: 1.12rem; line-height: 1.2; }
  li small { display: flex; align-items: center; gap: 4px; } li small.oui { color: var(--juste); }
  .test { width: 100%; display: flex; align-items: center; gap: 12px; margin: 16px 0 6px; padding: 12px 16px; text-align: left; color: var(--mot); background: var(--papier-2); border-radius: 14px 18px 15px 20px; } .test small { display: block; } .test.progres { margin: 0; }
  h4 { font-size: 1.1rem; margin-top: 12px; }
  .sait li { display: flex; gap: 8px; align-items: baseline; margin: 4px 0; }
  .parcours { margin-top: 30px; }
  .venir { margin-top: 28px; padding-top: 18px; border-top: 2px dotted var(--trait); }
  dl { display: grid; gap: 12px; margin-top: 10px; } dt { font-weight: 700; } dd { color: var(--encre-2); line-height: 1.35; }
  .vide { padding: 24px; }
</style>
