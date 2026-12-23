# Avancement

**Phase en cours : 0 – Cadrage.** Documents écrits, **en attente de l'accord de l'utilisateur sur `SPEC.md`**.

## Fait

- Réponses de l'utilisateur : 20 à 30 min par jour ; discuter d'abord ; écriture de mémoire des kana et d'environ 100 kanji ; aucun relecteur natif disponible.
- Faisabilité testée dans le cloud (résultats au §2 de `SPEC.md`).
- `SPEC.md`, `CLAUDE.md`, `PROGRESS.md` et les quatre agents. Aucun code de l'app.

## À valider par l'utilisateur

- Les écarts proposés au §2 de `SPEC.md`, surtout les séries pratiques avant le N3.

## Prochaine étape, après accord : phase 1

1. Import scripté : JMdict, KANJIDIC2, KanjiVG, Tatoeba, listes JLPT. Versions et empreintes notées.
2. `SOURCES.md`.
3. Schémas de contenu, puis contrôles bloquants, chacun prouvé par des erreurs volontaires.
4. Répartition des mots par leçon et choix des 100 kanji à écrire.
5. Références de grammaire, puis vérification des intitulés du programme.

## Notes de reprise

- Domaines ajoutés à l'environnement cloud : `www.edrdg.org`, `tatoeba.org`, `downloads.tatoeba.org`, `voicevox.hiroshiba.jp`, `noedvgns-code.github.io`.
- JMdict et KANJIDIC2 en JSON : fichiers des versions publiées de `scriptin/jmdict-simplified` sur GitHub (testé : `3.6.2+20261221203755`).
- KanjiVG : `git clone` de `KanjiVG/kanjivg`. Les 284 kanji de base y ont tous leur tracé.
- Listes JLPT avec identifiants JMdict : `stephenmk/yomitan-jlpt-vocab`, dossier `original_data`.
- Tatoeba : `exports/per_language/jpn/jpn_sentences_detailed.tsv.bz2` et `exports/user_languages.tar.bz2` (niveau 5 = natif déclaré).
- VOICEVOX, combinaison qui marche : `voicevox_core` 0.17.1 (wheel Linux), `voicevox_onnxruntime` 1.23.2, modèles de `VOICEVOX/voicevox_vvm`, dictionnaire Open JTalk 1.11 de `r9y9/open_jtalk`. Le cœur 0.16.4 refuse les modèles actuels. Lecture imposée avec `create_audio_query_from_kana`.
- L'API GitHub est refusée pour les dépôts tiers ; les téléchargements directs et `git clone` passent.

## Questions ouvertes

- Détenteur des droits sur les traductions françaises de JMdict : non identifié.
- Fiabilité de Kanjium pour l'accent de hauteur.
- Pages officielles des voix VOICEVOX à lire avant de choisir les voix.
