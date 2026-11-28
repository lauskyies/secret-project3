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
        <p class="feature-subtitle">Tap anywhere on the garden to make the lilies bloom & sparkle!</p>
        <div class="garden-box">
          <canvas id="lilyCanvas" width="440" height="310"></canvas>
          <p style="font-weight:700; color:#3a6635; margin-top:10px; font-size:13.5px;">
            Bunga lili ini akan terus mekar buat kamu 🌿♡
          </p>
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
// ANIMASI BUNGA LILI BERGOYANG & MEKAR
// ==========================================
function startLilyGarden() {
  const canvas = document.getElementById("lilyCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let bloomBoost = 0;
  const sparkles = [];
  const lilies = [
    { x: 125, baseY: 295, stemH: 135, scale: 0.85, phase: 0.3, tint: "#fff7fb" },
    { x: 220, baseY: 300, stemH: 175, scale: 1.08, phase: 1.2, tint: "#ffffff" },
    { x: 315, baseY: 295, stemH: 140, scale: 0.88, phase: 2.1, tint: "#fff4f8" }
  ];

  canvas.addEventListener("pointerdown", (e) => {
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const cy = ((e.clientY - rect.top) / rect.height) * canvas.height;
    bloomBoost = 1;
    for (let i = 0; i < 14; i++) {
      sparkles.push({
        x: cx,
        y: cy,
        vx: (Math.random() - 0.5) * 3.2,
        vy: -Math.random() * 2.8 - 0.6,
        life: 1,
        char: Math.random() > 0.5 ? "✦" : "♡"
      });
    }
  });

  function drawLilyFlower(x, y, scale, openFactor, tint) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale * openFactor, scale * openFactor);

    // 6 kelopak bunga lili yang elegan
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-16, -18, -14, -48, 0, -58);
      ctx.bezierCurveTo(14, -48, 16, -18, 0, 0);
      ctx.fillStyle = i % 2 === 0 ? tint : "#f3faef";
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = "#4a8243";
      ctx.stroke();

      // Garis halus di tengah kelopak
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.lineTo(0, -40);
      ctx.strokeStyle = "rgba(134, 179, 126, 0.55)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }

    // Putik & benang sari khas bunga lili
    for (let s = -2; s <= 2; s++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(s * 6, -14, s * 9, -22);
      ctx.strokeStyle = "#62a359";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(s * 9, -23, 3.2, 1.8, 0.3, 0, Math.PI * 2);
      ctx.fillStyle = "#e6a15c";
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#a3d49b";
    ctx.fill();
    ctx.restore();
  }

  let t = 0;
  function animate() {
    t += 0.03;
    bloomBoost = Math.max(0, bloomBoost - 0.015);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Rumput lembut di bawah
    ctx.fillStyle = "#bfe0b8";
    ctx.beginPath();
    ctx.ellipse(220, 308, 210, 26, 0, 0, Math.PI * 2);
    ctx.fill();

    lilies.forEach((lily) => {
      const swayX = Math.sin(t + lily.phase) * 12;
      const topX = lily.x + swayX;
      const topY = lily.baseY - lily.stemH;

      // Batang melengkung
      ctx.beginPath();
      ctx.moveTo(lily.x, lily.baseY);
      ctx.quadraticCurveTo(lily.x + swayX * 0.4, lily.baseY - lily.stemH * 0.5, topX, topY);
      ctx.strokeStyle = "#3a6635";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.stroke();

      // Daun lili panjang di kiri & kanan batang
      [-1, 1].forEach((dir, idx) => {
        const leafY = lily.baseY - lily.stemH * (0.35 + idx * 0.16);
        const leafX = lily.x + swayX * (0.35 + idx * 0.16);
        ctx.save();
        ctx.translate(leafX, leafY);
        ctx.rotate(dir * (0.55 + Math.sin(t + lily.phase) * 0.06));
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(dir * 26, -18, dir * 52, -4);
        ctx.quadraticCurveTo(dir * 26, 8, 0, 0);
        ctx.fillStyle = "#5da656";
        ctx.fill();
        ctx.strokeStyle = "#3a6635";
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      });

      const openFactor = 0.94 + Math.sin(t * 1.4 + lily.phase) * 0.05 + bloomBoost * 0.14;
      drawLilyFlower(topX, topY, lily.scale, openFactor, lily.tint);
    });

    // Sparkles saat di-tap
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const sp = sparkles[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.life -= 0.022;
      if (sp.life <= 0) {
        sparkles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = sp.life;
      ctx.fillStyle = "#4a8243";
      ctx.font = "16px Fredoka, sans-serif";
      ctx.fillText(sp.char, sp.x, sp.y);
      ctx.globalAlpha = 1;
    }

    activeAnimationId = requestAnimationFrame(animate);
  }
  animate();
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
    "I love you! 💚",
    "You're so cute!",
    "My favorite person ♡",
    "Happy monthsary!",
    "So lucky to have you",
    "Love you endlessly 🌿",
    "My safe place ✨"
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
      const icons = ["💚", "💗", "💕", "🌿"];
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
  const icons = ["🌿", "💚", "🍀", "✿", "🌱", "💚", "🍃", "♡"];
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
  const symbols = ["♡", "✿", "🍃", "🌿"];
  el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
  el.style.left = Math.random() * 100 + "%";
  el.style.fontSize = (14 + Math.random() * 18) + "px";
  el.style.animationDuration = (7 + Math.random() * 7) + "s";
  heartLayer.appendChild(el);
  setTimeout(() => el.remove(), 14000);
}
setInterval(makeFloatingHeart, 900);
