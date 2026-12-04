/* MinecraftCheats — cherry grove visuals.
   Everything here is decoration: the page works without JavaScript. */
(function () {
  "use strict";

  // ---------- seeded random ----------
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- pixel logos ----------
  const PALETTE = {
    k: "#1a0c16", p: "#ffc4dc", P: "#ff7eb6", D: "#c2407a", w: "#ffffff",
    g: "#ffd166", G: "#d99a2b", b: "#3d5bd9", B: "#6fa8ff", v: "#b98cff", V: "#7a4fd1",
  };

  const LOGOS = {
    blossom: [
      "............",
      "....PPPP....",
      "...PppppP...",
      ".PP.PppP.PP.",
      "PppP.PP.PppP",
      "PpppPggPpppP",
      "PpppPggPpppP",
      ".PPP.PP.PPP.",
      "...PppppP...",
      "...PppppP...",
      "....PPPP....",
      "............",
    ],
    corz: [
      "............",
      "...kkkkkk...",
      "..kwpPPPDk..",
      ".kwpPPPPPDk.",
      "kwpPPPPPPPDk",
      "kpPPPPPPPDDk",
      ".kpPPPPPPDk.",
      "..kpPPPPDk..",
      "...kPPPDk...",
      "....kPDk....",
      ".....kk.....",
      "............",
    ],
    prestige: [
      "............",
      "............",
      ".g...gg...g.",
      ".gg..gg..gg.",
      ".ggg.gg.ggg.",
      ".gggggggggg.",
      ".gPggbbggPg.",
      ".gggggggggg.",
      ".GGGGGGGGGG.",
      "............",
      "............",
      "............",
    ],
    anubis: [
      "....gggg....",
      "...gg..gg...",
      "...gb..bg...",
      "...gg..gg...",
      "....gggg....",
      ".gggggggggg.",
      ".GGGGGGGGGG.",
      ".....gg.....",
      ".....gb.....",
      ".....gg.....",
      ".....GG.....",
      "............",
    ],
    sixseven: [
      "............",
      "............",
      "..vvv..vvvvv",
      ".v.........v",
      ".v........v.",
      ".vvvv....v..",
      ".v...v...v..",
      ".v...v..v...",
      "..vvv...v...",
      "............",
      "............",
      "............",
    ],
  };

  function drawLogo(canvas) {
    const grid = LOGOS[canvas.dataset.logo];
    if (!grid) return;
    canvas.width = 13;
    canvas.height = 13;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, 13, 13);
    // shadow pass, then colour pass
    for (const pass of ["shadow", "color"]) {
      grid.forEach((row, y) => {
        [...row].forEach((ch, x) => {
          if (ch === "." || !PALETTE[ch]) return;
          if (pass === "shadow") {
            ctx.fillStyle = "rgba(0,0,0,.45)";
            ctx.fillRect(x + 1, y + 1, 1, 1);
          } else {
            ctx.fillStyle = PALETTE[ch];
            ctx.fillRect(x, y, 1, 1);
          }
        });
      });
    }
  }

  // ---------- cherry grove scene ----------
  const SKY = ["#24122f", "#2f1640", "#41204f", "#5b2a5e", "#7d3466", "#a3436f", "#c95a7a", "#e8798a", "#f99c98", "#ffbfa8"];
  const BLOSSOM_NEAR = ["#ffd6e7", "#ffb3d1", "#ff8fc0", "#f06aa6", "#d94f8f"];
  const BLOSSOM_FAR = ["#c77fa6", "#b26a95", "#9d5a86", "#8a4c78"];

  function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function drawScene(canvas, opts) {
    const W = opts.cols, H = opts.rows, r = rng(opts.seed);
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    const px = (x, y, c, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, w, h); };
    const ground = Math.round(H * 0.84);

    // sky in hard bands
    const bands = SKY.length;
    for (let i = 0; i < bands; i++) {
      const y0 = Math.floor((ground * i) / bands), y1 = Math.floor((ground * (i + 1)) / bands);
      px(0, y0, SKY[i], W, y1 - y0 + 1);
    }
    if (opts.tint) {
      const [tr, tg, tb] = hexToRgb(opts.tint);
      ctx.fillStyle = `rgba(${tr},${tg},${tb},.16)`;
      ctx.fillRect(0, 0, W, ground);
    }

    // stars
    for (let i = 0; i < W * 0.25; i++) px(r() * W, r() * ground * 0.45, r() > 0.7 ? "#fff6fb" : "#d9b3d6");

    // sun
    const sunR = Math.max(3, Math.round(H * 0.07));
    const sx = Math.round(W * (0.2 + r() * 0.6)), sy = Math.round(ground * 0.62);
    px(sx - sunR, sy - sunR, "#ffe6cf", sunR * 2, sunR * 2);
    px(sx - sunR + 1, sy - sunR + 1, "#fff4e6", sunR * 2 - 2, sunR - 1);

    // far hills
    let h = ground * 0.72;
    for (let x = 0; x < W; x++) {
      h += (r() - 0.5) * 1.6;
      h = Math.min(ground * 0.8, Math.max(ground * 0.6, h));
      const step = Math.round(h / 2) * 2;
      px(x, step, "#4a2650", 1, ground - step);
    }

    // trees: far row, then near row
    function tree(x, baseY, height, far) {
      const trunk = far ? "#3a1f33" : "#4b2c2c";
      const trunkHi = far ? "#4a2a40" : "#6b3f3a";
      const tw = far ? 1 : Math.max(2, Math.round(height / 12));
      const topY = baseY - height;
      px(x, topY + height * 0.3, trunk, tw, height * 0.7 + 1);
      px(x, topY + height * 0.3, trunkHi, 1, height * 0.7);
      // a couple of branches
      for (let b = 0; b < 2; b++) {
        const dir = b === 0 ? -1 : 1, len = 2 + Math.round(r() * height * 0.12);
        const by = topY + height * (0.35 + r() * 0.2);
        for (let i = 0; i < len; i++) px(x + dir * i + (dir > 0 ? tw - 1 : 0), by - i, trunk);
      }
      // canopy blobs
      const pal = far ? BLOSSOM_FAR : BLOSSOM_NEAR;
      const spread = height * (far ? 0.42 : 0.5);
      const blobs = far ? 3 : 5 + Math.round(r() * 2);
      for (let k = 0; k < blobs; k++) {
        const cx = x + (r() - 0.5) * spread * 1.3;
        const cy = topY + height * 0.22 + (r() - 0.5) * spread * 0.5;
        const rad = spread * (0.35 + r() * 0.25);
        for (let yy = -rad; yy <= rad; yy++) {
          for (let xx = -rad * 1.2; xx <= rad * 1.2; xx++) {
            const d = (xx * xx) / 1.44 + yy * yy;
            if (d > rad * rad * (0.8 + r() * 0.35)) continue;
            const shade = Math.min(pal.length - 1, Math.max(0, Math.floor(((yy + rad) / (2 * rad)) * (pal.length - 1) + (r() - 0.5) * 1.6)));
            px(cx + xx, cy + yy, pal[shade]);
          }
        }
        // hanging petals
        if (!far) for (let i = 0; i < rad; i++) if (r() > 0.6) px(cx + (r() - 0.5) * rad * 2, cy + rad + r() * 3, pal[pal.length - 1]);
      }
    }

    const farCount = Math.max(3, Math.round(W / 22));
    for (let i = 0; i < farCount; i++) {
      tree(((i + r() * 0.8) / farCount) * W, ground - 1, H * (0.28 + r() * 0.12), true);
    }
    const nearCount = Math.max(2, Math.round(W / (opts.hero ? 55 : 40)));
    for (let i = 0; i < nearCount; i++) {
      const x = ((i + 0.2 + r() * 0.6) / nearCount) * W;
      if (opts.hero && Math.abs(x - W / 2) < W * 0.16) continue; // keep the title area clear
      tree(x, ground, H * (0.45 + r() * 0.2), false);
    }

    // grass + dirt with petals
    px(0, ground, "#6bb33f", W, 2);
    px(0, ground + 2, "#4a8a2a", W, 1);
    px(0, ground + 3, "#7a5133", W, H - ground - 3);
    for (let x = 0; x < W; x++) {
      if (r() > 0.75) px(x, ground + 2, "#6bb33f");
      if (r() > 0.85) px(x, ground + 3 + r() * (H - ground - 3), "#5b3a24");
      if (r() > 0.88) px(x, ground - (r() > 0.5 ? 1 : 0), r() > 0.5 ? "#ff8fc0" : "#ffc4dc");
    }
    // floating petals
    for (let i = 0; i < W * 0.12; i++) px(r() * W, r() * ground, r() > 0.5 ? "#ffc4dc" : "#ff8fc0");
  }

  // ---------- hero ----------
  const hero = document.querySelector(".hero-scene");
  function paintHero() {
    if (!hero) return;
    const rect = hero.getBoundingClientRect();
    const scale = rect.width < 700 ? 4 : 5;
    drawScene(hero, {
      cols: Math.ceil(rect.width / scale),
      rows: Math.ceil(rect.height / scale),
      seed: 2026,
      hero: true,
    });
  }
  let resizeTimer;
  let lastWidth = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (Math.abs(window.innerWidth - lastWidth) > 40) { lastWidth = window.innerWidth; paintHero(); }
    }, 150);
  });
  lastWidth = window.innerWidth;
  paintHero();

  // ---------- card thumbnails & logos ----------
  document.querySelectorAll("canvas.thumb").forEach((c) => {
    drawScene(c, { cols: 112, rows: 63, seed: Number(c.dataset.seed) || 1, tint: c.dataset.tint });
  });
  document.querySelectorAll("canvas.pixel-logo").forEach(drawLogo);

  // ---------- falling petals ----------
  const layer = document.querySelector(".petals");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (layer && !reduced) {
    const count = window.innerWidth < 700 ? 14 : 26;
    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      p.className = "petal" + (Math.random() > 0.5 ? " light" : "");
      const size = 5 + Math.round(Math.random() * 5);
      const dur = 9 + Math.random() * 10;
      p.style.left = Math.random() * 100 + "vw";
      p.style.width = p.style.height = size + "px";
      p.style.animationDuration = dur + "s";
      p.style.animationDelay = -Math.random() * dur + "s";
      p.style.setProperty("--sway", (Math.random() * 80 - 40).toFixed(0) + "px");
      layer.appendChild(p);
    }
  }
})();
