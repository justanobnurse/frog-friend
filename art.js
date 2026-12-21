// =========================================================
// ART.JS — SOUND EFFECTS & ANIMATED LAYERED FROG SVG ART
// =========================================================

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

function getFrogSVG(stageIndex, mood = "happy", hat = "", gender = "boy") {
  const isGirl = gender === "girl";
  const adultBody = isGirl ? "#e03131" : "#f05a28";
  const adultShade = isGirl ? "#c92a2a" : "#d9480f";
  const adultLeg = isGirl ? "#b51d3b" : "#c8400c";

  // Animated Blinking Eyes Helper
  const getEyes = (cx, eyeY, spread, r, bodyColor) => {
    const lx = cx - spread;
    const rx = cx + spread;
    const lashes = isGirl ? `
      <line x1="${lx - r - 1}" y1="${eyeY - 5}" x2="${lx - r - 6}" y2="${eyeY - 9}" stroke="#212529" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="${rx + r + 1}" y1="${eyeY - 5}" x2="${rx + r + 6}" y2="${eyeY - 9}" stroke="#212529" stroke-width="2.2" stroke-linecap="round"/>
    ` : "";

    return `
      <g class="svg-eyes">
        <circle cx="${lx}" cy="${eyeY}" r="${r + 4}" fill="${bodyColor}"/>
        <circle cx="${rx}" cy="${eyeY}" r="${r + 4}" fill="${bodyColor}"/>
        <circle cx="${lx}" cy="${eyeY - 1}" r="${r}" fill="#ffffff"/>
        <circle cx="${rx}" cy="${eyeY - 1}" r="${r}" fill="#ffffff"/>
        <circle cx="${lx}" cy="${eyeY - 1}" r="${r * 0.55}" fill="#1a1a1a"/>
        <circle cx="${rx}" cy="${eyeY - 1}" r="${r * 0.55}" fill="#1a1a1a"/>
        <circle cx="${lx - 2.2}" cy="${eyeY - 3.2}" r="${r * 0.24}" fill="#ffffff"/>
        <circle cx="${rx - 2.2}" cy="${eyeY - 3.2}" r="${r * 0.24}" fill="#ffffff"/>
        <rect class="svg-eyelid" x="${lx - r - 1}" y="${eyeY - r - 2}" width="${r * 2 + 2}" height="${r * 2 + 2}" rx="${r}" fill="${bodyColor}"/>
        <rect class="svg-eyelid" x="${rx - r - 1}" y="${eyeY - r - 2}" width="${r * 2 + 2}" height="${r * 2 + 2}" rx="${r}" fill="${bodyColor}"/>
        ${lashes}
      </g>`;
  };

  // Expressive Mouths, Cheeks & Mood Extras
  const getFace = (cx, mouthY, eyeY, eyeSpread, strokeColor) => {
    let mouth = `<path d="M ${cx - 14} ${mouthY} Q ${cx} ${mouthY + 11} ${cx + 14} ${mouthY}" stroke="${strokeColor}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
    let cheeks = `<ellipse cx="${cx - eyeSpread - 6}" cy="${mouthY - 2}" rx="6" ry="3.5" fill="#ff8787" opacity="0.55"/>
                  <ellipse cx="${cx + eyeSpread + 6}" cy="${mouthY - 2}" rx="6" ry="3.5" fill="#ff8787" opacity="0.55"/>`;
    let extras = "";

    if (mood === "sad") {
      mouth = `<path d="M ${cx - 11} ${mouthY + 7} Q ${cx} ${mouthY - 4} ${cx + 11} ${mouthY + 7}" stroke="${strokeColor}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
      cheeks = "";
      extras = `<circle class="svg-tear" cx="${cx - eyeSpread - 5}" cy="${eyeY + 11}" r="3.8" fill="#4dabf7"/>`;
    } else if (mood === "angry") {
      mouth = `<path d="M ${cx - 11} ${mouthY + 5} Q ${cx} ${mouthY - 3} ${cx + 11} ${mouthY + 5}" stroke="${strokeColor}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
      cheeks = "";
      extras = `
        <line x1="${cx - eyeSpread - 9}" y1="${eyeY - 10}" x2="${cx - eyeSpread + 8}" y2="${eyeY - 3}" stroke="#212529" stroke-width="4.2" stroke-linecap="round"/>
        <line x1="${cx + eyeSpread + 9}" y1="${eyeY - 10}" x2="${cx + eyeSpread - 8}" y2="${eyeY - 3}" stroke="#212529" stroke-width="4.2" stroke-linecap="round"/>`;
    }
    return cheeks + mouth + extras;
  };

  // Hats & Accessories
  const getHat = (cx, topY) => {
    if (hat === "crown") {
      return `<polygon points="${cx - 15},${topY + 9} ${cx - 11},${topY - 6} ${cx - 3},${topY + 2} ${cx},${topY - 10} ${cx + 3},${topY + 2} ${cx + 11},${topY - 6} ${cx + 15},${topY + 9}" fill="#ffd43b" stroke="#e67700" stroke-width="2.2"/>`;
    }
    if (hat === "shades") {
      return `
        <rect x="${cx - 28}" y="${topY + 13}" width="22" height="12" rx="3" fill="#212529"/>
        <rect x="${cx + 6}" y="${topY + 13}" width="22" height="12" rx="3" fill="#212529"/>
        <line x1="${cx - 6}" y1="${topY + 19}" x2="${cx + 6}" y2="${topY + 19}" stroke="#212529" stroke-width="3"/>`;
    }
    if (hat === "party") {
      return `
        <polygon points="${cx - 14},${topY + 9} ${cx},${topY - 16} ${cx + 14},${topY + 9}" fill="#ae3ec9" stroke="#7048e8" stroke-width="2"/>
        <circle cx="${cx}" cy="${topY - 17}" r="4" fill="#ffd43b"/>`;
    }
    if (hat === "flower") {
      return `
        <circle cx="${cx - 14}" cy="${topY + 2}" r="5" fill="#ff8787"/>
        <circle cx="${cx - 6}" cy="${topY + 2}" r="5" fill="#ff8787"/>
        <circle cx="${cx - 10}" cy="${topY - 2}" r="5" fill="#ff8787"/>
        <circle cx="${cx - 10}" cy="${topY + 6}" r="5" fill="#ff8787"/>
        <circle cx="${cx - 10}" cy="${topY + 2}" r="3.5" fill="#ffd43b"/>`;
    }
    return "";
  };

  switch (stageIndex) {
    case 0: // Stage 0: Pulsing Egg
      return `<svg width="78" height="78" viewBox="0 0 100 100">
        <g class="svg-breathe">
          <circle cx="50" cy="50" r="35" fill="rgba(255,255,255,0.52)" stroke="${isGirl ? "#ffdeeb" : "#fff"}" stroke-width="4"/>
          <circle class="svg-embryo" cx="50" cy="53" r="15" fill="${mood === "sad" ? "#6c757d" : "#343a40"}"/>
          <ellipse cx="38" cy="36" rx="8" ry="4" transform="rotate(-30 38 36)" fill="#ffffff" opacity="0.85"/>
        </g>
      </svg>`;

    case 1: // Stage 1: Swishing Tadpole
      return `<svg width="118" height="74" viewBox="0 0 150 85">
        <g class="svg-tail" style="transform-origin: 58px 42px;">
          <path d="M 55 42 Q 98 18 140 42 Q 98 66 55 42 Z" fill="#5c4033"/>
          <path d="M 62 42 Q 96 32 128 42 Q 96 52 62 42 Z" fill="#8d6e63" opacity="0.45"/>
        </g>
        <g class="svg-breathe" style="transform-origin: 45px 42px;">
          <ellipse cx="45" cy="42" rx="29" ry="21" fill="${isGirl ? "#7f5539" : "#6f4e37"}"/>
          <ellipse cx="38" cy="30" rx="12" ry="5" fill="#ffffff" opacity="0.22"/>
          <circle cx="32" cy="35" r="6" fill="#fff"/>
          <circle cx="30" cy="35" r="3.2" fill="#111"/>
          <circle cx="29" cy="33.5" r="1.2" fill="#fff"/>
          ${mood === "sad"
            ? `<path d="M 23 52 Q 32 45 41 52" stroke="#222" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="28" cy="43" r="2.8" fill="#4dabf7"/>`
            : mood === "angry"
            ? `<line x1="24" y1="26" x2="39" y2="30" stroke="#111" stroke-width="3.2"/><path d="M 24 50 L 39 48" stroke="#222" stroke-width="2.5" stroke-linecap="round"/>`
            : `<path d="M 24 48 Q 32 54 40 48" stroke="#222" stroke-width="2.5" fill="none" stroke-linecap="round"/>`}
        </g>
      </svg>`;

    case 2: // Stage 2: Froglet (Tucked Haunches + Wiggling Tail)
      const fBody = isGirl ? "#fd7e14" : "#f59e0b";
      return `<svg width="112" height="92" viewBox="0 0 130 105">
        <g class="svg-tail" style="transform-origin: 90px 68px;">
          <path d="M 88 66 Q 116 58 120 71 Q 104 81 86 76 Z" fill="#d97706"/>
        </g>
        <!-- Tucked Back Haunches -->
        <g class="svg-leg-left" style="transform-origin: 38px 72px;">
          <path d="M 40 62 C 20 62 18 82 32 84 L 22 86 C 18 86 18 90 24 90 L 40 88 Z" fill="#c2410c"/>
        </g>
        <g class="svg-leg-right" style="transform-origin: 82px 72px;">
          <path d="M 80 62 C 100 62 102 82 88 84 L 98 86 C 102 86 102 90 96 90 L 80 88 Z" fill="#c2410c"/>
        </g>
        <g class="svg-breathe" style="transform-origin: 60px 68px;">
          <ellipse cx="60" cy="60" rx="33" ry="25" fill="${fBody}"/>
          <ellipse class="svg-throat" cx="60" cy="70" rx="21" ry="12" fill="#fef3c7"/>
          <ellipse cx="48" cy="46" rx="14" ry="5" transform="rotate(-15 48 46)" fill="#ffffff" opacity="0.28"/>
          ${getEyes(60, 36, 16, 6, fBody)}
          ${getFace(60, 56, 36, 16, "#7c2d12")}
          ${getHat(60, 18)}
        </g>
      </svg>`;

    case 3: // Stage 3: Juvenile Tomato Frog (Natural Folded Legs)
      const jBody = isGirl ? "#fa5252" : "#ff6b35";
      return `<svg width="132" height="108" viewBox="0 0 150 120">
        <!-- Tucked Back Legs -->
        <g class="svg-leg-left" style="transform-origin: 42px 84px;">
          <path d="M 46 68 C 20 68 18 96 36 100 L 22 102 C 17 103 18 108 25 108 L 46 105 Z" fill="#c92a2a"/>
        </g>
        <g class="svg-leg-right" style="transform-origin: 108px 84px;">
          <path d="M 104 68 C 130 68 132 96 114 100 L 128 102 C 133 103 132 108 125 108 L 104 105 Z" fill="#c92a2a"/>
        </g>
        <g class="svg-breathe" style="transform-origin: 75px 80px;">
          <ellipse cx="75" cy="68" rx="45" ry="34" fill="${jBody}"/>
          <ellipse class="svg-throat" cx="75" cy="84" rx="29" ry="14" fill="#ffe8cc"/>
          <ellipse cx="58" cy="48" rx="18" ry="6" transform="rotate(-18 58 48)" fill="#ffffff" opacity="0.25"/>
          <ellipse cx="52" cy="96" rx="8" ry="5.5" fill="#c92a2a"/>
          <ellipse cx="98" cy="96" rx="8" ry="5.5" fill="#c92a2a"/>
          ${getEyes(75, 36, 21, 7, jBody)}
          ${getFace(75, 62, 36, 21, "#7f1d1d")}
          ${getHat(75, 16)}
        </g>
      </svg>`;

    default: // Stage 4: Adult Tomato Frog (Plump Tucked Haunches)
      return `<svg width="${isGirl ? 168 : 156}" height="${isGirl ? 136 : 126}" viewBox="0 0 176 140">
        <!-- Natural Folded Back Haunches & Flat Feet -->
        <g class="svg-leg-left" style="transform-origin: 48px 98px;">
          <path d="M 50 76 C 18 76 16 112 38 116 L 20 118 C 14 119 15 125 24 125 L 52 122 Z" fill="${adultLeg}"/>
        </g>
        <g class="svg-leg-right" style="transform-origin: 128px 98px;">
          <path d="M 126 76 C 158 76 160 112 138 116 L 156 118 C 162 119 161 125 152 125 L 124 122 Z" fill="${adultLeg}"/>
        </g>

        <g class="svg-breathe" style="transform-origin: 88px 92px;">
          <ellipse cx="88" cy="76" rx="58" ry="45" fill="${adultBody}"/>
          <path d="M 34 76 Q 40 95 56 102" stroke="${adultShade}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.45"/>
          <path d="M 142 76 Q 136 95 120 102" stroke="${adultShade}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.45"/>
          <ellipse class="svg-throat" cx="88" cy="96" rx="40" ry="18" fill="#fef08a"/>
          <ellipse cx="64" cy="50" rx="22" ry="8" transform="rotate(-18 64 50)" fill="#ffffff" opacity="0.28"/>
          <ellipse cx="58" cy="112" rx="10" ry="6.5" fill="${adultLeg}"/>
          <ellipse cx="118" cy="112" rx="10" ry="6.5" fill="${adultLeg}"/>
          ${getEyes(88, 36, 25, 8.5, adultBody)}
          ${getFace(88, 68, 36, 25, "#7f1d1d")}
          ${getHat(88, 13)}
        </g>
      </svg>`;
  }
}

// --- MINI BABY SVGs FOR EGG CLUTCH, TADPOLES & ESCAPING TOMATO FROGLETS ---
function getMiniBabySVG(type) {
  if (type === "egg") {
    return `<svg width="26" height="26" viewBox="0 0 100 100">
      <circle cx="50" cy="50" r="36" fill="rgba(255,255,255,0.6)" stroke="#ffffff" stroke-width="5"/>
      <circle cx="50" cy="53" r="16" fill="#343a40"/>
      <ellipse cx="38" cy="36" rx="9" ry="5" transform="rotate(-30 38 36)" fill="#ffffff" opacity="0.9"/>
    </svg>`;
  }
  if (type === "tadpole") {
    return `<svg width="42" height="26" viewBox="0 0 150 85">
      <g class="svg-tail" style="transform-origin: 58px 42px;">
        <path d="M 55 42 Q 98 18 140 42 Q 98 66 55 42 Z" fill="#5c4033"/>
      </g>
      <ellipse cx="45" cy="42" rx="29" ry="21" fill="#6f4e37"/>
      <circle cx="32" cy="35" r="6" fill="#fff"/>
      <circle cx="30" cy="35" r="3.2" fill="#111"/>
    </svg>`;
  }
  // Mini escaping Tomato Froglet!
  return `<svg width="52" height="44" viewBox="0 0 130 105">
    <path d="M 88 66 Q 114 60 118 71 Q 104 80 86 76 Z" fill="#d9480f"/>
    <path d="M 40 62 C 20 62 18 82 32 84 L 22 86 C 18 86 18 90 24 90 L 40 88 Z" fill="#c92a2a"/>
    <path d="M 80 62 C 100 62 102 82 88 84 L 98 86 C 102 86 102 90 96 90 L 80 88 Z" fill="#c92a2a"/>
    <ellipse cx="60" cy="60" rx="33" ry="25" fill="#ff6b35"/>
    <ellipse cx="60" cy="70" rx="21" ry="11" fill="#fef08a"/>
    <circle cx="44" cy="36" r="10" fill="#ff6b35"/><circle cx="76" cy="36" r="10" fill="#ff6b35"/>
    <circle cx="44" cy="35" r="6" fill="#fff"/><circle cx="76" cy="35" r="6" fill="#fff"/>
    <circle cx="44" cy="35" r="3.2" fill="#111"/><circle cx="76" cy="35" r="3.2" fill="#111"/>
    <path d="M 48 56 Q 60 65 72 56" stroke="#7f1d1d" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  </svg>`;
}

// =========================================================
// CUSTOM ILLUSTRATED TERRARIUM DECOR SVGs
// =========================================================
function getDecorSVG(id) {
  switch (id) {
    case "moss":
      return `<svg width="92" height="46" viewBox="0 0 110 55">
        <ellipse cx="32" cy="40" rx="28" ry="13" fill="#40c057"/>
        <ellipse cx="76" cy="41" rx="26" ry="12" fill="#2f9e44"/>
        <ellipse cx="55" cy="34" rx="34" ry="16" fill="#51cf66"/>
        <ellipse cx="48" cy="28" rx="18" ry="7" fill="#8ce99a" opacity="0.65"/>
        <circle cx="28" cy="34" r="3" fill="#b2f2bb"/>
        <circle cx="72" cy="32" r="3.5" fill="#b2f2bb"/>
        <path d="M 55 24 Q 52 14 46 14 M 55 24 Q 59 13 64 15" stroke="#2b8a3e" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      </svg>`;

    case "rocks":
      return `<svg width="88" height="54" viewBox="0 0 100 62">
        <ellipse cx="34" cy="44" rx="28" ry="15" fill="#868e96"/>
        <ellipse cx="30" cy="39" rx="18" ry="7" fill="#adb5bd" opacity="0.7"/>
        <ellipse cx="70" cy="46" rx="22" ry="13" fill="#6c757d"/>
        <ellipse cx="52" cy="30" rx="20" ry="14" fill="#adb5bd"/>
        <ellipse cx="48" cy="25" rx="11" ry="5" fill="#dee2e6" opacity="0.7"/>
      </svg>`;

    case "wood":
      return `<svg width="118" height="58" viewBox="0 0 130 65">
        <path d="M 10 52 Q 45 28 118 42 Q 124 48 114 56 Q 55 46 16 60 Z" fill="#79502d"/>
        <path d="M 58 37 Q 74 14 90 10 Q 95 14 88 20 Q 76 26 68 38 Z" fill="#6b4423"/>
        <path d="M 24 50 Q 58 36 105 46" stroke="#4a2e16" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.6"/>
        <ellipse cx="91" cy="11" rx="7" ry="4" transform="rotate(-25 91 11)" fill="#51cf66"/>
      </svg>`;

    case "fern":
      return `<svg width="96" height="106" viewBox="0 0 100 110">
        <g class="svg-sway" style="transform-origin: 50px 102px;">
          <path d="M 50 102 Q 25 65 10 38" stroke="#2b8a3e" stroke-width="4" fill="none" stroke-linecap="round"/>
          <path d="M 50 102 Q 48 52 50 14" stroke="#2f9e44" stroke-width="4.5" fill="none" stroke-linecap="round"/>
          <path d="M 50 102 Q 75 65 90 38" stroke="#2b8a3e" stroke-width="4" fill="none" stroke-linecap="round"/>
          <ellipse cx="26" cy="60" rx="14" ry="6" transform="rotate(-35 26 60)" fill="#40c057"/>
          <ellipse cx="18" cy="46" rx="12" ry="5" transform="rotate(-30 18 46)" fill="#51cf66"/>
          <ellipse cx="50" cy="48" rx="16" ry="7" fill="#40c057"/>
          <ellipse cx="50" cy="30" rx="13" ry="6" fill="#51cf66"/>
          <ellipse cx="50" cy="16" rx="8" ry="5" fill="#69db7c"/>
          <ellipse cx="74" cy="60" rx="14" ry="6" transform="rotate(35 74 60)" fill="#40c057"/>
          <ellipse cx="82" cy="46" rx="12" ry="5" transform="rotate(30 82 46)" fill="#51cf66"/>
        </g>
      </svg>`;

    case "hide":
      return `<svg width="102" height="72" viewBox="0 0 110 78">
        <path d="M 10 70 A 45 48 0 0 1 100 70 Z" fill="#7c4d2b"/>
        <path d="M 16 70 A 39 42 0 0 1 94 70 Z" fill="#8d5832"/>
        <path d="M 34 70 A 21 26 0 0 1 76 70 Z" fill="#2b1b12"/>
        <!-- Peek-a-boo eyes (shown when knocked!) -->
        <g class="hide-eyes">
          <circle cx="48" cy="58" r="3.5" fill="#ffe066"/>
          <circle cx="62" cy="58" r="3.5" fill="#ffe066"/>
        </g>
        <path d="M 28 36 Q 36 28 44 32 M 66 28 Q 78 32 82 40" stroke="#5c381e" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      </svg>`;

    case "mushrooms":
      return `<svg width="84" height="68" viewBox="0 0 95 76">
        <!-- Left small shroom -->
        <rect x="20" y="46" width="10" height="22" rx="4" fill="#f8f0fc"/>
        <path d="M 8 48 Q 25 22 42 48 Z" fill="#cc5de8"/>
        <circle cx="20" cy="38" r="3" fill="#fff"/>
        <circle cx="30" cy="42" r="2.2" fill="#fff"/>
        <!-- Center tall shroom -->
        <rect x="44" y="34" width="13" height="34" rx="5" fill="#fff4e6"/>
        <path d="M 26 38 Q 50 4 74 38 Z" fill="#3bc9db"/>
        <circle cx="44" cy="22" r="4" fill="#e3fafc"/>
        <circle cx="58" cy="28" r="3" fill="#e3fafc"/>
        <circle cx="38" cy="31" r="2.5" fill="#e3fafc"/>
        <!-- Right tiny shroom -->
        <rect x="68" y="52" width="8" height="16" rx="3" fill="#f8f0fc"/>
        <path d="M 59 54 Q 72 36 85 54 Z" fill="#ff6b6b"/>
        <circle cx="72" cy="47" r="2.4" fill="#fff"/>
      </svg>`;

    case "lily":
      return `<svg width="92" height="44" viewBox="0 0 105 50">
        <g class="svg-bob">
          <path d="M 52 30 L 94 22 A 44 16 0 1 1 88 18 Z" fill="#40c057"/>
          <path d="M 52 30 L 82 26 A 32 10 0 1 1 78 22 Z" fill="#51cf66" opacity="0.6"/>
          <!-- Pink Lotus Flower -->
          <ellipse cx="44" cy="20" rx="10" ry="6" transform="rotate(-20 44 20)" fill="#f783ac"/>
          <ellipse cx="60" cy="20" rx="10" ry="6" transform="rotate(20 60 20)" fill="#f783ac"/>
          <ellipse cx="52" cy="17" rx="7" ry="10" fill="#faa2c1"/>
          <circle cx="52" cy="20" r="4" fill="#ffd43b"/>
        </g>
      </svg>`;

    case "snail":
      return `<svg width="62" height="42" viewBox="0 0 74 50">
        <!-- Snail Body (faces left by default) -->
        <path class="snail-body" d="M 10 38 Q 34 30 66 38 Q 62 45 14 44 Q 6 43 10 38 Z" fill="#ffe8cc"/>
        <line class="snail-body" x1="15" y1="36" x2="9" y2="24" stroke="#f08c00" stroke-width="2.5" stroke-linecap="round"/>
        <line class="snail-body" x1="20" y1="35" x2="17" y2="23" stroke="#f08c00" stroke-width="2.5" stroke-linecap="round"/>
        <circle class="snail-body" cx="9" cy="23" r="2.5" fill="#212529"/>
        <circle class="snail-body" cx="17" cy="22" r="2.5" fill="#212529"/>
        <!-- Spiral Shell -->
        <circle cx="42" cy="26" r="16" fill="#d97706" stroke="#92400e" stroke-width="2.5"/>
        <path d="M 42 26 m -8 0 a 8 8 0 1 0 16 0 a 6 6 0 1 0 -12 0 a 3 3 0 1 0 6 0" stroke="#fef3c7" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      </svg>`;

    case "castle":
      return `<svg width="96" height="104" viewBox="0 0 105 115">
        <!-- Main Keep -->
        <rect x="22" y="42" width="60" height="65" fill="#adb5bd" stroke="#868e96" stroke-width="2"/>
        <!-- Left & Right Towers -->
        <rect x="12" y="26" width="22" height="81" fill="#ced4da" stroke="#868e96" stroke-width="2"/>
        <rect x="70" y="26" width="22" height="81" fill="#ced4da" stroke="#868e96" stroke-width="2"/>
        <!-- Battlements -->
        <rect x="10" y="20" width="8" height="8" fill="#ced4da"/><rect x="28" y="20" width="8" height="8" fill="#ced4da"/>
        <rect x="68" y="20" width="8" height="8" fill="#ced4da"/><rect x="86" y="20" width="8" height="8" fill="#ced4da"/>
        <!-- Arched Gate -->
        <path d="M 38 107 L 38 74 A 14 14 0 0 1 66 74 L 66 107 Z" fill="#495057"/>
        <!-- Windows -->
        <rect x="19" y="42" width="8" height="12" rx="4" fill="#495057"/>
        <rect x="77" y="42" width="8" height="12" rx="4" fill="#495057"/>
        <!-- Royal Flag -->
        <line x1="52" y1="42" x2="52" y2="12" stroke="#495057" stroke-width="2.5"/>
        <polygon points="52,12 72,19 52,26" fill="#fa5252"/>
      </svg>`;

    default:
      return "";
  }
}

// --- PARTY TOMATO FROG (TOP HAT + BALLOON) FOR SECRET EASTER EGG ---
function getPartyFrogSVG(balloonColor = "#ff6b6b") {
  return `<svg width="115" height="145" viewBox="0 0 130 165">
    <!-- Balloon String & Floating Balloon -->
    <path d="M 102 118 Q 112 85 104 54" stroke="#495057" stroke-width="2" fill="none"/>
    <ellipse cx="104" cy="34" rx="18" ry="22" fill="${balloonColor}"/>
    <ellipse cx="97" cy="26" rx="5" ry="9" transform="rotate(-20 97 26)" fill="#ffffff" opacity="0.45"/>
    <polygon points="104,56 100,61 108,61" fill="${balloonColor}"/>

    <!-- Plump Dancing Tomato Frog -->
    <ellipse cx="32" cy="138" rx="16" ry="9" fill="#b51d3b"/>
    <ellipse cx="88" cy="138" rx="16" ry="9" fill="#b51d3b"/>
    <ellipse cx="60" cy="116" rx="40" ry="30" fill="#ef4444"/>
    <ellipse cx="60" cy="128" rx="26" ry="12" fill="#fef08a"/>
    <!-- Eyes -->
    <circle cx="43" cy="90" r="10" fill="#ef4444"/><circle cx="77" cy="90" r="10" fill="#ef4444"/>
    <circle cx="43" cy="89" r="6" fill="#fff"/><circle cx="77" cy="89" r="6" fill="#fff"/>
    <circle cx="44" cy="89" r="3" fill="#111"/><circle cx="78" cy="89" r="3" fill="#111"/>
    <!-- Big Party Grin -->
    <path d="M 45 110 Q 60 124 75 110" stroke="#7f1d1d" stroke-width="3.5" fill="none" stroke-linecap="round"/>

    <!-- Classy Top Hat -->
    <rect x="34" y="74" width="52" height="7" rx="3" fill="#212529"/>
    <rect x="42" y="46" width="36" height="30" rx="3" fill="#212529"/>
    <rect x="42" y="67" width="36" height="6" fill="#ffd43b"/>
  </svg>`;
}