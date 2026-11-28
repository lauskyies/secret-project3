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
      featureFileName.textContent = "02_lily_garden.exe";
      featureContent.innerHTML = `
        <p class="eyebrow" style="display:table; margin: 0 auto 8px;">a little garden made just for you</p>
        <h1 class="feature-title">Blooming Lilies for You 🪷</h1>
        <p class="feature-subtitle">Watch the lilies grow & bloom — tap layar buat munculin love!</p>
        <div class="garden-box">
          <canvas id="lilyCanvas" width="440" height="330"></canvas>
          <div style="display:flex; gap:8px; justify-content:center; margin-top:10px;">
            <button class="small-button alt" id="replayLilyBtn">🌱 Replay Grow</button>
          </div>
        </div>`;
      startLilyGarden();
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
// ANIMASI BUNGA LILI TUMBUH DARI BAWAH & GELEMBUNG LOVE (SAGE PALETTE)
// ==========================================
function startLilyGarden() {
  const canvas = document.getElementById("lilyCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let startTime = performance.now();

  // Kilau lembut di latar pastel hijau
  const sparklesBg = Array.from({ length: 30 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * (canvas.height - 65),
    r: 1 + Math.random() * 1.6,
    phase: Math.random() * Math.PI * 2
  }));

  // Rumput ramping di kiri, tengah bawah, dan kanan
  const grasses = [
    { baseX: 112, h: 170, curve: -26, w: 4.5, delay: 0.1, phase: 0.2 },
    { baseX: 96, h: 108, curve: -34, w: 3.5, delay: 0.2, phase: 0.8 },
    { baseX: 128, h: 82, curve: -14, w: 3, delay: 0.25, phase: 1.4 },
    { baseX: 155, h: 46, curve: -18, w: 2.8, delay: 0.3, phase: 0.5 },
    { baseX: 185, h: 40, curve: -10, w: 2.5, delay: 0.35, phase: 1.1 },
    { baseX: 255, h: 42, curve: 12, w: 2.5, delay: 0.35, phase: 1.7 },
    { baseX: 282, h: 48, curve: 20, w: 2.8, delay: 0.3, phase: 2.1 },
    { baseX: 328, h: 162, curve: 28, w: 4.5, delay: 0.15, phase: 1.0 },
    { baseX: 344, h: 102, curve: 35, w: 3.5, delay: 0.25, phase: 1.9 },
    { baseX: 312, h: 78, curve: 15, w: 3, delay: 0.3, phase: 2.5 }
  ];

  // 4 Tangkai Bunga Lily (1 tinggi di atas tengah, 3 di baris bawahnya)
  const lilies = [
    {
      baseX: 215, topX: 168, topY: 162,
      ctrlX: 190, ctrlY: 245,
      scale: 0.88, tilt: -0.22, delay: 0.35, phase: 0.4,
      petalMain: "#ffffff", petalTip: "#f3faef", petalBase: "#cbe5c5",
      leaves: [
        { t: 0.35, dir: -1, len: 54, angle: -0.65 },
        { t: 0.58, dir: -1, len: 46, angle: -0.55 },
        { t: 0.48, dir: 1, len: 42, angle: 0.6 }
      ]
    },
    {
      baseX: 222, topX: 220, topY: 108,
      ctrlX: 221, ctrlY: 215,
      scale: 0.98, tilt: 0.0, delay: 0.2, phase: 1.2,
      petalMain: "#ffffff", petalTip: "#f7fcf5", petalBase: "#bfe0b8",
      leaves: [
        { t: 0.32, dir: -1, len: 52, angle: -0.6 },
        { t: 0.45, dir: 1, len: 54, angle: 0.62 },
        { t: 0.66, dir: -1, len: 44, angle: -0.52 },
        { t: 0.72, dir: 1, len: 44, angle: 0.52 }
      ]
    },
    {
      baseX: 225, topX: 226, topY: 166,
      ctrlX: 225, ctrlY: 250,
      scale: 0.92, tilt: 0.04, delay: 0.45, phase: 2.0,
      petalMain: "#fffdf9", petalTip: "#f3faef", petalBase: "#cbe5c5",
      leaves: [
        { t: 0.30, dir: 1, len: 50, angle: 0.65 },
        { t: 0.55, dir: -1, len: 45, angle: -0.58 }
      ]
    },
    {
      baseX: 230, topX: 276, topY: 158,
      ctrlX: 254, ctrlY: 244,
      scale: 0.88, tilt: 0.24, delay: 0.55, phase: 2.8,
      petalMain: "#ffffff", petalTip: "#f3faef", petalBase: "#cbe5c5",
      leaves: [
        { t: 0.38, dir: 1, len: 54, angle: 0.65 },
        { t: 0.60, dir: 1, len: 45, angle: 0.55 },
        { t: 0.50, dir: -1, len: 42, angle: -0.6 }
      ]
    }
  ];

  // Gelembung lingkaran love + hati melayang
  const heartBubbles = [];

  function spawnHeartBubble(x, y, hasRing = true, customScale = null) {
    heartBubbles.push({
      x: x ?? (55 + Math.random() * (canvas.width - 110)),
      y: y ?? (120 + Math.random() * 165),
      vx: (Math.random() - 0.5) * 0.35,
      vy: -(0.35 + Math.random() * 0.45),
      scale: customScale ?? (0.55 + Math.random() * 0.6),
      hasRing,
      life: 0,
      maxLife: 3.2 + Math.random() * 2.2,
      wobble: Math.random() * Math.PI * 2
    });
  }

  function seedInitialBubbles() {
    heartBubbles.length = 0;
    spawnHeartBubble(132, 190, true, 1.05);
    spawnHeartBubble(308, 172, true, 0.85);
    spawnHeartBubble(392, 115, true, 1.12);
    spawnHeartBubble(395, 240, true, 0.9);
    spawnHeartBubble(285, 82, true, 0.55);
    spawnHeartBubble(60, 150, false, 0.85);
    spawnHeartBubble(382, 148, false, 0.75);
  }

  seedInitialBubbles();

  document.getElementById("replayLilyBtn").onclick = () => {
    startTime = performance.now();
    seedInitialBubbles();
  };

  canvas.addEventListener("pointerdown", (e) => {
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const cy = ((e.clientY - rect.top) / rect.height) * canvas.height;
    spawnHeartBubble(cx, cy, true, 1.1);
    for (let i = 0; i < 4; i++) {
      spawnHeartBubble(
        cx + (Math.random() - 0.5) * 45,
        cy + (Math.random() - 0.5) * 35,
        Math.random() > 0.5,
        0.5 + Math.random() * 0.45
      );
    }
  });

  function easeOutCubic(x) {
    return 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
  }

  function easeOutBack(x) {
    x = Math.min(1, Math.max(0, x));
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }

  function quadPoint(p0, p1, p2, t) {
    const inv = 1 - t;
    return {
      x: inv * inv * p0.x + 2 * inv * t * p1.x + t * t * p2.x,
      y: inv * inv * p0.y + 2 * inv * t * p1.y + t * t * p2.y
    };
  }

  function drawHeartShape(x, y, size, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.bezierCurveTo(0, 1, -6, -4, -10, -4);
    ctx.bezierCurveTo(-16, -4, -16, 4, -16, 4);
    ctx.bezierCurveTo(-16, 10, -8, 15, 0, 21);
    ctx.bezierCurveTo(8, 15, 16, 10, 16, 4);
    ctx.bezierCurveTo(16, 4, 16, -4, 10, -4);
    ctx.bezierCurveTo(6, -4, 0, 1, 0, 4);
    ctx.fill();
    ctx.restore();
  }

  function drawLeaf(x, y, len, angle, grow, sway) {
    if (grow <= 0.02) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + sway);
    ctx.scale(grow, grow);

    const grad = ctx.createLinearGradient(0, 0, 0, -len);
    grad.addColorStop(0, "#3a6635");
    grad.addColorStop(0.55, "#5da656");
    grad.addColorStop(1, "#82c47b");

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-len * 0.28, -len * 0.48, 0, -len);
    ctx.quadraticCurveTo(len * 0.28, -len * 0.48, 0, 0);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = "#3a6635";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.lineTo(0, -len * 0.8);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
    ctx.lineWidth = 1.1;
    ctx.stroke();

    ctx.restore();
  }

  function drawLilyHead(x, y, scale, tilt, bloom, lily, t) {
    if (bloom <= 0.01) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt + Math.sin(t * 1.4 + lily.phase) * 0.04);
    ctx.scale(scale * bloom, scale * bloom);

    // Cahaya lembut di belakang bunga lily
    const glow = ctx.createRadialGradient(0, -8, 4, 0, -8, 44);
    glow.addColorStop(0, "rgba(255, 255, 255, 0.85)");
    glow.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -8, 44, 0, Math.PI * 2);
    ctx.fill();

    // 3 Kelopak belakang + 3 kelopak depan khas bunga Lily
    const petals = [
      { ang: -0.95, len: 38, wid: 13, back: true },
      { ang: 0.95, len: 38, wid: 13, back: true },
      { ang: 0.0, len: 40, wid: 14, back: true },
      { ang: -0.52, len: 42, wid: 14, back: false },
      { ang: 0.52, len: 42, wid: 14, back: false },
      { ang: 0.0, len: 34, wid: 13, back: false, flipDown: true }
    ];

    petals.forEach((p) => {
      ctx.save();
      ctx.rotate(p.ang);
      const dir = p.flipDown ? 0.55 : -1;
      const tipY = dir * p.len;

      const pGrad = ctx.createLinearGradient(0, 0, 0, tipY);
      pGrad.addColorStop(0, lily.petalBase);
      pGrad.addColorStop(0.42, lily.petalMain);
      pGrad.addColorStop(1, lily.petalTip);

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-p.wid, tipY * 0.35, -p.wid * 0.85, tipY * 0.82, 0, tipY);
      ctx.bezierCurveTo(p.wid * 0.85, tipY * 0.82, p.wid, tipY * 0.35, 0, 0);
      ctx.fillStyle = pGrad;
      ctx.fill();

      ctx.strokeStyle = p.back ? "#68a361" : "#4a8243";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Garis tengah kelopak lily
      ctx.beginPath();
      ctx.moveTo(0, tipY * 0.15);
      ctx.lineTo(0, tipY * 0.75);
      ctx.strokeStyle = "rgba(104, 163, 97, 0.5)";
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();
    });

    // Putik & benang sari lily
    for (let s = -2; s <= 2; s++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(s * 5, -14, s * 8, -22);
      ctx.strokeStyle = "#4a8243";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(s * 8, -23, 2.8, 1.6, 0.25, 0, Math.PI * 2);
      ctx.fillStyle = "#e6a15c";
      ctx.fill();
    }

    ctx.restore();
  }

  let spawnTimer = 0;

  function animate(now) {
    const t = (now - startTime) / 1000;
    const baseY = canvas.height + 6;

    // 1. Background pastel hijau sage menyesuaikan palet website
    const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bg.addColorStop(0, "#f5fbf3");
    bg.addColorStop(0.65, "#e6f4e3");
    bg.addColorStop(1, "#d2ebd0");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Kilau lembut di background
    sparklesBg.forEach((st) => {
      const a = 0.25 + 0.55 * Math.sin(t * 1.8 + st.phase);
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.1, a)})`;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Gundukan rumput lembut di paling bawah
    ctx.fillStyle = "#bfe0b8";
    ctx.beginPath();
    ctx.ellipse(canvas.width / 2, canvas.height + 4, 230, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Rumput-rumput ramping tumbuh dari bawah
    grasses.forEach((gr) => {
      const gProg = easeOutCubic((t - gr.delay) / 1.1);
      if (gProg <= 0) return;
      const sway = Math.sin(t * 1.5 + gr.phase) * 7 * gProg;
      const tipX = gr.baseX + (gr.curve + sway) * gProg;
      const tipY = baseY - gr.h * gProg;

      const gGrad = ctx.createLinearGradient(gr.baseX, baseY, tipX, tipY);
      gGrad.addColorStop(0, "#3a6635");
      gGrad.addColorStop(0.6, "#5da656");
      gGrad.addColorStop(1, "#87c780");

      ctx.beginPath();
      ctx.moveTo(gr.baseX - gr.w, baseY);
      ctx.quadraticCurveTo(gr.baseX + gr.curve * 0.35 * gProg, baseY - gr.h * 0.55 * gProg, tipX, tipY);
      ctx.quadraticCurveTo(gr.baseX + gr.curve * 0.35 * gProg + gr.w * 0.6, baseY - gr.h * 0.55 * gProg, gr.baseX + gr.w, baseY);
      ctx.closePath();
      ctx.fillStyle = gGrad;
      ctx.fill();
    });

    // 3. Tangkai & Daun Bunga Lily tumbuh dari bawah ke atas
    lilies.forEach((lily) => {
      const stemGrow = easeOutCubic((t - lily.delay) / 1.25);
      if (stemGrow <= 0) return;

      const sway = Math.sin(t * 1.3 + lily.phase) * 6 * stemGrow;
      const p0 = { x: lily.baseX, y: baseY };
      const p1 = { x: lily.ctrlX + sway * 0.4, y: lily.ctrlY };
      const p2 = { x: lily.topX + sway, y: lily.topY };

      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      const steps = 28;
      const maxStep = Math.floor(steps * stemGrow);
      let tipPt = p0;
      for (let i = 1; i <= maxStep; i++) {
        const u = i / steps;
        tipPt = quadPoint(p0, p1, p2, u);
        ctx.lineTo(tipPt.x, tipPt.y);
      }
      ctx.strokeStyle = "#3a6635";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.stroke();

      // Daun-daun mekar saat batang melewati posisi daun
      lily.leaves.forEach((lf) => {
        if (stemGrow >= lf.t) {
          const leafPos = quadPoint(p0, p1, p2, lf.t);
          const leafGrow = easeOutBack((stemGrow - lf.t) / (1 - lf.t + 0.15));
          const leafSway = Math.sin(t * 1.6 + lily.phase + lf.t * 4) * 0.06;
          drawLeaf(leafPos.x, leafPos.y, lf.len, lf.angle, leafGrow, leafSway);
        }
      });

      // Bunga Lily mekar setelah batang mencapai puncak
      if (stemGrow > 0.78) {
        const bloomProg = easeOutBack((stemGrow - 0.78) / 0.22);
        drawLilyHead(tipPt.x, tipPt.y, lily.scale, lily.tilt, bloomProg, lily, t);
      }
    });

    // 4. Gelembung lingkaran love & hati melayang bernuansa hijau daun
    if (t > 1.1) {
      spawnTimer++;
      if (spawnTimer % 42 === 0 && heartBubbles.length < 14) {
        spawnHeartBubble(null, 150 + Math.random() * 140, Math.random() > 0.28);
      }
    }

    for (let i = heartBubbles.length - 1; i >= 0; i--) {
      const hb = heartBubbles[i];
      hb.life += 0.016;
      hb.y += hb.vy;
      hb.x += hb.vx + Math.sin(t * 1.6 + hb.wobble) * 0.25;

      if (hb.life >= hb.maxLife || hb.y < -30) {
        heartBubbles.splice(i, 1);
        continue;
      }

      const fadeIn = Math.min(1, hb.life / 0.5);
      const fadeOut = Math.min(1, (hb.maxLife - hb.life) / 0.8);
      const alpha = fadeIn * fadeOut * 0.88;
      const popScale = hb.scale * (0.7 + 0.3 * fadeIn);

      if (hb.hasRing) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(hb.x, hb.y, 20 * popScale, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(74, 130, 67, ${alpha * 0.75})`;
        ctx.lineWidth = 2.2 * popScale;
        ctx.stroke();

        ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.35})`;
        ctx.fill();
        ctx.restore();
      }

      drawHeartShape(hb.x, hb.y - 6 * popScale, 0.72 * popScale, "#4a8243", alpha);
    }

    activeAnimationId = requestAnimationFrame(animate);
  }

  activeAnimationId = requestAnimationFrame(animate);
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
