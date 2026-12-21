// =========================================================
// SCRIPT.JS — PER-FROG STATS, TONGUE ZAP, CHATTER LOG & SWARM
// =========================================================

const getRandomLine = (arr) => arr[Math.floor(Math.random() * arr.length)];
const clamp = (val) => Math.max(0, Math.min(100, val));
const HAT_CYCLE = ["", "crown", "shades", "party", "flower"];

function createFrog(name, gender, x = 22) {
  const lower = name.toLowerCase();
  const hat = (lower.includes("king") || lower.includes("queen")) ? "crown"
    : (lower.includes("cool") || lower.includes("rad")) ? "shades" : "";
  return {
    name, gender, hat,
    stage: 0, growth: 0,
    health: 100, hunger: 80, humidity: 80, happiness: 80,
    x, burrowed: false
  };
}

const DEFAULT_STATE = {
  frogs: [createFrog("Pip", "boy", 22)],
  selectedFrog: 0,
  clutch: null,
  nextClutchAt: 0,
  started: false,
  alive: true,
  deathReason: "",
  muted: false,
  dirtSpots: [],
  speechHistory: [],
  habitat: {
    waterType: "",
    substrate: "",
    groundLevel: "slope",
    waterLevel: "",
    waterTemp: "",
    airTemp: "",
    light: "",
    decor: [],
    decorPositions: {}
  }
};

let state = loadState();
let pendingFrog2Gender = "girl";
let angryUntil = [0, 0];
let pokeCounts = [0, 0];
let pokeTimers = [null, null];
let playCooldownUntil = 0;

// --- DOM REFERENCES ---
const tankEl = document.getElementById("tank");
const waterLayer = document.getElementById("water-layer");
const lightOverlay = document.getElementById("light-overlay");
const substrateLayer = document.getElementById("substrate-layer");
const decorLayer = document.getElementById("decor-layer");
const dirtLayer = document.getElementById("dirt-layer");
const clutchLayer = document.getElementById("clutch-layer");
const tongueLayer = document.getElementById("tongue-layer");
const fxLayer = document.getElementById("fx-layer");
const frogEls = [
  { container: document.getElementById("frog-container"), art: document.getElementById("frog-art") },
  { container: document.getElementById("frog2-container"), art: document.getElementById("frog2-art") }
];
const msgBubble = document.getElementById("message-bubble");
const chatterLogEl = document.getElementById("chatter-log");

// --- MESSAGE BUBBLE + 20-ITEM SPEECH HISTORY ---
function showMessage(text) {
  msgBubble.textContent = text;
  if (!state.started) return;
  if (state.speechHistory[0] !== text) {
    state.speechHistory.unshift(text);
    if (state.speechHistory.length > 20) state.speechHistory.pop();
    renderChatterLog();
  }
}

function renderChatterLog() {
  if (!chatterLogEl) return;
  chatterLogEl.innerHTML = state.speechHistory
    .map(line => `<li class="chatter-item">${line}</li>`)
    .join("");
}

function spawnFX(emoji, count = 3, xPct = null) {
  for (let i = 0; i < count; i++) {
    const el = document.createElement("div");
    el.className = "fx-particle";
    el.textContent = emoji;
    el.style.left = (xPct !== null ? xPct : 30 + Math.random() * 40) + "%";
    el.style.bottom = (100 + Math.random() * 90) + "px";
    fxLayer.appendChild(el);
    setTimeout(() => el.remove(), 1100);
  }
}

function getFrogMood(idx) {
  const f = state.frogs[idx];
  if (!f) return "happy";
  if (Date.now() < angryUntil[idx]) return "angry";
  if (f.health < 45 || f.happiness < 35 || f.hunger < 25) return "sad";
  return "happy";
}

function getMoodStatusText(idx) {
  const f = state.frogs[idx];
  if (!f) return { text: "😊 Happy", cls: "" };
  if (Date.now() < angryUntil[idx]) return { text: "😡 Grumpy! Leave me alone!", cls: "mood-warn" };
  if (f.health < 45) return { text: "🤒 Sick! Check habitat issues", cls: "mood-warn" };
  if (f.hunger < 30) return { text: "🍽️ Hangry! Wants snacks!", cls: "mood-warn" };
  if (f.humidity < 30) return { text: "🏜️ Crispy & dry! Needs mist!", cls: "mood-warn" };
  if (state.dirtSpots.length >= 10) return { text: "🧼 Grossed out by tank grime", cls: "mood-warn" };
  if (isSpotInWater(f.x)) return { text: "🏊 Chilling in the pond spa", cls: "mood-great" };
  if (f.burrowed) return { text: "⛰️ Cozy & burrowed in the hill", cls: "mood-great" };
  if (f.health >= 80 && f.happiness >= 75) return { text: "✨ Thriving & super happy!", cls: "mood-great" };
  return { text: "😊 Content & exploring", cls: "" };
}

// --- STRETCHY PINK TONGUE ANIMATION ---
function shootTongue(idx, targetX, targetY, onCatch) {
  const f = state.frogs[idx];
  if (!f || f.stage < 2) { if (onCatch) onCatch(); return; }

  const tankRect = tankEl.getBoundingClientRect();
  const frogRect = frogEls[idx].container.getBoundingClientRect();
  const startX = (frogRect.left + frogRect.width / 2) - tankRect.left;
  const startY = (frogRect.top + frogRect.height * 0.45) - tankRect.top;

  // Turn frog toward the bug
  frogEls[idx].art.classList.toggle("facing-left", targetX < startX);

  const ns = "http://www.w3.org/2000/svg";
  const line = document.createElementNS(ns, "line");
  line.setAttribute("x1", startX);
  line.setAttribute("y1", startY);
  line.setAttribute("x2", startX);
  line.setAttribute("y2", startY);
  line.setAttribute("stroke", "#ff6b9d");
  line.setAttribute("stroke-width", "9");
  line.setAttribute("stroke-linecap", "round");

  const tip = document.createElementNS(ns, "circle");
  tip.setAttribute("cx", startX);
  tip.setAttribute("cy", startY);
  tip.setAttribute("r", "7");
  tip.setAttribute("fill", "#ff85b3");

  tongueLayer.appendChild(line);
  tongueLayer.appendChild(tip);

  const startTime = performance.now();
  const extendMs = 150;
  const retractMs = 170;
  let caught = false;

  function animate(now) {
    const elapsed = now - startTime;
    let progress = 0;

    if (elapsed < extendMs) {
      progress = elapsed / extendMs;
    } else if (elapsed < extendMs + retractMs) {
      if (!caught) {
        caught = true;
        if (onCatch) onCatch();
      }
      progress = 1 - ((elapsed - extendMs) / retractMs);
    } else {
      line.remove();
      tip.remove();
      return;
    }

    const curX = startX + (targetX - startX) * progress;
    const curY = startY + (targetY - startY) * progress;
    line.setAttribute("x2", curX);
    line.setAttribute("y2", curY);
    tip.setAttribute("cx", curX);
    tip.setAttribute("cy", curY);
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}

// --- MOVEMENT HELPERS ---
function getZoneRange(frog, wantSwim = false) {
  const isAq = STAGES[frog.stage].needsAquatic;
  if (state.habitat.groundLevel === "slope") {
    if (isAq || wantSwim) return [10, 30];
    return [52, 86];
  }
  return [14, 86];
}

function moveFrog(idx, targetX) {
  const f = state.frogs[idx];
  if (!f) return;
  const { container, art } = frogEls[idx];
  const wasInWater = isSpotInWater(f.x);
  const nowInWater = isSpotInWater(targetX);

  art.classList.toggle("facing-left", targetX < f.x);
  f.x = targetX;
  container.style.left = targetX + "%";

  if (nowInWater) {
    const waterTop = Math.max(95, (WATER_HEIGHT_PX[state.habitat.waterLevel] || 180) - 55);
    container.style.bottom = `${waterTop + (idx * 14)}px`;
    if (!wasInWater && !STAGES[f.stage].needsAquatic) {
      playSound(340, "sine", 0.14);
      spawnFX("💦", 3, targetX);
    }
  } else {
    container.style.bottom = `${getGroundHeightAt(targetX)}px`;
    if (!STAGES[f.stage].needsAquatic) {
      container.classList.remove("hop");
      void container.offsetWidth;
      container.classList.add("hop");
    }
  }
}

// --- START GAME & ADOPT 2ND FROG ---
document.getElementById("btn-start-game").addEventListener("click", () => {
  state.started = true;
  state.alive = true;
  playSound(600, "triangle", 0.18);
  spawnFX("🥚", 4, 22);
  showMessage(`${state.frogs[0].name}'s egg is in the tank! Care for it to help it grow naturally.`);
  updateUI();
});

const addFrogModal = document.getElementById("add-frog-modal");
document.getElementById("btn-open-add-frog").addEventListener("click", () => {
  document.getElementById("input-frog2-name").value = "";
  addFrogModal.classList.remove("hidden");
});
document.getElementById("btn-cancel-add-frog").addEventListener("click", () => addFrogModal.classList.add("hidden"));

document.getElementById("group-frog2-gender").addEventListener("click", (e) => {
  const btn = e.target.closest(".pill-btn");
  if (!btn) return;
  pendingFrog2Gender = btn.dataset.val;
  document.querySelectorAll("#group-frog2-gender .pill-btn").forEach(b => b.classList.toggle("active", b === btn));
});

document.getElementById("btn-confirm-add-frog").addEventListener("click", () => {
  const rawName = document.getElementById("input-frog2-name").value.trim();
  const name = rawName ? rawName.slice(0, 16) : (pendingFrog2Gender === "girl" ? "Ruby" : "Bloop");
  state.frogs.push(createFrog(name, pendingFrog2Gender, 28));
  state.selectedFrog = 1;
  addFrogModal.classList.add("hidden");
  playSound(660, "triangle", 0.2);
  spawnFX("🥚", 5, 28);
  showMessage(`🎉 Welcome ${name}! ${state.frogs[0].name} has a new tank buddy!`);
  updateUI();
});

// Dress-Up Hat Cycler
document.getElementById("btn-hat").addEventListener("click", () => {
  const f = state.frogs[state.selectedFrog];
  if (!f) return;
  const nextIdx = (HAT_CYCLE.indexOf(f.hat) + 1) % HAT_CYCLE.length;
  f.hat = HAT_CYCLE[nextIdx];
  playSound(560, "triangle", 0.12);
  if (f.hat) showMessage(`${f.name}: "${getRandomLine(SPEECH_LINES.hatReaction)}"`);
  updateUI();
});

// --- REALISTIC GROWTH (Per Frog) ---
function growFrog(idx, amount) {
  const f = state.frogs[idx];
  if (!f || f.health < 55) return;
  f.growth = clamp(f.growth + amount);

  if (f.growth >= 100 && f.stage < STAGES.length - 1) {
    f.stage++;
    f.growth = 0;
    playSound(523 + idx * 60, "triangle", 0.14);
    setTimeout(() => playSound(784, "triangle", 0.22), 160);
    spawnFX("🎉", 6, f.x);
    showMessage(`🎉 ${f.name} evolved into a ${STAGES[f.stage].name}!`);
    if (f.stage === 2 && state.habitat.groundLevel === "slope") {
      moveFrog(idx, 62 + idx * 14);
    }
  }
}

// --- CARE ACTIONS ---
document.getElementById("btn-feed").addEventListener("click", () => {
  if (!state.started || !state.alive) return;

  let anyFed = false;
  state.frogs.forEach((f, idx) => {
    if (f.hunger >= 95) {
      f.happiness = clamp(f.happiness - 8);
      f.health = clamp(f.health - 4);
      frogEls[idx].container.classList.add("tummy-ache");
      setTimeout(() => frogEls[idx].container.classList.remove("tummy-ache"), 2500);
      spawnFX("🤢", 2, f.x);
      showMessage(`Oof! ${f.name} is too full and got a tummy ache!`);
      return;
    }

    anyFed = true;
    const [minX, maxX] = getZoneRange(f, false);
    const foodX = minX + Math.random() * (maxX - minX);
    const isAq = STAGES[f.stage].needsAquatic;

    if (f.stage > 0) {
      const foodEl = document.createElement("div");
      foodEl.className = "dropped-food";
      foodEl.textContent = isAq ? "🟢" : (f.stage === 4 ? "🪱" : "🦗");
      foodEl.style.left = foodX + "%";
      foodEl.style.bottom = "540px";
      fxLayer.appendChild(foodEl);
      const landBottom = isAq ? (110 + Math.random() * 60) : (getGroundHeightAt(foodX) + 6);
      requestAnimationFrame(() => { foodEl.style.bottom = landBottom + "px"; });

      f.burrowed = false;
      moveFrog(idx, foodX);

      setTimeout(() => {
        if (!isAq) {
          const rect = tankEl.getBoundingClientRect();
          const fRect = foodEl.getBoundingClientRect();
          shootTongue(idx, (fRect.left + fRect.width / 2) - rect.left, (fRect.top + fRect.height / 2) - rect.top, () => {
            foodEl.remove();
            spawnFX("😋", 2, foodX);
          });
        } else {
          foodEl.remove();
          spawnFX("😋", 2, foodX);
        }
      }, 850);
    }

    const wasHungry = f.hunger < 80;
    setTimeout(() => {
      f.hunger = clamp(f.hunger + 24);
      f.happiness = clamp(f.happiness + 4);
      if (wasHungry) growFrog(idx, 4);
      updateUI();
    }, f.stage > 0 ? 1050 : 100);
  });

  if (anyFed) {
    playSound(540, "triangle", 0.12);
    showMessage(state.frogs.length > 1 ? "Snack time for the frogs!" : `${state.frogs[0].name} spotted a snack!`);
  } else {
    playSound(200, "sawtooth", 0.16);
  }
  updateUI();
});

document.getElementById("btn-mist").addEventListener("click", () => {
  if (!state.started || !state.alive) return;

  let allSoggy = true;
  state.frogs.forEach((f, idx) => {
    if (f.humidity >= 96) {
      f.happiness = clamp(f.happiness - 6);
      angryUntil[idx] = Date.now() + 4000;
      spawnFX("😤", 2, f.x);
      setTimeout(() => updateUI(), 4100);
    } else {
      allSoggy = false;
      f.humidity = clamp(f.humidity + 24);
    }
  });

  if (allSoggy) {
    playSound(220, "sawtooth", 0.14);
    showMessage("Too soggy! The frogs are grumpy from all that mist!");
    updateUI();
    return;
  }

  playSound(300, "sine", 0.14);
  for (let i = 0; i < 14; i++) {
    setTimeout(() => {
      const drop = document.createElement("div");
      drop.className = "rain-drop";
      drop.textContent = "💧";
      drop.style.left = (6 + Math.random() * 88) + "%";
      fxLayer.appendChild(drop);
      setTimeout(() => drop.remove(), 1100);
    }, i * 50);
  }
  showMessage("Sssst! Cool, refreshing mist!");
  updateUI();
});

document.getElementById("btn-clean").addEventListener("click", () => {
  if (!state.started || !state.alive) return;
  const cleaned = state.dirtSpots.length;
  if (cleaned === 0) {
    playSound(360, "sine", 0.08);
    showMessage("The tank is already sparkling clean! ✨");
    return;
  }

  state.dirtSpots = [];
  state.frogs.forEach(f => {
    f.happiness = clamp(f.happiness + Math.min(15, cleaned * 3));
    f.health = clamp(f.health + Math.min(6, cleaned));
  });
  playSound(580, "triangle", 0.12);
  spawnFX("✨", 6);
  showMessage(`Scrubbed away ${cleaned} messy spots! Sparkling clean!`);
  updateUI();
});

document.getElementById("btn-play").addEventListener("click", () => {
  if (!state.started || !state.alive || Date.now() < playCooldownUntil) return;

  playCooldownUntil = Date.now() + 5000;
  const playBtn = document.getElementById("btn-play");
  playBtn.disabled = true;
  setTimeout(() => { playBtn.disabled = false; }, 5000);

  const active = state.frogs[state.selectedFrog] || state.frogs[0];
  if (active.stage === 0) {
    active.happiness = clamp(active.happiness + 18);
    playSound(480, "sine", 0.12);
    spawnFX("🎵", 4, active.x);
    showMessage(`You sang a gentle lullaby to ${active.name}'s egg!`);
    updateUI();
    return;
  }

  const [minX, maxX] = getZoneRange(active, false);
  const toyX = minX + Math.random() * (maxX - minX);
  const isAq = STAGES[active.stage].needsAquatic;
  const toy = document.createElement("div");
  toy.className = "tank-toy";
  toy.textContent = isAq ? "🫧" : "🔴";
  toy.style.left = toyX + "%";
  toy.style.bottom = "520px";
  fxLayer.appendChild(toy);
  requestAnimationFrame(() => { toy.style.bottom = isAq ? "160px" : (getGroundHeightAt(toyX) + 8) + "px"; });

  state.frogs.forEach((f, idx) => {
    if (f.stage > 0) {
      f.burrowed = false;
      moveFrog(idx, Math.max(10, Math.min(90, toyX + (idx * 10 - 5))));
    }
  });

  setTimeout(() => {
    toy.remove();
    state.frogs.forEach(f => {
      f.happiness = clamp(f.happiness + 16);
      f.hunger = clamp(f.hunger - 4);
    });
    playSound(620, "triangle", 0.14);
    spawnFX("❤️", 4, toyX);
    showMessage("Boop! Playtime was a huge hit!");
    updateUI();
  }, 1000);
});

// --- UPDATE UI ---
function updateUI() {
  const h = state.habitat;
  const activeIdx = state.frogs[state.selectedFrog] ? state.selectedFrog : 0;
  const activeFrog = state.frogs[activeIdx];
  const activeStage = STAGES[activeFrog.stage];

  document.querySelectorAll("#group-gender .pill-btn").forEach(b => b.classList.toggle("active", b.dataset.val === state.frogs[0].gender));
  ["waterType", "substrate", "groundLevel"].forEach(key => {
    document.querySelectorAll(`#group-${key} .pill-btn`).forEach(b => b.classList.toggle("active", b.dataset.val === h[key]));
  });

  Object.entries(SLIDER_OPTIONS).forEach(([key, opts]) => {
    const idx = opts.findIndex(o => o.val === h[key]);
    const slider = document.getElementById(`slider-${key}`);
    const lbl = document.getElementById(`lbl-${key}`);
    if (idx >= 0) { slider.value = idx; lbl.textContent = opts[idx].label; }
    else lbl.textContent = "Not set";
  });

  const levelClass = h.waterLevel ? `water-${h.waterLevel}` : "water-none";
  const tempClass = h.waterTemp ? `wtemp-${h.waterTemp}` : "";
  const saltClass = h.waterType === "salt" ? "water-salt" : "";
  waterLayer.className = `water-layer ${levelClass} ${tempClass} ${saltClass}`.trim();
  lightOverlay.className = h.light ? `light-overlay light-${h.light}` : "light-overlay";
  substrateLayer.className = `substrate-layer sub-${h.substrate || "soil"} ground-${h.groundLevel || "slope"}`;

  renderDecorIfChanged();
  renderDecorToggles();
  renderDirt();
  renderClutch();
  renderChatterLog();

  document.getElementById("setup-gender-row").classList.toggle("hidden", state.started);
  const startBtn = document.getElementById("btn-start-game");
  startBtn.classList.toggle("hidden", state.started);
  const ready = isHabitatComplete();
  startBtn.disabled = !ready;
  startBtn.textContent = ready ? "🥚 Place Egg & Start!" : "Set all tank controls to start";

  document.getElementById("panel-stats").classList.toggle("hidden", !state.started);
  document.getElementById("panel-chatter").classList.toggle("hidden", !state.started);
  document.getElementById("habitat-report").classList.toggle("hidden", !state.started);
  document.getElementById("actions-bar").classList.toggle("disabled-bar", !state.started || !state.alive);
  document.getElementById("btn-trick").disabled = !state.started || !state.alive;
  document.getElementById("btn-open-add-frog").classList.toggle("hidden", !state.started || state.frogs.length >= 2);

  // Render Frog 1 & Frog 2 in the Tank
  frogEls.forEach(({ container, art }, idx) => {
    const f = state.frogs[idx];
    const visible = state.started && Boolean(f);
    container.classList.toggle("hidden", !visible);
    if (!visible) return;

    const mood = getFrogMood(idx);
    const inWater = isSpotInWater(f.x);
    const fGround = getGroundHeightAt(f.x);

    const artKey = `${f.stage}-${mood}-${f.hat}-${f.gender}`;
    if (art.dataset.artKey !== artKey) {
      art.dataset.artKey = artKey;
      art.innerHTML = getFrogSVG(f.stage, mood, f.hat, f.gender);
    }
    container.classList.toggle("angry", mood === "angry");
    container.classList.toggle("floating", inWater);
    container.classList.toggle("burrowed", f.burrowed && !inWater);
    container.classList.toggle("sick", f.health < 45);
    container.classList.toggle("selected-frog", state.frogs.length > 1 && idx === activeIdx);
    container.style.left = f.x + "%";

    if (inWater) {
      const waterTop = Math.max(95, (WATER_HEIGHT_PX[h.waterLevel] || 180) - 55);
      container.style.bottom = `${waterTop + idx * 14}px`;
    } else {
      container.style.bottom = f.burrowed ? `${Math.max(18, fGround - 36)}px` : `${fGround}px`;
    }
  });

  // Header Names
  document.getElementById("frog-name").textContent = state.frogs[0].name;
  document.getElementById("frog-gender-icon").textContent = state.frogs[0].gender === "girl" ? "♀️" : "♂️";
  const hasF2 = state.started && state.frogs.length > 1;
  document.getElementById("name-btn-2").classList.toggle("hidden", !hasF2);
  if (hasF2) {
    document.getElementById("frog2-name").textContent = state.frogs[1].name;
    document.getElementById("frog2-gender-icon").textContent = state.frogs[1].gender === "girl" ? "♀️" : "♂️";
  }

  // Stats Switcher Tabs & Live Mood Banner
  const tabsEl = document.getElementById("frog-stats-tabs");
  tabsEl.classList.toggle("hidden", !hasF2);
  if (hasF2) {
    tabsEl.innerHTML = "";
    state.frogs.forEach((f, idx) => {
      const needsHelp = f.health < 50 || f.hunger < 30 || f.humidity < 30;
      const btn = document.createElement("button");
      btn.className = `frog-tab-btn ${idx === activeIdx ? "active" : ""}`;
      btn.textContent = `${f.gender === "girl" ? "♀️" : "♂️"} ${f.name} ${needsHelp ? "⚠️" : ""}`;
      btn.addEventListener("click", () => { state.selectedFrog = idx; updateUI(); });
      tabsEl.appendChild(btn);
    });
  }

  const moodInfo = getMoodStatusText(activeIdx);
  const moodEl = document.getElementById("frog-mood-banner");
  moodEl.textContent = moodInfo.text;
  moodEl.className = `mood-banner ${moodInfo.cls}`.trim();

  // Active Frog Stage, Labels & Stat Bars
  if (state.started) {
    document.getElementById("stage-badge").textContent = `${activeFrog.name}: ${activeStage.name}`;
    document.getElementById("feed-label").textContent = activeStage.feedLabel;
    document.getElementById("mist-label").textContent = activeStage.mistLabel;
    document.getElementById("play-label").textContent = activeStage.playLabel;
    document.getElementById("stage-tip").textContent = activeStage.tip;
  } else {
    document.getElementById("stage-badge").textContent = "Setup: Build Habitat";
  }

  const growthDisplay = activeFrog.stage === STAGES.length - 1 ? 100 : activeFrog.growth;
  [["health", activeFrog.health], ["hunger", activeFrog.hunger], ["humidity", activeFrog.humidity], ["happiness", activeFrog.happiness], ["growth", growthDisplay]].forEach(([key, val]) => {
    const rounded = Math.round(val);
    const bar = document.getElementById(`bar-${key}`);
    bar.style.width = rounded + "%";
    bar.classList.toggle("bar-low", key !== "growth" && rounded < 30);
    document.getElementById(`val-${key}`).textContent = rounded + "%";
  });

  const healthTag = document.getElementById("health-status");
  healthTag.textContent = activeFrog.health < 45 ? "Sick!" : "Healthy";
  healthTag.className = `status-tag ${activeFrog.health < 45 ? "sick" : "healthy"}`;

  const { issues } = evaluateHabitat(activeFrog);
  const reportEl = document.getElementById("habitat-report");
  reportEl.className = issues.length > 0 ? "habitat-report warning" : "habitat-report";
  reportEl.innerHTML = issues.length > 0
    ? `<strong>⚠️ Issues for ${activeFrog.name}:</strong><br>• ` + issues.join("<br>• ")
    : `✅ <strong>Great habitat!</strong> ${activeFrog.name} feels right at home.`;

  document.getElementById("gameover-overlay").classList.toggle("hidden", state.alive);
  document.getElementById("death-reason").textContent = state.deathReason;
  document.getElementById("mute-btn").textContent = state.muted ? "🔇" : "🔊";
  saveState();
}

// --- SAVE, LOAD & RESET ---
function saveState() { localStorage.setItem("tomatoFrogSaveV5", JSON.stringify(state)); }
function loadState() {
  const saved = localStorage.getItem("tomatoFrogSaveV5");
  if (!saved) return structuredClone(DEFAULT_STATE);
  const parsed = JSON.parse(saved);
  const rawDecor = (parsed.habitat && Array.isArray(parsed.habitat.decor)) ? parsed.habitat.decor : [];
  const migratedDecor = rawDecor.map((d, i) => {
    if (typeof d === "string") {
      const meta = DECOR_OPTIONS.find(o => o.id === d) || { pos: { left: "50%", bottom: "120px" } };
      const savedPos = (parsed.habitat.decorPositions && parsed.habitat.decorPositions[d]) || meta.pos;
      return { uid: `d_mig_${i}_${d}`, type: d, left: savedPos.left, bottom: savedPos.bottom };
    }
    return d;
  });
  return {
    ...structuredClone(DEFAULT_STATE),
    ...parsed,
    frogs: Array.isArray(parsed.frogs) && parsed.frogs.length ? parsed.frogs : structuredClone(DEFAULT_STATE.frogs),
    dirtSpots: Array.isArray(parsed.dirtSpots) ? parsed.dirtSpots : [],
    speechHistory: Array.isArray(parsed.speechHistory) ? parsed.speechHistory : [],
    habitat: {
      ...DEFAULT_STATE.habitat,
      ...(parsed.habitat || {}),
      decor: migratedDecor,
      decorPositions: (parsed.habitat && parsed.habitat.decorPositions) || {}
    }
  };
}

function resetGame() {
  state = structuredClone(DEFAULT_STATE);
  angryUntil = [0, 0];
  lastDecorKey = "";
  showMessage("Choose Boy or Girl and set the tank controls, then place your egg!");
  updateUI();
}

document.getElementById("reset-btn").addEventListener("click", () => { if (confirm("Start over and rebuild your habitat?")) resetGame(); });
document.getElementById("btn-try-again").addEventListener("click", resetGame);
document.getElementById("mute-btn").addEventListener("click", () => { state.muted = !state.muted; updateUI(); });

// --- MAIN GAME LOOP (Every 3 seconds) ---
setInterval(() => {
  if (!state.started || !state.alive) return;
  const h = state.habitat;

  state.frogs.forEach((f, idx) => {
    const { healthDelta, happinessDelta, issues } = evaluateHabitat(f);
    const inWater = isSpotInWater(f.x);

    f.hunger = clamp(f.hunger - (0.9 + f.stage * 0.3));
    if (inWater) {
      f.humidity = clamp(f.humidity + 2.5);
    } else {
      let moistureDrain = f.burrowed ? 0.6 : 1.3;
      if (h.airTemp === "hot") moistureDrain += 1.5;
      if (h.light === "bright") moistureDrain += 0.8;
      if (h.waterLevel === "none") moistureDrain += 1.5;
      if (h.decor.some(d => d.type === "moss")) moistureDrain *= 0.6;
      f.humidity = clamp(f.humidity - moistureDrain);
    }

    const extraMood = (f.hunger < 30 || f.humidity < 30) ? -2 : 0;
    f.happiness = clamp(f.happiness - 0.7 + happinessDelta + extraMood);

    let extraHealthLoss = 0;
    if (f.hunger < 15) extraHealthLoss -= 3;
    if (f.humidity < 15) extraHealthLoss -= 3;
    f.health = clamp(f.health + healthDelta + extraHealthLoss);

    if (f.health <= 0) {
      state.alive = false;
      state.deathReason = issues.length > 0 ? `${f.name}: ${issues[0]}` : `${f.name} got too hungry or dry.`;
      playSound(180, "sawtooth", 0.35);
    } else if (f.health < 45 && issues.length > 0) {
      showMessage(`⚠️ ${f.name} is sick! ${issues[0]}`);
    } else if (f.health >= 70 && f.hunger >= 55 && f.humidity >= 55 && f.happiness >= 50) {
      growFrog(idx, 3.2);
    }
  });

  // Dirt splotches & poop
  if (state.dirtSpots.length < 20 && Math.random() < 0.25) {
    const hasLand = state.frogs.some(f => !STAGES[f.stage].needsAquatic);
    if (hasLand && Math.random() < 0.32) {
      const poopX = 48 + Math.random() * 38;
      state.dirtSpots.push({ id: Date.now() + Math.random(), type: "poop", x: poopX, y: getGroundHeightAt(poopX) - 10, emoji: "💩" });
    } else {
      state.dirtSpots.push({
        id: Date.now() + Math.random(),
        type: hasLand ? "splotch" : "algae",
        x: 6 + Math.random() * 84,
        y: 60 + Math.random() * 440,
        w: 24 + Math.round(Math.random() * 28),
        h: 18 + Math.round(Math.random() * 24),
        rot: Math.round(Math.random() * 360)
      });
    }
  }

  // Occasional Wild Bug Visitor (Click to zap with tongue!)
  if (Math.random() < 0.16 && !fxLayer.querySelector(".wild-bug") && state.frogs.some(f => f.stage >= 2)) {
    spawnWildBug();
  }

  // Magical Fireflies in Dim / Dark Light!
  if ((h.light === "dark" || h.light === "dim") && Math.random() < 0.45) {
    const ff = document.createElement("div");
    ff.className = "firefly";
    ff.style.left = (10 + Math.random() * 80) + "%";
    ff.style.bottom = (180 + Math.random() * 300) + "px";
    fxLayer.appendChild(ff);
    setTimeout(() => ff.remove(), 3500);
  }

  if (h.waterTemp === "boiling" && h.waterLevel !== "none") spawnFX("♨️", 2);
  if (h.waterTemp === "frozen" && h.waterLevel !== "none") spawnFX("❄️", 2);

  updateClutchTick();
  updateUI();
}, 3000);

// --- WILD BUG VISITOR (Selected Frog Zaps It With Its Tongue!) ---
function spawnWildBug() {
  const bug = document.createElement("div");
  bug.className = "wild-bug";
  bug.textContent = Math.random() < 0.5 ? "🪰" : "🦋";
  const bx = 42 + Math.random() * 46;
  bug.style.left = bx + "%";
  bug.style.bottom = (260 + Math.random() * 190) + "px";
  bug.title = "Tap to zap with your frog's tongue!";

  bug.addEventListener("click", (e) => {
    e.stopPropagation();
    let idx = state.selectedFrog;
    if (!state.frogs[idx] || state.frogs[idx].stage < 2) {
      idx = state.frogs.findIndex(f => f.stage >= 2);
    }
    if (idx === -1) return;

    const f = state.frogs[idx];
    f.burrowed = false;

    const tankRect = tankEl.getBoundingClientRect();
    const bugRect = bug.getBoundingClientRect();
    const targetX = (bugRect.left + bugRect.width / 2) - tankRect.left;
    const targetY = (bugRect.top + bugRect.height / 2) - tankRect.top;

    playSound(640, "triangle", 0.14);
    shootTongue(idx, targetX, targetY, () => {
      bug.remove();
      f.hunger = clamp(f.hunger + 14);
      f.happiness = clamp(f.happiness + 8);
      spawnFX("😋", 2, bx);
      showMessage(`${f.name}: "${getRandomLine(SPEECH_LINES.wildBug)}"`);
      updateUI();
    });
  });

  fxLayer.appendChild(bug);
  setTimeout(() => { if (bug.parentNode) bug.remove(); }, 8500);
}

// --- INTERACTIONS, SWIMMING, HILL BURROWING & TRICKS ---
tankEl.addEventListener("click", (e) => {
  if (!state.started || !state.alive || justDragged) return;
  if (e.target.closest(".frog-container, .dirt-spot, .dirt-splotch, .decor-item, .wild-bug, .gameover-overlay")) return;

  const rect = tankEl.getBoundingClientRect();
  const tapX = Math.max(10, Math.min(90, ((e.clientX - rect.left) / rect.width) * 100));
  const tappedWater = isSpotInWater(tapX);

  state.frogs.forEach((f, idx) => {
    if (f.stage === 0) return;
    if (STAGES[f.stage].needsAquatic && !tappedWater) return;
    f.burrowed = false;
    moveFrog(idx, Math.max(10, Math.min(90, tapX + idx * 8)));
  });

  playSound(tappedWater ? 340 : 490, "sine", 0.08);
  spawnFX(tappedWater ? "💦" : "👋", 1, tapX);
  const active = state.frogs[state.selectedFrog] || state.frogs[0];
  showMessage(`${active.name}: "${getRandomLine(tappedWater ? SPEECH_LINES.swimming : SPEECH_LINES.glassTap)}"`);
  updateUI();
});

function handleFrogPoke(idx) {
  const f = state.frogs[idx];
  if (!state.started || !state.alive || !f) return;

  state.selectedFrog = idx;
  f.burrowed = false;
  pokeCounts[idx]++;
  clearTimeout(pokeTimers[idx]);
  pokeTimers[idx] = setTimeout(() => { pokeCounts[idx] = 0; }, 3500);

  const { art } = frogEls[idx];
  if (pokeCounts[idx] >= 4) {
    angryUntil[idx] = Date.now() + 5000;
    f.happiness = clamp(f.happiness - 6);
    art.classList.add("puffed");
    playSound(140, "sawtooth", 0.22);
    spawnFX("💢", 3, f.x);
    showMessage(`HEY! Stop poking ${f.name}! *Puffs up angrily!*`);
    setTimeout(() => art.classList.remove("puffed"), 900);
    setTimeout(() => updateUI(), 5100);
    updateUI();
    return;
  }

  f.happiness = clamp(f.happiness + 4);
  if (f.stage >= 3) {
    art.classList.add("puffed");
    playSound(190, "triangle", 0.18);
    spawnFX("🍅", 2, f.x);
    showMessage(`Ribbit! ${f.name} puffed up like a plump tomato!`);
    setTimeout(() => art.classList.remove("puffed"), 500);
  } else if (f.stage === 0) {
    playSound(520, "sine", 0.1);
    spawnFX("🫧", 2, f.x);
    showMessage(`${f.name}'s egg wiggles gently!`);
  } else {
    const [minX, maxX] = getZoneRange(f, false);
    moveFrog(idx, minX + Math.random() * (maxX - minX));
    playSound(460, "sine", 0.12);
    spawnFX("❤️", 2, f.x);
    showMessage(`Boing! ${f.name} is zooming around!`);
  }
  updateUI();
}

frogEls[0].container.addEventListener("click", (e) => { e.stopPropagation(); handleFrogPoke(0); });
frogEls[1].container.addEventListener("click", (e) => { e.stopPropagation(); handleFrogPoke(1); });

// Autonomous Roaming
setInterval(() => {
  if (!state.started || !state.alive) return;
  const canDig = state.habitat.substrate === "soil" || state.habitat.substrate === "moss";

  state.frogs.forEach((f, idx) => {
    if (f.stage === 0 || f.health < 45) return;
    const isLand = !STAGES[f.stage].needsAquatic;
    const roll = Math.random();

    if (isLand && canDig && !isSpotInWater(f.x) && roll < 0.24) {
      f.burrowed = true;
      if (idx === state.selectedFrog) showMessage(`${f.name}: "${getRandomLine(SPEECH_LINES.burrowing)}"`);
    } else if (isLand && state.habitat.groundLevel === "slope" && state.habitat.waterLevel !== "none" && roll > 0.78) {
      f.burrowed = false;
      const [minX, maxX] = getZoneRange(f, true);
      moveFrog(idx, minX + Math.random() * (maxX - minX));
      if (idx === state.selectedFrog) showMessage(`${f.name}: "${getRandomLine(SPEECH_LINES.swimming)}"`);
    } else {
      f.burrowed = false;
      const [minX, maxX] = getZoneRange(f, false);
      moveFrog(idx, minX + Math.random() * (maxX - minX));
    }
  });
  updateUI();
}, 5500);

// Silly Trick Engine
function doSillyTrick() {
  if (!state.started || !state.alive) return;
  const idx = state.selectedFrog;
  const f = state.frogs[idx] || state.frogs[0];
  if (f.stage === 0) { playSound(500, "sine", 0.1); spawnFX("🥚", 3, f.x); showMessage(`${f.name} tried to do a backflip... but it's still an egg!`); return; }

  const { art } = frogEls[idx];
  f.burrowed = false;
  const trick = Math.floor(Math.random() * 6);
  if (trick === 0) {
    playSound(130, "sawtooth", 0.18); spawnFX("🫧", 3, f.x); spawnFX("💨", 2, f.x);
    showMessage(`*PFFFT!* ${f.name} tooted a bubble and blamed the driftwood!`);
  } else if (trick === 1 && !STAGES[f.stage].needsAquatic) {
    art.classList.add("pancake"); playSound(240, "sine", 0.15);
    showMessage(`${f.name} flattened into a Tomato Pancake. Do not disturb.`);
    setTimeout(() => art.classList.remove("pancake"), 3000);
  } else if (trick === 2) {
    const [minX, maxX] = getZoneRange(f, false);
    showMessage(`⚡ ZOOMIES! ${f.name} has way too much energy!`);
    moveFrog(idx, minX); setTimeout(() => moveFrog(idx, maxX), 450); setTimeout(() => moveFrog(idx, (minX + maxX) / 2), 900);
  } else if (trick === 3) {
    art.classList.remove("spin-trick"); void art.offsetWidth; art.classList.add("spin-trick");
    playSound(520, "triangle", 0.12); setTimeout(() => playSound(740, "triangle", 0.15), 180); spawnFX("🌟", 4, f.x);
    showMessage(`WHOA! ${f.name} did a 360° Tomato Flip! 10/10!`);
  } else if (trick === 4) {
    art.classList.add("drama-faint"); playSound(280, "sine", 0.12); setTimeout(() => playSound(180, "sine", 0.25), 140); spawnFX("🎭", 2, f.x);
    showMessage(`${f.name} dramatically fainted! "Bring crickets to revive me..."`);
    setTimeout(() => art.classList.remove("drama-faint"), 2800);
  } else {
    art.classList.remove("wiggle-dance"); void art.offsetWidth; art.classList.add("wiggle-dance");
    playSound(392, "triangle", 0.16); setTimeout(() => playSound(494, "triangle", 0.16), 180); setTimeout(() => playSound(587, "triangle", 0.28), 360); spawnFX("🎵", 5, f.x);
    showMessage(`🎶 "RIBBIT-AAAAH!" ${f.name} is singing frog opera!`);
  }
}

document.getElementById("btn-trick").addEventListener("click", () => {
  const f = state.frogs[state.selectedFrog];
  if (f) f.happiness = clamp(f.happiness + 3);
  doSillyTrick();
  updateUI();
});

// Rename Frog 1 & Frog 2
function renameFrog(idx) {
  const f = state.frogs[idx];
  if (!f) return;
  const newName = prompt("What would you like to name your tomato frog?", f.name);
  if (!newName || !newName.trim()) return;
  f.name = newName.trim().slice(0, 16);
  const lower = f.name.toLowerCase();
  if (lower.includes("king") || lower.includes("queen")) f.hat = "crown";
  else if (lower.includes("cool") || lower.includes("rad")) f.hat = "shades";
  showMessage(`Say hello to ${f.name}! 🍅`);
  playSound(520, "triangle", 0.14);
  updateUI();
}
document.getElementById("name-btn").addEventListener("click", () => renameFrog(0));
document.getElementById("name-btn-2").addEventListener("click", () => renameFrog(1));

// Periodic Chatter (Directly Tied to Selected Frog's Stats!)
setInterval(() => {
  if (!state.started || !state.alive) return;
  const f = state.frogs[state.selectedFrog] || state.frogs[0];
  if (f.health < 45 || Date.now() < angryUntil[state.selectedFrog]) return;
  if (state.dirtSpots.length >= 10) return showMessage(`${f.name}: "${getRandomLine(SPEECH_LINES.dirty)}"`);
  if (f.humidity < 35) return showMessage(`${f.name}: "${getRandomLine(SPEECH_LINES.dry)}"`);
  if (f.hunger < 35) return showMessage(`${f.name}: "${getRandomLine(SPEECH_LINES.hungry)}"`);
  if (f.health >= 85 && f.happiness >= 80 && Math.random() < 0.25) {
    return showMessage(`${f.name}: "${getRandomLine(SPEECH_LINES.thriving)}"`);
  }
  if (state.frogs.length > 1 && Math.random() < 0.32) {
    return showMessage(getRandomLine(SPEECH_LINES.twoFrogs).replace("{f1}", state.frogs[0].name).replace("{f2}", state.frogs[1].name));
  }
  if (f.stage >= 1 && Math.random() < 0.3) return doSillyTrick();
  showMessage(`${f.name}: "${getRandomLine(SPEECH_LINES.idle[f.stage])}"`);
}, 8000);

// Easter Egg 1: Tap the tomato in the title 5 times -> TOMATO PARTY PARADE!
let tomatoTaps = 0;
document.getElementById("secret-tomato").addEventListener("click", () => {
  tomatoTaps++;
  playSound(400 + tomatoTaps * 60, "sine", 0.08);
  if (tomatoTaps === 5) {
    tomatoTaps = 0;
    state.frogs.forEach(f => { f.happiness = clamp(f.happiness + 15); });
    launchTomatoParty();
    updateUI();
  }
});

function launchTomatoParty() {
  showMessage("🎉🎩 SECRET FOUND: FANCY TOMATO FROG PARTY!! 🎈🎊");

  // Festive synth fanfare
  [523, 659, 784, 1046].forEach((freq, i) => {
    setTimeout(() => playSound(freq, "triangle", 0.16), i * 110);
  });

  const colors = ["#ff6b6b", "#ffd43b", "#4dabf7", "#51cf66", "#cc5de8", "#ff922b"];

  // 1. Rain colorful confetti!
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

  // 2. Parade of dancing Tomato Frogs in Top Hats with Balloons!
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

// =========================================================
// BREEDING CLUTCH (RARE!) & HILARIOUS FROGLET SCREEN SWARM
// =========================================================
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

  // Much less frequent: 3% chance per tick + 3-minute cooldown after each swarm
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
      state.nextClutchAt = Date.now() + 180000; // 3-minute cooldown
      launchFrogletSwarm();
    }
  }
}

function launchFrogletSwarm() {
  showMessage("🐸💨 FROGLET SWARM!! The babies grew legs and are escaping everywhere!!");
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

// --- BOOT GAME ---
setupHabitatControls();
startSnailLoop();
updateUI();