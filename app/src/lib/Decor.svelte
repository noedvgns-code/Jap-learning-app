<script lang="ts">
  import { decor, lieux, PLANS } from "./contenu.ts";
  import { lumiere } from "./lumiere.svelte.ts";

  /** `anime` : feuilles ou pluie. Coupé sur les petites images d'en-tête. */
  let { lieu, place = "50% 50%", anime = true }: { lieu: string; place?: string; anime?: boolean } = $props();

  let toile = $state<HTMLCanvasElement>();
  /** Pluie la nuit, quelques feuilles le jour, rien dans les lieux qui n'en veulent pas ni si l'utilisateur préfère moins de mouvement. */
  $effect(() => {
    const c = toile, g = c?.getContext("2d"), pluie = lieu === "tokyo-nuit";
    const calme = matchMedia("(prefers-reduced-motion: reduce)");
    if (!c || !g || !anime || lieux[lieu]?.sansFeuilles || calme.matches) return;
    let w = 0, h = 0, id = 0, avant = 0;
    const taille = () => { w = c.width = c.clientWidth; h = c.height = c.clientHeight; };
    const ro = new ResizeObserver(taille);
    ro.observe(c);
    const n = pluie ? 70 : 7;
    const gouttes = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), v: 0.6 + Math.random() * 0.4, p: Math.random() * 7 }));
    const image = (t: number) => {
      id = requestAnimationFrame(image);
      if (t - avant < 32) return;
      const dt = Math.min(0.1, (t - avant) / 1000);
      avant = t;
      g.clearRect(0, 0, w, h);
      g.lineCap = "round";
      for (const q of gouttes) {
        if (pluie) {
          q.y += q.v * dt * 1.15;
          g.strokeStyle = `rgb(205 222 255 / ${0.2 + q.v * 0.25})`;
          g.lineWidth = 1 + q.v;
          g.beginPath(); g.moveTo(q.x * w, q.y * h); g.lineTo(q.x * w - 3, q.y * h + 13 * q.v + 5); g.stroke();
        } else {
          q.y += q.v * dt * 0.045; q.x -= dt * 0.012 * (1 + Math.sin(t / 900 + q.p));
          g.save(); g.translate(q.x * w, q.y * h); g.rotate(Math.sin(t / 700 + q.p) * 0.9 + 0.5);
          g.fillStyle = q.p > 3.5 ? "#86cb5c" : "#b4d957"; g.beginPath(); g.ellipse(0, 0, 6.5, 3, 0, 0, 7); g.fill(); g.restore();
        }
        if (q.y > 1.02) { q.y = -0.03; q.x = Math.random() * 1.1; }
        if (q.x < -0.03) q.x = 1.02;
      }
    };
    const veille = () => { cancelAnimationFrame(id); if (!document.hidden) id = requestAnimationFrame(image); };
    document.addEventListener("visibilitychange", veille);
    veille();
    return () => { cancelAnimationFrame(id); ro.disconnect(); document.removeEventListener("visibilitychange", veille); };
  });
</script>

<div class="decor" aria-hidden="true">
  {#each PLANS as p (lieu + p)}
    <picture>
      <source media="(min-aspect-ratio: 1/1)" srcset={decor(lieu, "paysage", p)} />
      <img src={decor(lieu, "portrait", p)} alt="" style:object-position={place} class={p} />
    </picture>
  {/each}
  <div class={["heure", lumiere.moment]}></div>
  <canvas bind:this={toile}></canvas>
</div>

<style>
  .decor, img, canvas, .heure { position: absolute; inset: 0; width: 100%; height: 100%; }
  .decor { overflow: hidden; }
  img { object-fit: cover; }
  /* Un voile de couleur suit l'heure : le même décor, une autre lumière. */
  .heure { mix-blend-mode: multiply; }
  .matin { background: #ffe9cf; } .soir { background: linear-gradient(#ffc08f, #ffdcb0); } .nuit { background: #7d86d8; }
  canvas { pointer-events: none; }
</style>
