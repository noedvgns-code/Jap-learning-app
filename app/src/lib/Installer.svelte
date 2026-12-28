<script lang="ts" module>
  export const installee = matchMedia("(display-mode: standalone)").matches;
  /** Un iPad se présente comme un Mac, mais lui a un écran tactile. */
  export const iPhone = /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
</script>
<script lang="ts">
  import { etat } from "./etat.svelte.ts";
</script>

{#if iPhone}
  <p>Dans Safari&nbsp;: bouton Partager, puis «&nbsp;Sur l'écran d'accueil&nbsp;». L'app s'ouvre alors en plein écran, même sans connexion.</p>
  <p>Tant qu'elle reste dans Safari, ton appareil peut effacer tes progrès après sept jours sans visite.</p>
  {#if etat.journal.length}<p><strong>Tu as déjà commencé ici.</strong> L'app installée peut s'ouvrir sans tes progrès. Exporte-les d'abord dans les réglages, puis importe-les une fois l'app installée.</p>{/if}
{:else}
  <p>Sur Android, dans Chrome&nbsp;: menu, puis «&nbsp;Installer l'application&nbsp;». Sur ordinateur, le navigateur le propose souvent dans la barre d'adresse. L'app s'ouvre alors en plein écran, même sans connexion, et tes progrès sont mieux protégés.</p>
{/if}
