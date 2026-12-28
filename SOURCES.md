# Sources et licences

Versions exactes, adresses et empreintes : [`pipeline/sources.json`](pipeline/sources.json). Ces crédits sont affichés dans l'app, page « À propos ».

| Source | Usage | Licence | Crédit |
|---|---|---|---|
| [JMdict](https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project), [KANJIDIC2](https://www.edrdg.org/wiki/index.php/KANJIDIC_Project) | mots, kanji | [CC BY-SA 4.0](https://www.edrdg.org/edrdg/licence.html) | Electronic Dictionary Research and Development Group |
| Traductions françaises de JMdict | sens en français | **Voir ci-dessous** | Jean-Marc Desperrier ; projet d'internationalisation de JMdict |
| Sens français des kanji (KANJIDIC2) | sens | avec KANJIDIC2 | Alain Thierion |
| [jmdict-simplified](https://github.com/scriptin/jmdict-simplified) | mise en forme JSON | CC BY-SA 4.0 | scriptin |
| [KanjiVG](https://kanjivg.tagaini.net) | tracés | CC BY-SA 3.0 | Ulrich Apel |
| [Tatoeba](https://tatoeba.org) | phrases | CC BY 2.0 FR | auteur de chaque phrase, conservé dans les données |
| [JLPT Resources](http://www.tanos.co.uk/jlpt/), avec les [correspondances de stephenmk](https://github.com/stephenmk/yomitan-jlpt-vocab) | estimation du niveau | CC BY ; correspondances CC BY-SA 4.0 | Jonathan Waller ; stephenmk |
| [Sudachi](https://github.com/WorksApplications/SudachiPy) et son dictionnaire | contrôle du contenu, non distribué | Apache 2.0 | Works Applications |
| [Zen Maru Gothic](https://github.com/googlefonts/zen-marugothic) | enseignes des décors | SIL OFL 1.1 | The Zen Project Authors |
| [Klee One](https://github.com/fontworks-fonts/Klee) | japonais de l'interface, tracé proche de l'écriture à la main | SIL OFL 1.1 | The Klee Project Authors |
| [Alegreya Sans](https://github.com/huertatipografica/Alegreya-Sans) | français de l'interface | SIL OFL 1.1 | The Alegreya Sans Project Authors |
| [VOICEVOX Nemo](https://voicevox.hiroshiba.jp/nemo/) | voix de l'app (`public/audio/`) | [conditions de VOICEVOX Nemo](https://voicevox.hiroshiba.jp/nemo/term/) | VOICEVOX Nemo |
| [VOICEVOX Core](https://github.com/VOICEVOX/voicevox_core), son [ONNX Runtime](https://github.com/VOICEVOX/onnxruntime-builder) et le dictionnaire [Open JTalk](https://open-jtalk.sourceforge.net/) | fabrication des voix, non distribués | MIT ; conditions propres ; BSD modifiée | VOICEVOX ; Nagoya Institute of Technology |

Le contenu de ce projet dérivé de ces sources est publié en **CC BY-SA 4.0**.

## Obligations

- **JMdict et KANJIDIC2** : crédit dans une page de l'app, lien vers la licence, mise à jour régulière des données. Une tâche mensuelle signale les nouvelles versions.
- **Tatoeba** : l'auteur accompagne chaque phrase. Les contrôles refusent un auteur faux ou une phrase modifiée.
- **VOICEVOX Nemo** : usage libre, commercial ou non, avec le crédit « VOICEVOX Nemo ». Interdits : s'en servir pour l'apprentissage automatique, pour un contenu contraire aux bonnes mœurs, ou nuire à autrui. **Quiconque réutilise les fichiers de `public/audio/` doit respecter ces mêmes conditions** ; ils ne sont pas sous CC BY-SA.
- **Listes JLPT** : estimations non officielles, à dire dans l'app.

## Traductions françaises de JMdict

L'EDRDG précise que ces traductions ont leurs propres ayants droit. Sa [documentation](https://www.edrdg.org/wwwjdic/wwwjdicinf.html) les attribue à deux ensembles :
- environ 11 400 entrées du *Dictionnaire français-japonais* de Jean-Marc Desperrier, traduit d'EDICT ;
- environ 4 200 entrées du projet d'internationalisation de JMdict.

Je n'ai pas trouvé de licence écrite propre à ces textes. Ils sont dérivés d'EDICT, lui-même en partage à l'identique, et diffusés publiquement par l'EDRDG avec JMdict. Ils sont donc utilisés avec leur crédit, et repérés dans les données par `fr_source: "jmdict"` pour pouvoir être retirés d'un coup si un ayant droit le demande. Les traductions faites pour ce projet portent `fr_source: "generated"`.

## Corrections apportées aux sources

- **Listes JLPT** : 15 entrées pointaient vers un mauvais mot de JMdict (コップ « flic » au lieu de « verre », ボタン « pivoine » au lieu de « bouton »…). Détail et raisons dans [`pipeline/jlpt_corrections.json`](pipeline/jlpt_corrections.json). Les niveaux N5 et N4 ont été relus mot à mot ; **le N3 ne l'a été que par comparaison automatique**.
- **JMdict** : l'entrée 9999999, qui n'est pas un mot mais une date, est ignorée.

## Pas encore utilisées

- **Kanjium** (accent de hauteur) : CC BY-SA 4.0, fiabilité à évaluer.
