# Avancement

**Pilote validé par l'utilisateur. Production autorisée. Les modules 1 à 4 (leçons 1 à 24), leurs quatre tests, six petites histoires, une première scène à embranchements, l'écran de progression, les séances de kana, les sons proches, le test de placement, le vocabulaire par thème et le dictionnaire complet sont en ligne.** Suite : module 5, quatre autres scènes, bilans de niveau, animations des décors.

**Questions à l'utilisateur : dans `questions.md`, jamais dans la conversation.** Il répond quand il peut ; on avance avec le choix par défaut écrit sous chaque question.

## Komichi : partager, puis vendre

Décidé le 28 décembre 2026. Conception : `docs/superpowers/specs/2026-12-28-komichi-phase-1-design.md`.

- **Offre** (`content/offre.json`, lue seulement par `app/src/lib/acces.ts`) : module 1, kana, sons proches, dictionnaire, vocabulaire par thème, révisions et placement gratuits. Modules 2 à 10 et tout ce qui suivra : 5 €, une seule fois. **Un module absent de la liste est payant d'office.** Pour l'instant rien n'est verrouillé ni en vente.
- **Nom et contacts** : `content/site.json`. `avis` et `don` sont vides : leurs boutons restent cachés jusqu'à ce que l'utilisateur donne les adresses.
- **Ne jamais changer** la base `japonais` ni le champ `app: "japonais"` des sauvegardes.
- **Public visé d'abord : TikTok.** Le navigateur interne de TikTok et d'Instagram est reconnu (`app/src/lib/navigateur.ts`) et l'accueil invite à en sortir. Pas de store pour l'instant : app installable depuis le site, Play Store envisagé ensuite. Un domaine court est conseillé avant la première vidéo.
- **Image de partage** : `npx tsx decors/partage.ts`.
- **Cloudflare** : `wrangler.jsonc` est prêt. L'utilisateur crée le compte et y relie le dépôt (commande de construction `npm run build`, projet nommé `komichi`, branche `main` seule). Ensuite : mettre la nouvelle adresse dans `content/site.json`, puis faire proposer l'export et le renvoi par l'ancienne adresse. Ne partager largement qu'après ce changement.
- **Phase 2, à prévoir** : le test de placement se sert des tests des modules payants, il lui faudra quelques questions gratuites ; ceux qui ont déjà fait des leçons payantes pendant l'essai ne doivent pas perdre leurs révisions ; le service worker télécharge aujourd'hui tous les paquets ; les traductions `jmdict` sont aussi dans le dictionnaire gratuit.

## État

- **Leçons** : 24 publiées sur 60. Chaque leçon a eu au moins deux relectures indépendantes, la seconde après corrections. Aucun natif n'a relu.
- **Accueil** : leçon à reprendre, révisions, outils, toutes les leçons par module, capacités acquises, modules en préparation.
- **Contenu à la demande** : un sommaire à l'ouverture, un paquet par leçon. JavaScript de départ : environ 155 Ko compressés.
- **Dictée** (« Écouter ») : phrases des scènes déjà ouvertes, écart montré kana par kana, cause nommée (voyelle longue, っ, ん, particule). Puis répétition à voix haute : on s'enregistre et on compare à l'oreille, rien n'est gardé.
- **Test de module** (`content/tests/M1.json` à `M4.json`, écran `Test`) : 18 questions sur des phrases nouvelles, 3 par leçon. Une seule réponse, aucun corrigé en route ; à la fin, corrigé et leçons à revoir. Une réponse inconnue de l'app se tranche par l'élève (« J'avais juste »). Sert aussi à sauter des leçons connues.
- **Dictionnaire** (écran « Mots ») : tout JMdict, 219 543 entrées. Les 22 685 mots courants (0,7 Mo) à l'ouverture, le reste (6,7 Mo) sur demande, gardés hors ligne. 15 417 entrées en français, les autres en anglais, signalé. Fichiers produits par `npm run dictionnaire`, à relancer après `build_data.py` quand `french.json` change.
- **Vocabulaire hors leçons** (écran « Mots ») : 1 677 mots en 26 thèmes (`content/themes.json`, `content/vocabulaire.json`), 1 561 avec une phrase de natif. Séries de 8 : découverte (mot, sens, exemple, voix), puis quatre exercices par mot (sens, oreille, retrouver le mot, le dire de mémoire). Un mot réussi rejoint les révisions comme ceux des leçons. Aussi : « Réviser au bon moment » (FSRS, mots seulement) et « Test au hasard » (tous, derniers, « Ceux que j'oublie », par leçon) ; une erreur fait revenir le mot plus tôt.
- **Produire du vocabulaire** : `pipeline/exemples.py candidats dossier`, choix des phrases par agents (`res*.jsonl`), relecture (`corr*.jsonl`), `pipeline/exemples.py integre dossier`, seconde relecture, puis `review: ok`. Le japonais ne reste jamais dans une traduction (elle sert de question) : il passe dans `note`.
- **Séances de kana** (écran « Lire et écrire les kana », `content/kana.json`) : 9 séances. Chaque signe s'entend, se lit, puis s'écrit de mémoire (les 92 signes simples) ; viennent ensuite de vrais mots et des paires à l'oreille. Les signes sus rejoignent les révisions. Contrôles K01 à K04 (`checks/kana.ts`).
- **Petites histoires** (`content/stories/`, six publiées, écran `Histoire`) : tout est connu à la leçon `after`, sauf quelques mots annoncés. Lecture suivie, français passage par passage, questions, mots nouveaux ajoutables aux révisions. L'accueil dit combien de mots l'élève connaît déjà. Contrôles H01 à H03. Règles d'écriture : `docs/guide-redaction.md`.
- **Scènes à embranchements** (`content/encounters/`, écran `Rencontre`, route `#/scene/J01`) : l'élève joue Léo ; toutes les répliques sont du bon japonais, chacune mène ailleurs, une note dit ce qu'elle fait à l'autre. Les fins vues sont comptées. Contrôles J01 (pas de boucle, pas d'étape perdue, deux fins et deux choix au moins) et J02. Règles d'écriture : `docs/guide-redaction.md`.
- **Sons proches** (« Écouter », `content/sons.json`, écran `Sons`) : 44 paires de vrais mots en cinq familles (voyelle longue, っ, ん, h, つ et す). On entend un mot, on choisit entre deux ; un mot manqué revient à la série suivante. Contrôles P01 et P02 : la paire ne diffère que par le son annoncé.
- **Où tu en es** (écran `Progres`, calculs dans `app/src/lib/progres.ts`) : mots, kana, kanji et formes, solides ou en cours ; révisions des sept prochains jours ; ce qui a été oublié au moins deux fois ; leçons où un quart des dernières réponses étaient fausses. Aucun point, aucune série.
- **Moteur en place** : choix, réponse écrite, remise en ordre, compréhension orale, jeu de rôle, écriture au doigt, révisions FSRS, export et import.
- **Test de placement** (écran `Placement`, calculs dans `app/src/lib/placement.ts`) : un signe par séance de kana, puis deux questions par leçon tirées des tests de module, jusqu'à trois erreurs dans un module. Dit où commencer, quoi relire, et propose d'ajouter les mots sus aux révisions. Accessible depuis l'accueil tant qu'aucune leçon n'est finie, et toujours depuis les réglages.
- **Moteur à faire** : tests de niveau, synchronisation.
- **Décors** : les 21 lieux sont dessinés, 4 plans, moins de 400 Ko par format.
- **Audio** : 3 911 fichiers VOICEVOX Nemo, lecture contrôlée. Une question monte, un écho retombe (`content/accents.json`, « retombe »). Un mot écrit en kana qui a un jumeau (はし, pont ou baguettes) reçoit son accent à la main : le contrôle compare les sons, pas la hauteur. **Aucun humain n'a vérifié l'intonation.**
- **Tests** : unitaires (`npm test`, `npm run test:pipeline`), parcours simulés sur téléphone et iPad, où chaque leçon est jouée en entier (`npm run build`, puis `npm run parcours`).
- **Site** : `.github/workflows/pages.yml` publie depuis `main`.

## Publier

- L'utilisateur a demandé le 27 décembre 2026 de publier à la fin de chaque lot, sans redemander. Un lot se publie relu deux fois, tous les tests au vert.
- **Avant de commencer et avant de publier : `git fetch origin main` et lire ce qui a changé.** Le 27 décembre, deux sessions ont écrit le module 4 en parallèle. La version en ligne a été gardée. L'autre est dans l'historique, commit `f72dfcb` : une seconde version des leçons 19 à 24 et du test 3, l'histoire « Rendez-vous à six heures » et le jeu de rôle « Tu es libre ce week-end ? », relus deux fois mais dans un autre format. Ces deux derniers peuvent resservir : l'histoire doit faire revenir chaque mot nouveau deux fois, le jeu de rôle avoir un premier choix qui change la suite.

## Produire une leçon

1. `redacteur` : `docs/guide-redaction.md`, `npm run cherche`. Leçon, notes, traductions proposées.
2. `npm run relecture -- Lxx dossier`, puis `relecteur-japonais` : exercices à l'aveugle, puis tout le reste.
3. Le rédacteur corrige. Une seconde relecture, par un autre agent, porte sur la version corrigée.
4. Le chef de projet relit, passe `review` à `ok`, lance `npm run audio`, `npm run police`, ajoute la leçon à `content/published.json`.

Pour travailler sur une leçon non publiée : `BROUILLONS=1 npm run build`. Après un changement de texte : `npm run police`, sinon un test échoue.

## Fait en phase 1

- **Sources** : 12 fichiers importés par script, épinglés par empreinte. Licences dans `SOURCES.md`.
- **Extraits** (`data/`) : 3 184 mots, 1 506 kanji, tracés des kana et des kanji (sauf 々), 115 061 phrases de natifs déclarés, dont 16 448 avec une traduction française.
- **Programme** (`content/programme.json`, produit par script) : 60 leçons, 1 656 mots tous traduits, 300 kanji dont 100 à écrire, 168 points de grammaire. Le script refuse un mot introuvable, ambigu, doublé ou oublié.
- **Grammaire** : 161 formes détectables, chacune avec au moins 2 phrases de natifs lues et vérifiées par un test. 7 points sans forme repérable. **Les explications ne sont pas écrites.**
- **Contrôles** (`npm run verifier`) : 27 codes d'erreur, chacun prouvé par des erreurs volontaires, toutes attrapées ; une leçon juste passe sans alerte.
- **Automatisation** : contrôles à chaque envoi, vérification mensuelle de JMdict.

## Trouvé en route

- La liste JLPT reliait 15 mots à la mauvaise entrée du dictionnaire (コップ → « flic »). Corrigé et documenté.
- Cinq points de base manquaient au programme : や・など, adverbes en く/に, くらい, のが・のは, らしい. Ajoutés.
- Un mot grammatical jamais enseigné (ばかり, べき…) pouvait passer en silence. Le contrôle G04 le bloque.

## Limites connues

- Les contrôles vérifient lectures, mots, progression, réponses et audio. Ils **ne jugent pas** si une phrase est naturelle ni si une explication est juste : c'est le travail du relecteur.
- Ils ne distinguent pas les sens d'une même particule (で de lieu ou de cause) : à contrôler à la relecture.
- Certains détecteurs sont volontairement larges. Une fausse alerte se corrige dans `content/grammar.json`, avec un test.

## Codes des contrôles

| Code | Refuse |
|---|---|
| S01 | donnée mal formée |
| M01, M02 | mot absent de JMdict ; mot ou lecture qui ne correspond pas à l'entrée |
| F01 à F06 | lecture différente de l'analyse ; kanji sans lecture ; mot coupé en deux ; lecture fausse dans un texte ; nombre mal lu ; 何 lu なん devant を, が, に ou も |
| V01, V02 | mot pas encore vu ; mot sans fiche |
| G01 à G04 | grammaire pas encore vue ; point non illustré ; point non expliqué ; mot grammatical non identifié |
| E01 à E05 | pas de bonne réponse ; fausse réponse acceptable ou double ; explication absente ; particules interchangeables ; morceaux incohérents |
| A01, A02, A04 | audio absent ; audio qui dit autre chose ; phrase dite par deux personnages |
| W01 à W04 | vocabulaire : mot en double, inconnu ou sans traduction ; exemple qui ne contient pas le mot ; thème inconnu ; même phrase écrite de deux façons |
| K01 à K04 | kana : signe enseigné deux fois ; mot inconnu ; mot qui demande un signe pas encore vu ; paire au même son |
| H01 à H03 | histoire : deux mots nouveaux dans une phrase ; mot nouveau déjà enseigné, sans traduction ou lu moins de deux fois ; phrase absente du texte, ou histoire publiée avant sa leçon |
| P01, P02 | sons proches : mot sans fiche ou sans traduction ; paire qui diffère par autre chose que le son annoncé |
| I01 à I03 | référence cassée ; doublon ; phrase Tatoeba modifiée ou mal créditée |
| T01 | question hors du module ; moins de deux questions sur une leçon ; test publié avant ses leçons |
| R01, X01 | contenu publié sans relecture ; exception devenue inutile |

## Notes de reprise

- Préparer la machine : `python3 -m venv .venv`, `pip install -r pipeline/requirements.txt`, `npm ci`, `npm run sources`.
- `content/forms.json` choisit l'écriture et la lecture montrées en premier (四 よん, 二十歳), parmi celles du dictionnaire.
- Après un changement de `content/words-by-lesson.txt` ou `content/programme.txt` : `pipeline/programme.py`, puis `pipeline/build_data.py`. Après un changement de grammaire : `pipeline/grammar_evidence.py`.
- Domaines ajoutés à l'environnement cloud : `www.edrdg.org`, `tatoeba.org`, `downloads.tatoeba.org`, `voicevox.hiroshiba.jp`, `noedvgns-code.github.io`, `imabi.org`, `guidetojapanese.org`, `www.tofugu.com`, `www.jpf.go.jp`.
- VOICEVOX, combinaison qui marche : `voicevox_core` 0.17.1 (wheel Linux), `voicevox_onnxruntime` 1.23.2, modèles de `VOICEVOX/voicevox_vvm`, dictionnaire Open JTalk 1.11 de `r9y9/open_jtalk`. Le cœur 0.16.4 refuse les modèles actuels. Lecture imposée avec `create_audio_query_from_kana`.
- L'API GitHub est refusée pour les dépôts tiers ; les téléchargements directs et `git clone` passent.

## Questions ouvertes

- Licence écrite des traductions françaises de JMdict : non trouvée (voir `SOURCES.md`).
- Fiabilité de Kanjium pour l'accent de hauteur.
