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
let sfxEnabled = true;

// ==========================================
// SOUND EFFECT ENGINE (WEB AUDIO API)
// ==========================================
const SFX = (() => {
  let audioCtx = null;

  function ensureCtx() {
    if (!sfxEnabled) return null;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone({ freqStart, freqEnd, duration = 0.08, type = "sine", volume = 0.09, delay = 0 }) {
    const ctx = ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    // Space Shooter SFX
    shoot() {
      playTone({ freqStart: 780, freqEnd: 340, duration: 0.06, type: "triangle", volume: 0.05 });
    },
    hitHeart() {
      playTone({ freqStart: 587.33, freqEnd: 880, duration: 0.09, type: "sine", volume: 0.09 });
      playTone({ freqStart: 1174.66, freqEnd: 1318.51, duration: 0.08, type: "sine", volume: 0.06, delay: 0.04 });
    },
    winLevel() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((f, idx) => {
        playTone({ freqStart: f, freqEnd: f * 1.01, duration: 0.14, type: "triangle", volume: 0.1, delay: idx * 0.09 });
      });
    },
    loseLevel() {
      playTone({ freqStart: 311.13, freqEnd: 277.18, duration: 0.16, type: "sawtooth", volume: 0.055, delay: 0 });
      playTone({ freqStart: 246.94, freqEnd: 196.0, duration: 0.24, type: "sawtooth", volume: 0.055, delay: 0.15 });
    },

    // Word Search SFX
    selectTick() {
      playTone({ freqStart: 460, freqEnd: 520, duration: 0.035, type: "sine", volume: 0.045 });
    },
    wordFound() {
      playTone({ freqStart: 659.25, freqEnd: 783.99, duration: 0.09, type: "sine", volume: 0.09, delay: 0 });
      playTone({ freqStart: 987.77, freqEnd: 1318.51, duration: 0.15, type: "triangle", volume: 0.09, delay: 0.08 });
    },

    // Maze SFX
    step() {
      playTone({ freqStart: 240, freqEnd: 190, duration: 0.04, type: "square", volume: 0.03 });
    },
    collectHeart() {
      playTone({ freqStart: 987.77, freqEnd: 987.77, duration: 0.07, type: "square", volume: 0.055, delay: 0 });
      playTone({ freqStart: 1318.51, freqEnd: 1318.51, duration: 0.14, type: "square", volume: 0.055, delay: 0.065 });
    },
    hint() {
      playTone({ freqStart: 700, freqEnd: 960, duration: 0.08, type: "sine", volume: 0.07, delay: 0 });
      playTone({ freqStart: 960, freqEnd: 1200, duration: 0.1, type: "sine", volume: 0.07, delay: 0.07 });
    },
    bumpWall() {
      playTone({ freqStart: 150, freqEnd: 95, duration: 0.06, type: "triangle", volume: 0.05 });
    },
    victoryFanfare() {
      const melody = [
        { f: 523.25, d: 0.11, t: 0 },
        { f: 659.25, d: 0.11, t: 0.11 },
        { f: 783.99, d: 0.11, t: 0.22 },
        { f: 1046.5, d: 0.26, t: 0.33 },
        { f: 783.99, d: 0.11, t: 0.61 },
        { f: 1046.5, d: 0.34, t: 0.73 }
      ];
      melody.forEach(n => {
        playTone({ freqStart: n.f, freqEnd: n.f, duration: n.d, type: "square", volume: 0.055, delay: n.t });
      });
    }
  };
})();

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
// SUASANA OTOMATIS SESUAI JAM (TANPA TAMPILAN JAM)
// ==========================================
function getCurrentMinutesOfDay() {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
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

function getSkyThemeByMinutes(mins) {
  const m = ((mins % 1440) + 1440) % 1440;
  // 05.21 - 05.30: matahari terbit
  if (m >= 321 && m <= 330) {
    return {
      skyTop: "#3c2f6b", skyMid: "#c76377", skyBot: "#f7b379",
      mtnBack: "#7b658c", mtnMid: "#595578", mtnFront: "#3b5c49",
      grassLight: "#69b556", grassDark: "#2f6630",
      celestial: "sun", orbColor: "#ffe28a", orbGlow: "rgba(255, 196, 105, 0.36)",
      cloudColor: "rgba(255, 224, 200, 0.78)", cloudShadow: "rgba(186, 114, 128, 0.32)",
      starAlpha: 0.14, textColor: "#fff4eb", textStroke: "rgba(44, 28, 66, 0.65)"
    };
  }
  // 05.31 - 06.00: mulai pagi
  if (m >= 331 && m <= 360) {
    return {
      skyTop: "#5f9ad1", skyMid: "#9ecae8", skyBot: "#fae2b6",
      mtnBack: "#8aa8c7", mtnMid: "#648da8", mtnFront: "#3e6e48",
      grassLight: "#70bf5c", grassDark: "#346e34",
      celestial: "sun", orbColor: "#fff1b8", orbGlow: "rgba(255, 235, 165, 0.35)",
      cloudColor: "rgba(255, 250, 242, 0.86)", cloudShadow: "rgba(148, 178, 204, 0.28)",
      starAlpha: 0.0, textColor: "#ffffff", textStroke: "rgba(42, 74, 105, 0.52)"
    };
  }
  // 06.00 - 11.59: pagi
  if (m >= 360 && m <= 719) {
    return {
      skyTop: "#448ed0", skyMid: "#82bfec", skyBot: "#d7effa",
      mtnBack: "#83a9c9", mtnMid: "#5b89a8", mtnFront: "#3d6e47",
      grassLight: "#72c25e", grassDark: "#336d33",
      celestial: "sun", orbColor: "#fff4bd", orbGlow: "rgba(255, 243, 184, 0.35)",
      cloudColor: "rgba(255, 255, 255, 0.9)", cloudShadow: "rgba(136, 174, 204, 0.26)",
      starAlpha: 0.0, textColor: "#ffffff", textStroke: "rgba(33, 69, 104, 0.52)"
    };
  }
  // 12.00 - 17.20: siang & 17.00-17.20 mulai sedikit oren
  if (m >= 720 && m <= 1040) {
    const tLate = m <= 1020 ? 0 : Math.min(1, (m - 1020) / 20);
    return {
      skyTop: lerpHex("#2f79bd", "#5668a1", tLate),
      skyMid: lerpHex("#70b4e5", "#d69571", tLate),
      skyBot: lerpHex("#cce8f6", "#f5b873", tLate),
      mtnBack: lerpHex("#7ba2c4", "#8d748c", tLate),
      mtnMid: lerpHex("#5381a1", "#655d7a", tLate),
      mtnFront: lerpHex("#386943", "#366141", tLate),
      grassLight: lerpHex("#6bba58", "#65ad51", tLate),
      grassDark: lerpHex("#2e662e", "#2b5e2c", tLate),
      celestial: "sun",
      orbColor: lerpHex("#fff5bf", "#ffcf75", tLate),
      orbGlow: tLate > 0 ? "rgba(255, 180, 96, 0.35)" : "rgba(255, 245, 190, 0.3)",
      cloudColor: tLate > 0.4 ? "rgba(255, 232, 206, 0.86)" : "rgba(255, 255, 255, 0.9)",
      cloudShadow: "rgba(132, 164, 192, 0.26)",
      starAlpha: 0.0,
      textColor: "#ffffff",
      textStroke: "rgba(32, 62, 92, 0.55)"
    };
  }
  // 17.21 - 17.59: sunset
  if (m >= 1041 && m <= 1079) {
    return {
      skyTop: "#282559", skyMid: "#b54e63", skyBot: "#f2894e",
      mtnBack: "#785378", mtnMid: "#544163", mtnFront: "#2e4d3b",
      grassLight: "#559148", grassDark: "#244f25",
      celestial: "sun", orbColor: "#ffb063", orbGlow: "rgba(255, 144, 76, 0.38)",
      cloudColor: "rgba(255, 198, 166, 0.78)", cloudShadow: "rgba(145, 76, 98, 0.34)",
      starAlpha: 0.24, textColor: "#fff5ee", textStroke: "rgba(45, 25, 58, 0.65)"
    };
  }
  // 18.00 - 22.00: malem
  if (m >= 1080 && m <= 1320) {
    return {
      skyTop: "#111e45", skyMid: "#1b316b", skyBot: "#28468a",
      mtnBack: "#32497d", mtnMid: "#223661", mtnFront: "#1c3b2e",
      grassLight: "#437a3e", grassDark: "#1d4020",
      celestial: "moon", orbColor: "#fff5c2", orbGlow: "rgba(255, 245, 194, 0.24)",
      cloudColor: "rgba(140, 168, 218, 0.34)", cloudShadow: "rgba(42, 64, 112, 0.35)",
      starAlpha: 0.85, textColor: "#ffd6e0", textStroke: "rgba(10, 18, 44, 0.72)"
    };
  }
  // 22.01 - 05.20: larut malem
  return {
    skyTop: "#080f26", skyMid: "#0f1a3d", skyBot: "#172757",
    mtnBack: "#1e2e5c", mtnMid: "#152247", mtnFront: "#142c24",
    grassLight: "#336333", grassDark: "#142e18",
    celestial: "moon", orbColor: "#f2e8bc", orbGlow: "rgba(242, 232, 188, 0.2)",
    cloudColor: "rgba(96, 122, 174, 0.28)", cloudShadow: "rgba(22, 36, 72, 0.38)",
    starAlpha: 1.0, textColor: "#ffd6e0", textStroke: "rgba(6, 12, 30, 0.78)"
  };
}

function setupHiDPICanvas(canvas, logicalW, logicalH) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = logicalW * dpr;
  canvas.height = logicalH * dpr;
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w: logicalW, h: logicalH };
}

// ==========================================
// HALAMAN BUNGA "LOVE ME / LOVE ME NOT"
// ==========================================
function renderLoveMeFlowerPage() {
  featureContent.innerHTML = `
    <p class="eyebrow" style="display:table; margin: 0 auto 8px;">loves me, loves me not</p>
    <h1 class="feature-title">Daisy For You 🌼</h1>
    <p class="feature-subtitle">Tap kelopaknya satu-satu buat nyabut — berakhir di “Love me” ♡</p>
    <div class="garden-box">
      <div style="margin-bottom:8px;">
        <span id="petalStatusBanner" style="font-weight:700; font-size:13.5px; color:#233b27; background:#eef8ec; border:2px solid #3a6635; border-radius:999px; padding:5px 14px; display:inline-block;">
          Tap kelopak bunganya! (Sisa: <span id="petalLeftCount">9</span>)
        </span>
      </div>

      <canvas id="lilyCanvas" style="width:100%; max-width:350px; aspect-ratio:350/440; border-radius:18px; border:2px solid #233b27; display:block; margin:0 auto; cursor:pointer; touch-action:manipulation; box-shadow:0 8px 22px rgba(35,59,39,0.16);"></canvas>

      <div id="rewardClaimNotice" class="hidden" style="margin-top:12px; background:linear-gradient(135deg, #eef8ec 0%, #d9efd4 100%); border:2px solid #3a6635; border-radius:16px; padding:14px; text-align:center;">
        <p style="font-weight:700; font-size:15px; color:#233b27; margin-bottom:10px;">
          Yey…. silahkan ambil rewardnya ya, sayang 🤍
        </p>
        <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap;">
          <button type="button" class="small-button" id="goScrollBouquetRewardBtn">💐 Ambil Reward Buket Scroll</button>
          <button type="button" class="small-button alt" id="replayLilyBtn">↻ Bunga Baru</button>
        </div>
      </div>

      <div id="flowerActionRow" style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap; margin-top:10px;">
        <button type="button" class="small-button" id="pluckPetalBtn">🌼 Cabut Kelopak</button>
        <button type="button" class="small-button alt" id="replayLilyBtn">↻ Bunga Baru</button>
      </div>
    </div>`;

  startSmoothDaisyLoveMeNot();
}

function startSmoothDaisyLoveMeNot() {
  const canvas = document.getElementById("lilyCanvas");
  if (!canvas) return;
  const { ctx, w, h } = setupHiDPICanvas(canvas, 350, 440);

  const flowerCX = w * 0.48;
  const flowerCY = h * 0.51;
  const stemBaseX = flowerCX;
  const stemBaseY = h * 0.87;
  const TOTAL_PETALS = 9;
  const CENTER_RADIUS = 11.5;

  let petals = [];
  let fallingPetals = [];
  let floatingHearts = [];
  let topPhrase = "";
  let pluckedCount = 0;
  let pulseAnim = 0;
  let finishedAllPetals = false;

  const stars = Array.from({ length: 48 }, (_, i) => ({
    x: ((i * 73) % (w - 24)) + 12,
    y: ((i * 41) % (h * 0.52)) + 14,
    r: i % 6 === 0 ? 1.9 : 1.15,
    phase: i * 0.85
  }));

  const clouds = [
    { x: 45,  y: 78,  scale: 0.78, speed: 6.5,  layer: 0 },
    { x: 225, y: 106, scale: 0.62, speed: 4.5,  layer: 0 },
    { x: 130, y: 64,  scale: 0.92, speed: 9.0,  layer: 1 }
  ];

  const grassTufts = Array.from({ length: 28 }, (_, i) => ({
    x: 10 + ((i * 12.2) % (w - 20)),
    hScale: 0.75 + ((i * 7) % 6) * 0.11,
    phase: i * 0.7
  }));

  function createPetals() {
    petals = [];
    for (let i = 0; i < TOTAL_PETALS; i++) {
      const angle = -Math.PI / 2 + (i * Math.PI * 2) / TOTAL_PETALS;
      petals.push({
        index: i,
        angle,
        length: 51,
        width: 14.5
      });
    }
  }

  function spawnCelebrationHearts() {
    for (let i = 0; i < 18; i++) {
      floatingHearts.push({
        x: flowerCX + (Math.random() - 0.5) * 76,
        y: flowerCY - 12 + (Math.random() - 0.5) * 28,
        vx: (Math.random() - 0.5) * 0.9,
        vy: -(0.75 + Math.random() * 1.15),
        size: 11 + Math.random() * 8,
        alpha: 1,
        phase: Math.random() * Math.PI * 2,
        delay: i * 5
      });
    }
  }

  function resetFlower() {
    fallingPetals = [];
    floatingHearts = [];
    topPhrase = "";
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
        banner.innerHTML = `✨ Semua kelopak tercabut — <b>LOVES ME ♡</b>`;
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
    SFX.selectTick();

    topPhrase = pluckedCount % 2 === 1 ? "LOVES ME" : "LOVES ME NOT";

    fallingPetals.push({
      x: flowerCX + Math.cos(removed.angle) * (CENTER_RADIUS + 10),
      y: flowerCY + Math.sin(removed.angle) * (CENTER_RADIUS + 10),
      vx: Math.cos(removed.angle) * 1.35 + (Math.random() - 0.5) * 0.5,
      vy: Math.sin(removed.angle) * 0.9 - 0.65,
      rot: removed.angle + Math.PI / 2,
      vRot: (Math.random() - 0.5) * 0.06,
      driftPhase: Math.random() * Math.PI * 2,
      length: removed.length * 0.88,
      width: removed.width * 0.9,
      alpha: 1
    });

    pulseAnim = 1;

    if (petals.length === 0) {
      finishedAllPetals = true;
      SFX.winLevel();
      spawnCelebrationHearts();
      for (let k = 0; k < 12; k++) setTimeout(makeFloatingHeart, k * 55);
    }

    updateUI();
  }

  canvas.addEventListener("pointerdown", (e) => {
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * w;
    const cy = ((e.clientY - rect.top) / rect.height) * h;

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
  document.getElementById("goScrollBouquetRewardBtn").onclick = () => {
    renderScrollBouquetReward();
  };

  function drawSoftCloud(cx, cy, scale, theme) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    ctx.fillStyle = theme.cloudColor;
    ctx.beginPath();
    ctx.arc(-22, 4, 15, 0, Math.PI * 2);
    ctx.arc(-6, -4, 20, 0, Math.PI * 2);
    ctx.arc(14, -1, 16, 0, Math.PI * 2);
    ctx.arc(28, 5, 12, 0, Math.PI * 2);
    ctx.roundRect(-24, 2, 54, 16, 8);
    ctx.fill();

    ctx.fillStyle = theme.cloudShadow;
    ctx.beginPath();
    ctx.roundRect(-20, 11, 46, 7, 4);
    ctx.fill();

    ctx.restore();
  }

  function drawRealisticScenery(t, theme) {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.78);
    skyGrad.addColorStop(0, theme.skyTop);
    skyGrad.addColorStop(0.55, theme.skyMid);
    skyGrad.addColorStop(1, theme.skyBot);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    if (theme.starAlpha > 0.02) {
      stars.forEach(st => {
        const tw = 0.35 + 0.65 * Math.sin(t * 2.1 + st.phase);
        ctx.fillStyle = `rgba(255, 250, 224, ${(theme.starAlpha * tw).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    const orbX = w * 0.80;
    const orbY = h * 0.19;
    const orbR = theme.celestial === "moon" ? 17 : 19;

    const halo = ctx.createRadialGradient(orbX, orbY, orbR * 0.35, orbX, orbY, orbR * 2.7);
    halo.addColorStop(0, theme.orbGlow);
    halo.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(orbX, orbY, orbR * 2.7, 0, Math.PI * 2);
    ctx.fill();

    const orbGrad = ctx.createRadialGradient(orbX - 4, orbY - 4, 2, orbX, orbY, orbR);
    orbGrad.addColorStop(0, "#ffffff");
    orbGrad.addColorStop(0.55, theme.orbColor);
    orbGrad.addColorStop(1, theme.celestial === "moon" ? "#e5d799" : "#ff9b54");
    ctx.fillStyle = orbGrad;
    ctx.beginPath();
    ctx.arc(orbX, orbY, orbR, 0, Math.PI * 2);
    ctx.fill();

    clouds.filter(c => c.layer === 0).forEach(c => {
      const xPos = (((c.x + t * c.speed) % (w + 110)) + (w + 110)) % (w + 110) - 55;
      drawSoftCloud(xPos, c.y, c.scale, theme);
    });

    ctx.fillStyle = theme.mtnBack;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.72);
    ctx.bezierCurveTo(w * 0.14, h * 0.61, w * 0.24, h * 0.63, w * 0.38, h * 0.68);
    ctx.bezierCurveTo(w * 0.52, h * 0.60, w * 0.66, h * 0.62, w * 0.82, h * 0.69);
    ctx.bezierCurveTo(w * 0.91, h * 0.65, w * 0.96, h * 0.67, w, h * 0.69);
    ctx.lineTo(w, h * 0.8);
    ctx.lineTo(0, h * 0.8);
    ctx.closePath();
    ctx.fill();

    const mtnMidGrad = ctx.createLinearGradient(0, h * 0.64, 0, h * 0.78);
    mtnMidGrad.addColorStop(0, theme.mtnMid);
    mtnMidGrad.addColorStop(1, theme.skyBot);
    ctx.fillStyle = mtnMidGrad;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.74);
    ctx.bezierCurveTo(w * 0.18, h * 0.68, w * 0.34, h * 0.72, w * 0.54, h * 0.67);
    ctx.bezierCurveTo(w * 0.72, h * 0.64, w * 0.86, h * 0.71, w, h * 0.70);
    ctx.lineTo(w, h * 0.8);
    ctx.lineTo(0, h * 0.8);
    ctx.closePath();
    ctx.fill();

    clouds.filter(c => c.layer === 1).forEach(c => {
      const xPos = (((c.x + t * c.speed) % (w + 110)) + (w + 110)) % (w + 110) - 55;
      drawSoftCloud(xPos, c.y, c.scale, theme);
    });

    const grassGrad = ctx.createLinearGradient(0, h * 0.75, 0, h);
    grassGrad.addColorStop(0, theme.grassLight);
    grassGrad.addColorStop(1, theme.grassDark);
    ctx.fillStyle = grassGrad;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.765);
    ctx.quadraticCurveTo(w * 0.5, h * 0.745, w, h * 0.765);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = theme.grassLight;
    ctx.lineCap = "round";
    grassTufts.forEach(gt => {
      const sway = Math.sin(t * 1.45 + gt.phase) * 2.8;
      const baseY = h * 0.765 + Math.sin((gt.x / w) * Math.PI) * -3.5;
      const tipH = 8 * gt.hScale;

      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(gt.x, baseY + 2);
      ctx.quadraticCurveTo(gt.x + sway * 0.4, baseY - tipH * 0.5, gt.x + sway, baseY - tipH);
      ctx.stroke();

      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(gt.x + 4, baseY + 3);
      ctx.quadraticCurveTo(gt.x + 4 + sway * 0.3, baseY - tipH * 0.4, gt.x + 5 + sway * 0.85, baseY - tipH * 0.78);
      ctx.stroke();
    });
  }

  function drawSmoothStemAndLeaves(t) {
    const sway = Math.sin(t * 1.3) * 2.0;
    const topX = flowerCX + sway;
    const topY = flowerCY + 6;

    ctx.save();
    ctx.strokeStyle = "#2b634b";
    ctx.lineWidth = 5.2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(stemBaseX, stemBaseY);
    ctx.quadraticCurveTo(flowerCX - 5, (stemBaseY + topY) * 0.52, topX, topY);
    ctx.stroke();

    const leafY = stemBaseY - (stemBaseY - topY) * 0.44;
    ctx.save();
    ctx.translate(flowerCX - 2, leafY);
    ctx.rotate(-0.52 + Math.sin(t * 1.4) * 0.03);
    const leafGradL = ctx.createLinearGradient(0, 0, -48, 8);
    leafGradL.addColorStop(0, "#2f6e54");
    leafGradL.addColorStop(1, "#67b58f");
    ctx.fillStyle = leafGradL;
    ctx.strokeStyle = "#22523d";
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-23, -13, -48, 2);
    ctx.quadraticCurveTo(-23, 14, 0, 0);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(flowerCX + 2, leafY - 12);
    ctx.rotate(0.52 - Math.sin(t * 1.4 + 1) * 0.03);
    const leafGradR = ctx.createLinearGradient(0, 0, 48, -8);
    leafGradR.addColorStop(0, "#2f6e54");
    leafGradR.addColorStop(1, "#67b58f");
    ctx.fillStyle = leafGradR;
    ctx.strokeStyle = "#22523d";
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(23, -13, 48, -2);
    ctx.quadraticCurveTo(23, 14, 0, 0);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function drawDaisyPetal(cx, cy, angle, len, wid, scale = 1, alpha = 1) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    ctx.shadowColor = "rgba(22, 34, 54, 0.2)";
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;

    const startX = CENTER_RADIUS * 0.65;
    const endX = startX + len;

    const grad = ctx.createLinearGradient(startX, 0, endX, 0);
    grad.addColorStop(0, "#e6eef8");
    grad.addColorStop(0.28, "#ffffff");
    grad.addColorStop(1, "#f7faff");

    ctx.fillStyle = grad;
    ctx.strokeStyle = "#4b5568";
    ctx.lineWidth = 1.45;

    ctx.beginPath();
    ctx.moveTo(startX, -wid * 0.34);
    ctx.bezierCurveTo(
      startX + len * 0.28, -wid * 0.92,
      startX + len * 0.85, -wid * 0.88,
      endX, 0
    );
    ctx.bezierCurveTo(
      startX + len * 0.85, wid * 0.88,
      startX + len * 0.28, wid * 0.92,
      startX, wid * 0.34
    );
    ctx.closePath();
    ctx.fill();

    ctx.shadowColor = "transparent";
    ctx.stroke();

    ctx.strokeStyle = "rgba(95, 110, 138, 0.3)";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(startX + 3, 0);
    ctx.lineTo(startX + len * 0.78, 0);
    ctx.stroke();

    ctx.restore();
  }

  function drawDaisySeedCenter(cx, cy, r) {
    ctx.save();
    const grad = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, 1, cx, cy, r);
    grad.addColorStop(0, "#fff078");
    grad.addColorStop(0.65, "#f7c61e");
    grad.addColorStop(1, "#d9930b");

    ctx.fillStyle = grad;
    ctx.strokeStyle = "#594a1f";
    ctx.lineWidth = 1.45;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "rgba(120, 78, 8, 0.45)";
    const dots = [
      [0, 0], [0.42, 0], [-0.42, 0], [0, 0.42], [0, -0.42],
      [0.3, 0.3], [-0.3, 0.3], [0.3, -0.3], [-0.3, -0.3],
      [0.7, 0.18], [0.7, -0.18], [-0.7, 0.18], [-0.7, -0.18],
      [0.18, 0.7], [-0.18, 0.7], [0.18, -0.7], [-0.18, -0.7]
    ];
    dots.forEach(([dx, dy]) => {
      ctx.beginPath();
      ctx.arc(cx + dx * r, cy + dy * r, 1.0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function drawMiniHeart(cx, cy, size, alpha) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.fillStyle = "#ff6b8b";
    ctx.strokeStyle = "#b53755";
    ctx.lineWidth = 1.1;

    const s = size * 0.5;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.75);
    ctx.bezierCurveTo(-s * 1.3, -s * 0.15, -s * 0.75, -s * 1.15, 0, -s * 0.35);
    ctx.bezierCurveTo(s * 0.75, -s * 1.15, s * 1.3, -s * 0.15, 0, s * 0.75);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function render(now) {
    const t = now / 1000;
    const theme = getSkyThemeByMinutes(getCurrentMinutesOfDay());
    pulseAnim = Math.max(0, pulseAnim - 0.045);

    drawRealisticScenery(t, theme);
    drawSmoothStemAndLeaves(t);

    const flowerScale = 1 + Math.sin(pulseAnim * Math.PI) * 0.05;

    petals.forEach(p => {
      drawDaisyPetal(flowerCX, flowerCY, p.angle, p.length, p.width, flowerScale, 1);
    });

    for (let i = fallingPetals.length - 1; i >= 0; i--) {
      const fp = fallingPetals[i];
      fp.driftPhase += 0.055;
      fp.x += fp.vx + Math.sin(fp.driftPhase) * 0.45;
      fp.y += fp.vy;
      fp.vy = Math.min(1.45, fp.vy + 0.032);
      fp.rot += fp.vRot + Math.cos(fp.driftPhase) * 0.015;
      fp.alpha -= 0.0085;
      if (fp.alpha <= 0 || fp.y > h + 20) {
        fallingPetals.splice(i, 1);
        continue;
      }
      drawDaisyPetal(fp.x, fp.y, fp.rot, fp.length, fp.width, 0.9, fp.alpha);
    }

    drawDaisySeedCenter(flowerCX, flowerCY, CENTER_RADIUS * flowerScale);

    for (let i = floatingHearts.length - 1; i >= 0; i--) {
      const fh = floatingHearts[i];
      if (fh.delay > 0) {
        fh.delay--;
        continue;
      }
      fh.phase += 0.06;
      fh.x += fh.vx + Math.sin(fh.phase) * 0.45;
      fh.y += fh.vy;
      fh.alpha -= 0.011;
      if (fh.alpha <= 0) {
        floatingHearts.splice(i, 1);
        continue;
      }
      drawMiniHeart(fh.x, fh.y, fh.size, fh.alpha);
    }

    if (topPhrase) {
      ctx.save();
      ctx.font = "900 28px 'Fredoka', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const popScale = 1 + Math.sin(pulseAnim * Math.PI) * 0.08;
      ctx.translate(w / 2, 42);
      ctx.scale(popScale, popScale);

      ctx.lineJoin = "round";
      ctx.lineWidth = 5;
      ctx.strokeStyle = theme.textStroke;
      ctx.strokeText(topPhrase, 0, 0);

      ctx.fillStyle = theme.textColor;
      ctx.fillText(topPhrase, 0, 0);
      ctx.restore();
    }

    activeAnimationId = requestAnimationFrame(render);
  }

  createPetals();
  updateUI();
  activeAnimationId = requestAnimationFrame(render);
}

// ==========================================
// REWARD: BUKET BUNGA KARAKTER / SCROLL INTERAKTIF
// ==========================================
function renderScrollBouquetReward() {
  clearRunningTimers();

  featureContent.innerHTML = `
    <p class="eyebrow" style="display:table; margin: 0 auto 8px;">special scroll reward</p>
    <h1 class="feature-title">Scroll Bouquet For You 💐</h1>
    <p class="feature-subtitle">Geser / scroll ke bawah atau usap di dalam layar buat munculin buketnya!</p>
    <div class="garden-box">
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px; flex-wrap:wrap;">
        <span style="font-size:12.5px; font-weight:700; color:#233b27; background:#eef8ec; border:1.5px solid #3a6635; border-radius:999px; padding:4px 12px;">
          Terbuka: <span id="scrollPctLabel">0%</span>
        </span>
        <span id="scrollHintTag" style="font-size:12px; font-weight:700; color:#3a6635;">
          ↓ Geser / Scroll ke bawah
        </span>
      </div>

      <canvas id="scrollBouquetCanvas" style="width:100%; max-width:350px; aspect-ratio:350/450; border-radius:18px; border:2px solid #233b27; display:block; margin:0 auto; cursor:grab; touch-action:none; box-shadow:0 8px 22px rgba(20, 26, 62, 0.25);"></canvas>

      <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap; margin-top:12px;">
        <button type="button" class="small-button alt" id="backToDaisyBtn">← Kembali ke Daisy</button>
        <button type="button" class="small-button alt" id="resetScrollBouquetBtn">↻ Ulangi dari Awal</button>
        <button type="button" class="small-button" id="revealAllBouquetBtn">✨ Buka Semua</button>
      </div>
    </div>`;

  document.getElementById("backToDaisyBtn").onclick = () => renderLoveMeFlowerPage();
  startInteractiveScrollBouquet();
}

function startInteractiveScrollBouquet() {
  const canvas = document.getElementById("scrollBouquetCanvas");
  if (!canvas) return;
  const { ctx, w, h } = setupHiDPICanvas(canvas, 350, 450);

  const bouquetArt = [
    "..............YYYYYYYY..............",
    "...........YYYYPPPPPPYYYY...........",
    ".........YYPPPPPMMMMMMPPPPYY........",
    ".......YYPPPMMMMMMMMMMMMMPPPYY......",
    "......YPPPMMMMMMMMMMMMMMMMMPPPY.....",
    ".....YPPPMMMMMMYYYYYYMMMMMMPPPY.....",
    "....YPPPMMMMMYYYYYYYYYYMMMMMPPPY....",
    "...YPPPMMMMMYYYYPPPPYYYYMMMMMPPPY...",
    "...YPPPMMMMMYYYYPPPPYYYYMMMMMPPPY...",
    "....YPPPMMMMMYYYYYYYYYYMMMMMPPPY....",
    ".....YPPPMMMMMMMMMMMMMMMMMMPPPY.....",
    ".......YYPPPMMMMMMMMMMMMMPPPYY......",
    ".........WWWWWWWWWWWWWWWWWWWW.......",
    "..........WWWWWWWWWWWWWWWWWW........",
    "...........WWWWWWWWWWWWWWWW.........",
    "............WWWWWWWWWWWWWW..........",
    ".............WWWRRRRRRRRWW..........",
    ".............WWWRRRRRRRRWW..........",
    "..............WWWWWWWWWWWW..........",
    "...............WWWWWWWWWW...........",
    "................WWWWWWWW............",
    ".................WWWWWW.............",
    "..................WWWW.............."
  ];

  const colorMap = {
    Y: "#ffe047",
    P: "#c98bff",
    M: "#ff66c4",
    W: "#f5deb3",
    R: "#ff3b5c"
  };

  const charSet = ["+", "*", "#", "%", "@", "~", "=", "^"];

  let revealProgress = 0;
  let dragging = false;
  let lastPointerY = 0;
  let completedSoundPlayed = false;

  const pctLabel = document.getElementById("scrollPctLabel");
  const hintTag = document.getElementById("scrollHintTag");

  const stars = Array.from({ length: 55 }, (_, i) => ({
    x: ((i * 67) % (w - 16)) + 8,
    y: ((i * 53) % (h - 16)) + 8,
    r: i % 5 === 0 ? 1.8 : 1.1,
    phase: i * 0.7
  }));

  const hearts = Array.from({ length: 24 }, (_, i) => ({
    x: ((i * 43) % (w - 24)) + 12,
    y: ((i * 61) % (h - 24)) + 12,
    size: 7 + (i % 4) * 2.2,
    speed: 14 + (i % 5) * 4.5,
    phase: i * 0.9
  }));

  function setProgress(val) {
    revealProgress = Math.max(0, Math.min(1, val));
    if (pctLabel) pctLabel.textContent = `${Math.round(revealProgress * 100)}%`;
    if (revealProgress >= 0.99) {
      if (hintTag) hintTag.textContent = "💖 Buket terbuka penuh!";
      if (!completedSoundPlayed) {
        completedSoundPlayed = true;
        SFX.winLevel();
      }
    } else {
      if (hintTag) hintTag.textContent = "↓ Geser / Scroll ke bawah";
      if (revealProgress < 0.2) completedSoundPlayed = false;
    }
  }

  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    setProgress(revealProgress + e.deltaY * 0.0014);
  }, { passive: false });

  canvas.addEventListener("pointerdown", (e) => {
    dragging = true;
    lastPointerY = e.clientY;
    canvas.style.cursor = "grabbing";
  });

  const onPointerMove = (e) => {
    if (!dragging || !document.body.contains(canvas)) return;
    const dy = e.clientY - lastPointerY;
    lastPointerY = e.clientY;
    setProgress(revealProgress + Math.abs(dy) * 0.0045);
  };

  const onPointerUp = () => {
    dragging = false;
    if (document.body.contains(canvas)) canvas.style.cursor = "grab";
  };

  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);

  document.getElementById("resetScrollBouquetBtn").onclick = () => {
    completedSoundPlayed = false;
    setProgress(0);
  };

  document.getElementById("revealAllBouquetBtn").onclick = () => {
    setProgress(1);
    for (let k = 0; k < 10; k++) setTimeout(makeFloatingHeart, k * 60);
  };

  function drawTinyHeart(cx, cy, size, alpha) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = "#ff6b9d";
    const s = size * 0.5;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.75);
    ctx.bezierCurveTo(-s * 1.3, -s * 0.15, -s * 0.75, -s * 1.15, 0, -s * 0.35);
    ctx.bezierCurveTo(s * 0.75, -s * 1.15, s * 1.3, -s * 0.15, 0, s * 0.75);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function render(now) {
    const t = now / 1000;

    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, "#1c2563");
    bgGrad.addColorStop(0.55, "#2b2f7a");
    bgGrad.addColorStop(1, "#3b2c75");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    stars.forEach(st => {
      const tw = 0.3 + 0.7 * Math.sin(t * 2.2 + st.phase);
      ctx.fillStyle = `rgba(255, 248, 220, ${(0.35 + tw * 0.55).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    });

    hearts.forEach(ht => {
      const yPos = (((ht.y + t * ht.speed) % (h + 24)) + (h + 24)) % (h + 24) - 12;
      const xPos = ht.x + Math.sin(t * 1.4 + ht.phase) * 7;
      drawTinyHeart(xPos, yPos, ht.size, 0.78);
    });

    const totalRows = bouquetArt.length;
    const cols = bouquetArt[0].length;
    const cellW = 8.8;
    const cellH = 11.2;
    const startX = (w - cols * cellW) / 2;
    const startY = 58;

    const exactRowsShown = revealProgress * totalRows;
    const fullRows = Math.floor(exactRowsShown);
    const partialRowFrac = exactRowsShown - fullRows;

    ctx.font = "bold 10.5px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    for (let r = 0; r < totalRows; r++) {
      if (r > fullRows) break;
      const rowAlpha = r < fullRows ? 1 : Math.max(0.15, partialRowFrac);
      const rowStr = bouquetArt[r];

      for (let c = 0; c < cols; c++) {
        const chCode = rowStr[c];
        if (chCode === "." || !colorMap[chCode]) continue;

        const glyph = charSet[(r * 7 + c * 3 + Math.floor(t * 3)) % charSet.length];
        const px = startX + c * cellW + cellW / 2;
        const py = startY + r * cellH + cellH / 2;

        ctx.save();
        ctx.globalAlpha = rowAlpha;
        ctx.fillStyle = colorMap[chCode];
        ctx.fillText(glyph, px, py);
        ctx.restore();
      }
    }

    if (revealProgress < 0.98) {
      const bounceY = Math.sin(t * 4) * 3;
      ctx.save();
      ctx.font = "bold 13px monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(235, 240, 255, 0.88)";
      ctx.fillText("scroll ↓", w / 2, h - 26 + bounceY);
      ctx.restore();
    } else {
      ctx.save();
      ctx.font = "bold 13px 'Fredoka', sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffd6e7";
      ctx.fillText("For You, Sayang ♡", w / 2, h - 24);
      ctx.restore();
    }

    activeAnimationId = requestAnimationFrame(render);
  }

  setProgress(0);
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
        SFX.wordFound();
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
    .quest-top-bar {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      margin-bottom: 14px;
    }
    .quest-stepper {
      display: flex;
      gap: 6px;
      justify-content: center;
      flex-wrap: wrap;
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
    .sfx-toggle-btn {
      background: #eef8ec;
      border: 2px solid #3a6635;
      color: #233b27;
      border-radius: 999px;
      padding: 5px 11px;
      font-size: 11.5px;
      font-weight: 700;
      cursor: pointer;
    }
    .sfx-toggle-btn.muted {
      background: #f3f5f3;
      border-color: #9cb09e;
      color: #6b7d6d;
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
    <div class="quest-top-bar">
      <div class="quest-stepper" style="margin-bottom:0;">
        <button type="button" class="quest-step ${stage === 1 ? "active" : ""} ${unlockedStage >= 1 ? "unlocked" : ""}" id="step1">Lv.1 💘</button>
        <button type="button" class="quest-step ${stage === 2 ? "active" : ""} ${unlockedStage >= 2 ? "unlocked" : ""}" id="step2" ${unlockedStage < 2 ? "disabled" : ""}>Lv.2 🔤</button>
        <button type="button" class="quest-step ${stage === 3 ? "active" : ""} ${unlockedStage >= 3 ? "unlocked" : ""}" id="step3" ${unlockedStage < 3 ? "disabled" : ""}>Lv.3 🕹️</button>
        <button type="button" class="quest-step ${stage === 4 ? "active" : ""} ${unlockedStage >= 4 ? "unlocked" : ""}" id="step4" ${unlockedStage < 4 ? "disabled" : ""}>🏆 Award</button>
      </div>
      <button type="button" class="sfx-toggle-btn ${sfxEnabled ? "" : "muted"}" id="sfxToggleBtn">
        ${sfxEnabled ? "🔊 SFX ON" : "🔇 SFX OFF"}
      </button>
    </div>
    <div id="gameContainer"></div>
  `;

  document.getElementById("sfxToggleBtn").onclick = () => {
    sfxEnabled = !sfxEnabled;
    if (sfxEnabled) SFX.selectTick();
    renderGameHub(stage);
  };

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
// LEVEL 1: SPACE SHOOTER — TEMBAK HATINYA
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

  function fireBullet() {
    if (gameOver) return;
    bullets.push({ x: playerX, y: canvas.height - 42 });
    SFX.shoot();
  }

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
    fireBullet();
  });

  function finishLevel1(won) {
    gameOver = true;
    clearRunningTimers();
    overlayEl.classList.remove("hidden");

    if (won) {
      unlockedStage = Math.max(unlockedStage, 2);
      SFX.winLevel();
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
      SFX.loseLevel();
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
    if (shootTimer % 18 === 0) {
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
        SFX.hitHeart();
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
// LEVEL 2: WORD SEARCH — SERET KATA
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
    SFX.selectTick();
    updateSelectingVisuals();
  });

  const onPointerMove = (e) => {
    if (!selecting || !startCell || !document.body.contains(gridEl)) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const cell = el ? el.closest(".ws-cell") : null;
    if (!cell) return;
    const prevLen = currentSelection.length;
    currentSelection = computeLineSelection(startCell.r, startCell.c, Number(cell.dataset.r), Number(cell.dataset.c));
    if (currentSelection.length !== prevLen) SFX.selectTick();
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
        SFX.winLevel();
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerUp);
        document.getElementById("wsWinBox").innerHTML = `
          <p style="font-weight:700; color:#3a6635; margin-bottom:8px;">Semua kata ketemu! Kamu hebat banget 💚</p>
          <button type="button" class="small-button" id="goLv3Btn">Lanjut Level 3 (Final Stage) →</button>
        `;
        document.getElementById("goLv3Btn").onclick = () => renderGameHub(3);
      } else {
        SFX.wordFound();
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
// LEVEL 3: RETRO MAZE — 13x13 LABIRIN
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
    SFX.hint();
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
      SFX.bumpWall();
      return;
    }

    player = { r: nr, c: nc };
    steps++;
    hintCells.clear();

    const foundH = hearts.find(h => !h.taken && h.r === nr && h.c === nc);
    if (foundH) {
      foundH.taken = true;
      SFX.collectHeart();
    } else {
      SFX.step();
    }

    renderMaze();

    const collected = hearts.filter(h => h.taken).length;
    if (nr === goal.r && nc === goal.c) {
      if (collected < hearts.length) {
        SFX.bumpWall();
        document.getElementById("mazeWinBox").innerHTML = `
          <p style="font-size:13px; font-weight:700; color:#5d7860;">Ambil semua ${hearts.length} 💚 dulu sebelum masuk rumah ya! (Tekan A buat lihat arah)</p>
        `;
      } else {
        won = true;
        unlockedStage = 4;
        SFX.victoryFanfare();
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
  document.getElementById("btnB").onclick = () => {
    SFX.selectTick();
    initLevel3Maze();
  };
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
    SFX.victoryFanfare();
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
