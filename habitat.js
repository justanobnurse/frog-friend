// =========================================================
// HABITAT.JS — SLOPED GROUND, PER-FROG BIOLOGY & SNAIL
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

  if (state.dirtSpots.length >= 16) {
    healthDelta -= 3;
    happinessDelta -= 3;
    issues.push("The tank is super dirty! Swipe over the grime or press Clean.");
  } else if (state.dirtSpots.length >= 10) {
    happinessDelta -= 1.5;
    issues.push("Dirt is building up—swipe across the glass to scrub it!");
  }

  if (h.decor.includes("moss")) happinessDelta += 1;
  if (h.decor.includes("hide")) happinessDelta += 1.5;
  if (issues.length === 0) healthDelta += 3;

  return { healthDelta, happinessDelta, issues };
}

// --- SLIDERS, PILLS, SWIPE-SCRUB & DRAGGABLE DECOR ---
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
    state.habitat.decorPositions[activeDrag.id] = { left: activeDrag.el.style.left, bottom: activeDrag.el.style.bottom };
    activeDrag = null;
    saveState();
    setTimeout(() => { justDragged = false; }, 50);
  });
}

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

// --- CRAWLING TANK SNAIL & SLIME TRAIL ---
function startSnailLoop() {
  setInterval(() => {
    if (!state.started || !state.alive || !state.habitat.decor.includes("snail")) return;
    if (activeDrag && activeDrag.id === "snail") return;

    const snailEl = decorLayer.querySelector('.decor-item[data-id="snail"]');
    if (!snailEl) return;
    snailEl.classList.add("snail-crawl");

    const curX = parseFloat(snailEl.style.left) || 46;
    const curY = parseFloat(snailEl.style.bottom) || 72;

    if (state.dirtSpots.length < 20 && Math.random() < 0.65) {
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
    const nextY = Math.max(55, Math.min(430, curY + (Math.random() * 90 - 45)));

    snailEl.style.transform = nextX > curX ? "scaleX(-1)" : "scaleX(1)";
    snailEl.style.left = nextX.toFixed(1) + "%";
    snailEl.style.bottom = Math.round(nextY) + "px";

    state.habitat.decorPositions.snail = { left: snailEl.style.left, bottom: snailEl.style.bottom };
    saveState();
  }, 4500);
}