<script lang="ts">
  /** Chercher un mot dans tout JMdict. Champ vide : réviser, apprendre, et la liste de ses mots. */
  import { State } from "ts-fsrs";
  import Barre from "../lib/Barre.svelte";
  import { connus, dico, ecrit, fiches } from "../lib/contenu.ts";
  import type { Entree } from "../lib/dico.ts";
  import Ecouter from "../lib/Ecouter.svelte";
  import { etat, ui } from "../lib/etat.svelte.ts";
  import { charge, dejaGarde, recherche, tape } from "../lib/recherche.svelte.ts";
  import Icone from "../lib/Icone.svelte";
  import { duree } from "../lib/revisions.ts";
  import { va } from "../lib/route.svelte.ts";

  const TETE = 40;
  let tout = $state(false);
  const mots = $derived([...etat.enCours.keys(), ...etat.mots].map((m) => fiches[m]!));
  const file = $derived(etat.file(Date.now(), true));
  const dus = $derived(file.dues.length + file.nouvelles.length);
  const cherche = $derived(recherche.tape.trim() !== "");
  const mega = Math.round(dico.reste.octets / 1e6);
  charge("courants");
  dejaGarde().then((oui) => { if (oui) charge("reste"); });
  function ou(id: string) {
    if (etat.enCours.has(id)) return "en apprentissage";
    const c = etat.cartes.get(`mot:${id}:lire`);
    return !c ? "pas encore vu" : c.state === State.Review ? `connu, revient dans ${duree(Math.max(0, c.due.getTime() - Date.now()))}` : "en cours";
  }
  /** L'écriture d'usage d'abord, puis l'autre : これ, avec 此れ à côté. */
  const formes = (e: Entree) => (e.enKana || !e.ecrits.length ? [e.lus[0]!, [...e.lus.slice(1), ...e.ecrits.slice(0, 1)].join("、")] : [e.ecrits[0]!, e.lus.join("、")]);
</script>

<Barre titre="Mots" />
<main>
  <search>
    <input type="search" aria-label="Chercher un mot" placeholder="chat, neko, ねこ, 猫" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search" value={recherche.tape} oninput={(e) => tape(e.currentTarget.value)} />
  </search>
  {#if cherche}
    {#if recherche.courants === "rate"}
      <p>Le dictionnaire n'a pas pu être chargé. Vérifie ta connexion.</p><button class="bouton second" onclick={() => charge("courants")}>Réessayer</button>
    {:else if recherche.courants !== "pret"}<p class="discret" role="status">Ouverture du dictionnaire.</p>
    {:else}
      <p class="cache" role="status">{recherche.pour === recherche.tape ? `${recherche.entrees.length} résultats` : ""}</p>
      <ul class="trouves">
        {#each recherche.entrees.map((e) => ({ ...e, formes: formes(e) })) as { formes: [premier, autre], ...e } (e.id)}
          <li>
            {#snippet mot()}<span class="ja" lang="ja">{premier}</span>{#if autre}<small class="ja" lang="ja">{autre}</small>{/if}<span class="sens" lang={e.anglais ? "en" : undefined}>{e.sens}</span>{#if e.anglais}<span class="discret ou">en anglais</span>{/if}{/snippet}
            {#if connus.has(e.id)}<button class="mot" onclick={() => (ui.mot = e.id)}>{@render mot()}<span class="fiche ou">Ouvrir la fiche</span></button>{:else}<div class="mot">{@render mot()}</div>{/if}
          </li>
        {/each}
      </ul>
      {#if !recherche.entrees.length && recherche.pour === recherche.tape}<p>Rien trouvé{recherche.reste === "pret" ? "" : " parmi les mots courants"}.</p>{/if}
      {#if recherche.reste === "absent" || recherche.reste === "rate"}
        {#if recherche.reste === "rate"}<p>Le téléchargement a échoué. Vérifie ta connexion.</p>{/if}
        <button class="bouton second" onclick={() => charge("reste")}>Chercher aussi les mots rares ({mega} Mo à télécharger)</button>
      {:else if recherche.reste === "encours"}<p class="discret" role="status">Chargement des mots rares.</p>{/if}
      <p class="discret source">Dictionnaire JMdict. Quand la traduction française manque, le sens est donné en anglais.</p>
    {/if}
  {:else}
    <ul class="faire">
      {#if etat.mots.length}
        <li><button onclick={() => va("revisions/mots")}><strong>Réviser au bon moment</strong><span>{#if dus}{dus} {dus > 1 ? "cartes" : "carte"} à revoir, juste avant l'oubli{:else}Rien pour l'instant{#if file.prochaine}, prochaine carte dans {duree(Math.max(0, file.prochaine - Date.now()))}{/if}{/if}</span><Icone nom="droite" taille={20} /></button></li>
        <li><button onclick={() => va("mots/hasard")}><strong>Test au hasard</strong><span>Des questions sur les {etat.mots.length} mots que tu as déjà</span><Icone nom="droite" taille={20} /></button></li>
      {/if}
      {#if etat.enCours.size}<li><button onclick={() => va("mots/serie")}><strong>Continuer l'apprentissage</strong><span>{etat.enCours.size} {etat.enCours.size > 1 ? "mots en cours" : "mot en cours"}</span><Icone nom="droite" taille={20} /></button></li>{/if}
      <li><button onclick={() => va("mots/apprendre")}><strong>Apprendre de nouveaux mots</strong><span>Par thème, en dehors des leçons</span><Icone nom="droite" taille={20} /></button></li>
    </ul>
    <h2>Mes mots</h2>
    {#if !mots.length}<p>Ils arrivent ici tout seuls à la fin de la première séance d'une leçon, ou quand tu apprends une série.</p>{/if}
    <ul>{#each tout ? mots : mots.slice(0, TETE) as m (m.id)}<li><button class="mot" onclick={() => (ui.mot = m.id)}><span class="ja" lang="ja">{ecrit(m)}</span>{#if ecrit(m) !== m.kana[0]}<small class="ja" lang="ja">{m.kana[0]}</small>{/if}<span class="sens">{m.fr[0]}</span><span class="discret ou">{ou(m.id)}</span></button><Ecouter id={`mot:${m.id}`} quoi="le mot" /></li>{/each}</ul>
    {#if !tout && mots.length > TETE}<button class="bouton second" onclick={() => (tout = true)}>Voir les {mots.length} mots</button>{/if}
  {/if}
</main>

<style>
  main { overflow-y: auto; padding: 12px 22px calc(24px + env(safe-area-inset-bottom)); }
  main > :global(*) { max-width: 620px; margin-inline: auto; }
  search { display: block; margin-bottom: 14px; }
  h2 { font-size: 1.3rem; margin-top: 18px; }
  .faire button { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; width: 100%; min-height: 66px; padding: 8px 0; grid-column: 1 / -1; }
  .faire strong { font-size: 1.2rem; line-height: 1.25; color: var(--mot); } .faire span { grid-row: 2; color: var(--encre-2); line-height: 1.3; } .faire :global(svg) { grid-column: 2; grid-row: 1 / 3; color: var(--encre-2); }
  main > .bouton { display: block; margin-block: 16px; }
  li { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; border-bottom: 2px dotted var(--trait); }
  .mot { display: flex; flex-wrap: wrap; column-gap: 10px; align-items: baseline; padding: 10px 0; overflow-wrap: anywhere; }
  .ja { font-size: 1.3rem; } small.ja { font-size: 1rem; color: var(--encre-2); }
  /* La police de l'app n'a que les signes des leçons : ici, celle de l'appareil, pour ne pas mélanger deux styles dans un mot. */
  .trouves .ja { font-family: "Hiragino Sans", "Noto Sans JP", sans-serif; }
  .sens, .ou { flex: 1 0 100%; line-height: 1.3; } .ou { font-size: 1rem; }
  .fiche { color: var(--mot); text-decoration: underline; text-underline-offset: 3px; }
  .source { font-size: 1rem; margin-top: 16px; }
  .cache { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
