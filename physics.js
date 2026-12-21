// =========================================================
// PHYSICS.JS — 60FPS GRAVITY, PARABOLIC HOPS & BUOYANCY
// =========================================================

const frogPhysics = [
  { x: 22, y: 100, vx: 0, vy: 0, targetX: 22, onGround: false, wasInWater: false, hopCooldown: 0, ready: false },
  { x: 28, y: 100, vx: 0, vy: 0, targetX: 28, onGround: false, wasInWater: false, hopCooldown: 0, ready: false }
];

const GRAVITY = 0.55;

// Called by script.js whenever a frog wants to hop/swim somewhere
function moveFrog(idx, targetX) {
  const f = state.frogs[idx];
  const p = frogPhysics[idx];
  if (!f || !p) return;

  p.targetX = Math.max(8, Math.min(92, targetX));
  p.hopCooldown = 0; // React immediately to clicks/food!
  frogEls[idx].art.classList.toggle("facing-left", p.targetX < p.x);
}

// Reset physics positions (used on game reset)
function resetFrogPhysics() {
  frogPhysics.forEach(p => { p.ready = false; p.vx = 0; p.vy = 0; });
}

function triggerLandingSquash(idx) {
  const art = frogEls[idx].art;
  art.classList.remove("land-squash");
  void art.offsetWidth;
  art.classList.add("land-squash");
}

function startPhysicsLoop() {
  function step() {
    if (state.started && state.alive) {
      const waterY = WATER_HEIGHT_PX[state.habitat.waterLevel] || 0;

      state.frogs.forEach((f, idx) => {
        const p = frogPhysics[idx];
        const { container, art } = frogEls[idx];
        if (!p || !container) return;

        // Initialize position on first frame
        if (!p.ready) {
          p.x = f.x;
          p.targetX = f.x;
          p.y = isSpotInWater(f.x) ? Math.max(95, waterY - 55) : getGroundHeightAt(f.x);
          p.ready = true;
        }

        const groundY = getGroundHeightAt(p.x);
        const isAq = STAGES[f.stage].needsAquatic;
        const inWater = waterY > p.y + 18;

        // Splash effect when jumping into the pond!
        if (!p.wasInWater && inWater && p.vy < -2.5) {
          playSound(340, "sine", 0.14);
          spawnFX("💦", 3, p.x);
        }
        p.wasInWater = inWater;

        // 1. BURROWED IN THE HILL
        if (f.burrowed && !inWater) {
          p.vx = 0;
          p.vy = 0;
          p.y += (Math.max(18, groundY - 36) - p.y) * 0.2;
        }
        // 2. IN WATER (BUOYANCY + SWIMMING DRAG)
        else if (inWater) {
          p.onGround = false;
          const surfaceTarget = Math.max(groundY + 12, waterY - 52 + (idx * 10));
          // Buoyancy gently pulls frog toward the water surface
          p.vy += (surfaceTarget - p.y) * 0.035;
          p.vy *= 0.88; // Water resistance

          const dx = p.targetX - p.x;
          if (Math.abs(dx) > 1.5) {
            p.vx += Math.sign(dx) * (isAq ? 0.045 : 0.06);
            art.classList.toggle("facing-left", dx < 0);
          }
          p.vx *= 0.90;

          // If a land frog wants to climb out onto the hill, give it a hop boost!
          if (!isAq && p.targetX > 45 && p.x > 30 && p.x < 55 && p.hopCooldown <= 0) {
            p.vy = 11.5;
            p.vx = 0.55;
            p.hopCooldown = 35;
          }

          p.x += p.vx;
          p.y += p.vy;
          if (p.y < groundY) { p.y = groundY; p.vy = Math.max(0, p.vy); }
        }
        // 3. ON LAND OR AIRBORNE (GRAVITY + PARABOLIC HOPS)
        else {
          if (p.hopCooldown > 0) p.hopCooldown--;

          const dx = p.targetX - p.x;
          if (p.onGround && Math.abs(dx) > 3 && p.hopCooldown <= 0 && f.stage > 0) {
            // Launch a natural parabolic hop!
            const hopStrength = Math.min(1, Math.abs(dx) / 18);
            p.vx = Math.sign(dx) * (0.28 + hopStrength * 0.42);
            p.vy = 7.5 + hopStrength * 5.5;
            p.onGround = false;
            p.hopCooldown = 16 + Math.floor(Math.random() * 14);
            art.classList.toggle("facing-left", dx < 0);

            // Kick legs on takeoff
            container.classList.remove("hop");
            void container.offsetWidth;
            container.classList.add("hop");
          }

          // Apply gravity & movement
          p.vy -= GRAVITY;
          p.x += p.vx;
          p.y += p.vy;

          // Ground collision & landing squash
          const newGroundY = getGroundHeightAt(p.x);
          if (p.y <= newGroundY) {
            if (!p.onGround && p.vy < -3.5) {
              triggerLandingSquash(idx);
            }
            p.y = newGroundY;
            p.vy = 0;
            p.vx *= 0.55; // Ground friction
            if (Math.abs(p.vx) < 0.02) p.vx = 0;
            p.onGround = true;
          }
        }

        // 4. TANK GLASS WALL BOUNCE
        if (p.x < 8) { p.x = 8; p.vx = Math.abs(p.vx) * 0.5; }
        if (p.x > 92) { p.x = 92; p.vx = -Math.abs(p.vx) * 0.5; }

        // Sync back to game state & DOM
        f.x = p.x;
        container.style.left = p.x.toFixed(2) + "%";
        container.style.bottom = Math.round(p.y) + "px";
        container.classList.toggle("floating", inWater);
      });
    }
    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}