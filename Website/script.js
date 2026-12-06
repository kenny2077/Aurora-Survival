// Aurora Survival: progressive enhancement only. Every word on the page is in the HTML.
const navToggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const RM = reduceMotion.matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------- Smooth scroll: Lenis (self-hosted, MIT), as on Aurora Forge; native scroll otherwise ---------- */
const lenis = !RM && window.Lenis ? new window.Lenis({ lerp: 0.09, wheelMultiplier: 0.95, smoothWheel: true }) : null;
document.addEventListener("click", (event) => {
  const link = event.target.closest?.('a[href^="#"]');
  const target = link && link.getAttribute("href").length > 1 && document.querySelector(link.getAttribute("href"));
  if (!target || !lenis || event.defaultPrevented) return;
  event.preventDefault();
  lenis.scrollTo(target, { duration: 1.3 }); // sections carry their own scroll-margin-top
  history.replaceState(null, "", link.getAttribute("href"));
});

/* ---------- Navigation ---------- */
function closeNavigation() {
  navToggle?.setAttribute("aria-expanded", "false");
  navLinks?.classList.remove("is-open");
}

navToggle?.addEventListener("click", () => {
  const isOpen = navToggle.getAttribute("aria-expanded") === "true";
  navToggle.setAttribute("aria-expanded", String(!isOpen));
  navLinks?.classList.toggle("is-open", !isOpen);
});

navLinks?.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeNavigation();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navToggle?.getAttribute("aria-expanded") === "true") {
    closeNavigation();
    navToggle?.focus();
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 800) closeNavigation();
});

/* ---------- Pixel field: the signature motif ----------
   A low-res buffer upscaled with nearest-neighbour and 1px seams. A fine pointer
   acts as a headlamp: cells it passes light up, then cool back to the base image.
   Idle fields cost nothing: they redraw only while dirty or warm. */
const LAMP = [[255, 170, 92], [255, 228, 176]];
const CONTOUR = [[21, 217, 197], [190, 255, 246]];
const AURORA = [[21, 217, 197], [117, 70, 255]];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => n / 16);

class PixelField {
  constructor(canvas, { cell, paint, heat = LAMP, alt = AURORA, seam = "rgba(3,10,9,.4)", radius = 3, decay = 0.9, strength = 1 }) {
    this.c = canvas;
    this.ctx = canvas.getContext("2d");
    this.low = document.createElement("canvas");
    this.lctx = this.low.getContext("2d");
    Object.assign(this, { cellFor: cell, paint, heatColors: heat, altColors: alt, seam, radius, decay, strength });
    this.visible = true;
    this.last = null;
    new ResizeObserver(() => this.resize()).observe(canvas);
    new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.dirty = true;
    }).observe(canvas);
  }

  resize() {
    const w = this.c.clientWidth;
    const h = this.c.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.cell = typeof this.cellFor === "function" ? this.cellFor(w, h) : this.cellFor;
    this.cols = Math.ceil(w / this.cell);
    this.rows = Math.ceil(h / this.cell);
    this.scale = this.cell * dpr;
    this.c.width = Math.round(w * dpr);
    this.c.height = Math.round(h * dpr);
    this.low.width = this.cols;
    this.low.height = this.rows;
    this.img = this.lctx.createImageData(this.cols, this.rows);
    const n = this.cols * this.rows;
    this.base = new Float32Array(n * 3);
    this.react = new Float32Array(n);
    this.alt = new Uint8Array(n);
    this.heat = new Float32Array(n);
    this.repaint();
  }

  repaint() {
    if (!this.base) return;
    this.react.fill(1);
    this.alt.fill(0);
    this.paint(this);
    this.dirty = true;
  }

  stamp(cx, cy) {
    const r = this.radius;
    for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(this.rows - 1, Math.ceil(cy + r)); y++) {
      for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(this.cols - 1, Math.ceil(cx + r)); x++) {
        const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / r;
        if (d >= 1) continue;
        const i = y * this.cols + x;
        this.heat[i] = Math.max(this.heat[i], 1 - d * d * 0.9);
      }
    }
  }

  warm(clientX, clientY) {
    if (!this.visible || !this.base) return;
    const rect = this.c.getBoundingClientRect();
    const x = (clientX - rect.left) / this.cell;
    const y = (clientY - rect.top) / this.cell;
    if (x < -4 || y < -4 || x > this.cols + 4 || y > this.rows + 4) {
      this.last = null;
      return;
    }
    const p = this.last || [x, y];
    const steps = Math.max(1, Math.ceil(Math.hypot(x - p[0], y - p[1]) / 1.2));
    for (let s = 1; s <= steps; s++) this.stamp(p[0] + ((x - p[0]) * s) / steps, p[1] + ((y - p[1]) * s) / steps);
    this.last = [x, y];
  }

  frame() {
    if (!this.visible || !this.img) return;
    const H = this.heat;
    let hot = false;
    for (let i = 0; i < H.length; i++) {
      if (H[i] > 0) {
        H[i] = H[i] < 0.08 ? 0 : H[i] * this.decay;
        hot = true;
      }
    }
    if (!hot && !this.dirty) return;
    const d = this.img.data;
    const B = this.base;
    for (let i = 0; i < H.length; i++) {
      let r = B[i * 3];
      let g = B[i * 3 + 1];
      let b = B[i * 3 + 2];
      const h = H[i] * this.react[i];
      if (h > 0.3) {
        const q = Math.ceil(h * 4) / 4; // four light levels keep it pixelated
        const [a, z] = this.alt[i] ? this.altColors : this.heatColors;
        const k = (0.35 + q * 0.55) * this.strength;
        r += (a[0] + (z[0] - a[0]) * q - r) * k;
        g += (a[1] + (z[1] - a[1]) * q - g) * k;
        b += (a[2] + (z[2] - a[2]) * q - b) * k;
      }
      d[i * 4] = r;
      d[i * 4 + 1] = g;
      d[i * 4 + 2] = b;
      d[i * 4 + 3] = 255;
    }
    this.lctx.putImageData(this.img, 0, 0);
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.low, 0, 0, this.cols * this.scale, this.rows * this.scale);
    ctx.fillStyle = this.seam;
    for (let x = 1; x <= this.cols; x++) ctx.fillRect(Math.round(x * this.scale) - 1, 0, 1, this.c.height);
    for (let y = 1; y <= this.rows; y++) ctx.fillRect(0, Math.round(y * this.scale) - 1, this.c.width, 1);
    this.dirty = false;
  }
}

/* ---------- Hero: the Milky Way over an alpine lake, in square lamps ----------
   The photograph (640 by 360, assets/hero/milky-way.webp) is the one behind the approved
   trendradar-daily Milky Way animation, and so is the treatment: its halftone and colour
   matching are adapted from bas3line/ascii (MIT License, Copyright (c) 2026 bas3line; full
   notice in third-party-notices.txt). The sky's existing cloud and dust contrast is lifted at
   three scales; stars twinkle and the Milky Way's dust scintillates; the lake flows, its
   ripples carrying the village lights' reflections; now and then a star falls. Each
   cell is a square lamp in Aurora Forge's grammar, its colour snapped to 64 colours taken from
   the photograph. A click on the sky sends a shooting star through the point clicked; a click on
   the lake drops a stone in it, as on Aurora Forge's bay. */
function photoScene(hero) {
  const canvas = hero.querySelector(".hero-field");
  const ctx = canvas && canvas.getContext("2d");
  if (!ctx) return null;

  const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const PALETTE = [
    "#14222b", "#fcfef8", "#f8840c", "#5e98ab", "#970702", "#fffb41", "#7a5d28", "#cbaa9a", "#4c547f", "#1a6b8d", "#a9ced9",
    "#8a8993", "#d3ad47", "#ef4505", "#9d5d48", "#4e3323", "#b4907b", "#f8e5a1", "#0e2f76", "#597899", "#d5c2c5", "#62697c",
    "#9ba6b4", "#3d484c", "#2f1b13", "#7f92ac", "#b97320", "#c5d6d8", "#144d7f", "#f3c465", "#070e71", "#ccebf0", "#94785f",
    "#33879a", "#e2dcd5", "#718197", "#862507", "#fcd231", "#080c13", "#56564f", "#d40801", "#c3a066", "#c96007", "#804217",
    "#a3a28c", "#405761", "#1a3946", "#7cafc0", "#91bfce", "#da9218", "#2d343e", "#374279", "#746750", "#f7b020", "#989b9c",
    "#a65b17", "#7b9a9f", "#d97410", "#e9dbb4", "#b5b3ba", "#b1350e", "#e5c092", "#b3964c", "#3d6b8b",
  ].map(hex);
  const pack = ([r, g, b]) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
  const [GR, GG, GB] = hex("#061311"); // unlit lamps are the page's own night
  const GROUND = pack([GR, GG, GB]);
  const lut = new Uint8Array(32768).fill(255);
  const nearest = (r, g, b) => {
    const k = (Math.min(31, (r * 31.99) | 0) << 10) | (Math.min(31, (g * 31.99) | 0) << 5) | Math.min(31, (b * 31.99) | 0);
    if (lut[k] !== 255) return lut[k];
    let best = 0, bd = Infinity;
    PALETTE.forEach(([pr, pg, pb], i) => {
      const dr = pr / 255 - r, dg = pg / 255 - g, db = pb / 255 - b, d = 0.3 * dr * dr + 0.5 * dg * dg + 0.2 * db * db;
      if (d < bd) { bd = d; best = i; }
    });
    return (lut[k] = best);
  };
  const cl = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const sm = (a, b, v) => { const k = cl((v - a) / (b - a)); return k * k * (3 - 2 * k); };
  const DITHER = BAYER.map((v) => v - 0.47);
  const LAMPS = [0.45, 0.65, 0.85]; // a lit lamp's side, as a share of its cell, for each brightness step
  let COVER = [0, 0.2, 0.42, 0.72]; // ...and the share of the cell it lights, measured once the lamp is drawn
  const PERIOD = 12, TAU = Math.PI * 2;

  // ---- the photograph, read once, with the masks and contrast the treatment needs
  const SW = 640, SH = 360, SN = SW * SH;
  let sr, sg, sb, skyM, waterM, starM, boostM, reflM;
  const RIDGE = [[0, 0.524], [0.04, 0.516], [0.085, 0.558], [0.14, 0.61], [0.2, 0.656], [0.29, 0.682],
    [0.36, 0.688], [0.44, 0.663], [0.51, 0.639], [0.6, 0.616], [0.72, 0.567], [0.82, 0.56], [0.93, 0.508], [1, 0.49]];
  const LAKE = [[0.303, 0.814], [0.375, 0.798], [0.43, 0.814], [0.49, 0.833], [0.56, 0.864], [0.63, 0.907],
    [0.7, 0.957], [0.74, 1], [0.405, 1], [0.36, 0.932], [0.323, 0.87]];
  const blur = (a, rad) => {
    const h = new Float32Array(SN), o = new Float32Array(SN);
    for (let y = 0; y < SH; y++) {
      let s = 0;
      for (let x = -rad; x <= rad; x++) s += a[y * SW + Math.max(0, Math.min(SW - 1, x))];
      for (let x = 0; x < SW; x++) { h[y * SW + x] = s / (2 * rad + 1); s += a[y * SW + Math.min(SW - 1, x + rad + 1)] - a[y * SW + Math.max(0, x - rad)]; }
    }
    for (let x = 0; x < SW; x++) {
      let s = 0;
      for (let y = -rad; y <= rad; y++) s += h[Math.max(0, Math.min(SH - 1, y)) * SW + x];
      for (let y = 0; y < SH; y++) { o[y * SW + x] = s / (2 * rad + 1); s += h[Math.min(SH - 1, y + rad + 1) * SW + x] - h[Math.max(0, y - rad) * SW + x]; }
    }
    return o;
  };
  function study(data) {
    sr = new Float32Array(SN); sg = new Float32Array(SN); sb = new Float32Array(SN);
    const lum = new Float32Array(SN);
    for (let k = 0; k < SN; k++) {
      sr[k] = data[k * 4] / 255; sg[k] = data[k * 4 + 1] / 255; sb[k] = data[k * 4 + 2] / 255;
      lum[k] = 0.2126 * sr[k] + 0.7152 * sg[k] + 0.0722 * sb[k];
    }
    const fine = blur(lum, 1), clouds = blur(blur(lum, 3), 3), around = blur(blur(lum, 22), 22);
    skyM = new Float32Array(SN); waterM = new Float32Array(SN); starM = new Float32Array(SN); boostM = new Float32Array(SN);
    const inLake = (x, y) => {
      let inside = false;
      for (let i = 0, j = LAKE.length - 1; i < LAKE.length; j = i++) {
        const [a, b] = LAKE[i], [c, d] = LAKE[j];
        if ((b > y) !== (d > y) && x < ((c - a) * (y - b)) / (d - b) + a) inside = !inside;
      }
      return inside;
    };
    const shore = (x, y) => {
      let m = 1;
      for (let i = 0; i < LAKE.length; i++) {
        const [ax, ay] = LAKE[i], [bx, by] = LAKE[(i + 1) % LAKE.length], dx = bx - ax, dy = by - ay;
        const q = cl(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy));
        m = Math.min(m, Math.hypot(x - ax - q * dx, y - ay - q * dy));
      }
      return m;
    };
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
      const k = y * SW + x, u = (x + 0.5) / SW, v = (y + 0.5) / SH;
      let s = 0;
      while (s < RIDGE.length - 2 && u > RIDGE[s + 1][0]) s++;
      const [a, b] = RIDGE[s], [c, d] = RIDGE[s + 1], horizon = b + ((d - b) * (u - a)) / (c - a);
      const S = (skyM[k] = sm(horizon - 0.045, horizon - 0.11, v));
      if (inLake(u, v)) waterM[k] = sm(0, 0.022, shore(u, v));
      if (x > 0 && x < SW - 1 && y > 0 && y < SH - 1 && S > 0.9) {
        const peak = Math.max(sr[k], sg[k], sb[k]);
        const nb = [k - 1, k + 1, k - SW, k + SW].reduce((t, i) => t + Math.max(sr[i], sg[i], sb[i]), 0) / 4;
        starM[k] = sm(0.07, 0.23, peak - nb);
      }
      // lift the dust and cloud contrast already in the sky, without sharpening single stars
      const st = (clouds[k] - around[k]) / (around[k] + 0.045), fs = (fine[k] - clouds[k]) / (clouds[k] + 0.06);
      boostM[k] = Math.exp(S * Math.max(-0.66, Math.min(0.18, st * (st > 0 ? 0.7 : 2.8) + fs * 0.55)));
    }
    // each lake pixel gathers the village lights above it on the shore: their reflection, a column
    // of light that fades with distance down into the water
    reflM = new Float32Array(SN);
    for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) {
      const k = y * SW + x;
      if (!waterM[k]) continue;
      let acc = 0;
      for (let d = 2; d < 60 && y - d >= 0; d++) {
        const j = k - d * SW, warm = (1 - skyM[j]) * (1 - waterM[j]) * sm(0.12, 0.35, sr[j] - sb[j]) * sm(0.25, 0.6, Math.max(sr[j], sg[j]));
        if (warm) acc += warm * Math.exp(-d / 22);
      }
      reflM[k] = Math.min(1, acc * 0.7) * waterM[k];
    }
  }
  const sample = (A, x, y) => {
    x = Math.max(0, Math.min(SW - 1.001, x)); y = Math.max(0, Math.min(SH - 1.001, y));
    const i = x | 0, j = y | 0, fx = x - i, fy = y - j, k = j * SW + i;
    const a = A[k], b = A[k + 1], c = A[k + SW], d = A[k + SW + 1];
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };

  // ---- the lamp grid
  let W = 0, H = 0, lamp = 4, P = 4, masks = [], tiles = [], size = "";
  let cx, cy, cS, cW, cStar, cBoost, cR, cG, cB, cTw; // each cell's place in the photograph, its masks, colour and twinkle
  let img = null, px32 = null;
  function glyphMasks() {
    masks = LAMPS.map((f) => {
      const m = new Float32Array(P * P), side = Math.max(1, Math.round(P * f)), o = (P - side) >> 1;
      for (let y = o; y < o + side; y++) m.fill(1, y * P + o, y * P + o + side);
      return m;
    });
    COVER = [0, ...LAMPS.map((f) => Math.max(1, Math.round(P * f)) ** 2 / (P * P))];
    tiles = LAMPS.map(() => []); // (tiles.ground, the unlit cell, is made on first use)
  }
  const tileFor = (gi, ci) => {
    let t = tiles[gi][ci];
    if (t) return t;
    const [r, g, b] = PALETTE[ci], m = masks[gi];
    t = tiles[gi][ci] = new Uint32Array(P * P);
    for (let i = 0; i < P * P; i++) { const a = m[i]; t[i] = pack([Math.round(GR + (r - GR) * a), Math.round(GG + (g - GG) * a), Math.round(GB + (b - GB) * a)]); }
    return t;
  };

  const wishes = []; // shooting stars, sent by clicks or falling on their own: [start, x, y, dx, dy, speed], in cells
  let nextFall = 2.5; // when the next star falls on its own
  const stones = []; // stones dropped in the lake: { x, y, t0 }, in cells
  let t = 0, born = performance.now(), last = 0, visible = true, dirty = true;

  // One lamp: its light from the photograph, the treatment, the lake's motion and any shooting
  // star, written as a whole tile (an unlit cell is written as night).
  let ph = 0, dyn = null, lit = new Set(), cellScale = 1;
  const groundTile = () => tiles.ground || (tiles.ground = new Uint32Array(P * P).fill(GROUND));
  function lampAt(k, s) {
    const x = k % W, r = (k / W) | 0, S = cS[k], Wt = cW[k], X = cx[k], Y = cy[k];
    let R = cR[k], G = cG[k], B = cB[k], sx = X, pulse = 1, crest = 0;
    if (Wt) {
      // the lake flows: ripples travel across it, swaying what it reflects, more toward the near shore
      sx = X + Wt * (0.9 + 2.2 * (Y / SH - 0.8)) * Math.sin(Y * 0.65 - t * 1.7);
      const sy = Y + Wt * 0.3 * Math.sin(X * 0.13 + t * 0.6);
      // rings from a dropped stone push the reflections aside and catch the light on their crests
      let push = 0;
      for (const st of stones) {
        const age = t - st.t0, dx = x + 0.5 - st.x;
        if (Math.abs(dx) > age * 16 + 4) continue;
        const dist = Math.hypot(dx, (r + 0.5 - st.y) * 2.4);
        for (let n = 0; n < 3; n++) {
          const front = age * 16 - n * 6, ring = Math.abs(dist - front);
          if (front < 0 || ring >= 3) continue;
          const kk = (1 - ring / 3) * (1 - age / 2.4) * (1 - n * 0.25);
          push += kk * 3 * Math.sign(dx || 1); crest += kk;
        }
      }
      sx += push / cellScale;
      R = sample(sr, sx, sy); G = sample(sg, sx, sy); B = sample(sb, sx, sy);
      pulse += Wt * (0.1 * Math.sin(3 * ph + Y * 0.72 + X * 0.15) + 0.14 * Math.sin(X * 0.21 + Y * 0.9 - t * 2.2));
    }
    if (cTw[k]) { // stars twinkle and the dust scintillates, each at its own pace
      const h = (k * 0.6180339) % 1;
      pulse += cTw[k] * Math.sin(t * (1.4 + 3.2 * h) + h * 40 + 2 * ph);
    }
    const peak = Math.max(R, G, B, 1e-4);
    // (capped at 0.7 rather than the GIF's 0.92, and pushed through a 1.25 power: a night whose
    // darks fall away, so the lit dust, stars and lights stand out crisply)
    const tone = 1 - Math.exp(-2 * Math.pow(peak * pulse * cBoost[k], 1.15));
    let level = 0.7 * Math.pow(tone, 1.25);
    // the village lights keep their full strength, so they read as points of light in the dim
    const lights = (1 - S) * sm(0.12, 0.35, R - B);
    if (lights) level += (0.92 * tone - level) * lights;
    // darker ink in the sky keeps its bright dots from crowding the copy
    const inkPeak = 0.94 - S * 0.3 * (1 - sm(0.08, 0.52, level)), ink = inkPeak * 0.88; // (lamps a little dimmer than the GIF's ink)
    let cr = (R / peak) * ink, cg = (G / peak) * ink, cb = (B / peak) * ink;
    if (Wt) {
      // the lights' reflections break into flowing dashes on the ripples
      const rf = sample(reflM, sx + Wt * 1.4 * Math.sin(Y * 1.3 - t * 2.6), Y);
      if (rf > 0.01) {
        const glint = rf * cl(0.35 + 0.65 * Math.sin(Y * 1.9 + X * 0.3 - t * 3.1)) * (0.75 + 0.25 * Math.sin(t * 1.3 + X));
        level = Math.max(level, 0.85 * glint);
        const m = cl(glint * 1.6);
        cr += (0.98 - cr) * m; cg += (0.62 - cg) * m; cb += (0.2 - cb) * m;
      }
    }
    if (crest) { const m = cl(crest); level = Math.max(level, 0.55 * m); cr += (0.82 - cr) * m; cg += (0.92 - cg) * m; cb += (1 - cb) * m; }
    if (s) { level = Math.max(level, s); const m = cl(s * 1.2); cr += (0.92 - cr) * m; cg += (0.96 - cg) * m; cb += (1 - cb) * m; }
    const density = cl(level / inkPeak);
    let lo = 0;
    while (lo < 2 && COVER[lo + 1] < density) lo++;
    const mix = cl((density - COVER[lo]) / (COVER[lo + 1] - COVER[lo]));
    const step = lo + (mix > DITHER[(r & 3) * 4 + (x & 3)] + 0.5 ? 1 : 0);
    const tile = step ? tileFor(step - 1, nearest(cl(cr), cl(cg), cl(cb))) : groundTile(), stride = W * P;
    for (let j = 0, p = r * P * stride + x * P, q = 0; j < P; j++, p += stride - P) for (let i = 0; i < P; i++) px32[p++] = tile[q++];
  }

  // Each frame repaints only what moves: the lake, the stars and any shooting star (and the
  // cells a shooting star has just left). Everything else was painted once, at resize.
  function shade() {
    ph = ((((t % PERIOD) + PERIOD) % PERIOD) / PERIOD) * TAU;
    // now and then a star falls on its own, somewhere in the upper sky, heading down at a slant
    if (!RM && t > nextFall) {
      nextFall = t + 4 + Math.random() * 5;
      for (let i = 0; i < 20; i++) {
        const x = Math.random() * W, r = Math.random() * H * 0.4;
        if (cS[(r | 0) * W + (x | 0)] < 0.9) continue;
        const a = (x < W / 2 ? 0.45 : Math.PI - 0.45) + (Math.random() - 0.5) * 0.5;
        if (wishes.length > 5) wishes.shift();
        wishes.push([t, x, r, Math.cos(a), Math.sin(a) * 0.75, 110 + Math.random() * 60]);
        break;
      }
    }
    const streak = new Map();
    while (wishes.length && t - wishes[0][0] > 1.1) wishes.shift();
    while (stones.length && t - stones[0].t0 > 2.4) stones.shift();
    for (const [start, x0, y0, dx, dy, speed] of wishes) {
      const age = t - start;
      if (age < 0 || age > 1.1) continue;
      const fade = sm(0, 0.12, age) * sm(1.1, 0.7, age), hx = x0 + dx * speed * age, hy = y0 + dy * speed * age;
      const len = Math.min(46, speed * age);
      for (let j = 0; j < len * 2; j++) {
        const f = j / (len * 2), x = Math.round(hx - dx * f * len), r = Math.round(hy - dy * f * len);
        if (x < 0 || x >= W || r < 0 || r >= H) continue;
        const k = r * W + x, v = (1 - f) * fade;
        if (cS[k] < 0.5) continue;
        streak.set(k, Math.max(streak.get(k) || 0, v));
        // a softer second row, so the streak reads at the fine pitch
        if (r + 1 < H && cS[k + W] >= 0.5) streak.set(k + W, Math.max(streak.get(k + W) || 0, v * 0.5));
      }
    }
    for (const k of dyn) if (!streak.has(k)) lampAt(k, 0);
    for (const k of lit) if (!streak.has(k)) lampAt(k, 0); // a shooting star has passed: back to the sky
    for (const [k, v] of streak) lampAt(k, v);
    lit = new Set(streak.keys());
  }

  // The whole photograph fills the first screen, as the GIF shows it (cropped only where the
  // screen is not 16:9, centred). Lamps are 3px at 1440, near the GIF's own 3px cells.
  function resize() {
    const w = hero.clientWidth, h = hero.clientHeight;
    if (!w || !h || !sr) return;
    // the first screen, from the hero's own 100svh floor: stable while a phone's toolbar slides in
    // and out, so scrolling never rebuilds (and blanks) the canvas
    const vh = Math.min(h, parseFloat(getComputedStyle(hero).minHeight) || window.innerHeight);
    lamp = Math.max(3, Math.round(w / 480));
    const nextP = Math.round(lamp * Math.min(2, window.devicePixelRatio || 1));
    const cols = Math.ceil(w / lamp), rows = Math.ceil(h / lamp), vrows = vh / lamp;
    const key = `${cols}x${rows}:${nextP}:${Math.round(vrows)}`;
    if (key === size) return;
    size = key; W = cols; H = rows;
    if (nextP !== P || !masks.length) { P = nextP; glyphMasks(); }
    const scale = Math.max(cols / SW, vrows / SH), ox = (cols - SW * scale) / 2, oy = (vrows - SH * scale) / 2, N = W * H;
    cx = new Float32Array(N); cy = new Float32Array(N); cS = new Float32Array(N); cW = new Float32Array(N); cStar = new Float32Array(N); cBoost = new Float32Array(N);
    cR = new Float32Array(N); cG = new Float32Array(N); cB = new Float32Array(N); cTw = new Float32Array(N);
    cellScale = scale;
    for (let r = 0; r < H; r++) for (let x = 0; x < W; x++) {
      const k = r * W + x, X = (x + 0.5 - ox) / scale - 0.5, Y = (r + 0.5 - oy) / scale - 0.5;
      const sk = Math.max(0, Math.min(SH - 1, Math.round(Y))) * SW + Math.max(0, Math.min(SW - 1, Math.round(X)));
      cR[k] = sample(sr, X, Y); cG[k] = sample(sg, X, Y); cB[k] = sample(sb, X, Y);
      // stars twinkle hard; one in twelve cells of open sky scintillates softly, livelier in the dust
      const hk = (Math.sin(k * 12.9898) * 43758.5453) % 1, lit = Math.max(cR[k], cG[k], cB[k]);
      cTw[k] = starM[sk] > 0.02 ? 0.15 + 0.3 * starM[sk] : skyM[sk] > 0.9 && Math.abs(hk) < 0.085 ? 0.1 + 0.25 * sm(0.15, 0.5, lit) : 0;
      cx[k] = X; cy[k] = Y; cS[k] = skyM[sk]; cW[k] = waterM[sk]; cStar[k] = starM[sk]; cBoost[k] = boostM[sk];
    }
    canvas.width = W * P; canvas.height = H * P;
    Object.assign(canvas.style, { width: `${W * lamp}px`, height: `${H * lamp}px` });
    img = ctx.createImageData(canvas.width, canvas.height);
    px32 = new Uint32Array(img.data.buffer);
    const moving = [];
    for (let k = 0; k < N; k++) { lampAt(k, 0); if (cW[k] || cTw[k]) moving.push(k); }
    dyn = Uint32Array.from(moving); lit = new Set();
    ctx.putImageData(img, 0, 0); // paint now: resizing the canvas has just cleared it
    dirty = false;
    requestAnimationFrame(() => canvas.classList.add("is-ready"));
  }

  // Click or tap the night sky and a shooting star crosses it, from a random direction, through
  // the point clicked; click the lake and rings spread from where the stone fell. Text, buttons
  // and the panel keep their clicks.
  if (!RM) hero.addEventListener("pointerdown", (e) => {
    if (!img || e.target.closest("a, button, label, input, h1, p, .ask")) return;
    const rc = canvas.getBoundingClientRect(), x = Math.floor((e.clientX - rc.left) / lamp), r = Math.floor((e.clientY - rc.top) / lamp);
    if (x < 0 || x >= W || r < 0 || r >= H) return;
    if (cW[r * W + x] > 0.3) { // the lake: drop a stone in it
      if (stones.length > 7) stones.shift();
      stones.push({ x: x + 0.5, y: r + 0.5, t0: t });
      return;
    }
    if (cS[r * W + x] < 0.5) return;
    const a = Math.random() * TAU, dx = Math.cos(a), dy = Math.sin(a) * 0.75, speed = 110 + Math.random() * 60;
    const lead = speed * 0.32; // it reaches the clicked point about a third of a second in
    if (wishes.length > 5) wishes.shift();
    wishes.push([t, x + 0.5 - dx * lead, r + 0.5 - dy * lead, dx, dy, speed]);
    dirty = true;
  });

  const photo = new Image();
  photo.decoding = "async";
  photo.src = "assets/hero/milky-way.webp";
  photo.decode().then(() => {
    const c = document.createElement("canvas");
    c.width = SW; c.height = SH;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(photo, 0, 0, SW, SH);
    study(g.getImageData(0, 0, SW, SH).data);
    resize();
  }).catch(() => {});

  let timer = 0;
  new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(resize, img ? 150 : 0); }).observe(hero);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(hero);

  return {
    frame(now) {
      if (!img || !visible) return;
      if (!RM && now - last >= 66) { last = now; t = (now - born) / 1000; dirty = true; } // 15 fps, as the piece
      if (dirty) { shade(); ctx.putImageData(img, 0, 0); dirty = false; }
    },
  };
}

/* Topographic pixels for the Maps card: a cell is a contour where the level changes. */
function paintTopo(f) {
  const { cols, rows, base, alt } = f;
  const level = (x, y) => {
    const u = x / cols;
    const v = y / rows;
    const e = Math.sin(u * 3 + 1) * Math.cos(v * 2.6 - 0.4) + 0.35 * Math.sin(u * 5.5 - v * 4) + 0.2 * Math.cos(u * 2 + v * 5);
    return Math.floor((e + 2) * 2.6);
  };
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      const l = level(x, y);
      const edge = l !== level(x + 1, y) || l !== level(x, y + 1);
      let r = 6, g = 19, b = 17;
      if (edge) {
        const index = l % 3 === 0;
        r = index ? 21 : 12; g = index ? 160 : 84; b = index ? 146 : 78;
        alt[i] = 1;
      }
      base[i * 3] = r;
      base[i * 3 + 1] = g;
      base[i * 3 + 2] = b;
    }
  }
}

/* 5x7 glyphs reused for card numerals and the footer wordmark. */
const GLYPHS = {
  0: "01110100011001110101110011000101110",
  1: "00100011000010000100001000010001110",
  2: "01110100010000100010001000100011111",
  3: "11110000010000101110000010000111110",
  4: "00010001100101010010111110001000010",
  A: "01110100011000111111100011000110001",
  U: "10001100011000110001100011000101110",
  R: "11110100011000111110101001001010001",
  O: "01110100011000110001100011000101110",
};
function glyphPainter(text, bg, from, to) {
  return (f) => {
    const { cols, rows, base, react } = f;
    for (let i = 0; i < cols * rows; i++) {
      base[i * 3] = bg[0];
      base[i * 3 + 1] = bg[1];
      base[i * 3 + 2] = bg[2];
      react[i] = 0;
    }
    const width = text.length * 6 - 1;
    [...text].forEach((ch, n) => {
      const bits = GLYPHS[ch];
      for (let gy = 0; gy < 7; gy++) {
        for (let gx = 0; gx < 5; gx++) {
          if (bits[gy * 5 + gx] !== "1") continue;
          const x = n * 6 + gx;
          if (x >= cols || gy >= rows) continue;
          const t = (x / width) * 0.6 + (gy / 6) * 0.4;
          const i = gy * cols + x;
          base[i * 3] = from[0] + (to[0] - from[0]) * t;
          base[i * 3 + 1] = from[1] + (to[1] - from[1]) * t;
          base[i * 3 + 2] = from[2] + (to[2] - from[2]) * t;
          react[i] = 1;
        }
      }
    });
  };
}
const glyphCell = (len) => (w, h) => Math.max(4, Math.floor(Math.min(h / 7, w / (len * 6 - 1))));

const fields = [];
const heroEl = document.querySelector(".hero");
const scene = heroEl ? photoScene(heroEl) : null;
const topo = document.querySelector(".topo-field");
if (topo) fields.push(new PixelField(topo, { cell: 10, paint: paintTopo, alt: CONTOUR }));
document.querySelectorAll(".numeral").forEach((canvas) => {
  const text = canvas.dataset.glyph;
  fields.push(new PixelField(canvas, {
    cell: glyphCell(text.length),
    paint: glyphPainter(text, [11, 31, 27], [21, 217, 197], [52, 120, 246]),
    heat: AURORA,
    seam: "rgb(11,31,27)",
    radius: 2.2,
    decay: 0.86,
  }));
});
const markCanvas = document.querySelector(".wordmark-field");
if (markCanvas) {
  fields.push(new PixelField(markCanvas, {
    cell: glyphCell(markCanvas.dataset.glyph.length),
    paint: glyphPainter(markCanvas.dataset.glyph, [3, 10, 9], [21, 217, 197], [117, 70, 255]),
    seam: "rgb(3,10,9)",
    radius: 2.4,
  }));
}

if (finePointer.matches && !RM) {
  window.addEventListener("pointermove", (event) => {
    for (const f of fields) f.warm(event.clientX, event.clientY);
  }, { passive: true });
} else if (!RM) {
  // Touch has no hover: a tap lights the field where it lands.
  window.addEventListener("pointerdown", (event) => {
    for (const f of fields) {
      f.last = null;
      f.warm(event.clientX, event.clientY);
    }
  }, { passive: true });
}

/* ---------- Statement: words light as you read ---------- */
const statements = [...document.querySelectorAll(".statement")].map((section) => {
  const words = [];
  const walk = (node, hot) => [...node.childNodes].forEach((n) => {
    if (n.nodeType === 1) return walk(n, hot || n.tagName === "EM");
    if (n.nodeType !== 3) return;
    const frag = document.createDocumentFragment();
    n.textContent.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) return frag.append(part);
      const w = document.createElement("span");
      w.className = hot ? "w hot" : "w";
      w.textContent = part;
      words.push(w);
      frag.append(w);
    });
    n.replaceWith(frag);
  });
  walk(section.querySelector("p"), false);
  return { section, words, lit: -1 };
});

/* ---------- Scroll story: one handler, run only when scroll changes ---------- */
const header = document.querySelector(".site-header");
const heroCopy = document.querySelector(".hero-copy-wrap");
const ask = document.querySelector(".ask");
const tools = [...document.querySelectorAll(".tool")];
const stage = document.querySelector(".product-stage");
const device = document.querySelector(".device-capture");
const species = document.querySelector(".species-visual");
const page = document.querySelector(".page");
const footer = document.querySelector(".site-footer");
const mark = document.querySelector(".wordmark");

function onScroll() {
  const y = window.scrollY;
  const vh = window.innerHeight;

  if (header) {
    header.classList.toggle("is-solid", y > 24);
  }

  for (const st of statements) {
    const r = st.section.getBoundingClientRect();
    const lit = RM ? st.words.length : Math.floor(clamp(-r.top / Math.max(1, r.height - vh), 0, 1) * 1.15 * st.words.length);
    if (lit !== st.lit) {
      st.words.forEach((w, i) => w.classList.toggle("lit", i < lit));
      st.lit = lit;
    }
  }

  if (RM) return;

  if (y < vh * 1.3) {
    // Parallax only in the side-by-side layout; stacked, the copy would slide over the card.
    const wide = window.innerWidth > 1100;
    const fade = wide ? clamp(1 - y / (vh * 0.7), 0, 1) : 1;
    for (const [el, rate] of [[heroCopy, 0.32], [ask, 0.16]]) {
      if (!el) continue;
      el.style.transform = wide ? `translate3d(0,${(y * rate).toFixed(1)}px,0)` : "";
      el.style.opacity = wide ? fade.toFixed(3) : "";
    }
  }

  if (stage && device) {
    const r = stage.getBoundingClientRect();
    const p = clamp((vh - r.top) / (vh * 0.9), 0, 1);
    device.style.setProperty("--rise", `${((1 - p) * 90).toFixed(1)}px`);
  }

  if (window.innerWidth > 760) {
    tools.forEach((card, i) => {
      const next = tools[i + 1];
      if (!next) return;
      const a = card.getBoundingClientRect();
      const cover = clamp((a.bottom - next.getBoundingClientRect().top) / a.height, 0, 1);
      card.style.transform = cover ? `scale(${(1 - cover * 0.05).toFixed(4)})` : "";
      card.style.filter = cover ? `brightness(${(1 - cover * 0.1).toFixed(3)})` : "";
    });
  } else {
    tools.forEach((card) => { card.style.transform = ""; card.style.filter = ""; });
  }

  if (species) {
    const r = species.getBoundingClientRect();
    const p = clamp((vh - r.top) / (vh + r.height), 0, 1);
    species.style.setProperty("--scan", ((p * (r.height - 2)) / 300).toFixed(4));
  }

  if (page && footer && mark) {
    const t = clamp((vh - page.getBoundingClientRect().bottom) / footer.offsetHeight, 0, 1);
    const k = clamp((t - 0.3) / 0.55, 0, 1);
    mark.style.opacity = k.toFixed(3);
    mark.style.transform = `translate3d(0,${((1 - k) * 40).toFixed(1)}px,0)`;
  }
}

let lastY = -1;
let lastW = -1;
let scrolledAt = 0;
function loop() {
  lenis?.raf(performance.now());
  if (window.scrollY !== lastY || window.innerWidth !== lastW) {
    lastY = window.scrollY;
    lastW = window.innerWidth;
    scrolledAt = performance.now();
    onScroll();
  }
  // (the hero holds still while the page scrolls: redrawing its large canvas mid-scroll made it
  // flash; it picks up again a moment after scrolling stops)
  if (performance.now() - scrolledAt > 160) scene?.frame(performance.now());
  for (const f of fields) f.frame();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* ---------- Device depth (fine pointers only) ---------- */
function setupDeviceDepth() {
  if (!stage || !device || RM || !finePointer.matches) return;

  stage.addEventListener("pointermove", (event) => {
    const bounds = stage.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    device.style.setProperty("--tilt-x", `${(-y * 4).toFixed(2)}deg`);
    device.style.setProperty("--tilt-y", `${(x * 5).toFixed(2)}deg`);
  });

  stage.addEventListener("pointerleave", () => {
    device.style.removeProperty("--tilt-x");
    device.style.removeProperty("--tilt-y");
  });
}

setupDeviceDepth();
