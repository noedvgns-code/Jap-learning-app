/**
 * Un plan est une feuille transparente où l'on dépose des aplats de crayon gras.
 * Toute la matière (bords friables, grain, traces de crayon) est définie ici, une seule fois.
 */
import { createCanvas, type Canvas, type SKRSContext2D } from "@napi-rs/canvas";
import { C, type Couleur } from "./palette.ts";
import type { Forme, Pt } from "./formes.ts";

/** Réglages de la matière, en pixels du décor final. */
const MATIERE = { bord: 2.6, friable: 1.2, ondule: 0.35, grain: 0.05, trace: 0.02, nappe: 0.035, papier: 0.07 };

export function hasard(graine: number) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const N = 512;
/** Bruit lissé qui se raccorde, étiré de sx par sy pixels. Moyenne 0, amplitude ±1. */
function bruit(sx: number, sy: number, graine: number): Float32Array {
  const r = hasard(graine), gx = Math.max(2, Math.round(N / sx)), gy = Math.max(2, Math.round(N / sy));
  const g = Float32Array.from({ length: gx * gy }, () => r() * 2 - 1);
  const out = new Float32Array(N * N);
  const s = (t: number) => t * t * (3 - 2 * t);
  for (let y = 0; y < N; y++) {
    const v = (y / N) * gy, j = Math.floor(v), fy = s(v - j), j2 = (j + 1) % gy;
    for (let x = 0; x < N; x++) {
      const u = (x / N) * gx, i = Math.floor(u), fx = s(u - i), i2 = (i + 1) % gx;
      const a = g[j * gx + i]! * (1 - fx) + g[j * gx + i2]! * fx, b = g[j2 * gx + i]! * (1 - fx) + g[j2 * gx + i2]! * fx;
      out[y * N + x] = a * (1 - fy) + b * fy;
    }
  }
  return out;
}
const fin = bruit(1.7, 1.7, 1), dent = bruit(3.4, 3.4, 2), onde = bruit(26, 26, 3), nappe = bruit(85, 85, 4), trace = bruit(26, 4, 5);

const rgb = (c: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) as [number, number, number];
const PAPIER = rgb(C.blanc);

/** Flou en boîte, deux passages, sur le canal alpha. */
function flou(a: Float32Array, w: number, h: number, r: number): Float32Array {
  const k = Math.max(1, Math.round(r));
  let src = a;
  for (let p = 0; p < 2; p++) {
    const t = new Float32Array(w * h), o = new Float32Array(w * h), d = 2 * k + 1;
    for (let y = 0; y < h; y++) {
      let s = 0;
      for (let x = -k; x < w; x++) {
        s += x + k < w ? src[y * w + x + k]! : 0;
        if (x - k - 1 >= 0) s -= src[y * w + x - k - 1]!;
        if (x >= 0) t[y * w + x] = s / d;
      }
    }
    for (let x = 0; x < w; x++) {
      let s = 0;
      for (let y = -k; y < h; y++) {
        s += y + k < h ? t[(y + k) * w + x]! : 0;
        if (y - k - 1 >= 0) s -= t[(y - k - 1) * w + x]!;
        if (y >= 0) o[y * w + x] = s / d;
      }
    }
    src = o;
  }
  return src;
}

export interface Options {
  /** Ne peint qu'à l'intérieur de cette forme : ombres, reflets. */
  dans?: Forme;
  opacite?: number;
  /** Rayon des bords. Petit pour les détails fins. */
  bord?: number;
}

export class Plan {
  readonly toile: Canvas;
  private readonly ctx: SKRSContext2D;
  private m = { x: 0, y: 0, sx: 1, sy: 1 };
  private readonly dx: number;

  constructor(readonly w: number, readonly h: number, graine = 1) {
    this.toile = createCanvas(w, h);
    this.ctx = this.toile.getContext("2d");
    this.dx = Math.floor(hasard(graine)() * N);
  }

  /** Dessine un objet dans son propre repère. sx négatif : en miroir. */
  en(x: number, y: number, s: number, dessin: () => void, miroir = false) {
    const m = this.m;
    this.m = { x: m.x + x * m.sx, y: m.y + y * m.sy, sx: m.sx * s * (miroir ? -1 : 1), sy: m.sy * s };
    dessin();
    this.m = m;
  }

  private place = (f: Forme): Forme => f.map((c) => c.map(([x, y]): Pt => [this.m.x + x * this.m.sx, this.m.y + y * this.m.sy]));

  private masque(f: Forme, x0: number, y0: number, w: number, h: number): Float32Array {
    const c = createCanvas(w, h), g = c.getContext("2d");
    g.fillStyle = "#fff";
    g.beginPath();
    for (const cont of f) {
      cont.forEach(([x, y], i) => (i ? g.lineTo(x - x0, y - y0) : g.moveTo(x - x0, y - y0)));
      g.closePath();
    }
    g.fill();
    return this.alpha(g, w, h);
  }

  private alpha(g: SKRSContext2D, w: number, h: number) {
    const d = g.getImageData(0, 0, w, h).data, a = new Float32Array(w * h);
    for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3]! / 255;
    return a;
  }

  peins(forme: Forme, couleur: Couleur, o: Options = {}) {
    const f = this.place(forme);
    let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const c of f) for (const [x, y] of c) [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x), Math.max(y1, y)];
    const p = 10;
    x0 = Math.max(-p, Math.floor(x0 - p)); y0 = Math.max(-p, Math.floor(y0 - p));
    x1 = Math.min(this.w + p, Math.ceil(x1 + p)); y1 = Math.min(this.h + p, Math.ceil(y1 + p));
    const w = x1 - x0, h = y1 - y0;
    if (w <= 2 || h <= 2) return;
    this.depose(this.masque(f, x0, y0, w, h), x0, y0, w, h, couleur, o);
  }

  /** Texte d'enseigne, même matière que le reste. `x`, `y` : centre du premier caractère si vertical, centre du texte sinon. */
  texte(t: string, x: number, y: number, taille: number, couleur: Couleur, o: Options & { vertical?: boolean } = {}) {
    const s = this.m.sy * taille, cx = this.m.x + x * this.m.sx, cy = this.m.y + y * this.m.sy;
    const cars = [...t], w = Math.ceil(o.vertical ? s * 1.6 : s * (cars.length + 1)), h = Math.ceil(o.vertical ? s * (cars.length * 1.06 + 1) : s * 1.8);
    const x0 = Math.floor(cx - w / 2), y0 = Math.floor(o.vertical ? cy - s : cy - h / 2);
    const g = createCanvas(w, h).getContext("2d");
    g.fillStyle = "#fff"; g.font = `700 ${s}px Enseigne`; g.textAlign = "center"; g.textBaseline = "middle";
    if (o.vertical) cars.forEach((c, i) => {
      const [px, py] = [cx - x0, cy - y0 + i * s * 1.06];
      if (c === "ー") { g.save(); g.translate(px, py); g.rotate(Math.PI / 2); g.scale(1, -1); g.fillText(c, 0, 0); g.restore(); }
      else g.fillText(c, px, py);
    });
    else g.fillText(t, cx - x0, cy - y0);
    this.depose(this.alpha(g, w, h), x0, y0, w, h, couleur, { bord: 0.5, ...o });
  }

  private depose(brut: Float32Array, x0: number, y0: number, w: number, h: number, couleur: Couleur, o: Options) {
    const r = o.bord ?? MATIERE.bord;
    const a = r < 1 ? brut : flou(brut, w, h, r), clip = o.dans ? this.masque(this.place(o.dans), x0, y0, w, h) : null;
    const base = rgb(C[couleur]), op = o.opacite ?? 1, force = Math.min(1, r / 3);
    const img = this.ctx.createImageData(w, h), d = img.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      let v = a[i]!;
      if (v < 0.02) continue;
      const X = x + x0 + this.dx + N * 4, Y = y + y0 + N * 4, k = (Y & (N - 1)) * N + (X & (N - 1));
      // traces de crayon : bruit étiré, lu en biais
      const tx = Math.round(X * 0.82 + Y * 0.57), ty = Math.round(Y * 0.82 - X * 0.57) + N * 8, kt = (ty & (N - 1)) * N + (tx & (N - 1));
      const pres = 4 * v * (1 - v);
      v += pres * force * 0.5 * (dent[k]! * MATIERE.friable * 0.6 + fin[k]! * MATIERE.friable * 0.4 + onde[k]! * MATIERE.ondule);
      const s = Math.max(0, Math.min(1, (v - 0.4) / 0.2));
      let al = s * s * (3 - 2 * s) * op;
      if (clip) al *= clip[i]!;
      if (al <= 0) continue;
      const ton = 1 + fin[k]! * MATIERE.grain + trace[kt]! * MATIERE.trace + nappe[k]! * MATIERE.nappe;
      const blanc = Math.max(0, dent[k]! * 0.85 + trace[kt]! * 0.35 - 0.4) * MATIERE.papier * 2;
      for (let c = 0; c < 3; c++) d[i * 4 + c] = Math.min(255, base[c]! * ton * (1 - blanc) + PAPIER[c]! * blanc);
      d[i * 4 + 3] = al * 255;
    }
    const t = createCanvas(w, h);
    t.getContext("2d").putImageData(img, 0, 0);
    this.ctx.drawImage(t, x0, y0);
  }

  /** Halo de lampe, granuleux comme le reste. */
  halo(x: number, y: number, rayon: number, couleur: Couleur, force = 0.5) {
    const cx = this.m.x + x * this.m.sx, cy = this.m.y + y * this.m.sy, R = rayon * this.m.sy;
    const x0 = Math.floor(cx - R), y0 = Math.floor(cy - R), w = Math.ceil(R * 2), b = rgb(C[couleur]);
    const t = createCanvas(w, w), g = t.getContext("2d"), img = g.createImageData(w, w);
    for (let j = 0; j < w; j++) for (let i = 0; i < w; i++) {
      const q = 1 - Math.hypot(i - R, j - R) / R;
      if (q <= 0) continue;
      const k = ((j + y0 + N * 4) & (N - 1)) * N + ((i + x0 + N * 4) & (N - 1)), p = (j * w + i) * 4;
      img.data[p] = b[0]; img.data[p + 1] = b[1]; img.data[p + 2] = b[2];
      img.data[p + 3] = Math.max(0, q * q * force * (1 + dent[k]! * 0.3 + fin[k]! * 0.15)) * 255;
    }
    g.putImageData(img, 0, 0);
    this.ctx.drawImage(t, x0, y0);
  }
}
