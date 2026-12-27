<script lang="ts">
  import { va } from "../lib/route.svelte.ts";
  import Barre from "../lib/Barre.svelte";
  import { phrases } from "../lib/contenu.ts";
  import { etat, type Reglages } from "../lib/etat.svelte.ts";

  const CHOIX = [
    ["lectures", "Lectures au-dessus des kanji", [["toujours", "Toujours"], ["inconnus", "Mots inconnus"], ["jamais", "Jamais"]], "«\u00a0Mots inconnus\u00a0» cache la lecture des mots que tes révisions tiennent pour acquis."],
    ["lumiere", "Lumière", [["auto", "Selon l'heure"], ["jour", "Jour"], ["nuit", "Nuit"]], ""],
    ["romaji", "Lettres latines dans la table des kana", [[true, "Oui"], [false, "Non"]], ""],
    ["parJour", "Nouvelles cartes par jour", [[5, "5"], [10, "10"], [15, "15"], [20, "20"]], "À 10, les mots d'une leçon s'étalent sur quelques jours."],
    ["retention", "Ce que tu veux retenir", [[0.85, "85 %"], [0.9, "90 %"], [0.95, "95 %"]], "Plus c'est haut, plus les cartes reviennent souvent."],
  ] as const satisfies readonly (readonly [keyof Reglages, string, readonly (readonly [Reglages[keyof Reglages], string])[], string])[];

  const CREDITS = [
    ["Mots et kanji", "JMdict et KANJIDIC2, Electronic Dictionary Research and Development Group", "https://www.edrdg.org/edrdg/licence.html", "CC BY-SA 4.0"],
    ["Traductions françaises de JMdict", "Jean-Marc Desperrier ; projet d'internationalisation de JMdict", "https://www.edrdg.org/wwwjdic/wwwjdicinf.html", "avec JMdict"],
    ["Sens français des kanji", "Alain Thierion", "https://www.edrdg.org/wiki/index.php/KANJIDIC_Project", "avec KANJIDIC2"],
    ["Tracés", "KanjiVG, Ulrich Apel", "https://kanjivg.tagaini.net", "CC BY-SA 3.0"],
    ["Mise en forme des dictionnaires", "jmdict-simplified, scriptin", "https://github.com/scriptin/jmdict-simplified", "CC BY-SA 4.0"],
    ["Niveaux estimés, non officiels", "Jonathan Waller, JLPT Resources ; stephenmk", "http://www.tanos.co.uk/jlpt/", "CC BY"],
    ["Voix", "VOICEVOX Nemo", "https://voicevox.hiroshiba.jp/nemo/term/", "conditions d'usage"],
    ["Écriture japonaise", "Klee One, The Klee Project Authors", "https://github.com/fontworks-fonts/Klee", "SIL OFL 1.1"],
    ["Écriture française", "Alegreya Sans, The Alegreya Sans Project Authors", "https://github.com/huertatipografica/Alegreya-Sans", "SIL OFL 1.1"],
    ["Enseignes des décors", "Zen Maru Gothic, The Zen Project Authors", "https://github.com/googlefonts/zen-marugothic", "SIL OFL 1.1"],
  ] as const;
  const auteurs = [...new Set([...phrases.values()].flatMap((p) => (p.origin.type === "tatoeba" ? [p.origin.author] : [])))];

  let message = $state("");
  let erreur = $state(false);
  const dis = (m: string, e = false) => { message = m; erreur = e; };
  const installee = matchMedia("(display-mode: standalone)").matches;

  async function exporte() {
    const f = new File([etat.exporte()], `japonais-${new Date().toISOString().slice(0, 10)}.json`, { type: "application/json" });
    if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); dis("Sauvegarde transmise."); } catch (e) { if ((e as Error).name !== "AbortError") telecharge(f); } }
    else telecharge(f);
  }
  function telecharge(f: File) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(f); a.download = f.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10e3);
    dis("Sauvegarde téléchargée.");
  }
  async function importe(e: Event & { currentTarget: HTMLInputElement }) {
    const champ = e.currentTarget, f = champ.files?.[0];
    if (!f) return;
    try { const n = await etat.importe(await f.text()); dis(n ? `${n} entrées ajoutées. Rien n'a été effacé.` : "Tout était déjà là."); }
    catch { dis("Ce fichier n'est pas une sauvegarde de l'app. Rien n'a changé.", true); }
    champ.value = "";
  }
  async function partageDoutes() {
    const texte = etat.signalements.map((s) => `${s.texte}${s.remarque ? `\n${s.remarque}` : ""}`).join("\n\n");
    try { if (navigator.share) await navigator.share({ text: texte }); else { await navigator.clipboard.writeText(texte); dis("Liste copiée."); } } catch (e) { if ((e as Error).name !== "AbortError") dis("Le partage n'a pas marché.", true); }
  }
</script>

<Barre titre="Réglages" />
<main>
  {#each CHOIX as [cle, titre, options, aide]}
    <fieldset>
      <legend>{titre}</legend>
      <div class="options">{#each options as [v, t]}<label><input type="radio" name={cle} checked={etat.reglages[cle] === v} onchange={() => etat.regle({ [cle]: v })} /><span>{t}</span></label>{/each}</div>
      {#if aide}<p class="discret">{aide}</p>{/if}
    </fieldset>
  {/each}

  <section>
    <h2>Trouver où commencer</h2>
    <p>Un test court te dit par quelle leçon commencer, et ce que tu peux sauter.</p>
    <div class="boutons"><button class="bouton second" onclick={() => va("placement")}>Ouvrir le test de placement</button></div>
  </section>

  <section>
    <h2>Mes progrès</h2>
    <p>Ils restent sur cet appareil, sans compte. Enregistre une copie de temps en temps, ou pour passer du téléphone à l'iPad&nbsp;: importer ajoute ce qui manque, sans rien effacer.</p>
    <div class="boutons"><button class="bouton second" onclick={exporte}>Exporter</button><label class="bouton second">Importer<input type="file" accept="application/json,.json" onchange={importe} /></label></div>
    <p class={erreur ? "non" : "oui"} role="status">{message}</p>
  </section>

  <section>
    <h2>Phrases signalées</h2>
    {#if etat.signalements.length}
      <ul>{#each etat.signalements as s (s.id)}<li><div><p class="ja" lang="ja">{s.texte}</p>{#if s.remarque}<p class="discret">{s.remarque}</p>{/if}</div><button class="lien" onclick={() => etat.note({ k: "retire", cible: s.id })}>Retirer</button></li>{/each}</ul>
      <button class="bouton second" onclick={partageDoutes}>Partager la liste</button>
    {:else}<p>Aucune. Le petit drapeau à côté d'une phrase sert à noter un doute, pour le montrer à un natif.</p>{/if}
  </section>

  {#if !installee}
    <section>
      <h2>Installer l'app</h2>
      <p>Sur iPhone ou iPad, dans Safari&nbsp;: bouton Partager, puis «&nbsp;Sur l'écran d'accueil&nbsp;». Sur Android, dans Chrome&nbsp;: menu, puis «&nbsp;Installer l'application&nbsp;». L'app s'ouvre alors en plein écran, même sans connexion, et tes progrès sont mieux protégés.</p>
    </section>
  {/if}

  <section>
    <h2>D'où vient le contenu</h2>
    <p>Les leçons sont écrites par une IA à partir des sources ci-dessous, contrôlées par des outils, puis relues par une seconde IA. Aucun natif ne les a relues. Les niveaux JLPT sont des estimations.</p>
    <ul class="credits">{#each CREDITS as [quoi, qui, url, licence]}<li><strong>{quoi}</strong><span>{qui}, <a href={url} target="_blank" rel="noreferrer">{licence}</a></span></li>{/each}
      {#if auteurs.length}<li><strong>Phrases de natifs</strong><span>{auteurs.join(", ")}, sur <a href="https://tatoeba.org" target="_blank" rel="noreferrer">Tatoeba, CC BY 2.0 FR</a></span></li>{/if}</ul>
    <p class="discret">Les données dérivées de ces sources sont partagées sous licence CC BY-SA 4.0. Les voix ne peuvent être réutilisées qu'en respectant les conditions de VOICEVOX Nemo.</p>
  </section>
</main>

<style>
  main { overflow-y: auto; padding: 14px 22px calc(30px + env(safe-area-inset-bottom)); }
  main > * { max-width: 620px; margin: 0 auto 26px; }
  fieldset { border: 0; padding: 0; } legend, h2 { font-size: 1.2rem; font-weight: 700; padding: 0; margin-bottom: 8px; }
  .options { display: flex; flex-wrap: wrap; gap: 7px; }
  .options label { position: relative; flex: 1 1 auto; }
  .options input { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; margin: 0; cursor: pointer; }
  .options span { display: grid; place-items: center; min-height: 48px; padding: 6px 14px; background: var(--papier-2); border-radius: 13px 16px 12px 17px; }
  .options input:checked + span { background: var(--mot); color: var(--papier); font-weight: 700; }
  .options input:focus-visible + span { outline: 3px solid var(--mot); outline-offset: 2px; }
  fieldset p { margin-top: 6px; }
  section { display: grid; gap: 10px; } h2 { margin: 0; }
  .boutons { display: flex; gap: 10px; } .boutons > * { flex: 1; position: relative; } .boutons input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
  li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 10px; align-items: center; padding: 6px 0; }
  .credits li { grid-template-columns: minmax(0, 1fr); gap: 0; }
</style>
