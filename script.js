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
let timeOverrideMinutes = null; // null = pakai jam asli perangkat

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
      renderLoveMeFlowerPage();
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
// SISTEM WAKTU / CUACA OTOMATIS SESUAI JAM
// ==========================================
function getCurrentMinutesOfDay() {
  if (timeOverrideMinutes !== null) return timeOverrideMinutes;
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

function formatMinutesToClock(mins) {
  const norm = ((Math.floor(mins) % 1440) + 1440) % 1440;
  const h = String(Math.floor(norm / 60)).padStart(2, "0");
  const m = String(norm % 60).padStart(2, "0");
  return `${h}.${m}`;
}

function getSkyThemeByMinutes(mins) {
  const m = ((mins % 1440) + 1440) % 1440;
  // 05.21 - 05.30 (321..330): matahari terbit
  if (m >= 321 && m <= 330) {
    return {
      key: "sunrise",
      label: "Matahari Terbit",
      skyTop: "#483878",
      skyMid: "#c96a7b",
      skyBot: "#f7b279",
      hillFar: "#6c4b7d",
      hillNear: "#3c5947",
      grassTop: "#6db85c",
      grassBot: "#397538",
      celestial: "sun",
      sunColor: "#ffe082",
      sunGlow: "rgba(255, 196, 107, 0.36)",
      starAlpha: 0.15,
      textColor: "#ffffff"
    };
  }
  // 05.31 - 06.00 (331..360): mulai pagi
  if (m >= 331 && m <= 360) {
    return {
      key: "early_morning",
      label: "Mulai Pagi",
      skyTop: "#6ca6d9",
      skyMid: "#a7d3ee",
      skyBot: "#fbe3b5",
      hillFar: "#6f9eb8",
      hillNear: "#47784d",
      grassTop: "#77c462",
      grassBot: "#3f7d3c",
      celestial: "sun",
      sunColor: "#fff1b8",
      sunGlow: "rgba(255, 236, 168, 0.35)",
      starAlpha: 0.0,
      textColor: "#1f3b26"
    };
  }
  // 06.00 - 11.59 (360..719): pagi
  if (m >= 360 && m <= 719) {
    return {
      key: "morning",
      label: "Pagi Cerah",
      skyTop: "#4f97d6",
      skyMid: "#8cc5f0",
      skyBot: "#d9f0fa",
      hillFar: "#689ec2",
      hillNear: "#4b804e",
      grassTop: "#7ac965",
      grassBot: "#3d7a3a",
      celestial: "sun",
      sunColor: "#fff4bd",
      sunGlow: "rgba(255, 244, 189, 0.35)",
      starAlpha: 0.0,
      textColor: "#1d3824"
    };
  }
  // 12.00 - 17.20 (720..1040): siang & mulai sedikit oren di 17.00-17.20 (1020..1040)
  if (m >= 720 && m <= 1040) {
    const lateStart = 1020; // 17.00
    const lateEnd = 1040;   // 17.20
    const tLate = m <= lateStart ? 0 : Math.min(1, (m - lateStart) / (lateEnd - lateStart));
    return {
      key: tLate > 0 ? "late_afternoon" : "day",
      label: tLate > 0 ? "Menjelang Sore" : "Siang Hari",
      skyTop: lerpHex("#3582c4", "#5d6fa8", tLate),
      skyMid: lerpHex("#78bae8", "#d89c78", tLate),
      skyBot: lerpHex("#cfeaf7", "#f7be7c", tLate),
      hillFar: lerpHex("#5a90b8", "#7c6882", tLate),
      hillNear: lerpHex("#437847", "#3d6b43", tLate),
      grassTop: lerpHex("#73c25f", "#6fb558", tLate),
      grassBot: lerpHex("#387336", "#356b34", tLate),
      celestial: "sun",
      sunColor: lerpHex("#fff6c4", "#ffd27d", tLate),
      sunGlow: tLate > 0 ? "rgba(255, 185, 102, 0.35)" : "rgba(255, 246, 196, 0.3)",
      starAlpha: 0.0,
      textColor: tLate > 0.6 ? "#ffffff" : "#1d3824"
    };
  }
  // 17.21 - 17.59 (1041..1079): sunset
  if (m >= 1041 && m <= 1079) {
    return {
      key: "sunset",
      label: "Sunset",
      skyTop: "#2f2c63",
      skyMid: "#b85468",
      skyBot: "#f28b50",
      hillFar: "#5d3e6e",
      hillNear: "#334d3d",
      grassTop: "#5c994e",
      grassBot: "#2d5c2e",
      celestial: "sun",
      sunColor: "#ffb36b",
      sunGlow: "rgba(255, 148, 82, 0.38)",
      starAlpha: 0.25,
      textColor: "#ffffff"
    };
  }
  // 18.00 - 22.00 (1080..1320): malem
  if (m >= 1080 && m <= 1320) {
    return {
      key: "night",
      label: "Malam",
      skyTop: "#14224d",
      skyMid: "#1e3573",
      skyBot: "#2c4b91",
      hillFar: "#273b6e",
      hillNear: "#213d32",
      grassTop: "#498244",
      grassBot: "#274f29",
      celestial: "moon",
      sunColor: "#fff6c7",
      sunGlow: "rgba(255, 246, 199, 0.22)",
      starAlpha: 0.85,
      textColor: "#ffffff"
    };
  }
  // 22.01 - 05.20 (1321..1439 dan 0..320): larut malem
  return {
    key: "late_night",
    label: "Larut Malam",
    skyTop: "#091029",
    skyMid: "#101c42",
    skyBot: "#1a2b5e",
    hillFar: "#162247",
    hillNear: "#152b25",
    grassTop: "#366636",
    grassBot: "#1c3b20",
    celestial: "moon",
    sunColor: "#f5ecc2",
    sunGlow: "rgba(245, 236, 194, 0.18)",
    starAlpha: 1.0,
    textColor: "#ffffff"
  };
}

function lerpHex(hexA, hexB, t) {
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const rA = (a >> 16) & 255, gA = (a >> 8) & 255, bA = a & 255;
  const rB = (b >> 16) & 255, gB = (b >> 8) & 255, bB = b & 255;
  const r = Math.round(rA + (rB - rA) * t);
  const g = Math.round(gA + (gB - gA) * t);
  const bl = Math.round(bA + (bB - bA) * t);
  return `#${((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)}`;
}

// ==========================================
// HALAMAN BUNGA "LOVE ME / LOVE ME NOT" + NOTIF REWARD
// ==========================================
function renderLoveMeFlowerPage() {
  const mins = getCurrentMinutesOfDay();
  const theme = getSkyThemeByMinutes(mins);

  featureContent.innerHTML = `
    <p class="eyebrow" style="display:table; margin: 0 auto 8px;">loves me, loves me not</p>
    <h1 class="feature-title">Daisy For You 🌼</h1>
    <p class="feature-subtitle">Tap kelopaknya satu-satu buat nyabut — berakhir di “Love me” ♡</p>
    <div class="garden-box" style="position:relative;">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
        <span id="petalStatusBanner" style="font-weight:700; font-size:13.5px; color:#233b27; background:#eef8ec; border:2px solid #3a6635; border-radius:999px; padding:5px 12px;">
          Tap kelopak bunganya! (Sisa: <span id="petalLeftCount">9</span>)
        </span>
        <span id="skyClockBadge" style="font-weight:700; font-size:12px; color:#3a6635; background:#f5fbf3; border:1.5px solid #9cc795; border-radius:999px; padding:5px 11px;">
          🕒 ${formatMinutesToClock(mins)} • ${theme.label}
        </span>
      </div>

      <canvas id="lilyCanvas" width="360" height="440" style="width:100%; max-width:360px; border-radius:18px; border:2px solid #233b27; display:block; margin:0 auto; cursor:pointer; touch-action:manipulation; box-shadow:0 6px 18px rgba(35,59,39,0.14);"></canvas>

      <div id="rewardClaimNotice" class="hidden" style="margin-top:12px; background:linear-gradient(135deg, #eef8ec 0%, #d9efd4 100%); border:2px solid #3a6635; border-radius:16px; padding:14px; text-align:center;">
        <p style="font-weight:700; font-size:15px; color:#233b27; margin-bottom:10px;">
          Yey…. silahkan ambil rewardnya ya, sayang 🤍
        </p>
        <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
          <button type="button" class="small-button" id="goLilyBouquetRewardBtn">💐 Ambil Reward Buket Lili</button>
          <button type="button" class="small-button alt" id="replayLilyBtn">↻ Bunga Baru</button>
        </div>
      </div>

      <div id="flowerActionRow" style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap; margin-top:10px;">
        <button type="button" class="small-button" id="pluckPetalBtn">🌼 Cabut Kelopak</button>
        <button type="button" class="small-button alt" id="replayLilyBtn">↻ Bunga Baru</button>
      </div>

      <div style="margin-top:12px; padding-top:10px; border-top:1px dashed #b6d6b0; display:flex; gap:6px; justify-content:center; flex-wrap:wrap; align-items:center;">
        <span style="font-size:11px; font-weight:700; color:#5d7860;">Tes Suasana Jam:</span>
        <button type="button" class="quest-step" data-test-min="480" style="padding:4px 9px; font-size:11px;">08.00 Pagi</button>
        <button type="button" class="quest-step" data-test-min="840" style="padding:4px 9px; font-size:11px;">14.00 Siang</button>
        <button type="button" class="quest-step" data-test-min="1032" style="padding:4px 9px; font-size:11px;">17.12 Sore</button>
        <button type="button" class="quest-step" data-test-min="1060" style="padding:4px 9px; font-size:11px;">17.40 Sunset</button>
        <button type="button" class="quest-step" data-test-min="1200" style="padding:4px 9px; font-size:11px;">20.00 Malem</button>
        <button type="button" class="quest-step" data-test-min="120" style="padding:4px 9px; font-size:11px;">02.00 Larut</button>
        <button type="button" class="quest-step" data-test-min="325" style="padding:4px 9px; font-size:11px;">05.25 Terbit</button>
        <button type="button" class="quest-step" data-test-min="null" style="padding:4px 9px; font-size:11px;">Jam Asli</button>
      </div>
    </div>`;

  featureContent.querySelectorAll("[data-test-min]").forEach(btn => {
    btn.addEventListener("click", () => {
      const raw = btn.dataset.testMin;
      timeOverrideMinutes = raw === "null" ? null : Number(raw);
      renderLoveMeFlowerPage();
    });
  });

  startSmoothDaisyLoveMeNot();
}

// ==========================================
// BUNGA DAISY SMOOTH + CUACA SESUAI JAM
// ==========================================
function startSmoothDaisyLoveMeNot() {
  const canvas = document.getElementById("lilyCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const flowerCX = canvas.width * 0.48;
  const flowerCY = canvas.height * 0.48;
  const stemBaseX = flowerCX;
  const stemBaseY = canvas.height * 0.86;
  const TOTAL_PETALS = 9;

  let petals = [];
  let fallingPetals = [];
  let floatingLabels = [];
  let pluckedCount = 0;
  let pulseAnim = 0;
  let finishedAllPetals = false;

  const stars = Array.from({ length: 48 }, (_, i) => ({
    x: ((i * 73) % (canvas.width - 24)) + 12,
    y: ((i * 47) % (canvas.height * 0.56)) + 14,
    r: i % 6 === 0 ? 2.1 : 1.25,
    phase: i * 0.85
  }));

  function createPetals() {
    petals = [];
    for (let i = 0; i < TOTAL_PETALS; i++) {
      const angle = -Math.PI / 2 + (i * Math.PI * 2) / TOTAL_PETALS;
      petals.push({
        index: i,
        angle,
        length: 45,
        width: 17
      });
    }
  }

  function resetFlower() {
    fallingPetals = [];
    floatingLabels = [];
    pluckedCount = 0;
    pulseAnim = 0;
    finishedAllPetals = false;
    createPetals();
    updateUI();
  }

  function updateUI() {
    const banner = document.getElementById("petalStatusBanner");
    const notice = document.getElementById("rewardClaimNotice");
    const actionRow = document.getElementById("flowerActionRow");

    if (banner) {
      if (petals.length > 0) {
        banner.innerHTML = `Tap kelopak bunganya! (Sisa: <span id="petalLeftCount">${petals.length}</span>)`;
      } else {
        banner.innerHTML = `✨ Semua kelopak tercabut — <b>Love me ♡</b>`;
      }
    }

    if (notice && actionRow) {
      if (finishedAllPetals) {
        notice.classList.remove("hidden");
        actionRow.classList.add("hidden");
      } else {
        notice.classList.add("hidden");
        actionRow.classList.remove("hidden");
      }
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

    // Ganjil = "Love me", Genap = "Love me not"
    // Karena TOTAL_PETALS = 9 (ganjil), cabutan ke-9 selalu "Love me"
    const phrase = pluckedCount % 2 === 1 ? "Love me" : "Love me not";

    const tipX = flowerCX + Math.cos(removed.angle) * (removed.length * 0.78);
    const tipY = flowerCY + Math.sin(removed.angle) * (removed.length * 0.78);

    fallingPetals.push({
      x: flowerCX + Math.cos(removed.angle) * 22,
      y: flowerCY + Math.sin(removed.angle) * 22,
      vx: Math.cos(removed.angle) * 2.1 + (Math.random() - 0.5) * 0.7,
      vy: Math.sin(removed.angle) * 1.4 - 1.1,
      rot: removed.angle + Math.PI / 2,
      vRot: (Math.random() - 0.5) * 0.11,
      alpha: 1
    });

    floatingLabels.push({
      x: Math.max(76, Math.min(canvas.width - 76, tipX)),
      y: Math.max(48, Math.min(canvas.height - 70, tipY - 8)),
      text: phrase,
      isLoveMe: phrase === "Love me",
      life: 1
    });

    pulseAnim = 1;

    if (petals.length === 0) {
      finishedAllPetals = true;
      for (let k = 0; k < 12; k++) setTimeout(makeFloatingHeart, k * 55);
    }

    updateUI();
  }

  canvas.addEventListener("pointerdown", (e) => {
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const cy = ((e.clientY - rect.top) / rect.height) * canvas.height;

    if (petals.length === 0) return;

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

  document.getElementById("pluckPetalBtn").onclick = () => pluckNextPetal();
  featureContent.querySelectorAll("#replayLilyBtn").forEach(btn => {
    btn.onclick = () => resetFlower();
  });
  document.getElementById("goLilyBouquetRewardBtn").onclick = () => {
    renderWhiteLilyBouquetReward();
  };

  function drawSmoothBackdrop(t, theme) {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, canvas.height * 0.78);
    skyGrad.addColorStop(0, theme.skyTop);
    skyGrad.addColorStop(0.55, theme.skyMid);
    skyGrad.addColorStop(1, theme.skyBot);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Bintang halus
    if (theme.starAlpha > 0.02) {
      stars.forEach(st => {
        const tw = 0.35 + 0.65 * Math.sin(t * 2.1 + st.phase);
        ctx.fillStyle = `rgba(255, 250, 224, ${(theme.starAlpha * tw).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Bulan atau Matahari smooth
    const orbX = canvas.width * 0.77;
    const orbY = canvas.height * 0.18;
    const orbR = theme.celestial === "moon" ? 19 : 21;

    const halo = ctx.createRadialGradient(orbX, orbY, orbR * 0.4, orbX, orbY, orbR * 2.7);
    halo.addColorStop(0, theme.sunGlow);
    halo.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(orbX, orbY, orbR * 2.7, 0, Math.PI * 2);
    ctx.fill();

    const orbGrad = ctx.createRadialGradient(orbX - 5, orbY - 5, 3, orbX, orbY, orbR);
    orbGrad.addColorStop(0, "#ffffff");
    orbGrad.addColorStop(0.55, theme.sunColor);
    orbGrad.addColorStop(1, theme.celestial === "moon" ? "#e5d799" : "#ff9b54");
    ctx.fillStyle = orbGrad;
    ctx.beginPath();
    ctx.arc(orbX, orbY, orbR, 0, Math.PI * 2);
    ctx.fill();

    // Bukit belakang & depan melengkung halus
    ctx.fillStyle = theme.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, canvas.height * 0.72);
    ctx.quadraticCurveTo(canvas.width * 0.28, canvas.height * 0.62, canvas.width * 0.58, canvas.height * 0.70);
    ctx.quadraticCurveTo(canvas.width * 0.82, canvas.height * 0.76, canvas.width, canvas.height * 0.66);
    ctx.lineTo(canvas.width, canvas.height);
    ctx.lineTo(0, canvas.height);
    ctx.closePath();
    ctx.fill();

    // Rumput & tanah bawah halus
    const grassGrad = ctx.createLinearGradient(0, canvas.height * 0.75, 0, canvas.height);
    grassGrad.addColorStop(0, theme.grassTop);
    grassGrad.addColorStop(1, theme.grassBot);
    ctx.fillStyle = grassGrad;
    ctx.beginPath();
    ctx.moveTo(0, canvas.height * 0.77);
    ctx.quadraticCurveTo(canvas.width * 0.5, canvas.height * 0.74, canvas.width, canvas.height * 0.77);
    ctx.lineTo(canvas.width, canvas.height);
    ctx.lineTo(0, canvas.height);
    ctx.closePath();
    ctx.fill();

    // Helai rumput tipis bergoyang halus
    ctx.strokeStyle = theme.grassTop;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    for (let x = 14; x < canvas.width - 10; x += 16) {
      const sway = Math.sin(t * 1.7 + x * 0.08) * 3.5;
      const baseGy = canvas.height * 0.77 + Math.sin((x / canvas.width) * Math.PI) * -4;
      ctx.beginPath();
      ctx.moveTo(x, baseGy + 4);
      ctx.quadraticCurveTo(x + sway * 0.5, baseGy - 5, x + sway, baseGy - 11);
      ctx.stroke();
    }
  }

  function drawSmoothStemAndLeaves(t) {
    const sway = Math.sin(t * 1.35) * 2.5;
    const topX = flowerCX + sway;
    const topY = flowerCY + 10;

    ctx.save();
    ctx.strokeStyle = "#3d7a3a";
    ctx.lineWidth = 6.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(stemBaseX, stemBaseY);
    ctx.quadraticCurveTo(flowerCX - 4, (stemBaseY + topY) * 0.52, topX, topY);
    ctx.stroke();

    // Daun kiri melengkung halus
    const leafY = stemBaseY - (stemBaseY - topY) * 0.44;
    ctx.save();
    ctx.translate(flowerCX - 2, leafY);
    ctx.rotate(-0.55 + Math.sin(t * 1.5) * 0.04);
    const leafGradL = ctx.createLinearGradient(0, 0, -48, 12);
    leafGradL.addColorStop(0, "#3b7537");
    leafGradL.addColorStop(1, "#79c763");
    ctx.fillStyle = leafGradL;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-24, -14, -50, 4);
    ctx.quadraticCurveTo(-24, 15, 0, 0);
    ctx.fill();
    ctx.restore();

    // Daun kanan melengkung halus
    ctx.save();
    ctx.translate(flowerCX + 2, leafY - 8);
    ctx.rotate(0.55 - Math.sin(t * 1.5 + 1) * 0.04);
    const leafGradR = ctx.createLinearGradient(0, 0, 48, -12);
    leafGradR.addColorStop(0, "#3b7537");
    leafGradR.addColorStop(1, "#79c763");
    ctx.fillStyle = leafGradR;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(24, -14, 50, -4);
    ctx.quadraticCurveTo(24, 15, 0, 0);
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  function drawSmoothPetal(cx, cy, angle, len, wid, scale = 1, alpha = 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    const grad = ctx.createLinearGradient(0, 0, len, 0);
    grad.addColorStop(0, "#e6edf7");
    grad.addColorStop(0.35, "#ffffff");
    grad.addColorStop(1, "#f7faff");

    ctx.fillStyle = grad;
    ctx.strokeStyle = "rgba(74, 92, 122, 0.45)";
    ctx.lineWidth = 1.4;

    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.bezierCurveTo(len * 0.25, -wid * 0.65, len * 0.82, -wid * 0.55, len, 0);
    ctx.bezierCurveTo(len * 0.82, wid * 0.55, len * 0.25, wid * 0.65, 2, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Garis urat kelopak lembut
    ctx.strokeStyle = "rgba(155, 173, 199, 0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(len * 0.78, 0);
    ctx.stroke();

    ctx.restore();
  }

  function render(now) {
    const t = now / 1000;
    const mins = getCurrentMinutesOfDay();
    const theme = getSkyThemeByMinutes(mins);
    pulseAnim = Math.max(0, pulseAnim - 0.045);

    drawSmoothBackdrop(t, theme);
    drawSmoothStemAndLeaves(t);

    const flowerScale = 1 + Math.sin(pulseAnim * Math.PI) * 0.055;

    petals.forEach(p => {
      drawSmoothPetal(flowerCX, flowerCY, p.angle, p.length, p.width, flowerScale, 1);
    });

    for (let i = fallingPetals.length - 1; i >= 0; i--) {
      const fp = fallingPetals[i];
      fp.x += fp.vx;
      fp.y += fp.vy;
      fp.vy += 0.085;
      fp.rot += fp.vRot;
      fp.alpha -= 0.016;
      if (fp.alpha <= 0) {
        fallingPetals.splice(i, 1);
        continue;
      }
      drawSmoothPetal(fp.x, fp.y, fp.rot, 38, 14, 0.94, Math.max(0, fp.alpha));
    }

    // Pusat bunga kuning hangat melingkar mulus
    const centerR = 16 * flowerScale;
    const cGrad = ctx.createRadialGradient(flowerCX - 4, flowerCY - 4, 2, flowerCX, flowerCY, centerR);
    cGrad.addColorStop(0, "#ffe57f");
    cGrad.addColorStop(0.68, "#f7b52c");
    cGrad.addColorStop(1, "#c97a16");
    ctx.fillStyle = cGrad;
    ctx.strokeStyle = "#9c590c";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(flowerCX, flowerCY, centerR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Teks melayang "Love me" / "Love me not"
    for (let i = floatingLabels.length - 1; i >= 0; i--) {
      const fl = floatingLabels[i];
      fl.y -= 0.72;
      fl.life -= 0.015;
      if (fl.life <= 0) {
        floatingLabels.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.min(1, fl.life * 1.25);
      ctx.font = "bold 15.5px 'Fredoka', sans-serif";
      ctx.textAlign = "center";
      const textW = ctx.measureText(fl.text).width + 20;
      ctx.fillStyle = fl.isLoveMe ? "#eef8ec" : "#fff2f2";
      ctx.strokeStyle = fl.isLoveMe ? "#2d5229" : "#8f4949";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(fl.x - textW / 2, fl.y - 16, textW, 25, 999);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = fl.isLoveMe ? "#233b27" : "#6b3131";
      ctx.fillText(fl.text, fl.x, fl.y + 1.5);
      ctx.restore();
    }

    activeAnimationId = requestAnimationFrame(render);
  }

  createPetals();
  updateUI();
  activeAnimationId = requestAnimationFrame(render);
}

// ==========================================
// HALAMAN REWARD: TUMBUH DARI BIBIT -> BUKET BUNGA LILI PUTIH
// ==========================================
function renderWhiteLilyBouquetReward() {
  clearRunningTimers();

  featureContent.innerHTML = `
    <p class="eyebrow" style="display:table; margin: 0 auto 8px;">special flower reward</p>
    <h1 class="feature-title">White Lilies Bouquet 🤍</h1>
    <p class="feature-subtitle">Tumbuh pelan-pelan dari bibit kecil sampai jadi buket bunga lili putih buat kamu.</p>
    <div class="garden-box">
      <div id="bouquetStageLabel" style="font-weight:700; font-size:13.5px; color:#233b27; background:#eef8ec; border:2px solid #3a6635; border-radius:999px; padding:5px 14px; display:inline-block; margin-bottom:8px;">
        🌱 Tahap 1/4: Menanam bibit...
      </div>
      <canvas id="bouquetCanvas" width="380" height="410" style="width:100%; max-width:380px; border-radius:18px; border:2px solid #2d5229; display:block; margin:0 auto; background:linear-gradient(180deg, #f5fbf3 0%, #e3f2df 100%);"></canvas>
      <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap; margin-top:12px;">
        <button type="button" class="small-button alt" id="backToDaisyBtn">← Kembali ke Daisy</button>
        <button type="button" class="small-button" id="replayBouquetBtn">🌱 Ulangi Tumbuh</button>
      </div>
    </div>`;

  document.getElementById("backToDaisyBtn").onclick = () => renderLoveMeFlowerPage();
  startWhiteLilyBouquetGrowth();
}

function startWhiteLilyBouquetGrowth() {
  const canvas = document.getElementById("bouquetCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const stageLabel = document.getElementById("bouquetStageLabel");

  let startTime = performance.now();
  const DURATION = 6.8; // detik dari bibit sampai buket penuh

  document.getElementById("replayBouquetBtn").onclick = () => {
    startTime = performance.now();
  };

  function easeOut(x) {
    const t = Math.max(0, Math.min(1, x));
    return 1 - Math.pow(1 - t, 3);
  }

  function easeBack(x) {
    const t = Math.max(0, Math.min(1, x));
    const c1 = 1.3;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function drawWhiteLilyBloom(x, y, angle, scale, bloomProg, sway) {
    if (bloomProg <= 0.01) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle + sway);
    ctx.scale(scale * bloomProg, scale * bloomProg);

    // 6 kelopak lili putih lancip elegan
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      const isBack = i % 2 === 1;
      const pLen = isBack ? 34 : 38;
      const pWid = isBack ? 11 : 13;

      const grad = ctx.createLinearGradient(0, 0, 0, -pLen);
      grad.addColorStop(0, "#cbe3c5");
      grad.addColorStop(0.35, "#ffffff");
      grad.addColorStop(1, "#f7fcf5");

      ctx.fillStyle = grad;
      ctx.strokeStyle = isBack ? "#68a361" : "#3a6635";
      ctx.lineWidth = 1.4;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-pWid, -pLen * 0.35, -pWid * 0.72, -pLen * 0.85, 0, -pLen);
      ctx.bezierCurveTo(pWid * 0.72, -pLen * 0.85, pWid, -pLen * 0.35, 0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Benang sari kuning lembut di tengah lili putih
    for (let s = -2; s <= 2; s++) {
      ctx.strokeStyle = "#558f4e";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(0, -2);
      ctx.quadraticCurveTo(s * 4, -12, s * 7, -19);
      ctx.stroke();

      ctx.fillStyle = "#e8a848";
      ctx.beginPath();
      ctx.ellipse(s * 7, -20, 2.5, 1.4, s * 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function animate(now) {
    const elapsed = (now - startTime) / 1000;
    const p = Math.min(1, elapsed / DURATION);
    const t = elapsed;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Latar lembut & cahaya
    const glow = ctx.createRadialGradient(canvas.width / 2, canvas.height * 0.44, 15, canvas.width / 2, canvas.height * 0.44, 185);
    glow.addColorStop(0, "rgba(255, 255, 255, 0.9)");
    glow.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const cx = canvas.width / 2;
    const groundY = canvas.height - 46;

    // Tanah kecil tempat bibit tumbuh
    ctx.fillStyle = "#bfe0b8";
    ctx.beginPath();
    ctx.ellipse(cx, groundY + 6, 120, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tahap 1 (0.00 - 0.18): Bibit
    const seedProg = easeOut(p / 0.18);
    if (seedProg > 0) {
      ctx.save();
      ctx.translate(cx, groundY + 2);
      ctx.scale(seedProg, seedProg);
      ctx.fillStyle = "#6e4c30";
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 7.5, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Tahap 2 (0.15 - 0.45): Tunas & batang tumbuh naik
    const stemProg = easeOut((p - 0.15) / 0.30);
    // Tahap 3 (0.38 - 0.72): Bunga lili putih mekar
    const bloomProg = easeBack((p - 0.38) / 0.34);
    // Tahap 4 (0.68 - 1.00): Pembungkus buket & pita hijau muncul memeluk tangkai
    const wrapProg = easeBack((p - 0.68) / 0.32);

    if (stageLabel) {
      if (p < 0.18) stageLabel.textContent = "🌱 Tahap 1/4: Bibit ditanam...";
      else if (p < 0.42) stageLabel.textContent = "🌿 Tahap 2/4: Batang & daun tumbuh...";
      else if (p < 0.70) stageLabel.textContent = "🤍 Tahap 3/4: Bunga lili putih bermekaran...";
      else stageLabel.textContent = "💐 Tahap 4/4: Buket Lili Putih siap buat kamu!";
    }

    const bouquetCenterX = cx;
    const bouquetTieY = groundY - 72;

    const stems = [
      { endX: cx - 64, endY: 162, tilt: -0.44, scale: 0.84, phase: 0.4 },
      { endX: cx - 32, endY: 122, tilt: -0.22, scale: 0.94, phase: 1.1 },
      { endX: cx,      endY: 96,  tilt: 0.0,   scale: 1.02, phase: 1.8 },
      { endX: cx + 32, endY: 122, tilt: 0.22,  scale: 0.94, phase: 2.5 },
      { endX: cx + 64, endY: 162, tilt: 0.44,  scale: 0.84, phase: 3.2 }
    ];

    if (stemProg > 0) {
      stems.forEach(st => {
        const sway = Math.sin(t * 1.4 + st.phase) * 0.03 * stemProg;
        const curX = bouquetTieY < groundY ? cx + (st.endX - cx) * stemProg : cx;
        const curY = groundY - (groundY - st.endY) * stemProg;
        const ctrlX = (cx + curX) * 0.5 + (st.endX - cx) * 0.15;
        const ctrlY = (bouquetTieY + curY) * 0.5;

        ctx.strokeStyle = "#3d7a3a";
        ctx.lineWidth = 4.5;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(cx, groundY - 6);
        ctx.quadraticCurveTo(ctrlX, ctrlY, curX, curY);
        ctx.stroke();

        // Daun hijau di sepanjang tangkai
        if (stemProg > 0.45) {
          const leafS = easeBack((stemProg - 0.45) / 0.55);
          ctx.save();
          ctx.translate(ctrlX, ctrlY);
          ctx.rotate(st.tilt + (st.tilt < 0 ? -0.4 : 0.4));
          ctx.scale(leafS, leafS);
          ctx.fillStyle = "#5ba854";
          ctx.beginPath();
          ctx.ellipse(0, 0, 16, 6.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        if (bloomProg > 0) {
          drawWhiteLilyBloom(curX, curY, st.tilt, st.scale, bloomProg, sway);
        }
      });
    }

    // Kertas buket & pita hijau muncul di tahap akhir
    if (wrapProg > 0) {
      ctx.save();
      ctx.translate(bouquetCenterX, bouquetTieY);
      ctx.scale(wrapProg, wrapProg);

      // Kertas buket putih-sage
      const paperGrad = ctx.createLinearGradient(-68, -28, 68, 52);
      paperGrad.addColorStop(0, "#ffffff");
      paperGrad.addColorStop(1, "#d9edd4");
      ctx.fillStyle = paperGrad;
      ctx.strokeStyle = "#3a6635";
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.moveTo(-66, -24);
      ctx.lineTo(66, -24);
      ctx.lineTo(28, 48);
      ctx.lineTo(-28, 48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Pita hijau di ikatan buket
      ctx.fillStyle = "#558f4e";
      ctx.strokeStyle = "#2d5229";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-24, -29, 48, 10, 5);
      ctx.fill();
      ctx.stroke();

      // Simpul pita kiri & kanan
      ctx.beginPath();
      ctx.ellipse(-28, -24, 9, 5, -0.3, 0, Math.PI * 2);
      ctx.ellipse(28, -24, 9, 5, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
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
    "I love you!", "You're so cute!", "My pretty girlfriend", "My favorite person",
    "Sayang banget sama kamu!", "So lucky to have you", "Love you endlessly", "My safe place",
    "Always on my mind", "Thank you for coming to my life", "My daily sunshine", "Sweetest girl ever",
    "Miss you so much", "My heart belongs to you", "Cutest human alive", "Best thing in my life",
    "Falling for you daily", "I love you more than you know", "You make me smile", "Prettiest smile ever",
    "My cozy comfort", "Adore you endlessly", "My favorite notification", "So proud of you",
    "I love you, always.", "Worth every mile", "My sweet sweetheart", "Endless love for you",
    "You're my home", "I'm yours, sayang"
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
    if (shootTimer % 16 === 0) bullets.push({ x: playerX, y: canvas.height - 42 });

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
// LEVEL 2: SERET KATA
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
