const screens = {
  welcome: document.getElementById("welcome"),
  no: document.getElementById("noScreen"),
  home: document.getElementById("giftHome"),
  feature: document.getElementById("featureScreen")
};
const featureContent = document.getElementById("featureContent");
const featureFileName = document.getElementById("featureFileName");

if (featureFileName) {
  featureFileName.textContent = "";
  featureFileName.style.display = "none";
}

let currentScreen = "welcome";
let activeAnimationId = null;
let activeGameTimer = null;
let mazeKeyListener = null;

function clearRunningTimers() {
  if (activeAnimationId) {
    cancelAnimationFrame(activeAnimationId);
    activeAnimationId = null;
  }
  if (activeGameTimer) {
    clearInterval(activeGameTimer);
    activeGameTimer = null;
  }
  if (mazeKeyListener) {
    window.removeEventListener("keydown", mazeKeyListener);
    mazeKeyListener = null;
  }
}

// Transisi halus Fade Out -> Fade In
function showScreen(name) {
  clearRunningTimers();

  const prev = screens[currentScreen];
  const next = screens[name];
  if (!prev || !next) return;

  prev.classList.add("fade-out");
  setTimeout(() => {
    prev.classList.add("hidden");
    prev.classList.remove("active-screen", "fade-out");

    next.classList.remove("hidden");
    void next.offsetWidth;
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
// 0. EDIT NAMA KAMU & DIA DI SINI
// ==========================================
const girlfriendName = "[Nama Dia]";
const myName = "[Nama Kamu]";

// ==========================================
// 1. EDIT LOVE LETTER KAMU DI SINI
// ==========================================
const letter = `My lovely girlfriend,

Happy monthsary, sayangku. Makasih banyak ya udah selalu ada, sabar, dan bikin hari-hariku terasa jauh lebih hangat dan berarti meskipun kita lagi berjauhan.

Aku bikin website kecil bernuansa hijau daun favoritmu ini khusus buat ngerayain momen kita. Semoga setiap bagian di dalamnya bisa bikin kamu senyum hari ini.

I love you so much, today and always. ♡

Yours,
${myName}`;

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
];

while (reasons.length < 100) {
  reasons.push(`Reason #${reasons.length + 1} why I love you so much 🌿♡`);
}

let reasonIndex = 0;
let lovedReasons = new Set();
let unlockedStage = 1; // 1 = Lv.1, 2 = Lv.2, 3 = Lv.3, 4 = Best Girlfriend Award
let wsSessionRotated = false;

function openFeature(feature) {
  showScreen("feature");

  setTimeout(() => {
    if (!featureContent) return;
    featureContent.classList.remove("fade-panel");
    void featureContent.offsetWidth;
    featureContent.classList.add("fade-panel");

    if (feature === "letter") {
      featureContent.innerHTML = `
        <h1 class="feature-title">A letter for you 💌</h1>
        <p class="feature-subtitle">Some words written straight from my heart.</p>
        <div class="letter-paper">${escapeHTML(letter)}</div>`;
    } else if (feature === "flowers") {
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
      reasonIndex = 0;
      renderReason(false);
    } else if (feature === "music") {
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
      if (player && disc) {
        player.addEventListener("play", () => disc.classList.add("spinning"));
        player.addEventListener("pause", () => disc.classList.remove("spinning"));
        player.addEventListener("ended", () => disc.classList.remove("spinning"));
      }
    } else if (feature === "game") {
      renderGameHub(unlockedStage > 3 ? 4 : unlockedStage);
    }
  }, 260);
}

// ==========================================
// ANIMASI BUNGA LILI TUMBUH MULUS & GELEMBUNG LOVE
// ==========================================
function startLilyGarden() {
  const canvas = document.getElementById("lilyCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let startTime = performance.now();

  const sparklesBg = Array.from({ length: 30 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * (canvas.height - 65),
    r: 1 + Math.random() * 1.6,
    phase: Math.random() * Math.PI * 2
  }));

  const grasses = [
    { baseX: 112, h: 170, curve: -26, w: 4.5, delay: 0.05, phase: 0.2 },
    { baseX: 96, h: 108, curve: -34, w: 3.5, delay: 0.12, phase: 0.8 },
    { baseX: 128, h: 82, curve: -14, w: 3, delay: 0.18, phase: 1.4 },
    { baseX: 155, h: 46, curve: -18, w: 2.8, delay: 0.22, phase: 0.5 },
    { baseX: 185, h: 40, curve: -10, w: 2.5, delay: 0.25, phase: 1.1 },
    { baseX: 255, h: 42, curve: 12, w: 2.5, delay: 0.25, phase: 1.7 },
    { baseX: 282, h: 48, curve: 20, w: 2.8, delay: 0.22, phase: 2.1 },
    { baseX: 328, h: 162, curve: 28, w: 4.5, delay: 0.08, phase: 1.0 },
    { baseX: 344, h: 102, curve: 35, w: 3.5, delay: 0.15, phase: 1.9 },
    { baseX: 312, h: 78, curve: 15, w: 3, delay: 0.2, phase: 2.5 }
  ];

  const lilies = [
    {
      baseX: 215, topX: 168, topY: 162,
      ctrlX: 190, ctrlY: 245,
      scale: 0.88, tilt: -0.22, delay: 0.25, phase: 0.4,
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
      scale: 0.98, tilt: 0.0, delay: 0.12, phase: 1.2,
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
      scale: 0.92, tilt: 0.04, delay: 0.35, phase: 2.0,
      petalMain: "#fffdf9", petalTip: "#f3faef", petalBase: "#cbe5c5",
      leaves: [
        { t: 0.30, dir: 1, len: 50, angle: 0.65 },
        { t: 0.55, dir: -1, len: 45, angle: -0.58 }
      ]
    },
    {
      baseX: 230, topX: 276, topY: 158,
      ctrlX: 254, ctrlY: 244,
      scale: 0.88, tilt: 0.24, delay: 0.45, phase: 2.8,
      petalMain: "#ffffff", petalTip: "#f3faef", petalBase: "#cbe5c5",
      leaves: [
        { t: 0.38, dir: 1, len: 54, angle: 0.65 },
        { t: 0.60, dir: 1, len: 45, angle: 0.55 },
        { t: 0.50, dir: -1, len: 42, angle: -0.6 }
      ]
    }
  ];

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

  function easeOutQuart(x) {
    const t = Math.min(1, Math.max(0, x));
    return 1 - Math.pow(1 - t, 4);
  }

  function easeOutSoftBack(x) {
    const t = Math.min(1, Math.max(0, x));
    const c1 = 1.15;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function quadPoint(p0, p1, p2, t) {
    const inv = 1 - t;
    return {
      x: inv * inv * p0.x + 2 * inv * t * p1.x + t * t * p2.x,
      y: inv * inv * p0.y + 2 * inv * t * p1.y + t * t * p2.y
    };
  }

  function drawPartialQuadBezier(p0, p1, p2, u) {
    if (u <= 0) return p0;
    const q0 = { x: p0.x + (p1.x - p0.x) * u, y: p0.y + (p1.y - p0.y) * u };
    const q1 = { x: p1.x + (p2.x - p1.x) * u, y: p1.y + (p2.y - p1.y) * u };
    const tip = { x: q0.x + (q1.x - q0.x) * u, y: q0.y + (q1.y - q0.y) * u };

    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.quadraticCurveTo(q0.x, q0.y, tip.x, tip.y);
    ctx.stroke();

    return tip;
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
    if (grow <= 0.01) return;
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

    const glow = ctx.createRadialGradient(0, -8, 4, 0, -8, 44);
    glow.addColorStop(0, "rgba(255, 255, 255, 0.85)");
    glow.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -8, 44, 0, Math.PI * 2);
    ctx.fill();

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

      ctx.beginPath();
      ctx.moveTo(0, tipY * 0.15);
      ctx.lineTo(0, tipY * 0.75);
      ctx.strokeStyle = "rgba(104, 163, 97, 0.5)";
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();
    });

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

    const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bg.addColorStop(0, "#f5fbf3");
    bg.addColorStop(0.65, "#e6f4e3");
    bg.addColorStop(1, "#d2ebd0");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    sparklesBg.forEach((st) => {
      const a = 0.25 + 0.55 * Math.sin(t * 1.8 + st.phase);
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.1, a)})`;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = "#bfe0b8";
    ctx.beginPath();
    ctx.ellipse(canvas.width / 2, canvas.height + 4, 230, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    grasses.forEach((gr) => {
      const gProg = easeOutQuart((t - gr.delay) / 1.25);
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

    lilies.forEach((lily) => {
      const stemGrow = easeOutQuart((t - lily.delay) / 1.45);
      if (stemGrow <= 0) return;

      const sway = Math.sin(t * 1.3 + lily.phase) * 6 * stemGrow;
      const p0 = { x: lily.baseX, y: baseY };
      const p1 = { x: lily.ctrlX + sway * 0.4, y: lily.ctrlY };
      const p2 = { x: lily.topX + sway, y: lily.topY };

      ctx.strokeStyle = "#3a6635";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      const tipPt = drawPartialQuadBezier(p0, p1, p2, stemGrow);

      lily.leaves.forEach((lf) => {
        if (stemGrow >= lf.t) {
          const leafPos = quadPoint(p0, p1, p2, lf.t);
          const leafGrow = easeOutSoftBack((stemGrow - lf.t) / (1 - lf.t + 0.18));
          const leafSway = Math.sin(t * 1.6 + lily.phase + lf.t * 4) * 0.06;
          drawLeaf(leafPos.x, leafPos.y, lf.len, lf.angle, leafGrow, leafSway);
        }
      });

      if (stemGrow > 0.65) {
        const bloomProg = easeOutSoftBack((stemGrow - 0.65) / 0.35);
        drawLilyHead(tipPt.x, tipPt.y, lily.scale, lily.tilt, bloomProg, lily, t);
      }
    });

    if (t > 1.0) {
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
// 100 REASONS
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
// 3-STAGE LOVE QUEST + BEST GIRLFRIEND AWARD
// ==========================================
function injectQuestStyles() {
  if (document.getElementById("loveQuestStyles")) return;
  const style = document.createElement("style");
  style.id = "loveQuestStyles";
  style.textContent = `
    .quest-stepper {
      display: flex;
      gap: 6px;
      justify-content: center;
      flex-wrap: wrap;
      margin-bottom: 14px;
    }
    .quest-step {
      background: #f3faef;
      border: 2px solid #9cc795;
      color: #5d7860;
      border-radius: 999px;
      padding: 6px 12px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
    .quest-step.active {
      background: #68a361;
      border-color: #3a6635;
      color: #ffffff;
    }
    .quest-step.unlocked:not(.active) {
      border-color: #3a6635;
      color: #3a6635;
    }
    .quest-step:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }
    /* Level 1 Overlay */
    .shooter-wrap {
      position: relative;
      display: inline-block;
      width: 100%;
      max-width: 390px;
      margin-top: 8px;
    }
    .shooter-overlay {
      position: absolute;
      inset: 0;
      background: rgba(35, 59, 39, 0.84);
      backdrop-filter: blur(3px);
      border-radius: 16px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 18px;
      color: #ffffff;
      text-align: center;
    }
    .shooter-overlay h3 {
      font-family: 'Playfair Display', serif;
      font-size: 22px;
      margin-bottom: 6px;
      color: #ffffff;
    }
    .shooter-overlay p {
      font-size: 13.5px;
      color: #dff0dc;
      margin-bottom: 14px;
    }
    /* Level 2 Word Search */
    .ws-letter-box {
      background: #ffffff;
      border: 2px solid #9cc795;
      border-radius: 14px;
      padding: 14px;
      font-size: 13px;
      line-height: 1.65;
      color: #355438;
      text-align: left;
      margin-bottom: 12px;
    }
    .ws-bold {
      font-weight: 700;
      color: #233b27;
      background: #e3f3df;
      padding: 1px 5px;
      border-radius: 6px;
      transition: all 0.2s ease;
    }
    .ws-bold.found {
      background: #68a361;
      color: #ffffff;
      text-decoration: line-through;
    }
    .ws-grid {
      display: grid;
      grid-template-columns: repeat(8, minmax(0, 1fr));
      grid-auto-rows: 1fr;
      gap: 4px;
      max-width: 330px;
      width: 100%;
      margin: 0 auto;
      user-select: none;
      touch-action: none;
      background: #e5f3e2;
      padding: 8px;
      border-radius: 14px;
      border: 2px solid #3a6635;
    }
    .ws-cell {
      aspect-ratio: 1 / 1;
      background: #ffffff;
      border-radius: 7px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 13.5px;
      color: #233b27;
      cursor: pointer;
    }
    .ws-cell.selecting {
      background: #bfe0b8;
      transform: scale(0.94);
    }
    .ws-cell.found {
      background: #68a361;
      color: #ffffff;
    }
    /* Level 3 Retro Handheld Maze */
    .handheld-body {
      background: linear-gradient(160deg, #c2e0bc 0%, #9ec898 100%);
      border: 3px solid #2d5229;
      border-radius: 22px 22px 38px 22px;
      padding: 14px;
      max-width: 370px;
      width: 100%;
      margin: 0 auto;
      box-shadow: 0 7px 0 #2d5229;
    }
    .handheld-bezel {
      background: #233b27;
      border-radius: 12px 12px 26px 12px;
      padding: 10px;
    }
    .handheld-hud {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11px;
      font-weight: 700;
      color: #e6f6e3;
      margin-bottom: 6px;
      padding: 0 2px;
    }
    .maze-sky {
      background: linear-gradient(90deg, #dff3da 0%, #f5fbf3 50%, #d4ebd0 100%);
      border-radius: 6px 6px 0 0;
      padding: 3px 8px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11px;
      color: #3a6635;
      border-bottom: 1.5px solid #9cc795;
    }
    .maze-grid {
      display: grid;
      grid-template-columns: repeat(13, minmax(0, 1fr));
      grid-auto-rows: 1fr;
      width: 100%;
      aspect-ratio: 1 / 1;
      background: #f5fbf3;
      border-radius: 0 0 8px 8px;
      overflow: hidden;
    }
    .maze-cell {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: clamp(11px, 3.2vw, 16px);
      line-height: 1;
      position: relative;
    }
    .maze-cell.wall {
      background: #3d7037;
      box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.08);
    }
    .maze-cell.path {
      background: #f7fcf5;
    }
    .maze-cell.deco::after {
      content: attr(data-deco);
      font-size: 9px;
      color: rgba(74, 130, 67, 0.42);
      font-weight: 700;
      pointer-events: none;
    }
    .maze-cell.hint-glow {
      background: #cbeac4 !important;
      box-shadow: inset 0 0 0 2px #3a6635;
    }
    .handheld-midbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin: 10px 4px 8px;
      font-size: 10.5px;
      font-weight: 700;
      color: #2d5229;
      letter-spacing: 0.06em;
    }
    .handheld-controls {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 4px 6px 2px;
    }
    .dpad {
      display: grid;
      grid-template-columns: repeat(3, 36px);
      grid-template-rows: repeat(3, 36px);
      gap: 3px;
      flex-shrink: 0;
    }
    .dpad button {
      background: #233b27;
      color: #ffffff;
      border: none;
      border-radius: 7px;
      font-size: 13px;
      padding: 0;
      box-shadow: 0 3px 0 #122115;
      cursor: pointer;
    }
    .dpad button:active {
      transform: translateY(2px);
      box-shadow: 0 1px 0 #122115;
    }
    .ab-group {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 6px;
    }
    .ab-buttons {
      display: flex;
      gap: 10px;
      align-items: center;
    }
    .ab-btn-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
      font-size: 10px;
      font-weight: 700;
      color: #2d5229;
    }
    .ab-btn {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      border: 2px solid #2d5229;
      background: #558f4e;
      color: #ffffff;
      font-weight: 700;
      font-size: 13px;
      padding: 0;
      box-shadow: 0 3px 0 #2d5229;
      cursor: pointer;
    }
    .ab-btn.alt-btn {
      background: #e9f6e6;
      color: #2d5229;
    }
    .ab-btn:active {
      transform: translateY(2px);
      box-shadow: 0 1px 0 #2d5229;
    }
    /* Final Award Certificate */
    .award-card {
      background: linear-gradient(180deg, #ffffff 0%, #eef8ec 100%);
      border: 3px solid #3a6635;
      border-radius: 22px;
      padding: 10px;
      box-shadow: 0 6px 0 #bfe0b8;
    }
    .award-inner {
      border: 2px dashed #68a361;
      border-radius: 16px;
      padding: 20px 16px;
      text-align: center;
      background: #ffffff;
    }
    .award-medal {
      width: 66px;
      height: 66px;
      margin: 0 auto 10px;
      border-radius: 50%;
      background: linear-gradient(135deg, #e7f6e4 0%, #bfe0b8 100%);
      border: 2.5px solid #3a6635;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 32px;
      box-shadow: 0 4px 10px rgba(58, 102, 53, 0.16);
    }
    .award-recipient {
      font-family: 'Playfair Display', serif;
      font-size: 24px;
      font-weight: 700;
      color: #233b27;
      border-bottom: 2px solid #9cc795;
      display: inline-block;
      padding: 2px 18px 4px;
      margin: 8px 0 12px;
    }
    .award-badges {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      justify-content: center;
      margin: 14px 0;
    }
    .award-badge {
      background: #eef8ec;
      border: 1.5px solid #68a361;
      color: #3a6635;
      font-size: 11.5px;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 999px;
    }
    .award-sign {
      margin-top: 14px;
      padding-top: 10px;
      border-top: 1px solid #d8edd4;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
      color: #5d7860;
    }
  `;
  document.head.appendChild(style);
}

function renderGameHub(stage) {
  clearRunningTimers();
  injectQuestStyles();

  featureContent.innerHTML = `
    <p class="eyebrow" style="display:table; margin: 0 auto 8px;">3-stage love challenge</p>
    <h1 class="feature-title">Mini Games 🎮</h1>
    <p class="feature-subtitle">Selesaikan 3 level di bawah buat buka hadiah spesial di akhir!</p>
    <div class="quest-stepper">
      <button type="button" class="quest-step ${stage === 1 ? "active" : ""} ${unlockedStage >= 1 ? "unlocked" : ""}" id="step1">Lv.1 💘</button>
      <button type="button" class="quest-step ${stage === 2 ? "active" : ""} ${unlockedStage >= 2 ? "unlocked" : ""}" id="step2" ${unlockedStage < 2 ? "disabled" : ""}>Lv.2 🔤</button>
      <button type="button" class="quest-step ${stage === 3 ? "active" : ""} ${unlockedStage >= 3 ? "unlocked" : ""}" id="step3" ${unlockedStage < 3 ? "disabled" : ""}>Lv.3 🕹️</button>
      <button type="button" class="quest-step ${stage === 4 ? "active" : ""} ${unlockedStage >= 4 ? "unlocked" : ""}" id="step4" ${unlockedStage < 4 ? "disabled" : ""}>🏆 Award</button>
    </div>
    <div id="gameContainer"></div>
  `;

  document.getElementById("step1").onclick = () => renderGameHub(1);
  if (unlockedStage >= 2) document.getElementById("step2").onclick = () => renderGameHub(2);
  if (unlockedStage >= 3) document.getElementById("step3").onclick = () => renderGameHub(3);
  if (unlockedStage >= 4) document.getElementById("step4").onclick = () => renderGameHub(4);

  if (stage === 1) initLevel1Shooter();
  else if (stage === 2) initLevel2WordSearch();
  else if (stage === 3) initLevel3Maze();
  else renderFinalAward();
}

// ------------------------------------------
// LEVEL 1: TEMBAK HATINYA (59 DETIK, TARGET 30)
// ------------------------------------------
function initLevel1Shooter() {
  const TARGET_SCORE = 30;
  const container = document.getElementById("gameContainer");
  container.innerHTML = `
    <div class="game-area">
      <p style="font-weight:700; font-size:15px;">Tembak Hatinya! 💘</p>
      <p style="font-size:12.5px; color:#5d7860;">Geser panahnya terus kumpulin <b>${TARGET_SCORE} hati</b> sebelum waktu habis!</p>
      <div style="display:flex; justify-content:center; gap:14px; margin-top:8px; font-size:13px; font-weight:700;">
        <span style="background:#eef8ec; border:1.5px solid #3a6635; padding:3px 12px; border-radius:999px;">Waktu: <span id="shootTime">59</span>s</span>
        <span style="background:#eef8ec; border:1.5px solid #3a6635; padding:3px 12px; border-radius:999px;">Skor: <span id="shootScore">0</span> / ${TARGET_SCORE}</span>
      </div>
      <div class="shooter-wrap">
        <canvas id="shooterCanvas" width="420" height="310"></canvas>
        <div id="shooterOverlay" class="shooter-overlay hidden"></div>
      </div>
    </div>
  `;

  const canvas = document.getElementById("shooterCanvas");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("shootScore");
  const timeEl = document.getElementById("shootTime");
  const overlayEl = document.getElementById("shooterOverlay");

  const loveNotes = [
    "I love you!",
    "You're so cute!",
    "My pretty girlfriend",
    "My favorite person",
    "Sayang banget sama kamu!",
    "So lucky to have you",
    "Love you endlessly",
    "My safe place",
    "Always on my mind",
    "Thank you for coming to my life",
    "My daily sunshine",
    "Sweetest girl ever",
    "Miss you so much",
    "My heart belongs to you",
    "Cutest human alive",
    "Best thing in my life",
    "Falling for you daily",
    "I love you more than you know",
    "You make me smile",
    "Prettiest smile ever",
    "My cozy comfort",
    "Adore you endlessly",
    "My favorite notification",
    "So proud of you",
    "I love you, always.",
    "Worth every mile",
    "My sweet sweetheart",
    "Endless love for you",
    "You're my home",
    "I'm yours, sayang"
  ];

  let score = 0;
  let timeLeft = 59;
  let gameOver = false;
  let playerX = canvas.width / 2;
  let shootTimer = 0;
  const bullets = [];
  const targets = [];
  const popTexts = [];

  function setPlayerFromEvent(e) {
    if (gameOver) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    playerX = Math.max(26, Math.min(canvas.width - 26, x));
  }

  canvas.addEventListener("pointermove", setPlayerFromEvent);
  canvas.addEventListener("pointerdown", (e) => {
    setPlayerFromEvent(e);
    if (!gameOver) bullets.push({ x: playerX, y: canvas.height - 42 });
  });

  function finishLevel1(won) {
    gameOver = true;
    clearRunningTimers();
    overlayEl.classList.remove("hidden");

    if (won) {
      unlockedStage = Math.max(unlockedStage, 2);
      overlayEl.innerHTML = `
        <h3>Yeay, Targetnya Tercapai. Pacarku Keren!</h3>
        <p>Skor kamu <b>${score}</b>! Siap ga sayang lanjut ke Level 2?</p>
        <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
          <button type="button" class="small-button alt" id="retryLv1">Main lagi</button>
          <button type="button" class="small-button" id="nextLv2">Lanjut Level 2 →</button>
        </div>
      `;
      document.getElementById("retryLv1").onclick = () => initLevel1Shooter();
      document.getElementById("nextLv2").onclick = () => renderGameHub(2);
    } else {
      overlayEl.innerHTML = `
        <h3>Yah, waktunya habis :(</h3>
        <p>Skor ${score} / ${TARGET_SCORE}. Ayo gesernya lebih lincah, sayang!</p>
        <div style="display:flex; gap:8px; flex-wrap:wrap; justify-content:center;">
          <button type="button" class="small-button" id="retryLv1">Main lagi</button>
        </div>
      `;
      document.getElementById("retryLv1").onclick = () => initLevel1Shooter();
    }
  }

  activeGameTimer = setInterval(() => {
    if (gameOver) return;
    timeLeft--;
    timeEl.textContent = Math.max(0, timeLeft);
    if (timeLeft <= 0) {
      finishLevel1(score >= TARGET_SCORE);
    }
  }, 1000);

  let spawnCounter = 0;
  function loop() {
    if (gameOver) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    shootTimer++;
    if (shootTimer % 16 === 0) {
      bullets.push({ x: playerX, y: canvas.height - 42 });
    }

    spawnCounter++;
    if (spawnCounter % 42 === 0) {
      targets.push({
        x: 32 + Math.random() * (canvas.width - 64),
        y: -20,
        speed: 1.6 + Math.random() * 1.2,
        icon: "💚"
      });
    }

    ctx.font = "30px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("🏹", playerX, canvas.height - 14);

    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      b.y -= 6.5;
      ctx.font = "16px sans-serif";
      ctx.fillText("✨", b.x, b.y);
      if (b.y < -10) bullets.splice(i, 1);
    }

    for (let i = targets.length - 1; i >= 0; i--) {
      const t = targets[i];
      t.y += t.speed;
      ctx.font = "28px sans-serif";
      ctx.fillText(t.icon, t.x, t.y);

      let hit = false;
      for (let j = bullets.length - 1; j >= 0; j--) {
        const b = bullets[j];
        if (Math.hypot(b.x - t.x, b.y - t.y) < 25) {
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

        if (score >= TARGET_SCORE) {
          finishLevel1(true);
          return;
        }
        continue;
      }

      if (t.y > canvas.height + 20) targets.splice(i, 1);
    }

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

// ------------------------------------------
// LEVEL 2: SERET KATA (3 VARIASI OTOMATIS BERGANTI TIAP BUKA)
// ------------------------------------------
const WORD_SEARCH_SETS = [
  {
    words: ["SPECIAL", "MEMORY", "COMFORT", "SMILE", "LUCKY", "ALWAYS"],
    paragraphHTML: `
      Sayang, every day with you feels a little more <span class="ws-bold" data-word="SPECIAL">SPECIAL</span>,
      and every <span class="ws-bold" data-word="MEMORY">MEMORY</span> we make is something I want to keep forever.
      Thank you for always being my <span class="ws-bold" data-word="COMFORT">COMFORT</span> and my favorite reason to
      <span class="ws-bold" data-word="SMILE">SMILE</span>. I feel so <span class="ws-bold" data-word="LUCKY">LUCKY</span>
      to call you mine, <span class="ws-bold" data-word="ALWAYS">ALWAYS</span>. ♡
    `,
    // SPECIAL (r0 c0..6), LUCKY (r1 c1..5), COMFORT (r2 c0..6), ALWAYS (r3 c1..6), SMILE (c0 r3..7), MEMORY (c7 r0..5)
    grid: [
      ["S", "P", "E", "C", "I", "A", "L", "M"],
      ["X", "L", "U", "C", "K", "Y", "Z", "E"],
      ["C", "O", "M", "F", "O", "R", "T", "M"],
      ["S", "A", "L", "W", "A", "Y", "S", "O"],
      ["M", "G", "R", "E", "E", "N", "H", "R"],
      ["I", "S", "W", "E", "E", "T", "I", "Y"],
      ["L", "O", "V", "E", "Y", "O", "U", "B"],
      ["E", "H", "E", "A", "R", "T", "S", "Q"]
    ]
  },
  {
    words: ["FOREVER", "WARMTH", "REASON", "CLOSER", "HEART", "CHOSE"],
    paragraphHTML: `
      Out of everyone, I am glad you <span class="ws-bold" data-word="CHOSE">CHOSE</span> me. Even from afar,
      you bring so much <span class="ws-bold" data-word="WARMTH">WARMTH</span> into my days and remain my favorite
      <span class="ws-bold" data-word="REASON">REASON</span> to keep going. No matter the miles, my
      <span class="ws-bold" data-word="HEART">HEART</span> feels <span class="ws-bold" data-word="CLOSER">CLOSER</span>
      to you, today and <span class="ws-bold" data-word="FOREVER">FOREVER</span>. ♡
    `,
    // FOREVER (r0 c0..6), WARMTH (r1 c1..6), REASON (r2 c1..6), CLOSER (c0 r1..6), HEART (c7 r0..4), CHOSE (r5 c1..5)
    grid: [
      ["F", "O", "R", "E", "V", "E", "R", "H"],
      ["C", "W", "A", "R", "M", "T", "H", "E"],
      ["L", "R", "E", "A", "S", "O", "N", "A"],
      ["O", "X", "Z", "Q", "W", "V", "B", "R"],
      ["S", "K", "J", "G", "D", "P", "N", "T"],
      ["E", "C", "H", "O", "S", "E", "M", "Y"],
      ["R", "L", "O", "V", "E", "Y", "O", "U"],
      ["G", "R", "E", "E", "N", "D", "A", "Y"]
    ]
  },
  {
    words: ["DISTANCE", "PROMISE", "LAUGH", "PROUD", "SAFE", "HOME"],
    paragraphHTML: `
      No <span class="ws-bold" data-word="DISTANCE">DISTANCE</span> can ever change how much I adore you.
      You are my <span class="ws-bold" data-word="SAFE">SAFE</span> place, the one who makes me
      <span class="ws-bold" data-word="LAUGH">LAUGH</span> endlessly, and the person I am most
      <span class="ws-bold" data-word="PROUD">PROUD</span> of. I <span class="ws-bold" data-word="PROMISE">PROMISE</span>
      to keep choosing you until we finally share the same <span class="ws-bold" data-word="HOME">HOME</span>. ♡
    `,
    // DISTANCE (r0 c0..7), PROMISE (r1 c0..6), LAUGH (r2 c1..5), PROUD (r3 c2..6), SAFE (c0 r2..5), HOME (c7 r1..4)
    grid: [
      ["D", "I", "S", "T", "A", "N", "C", "E"],
      ["P", "R", "O", "M", "I", "S", "E", "H"],
      ["S", "L", "A", "U", "G", "H", "Z", "O"],
      ["A", "X", "P", "R", "O", "U", "D", "M"],
      ["F", "W", "Q", "K", "V", "B", "N", "E"],
      ["E", "G", "R", "E", "E", "N", "H", "G"],
      ["S", "W", "E", "E", "T", "I", "E", "L"],
      ["L", "O", "V", "E", "Y", "O", "U", "R"]
    ]
  }
];

function getActiveWordSearchSetIndex() {
  try {
    let idx = Number(localStorage.getItem("love_ws_set_idx") || "0");
    if (isNaN(idx) || idx < 0 || idx >= WORD_SEARCH_SETS.length) idx = 0;
    if (!wsSessionRotated) {
      const nextIdx = (idx + 1) % WORD_SEARCH_SETS.length;
      localStorage.setItem("love_ws_set_idx", String(nextIdx));
      wsSessionRotated = true;
    }
    return idx;
  } catch (e) {
    return 0;
  }
}

function initLevel2WordSearch(forcedSetIdx = null) {
  const container = document.getElementById("gameContainer");
  const setIdx = forcedSetIdx !== null ? forcedSetIdx : getActiveWordSearchSetIndex();
  const currentSet = WORD_SEARCH_SETS[setIdx];

  const targetWords = currentSet.words;
  const gridLetters = currentSet.grid;

  const foundWords = new Set();
  const foundCells = new Set();
  let selecting = false;
  let startCell = null;
  let currentSelection = [];

  container.innerHTML = `
    <div class="game-area">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px; flex-wrap:wrap;">
        <span style="font-weight:700; font-size:14px;">🔍 Words found: <span id="wsCount">0</span> / ${targetWords.length}</span>
        <span style="font-size:11.5px; font-weight:700; color:#3a6635; background:#eef8ec; border:1.5px solid #9cc795; padding:2px 10px; border-radius:999px;">
          Puzzle #${setIdx + 1} / 3
        </span>
      </div>
      <div class="ws-letter-box">
        ${currentSet.paragraphHTML}
        <div style="margin-top:8px; font-size:11.5px; color:#5d7860; text-align:center;">
          (Seret/usap huruf di kotak bawah secara mendatar atau menurun untuk menemukan kata yang ditebalkan!)
        </div>
      </div>
      <div class="ws-grid" id="wsGrid"></div>
      <div id="wsWinBox" style="margin-top:12px;"></div>
    </div>
  `;

  const gridEl = document.getElementById("wsGrid");

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const cell = document.createElement("div");
      cell.className = "ws-cell";
      cell.textContent = gridLetters[r][c];
      cell.dataset.r = r;
      cell.dataset.c = c;
      gridEl.appendChild(cell);
    }
  }

  function updateSelectingVisuals() {
    gridEl.querySelectorAll(".ws-cell").forEach(el => {
      const key = `${el.dataset.r},${el.dataset.c}`;
      el.classList.toggle("selecting", currentSelection.includes(key));
      el.classList.toggle("found", foundCells.has(key));
    });
  }

  function computeLineSelection(r0, c0, r1, c1) {
    const dr = r1 - r0;
    const dc = c1 - c0;
    if (dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc)) {
      const steps = Math.max(Math.abs(dr), Math.abs(dc));
      const stepR = dr === 0 ? 0 : dr / Math.abs(dr);
      const stepC = dc === 0 ? 0 : dc / Math.abs(dc);
      const list = [];
      for (let i = 0; i <= steps; i++) {
        list.push(`${r0 + i * stepR},${c0 + i * stepC}`);
      }
      return list;
    }
    return [`${r0},${c0}`];
  }

  gridEl.addEventListener("pointerdown", (e) => {
    const target = e.target.closest(".ws-cell");
    if (!target) return;
    selecting = true;
    startCell = { r: Number(target.dataset.r), c: Number(target.dataset.c) };
    currentSelection = [`${startCell.r},${startCell.c}`];
    updateSelectingVisuals();
  });

  const onPointerMove = (e) => {
    if (!selecting || !startCell || !document.body.contains(gridEl)) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const cell = el ? el.closest(".ws-cell") : null;
    if (!cell) return;
    currentSelection = computeLineSelection(startCell.r, startCell.c, Number(cell.dataset.r), Number(cell.dataset.c));
    updateSelectingVisuals();
  };

  const onPointerUp = () => {
    if (!selecting) return;
    selecting = false;
    if (!document.body.contains(gridEl)) return;

    const pickedStr = currentSelection
      .map(k => {
        const [r, c] = k.split(",").map(Number);
        return gridLetters[r][c];
      })
      .join("");
    const reversedStr = pickedStr.split("").reverse().join("");

    const matchedWord = targetWords.find(w => w === pickedStr || w === reversedStr);
    if (matchedWord && !foundWords.has(matchedWord)) {
      foundWords.add(matchedWord);
      currentSelection.forEach(k => foundCells.add(k));
      document.getElementById("wsCount").textContent = foundWords.size;
      const badge = container.querySelector(`.ws-bold[data-word="${matchedWord}"]`);
      if (badge) badge.classList.add("found");

      if (foundWords.size === targetWords.length) {
        unlockedStage = Math.max(unlockedStage, 3);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerUp);
        document.getElementById("wsWinBox").innerHTML = `
          <p style="font-weight:700; color:#3a6635; margin-bottom:8px;">Semua kata ketemu! Kamu hebat banget 💚</p>
          <button type="button" class="small-button" id="goLv3Btn">Lanjut Level 3 (Final Stage) →</button>
        `;
        document.getElementById("goLv3Btn").onclick = () => renderGameHub(3);
      }
    }

    currentSelection = [];
    startCell = null;
    updateSelectingVisuals();
  };

  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
}

// ------------------------------------------
// LEVEL 3: 13x13 RETRO MAZE
// ------------------------------------------
function initLevel3Maze() {
  const container = document.getElementById("gameContainer");

  const baseMaze = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1],
    [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
    [1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1],
    [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1],
    [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1],
    [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1],
    [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1],
    [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]
  ];

  const decos = {
    "1,2": "·", "1,6": "+", "1,10": "·",
    "3,4": "+", "3,8": "·",
    "5,1": "+", "5,6": "·", "5,9": "+",
    "7,2": "·", "7,4": "+", "7,8": "·",
    "9,1": "+", "9,6": "·", "9,10": "+",
    "11,3": "+", "11,7": "·", "11,9": "+"
  };

  let player = { r: 11, c: 1 };
  const goal = { r: 1, c: 11 };
  let hearts = [
    { r: 1, c: 1, taken: false },
    { r: 5, c: 5, taken: false },
    { r: 7, c: 9, taken: false },
    { r: 11, c: 11, taken: false }
  ];
  let hintCells = new Set();
  let steps = 0;
  let won = false;

  container.innerHTML = `
    <div class="game-area">
      <p style="font-weight:700; font-size:15px;">Always Finds Way Back to You 🏡</p>
      <p style="font-size:12.5px; color:#5d7860; margin-bottom:10px;">Kumpulkan <b>4 💚</b> di labirin lalu jalan menuju rumah! (<b>A</b> = arah hati, <b>B</b> = reset)</p>
      <div class="handheld-body">
        <div class="handheld-bezel">
          <div class="handheld-hud">
            <span>💚 <span id="mzHearts">0</span>/${hearts.length}</span>
            <span>LOVE QUEST • LV.3</span>
            <span><span id="mzSteps">0</span> step</span>
          </div>
          <div class="maze-sky">
            <span>☁️</span>
            <span>✈️ · · ·</span>
            <span>🌿</span>
          </div>
          <div class="maze-grid" id="mazeGrid"></div>
        </div>
        <div class="handheld-midbar">
          <span>LOVE SYSTEM</span>
          <span>A: HINT • B: RESET</span>
        </div>
        <div class="handheld-controls">
          <div class="dpad">
            <div></div>
            <button type="button" id="btnUp" aria-label="Atas">▲</button>
            <div></div>
            <button type="button" id="btnLeft" aria-label="Kiri">◄</button>
            <div></div>
            <button type="button" id="btnRight" aria-label="Kanan">►</button>
            <div></div>
            <button type="button" id="btnDown" aria-label="Bawah">▼</button>
            <div></div>
          </div>
          <div class="ab-group">
            <div class="ab-buttons">
              <div class="ab-btn-wrap">
                <button type="button" class="ab-btn alt-btn" id="btnB" title="Reset">B</button>
                <span>RESET</span>
              </div>
              <div class="ab-btn-wrap">
                <button type="button" class="ab-btn" id="btnA" title="Tunjukkan arah hati terdekat">A</button>
                <span>HINT</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div id="mazeWinBox" style="margin-top:12px;"></div>
    </div>
  `;

  const mazeEl = document.getElementById("mazeGrid");

  function findShortestPath(start, target) {
    const queue = [[start]];
    const visited = new Set([`${start.r},${start.c}`]);
    const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];

    while (queue.length > 0) {
      const path = queue.shift();
      const curr = path[path.length - 1];
      if (curr.r === target.r && curr.c === target.c) return path;

      for (const [dr, dc] of dirs) {
        const nr = curr.r + dr;
        const nc = curr.c + dc;
        const key = `${nr},${nc}`;
        if (
          nr >= 0 && nr < baseMaze.length &&
          nc >= 0 && nc < baseMaze[0].length &&
          baseMaze[nr][nc] === 0 &&
          !visited.has(key)
        ) {
          visited.add(key);
          queue.push([...path, { r: nr, c: nc }]);
        }
      }
    }
    return [];
  }

  function triggerHint() {
    if (won) return;
    const remaining = hearts.filter(h => !h.taken);
    const target = remaining.length > 0 ? remaining[0] : goal;
    const path = findShortestPath(player, target);
    hintCells = new Set(path.slice(1, 5).map(p => `${p.r},${p.c}`));
    renderMaze();
    setTimeout(() => {
      hintCells.clear();
      if (document.body.contains(mazeEl)) renderMaze();
    }, 1100);
  }

  function renderMaze() {
    mazeEl.innerHTML = "";
    for (let r = 0; r < baseMaze.length; r++) {
      for (let c = 0; c < baseMaze[r].length; c++) {
        const cell = document.createElement("div");
        const isWall = baseMaze[r][c] === 1;
        const decoChar = !isWall ? decos[`${r},${c}`] : null;
        const isHinted = hintCells.has(`${r},${c}`);

        cell.className = `maze-cell ${isWall ? "wall" : "path"}${decoChar ? " deco" : ""}${isHinted ? " hint-glow" : ""}`;
        if (decoChar) cell.dataset.deco = decoChar;

        if (player.r === r && player.c === c) {
          cell.textContent = "🧸";
        } else if (goal.r === r && goal.c === c) {
          cell.textContent = "🏡";
        } else {
          const h = hearts.find(item => !item.taken && item.r === r && item.c === c);
          if (h) cell.textContent = "💚";
        }
        mazeEl.appendChild(cell);
      }
    }
    const collected = hearts.filter(h => h.taken).length;
    document.getElementById("mzHearts").textContent = collected;
    document.getElementById("mzSteps").textContent = steps;
  }

  function movePlayer(dr, dc) {
    if (won) return;
    const nr = player.r + dr;
    const nc = player.c + dc;
    if (
      nr < 0 || nr >= baseMaze.length ||
      nc < 0 || nc >= baseMaze[0].length ||
      baseMaze[nr][nc] === 1
    ) {
      return;
    }

    player = { r: nr, c: nc };
    steps++;
    hintCells.clear();

    const foundH = hearts.find(h => !h.taken && h.r === nr && h.c === nc);
    if (foundH) foundH.taken = true;

    renderMaze();

    const collected = hearts.filter(h => h.taken).length;
    if (nr === goal.r && nc === goal.c) {
      if (collected < hearts.length) {
        document.getElementById("mazeWinBox").innerHTML = `
          <p style="font-size:13px; font-weight:700; color:#5d7860;">Ambil semua ${hearts.length} 💚 dulu sebelum masuk rumah ya! (Tekan A buat lihat arah)</p>
        `;
      } else {
        won = true;
        unlockedStage = 4;
        if (mazeKeyListener) {
          window.removeEventListener("keydown", mazeKeyListener);
          mazeKeyListener = null;
        }
        for (let i = 0; i < 14; i++) setTimeout(makeFloatingHeart, i * 80);
        document.getElementById("mazeWinBox").innerHTML = `
          <p style="font-weight:700; color:#3a6635; margin-bottom:8px;">🎉 Selamat! Kamu berhasil namatin semua game!</p>
          <button type="button" class="small-button" id="openFinalAwardBtn">Buka Penghargaan Utama 🏆 →</button>
        `;
        document.getElementById("openFinalAwardBtn").onclick = () => renderGameHub(4);
      }
    }
  }

  mazeKeyListener = (e) => {
    if (!document.body.contains(mazeEl)) {
      window.removeEventListener("keydown", mazeKeyListener);
      mazeKeyListener = null;
      return;
    }
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
    }
    if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") movePlayer(-1, 0);
    else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") movePlayer(1, 0);
    else if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") movePlayer(0, -1);
    else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") movePlayer(0, 1);
  };

  document.getElementById("btnUp").onclick = () => movePlayer(-1, 0);
  document.getElementById("btnDown").onclick = () => movePlayer(1, 0);
  document.getElementById("btnLeft").onclick = () => movePlayer(0, -1);
  document.getElementById("btnRight").onclick = () => movePlayer(0, 1);
  document.getElementById("btnA").onclick = () => triggerHint();
  document.getElementById("btnB").onclick = () => initLevel3Maze();
  window.addEventListener("keydown", mazeKeyListener);

  renderMaze();
}

// ------------------------------------------
// FINAL REWARD: BEST GIRLFRIEND AWARD
// ------------------------------------------
function renderFinalAward() {
  const container = document.getElementById("gameContainer");

  container.innerHTML = `
    <div class="award-card">
      <div class="award-inner">
        <div class="award-medal">🏆</div>
        <p class="eyebrow" style="margin-bottom:4px;">certificate of excellence</p>
        <h2 style="font-family:'Playfair Display', serif; font-size:25px; color:#233b27;">Best Girlfriend Award</h2>
        <p style="font-size:12.5px; color:#5d7860; margin-top:6px;">Diberikan dengan penuh cinta kepada:</p>
        <div class="award-recipient">${escapeHTML(girlfriendName)}</div>
        <p style="font-size:13px; line-height:1.65; color:#355438; max-width:340px; margin:0 auto;">
          Atas kesabaran, kehangatan, dan tawa yang selalu bikin hubungan kita terasa dekat walau terpisah jarak. Terima kasih sudah jadi rumah terbaik buat aku. ♡
        </p>
        <div class="award-badges">
          <span class="award-badge">🌿 Distance-Proof Heart</span>
          <span class="award-badge">💚 100% Sweetest Partner</span>
          <span class="award-badge">✨ #1 Favorite Person</span>
        </div>
        <button type="button" class="small-button" id="celebrateAwardBtn" style="margin-top:4px;">💚 Rayakan Kemenangan!</button>
        <div class="award-sign">
          <span>Status: <b>Official Winner</b></span>
          <span>Signed by: <b>${escapeHTML(myName)}</b></span>
        </div>
      </div>
    </div>
  `;

  document.getElementById("celebrateAwardBtn").onclick = () => {
    for (let i = 0; i < 16; i++) setTimeout(makeFloatingHeart, i * 65);
  };
}

function escapeHTML(text) {
  return String(text).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

const heartLayer = document.querySelector(".floating-hearts");
function makeFloatingHeart() {
  if (!heartLayer) return;
  const el = document.createElement("span");
  el.className = "float-heart";
  el.textContent = "💚";
  el.style.left = Math.random() * 100 + "%";
  el.style.fontSize = (14 + Math.random() * 18) + "px";
  el.style.animationDuration = (7 + Math.random() * 7) + "s";
  heartLayer.appendChild(el);
  setTimeout(() => el.remove(), 14000);
}
setInterval(makeFloatingHeart, 900);
