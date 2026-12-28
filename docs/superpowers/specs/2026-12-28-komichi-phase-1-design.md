# Komichi, phase 1 : rendre l'app partageable et préparer la vente

Validé par l'utilisateur le 28 décembre 2026, dans la conversation.

## But

Montrer l'app à d'autres, voir si elle peut rapporter un peu, sans rien vendre encore. Rien n'est verrouillé dans cette phase.

## Décidé par l'utilisateur

- Nom : **Komichi** (小道, こみち, « petit chemin » ; JMdict 1660240).
- Gratuit : module 1 (L01 à L06, son test, ses histoires et scènes), kana, sons proches, dictionnaire, vocabulaire par thème, révisions, placement, export et import.
- Payant : modules 2 à 10 **et tout ce qui viendra ensuite**. 5 €, une seule fois.
- Pendant l'essai, les modules 2 à 4 restent ouverts, avec la mention qu'ils deviendront payants.
- Hébergement : Cloudflare, adresse gratuite. Avis par e-mail, à une adresse créée exprès. Petit bouton de don, hors des leçons.

## Approches

- **Mise en ligne** : import du dépôt dans Workers Builds (retenu : quelques clics, aucun secret dans GitHub) ; envoi par GitHub Actions (demande un jeton) ; Cloudflare Pages (Cloudflare conseille Workers pour un nouveau projet).
- **Découpage** : liste des modules gratuits (retenu : un module oublié est payant, jamais donné par erreur) ; liste des modules payants (à compléter à chaque sortie) ; drapeau sur chaque leçon (dispersé).

## Conception

- `content/site.json` : nom, adresse publique, adresse d'avis, page de don. Une valeur nulle cache le bouton.
- `content/offre.json` : modules gratuits et prix. `app/src/lib/acces.ts` est le seul endroit qui dit si un module est payant.
- `app/index.html` : description, adresse canonique, Open Graph et Twitter, remplis à la construction. Image `public/partage.jpg`, produite par `decors/partage.ts`.
- Écran « À propos » (`#/apropos`) : ce qu'est l'app, comment elle est faite, gratuit et payant, avis, don, crédits.
- Accueil : deux phrases pour un nouveau visiteur, jusqu'à la première leçon ouverte. Sur iPhone et iPad hors écran d'accueil, un rappel fixe pour installer l'app.
- L'offre se voit à trois endroits : modules de l'accueil, résultat du test du dernier module gratuit, « À propos ».
- `wrangler.jsonc` : fichiers statiques de `dist`, sans code serveur.

## Ne change pas

Base IndexedDB `japonais`, champ `app: "japonais"` des sauvegardes, aucune donnée envoyée, aucun verrou.

## Plus tard

Séparer les paquets payants (phase 2), renvoyer l'ancienne adresse vers la nouvelle (une fois Cloudflare en ligne), paiement (phase 4).
