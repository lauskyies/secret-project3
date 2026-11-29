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
const girlfriendName = "Naly";
const myName = "Ael";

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

// ==========================================
// 3. EDIT 5 TOP LAGU DI SINI (NO. 1 PALING TOP & PALING GEDE)
// ==========================================
const topSongs = [
  {
    rank: 1,
    isTopOne: true,
    title: "[Judul Lagu Paling Top #1]",
    artist: "[Nama Penyanyi]",
    cover: "song-cover-1.jpg",
    audio: "our-song-1.mp3",
    note: "lagu ini bener-bener ngingetin aku sama pacarku"
  },
  {
    rank: 2,
    isTopOne: false,
    title: "[Judul Lagu #2]",
    artist: "[Nama Penyanyi]",
    cover: "song-cover-2.jpg",
    audio: "our-song-2.mp3",
    note: "Bikin keingat senyum kamu pas lagi santai."
  },
  {
    rank: 3,
    isTopOne: false,
    title: "[Judul Lagu #3]",
    artist: "[Nama Penyanyi]",
    cover: "song-cover-3.jpg",
    audio: "our-song-3.mp3",
    note: "Sering aku puter pas lagi kangen berat."
  },
  {
    rank: 4,
    isTopOne: false,
    title: "[Judul Lagu #4]",
    artist: "[Nama Penyanyi]",
    cover: "song-cover-4.jpg",
    audio: "our-song-4.mp3",
    note: "Vibe-nya hangat banget, persis kayak kamu."
  },
  {
    rank: 5,
    isTopOne: false,
    title: "[Judul Lagu #5]",
    artist: "[Nama Penyanyi]",
    cover: "song-cover-5.jpg",
    audio: "our-song-5.mp3",
    note: "Lagu penutup yang selalu bikin hati adem."
  }
];

let reasonIndex = 0;
let lovedReasons = new Set();
let unlockedStage = 1;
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
    selectTick() {
      playTone({ freqStart: 460, freqEnd: 520, duration: 0.035, type: "sine", volume: 0.045 });
    },
    wordFound() {
      playTone({ freqStart: 659.25, freqEnd: 783.99, duration: 0.09, type: "sine", volume: 0.09, delay: 0 });
      playTone({ freqStart: 987.77, freqEnd: 1318.51, duration: 0.15, type: "triangle", volume: 0.09, delay: 0.08 });
    },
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

// ==========================================
// EMOJI SPRINKLE BURST
// ==========================================
function spawnEmojiSprinkle(count = 28) {
  const emojis = ["✨", "💖", "💚", "🌸", "🎉", "⭐", "🤍"];
  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    el.style.position = "fixed";
    el.style.left = (10 + Math.random() * 80) + "vw";
    el.style.top = (15 + Math.random() * 55) + "vh";
    el.style.fontSize = (18 + Math.random() * 16) + "px";
    el.style.pointerEvents = "none";
    el.style.zIndex = "9999";
    el.style.userSelect = "none";
    el.style.transition = "transform 1.15s cubic-bezier(0.22, 1, 0.36, 1), opacity 1.15s ease-out";
    el.style.transform = "translate(0px, 0px) scale(0.5) rotate(0deg)";
    el.style.opacity = "1";

    document.body.appendChild(el);

    const dx = (Math.random() - 0.5) * 140;
    const dy = -55 - Math.random() * 110;
    const rot = (Math.random() - 0.5) * 140;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.style.transform = `translate(${dx}px, ${dy}px) scale(1.15) rotate(${rot}deg)`;
        el.style.opacity = "0";
      });
    });

    setTimeout(() => el.remove(), 1250);
  }
}

function openFeature(feature) {
  showScreen("feature");

  setTimeout(() => {
    if (!featureContent) return;
    featureContent.classList.remove("fade-panel");
    void featureContent.offsetWidth;
    featureContent.classList.add("fade-panel");

    if (feature === "letter") {
      renderScrollLoveLetter();
    } else if (feature === "flowers") {
      renderLoveMeFlowerPage();
    } else if (feature === "reasons") {
      reasonIndex = 0;
      renderReason(false);
    } else if (feature === "music") {
      renderTop5Songs();
    } else if (feature === "game") {
      renderGameHub(unlockedStage > 3 ? 4 : unlockedStage);
    }
  }, 260);
}

// ==========================================
// 1. LOVE LETTER (DIGULUNG + PITA MERAH -> UNROLL)
// ==========================================
function renderScrollLoveLetter() {
  featureContent.innerHTML = `
    <h1 class="feature-title">A letter for you 💌</h1>
    <p class="feature-subtitle">Tap pita merahnya buat ngebuka gulungan suratnya, sayang.</p>
    <style>
      .scroll-stage {
        max-width: 440px;
        margin: 14px auto 0;
        position: relative;
      }
      .rolled-banner {
        position: relative;
        background: linear-gradient(180deg, #fffdf6 0%, #f4ebd2 55%, #e3d3ad 100%);
        border: 2px solid #8c6d3f;
        border-radius: 999px;
        padding: 16px 24px;
        box-shadow: 0 8px 20px rgba(35, 59, 39, 0.14);
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        user-select: none;
        transition: transform 0.25s ease, opacity 0.35s ease;
      }
      .rolled-banner:hover {
        transform: scale(1.02);
      }
      .rolled-banner.unrolled {
        opacity: 0;
        transform: translateY(-10px) scaleY(0.4);
        pointer-events: none;
        height: 0;
        padding: 0;
        margin: 0;
        overflow: hidden;
        border: none;
      }
      .ribbon-wrap {
        position: relative;
        z-index: 2;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        background: linear-gradient(135deg, #e03a4d 0%, #b81d30 100%);
        color: #ffffff;
        font-weight: 700;
        font-size: 13px;
        padding: 7px 16px;
        border-radius: 999px;
        border: 2px solid #7d111e;
        box-shadow: 0 4px 10px rgba(184, 29, 48, 0.32);
      }
      .ribbon-wrap::before,
      .ribbon-wrap::after {
        content: "";
        position: absolute;
        top: 50%;
        width: 46px;
        height: 10px;
        background: linear-gradient(180deg, #ef475a 0%, #b81d30 100%);
        border-top: 1.5px solid #7d111e;
        border-bottom: 1.5px solid #7d111e;
        transform: translateY(-50%);
        z-index: -1;
      }
      .ribbon-wrap::before { right: 94%; }
      .ribbon-wrap::after  { left: 94%; }

      .unroll-paper {
        max-height: 0;
        opacity: 0;
        overflow: hidden;
        transform: translateY(-16px) scaleY(0.88);
        transform-origin: top center;
        transition: max-height 0.75s cubic-bezier(0.22, 1, 0.36, 1),
                    opacity 0.55s ease 0.15s,
                    transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .unroll-paper.open {
        max-height: 1200px;
        opacity: 1;
        transform: translateY(0) scaleY(1);
      }
      .scroll-roller-top,
      .scroll-roller-bottom {
        height: 14px;
        background: linear-gradient(180deg, #fffdf7 0%, #ebd9b3 60%, #cbb382 100%);
        border: 1.5px solid #967849;
        border-radius: 999px;
        margin: 0 6px;
        box-shadow: 0 3px 8px rgba(35, 59, 39, 0.12);
      }
    </style>

    <div class="scroll-stage">
      <div class="rolled-banner" id="rolledLetterTrigger" role="button" tabindex="0">
        <span class="ribbon-wrap">🎀 Tap Pita Buat Buka Surat</span>
      </div>

      <div class="unroll-paper" id="unrolledLetterBox">
        <div class="scroll-roller-top"></div>
        <div class="letter-paper" style="margin-top:4px; margin-bottom:4px;">${escapeHTML(letter)}</div>
        <div class="scroll-roller-bottom"></div>
        <div style="text-align:center; margin-top:12px;">
          <button type="button" class="small-button alt" id="rollAgainBtn">🎀 Gulung &amp; Ikat Lagi</button>
        </div>
      </div>
    </div>
  `;

  const trigger = document.getElementById("rolledLetterTrigger");
  const paper = document.getElementById("unrolledLetterBox");
  const rollAgainBtn = document.getElementById("rollAgainBtn");

  function openScroll() {
    SFX.wordFound();
    trigger.classList.add("unrolled");
    paper.classList.add("open");
    spawnEmojiSprinkle(14);
  }

  trigger.addEventListener("click", openScroll);
  rollAgainBtn.addEventListener("click", () => {
    SFX.selectTick();
    paper.classList.remove("open");
    setTimeout(() => {
      trigger.classList.remove("unrolled");
    }, 280);
  });
}

// ==========================================
// 2. TOP 5 LAGU (#1 PALING GEDE + CATATAN SPESIAL)
// ==========================================
function renderTop5Songs() {
  const cardsHTML = topSongs.map(song => {
    const fallbackSvg = `data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22120%22 height=%22120%22><rect width=%22120%22 height=%22120%22 fill=%22%23cbe3c5%22/><text x=%2250%25%22 y=%2258%25%22 font-size=%2242%22 text-anchor=%22middle%22>${song.isTopOne ? "💚" : "🎵"}</text></svg>`;

    if (song.isTopOne) {
      return `
        <div class="music-box" style="padding:22px 18px; border:2.5px solid #3a6635; background:linear-gradient(160deg, #f5fbf3 0%, #e4f4e0 100%); margin-bottom:14px;">
          <div style="display:inline-block; background:#3a6635; color:#ffffff; font-size:11px; font-weight:700; padding:4px 12px; border-radius:999px; margin-bottom:10px; letter-spacing:0.06em;">
            ★ TOP #1 FAVORITE
          </div>
          <div class="vinyl-disc" id="vinylDisc-${song.rank}" style="width:136px; height:136px; margin:0 auto 12px;">
            <img class="album-art" src="${escapeHTML(song.cover)}" alt="${escapeHTML(song.title)}" onerror="this.src='${fallbackSvg}'">
          </div>
          <h2 style="font-size:21px; color:#233b27;">${escapeHTML(song.title)}</h2>
          <p style="color:#5d7860; font-size:13.5px; margin-top:3px;">${escapeHTML(song.artist)}</p>
          <p style="margin-top:8px; font-size:13px; font-weight:700; color:#2d5229; background:#ffffff; border:1.5px solid #9cc795; border-radius:12px; padding:8px 12px; display:inline-block;">
            “${escapeHTML(song.note)}”
          </p>
          <audio id="songPlayer-${song.rank}" controls preload="metadata" style="margin-top:12px; width:100%;">
            <source src="${escapeHTML(song.audio)}" type="audio/mpeg">
            Browser kamu tidak mendukung pemutar audio.
          </audio>
        </div>
      `;
    }

    return `
      <div style="display:flex; gap:12px; align-items:center; background:#ffffff; border:1.5px solid #b6d6b0; border-radius:16px; padding:11px 13px; margin-bottom:10px; text-align:left;">
        <div style="font-weight:700; font-size:13px; color:#3a6635; background:#eef8ec; border:1.5px solid #9cc795; width:30px; height:30px; border-radius:50%; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
          #${song.rank}
        </div>
        <img src="${escapeHTML(song.cover)}" alt="${escapeHTML(song.title)}" onerror="this.src='${fallbackSvg}'"
             style="width:52px; height:52px; border-radius:12px; object-fit:cover; border:1.5px solid #9cc795; flex-shrink:0;">
        <div style="flex:1; min-width:0;">
          <div style="font-weight:700; font-size:14.5px; color:#233b27;">${escapeHTML(song.title)}</div>
          <div style="font-size:12px; color:#5d7860;">${escapeHTML(song.artist)}</div>
          <div style="font-size:11.5px; color:#3a6635; margin-top:2px;">${escapeHTML(song.note)}</div>
          <audio id="songPlayer-${song.rank}" controls preload="metadata" style="margin-top:7px; width:100%; height:32px;">
            <source src="${escapeHTML(song.audio)}" type="audio/mpeg">
          </audio>
        </div>
      </div>
    `;
  }).join("");

  featureContent.innerHTML = `
    <h1 class="feature-title">Top 5 songs for you 🎧</h1>
    <p class="feature-subtitle">Lima lagu pilihan khusus buat kamu — yang paling atas paling spesial.</p>
    <div style="max-width:440px; margin:0 auto;">
      ${cardsHTML}
    </div>
  `;

  topSongs.forEach(song => {
    const player = document.getElementById(`songPlayer-${song.rank}`);
    const disc = document.getElementById(`vinylDisc-${song.rank}`);
    if (!player) return;

    player.addEventListener("play", () => {
      topSongs.forEach(other => {
        if (other.rank !== song.rank) {
          const otherPlayer = document.getElementById(`songPlayer-${other.rank}`);
          const otherDisc = document.getElementById(`vinylDisc-${other.rank}`);
          if (otherPlayer && !otherPlayer.paused) otherPlayer.pause();
          if (otherDisc) otherDisc.classList.remove("spinning");
        }
      });
      if (disc) disc.classList.add("spinning");
    });

    player.addEventListener("pause", () => {
      if (disc) disc.classList.remove("spinning");
    });
    player.addEventListener("ended", () => {
      if (disc) disc.classList.remove("spinning");
    });
  });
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
// 3. HALAMAN BUNGA "a little garden for you"
// ==========================================
function renderLoveMeFlowerPage() {
  featureContent.innerHTML = `
    <p class="eyebrow" style="display:table; margin: 0 auto 8px;">a little garden for you</p>
    <h1 class="feature-title">Every Petal Says I Love You 🌼</h1>
    <p class="feature-subtitle">minta tolong ditap tap ya sayang kelopaknya</p>
    <div class="garden-box">
      <div style="margin-bottom:8px;">
        <span id="petalStatusBanner" style="font-weight:700; font-size:13.5px; color:#233b27; background:#eef8ec; border:2px solid #3a6635; border-radius:999px; padding:5px 14px; display:inline-block;">
          Tap kelopak bunganya! (Sisa: <span id="petalLeftCount">9</span>)
        </span>
      </div>

      <canvas id="lilyCanvas" style="width:100%; max-width:350px; aspect-ratio:350/440; border-radius:18px; border:2px solid #233b27; display:block; margin:0 auto; cursor:pointer; touch-action:manipulation; box-shadow:0 8px 22px rgba(35,59,39,0.16);"></canvas>

      <div id="finalLoveNotif" class="hidden" style="margin-top:12px; background:linear-gradient(135deg, #eef8ec 0%, #d9efd4 100%); border:2px solid #3a6635; border-radius:16px; padding:14px; text-align:center;">
        <p style="font-weight:800; font-size:16px; color:#233b27; margin-bottom:10px; letter-spacing:0.02em;">
          I LOVEEEE YOU MOREEE, SAYANGGGG
        </p>
        <button type="button" class="small-button alt" id="replayLilyBtn">↻ Bunga Baru</button>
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
    const notif = document.getElementById("finalLoveNotif");
    const actionRow = document.getElementById("flowerActionRow");

    if (banner) {
      if (petals.length > 0) {
        banner.innerHTML = `Tap kelopak bunganya! (Sisa: <span id="petalLeftCount">${petals.length}</span>)`;
      } else {
        banner.innerHTML = `✨ Semua kelopak tercabut — <b>LOVES ME ♡</b>`;
      }
    }

    if (notif && actionRow) {
      if (finishedAllPetals) {
        notif.classList.remove("hidden");
        actionRow.classList.add("hidden");
      } else {
        notif.classList.add("hidden");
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
      spawnEmojiSprinkle(20);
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
// 4. 100 REASONS + DAFTAR YANG DI-SAVE
// ==========================================
function renderSavedReasonsListHTML() {
  const savedArr = Array.from(lovedReasons).sort((a, b) => a - b);
  if (savedArr.length === 0) {
    return `
      <p style="font-size:12.5px; color:#5d7860; font-style:italic;">
        Belum ada yang di-save nih—pencet tombol <b>♡ Save</b> kalau ada alasan yang bikin kamu senyum!
      </p>
    `;
  }

  return `
    <ul style="list-style:none; padding:0; margin:6px 0 0; display:flex; flex-direction:column; gap:7px; text-align:left;">
      ${savedArr.map(idx => `
        <li style="background:#f5fbf3; border:1.5px solid #b6d6b0; border-radius:12px; padding:9px 12px; font-size:13px; color:#233b27;">
          <span style="font-weight:700; color:#3a6635;">#${idx + 1}</span> — “${escapeHTML(reasons[idx])}”
        </li>
      `).join("")}
    </ul>
  `;
}

function renderReason(animate = true) {
  const total = reasons.length;
  const pct = Math.round(((reasonIndex + 1) / total) * 100);
  const isLoved = lovedReasons.has(reasonIndex);

  const buildHTML = () => {
    featureContent.innerHTML = `
      <h1 class="feature-title">100 reasons why I love you ♡</h1>
      <p class="feature-subtitle">even 100 reasons why i love you could never measure or put into words just how deeply i love you</p>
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
      </div>
      <div id="savedReasonsPanel" style="margin-top:16px; background:#ffffff; border:2px solid #9cc795; border-radius:16px; padding:14px;">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
          <span style="font-weight:700; font-size:13.5px; color:#233b27;">
            💚 Yang pacarku save (${lovedReasons.size})
          </span>
        </div>
        <div id="savedReasonsItems">${renderSavedReasonsListHTML()}</div>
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
  const existing = document.getElementById("loveQuestStyles");
  if (existing) existing.remove();

  const style = document.createElement("style");
  style.id = "loveQuestStyles";
  style.textContent = `
    .quest-top-bar {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      margin-bottom: 10px;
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
      background: rgba(35, 59, 39, 0.86);
      backdrop-filter: blur(3px);
      border-radius: 16px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 18px;
      color: #ffffff;
      text-align: center;
      z-index: 5;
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
      position: relative;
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

    .cert-outer {
      background: #fbf8eb;
      border: 3px solid #2d5229;
      border-radius: 14px;
      padding: 8px;
      box-shadow: 0 8px 22px rgba(35, 59, 39, 0.14);
    }
    .cert-frame {
      border: 2px solid #496e46;
      outline: 3px solid #d5e6d1;
      outline-offset: 2px;
      border-radius: 10px;
      padding: 18px 14px 16px;
      background: linear-gradient(180deg, #fffdf6 0%, #f7f9ef 100%);
      text-align: center;
      position: relative;
    }
    .cert-kicker {
      font-size: 9.5px;
      font-weight: 700;
      letter-spacing: 0.12em;
      color: #3f5e3c;
      text-transform: uppercase;
      margin-bottom: 4px;
    }
    .cert-main-title {
      font-family: 'Playfair Display', serif;
      font-size: clamp(16px, 4.4vw, 21px);
      font-weight: 700;
      color: #1c2e1d;
      letter-spacing: 0.03em;
      line-height: 1.2;
    }
    .cert-flourish {
      color: #4f794b;
      font-size: 13px;
      letter-spacing: 0.18em;
      margin: 6px 0 10px;
    }
    .cert-presented {
      font-size: 11.5px;
      font-style: italic;
      color: #486346;
      margin-bottom: 4px;
    }
    .cert-name-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      margin: 2px auto 8px;
    }
    .cert-hearts {
      color: #e6485c;
      font-size: 15px;
      letter-spacing: -2px;
      user-select: none;
    }
    .cert-recipient-name {
      font-family: 'Playfair Display', serif;
      font-style: italic;
      font-size: clamp(24px, 6.5vw, 32px);
      font-weight: 700;
      color: #1d331f;
      border-bottom: 1.5px solid #3f5e3c;
      padding: 0 18px 2px;
      line-height: 1.25;
    }
    .cert-subcopy {
      font-size: 12px;
      font-style: italic;
      line-height: 1.5;
      color: #3f593d;
      max-width: 310px;
      margin: 0 auto 14px;
    }
    .cert-footer-row {
      display: flex;
      justify-content: space-around;
      align-items: flex-end;
      gap: 12px;
      margin-top: 8px;
      padding-top: 4px;
    }
    .cert-stamp-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      min-width: 105px;
    }
    .cert-stamp {
      border: 2.5px solid #c93b4b;
      color: #c93b4b;
      border-radius: 999px;
      padding: 4px 12px;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.14em;
      transform: rotate(-8deg);
      background: rgba(201, 59, 75, 0.05);
      margin-bottom: 4px;
    }
    .cert-sig-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      min-width: 118px;
    }
    .cert-sig-line {
      width: 112px;
      border-top: 1.5px solid #2d5229;
      margin-top: -2px;
      padding-top: 3px;
      font-size: 9.5px;
      font-weight: 700;
      letter-spacing: 0.14em;
      color: #2d5229;
    }
  `;
  document.head.appendChild(style);
}

function renderGameHub(stage) {
  clearRunningTimers();
  injectQuestStyles();

  featureContent.innerHTML = `
    <p class="eyebrow" style="display:table; margin: 0 auto 8px;">3 STAGE LOVE CHALLENGE</p>
    <h1 class="feature-title">Mini Games 🎮</h1>
    <p class="feature-subtitle">Seleseiin 3 game di bawah ini, sayang!</p>
    <div class="quest-top-bar">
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

  if (stage === 1) initLevel1Shooter();
  else if (stage === 2) initLevel2WordSearch();
  else if (stage === 3) initLevel3Maze();
  else renderFinalAward();
}

// ------------------------------------------
// LEVEL 1: LOVES SHOOTER
// ------------------------------------------
function initLevel1Shooter() {
  const TARGET_SCORE = 30;
  const container = document.getElementById("gameContainer");
  container.innerHTML = `
    <div class="game-area">
      <p style="font-weight:700; font-size:15px;">LOVES SHOOTER</p>
      <p style="font-size:12.5px; color:#5d7860;">geser panahnya sampe kumpulin <b>${TARGET_SCORE} hati</b> sebelum waktunya habis, sayang!</p>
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
// LEVEL 2: LOVE WORDS FOUND — SERET KATA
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
      <div style="display:flex; justify-content:flex-start; align-items:center; margin-bottom:8px;">
        <span style="font-weight:700; font-size:14px;">🔍 Love Words Found: <span id="wsCount">0</span> / ${targetWords.length}</span>
      </div>
      <div class="ws-letter-box">
        ${currentSet.paragraphHTML}
        <div style="margin-top:8px; font-size:11.5px; color:#5d7860; text-align:center;">
          seret/usap huruf kotak di bawah ini secara mendatar atau menurun buat nemuin keywordnya, sayang!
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
// LEVEL 3: AEL ALWAYS FINDS HER WAY BACK TO NALY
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
      <p style="font-weight:700; font-size:15px;">Ael always finds her way back to Naly</p>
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
          <div style="position:relative;">
            <div class="maze-grid" id="mazeGrid"></div>
            <div id="mazeCompleteOverlay" class="shooter-overlay hidden" style="border-radius:0 0 8px 8px;">
              <h3>You’re my home, sayang.</h3>
              <button type="button" class="small-button" id="thisIsRewardBtn">this is reward for you</button>
            </div>
          </div>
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
      <div id="mazeWinBox" style="margin-top:10px;"></div>
    </div>
  `;

  const mazeEl = document.getElementById("mazeGrid");
  const completeOverlay = document.getElementById("mazeCompleteOverlay");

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
        completeOverlay.classList.remove("hidden");
        document.getElementById("thisIsRewardBtn").onclick = () => renderGameHub(4);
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
// FINAL REWARD: BEST GIRLFRIEND CERTIFICATE
// ------------------------------------------
function renderFinalAward() {
  const container = document.getElementById("gameContainer");

  container.innerHTML = `
    <div class="cert-outer">
      <div class="cert-frame">
        <p class="cert-kicker">OFFICIAL RECOGNITION THAT YOU ARE THE:</p>
        <h2 class="cert-main-title">BEST GIRLFRIEND IN THE WORLD</h2>
        <div class="cert-flourish">✦ ─── ❀ ─── ✦</div>

        <p class="cert-presented">This Certificate Is Proudly Presented To:</p>
        <div class="cert-name-row">
          <span class="cert-hearts">♥♥</span>
          <span class="cert-recipient-name">${escapeHTML(girlfriendName)}</span>
          <span class="cert-hearts">♥♥</span>
        </div>

        <p class="cert-subcopy">
          You have been selected for this certificate to acknowledge how much you are loved &amp; appreciated.
        </p>

        <div class="cert-footer-row">
          <div class="cert-stamp-box">
            <div class="cert-stamp">APPROVED</div>
          </div>

          <div class="cert-sig-box">
            <svg width="112" height="38" viewBox="0 0 112 38" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Paraf Ael">
              <path d="M18 30C22 15 27 6 30 6C32 6 31 21 31 29M22 20C27 19 33 18 38 17" stroke="#1d331f" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M44 22C49 22 53 18 52 15C51 12 45 14 44 20C43 26 48 29 55 27" stroke="#1d331f" stroke-width="1.9" stroke-linecap="round"/>
              <path d="M62 7C60 15 58 24 60 28C62 31 68 25 88 23" stroke="#1d331f" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <div class="cert-sig-line">SIGNATURE</div>
          </div>
        </div>

        <button type="button" class="small-button" id="celebrateAwardBtn" style="margin-top:16px;">Rayakan kemenangan</button>
      </div>
    </div>
  `;

  document.getElementById("celebrateAwardBtn").onclick = () => {
    SFX.victoryFanfare();
    spawnEmojiSprinkle(30);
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
