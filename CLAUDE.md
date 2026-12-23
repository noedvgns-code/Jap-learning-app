# Règles permanentes du projet

Application web (PWA) pour apprendre le japonais, pour un étudiant francophone qui part de zéro.
Demande d'origine : `PROMPT.md`. Conception : `SPEC.md`. État et reprise : `PROGRESS.md`, **à lire en premier**.

## La règle qui passe avant les autres

L'utilisateur ne peut pas repérer une erreur de japonais. Une phrase fausse sera apprise.
- Les faits (mots, lectures, kanji, tracés) viennent des sources importées, jamais de la mémoire.
- Un doute n'est jamais arrondi en certitude : le contenu va dans `REVIEW.md` et reste hors de l'app.
- Moins de contenu juste vaut mieux que plus de contenu douteux.
- Ne jamais affaiblir, contourner ou désactiver un contrôle pour faire passer du contenu.
- Sudachi et VOICEVOX se trompent aussi (辛い料理 lu つらい). La lecture est écrite dans le contenu ; tout écart s'examine.
- Ne recopier ni imiter aucun manuel.

## Travail

- Avancer phase par phase (`PROMPT.md` §8). En fin de phase : tests au vert, commit, `PROGRESS.md` à jour, bilan court, puis **s'arrêter et attendre l'accord**.
- Rien en série avant l'accord sur le pilote de la phase 2.
- Dire « fait » seulement pour ce qui a été exécuté et vu fonctionner. Pour l'interface : captures aux tailles téléphone et iPad.
- Aucun contenu fictif, aucun « à compléter », aucun bouton sans effet. Donner les chiffres réels.
- Si une demande est une mauvaise idée, le dire et proposer mieux.
- La machine cloud peut être effacée : committer et pousser à chaque étape utile.
- Domaine bloqué : donner la liste exacte à autoriser, ne pas inventer les données.

## Communication

- En français, bilans courts, lisibles sur téléphone, captures à l'appui.
- Ne jamais demander une commande de terminal à l'utilisateur.

## Dépôt public

- Aucun secret, nom, adresse ou information personnelle.
- Ne jamais y mettre l'image d'exemple de décor fournie par l'utilisateur.
- Toute source : licence lue, consignée dans `SOURCES.md`, créditée dans l'app.

## Contenu et code

- Le contenu est fait de données validées par un schéma, dans `content/`. Ajouter une leçon ne modifie pas le code.
- TypeScript strict. Python seulement dans `pipeline/`.
- Conversion, import, comptage : par script, jamais par agent.
- Furigana réglables, romaji seulement s'il sert une explication, fiche au toucher sur chaque mot.
- Chaque mauvaise réponse a son explication.

## Design

- Décors : album au crayon gras, sans contour noir, palette et grain communs définis une seule fois.
- Contenu sur surface pleine, contraste AA, `prefers-reduced-motion` respecté.
- Bannis : mascotte, vies, gemmes, XP, séries de jours, confettis, notifications insistantes, dégradés violets, cartes arrondies partout, emojis en guise d'icônes, slogans creux, polices « pinceau ».

## Agents (`.claude/agents/`)

- `redacteur`, `relecteur-japonais`, `decorateur`, `testeur`. 5 en parallèle au plus, jamais deux sur les mêmes fichiers.
- Architecture, design system et moteur restent au chef de projet.
- À fournir à chaque agent : la leçon de référence, le glossaire et la liste de ce qui a déjà été enseigné.
- Le relecteur ne reçoit jamais les justifications de l'auteur.
