<script lang="ts">
  /** Pictogrammes tracés à la main, un seul trait partout. */
  const T = {
    maison: "M4 11.5 12 5l8 6.5M6.5 10v9h11v-9M10.5 19v-5h3v5",
    son: "M4 9.5v5h3.2L12 18.6V5.4L7.2 9.5zM15.4 9a4.2 4.2 0 0 1 0 6M18 6.4a8 8 0 0 1 0 11.2",
    lent: "M4 17.5h13.5M6 17.5c-.6-5 2-8.5 6-8.500s6 3.5 5.5 7.500M17.5 13.500c1-2.6 3.7-2.8 4-.9.2 1.5-1.5 2.5-4 2.400M8 17.500V20M15 17.500V20",
    drapeau: "M6 20.500V4.500M6 5.500c4-2.2 7 1.8 12-.2v8.500c-5 2-8-2-12 .2",
    gauche: "M15 5l-7 7 7 7",
    droite: "M9 5l7 7-7 7",
    coche: "M5 12.500l4.5 4.500L19 7",
    refaire: "M18.500 12a6.500 6.500 0 1 1-2-4.700M18.500 4v4H14.500",
    loupe: "M10.5 4.500a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM15 15l5 5",
    reglages: "M4 7.500h9M17 7.500h3M4 16.500h3M11 16.500h9M15 5v5M9 14v5",
    crayon: "M5 19l1-4.500L16 4.500l3.5 3.5-10 10zM14 6.500l3.5 3.5",
    livre: "M12 7.500c-2-1.800-4.500-2.300-8-2.200v12c3.500-.1 6 .4 8 2.200 2-1.800 4.500-2.300 8-2.200v-12c-3.500-.1-6 .4-8 2.200zM12 7.500v12",
    micro: "M12 4a2.600 2.600 0 0 0-2.600 2.600v5a2.600 2.600 0 0 0 5.200 0v-5A2.600 2.600 0 0 0 12 4zM6.500 11.500a5.500 5.500 0 0 0 11 0M12 17v3.500",
    bulle: "M4.500 6.500c4-1.600 11-1.600 15 0 1.300 3 1.300 6 0 8.500-2.500 1-5 1.300-7.500 1.200L8 19.500v-3.700c-1.300-.2-2.500-.4-3.500-.8-1.300-2.500-1.300-5.500 0-8.500z",
    progres: "M5.5 19.500v-5M12 19.500V9.500M18.500 19.500V4.500",
    liste: "M8 6.500h12M8 12h12M8 17.500h12M4 6.500h.01M4 12h.01M4 17.500h.01",
  } as const;
  let { nom, taille = 24 }: { nom: keyof typeof T; taille?: number } = $props();
</script>

<svg viewBox="0 0 24 24" width={taille} height={taille} aria-hidden="true"><path d={T[nom]} fill="none" stroke="currentColor" stroke-width={nom === "liste" ? 2.6 : 2.2} stroke-linecap="round" stroke-linejoin="round" /></svg>
