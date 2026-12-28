<script lang="ts" module>
  import { navigateurInterne } from "./navigateur.ts";
  /** L'app qui a ouvert cette page, si ce n'est pas un vrai navigateur. */
  export const hote = navigateurInterne(navigator.userAgent);
</script>
<script lang="ts">
  import { site } from "./contenu.ts";
  import { iPhone } from "./Installer.svelte";
  let copie = $state<"" | "oui" | "non">("");
  async function copieAdresse() {
    try { await navigator.clipboard.writeText(site.adresse); copie = "oui"; } catch { copie = "non"; }
  }
</script>

<p>Ici, dans {hote}, tes progrès risquent de se perdre. Touche le menu, souvent trois points en haut, puis «&nbsp;Ouvrir dans le navigateur&nbsp;», ou colle l'adresse dans {iPhone ? "Safari" : "Chrome"}.</p>
<button class="bouton second" onclick={copieAdresse}>Copier l'adresse</button>
<p class="adresse" role="status">{#if copie === "oui"}<span class="oui">Adresse copiée.</span>{:else if copie === "non"}La copie n'a pas marché. L'adresse est&nbsp;: <strong>{site.adresse}</strong>{/if}</p>

<style>
  .adresse { overflow-wrap: anywhere; user-select: text; -webkit-user-select: text; } .adresse:empty { display: none; }
</style>
