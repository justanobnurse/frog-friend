// =========================================================
// HABITAT.JS — SLOPED GROUND, MULTI-DECOR, BIOLOGY & SNAILS
// =========================================================

let lastDecorKey = "";
let activeDrag = null;
let justDragged = false;
let isScrubbing = false;

const WATER_HEIGHT_PX = { none: 0, shallow: 90, moderate: 204, full: 330, overflowing: 510 };

function isHabitatComplete() {
  const h = state.habitat;
  return Boolean(h.waterType && h.substrate && h.groundLevel && h.waterLevel && h.waterTemp && h.airTemp && h.light);
}

// Exact ground height (px from tank bottom) at any horizontal %
function getGroundHeightAt(xPct) {
  const level = state.habitat.groundLevel || "slope";
  if (level === "low") return 46;
  if (level === "medium") return 78;
  if (level === "deep") return 130;

  // Paludarium Slope: Left side is low pond, right side is dry hill
  if (xPct <= 32) return 48;
  if (xPct >= 74) return 232;
  const ratio = (xPct - 32) / (74 - 32);
  return Math.round(48 + ratio * (232 - 48));
}

// True if a given horizontal spot is underwater
function isSpotInWater(xPct) {
  const waterY = WATER_HEIGHT_PX[state.habitat.waterLevel] || 0;
  return waterY > getGroundHeightAt(xPct) + 18;
}

// --- PER-FROG HABITAT EVALUATION ---
function evaluateHabitat(frog) {
  const h = state.habitat;
  const stage = STAGES[frog.stage];
  const isSlope = h.groundLevel === "slope";
  let healthDelta = 0;
  let happinessDelta = 0;
  const issues = [];

  if (h.waterType === "salt" && h.waterLevel !== "none") {
    healthDelta -= 8;
    issues.push("Saltwater hurts amphibians! Switch to Freshwater.");
  }

  if (isSlope) {
    if (h.waterLevel === "none") {
      healthDelta -= 8;
      issues.push("Add Moderate water so the pond side fills up!");
    } else if (h.waterLevel === "overflowing") {
      healthDelta -= 5;
      issues.push("Tank is overflowing—even the hill is underwater!");
    } else if (h.waterLevel === "shallow" && stage.needsAquatic) {
      healthDelta -= 3;
      issues.push(`${frog.name} needs Moderate water to swim.`);
    } else {
      happinessDelta += 1.5;
    }
  } else if (stage.needsAquatic) {
    if (h.waterLevel === "none") { healthDelta -= 12; issues.push(`${frog.name} cannot survive without water!`); }
    else if (h.waterLevel === "shallow") { healthDelta -= 3; issues.push(`Water is too shallow for ${frog.name}.`); }
    else if (h.waterLevel === "overflowing") { happinessDelta -= 3; issues.push("Tank is overflowing!"); }
  } else {
    if (h.waterLevel === "full" || h.waterLevel === "overflowing") { healthDelta -= 9; issues.push(`Water is too deep for ${frog.name}! Try Shallow or Slope.`); }
    else if (h.waterLevel === "moderate") { healthDelta -= 3; issues.push(`Water is a bit deep for ${frog.name}—try Shallow or Slope.`); }
    else if (h.waterLevel === "none") { healthDelta -= 4; issues.push("No water dish! Your frog is drying out."); }
  }

  if (!stage.needsAquatic) {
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

  // Very forgiving dirt: frogs complain first, health only drops once tank turns murky green!
  if (state.dirtSpots.length >= 30) {
    healthDelta -= 2.5;
    happinessDelta -= 3;
    issues.push("The tank has turned murky green! Clean it before the frogs get sick.");
  } else if (state.dirtSpots.length >= 20) {
    happinessDelta -= 1;
    issues.push("Algae & grime are starting to tint the tank green—give it a scrub soon!");
  }

  if (h.decor.some(d => d.type === "moss")) happinessDelta += 1;
  if (h.decor.some(d => d.type === "hide")) happinessDelta += 1.5;
  if (issues.length === 0) healthDelta += 3;

  return { healthDelta, happinessDelta, issues };
}

// --- SLIDERS, PILLS, SWIPE-SCRUB, INTERACTIVE DECOR & BUBBLES ---
function setupHabitatControls() {
  document.getElementById("group-gender").addEventListener("click", (e) => {
    const btn = e.target.closest(".pill-btn");
    if (!btn) return;
    state.frogs[0].gender = btn.dataset.val;
    playSound(480, "sine", 0.08);
    updateUI();
  });

  ["waterType", "substrate", "groundLevel"].forEach(key => {
    document.getElementById(`group-${key}`).addEventListener("click", (e) => {
      const btn = e.target.closest(".pill-btn");
      if (!btn) return;
      state.habitat[key] = btn.dataset.val;
      playSound(440, "sine", 0.08);
      if (key === "groundLevel") spawnFX("⛰️", 2);
      if (key === "substrate") spawnFX("🌿", 2);
      updateUI();
    });
  });

  Object.keys(SLIDER_OPTIONS).forEach(key => {
    const slider = document.getElementById(`slider-${key}`);
    const applySlider = () => {
      const val = SLIDER_OPTIONS[key][Number(slider.value)].val;
      state.habitat[key] = val;
      playSound(380 + Number(slider.value) * 35, "sine", 0.06);

      if (key === "waterLevel" && val !== "none") spawnFX("💦", 2, 24);
      if (key === "waterTemp" && (val === "boiling" || val === "hot")) spawnFX("♨️", 2, 24);
      if (key === "waterTemp" && (val === "frozen" || val === "cold")) spawnFX("❄️", 2, 24);
      if (key === "light" && val === "bright") spawnFX("☀️", 2, 50);
      if (key === "light" && val === "dark") spawnFX("🌙", 2, 50);
      updateUI();
    };
    slider.addEventListener("input", applySlider);
    slider.addEventListener("pointerdown", () => { if (!state.habitat[key]) applySlider(); });
  });

  tankEl.addEventListener("pointerdown", () => { isScrubbing = true; });
  window.addEventListener("pointerup", () => { isScrubbing = false; });

  // Drag & Drop for Multi-Item Decor
  decorLayer.addEventListener("pointerdown", (e) => {
    if (e.button === 2) return; // Ignore right-click
    const el = e.target.closest(".decor-item");
    if (!el) return;
    e.stopPropagation();
    justDragged = false;
    activeDrag = { el, uid: el.dataset.uid, startX: e.clientX, startY: e.clientY };
    el.classList.add("dragging");
  });

  window.addEventListener("pointermove", (e) => {
    if (!activeDrag) return;
    if (Math.abs(e.clientX - activeDrag.startX) > 5 || Math.abs(e.clientY - activeDrag.startY) > 5) justDragged = true;
    const rect = tankEl.getBoundingClientRect();
    const xPct = Math.max(4, Math.min(90, ((e.clientX - rect.left) / rect.width) * 100));
    const yPx = Math.max(30, Math.min(rect.height - 65, rect.bottom - e.clientY));
    activeDrag.el.style.left = xPct.toFixed(1) + "%";
    activeDrag.el.style.bottom = Math.round(yPx) + "px";
  });

  window.addEventListener("pointerup", () => {
    if (!activeDrag) return;
    activeDrag.el.classList.remove("dragging");
    const target = state.habitat.decor.find(d => d.uid === activeDrag.uid);
    if (target) {
      target.left = activeDrag.el.style.left;
      target.bottom = activeDrag.el.style.bottom;
    }
    activeDrag = null;
    saveState();
    setTimeout(() => { justDragged = false; }, 50);
  });

  // Right-Click to Remove a Single Decor Item
  decorLayer.addEventListener("contextmenu", (e) => {
    const el = e.target.closest(".decor-item");
    if (!el) return;
    e.preventDefault();
    e.stopPropagation();
    state.habitat.decor = state.habitat.decor.filter(d => d.uid !== el.dataset.uid);
    playSound(320, "sine", 0.08);
    updateUI();
  });

  // Interactive Decor Clicks (Each accessory does something fun!)
  decorLayer.addEventListener("click", (e) => {
    const el = e.target.closest(".decor-item");
    if (justDragged || !el || !state.started) return;
    e.stopPropagation();

    const id = el.dataset.type;
    const xPct = parseFloat(el.style.left) || 50;

    if (id === "mushrooms") {
      el.classList.toggle("shroom-glow");
      const glowing = el.classList.contains("shroom-glow");
      playSound(glowing ? 660 : 420, "sine", 0.14);
      spawnFX("✨", 3, xPct);
      showMessage(glowing ? "🍄 The Glow Shrooms lit up the tank!" : "🍄 Glow Shrooms dimmed.");
    } else if (id === "hide") {
      el.classList.add("hide-peek");
      playSound(320, "triangle", 0.1);
      showMessage("🥥 *Knock knock!* Mysterious glowing eyes peeked out of the Coconut Hide!");
      unlockSticker("coconut_knock");
      setTimeout(() => el.classList.remove("hide-peek"), 2400);
    } else if (id === "fern" || id === "moss") {
      el.classList.remove("decor-rustle");
      void el.offsetWidth;
      el.classList.add("decor-rustle");
      state.frogs.forEach(f => { f.humidity = clamp(f.humidity + 3); });
      playSound(480, "sine", 0.08);
      spawnFX("💧", 3, xPct);
      showMessage(`🌿 You shook fresh dew drops off the ${id === "fern" ? "Tropical Fern" : "Soft Moss"}!`);
      updateUI();
    } else if (id === "lily") {
      el.classList.remove("decor-rustle");
      void el.offsetWidth;
      el.classList.add("decor-rustle");
      playSound(360, "sine", 0.12);
      spawnFX("💦", 3, xPct);
      showMessage("🪷 *Splish!* The Lily Pad bobbed across the pond!");
    } else if (id === "snail") {
      el.classList.add("snail-shy");
      playSound(290, "sine", 0.1);
      showMessage("🐌 *Boop!* The Tank Snail ducked into its shell!");
      unlockSticker("snail_boop");
      setTimeout(() => el.classList.remove("snail-shy"), 2200);
    } else if (id === "castle") {
      state.frogs.forEach(f => { f.happiness = clamp(f.happiness + 4); });
      playSound(587, "triangle", 0.16);
      spawnFX("👑", 3, xPct);
      showMessage("🏰 Royal fanfare from the Mini Castle! The frogs feel extra fancy!");
      updateUI();
    } else if (id === "wood" || id === "rocks") {
      el.classList.remove("decor-rustle");
      void el.offsetWidth;
      el.classList.add("decor-rustle");
      const roll = Math.random();
      if (roll < 0.35) {
        state.frogs.forEach(f => { f.happiness = clamp(f.happiness + 10); });
        playSound(700, "triangle", 0.16);
        spawnFX("🪲", 3, xPct);
        showMessage("✨ SECRET: You found a shiny Golden Beetle hiding underneath!");
        unlockSticker("beetle");
        updateUI();
      } else if (roll < 0.65 && typeof spawnWildBug === "function") {
        playSound(520, "sine", 0.1);
        spawnWildBug();
        showMessage("🪰 Whoa! You flushed out a wild bug—tap it to zap it!");
      } else {
        playSound(300, "sine", 0.08);
        spawnFX("👀", 1, xPct);
      }
    }
  });

  // Ambient Rising Pond Bubbles
  setInterval(() => {
    if (!state.started || state.habitat.waterLevel === "none" || state.habitat.waterTemp === "frozen") return;
    if (Math.random() < 0.6) {
      const b = document.createElement("div");
      b.className = "water-bubble";
      const size = 6 + Math.round(Math.random() * 10);
      b.style.width = size + "px";
      b.style.height = size + "px";
      b.style.left = (6 + Math.random() * (state.habitat.groundLevel === "slope" ? 28 : 84)) + "%";
      fxLayer.appendChild(b);
      setTimeout(() => b.remove(), 3200);
    }
  }, 1600);
}

// --- MULTI-ITEM DECOR TOGGLES (+ ADD MULTIPLE, CLEAR ALL) ---
function renderDecorToggles() {
  const container = document.getElementById("decor-toggles");
  container.innerHTML = "";

  DECOR_OPTIONS.forEach(item => {
    const count = state.habitat.decor.filter(d => d.type === item.id).length;
    const btn = document.createElement("button");
    btn.className = `decor-chip ${count > 0 ? "selected" : ""}`;
    btn.textContent = count > 0 ? `${item.emoji} ${item.name} (${count})` : `${item.emoji} ${item.name}`;
    btn.title = "Tap to add another to the tank!";

    btn.addEventListener("click", () => {
      const baseLeft = parseFloat(item.pos.left) || 50;
      const baseBottom = parseFloat(item.pos.bottom) || 120;
      const newLeft = Math.max(6, Math.min(86, baseLeft + (Math.random() * 18 - 9))).toFixed(1) + "%";
      const newBottom = Math.max(45, Math.min(380, baseBottom + (Math.random() * 30 - 15))).toFixed(0) + "px";

      state.habitat.decor.push({
        uid: "d_" + Date.now() + "_" + Math.floor(Math.random() * 9999),
        type: item.id,
        left: newLeft,
        bottom: newBottom
      });
      if (state.habitat.decor.length >= 5) unlockSticker("decorator");
      playSound(520, "triangle", 0.08);
      updateUI();
    });
    container.appendChild(btn);
  });

  if (state.habitat.decor.length > 0) {
    const clearBtn = document.createElement("button");
    clearBtn.className = "decor-clear-btn";
    clearBtn.textContent = "🗑️ Clear All";
    clearBtn.addEventListener("click", () => {
      state.habitat.decor = [];
      playSound(300, "sine", 0.1);
      updateUI();
    });
    container.appendChild(clearBtn);
  }
}

function renderDecorIfChanged() {
  const key = state.habitat.decor.map(d => d.uid).join(",");
  if (key === lastDecorKey) return;
  lastDecorKey = key;

  decorLayer.innerHTML = "";
  state.habitat.decor.forEach(item => {
    const meta = DECOR_OPTIONS.find(d => d.id === item.type);
    if (!meta) return;
    const el = document.createElement("div");
    el.className = "decor-item";
    el.innerHTML = getDecorSVG(item.type);
    el.dataset.uid = item.uid;
    el.dataset.type = item.type;
    el.title = `Tap to interact • Drag to move • Right-click to remove ${meta.name}`;
    el.style.left = item.left;
    el.style.bottom = item.bottom;
    if (item.type === "mushrooms" && (state.habitat.light === "dark" || state.habitat.light === "dim")) {
      el.classList.add("shroom-glow");
    }
    decorLayer.appendChild(el);
  });
}

function scrubSpot(spot) {
  state.dirtSpots = state.dirtSpots.filter(s => s.id !== spot.id);
  state.frogs.forEach(f => { f.happiness = clamp(f.happiness + 2); });
  playSound(680, "sine", 0.08);
  spawnFX("🫧", 2, spot.x);
  showMessage(spot.type === "slime" ? "Wiped away the snail slime! ✨" : "Scrubbed it clean! ✨");
  updateUI();
}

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
    el.title = "Click or swipe to scrub!";
    el.style.left = spot.x + "%";
    el.style.bottom = spot.y + "px";

    el.addEventListener("click", (e) => { e.stopPropagation(); scrubSpot(spot); });
    el.addEventListener("pointerenter", () => { if (isScrubbing && !activeDrag) scrubSpot(spot); });
    dirtLayer.appendChild(el);
  });
}

// --- CRAWLING TANK SNAILS (SUPPORTS MULTIPLE SNAILS!) ---
function startSnailLoop() {
  setInterval(() => {
    if (!state.started || !state.alive) return;
    const snails = decorLayer.querySelectorAll('.decor-item[data-type="snail"]');
    snails.forEach(snailEl => {
      const uid = snailEl.dataset.uid;
      if (activeDrag && activeDrag.uid === uid) return;

      snailEl.classList.add("snail-crawl");
      const curX = parseFloat(snailEl.style.left) || 46;
      const curY = parseFloat(snailEl.style.bottom) || 72;

      if (state.dirtSpots.length < 36 && Math.random() < 0.22) {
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

      const nextX = Math.max(8, Math.min(86, curX + (Math.random() * 36 - 18)));
      const nextY = Math.max(55, Math.min(460, curY + (Math.random() * 90 - 45)));

      snailEl.style.transform = nextX > curX ? "scaleX(-1)" : "scaleX(1)";
      snailEl.style.left = nextX.toFixed(1) + "%";
      snailEl.style.bottom = Math.round(nextY) + "px";

      const data = state.habitat.decor.find(d => d.uid === uid);
      if (data) { data.left = snailEl.style.left; data.bottom = snailEl.style.bottom; }
    });
    if (snails.length > 0) saveState();
  }, 4500);
}