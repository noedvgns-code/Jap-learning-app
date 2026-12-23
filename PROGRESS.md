# Avancement

**Phase 2 (pilote) : leçon 1 complète, relue et publiée. Arrêt prévu : l'utilisateur l'essaie et donne ou non son accord.** Rien n'est produit en série avant. Phases 0 et 1 validées et fusionnées dans `main`.

## Phase 2, état

- **Leçon 1** : 11 phrases, 7 répliques, 3 explications, 15 exercices, exemple guidé, jeu de rôle. Relue deux fois par un agent indépendant, remarques appliquées. Aucun natif ne l'a relue.
- **Parcours** : scène, récap, exemple guidé, entraînement ; puis écoute, écriture, jeu de rôle, bilan. Scène pour ce qui se vit, Album pour ce qui se relit.
- **Écrans** : accueil, révisions (FSRS, reconnaissance et production séparées), écriture libre, mots, réglages (furigana, lumière, export et import, signalements, crédits). Table des 46 hiragana et 46 katakana partout.
- **Audio** : 91 fichiers VOICEVOX Nemo, lecture imposée et contrôlée. **Aucun humain n'a vérifié l'intonation.**
- **Hors ligne** : service worker ; la leçon s'ouvre sans réseau, images et voix comprises.
- **Décors** : sanctuaire de jour et Tokyo la nuit, dessinés en code (`npm run decors`), 4 plans, portrait et paysage, 261 à 286 Ko chacun. Seul le sanctuaire sert dans la leçon 1.
- **Tests** : unitaires (`npm test`), parcours sur téléphone (droit, petit, couché) et iPad simulés (`npm run build`, puis `npm run parcours`). Pas d'essai sur de vrais appareils.
- **Site** : `.github/workflows/pages.yml` publie depuis `main`.

Pour travailler sur une leçon non publiée : `BROUILLONS=1 npm run build`. Après un changement de texte : `npm run police`, sinon un test échoue.

## Fait en phase 1

- **Sources** : 12 fichiers importés par script, épinglés par empreinte. Licences dans `SOURCES.md`.
- **Extraits** (`data/`) : 3 184 mots, 1 506 kanji, tracés des kana et des kanji (sauf 々), 115 061 phrases de natifs déclarés, dont 16 448 avec une traduction française.
- **Programme** (`content/programme.json`, produit par script) : 60 leçons, 1 654 mots tous traduits, 300 kanji dont 100 à écrire, 167 points de grammaire. Le script refuse un mot introuvable, ambigu, doublé ou oublié.
- **Grammaire** : 160 formes détectables, chacune avec au moins 2 phrases de natifs lues et vérifiées par un test. 7 points sans forme repérable. **Les explications ne sont pas écrites.**
- **Contrôles** (`npm run verifier`) : 24 codes d'erreur, 43 erreurs volontaires, toutes attrapées ; une leçon juste passe sans alerte.
- **Automatisation** : contrôles à chaque envoi, vérification mensuelle de JMdict.

## Trouvé en route

- La liste JLPT reliait 15 mots à la mauvaise entrée du dictionnaire (コップ → « flic »). Corrigé et documenté.
- Cinq points de base manquaient au programme : や・など, adverbes en く/に, くらい, のが・のは, らしい. Ajoutés.
- Un mot grammatical jamais enseigné (ばかり, べき…) pouvait passer en silence. Le contrôle G04 le bloque.

## Limites connues

- Les contrôles vérifient lectures, mots, progression, réponses et audio. Ils **ne jugent pas** si une phrase est naturelle ni si une explication est juste : c'est le travail du relecteur, en phase 2.
- Ils ne distinguent pas les sens d'une même particule (で de lieu ou de cause) : à contrôler à la relecture.
- Certains détecteurs sont volontairement larges. Une fausse alerte se corrige dans `content/grammar.json`, avec un test.

## Codes des contrôles

| Code | Refuse |
|---|---|
| S01 | donnée mal formée |
| M01, M02 | mot absent de JMdict ; mot ou lecture qui ne correspond pas à l'entrée |
| F01, F02, F03 | lecture différente de l'analyse ; kanji sans lecture ; mot coupé en deux |
| V01, V02 | mot pas encore vu ; mot sans fiche |
| G01 à G04 | grammaire pas encore vue ; point non illustré ; point non expliqué ; mot grammatical non identifié |
| E01 à E05 | pas de bonne réponse ; fausse réponse acceptable ou double ; explication absente ; particules interchangeables ; morceaux incohérents |
| A01, A02 | audio absent ; audio qui dit autre chose |
| I01 à I03 | référence cassée ; doublon ; phrase Tatoeba modifiée ou mal créditée |
| R01, X01 | contenu publié sans relecture ; exception devenue inutile |

## Notes de reprise

- Préparer la machine : `python3 -m venv .venv`, `pip install -r pipeline/requirements.txt`, `npm ci`, `npm run sources`.
- Après un changement de `content/words-by-lesson.txt` ou `content/programme.txt` : `pipeline/programme.py`, puis `pipeline/build_data.py`. Après un changement de grammaire : `pipeline/grammar_evidence.py`.
- Domaines ajoutés à l'environnement cloud : `www.edrdg.org`, `tatoeba.org`, `downloads.tatoeba.org`, `voicevox.hiroshiba.jp`, `noedvgns-code.github.io`, `imabi.org`, `guidetojapanese.org`, `www.tofugu.com`, `www.jpf.go.jp`.
- VOICEVOX, combinaison qui marche : `voicevox_core` 0.17.1 (wheel Linux), `voicevox_onnxruntime` 1.23.2, modèles de `VOICEVOX/voicevox_vvm`, dictionnaire Open JTalk 1.11 de `r9y9/open_jtalk`. Le cœur 0.16.4 refuse les modèles actuels. Lecture imposée avec `create_audio_query_from_kana`.
- L'API GitHub est refusée pour les dépôts tiers ; les téléchargements directs et `git clone` passent.

## Questions ouvertes

- Licence écrite des traductions françaises de JMdict : non trouvée (voir `SOURCES.md`).
- Fiabilité de Kanjium pour l'accent de hauteur.
