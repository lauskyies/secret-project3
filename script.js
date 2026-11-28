const screens = {
  welcome: document.getElementById("welcome"),
  no: document.getElementById("noScreen"),
  home: document.getElementById("giftHome"),
  feature: document.getElementById("featureScreen")
};
const featureContent = document.getElementById("featureContent");
const featureFileName = document.getElementById("featureFileName");

let currentScreen = "welcome";
let activeAnimationId = null;

// Transisi halus Fade Out -> Fade In
function showScreen(name) {
  if (activeAnimationId) {
    cancelAnimationFrame(activeAnimationId);
    activeAnimationId = null;
  }

  const prev = screens[currentScreen];
  const next = screens[name];

  prev.classList.add("fade-out");
  setTimeout(() => {
    prev.classList.add("hidden");
    prev.classList.remove("active-screen", "fade-out");

    next.classList.remove("hidden");
    void next.offsetWidth; // trigger reflow agar transisi berjalan
    next.classList.add("active-screen");
    currentScreen = name;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, 260);
}

document.getElementById("yesBtn").addEventListener("click", () => showScreen("home"));
document.getElementById("noBtn").addEventListener("click", () => showScreen("no"));
document.getElementById("tryAgainBtn").addEventListener("click", () => showScreen("welcome"));
document.getElementById("backBtn").addEventListener("click", () => showScreen("home"));

document.querySelectorAll("[data-open]").forEach(btn => {
  btn.addEventListener("click", () => openFeature(btn.dataset.open));
});

// ==========================================
// 1. EDIT LOVE LETTER KAMU DI SINI
// ==========================================
const letter = `My lovely girlfriend,

Happy monthsary, sayangku. Makasih banyak ya udah selalu ada, sabar, dan bikin hari-hariku terasa jauh lebih hangat dan berarti.

Aku bikin website kecil bernuansa hijau daun favoritmu ini khusus buat ngerayain momen kita. Semoga setiap bagian di dalamnya bisa bikin kamu senyum hari ini.

I love you so much, today and always. ♡

Yours,
[Nama Kamu]`;

// ==========================================
// 2. EDIT 100 REASONS WHY I LOVE YOU DI SINI
// ==========================================
const reasons = [
  "I love the way you make ordinary days feel special.",
  "Senyummu selalu berhasil bikin hariku yang berat jadi ringan.",
  "I love how being with you feels like coming home.",
  "Cara kamu cerita hal-hal kecil dengan penuh semangat.",
  "I love your gentle and thoughtful way of caring.",
  "Kamu selalu mau dengerin cerita random aku kapan pun.",
  "I love how you can make me laugh without even trying.",
  "Selera musik dan hal-hal favorit kamu yang selalu bikin aku kangen.",
  "I love all the little memories we are building together.",
  "Because you are you, and I'm so lucky to call you my girlfriend."
  // Tambahkan terus di bawah ini sampai 100 alasan!
];

while (reasons.length < 100) {
  reasons.push(`Reason #${reasons.length + 1} why I love you so much 🌿♡`);
}

let reasonIndex = 0;
let lovedReasons = new Set();
let foundHearts = new Set();

function openFeature(feature) {
  showScreen("feature");

  setTimeout(() => {
    featureContent.classList.remove("fade-panel");
    void featureContent.offsetWidth;
    featureContent.classList.add("fade-panel");

    if (feature === "letter") {
      featureFileName.textContent = "01_love_letter.txt";
      featureContent.innerHTML = `
        <h1 class="feature-title">A letter for you 💌</h1>
        <p class="feature-subtitle">Some words written straight from my heart.</p>
        <div class="letter-paper">${escapeHTML(letter)}</div>`;
    } else if (feature === "flowers") {
      // --- BAGIAN 1 YANG DIGANTI ---
      featureFileName.textContent = "02_bouquet_3d.exe";
      featureContent.innerHTML = `
        <p class="eyebrow" style="display:table; margin: 0 auto 8px;">a little garden made just for you</p>
        <h1 class="feature-title">A Bouquet in Code 🪷</h1>
        <p class="feature-subtitle">Geser buketnya buat muter, atau tekan tombol di bawah!</p>
        <div class="garden-box" style="padding:14px;">
          <canvas id="bouquetCanvas" width="880" height="780"
                  style="width:100%; max-width:440px; height:390px; display:block; margin:0 auto; border-radius:16px; background:#0d1410; border:2px solid #3a6635; touch-action:none; cursor:grab;"></canvas>
          <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap; margin-top:12px;">
            <button class="small-button alt" id="bqPause">⏯ Pause</button>
            <button class="small-button alt" id="bqRev">🔄 Reverse</button>
            <button class="small-button" id="bqNext">💬 Next Message</button>
          </div>
        </div>`;
      startAsciiBouquet();
    } else if (feature === "reasons") {
      featureFileName.textContent = "03_100_reasons.txt";
      reasonIndex = 0;
      renderReason(false);
    } else if (feature === "music") {
      featureFileName.textContent = "04_our_song.mp3";
      featureContent.innerHTML = `
        <h1 class="feature-title">A song for you 🎧</h1>
        <p class="feature-subtitle">Press play — lagu ini kamu banget.</p>
        <div class="music-box">
          <div class="vinyl-disc" id="vinylDisc">
            <img class="album-art" src="song-cover.jpg" alt="Song cover"
                 onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22100%22 height=%22100%22><rect width=%22100%22 height=%22100%22 fill=%22%23cbe3c5%22/><text x=%2250%25%22 y=%2258%25%22 font-size=%2238%22 text-anchor=%22middle%22>🌿</text></svg>'">
          </div>
          <h2>[Judul Lagu Favorit Dia]</h2>
          <p style="color:#5d7860; margin-top:4px;">[Nama Penyanyi]</p>
          <audio id="songPlayer" controls preload="metadata">
            <source src="our-song.mp3" type="audio/mpeg">
            Browser kamu tidak mendukung pemutar audio.
          </audio>
        </div>`;

      const player = document.getElementById("songPlayer");
      const disc = document.getElementById("vinylDisc");
      player.addEventListener("play", () => disc.classList.add("spinning"));
      player.addEventListener("pause", () => disc.classList.remove("spinning"));
      player.addEventListener("ended", () => disc.classList.remove("spinning"));
    } else if (feature === "game") {
      featureFileName.textContent = "05_mini_games.exe";
      renderGameHub("shooter");
    }
  }, 260);
}

// ==========================================
// --- BAGIAN 2 YANG DIGANTI ---
// 3D ASCII BOUQUET ENGINE (HD DETAIL VERSION)
// ==========================================
function startAsciiBouquet() {
  const canvas = document.getElementById("bouquetCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  // --- PERSONALISASI TEKS DI SINI ---
  const TO_NAME = "My Love"; // Ganti nama panggilan cewekmu
  const FROM_NAME = "Your Boyfriend"; // Ganti namamu
  const SIGNATURE = `made in code with love by ${FROM_NAME} ♡`;
  const MESSAGES = [
    "If I had a single flower for every time I think about you, I could walk forever in my garden.",
    "A flower cannot blossom without sunshine, and I cannot live without your smile.",
    "roses are #ff005f, lilies are #ffd7ef, i built this whole bouquet in code just for you ♡",
    "no water, no sunlight, just pure love for you"
  ];

  function ansiToHex(code) {
    if (code >= 232 && code <= 255) {
      const v = 8 + (code - 232) * 10;
      return `rgb(${v},${v},${v})`;
    }
    if (code >= 16 && code <= 231) {
      const idx = code - 16;
      const r = Math.floor(idx / 36);
      const g = Math.floor((idx % 36) / 6);
      const b = idx % 6;
      const map = [0, 95, 135, 175, 215, 255];
      return `rgb(${map[r]},${map[g]},${map[b]})`;
    }
    return "#ffffff";
  }

  const DAISY_WHITE = [244, 248, 251, 254, 255, 231];
  const ASTER = [54, 97, 103, 140, 183, 189];
  const ROSE_RED = [52, 88, 125, 161, 197, 204, 211];
  const ROSE_BLUSH = [95, 132, 175, 181, 217, 224, 231];
  const ROSE_PEACH = [130, 166, 172, 209, 215, 216, 223];
  const ROSE_LAV = [54, 97, 103, 140, 147, 183, 189];
  const ROSE_CORAL = [88, 124, 160, 166, 203, 209, 216];
  const SUN_PETAL = [130, 172, 178, 214, 220, 227];
  const SUN_CENTER = [52, 58, 94, 94, 130, 136];
  const GOLD_CENTER = [94, 136, 178, 214, 220];
  const SAKURA_PAL = [132, 168, 175, 211, 218, 224, 231];
  const SAKURA_CENTER = [89, 125, 162, 198, 223];
  const LILY_PINK = [89, 125, 161, 205, 211, 218, 225];
  const LILY_WHITE = [138, 181, 187, 224, 230, 231];
  const LILY_CENTER = [100, 136, 172, 214, 220];
  const TULIP_RED = [52, 88, 124, 160, 196, 203];
  const TULIP_PINK = [132, 168, 205, 211, 218, 225];
  const TULIP_YELLOW = [136, 178, 214, 220, 226, 229];
  const TULIP_PURPLE = [54, 91, 97, 134, 140, 183];
  const BLUE = [61, 68, 69, 75, 111, 117, 153];
  const GREENS = [22, 28, 28, 34, 35, 71, 77, 114];
  const EUCALYPTUS = [22, 28, 29, 35, 65, 72, 107, 108, 114];
  const CORE_GREEN = [22, 22, 23, 28, 29, 34];
  const PAPER_PINK = [95, 132, 168, 174, 211, 217, 224];
  const PAPER_LAV = [97, 103, 140, 146, 183, 189, 225];
  const PAPER_CREAM = [101, 137, 144, 180, 187, 223, 230, 231];
  const TISSUE = [138, 175, 181, 218, 224, 225, 231];
  const TISSUE_LAV = [97, 103, 140, 147, 183, 189, 225];
  const RIBBON = [52, 88, 124, 160, 197, 204, 217, 231];
  const HEART_PRINT = [89, 125, 161, 197];
  const TAG_PAL = [137, 180, 187, 223, 230, 231];
  const CUT_END = [151, 187, 230];
  const HEART_COLORS = [161, 197, 204, 205, 211, 218];
  const PETAL_COLORS = [175, 211, 217, 218, 224, 225];
  const MSG_COLORS = [161, 168, 205, 211, 218, 225, 218, 211, 205, 168];

  const SHADE = ".:-=+*%@";
  const PETAL_SHADE = ".:+*#%";
  const CORE_SHADE = ".:-=+*";
  const PETAL_CHARS = ",'`.";
  const HEART = "\u2665";

  const PIVOT_Y = 0.22, TOP_Y = 1.06, INV_2PI = 1.0 / (2.0 * Math.PI);
  const AMBIENT = 0.34, CAM_DIST = 4.0, TILT_BASE = 0.30, SPIN_SPEED = 0.55;
  const ln = Math.hypot(-0.45, 0.6, 0.66);
  const LX = -0.45 / ln, LY = 0.6 / ln, LZ = 0.66 / ln;

  const CEN = [0.0, 0.14, 0.0], DOME = 0.68, CORE_R = 0.50;
  const NECK = [0.0, -0.10, 0.0], STEM_CUT = 0.24;
  const Y0 = -0.30, Y1 = 0.30, R0 = 0.05, R1 = 0.44;
  const KC = (R1 - R0) / (Y1 - Y0), BY = -0.06;

  const ROSE = 0, SUN = 1, DAISY = 2, SAKURA = 3, LILY = 4, TULIP = 5, HYDRA = 6;
  const RADIAL = [1.0, 0.99, 0.98, 1.0, 1.04, 1.10, 0.96];
  const SPEC = {
    [ROSE]: [0.0, 0.50, 0.0, 0.45, 0, null],
    [SUN]: [0.46, 0.50, 0.20, 0.10, 18, SUN_CENTER],
    [DAISY]: [0.30, 0.62, 0.15, 0.10, 13, GOLD_CENTER],
    [SAKURA]: [0.13, 0.56, 0.35, 0.05, 5, SAKURA_CENTER],
    [LILY]: [0.15, 0.50, 0.50, 0.10, 6, LILY_CENTER],
  };
  const NTAB = 96;
  const mod = (n, m) => ((n % m) + m) % m;

  function seededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }

  function norm(v) {
    const m = Math.hypot(v[0], v[1], v[2]) || 1.0;
    return [v[0] / m, v[1] / m, v[2] / m];
  }
  function cross(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  function basis(axis) {
    const helper = Math.abs(axis[1]) < 0.9 ? [0.0, 1.0, 0.0] : [1.0, 0.0, 0.0];
    const u = norm(cross(helper, axis));
    return [u, cross(axis, u)];
  }
  function add(p, d, k) {
    return [p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k];
  }
  function dist(a, b) {
    return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  }
  function easeOutBack(x) {
    x = Math.min(1.0, Math.max(0.0, x));
    const c1 = 1.70158, c3 = c1 + 1.0;
    return 1.0 + c3 * Math.pow(x - 1.0, 3) + c1 * Math.pow(x - 1.0, 2);
  }
  function rotVec(v, ca, sa, ct, st) {
    const xr = v[0] * ca - v[2] * sa;
    const zr = v[0] * sa + v[2] * ca;
    return [xr, v[1] * ct - zr * st, v[1] * st + zr * ct];
  }
  function coneR(y) {
    return Math.max(R0, R0 + KC * (y - Y0));
  }
  function onCone(xo, y, lift) {
    const rad = coneR(y);
    const phi = Math.max(-1.5, Math.min(1.5, xo / rad));
    const sp = Math.sin(phi), cp = Math.cos(phi);
    return [rad * sp, rad * cp + lift, norm([sp, -KC, cp])];
  }

  function buildTables(kind, petals) {
    const reach = [], tone = [];
    for (let i = 0; i < NTAB; i++) {
      const ph = ((i + 0.5) / NTAB) * 2 * Math.PI;
      let r = 1.0, tn = 0.0;
      if (kind === ROSE) {
        r = 0.90 + 0.10 * Math.cos(5 * ph);
      } else if (kind === DAISY || kind === SUN) {
        const c = Math.abs(Math.cos((petals * ph) / 2));
        r = kind === DAISY ? 0.34 + 0.66 * Math.pow(c, 1.2) : 0.52 + 0.48 * Math.pow(c, 0.7);
        tn = 0.14 * (c - 0.5);
      } else if (kind === SAKURA) {
        const pa = mod((ph * 5) / (2 * Math.PI), 1.0);
        r = 0.64 + 0.36 * Math.pow(Math.max(0.0, Math.sin(Math.PI * pa)), 0.6);
        const dn = Math.abs(pa - 0.5);
        if (dn < 0.07) r -= 0.18 * (1 - dn / 0.07);
        tn = -0.20 * Math.exp(-Math.pow((pa - 0.5) / 0.09, 2));
      } else if (kind === LILY) {
        r = 0.28 + 0.72 * Math.pow(Math.abs(Math.cos(3 * ph)), 1.6);
        tn = -0.22 * Math.exp(-Math.pow(Math.sin(3 * ph) / 0.22, 2));
      }
      reach.push(r);
      tone.push(tn);
    }
    return { reach, tone };
  }

  const LEAF_OFFS = [[-0.7, 0.0], [-0.3, -0.45], [-0.3, 0.0], [-0.3, 0.45], [0.1, -0.5], [0.1, 0.0], [0.1, 0.5], [0.5, 0.0]];

  function buildScene() {
    const rnd = seededRandom(21);
    const K = 1.45;
    const n1 = (n) => Math.max(3, Math.floor(n * K));
    const pts = [];
    const P = (x, y, z, n, pal, tone = 0.0, two = true, ov = null, zb = 0.0) => {
      pts.push([x, y, z, n[0], n[1], n[2], pal, tone, two, ov, zb]);
    };

    const wish = [];
    for (const pal of [ROSE_RED, ROSE_BLUSH, ROSE_PEACH, ROSE_LAV, ROSE_CORAL, ROSE_BLUSH, ROSE_RED, ROSE_PEACH]) {
      wish.push([ROSE, pal, 0.175]);
    }
    wish.push([SUN, SUN_PETAL, 0.21], [SUN, SUN_PETAL, 0.20]);
    for (const pal of [LILY_PINK, LILY_WHITE, LILY_PINK]) wish.push([LILY, pal, 0.19]);
    for (let i = 0; i < 5; i++) wish.push([SAKURA, SAKURA_PAL, 0.135]);
    for (let i = 0; i < 4; i++) wish.push([DAISY, DAISY_WHITE, 0.125]);
    wish.push([DAISY, ASTER, 0.125]);
    for (const pal of [TULIP_RED, TULIP_PINK, TULIP_YELLOW, TULIP_PURPLE]) wish.push([TULIP, pal, 0.13]);
    for (let i = 0; i < 3; i++) wish.push([HYDRA, BLUE, 0.11]);

    const placed = [], slots = [];
    const shi = Math.sin((86 * Math.PI) / 180);
    const order = wish.map((_, i) => i).sort((a, b) => wish[b][2] - wish[a][2]);
    for (const idx of order) {
      const [kind, pal, R] = wish[idx];
      const slo = Math.sin(((kind === TULIP ? 40 : 12) * Math.PI) / 180);
      let factor = 0.82, pos = null, d = null;
      for (let attempt = 0; attempt < 400; attempt++) {
        if (attempt && attempt % 80 === 0) factor *= 0.92;
        const s = slo + rnd() * (shi - slo);
        const c = Math.sqrt(1 - s * s);
        const az = rnd() * 2 * Math.PI;
        d = [c * Math.cos(az), s, c * Math.sin(az)];
        pos = add(CEN, d, DOME * RADIAL[kind] * (0.97 + rnd() * 0.07));
        if (placed.every(([q, Rq]) => dist(pos, q) >= factor * (R + Rq))) break;
      }
      placed.push([pos, R]);
      slots.push([kind, pal, R, pos, d]);
    }
    slots.sort((a, b) => a[4][1] - b[4][1]);

    const flowers = [];
    slots.forEach(([kind, pal, R, pos, d], rank) => {
      const axis = norm([d[0] + (rnd() - 0.5) * 0.36, d[1] - 0.08 + rnd() * 0.28, d[2] + (rnd() - 0.5) * 0.36]);
      const base = add(pos, axis, -0.03);
      if (base[1] > STEM_CUT) {
        const tcut = (base[1] - STEM_CUT) / (base[1] - NECK[1]);
        const ns = n1(22);
        for (let j = 0; j < ns; j++) {
          const tt = (tcut * j) / (ns - 1);
          P(base[0] + (NECK[0] - base[0]) * tt, base[1] + (NECK[1] - base[1]) * tt, base[2] + (NECK[2] - base[2]) * tt,
            [axis[0], 0.0, axis[2]], GREENS, -0.25);
        }
      }
      if (kind === HYDRA) {
        const hChars = "*o+*";
        for (let k = 0; k < n1(70); k++) {
          const v = norm([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]);
          const q = add(pos, v, R * (0.78 + rnd() * 0.22));
          P(q[0], q[1], q[2], v, BLUE, -0.1 + rnd() * 0.22, false, hChars[Math.floor(rnd() * 4)]);
        }
        return;
      }
      const [u, v] = basis(axis);
      const [cr, bVal, slope, cup, petals, cpal] = SPEC[kind] || [0.0, 0.5, 0.0, 0.0, 0, null];
      const { reach, tone } = buildTables(kind, petals);
      flowers.push({
        kind, pos, axis, u, v, pal, cpal, R, seed: rnd() * 6.28,
        delay: 0.35 + rank * 0.075 + rnd() * 0.1, reach, tone, cr, base: bVal, slope, cup
      });
    });

    for (let i = 0; i < 10; i++) {
      const az = ((i + rnd() * 0.8) / 10) * 2 * Math.PI;
      const c = Math.cos(az), s = Math.sin(az);
      const d = norm([c, 0.15 + rnd() * 0.55, s]);
      const side = [-s, 0.0, c];
      const base = [0.30 * c, 0.27, 0.30 * s];
      const Ls = 0.42 + rnd() * 0.16, droop = 0.10 + rnd() * 0.12;
      const sp = (u) => [base[0] + d[0] * Ls * u, base[1] + d[1] * Ls * u - droop * u * u, base[2] + d[2] * Ls * u];
      for (let j = 0; j < n1(12); j++) {
        const p = sp(j / (n1(12) - 1));
        P(p[0], p[1], p[2], [c, 0.3, s], EUCALYPTUS, -0.2);
      }
      for (let k = 0; k < 6; k++) {
        const u = 0.28 + 0.12 * k;
        const p = sp(u), p2 = sp(Math.min(1.0, u + 0.05));
        const tang = norm([p2[0] - p[0], p2[1] - p[1], p2[2] - p[2]]);
        for (const sgn of [-1, 1]) {
          const e = norm([tang[0] + side[0] * sgn * 0.9, tang[1], tang[2] + side[2] * sgn * 0.9]);
          let f = norm(cross(e, [0.0, 1.0, 0.0]));
          if (f[0] === 0 && f[1] === 0 && f[2] === 0) f = basis(e)[0];
          const q = add(p, e, 0.03);
          const n = norm(cross(e, f));
          const ln = 0.062 - (0.012 * k) / 5, wd = 0.034, lTone = (rnd() - 0.5) * 0.16;
          for (const [a, b] of LEAF_OFFS) {
            P(q[0] + e[0] * a * ln + f[0] * b * wd, q[1] + e[1] * a * ln + f[1] * b * wd, q[2] + e[2] * a * ln + f[2] * b * wd,
              n, EUCALYPTUS, lTone - 0.10 + 0.10 * a - 0.05 * Math.abs(b));
          }
        }
      }
    }

    const rings = n1(52), twoPi = 2 * Math.PI;
    for (let i = 0; i < rings; i++) {
      const t = i / (rings - 1);
      const r = R0 + (R1 - R0) * t;
      const cnt = Math.max(10, Math.floor(170 * r * K));
      for (let j = 0; j < cnt; j++) {
        const ph = ((j + rnd() * 0.9) / cnt) * twoPi;
        const c = Math.cos(ph), s = Math.sin(ph);
        const cuff = t > 0.9;
        let rr = r * (1.0 + 0.05 * (0.3 + 0.7 * t) * Math.sin(7 * ph + 1.3 * t));
        if (cuff) rr *= 1.0 + (0.08 * (t - 0.9)) / 0.1;
        const y = Y0 + (Y1 - Y0) * t + 0.045 * (Math.abs(Math.sin(5 * ph + 0.3)) - 0.55) * Math.pow(t, 4);
        const dAng = mod(ph - (0.7 + 2.1 * t) + Math.PI, twoPi) - Math.PI;
        let tone = 0.30 + 0.17 * Math.cos(7 * ph + 1.3 * t) - 0.14 * (1 - t);
        let pal = PAPER_PINK;
        if (cuff) { pal = PAPER_CREAM; tone += 0.10; }
        else if (Math.abs(dAng) < 0.55) { pal = PAPER_LAV; if (Math.abs(Math.abs(dAng) - 0.55) < 0.05) tone += 0.30; }
        P(rr * c, y, rr * s, norm([c, -KC, s]), pal, tone);
      }
    }

    for (let k = 0; k < 7; k++) {
      const t = 0.14 + 0.11 * k;
      const r = R0 + (R1 - R0) * t;
      const cnt = Math.max(5, Math.floor(r * 17 * K));
      for (let j = 0; j < cnt; j++) {
        const ph = ((j + 0.5 * (k % 2)) / cnt) * twoPi;
        const dAng = mod(ph - (0.7 + 2.1 * t) + Math.PI, twoPi) - Math.PI;
        if (Math.abs(dAng) < 0.68) continue;
        const c = Math.cos(ph), s = Math.sin(ph);
        const rr = r * (1.0 + 0.05 * (0.3 + 0.7 * t) * Math.sin(7 * ph + 1.3 * t)) * 1.012;
        P(rr * c, Y0 + (Y1 - Y0) * t, rr * s, norm([c, -KC, s]), HEART_PRINT, 0.30, false, HEART, 0.03);
      }
    }

    const collar = (ya, yb, ra, rb, nrings, kCnt, pal, crink, rimAmp, phase) => {
      const nr = n1(nrings), slope = (rb - ra) / (yb - ya);
      for (let i = 0; i < nr; i++) {
        const t = i / (nr - 1);
        const r = ra + (rb - ra) * Math.pow(t, 0.8);
        const cnt = Math.max(10, Math.floor(kCnt * r * K));
        for (let j = 0; j < cnt; j++) {
          const ph = ((j + rnd()) / cnt) * twoPi;
          const c = Math.cos(ph), s = Math.sin(ph);
          const rr = r * (1.0 + crink * t * (Math.sin(9 * ph + 3 * t + phase) + 0.5 * Math.sin(23 * ph + phase)));
          const y = ya + (yb - ya) * t + rimAmp * Math.pow(t, 3) * (Math.abs(Math.sin(6.5 * ph + phase)) - 0.5);
          const tone = 0.18 + 0.22 * Math.cos(9 * ph + 3 * t + phase) + 0.10 * Math.sin(23 * ph) - 0.10 * (1 - t);
          P(rr * c, y, rr * s, norm([c, -slope * 0.8, s]), pal, tone);
        }
      }
    };
    collar(0.24, 0.45, 0.34, 0.66, 18, 120, TISSUE, 0.07, 0.07, 0.4);
    collar(0.24, 0.56, 0.32, 0.50, 14, 100, TISSUE_LAV, 0.06, 0.06, 2.0);

    const br = coneR(BY) + 0.012, nb = n1(110);
    for (let j = 0; j < nb; j++) {
      const ph = (j / nb) * twoPi, c = Math.cos(ph), s = Math.sin(ph);
      for (const dy of [-0.016, -0.005, 0.005, 0.016]) {
        const rr = br + KC * dy;
        P(rr * c, BY + dy, rr * s, [c, -0.1, s], RIBBON, 0.28 + 0.12 * Math.sin(3 * ph) + (dy === 0.005 ? 0.12 : 0.0));
      }
    }
    const k0y = BY, k0z = coneR(BY) + 0.03;
    const e1 = [1.0, 0.0, 0.0], e2 = norm([0.0, 1.0, KC]), nB = norm([0.0, -KC, 1.0]);
    const bow = (xx, yy, h) => [xx * e1[0] + yy * e2[0] + nB[0] * h, k0y + xx * e1[1] + yy * e2[1] + nB[1] * h, k0z + xx * e1[2] + yy * e2[2] + nB[2] * h];
    for (const side of [-1, 1]) {
      const dx2 = side * Math.cos(0.42), dy2 = Math.sin(0.42), px = -dy2, py = dx2;
      for (let iu = 0; iu < 26; iu++) {
        const u = 0.06 + (0.94 * iu) / 25;
        const wv = 0.075 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(u, 0.8))), 0.8) * Math.min(1.0, 0.35 + u * 1.2);
        for (let iv = 0; iv < 11; iv++) {
          const v = (iv / 10) * 2 - 1;
          const p = bow(dx2 * 0.20 * u + px * wv * v, dy2 * 0.20 * u + py * wv * v, 0.010);
          P(p[0], p[1], p[2], nB, RIBBON, 0.26 - 0.34 * (1 - Math.abs(v)) * Math.sin(Math.PI * u) + (Math.abs(v) > 0.8 ? 0.10 : 0.0), true, null, 0.01);
        }
      }
    }
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * twoPi + (rnd() - 0.5) * 0.4, ca_ = Math.cos(a), sa_ = Math.sin(a);
      const spread = 0.02 + rnd() * 0.05, ey = -0.56 - rnd() * 0.03;
      for (let j = 0; j < 26; j++) {
        const t = j / 25, rad = 0.02 + (spread - 0.02) * t;
        P(rad * ca_, Y0 + 0.04 + (ey - Y0 - 0.04) * t, rad * sa_, [ca_, 0.0, sa_], GREENS, 0.0);
      }
      P(spread * ca_, ey, spread * sa_, [ca_, -1.0, sa_], CUT_END, 0.2, true, "o", 0.01);
    }

    const babies = [], sparkles = [], flies = [], stars = [];
    for (let i = 0; i < n1(130); i++) {
      const a = rnd() * twoPi, el = 0.15 + rnd() * 1.3, rr = 0.62 + rnd() * 0.26;
      babies.push([rr * Math.cos(a) * Math.cos(el), CEN[1] + rr * Math.sin(el), rr * Math.sin(a) * Math.cos(el), rnd() * 6.28]);
    }
    for (let i = 0; i < 40; i++) {
      const a = rnd() * twoPi, rr = 0.80 + rnd() * 0.25;
      sparkles.push([rr * Math.cos(a), -0.3 + rnd() * 1.3, rr * Math.sin(a), rnd() * 6.28, 1.5 + rnd() * 2.5]);
    }
    for (let i = 0; i < 12; i++) {
      flies.push([0.85 + rnd() * 0.3, -0.2 + rnd() * 1.1, (0.4 + rnd() * 0.5) * (rnd() > 0.5 ? 1 : -1), rnd() * 6.28]);
    }
    for (let i = 0; i < 70; i++) {
      stars.push([rnd(), rnd(), rnd() * 6.28, 0.6 + rnd() * 1.6]);
    }
    return { pts, flowers, babies, sparkles, flies, stars };
  }

  function dynamicPoints(t) {
    const out = [];
    for (const side of [-1, 1]) {
      for (let i = 0; i < 24; i++) {
        const u = i / 23;
        const sway = 0.035 * Math.sin(t * 1.7 + side * 0.9 + u * 2.0) * u;
        const xo = side * (0.040 + 0.065 * u) + sway;
        const y = BY - 0.045 - 0.30 * u;
        for (let j = 0; j < 6; j++) {
          const v = (j / 5) * 2 - 1;
          if (u > 1 - 0.14 * (1 - Math.abs(v))) continue;
          const [x, z, nn] = onCone(xo + 0.020 * v, y, 0.016);
          out.push([x, y, z, nn[0], nn[1], nn[2], RIBBON, 0.28 + 0.2 * Math.sin(5 * u + side) + 0.08 * (1 - Math.abs(v)), true, null, 0.015]);
        }
      }
    }
    const th = 0.16 * Math.sin(t * 1.25);
    const ax = Math.sin(th), ay = -Math.cos(th), px = Math.cos(th), py = Math.sin(th);
    const tx = ax * 0.07, ty = BY - 0.02 + ay * 0.07;
    const hw = 0.050, hh = 0.068;
    for (let i = 0; i < 7; i++) {
      for (let j = 0; j < 9; j++) {
        const qx = ((i / 6) * 2 - 1) * hw, qy = (j / 8) * 2 * hh;
        const edge = i === 0 || i === 6 || j === 0 || j === 8;
        const [x, z, nn] = onCone(tx + px * qx + ax * qy, ty + py * qx + ay * qy, 0.046);
        out.push([x, ty + py * qx + ay * qy, z, nn[0], nn[1], nn[2], TAG_PAL, edge ? 0.0 : 0.26, true, null, 0.02]);
      }
    }
    const [hx, hz, hnn] = onCone(tx + ax * hh, ty + ay * hh, 0.046);
    out.push([hx, ty + ay * hh, hz, hnn[0], hnn[1], hnn[2], HEART_PRINT, 0.5, false, HEART, 0.06]);
    return out;
  }

  const scene = buildScene();
  const cols = 112, rows = 58, viewRows = 51;
  const hearts = [], petals = [];
  for (let i = 0; i < 16; i++) {
    hearts.push([Math.random(), Math.random() * 1.2, 0.03 + Math.random() * 0.05, Math.random() * 6.28, HEART_COLORS[i % HEART_COLORS.length]]);
  }
  for (let i = 0; i < 24; i++) {
    petals.push([Math.random(), Math.random() * 1.2, 0.05 + Math.random() * 0.06, Math.random() * 6.28, PETAL_COLORS[i % PETAL_COLORS.length]]);
  }

  let ang = 0.0, spinMul = 1.0, spinOn = true;
  let msgIdx = 0, msgT0 = 0.5;
  let dragging = false, lastDragX = 0;

  document.getElementById("bqPause").onclick = () => { spinOn = !spinOn; };
  document.getElementById("bqRev").onclick = () => { spinMul = -spinMul; };
  document.getElementById("bqNext").onclick = () => { msgIdx = (msgIdx + 1) % MESSAGES.length; msgT0 = elapsed; };

  canvas.addEventListener("pointerdown", (e) => { dragging = true; lastDragX = e.clientX; });
  window.addEventListener("pointerup", () => { dragging = false; });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    ang += (e.clientX - lastDragX) * 0.015;
    lastDragX = e.clientX;
  });

  let startTime = performance.now(), lastTime = startTime, elapsed = 0;

  function renderFrame(now) {
    const dt = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;
    elapsed = (now - startTime) / 1000;
    const t = elapsed;

    if (spinOn && !dragging) ang += SPIN_SPEED * spinMul * dt;

    for (const h of hearts) {
      h[1] -= h[2] * dt;
      if (h[1] < 0) { h[0] = Math.random(); h[1] = 1.0; }
    }
    for (const p of petals) {
      p[1] -= p[2] * dt;
      if (p[1] < 0) { p[0] = Math.random(); p[1] = 1.0; }
    }

    const chars = Array.from({ length: rows }, () => Array(cols).fill(" "));
    const colors = Array.from({ length: rows }, () => Array(cols).fill(0));
    const zbuf = Array.from({ length: rows }, () => Array(cols).fill(-1e9));

    const cellW = canvas.width / cols;
    const cellH = canvas.height / rows;
    const aspect = cellH / cellW;

    const scale = Math.min((viewRows - 2) / 1.82, (cols - 2) / (1.95 * aspect));
    const tilt = TILT_BASE + 0.035 * Math.sin(t * 0.5);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const sxs = scale * aspect, cx = cols / 2, cy = 2 + (TOP_Y - PIVOT_Y) * scale;

    const plot = (c, r, z, ch, colr) => {
      if (r >= 0 && r < viewRows && c >= 0 && c < cols && z > zbuf[r][c]) {
        zbuf[r][c] = z; chars[r][c] = ch; colors[r][c] = colr;
      }
    };
    const project = (x, y, z) => {
      const xr = x * ca - z * sa, zr = x * sa + z * ca;
      const yp = y - PIVOT_Y, yt = yp * ct - zr * st, zt = yp * st + zr * ct;
      const f = CAM_DIST / (CAM_DIST - zt);
      return [Math.floor(cx + xr * f * sxs), Math.floor(cy - yt * f * scale), zt];
    };

    for (const [sx_, sy_, ph, spd] of scene.stars) {
      const tw = Math.sin(t * spd + ph);
      const c = Math.floor(sx_ * cols), r = Math.floor(sy_ * viewRows);
      if (tw > 0.93) plot(c, r, -80, "+", 252);
      else if (tw > 0.4) plot(c, r, -80, "·", 246);
    }
    for (const [x, y, , phase, color] of hearts) {
      plot(mod(Math.floor((x + 0.015 * Math.sin(t * 1.2 + phase)) * cols), cols), Math.floor(y * viewRows), -50, HEART, color);
    }
    for (const [x, y, , phase, color] of petals) {
      plot(mod(Math.floor((x + 0.04 * Math.sin(t * 0.9 + phase)) * cols), cols), Math.floor(y * viewRows), -50, PETAL_CHARS[Math.floor(t * 2.2 + phase * 3) % 4], color);
    }

    {
      const [x, y, z] = CEN;
      const xr = x * ca - z * sa, zr = x * sa + z * ca;
      const yp = y - PIVOT_Y, yt = yp * ct - zr * st, zt = yp * st + zr * ct;
      const f = CAM_DIST / (CAM_DIST - zt);
      const fx = cx + xr * f * sxs, fy = cy - yt * f * scale;
      const rx = CORE_R * f * sxs, ry = CORE_R * f * scale;
      for (let r = Math.max(0, Math.floor(fy - ry) - 1); r < Math.min(viewRows, Math.floor(fy + ry) + 2); r++) {
        const dy = (r + 0.5 - fy) / ry;
        for (let c = Math.max(0, Math.floor(fx - rx) - 1); c < Math.min(cols, Math.floor(fx + rx) + 2); c++) {
          const dx = (c + 0.5 - fx) / rx, q = dx * dx + dy * dy;
          if (q >= 1.0) continue;
          const nzv = Math.sqrt(1.0 - q), zz = zt + CORE_R * nzv;
          if (zz <= zbuf[r][c]) continue;
          const oy = -dy * CORE_R, oz = nzv * CORE_R;
          if (CEN[1] + oy * ct + oz * st < 0.27) continue;
          const b = Math.min(0.999, Math.max(0.0, 0.30 + 0.35 * Math.max(0.0, dx * LX - dy * LY + nzv * LZ)));
          zbuf[r][c] = zz;
          chars[r][c] = CORE_SHADE[Math.floor(b * CORE_SHADE.length)];
          colors[r][c] = CORE_GREEN[Math.floor(b * CORE_GREEN.length)];
        }
      }
    }

    for (const fl of scene.flowers) {
      const g = easeOutBack((t - fl.delay) / 1.1);
      if (g <= 0.02) continue;
      const [x, y, z] = fl.pos;
      const xr = x * ca - z * sa, zr = x * sa + z * ca;
      const yp = y - PIVOT_Y, yt = yp * ct - zr * st, zt = yp * st + zr * ct;
      const f = CAM_DIST / (CAM_DIST - zt);
      const fx = cx + xr * f * sxs, fy = cy - yt * f * scale;
      const R = fl.R * g * (1.0 + 0.03 * Math.sin(t * 1.6 + fl.seed));
      const dim = -0.4 * (1.0 - Math.min(1.0, Math.max(0.0, (zt + 0.6) / 1.2)));
      const pal = fl.pal, npal = pal.length, Rx = R * f * sxs, Ry = R * f * scale;

      if (fl.kind === TULIP) {
        const rx = Rx * 0.8, ry = Ry * 1.35;
        for (let r = Math.max(0, Math.floor(fy - ry) - 1); r < Math.min(viewRows, Math.floor(fy + ry) + 2); r++) {
          const dy = (r + 0.5 - fy) / ry, v = (1 - dy) / 2;
          if (v < 0 || v > 1) continue;
          const hw = 0.62 * Math.sin(Math.PI * 0.5 * Math.min(1.0, v * 1.5 + 0.05));
          if (hw <= 0) continue;
          for (let c = Math.max(0, Math.floor(fx - rx) - 1); c < Math.min(cols, Math.floor(fx + rx) + 2); c++) {
            const dx = (c + 0.5 - fx) / rx;
            if (Math.abs(dx) > hw) continue;
            const xn = dx / hw;
            if (v > 0.72 + 0.28 * Math.pow(Math.cos(1.5 * Math.PI * xn), 2) || zt + 0.03 <= zbuf[r][c]) continue;
            const b = Math.min(0.999, Math.max(0.0, 0.52 - 0.3 * xn + 0.1 * v + dim));
            zbuf[r][c] = zt + 0.03;
            chars[r][c] = PETAL_SHADE[Math.floor(b * PETAL_SHADE.length)];
            colors[r][c] = pal[Math.floor(b * npal)];
          }
        }
        continue;
      }

      const [uxr, uyt, uzt] = rotVec(fl.u, ca, sa, ct, st);
      const [vxr, vyt, vzt] = rotVec(fl.v, ca, sa, ct, st);
      const [axr, ayt, azt] = rotVec(fl.axis, ca, sa, ct, st);
      const m11 = uxr * Rx, m12 = vxr * Rx, m21 = -uyt * Ry, m22 = -vyt * Ry;
      const big = Math.max(Math.abs(m11), Math.abs(m12), Math.abs(m21), Math.abs(m22));
      if (big < 0.55) continue;
      let det = m11 * m22 - m12 * m21;
      const thr = 0.55 * big;
      if (Math.abs(det) < thr) det = det >= 0 ? thr : -thr;
      const inv = 1.0 / det;
      const ex = Math.hypot(m11, m12), ey = Math.hypot(m21, m22);
      const back = azt < -0.08;
      const bl = 0.20 * (axr * LX + ayt * LY + azt * LZ);
      const kz = R * fl.cup * azt;
      const off = (fl.seed + t * 0.3 + (1.0 - Math.min(g, 1.0)) * 2.5) * INV_2PI;

      for (let r = Math.max(0, Math.floor(fy - ey) - 1); r < Math.min(viewRows, Math.floor(fy + ey) + 2); r++) {
        const sy = r + 0.5 - fy, shy = -0.26 * sy / ey;
        for (let c = Math.max(0, Math.floor(fx - ex) - 1); c < Math.min(cols, Math.floor(fx + ex) + 2); c++) {
          const sx = c + 0.5 - fx;
          const a = (m22 * sx - m12 * sy) * inv, b2 = (m11 * sy - m21 * sx) * inv;
          const s2 = a * a + b2 * b2;
          if (s2 > 1.0) continue;
          const zc = zt + R * (a * uzt + b2 * vzt) + kz * (1.0 - s2);
          if (zc <= zbuf[r][c]) continue;
          const s = Math.sqrt(s2);
          const u01 = Math.atan2(b2, a) * INV_2PI + off;
          const ti = Math.min(NTAB - 1, Math.floor(mod(u01, 1.0) * NTAB));
          const rch = fl.reach[ti];
          if (s > rch) continue;
          const sh = shy - (0.20 * sx) / ex;
          let ch, color;
          if (back) {
            const b = Math.min(0.999, Math.max(0.0, 0.30 + sh + dim));
            ch = s < 0.5 ? "%" : PETAL_SHADE[Math.floor(b * PETAL_SHADE.length)];
            color = s < 0.5 ? GREENS[Math.floor(b * GREENS.length)] : pal[Math.floor(b * npal)];
          } else if (fl.kind === ROSE) {
            const sw = mod(s * 2.4 - u01, 1.0);
            let b = fl.base + sh + bl + dim + (sw < 0.22 ? -0.30 : sw > 0.82 ? 0.16 : 0) + (s < 0.14 ? -0.22 : s > rch - 0.10 ? -0.28 : 0);
            b = Math.min(0.999, Math.max(0.0, b));
            ch = PETAL_SHADE[Math.floor(b * PETAL_SHADE.length)];
            color = pal[Math.floor(b * npal)];
          } else if (s < fl.cr) {
            const b = Math.min(0.999, Math.max(0.0, 0.55 + 1.5 * sh + dim));
            ch = s < fl.cr * 0.55 ? "@" : "o";
            color = fl.cpal[Math.floor(b * fl.cpal.length)];
          } else {
            let b = fl.base + sh + fl.tone[ti] + bl + dim + fl.slope * (s - 0.5) - (s > rch - 0.10 ? 0.25 : 0);
            b = Math.min(0.999, Math.max(0.0, b));
            ch = PETAL_SHADE[Math.floor(b * PETAL_SHADE.length)];
            color = pal[Math.floor(b * npal)];
          }
          zbuf[r][c] = zc; chars[r][c] = ch; colors[r][c] = color;
        }
      }
    }

    const allPts = [scene.pts, dynamicPoints(t)];
    for (const plist of allPts) {
      for (const [x, y, z, nx, ny, nz, pal, tone, two, ov, zb] of plist) {
        const xr = x * ca - z * sa, zr = x * sa + z * ca;
        const yp = y - PIVOT_Y, yt = yp * ct - zr * st, zt = yp * st + zr * ct;
        const f = CAM_DIST / (CAM_DIST - zt);
        const col = Math.floor(cx + xr * f * sxs), row = Math.floor(cy - yt * f * scale);
        if (row < 0 || row >= viewRows || col < 0 || col >= cols) continue;
        const zz = zt + zb;
        if (zz <= zbuf[row][col]) continue;
        const [nxr, nyt, nzt] = rotVec([nx, ny, nz], ca, sa, ct, st);
        let dot = nxr * LX + nyt * LY + nzt * LZ;
        if (two && dot < 0) dot = -dot * 0.55;
        const b = Math.min(0.999, Math.max(0.0, AMBIENT + 0.70 * Math.max(0.0, dot) + tone));
        zbuf[row][col] = zz;
        chars[row][col] = ov || SHADE[Math.floor(b * SHADE.length)];
        colors[row][col] = pal[Math.floor(b * pal.length)];
      }
    }

    const show = Math.min(1.0, Math.max(0.0, (t - 2.0) / 1.8));
    if (show > 0) {
      scene.babies.forEach(([x, y, z, phase], i) => {
        if (i / scene.babies.length > show) return;
        const [col, row, zt] = project(x, y, z);
        const star = Math.sin(t * 2 + phase) > 0.6;
        plot(col, row, zt + 0.02, star ? "*" : "·", star ? 231 : 255);
      });
      for (const [x, y, z, phase, speed] of scene.sparkles) {
        const [col, row, zt] = project(x, y, z);
        const tw = Math.sin(t * speed + phase);
        if (tw > 0.85) plot(col, row, zt, "*", 231);
        else if (tw > 0.4) plot(col, row, zt, "+", 225);
      }
      for (const [rad, y0, omega, phase] of scene.flies) {
        [["*", 229], ["+", 223], ["·", 218]].forEach(([chh, colr], k) => {
          const a = phase + t * omega - k * 0.10 * (omega > 0 ? 1 : -1);
          const [col, row, zt] = project(rad * Math.cos(a), y0 + 0.08 * Math.sin(t * 0.9 + phase), rad * Math.sin(a));
          plot(col, row, zt + 0.1, chh, colr);
        });
      }
    }

    // Gambar grid buket 3D
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = `bold ${Math.ceil(cellH * 1.05)}px monospace`;
    ctx.textBaseline = "top";
    ctx.textAlign = "center";

    for (let r = 0; r < viewRows; r++) {
      for (let c = 0; c < cols; c++) {
        const ch = chars[r][c];
        if (ch === " ") continue;
        ctx.fillStyle = ansiToHex(colors[r][c]);
        ctx.fillText(ch, (c + 0.5) * cellW, r * cellH);
      }
    }

    // Header "for ..." & Pesan Typewriter
    const shift = Math.floor(t * 8);
    if (TO_NAME) {
      ctx.font = "bold 24px monospace";
      const label = "for " + TO_NAME;
      const totalW = label.length * 14.5;
      const startX = (canvas.width - totalW) / 2 + 7;
      for (let i = 0; i < label.length; i++) {
        if (label[i] === " ") continue;
        ctx.fillStyle = ansiToHex(MSG_COLORS[(i + shift) % MSG_COLORS.length]);
        ctx.fillText(label[i], startX + i * 14.5, 10);
      }
    }

    const rawMsg = MESSAGES[msgIdx];
    const maxChars = 64;
    const words = rawMsg.split(" ");
    const lines = [];
    let curLine = "";
    for (const w of words) {
      if ((curLine + " " + w).trim().length <= maxChars) {
        curLine = (curLine + " " + w).trim();
      } else {
        if (curLine) lines.push(curLine);
        curLine = w;
      }
    }
    if (curLine) lines.push(curLine);
    const visLines = lines.slice(0, 2);
    const nTotal = visLines.reduce((acc, s) => acc + s.length, 0);
    const tt = t - msgT0;
    const typeD = nTotal / 28.0, hold = 2.6 + 0.03 * nTotal, eraseD = 0.9;
    let lo = 0, hi = 0;
    if (tt < typeD) hi = Math.floor(tt * 28.0);
    else if (tt < typeD + hold) hi = nTotal;
    else if (tt < typeD + hold + eraseD) { lo = Math.floor(((tt - typeD - hold) / eraseD) * nTotal); hi = nTotal; }
    else { msgIdx = (msgIdx + 1) % MESSAGES.length; msgT0 = t; }

    ctx.font = "bold 19px monospace";
    let idx = 0;
    visLines.forEach((line, li) => {
      const yPos = canvas.height - 86 + li * 24;
      const charW = 11.4;
      const startX = (canvas.width - line.length * charW) / 2 + charW / 2;
      for (let i = 0; i < line.length; i++) {
        if (idx >= lo && idx < hi && line[i] !== " ") {
          ctx.fillStyle = ansiToHex(MSG_COLORS[(idx + shift) % MSG_COLORS.length]);
          ctx.fillText(line[i], startX + i * charW, yPos);
        } else if (idx === hi && lo === 0 && hi < nTotal && Math.floor(t * 3) % 2 === 0) {
          ctx.fillStyle = ansiToHex(211);
          ctx.fillText("_", startX + i * charW, yPos);
        }
        idx++;
      }
    });

    ctx.font = "15px monospace";
    ctx.fillStyle = "#88998c";
    ctx.fillText(SIGNATURE, canvas.width / 2, canvas.height - 28);

    activeAnimationId = requestAnimationFrame(renderFrame);
  }

  activeAnimationId = requestAnimationFrame(renderFrame);
}

// ==========================================
// 100 REASONS YANG LEBIH ATRAKTIF
// ==========================================
function renderReason(animate = true) {
  const total = reasons.length;
  const pct = Math.round(((reasonIndex + 1) / total) * 100);
  const isLoved = lovedReasons.has(reasonIndex);

  const buildHTML = () => {
    featureContent.innerHTML = `
      <h1 class="feature-title">100 reasons why I love you ♡</h1>
      <p class="feature-subtitle">Little reminders of why you mean everything to me.</p>
      <div class="progress-wrap"><div class="progress-fill" style="width:${pct}%"></div></div>
      <div class="reason-card" id="reasonCardBox">
        <div class="reason-top-row">
          <span class="reason-count">REASON ${String(reasonIndex + 1).padStart(2, "0")} / ${total}</span>
          <button class="fav-btn ${isLoved ? "loved" : ""}" id="favReasonBtn">
            ${isLoved ? "💖 Saved" : "♡ Save"}
          </button>
        </div>
        <p class="reason-text">“${escapeHTML(reasons[reasonIndex])}”</p>
      </div>
      <div class="reason-controls">
        <button class="small-button alt" id="prevReason" ${reasonIndex === 0 ? "disabled" : ""}>← Prev</button>
        <button class="small-button alt" id="randReason">🎲 Random</button>
        <button class="small-button" id="nextReason">${reasonIndex === total - 1 ? "Start again ♡" : "Next →"}</button>
      </div>`;

    document.getElementById("favReasonBtn").addEventListener("click", () => {
      if (lovedReasons.has(reasonIndex)) {
        lovedReasons.delete(reasonIndex);
      } else {
        lovedReasons.add(reasonIndex);
        for (let i = 0; i < 6; i++) setTimeout(makeFloatingHeart, i * 70);
      }
      renderReason(false);
    });

    document.getElementById("prevReason").addEventListener("click", () => {
      reasonIndex = Math.max(0, reasonIndex - 1);
      renderReason(true);
    });
    document.getElementById("randReason").addEventListener("click", () => {
      let next = reasonIndex;
      while (next === reasonIndex) next = Math.floor(Math.random() * total);
      reasonIndex = next;
      renderReason(true);
    });
    document.getElementById("nextReason").addEventListener("click", () => {
      reasonIndex = reasonIndex === total - 1 ? 0 : reasonIndex + 1;
      renderReason(true);
    });
  };

  if (animate && document.getElementById("reasonCardBox")) {
    document.getElementById("reasonCardBox").classList.add("switching");
    setTimeout(buildHTML, 160);
  } else {
    buildHTML();
  }
}

// ==========================================
// 2 MINI GAMES (LOVE SHOOTER + COLLECT CHARMS)
// ==========================================
function renderGameHub(mode) {
  if (activeAnimationId) {
    cancelAnimationFrame(activeAnimationId);
    activeAnimationId = null;
  }

  featureContent.innerHTML = `
    <h1 class="feature-title">Mini Games 🎮</h1>
    <p class="feature-subtitle">Choose a game to play, sweetheart!</p>
    <div class="game-tabs">
      <button class="tab-btn ${mode === "shooter" ? "active" : ""}" id="tabShooter">💘 Love Shooter</button>
      <button class="tab-btn ${mode === "collect" ? "active" : ""}" id="tabCollect">🌿 Garden Charms</button>
    </div>
    <div id="gameContainer" class="fade-panel"></div>
  `;

  document.getElementById("tabShooter").addEventListener("click", () => renderGameHub("shooter"));
  document.getElementById("tabCollect").addEventListener("click", () => renderGameHub("collect"));

  if (mode === "shooter") {
    initShooterGame();
  } else {
    initCollectGame();
  }
}

function initShooterGame() {
  const container = document.getElementById("gameContainer");
  container.innerHTML = `
    <div class="game-area">
      <p style="font-weight:700; font-size:14px;">Score: <span id="shootScore">0</span> 💚</p>
      <p style="font-size:12.5px; color:#5d7860;">Geser atau tap layar buat nembak love yang turun!</p>
      <canvas id="shooterCanvas" width="420" height="330"></canvas>
    </div>
  `;

  const canvas = document.getElementById("shooterCanvas");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("shootScore");

  const loveNotes = [
    "I love you!",
    "You're so cute!",
    "My favorite person",
    "Happy monthsary, sayang!",
    "So lucky to have you",
    "Love you endlessly",
    "My safe place"
  ];

  let score = 0;
  let playerX = canvas.width / 2;
  let shootTimer = 0;
  const bullets = [];
  const targets = [];
  const popTexts = [];

  function setPlayerFromEvent(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    playerX = Math.max(26, Math.min(canvas.width - 26, x));
  }

  canvas.addEventListener("pointermove", setPlayerFromEvent);
  canvas.addEventListener("pointerdown", (e) => {
    setPlayerFromEvent(e);
    bullets.push({ x: playerX, y: canvas.height - 42 });
  });

  let spawnCounter = 0;
  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Auto-shoot peluru kecil biar gampang dimainkan satu tangan di HP
    shootTimer++;
    if (shootTimer % 18 === 0) {
      bullets.push({ x: playerX, y: canvas.height - 42 });
    }

    // Spawn love yang turun
    spawnCounter++;
    if (spawnCounter % 48 === 0) {
      const icons = ["💚", "💚", "💚", "💚"];
      targets.push({
        x: 32 + Math.random() * (canvas.width - 64),
        y: -20,
        speed: 1.4 + Math.random() * 1.1,
        icon: icons[Math.floor(Math.random() * icons.length)]
      });
    }

    // Gambar peluncur di bawah
    ctx.font = "30px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("🏹", playerX, canvas.height - 14);

    // Update & gambar peluru
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.y -= 6;
      ctx.font = "16px sans-serif";
      ctx.fillText("✨", b.x, b.y);
      if (b.y < -10) bullets.splice(i, 1);
    }

    // Update & gambar target love
    for (let i = targets.length - 1; i >= 0; i--) {
      const t = targets[i];
      t.y += t.speed;
      ctx.font = "28px sans-serif";
      ctx.fillText(t.icon, t.x, t.y);

      // Cek tabrakan peluru dengan target
      let hit = false;
      for (let j = bullets.length - 1; j >= 0; j--) {
        const b = bullets[j];
        if (Math.hypot(b.x - t.x, b.y - t.y) < 24) {
          bullets.splice(j, 1);
          hit = true;
          break;
        }
      }

      if (hit) {
        score++;
        scoreEl.textContent = score;
        popTexts.push({
          x: Math.max(75, Math.min(canvas.width - 75, t.x)),
          y: t.y,
          text: loveNotes[Math.floor(Math.random() * loveNotes.length)],
          life: 1
        });
        targets.splice(i, 1);
        continue;
      }

      if (t.y > canvas.height + 20) targets.splice(i, 1);
    }

    // Kalimat manis yang muncul tiap love tertembak
    for (let i = popTexts.length - 1; i >= 0; i--) {
      const p = popTexts[i];
      p.y -= 0.9;
      p.life -= 0.018;
      if (p.life <= 0) {
        popTexts.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = p.life;
      ctx.font = "bold 14px Fredoka, sans-serif";
      ctx.fillStyle = "#233b27";
      ctx.fillText(p.text, p.x, p.y);
      ctx.restore();
    }

    activeAnimationId = requestAnimationFrame(loop);
  }
  loop();
}

function initCollectGame() {
  const container = document.getElementById("gameContainer");
  foundHearts = new Set();
  const icons = ["💚", "💚", "💚", "💚", "💚", "💚", "💚", "💚"];
  container.innerHTML = `
    <div class="game-area">
      <p id="gameStatus" style="font-weight:700;">0 / 8 charms collected</p>
      <div class="heart-field">
        ${Array.from({length: 8}, (_, i) => `<button class="heart" data-heart="${i}">?</button>`).join("")}
      </div>
      <p id="gameMessage" style="font-weight:700; color:#3a6635;"></p>
    </div>`;

  container.querySelectorAll("[data-heart]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.heart);
      if (foundHearts.has(id)) return;
      foundHearts.add(id);
      btn.textContent = icons[id];
      btn.classList.add("found");
      document.getElementById("gameStatus").textContent = `${foundHearts.size} / 8 charms collected`;
      if (foundHearts.size === 8) {
        document.getElementById("gameMessage").textContent =
          "Yay! Ketemu semua! Hatiku bakal selalu jadi milikmu. 💚";
        for (let i = 0; i < 16; i++) setTimeout(makeFloatingHeart, i * 90);
      }
    });
  });
}

function escapeHTML(text) {
  return text.replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

const heartLayer = document.querySelector(".floating-hearts");
function makeFloatingHeart() {
  const el = document.createElement("span");
  el.className = "float-heart";
  const symbols = ["💚", "💚", "💚", "💚"];
  el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
  el.style.left = Math.random() * 100 + "%";
  el.style.fontSize = (14 + Math.random() * 18) + "px";
  el.style.animationDuration = (7 + Math.random() * 7) + "s";
  heartLayer.appendChild(el);
  setTimeout(() => el.remove(), 14000);
}
setInterval(makeFloatingHeart, 900);
