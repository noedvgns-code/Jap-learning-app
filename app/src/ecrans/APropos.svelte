<script lang="ts">
  /** Ce qu'est l'app, comment elle est faite, ce qui est gratuit, à qui on doit le contenu. */
  import Barre from "../lib/Barre.svelte";
  import { payant, prix } from "../lib/acces.ts";
  import { lienAvis } from "../lib/avis.ts";
  import { lecons, modules, offre, phrases, site } from "../lib/contenu.ts";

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

  const libres = modules.filter((m) => !payant(offre, m.id)).map((m) => m.id);
  const lesLibres = lecons.filter((l) => libres.includes(l.module)).length, lesAutres = lecons.length - lesLibres;
</script>

<Barre titre="À propos" />
<main>
  <section>
    <h2>{site.nom}</h2>
    <p><span class="ja" lang="ja">小道</span>, <em>komichi</em>, veut dire «&nbsp;petit chemin&nbsp;». L'app t'apprend le japonais à partir de zéro, en français, avec des scènes de la vie au Japon.</p>
    <p>Pas de compte, pas de publicité, pas de pistage. Tes progrès restent sur ton appareil.</p>
  </section>

  <section>
    <h2>Comment elle est faite</h2>
    <p><strong>Les leçons sont écrites par une IA</strong> à partir des sources ci-dessous, contrôlées par des outils, puis relues par une seconde IA. <strong>Aucun natif ne les a encore relues.</strong> Les voix sont des voix de synthèse.</p>
    <p>Une erreur reste donc possible. Si une phrase te semble fausse, touche le petit drapeau à côté d'elle&nbsp;: elle sera notée dans tes réglages, d'où tu pourras la partager.</p>
  </section>

  <section>
    <h2>Gratuit et payant</h2>
    <p>Pour l'instant, tout est ouvert et rien n'est en vente. Voici ce qui est prévu.</p>
    <p><strong>Gratuit&nbsp;:</strong> les {lesLibres} premières leçons, les kana, le dictionnaire, le vocabulaire par thème et les révisions.</p>
    <p><strong>Payant plus tard&nbsp;:</strong> les leçons suivantes ({lesAutres} aujourd'hui) avec leurs tests, histoires et scènes, et celles qui s'ajouteront. {prix(offre)}, un seul paiement, sans abonnement.</p>
  </section>

  {#if site.avis || site.don}
    <section>
      <h2>Aider le projet</h2>
      <div class="boutons">
        {#if site.avis}<a class="bouton" href={lienAvis(site.avis, site.nom)}>Envoyer un avis</a>{/if}
        {#if site.don}<a class="bouton second" href={site.don} target="_blank" rel="noreferrer">Faire un don</a>{/if}
      </div>
      {#if site.avis}<p class="discret">Ton application de messagerie s'ouvre avec un message prêt à compléter.</p>{/if}
    </section>
  {/if}

  <section>
    <h2>D'où vient le contenu</h2>
    <p>Les niveaux JLPT sont des estimations.</p>
    <ul class="credits">{#each CREDITS as [quoi, qui, url, licence]}<li><strong>{quoi}</strong><span>{qui}, <a href={url} target="_blank" rel="noreferrer">{licence}</a></span></li>{/each}
      {#if auteurs.length}<li><strong>Phrases de natifs</strong><span>{auteurs.join(", ")}, sur <a href="https://tatoeba.org" target="_blank" rel="noreferrer">Tatoeba, CC BY 2.0 FR</a></span></li>{/if}</ul>
    <p class="discret">Les données dérivées de ces sources sont partagées sous licence CC BY-SA 4.0. Les voix ne peuvent être réutilisées qu'en respectant les conditions de VOICEVOX Nemo.</p>
  </section>
</main>

<style>
  main { overflow-y: auto; padding: 14px 22px calc(30px + env(safe-area-inset-bottom)); }
  section { display: grid; gap: 10px; max-width: 620px; margin: 0 auto 26px; }
  h2 { font-size: 1.2rem; font-weight: 700; }
  .boutons { display: flex; flex-wrap: wrap; gap: 10px; } .boutons > * { flex: 1; text-decoration: none; }
  li { display: grid; padding: 6px 0; }
</style>
