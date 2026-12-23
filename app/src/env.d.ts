declare module "virtual:fiches" {
  import type { Fiche } from "./lib/types.ts";
  const fiches: Record<string, Fiche>;
  export default fiches;
}
