/** Un e-mail déjà préparé, que l'élève relit et envoie lui-même. L'app n'envoie rien. */
export const lienAvis = (adresse: string, nom: string) =>
  `mailto:${adresse}?subject=${encodeURIComponent(`${nom} : mon avis`)}&body=${encodeURIComponent("Ce qui m'a plu :\r\n\r\nCe qui m'a gêné, ou une erreur (leçon, phrase) :\r\n\r\n")}`;
