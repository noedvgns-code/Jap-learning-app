<script lang="ts">
  /** Une séance de kana : chaque groupe se découvre, s'entend, se lit et s'écrit ; puis de vrais mots. */
  import { untrack } from "svelte";
  import Barre from "../lib/Barre.svelte";
  import { fiches, kanas } from "../lib/contenu.ts";
  import Ecouter from "../lib/Ecouter.svelte";
  import { etat } from "../lib/etat.svelte.ts";
  import { aTracer, difference, ecriture, leurresSigne, voixKana } from "../lib/kana.ts";
  import { va } from "../lib/route.svelte.ts";
  import { joue, prepare, son } from "../lib/son.svelte.ts";
  import Texte from "../lib/Texte.svelte";
  import Tracer from "../lib/Tracer.svelte";
  import { melange, suivant } from "../lib/vocabulaire.ts";

  let { id }: { id: string } = $props();
  // svelte-ignore state_referenced_locally
  const s = kanas.sessions.find((x) => x.id === id)!, rang = kanas.sessions.indexOf(s);
  const lu = (k: string) => etat.appris.has(`kana:${k}`);
  const ecritDeja = (k: string) => etat.cartes.has(`kana:${k}:ecrire`);
  const reste = (g: readonly string[]) => g.filter((k) => !lu(k) || (aTracer(k) && !ecritDeja(k)));
  const premier = s.groups.findIndex((g) => g.some((k) => !lu(k)));
  const vusAvant = kanas.sessions.slice(0, rang).flatMap((x) => x.groups.flat());
  const mots = s.words.flatMap((m) => fiches[m] ?? []), paires = s.pairs.filter((p) => p.every((m) => fiches[m]));

  type Phase = "regles" | "decouvre" | "exerce" | "mots" | "fin";
  /** Une séance déjà faite se rejoue en entier. */
  let phase = $state<Phase>("regles");
  let g = $state(Math.max(0, premier));
  const groupe = $derived(s.groups[g]!);

  /** Paliers d'un signe dans cette séance : 0 entendre, 1 lire, 2 écrire, 3 su. */
  let paliers = $state<Record<string, number>>({});
  let derniers = $state.raw<string[]>([]);
  let n = $state(0);
  let choix = $state<string | null>(null);
  let vu = $state(false);
  const but = (k: string) => (aTracer(k) ? 3 : 2);
  const enJeu = $derived(groupe.flatMap((k) => ((paliers[k] ?? 0) < but(k) ? [[k, paliers[k] ?? 0] as const] : [])));
  const signe = $derived(phase === "exerce" ? suivant(enJeu, derniers) : undefined);
  const palier = $derived(signe ? (paliers[signe] ?? 0) : 0);
  // Tirage refait à chaque question, pas à chaque réponse.
  const options = $derived.by(() => { void n; const k = signe; return k && palier === 0 ? untrack(() => melange([k, ...leurresSigne(k, groupe, [...vusAvant, ...s.groups.slice(0, g).flat()], kanas.lookalikes, melange)])) : []; });

  /** Lecture des mots, puis paires à l'oreille. */
  let m = $state(0);
  const questions = [...mots.map((f) => ({ lit: f, entre: null })), ...paires.map((p) => { const f = fiches[melange(p)[0]!]!; return { lit: f, entre: p.map((x) => fiches[x]!) }; })];
  const q = $derived(phase === "mots" ? questions[m] : undefined);
  let rates = $state(0);

  $effect(() => { prepare([...s.groups.flat().map(voixKana), ...questions.map((x) => `mot:${x.lit.id}`)]); });
  // Une question à l'oreille se pose toute seule.
  $effect(() => { void n; const k = signe, p = palier; if (k && p !== 1) untrack(() => joue(voixKana(k))); });
  $effect(() => { const x = q; if (x?.entre) untrack(() => joue(`mot:${x.lit.id}`)); });

  let page = $state<HTMLElement>();
  const haut = () => page?.scrollTo(0, 0);
  let enCours = false;
  async function repond(juste: boolean) {
    if (enCours) return;
    enCours = true;
    const k = signe!, p = palier;
    if (juste && p) await etat.note({ k: "signe", signe: k, sens: p === 1 ? "lire" : "ecrire" });
    paliers[k] = Math.max(0, p + (juste ? 1 : -1));
    derniers = [...derniers, k].slice(-2);
    choix = null; vu = false; n++;
    haut();
    enCours = false;
  }
  function apresGroupe() {
    derniers = [];
    const suite = s.groups.findIndex((x, i) => i > g && (premier < 0 || reste(x).length));
    if (suite > 0) { g = suite; phase = "decouvre"; } else phase = "mots";
    haut();
  }
  $effect(() => { if (phase === "exerce" && !enJeu.length) untrack(apresGroupe); });
  function motSuivant(juste: boolean) { if (!juste) rates++; choix = null; vu = false; m++; if (m === questions.length) phase = "fin"; haut(); }
  const suite = kanas.sessions[rang + 1];
</script>

<Barre titre={s.title} retour={{ vers: "kana", nom: "Retour aux séances" }} />
<main bind:this={page}>
  {#if phase === "regles"}
    <div class="haut">
      <h2>{s.goal}</h2>
      {#each s.rules as r}<section><h3>{r.title}</h3><p><Texte t={r.text} /></p></section>{/each}
    </div>
    <div class="pied"><button class="bouton" onclick={() => { phase = "decouvre"; haut(); }}>Commencer</button><button class="lien" onclick={() => { phase = "mots"; haut(); }}>Passer aux mots</button></div>
  {:else if phase === "decouvre"}
    <div class="haut">
      <p class="discret">Groupe {g + 1} sur {s.groups.length}</p>
      <h2>Touche chaque signe et répète à voix haute</h2>
      <div class="signes">{#each groupe as k}<button class={{ actif: son.en === voixKana(k) }} onclick={() => joue(voixKana(k))}><span class="ja" lang="ja">{k}</span></button>{/each}</div>
    </div>
    <div class="pied"><button class="bouton" onclick={() => { phase = "exerce"; haut(); }}>S'entraîner</button></div>
  {:else if signe}
    {#key n}
      <div class="haut" data-tour={n} data-signe={signe} data-palier={palier}>
        <p class="discret">{groupe.length - enJeu.length} {groupe.length - enJeu.length > 1 ? "signes sus" : "signe su"} sur {groupe.length}</p>
        {#if palier === 0}
          <h2>Quel signe entends-tu&#8239;?</h2>
          <div class="sons"><Ecouter id={voixKana(signe)} quoi="ce son" lent /></div>
          <div class="signes quatre">{#each options as o}<button class={["option", choix && (o === signe ? "juste" : o === choix && "faux")]} disabled={!!choix} onclick={() => { choix = o; if (o === signe) joue(voixKana(o)); }}><span class="ja" lang="ja">{o}</span></button>{/each}</div>
          <div class="retour" aria-live="polite">
            {#if choix === signe}<p><strong class="oui">Oui.</strong></p>
            {:else if choix}
              <p><strong class="non">Non.</strong> Compare les deux sons.</p>
              <div class="compare"><p><span class="ja" lang="ja">{choix}</span> ton choix <Ecouter id={voixKana(choix)} quoi={`${choix}`} /></p><p><span class="ja" lang="ja">{signe}</span> la réponse <Ecouter id={voixKana(signe)} quoi={`${signe}`} /></p></div>
              {const d = $derived(difference(choix, signe, kanas.lookalikes))}{#if d}<p><Texte t={d} /></p>{/if}
            {/if}
          </div>
        {:else if palier === 1}
          <h2>Lis ce signe à voix haute, puis vérifie</h2>
          <p class="ja enorme" lang="ja">{signe}</p>
          {#if vu}<div class="sons"><Ecouter id={voixKana(signe)} quoi="ce son" lent /></div>{/if}
        {:else}
          <h2>Écoute, puis écris-le de mémoire, en {ecriture(signe)}</h2>
          <div class="sons"><Ecouter id={voixKana(signe)} quoi="ce son" lent /></div>
          <Tracer {signe} modele={false} fini={(e, montre) => (choix = e || montre ? "repris" : "su")} />
          {#if choix}<p aria-live="polite">{#if choix === "su"}<strong class="oui">Juste, de mémoire.</strong>{:else}Tracé jusqu'au bout. Il reviendra dans un instant, pour l'écrire d'un coup.{/if}</p>{/if}
        {/if}
      </div>
      <div class="pied">
        {#if palier === 0}{#if choix}<button class="bouton" onclick={() => repond(choix === signe)}>Suite</button>{/if}
        {:else if palier === 1}
          {#if vu}<div class="deux"><button class="bouton second" onclick={() => repond(false)}>Pas encore</button><button class="bouton" onclick={() => repond(true)}>Je l'avais</button></div>
          {:else}<button class="bouton" onclick={() => { vu = true; joue(voixKana(signe)); }}>Vérifier</button>{/if}
        {:else if choix}<button class="bouton" onclick={() => { if (choix === "su") repond(true); else { derniers = [...derniers, signe].slice(-2); choix = null; vu = false; n++; } }}>Suite</button>
        {:else}<button class="lien" onclick={() => { paliers[signe] = 3; choix = null; vu = false; n++; }}>Passer l'écriture de ce signe</button>{/if}
      </div>
    {/key}
  {:else if q}
    {#key m}
      <div class="haut" data-mot={q.lit.id}>
        <p class="discret">Mot {m + 1} sur {questions.length}</p>
        {#if q.entre}
          <h2>Quel mot entends-tu&#8239;?</h2>
          <div class="sons"><Ecouter id={`mot:${q.lit.id}`} quoi="le mot" lent /></div>
          <ul class="options">{#each q.entre as f}<li><button data-mot={f.id} class={["option", choix && (f.id === q.lit.id ? "juste" : f.id === choix && "faux")]} disabled={!!choix} onclick={() => (choix = f.id)}><span class="ja" lang="ja">{f.kana[0]}</span></button></li>{/each}</ul>
          {#if choix}
            <div class="retour" aria-live="polite"><p>{#if choix === q.lit.id}<strong class="oui">Oui.</strong>{:else}<strong class="non">Non.</strong> Écoute les deux à la suite.{/if}</p>
              {#each q.entre as f}<p class="ligne"><span class="ja" lang="ja">{f.kana[0]}</span><span>{f.fr.join("\u00a0; ")}</span><Ecouter id={`mot:${f.id}`} quoi={f.kana[0]!} lent /></p>{/each}
            </div>
          {/if}
        {:else}
          <h2>Lis ce mot à voix haute, puis vérifie</h2>
          <p class="ja enorme mot" lang="ja">{q.lit.kana[0]}</p>
          {#if vu}<p class="sens">{q.lit.fr.join("\u00a0; ")}</p><div class="sons"><Ecouter id={`mot:${q.lit.id}`} quoi="le mot" lent /></div>{/if}
        {/if}
      </div>
      <div class="pied">
        {#if q.entre}{#if choix}<button class="bouton" onclick={() => motSuivant(choix === q.lit.id)}>Suite</button>{/if}
        {:else if vu}<div class="deux"><button class="bouton second" onclick={() => motSuivant(false)}>Pas encore</button><button class="bouton" onclick={() => motSuivant(true)}>Je l'ai lu</button></div>
        {:else}<button class="bouton" onclick={() => { vu = true; joue(`mot:${q.lit.id}`); }}>Vérifier</button>{/if}
      </div>
    {/key}
  {:else}
    <div class="fin">
      <h2>{questions.length - rates} mots lus sur {questions.length}</h2>
      <p>Les signes de cette séance reviendront dans tes révisions, juste avant que tu les oublies.</p>
      {#if suite}<button class="bouton" onclick={() => va(`kana/${suite.id}`)}>Séance suivante : {suite.title}</button>{/if}
      <button class={["bouton", { second: suite }]} onclick={() => va("kana")}>Toutes les séances</button>
    </div>
  {/if}
</main>

<style>
  main { overflow-y: auto; display: flex; flex-direction: column; padding: 14px 22px calc(18px + env(safe-area-inset-bottom)); }
  main > div { width: 100%; max-width: 560px; margin-inline: auto; }
  .haut { flex: 1; display: grid; gap: 14px; align-content: start; }
  h2 { font-size: 1.35rem; line-height: 1.25; } h3 { font-size: 1.1rem; } section { display: grid; gap: 4px; }
  .signes { display: grid; grid-template-columns: repeat(auto-fit, minmax(92px, 1fr)); gap: 8px; }
  .signes.quatre { grid-template-columns: repeat(4, 1fr); } @media (max-width: 480px) { .signes.quatre { grid-template-columns: 1fr 1fr; } }
  .sons { display: flex; justify-content: center; gap: 14px; }
  .signes button { min-height: 92px; text-align: center; justify-content: center; border-radius: 14px 18px 13px 19px; background: var(--papier-2); }
  .signes .ja { font-size: 2.5rem; line-height: 1.2; white-space: nowrap; }
  .signes .actif { background: var(--mot); color: var(--papier); } .signes .juste { background: var(--juste-fond); } .signes .faux { background: var(--faux-fond); }
  .enorme { font-size: 6rem; line-height: 1.3; text-align: center; } .mot { font-size: clamp(2.4rem, 13vw, 4rem); }
  .sens { font-size: 1.4rem; font-weight: 700; text-align: center; }
  .retour, .compare { display: grid; gap: 8px; } .compare p, .ligne { display: flex; align-items: center; gap: 12px; } .compare .ja, .ligne .ja { font-size: 1.6rem; white-space: nowrap; } .compare p > :global(:last-child), .ligne > :global(:last-child) { margin-left: auto; }
  .options .ja { font-size: 1.6rem; }
  .pied { display: grid; padding-top: 16px; } .pied .lien { text-align: center; }
  .deux { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .fin { display: grid; gap: 14px; margin-block: auto; } .fin h2 { font-size: 1.7rem; }
</style>
