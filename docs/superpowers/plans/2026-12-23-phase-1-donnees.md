# Phase 1 – Données et contrôles : plan

> Exécution : directe, par le chef de projet (`PROMPT.md` §7 : l'architecture ne se délègue pas). Accord de l'utilisateur donné le 2026-12-23.

**But :** disposer de sources importées et créditées, de schémas, et de contrôles bloquants dont l'efficacité est prouvée par des erreurs volontaires.

**Architecture :** Python (`pipeline/`) télécharge, extrait et analyse avec Sudachi. TypeScript (`schema/`, `checks/`) valide le contenu et réutilisera les mêmes types dans l'app. Les sources brutes vont dans `.cache/` (ignoré par git, retéléchargé et vérifié par empreinte) ; les extraits utiles sont dans `data/`.

**Spec :** `SPEC.md` §4, 5, 8.

## Contraintes

- TypeScript strict. Aucun contrôle ne se désactive ; une exception a une raison écrite et doit servir.
- `content/` ne contient que du vrai contenu. Les exemples d'essai restent dans `tests/`.
- Une phrase non relue (`review` différent de `ok`) n'entre jamais dans l'index publié.

## Points de vigilance (chacun a son test)

1. Homographe mal lu par Sudachi (辛い) : bloqué, puis accepté seulement par exception motivée.
2. Mot écrit en kana alors que JMdict l'a en kanji : accepté.
3. Verbe conjugué rattaché au mauvais mot du dictionnaire : refusé.
4. Distracteur identique à la réponse une fois converti en kana : refusé.
5. Source modifiée en amont : l'empreinte ne correspond plus, l'import s'arrête.

## Tâches

- [x] **1. Sources.** `pipeline/sources.json` (url, sha256, licence, crédit), `pipeline/fetch.py` (`fetch(name) -> Path`, arrêt si empreinte différente), `SOURCES.md`. Test : fichier altéré → erreur.
- [x] **2. Extraits.** `pipeline/build_data.py` → `data/words.json` (N5 à N3 : id, formes, lectures, natures, sens fr/en, `fr_source`, niveau), `data/kanji.json` et `data/strokes.json` (kanji N5 à N3 et kana), `data/natives.tsv.gz` (phrases de natifs déclarés, auteur, traduction française si elle existe). Mesure du dictionnaire complet.
- [x] **3. Schémas.** `schema/content.ts` (Zod) : `Segment`, `Sentence`, `Exercise`, `Lesson`, `GrammarPoint`, `ReadingException`, `AudioManifest`.
- [x] **4. Analyse.** `pipeline/analyse.py` : phrases sur stdin, segments Sudachi en JSON sur stdout.
- [x] **5. Contrôles.** `checks/run.ts` : `runChecks(input) -> Issue[]`, chaque `Issue` a un code. `npm run verifier` sort en erreur s'il en reste. Tests : une leçon valide sans aucune erreur, puis une mutation par code.
- [x] **6. Grammaire.** `content/grammar.json` : les 167 points V1, avec un détecteur quand la forme est reconnaissable. Preuve : chaque détecteur trouve des phrases de natifs, relues à la main.
- [x] **7. Répartition.** `content/programme.json` : mots, kanji, grammaire par leçon, 100 kanji à écrire. Contrôle : rien d'oublié ni de doublé.
- [x] **8. Automatisation.** GitHub Actions : contrôles à chaque envoi ; vérification mensuelle des nouvelles versions de JMdict.
- [x] **9. Bilan.** `SPEC.md` élargie (contenu maximal, accès libre), `PROGRESS.md`, chiffres réels.
