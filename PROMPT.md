# Application d'apprentissage du japonais

Tu vas construire avec moi une application complète pour apprendre le japonais, de zéro jusqu'à pouvoir vivre et travailler 3 mois au Japon. Le travail se fait en plusieurs phases, sur plusieurs sessions. Lis tout ce fichier avant d'agir, puis commence par la phase 0 uniquement.

## 1. Qui je suis et pourquoi

- Étudiant ingénieur, francophone, très bon niveau d'anglais. Je sais me présenter et poser quelques questions basiques en japonais, rien de plus.
- Objectif : un stage de 3 mois au Japon vers 2028. Je veux surtout savoir discuter et me débrouiller au quotidien : small talk, dire d'où je viens, comprendre ce qu'on me répond. Pas de vocabulaire d'ingénieur.
- **Je ne peux pas repérer une erreur de japonais.** C'est la contrainte la plus importante du projet : si tu écris une phrase fausse, une mauvaise lecture ou une nuance inventée, je vais l'apprendre. La justesse passe avant la quantité, et elle doit être vérifiée par des outils, pas seulement par toi.

## 2. Ce que je veux

Une application web installable (PWA), qui marche hors ligne sur téléphone, sur iPad avec stylet et sur PC Linux. Interface et explications en français. Mon PC est sous Linux et je n'ai pas de Mac : ne pars pas sur une app iOS native.

### Parcours
- **Kana** : hiragana et katakana complets (dakuten, combinaisons, petits っ, voyelles longues), lecture et écriture.
- **Tronc commun** : l'équivalent de N5, puis N4, puis N3.
- **Parcours « Discuter »** : se présenter, d'où je viens, météo, goûts, week-end, réactions et 相槌, registre poli et familier.
- **Séries thématiques** : de courtes suites de leçons indépendantes, à faire dans n'importe quel ordre une fois les bases acquises (voyage, restaurant, logement, santé, travail…). L'hôtel est l'une d'elles, 8 à 10 leçons avec le keigo utile à l'accueil. Ce n'est pas une priorité.
- Un test de placement pour sauter ce que je sais déjà.

### Volumes visés
| | V1 (N5 + N4) | V2 (jusqu'à N3 + séries) |
|---|---|---|
| Mots avec fiche complète | environ 1 500 | environ 3 500 |
| Kanji avec tracé | environ 300 | environ 650 |
| Points de grammaire | environ 150 | environ 300 |
| Leçons | environ 60 | environ 120 |
| Dialogues et histoires | 40 | 100 |

Le dictionnaire intégré contient en plus tout JMdict, consultable par recherche. Les listes JLPT ne sont pas officielles depuis 2010 : utilise une liste communautaire reconnue comme estimation et dis-le dans l'app.

### Une leçon
1. Une situation concrète, avec un court dialogue audio.
2. Le rappel et les notions nécessaires : explication claire en français, comment la phrase se construit, l'erreur typique d'un francophone, ce qui change selon le registre.
3. Un exemple guidé, étape par étape.
4. Des exercices progressifs.
5. Une correction détaillée qui explique **pourquoi** chaque mauvaise réponse est fausse, jamais seulement « incorrect ».
6. Les mots et points de grammaire rejoignent les révisions.

### Entraînements
- Révisions espacées avec l'algorithme FSRS (bibliothèque `ts-fsrs`), pour mots, kanji et grammaire. Reconnaissance et production sont deux cartes distinctes.
- Écriture des kana et kanji au doigt ou au stylet, avec contrôle de l'ordre et du sens des traits.
- Écoute : dictée, compréhension, distinction des sons proches (voyelles longues, っ, ん).
- Construction de phrases, particules, conjugaison, transformation poli/familier, traduction dans les deux sens. Accepter toutes les réponses justes, pas une seule.
- Lecture **i+1** : phrases et histoires faites de mots que je connais, avec un seul élément nouveau par phrase.
- Répétition à voix haute : écouter, s'enregistrer, comparer.
- Jeux de rôle à embranchements (izakaya, gare, voisin, collègue…).

### Tests
Un test par module, un bilan par niveau, des examens blancs au format JLPT avec chronomètre. À la fin : ce qui est acquis, ce qui ne l'est pas, et les leçons précises à revoir.

### Fiches
- **Mot** : kanji + kana + français, nature, audio, accent de hauteur si une source fiable le donne, 2 ou 3 exemples, registre, mots liés, pièges.
- **Kanji** : tracé animé, sens, lectures utiles (celles de mots que j'apprends, pas la liste brute), composants, mots.
- **Grammaire** : formation, sens, exemples, comparaison avec les formes proches.

### Règles d'affichage
- Pas de romaji, sauf quand il est vraiment utile à une explication.
- Furigana réglables : toujours, seulement sur les mots inconnus, jamais.
- Toucher un mot dans n'importe quelle phrase ouvre sa fiche.

## 3. Les décors

Chaque leçon, entraînement et test se déroule dans un lieu du Japon. Le décor remplit l'écran derrière le contenu et correspond à la situation enseignée.

Une vingtaine de lieux, par exemple : grande avenue de Tokyo la nuit sous la pluie, ruelle d'izakaya, yatai (stand de rue), konbini à 2 h du matin, temple de montagne dans la brume, salon de thé et son jardin, hall et chambre de ryokan, réception d'hôtel, quai de gare de campagne, intérieur de train, sentō, shōtengai, marché aux poissons, rue de quartier au crépuscule, festival d'été, port d'Hokkaidō sous la neige, plage d'Okinawa, librairie de Jinbōchō, salle de classe, toit d'immeuble.

**Style, déjà choisi : l'album illustré au crayon gras.** Je joins une image d'exemple à mon premier message. Elle donne le style, pas une scène à reproduire. Si tu ne la vois pas, cette description suffit :
- formes simples et rondes, immédiatement lisibles, en grands aplats ;
- aucun contour noir : les formes se détachent par la couleur, avec 2 ou 3 tons par matière ;
- bords légèrement irréguliers et grain de papier visible, comme du pastel ou du crayon gras ;
- couleurs franches et gaies, ombres douces, petites lumières jaunes chaudes ;
- composition claire en plans superposés (ciel, lointain, sujet, premier plan), avec une zone calme là où se pose le contenu.

Contraintes :
- Illustrations originales, faites dans le code (SVG avec filtres de texture, ou canvas), une seule main pour toute l'app : palette, grain et épaisseurs communs, définis une fois. Ne copie aucune œuvre, aucun studio, aucun personnage, et ne mets pas mon image d'exemple dans le dépôt.
- Même style de nuit, sous la pluie ou en intérieur : c'est là qu'il risque de casser, donc teste-le aussi sur une rue de Tokyo la nuit.
- Les filtres SVG coûtent cher sur mobile : précalcule les plans fixes en WebP au moment du build et n'anime que les petits éléments.
- Un décor vit discrètement : lumière selon l'heure réelle, pluie, vapeur, enseignes. Il respecte `prefers-reduced-motion` et ne vide pas la batterie.
- Le texte reste toujours lisible : contenu sur une surface pleine, contraste AA minimum.
- Les enseignes et panneaux portent du vrai japonais correct, vérifié comme le reste.
- Mode exploration : toucher un objet du décor donne son nom et l'ajoute à mes mots.

## 4. Ce que je ne veux pas

**Le modèle Duolingo** : mascotte, vies, gemmes, ligues, XP, série de jours culpabilisante, notifications insistantes, confettis, phrases absurdes, exercices où l'on devine sans réfléchir, grammaire jamais expliquée. La motivation vient de progrès réels : « tu peux maintenant lire cette histoire », « tu sais faire un check-in ».

**Le look généré par IA** : dégradés violets, cartes arrondies identiques partout, emojis en guise d'icônes, slogans creux, fausses polices « pinceau ». Torii, cerisiers et mont Fuji ont leur place dans certains décors, pas dans tous : le Japon montré est surtout celui du quotidien. L'interface posée sur les décors s'accorde à leur côté chaleureux, avec la rigueur d'un beau manuel : typographie soignée, vraie police japonaise, hiérarchie nette, retenue. Mignon, mais pas enfantin.

## 5. Exactitude du japonais (non négociable)

**Les faits viennent de sources, pas de ta mémoire :**
- JMdict (mots), KANJIDIC2 (kanji), KanjiVG (tracés), Tatoeba (phrases, seulement celles que tu as contrôlées).
- Lis la licence de chaque source avant usage, consigne-la dans `SOURCES.md` et affiche les crédits dans l'app. Attention : les traductions françaises de JMdict ont leurs propres ayants droit et sont incomplètes. Quand le français manque, traduis depuis l'anglais et marque l'entrée `fr_source: "generated"`.
- N'imite et ne recopie aucun manuel (Genki, Minna no Nihongo, etc.).

**Contrôles automatiques, bloquants, lancés sur tout le contenu :**
- chaque mot enseigné existe dans JMdict avec cette lecture ;
- chaque phrase est découpée par un analyseur morphologique (Sudachi ou équivalent), et ses furigana sont comparés à l'analyse ;
- chaque phrase n'emploie que des mots et de la grammaire déjà vus, plus la nouveauté annoncée ;
- chaque exercice a au moins une bonne réponse, aucun distracteur n'est lui aussi correct, et les variantes acceptables sont listées ;
- aucune référence cassée, aucun doublon, aucun audio manquant.

**Relecture indépendante :** un autre agent que l'auteur relit chaque leçon sans voir ses justifications. Il cherche le japonais grammatical mais pas naturel, le mauvais registre, l'explication fausse ou trop simplifiée. Tout désaccord non résolu va dans `REVIEW.md` et le contenu reste **hors de l'app**. N'arrondis jamais un doute en certitude.

Un bouton « signaler » sur chaque phrase me permet de noter ce qu'un Japonais ou un prof me corrigera.

**Audio :** étudie VOICEVOX en local (conditions d'utilisation et crédits par voix à vérifier) pour prégénérer les fichiers, avec la synthèse vocale du navigateur en secours. Si VOICEVOX ne peut pas tourner dans l'environnement cloud, utilise la synthèse du navigateur et prépare un script que je lancerai plus tard sur mon PC. Vérifie que la lecture prononcée est bien celle affichée.

## 6. Technique

Propose la pile en phase 0. Point de départ : TypeScript strict, Vite, React ou Svelte, IndexedDB, service worker, Vitest et Playwright.
- Le contenu est constitué de fichiers de données validés par un schéma, séparés du code. Ajouter une leçon ne demande aucune modification du code.
- Mes données d'abord en local, avec export et import. Ensuite, une petite synchronisation entre appareils, hébergeable sur mon serveur Debian en HTTPS.
- Le téléchargement initial reste léger : décors, audio et dictionnaire se chargent à la demande et se gardent hors ligne.
- Pas de compte, pas de pistage, pas d'API payante nécessaire au fonctionnement.

### Environnement
Le projet démarre dans une session cloud de Claude Code, pilotée depuis mon téléphone, sur un dépôt GitHub. Je n'aurai pas accès à mon PC avant un moment.
- La machine cloud peut être effacée : committe et pousse à chaque étape utile. Rien d'important ne reste hors du dépôt, données téléchargées comprises (ou un script qui les récupère).
- Si un domaine est bloqué, donne-moi la liste exacte à autoriser au lieu de contourner ou d'inventer les données.
- Je juge depuis un téléphone : bilans courts, captures d'écran, et une version en ligne par GitHub Pages dès la phase 2, mise à jour à chaque phase. Ne me demande jamais une commande de terminal.
- Aucun secret ni information personnelle dans le dépôt, il est public.

## 7. Agents

Tu es le chef de projet : tu tiens l'architecture, tu intègres et tu juges. En phase 0, crée ces agents dans `.claude/agents/`, avec leur modèle et leur effort dans l'en-tête :

| Agent | Rôle | Modèle | Effort |
|---|---|---|---|
| `redacteur` | écrit leçons, dialogues, exercices | sonnet | high |
| `relecteur-japonais` | relecture indépendante, ne corrige pas lui-même | opus | high |
| `decorateur` | décors | opus | high |
| `testeur` | parcourt l'app en taille téléphone et iPad, captures à l'appui | sonnet | medium |

- Délègue seulement ce qui est indépendant : modules de contenu, décors, tests. L'architecture, le design system et le moteur restent avec toi.
- 5 agents en parallèle au maximum, et jamais deux sur les mêmes fichiers.
- Les tâches mécaniques (conversion, import, comptage) se font par script, pas par agent.
- Donne à chaque agent la leçon de référence validée en phase 2, le glossaire et la liste de ce qui a déjà été enseigné.

## 8. Phases

À la fin de chaque phase : tests au vert, commit, `PROGRESS.md` à jour, bilan court, puis **arrête-toi et attends mon accord**.

- **Phase 0 – Cadrage.** Pose-moi au plus 5 questions, celles qui changent vraiment le résultat. Puis écris `SPEC.md` (dont le programme complet, leçon par leçon), `CLAUDE.md` (règles permanentes tirées de ce fichier), `PROGRESS.md` et les agents. Aucun code de l'app.
- **Phase 1 – Données.** Import des sources, licences, schémas, contrôles automatiques. Prouve que les contrôles marchent en leur soumettant des erreurs volontaires.
- **Phase 2 – Pilote.** Une seule leçon, mais finie : décor, dialogue audio, explications, exercices, écriture au stylet, fiches, révisions, hors ligne. Commence par deux décors seuls, un sanctuaire de jour et une rue de Tokyo la nuit, pour valider le style. Ensuite, propose 3 mises en page vraiment différentes de l'interface sur le même écran ; je choisis. Je teste enfin sur mon téléphone et mon iPad par le lien GitHub Pages. **Rien n'est produit en série avant mon accord sur ce pilote.**
- **Phase 3 – Moteur.** Tous les types d'exercices, révisions, tests, dictionnaire, réglages, progression.
- **Phase 4 – Contenu V1.** Un premier module entier, bilan des erreurs trouvées à la relecture, ajustement des consignes, puis les autres modules par lots.
- **Phase 5 – Décors et audio.** La série complète, cohérente avec le pilote.
- **Phase 6 – Finition.** Synchronisation, déploiement, accessibilité, performances, audit complet.
- **Phase 7 – Contenu V2.** N3 et séries thématiques.

## 9. Façon de travailler

- Dis « fait » seulement pour ce que tu as exécuté et vu fonctionner. Pour l'interface, regarde de vraies captures aux tailles téléphone et iPad.
- Aucun contenu fictif, aucun « à compléter », aucun bouton sans effet. Si le volume prévu n'est pas atteint, donne le chiffre réel.
- Si une demande de ce fichier est une mauvaise idée, dis-le et propose mieux.
- Si la session s'interrompt, `PROGRESS.md` doit suffire à reprendre sans moi.

Commence la phase 0.
