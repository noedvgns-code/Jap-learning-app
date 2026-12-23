declare module "virtual:contenu" {
  export const sommaire: import("./lib/contenu.ts").Sommaire;
  export const urls: Record<string, string>;
}
