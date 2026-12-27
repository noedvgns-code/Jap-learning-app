# Guide de rédaction d'une leçon

Leçon de référence : `content/lessons/L01.json`, validée par l'utilisateur. Même structure, même ton, même densité.

## Outils

```
npm run -s cherche -- lecon L03              mots, grammaire, phrases de natifs, tout ce qui est déjà vu
npm run -s cherche -- mot 食べる              fiche d'un mot (écriture, lecture, identifiant ou français)
npm run -s cherche -- phrases "motif" 20     phrases de natifs, par expression régulière
npm run -s verifier -- L03                   contrôles bloquants sur cette leçon seule
npm run -s relecture -- L03 dossier          la leçon telle que l'élève la verra : relis-la avant de rendre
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

## Vérités apprises sur le module 1

Bilan de la première relecture des leçons 2 à 6 : 3 erreurs bloquantes, 25 points à revoir. Voici ce qui revenait.

10. **Relis chaque explication à l'envers.** « Après から, mets le pays » : le pays est avant. Une consigne de position se vérifie sur la phrase elle-même, mot après mot. Même chose pour la raison d'une réponse à remettre en ordre.
11. **Une lecture se dit pour le kanji seul** : 来 se lit く dans 来る, pas くる.
12. **La lecture dépend du contexte.** L'app pose les lectures toute seule. Quand un mot en a plusieurs (何, 人, 四, 年), écris-la : `{何|なに}`, `{人|ひと}`, `{四年生|よねんせい}`. Marque le kanji seul : `フランス{語|ご}`.
13. **Une réponse grammaticale mais hors sujet n'est pas « fausse ».** Dis ce qu'elle veut dire, puis pourquoi ce n'est pas ce qu'on demande. Si l'inversion se dit à l'oral, écris « dans l'ordre de base » dans l'énoncé.
14. **L'explication ne doit pas contredire la leçon.** Si よ est à doser, un personnage n'enchaîne pas trois よ. Si une règle a une exception dans tes propres phrases (弟さん), la règle est mal écrite.
15. **も, それ, あの demandent un point d'appui** déjà dit ou montré. Une scène ne s'ouvre pas sur も.
16. **Une demande à un inconnu commence par すみません.** Une phrase juste peut être abrupte.
17. **Tournure sans appui, tournure retirée.** 少しです et 言葉はフランス語ですか étaient grammaticales, mais introuvables chez les natifs : elles sont sorties. Cherche chaque phrase écrite par toi (`cherche -- phrases`) et note son appui dans ton bilan.
18. **Le français aussi s'accorde d'une leçon à l'autre** : Yuki et Léo se tutoient, tous les autres se vouvoient. Une chose « là-bas » (あれ) n'est pas un lieu (あそこ).
19. **Une phrase, un seul personnage** : elle n'a qu'un fichier audio. Le contrôle A04 le refuse.
20. **Les traductions de JMdict trompent souvent** (勉強 « rabais », 学部 « U.E.R. », 十 « utilisé dans les documents officiels »). Relis-les toutes.
21. **Un objectif annoncé se travaille** : au moins un exercice le fait produire.
22. **Chaque réplique répond à la précédente.** Une question reste une question : quand か prend seulement acte (そうですか, フランスですか), dis-le dans ton bilan, la voix doit retomber.

## Vérités apprises sur le module 2

Aucune faute de japonais bloquante à la relecture finale, mais des dialogues à refaire.

23. **Une scène n'est pas un interrogatoire.** Trois questions de suite sans réaction, c'est un manuel. On rebondit (へえ、八時ですか), on rend la question, on rend le salut.
24. **On demande une heure, on ne la propose pas** : 何時に起きますか, pas 六時に起きますか.
25. **Un rendez-vous a un objet.** Dis pour quoi avant de dire quand.
26. **Le lieu décide de ce qu'on dit.** Au konbini, on prend sa boisson au rayon ; au restaurant, on la demande. Écris la scène qui sert vraiment à l'élève (à la caisse, il doit surtout comprendre et répondre).
27. **Une bonne réponse ne se devine pas** : ni la seule à finir par « …… », ni la seule à combiner les deux morceaux répétés, ni donnée par la question suivante. Des pièges croisés, ou quatre options.
28. **La situation de l'énoncé doit appeler la phrase attendue.** « Ton ami cherche sa clé » appelle 鍵は…, pas 鍵があります.
29. **Dis ce que la forme ne fait pas** quand le français pousse à l'erreur : ます n'est pas « en train de ».
30. **何 se lit なに devant を, が, に, も.** Le contrôle F06 refuse なん.

## Vérités apprises sur le module 4

Aucune faute de japonais bloquante à la première relecture, mais des explications trop sûres d'elles et des scènes qui se contredisent.

31. **La consigne n'est pas une source.** « Maladroit envers un aîné », « sonne comme un reproche » : même si la consigne le souffle, sans page qui le dise, la nuance sort, et l'exercice qui compte faux sur cette seule base aussi.
32. **Relis la scène avec une montre.** こんにちは puis « avez-vous déjà dîné ? » ne tiennent pas ensemble.
33. **Un mot compté d'une façon l'est partout.** Si la leçon commande des brochettes avec 〜本, l'explication ne dit pas もう一つ.
34. **Réagis avant de changer de sujet** : そうですか, いいですね. C'est le défaut le plus fréquent du jeu de rôle.
35. **« 〜てください » n'est pas une question.** Traduis « répétez, s'il vous plaît », pas « vous pouvez répéter ? », sinon l'élève croit poser une question.
36. **« Ne marche que pour… » se vérifie sur toute la conjugaison** : remplacer ます par て marche pour le groupe 2, mais aussi pour 話します et します.

## Histoires et jeux de rôle à embranchements

- **Histoire** (`content/histoires/`, schéma `Story`) : 8 à 12 phrases, une situation, un imprévu, une fin. Un seul mot nouveau par phrase, annoncé dans `news` (contrôle H01). Au moins trois questions de compréhension en français.
- **Jeu de rôle** (`content/scenarios/`, schéma `Scenario`) : chaque réponse proposée est juste et polie, elle change seulement la suite. Relis chaque chemin du début à la fin. Le contrôle J01 refuse une étape perdue, une boucle ou une fin unique.
- Même parcours de relecture qu'une leçon, avec `npm run relecture -- H01 dossier`.

## Vocabulaire et grammaire

Seulement ce que `cherche -- lecon` liste comme déjà vu ou nouveau. **Emploie en contexte autant de mots nouveaux que le naturel le permet**, au moins un tiers ; les autres vivent dans leurs fiches et les révisions. Ne tords jamais une phrase pour caser un mot. Si une phrase naturelle demande une forme pas encore vue, change de phrase.

Un mot qui a plusieurs lectures ou sens : vérifie que l'identifiant est le bon (人 lu ひと ou にん, 何 lu なに ou なん).

## Langue des explications

- Tutoiement, phrases courtes, vocabulaire courant. Un terme de grammaire seulement s'il aide, et expliqué.
- Pas de romaji, sauf pour une prononciation trompeuse (は lu « wa »).
- Guillemets « », apostrophe droite. Le japonais s'écrit tel quel dans le texte, l'app ajoute les lectures (sauf cas du point 12).
- Pas de ton enfantin, de félicitations, de slogan ni d'emoji.
- `refs` : pages réellement consultées (imabi.org, guidetojapanese.org, www.tofugu.com, www.jpf.go.jp). Ouvre-les avec `curl -sL` et vérifie qu'elles parlent du point. Ne recopie rien.

## Traductions des mots

Relis le français de chaque mot nouveau contre l'anglais (`cherche -- lecon`). L'élève voit cette traduction en révision. Si elle est fausse, trompeuse, trop longue ou mal ordonnée, propose une correction dans le fichier que ta consigne indique : `{ "id": "nouvelle traduction" }`, sens les plus utiles d'abord, séparés par des points-virgules.
