# Avancement

**Phase 2 (pilote) en cours. Arrêt prévu : l'utilisateur choisit une mise en page.** Phases 0 et 1 validées et fusionnées dans `main`.

## Phase 2, état

- **Décors** : sanctuaire de jour et Tokyo la nuit, dessinés en code (`npm run decors`), 4 plans, portrait et paysage, 261 à 286 Ko chacun. Feuilles ou pluie animées, coupées si « moins de mouvement » est réglé.
- **Maquettes** (`app/`) : Album, Scène, Cahier, sur le même début de leçon 1. Furigana réglables, fiche au toucher, une question avec explication. Son : voix de l'appareil, provisoire.
- **Leçon 1** : 4 phrases, brouillon **non publié** (`review: pending`). La leçon complète viendra après le choix.
- **Site** : `.github/workflows/pages.yml` publie depuis `main`. Il faut d'abord choisir « GitHub Actions » dans Settings > Pages du dépôt : l'API est refusée depuis la machine cloud.

Après le choix : supprimer les deux autres maquettes et la barre d'essai, puis finir la leçon (audio VOICEVOX, exercices, stylet, fiches, révisions, hors ligne).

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
- Conditions des voix VOICEVOX, à lire avant de les choisir.
