# Avancement

**Phase 1 (données) terminée. En attente de l'accord de l'utilisateur avant la phase 2 (pilote).** Phase 0 validée le 23 décembre 2026.

## Fait en phase 1

- **Sources** : 12 fichiers importés par script, épinglés par empreinte. Licences dans `SOURCES.md`.
- **Extraits** (`data/`) : 3 183 mots, 1 506 kanji, tracés des kana et des kanji (sauf 々), 115 061 phrases de natifs déclarés, dont 16 448 avec une traduction française.
- **Programme** (`content/programme.json`, produit par script) : 60 leçons, 1 653 mots tous traduits, 300 kanji dont 100 à écrire, 167 points de grammaire. Le script refuse un mot introuvable, ambigu, doublé ou oublié.
- **Grammaire** : 160 formes détectables, chacune avec au moins 2 phrases de natifs lues et vérifiées par un test. 7 points sans forme repérable. **Les explications ne sont pas écrites.**
- **Contrôles** (`npm run verifier`) : 22 codes d'erreur, 43 erreurs volontaires, toutes attrapées ; une leçon juste passe sans alerte.
- **Automatisation** : contrôles à chaque envoi, vérification mensuelle de JMdict.

Il n'y a encore **aucune leçon ni aucune interface**.

## Trouvé en route

- La liste JLPT reliait 15 mots à la mauvaise entrée du dictionnaire (コップ → « flic »). Corrigé et documenté.
- Cinq points de base manquaient au programme : や・など, adverbes en く/に, くらい, のが・のは, らしい. Ajoutés.
- Un mot grammatical jamais enseigné (ばかり, べき…) pouvait passer en silence. Le contrôle G04 le bloque.

## Limites connues

- Les contrôles vérifient lectures, mots, progression, réponses et audio. Ils **ne jugent pas** si une phrase est naturelle ni si une explication est juste : c'est le travail du relecteur, en phase 2.
- Ils ne distinguent pas les sens d'une même particule (で de lieu ou de cause) : à contrôler à la relecture.
- Certains détecteurs sont volontairement larges. Une fausse alerte se corrige dans `content/grammar.json`, avec un test.

## Prochaine étape, après accord : phase 2

Pilote (`PROMPT.md` §8) : décors du sanctuaire et de la rue de Tokyo la nuit, choix de mise en page, puis une leçon complète.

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
- Domaines ajoutés à l'environnement cloud : `www.edrdg.org`, `tatoeba.org`, `downloads.tatoeba.org`, `voicevox.hiroshiba.jp`, `noedvgns-code.github.io`.
- VOICEVOX, combinaison qui marche : `voicevox_core` 0.17.1 (wheel Linux), `voicevox_onnxruntime` 1.23.2, modèles de `VOICEVOX/voicevox_vvm`, dictionnaire Open JTalk 1.11 de `r9y9/open_jtalk`. Le cœur 0.16.4 refuse les modèles actuels. Lecture imposée avec `create_audio_query_from_kana`.
- L'API GitHub est refusée pour les dépôts tiers ; les téléchargements directs et `git clone` passent.

## Questions ouvertes

- Licence écrite des traductions françaises de JMdict : non trouvée (voir `SOURCES.md`).
- Fiabilité de Kanjium pour l'accent de hauteur.
- Conditions des voix VOICEVOX, à lire avant de les choisir.
- Références de grammaire pour écrire les explications : domaines à autoriser par l'utilisateur.
