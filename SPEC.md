# Spécification

Application d'apprentissage du japonais, de zéro jusqu'à pouvoir vivre et travailler trois mois au Japon.
La demande d'origine est dans [`PROMPT.md`](PROMPT.md). Ce document la précise ; en cas de contradiction, `PROMPT.md` l'emporte, sauf pour les écarts listés au §2.

**État : validé par l'utilisateur le 23 décembre 2026.** Programme de la V1 : la version qui fait foi est désormais `content/programme.txt` et `content/words-by-lesson.txt`.

## 1. Décisions prises ensemble

| Sujet | Décision |
|---|---|
| Rythme | 20 à 30 min par jour. Une leçon = deux séances d'environ 12 min, étalées avec leurs mots sur environ 5 jours. |
| Ordre | **Discuter d'abord.** Un seul fil : chaque module part d'une conversation réelle et apporte la grammaire N5 et N4 utile. |
| Ampleur | **Le plus complet possible, tant que c'est organisé et clair.** Finir avant 2028 n'est pas un but : je vais aussi loin que je peux et je choisis ce qui m'inspire. |
| Accès | Toutes les leçons et séries sont ouvertes. L'app conseille un ordre et signale les bases utiles, elle ne verrouille rien. *Prévu depuis le 28 décembre 2026 : le module 1 et les outils restent gratuits, la suite deviendra payante (`content/offre.json`).* |
| Écriture | De mémoire : tous les kana et environ 100 kanji utiles. Les autres : tracé guidé à la découverte, puis lecture seule. |
| Relecture par un natif | Aucun disponible. Conséquences au §5. |

## 2. Ce que j'ai vérifié, et ce que ça change

Tout ce qui suit a été testé dans l'environnement cloud, pas supposé.

1. **V1 et N3 ne tiennent pas tous les deux avant 2028.** La V1 représente environ 3 700 cartes de révision. À 25 min par jour, une simulation avec `ts-fsrs` (rétention visée 90 %) donne 300 jours pour tout introduire, avec une centaine de révisions par jour à la fin. La V2 (environ 4 650 cartes) en demanderait environ 380 de plus au même rythme. → **Proposition : en phase 7, produire les séries pratiques avant le N3.** Voyage, logement et santé serviront plus au stage que le N3.
2. **L'analyseur se trompe parfois.** Sudachi lit 辛い料理 « tsurai » (pénible) au lieu de « karai » (épicé), et découpe mal 一日中. VOICEVOX fait la même erreur sur 辛い. → La lecture est écrite dans le contenu, puis comparée ; tout écart bloque jusqu'à examen (§5).
3. **VOICEVOX fonctionne dans le cloud** : environ 0,7 s de calcul et 6 Ko par phrase courte. On peut lui imposer la lecture. Pas besoin de ton PC pour l'audio.
4. **Le français est mieux couvert que prévu** : JMdict a une traduction française pour environ 99 % des mots des listes N5, N4 et N3. Mais il n'en a que 15 000 en tout. → Les mots **enseignés** sont tous en français. Pour les autres mots courants (environ 9 700 sans français), une traduction ou une courte explication sera ajoutée, signalée comme générée. Les termes rares ou techniques (environ 195 000) restent en anglais.
5. **La grammaire n'a pas de base de données de référence**, contrairement aux mots et aux kanji. C'est le point le plus fragile du projet. Traitement au §5.
6. **La licence de JMdict impose une mise à jour régulière** des données. → Un script et une tâche mensuelle automatique, soumis aux mêmes contrôles bloquants.
7. **« Aucun distracteur n'est correct » ne se prouve pas par programme** pour toutes les phrases. → Contrôle automatique là où c'est possible, plus une résolution à l'aveugle (§5).

### Écarts acceptés avec `PROMPT.md`

- Séries pratiques avant le N3 (point 1).
- Dictionnaire hors leçons parfois en anglais (point 4).
- Le parcours « Discuter » n'est pas séparé du tronc commun : il en est la colonne vertébrale.
- « 40 dialogues et histoires » s'entend **en plus** du dialogue d'ouverture de chacune des 60 leçons : par module, 2 histoires i+1, 1 dialogue long et 1 jeu de rôle.

## 3. Buts et limites

**But.** Tenir une conversation simple, comprendre ce qu'on me répond, régler les situations du quotidien.

**Hors du projet.** Vocabulaire d'ingénieur, app iOS native, comptes, pistage. La partie gratuite marche sans aucun service extérieur ; un service de paiement ne sert qu'à débloquer.

**Ce serait un échec si :** l'app enseignait une erreur sans la signaler ; elle poussait à revenir par culpabilité ; elle ressemblait à un jeu ou à un gabarit d'IA ; je devinais les réponses sans comprendre.

## 4. Technique

### Choix de la pile

| Option | Pour | Contre |
|---|---|---|
| **Svelte 5 + Vite (retenu)** | Paquet initial léger, animations et canvas simples à gérer, peu de code | Écosystème plus petit |
| React + Vite | Très répandu, beaucoup de bibliothèques | Paquet plus lourd, sans bénéfice ici |
| SvelteKit ou Next.js | Structure toute faite | Serveur inutile : l'app est statique |

- **App** : TypeScript strict, Svelte 5, Vite, service worker via Workbox, IndexedDB via `idb`, révisions avec `ts-fsrs` (licence MIT).
- **Fabrique de contenu** : Python pour Sudachi, VOICEVOX et l'import des dictionnaires ; TypeScript pour les schémas (Zod) et les contrôles. Rien de cela n'est envoyé au téléphone.
- **Tests** : Vitest pour la logique, Playwright pour les parcours aux tailles téléphone et iPad.
- **Mise en ligne** : GitHub Pages par GitHub Actions, seulement si tous les contrôles passent.

### Organisation du dépôt

```
app/            interface et moteur
content/        leçons, exercices, dialogues, fiches (données seules)
decors/         sources des décors, palette et textures communes
pipeline/       import, contrôles, audio, rendu WebP
data/           extraits des sources, avec version et empreinte
docs/           glossaire français, leçon de référence, captures
```

Ajouter une leçon revient à ajouter un fichier dans `content/`. Un index est généré ; le code ne change pas.

### Modèle de contenu

- Chaque élément a un identifiant stable : `mot:<id JMdict>`, `kanji:<caractère>`, `gram:<nom>`, `phrase:<id>`, `lecon:<id>`. Les révisions y sont attachées : corriger une phrase ne fait pas perdre la progression.
- Une phrase est une suite de segments : texte, lecture, mot du dictionnaire. C'est ce qui permet les furigana réglables et la fiche au toucher.
- Chaque phrase porte son origine (`tatoeba` avec auteur, ou `generated`), son registre et l'état de sa relecture.
- Chaque mauvaise réponse porte son explication. Sans explication, l'exercice est refusé.

### Données personnelles et synchronisation

- Les révisions sont un journal où l'on ajoute sans jamais réécrire, avec un identifiant d'appareil. **Importer fusionne au lieu d'écraser** : tu pourras passer du téléphone à l'iPad par export et import dès la phase 3.
- La synchronisation de la phase 6 envoie ce même journal à un petit service sur ton serveur Debian.
- Sur iPad, Safari peut effacer les données d'un site non installé. L'app demande le stockage persistant, explique l'installation sur l'écran d'accueil et propose une sauvegarde de temps en temps, sans insister.

### Budgets, mesurés à chaque phase

| Élément | Cible |
|---|---|
| Premier chargement, hors décor et polices | 200 Ko compressés au plus |
| Décor d'une leçon | 400 Ko au plus |
| Leçon complète hors ligne, audio compris | 3 Mo au plus |
| Animation d'un décor | 60 images/s sur téléphone moyen, arrêt quand l'app est masquée |

La taille du dictionnaire complet sera mesurée en phase 1 ; il se télécharge à part, sur demande.

### Écriture au doigt et au stylet

Les tracés viennent de KanjiVG. Chaque trait dessiné est comparé au modèle : ordre, sens, position, forme générale. Le retour nomme l'erreur (« le 3ᵉ trait part de la droite »). Tolérance réglable, plus stricte au stylet.

## 5. Exactitude

### Contrôles automatiques bloquants

| Contrôle | Méthode |
|---|---|
| Mot | Le couple écriture et lecture existe dans JMdict, à l'identifiant indiqué. |
| Furigana | La lecture écrite est comparée à Sudachi. Un écart bloque, sauf exception enregistrée avec sa raison et une relecture. |
| Vocabulaire | Chaque mot de la phrase est déjà vu, ou annoncé comme nouveau. |
| Grammaire | Les formes reconnaissables par l'analyse sont détectées et comparées au programme. |
| Exercices | Réponse présente, variantes listées, aucun distracteur identique ou équivalent à une réponse acceptée, explication pour chaque erreur. |
| Audio | Fichier présent ; lecture envoyée à VOICEVOX identique à la lecture affichée. |
| Intégrité | Références, doublons, schémas, crédits. |

Chaque contrôle est lui-même testé avec des erreurs volontaires : il doit les attraper toutes.

### Sans relecteur natif

1. **Phrases de natifs d'abord.** Tatoeba contient environ 249 000 phrases japonaises, dont environ 117 000 appartiennent à des contributeurs qui se déclarent natifs. Les exemples des fiches viennent de là quand c'est possible, après contrôle.
2. **Phrases écrites pour l'app** (dialogues surtout) : tournures courtes et courantes, rapprochées de phrases de natifs employant la même construction.
3. **Relecture indépendante** par un agent qui ne voit pas les justifications de l'auteur.
4. **Résolution à l'aveugle** : ce même agent fait les exercices sans le corrigé. S'il trouve une autre réponse valable, l'exercice est rejeté.
5. **Le doute exclut.** Désaccord non résolu : `REVIEW.md`, et hors de l'app. Le volume baisse plutôt que l'exigence.
6. **Bouton « signaler »** sur chaque phrase, avec un export lisible pour le jour où tu croiseras un natif.

Limite à connaître : deux agents peuvent partager la même erreur. Ces étapes réduisent le risque, elles ne le suppriment pas. L'origine de chaque phrase est donc visible dans l'app.

### Grammaire

Chaque point cite au moins une référence consultable, reformulée et jamais recopiée, et au moins deux phrases de natifs qui l'illustrent. Sans cela, il ne sort pas. Les références seront choisies en phase 1 ; je te donnerai les domaines à autoriser.

### Sources et licences

| Source | Usage | Licence constatée |
|---|---|---|
| JMdict, KANJIDIC2 | mots, kanji | CC BY-SA 4.0, crédit visible, mise à jour régulière |
| Traductions françaises de JMdict | sens en français | Droits séparés, détenteur **non identifié à ce jour**. À éclaircir en phase 1 ; sinon, traduction depuis l'anglais marquée `generated` |
| KanjiVG | tracés | CC BY-SA 3.0 |
| Tatoeba | phrases | CC BY 2.0 FR, une partie en CC0 ; auteur crédité |
| Listes JLPT de J. Waller | estimation du niveau | CC BY ; non officielles, dit dans l'app |
| Kanjium | accent de hauteur (candidat) | CC BY-SA 4.0 ; fiabilité à évaluer |
| Sudachi | contrôle | outil de fabrication, à consigner |
| VOICEVOX | audio | Usage permis avec crédit « VOICEVOX:nom » ; conditions propres à chaque voix, à transmettre à qui réutilise les fichiers |

Le contenu dérivé de ces sources sera publié en CC BY-SA 4.0. L'intonation de VOICEVOX est calculée, donc parfois fausse : elle n'est jamais présentée comme une référence d'accent.

## 6. Moteur pédagogique

- **Une leçon** suit les six temps de `PROMPT.md`. Séance A : situation, explication, exemple guidé, premiers exercices. Séance B : production, écoute, écriture, jeu de rôle court.
- **Révisions** : FSRS, rétention 90 % réglable. Reconnaissance et production séparées ; la carte de production n'apparaît qu'une fois le mot reconnu. Un plafond quotidien protège les 25 min : s'il est atteint, les nouveautés attendent.
- **Réponses libres** : comparaison après normalisation (kana ou kanji, ponctuation, particules facultatives), avec la liste des variantes. Une réponse inconnue n'est pas déclarée fausse : l'app dit « je ne sais pas juger cette réponse » et permet de la signaler.
- **Lecture i+1** : une histoire se lit après une leçon donnée, dont tous les mots sauf les nouveautés annoncées sont connus. Elle reste en accès libre ; l'accueil dit combien de ses mots sont déjà sus.
- **Voix haute** : écouter, s'enregistrer, comparer à l'oreille. Pas de note automatique, elle serait trompeuse.
- **Tests** : un par module, un bilan par niveau, un examen blanc N5 et un N4 en V1, un N3 en V2, avec des questions originales.
- **Progrès** : exprimés en capacités (« tu sais demander ton chemin »), jamais en points ni en jours consécutifs.

## 7. Décors et interface

Direction : l'album au crayon gras décrit dans `PROMPT.md`. L'image d'exemple n'entre pas dans le dépôt.

- Une seule boîte à outils commune : palette, grain, irrégularité des bords, lumières. Aucun décor ne définit ses propres réglages.
- Quatre plans par décor, rendus en WebP au build. Seuls quelques petits éléments sont animés.
- Chaque décor déclare sa zone calme, où se pose le contenu, et ses objets à toucher.
- Pilote : le sanctuaire de jour et la rue de Tokyo la nuit sous la pluie, avant toute interface. Puis trois mises en page au choix.
- **Mise en page retenue** : la Scène pour ce qui se vit (dialogue, exemple guidé, jeu de rôle), l'Album pour ce qui se relit et se travaille (récapitulatif juste après la scène, exercices, écriture, bilan). Cahier abandonné.
- **Table des kana** : un bouton あア dans la barre de tous les écrans. Les 46 hiragana et les 46 katakana simples, son au toucher, lettres latines masquables.

**Les 21 lieux de la V1** : sanctuaire de quartier (pilote, leçon 1 et séances de kana), grande avenue de Tokyo la nuit, ruelle d'izakaya, yatai, konbini, temple de montagne, salon de thé, chambre de ryokan, réception d'hôtel, quai de gare de campagne, intérieur de train, sentō, shōtengai, marché aux poissons, rue de quartier, festival d'été, port d'Hokkaidō sous la neige, plage d'Okinawa, librairie de Jinbōchō, salle de classe, toit d'immeuble.

## 8. Programme

Volumes prévus : **60 leçons V1, 167 points de grammaire, 300 kanji, 1 653 mots**, plus 9 séances de kana. V2 : 36 leçons de N3, 144 points de grammaire, et 86 leçons en 28 séries.

- **Kanji de la V1** : les 284 des anciens niveaux 4 et 3 du JLPT selon KANJIDIC2, plus 16 choisis pour leur utilité (番 号 予 約 階 付 押 閉 最 初 内 当 変 席 温 部). Chacun est affecté à une seule leçon, vérifié par script. Les 100 à écrire de mémoire sont dans `content/kanji-to-write.txt`.
- **Mots** : 1 653, soit les listes N5 et N4 (moins 19 mots disparus ou remplacés, comme le télégramme) et environ 380 mots de conversation et de vie pratique. Répartis par thème, 16 à 35 par leçon, dans `content/words-by-lesson.txt`.
- **Grammaire** : 160 des 167 points ont un détecteur, essayé sur 115 061 phrases de natifs : toutes ces formes y sont attestées. Les 7 autres (réactions, registre, vocabulaire) ne se repèrent pas à une forme. Les explications restent à écrire et à relire.
- Un test de placement permet de sauter les kana et les modules déjà acquis.

### Kana

Sans romaji : le son vient de l'audio. Les mots d'exemple sont ceux des premières leçons.

- **K1** · あ行・か行 : saluer : こんにちは
- **K2** · さ行・た行 : lieux et objets proches
- **K3** · な行・は行・ま行 : la famille, le corps
- **K4** · や行・ら行・わ行・ん : premier contrôle de lecture
- **K5** · dakuten, handakuten, petit っ, voyelles longues : entendre la différence avant de la lire
- **K6** · combinaisons きゃ・しゅ・ちょ… : bilan des hiragana
- **K7** · ア à ト, avec ー, ゛ et ッ : les mots empruntés
- **K8** · ナ à ン : pays et prénoms, dont le mien
- **K9** · combinaisons, petites voyelles ティ・ファ… : lire un menu

### V1, niveaux N5 et N4

Lecture : **titre** (lieu), situation, grammaire, kanji.

#### M1 · Se rencontrer

À la fin, je sais me présenter, dire d'où je viens et réagir quand on me répond.

- **L01 · Enchanté** (sanctuaire de quartier). Pendant une sortie de groupe, faire connaissance avec quelqu'un.
  - Grammaire : A は B です ; 〜さん ; はじめまして・よろしくお願いします
  - Kanji : 人 日 本 名 前
- **L02 · D'où viens-tu ?** (rue de quartier). Un voisin demande d'où je viens et quelles langues je parle.
  - Grammaire : 〜から来ました ; 〜人・〜語 ; question avec か
  - Kanji : 国 出 来 語 何
- **L03 · Étudiant ou employé ?** (toit d'immeuble). Dire ce que je fais, corriger une supposition fausse.
  - Grammaire : 〜じゃないです・ではありません ; も ; の (lien entre deux noms)
  - Kanji : 学 生 大 先 私
- **L04 · C'est quoi, ça ?** (marché aux poissons). Demander le nom d'un objet inconnu.
  - Grammaire : これ・それ・あれ ; この・その・あの
  - Kanji : 一 二 三 四 五
- **L05 · Ah bon ?** (rue de quartier). Montrer que j'écoute et que ça m'intéresse.
  - Grammaire : そうですか・そうですね (intonation) ; ね ; よ
  - Kanji : 六 七 八 九 十
- **L06 · Quel âge, quelle année ?** (salle de classe). Parler de son âge, de sa famille et de ses études.
  - Grammaire : 〜歳・〜年生 ; と (« et » entre noms) ; nombres jusqu'à 100
  - Kanji : 年 百 千 万 円

#### M2 · Le quotidien

À la fin, je sais raconter une journée ordinaire et faire ses courses.

- **L07 · Au konbini à 2 h du matin** (konbini). Acheter, comprendre le prix et la question sur le sac.
  - Grammaire : 〜をください ; いくらですか
  - Kanji : 買 店 安 高 売
- **L08 · À quelle heure ?** (quai de gare de campagne). Lire un horaire et fixer une heure.
  - Grammaire : 〜時〜分 ; 〜から〜まで ; に (moment)
  - Kanji : 時 分 半 今 間
- **L09 · Ma journée** (intérieur de train). Raconter une journée type à un collègue.
  - Grammaire : verbes en 〜ます ; を (objet) ; に・へ (direction)
  - Kanji : 行 食 飲 見 朝
- **L10 · Hier et demain** (rue de quartier). Dire ce que j'ai fait et ce que je ne ferai pas.
  - Grammaire : 〜ました・〜ません・〜ませんでした ; で (lieu de l'action)
  - Kanji : 昼 夜 夕 毎 回
- **L11 · Où est… ?** (shōtengai). Trouver un magasin dans une galerie marchande.
  - Grammaire : あります・います ; position : 〜の上・下・中
  - Kanji : 上 下 中 右 左
- **L12 · On y va ensemble ?** (quai de gare de campagne). Proposer une sortie, accepter, choisir le trajet.
  - Grammaire : 〜ませんか ; 〜ましょう ; で (moyen)
  - Kanji : 車 電 駅 道 歩

#### M3 · Goûts, météo, week-end

À la fin, je sais tenir une conversation légère de cinq minutes.

- **L13 · Qu'est-ce que tu aimes ?** (librairie de Jinbōchō). Parler de musique, de films et de lecture.
  - Grammaire : 〜が好きです ; adjectifs en な ; どんな
  - Kanji : 好 音 楽 画 映
- **L14 · Il fait chaud, non ?** (rue de quartier). Le small talk météo avec une voisine.
  - Grammaire : adjectifs en い ; négation 〜くないです
  - Kanji : 天 気 雨 暑 寒
- **L15 · C'était comment ?** (plage d'Okinawa). Donner son avis sur un voyage passé.
  - Grammaire : passé des adjectifs en い ; passé des adjectifs en な et des noms ; どうでしたか
  - Kanji : 海 山 旅 夏 冬
- **L16 · Mon week-end** (toit d'immeuble). Enchaîner plusieurs activités dans un récit court.
  - Grammaire : forme en て : former et enchaîner ; 〜に行く (but) ; それから
  - Kanji : 土 曜 休 友 会
- **L17 · Pourquoi ?** (salon de thé). Expliquer un choix et demander une raison.
  - Grammaire : 〜から (cause) ; どうして ; あまり・全然 + négation
  - Kanji : 言 話 聞 読 書
- **L18 · Café ou thé ?** (salon de thé). Comparer et choisir.
  - Grammaire : A は B より ; 〜のほうが ; いちばん
  - Kanji : 茶 肉 魚 野 菜

#### M4 · Manger et demander

À la fin, je sais commander, demander un service, comprendre un refus poli.

- **L19 · À l'izakaya** (ruelle d'izakaya). Commander pour deux, avec les quantités.
  - Grammaire : compteurs 〜つ・〜人・〜本 ; quantité placée avant le verbe ; や・など (liste ouverte)
  - Kanji : 料 理 味 飯 品
- **L20 · Attendez, s'il vous plaît** (yatai). Demander un service et remercier.
  - Grammaire : 〜てください ; すみません・ありがとうございます (nuances) ; もう一度
  - Kanji : 手 口 目 耳 足
- **L21 · Je peux ?** (temple de montagne). Demander une permission, comprendre une interdiction.
  - Grammaire : 〜てもいいですか ; 〜てはいけません
  - Kanji : 入 立 待 持 使
- **L22 · Où habites-tu ?** (rue de quartier). Dire où je vis et ce que je suis en train de faire.
  - Grammaire : 〜ている (action en cours) ; 〜ている (état) ; まだ・もう
  - Kanji : 住 所 家 知 仕
- **L23 · J'ai envie de…** (festival d'été). Exprimer une envie ou un projet.
  - Grammaire : 〜たい ; 〜がほしい ; 〜つもり
  - Kanji : 思 作 牛 鳥 色
- **L24 · Sans porc, s'il vous plaît** (ruelle d'izakaya). Signaler ce que je ne mange pas, choisir, payer.
  - Grammaire : 〜にします ; だけ・しか〜ない ; 〜ないでください
  - Kanji : 止 計 台 代 少

#### M5 · Parler entre amis

À la fin, je sais comprendre et utiliser le registre familier sans me tromper de personne.

- **L25 · Entre nous** (toit d'immeuble). Un collègue de mon âge propose de se parler familièrement.
  - Grammaire : forme du dictionnaire ; forme en ない ; particules omises à l'oral
  - Kanji : 男 女 子 母 父
- **L26 · T'as fait quoi ?** (toit d'immeuble). Raconter sa soirée à un ami.
  - Grammaire : forme en た ; なかった ; だ・じゃない (familier)
  - Kanji : 兄 弟 姉 妹 親
- **L27 · Tu as déjà essayé ?** (sentō). Parler de ses expériences au Japon.
  - Grammaire : 〜たことがある ; 〜たり〜たりする ; adverbes en 〜く et 〜に
  - Kanji : 北 東 西 南 京
- **L28 · Je trouve que…** (librairie de Jinbōchō). Donner son opinion avec mesure.
  - Grammaire : 〜と思う ; 〜と言う ; でしょう・だろう
  - Kanji : 心 意 考 新 古
- **L29 · En fait, c'est que…** (salle de classe). Expliquer une situation, adoucir une demande.
  - Grammaire : 〜んです・〜の ; けど (pour adoucir) ; よね
  - Kanji : 体 病 院 医 薬
- **L30 · L'art de l'écoute** (ruelle d'izakaya). Suivre un long récit avec les bonnes réactions.
  - Grammaire : 相槌 : うん・へえ・なるほど ; それで (relancer) ; passer du poli au familier
  - Kanji : 声 顔 頭 物 事

#### M6 · Se déplacer et se débrouiller

À la fin, je sais résoudre un problème concret par la parole.

- **L31 · Tout droit, puis à gauche** (grande avenue de Tokyo la nuit). Demander son chemin et le répéter pour vérifier.
  - Grammaire : 〜と (conséquence automatique) ; を (parcours) ; 〜て、〜て (étapes)
  - Kanji : 外 町 村 地 図
- **L32 · Le dernier train** (quai de gare de campagne). Comprendre une annonce et un changement de quai.
  - Grammaire : 〜とき ; まで et までに ; くらい・ぐらい (environ)
  - Kanji : 乗 転 運 発 着
- **L33 · J'ai perdu mon sac** (intérieur de train). Décrire un objet perdu au guichet.
  - Grammaire : 〜てしまう ; 〜かもしれない ; なにか・どこか・だれか
  - Kanji : 黒 白 青 赤 銀
- **L34 · Il faut que…** (réception d'hôtel). Comprendre une obligation, dire qu'on doit partir.
  - Grammaire : 〜なければなりません・なきゃ ; 〜なくてもいい ; 〜てから
  - Kanji : 急 走 帰 送 早
- **L35 · À la pharmacie** (shōtengai). Décrire un symptôme, comprendre un conseil.
  - Grammaire : 〜は〜が (thème et sujet) ; 〜たほうがいい ; 〜ないほうがいい
  - Kanji : 元 重 切 力 悪
- **L36 · Réserver par téléphone** (chambre de ryokan). Réserver une table ou une chambre, épeler son nom.
  - Grammaire : 〜たいんですが ; 〜ていただけませんか ; dates et compteurs 〜名・〜泊
  - Kanji : 予 約 番 号 席

#### M7 · Les autres et moi

À la fin, je sais parler des gens, demander et rendre service.

- **L37 · C'est qui, là-bas ?** (festival d'été). Désigner et décrire quelqu'un dans la foule.
  - Grammaire : phrase qui précise un nom ; décrire une tenue (着ている・かぶっている) ; 〜のが・〜のは (phrase changée en nom)
  - Kanji : 服 洋 長 短 低
- **L38 · Un petit cadeau** (salon de thé). Offrir, recevoir et remercier.
  - Grammaire : あげる・くれる・もらう ; 〜てあげる・〜てくれる・〜てもらう
  - Kanji : 花 犬 木 金 貸
- **L39 · Tu sais cuisiner ?** (chambre de ryokan). Dire ce qu'on sait ou peut faire.
  - Grammaire : forme potentielle ; 〜ことができる ; 上手・下手・得意
  - Kanji : 歌 写 真 英 漢
- **L40 · Tu progresses !** (salle de classe). Parler de ses progrès et de ses habitudes.
  - Grammaire : 〜くなる・〜になる ; 〜ようになる ; 〜ようにする
  - Kanji : 字 教 習 勉 強
- **L41 · J'essaie** (yatai). Goûter, essayer, préparer à l'avance.
  - Grammaire : 〜てみる ; 〜ておく
  - Kanji : 借 始 開 小 水
- **L42 · Désolé, ce soir je ne peux pas** (grande avenue de Tokyo la nuit). Inviter, refuser sans vexer, proposer une autre date.
  - Grammaire : forme volitive 〜よう ; 〜ので ; 〜ようと思っている
  - Kanji : 週 月 都 度 用

#### M8 · Comprendre la réponse

À la fin, je sais suivre une conversation à débit normal et vérifier ce que j'ai compris.

- **L43 · En marchant** (rue de quartier). Raconter deux actions qui se suivent ou se croisent.
  - Grammaire : 〜ながら ; 〜前に・〜後で ; 〜間に
  - Kanji : 後 午 通 空 光
- **L44 · Il paraît que…** (sentō). Rapporter ce qu'on a entendu.
  - Grammaire : 〜そうだ (ouï-dire) ; 〜って ; 〜と言っていた
  - Kanji : 世 界 風 火 川
- **L45 · Ça a l'air bon !** (shōtengai). Donner une impression à vue.
  - Grammaire : 〜そうだ (apparence) ; 〜みたい ; 〜ようだ
  - Kanji : 試 多 有 特 別
- **L46 · S'il pleut…** (port d'Hokkaidō sous la neige). Prévoir et changer de plan.
  - Grammaire : 〜たら ; 〜ても ; もし
  - Kanji : 首 春 秋 近 遠
- **L47 · Si tu veux mon avis** (librairie de Jinbōchō). Donner un conseil, exprimer un regret.
  - Grammaire : 〜ば ; 〜なら ; 〜ばよかった
  - Kanji : 不 便 正 注 太
- **L48 · Tu sais si… ?** (réception d'hôtel). Poser une question indirecte et polie.
  - Grammaire : 〜かどうか ; mot interrogatif + か ; 〜かな
  - Kanji : 質 問 答 題 紙

#### M9 · Vivre sur place

À la fin, je sais gérer un logement, des démarches et un quartier.

- **L49 · Les règles du quartier** (rue de quartier). Comprendre une voisine et les panneaux sur les poubelles.
  - Grammaire : 〜な (interdiction) ; 〜ことになっている
  - Kanji : 自 県 主 区 市
- **L50 · Remplir un formulaire** (réception d'hôtel). Suivre des consignes au guichet.
  - Grammaire : 〜方 (façon de faire) ; 〜やすい・〜にくい ; お〜ください
  - Kanji : 内 階 押 閉 付
- **L51 · La douche ne marche pas** (chambre de ryokan). Signaler une panne et demander une réparation.
  - Grammaire : transitif et intransitif ; 〜てある ; 〜はずだ
  - Kanji : 動 同 室 屋 変
- **L52 · Trop, c'est trop** (toit d'immeuble). Se plaindre un peu, avec tact.
  - Grammaire : 〜すぎる ; 〜し、〜し ; 〜のに
  - Kanji : 軽 弱 暗 明 温
- **L53 · Pour quoi faire ?** (grande avenue de Tokyo la nuit). Expliquer un but et un usage.
  - Grammaire : 〜ために ; 〜のに (usage) ; 〜ように (but)
  - Kanji : 工 広 場 館 校
- **L54 · Au travail** (salle de classe). Comprendre une consigne et demander une précision.
  - Grammaire : 〜なさい・ordre (à reconnaître) ; 〜と伝えてください ; 〜かた・〜でしょうか (demande polie)
  - Kanji : 社 員 業 働 研

#### M10 · Raconter et bien se tenir

À la fin, je sais raconter une histoire et m'adapter à mon interlocuteur.

- **L55 · On m'a volé mon parapluie** (grande avenue de Tokyo la nuit). Raconter ce qui m'est arrivé.
  - Grammaire : forme passive ; passif de désagrément ; 〜らしい (il paraît que)
  - Kanji : 死 族 方 民 者
- **L56 · Il m'a fait goûter** (festival d'été). Raconter ce qu'on m'a fait ou laissé faire.
  - Grammaire : forme causative ; 〜させてください
  - Kanji : 最 初 当 部 堂
- **L57 · Au téléphone, plus poli** (réception d'hôtel). Reconnaître le langage honorifique qu'on m'adresse.
  - Grammaire : 尊敬語 (verbes fréquents) ; お〜になる
  - Kanji : 以 起 引 合 去
- **L58 · Je me permets de…** (salon de thé). Parler de soi avec modestie.
  - Grammaire : 謙譲語 (verbes fréquents) ; お〜する
  - Kanji : 田 文 説 建 門
- **L59 · Ça commence !** (festival d'été). Décrire un changement et sa progression.
  - Grammaire : 〜てくる・〜ていく ; 〜始める・〜終わる・〜続ける
  - Kanji : 終 集 進 産 究
- **L60 · Avant de partir** (quai de gare de campagne). Faire ses adieux et raconter son séjour.
  - Grammaire : 〜てよかった ; 〜ことにする ; relier un récit : ところで・だから・それに
  - Kanji : 森 林 洗 池 験

### V2, séries thématiques

28 séries, 86 leçons, produites avant le N3 et dans l'ordre des trois groupes. Le module entre parenthèses est la base conseillée, pas un verrou.

#### Essentiel : pour vivre sur place

- **Achats et konbini** (3 leçons, après M2)
- **Restaurant** (3 leçons, après M4)
- **Voyage et trains** (4 leçons, après M6)
- **Logement** (4 leçons, après M6)
- **Santé** (3 leçons, après M6)
- **Démarches : mairie, banque, poste, forfait mobile** (4 leçons, après M6)
- **Téléphone et messages** (3 leçons, après M6)
- **Travail et stage** (4 leçons, après M7)
- **Séismes, typhons et urgences** (2 leçons, après M6)
- **Lire les panneaux et les notices** (3 leçons, après M4)

#### Utile : pour se sentir à l'aise

- **Se faire des amis et sortir** (4 leçons, après M5)
- **Vie étudiante et laboratoire** (3 leçons, après M5)
- **Cuisiner à la maison** (3 leçons, après M4)
- **Coiffeur, laverie et services** (2 leçons, après M6)
- **Onomatopées du quotidien** (3 leçons, après M5)
- **Hôtel et keigo d'accueil** (8 leçons, après M9)

#### Envie : par curiosité ou par plaisir

- **Musique et karaoké** (2 leçons, après M3)
- **Cinéma, anime et manga** (3 leçons, après M5)
- **Jeux et jeux vidéo** (2 leçons, après M5)
- **Sport** (2 leçons, après M3)
- **Nature et randonnée** (3 leçons, après M6)
- **Onsen et sentō** (2 leçons, après M5)
- **Fêtes et saisons** (4 leçons, après M5)
- **Temples, châteaux et histoire** (3 leçons, après M7)
- **Artisanat et thé** (2 leçons, après M7)
- **Parler du Kansai** (2 leçons, après M10)
- **Expressions et proverbes** (3 leçons, après M10)
- **Haïku et textes courts** (2 leçons, après M10)

#### Détail déjà prévu

Premières ébauches, à compléter pour atteindre les volumes ci-dessus.

##### Série Voyage (3 leçons, après M6)

- **V1 · Acheter un billet et réserver un siège** : guichet, carte de transport, trains rapides
- **V2 · Au comptoir d'information** : horaires, objets perdus, consignes
- **V3 · Imprévu** : train en retard, correspondance ratée, météo

##### Série Restaurant (3 leçons, après M4)

- **R1 · Entrer, être placé, commander** : machines à tickets, menus, recommandations
- **R2 · Goûts et allergies** : décrire une saveur, demander sans un ingrédient
- **R3 · Payer et partir** : additions séparées, remercier le cuisinier

##### Série Logement (4 leçons, après M6)

- **L1 · Visiter et choisir** : surface, loyer, frais, règles
- **L2 · Emménager** : voisins, clés, poubelles
- **L3 · Panne et bruit** : signaler, demander, s'excuser
- **L4 · Démarches de quartier** : mairie, colis, banque

##### Série Santé (3 leçons, après M6)

- **S1 · À l'accueil d'une clinique** : questionnaire, assurance, premier rendez-vous
- **S2 · Décrire ce qui ne va pas** : douleurs, durée, intensité
- **S3 · Ordonnance et pharmacie** : posologie, effets, urgence

##### Série Travail et stage (3 leçons, après M7)

- **T1 · Premier jour** : saluer, se présenter, retenir les noms
- **T2 · Demander et rendre compte** : consignes, délais, retards, erreurs
- **T3 · Sortie entre collègues** : registre mélangé, toasts, refuser un verre

##### Série Hôtel (8 leçons, après M9)

- **H1 · Accueillir** : formules d'accueil et salutations
- **H2 · Vérifier une réservation** : nom, dates, orthographe
- **H3 · Remettre la clé et expliquer** : étage, petit-déjeuner, bain
- **H4 · Renseigner** : quartier, transports, horaires
- **H5 · Répondre à une demande** : serviettes, bagages, taxi
- **H6 · Au téléphone** : prendre un message, faire patienter
- **H7 · Traiter une plainte** : s'excuser, proposer, vérifier
- **H8 · Le départ** : régler, bagages, prendre congé

### V2, niveau N3

Décors, situations, kanji et mots seront précisés en phase 7, avec l'expérience de la V1.

#### M11 · Donner son avis avec nuance

- **L61 · Je dirais plutôt que…** : 〜というか ; 〜とは限らない ; 〜わけではない ; 〜に違いない
- **L62 · Logique !** : 〜わけだ ; 〜わけがない ; 〜はずがない ; 〜に決まっている
- **L63 · Chacun son point de vue** : 〜にとって ; 〜として ; 〜に対して ; 〜について
- **L64 · Plus je pratique…** : 〜ば〜ほど ; 〜につれて ; 〜ほど〜ない ; 〜くらい
- **L65 · Même si…** : たとえ〜ても ; いくら〜ても ; 〜てもかまわない ; 〜さえ〜ば
- **L66 · Au fond** : こそ ; さえ ; 〜べき ; 〜ことはない

#### M12 · Raconter comme un natif

- **L67 · Je viens juste d'arriver** : 〜たばかり ; 〜ところだ (trois temps) ; 〜たとたん ; 〜最中に
- **L68 · Pendant que j'y étais** : 〜うちに ; 〜途中で ; 〜ついでに ; 〜たびに
- **L69 · J'ai failli rater le train** : 〜ところだった ; 〜ようとする ; 〜かける ; 〜きる
- **L70 · Sans faire attention** : 〜ずに ; 〜ないで ; 〜まま ; 〜っぱなし
- **L71 · Grâce à toi, à cause de moi** : 〜おかげで ; 〜せいで ; 〜ために (cause) ; 〜をきっかけに
- **L72 · Quand j'étais petit** : 〜ものだ (souvenir) ; 〜たものだ ; 〜って(いう) ; 〜っけ

#### M13 · Relations et émotions

- **L73 · J'aimerais que tu…** : 〜てほしい ; 〜といい ; 〜ばいいのに ; 〜ように言う
- **L74 · Il a l'air vexé** : 〜がる ; 〜っぽい ; 〜らしい (typique de) ; 〜げ
- **L75 · On m'a obligé à chanter** : causatif passif ; 〜てばかり ; 〜しかない ; 〜わけにはいかない
- **L76 · Se plaindre entre amis** : 〜なんて ; 〜なんか ; 〜もん ; 〜くせに
- **L77 · Au lieu de ça** : 〜代わりに ; 〜一方で ; 〜に比べて ; 〜よりもむしろ
- **L78 · Se réconcilier** : 〜直す ; 〜合う ; 〜つもりだった ; 〜ばかりに

#### M14 · Comprendre l'information

- **L79 · Les nouvelles du jour** : 〜によると ; 〜ということだ ; 〜とのことだ ; 〜において
- **L80 · Annonces et affiches** : 〜際に ; 〜に限り ; 〜以外 ; 〜ごとに
- **L81 · Du nord au sud** : 〜から〜にかけて ; 〜を中心に ; 〜をはじめ ; 〜に加えて
- **L82 · Tremblement de terre** : 〜恐れがある ; 〜に従って ; 〜次第 ; 〜ないと
- **L83 · Selon les gens** : 〜によって ; 〜に関して ; 〜を通して ; 〜とともに
- **L84 · Un mode d'emploi** : 〜てからでないと ; 〜上で ; 〜たところ ; 〜結果

#### M15 · Vivre avec les autres

- **L85 · Vie d'équipe** : 〜ことにしている ; 〜ようになっている ; 〜ずつ ; 〜おきに
- **L86 · Rendre un vrai service** : 〜てもらえないか ; 〜てくれると助かる ; 〜といけないから ; 〜てもらいたい
- **L87 · Conversation à table** : 〜はもちろん ; 〜だけでなく ; 〜ばかりでなく ; 〜とか
- **L88 · Tout le monde s'habille pareil** : 〜向け ; 〜向き ; 〜的 ; 〜風
- **L89 · Santé et rythme** : 〜がち ; 〜気味 ; 〜だらけ ; 〜すぎないように
- **L90 · Fêtes et coutumes** : 〜ことから ; 〜として知られる ; まるで〜ようだ ; 〜ような・〜ように

#### M16 · Aller plus loin

- **L91 · Imagine que…** : 〜としたら ; 〜とすれば ; もし〜なら ; 〜たらどうか
- **L92 · Un grand projet** : 〜つつある ; 〜ようと決める ; 〜ために は ; 〜に向けて
- **L93 · Débat amical** : 〜とはいえ ; 〜にしても ; 〜からといって ; 〜反面
- **L94 · Lire une nouvelle courte** : 〜である (style écrit) ; 〜という ; 〜のだ ; 〜さ・〜み
- **L95 · Écrire un message poli** : 〜ましたら ; 〜いただければ ; 〜かと思います ; 〜次第です
- **L96 · Bilan N3** : révision des formes proches par contraste ; choix du registre ; reformuler quand un mot manque ; résumer une histoire

## 9. Phases et critères de fin

| Phase | Terminée quand |
|---|---|
| 1 – Données | Sources importées et créditées ; chaque contrôle attrape ses erreurs volontaires ; répartition des mots et de la grammaire figée. |
| 2 – Pilote | La leçon 1 est complète, hors ligne, testée par toi sur téléphone et iPad via GitHub Pages. |
| 3 – Moteur | Tous les exercices, révisions, tests, dictionnaire, réglages, export et import. |
| 4 – Contenu V1 | Module 1, bilan des erreurs trouvées, puis les autres par lots. |
| 5 – Décors et audio | Les 21 lieux, l'audio complet. |
| 6 – Finition | Synchronisation, accessibilité, performances, audit. |
| 7 – Contenu V2 | Séries pratiques, puis N3. |

Chaque phase s'arrête pour ton accord. À partir de la phase 4, tu peux apprendre pendant que la suite se construit : la production ne retarde pas ton calendrier.

## 10. Risques

| Risque | Réponse |
|---|---|
| Une phrase juste mais peu naturelle passe toutes les étapes | Phrases de natifs en priorité, origine visible, bouton « signaler » |
| Le style crayon perd son charme de nuit | Testé en premier, au pilote |
| Trop de révisions, découragement | Plafond quotidien, nouveautés en pause, aucun reproche |
| Voix de synthèse à l'intonation fausse | Accent imposé quand une source fiable le donne, choix des voix à l'oreille au pilote |
| Droits sur les traductions françaises | Traduction depuis l'anglais pour les mots enseignés |
