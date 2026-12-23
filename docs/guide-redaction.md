# Guide de rédaction d'une leçon

Leçon de référence : `content/lessons/L01.json`, validée par l'utilisateur. Même structure, même ton, même densité.

## Outils

```
npm run -s cherche -- lecon L03              mots, grammaire, phrases de natifs, tout ce qui est déjà vu
npm run -s cherche -- mot 食べる              fiche d'un mot (écriture, lecture, identifiant ou français)
npm run -s cherche -- phrases "motif" 20     phrases de natifs, par expression régulière
npm run -s verifier -- L03                   contrôles bloquants sur cette leçon seule
```

## Ce que contient une leçon

- **10 à 16 phrases**, dont le dialogue (6 à 9 répliques), les exemples et les répliques du jeu de rôle. Au moins 3 viennent de Tatoeba quand c'est possible (`origin: tatoeba`, texte identique, auteur exact).
- **Une explication par point de grammaire du programme**, ni plus ni moins : `body` (comment ça se construit), `trap` (le piège du francophone), `register`. Au moins 2 phrases d'exemple par point quand la leçon le permet.
- **Un exemple guidé** de 3 à 5 étapes.
- **15 exercices** environ : 5 en séance A (choix, du sens vers la forme), 7 en séance B (au moins 2 `listen`, 2 `order`, 2 `input`), 3 répliques de jeu de rôle.
- **Un jeu de rôle** de 5 à 7 tours : même situation que le dialogue, mais pas les mêmes phrases dans le même ordre.
- **Des notes de mots** (`content/notes/Lxx.json`, `{ "id JMdict": "note" }`) là où un francophone se tromperait : nuance, usage, registre, faux ami. Une ou deux phrases. Pas de note pour ne rien dire.

Chaque phrase commence avec `"review": "pending"`. Seul le chef de projet passe à `ok`.

## Personnages

| Clé | Qui | Parle comment |
|---|---|---|
| `leo` | Léo, étudiant français, l'élève s'identifie à lui | poli, phrases courtes ; dit 私 au début |
| `yuki` | Yuki, étudiante, amie de Léo | polie avec lui jusqu'au module 5 |
| `tanaka` | M. Tanaka, professeur, la cinquantaine | poli et calme |
| `sato` | Mme Satō, voisine, la soixantaine | polie, chaleureuse, curieuse |
| `ken` | Ken, employé de bureau de l'âge de Léo, voisin d'immeuble | poli jusqu'au module 5, puis familier |
| `mori` | Mme Mori, poissonnière | polie de commerçante, directe |

Yuki est une femme, Léo un homme : la traduction française s'accorde. Un seul registre par personnage et par scène.

## Vérités apprises sur le pilote

Ces défauts ont été trouvés par la relecture. Ne les refais pas.

1. **Une règle présentée comme absolue est presque toujours fausse.** « On ne dit jamais こんにちは à un inconnu » : un natif le fait. Écris « le plus souvent », « d'ordinaire », et cherche un contre-exemple dans les phrases de natifs avant d'affirmer.
2. **Une « faute » peut être acceptable.** Avant de déclarer une réponse fausse, demande-toi si un Japonais pourrait la dire dans cette situation. 私、レオです se dit. Si oui : accepte-la, ou change l'énoncé pour l'exclure.
3. **La traduction doit être ce qu'un Français dirait à ce moment-là**, pas un calque. « Au plaisir de… » sert à se quitter, pas à se rencontrer. La même formule se traduit partout pareil.
4. **Énoncé complet.** Dis qui parle, à qui, et ce qu'on veut dire. Si deux réponses restent possibles, l'énoncé est mauvais.
5. **Réponses écrites (`input`)** : liste les variantes en kanji **et** en kana, avec et sans 私は, avec les synonymes plausibles. L'app compare sans ponctuation ni espaces.
6. **Chaque mauvaise réponse** dit pourquoi elle est fausse ici, en une ou deux phrases, sans « incorrect ». Le distracteur est une erreur qu'un francophone ferait vraiment.
7. **あなた** ne s'emploie pas pour s'adresser à quelqu'un dont on connaît le nom. Personne ne le dit dans les dialogues.
8. Un étranger qui parle bien reste poli : pas d'impératif, pas de familier avec un aîné ou un inconnu.
9. **N'enseigne pas une nuance que tu ne peux pas appuyer.** Pas de source, pas de nuance.

## Vocabulaire et grammaire

Seulement ce que `cherche -- lecon` liste comme déjà vu ou nouveau. **Emploie en contexte autant de mots nouveaux que le naturel le permet**, au moins un tiers ; les autres vivent dans leurs fiches et les révisions. Ne tords jamais une phrase pour caser un mot. Si une phrase naturelle demande une forme pas encore vue, change de phrase.

Un mot qui a plusieurs lectures ou sens : vérifie que l'identifiant est le bon (人 lu ひと ou にん, 何 lu なに ou なん).

## Langue des explications

- Tutoiement, phrases courtes, vocabulaire courant. Un terme de grammaire seulement s'il aide, et expliqué.
- Pas de romaji, sauf pour une prononciation trompeuse (は lu « wa »).
- Guillemets « », apostrophe droite. Le japonais s'écrit tel quel dans le texte, sans lecture : l'app l'ajoute.
- Pas de ton enfantin, de félicitations, de slogan ni d'emoji.
- `refs` : pages réellement consultées (imabi.org, guidetojapanese.org, www.tofugu.com, www.jpf.go.jp). Ouvre-les avec `curl -sL` et vérifie qu'elles parlent du point. Ne recopie rien.

## Traductions des mots

Relis le français de chaque mot nouveau contre l'anglais (`cherche -- lecon`). L'élève voit cette traduction en révision. Si elle est fausse, trompeuse, trop longue ou mal ordonnée, propose une correction dans le fichier que ta consigne indique : `{ "id": "nouvelle traduction" }`, sens les plus utiles d'abord, séparés par des points-virgules.
