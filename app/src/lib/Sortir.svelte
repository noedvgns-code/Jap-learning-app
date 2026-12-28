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

<p>Tu es dans le navigateur de {hote}. Tes progrès risquent d'y rester, et l'app ne peut pas s'y installer.</p>
<p>Touche le menu, souvent trois points en haut de l'écran, puis «&nbsp;Ouvrir dans le navigateur&nbsp;». Ou copie l'adresse et colle-la dans {iPhone ? "Safari" : "Chrome"}.</p>
<button class="bouton second" onclick={copieAdresse}>Copier l'adresse</button>
<p class="adresse" role="status">{#if copie === "oui"}<span class="oui">Adresse copiée.</span>{:else if copie === "non"}La copie n'a pas marché. L'adresse est&nbsp;: <strong>{site.adresse}</strong>{/if}</p>

<style>
  .adresse { overflow-wrap: anywhere; user-select: text; -webkit-user-select: text; } .adresse:empty { display: none; }
</style>
