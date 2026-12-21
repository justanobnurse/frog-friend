// =========================================================
// EVENTS.JS — WEATHER, CRAVINGS, BUG FRENZY, STICKERS & SWARM
// =========================================================

const STICKERS = [
  { id: "royalty", icon: "👑", name: "Tomato Royalty", desc: "Put a Crown on a frog." },
  { id: "bug_master", icon: "🪰", name: "Master Zapper", desc: "Zap 10 bugs total." },
  { id: "frenzy_pro", icon: "⚡", name: "Frenzy Champ", desc: "Score 8+ in Bug Frenzy." },
  { id: "snail_boop", icon: "🐌", name: "Snail Booper", desc: "Make a Tank Snail hide." },
  { id: "beetle", icon: "🪲", name: "Treasure Hunter", desc: "Find a Golden Beetle." },
  { id: "shed_helper", icon: "🧥", name: "Hoodie Helper", desc: "Mist a shedding frog." },
  { id: "craving", icon: "⭐", name: "5-Star Chef", desc: "Fulfill a Frog Craving." },
  { id: "party", icon: "🎩", name: "Party Animal", desc: "Find the Tomato Party." },
  { id: "swarm", icon: "🐸", name: "Swarm Survivor", desc: "Witness a Froglet Swarm." },
  { id: "firefly_belly", icon: "💡", name: "Belly Lantern", desc: "Feed a frog a glowing firefly." },
  { id: "decorator", icon: "🌿", name: "Jungle Designer", desc: "Place 5+ decor items in the tank." },
  { id: "two_frogs", icon: "👯", name: "Double Trouble", desc: "Adopt a 2nd frog buddy." },
  { id: "coconut_knock", icon: "🥥", name: "Who's There?", desc: "Knock on the Coconut Hide." },
  { id: "grown_up", icon: "🍅", name: "Mighty Tomato", desc: "Raise a frog to Adult stage." },
  { id: "scrub_master", icon: "🫧", name: "Sparkle Squad", desc: "Clean a murky green tank." }
];

const CRAVING_POOL = [
  { id: "snack", label: "🍽️ Craving: Wants a snack! (Feed or zap a bug)" },
  { id: "swim", label: "🏊 Craving: Wants to go for a swim in the pond!" },
  { id: "hat", label: "🎩 Craving: Wants to try on a Hat!" },
  { id: "dim", label: "🌙 Craving: Wants Dim or Pitch Dark lighting!" },
  { id: "trick", label: "🎭 Craving: Wants to show off a Silly Trick!" }
];

const WEATHER_INFO = {
  clear: { icon: "☀️", label: "Sunny" },
  rain: { icon: "🌧️", label: "Rainstorm" },
  heatwave: { icon: "🔥", label: "Heatwave" },
  fireflies: { icon: "✨", label: "Firefly Night" }
};

let frenzyActive = false;
let frenzyScore = 0;

// --- STICKER BOOK ---
function unlockSticker(id) {
  if (!state.stickers) state.stickers = [];
  if (state.stickers.includes(id)) return;
  state.stickers.push(id);
  const badge = STICKERS.find(s => s.id === id);
  if (badge) {
    playSound(784, "triangle", 0.18);
    spawnFX("🏆", 4);
    showMessage(`🏆 NEW STICKER UNLOCKED: ${badge.icon} ${badge.name}!`);
  }
  renderStickerBook();
  saveState();
}

function renderStickerBook() {
  const grid = document.getElementById("sticker-grid");
  const countEl = document.getElementById("sticker-count");
  if (!grid) return;
  const unlocked = state.stickers || [];
  if (countEl) countEl.textContent = `${unlocked.length}/${STICKERS.length}`;

  grid.innerHTML = STICKERS.map(s => {
    const has = unlocked.includes(s.id);
    return `<div class="sticker-card ${has ? "unlocked" : "locked"}">
      <div class="sticker-icon">${has ? s.icon : "❓"}</div>
      <div class="sticker-name">${has ? s.name : "???"}</div>
      <div class="sticker-desc">${s.desc}</div>
    </div>`;
  }).join("");
}

// --- DYNAMIC WEATHER ---
function setWeather(type) {
  state.weather = type;
  const info = WEATHER_INFO[type] || WEATHER_INFO.clear;
  const badge = document.getElementById("weather-badge");
  if (badge) badge.textContent = `${info.icon} ${info.label}`;
  if (type !== "clear" && SPEECH_LINES.weather[type]) {
    showMessage(getSmartLine(`weather_${type}`, SPEECH_LINES.weather[type]));
  }
}

function updateWeatherTick() {
  // Small chance every 3s to shift weather
  if (Math.random() < 0.04) {
    const types = ["clear", "clear", "rain", "heatwave", "fireflies"];
    const next = types[Math.floor(Math.random() * types.length)];
    if (next !== state.weather) setWeather(next);
  }

  // Apply active weather effects
  if (state.weather === "rain") {
    state.frogs.forEach(f => { f.humidity = clamp(f.humidity + 1.5); });
    for (let i = 0; i < 4; i++) {
      const drop = document.createElement("div");
      drop.className = "rain-drop";
      drop.textContent = "💧";
      drop.style.left = (6 + Math.random() * 88) + "%";
      fxLayer.appendChild(drop);
      setTimeout(() => drop.remove(), 1100);
    }
  } else if (state.weather === "heatwave") {
    state.frogs.forEach(f => {
      if (!isSpotInWater(f.x)) f.humidity = clamp(f.humidity - 1.4);
    });
  } else if (state.weather === "fireflies") {
    spawnFirefly();
  }
}

// --- FROG CRAVINGS (ONGOING GOALS!) ---
function updateCravingTick() {
  const f = state.frogs[state.selectedFrog] || state.frogs[0];
  if (!f || f.stage < 2) return;

  if (!state.craving && Math.random() < 0.08) {
    const pick = CRAVING_POOL[Math.floor(Math.random() * CRAVING_POOL.length)];
    state.craving = { id: pick.id, label: pick.label, frogIdx: state.selectedFrog };
    showMessage(`💭 ${f.name} has a craving! ${pick.label}`);
  }

  // Auto-check passive cravings (like swimming or dim light)
  if (state.craving) {
    const cf = state.frogs[state.craving.frogIdx] || f;
    if (state.craving.id === "swim" && isSpotInWater(cf.x)) completeCraving();
    if (state.craving.id === "dim" && (state.habitat.light === "dim" || state.habitat.light === "dark")) completeCraving();
  }
}

function checkCravingAction(actionId) {
  if (state.craving && state.craving.id === actionId) completeCraving();
}

function completeCraving() {
  if (!state.craving) return;
  const f = state.frogs[state.craving.frogIdx] || state.frogs[0];
  state.craving = null;
  f.happiness = clamp(f.happiness + 18);
  playSound(659, "triangle", 0.14);
  setTimeout(() => playSound(880, "triangle", 0.2), 140);
  spawnFX("⭐", 5, f.x);
  showMessage(`${f.name}: "${getSmartLine("cravingDone", SPEECH_LINES.cravingDone)}"`);
  unlockSticker("craving");
  updateUI();
}

// --- BUG-ZAPPING FRENZY MINI-GAME (15 SECONDS) ---
function startBugFrenzy() {
  if (frenzyActive || !state.started || !state.alive) return;
  if (!state.frogs.some(f => f.stage >= 2)) {
    showMessage("Wait until a frog grows into a Froglet (with a tongue!) to play Bug Frenzy!");
    return;
  }

  frenzyActive = true;
  frenzyScore = 0;
  const btn = document.getElementById("btn-frenzy");
  if (btn) btn.disabled = true;
  showMessage("🪰⚡ BUG FRENZY! Tap as many bugs as you can in 15 seconds!!");

  for (let i = 0; i < 30; i++) {
    setTimeout(() => {
      if (state.alive) spawnWildBug(true);
    }, i * 460);
  }

  setTimeout(() => {
    frenzyActive = false;
    if (btn) btn.disabled = false;
    if (frenzyScore > (state.highScore || 0)) state.highScore = frenzyScore;
    if (frenzyScore >= 8) unlockSticker("frenzy_pro");
    showMessage(`🏁 Bug Frenzy Over! You zapped ${frenzyScore} bugs! (Best: ${state.highScore})`);
    updateUI();
  }, 15000);
}

// --- TOMATO PARTY SECRET PARADE ---
function launchTomatoParty() {
  showMessage("🎉🎩 SECRET FOUND: FANCY TOMATO FROG PARTY!! 🎈🎊");
  unlockSticker("party");
  [523, 659, 784, 1046].forEach((freq, i) => setTimeout(() => playSound(freq, "triangle", 0.16), i * 110));

  const colors = ["#ff6b6b", "#ffd43b", "#4dabf7", "#51cf66", "#cc5de8", "#ff922b"];
  for (let i = 0; i < 65; i++) {
    setTimeout(() => {
      const c = document.createElement("div");
      c.className = "confetti-piece";
      c.style.left = (Math.random() * 100) + "vw";
      c.style.width = (7 + Math.random() * 7) + "px";
      c.style.height = (10 + Math.random() * 10) + "px";
      c.style.background = colors[Math.floor(Math.random() * colors.length)];
      c.style.animationDuration = (2.4 + Math.random() * 2.2) + "s";
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 4800);
    }, i * 45);
  }

  for (let i = 0; i < 8; i++) {
    setTimeout(() => {
      const frog = document.createElement("div");
      frog.className = "party-frog";
      frog.style.bottom = (18 + Math.random() * 110) + "px";
      frog.innerHTML = `<div class="party-frog-inner">${getPartyFrogSVG(colors[i % colors.length])}</div>`;
      document.body.appendChild(frog);
      setTimeout(() => frog.remove(), 5800);
    }, i * 420);
  }
}

// --- BREEDING CLUTCH & FROGLET SWARM ---
function renderClutch() {
  clutchLayer.innerHTML = "";
  if (!state.clutch) return;
  const type = state.clutch.stage === 0 ? "egg" : "tadpole";
  const count = state.clutch.stage === 0 ? 7 : 8;
  for (let i = 0; i < count; i++) {
    const el = document.createElement("div");
    el.className = "clutch-item";
    el.innerHTML = getMiniBabySVG(type);
    el.style.left = (7 + (i % 4) * 6 + Math.random() * 2) + "%";
    el.style.bottom = (82 + Math.floor(i / 4) * 30) + "px";
    el.style.animationDelay = (i * 0.22) + "s";
    clutchLayer.appendChild(el);
  }
}

function updateClutchTick() {
  if (state.frogs.length < 2) return;
  const [f1, f2] = state.frogs;
  if (f1.health < 70 || f2.health < 70) return;

  const isPair = f1.gender !== f2.gender;
  const bothAdults = f1.stage === 4 && f2.stage === 4;

  if (!state.clutch && isPair && bothAdults && Date.now() > (state.nextClutchAt || 0) && Math.random() < 0.03) {
    state.clutch = { stage: 0, progress: 0 };
    playSound(660, "triangle", 0.2);
    spawnFX("❤️", 5, 22);
    showMessage(`🥚 OH! ${f1.name} & ${f2.name} laid a bunch of tiny eggs in the water!`);
    return;
  }

  if (!state.clutch) return;
  state.clutch.progress += 10;

  if (state.clutch.progress >= 100) {
    if (state.clutch.stage === 0) {
      state.clutch.stage = 1;
      state.clutch.progress = 0;
      playSound(540, "triangle", 0.16);
      showMessage("The bonus eggs hatched into a swarm of tiny tadpoles!");
    } else {
      state.clutch = null;
      state.nextClutchAt = Date.now() + 180000;
      launchFrogletSwarm();
    }
  }
}

function launchFrogletSwarm() {
  showMessage("🐸💨 FROGLET SWARM!! The babies grew legs and are escaping everywhere!!");
  unlockSticker("swarm");
  const rect = tankEl.getBoundingClientRect();

  for (let i = 0; i < 28; i++) {
    setTimeout(() => {
      const froglet = document.createElement("div");
      froglet.className = "swarm-froglet";
      froglet.innerHTML = getMiniBabySVG("froglet");
      froglet.style.left = (rect.left + 40 + Math.random() * 140) + "px";
      froglet.style.top = (rect.bottom - 140) + "px";
      document.body.appendChild(froglet);
      playSound(420 + Math.random() * 320, "triangle", 0.08);

      for (let hop = 1; hop <= 3; hop++) {
        setTimeout(() => {
          froglet.style.left = (Math.random() * (window.innerWidth - 60)) + "px";
          froglet.style.top = (Math.random() * (window.innerHeight - 60)) + "px";
          froglet.style.transform = `rotate(${Math.random() * 360 - 180}deg) scale(${0.8 + Math.random() * 0.7})`;
        }, hop * 520);
      }

      setTimeout(() => {
        const exitLeft = Math.random() < 0.5 ? -120 : window.innerWidth + 120;
        froglet.style.left = exitLeft + "px";
        froglet.style.top = "-120px";
        setTimeout(() => froglet.remove(), 550);
      }, 2150);
    }, i * 75);
  }
}

function setupEvents() {
  const stickerModal = document.getElementById("sticker-modal");
  document.getElementById("btn-stickers").addEventListener("click", () => {
    renderStickerBook();
    stickerModal.classList.remove("hidden");
  });
  document.getElementById("btn-close-stickers").addEventListener("click", () => stickerModal.classList.add("hidden"));
  document.getElementById("btn-frenzy").addEventListener("click", startBugFrenzy);

  // Tap weather badge to manually cycle weather anytime!
  document.getElementById("weather-badge").addEventListener("click", () => {
    if (!state.started) return;
    const order = ["clear", "rain", "heatwave", "fireflies"];
    const next = order[(order.indexOf(state.weather || "clear") + 1) % order.length];
    setWeather(next);
    updateUI();
  });
}