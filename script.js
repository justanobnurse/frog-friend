// --- 1. HELPERS & STATE ---
const getRandomLine = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (val) => Math.max(0, Math.min(100, val));

const DEFAULT_STATE = {
  frogName: "Pip",
  hat: "",
  started: false,
  alive: true,
  deathReason: "",
  stage: 0,
  health: 100,
  hunger: 80,
  humidity: 80,
  happiness: 80,
  growth: 0,
  muted: false,
  dirtSpots: [],
  habitat: {
    waterType: "",
    substrate: "",
    waterLevel: "",
    waterTemp: "",
    airTemp: "",
    light: "",
    decor: [],
    decorPositions: {}
  }
};

let state = loadState();
let angryUntil = 0;
let pokeCount = 0;
let pokeResetTimer = null;
let currentFrogX = 50;
let lastDecorKey = "";

// --- 2. SIMPLE SYNTH SOUND EFFECTS ---
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function playSound(freq, type = "sine", duration = 0.12) {
  if (state.muted) return;
  if (!audioCtx) audioCtx = new AudioCtx();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(0.11, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

// --- 3. EXPRESSIVE SVG ART & MOODS ---
function getFrogMood() {
  if (Date.now() < angryUntil) return "angry";
  if (state.health < 45 || state.happiness < 35 || state.hunger < 25) return "sad";
  return "happy";
}

function getFrogSVG(stageIndex, mood = "happy", hat = "") {
  const getFace = (cx, mouthY, eyeY, eyeSpread, strokeColor) => {
    let mouth = `<path d="M ${cx - 12} ${mouthY} Q ${cx} ${mouthY + 10} ${cx + 12} ${mouthY}" stroke="${strokeColor}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    let extras = "";
    if (mood === "sad") {
      mouth = `<path d="M ${cx - 10} ${mouthY + 6} Q ${cx} ${mouthY - 4} ${cx + 10} ${mouthY + 6}" stroke="${strokeColor}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
      extras = `<circle cx="${cx - eyeSpread - 5}" cy="${eyeY + 12}" r="3.5" fill="#4dabf7"/>`;
    } else if (mood === "angry") {
      mouth = `<path d="M ${cx - 10} ${mouthY + 4} Q ${cx} ${mouthY - 3} ${cx + 10} ${mouthY + 4}" stroke="${strokeColor}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
      extras = `
        <line x1="${cx - eyeSpread - 8}" y1="${eyeY - 10}" x2="${cx - eyeSpread + 7}" y2="${eyeY - 4}" stroke="#212529" stroke-width="4" stroke-linecap="round"/>
        <line x1="${cx + eyeSpread + 8}" y1="${eyeY - 10}" x2="${cx + eyeSpread - 7}" y2="${eyeY - 4}" stroke="#212529" stroke-width="4" stroke-linecap="round"/>`;
    }
    return mouth + extras;
  };

  const getHat = (cx, topY) => {
    if (hat === "crown") {
      return `<polygon points="${cx - 14},${topY + 8} ${cx - 10},${topY - 6} ${cx - 3},${topY + 2} ${cx},${topY - 9} ${cx + 3},${topY + 2} ${cx + 10},${topY - 6} ${cx + 14},${topY + 8}" fill="#ffd43b" stroke="#e67700" stroke-width="2"/>`;
    }
    if (hat === "shades") {
      return `
        <rect x="${cx - 26}" y="${topY + 14}" width="20" height="11" rx="3" fill="#212529"/>
        <rect x="${cx + 6}" y="${topY + 14}" width="20" height="11" rx="3" fill="#212529"/>
        <line x1="${cx - 6}" y1="${topY + 19}" x2="${cx + 6}" y2="${topY + 19}" stroke="#212529" stroke-width="3"/>`;
    }
    return "";
  };

  switch (stageIndex) {
    case 0:
      return `<svg width="75" height="75" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="34" fill="rgba(255,255,255,0.55)" stroke="#fff" stroke-width="4"/>
        <circle cx="50" cy="52" r="14" fill="${mood === "sad" ? "#6c757d" : "#343a40"}"/>
        <circle cx="44" cy="45" r="4" fill="#fff" opacity="0.8"/>
      </svg>`;
    case 1:
      return `<svg width="110" height="70" viewBox="0 0 140 80">
        <path d="M 55 40 Q 95 20 130 42 Q 95 62 55 42 Z" fill="#5c4033"/>
        <ellipse cx="45" cy="40" rx="28" ry="20" fill="#6f4e37"/>
        <circle cx="32" cy="34" r="5" fill="#fff"/>
        <circle cx="31" cy="34" r="2.5" fill="#111"/>
        ${mood === "sad"
          ? `<path d="M 24 50 Q 32 44 40 50" stroke="#222" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="28" cy="42" r="2.5" fill="#4dabf7"/>`
          : mood === "angry"
          ? `<line x1="25" y1="26" x2="38" y2="30" stroke="#111" stroke-width="3"/><path d="M 25 49 L 39 47" stroke="#222" stroke-width="2.5" stroke-linecap="round"/>`
          : `<path d="M 24 46 Q 32 52 40 46" stroke="#222" stroke-width="2.5" fill="none" stroke-linecap="round"/>`}
      </svg>`;
    case 2:
      return `<svg width="105" height="85" viewBox="0 0 120 95">
        <path d="M 88 65 Q 112 62 114 72 Q 100 80 85 75 Z" fill="#d97706"/>
        <ellipse cx="32" cy="74" rx="14" ry="8" fill="#c2410c"/>
        <ellipse cx="82" cy="74" rx="14" ry="8" fill="#c2410c"/>
        <ellipse cx="58" cy="58" rx="32" ry="24" fill="#f59e0b"/>
        <ellipse cx="58" cy="66" rx="22" ry="12" fill="#fef3c7"/>
        <circle cx="43" cy="36" r="9" fill="#f59e0b"/>
        <circle cx="73" cy="36" r="9" fill="#f59e0b"/>
        <circle cx="43" cy="35" r="5.5" fill="#fff"/>
        <circle cx="73" cy="35" r="5.5" fill="#fff"/>
        <circle cx="43" cy="35" r="3" fill="#111"/>
        <circle cx="73" cy="35" r="3" fill="#111"/>
        ${getFace(58, 54, 35, 15, "#7c2d12")}
        ${getHat(58, 18)}
      </svg>`;
    case 3:
      return `<svg width="125" height="100" viewBox="0 0 140 110">
        <ellipse cx="34" cy="86" rx="18" ry="10" fill="#c92a2a"/>
        <ellipse cx="106" cy="86" rx="18" ry="10" fill="#c92a2a"/>
        <ellipse cx="70" cy="64" rx="44" ry="33" fill="#ff6b35"/>
        <ellipse cx="70" cy="78" rx="30" ry="14" fill="#ffe8cc"/>
        <circle cx="50" cy="34" r="11" fill="#ff6b35"/>
        <circle cx="90" cy="34" r="11" fill="#ff6b35"/>
        <circle cx="50" cy="33" r="6.5" fill="#fff"/>
        <circle cx="90" cy="33" r="6.5" fill="#fff"/>
        <circle cx="50" cy="33" r="3.5" fill="#111"/>
        <circle cx="90" cy="33" r="3.5" fill="#111"/>
        ${getFace(70, 58, 33, 20, "#7f1d1d")}
        ${getHat(70, 14)}
      </svg>`;
    default:
      return `<svg width="150" height="120" viewBox="0 0 160 125">
        <ellipse cx="32" cy="96" rx="22" ry="13" fill="#b91c1c"/>
        <ellipse cx="128" cy="96" rx="22" ry="13" fill="#b91c1c"/>
        <ellipse cx="80" cy="70" rx="58" ry="44" fill="#ef4444"/>
        <ellipse cx="80" cy="90" rx="40" ry="18" fill="#fef08a"/>
        <circle cx="56" cy="34" r="13" fill="#ef4444"/>
        <circle cx="104" cy="34" r="13" fill="#ef4444"/>
        <circle cx="56" cy="33" r="8" fill="#fff"/>
        <circle cx="104" cy="33" r="8" fill="#fff"/>
        <circle cx="56" cy="33" r="4.2" fill="#111"/>
        <circle cx="104" cy="33" r="4.2" fill="#111"/>
        ${getFace(80, 64, 33, 24, "#7f1d1d")}
        ${getHat(80, 12)}
      </svg>`;
  }
}

// --- 4. HABITAT EVALUATION (Real Tomato Frog Biology) ---
function evaluateHabitat() {
  const h = state.habitat;
  const stage = STAGES[state.stage];
  let healthDelta = 0;
  let happinessDelta = 0;
  const issues = [];

  if (h.waterType === "salt" && h.waterLevel !== "none") {
    healthDelta -= 8;
    issues.push("Saltwater hurts amphibians! Switch to Freshwater.");
  }

  if (stage.needsAquatic) {
    if (h.waterLevel === "none") { healthDelta -= 12; issues.push("Eggs & tadpoles cannot survive without water!"); }
    else if (h.waterLevel === "shallow") { healthDelta -= 3; issues.push("Water is too shallow for swimming."); }
    else if (h.waterLevel === "overflowing") { happinessDelta -= 3; issues.push("Tank is overflowing!"); }
  } else {
    if (h.waterLevel === "full" || h.waterLevel === "overflowing") { healthDelta -= 9; issues.push("Water is too deep! Land frogs need Shallow water."); }
    else if (h.waterLevel === "moderate") { healthDelta -= 3; issues.push("Water is a bit too deep for a land frog."); }
    else if (h.waterLevel === "none") { healthDelta -= 4; issues.push("No water dish! Your frog is drying out."); }

    if (h.substrate === "sand") { healthDelta -= 3; happinessDelta -= 2; issues.push("Desert sand dries out frog skin—try Soil or Moss."); }
    else if (h.substrate === "gravel") { happinessDelta -= 2; issues.push("Gravel is too rocky for burrowing—try Soil or Moss."); }
  }

  if (h.waterLevel !== "none") {
    if (h.waterTemp === "frozen") { healthDelta -= 10; issues.push("The water is frozen solid!"); }
    else if (h.waterTemp === "boiling") { healthDelta -= 14; issues.push("The water is boiling hot!"); }
    else if (h.waterTemp === "cold" || h.waterTemp === "hot") { healthDelta -= 4; issues.push(`Water is too ${h.waterTemp}. Aim for Warm.`); }
  }

  if (h.airTemp === "cold" || h.airTemp === "hot") {
    healthDelta -= 3;
    issues.push(`Air is too ${h.airTemp}. Aim for Warm air.`);
  }

  if (h.light === "bright") {
    happinessDelta -= 4;
    issues.push("Light is too bright—try Dim or Moderate.");
  }

  if (state.dirtSpots.length >= 6) { healthDelta -= 4; happinessDelta -= 4; issues.push("The tank is filthy! Scrub the dirt or press Clean."); }
  else if (state.dirtSpots.length >= 3) { happinessDelta -= 2; issues.push("Dirt is building up—tap dirt spots to scrub them!"); }

  if (h.decor.includes("moss")) happinessDelta += 1;
  if (h.decor.includes("hide")) happinessDelta += 1.5;
  if (issues.length === 0) healthDelta += 3;

  return { healthDelta, happinessDelta, issues };
}

// --- 5. DOM REFERENCES & HELPERS ---
const tankEl = document.getElementById("tank");
const waterLayer = document.getElementById("water-layer");
const lightOverlay = document.getElementById("light-overlay");
const substrateLayer = document.getElementById("substrate-layer");
const decorLayer = document.getElementById("decor-layer");
const dirtLayer = document.getElementById("dirt-layer");
const fxLayer = document.getElementById("fx-layer");
const frogContainer = document.getElementById("frog-container");
const frogArt = document.getElementById("frog-art");
const msgBubble = document.getElementById("message-bubble");

const showMessage = (text) => { msgBubble.textContent = text; };

function spawnFX(emoji, count = 3, xPct = null) {
  for (let i = 0; i < count; i++) {
    const el = document.createElement("div");
    el.className = "fx-particle";
    el.textContent = emoji;
    el.style.left = (xPct !== null ? xPct : 30 + Math.random() * 40) + "%";
    el.style.bottom = (85 + Math.random() * 60) + "px";
    fxLayer.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }
}

function isHabitatComplete() {
  const h = state.habitat;
  return Boolean(h.waterType && h.substrate && h.waterLevel && h.waterTemp && h.airTemp && h.light);
}

// --- 6. SLIDERS, PILLS & DRAGGABLE DECOR ---
["waterType", "substrate"].forEach(key => {
  const group = document.getElementById(`group-${key}`);
  group.addEventListener("click", (e) => {
    const btn = e.target.closest(".pill-btn");
    if (!btn) return;
    state.habitat[key] = btn.dataset.val;
    playSound(440, "sine", 0.08);
    updateUI();
  });
});

Object.keys(SLIDER_OPTIONS).forEach(key => {
  const slider = document.getElementById(`slider-${key}`);
  const applySlider = () => {
    const opt = SLIDER_OPTIONS[key][Number(slider.value)];
    state.habitat[key] = opt.val;
    playSound(380 + Number(slider.value) * 35, "sine", 0.06);
    updateUI();
  };
  slider.addEventListener("input", applySlider);
  slider.addEventListener("pointerdown", () => {
    if (!state.habitat[key]) applySlider();
  });
});

function renderDecorToggles() {
  const container = document.getElementById("decor-toggles");
  container.innerHTML = "";
  DECOR_OPTIONS.forEach(item => {
    const active = state.habitat.decor.includes(item.id);
    const btn = document.createElement("button");
    btn.className = `decor-chip ${active ? "selected" : ""}`;
    btn.textContent = `${item.emoji} ${item.name}`;
    btn.addEventListener("click", () => {
      state.habitat.decor = active
        ? state.habitat.decor.filter(id => id !== item.id)
        : [...state.habitat.decor, item.id];
      playSound(active ? 360 : 520, "triangle", 0.08);
      updateUI();
    });
    container.appendChild(btn);
  });
}

let activeDrag = null;
let justDragged = false;

decorLayer.addEventListener("pointerdown", (e) => {
  const el = e.target.closest(".decor-item");
  if (!el) return;
  e.stopPropagation();
  justDragged = false;
  activeDrag = { el, id: el.dataset.id, startX: e.clientX, startY: e.clientY };
  el.classList.add("dragging");
});

window.addEventListener("pointermove", (e) => {
  if (!activeDrag) return;
  if (Math.abs(e.clientX - activeDrag.startX) > 5 || Math.abs(e.clientY - activeDrag.startY) > 5) {
    justDragged = true;
  }
  const rect = tankEl.getBoundingClientRect();
  const xPct = Math.max(4, Math.min(88, ((e.clientX - rect.left) / rect.width) * 100));
  const yPx = Math.max(35, Math.min(rect.height - 65, rect.bottom - e.clientY));
  activeDrag.el.style.left = xPct.toFixed(1) + "%";
  activeDrag.el.style.bottom = Math.round(yPx) + "px";
});

window.addEventListener("pointerup", () => {
  if (!activeDrag) return;
  activeDrag.el.classList.remove("dragging");
  state.habitat.decorPositions[activeDrag.id] = {
    left: activeDrag.el.style.left,
    bottom: activeDrag.el.style.bottom
  };
  activeDrag = null;
  saveState();
  setTimeout(() => { justDragged = false; }, 50);
});

function renderDecorIfChanged() {
  const key = state.habitat.decor.join(",");
  if (key === lastDecorKey) return;
  lastDecorKey = key;

  decorLayer.innerHTML = "";
  state.habitat.decor.forEach(id => {
    const item = DECOR_OPTIONS.find(d => d.id === id);
    if (!item) return;
    const el = document.createElement("div");
    el.className = "decor-item";
    el.textContent = item.emoji;
    el.dataset.id = id;
    el.title = `Drag to move ${item.name}`;
    const pos = state.habitat.decorPositions[id] || item.pos;
    el.style.left = pos.left;
    el.style.bottom = pos.bottom;
    decorLayer.appendChild(el);
  });
}

document.getElementById("btn-start-game").addEventListener("click", () => {
  state.started = true;
  state.alive = true;
  playSound(600, "triangle", 0.18);
  spawnFX("🥚", 4);
  showMessage(`${state.frogName}'s egg is in the tank! Adjust sliders anytime.`);
  updateUI();
});

// --- 7. CARE ACTIONS ---
function addGrowth(amount) {
  if (state.health < 50) return;
  state.growth = clamp(state.growth + amount);

  if (state.growth >= 100 && state.stage < STAGES.length - 1) {
    state.stage++;
    state.growth = 0;
    playSound(523, "triangle", 0.14);
    setTimeout(() => playSound(784, "triangle", 0.22), 160);
    spawnFX("🎉", 6);
    showMessage(`${state.frogName} evolved into a ${STAGES[state.stage].name}! Check the sliders!`);
  }
}

document.getElementById("btn-feed").addEventListener("click", () => {
  if (!state.started || !state.alive) return;

  if (state.hunger >= 95) {
    state.happiness = clamp(state.happiness - 8);
    state.health = clamp(state.health - 4);
    playSound(200, "sawtooth", 0.16);
    spawnFX("🤢", 2);
    frogContainer.classList.add("tummy-ache");
    setTimeout(() => frogContainer.classList.remove("tummy-ache"), 2500);
    showMessage(`Oof! ${state.frogName} is too full and got a tummy ache!`);
    updateUI();
    return;
  }

  if (state.stage === 0) {
    state.hunger = clamp(state.hunger + 22);
    addGrowth(12);
    playSound(420, "sine", 0.12);
    spawnFX("🫧", 3);
    showMessage("Warm, nutrient-rich water!");
    updateUI();
    return;
  }

  const foodX = 18 + Math.random() * 64;
  const isAquatic = STAGES[state.stage].needsAquatic;
  const foodEl = document.createElement("div");
  foodEl.className = "dropped-food";
  foodEl.textContent = isAquatic ? "🟢" : (state.stage === 4 ? "🪱" : "🦗");
  foodEl.style.left = foodX + "%";
  foodEl.style.bottom = "320px";
  fxLayer.appendChild(foodEl);

  requestAnimationFrame(() => {
    foodEl.style.bottom = isAquatic ? (110 + Math.random() * 80) + "px" : "64px";
  });

  frogContainer.classList.remove("burrowed");
  moveFrogTo(foodX);
  showMessage(`${state.frogName} spotted a snack!`);

  setTimeout(() => {
    foodEl.remove();
    state.hunger = clamp(state.hunger + 22);
    state.happiness = clamp(state.happiness + 5);
    addGrowth(12);
    playSound(540, "triangle", 0.12);
    spawnFX("😋", 2);
    if (!isAquatic) spawnFX("👅", 1);
    showMessage(`Gulp! ${state.frogName} loved that!`);
    updateUI();
  }, 1050);
});

document.getElementById("btn-mist").addEventListener("click", () => {
  if (!state.started || !state.alive) return;

  if (state.humidity >= 96) {
    state.happiness = clamp(state.happiness - 6);
    angryUntil = Date.now() + 4000;
    playSound(220, "sawtooth", 0.14);
    spawnFX("😤", 2);
    showMessage(`Too soggy! ${state.frogName} is grumpy from all that mist!`);
    setTimeout(() => updateUI(), 4100);
    updateUI();
    return;
  }

  state.humidity = clamp(state.humidity + 25);
  addGrowth(8);
  playSound(300, "sine", 0.14);

  for (let i = 0; i < 12; i++) {
    setTimeout(() => {
      const drop = document.createElement("div");
      drop.className = "rain-drop";
      drop.textContent = "💧";
      drop.style.left = (8 + Math.random() * 84) + "%";
      fxLayer.appendChild(drop);
      setTimeout(() => drop.remove(), 950);
    }, i * 55);
  }

  showMessage(`Sssst! ${state.frogName} loves the cool mist!`);
  updateUI();
});

document.getElementById("btn-clean").addEventListener("click", () => {
  if (!state.started || !state.alive) return;
  const cleaned = state.dirtSpots.length;
  state.dirtSpots = [];
  state.happiness = clamp(state.happiness + 15);
  state.health = clamp(state.health + 5);
  addGrowth(8);
  playSound(580, "triangle", 0.12);
  spawnFX("✨", 6);
  showMessage(cleaned > 0 ? `Scrubbed away ${cleaned} messy spots! Sparkling clean!` : `${state.frogName}'s tank is already super shiny!`);
  updateUI();
});

document.getElementById("btn-play").addEventListener("click", () => {
  if (!state.started || !state.alive) return;

  if (state.stage === 0) {
    state.happiness = clamp(state.happiness + 20);
    addGrowth(10);
    playSound(480, "sine", 0.12);
    spawnFX("🎵", 4);
    showMessage(`You sang a lullaby to ${state.frogName}'s egg!`);
    updateUI();
    return;
  }

  const toyX = 18 + Math.random() * 64;
  const isAquatic = STAGES[state.stage].needsAquatic;
  const toy = document.createElement("div");
  toy.className = "tank-toy";
  toy.textContent = isAquatic ? "🫧" : "🔴";
  toy.style.left = toyX + "%";
  toy.style.bottom = "280px";
  fxLayer.appendChild(toy);

  requestAnimationFrame(() => { toy.style.bottom = isAquatic ? "140px" : "68px"; });

  frogContainer.classList.remove("burrowed");
  moveFrogTo(toyX);
  showMessage(`${state.frogName} is chasing the toy!`);

  setTimeout(() => {
    toy.remove();
    state.happiness = clamp(state.happiness + 20);
    state.hunger = clamp(state.hunger - 4);
    addGrowth(10);
    playSound(620, "triangle", 0.14);
    spawnFX("❤️", 4);
    showMessage(`Boop! ${state.frogName} had so much fun!`);
    updateUI();
  }, 1000);
});

// --- 8. UPDATE UI ---
function updateUI() {
  const h = state.habitat;
  const stage = STAGES[state.stage];

  ["waterType", "substrate"].forEach(key => {
    document.querySelectorAll(`#group-${key} .pill-btn`).forEach(btn => {
      btn.classList.toggle("active", btn.dataset.val === h[key]);
    });
  });

  Object.entries(SLIDER_OPTIONS).forEach(([key, opts]) => {
    const idx = opts.findIndex(o => o.val === h[key]);
    const slider = document.getElementById(`slider-${key}`);
    const lbl = document.getElementById(`lbl-${key}`);
    if (idx >= 0) {
      slider.value = idx;
      lbl.textContent = opts[idx].label;
    } else {
      lbl.textContent = "Not set";
    }
  });

  const levelClass = h.waterLevel ? `water-${h.waterLevel}` : "water-none";
  const tempClass = h.waterTemp ? `wtemp-${h.waterTemp}` : "";
  const saltClass = h.waterType === "salt" ? "water-salt" : "";
  waterLayer.className = `water-layer ${levelClass} ${tempClass} ${saltClass}`.trim();
  lightOverlay.className = h.light ? `light-overlay light-${h.light}` : "light-overlay";
  substrateLayer.className = h.substrate ? `substrate-layer sub-${h.substrate}` : "substrate-layer sub-soil";

  renderDecorIfChanged();
  renderDecorToggles();
  renderDirt();

  const startBtn = document.getElementById("btn-start-game");
  startBtn.classList.toggle("hidden", state.started);
  const ready = isHabitatComplete();
  startBtn.disabled = !ready;
  startBtn.textContent = ready ? "🥚 Place Egg & Start!" : "Set all 6 tank controls to start";

  document.getElementById("panel-stats").classList.toggle("hidden", !state.started);
  document.getElementById("habitat-report").classList.toggle("hidden", !state.started);
  document.getElementById("actions-bar").classList.toggle("disabled-bar", !state.started || !state.alive);
  document.getElementById("btn-trick").disabled = !state.started || !state.alive;
  frogContainer.classList.toggle("hidden", !state.started);

  if (state.started) {
    document.getElementById("stage-badge").textContent = `Stage ${state.stage + 1}: ${stage.name}`;
    document.getElementById("feed-label").textContent = stage.feedLabel;
    document.getElementById("mist-label").textContent = stage.mistLabel;
    document.getElementById("play-label").textContent = stage.playLabel;
    document.getElementById("stage-tip").textContent = stage.tip;

    const mood = getFrogMood();
    frogArt.innerHTML = getFrogSVG(state.stage, mood, state.hat);
    frogContainer.classList.toggle("angry", mood === "angry");
    frogContainer.classList.toggle("floating", stage.needsAquatic && h.waterLevel !== "none" && h.waterLevel !== "shallow");
    frogContainer.classList.toggle("sick", state.health < 45);
  } else {
    document.getElementById("stage-badge").textContent = "Setup: Build Habitat";
  }

  document.getElementById("frog-name").textContent = state.frogName;
  const growthDisplay = state.stage === STAGES.length - 1 ? 100 : state.growth;
  [
    ["health", state.health],
    ["hunger", state.hunger],
    ["humidity", state.humidity],
    ["happiness", state.happiness],
    ["growth", growthDisplay]
  ].forEach(([key, val]) => {
    const rounded = Math.round(val);
    const bar = document.getElementById(`bar-${key}`);
    bar.style.width = rounded + "%";
    bar.classList.toggle("bar-low", key !== "growth" && rounded < 30);
    document.getElementById(`val-${key}`).textContent = rounded + "%";
  });

  const healthTag = document.getElementById("health-status");
  healthTag.textContent = state.health < 45 ? "Sick!" : "Healthy";
  healthTag.className = `status-tag ${state.health < 45 ? "sick" : "healthy"}`;

  const { issues } = evaluateHabitat();
  const reportEl = document.getElementById("habitat-report");
  if (issues.length > 0) {
    reportEl.className = "habitat-report warning";
    reportEl.innerHTML = "<strong>⚠️ Habitat Issues:</strong><br>• " + issues.join("<br>• ");
  } else {
    reportEl.className = "habitat-report";
    reportEl.innerHTML = `✅ <strong>Great habitat!</strong> ${state.frogName} feels right at home.`;
  }

  document.getElementById("gameover-overlay").classList.toggle("hidden", state.alive);
  document.getElementById("death-reason").textContent = state.deathReason;
  document.getElementById("mute-btn").textContent = state.muted ? "🔇" : "🔊";
  saveState();
}

// --- 9. SAVE, LOAD & RESET ---
function saveState() {
  localStorage.setItem("tomatoFrogSaveV3", JSON.stringify(state));
}

function loadState() {
  const saved = localStorage.getItem("tomatoFrogSaveV3");
  if (!saved) return structuredClone(DEFAULT_STATE);
  const parsed = JSON.parse(saved);
  return {
    ...structuredClone(DEFAULT_STATE),
    ...parsed,
    dirtSpots: Array.isArray(parsed.dirtSpots) ? parsed.dirtSpots : [],
    habitat: {
      ...DEFAULT_STATE.habitat,
      ...(parsed.habitat || {}),
      decorPositions: (parsed.habitat && parsed.habitat.decorPositions) || {}
    }
  };
}

function resetGame() {
  state = structuredClone(DEFAULT_STATE);
  angryUntil = 0;
  lastDecorKey = "";
  showMessage("Adjust the tank sliders on the right, then place your egg!");
  updateUI();
}

document.getElementById("reset-btn").addEventListener("click", () => {
  if (confirm("Start over and rebuild your habitat?")) resetGame();
});
document.getElementById("btn-try-again").addEventListener("click", resetGame);
document.getElementById("mute-btn").addEventListener("click", () => {
  state.muted = !state.muted;
  updateUI();
});

// --- 10. GAME LOOP (Every 3 seconds) ---
setInterval(() => {
  if (!state.started || !state.alive) return;

  const h = state.habitat;
  const { healthDelta, happinessDelta, issues } = evaluateHabitat();

  state.hunger = clamp(state.hunger - (1.0 + state.stage * 0.35));

  let moistureDrain = 1.4;
  if (h.airTemp === "hot") moistureDrain += 1.5;
  if (h.light === "bright") moistureDrain += 0.8;
  if (h.waterLevel === "none") moistureDrain += 1.5;
  if (h.decor.includes("moss")) moistureDrain *= 0.6;
  state.humidity = clamp(state.humidity - moistureDrain);

  let extraMood = (state.hunger < 30 || state.humidity < 30) ? -2 : 0;
  state.happiness = clamp(state.happiness - 0.8 + happinessDelta + extraMood);

  // Dirt splotches (all over glass) & poop (on floor)
  if (state.dirtSpots.length < 10 && Math.random() < 0.28) {
    const isAquatic = STAGES[state.stage].needsAquatic;
    if (!isAquatic && Math.random() < 0.35) {
      // Poop stays on the floor
      state.dirtSpots.push({
        id: Date.now() + Math.random(),
        type: "poop",
        x: 12 + Math.random() * 76,
        y: 44 + Math.random() * 24,
        emoji: "💩"
      });
    } else {
      // Realistic dirt/algae splotches all over the tank
      state.dirtSpots.push({
        id: Date.now() + Math.random(),
        type: isAquatic ? "algae" : "splotch",
        x: 8 + Math.random() * 80,
        y: 55 + Math.random() * 235,
        w: 24 + Math.round(Math.random() * 28),
        h: 18 + Math.round(Math.random() * 24),
        rot: Math.round(Math.random() * 360)
      });
    }
  }

  let extraHealthLoss = 0;
  if (state.hunger < 15) extraHealthLoss -= 3;
  if (state.humidity < 15) extraHealthLoss -= 3;
  state.health = clamp(state.health + healthDelta + extraHealthLoss);

  if (h.waterTemp === "boiling" && h.waterLevel !== "none") spawnFX("♨️", 2);
  if (h.waterTemp === "frozen" && h.waterLevel !== "none") spawnFX("❄️", 2);

  if (state.health <= 0) {
    state.alive = false;
    state.deathReason = issues.length > 0 ? `Cause: ${issues[0]}` : `${state.frogName} got too hungry or dry.`;
    playSound(180, "sawtooth", 0.35);
  } else if (state.health < 45 && issues.length > 0) {
    showMessage(`⚠️ Sick! ${issues[0]}`);
  } else if (state.health >= 70 && state.hunger > 50 && state.humidity > 50) {
    addGrowth(2.5);
  }

  updateUI();
}, 3000);

// --- 11. LIVING PET ENGINE (Tap Glass, Roaming, Poking & Silly Tricks) ---
function moveFrogTo(targetX) {
  frogArt.classList.toggle("facing-left", targetX < currentFrogX);
  currentFrogX = targetX;
  frogContainer.style.left = targetX + "%";
  if (!STAGES[state.stage].needsAquatic) {
    frogContainer.classList.remove("hop");
    void frogContainer.offsetWidth;
    frogContainer.classList.add("hop");
  }
}

tankEl.addEventListener("click", (e) => {
  if (!state.started || !state.alive || state.stage === 0 || justDragged) return;
  if (e.target.closest("#frog-container, .dirt-spot, .decor-item, .gameover-overlay")) return;

  const rect = tankEl.getBoundingClientRect();
  const tapX = Math.max(12, Math.min(88, ((e.clientX - rect.left) / rect.width) * 100));
  frogContainer.classList.remove("burrowed");
  moveFrogTo(tapX);
  playSound(490, "sine", 0.08);
  spawnFX("👋", 1, tapX);
  showMessage(`${state.frogName}: "${getRandomLine(SPEECH_LINES.glassTap)}"`);
});

frogContainer.addEventListener("click", (e) => {
  e.stopPropagation();
  if (!state.started || !state.alive) return;

  frogContainer.classList.remove("burrowed");
  pokeCount++;
  clearTimeout(pokeResetTimer);
  pokeResetTimer = setTimeout(() => { pokeCount = 0; }, 3500);

  if (pokeCount >= 4) {
    angryUntil = Date.now() + 5000;
    state.happiness = clamp(state.happiness - 6);
    frogArt.classList.add("puffed");
    playSound(140, "sawtooth", 0.22);
    spawnFX("💢", 3);
    showMessage(`HEY! Stop poking ${state.frogName}! *Puffs up angrily!*`);
    setTimeout(() => frogArt.classList.remove("puffed"), 900);
    setTimeout(() => updateUI(), 5100);
    updateUI();
    return;
  }

  state.happiness = clamp(state.happiness + 4);
  if (state.stage >= 3) {
    frogArt.classList.add("puffed");
    playSound(190, "triangle", 0.18);
    spawnFX("🍅", 2);
    showMessage(`Ribbit! ${state.frogName} puffed up like a plump tomato!`);
    setTimeout(() => frogArt.classList.remove("puffed"), 500);
  } else if (state.stage === 0) {
    playSound(520, "sine", 0.1);
    spawnFX("🫧", 2);
    showMessage(`${state.frogName}'s egg wiggles gently!`);
  } else {
    moveFrogTo(20 + Math.random() * 60);
    playSound(460, "sine", 0.12);
    spawnFX("❤️", 2);
    showMessage(`Boing! ${state.frogName} is zooming around!`);
  }
  updateUI();
});

setInterval(() => {
  if (!state.started || !state.alive || state.stage === 0 || state.health < 45) return;
  const isLand = !STAGES[state.stage].needsAquatic;
  if (isLand && Math.random() < 0.28) {
    frogContainer.classList.add("burrowed");
    showMessage(`${state.frogName} burrowed into the floor for a cozy rest...`);
  } else {
    frogContainer.classList.remove("burrowed");
    moveFrogTo(18 + Math.random() * 64);
  }
}, 5000);

function doSillyTrick() {
  if (!state.started || !state.alive) return;
  if (state.stage === 0) {
    playSound(500, "sine", 0.1);
    spawnFX("🥚", 3);
    showMessage(`${state.frogName} tried to do a backflip... but it's still an egg!`);
    return;
  }

  frogContainer.classList.remove("burrowed");
  const isLand = !STAGES[state.stage].needsAquatic;
  const trick = Math.floor(Math.random() * 6);

  if (trick === 0) {
    playSound(130, "sawtooth", 0.18);
    spawnFX("🫧", 3);
    spawnFX("💨", 2);
    showMessage(`*PFFFT!* ${state.frogName} tooted a bubble and blamed the driftwood!`);
  } else if (trick === 1 && isLand) {
    frogArt.classList.add("pancake");
    playSound(240, "sine", 0.15);
    showMessage(`${state.frogName} flattened into a Tomato Pancake. Do not disturb.`);
    setTimeout(() => frogArt.classList.remove("pancake"), 3000);
  } else if (trick === 2) {
    showMessage(`⚡ ZOOMIES! ${state.frogName} has way too much energy!`);
    moveFrogTo(16);
    setTimeout(() => moveFrogTo(82), 450);
    setTimeout(() => moveFrogTo(50), 900);
  } else if (trick === 3) {
    frogArt.classList.remove("spin-trick");
    void frogArt.offsetWidth;
    frogArt.classList.add("spin-trick");
    playSound(520, "triangle", 0.12);
    setTimeout(() => playSound(740, "triangle", 0.15), 180);
    spawnFX("🌟", 4);
    showMessage(`WHOA! ${state.frogName} did a 360° Tomato Flip! 10/10!`);
  } else if (trick === 4) {
    frogArt.classList.add("drama-faint");
    playSound(280, "sine", 0.12);
    setTimeout(() => playSound(180, "sine", 0.25), 140);
    spawnFX("🎭", 2);
    showMessage(`${state.frogName} dramatically fainted! "Bring crickets to revive me..."`);
    setTimeout(() => frogArt.classList.remove("drama-faint"), 2800);
  } else {
    frogArt.classList.remove("wiggle-dance");
    void frogArt.offsetWidth;
    frogArt.classList.add("wiggle-dance");
    playSound(392, "triangle", 0.16);
    setTimeout(() => playSound(494, "triangle", 0.16), 180);
    setTimeout(() => playSound(587, "triangle", 0.28), 360);
    spawnFX("🎵", 5);
    showMessage(`🎶 "RIBBIT-AAAAH!" ${state.frogName} is singing frog opera!`);
  }
}

document.getElementById("btn-trick").addEventListener("click", () => {
  state.happiness = clamp(state.happiness + 4);
  doSillyTrick();
  updateUI();
});

// --- 12. DIRT, NAMING, CHATTER & EASTER EGGS ---
function renderDirt() {
  dirtLayer.innerHTML = "";
  state.dirtSpots.forEach(spot => {
    const el = document.createElement("div");

    if (spot.type === "poop" || spot.emoji === "💩") {
      el.className = "dirt-spot";
      el.textContent = "💩";
    } else {
      el.className = `dirt-splotch type-${spot.type || "splotch"}`;
      el.style.width = (spot.w || 30) + "px";
      el.style.height = (spot.h || 24) + "px";
      el.style.transform = `rotate(${spot.rot || 0}deg)`;
    }

    el.title = "Click to scrub!";
    el.style.left = spot.x + "%";
    el.style.bottom = spot.y + "px";

    el.addEventListener("click", (e) => {
      e.stopPropagation();
      state.dirtSpots = state.dirtSpots.filter(s => s.id !== spot.id);
      state.happiness = clamp(state.happiness + 3);
      playSound(680, "sine", 0.09);
      spawnFX("🫧", 2, spot.x);
      showMessage(spot.type === "slime" ? "Wiped away the snail slime! ✨" : "Scrubbed it clean! ✨");
      updateUI();
    });

    dirtLayer.appendChild(el);
  });
}

document.getElementById("name-btn").addEventListener("click", () => {
  const newName = prompt("What would you like to name your tomato frog?", state.frogName);
  if (newName && newName.trim() !== "") {
    state.frogName = newName.trim().slice(0, 16);
    const lower = state.frogName.toLowerCase();
    if (lower.includes("king") || lower.includes("queen")) {
      state.hat = "crown";
      showMessage(`👑 All hail ${state.frogName}, Royalty of the Tank!`);
    } else if (lower.includes("cool") || lower.includes("rad")) {
      state.hat = "shades";
      showMessage(`🕶️ ${state.frogName} is looking way too cool!`);
    } else {
      state.hat = "";
      showMessage(`Say hello to ${state.frogName}! 🍅`);
    }
    playSound(520, "triangle", 0.14);
    updateUI();
  }
});

setInterval(() => {
  if (!state.started || !state.alive || state.health < 45 || Date.now() < angryUntil) return;
  if (state.dirtSpots.length >= 3) return showMessage(`${state.frogName}: "${getRandomLine(SPEECH_LINES.dirty)}"`);
  if (state.humidity < 35) return showMessage(`${state.frogName}: "${getRandomLine(SPEECH_LINES.dry)}"`);
  if (state.hunger < 35) return showMessage(`${state.frogName}: "${getRandomLine(SPEECH_LINES.hungry)}"`);
  if (state.stage >= 1 && Math.random() < 0.35) return doSillyTrick();
  showMessage(`${state.frogName}: "${getRandomLine(SPEECH_LINES.idle[state.stage])}"`);
}, 8000);

// Easter Egg 1: Tap the tomato in the title 5 times
let tomatoTaps = 0;
document.getElementById("secret-tomato").addEventListener("click", () => {
  tomatoTaps++;
  playSound(400 + tomatoTaps * 60, "sine", 0.08);
  if (tomatoTaps === 5) {
    tomatoTaps = 0;
    state.happiness = clamp(state.happiness + 15);
    spawnFX("🍅", 10);
    playSound(784, "triangle", 0.25);
    showMessage("🎉 SECRET FOUND: Tomato Party!");
    updateUI();
  }
});

// Easter Egg 2: Tap decor in the tank to find a Golden Beetle
decorLayer.addEventListener("click", (e) => {
  if (justDragged || !e.target.classList.contains("decor-item") || !state.started) return;
  if (Math.random() < 0.35) {
    state.happiness = clamp(state.happiness + 10);
    playSound(700, "triangle", 0.16);
    spawnFX("🪲", 3);
    showMessage("✨ SECRET: You found a shiny Golden Beetle hiding there!");
    updateUI();
  } else {
    playSound(320, "sine", 0.08);
    spawnFX("👀", 1);
  }
});

// --- 13. CRAWLING TANK SNAIL & SLIME TRAIL ---
setInterval(() => {
  if (!state.started || !state.alive) return;
  if (!state.habitat.decor.includes("snail")) return;
  if (activeDrag && activeDrag.id === "snail") return;

  const snailEl = decorLayer.querySelector('.decor-item[data-id="snail"]');
  if (!snailEl) return;

  snailEl.classList.add("snail-crawl");

  const curX = parseFloat(snailEl.style.left) || 46;
  const curY = parseFloat(snailEl.style.bottom) || 58;

  // Leave a shiny slime trail behind (capped so it doesn't flood the tank)
  if (state.dirtSpots.length < 12 && Math.random() < 0.7) {
    state.dirtSpots.push({
      id: Date.now() + Math.random(),
      type: "slime",
      x: curX + 1,
      y: curY + 6,
      w: 22 + Math.round(Math.random() * 14),
      h: 10 + Math.round(Math.random() * 8),
      rot: Math.round(Math.random() * 40 - 20)
    });
    renderDirt();
  }

  // Pick a new nearby spot to slowly crawl to
  const nextX = Math.max(8, Math.min(84, curX + (Math.random() * 34 - 17)));
  const nextY = Math.max(48, Math.min(250, curY + (Math.random() * 70 - 35)));

  // Flip snail emoji to face the direction it's crawling (🐌 naturally faces left)
  snailEl.style.transform = nextX > curX ? "scaleX(-1)" : "scaleX(1)";
  snailEl.style.left = nextX.toFixed(1) + "%";
  snailEl.style.bottom = Math.round(nextY) + "px";

  state.habitat.decorPositions.snail = {
    left: snailEl.style.left,
    bottom: snailEl.style.bottom
  };
  saveState();
}, 4500);

// Initial render
updateUI();