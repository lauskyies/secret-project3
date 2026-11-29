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
        <p class="eyebrow" style="display:table; margin: 0 auto 8px;">loves me, loves me not</p>
        <h1 class="feature-title">Daisy For You 🌼</h1>
        <p class="feature-subtitle">Tap kelopaknya satu-satu buat nyabut — dijamin berakhir di “Love me” ♡</p>
        <div class="garden-box">
          <div id="petalStatusBanner" style="font-weight:700; font-size:15px; color:#233b27; background:#eef8ec; border:2px solid #3a6635; border-radius:999px; padding:6px 14px; display:inline-block; margin-bottom:8px;">
            Tap kelopak bunganya! (Sisa: <span id="petalLeftCount">9</span>)
          </div>
          <canvas id="lilyCanvas" width="360" height="440" style="width:100%; max-width:360px; border-radius:16px; border:2px solid #233b27; display:block; margin:0 auto; cursor:pointer; touch-action:manipulation;"></canvas>
          <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap; margin-top:10px;">
            <button type="button" class="small-button" id="pluckPetalBtn">🌼 Cabut Kelopak</button>
            <button type="button" class="small-button alt" id="replayLilyBtn">↻ Bunga Baru</button>
          </div>
        </div>`;
      startDaisyLoveMeNot();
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
// PIXEL DAISY "LOVE ME / LOVE ME NOT" (SELALU ENDING "LOVE ME")
// ==========================================
function startDaisyLoveMeNot() {
  const canvas = document.getElementById("lilyCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const PX = 4;
  const cols = Math.floor(canvas.width / PX);
  const rows = Math.floor(canvas.height / PX);

  const flowerCX = canvas.width * 0.47;
  const flowerCY = canvas.height * 0.46;
  const stemBaseX = flowerCX;
  const stemBaseY = canvas.height * 0.84;

  // Jumlah ganjil (9) agar cabutan pertama = "Love me" dan cabutan terakhir = "Love me"
  const TOTAL_PETALS = 9;

  let petals = [];
  let fallingPetals = [];
  let floatingLabels = [];
  let pluckedCount = 0;
  let finalMessage = "";
  let pulseAnim = 0;

  const stars = Array.from({ length: 42 }, (_, idx) => ({
    gx: Math.floor(((idx * 37) % (cols - 4)) + 2),
    gy: Math.floor(((idx * 53) % Math.floor(rows * 0.56)) + 2),
    big: idx % 7 === 0,
    phase: idx * 0.7
  }));

  function createPetals() {
    petals = [];
    for (let i = 0; i < TOTAL_PETALS; i++) {
      const angle = -Math.PI / 2 + (i * Math.PI * 2) / TOTAL_PETALS;
      petals.push({
        index: i,
        angle,
        length: 44,
        width: 15
      });
    }
  }

  function resetFlower() {
    fallingPetals = [];
    floatingLabels = [];
    pluckedCount = 0;
    finalMessage = "";
    pulseAnim = 0;
    createPetals();
    updateStatusUI();
  }

  function updateStatusUI() {
    const banner = document.getElementById("petalStatusBanner");
    if (!banner) return;
    if (petals.length > 0) {
      banner.innerHTML = `Tap kelopak bunganya! (Sisa: <span id="petalLeftCount">${petals.length}</span>)`;
    } else {
      banner.innerHTML = `✨ Kelopak habis — jawabannya selalu: <b>Love me ♡</b>`;
    }
  }

  function pluckNextPetal(specificIndex = null) {
    if (petals.length === 0) return;

    let idx = 0;
    if (specificIndex !== null) {
      const foundIdx = petals.findIndex(p => p.index === specificIndex);
      if (foundIdx !== -1) idx = foundIdx;
    }

    const removed = petals.splice(idx, 1)[0];
    pluckedCount++;

    const phrase = pluckedCount % 2 === 1 ? "Love me" : "Love me not";

    const tipX = flowerCX + Math.cos(removed.angle) * (removed.length * 0.75);
    const tipY = flowerCY + Math.sin(removed.angle) * (removed.length * 0.75);

    fallingPetals.push({
      x: flowerCX + Math.cos(removed.angle) * 20,
      y: flowerCY + Math.sin(removed.angle) * 20,
      vx: Math.cos(removed.angle) * 2.2 + (Math.random() - 0.5) * 0.8,
      vy: Math.sin(removed.angle) * 1.6 - 1.2,
      rot: removed.angle + Math.PI / 2,
      vRot: (Math.random() - 0.5) * 0.14,
      alpha: 1
    });

    floatingLabels.push({
      x: Math.max(70, Math.min(canvas.width - 70, tipX)),
      y: Math.max(46, Math.min(canvas.height - 60, tipY - 8)),
      text: phrase,
      isLoveMe: phrase === "Love me",
      life: 1
    });

    pulseAnim = 1;

    if (petals.length === 0) {
      finalMessage = "Love me ♡";
      for (let k = 0; k < 10; k++) {
        setTimeout(makeFloatingHeart, k * 60);
      }
    }

    updateStatusUI();
  }

  canvas.addEventListener("pointerdown", (e) => {
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const cy = ((e.clientY - rect.top) / rect.height) * canvas.height;

    if (petals.length === 0) {
      resetFlower();
      return;
    }

    let bestIdx = 0;
    let bestDist = Infinity;

    petals.forEach((p, i) => {
      const px = flowerCX + Math.cos(p.angle) * (p.length * 0.62);
      const py = flowerCY + Math.sin(p.angle) * (p.length * 0.62);
      const d = Math.hypot(cx - px, cy - py);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    });

    pluckNextPetal(petals[bestIdx].index);
  });

  const pluckBtn = document.getElementById("pluckPetalBtn");
  const replayBtn = document.getElementById("replayLilyBtn");
  if (pluckBtn) pluckBtn.onclick = () => pluckNextPetal();
  if (replayBtn) replayBtn.onclick = () => resetFlower();

  function pxRect(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(
      Math.floor(x / PX) * PX,
      Math.floor(y / PX) * PX,
      Math.max(PX, Math.ceil(w / PX) * PX),
      Math.max(PX, Math.ceil(h / PX) * PX)
    );
  }

  function drawPixelBackdrop(t) {
    const skyBands = [
      { y0: 0, y1: 0.25, col: "#14214d" },
      { y0: 0.25, y1: 0.50, col: "#1b2f6b" },
      { y0: 0.50, y1: 0.72, col: "#254087" }
    ];
    skyBands.forEach(b => {
      pxRect(0, canvas.height * b.y0, canvas.width, canvas.height * (b.y1 - b.y0), b.col);
    });

    stars.forEach(st => {
      const twinkle = 0.45 + 0.55 * Math.sin(t * 2.2 + st.phase);
      ctx.fillStyle = `rgba(235, 244, 255, ${twinkle.toFixed(2)})`;
      const sx = st.gx * PX;
      const sy = st.gy * PX;
      ctx.fillRect(sx, sy, PX, PX);
      if (st.big) {
        ctx.fillRect(sx - PX, sy, PX, PX);
        ctx.fillRect(sx + PX, sy, PX, PX);
        ctx.fillRect(sx, sy - PX, PX, PX);
        ctx.fillRect(sx, sy + PX, PX, PX);
      }
    });

    const moonX = canvas.width * 0.76;
    const moonY = canvas.height * 0.19;
    ctx.fillStyle = "rgba(255, 247, 200, 0.14)";
    for (let r = -7; r <= 7; r++) {
      for (let c = -7; c <= 7; c++) {
        if (r * r + c * c <= 49) {
          ctx.fillRect(Math.floor(moonX / PX + c) * PX, Math.floor(moonY / PX + r) * PX, PX, PX);
        }
      }
    }
    for (let r = -4; r <= 4; r++) {
      for (let c = -4; c <= 4; c++) {
        if (r * r + c * c <= 17) {
          const isShade = c > 1 && r > 1;
          ctx.fillStyle = isShade ? "#e8dc9c" : "#fff7cc";
          ctx.fillRect(Math.floor(moonX / PX + c) * PX, Math.floor(moonY / PX + r) * PX, PX, PX);
        }
      }
    }

    for (let gx = 0; gx < cols; gx++) {
      const hillH = Math.round(14 + Math.sin(gx * 0.12) * 5 + Math.cos(gx * 0.05) * 3);
      const startRow = rows - 18 - hillH;
      pxRect(gx * PX, startRow * PX, PX, hillH * PX, "#243466");
    }

    const groundTopRow = rows - 18;
    pxRect(0, groundTopRow * PX, canvas.width, 18 * PX, "#3b7a37");
    pxRect(0, groundTopRow * PX, canvas.width, 3 * PX, "#5ca64b");

    for (let gx = 1; gx < cols - 1; gx += 2) {
      const bladeH = ((gx * 3) % 3) + 1;
      const sway = Math.round(Math.sin(t * 2 + gx) * 0.6);
      pxRect((gx + sway) * PX, (groundTopRow - bladeH) * PX, PX, bladeH * PX, "#69b854");
    }
  }

  function drawStemAndLeaves(t) {
    const swayPx = Math.sin(t * 1.4) * 2;
    const topX = flowerCX + swayPx;
    const topY = flowerCY + 12;

    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const x = stemBaseX * (1 - u) + topX * u + Math.sin(u * Math.PI) * 3;
      const y = stemBaseY * (1 - u) + topY * u;
      pxRect(x - PX, y, PX * 2, PX, i % 4 === 0 ? "#2f632b" : "#43873c");
    }

    const leafY = stemBaseY - (stemBaseY - topY) * 0.45;
    for (let i = 0; i < 7; i++) {
      const w = (7 - Math.abs(i - 3)) * PX;
      pxRect(flowerCX - PX * 2 - i * PX, leafY + i * PX * 0.6, w, PX * 1.4, i < 3 ? "#5cb552" : "#3b7835");
      pxRect(flowerCX + PX * 2 + i * PX, leafY - i * PX * 0.5, w, PX * 1.4, i < 3 ? "#67c25c" : "#3b7835");
    }
  }

  function drawSinglePetalShape(cx, cy, angle, len, wid, scale = 1, alpha = 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    const steps = 11;
    for (let s = 1; s <= steps; s++) {
      const u = s / steps;
      const dist = u * len;
      const profile = Math.sin(u * Math.PI);
      const halfW = Math.max(PX * 0.6, profile * wid * 0.55);

      ctx.fillStyle = "#4b5978";
      ctx.fillRect(
        Math.floor(dist / PX) * PX,
        Math.floor((-halfW - PX * 0.45) / PX) * PX,
        PX,
        Math.ceil((halfW * 2 + PX * 0.9) / PX) * PX
      );

      ctx.fillStyle = u > 0.65 ? "#f4f8ff" : "#ffffff";
      ctx.fillRect(
        Math.floor(dist / PX) * PX,
        Math.floor(-halfW / PX) * PX,
        PX,
        Math.max(PX, Math.ceil((halfW * 2) / PX) * PX)
      );
    }

    ctx.restore();
  }

  function render(now) {
    const t = now / 1000;
    pulseAnim = Math.max(0, pulseAnim - 0.04);

    drawPixelBackdrop(t);
    drawStemAndLeaves(t);

    const flowerScale = 1 + Math.sin(pulseAnim * Math.PI) * 0.05;

    petals.forEach(p => {
      drawSinglePetalShape(
        flowerCX,
        flowerCY,
        p.angle,
        p.length,
        p.width,
        flowerScale,
        1
      );
    });

    for (let i = fallingPetals.length - 1; i >= 0; i--) {
      const fp = fallingPetals[i];
      fp.x += fp.vx;
      fp.y += fp.vy;
      fp.vy += 0.09;
      fp.rot += fp.vRot;
      fp.alpha -= 0.018;

      if (fp.alpha <= 0) {
        fallingPetals.splice(i, 1);
        continue;
      }
      drawSinglePetalShape(fp.x, fp.y, fp.rot, 36, 13, 0.95, Math.max(0, fp.alpha));
    }

    const centerR = 15;
    for (let dy = -centerR; dy <= centerR; dy += PX) {
      for (let dx = -centerR; dx <= centerR; dx += PX) {
        const distSq = dx * dx + dy * dy;
        if (distSq <= centerR * centerR) {
          const isBorder = distSq >= (centerR - PX * 1.2) * (centerR - PX * 1.2);
          const isShade = dx > 3 && dy > 3;
          ctx.fillStyle = isBorder ? "#b5651d" : (isShade ? "#e89b25" : "#ffd147");
          ctx.fillRect(
            Math.floor((flowerCX + dx) / PX) * PX,
            Math.floor((flowerCY + dy) / PX) * PX,
            PX,
            PX
          );
        }
      }
    }

    for (let i = floatingLabels.length - 1; i >= 0; i--) {
      const fl = floatingLabels[i];
      fl.y -= 0.75;
      fl.life -= 0.015;
      if (fl.life <= 0) {
        floatingLabels.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.min(1, fl.life * 1.2);
      ctx.font = "bold 16px 'Fredoka', sans-serif";
      ctx.textAlign = "center";

      const textW = ctx.measureText(fl.text).width + 18;
      ctx.fillStyle = fl.isLoveMe ? "#eef8ec" : "#fff3f3";
      ctx.strokeStyle = fl.isLoveMe ? "#2d5229" : "#8c4a4a";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(fl.x - textW / 2, fl.y - 16, textW, 24, 999);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = fl.isLoveMe ? "#233b27" : "#693232";
      ctx.fillText(fl.text, fl.x, fl.y + 1);
      ctx.restore();
    }

    if (petals.length === 0 && finalMessage) {
      ctx.save();
      ctx.fillStyle = "rgba(20, 33, 77, 0.78)";
      ctx.beginPath();
      ctx.roundRect(26, 24, canvas.width - 52, 58, 14);
      ctx.fill();
      ctx.strokeStyle = "#9cc795";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 20px 'Playfair Display', serif";
      ctx.textAlign = "center";
      ctx.fillText(finalMessage, canvas.width / 2, 52);

      ctx.fillStyle = "#d9f2d5";
      ctx.font = "600 12px 'Fredoka', sans-serif";
      ctx.fillText("Tap bunga atau “Bunga Baru” buat main lagi", canvas.width / 2, 71);
      ctx.restore();
    }

    activeAnimationId = requestAnimationFrame(render);
  }

  createPetals();
  updateStatusUI();
  activeAnimationId = requestAnimationFrame(render);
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
          <button type="button" class="fav-btn ${isLoved ? "loved" : ""}" id="favReasonBtn">
            ${isLoved ? "💖 Saved" : "♡ Save"}
          </button>
        </div>
        <p class="reason-text">“${escapeHTML(reasons[reasonIndex])}”</p>
      </div>
      <div class="reason-controls">
        <button type="button" class="small-button alt" id="prevReason" ${reasonIndex === 0 ? "disabled" : ""}>← Prev</button>
        <button type="button" class="small-button alt" id="randReason">🎲 Random</button>
        <button type="button" class="small-button" id="nextReason">${reasonIndex === total - 1 ? "Start again ♡" : "Next →"}</button>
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
