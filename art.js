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