<script lang="ts">
  /** Où tu en es : ce qui est su, ce qui arrive, ce qui résiste, ce qui mérite d'être repris. */
  import Barre from "../lib/Barre.svelte";
  import { fiches, histoires, kanji, lecons, points, tests } from "../lib/contenu.ts";
  import { etat, ui } from "../lib/etat.svelte.ts";
  import Icone from "../lib/Icone.svelte";
  import MotJa from "../lib/MotJa.svelte";
  import { aReprendre, memoire, resiste, semaine, type Genre } from "../lib/progres.ts";
  import { resultatDe } from "../lib/resultats.ts";
  import { ETAPES, va } from "../lib/route.svelte.ts";
  import Texte from "../lib/Texte.svelte";

  const maintenant = Date.now();
  const NOM: Record<Genre, [string, string]> = { mot: ["mot", "mots"], kana: ["kana", "kana"], kanji: ["kanji", "kanji"], gram: ["forme de phrase", "formes de phrase"] };
  const su = $derived(memoire(etat.appris, etat.cartes));
  const jours = $derived(semaine(etat.aRevoir, etat.cartes, maintenant));
  const max = $derived(Math.max(1, ...jours.map((j) => j.n)));
  const total = $derived(jours.reduce((n, j) => n + j.n, 0));
  const tenaces = $derived(resiste(etat.aRevoir, etat.cartes, 8));
  const deTest = Object.assign({}, ...Object.values(tests).map((t) => t.questions)) as Record<string, string>;
  const reprises = $derived(aReprendre(etat.journal, deTest).flatMap((r) => { const l = lecons.find((x) => x.id === r.lecon); return l ? [{ ...r, l }] : []; }).slice(0, 5));
  const finies = $derived(lecons.filter((l) => ETAPES.every((e) => etat.etapes.has(`${l.id}/${e.id}`))).length);
  const lues = $derived(histoires.filter((h) => etat.etapes.has(`${h.id}/lue`)).length);
  const passes = $derived(Object.keys(tests).flatMap((id) => { const r = resultatDe(id, tests[id]!.questions, etat.journal); return r ? [{ id, r }] : []; }));
  const nomDuJour = (t: number, i: number) => (i === 0 ? "auj." : new Date(t).toLocaleDateString("fr-FR", { weekday: "short" }));
  const jourEntier = (t: number, i: number) => (i === 0 ? "aujourd'hui" : new Date(t).toLocaleDateString("fr-FR", { weekday: "long" }));
</script>

<Barre titre="Où tu en es" />
<main>
  <div>
    {#if !su.length && !finies && !reprises.length && !passes.length}
      <p>Rien à montrer encore. Termine les exercices d'une leçon, ou apprends quelques mots&nbsp;: cette page dira ce que tu sais, ce qui revient bientôt et ce qui résiste.</p>
      <button class="bouton" onclick={() => va("")}>Choisir une leçon</button>
    {:else}
      <p class="resume">{finies} {finies > 1 ? "leçons finies" : "leçon finie"} sur {lecons.length}{#if lues}, {lues} {lues > 1 ? "histoires lues" : "histoire lue"} sur {histoires.length}{/if}.</p>

      {#if su.length}
        <section>
          <h2>Ce que ta mémoire tient</h2>
          <ul class="legende"><li><i class="solide"></i>solide</li><li><i class="encours"></i>en cours</li><li><i></i>pas encore révisé</li></ul>
          <ul class="genres">{#each su as m (m.genre)}
            <li><p><strong>{m.total} {NOM[m.genre][m.total > 1 ? 1 : 0]}</strong><span>{m.solides} {m.solides > 1 ? "solides" : "solide"}, {m.encours} en cours</span></p>
              <div class="barre" aria-hidden="true">{#if m.solides}<i class="solide" style:flex-grow={m.solides}></i>{/if}{#if m.encours}<i class="encours" style:flex-grow={m.encours}></i>{/if}{#if m.total > m.solides + m.encours}<i style:flex-grow={m.total - m.solides - m.encours}></i>{/if}</div></li>
          {/each}</ul>
          <p class="discret">Solide&nbsp;: trois semaines après la dernière révision, tu aurais encore neuf chances sur dix de t'en souvenir.</p>
        </section>
        {#if total}
          <section>
            <h2>Les révisions des sept prochains jours</h2>
            <ol class="semaine">{#each jours as j, i (j.debut)}<li aria-label={`${jourEntier(j.debut, i)} : ${j.n}`}><span aria-hidden="true">{j.n || ""}</span>{#if j.n}<i style:height={`${(j.n / max) * 96}px`}></i>{/if}<small aria-hidden="true">{nomDuJour(j.debut, i)}</small></li>{/each}</ol>
            <p class="discret">Cartes déjà vues seulement. Les nouvelles s'ajoutent, {etat.reglages.parJour} par jour au plus.</p>
          </section>
        {/if}
      {/if}

      {#if tenaces.length}
        <section>
          <h2>Ce qui résiste</h2>
          <p>Oublié plusieurs fois. Une phrase, une image ou une histoire à toi aide souvent plus qu'une révision de plus.</p>
          <ul class="liste tenaces">{#each tenaces as { base, oublis } (base)}{const id = $derived(base.slice(base.indexOf(":") + 1))}
            {#if base.startsWith("mot:") && fiches[id]}<li><button onclick={() => (ui.mot = id)}><span><MotJa f={fiches[id]!} /></span><small>{fiches[id]!.fr[0]}</small><small>{oublis} oublis</small></button></li>
            {:else if base.startsWith("gram:") && points.get(id)}<li><button onclick={() => va(`lecon/${points.get(id)!.lecon.id}/recap`)}><span><Texte t={points.get(id)!.title} /></span><small>forme</small><small>{oublis} oublis</small></button></li>
            {:else if base.startsWith("kana:") || kanji[id]}<li><button onclick={() => va(`ecriture/${id}`)}><span class="ja" lang="ja">{id}</span><small>{kanji[id]?.fr[0] ?? "à écrire"}</small><small>{oublis} oublis</small></button></li>{/if}
          {/each}</ul>
        </section>
      {/if}

      {#if reprises.length}
        <section>
          <h2>Des leçons à reprendre</h2>
          <p>Au dernier essai, une réponse sur quatre au moins était fausse.</p>
          <ul class="liste">{#each reprises as r (r.lecon)}<li><button onclick={() => va(`lecon/${r.lecon}/recap`)}><strong>{r.l.title}</strong><small>{r.faux} erreurs sur {r.total}</small><Icone nom="droite" taille={20} /></button></li>{/each}</ul>
        </section>
      {/if}

      {#if passes.length}
        <section>
          <h2>Tes tests</h2>
          <ul class="liste">{#each passes as p (p.id)}<li><button onclick={() => va(`test/${p.id}`)}><strong>Module {p.id.slice(1)}</strong><small>{p.r.justes} sur {p.r.total}</small><Icone nom="droite" taille={20} /></button></li>{/each}</ul>
        </section>
      {/if}
    {/if}
  </div>
</main>

<style>
  main { overflow-y: auto; padding: 14px 22px calc(28px + env(safe-area-inset-bottom)); }
  main > div { max-width: 620px; margin-inline: auto; display: grid; grid-template-columns: minmax(0, 1fr); gap: 26px; }
  section { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; } h2 { font-size: 1.35rem; line-height: 1.25; }
  .resume { font-size: 1.25rem; }
  small { font-size: 1rem; color: var(--encre-2); }
  i { background: var(--trait); } .solide { background: var(--mot); } .encours { background: color-mix(in srgb, var(--mot) 55%, var(--papier)); }
  .legende { display: flex; flex-wrap: wrap; gap: 4px 18px; } .legende li { display: flex; align-items: center; gap: 7px; } .legende i { width: 14px; height: 14px; border-radius: 4px; }
  .genres { display: grid; gap: 14px; } .genres p { display: flex; flex-wrap: wrap; justify-content: space-between; column-gap: 12px; } .genres span { color: var(--encre-2); }
  .barre { display: flex; gap: 2px; height: 14px; margin-top: 4px; } .barre i { flex: 1 1 0; min-width: 4px; } .barre i:first-child { border-radius: 4px 0 0 4px; } .barre i:last-child { border-radius: 0 4px 4px 0; } .barre i:only-child { border-radius: 4px; }
  .semaine { display: grid; grid-template-columns: repeat(7, 1fr); align-items: end; } .semaine li { display: grid; justify-items: center; align-content: end; gap: 3px; }
  .semaine i { width: 24px; min-height: 2px; background: var(--mot); border-radius: 4px 4px 0 0; } .semaine small { width: 100%; padding-top: 4px; text-align: center; border-top: 2px solid var(--trait); margin-top: -3px; }
  .liste button { width: 100%; min-height: 54px; display: grid; grid-template-columns: minmax(0, 1fr) auto auto; align-items: center; column-gap: 14px; padding: 6px 0; border-bottom: 2px dotted var(--trait); }
  .liste button > :first-child { font-size: 1.2rem; line-height: 1.6; }
  .tenaces button { grid-template-columns: minmax(0, 1fr) auto; } .tenaces small:nth-child(2) { grid-row: 2; } .tenaces small:nth-child(3) { grid-area: 1 / 2 / 3; }
</style>
