<script lang="ts">
  import { ecrit, estKanji, exemplesDe, fiches, kanji, lecons, phrases, points } from "../lib/contenu.ts";
  import Barre from "../lib/Barre.svelte";
  import Ecouter from "../lib/Ecouter.svelte";
  import { etat, ui } from "../lib/etat.svelte.ts";
  import Icone from "../lib/Icone.svelte";
  import Phrase from "../lib/Phrase.svelte";
  import { ecriture, voixKana } from "../lib/kana.ts";
  import { decompose, delais, duree, type Sens } from "../lib/revisions.ts";
  import { va } from "../lib/route.svelte.ts";
  import { joue } from "../lib/son.svelte.ts";
  import Texte from "../lib/Texte.svelte";
  import Tracer from "../lib/Tracer.svelte";

  /** Seulement les mots, sans la grammaire ni les kanji. */
  let { mots = false }: { mots?: boolean } = $props();
  let maintenant = $state(Date.now());
  let vu = $state(false);
  let faites = $state(0);
  let derniere = $state("");
  let enCours = false;
  const file = $derived(etat.file(maintenant, mots));
  const reste = $derived([...file.dues, ...file.nouvelles]);
  /** Pas deux fois de suite la même carte tant qu'il en reste une autre. */
  const id = $derived(reste.find((c) => c !== derniere) ?? reste[0]);
  const carte = $derived(id ? decompose(id) : null);
  const cle = $derived(carte?.base.slice(carte.base.indexOf(":") + 1) ?? "");
  const type = $derived(carte?.base.split(":")[0]);
  const fiche = $derived(type === "mot" ? fiches[cle] : undefined);
  const point = $derived(type === "gram" ? points.get(cle) : undefined);
  /** Un point de grammaire change d'exemple à chaque passage. */
  const phrase = $derived.by(() => {
    if (!point) return undefined;
    const ex = [...new Set([...point.examples, ...point.lecon.sentences.filter((s) => s.shows.includes(cle)).map((s) => s.id)])];
    return phrases.get(ex[(etat.cartes.get(id!)?.reps ?? 0) % ex.length]!);
  });
  const d = $derived(id ? delais(etat.cartes.get(id), maintenant, etat.options) : null);
  /** Un kanji pas encore enseigné garde sa lecture : on révise le mot, pas la devinette. */
  const enseignes = $derived(new Set(lecons.filter((l) => etat.journal.some((e) => e.k === "apprend" && e.lecon === l.id)).flatMap((l) => l.bases.flatMap((b) => (b.startsWith("kanji:") ? [b.slice(6)] : [])))));
  const aide = $derived(fiche && [...ecrit(fiche)].some((c) => estKanji(c) && !enseignes.has(c)));
  const sonDe = $derived(type === "mot" ? `mot:${cle}` : type === "kana" ? voixKana(cle) : phrase ? `phrase:${phrase.id}` : null);

  function montre() { vu = true; if (sonDe) joue(sonDe); }
  async function note(n: 1 | 2 | 3 | 4) {
    if (enCours) return; // un double toucher ne compte pas deux fois
    enCours = true;
    const c = id!;
    await etat.note({ k: "revue", carte: c, note: n });
    derniere = c;
    vu = false;
    faites++;
    maintenant = Date.now();
    enCours = false;
  }
  const QUESTIONS: Record<Sens, Record<string, string>> = {
    lire: { mot: "Que veut dire ce mot\u202f?", gram: "Que veut dire cette phrase\u202f?", kanji: "Que veut dire ce kanji\u202f?", kana: "Comment se lit ce signe\u202f? Dis-le à voix haute." },
    dire: { mot: "Comment le dis-tu en japonais\u202f?", gram: "Comment le dis-tu en japonais\u202f?" },
    ecrire: { kanji: "Écris ce kanji de mémoire.", kana: "Écoute, puis écris ce son de mémoire." },
  };
  const NOTES = [[1, "À revoir"], [2, "Difficile"], [3, "Bien"], [4, "Facile"]] as const;
</script>

<Barre titre={mots ? "Réviser mes mots" : "Révisions"} {...(mots && { retour: { vers: "mots", nom: "Retour aux mots" } })} />
<main>
  {#if !id || !carte}
    <div class="vide">
      <h2>{faites ? "C'est fini pour maintenant" : etat.appris.size ? "Rien à réviser" : "Tes révisions sont vides"}</h2>
      <p>{#if !etat.appris.size}Les mots d'une leçon arrivent ici à la fin de sa première séance.{:else if file.prochaine}Prochaine carte dans {duree(file.prochaine - maintenant)}.{:else}Tu peux augmenter le nombre de nouvelles cartes par jour dans les réglages.{/if}</p>
      <button class="bouton" onclick={() => va(mots ? "mots" : "")}>{mots ? "Retour aux mots" : "Accueil"}</button>
    </div>
  {:else}
    {#key id + faites}
      <div class="carte">
        <p class="discret">{reste.length} {reste.length > 1 ? "cartes" : "carte"}. {QUESTIONS[carte.sens][type!]}</p>
        {#if fiche}
          {#if carte.sens === "lire"}<p class="ja gros" lang="ja">{#if ecrit(fiche) !== fiche.kana[0] && (aide || vu)}<ruby>{ecrit(fiche)}<rt>{fiche.kana[0]}</rt></ruby>{:else}{ecrit(fiche)}{/if}</p>{#if vu}<p class="reponse">{fiche.fr.join(" ; ")}</p>{/if}
          {:else}<p class="reponse">{fiche.fr.join(" ; ")}</p>{#if vu}<p class="ja gros" lang="ja">{#if ecrit(fiche) !== fiche.kana[0]}<ruby>{ecrit(fiche)}<rt>{fiche.kana[0]}</rt></ruby>{:else}{ecrit(fiche)}{/if}</p>{/if}{/if}
          {#if vu}<div class="outils"><Ecouter id={`mot:${cle}`} quoi="le mot" lent /><button class="lien" onclick={() => (ui.mot = cle)}>Ouvrir la fiche</button></div>
            {#each exemplesDe(cle).slice(0, 1) as e}<p class="exemple"><Phrase phrase={e} /></p>{/each}{/if}
        {:else if phrase && point}
          {#if carte.sens === "lire"}<p class="phrase"><Phrase {phrase} /></p>{#if vu}<p class="reponse">{phrase.fr}</p>{/if}
          {:else}<p class="reponse">{phrase.fr}</p>{#if vu}<p class="phrase"><Phrase {phrase} /></p>{/if}{/if}
          {#if vu}<div class="outils"><Ecouter id={`phrase:${phrase.id}`} lent /><button class="rond" onclick={() => (ui.phrase = phrase.id)} aria-label="À propos de cette phrase"><Icone nom="drapeau" taille={22} /></button></div><p class="discret"><Texte t={point.title} /></p>{/if}
        {:else if type === "kana"}
          {#if carte.sens === "lire"}<p class="ja gros" lang="ja">{cle}</p>{#if vu}<div class="outils"><Ecouter id={voixKana(cle)} quoi="ce kana" /></div>{/if}
          {:else}<div class="outils"><Ecouter id={voixKana(cle)} quoi="ce kana" /><p class="reponse">en {ecriture(cle)}</p></div><Tracer signe={cle} modele={false} fini={() => (vu = true)} />{#if vu}<p class="ja gros" lang="ja">{cle}</p>{/if}{/if}
        {:else if kanji[cle]}
          {#if carte.sens === "lire"}<p class="ja gros" lang="ja">{cle}</p>{#if vu}<p class="reponse">{kanji[cle].fr.slice(0, 4).join(", ")}</p>{/if}
          {:else}<p class="reponse">{kanji[cle].fr.slice(0, 4).join(", ")}</p><Tracer signe={cle} modele={false} fini={() => (vu = true)} />{/if}
          {#if vu || carte.sens === "ecrire"}<p class="outils">{#each Object.values(fiches).filter((f) => ecrit(f).includes(cle)).slice(0, 3) as f}<button class="ja mot" lang="ja" onclick={() => (ui.mot = f.id)}>{#if vu}<ruby>{ecrit(f)}<rt>{f.kana[0]}</rt></ruby>{:else}{ecrit(f).replaceAll(cle, "◯")}{/if}</button>{/each}</p>{/if}
        {/if}
      </div>
    {/key}
    <div class="pied">
      {#if vu && d}<div class="notes">{#each NOTES as [n, t]}<button class={`n${n}`} onclick={() => note(n)}><strong>{t}</strong><small>{duree(d[n])}</small></button>{/each}</div>
      {:else}<button class="bouton" onclick={montre}>{carte.sens === "ecrire" ? "Je ne sais plus" : "Voir la réponse"}</button>{/if}
    </div>
  {/if}
</main>

<style>
  main { display: grid; grid-template-rows: minmax(0, 1fr) auto; }
  .carte { overflow-y: auto; display: grid; align-content: safe center; justify-items: center; gap: 14px; padding: 16px 22px; text-align: center; }
  .gros { font-size: 2.7rem; line-height: 1.7; }
  .phrase { font-size: 1.7rem; line-height: 1.95; } .exemple { font-size: 1.25rem; line-height: 1.95; }
  .reponse { font-size: 1.4rem; font-weight: 500; line-height: 1.35; max-width: 26em; }
  .outils { display: flex; align-items: center; flex-wrap: wrap; justify-content: center; gap: 10px; }
  .mot { min-height: 48px; padding: 0 10px; font-size: 1.3rem; }
  .pied { padding: 10px 14px calc(16px + env(safe-area-inset-bottom)); width: 100%; max-width: 640px; margin: auto; } .pied .bouton { width: 100%; }
  .notes { display: grid; grid-template-columns: repeat(4, 1fr); gap: 7px; }
  .notes button { min-height: 62px; display: grid; justify-items: center; align-content: center; background: var(--papier-2); border-radius: 13px 16px 12px 17px; }
  .notes strong { font-size: 1rem; } small { color: var(--encre-2); font-size: 0.95rem; }
  .n1 { background: var(--faux-fond) !important; } .n3 { background: var(--juste-fond) !important; }
  .vide { grid-row: 1 / -1; align-content: center; display: grid; gap: 14px; padding: 24px; max-width: 520px; margin: auto; } h2 { font-size: 1.7rem; line-height: 1.2; }
</style>
