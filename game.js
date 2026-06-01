// Use globals (non-module) in browser build
const GRAVITY = window.GRAVITY;
const FLOOR_Y = window.FLOOR_Y;
const CANVAS_WIDTH = window.CANVAS_WIDTH;
const CANVAS_HEIGHT = window.CANVAS_HEIGHT;
const WORLD_WIDTH = window.WORLD_WIDTH;
const HEALTH_VALUES = window.HEALTH_VALUES;
const AUDIO_VOLUME = window.AUDIO_VOLUME;
const AUDIO_TIMING = window.AUDIO_TIMING;
const AUDIO_FREQUENCIES = window.AUDIO_FREQUENCIES;
const MUSIC_PATTERN = window.MUSIC_PATTERN;
const PARTICLE_SETTINGS = window.PARTICLE_SETTINGS;
const CAMERA = window.CAMERA;
const GAME_STATE = window.GAME_STATE;

// Audio is implemented locally in this file; prefer internal implementations.

const maps = window.maps;

const getMaxHealthFromModule = window.getMaxHealth;
const createFighterFromModule = window.createFighter;

const matchesInputKey = window.matchesInputKey;
const normalizeInputKey = window.normalizeInputKey;
const formatControlKey = window.formatControlKey;

const toScreenX = function(worldX) {
  return window.toScreenX(worldX, cameraX);
};
const drawNeonStroke = window.drawNeonStroke;
const drawGroundContact = window.drawGroundContact;
const drawParticleLayer = window.drawParticles;

const canvas = document.getElementById("game");
if (!canvas) {
  throw new Error("Missing #game canvas element in index.html");
}
const c = canvas.getContext("2d");
c.imageSmoothingEnabled = false;

const blueHealthFill = document.getElementById("blueHealth");
const redHealthFill = document.getElementById("redHealth");
const blueDashFill = document.getElementById("blueDash");
const redDashFill = document.getElementById("redDash");
const blueHealthText = document.getElementById("blueHealthText");
const redHealthText = document.getElementById("redHealthText");
const statusText = document.getElementById("status");
const startScreen = document.getElementById("startScreen");
const startButton = document.getElementById("startButton");
const titleView = document.getElementById("titleView");
const mainMenuView = document.getElementById("mainMenuView");
const mapsView = document.getElementById("mapsView");
const shopView = document.getElementById("shopView");
const settingsView = document.getElementById("settingsView");
const playButton = document.getElementById("playButton");
const mapsButton = document.getElementById("mapsButton");
const shopButton = document.getElementById("shopButton");
const settingsButton = document.getElementById("settingsButton");
const musicToggle = document.getElementById("musicToggle");
const soundToggle = document.getElementById("soundToggle");
const controlButtons = Array.from(document.querySelectorAll(".control-button"));
const backButtons = Array.from(document.querySelectorAll("[data-back]"));
const mapOptions = Array.from(document.querySelectorAll(".map-option"));

const gravity = GRAVITY;
const floorY = FLOOR_Y;

// Offscreen canvas for static background (redrawn only when map/camera changes)
const bgCanvas = document.createElement("canvas");
bgCanvas.width = CANVAS_WIDTH;
bgCanvas.height = CANVAS_HEIGHT;
const bgCtx = bgCanvas.getContext("2d");
bgCtx.imageSmoothingEnabled = false;
let bgDirty = true; // flag to redraw background
let lastCameraX = CAMERA.INVALID_X;
let lastSelectedMap = "";
const worldWidth = WORLD_WIDTH;
const config = window.GAME_CONFIG;
const designs = window.CHARACTER_DESIGNS;
const blueConfig = config.fighters.blue;
const redConfig = config.fighters.red;
let roundLocked = false;
let lastTime = GAME_STATE.INITIAL_TIME;
let cameraX = CAMERA.INITIAL_X;
let gameStarted = false;
let animationStarted = false;
let activeMenuView = "title";
let pendingControlBinding = null;
let musicEnabled = true;
let soundEnabled = true;
let gamePaused = false;
let particleLevel = PARTICLE_SETTINGS.DEFAULT_LEVEL;
const hitParticles = [];
const ambientParticles = [];
const AMBIENT_PARTICLE_CAP = 150;

const drawParticles = function() {
  drawParticleLayer(c, hitParticles, particleLevel, cameraX);
};

function drawAmbientParticles() {
  drawParticleLayer(c, ambientParticles, particleLevel, cameraX);
}

function pushCombatParticle(props) {
  const p = getParticle();
  Object.assign(p, props);
  hitParticles.push(p);
}

function pushAmbientParticle(props) {
  const p = getParticle();
  Object.assign(p, props);
  ambientParticles.push(p);
  if (ambientParticles.length > AMBIENT_PARTICLE_CAP) {
    releaseParticle(ambientParticles.shift());
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════════════════════
// SOUND SYSTEM — ElevenLabs generated MP3 files
// Files in assets/sounds/ and assets/voices/
// ═══════════════════════════════════════════════════════════════════════════

const soundCache = {};

function loadSound(name, path) {
  if (soundCache[name]) return soundCache[name];
  const audio = new Audio(path);
  audio.preload = "auto";
  soundCache[name] = audio;
  return audio;
}

// Pre-load all sounds
const SOUND_FILES = {
  // Attacks (shared)
  jab:             "assets/sounds/jab.mp3",
  cross:           "assets/sounds/cross.mp3",
  uppercut:        "assets/sounds/uppercut.mp3",
  kick:            "assets/sounds/kick.mp3",
  "spin-kick":     "assets/sounds/spin_kick.mp3",
  "hero-kick":     "assets/sounds/hero_kick.mp3",
  "spear-jab":     "assets/sounds/spear_jab.mp3",
  "spear-lunge":   "assets/sounds/spear_lunge.mp3",
  "spear-spin":    "assets/sounds/spear_spin.mp3",
  "scarlet-jab":   "assets/sounds/scarlet_jab.mp3",
  "moon-kick":     "assets/sounds/moon_kick.mp3",
  "shadow-elbow":  "assets/sounds/shadow_elbow.mp3",
  "crimson-sweep": "assets/sounds/crimson_sweep.mp3",
  // Character-specific hits
  hit:                  "assets/sounds/hit.mp3",
  "hit-heavy":          "assets/sounds/hit_heavy.mp3",
  hit_hero:             "assets/sounds/hit_hero.mp3",
  hit_knight:           "assets/sounds/hit_knight.mp3",
  hit_shadow:           "assets/sounds/hit_shadow.mp3",
  hit_redhoot:          "assets/sounds/hit_redhoot.mp3",
  hit_heavy_hero:       "assets/sounds/hit_heavy_hero.mp3",
  hit_heavy_knight:     "assets/sounds/hit_heavy_knight.mp3",
  hit_heavy_shadow:     "assets/sounds/hit_heavy_shadow.mp3",
  hit_heavy_redhoot:    "assets/sounds/hit_heavy_redhoot.mp3",
  // Character-specific jumps
  jump:            "assets/sounds/jump.mp3",
  jump_hero:       "assets/sounds/jump_hero.mp3",
  jump_knight:     "assets/sounds/jump_knight.mp3",
  jump_shadow:     "assets/sounds/jump_shadow.mp3",
  jump_fire:       "assets/sounds/jump_fire.mp3",
  // Character-specific lands
  land:            "assets/sounds/land.mp3",
  land_knight:     "assets/sounds/land_knight.mp3",
  // Character-specific dashes
  dash:            "assets/sounds/dash.mp3",
  dash_hero:       "assets/sounds/dash_hero.mp3",
  dash_shadow:     "assets/sounds/dash_shadow.mp3",
  dash_knight:     "assets/sounds/dash_knight.mp3",
  dash_fire:       "assets/sounds/dash_fire.mp3",
  // Specials & ultimates
  "cyber-beam":            "assets/sounds/cyber_beam.mp3",
  geyser:                  "assets/sounds/geyser.mp3",
  "special-ready":         "assets/sounds/special_ready.mp3",
  "dash-recharge":         "assets/sounds/dash_recharge.mp3",
  "ultimate-hero":         "assets/sounds/ultimate_hero.mp3",
  "ultimate-hero-strike":  "assets/sounds/ultimate_strike.mp3",
  "ultimate-hero-slam":    "assets/sounds/ultimate_slam.mp3",
  "ultimate-knight":       "assets/sounds/ultimate_knight.mp3",
  "ultimate-shadow":       "assets/sounds/ultimate_shadow.mp3",
  "ultimate-redhoot":      "assets/sounds/ultimate_fire.mp3",
  "ultimate-shockwave":    "assets/sounds/shockwave.mp3",
  // Game events
  "fight-start":   "assets/sounds/fight_start.mp3",
  "round-win":     "assets/sounds/round_win.mp3",
  ko:              "assets/sounds/ko.mp3",
  countdown:       "assets/sounds/countdown.mp3",
  "countdown-go":  "assets/sounds/countdown_go.mp3",
};

// Character-specific sound mappings
const CHARACTER_SOUNDS = {
  hero: {
    jab: 'jab',
    hit: 'hit_hero',
    dash: 'dash_hero',
    jump: 'jump_hero',
    heavy: 'hit_heavy_hero'
  },
  knight: {
    jab: 'jab',
    hit: 'hit_knight',
    dash: 'dash_knight',
    jump: 'jump_knight',
    heavy: 'hit_heavy_knight'
  },
  shadow: {
    jab: 'jab',
    hit: 'hit_shadow',
    dash: 'dash_shadow',
    jump: 'jump_shadow',
    heavy: 'hit_heavy_shadow'
  },
  redhoot: {
    jab: 'jab',
    hit: 'hit_redhoot',
    dash: 'dash_fire',
    jump: 'jump_fire',
    heavy: 'hit_heavy_redhoot'
  }
};

function playSound(type, fighter) {
  if (!soundEnabled) return;
  let key = type;
  if (fighter) {
    const rs = fighter.renderStyle;
    // Character-specific jump sounds
    if (type === "jump") {
      if (rs === "hero")    key = "jump_hero";
      else if (rs === "knight")  key = "jump_knight";
      else if (rs === "shadow")  key = "jump_shadow";
      else if (rs === "redhoot") key = "jump_fire";
    }
    // Character-specific land sounds
    if (type === "land" && rs === "knight") key = "land_knight";
    // Character-specific dash sounds
    if (type === "dash") {
      if (rs === "hero")    key = "dash_hero";
      else if (rs === "knight")  key = "dash_knight";
      else if (rs === "shadow")  key = "dash_shadow";
      else if (rs === "redhoot") key = "dash_fire";
    }
    // Character-specific hit sounds (defender takes the hit)
    if (type === "hit") {
      if (rs === "hero")    key = "hit_hero";
      else if (rs === "knight")  key = "hit_knight";
      else if (rs === "shadow")  key = "hit_shadow";
      else if (rs === "redhoot") key = "hit_redhoot";
    }
    if (type === "hit-heavy") {
      if (rs === "hero")    key = "hit_heavy_hero";
      else if (rs === "knight")  key = "hit_heavy_knight";
      else if (rs === "shadow")  key = "hit_heavy_shadow";
      else if (rs === "redhoot") key = "hit_heavy_redhoot";
    }
    // Spear attacks for Red Inferno
    if (rs === "redhoot") {
      if (type === "jab" || type === "cross") key = "spear-jab";
      if (type === "uppercut")  key = "spear-lunge";
      if (type === "spin-kick") key = "spear-spin";
    }
    // Knight-specific attack sounds
    if (rs === "knight") {
      if (type === "jab")       key = "scarlet-jab";
      if (type === "kick")      key = "moon-kick";
      if (type === "uppercut")  key = "shadow-elbow";
      if (type === "spin-kick") key = "crimson-sweep";
    }
  }
  const path = SOUND_FILES[key] || SOUND_FILES[type];
  if (!path) return;
  try {
    const base = loadSound(key || type, path);
    const clone = base.cloneNode();
    clone.volume = AUDIO_VOLUME.SOUND_EFFECT;
    clone.play().catch(() => {});
  } catch(e) {}
}

// Voice lines
const VOICE_FILES = {
  hero:    { intro: "assets/voices/hero_intro.mp3",    win: "assets/voices/hero_win.mp3",    ultimate: "assets/voices/hero_ultimate.mp3",    hit: "assets/voices/hero_hit.mp3" },
  knight:  { intro: "assets/voices/knight_intro.mp3",  win: "assets/voices/knight_win.mp3",  ultimate: "assets/voices/knight_ultimate.mp3",  hit: "assets/voices/knight_hit.mp3" },
  shadow:  { intro: "assets/voices/shadow_intro.mp3",  win: "assets/voices/shadow_win.mp3",  ultimate: "assets/voices/shadow_ultimate.mp3",  hit: "assets/voices/shadow_hit.mp3" },
  redhoot: { intro: "assets/voices/redhoot_intro.mp3", win: "assets/voices/redhoot_win.mp3", ultimate: "assets/voices/redhoot_ultimate.mp3", hit: "assets/voices/redhoot_hit.mp3" },
};

const voiceAudio = {};
function preloadVoices() {
  for (const [char, lines] of Object.entries(VOICE_FILES)) {
    voiceAudio[char] = {};
    for (const [key, src] of Object.entries(lines)) {
      try { const a = new Audio(); a.preload = "none"; a.src = src; voiceAudio[char][key] = a; } catch(e) {}
    }
  }
}

let lastVoiceLine = {};  // per-character throttle
function playVoiceLine(renderStyle, lineKey) {
  if (!soundEnabled) return;
  const now = Date.now();
  const key = renderStyle + "_" + lineKey;
  if (lastVoiceLine[key] && now - lastVoiceLine[key] < AUDIO_TIMING.VOICE_LINE_COOLDOWN) return;
  lastVoiceLine[key] = now;
  const audio = voiceAudio[renderStyle]?.[lineKey];
  if (!audio) return;
  try { audio.currentTime = 0; audio.volume = AUDIO_VOLUME.VOICE_LINE; audio.play().catch(() => {}); } catch(e) {}
}

const keyState = {};

// ── Game state variables ──────────────────────────────────────────────────────
let blueWins = 0;
let redWins = 0;
let currentRound = 1;
let screenShakeX = 0;
let screenShakeY = 0;
let impactFreezeFrames = 0;
let countdownTimer = 0;
let countdownActive = false;
let matchGeneration = 0;
let pendingRoundEnd = null;
let ultimateQueueDelay = 0;
let ultimateQueueNext = null;
let statusFadeTimer = 0;
const projectiles = [];
let selectedMap = "arena";
let tumbleweedX = -100;
let tumbleweedTimer = 0;
let snowflakes = [];
let lavaDrops = [];
let lightningTimer = 0;
let lightningActive = false;
let lightningX = 400;
let rainDrops = [];

// Initialize snowflakes
for (let i = 0; i < 60; i++) {
  snowflakes.push({ x: Math.random() * 1440, y: Math.random() * 720, speed: 0.5 + Math.random() * 1.5, size: 2 + Math.random() * 3 });
}
// Initialize lava drops
for (let i = 0; i < 5; i++) {
  lavaDrops.push({ x: 540 + (Math.random() - 0.5) * 80, y: -50 - Math.random() * 100, speed: 2 + Math.random() * 2, life: 100 });
}
// Initialize rain drops
for (let i = 0; i < 40; i++) {
  rainDrops.push({ x: Math.random() * 1800, y: Math.random() * 540, speed: 6 + Math.random() * 4, length: 10 + Math.random() * 10 });
}



function isLavaStageMap() {
  return selectedMap === "volcano" || selectedMap === "inferno";
}

function maybeStartLavaStageMusic() {
  if (gameStarted && isLavaStageMap() && musicEnabled) {
    startVolcanoMusic();
  }
}


// Delegates to the actual spawnHitParticles from fighters.js
// Note: This is called after fighters.js loads, so window.spawnHitParticles is available
function spawnHitParticles(attacker, defender, attackStep) {
  // Forward to fighters.js implementation to avoid naming conflict
  if (window.__actualSpawnHitParticles) {
    window.__actualSpawnHitParticles(attacker, defender, attackStep, hitParticles);
  }
}

function cancelPendingRoundEnd() {
  pendingRoundEnd = null;
}

function updatePendingRoundEnd(dt) {
  if (!pendingRoundEnd || pendingRoundEnd.token !== matchGeneration) return;
  const p = pendingRoundEnd;
  p.timer -= dt;

  if (p.phase === "death_wait" && p.timer <= 0) {
    if (p.winner === blue) blueWins += 1;
    else redWins += 1;
    awardRoundCoins(p.winner);
    updateHud();
    initAudioContext();
    playSound("round-win");
    playVoiceLine(p.winner.renderStyle, "win");

    if (blueWins === 3 || redWins === 3) {
      stopVolcanoMusic();
      gameStarted = false;
      p.phase = "victory_wait";
      p.timer = 48;
    } else {
      currentRound += 1;
      p.phase = "rematch_wait";
      p.timer = 90;
    }
  } else if (p.phase === "victory_wait" && p.timer <= 0) {
    showVictoryScreen(p.winner);
    pendingRoundEnd = null;
  } else if (p.phase === "rematch_wait" && p.timer <= 0) {
    resetRound("Fight again!");
    pendingRoundEnd = null;
  }
}

function updateUltimateQueueDelay(dt) {
  if (ultimateQueueDelay <= 0) return;
  ultimateQueueDelay -= dt;
  if (ultimateQueueDelay > 0) return;
  const next = ultimateQueueNext;
  ultimateQueueNext = null;
  if (next && gameStarted && !roundLocked && !ultimateActive
      && next.attacker?.health > 0 && next.defender?.health > 0) {
    fireUltimate(next.attacker, next.defender);
  }
}

// Particle pool for performance
const particlePool = [];
const MAX_PARTICLES = 150; // Reduced from unlimited

function getParticle() {
  return particlePool.pop() || {};
}

function releaseParticle(particle) {
  if (particlePool.length < 200) {
    particlePool.push(particle);
  }
}

function updateAmbientParticles(dt) {
  if (particleLevel === "off") {
    while (ambientParticles.length) releaseParticle(ambientParticles.pop());
    return;
  }
  for (let index = ambientParticles.length - 1; index >= 0; index -= 1) {
    const particle = ambientParticles[index];
    particle.x += particle.velocityX * dt;
    particle.y += particle.velocityY * dt;
    particle.velocityY += 0.18 * dt;
    particle.velocityX *= Math.pow(0.94, dt);
    particle.life -= dt;
    if (particle.life <= 0) {
      releaseParticle(ambientParticles.splice(index, 1)[0]);
    }
  }
}

function updateParticles(dt) {
  if (particleLevel === "off") {
    while (hitParticles.length) releaseParticle(hitParticles.pop());
    return;
  }
  const cap = particleLevel === "low" ? 60 : 200;
  while (hitParticles.length > cap) {
    releaseParticle(hitParticles.shift());
  }
  for (let index = hitParticles.length - 1; index >= 0; index -= 1) {
    const particle = hitParticles[index];
    particle.x += particle.velocityX * dt;
    particle.y += particle.velocityY * dt;
    particle.velocityY += 0.18 * dt;
    particle.velocityX *= Math.pow(0.94, dt);
    particle.life -= dt;
    if (particle.life <= 0) {
      releaseParticle(hitParticles.splice(index, 1)[0]);
    }
  }
}

function tickComboStun(fighter, dt) {
  // Validate state
  if (!fighter.comboStunTimer || fighter.comboStunTimer < 0) {
    fighter.comboStunTimer = 0;
  }
  
  if (!(fighter.comboStunTimer > 0)) {
    // If combo stun is done, unconditionally clear the freeze
    if (fighter.frozenByComboStun) {
      fighter.specialFrozen = false;
      fighter.frozenByComboStun = false;
    }
    return;
  }
  
  fighter.comboStunTimer -= dt;
  fighter.specialFrozen = true;
  fighter.frozenByComboStun = true;
  
  if (fighter.comboStunTimer <= 0) {
    fighter.comboStunTimer = 0;
    fighter.frozenByComboStun = false;
    fighter.specialFrozen = false;
  }
}

// Character selection system
let selectedCharacterForAssignment = null;
let p1Character = localStorage.getItem('p1Character') || 'hero';
let p2Character = localStorage.getItem('p2Character') || 'knight';

// ── Currency system ────────────────────────────────────────────────────────
let blueCoins = parseInt(localStorage.getItem('blueCoins') || '1250');
let gems      = parseInt(localStorage.getItem('gems')      || '420');
let goldCoins = parseInt(localStorage.getItem('goldCoins') || '65');

function saveCoins() {
  localStorage.setItem('blueCoins', blueCoins);
  localStorage.setItem('gems',      gems);
  localStorage.setItem('goldCoins', goldCoins);
}

function updateCurrencyDisplay() {
  const bc = document.getElementById('blueCoinDisplay');
  const gm = document.getElementById('gemDisplay');
  const gc = document.getElementById('goldDisplay');
  if (bc) bc.textContent = blueCoins.toLocaleString();
  if (gm) gm.textContent = gems.toLocaleString();
  if (gc) gc.textContent = goldCoins.toLocaleString();
}

// Award coins after each round win
function awardRoundCoins(winner) {
  blueCoins += 50;
  if (Math.random() < 0.3) gems += 5;
  if (Math.random() < 0.1) goldCoins += 1;
  saveCoins();
  updateCurrencyDisplay();
}

// Get character configuration by type
function getCharacterConfig(characterType) {
  const configs = {
    hero: {
      config: config.fighters.blue,
      color: "#42ddff",
      accent: "#dffbff",
      baseSpeedPoints: 300
    },
    knight: {
      config: config.fighters.red,
      color: "#ff4d6d",
      accent: "#ffe0e6",
      baseSpeedPoints: 100
    },
    shadow: {
      config: config.fighters.shadow,
      color: "#b366ff",
      accent: "#d4b3ff",
      baseSpeedPoints: 150
    },
    redhoot: {
      config: config.fighters.redhoot,
      color: "#ff5500",
      accent: "#ffaa00",
      baseSpeedPoints: 200
    }
  };
  return configs[characterType] || configs.hero;
}

// Create fighter based on character selection
function createPlayerFighter(player, x, facing) {
  const characterType = player === 'blue' ? p1Character : p2Character;
  const charData = getCharacterConfig(characterType);
  const charConfig = charData.config;
  
  const fighter = createFighterFromModule({
    name: player === 'blue' ? "P1" : "P2",
    label: charConfig.label,
    renderStyle: charConfig.renderStyle,
    hoverHeight: charConfig.hoverHeight || 0,
    color: charData.color,
    accent: charData.accent,
    x: x,
    speed: charConfig.speed,
    dashSpeed: charConfig.dashSpeed,
    dashRecharge: charConfig.dashRecharge,
    attackSet: charConfig.attacks,
    comboResetFrames: charConfig.comboResetFrames,
    facing: facing,
    baseSpeedPoints: charData.baseSpeedPoints
  });

  // Initialize animation manager for Hero character
  if (fighter.renderStyle === 'hero' && typeof AnimationManager !== 'undefined' && typeof HERO_ANIMATIONS !== 'undefined') {
    fighter.animationManager = new AnimationManager(fighter);
    
    // Register all Hero animations
    for (const [animName, animData] of Object.entries(HERO_ANIMATIONS)) {
      const anim = new AnimationState(animName, animData.duration, animData.priority, animData.cancellable);
      anim.poses = animData.poses;
      fighter.animationManager.registerAnimation(animName, anim);
    }
    
    // Start with idle animation
    fighter.animationManager.play('idle');
  }

  return fighter;
}

let blue = createPlayerFighter('blue', 380, 1);
let red = createPlayerFighter('red', 1060, -1);

function resetRound(message = "Fight!") {
  matchGeneration += 1;
  cancelPendingRoundEnd();
  ultimateQueueDelay = 0;
  ultimateQueueNext = null;
  impactFreezeFrames = 0;
  screenShakeX = 0;
  screenShakeY = 0;

  blue = createPlayerFighter("blue", 600, 1);
  red = createPlayerFighter("red", 1200, -1);

  ultimateQueue = [];
  ultimateActive = false;

  projectiles.length = 0;
  while (hitParticles.length) releaseParticle(hitParticles.pop());
  while (ambientParticles.length) releaseParticle(ambientParticles.pop());

  roundLocked = true;
  countdownActive = true;
  countdownTimer = 0;
  if (statusText) {
    statusText.textContent = message || "Fight!";
    statusText.style.opacity = "0";
  }
  statusFadeTimer = 0;

  updateHud();
}

function updateCountdown(dt) {
  if (!countdownActive) return;
  countdownTimer += dt;
  // Countdown: 0-60 = "3", 60-120 = "2", 120-180 = "1", 180-240 = "FIGHT!", 240+ = done
  if (countdownTimer >= 240) {
    countdownActive = false;
    roundLocked = false;
    playSound("fight-start", blue);
    if (statusText) {
      statusText.textContent = "Fight!";
      statusText.style.opacity = "1";
    }
    statusFadeTimer = 72;
  }
}

function updateStatusFade(dt) {
  if (statusFadeTimer <= 0 || !statusText) return;
  statusFadeTimer -= dt;
  statusText.style.opacity = String(Math.max(0, statusFadeTimer / 72));
}

function drawCountdown() {
  if (!countdownActive) return;
  const t = countdownTimer;
  let text = "";
  let color = "#ffffff";
  if (t < 60) { text = "3"; color = "#ff4444"; }
  else if (t < 120) { text = "2"; color = "#ffaa00"; }
  else if (t < 180) { text = "1"; color = "#44ff44"; }
  else if (t < 240) { text = "FIGHT!"; color = "#00ddff"; }
  else return;

  // Pulse scale
  const phase = t % 60;
  const scale = 1 + Math.max(0, (1 - phase / 15)) * 0.4;
  const alpha = phase < 50 ? 1 : 1 - (phase - 50) / 10;

  c.save();
  c.globalAlpha = Math.max(0, alpha);
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = `bold ${Math.floor(96 * scale)}px 'Press Start 2P'`;
  c.shadowBlur = 40;
  c.shadowColor = color;
  c.fillStyle = color;
  c.fillText(text, canvas.width / 2, canvas.height / 2 - 20);
  c.shadowBlur = 15;
  c.shadowColor = "#ffffff";
  c.fillStyle = "#ffffff";
  c.font = `bold ${Math.floor(90 * scale)}px 'Press Start 2P'`;
  c.fillText(text, canvas.width / 2, canvas.height / 2 - 20);
  c.restore();
}

function updateHud() {
  if (!blueHealthFill || !redHealthFill || !blueDashFill || !redDashFill) return;
  blueHealthFill.style.width = `${(blue.health / blue.maxHealth) * 100}%`;
  redHealthFill.style.width = `${(red.health / red.maxHealth) * 100}%`;
  blueDashFill.style.width = `${blue.dashMeter}%`;
  redDashFill.style.width = `${red.dashMeter}%`;
  if (blueHealthText) blueHealthText.textContent = blue.label;
  if (redHealthText) redHealthText.textContent = red.label;

  // Health bars use character colors
  blueHealthFill.style.background = `linear-gradient(90deg, ${blue.color}, ${blue.accent})`;
  redHealthFill.style.background = `linear-gradient(270deg, ${red.color}, ${red.accent})`;

  // Dash bars remain white (no color change)
  
  // Special bars get character colors (both fill and border)
  const blueSpecialBar = document.querySelector('.special-bar .special-fill');
  const blueSpecialBarContainer = document.querySelector('.special-bar');
  if (blueSpecialBar && blueSpecialBarContainer) {
    blueSpecialBar.style.background = `linear-gradient(90deg, ${blue.color}, ${blue.accent})`;
    blueSpecialBar.style.boxShadow = `0 0 14px ${blue.color}`;
    blueSpecialBarContainer.style.borderColor = blue.color;
  }

  const redSpecialBar = document.querySelector('.special-bar-right .special-fill-red');
  const redSpecialBarContainer = document.querySelector('.special-bar-right');
  if (redSpecialBar && redSpecialBarContainer) {
    redSpecialBar.style.background = `linear-gradient(270deg, ${red.color}, ${red.accent})`;
    redSpecialBar.style.boxShadow = `0 0 14px ${red.color}`;
    redSpecialBarContainer.style.borderColor = red.color;
  }

  const specialFill = document.getElementById("blueSpecial");
  if (specialFill) {
    specialFill.style.width = `${blue.specialMeter}%`;
    specialFill.classList.toggle("ready", blue.specialMeter >= 100);
    if (blue.specialMeter >= 100) {
      specialFill.style.boxShadow = `0 0 20px ${blue.color}`;
    }
  }
  const redSpecialFill = document.getElementById("redSpecial");
  if (redSpecialFill) {
    redSpecialFill.style.width = `${red.specialMeter}%`;
    redSpecialFill.classList.toggle("ready", red.specialMeter >= 100);
    if (red.specialMeter >= 100) {
      redSpecialFill.style.boxShadow = `0 0 20px ${red.color}`;
    }
  }
  // Special Move 2 bars
  const blueS2 = document.getElementById("blueSpecial2");
  if (blueS2) {
    blueS2.style.width = `${blue.specialMeter2}%`;
    blueS2.style.background = blue.specialMeter2 >= 100
      ? `linear-gradient(90deg, ${blue.color}aa, #ffffff88)`
      : `linear-gradient(90deg, ${blue.color}66, ${blue.color}44)`;
    blueS2.style.boxShadow = blue.specialMeter2 >= 100 ? `0 0 12px ${blue.color}` : "none";
  }
  const redS2 = document.getElementById("redSpecial2");
  if (redS2) {
    redS2.style.width = `${red.specialMeter2}%`;
    redS2.style.background = red.specialMeter2 >= 100
      ? `linear-gradient(270deg, ${red.color}aa, #ffffff88)`
      : `linear-gradient(270deg, ${red.color}66, ${red.color}44)`;
    redS2.style.boxShadow = red.specialMeter2 >= 100 ? `0 0 12px ${red.color}` : "none";
  }
  const pipsContainer = document.getElementById("roundPips");
  if (pipsContainer) {
    pipsContainer.innerHTML = "";
    for (let i = 0; i < 5; i += 1) {
      const pip = document.createElement("span");
      pip.className = "round-pip";
      // Show blue wins on the left
      if (i < blueWins) {
        pip.classList.add("blue-win");
        pip.style.background = blue.color;
        pip.style.borderColor = blue.color;
        pip.style.boxShadow = `0 0 8px ${blue.color}`;
      }
      // Show red wins on the right
      else if (i >= 5 - redWins) {
        pip.classList.add("red-win");
        pip.style.background = red.color;
        pip.style.borderColor = red.color;
        pip.style.boxShadow = `0 0 8px ${red.color}`;
      }
      pipsContainer.appendChild(pip);
    }
  }
}

function setMenuView(viewName) {
  if (viewName === "main") {
    viewName = "title";
  }
  activeMenuView = viewName;
  const views = {
    title: titleView,
    main: mainMenuView,
    maps: mapsView,
    shop: shopView,
    settings: settingsView,
    characterSelect: document.getElementById('characterSelectView')
  };

  Object.entries(views).forEach(([key, element]) => {
    if (element) {
      element.classList.toggle("hidden", key !== viewName);
    }
  });
  
  // Update selected map visual when entering maps view
  if (viewName === "maps") {
    updateMapSelection();
  }
}


function updateControlButtons() {
  for (const button of controlButtons) {
    const fighterKey = button.dataset.fighter;
    const controlKey = button.dataset.control;
    const currentValue = config.fighters[fighterKey].controls[controlKey];
    const isListening =
      pendingControlBinding &&
      pendingControlBinding.fighter === fighterKey &&
      pendingControlBinding.control === controlKey;

    button.textContent = isListening ? "Press Key" : formatControlKey(currentValue);
    button.classList.toggle("listening", Boolean(isListening));
  }
}



function requestExit() {
  window.close();
  window.setTimeout(() => {
    if (!document.hidden) {
      const exitLabel = document.querySelector("#titleExitButton .spectrum-menu-label");
      if (exitLabel) {
        exitLabel.textContent = "CLOSE TAB";
      }
      statusText.textContent = "Close this tab to exit";
    }
  }, 160);
}

function startMatch() {
  if (gameStarted) {
    return;
  }
  matchGeneration += 1;
  cancelPendingRoundEnd();
  ultimateQueueDelay = 0;
  ultimateQueueNext = null;

  function beginLoop() {
    if (animationStarted) return;
    animationStarted = true;
    lastTime = performance.now();
    requestAnimationFrame(gameLoop);
  }

  // Init audio context immediately on user gesture (required by browsers)
  initAudioContext();
  preloadVoices();

  gameStarted = true;
  currentRound = 1;
  pendingControlBinding = null;
  updateControlButtons();
  startScreen.classList.add("hidden");
  document.querySelector(".shell").style.visibility = "visible";
  const _pauseBtn = document.getElementById("pauseButton");
  if (_pauseBtn) _pauseBtn.textContent = "⏸";
  resetRound("Fight!");
  beginLoop();
  
  maybeStartLavaStageMusic();
}



function _drawBackgroundOffscreen(c) {
  const map = maps[selectedMap];
  window.MapRenderer.drawScene(c, {
    map,
    mapId: selectedMap,
    cameraX,
    floorY,
    canvasWidth: canvas.width,
    canvasHeight: canvas.height,
    lightningActive,
    lightningX
  });
}

function drawBackground() {
  const camChanged = Math.abs(cameraX - lastCameraX) > 0.5;
  const mapChanged = selectedMap !== lastSelectedMap;
  const isAnimatedMap = selectedMap === "thunder";
  if (bgDirty || camChanged || mapChanged || isAnimatedMap) {
    bgDirty = false;
    lastCameraX = cameraX;
    lastSelectedMap = selectedMap;
    bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
    _drawBackgroundOffscreen(bgCtx);
  }
  c.drawImage(bgCanvas, 0, 0);
}

function drawArenaFrame() {
  c.save();
  c.strokeStyle = "rgba(255,255,255,0.85)";
  c.lineWidth = 1;
  c.beginPath();
  c.roundRect(1.5, 1.5, canvas.width - 3, canvas.height - 3, 12);
  c.stroke();
  c.restore();
}


function getDesign(fighter) {
  return designs[fighter.renderStyle] || designs.default;
}

function pixelRect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawPixelFighter(fighter) {
  const screenX = toScreenX(fighter.x);
  if (!Number.isFinite(screenX) || !Number.isFinite(fighter.y)) return;

  const isBlue = fighter.renderStyle === "hero";
  const isKnight = fighter.renderStyle === "knight";
  const isShadow = fighter.renderStyle === "shadow";
  const isFire = fighter.renderStyle === "redhoot";
  const main = fighter.hitFlash > 0 ? "#ffffff" : fighter.color;
  const dark = isShadow ? "#130022" : isFire ? "#240600" : isKnight ? "#260711" : "#06202e";
  const trim = fighter.accent || "#ffffff";
  const face = isFire ? "#ffb15a" : isShadow ? "#0b0510" : "#101726";
  const hover = fighter.hoverHeight || 0;
  const attackReach = fighter.attackTimer > 0 ? 26 : 0;
  const bob = Math.round(Math.sin(performance.now() / 140 + fighter.x * 0.02) * (isBlue ? 4 : 2));

  c.save();
  c.translate(Math.round(screenX), Math.round(fighter.y - hover + bob));
  c.scale(fighter.facing, 1);

  c.globalAlpha = 0.32;
  pixelRect(c, -32, 6, 64, 8, "#000000");
  c.globalAlpha = 1;

  if (isBlue) {
    pixelRect(c, -38, -74, 16, 68, "#073555");
    pixelRect(c, -46, -54, 12, 36, "#0aa9d6");
  }

  if (isFire) {
    pixelRect(c, -28, -92, 12, 20, "#ff5a14");
    pixelRect(c, -16, -104, 10, 28, "#ffd02d");
    pixelRect(c, 8, -100, 10, 24, "#ff7a18");
  }

  pixelRect(c, -16, -84, 32, 18, face);
  pixelRect(c, -20, -78, 40, 12, main);
  pixelRect(c, -10, -92, 20, 10, dark);
  pixelRect(c, -8, -76, 6, 6, trim);
  pixelRect(c, 6, -76, 6, 6, trim);

  pixelRect(c, -18, -62, 36, 46, dark);
  pixelRect(c, -14, -58, 28, 38, main);
  pixelRect(c, -8, -50, 16, 8, trim);
  pixelRect(c, -20, -20, 40, 8, dark);

  pixelRect(c, -38 - attackReach, -58, 18 + attackReach, 14, dark);
  pixelRect(c, -42 - attackReach, -54, 14, 18, main);
  pixelRect(c, 20, -58, 18, 14, dark);
  pixelRect(c, 34, -54, 14, 18, main);

  pixelRect(c, -16, -12, 12, 42, dark);
  pixelRect(c, -14, 18, 20, 12, main);
  pixelRect(c, 4, -12, 12, 42, dark);
  pixelRect(c, 4, 18, 22, 12, main);

  if (isKnight) {
    pixelRect(c, 26, -66, 8, 56, "#ffe2ef");
    pixelRect(c, 22, -72, 16, 10, "#ff4d6d");
  }

  if (isShadow) {
    c.globalAlpha = 0.55;
    pixelRect(c, -28, -66, 56, 64, "#2b064a");
    c.globalAlpha = 1;
  }

  if (isFire) {
    pixelRect(c, 28, -64, 64, 8, "#ff9a20");
    pixelRect(c, 86, -70, 16, 20, "#ffd13b");
  }

  if (fighter.dashTimer > 0) {
    c.globalAlpha = 0.45;
    pixelRect(c, -70, -48, 28, 8, trim);
    pixelRect(c, -82, -30, 36, 8, main);
    c.globalAlpha = 1;
  }

  c.restore();
}

function drawPolygon(points) {
  c.beginPath();
  c.moveTo(points[0][0], points[0][1]);
  for (let index = 1; index < points.length; index += 1) {
    c.lineTo(points[index][0], points[index][1]);
  }
  c.closePath();
}

function drawShadow(fighter) {
  const screenX = toScreenX(fighter.x);
  const hoverOffset = fighter.renderStyle === "hero"
    ? fighter.hoverHeight + Math.sin(performance.now() / 180 + fighter.x * 0.01) * 5
    : 0;
  const design = getDesign(fighter);
  c.save();
  c.fillStyle = "rgba(0,0,0,0.24)";
  c.beginPath();
  c.ellipse(screenX, floorY + 48, design.shadowWidth, design.shadowHeight, 0, 0, Math.PI * 2);
  c.fill();
  if (fighter.renderStyle === "hero") {
    c.globalAlpha = 0.18;
    c.fillStyle = fighter.color;
    c.beginPath();
    c.ellipse(screenX, floorY + 46 - hoverOffset * 0.12, design.hoverGlowWidth, design.hoverGlowHeight, 0, 0, Math.PI * 2);
    c.fill();
  }
  c.restore();
}

// ── Two-segment IK limb helper ─────────────────────────────────────────────
// Returns the joint (elbow/knee) position for a two-bone limb.
// ox,oy = origin (shoulder/hip), ex,ey = end (hand/foot)
// totalLen = combined length of both segments
// bendSign = +1 bends one way, -1 the other
function ikJoint(ox, oy, ex, ey, totalLen, bendSign) {
  const dx = ex - ox, dy = ey - oy;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const half = totalLen * 0.5;
  const d = Math.min(dist, totalLen * 0.98);
  const baseAngle = Math.atan2(dy, dx);
  const cosA = Math.max(-1, Math.min(1, d / (2 * half)));
  const alpha = Math.acos(cosA);
  const jointAngle = baseAngle + bendSign * alpha;
  return {
    x: ox + Math.cos(jointAngle) * half,
    y: oy + Math.sin(jointAngle) * half
  };
}

// Draw a two-segment limb with an elbow/knee joint dot
function drawTwoSegLimb(ox, oy, ex, ey, totalLen, bendSign, lineWidth, color, jointColor) {
  const jt = ikJoint(ox, oy, ex, ey, totalLen, bendSign);
  c.strokeStyle = color;
  c.lineWidth   = lineWidth;
  c.lineCap     = "round";
  c.beginPath();
  c.moveTo(ox, oy);
  c.lineTo(jt.x, jt.y);
  c.lineTo(ex, ey);
  c.stroke();
  if (jointColor) {
    c.fillStyle = jointColor;
    c.beginPath();
    c.arc(jt.x, jt.y, lineWidth * 0.6, 0, Math.PI * 2);
    c.fill();
  }
  return jt;
}

function drawFighter(fighter) {
  // Always render fighters with the detailed fighter art.
  // The pixel-style preview is deprecated and no longer used.
  if (fighter.isDead) {

    const screenX = toScreenX(fighter.x);
    const t = fighter.deathTimer;
    
    if (fighter.renderStyle === "hero") {
      // Hero death: disintegrating particles
      const fadeProgress = Math.min(1, (t - 30) / 120);
      const bodyAlpha = Math.max(0, 1 - fadeProgress);
      
      // Draw fading body
      if (bodyAlpha > 0) {
        c.save();
        c.globalAlpha = bodyAlpha;
        c.translate(Math.round(screenX), Math.round(fighter.y - fighter.hoverHeight));
        c.scale(1.1, 1.1);
        
        const design = getDesign(fighter);
        c.shadowBlur = 24;
        c.shadowColor = fighter.color;
        c.fillStyle = fighter.color;
        
        // Simple body shape
        c.beginPath();
        c.roundRect(design.body.x, design.body.y, design.body.width, design.body.height, design.body.radius);
        c.fill();
        c.beginPath();
        c.arc(design.head.x, design.head.y, design.head.radius, 0, Math.PI * 2);
        c.fill();
        
        c.restore();
      }
      
      // Draw death particles
      for (const p of fighter.deathParticles) {
        const px = toScreenX(p.x);
        c.save();
        c.globalAlpha = p.alpha;
        c.fillStyle = p.color;
        c.shadowBlur = 10;
        c.shadowColor = p.color;
        c.beginPath();
        c.arc(px, p.y, p.size, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
      
      return; // Skip normal rendering
    } else if (fighter.renderStyle === "knight") {
      // Knight death: falls to knees then flat
      c.save();
      c.translate(Math.round(screenX), Math.round(fighter.y));
      
      const design = getDesign(fighter);
      c.shadowBlur = 24;
      c.shadowColor = fighter.color;
      c.fillStyle = fighter.color;
      
      if (t < 40) {
        // Phase 1: Falling to knees (0-40 frames)
        const kneeProgress = t / 40;
        const kneeRotation = kneeProgress * 0.4;
        const bodyY = -60 + kneeProgress * 30;
        
        c.rotate(kneeRotation);
        
        // Body
        c.fillStyle = fighter.color;
        c.beginPath();
        c.roundRect(design.body.x, bodyY, design.body.width, design.body.height, design.body.radius);
        c.fill();
        
        // Head
        c.beginPath();
        c.arc(design.head.x, bodyY - 30, design.head.radius, 0, Math.PI * 2);
        c.fill();
        
        // Legs bent
        c.strokeStyle = fighter.color;
        c.lineWidth = 12;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(-10, bodyY + 30);
        c.lineTo(-10, bodyY + 50 - kneeProgress * 20);
        c.moveTo(10, bodyY + 30);
        c.lineTo(10, bodyY + 50 - kneeProgress * 20);
        c.stroke();
      } else {
        // Phase 2: Falling flat (40-80 frames)
        const flatProgress = Math.min(1, (t - 40) / 40);
        const flatRotation = 0.4 + flatProgress * (Math.PI / 2 - 0.4);
        
        c.rotate(flatRotation);
        
        // Body
        c.fillStyle = fighter.color;
        c.beginPath();
        c.roundRect(design.body.x, design.body.y, design.body.width, design.body.height, design.body.radius);
        c.fill();
        
        // Head
        c.beginPath();
        c.arc(design.head.x, design.head.y, design.head.radius, 0, Math.PI * 2);
        c.fill();
        
        // Limbs
        c.strokeStyle = fighter.color;
        c.lineWidth = 12;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(-10, -10);
        c.lineTo(-10, 30);
        c.moveTo(10, -10);
        c.lineTo(10, 30);
        c.stroke();
      }
      
      c.restore();
      return; // Skip normal rendering
    } else if (fighter.renderStyle === "shadow") {
      // Shadow death: portal suck-in animation
      const screenX = toScreenX(fighter.x);
      const t = fighter.deathTimer;
      const portalProgress = Math.min(1, t / 80);
      const portalW = portalProgress * 90;
      const portalH = portalProgress * 28;

      c.save();

      // Portal glow on ground
      if (portalW > 0) {
        // Outer glow
        c.globalAlpha = portalProgress * 0.5;
        c.shadowBlur = 30; c.shadowColor = "#b366ff";
        c.fillStyle = "#b366ff";
        c.beginPath();
        c.ellipse(screenX, floorY + 8, portalW * 1.3, portalH * 1.3, 0, 0, Math.PI * 2);
        c.fill();
        // Dark void center
        c.globalAlpha = portalProgress * 0.95;
        c.fillStyle = "#0a0515";
        c.beginPath();
        c.ellipse(screenX, floorY + 8, portalW, portalH, 0, 0, Math.PI * 2);
        c.fill();
        // Inner ring
        c.globalAlpha = portalProgress * 0.8;
        c.strokeStyle = "#d4b3ff";
        c.lineWidth = 3;
        c.shadowBlur = 15; c.shadowColor = "#b366ff";
        c.beginPath();
        c.ellipse(screenX, floorY + 8, portalW * 0.7, portalH * 0.7, 0, 0, Math.PI * 2);
        c.stroke();
        // Spinning energy lines
        const spin = t * 0.08;
        for (let i = 0; i < 6; i++) {
          const angle = spin + i * (Math.PI / 3);
          c.globalAlpha = portalProgress * 0.5;
          c.strokeStyle = "#b366ff";
          c.lineWidth = 2;
          c.beginPath();
          c.moveTo(screenX + Math.cos(angle) * portalW * 0.3, floorY + 8 + Math.sin(angle) * portalH * 0.3);
          c.lineTo(screenX + Math.cos(angle + Math.PI) * portalW * 0.9, floorY + 8 + Math.sin(angle + Math.PI) * portalH * 0.9);
          c.stroke();
        }
      }

      // Draw shadow being sucked in  shrinks and fades as it descends
      if (t < 150) {
        const suckProgress = t < 40 ? 0 : (t - 40) / 80;
        const scaleY = Math.max(0, 1 - suckProgress * 1.2);
        const scaleX = 1 + suckProgress * 0.3; // squish sideways
        const alpha = Math.max(0, 1 - suckProgress * 1.1);

        c.globalAlpha = alpha;
        c.translate(screenX, Math.round(fighter.y));
        c.scale(scaleX, scaleY);
        c.shadowBlur = 16; c.shadowColor = fighter.color;

        // Body silhouette
        c.fillStyle = "#2a1a3d";
        c.beginPath();
        c.roundRect(-14, -80, 28, 60, 6);
        c.fill();
        // Hood
        c.fillStyle = "#1a0d28";
        c.beginPath();
        c.arc(0, -88, 20, 0, Math.PI * 2);
        c.fill();
        // Purple scarf
        c.strokeStyle = "#8855bb";
        c.lineWidth = 10;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(-20, -72);
        c.lineTo(20, -72);
        c.stroke();
      }

      c.restore();
      return; // Skip normal rendering
    }
  }
  
  const activeAttack = fighter.attackTimer > 0 ? fighter.activeAttack : null;
  const attackStretch = activeAttack ? fighter.attackStretch : 0;
  const flash = fighter.hitFlash > 0;
  const base = flash ? "#ffffff" : fighter.color;
  const eye = flash ? "#f3f3f3" : "#f4f7fb";
  
  // Get pose from animation manager if available (Hero character)
  let animPose = null;
  if (fighter.animationManager) {
    animPose = fighter.animationManager.getCurrentPose();
  }
  
  const pose = activeAttack?.pose || fighter.dashPose || (fighter.kneeling ? "kneeling" : fighter.rangedAttackPose ? "ranged" : "idle");
  const isHero = fighter.renderStyle === "hero";
  const isKnight = fighter.renderStyle === "knight";
  const isShadow = fighter.renderStyle === "shadow";
  const movingFast = Math.abs(fighter.velocityX + fighter.pushX) > 0.8;
  const hoverOffset = isHero
    ? fighter.hoverHeight + Math.sin(performance.now() / 180 + fighter.x * 0.01) * (Math.abs(fighter.velocityX) > 0.1 ? 7 : 5)
    : 0;
  const progress = activeAttack
    ? 1 - fighter.attackTimer / Math.max(1, activeAttack.activeFrames)
    : 0;
  const moveSpeed = Math.abs(fighter.velocityX + fighter.pushX);
  const isWalking = isKnight && moveSpeed > 0.45 && pose === "idle";
  const isShadowMoving = isShadow && moveSpeed > 0.45 && pose === "idle";
  const walkCycle = isWalking ? Math.sin(performance.now() / 120) : 0;
  const walkCycleAlt = isWalking ? Math.cos(performance.now() / 120) : 0;
  const shadowSlide = isShadowMoving ? Math.sin(performance.now() / 100) : 0;
  
  // Use animation pose data if available (overrides manual pose calculations)
  let bodyLean, headOffsetY, frontArmX, backArmX, armOriginY, frontHipX, backHipX;
  let frontHandX, frontHandY, backHandX, backHandY, frontFootX, frontFootY, backFootX, backFootY;
  let bodyRotation, eyeX, eyeY;
  
  if (animPose && isHero) {
    // Use animation system pose data
    bodyLean = (animPose.bodyLean || 0) * fighter.facing;
    bodyRotation = (animPose.bodyRotation || 0) * fighter.facing;
    headOffsetY = animPose.headY || 0;
    
    // Arms
    frontArmX = fighter.facing * (animPose.armL?.x || 12);
    backArmX = fighter.facing * (animPose.armR?.x || -12);
    armOriginY = -60;
    frontHandX = fighter.facing * (animPose.armL?.x || 12) + (animPose.armL?.extend || 0) * fighter.facing;
    frontHandY = animPose.armL?.y || -50;
    backHandX = fighter.facing * (animPose.armR?.x || -12) + (animPose.armR?.extend || 0) * fighter.facing;
    backHandY = animPose.armR?.y || -50;
    
    // Legs
    frontHipX = fighter.facing * 11;
    backHipX = fighter.facing * -11;
    frontFootX = fighter.facing * (animPose.legL?.x || 10);
    frontFootY = animPose.legL?.y || 30;
    backFootX = fighter.facing * (animPose.legR?.x || -10);
    backFootY = animPose.legR?.y || 30;
    
    // Eyes
    eyeX = fighter.facing * 8;
    eyeY = -88 + headOffsetY;
  } else {
    // Original manual pose calculations
    bodyLean =
    pose === "cross" ? fighter.facing * 8 :
    pose === "backfist" ? fighter.facing * -4 :
    // Original manual pose calculations
    bodyLean =
      pose === "cross" ? fighter.facing * 8 :
      pose === "backfist" ? fighter.facing * -4 :
      pose === "uppercut" ? fighter.facing * 6 :
      pose === "spin-kick" ? fighter.facing * 12 :
      pose === "hero-kick" ? fighter.facing * 16 :
      pose === "kneeling" ? 0 :
      pose === "jab" ? fighter.facing * 4 :
      pose === "scarlet-jab" ? fighter.facing * 5 :
      pose === "moon-kick" ? fighter.facing * 10 :
      pose === "shadow-elbow" ? fighter.facing * 8 :
      pose === "crimson-sweep" ? fighter.facing * 4 : 0;
    headOffsetY = pose === "spin-kick" ? -6 : pose === "hero-kick" ? -8 : pose === "uppercut" ? -4 : pose === "kneeling" ? 20 : pose === "crimson-sweep" ? 14 : 0;
    frontArmX = isHero ? 12 : fighter.facing * (isKnight ? 20 : 14);
    backArmX  = isHero ? -12 : fighter.facing * (isKnight ? 12 : 10);
    armOriginY = isHero ? -60 : isKnight ? -58 : -44;
    frontHipX = isHero ? fighter.facing * 11 : isKnight ? fighter.facing * 14 : fighter.facing * 9;
    backHipX = isHero ? fighter.facing * -11 : isKnight ? fighter.facing * -14 : fighter.facing * -9;
    // Shadow idle: boxing guard — both fists raised, elbows bent inward
    frontHandX = isHero ? 20 : fighter.facing * (isKnight ? 22 : isShadow ? 18 : 30);
    frontHandY = isHero ? -35 : isKnight ? -34 : isShadow ? -62 : -30;
    backHandX  = isHero ? -20 : fighter.facing * (isKnight ? 10 : isShadow ? 10 : 24);
    backHandY  = isHero ? -35 : isKnight ? -36 : isShadow ? -58 : -40;
    frontFootX = fighter.facing * (isHero ? 14 : isKnight ? 18 : 12);
    frontFootY = isHero ? 42 : isKnight ? 44 : 28;
    backFootX = fighter.facing * (isHero ? -14 : isKnight ? -18 : -12);
    backFootY = isHero ? 46 : isKnight ? 44 : 28;
    bodyRotation = 0;
    // Shadow eye: forward-facing position (right side when facing right, left side when facing left)
    eyeX = fighter.facing * 8; // Forward side based on facing direction
    eyeY = -88 + headOffsetY; // Raised up to forward-center of face
  }
  
  const hipOriginY = isHero ? -10 : isKnight ? -14 : -8;

  if (pose === "jab") {
    if (isShadow) {
      // Front fist shoots straight forward from guard, back stays up
      frontHandX = fighter.facing * (38 + attackStretch);
      frontHandY = -60;
      backHandX = fighter.facing * 10;
      backHandY = -58;
    } else {
      frontHandX = fighter.facing * (34 + attackStretch);
      frontHandY = -34;
      backHandX = fighter.facing * 22;
      backHandY = -40;
    }
  } else if (pose === "cross") {
    if (isShadow) {
      // Back fist crosses over and extends forward, front arm pulls back
      frontHandX = fighter.facing * 14;
      frontHandY = -56;
      backHandX = fighter.facing * (36 + attackStretch);
      backHandY = -60;
    } else {
      frontHandX = fighter.facing * 18;
      frontHandY = -28;
      backHandX = fighter.facing * (28 + attackStretch);
      backHandY = -34;
    }
  } else if (pose === "uppercut") {
    if (isShadow) {
      // Back fist drives upward from guard
      frontHandX = fighter.facing * 14;
      frontHandY = -56;
      backHandX = fighter.facing * (16 + attackStretch * 0.6);
      backHandY = -78;
    } else {
      frontHandX = fighter.facing * 18;
      frontHandY = -24;
      backHandX = fighter.facing * (18 + attackStretch);
      backHandY = -60;
    }
    frontFootX = fighter.facing * 14;
    frontFootY = 26;
    backFootX = fighter.facing * -16;
    backFootY = 34;
    eyeY = -80;
  } else if (pose === "backfist") {
    frontHandX = fighter.facing * 12;
    frontHandY = -24;
    backHandX = fighter.facing * (26 + attackStretch);
    backHandY = -42;
    frontFootX = fighter.facing * 8;
    frontFootY = 30;
    backFootX = fighter.facing * -18;
    backFootY = 20;
  } else if (pose === "spin-kick") {
    bodyRotation = fighter.facing * (0.18 + progress * 0.55);
    frontHandX = fighter.facing * 18;
    frontHandY = -10;
    backHandX = fighter.facing * 8;
    backHandY = -44;
    frontFootX = fighter.facing * (22 + attackStretch);
    frontFootY = -8;
    backFootX = fighter.facing * -4;
    backFootY = 28;
    eyeX = fighter.facing * 8; // Forward-facing
    eyeY = -88;
  } else if (pose === "hero-kick") {
    bodyRotation = fighter.facing * (0.1 + progress * 0.35);
    frontHandX = fighter.facing * 16;
    frontHandY = -20;
    backHandX = fighter.facing * -6;
    backHandY = -56;
    frontFootX = fighter.facing * (18 + attackStretch * 0.55);
    frontFootY = 10;
    backFootX = fighter.facing * -10;
    backFootY = 28;
    eyeX = fighter.facing * 8; // Forward-facing
    eyeY = -90;
  } else if (pose === "sword-drag") {
    // Crimson Nights dash — low body lean, lead fist cocked forward for dash punch
    bodyRotation = fighter.facing * 0.22;
    frontHandX = fighter.facing * 42; // fist punched forward during dash
    frontHandY = -48;
    backHandX  = fighter.facing * 8;
    backHandY  = -38;
    frontFootX = fighter.facing * 28;
    frontFootY = 38;
    backFootX  = fighter.facing * -10;
    backFootY  = 28;
    eyeX = fighter.facing * 8;
    eyeY = -90;
  } else if (pose === "ranged") {
    // Ranged attack pose
    if (isHero) {
      // Hero: front arm FULLY extended forward — gauntlet stretched out to fire plasma
      // The arm stretches dramatically, body leans into the shot
      const extendT = fighter.handExtendTimer > 0 ? (1 - fighter.handExtendTimer / 30) : 1;
      const stretch = 55 + extendT * 25; // arm extends further as timer counts down
      frontHandX = fighter.facing * stretch;
      frontHandY = -44 + extendT * 4;   // slight downward angle as arm extends
      backHandX = fighter.facing * 10;
      backHandY = -52;                   // back arm pulled back for counterbalance
      frontFootX = fighter.facing * 18;
      frontFootY = 36;
      backFootX = fighter.facing * -16;
      backFootY = 44;
      bodyRotation = fighter.facing * 0.18; // lean into the shot
    } else if (isKnight) {
      // Knight: Throwing pose
      frontHandX = fighter.facing * 40;
      frontHandY = -50;
      backHandX = fighter.facing * -10;
      backHandY = -30;
    }
  } else if (pose === "kneeling" && isHero) {
    // Hero kneeling pose for Cyber Beam — one knee down, arm raised upward
    bodyRotation = 0;
    frontHandX = fighter.facing * 8;
    frontHandY = -90; // Arm raised straight up
    backHandX = fighter.facing * -8;
    backHandY = -50;
    frontFootX = fighter.facing * 14;
    frontFootY = 30; // Knee on ground
    backFootX = fighter.facing * -10;
    backFootY = 20;
    eyeX = fighter.facing * 8;
    eyeY = -72; // Head lower due to kneeling
  } else if (pose === "scarlet-jab") {
    // Default starting position — the isKnight block overrides with animation
    frontHandX = fighter.facing * 22;
    frontHandY = -52;
    backHandX  = fighter.facing * 8;
    backHandY  = -44;
    frontFootX = fighter.facing * 18;
    frontFootY = 44;
    backFootX  = fighter.facing * -16;
    backFootY  = 44;
  } else if (pose === "moon-kick") {
    // Default — isKnight block drives the full animation
    frontHandX = fighter.facing * 16;
    frontHandY = -48;
    backHandX  = fighter.facing * -8;
    backHandY  = -40;
    frontFootX = fighter.facing * 14;
    frontFootY = 44;
    backFootX  = fighter.facing * -14;
    backFootY  = 44;
  } else if (pose === "shadow-elbow") {
    // Default — elbow raised, hand pulled back
    frontHandX = fighter.facing * 18;
    frontHandY = -52;
    backHandX  = fighter.facing * 6;
    backHandY  = -44;
    frontFootX = fighter.facing * 18;
    frontFootY = 44;
    backFootX  = fighter.facing * -14;
    backFootY  = 44;
  } else if (pose === "crimson-sweep") {
    // Default — crouched low
    frontHandX = fighter.facing * 16;
    frontHandY = -30;
    backHandX  = fighter.facing * -8;
    backHandY  = -26;
    frontFootX = fighter.facing * 16;
    frontFootY = 50;
    backFootX  = fighter.facing * -16;
    backFootY  = 48;
    eyeY = -78;
  }

  if (isKnight && activeAttack) {
    const p = Math.min(1, Math.max(0, progress));

    if (pose === "scarlet-jab") {
      // PIERCING STAB — focused, armor-piercing thrust with precision
      if (p < 0.18) {
        // Wind-up: body compresses, weapon arm pulls back
        const w = p / 0.18;
        bodyRotation = fighter.facing * (-0.12 * w);
        // Hand pulls back sharply — coiled like a spring
        frontHandX = fighter.facing * (20 - w * 12);
        frontHandY = -54 - w * 8; // hand rises as it recoils
        backHandX  = fighter.facing * 8;
        backHandY  = -40 - w * 4;
        frontFootX = fighter.facing * (18 - w * 6);
        frontFootY = 44;
      } else if (p < 0.58) {
        // Thrust: arm explodes forward in straight line, shoulders rotate hard
        const s = (p - 0.18) / 0.4;
        bodyRotation = fighter.facing * (-0.12 + s * 0.32);
        // Hand drives forward with maximum stretch + thrust distance
        frontHandX = fighter.facing * (8 + s * (36 + attackStretch * 1.2));
        frontHandY = -62 - s * 6; // slightly rising thrust
        backHandX  = fighter.facing * (8 - s * 6);
        backHandY  = -44 + s * 2;
        frontFootX = fighter.facing * (12 + s * 12); // strong step
        frontFootY = 44;
      } else {
        // Recovery: sharp pull-back with defensive stance
        const r = (p - 0.58) / 0.42;
        bodyRotation = fighter.facing * (0.2 - r * 0.2);
        frontHandX = fighter.facing * (44 + attackStretch * 1.2 - r * (36 + attackStretch * 1.2));
        frontHandY = -68 + r * 12;
        backHandX  = fighter.facing * (2 + r * 2);
        backHandY  = -46;
        frontFootX = fighter.facing * (24 - r * 10);
        frontFootY = 44;
      }
      eyeY = -92;

    } else if (pose === "moon-kick") {
      // CRIMSON SLASH — powerful wide arc sword slash with weapon overhead swing
      // Weapon arm sweeps in a wide crescent, body fully rotates
      bodyRotation = fighter.facing * (p * Math.PI * 1.2); // ~220° powerful rotation
      if (p < 0.28) {
        // Setup: weapon arm lifts high overhead, body prepares
        const w = p / 0.28;
        // Hand rises sharply to overhead position
        frontHandX = fighter.facing * (18 + w * 8);
        frontHandY = -48 - w * 24; // hand rises well above head
        backHandX  = fighter.facing * (-4 - w * 8);
        backHandY  = -44 - w * 4;
        frontFootX = fighter.facing * 14;
        frontFootY = 44;
        backFootX  = fighter.facing * -14;
        backFootY  = 44;
      } else if (p < 0.75) {
        // Slash: weapon swings in huge arc, hand extends fully outward and down
        const s = (p - 0.28) / 0.47;
        frontHandX = fighter.facing * (26 + s * (attackStretch + 24));
        frontHandY = -72 + s * 58; // arc down from overhead
        backHandX  = fighter.facing * (-12 - s * 6);
        backHandY  = -48 + s * 8;
        // Pivot on back foot during swing
        frontFootX = fighter.facing * (14 + s * 6);
        frontFootY = 44 + s * 2;
        backFootX  = fighter.facing * -14;
        backFootY  = 44;
        eyeY = -94 + s * 6;
      } else {
        // Follow-through: weapon wraps around to other side, body momentum
        const r = (p - 0.75) / 0.25;
        frontHandX = fighter.facing * (50 + attackStretch - r * (36 + attackStretch));
        frontHandY = -14 - r * 18; // weapon ends low on follow-through
        backHandX  = fighter.facing * (-18 + r * 16);
        backHandY  = -40 + r * (-4);
        frontFootX = fighter.facing * (20 - r * 6);
        frontFootY = 46 - r * 2;
        backFootX  = fighter.facing * -14;
        backFootY  = 44;
      }
      eyeY = -92;

    } else if (pose === "shadow-elbow") {
      // OVERHEAD SMASH — brutal two-handed overhead hammer blow with crushing force
      // Both hands raise high, body coils, then smashes down with full weight
      if (p < 0.22) {
        // Coil: both hands rise overhead, body hunches slightly
        const w = p / 0.22;
        bodyRotation = fighter.facing * (w * 0.08);
        // Both hands rise together overhead
        frontHandX = fighter.facing * (20 - w * 6);
        frontHandY = -52 - w * 28; // rises high overhead
        backHandX  = fighter.facing * (6 - w * 8);
        backHandY  = -48 - w * 24; // rises with front hand
        frontFootX = fighter.facing * 18;
        frontFootY = 44 + w * 4; // slight crouch
        backFootX  = fighter.facing * -14;
        backFootY  = 44 + w * 2;
        eyeY = -88 - w * 8;
      } else if (p < 0.65) {
        // Smash: both hands drive straight down with full body weight
        const s = (p - 0.22) / 0.43;
        bodyRotation = fighter.facing * (0.08 + s * (-0.12)); // slight forward lean
        // Hands drive down together
        frontHandX = fighter.facing * (14 + s * 8); // slight outward spread
        frontHandY = -80 + s * (58 + attackStretch * 0.8); // crushes downward
        backHandX  = fighter.facing * (-2 - s * 6);
        backHandY  = -72 + s * (60 + attackStretch * 0.8); // follows front hand
        frontFootX = fighter.facing * (18 + s * 2);
        frontFootY = 44;
        backFootX  = fighter.facing * -14;
        backFootY  = 44;
        eyeY = -96 - s * 4;
      } else {
        // Recovery: arms snap back, body straightens
        const r = (p - 0.65) / 0.35;
        bodyRotation = fighter.facing * (-0.04 + r * 0.04);
        frontHandX = fighter.facing * (22 - r * 8);
        frontHandY = -22 + r * (-26);
        backHandX  = fighter.facing * (-8 + r * 6);
        backHandY  = -12 + r * (-32);
        frontFootX = fighter.facing * 20;
        frontFootY = 44;
        backFootX  = fighter.facing * -14;
        backFootY  = 44;
      }
      eyeY = -92;

    } else if (pose === "crimson-sweep") {
      // SPINNING REAVER — full 360° spinning slash with weapon extended, powerful rotation
      // Complete spin with leg extended as pivot, weapon follows around
      bodyRotation = fighter.facing * (p * Math.PI * 2.4); // ~432° full + extra spin
      if (p < 0.25) {
        // Pivot setup: weapon arm lifts up, body begins rotation
        const w = p / 0.25;
        // Hand rises to shoulder height as spin starts
        frontHandX = fighter.facing * (18 + w * 4);
        frontHandY = -48 - w * 12;
        backHandX  = fighter.facing * (-8 + w * 8);
        backHandY  = -44 + w * 4;
        frontFootX = fighter.facing * (16 - w * 8); // pivot foot plants
        frontFootY = 44;
        backFootX  = fighter.facing * -16;
        backFootY  = 44;
      } else if (p < 0.8) {
        // Spin slash: weapon extends outward during rotation, leg follows behind
        const s = (p - 0.25) / 0.55;
        // Hand sweeps out wide during spin
        frontHandX = fighter.facing * (22 + s * (attackStretch + 28));
        frontHandY = -60 + s * 8; // weapon level during spin
        backHandX  = fighter.facing * (0 + s * 4);
        backHandY  = -40 + s * 12;
        // Back leg extends outward as counterpoise during spin
        frontFootX = fighter.facing * (8 - s * 12);
        frontFootY = 44;
        backFootX  = fighter.facing * (-16 - s * 12); // extends as spin momentum
        backFootY  = 44 - s * 4; // rises slightly during spin
        eyeY = -90 - s * 4;
      } else {
        // Land: weapon wraps around, body exits spin in defensive stance
        const r = (p - 0.8) / 0.2;
        frontHandX = fighter.facing * (50 + attackStretch - r * (28 + attackStretch));
        frontHandY = -52 + r * (-4);
        backHandX  = fighter.facing * (4 - r * 12);
        backHandY  = -52 + r * 2;
        frontFootX = fighter.facing * (-4 + r * 8);
        frontFootY = 44 + r * 2;
        backFootX  = fighter.facing * (-28 + r * 14);
        backFootY  = 44 + r * 2;
      }
      eyeY = -88;
    }
  }

  if (isHero && !activeAttack && pose === "idle") {
    const movingDir = fighter.velocityX + fighter.pushX;
    const goingForward = movingDir * fighter.facing > 0;
    const runT = performance.now() / 110;
    if (movingFast && goingForward) {
      // Full sprint — body nearly horizontal, arms punched forward, legs stream back
      bodyRotation = fighter.facing * 0.38;
      frontHandX = fighter.facing * 56;
      frontHandY = -58;
      backHandX  = fighter.facing * 30;
      backHandY  = -44;
      // Legs stream back — same length as idle, just angled
      frontFootX = fighter.facing * -8;
      frontFootY = 42;
      backFootX  = fighter.facing * -22;
      backFootY  = 42;
    } else if (movingFast && !goingForward) {
      // Retreating — lean back, arms guard up
      bodyRotation = fighter.facing * -0.26;
      frontHandX = fighter.facing * 18;
      frontHandY = -46;
      backHandX  = fighter.facing * -10;
      backHandY  = -38;
      frontFootX = fighter.facing * 8;
      frontFootY = 30;
      backFootX  = fighter.facing * -8;
      backFootY  = 30;
    } else {
      // Idle hover — arms slightly out, relaxed combat ready
      const idleT = performance.now() / 700;
      frontHandX = fighter.facing * 28 + Math.sin(idleT) * 2;
      frontHandY = -32 + Math.sin(idleT * 1.3) * 3;
      backHandX  = fighter.facing * -28 + Math.cos(idleT) * 2;
      backHandY  = -32 + Math.cos(idleT * 1.3) * 3;
      frontFootX = fighter.facing * 12;
      frontFootY = 32;
      backFootX  = fighter.facing * -12;
      backFootY  = 36;
    }
    eyeX = fighter.facing * -8;
    eyeY = -92 + headOffsetY;
  }

  if (isKnight && !activeAttack && pose === "idle") {
    // Crimson Nights — sword held in high guard, fists ready
    // The sword grip is calculated from hand positions, so we set hands
    // to give a proper diagonal sword guard while looking combat-ready
    const breathe = Math.sin(performance.now() / 600) * 1.2;
    const idleT   = performance.now() / 700;
    // Front hand: near the guard — high and forward, sword tip up-right
    frontHandX = fighter.facing * 18;
    frontHandY = -58 + breathe;
    // Rear hand: near the pommel — lower, pulled back
    backHandX  = fighter.facing * 4;
    backHandY  = -38 + breathe;
    // Wide combat stance
    frontFootX = fighter.facing * 18;
    frontFootY = 44;
    backFootX  = fighter.facing * -14;
    backFootY  = 44;
    bodyRotation = fighter.facing * 0.08;
    eyeX = fighter.facing * -8;
    eyeY = -94;
  }

  if (isWalking) {
    // Knight walks in guard stance — sword stays level, legs stride naturally
    const wT = performance.now() / 110;
    const wCyc    = Math.sin(wT);
    const wCycAlt = Math.cos(wT);
    // Front leg strides forward and back with lift
    frontFootX += fighter.facing * (-wCyc * 11);
    frontFootY += Math.abs(wCyc) * 8 - 4; // lifts off ground at mid-stride
    // Back leg mirrors
    backFootX  += fighter.facing * (wCyc * 11);
    backFootY  += Math.abs(wCycAlt) * 6 - 3;
    // Slight body bob
    bodyRotation += fighter.facing * (wCyc * 0.04);
    // Fists bob with body — guard stays up while walking
    frontHandY += wCycAlt * 2.5;
    backHandY  += wCycAlt * 2.5;
    frontHandX += fighter.facing * wCyc * 1.5;
    backHandX  += fighter.facing * wCyc * 1.0;
  }
  
  // Shadow sliding animation when moving
  if (isShadowMoving) {
    const movingDir = fighter.velocityX + fighter.pushX;
    const goingForward = movingDir * fighter.facing > 0;
    const glideT = performance.now() / 130;
    
    if (goingForward) {
      // Ghost glide forward — low crouched, one arm trailing like smoke
      bodyRotation += fighter.facing * 0.3;
      frontFootX = fighter.facing * 4;
      backFootX  = fighter.facing * -8;
      frontFootY = 36;
      backFootY  = 28;
      frontHandX = fighter.facing * 36;
      frontHandY = -22 + Math.sin(glideT) * 3;
      backHandX  = fighter.facing * -30;
      backHandY  = -14 + Math.cos(glideT) * 3;
      eyeX = fighter.facing * 8;
      eyeY = -86;
    } else {
      // Retreat — body snaps back, arms raised in void guard
      bodyRotation += fighter.facing * -0.22;
      frontFootX = fighter.facing * 10;
      backFootX  = fighter.facing * -10;
      frontFootY = 30;
      backFootY  = 30;
      frontHandX = fighter.facing * 18;
      frontHandY = -52 + Math.sin(glideT) * 2;
      backHandX  = fighter.facing * -18;
      backHandY  = -56 + Math.cos(glideT) * 2;
      eyeX = fighter.facing * 8;
      eyeY = -90;
    }
  }

  if (isHero) {
    frontArmX *= 1.14;
    backArmX *= 1.1;
    frontHipX *= 1.14;
    backHipX *= 1.14;
    armOriginY = -50;
  }

  const screenX = toScreenX(fighter.x);
  const design = getDesign(fighter);

  c.save();
  c.translate(Math.round(screenX + bodyLean), Math.round(fighter.y - hoverOffset));
  if (isHero) {
    c.scale(1.1, 1.1);
  }
  c.rotate(bodyRotation);
  // Only use shadowBlur when flashing - it's the #1 perf killer
  c.shadowBlur = flash ? 14 : 0;
  c.shadowColor = fighter.color;

  if (isHero) {
    const capeSwing = Math.sin(performance.now() / 120 + fighter.x * 0.02) * 8;
    const cape = design.cape;
    const now  = performance.now();

    c.save();
    c.scale(fighter.facing, 1);

    // ── Ocean blue energy cape with cyan edge ──────────────────────────────
    // Main ocean blue fill
    c.globalAlpha = 0.88;
    c.shadowBlur = 0;
    c.fillStyle = "#0a3a5c";
    c.beginPath();
    c.moveTo(cape.startX, cape.startY);
    c.quadraticCurveTo(cape.controlX, cape.controlY + capeSwing, cape.endX - (movingFast ? 18 : 10), cape.endY);
    c.quadraticCurveTo(cape.tailControlX - (movingFast ? 8 : 2), cape.tailControlY + capeSwing * 0.18, cape.tailEndX, cape.tailEndY);
    c.closePath();
    c.fill();

    // Cyan edge glow
    c.globalAlpha = 0.8;
    c.shadowBlur = 12;
    c.shadowColor = "#00ddff";
    c.strokeStyle = "#00ddff";
    c.lineWidth = 2;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(cape.startX, cape.startY);
    c.quadraticCurveTo(cape.controlX, cape.controlY + capeSwing, cape.endX - (movingFast ? 18 : 10), cape.endY);
    c.stroke();
    c.shadowBlur = 0;

    c.globalAlpha = 1;
    c.restore();
  }

  c.globalAlpha = 0.28;
  c.strokeStyle = fighter.color;
  c.fillStyle = fighter.color;
  c.lineCap = "round";
  c.lineWidth = isHero ? 20 : isKnight ? 18 : 18;

  // Shared glow legs/arms/body — only for knight/shadow (hero draws its own below)
  if (isKnight || isShadow) {
    c.beginPath();
    c.moveTo(backHipX, hipOriginY);
    c.lineTo(backFootX, backFootY);
    c.moveTo(frontHipX, hipOriginY);
    c.lineTo(frontFootX, frontFootY);
    c.stroke();

    // glow arms
    c.beginPath();
    c.moveTo(backArmX, armOriginY);
    c.lineTo(backHandX, backHandY);
    c.moveTo(frontArmX, armOriginY);
    c.lineTo(frontHandX, frontHandY);
    c.stroke();

    c.beginPath();
    c.roundRect(design.glowBody.x, design.glowBody.y, design.glowBody.width, design.glowBody.height, design.glowBody.radius);
    c.fill();
    c.beginPath();
    c.arc(design.glowHead.x, design.glowHead.y, design.glowHead.radius, 0, Math.PI * 2);
    c.fill();
  }

  // Hero — full body armor limbs
  if (isHero) {
    const hd = design;
    const isSprinting = movingFast && pose === "idle";

    // ── Glow aura ──────────────────────────────────────────────────────────
    if (!flash) {
      const ap = Math.sin(performance.now() / 350) * 0.08 + 0.15;
      c.globalAlpha = ap;
      c.strokeStyle = hd.energyColor;
      c.lineWidth = 7;
      c.shadowBlur = 18; c.shadowColor = hd.energyGlow;
      c.beginPath(); c.ellipse(0, -46, 26, 54, 0, 0, Math.PI * 2); c.stroke();
      c.shadowBlur = 0;
    }

    // ── Back leg — armored ─────────────────────────────────────────────────
    c.globalAlpha = 1;
    c.strokeStyle = flash ? "#ffffff" : hd.armorMid;
    c.lineWidth = 16; c.lineCap = "round";
    c.beginPath(); c.moveTo(backHipX, hipOriginY); c.lineTo(backFootX, backFootY); c.stroke();
    // Boot greave on back leg — thick armored lower section
    if (!flash) {
      const bkThighX = backHipX + (backFootX - backHipX) * 0.55;
      const bkThighY = hipOriginY + (backFootY - hipOriginY) * 0.55;
      c.strokeStyle = hd.armorLight;
      c.lineWidth = 18; c.lineCap = "round";
      c.beginPath(); c.moveTo(bkThighX, bkThighY); c.lineTo(backFootX, backFootY); c.stroke();
      c.strokeStyle = hd.armorMid;
      c.lineWidth = 12;
      c.beginPath(); c.moveTo(bkThighX, bkThighY); c.lineTo(backFootX, backFootY); c.stroke();
      // Toe cap
      c.fillStyle = hd.armorLight;
      c.beginPath(); c.ellipse(backFootX + fighter.facing * 5, backFootY, 8, 5, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = hd.energyColor; c.lineWidth = 1; c.globalAlpha = 0.3;
      c.shadowBlur = 3; c.shadowColor = hd.energyGlow;
      c.beginPath(); c.ellipse(backFootX + fighter.facing * 5, backFootY, 8, 5, 0, 0, Math.PI * 2); c.stroke();
      c.shadowBlur = 0; c.globalAlpha = 1;
    }

    // ── Back arm — armored ─────────────────────────────────────────────────
    c.globalAlpha = 1;
    c.strokeStyle = flash ? "#ffffff" : hd.armorMid;
    c.lineWidth = 16; c.lineCap = "round";
    c.beginPath(); c.moveTo(backArmX, armOriginY); c.lineTo(backHandX, backHandY); c.stroke();

    // ── Torso glow ─────────────────────────────────────────────────────────
    c.globalAlpha = 0.28;
    c.fillStyle = flash ? "#ffffff" : hd.armorMid;
    c.beginPath();
    c.roundRect(hd.glowBody.x, hd.glowBody.y, hd.glowBody.width, hd.glowBody.height, hd.glowBody.radius);
    c.fill();
    c.beginPath();
    c.arc(hd.glowHead.x, hd.glowHead.y, hd.glowHead.radius, 0, Math.PI * 2);
    c.fill();

    // ── Torso — ocean blue armor body ─────────────────────────────────────
    c.globalAlpha = 1;
    c.fillStyle = flash ? "#ffffff" : hd.armorMid;
    c.beginPath();
    c.roundRect(hd.body.x, hd.body.y, hd.body.width, hd.body.height, hd.body.radius);
    c.fill();
    // Body armor rim — cyan
    if (!flash) {
      c.strokeStyle = hd.energyColor; c.lineWidth = 1.2; c.globalAlpha = 0.4;
      c.shadowBlur = 5; c.shadowColor = hd.energyGlow;
      c.beginPath();
      c.roundRect(hd.body.x, hd.body.y, hd.body.width, hd.body.height, hd.body.radius);
      c.stroke();
      c.shadowBlur = 0; c.globalAlpha = 1;
    }

    // ── Front leg — armored ────────────────────────────────────────────────
    c.globalAlpha = 1;
    c.strokeStyle = flash ? "#ffffff" : hd.armorMid;
    c.lineWidth = 16; c.lineCap = "round";
    c.beginPath(); c.moveTo(frontHipX, hipOriginY); c.lineTo(frontFootX, frontFootY); c.stroke();
    // Knee plate — offset to forward-facing side
    if (!flash) {
      const kmX = frontHipX + (frontFootX - frontHipX) * 0.5 + fighter.facing * 3;
      const kmY = hipOriginY + (frontFootY - hipOriginY) * 0.5;
      c.fillStyle = hd.armorLight;
      c.beginPath(); c.roundRect(kmX - 7, kmY - 8, 14, 16, 3); c.fill();
      c.strokeStyle = hd.energyColor; c.lineWidth = 1; c.globalAlpha = 0.45;
      c.shadowBlur = 4; c.shadowColor = hd.energyGlow;
      c.beginPath(); c.roundRect(kmX - 7, kmY - 8, 14, 16, 3); c.stroke();
      c.shadowBlur = 0; c.globalAlpha = 1;
    }
    // Boot greave — lower section of leg
    if (!flash) {
      const ftThighX = frontHipX + (frontFootX - frontHipX) * 0.55;
      const ftThighY = hipOriginY + (frontFootY - hipOriginY) * 0.55;
      c.strokeStyle = hd.armorLight;
      c.lineWidth = 18; c.lineCap = "round";
      c.beginPath(); c.moveTo(ftThighX, ftThighY); c.lineTo(frontFootX, frontFootY); c.stroke();
      c.strokeStyle = hd.armorMid;
      c.lineWidth = 12;
      c.beginPath(); c.moveTo(ftThighX, ftThighY); c.lineTo(frontFootX, frontFootY); c.stroke();
      // Toe cap — forward-facing side
      c.fillStyle = hd.armorLight;
      c.beginPath(); c.ellipse(frontFootX + fighter.facing * 6, frontFootY, 9, 5, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = hd.energyColor; c.lineWidth = 1.2; c.globalAlpha = 0.5;
      c.shadowBlur = 5; c.shadowColor = hd.energyGlow;
      c.beginPath(); c.ellipse(frontFootX + fighter.facing * 6, frontFootY, 9, 5, 0, 0, Math.PI * 2); c.stroke();
      c.shadowBlur = 0; c.globalAlpha = 1;
    }

    // ── Boot thrusters — fire when flying/sprinting ────────────────────────
    if (isSprinting && !flash) {
      for (const [bx, by] of [[frontFootX, frontFootY], [backFootX, backFootY]]) {
        const flameLen = 18;
        // Outer flame — straight down
        c.globalAlpha = 0.55;
        c.shadowBlur = 14; c.shadowColor = hd.energyGlow;
        const fg = c.createLinearGradient(bx, by, bx, by + flameLen);
        fg.addColorStop(0, "#00ddff");
        fg.addColorStop(0.5, "#0088cc");
        fg.addColorStop(1, "rgba(0,100,180,0)");
        c.fillStyle = fg;
        c.beginPath();
        c.moveTo(bx - 5, by + 2);
        c.lineTo(bx + 5, by + 2);
        c.lineTo(bx + 1, by + flameLen);
        c.lineTo(bx - 1, by + flameLen);
        c.closePath();
        c.fill();
        // Inner bright core
        c.globalAlpha = 0.85;
        c.fillStyle = "#ffffff";
        c.shadowBlur = 8; c.shadowColor = "#ffffff";
        c.beginPath();
        c.moveTo(bx - 2, by + 2);
        c.lineTo(bx + 2, by + 2);
        c.lineTo(bx, by + flameLen * 0.55);
        c.closePath();
        c.fill();
        c.shadowBlur = 0;
      }
      c.globalAlpha = 1;
    }

    // ── Front arm — armored ────────────────────────────────────────────────
    c.globalAlpha = 1;
    c.strokeStyle = flash ? "#ffffff" : hd.armorMid;
    c.lineWidth = 16; c.lineCap = "round";
    c.beginPath(); c.moveTo(frontArmX, armOriginY); c.lineTo(frontHandX, frontHandY); c.stroke();
    // Vambrace plate — on the forward-facing side
    if (!flash) {
      const vbX = frontArmX + (frontHandX - frontArmX) * 0.55 + fighter.facing * 3;
      const vbY = armOriginY + (frontHandY - armOriginY) * 0.55;
      c.fillStyle = hd.armorLight;
      c.beginPath(); c.roundRect(vbX - 6, vbY - 8, 12, 16, 3); c.fill();
      c.strokeStyle = hd.energyColor; c.lineWidth = 1; c.globalAlpha = 0.45;
      c.shadowBlur = 4; c.shadowColor = hd.energyGlow;
      c.beginPath(); c.roundRect(vbX - 6, vbY - 8, 12, 16, 3); c.stroke();
      c.shadowBlur = 0; c.globalAlpha = 1;
    }
  }

  if (isKnight) {
    const kd  = design;
    const now = performance.now();
    const f   = fighter.facing;
    const breathePulse = Math.sin(now / 800) * 0.5 + 0.5;
    
    // Declare isNewCNPose early to avoid TDZ (Temporal Dead Zone) errors
    const isNewCNPose = pose === "scarlet-jab" || pose === "moon-kick" || pose === "shadow-elbow" || pose === "crimson-sweep" || pose === "sword-drag";

    // ── Glow aura — pulsing crimson around the whole figure ───────────────
    if (!flash) {
      c.save();
      c.globalAlpha = 0.18 + breathePulse * 0.08;
      c.shadowBlur = 20;
      c.shadowColor = kd.armorAccent;
      c.strokeStyle = kd.armorRim;
      c.lineWidth = 8;
      c.beginPath();
      c.ellipse(0, -44, 28, 58, 0, 0, Math.PI * 2);
      c.stroke();
      c.shadowBlur = 0;
      c.restore();
    }

    // ── Back leg — armored greave ─────────────────────────────────────────
    c.globalAlpha = 0.22;
    c.strokeStyle = flash ? "#ffffff" : kd.armorDark;
    c.lineWidth = 22; c.lineCap = "round";
    c.beginPath(); c.moveTo(backHipX, hipOriginY); c.lineTo(backFootX, backFootY); c.stroke();
    c.globalAlpha = 0.7;
    c.strokeStyle = flash ? "#ffffff" : kd.armorMid;
    c.lineWidth = 14;
    c.beginPath(); c.moveTo(backHipX, hipOriginY); c.lineTo(backFootX, backFootY); c.stroke();

    // ── Back arm ───────────────────────────────────────────────────────────
    c.globalAlpha = 0.22;
    c.strokeStyle = flash ? "#ffffff" : kd.armorDark;
    c.lineWidth = 22; c.lineCap = "round";
    c.beginPath(); c.moveTo(backArmX, armOriginY); c.lineTo(backHandX, backHandY); c.stroke();
    c.globalAlpha = 0.7;
    c.strokeStyle = flash ? "#ffffff" : kd.armorMid;
    c.lineWidth = 14;
    c.beginPath(); c.moveTo(backArmX, armOriginY); c.lineTo(backHandX, backHandY); c.stroke();

    // ── Torso — broad breastplate ──────────────────────────────────────────
    c.globalAlpha = 1;
    // Glow layer
    if (!flash) {
      c.fillStyle = kd.armorMid;
      c.shadowBlur = 10; c.shadowColor = kd.armorRim;
      c.beginPath();
      c.roundRect(kd.glowBody.x, kd.glowBody.y, kd.glowBody.width, kd.glowBody.height, kd.glowBody.radius);
      c.fill();
      c.shadowBlur = 0;
    }
    // Main breastplate
    c.fillStyle = flash ? "#ffffff" : kd.armorDark;
    c.beginPath();
    c.roundRect(kd.body.x, kd.body.y, kd.body.width, kd.body.height, kd.body.radius);
    c.fill();
    // Breastplate face — slightly lighter center
    if (!flash) {
      c.fillStyle = kd.armorMid;
      c.beginPath();
      c.roundRect(kd.body.x + 4, kd.body.y + 4, kd.body.width - 8, kd.body.height - 8, 8);
      c.fill();
      // Center ridge line
      c.strokeStyle = kd.armorLight;
      c.lineWidth = 2;
      c.shadowBlur = 4; c.shadowColor = kd.armorRim;
      c.beginPath();
      c.moveTo(0, kd.body.y + 6);
      c.lineTo(0, kd.body.y + kd.body.height - 8);
      c.stroke();
      c.shadowBlur = 0;
      // Rim highlight
      c.strokeStyle = kd.armorRim;
      c.lineWidth = 1.5;
      c.globalAlpha = 0.5;
      c.beginPath();
      c.roundRect(kd.body.x, kd.body.y, kd.body.width, kd.body.height, kd.body.radius);
      c.stroke();
      c.globalAlpha = 1;
    }

    // ── Fauld (lower torso plates) ─────────────────────────────────────────
    if (!flash) {
      for (const plate of kd.fauld) {
        c.fillStyle = kd.armorDark;
        c.beginPath(); c.roundRect(plate.x, plate.y, plate.width, plate.height, plate.radius); c.fill();
        c.strokeStyle = kd.armorRim; c.lineWidth = 1; c.globalAlpha = 0.4;
        c.beginPath(); c.roundRect(plate.x, plate.y, plate.width, plate.height, plate.radius); c.stroke();
        c.globalAlpha = 1;
      }
    }

    // ── Tassets (hip armor) ────────────────────────────────────────────────
    if (!flash) {
      c.fillStyle = kd.armorDark;
      c.beginPath();
      c.moveTo(kd.tassets.left[0][0], kd.tassets.left[0][1]);
      for (const p of kd.tassets.left.slice(1)) c.lineTo(p[0], p[1]);
      c.closePath(); c.fill();
      c.beginPath();
      c.moveTo(kd.tassets.right[0][0], kd.tassets.right[0][1]);
      for (const p of kd.tassets.right.slice(1)) c.lineTo(p[0], p[1]);
      c.closePath(); c.fill();
      c.strokeStyle = kd.armorRim; c.lineWidth = 1; c.globalAlpha = 0.35;
      c.beginPath();
      c.moveTo(kd.tassets.left[0][0], kd.tassets.left[0][1]);
      for (const p of kd.tassets.left.slice(1)) c.lineTo(p[0], p[1]);
      c.closePath(); c.stroke();
      c.beginPath();
      c.moveTo(kd.tassets.right[0][0], kd.tassets.right[0][1]);
      for (const p of kd.tassets.right.slice(1)) c.lineTo(p[0], p[1]);
      c.closePath(); c.stroke();
      c.globalAlpha = 1;
    }

    // ── Front leg — armored greave ─────────────────────────────────────────
    // For new CN attack poses: two-segment leg with visible knee joint
    {
      const legOX = frontHipX, legOY = hipOriginY;
      const legEX = frontFootX, legEY = frontFootY;
      const legDX = legEX - legOX, legDY = legEY - legOY;
      const legLen = Math.sqrt(legDX * legDX + legDY * legDY) || 1;
      const legMX = (legOX + legEX) * 0.5, legMY = (legOY + legEY) * 0.5;
      const legPX = -legDY / legLen, legPY = legDX / legLen;

      let kneeOffsetScale = 0;
      if (pose === "moon-kick") {
        // Kick leg: knee bends forward then extends — knee pushes forward
        const kp = Math.min(1, Math.max(0, progress));
        if (kp > 0.35 && kp < 0.72) {
          const s = Math.min(1, (kp - 0.35) / 0.2);
          const r = kp > 0.6 ? 1 - (kp - 0.6) / 0.12 : 1;
          kneeOffsetScale = f * 22 * s * r; // knee pushes forward during kick
        } else {
          kneeOffsetScale = f * 8;
        }
      } else if (pose === "shadow-elbow") {
        // Lunge — front knee bent forward
        kneeOffsetScale = f * 16;
      } else if (pose === "crimson-sweep") {
        // Sweep leg: knee stays low, leg sweeps in arc
        const sp = Math.min(1, Math.max(0, progress));
        if (sp > 0.22 && sp < 0.78) {
          kneeOffsetScale = -12; // knee bends downward/outward during sweep
        } else {
          kneeOffsetScale = -6;
        }
      } else if (pose === "scarlet-jab") {
        // Slight forward knee bend for lunge
        kneeOffsetScale = f * 10;
      }

      const kneeX = legMX + legPX * kneeOffsetScale;
      const kneeY = legMY + legPY * kneeOffsetScale;

      c.globalAlpha = 0.22;
      c.strokeStyle = flash ? "#ffffff" : kd.armorDark;
      c.lineWidth = 22; c.lineCap = "round";
      c.beginPath(); c.moveTo(legOX, legOY); c.lineTo(kneeX, kneeY); c.lineTo(legEX, legEY); c.stroke();
      c.globalAlpha = 1;
      c.strokeStyle = flash ? "#ffffff" : kd.armorMid;
      c.lineWidth = 14;
      c.beginPath(); c.moveTo(legOX, legOY); c.lineTo(kneeX, kneeY); c.lineTo(legEX, legEY); c.stroke();

      // Knee plate — visible joint
      if (!flash) {
        c.fillStyle = kd.armorDark;
        c.shadowBlur = isNewCNPose ? 6 : 0; c.shadowColor = kd.armorRim;
        c.beginPath(); c.roundRect(kneeX - 7, kneeY - 10, 14, 20, 3); c.fill();
        c.strokeStyle = kd.armorRim; c.lineWidth = 1; c.globalAlpha = 0.4;
        c.beginPath(); c.roundRect(kneeX - 7, kneeY - 10, 14, 20, 3); c.stroke();
        c.shadowBlur = 0; c.globalAlpha = 1;
      }
    }

    // ── Sabatons (foot armor) — drawn at actual foot positions ────────────
    if (!flash) {
      c.fillStyle = kd.armorDark;
      c.beginPath(); c.roundRect(frontFootX - 9, frontFootY - 4, 18, 9, 3); c.fill();
      c.beginPath(); c.roundRect(backFootX  - 9, backFootY  - 4, 18, 9, 3); c.fill();
      c.strokeStyle = kd.armorRim; c.lineWidth = 1; c.globalAlpha = 0.4;
      c.beginPath(); c.roundRect(frontFootX - 9, frontFootY - 4, 18, 9, 3); c.stroke();
      c.beginPath(); c.roundRect(backFootX  - 9, backFootY  - 4, 18, 9, 3); c.stroke();
      c.globalAlpha = 1;
    }

    // ── Massive pauldrons (shoulder armor) ────────────────────────────────
    const lSX = kd.pauldrons.left.x;
    const lSY = kd.pauldrons.left.y;
    const rSX = kd.pauldrons.right.x;
    const rSY = kd.pauldrons.right.y;
    // Glow
    if (!flash) {
      c.fillStyle = kd.armorMid;
      c.shadowBlur = 8; c.shadowColor = kd.armorRim;
      c.beginPath(); c.arc(lSX, lSY, kd.pauldrons.left.radius + 3, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(rSX, rSY, kd.pauldrons.right.radius + 3, 0, Math.PI * 2); c.fill();
      c.shadowBlur = 0;
    }
    c.fillStyle = flash ? "#ffffff" : kd.armorDark;
    c.beginPath(); c.arc(lSX, lSY, kd.pauldrons.left.radius, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(rSX, rSY, kd.pauldrons.right.radius, 0, Math.PI * 2); c.fill();
    if (!flash) {
      c.strokeStyle = kd.armorRim; c.lineWidth = 1.5; c.globalAlpha = 0.5;
      c.beginPath(); c.arc(lSX, lSY, kd.pauldrons.left.radius, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.arc(rSX, rSY, kd.pauldrons.right.radius, 0, Math.PI * 2); c.stroke();
      c.globalAlpha = 1;
    }

    // ── Front arm — rerebrace + vambrace ──────────────────────────────────
    // For new CN attack poses: draw two-segment arm with visible elbow joint
    {
      const armOX = rSX, armOY = rSY + 6; // shoulder origin
      const armEX = frontHandX, armEY = frontHandY; // hand end

      // Compute elbow joint via perpendicular offset (IK-style)
      const armDX = armEX - armOX, armDY = armEY - armOY;
      const armLen = Math.sqrt(armDX * armDX + armDY * armDY) || 1;
      const armMX = (armOX + armEX) * 0.5, armMY = (armOY + armEY) * 0.5;
      // Perpendicular direction
      const armPX = -armDY / armLen, armPY = armDX / armLen;

      let elbowOffsetScale = 0; // 0 = straight line (default/idle)
      if (pose === "scarlet-jab") {
        // Arm nearly straight — tiny elbow bend inward
        elbowOffsetScale = -8;
      } else if (pose === "moon-kick") {
        // Arms tucked — elbows out for balance
        elbowOffsetScale = f * 14;
      } else if (pose === "shadow-elbow") {
        // Elbow drives UP — large upward bend, elbow is the weapon
        const ep = Math.min(1, Math.max(0, progress));
        if (ep > 0.2 && ep < 0.7) {
          const s = Math.min(1, (ep - 0.2) / 0.3);
          // Elbow bends sharply upward — offset perpendicular pushes elbow up
          elbowOffsetScale = -28 * s; // negative = upward (perpendicular to arm direction)
        } else {
          elbowOffsetScale = -8;
        }
      } else if (pose === "crimson-sweep") {
        // Arms spread for balance — elbows out
        elbowOffsetScale = f * 10;
      }

      const elbowX = armMX + armPX * elbowOffsetScale;
      const elbowY = armMY + armPY * elbowOffsetScale;

      // Draw two-segment arm
      c.globalAlpha = 0.22;
      c.strokeStyle = flash ? "#ffffff" : kd.armorDark;
      c.lineWidth = 22; c.lineCap = "round";
      c.beginPath(); c.moveTo(armOX, armOY); c.lineTo(elbowX, elbowY); c.lineTo(armEX, armEY); c.stroke();
      c.globalAlpha = 1;
      c.strokeStyle = flash ? "#ffffff" : kd.armorMid;
      c.lineWidth = 14;
      c.beginPath(); c.moveTo(armOX, armOY); c.lineTo(elbowX, elbowY); c.lineTo(armEX, armEY); c.stroke();

      // Elbow plate — visible joint for new poses
      if (!flash && isNewCNPose && elbowOffsetScale !== 0) {
        c.fillStyle = kd.armorLight;
        c.shadowBlur = 6; c.shadowColor = kd.armorRim;
        c.beginPath(); c.arc(elbowX, elbowY, 8, 0, Math.PI * 2); c.fill();
        c.strokeStyle = kd.armorRim; c.lineWidth = 1.5; c.globalAlpha = 0.6;
        c.beginPath(); c.arc(elbowX, elbowY, 8, 0, Math.PI * 2); c.stroke();
        c.shadowBlur = 0; c.globalAlpha = 1;
      }

      // Vambrace plate (for non-new poses)
      if (!flash && !isNewCNPose) {
        const vbMidX = (armOX + armEX) * 0.55;
        const vbMidY = (armOY + armEY) * 0.55;
        c.fillStyle = kd.armorDark;
        c.beginPath(); c.roundRect(vbMidX - 6, vbMidY - 9, 12, 18, 3); c.fill();
        c.strokeStyle = kd.armorRim; c.lineWidth = 1; c.globalAlpha = 0.4;
        c.beginPath(); c.roundRect(vbMidX - 6, vbMidY - 9, 12, 18, 3); c.stroke();
        c.globalAlpha = 1;
      }
    }

    // ── Back arm — rerebrace ───────────────────────────────────────────────
    c.globalAlpha = 0.22;
    c.strokeStyle = flash ? "#ffffff" : kd.armorDark;
    c.lineWidth = 22;
    c.beginPath(); c.moveTo(lSX, lSY + 6); c.lineTo(backHandX, backHandY); c.stroke();
    c.globalAlpha = 0.7;
    c.strokeStyle = flash ? "#ffffff" : kd.armorMid;
    c.lineWidth = 14;
    c.beginPath(); c.moveTo(lSX, lSY + 6); c.lineTo(backHandX, backHandY); c.stroke();
    c.globalAlpha = 1;

    // ── Gauntlets ─────────────────────────────────────────────────────────
    c.fillStyle = flash ? "#ffffff" : kd.armorDark;
    c.shadowBlur = flash ? 0 : 6; c.shadowColor = kd.armorRim;
    c.beginPath(); c.arc(frontHandX, frontHandY, kd.gauntlets.radius + 2, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(backHandX,  backHandY,  kd.gauntlets.radius,     0, Math.PI * 2); c.fill();
    if (!flash) {
      c.strokeStyle = kd.armorRim; c.lineWidth = 1.5; c.globalAlpha = 0.5;
      c.beginPath(); c.arc(frontHandX, frontHandY, kd.gauntlets.radius + 2, 0, Math.PI * 2); c.stroke();
      c.globalAlpha = 1;
    }
    c.shadowBlur = 0;

    // ── Great Helm ────────────────────────────────────────────────────────
    const hm = kd.helm;
    // Neck/gorget — connects helm to breastplate
    c.fillStyle = flash ? "#ffffff" : kd.armorDark;
    c.beginPath(); c.roundRect(-10, -86, 20, 14, 4); c.fill();
    // Helm dome
    if (!flash) {
      c.fillStyle = kd.armorMid;
      c.shadowBlur = 10; c.shadowColor = kd.armorRim;
      c.beginPath(); c.arc(hm.dome.x, hm.dome.y, hm.dome.radius + 3, 0, Math.PI * 2); c.fill();
      c.shadowBlur = 0;
    }
    c.fillStyle = flash ? "#ffffff" : kd.armorDark;
    c.beginPath(); c.arc(hm.dome.x, hm.dome.y, hm.dome.radius, 0, Math.PI * 2); c.fill();
    // Flat top plate
    c.fillStyle = flash ? "#ffffff" : kd.armorDark;
    c.beginPath(); c.roundRect(hm.topPlate.x, hm.topPlate.y, hm.topPlate.width, hm.topPlate.height, 2); c.fill();
    // Visor face plate
    c.fillStyle = flash ? "#ffffff" : kd.armorMid;
    c.beginPath(); c.roundRect(hm.visor.x, hm.visor.y, hm.visor.width, hm.visor.height, hm.visor.radius); c.fill();
    // Cheek guards
    c.fillStyle = flash ? "#ffffff" : kd.armorDark;
    c.beginPath(); c.roundRect(hm.cheekL.x, hm.cheekL.y, hm.cheekL.width, hm.cheekL.height, hm.cheekL.radius); c.fill();
    c.beginPath(); c.roundRect(hm.cheekR.x, hm.cheekR.y, hm.cheekR.width, hm.cheekR.height, hm.cheekR.radius); c.fill();
    // Helm rim highlights
    if (!flash) {
      c.strokeStyle = kd.armorRim; c.lineWidth = 1.5; c.globalAlpha = 0.55;
      c.shadowBlur = 4; c.shadowColor = kd.armorRim;
      c.beginPath(); c.arc(hm.dome.x, hm.dome.y, hm.dome.radius, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.roundRect(hm.visor.x, hm.visor.y, hm.visor.width, hm.visor.height, hm.visor.radius); c.stroke();
      c.shadowBlur = 0; c.globalAlpha = 1;
    }
    // Visor slit — narrow glowing eye
    {
      const slitX = f * 4; // offset toward facing direction
      const ep = Math.sin(now / 200) * 0.15 + 0.85;
      c.fillStyle = flash ? "#ffaaaa" : kd.eyeGlow.color;
      c.shadowBlur = flash ? 0 : 14;
      c.shadowColor = kd.eyeGlow.glowColor;
      c.globalAlpha = flash ? 1 : ep;
      c.beginPath();
      c.ellipse(slitX, hm.slitY, hm.slitW * 0.5, hm.slitH, 0, 0, Math.PI * 2);
      c.fill();
      // Bright core
      c.fillStyle = flash ? "#ffffff" : "#ff8888";
      c.shadowBlur = flash ? 0 : 8;
      c.shadowColor = "#ffffff";
      c.globalAlpha = flash ? 1 : ep * 0.8;
      c.beginPath();
      c.ellipse(slitX, hm.slitY, hm.slitW * 0.28, hm.slitH * 0.5, 0, 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = 1; c.shadowBlur = 0;
    }

    // ── Sword ─────────────────────────────────────────────────────────────
    // Only drawn for old sword poses — new CN moves are fist/kick based
    const swingJab   = pose === "jab";
    const swingBack  = pose === "backfist";
    const swingUpper = pose === "uppercut";
    const swingSpin  = pose === "spin-kick";
    // isNewCNPose already declared at the top of the knight block to avoid TDZ errors

    // ── NEW CN ATTACK VISUALS ─────────────────────────────────────────────
    if (isNewCNPose && !flash) {
      const atkP = progress;
      const f    = fighter.facing;

      if (pose === "scarlet-jab") {
        // Fast crimson fist streak — short red energy trail on the punch
        if (atkP > 0.15 && atkP < 0.75) {
          const sp = Math.min(1, (atkP - 0.15) / 0.4);
          const fp = atkP > 0.55 ? 1 - (atkP - 0.55) / 0.2 : 1;
          // Red energy trail behind the fist
          c.save();
          c.globalAlpha = sp * fp * 0.7;
          c.strokeStyle = "#cc0022";
          c.lineWidth = 10;
          c.lineCap = "round";
          c.shadowBlur = 18; c.shadowColor = "#ff2244";
          c.beginPath();
          c.moveTo(frontHandX - f * 22, frontHandY);
          c.lineTo(frontHandX, frontHandY);
          c.stroke();
          // Bright core streak
          c.globalAlpha = sp * fp * 0.9;
          c.strokeStyle = "#ff4466";
          c.lineWidth = 4;
          c.beginPath();
          c.moveTo(frontHandX - f * 18, frontHandY);
          c.lineTo(frontHandX, frontHandY);
          c.stroke();
          c.restore();
        }
        // Impact burst at hit window
        if (atkP >= 0.45 && atkP < 0.65) {
          const ip = Math.min(1, (atkP - 0.45) / 0.1);
          const fp = atkP > 0.55 ? 1 - (atkP - 0.55) / 0.1 : 1;
          c.save();
          c.globalAlpha = ip * fp * 0.85;
          c.fillStyle = "#ff2244";
          c.shadowBlur = 30; c.shadowColor = "#ff0022";
          c.beginPath(); c.arc(frontHandX, frontHandY, 14 * ip, 0, Math.PI * 2); c.fill();
          c.globalAlpha = ip * fp * 0.6;
          c.fillStyle = "#ffffff";
          c.beginPath(); c.arc(frontHandX, frontHandY, 7 * ip, 0, Math.PI * 2); c.fill();
          // Crimson sparks — 6 short lines radiating
          c.strokeStyle = "#ff4466"; c.lineWidth = 2;
          for (let k = 0; k < 6; k++) {
            const ang = (k / 6) * Math.PI * 2 + atkP * 4;
            c.globalAlpha = ip * fp * 0.7;
            c.beginPath();
            c.moveTo(frontHandX + Math.cos(ang) * 8, frontHandY + Math.sin(ang) * 8);
            c.lineTo(frontHandX + Math.cos(ang) * (18 + ip * 10), frontHandY + Math.sin(ang) * (18 + ip * 10));
            c.stroke();
          }
          c.restore();
        }

      } else if (pose === "moon-kick") {
        // Crescent-shaped red arc that lingers behind the kick
        if (atkP > 0.35 && atkP < 0.85) {
          const sp = Math.min(1, (atkP - 0.35) / 0.25);
          const fp = atkP > 0.72 ? 1 - (atkP - 0.72) / 0.13 : 1;
          c.save();
          c.globalAlpha = sp * fp * 0.75;
          c.shadowBlur = 22; c.shadowColor = "#cc0033";
          // Crescent arc — drawn as a thick arc behind the kick path
          c.strokeStyle = "#cc0022";
          c.lineWidth = 12;
          c.lineCap = "round";
          const arcCX = frontFootX - f * 10;
          const arcCY = frontFootY + 10;
          const arcR  = 32 + sp * 14;
          const arcStart = f > 0 ? -Math.PI * 0.7 : Math.PI * 0.3;
          const arcEnd   = f > 0 ? Math.PI * 0.1  : Math.PI * 1.1;
          c.beginPath(); c.arc(arcCX, arcCY, arcR, arcStart, arcEnd); c.stroke();
          // Bright inner crescent
          c.globalAlpha = sp * fp * 0.9;
          c.strokeStyle = "#ff2244";
          c.lineWidth = 5;
          c.beginPath(); c.arc(arcCX, arcCY, arcR - 4, arcStart, arcEnd); c.stroke();
          // Crescent tip glow dots
          c.globalAlpha = sp * fp * 0.8;
          c.fillStyle = "#ff4466";
          c.shadowBlur = 14; c.shadowColor = "#ff0022";
          c.beginPath(); c.arc(arcCX + Math.cos(arcStart) * arcR, arcCY + Math.sin(arcStart) * arcR, 5, 0, Math.PI * 2); c.fill();
          c.beginPath(); c.arc(arcCX + Math.cos(arcEnd) * arcR, arcCY + Math.sin(arcEnd) * arcR, 5, 0, Math.PI * 2); c.fill();
          c.restore();
        }

      } else if (pose === "shadow-elbow") {
        // Dark crimson-black aura flickers on the elbow before impact
        if (atkP > 0.2 && atkP < 0.7) {
          const sp = Math.min(1, (atkP - 0.2) / 0.25);
          const fp = atkP > 0.55 ? 1 - (atkP - 0.55) / 0.15 : 1;
          // Dark void aura — near-black with crimson edge
          c.save();
          c.globalAlpha = sp * fp * 0.6;
          c.fillStyle = "#0a0005";
          c.shadowBlur = 28; c.shadowColor = "#880011";
          c.beginPath(); c.arc(frontHandX, frontHandY, 20 * sp, 0, Math.PI * 2); c.fill();
          // Crimson rim
          c.globalAlpha = sp * fp * 0.8;
          c.strokeStyle = "#cc0022";
          c.lineWidth = 3;
          c.shadowBlur = 16; c.shadowColor = "#ff0022";
          c.beginPath(); c.arc(frontHandX, frontHandY, 20 * sp, 0, Math.PI * 2); c.stroke();
          // Flicker — dark tendrils
          c.strokeStyle = "#440008"; c.lineWidth = 2;
          for (let k = 0; k < 4; k++) {
            const ang = (k / 4) * Math.PI * 2 + sp * 3;
            c.globalAlpha = sp * fp * 0.5;
            c.beginPath();
            c.moveTo(frontHandX, frontHandY);
            c.lineTo(frontHandX + Math.cos(ang) * 24 * sp, frontHandY + Math.sin(ang) * 24 * sp);
            c.stroke();
          }
          c.restore();
        }
        // Heavy impact burst
        if (atkP >= 0.5 && atkP < 0.68) {
          const ip = Math.min(1, (atkP - 0.5) / 0.1);
          const fp = atkP > 0.6 ? 1 - (atkP - 0.6) / 0.08 : 1;
          c.save();
          c.globalAlpha = ip * fp * 0.9;
          c.fillStyle = "#880011";
          c.shadowBlur = 40; c.shadowColor = "#cc0022";
          c.beginPath(); c.arc(frontHandX, frontHandY, 22 * ip, 0, Math.PI * 2); c.fill();
          c.globalAlpha = ip * fp * 0.5;
          c.fillStyle = "#ffffff";
          c.beginPath(); c.arc(frontHandX, frontHandY, 10 * ip, 0, Math.PI * 2); c.fill();
          c.restore();
        }

      } else if (pose === "crimson-sweep") {
        // Glowing red ring on the ground as the leg sweeps through
        if (atkP > 0.22 && atkP < 0.85) {
          const sp = Math.min(1, (atkP - 0.22) / 0.3);
          const fp = atkP > 0.72 ? 1 - (atkP - 0.72) / 0.13 : 1;
          // Ground ring — ellipse at floor level
          c.save();
          c.globalAlpha = sp * fp * 0.7;
          c.strokeStyle = "#cc0022";
          c.lineWidth = 6;
          c.shadowBlur = 20; c.shadowColor = "#ff0022";
          // Partial ring that follows the sweep arc
          const sweepProgress = (atkP - 0.22) / 0.56;
          const ringR = 38 + sp * 12;
          c.beginPath();
          c.ellipse(0, 44, ringR, 10, 0, -Math.PI * 0.1, -Math.PI * 0.1 + sweepProgress * Math.PI * 1.6);
          c.stroke();
          // Bright inner ring
          c.globalAlpha = sp * fp * 0.85;
          c.strokeStyle = "#ff2244";
          c.lineWidth = 3;
          c.beginPath();
          c.ellipse(0, 44, ringR - 3, 8, 0, -Math.PI * 0.1, -Math.PI * 0.1 + sweepProgress * Math.PI * 1.6);
          c.stroke();
          // Sparks at the sweep tip
          c.globalAlpha = sp * fp * 0.8;
          c.fillStyle = "#ff4466";
          c.shadowBlur = 12; c.shadowColor = "#ff0022";
          c.beginPath(); c.arc(frontFootX, frontFootY, 7, 0, Math.PI * 2); c.fill();
          c.restore();
        }
      } else if (pose === "sword-drag") {
        // Crimson Nights dash — red energy streak trailing behind the body
        const f = fighter.facing;
        c.save();
        c.globalAlpha = 0.55;
        c.strokeStyle = "#cc0022";
        c.lineWidth = 14;
        c.lineCap = "round";
        c.shadowBlur = 20; c.shadowColor = "#ff0022";
        // Trail from behind body
        c.beginPath();
        c.moveTo(-f * 50, -40);
        c.lineTo(-f * 10, -44);
        c.stroke();
        c.globalAlpha = 0.75;
        c.strokeStyle = "#ff2244";
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(-f * 44, -40);
        c.lineTo(-f * 8, -44);
        c.stroke();
        // Bright core
        c.globalAlpha = 0.9;
        c.strokeStyle = "#ffffff";
        c.lineWidth = 2;
        c.shadowBlur = 10; c.shadowColor = "#ff4466";
        c.beginPath();
        c.moveTo(-f * 38, -40);
        c.lineTo(-f * 6, -44);
        c.stroke();
        c.restore();
      }
    }

    // ── STRAIGHT SWORD (only for old sword poses) ─────────────────────────
    if (!isNewCNPose) {
    c.save();
    c.lineCap = "round";
    c.lineJoin = "round";
    const atkProg = progress;
    const gripX = frontHandX * 0.65 + backHandX * 0.35 + (f * 1);
    const gripY = frontHandY * 0.65 + backHandY * 0.35;
    
    // Sword configuration — full longsword proportions
    const handleLength = 32;  // long two-handed grip
    const bladeLength  = 108; // blade from guard to tip
    
    // Base angle — half-swording diagonal: ~45° across body
    // Facing right: tip points up-right (-0.78 rad = -45°)
    // Facing left:  tip points up-left  (PI + 0.78 = 3.92 rad)
    let baseAngle = f > 0 ? -0.78 : 3.92;
    let swordOffsetX = 0;
    let swordOffsetY = 0;
    let rotationOffset = 0;
    
    if (swingJab) {
      // CRIMSON PIERCE — Oberhau: diagonal downward cut
      // Wind-up: sword high overhead. Strike: drives down-forward diagonally
      if (atkProg < 0.3) {
        const w = atkProg / 0.3;
        rotationOffset = f > 0 ? -w * 0.9 : w * 0.9;  // raises overhead
        swordOffsetY = -w * 20;
      } else {
        const s = (atkProg - 0.3) / 0.7;
        rotationOffset = f > 0 ? (-0.9 + s * 1.5) : (0.9 - s * 1.5); // sweeps down-forward
        swordOffsetX = f * s * 55;
        swordOffsetY = -20 + s * 30;
      }
    } else if (swingBack) {
      // BLOOD MOON ARC — Zwerchau: flat horizontal sweep at head height
      if (atkProg < 0.25) {
        const w = atkProg / 0.25;
        rotationOffset = f > 0 ? -w * 0.4 : w * 0.4;  // tilts to horizontal
        swordOffsetX = f * -w * 20;
        swordOffsetY = -w * 18;
      } else {
        const s = (atkProg - 0.25) / 0.75;
        // Stays near horizontal, sweeps forward
        rotationOffset = f > 0 ? (-0.4 + s * 0.35) : (0.4 - s * 0.35);
        swordOffsetX = f * (-20 + s * 100);
        swordOffsetY = -18 + s * 8;
      }
    } else if (swingUpper) {
      // SCARLET ASCENSION — Unterhau: rising cut from low to high
      if (atkProg < 0.2) {
        const w = atkProg / 0.2;
        rotationOffset = f > 0 ? w * 0.7 : -w * 0.7;  // dips blade down
        swordOffsetY = w * 16;
      } else {
        const s = (atkProg - 0.2) / 0.8;
        rotationOffset = f > 0 ? (0.7 - s * 1.8) : (-0.7 + s * 1.8); // sweeps up
        swordOffsetY = 16 - s * 72;
        swordOffsetX = f * s * 22;
      }
    } else if (swingSpin) {
      // CRIMSON TEMPEST — Sturzhau: full overhead spinning plunge
      rotationOffset = atkProg * Math.PI * 2.6;
      swordOffsetY = -Math.sin(atkProg * Math.PI) * 28;
      swordOffsetX = f * Math.sin(atkProg * Math.PI * 2) * 14;
    }
    
    // Calculate final angle (don't multiply by f to prevent flipping)
    const finalAngle = baseAngle + rotationOffset;
    const finalGripX = gripX + swordOffsetX;
    const finalGripY = gripY + swordOffsetY;
    
    // Calculate sword parts
    // Handle (from grip backwards)
    const handleEndX = finalGripX - Math.cos(finalAngle) * handleLength;
    const handleEndY = finalGripY - Math.sin(finalAngle) * handleLength;
    
    // Straight blade (from grip forward)
    const bladeTipX = finalGripX + Math.cos(finalAngle) * bladeLength;
    const bladeTipY = finalGripY + Math.sin(finalAngle) * bladeLength;
    
    // ── CRIMSON BLADE — dark steel, silver edges, ornate swept guard ──────
    {
      const bDir  = finalAngle;
      const bPerp = finalAngle + Math.PI / 2;
      const bW    = 5.5;    // half-width at base
      const bWmid = 3.5;    // half-width at mid (slight taper)
      const bWtip = 0.5;    // near-point tip

      const midFrac = 0.55; // where the mid-taper point sits along the blade
      const midX = finalGripX + Math.cos(bDir) * bladeLength * midFrac;
      const midY = finalGripY + Math.sin(bDir) * bladeLength * midFrac;

      const baseL = { x: finalGripX + Math.cos(bPerp) * bW,  y: finalGripY + Math.sin(bPerp) * bW  };
      const baseR = { x: finalGripX - Math.cos(bPerp) * bW,  y: finalGripY - Math.sin(bPerp) * bW  };
      const midL  = { x: midX + Math.cos(bPerp) * bWmid,     y: midY + Math.sin(bPerp) * bWmid     };
      const midR  = { x: midX - Math.cos(bPerp) * bWmid,     y: midY - Math.sin(bPerp) * bWmid     };
      const tipL  = { x: bladeTipX + Math.cos(bPerp) * bWtip, y: bladeTipY + Math.sin(bPerp) * bWtip };
      const tipR  = { x: bladeTipX - Math.cos(bPerp) * bWtip, y: bladeTipY - Math.sin(bPerp) * bWtip };

      // Attack glow
      if (activeAttack && !flash) {
        c.save();
        c.shadowBlur = 22;
        c.shadowColor = "#cc0022";
        c.globalAlpha = 0.4;
        c.fillStyle = "#ff3355";
        c.beginPath();
        c.moveTo(baseL.x, baseL.y); c.lineTo(baseR.x, baseR.y);
        c.lineTo(midR.x, midR.y);   c.lineTo(tipR.x, tipR.y);
        c.lineTo(tipL.x, tipL.y);   c.lineTo(midL.x, midL.y);
        c.closePath(); c.fill();
        c.shadowBlur = 0;
        c.restore();
      }

      // ── Blade body — near-black dark steel ──────────────────────────────
      c.globalAlpha = 1;
      c.fillStyle = flash ? "#ffffff" : "#1a0008";
      c.shadowBlur = flash ? 14 : 0;
      c.shadowColor = "#ffffff";
      c.beginPath();
      c.moveTo(baseL.x, baseL.y); c.lineTo(baseR.x, baseR.y);
      c.lineTo(midR.x, midR.y);   c.lineTo(tipR.x, tipR.y);
      c.lineTo(tipL.x, tipL.y);   c.lineTo(midL.x, midL.y);
      c.closePath(); c.fill();
      c.shadowBlur = 0;

      // ── Dark fuller — deep groove down the center ────────────────────────
      if (!flash) {
        const fW = 1.2;
        const fBaseX = finalGripX + Math.cos(bDir) * 8;
        const fBaseY = finalGripY + Math.sin(bDir) * 8;
        const fTipX  = bladeTipX  - Math.cos(bDir) * 18;
        const fTipY  = bladeTipY  - Math.sin(bDir) * 18;
        c.strokeStyle = "#0a0003";
        c.lineWidth = fW * 2.5;
        c.lineCap = "butt";
        c.beginPath();
        c.moveTo(fBaseX + Math.cos(bPerp) * fW, fBaseY + Math.sin(bPerp) * fW);
        c.lineTo(fTipX  + Math.cos(bPerp) * fW * 0.3, fTipY + Math.sin(bPerp) * fW * 0.3);
        c.stroke();
      }

      // ── Silver edge highlights — both sides ──────────────────────────────
      if (!flash) {
        // Left edge (bright)
        c.strokeStyle = "#cccccc";
        c.lineWidth = 1.8;
        c.lineCap = "butt";
        c.beginPath();
        c.moveTo(baseL.x, baseL.y);
        c.lineTo(midL.x, midL.y);
        c.lineTo(tipL.x, tipL.y);
        c.stroke();
        // Right edge (slightly dimmer)
        c.strokeStyle = "#aaaaaa";
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(baseR.x, baseR.y);
        c.lineTo(midR.x, midR.y);
        c.lineTo(tipR.x, tipR.y);
        c.stroke();
        // Tip glint
        c.fillStyle = "#ffffff";
        c.shadowBlur = 6;
        c.shadowColor = "#ffffff";
        c.beginPath();
        c.arc(bladeTipX, bladeTipY, 1.8, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;
      } else {
        c.fillStyle = "#ffffff";
        c.beginPath();
        c.arc(bladeTipX, bladeTipY, 2, 0, Math.PI * 2);
        c.fill();
      }
    }

    // ── ORNATE SWEPT CROSSGUARD — forward-curving horns ───────────────────
    {
      const gN  = finalAngle + Math.PI / 2; // perpendicular to blade
      const gFw = finalAngle;               // forward (blade direction)
      const gBk = finalAngle + Math.PI;     // backward (handle direction)

      // Guard center block — wider base for the horns
      const gcW = 8, gcH = 8;
      const gcL = { x: finalGripX + Math.cos(gN) * gcW,  y: finalGripY + Math.sin(gN) * gcW  };
      const gcR = { x: finalGripX - Math.cos(gN) * gcW,  y: finalGripY - Math.sin(gN) * gcW  };

      if (!flash) {
        // Outer glow
        c.save();
        c.globalAlpha = 0.35;
        c.shadowBlur = 12;
        c.shadowColor = "#cc0022";
        c.strokeStyle = "#880011";
        c.lineWidth = 14;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(gcL.x, gcL.y);
        c.lineTo(gcR.x, gcR.y);
        c.stroke();
        c.shadowBlur = 0;
        c.restore();
      }

      // Guard main bar — dark crimson
      c.fillStyle = flash ? "#ffffff" : "#1a0008";
      c.strokeStyle = flash ? "#ffffff" : "#3a0010";
      c.lineWidth = 2;
      c.lineCap = "round";
      // Draw as thick rounded bar
      c.save();
      c.shadowBlur = flash ? 0 : 4;
      c.shadowColor = "#cc0022";
      c.strokeStyle = flash ? "#ffffff" : "#1a0008";
      c.lineWidth = 14;
      c.beginPath();
      c.moveTo(gcL.x, gcL.y);
      c.lineTo(gcR.x, gcR.y);
      c.stroke();
      c.shadowBlur = 0;
      c.restore();

      // ── Swept horns — spread wide apart, then curve forward ─────────────
      // Each horn: starts at guard end, sweeps OUT wide, then curves forward
      const hornSpread = 22; // how far out each horn spreads perpendicular
      const hornCurve  = 8;  // how far forward the tip curves toward blade

      // Left horn tip — far out and slightly forward
      const lHornTip  = { x: gcL.x + Math.cos(gN) * hornSpread + Math.cos(gFw) * hornCurve,
                          y: gcL.y + Math.sin(gN) * hornSpread + Math.sin(gFw) * hornCurve };
      const lHornCtrl = { x: gcL.x + Math.cos(gN) * (hornSpread * 0.6) + Math.cos(gFw) * 3,
                          y: gcL.y + Math.sin(gN) * (hornSpread * 0.6) + Math.sin(gFw) * 3 };

      // Right horn tip — far out and slightly forward
      const rHornTip  = { x: gcR.x - Math.cos(gN) * hornSpread + Math.cos(gFw) * hornCurve,
                          y: gcR.y - Math.sin(gN) * hornSpread + Math.sin(gFw) * hornCurve };
      const rHornCtrl = { x: gcR.x - Math.cos(gN) * (hornSpread * 0.6) + Math.cos(gFw) * 3,
                          y: gcR.y - Math.sin(gN) * (hornSpread * 0.6) + Math.sin(gFw) * 3 };

      c.save();
      c.lineCap = "round";
      c.shadowBlur = flash ? 0 : 5;
      c.shadowColor = "#cc0022";

      // Horn bodies — dark steel
      c.strokeStyle = flash ? "#ffffff" : "#1a0008";
      c.lineWidth = 8;
      c.beginPath();
      c.moveTo(gcL.x, gcL.y);
      c.quadraticCurveTo(lHornCtrl.x, lHornCtrl.y, lHornTip.x, lHornTip.y);
      c.stroke();
      c.beginPath();
      c.moveTo(gcR.x, gcR.y);
      c.quadraticCurveTo(rHornCtrl.x, rHornCtrl.y, rHornTip.x, rHornTip.y);
      c.stroke();

      // Horn silver edge
      if (!flash) {
        c.strokeStyle = "#888888";
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(gcL.x, gcL.y);
        c.quadraticCurveTo(lHornCtrl.x, lHornCtrl.y, lHornTip.x, lHornTip.y);
        c.stroke();
        c.beginPath();
        c.moveTo(gcR.x, gcR.y);
        c.quadraticCurveTo(rHornCtrl.x, rHornCtrl.y, rHornTip.x, rHornTip.y);
        c.stroke();
      }

      // Horn tips — small sharp points
      c.fillStyle = flash ? "#ffffff" : "#cccccc";
      c.shadowBlur = flash ? 0 : 4;
      c.shadowColor = "#ffffff";
      c.beginPath(); c.arc(lHornTip.x, lHornTip.y, 2.5, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(rHornTip.x, rHornTip.y, 2.5, 0, Math.PI * 2); c.fill();
      c.shadowBlur = 0;
      c.restore();

      // Guard center crimson gem/detail
      if (!flash) {
        c.fillStyle = "#cc0022";
        c.shadowBlur = 8;
        c.shadowColor = "#ff2244";
        c.beginPath();
        c.arc(finalGripX, finalGripY, 3.5, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;
      }
    }

    // ── HANDLE — dark wrapped grip ─────────────────────────────────────────
    {
      const gN = finalAngle + Math.PI / 2;
      // Main grip — dark leather
      c.strokeStyle = flash ? "#ffffff" : "#1a0008";
      c.lineWidth = 7;
      c.lineCap = "butt";
      c.beginPath();
      c.moveTo(handleEndX, handleEndY);
      c.lineTo(finalGripX, finalGripY);
      c.stroke();
      // Wrap bindings — crimson thread
      if (!flash) {
        c.strokeStyle = "#550011";
        c.lineWidth = 2;
        for (let w = 0; w < 5; w++) {
          const wt = (w + 0.5) / 5;
          const wx = handleEndX + (finalGripX - handleEndX) * wt;
          const wy = handleEndY + (finalGripY - handleEndY) * wt;
          c.beginPath();
          c.moveTo(wx + Math.cos(gN) * 4, wy + Math.sin(gN) * 4);
          c.lineTo(wx - Math.cos(gN) * 4, wy - Math.sin(gN) * 4);
          c.stroke();
        }
      }
    }

    // ── POMMEL — spiked round pommel ──────────────────────────────────────
    {
      const pN = finalAngle + Math.PI / 2;
      // Round pommel base
      c.fillStyle = flash ? "#ffffff" : "#1a0008";
      c.shadowBlur = flash ? 0 : 5;
      c.shadowColor = "#cc0022";
      c.beginPath();
      c.arc(handleEndX, handleEndY, 5.5, 0, Math.PI * 2);
      c.fill();
      // Silver rim
      if (!flash) {
        c.strokeStyle = "#888888";
        c.lineWidth = 1.2;
        c.beginPath();
        c.arc(handleEndX, handleEndY, 5.5, 0, Math.PI * 2);
        c.stroke();
      }
      // Spike extending from pommel
      const spikeLen = 8;
      const spikeTipX = handleEndX - Math.cos(finalAngle) * spikeLen;
      const spikeTipY = handleEndY - Math.sin(finalAngle) * spikeLen;
      c.strokeStyle = flash ? "#ffffff" : "#cccccc";
      c.lineWidth = 2.5;
      c.lineCap = "round";
      c.shadowBlur = flash ? 0 : 3;
      c.shadowColor = "#ffffff";
      c.beginPath();
      c.moveTo(handleEndX, handleEndY);
      c.lineTo(spikeTipX, spikeTipY);
      c.stroke();
      c.shadowBlur = 0;
    }

    // ── Half-swording second grip — hand on blade in idle ─────────────────
    if (!activeAttack) {
      const gripFrac = 0.38;
      const bladeGripX = finalGripX + Math.cos(finalAngle) * (bladeLength * gripFrac);
      const bladeGripY = finalGripY + Math.sin(finalAngle) * (bladeLength * gripFrac);
      const gn = finalAngle + Math.PI / 2;
      c.globalAlpha = 1;
      c.fillStyle = flash ? "#ffffff" : "#1a0008";
      c.shadowBlur = flash ? 0 : 4;
      c.shadowColor = "#cc0022";
      c.beginPath();
      c.moveTo(bladeGripX + Math.cos(gn) * 7,  bladeGripY + Math.sin(gn) * 7);
      c.lineTo(bladeGripX - Math.cos(gn) * 7,  bladeGripY - Math.sin(gn) * 7);
      c.lineTo(bladeGripX - Math.cos(gn) * 7  + Math.cos(finalAngle) * 9,
               bladeGripY - Math.sin(gn) * (-7) + Math.sin(finalAngle) * 9);
      c.lineTo(bladeGripX + Math.cos(gn) * 7  + Math.cos(finalAngle) * 9,
               bladeGripY + Math.sin(gn) * 7   + Math.sin(finalAngle) * 9);
      c.closePath();
      c.fill();
      c.strokeStyle = flash ? "#ffffff" : "#550011";
      c.lineWidth = 1.5;
      c.lineCap = "round";
      for (let w = 0; w < 3; w++) {
        const wt = (w + 0.5) / 3;
        const wx = bladeGripX + Math.cos(finalAngle) * (9 * wt);
        const wy = bladeGripY + Math.sin(finalAngle) * (9 * wt);
        c.beginPath();
        c.moveTo(wx + Math.cos(gn) * 7, wy + Math.sin(gn) * 7);
        c.lineTo(wx - Math.cos(gn) * 7, wy - Math.sin(gn) * 7);
        c.stroke();
      }
      c.shadowBlur = 0;
    }
    
    c.restore();
    } // end if (!isNewCNPose) — sword block

    // intro animation override
    if (fighter.introActive) {
      const it = fighter.introTimer;
      c.save();
      if (it < 40) {
        // arms spread wide
        const spread = it / 40;
        c.strokeStyle = flash ? "#ffffff" : base;
        c.lineWidth = 13;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(-10, -52); c.lineTo(-10 - spread * 30, -52 + spread * 10);
        c.moveTo(10, -52);  c.lineTo(10 + spread * 30, -52 + spread * 10);
        c.stroke();
        c.fillStyle = flash ? "#ffffff" : design.gauntlets.color;
        c.beginPath(); c.arc(-10 - spread * 30, -52 + spread * 10, 8, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(10 + spread * 30, -52 + spread * 10, 8, 0, Math.PI * 2); c.fill();
      } else if (it < 80) {
        // hands reach back
        const reach = (it - 40) / 40;
        c.strokeStyle = flash ? "#ffffff" : base;
        c.lineWidth = 13;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(-10, -52); c.lineTo(-40 + reach * 20, -52 - reach * 20);
        c.moveTo(10, -52);  c.lineTo(40 - reach * 20, -52 - reach * 20);
        c.stroke();
        c.fillStyle = flash ? "#ffffff" : design.gauntlets.color;
        c.beginPath(); c.arc(-40 + reach * 20, -52 - reach * 20, 8, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(40 - reach * 20, -52 - reach * 20, 8, 0, Math.PI * 2); c.fill();
      } else {
        // sword flies in from behind
        const fly = Math.min(1, (it - 80) / 50);
        const swordStartX = fighter.facing * -200;
        const swordEndX = fighter.facing * 60;
        const sx = swordStartX + (swordEndX - swordStartX) * fly;
        const sy = -130 + fly * 32;
        c.strokeStyle = "#f9edf1";
        c.lineWidth = 10;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(sx - fighter.facing * 60, sy + 60);
        c.lineTo(sx, sy);
        c.stroke();
        c.shadowBlur = 12;
        c.shadowColor = "#ffffff";
        c.strokeStyle = "#ffffff";
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(sx - fighter.facing * 60, sy + 60);
        c.lineTo(sx, sy);
        c.stroke();
        c.shadowBlur = 0;
      }
      c.restore();
    }

    // knight special: spikes drawn in world space, need to restore and re-save
    if (fighter.knightSpecialActive && fighter.knightSpecialPhase === 0) {
      // stab pose ? sword driven into ground
      c.save();
      c.strokeStyle = flash ? "#ffffff" : "#f9edf1";
      c.lineWidth = 10;
      c.lineCap = "round";
      c.shadowBlur = 14;
      c.shadowColor = "#ff2244";
      c.beginPath();
      c.moveTo(fighter.facing * 8, -30);
      c.lineTo(fighter.facing * 8, 30);
      c.stroke();
      c.restore();
    }
  } else if (isShadow) {
    // ─── SHADOW BRAWLER — Living Darkness ─────────────────────────────────
    const sd  = design;
    const now = performance.now();
    const sdT = now / 200;
    const f   = fighter.facing;

    // ── Motion trail: dark afterimages when moving ─────────────────────────
    if (isShadowMoving) {
      c.save();
      for (let i = 1; i <= 4; i++) {
        c.globalAlpha = 0.22 - i * 0.04;
        c.fillStyle = "#1a0030";
        c.shadowBlur = 10;
        c.shadowColor = "#6600cc";
        c.beginPath();
        c.roundRect(sd.body.x - f * i * 13, sd.body.y, sd.body.width, sd.body.height, sd.body.radius);
        c.fill();
        c.beginPath();
        c.arc(-f * i * 13, sd.head.y, 18, 0, Math.PI * 2);
        c.fill();
      }
      c.shadowBlur = 0;
      c.restore();
    }
    
    // ── Outer void aura ────────────────────────────────────────────────────
    if (!flash) {
      const auraPulse = Math.sin(now / 320) * 0.12 + 0.22;
      c.save();
      c.globalAlpha = auraPulse;
      c.strokeStyle = "#5500bb";
      c.lineWidth = 8;
      c.shadowBlur = 30;
      c.shadowColor = "#7700ff";
      c.beginPath();
      c.ellipse(0, -54, 38, 66, 0, 0, Math.PI * 2);
      c.stroke();
      c.shadowBlur = 0;
      c.restore();
    }

    // ── Void cloak + hood billowing behind body ────────────────────────────
    {
      const cs1 = Math.sin(sdT * 0.9) * 6;
      const cs2 = Math.sin(sdT * 0.7 + 1.2) * 4;
      c.save();
      c.scale(f, 1);

      // Cloak glow layer — wider shoulders at (-20, -78)
      if (!flash) {
        c.globalAlpha = 0.3;
        c.shadowBlur = 22;
        c.shadowColor = "#9933ff";
        c.fillStyle = "#7700ff";
        c.beginPath();
        c.moveTo(-20, -78);
        c.bezierCurveTo(-36, -56 + cs1, -54 + cs2, -8, -46, 32 + cs1);
        c.lineTo(-28, 44 + cs1 * 0.5);
        c.lineTo(-12, 26);
        c.lineTo(0,   38 + cs2);
        c.lineTo(12,  24);
        c.lineTo(28,  42 + cs1);
        c.lineTo(20, -78);
        c.closePath();
        c.fill();
        c.shadowBlur = 0;
      }

      // Cloak main — deep void black
      c.globalAlpha = flash ? 0.7 : 0.94;
      c.fillStyle = flash ? "#ffffff" : "#07000f";
      c.beginPath();
      c.moveTo(-20, -78);
      c.bezierCurveTo(-34, -54 + cs1, -50 + cs2, -6, -42, 30 + cs1);
      c.lineTo(-24, 42 + cs1 * 0.5);
      c.lineTo(-10, 24);
      c.lineTo(0,   36 + cs2);
      c.lineTo(10,  22);
      c.lineTo(26,  40 + cs1);
      c.lineTo(20, -78);
      c.closePath();
      c.fill();

      // ── No hood — just a small void orb head floating above the body ────
      // Head is drawn later via sd.head (radius 18 in design = the body-head)
      // The "face" is just the tiny orb at the very top
      // (hood removed — cloak rim still draws the left edge below)

      // Cloak purple rim — left edge only (no hood rim)
      if (!flash) {
        c.globalAlpha = 0.6;
        c.strokeStyle = "#6600cc";
        c.lineWidth = 1.8;
        c.shadowBlur = 7;
        c.shadowColor = "#9933ff";
        // Cloak left edge
        c.beginPath();
        c.moveTo(-20, -78);
        c.bezierCurveTo(-34, -54 + cs1, -50 + cs2, -6, -42, 30 + cs1);
        c.lineTo(-24, 42 + cs1 * 0.5);
        c.stroke();
        c.shadowBlur = 0;
      }

      // Writhing tendrils from cloak hem
      if (!flash) {
        const tdData = [
          { bx: -28, by: 26, len: 32, ph: 0.0 },
          { bx: -12, by: 30, len: 26, ph: 1.1 },
          { bx:   5, by: 28, len: 30, ph: 2.2 },
          { bx:  22, by: 24, len: 24, ph: 3.3 }
        ];
        for (const td of tdData) {
          const w1 = Math.sin(sdT * 1.1 + td.ph) * 9;
          const w2 = Math.sin(sdT * 0.8 + td.ph + 1) * 7;
          const tg = c.createLinearGradient(td.bx, td.by, td.bx + w1, td.by + td.len + w2);
          tg.addColorStop(0, "#7700ff");
          tg.addColorStop(0.5, "#4400aa");
          tg.addColorStop(1, "rgba(30,0,60,0)");
          c.globalAlpha = 0.7;
          c.strokeStyle = tg;
          c.lineWidth = 3.5;
          c.lineCap = "round";
          c.shadowBlur = 10;
          c.shadowColor = "#7700ff";
          c.beginPath();
          c.moveTo(td.bx, td.by);
          c.quadraticCurveTo(td.bx + w1 * 0.5, td.by + td.len * 0.5, td.bx + w1, td.by + td.len + w2);
          c.stroke();
        }
        c.shadowBlur = 0;
      }
      c.restore();
    }

    // ── Back arm (dim, behind body) ────────────────────────────────────────
    c.lineCap = "round";
    c.globalAlpha = 0.2;
    c.strokeStyle = flash ? "#ffffff" : "#1a0030";
    c.lineWidth = 26;
    c.beginPath(); c.moveTo(backArmX, armOriginY); c.lineTo(backHandX, backHandY); c.stroke();
    c.globalAlpha = 0.65;
    c.strokeStyle = flash ? "#ffffff" : "#2a0050";
    c.lineWidth = 16;
    c.beginPath(); c.moveTo(backArmX, armOriginY); c.lineTo(backHandX, backHandY); c.stroke();

    // ── Back leg ───────────────────────────────────────────────────────────
    c.globalAlpha = 0.2;
    c.strokeStyle = flash ? "#ffffff" : "#1a0030";
    c.lineWidth = 28;
    c.beginPath(); c.moveTo(backHipX, hipOriginY); c.lineTo(backFootX, backFootY); c.stroke();
    c.globalAlpha = 0.65;
    c.strokeStyle = flash ? "#ffffff" : "#2a0050";
    c.lineWidth = 18;
    c.beginPath(); c.moveTo(backHipX, hipOriginY); c.lineTo(backFootX, backFootY); c.stroke();

    // ── Body — pure void silhouette ────────────────────────────────────────
    c.globalAlpha = 1;
    c.fillStyle = flash ? "#ffffff" : "#060010";
    c.shadowBlur = flash ? 20 : 0;
    c.shadowColor = "#ffffff";
    // Neck — wider to match bulked body
    c.beginPath();
    c.roundRect(-8, -86, 16, 14, 5);
    c.fill();
    // Body
    c.beginPath();
    c.roundRect(sd.body.x, sd.body.y, sd.body.width, sd.body.height, sd.body.radius);
    c.fill();
    c.shadowBlur = 0;
    if (!flash) {
      c.globalAlpha = 0.45;
      c.strokeStyle = "#5500aa";
      c.lineWidth = 1.5;
      c.shadowBlur = 6;
      c.shadowColor = "#9933ff";
      c.beginPath();
      c.roundRect(sd.body.x, sd.body.y, sd.body.width, sd.body.height, sd.body.radius);
      c.stroke();
      c.shadowBlur = 0;
    }

    // ── Void scarf + shadow tentacles ─────────────────────────────────────
    {
      const scarfT  = now / 200;
      const scarfY  = -84;
      const scarfC  = flash ? "#ffffff" : "#8855bb";
      const scarfC2 = flash ? "#ffffff" : "#6633aa";

      // ── Main neck band ─────────────────────────────────────────────────
      c.globalAlpha = 1;
      c.fillStyle = scarfC;
      c.shadowBlur = flash ? 0 : 8;
      c.shadowColor = "#9933ff";
      c.beginPath();
      c.moveTo(-14, scarfY - 4);
      c.bezierCurveTo(-8, scarfY - 7, -4, scarfY - 1, 0, scarfY - 3);
      c.bezierCurveTo(4, scarfY - 5, 8, scarfY, 14, scarfY - 3);
      c.lineTo(14, scarfY + 7);
      c.bezierCurveTo(8, scarfY + 11, 4, scarfY + 6, 0, scarfY + 9);
      c.bezierCurveTo(-4, scarfY + 6, -8, scarfY + 12, -14, scarfY + 7);
      c.closePath();
      c.fill();
      c.shadowBlur = 0;

      // ── Main scarf tail — longer, streams further behind ──────────────
      c.globalAlpha = 0.9;
      c.strokeStyle = scarfC;
      c.lineWidth = 11;
      c.lineCap = "round";
      c.shadowBlur = flash ? 0 : 6;
      c.shadowColor = "#9933ff";
      c.beginPath();
      c.moveTo(f * -14, scarfY + 2);
      c.bezierCurveTo(
        f * -32, scarfY + Math.sin(scarfT) * 7,
        f * -54, scarfY - 5 + Math.sin(scarfT + 1) * 9,
        f * -80, scarfY + 4 + Math.sin(scarfT + 2) * 10
      );
      c.stroke();
      c.shadowBlur = 0;

      // Torn shreds at main tail end
      const tearEndX = f * -80;
      const tearEndY = scarfY + 4 + Math.sin(scarfT + 2) * 10;
      for (let i = 0; i < 3; i++) {
        c.globalAlpha = 0.65 - i * 0.15;
        c.lineWidth = 5 - i * 1.2;
        c.strokeStyle = i === 0 ? scarfC : scarfC2;
        const offY = (i - 1) * 7;
        const tearLen = 18 - i * 4;
        c.beginPath();
        c.moveTo(tearEndX, tearEndY + offY);
        c.bezierCurveTo(
          f * (-80 - tearLen * 0.4), tearEndY + offY + Math.sin(scarfT + i) * 5,
          f * (-80 - tearLen * 0.7), tearEndY + offY - Math.sin(scarfT + i + 1) * 4,
          f * (-80 - tearLen),       tearEndY + offY + Math.sin(scarfT + i + 2) * 6
        );
        c.stroke();
      }

      // ── Upper tentacle — rises from neck, curves up and behind ─────────
      c.globalAlpha = 0.78;
      c.strokeStyle = scarfC2;
      c.lineWidth = 7;
      c.lineCap = "round";
      c.shadowBlur = flash ? 0 : 5;
      c.shadowColor = "#7700ff";
      c.beginPath();
      c.moveTo(f * -10, scarfY - 6);
      c.bezierCurveTo(
        f * -22, scarfY - 18 + Math.sin(scarfT * 1.3) * 8,
        f * -40, scarfY - 32 + Math.sin(scarfT * 1.1 + 0.8) * 10,
        f * -65, scarfY - 22 + Math.sin(scarfT * 0.9 + 1.6) * 12
      );
      c.stroke();
      // Upper tentacle tip shreds
      const upTipX = f * -65;
      const upTipY = scarfY - 22 + Math.sin(scarfT * 0.9 + 1.6) * 12;
      for (let i = 0; i < 2; i++) {
        c.globalAlpha = 0.5 - i * 0.15;
        c.lineWidth = 3.5 - i;
        c.beginPath();
        c.moveTo(upTipX, upTipY);
        c.bezierCurveTo(
          f * (-65 - 8 - i * 4), upTipY - 6 + Math.sin(scarfT + i) * 5,
          f * (-65 - 14 - i * 4), upTipY - 2 + Math.sin(scarfT + i + 1) * 4,
          f * (-65 - 20 - i * 4), upTipY + 3 + Math.sin(scarfT + i + 2) * 6
        );
        c.stroke();
      }

      // ── Lower tentacle — drops from neck, curves down and behind ───────
      c.globalAlpha = 0.78;
      c.strokeStyle = scarfC2;
      c.lineWidth = 7;
      c.shadowBlur = flash ? 0 : 5;
      c.shadowColor = "#7700ff";
      c.beginPath();
      c.moveTo(f * -10, scarfY + 8);
      c.bezierCurveTo(
        f * -24, scarfY + 22 + Math.sin(scarfT * 1.2 + 0.5) * 8,
        f * -44, scarfY + 36 + Math.sin(scarfT * 1.0 + 1.2) * 10,
        f * -68, scarfY + 28 + Math.sin(scarfT * 0.8 + 2.0) * 12
      );
      c.stroke();
      // Lower tentacle tip shreds
      const dnTipX = f * -68;
      const dnTipY = scarfY + 28 + Math.sin(scarfT * 0.8 + 2.0) * 12;
      for (let i = 0; i < 2; i++) {
        c.globalAlpha = 0.5 - i * 0.15;
        c.lineWidth = 3.5 - i;
        c.beginPath();
        c.moveTo(dnTipX, dnTipY);
        c.bezierCurveTo(
          f * (-68 - 8 - i * 4), dnTipY + 5 + Math.sin(scarfT + i) * 5,
          f * (-68 - 14 - i * 4), dnTipY + 2 + Math.sin(scarfT + i + 1) * 4,
          f * (-68 - 20 - i * 4), dnTipY - 3 + Math.sin(scarfT + i + 2) * 6
        );
        c.stroke();
      }

      c.shadowBlur = 0;
      c.globalAlpha = 1;
    }

    // ── Tentacle strike — stretch toward opponent ──────────────────────────
    if (fighter.tentacleStrike && fighter.tentacleTarget && !flash) {
      const tt = fighter.tentacleTimer; // 0→2
      // Stretch phase 0→1, retract phase 1→2
      const stretch = tt <= 1 ? tt : 2 - tt; // 0→1→0
      const eased   = stretch < 0.5
        ? 2 * stretch * stretch
        : 1 - Math.pow(-2 * stretch + 2, 2) / 2; // ease in-out

      // Target position in local (translated) coords
      const oppScreenX = toScreenX(fighter.tentacleTarget.x);
      const myScreenX  = toScreenX(fighter.x);
      const localTargX = (oppScreenX - myScreenX) * eased;
      const localTargY = (fighter.tentacleTarget.y - fighter.y - 60) * eased;

      // Three tentacles — upper, middle, lower
      const tentacleData = [
        { baseY: -100, offY: -22, color: "#9944cc", glow: "#cc66ff", w: 7 },
        { baseY: -84,  offY:   0, color: "#8855bb", glow: "#b366ff", w: 9 },
        { baseY: -68,  offY:  20, color: "#6633aa", glow: "#9933ff", w: 7 }
      ];

      c.save();
      for (const td of tentacleData) {
        const tipX = localTargX;
        const tipY = localTargY + td.offY * (1 - eased * 0.5);
        const midX = localTargX * 0.5 + Math.sin(now / 120 + td.offY) * 12;
        const midY = td.baseY + (tipY - td.baseY) * 0.5 + Math.cos(now / 100 + td.offY) * 8;

        // Glow layer
        c.globalAlpha = 0.35 * eased;
        c.strokeStyle = td.glow;
        c.lineWidth = td.w + 8;
        c.lineCap = "round";
        c.shadowBlur = 16;
        c.shadowColor = td.glow;
        c.beginPath();
        c.moveTo(f * -14, td.baseY);
        c.quadraticCurveTo(midX, midY, tipX, tipY);
        c.stroke();
        c.shadowBlur = 0;

        // Main tentacle body
        c.globalAlpha = 0.9 * eased;
        c.strokeStyle = td.color;
        c.lineWidth = td.w;
        c.beginPath();
        c.moveTo(f * -14, td.baseY);
        c.quadraticCurveTo(midX, midY, tipX, tipY);
        c.stroke();

        // Tip orb
        c.globalAlpha = eased;
        c.fillStyle = "#ffffff";
        c.shadowBlur = 14;
        c.shadowColor = td.glow;
        c.beginPath();
        c.arc(tipX, tipY, 5, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;
      }
      c.restore();
    }

    // Void energy cracks on chest
    if (!flash) {
      const cp = Math.sin(now / 250) * 0.35 + 0.65;
      c.globalAlpha = cp * 0.85;
      c.strokeStyle = "#9933ff";
      c.lineWidth = 1.2;
      c.shadowBlur = 8;
      c.shadowColor = "#cc66ff";
      c.beginPath(); c.moveTo(-7,-66); c.lineTo(-3,-56); c.lineTo(-8,-48); c.stroke();
      c.beginPath(); c.moveTo( 7,-64); c.lineTo( 3,-54); c.lineTo( 6,-46); c.stroke();
      c.beginPath(); c.moveTo( 0,-62); c.lineTo(-2,-52); c.lineTo( 2,-44); c.stroke();
      c.shadowBlur = 0;
    }

    // ── Front arm ─────────────────────────────────────────────────────────
    c.globalAlpha = 0.2;
    c.strokeStyle = flash ? "#ffffff" : "#1a0030";
    c.lineWidth = 26;
    c.lineCap = "round";
    c.beginPath(); c.moveTo(frontArmX, armOriginY); c.lineTo(frontHandX, frontHandY); c.stroke();
    c.globalAlpha = 1;
    c.strokeStyle = flash ? "#ffffff" : "#2a0050";
    c.lineWidth = 16;
    c.beginPath(); c.moveTo(frontArmX, armOriginY); c.lineTo(frontHandX, frontHandY); c.stroke();

    // ── Front leg ─────────────────────────────────────────────────────────
    c.globalAlpha = 0.2;
    c.strokeStyle = flash ? "#ffffff" : "#1a0030";
    c.lineWidth = 28;
    c.beginPath(); c.moveTo(frontHipX, hipOriginY); c.lineTo(frontFootX, frontFootY); c.stroke();
    c.globalAlpha = 1;
    c.strokeStyle = flash ? "#ffffff" : "#2a0050";
    c.lineWidth = 18;
    c.beginPath(); c.moveTo(frontHipX, hipOriginY); c.lineTo(frontFootX, frontFootY); c.stroke();

    // ── Void hands — bigger dark orbs ─────────────────────────────────────
    c.fillStyle = flash ? "#ffffff" : "#080014";
    c.shadowBlur = flash ? 0 : 16;
    c.shadowColor = "#7700ff";
    c.beginPath(); c.arc(frontHandX, frontHandY, 10, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(backHandX,  backHandY,  8,  0, Math.PI * 2); c.fill();
    if (!flash) {
      c.globalAlpha = 0.5;
      c.strokeStyle = "#9933ff";
      c.lineWidth = 1.5;
      c.beginPath(); c.arc(frontHandX, frontHandY, 10, 0, Math.PI * 2); c.stroke();
    }
    c.globalAlpha = 1;
    c.shadowBlur = 0;
    
    // ── Shadow hands effect (after 3rd combo hit) ─────────────────────────
    if (fighter.shadowHandsActive && !flash) {
      const ht  = now / 100;
      const hp  = Math.sin(ht) * 0.3 + 0.7;
      for (let i = 0; i < 5; i++) {
        const ang = (i / 5) * Math.PI * 2 + ht * 0.4;
        const rad = 38 + Math.sin(ht + i) * 10;
        const hx  = Math.cos(ang) * rad;
        const hy  = -55 + Math.sin(ang) * rad * 0.5;
        c.save();
        c.globalAlpha = 0.7 * hp;
        c.fillStyle = "#080014";
        c.shadowBlur = 22;
        c.shadowColor = "#9933ff";
        c.beginPath(); c.arc(hx, hy, 9, 0, Math.PI * 2); c.fill();
        c.globalAlpha = 0.55 * hp;
        c.strokeStyle = "#7700ff";
        c.lineWidth = 2.5;
        c.lineCap = "round";
        for (let fi = 0; fi < 4; fi++) {
          const fa = ang + (fi - 1.5) * 0.28;
          c.beginPath();
          c.moveTo(hx, hy);
          c.lineTo(hx + Math.cos(fa) * 12, hy + Math.sin(fa) * 12);
          c.stroke();
        }
        c.restore();
      }
    }

    // ── Head — void orb ────────────────────────────────────────────────────
    c.globalAlpha = 1;
    c.fillStyle = flash ? "#ffffff" : "#050010";
    c.shadowBlur = flash ? 16 : 8;
    c.shadowColor = flash ? "#ffffff" : "#7700ff";
    c.beginPath();
    c.arc(sd.head.x, sd.head.y, sd.head.radius, 0, Math.PI * 2);
    c.fill();
    c.shadowBlur = 0;
    if (!flash) {
      c.globalAlpha = 0.5;
      c.strokeStyle = "#9933ff";
      c.lineWidth = 1.2;
      c.shadowBlur = 6;
      c.shadowColor = "#cc66ff";
      c.beginPath();
      c.arc(sd.head.x, sd.head.y, sd.head.radius, 0, Math.PI * 2);
      c.stroke();
      c.shadowBlur = 0;
    }

    // ── Deep cowl hood — proper fabric hood sitting over the head ─────────
    // Drawn as overlapping shapes: outer hood dome + side drapes + dark face opening
    if (!flash) {
      c.save();
      const hx = sd.head.x;
      const hy = sd.head.y; // -100
      const hr = sd.head.radius; // 18

      // ── Outer hood dome — slightly larger than head, rounded top ─────────
      c.globalAlpha = 0.97;
      c.fillStyle = "#06000e";
      c.shadowBlur = 10;
      c.shadowColor = "#5500aa";
      c.beginPath();
      // Hood dome: full circle slightly bigger than head
      c.arc(hx, hy - 2, hr + 6, 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = 0;

      // ── Hood side drapes — fabric falling down each side ──────────────────
      // Left drape (back side when facing right)
      c.globalAlpha = 0.94;
      c.fillStyle = "#05000c";
      c.beginPath();
      c.moveTo(hx - (hr + 4), hy - 8);
      c.bezierCurveTo(hx - (hr + 10), hy + 4, hx - (hr + 8), hy + 16, hx - (hr - 2), hy + 22);
      c.lineTo(hx - (hr - 6), hy + 22);
      c.bezierCurveTo(hx - (hr + 2), hy + 12, hx - (hr + 4), hy + 2, hx - (hr + 1), hy - 6);
      c.closePath();
      c.fill();

      // Right drape (forward side when facing right — shorter, reveals eye area)
      c.beginPath();
      c.moveTo(hx + (hr + 4), hy - 8);
      c.bezierCurveTo(hx + (hr + 10), hy + 4, hx + (hr + 8), hy + 16, hx + (hr - 2), hy + 22);
      c.lineTo(hx + (hr - 6), hy + 22);
      c.bezierCurveTo(hx + (hr + 2), hy + 12, hx + (hr + 4), hy + 2, hx + (hr + 1), hy - 6);
      c.closePath();
      c.fill();

      // ── Face opening — dark oval shadow inside the hood ───────────────────
      // The opening is on the FORWARD side (toward opponent)
      // f=1 facing right: opening shifted right; f=-1 facing left: shifted left
      const openOffX = f * 5; // shift opening toward facing direction
      c.globalAlpha = 0.92;
      c.fillStyle = "#020006";
      c.beginPath();
      // Oval opening: wider on forward side, narrower on back
      c.ellipse(hx + openOffX, hy, hr * 0.55, hr * 0.72, 0, 0, Math.PI * 2);
      c.fill();

      // ── Hood rim highlight — purple edge ──────────────────────────────────
      c.globalAlpha = 0.55;
      c.strokeStyle = "#6600cc";
      c.lineWidth = 1.8;
      c.shadowBlur = 7;
      c.shadowColor = "#9933ff";
      c.beginPath();
      c.arc(hx, hy - 2, hr + 6, 0, Math.PI * 2);
      c.stroke();
      // Inner rim of the opening
      c.globalAlpha = 0.35;
      c.strokeStyle = "#9933ff";
      c.lineWidth = 1;
      c.beginPath();
      c.ellipse(hx + openOffX, hy, hr * 0.55, hr * 0.72, 0, 0, Math.PI * 2);
      c.stroke();
      c.shadowBlur = 0;
      c.restore();
    }

    // ── Single forward-facing eye — visible through the hood opening ───────
    {
      const ep = Math.sin(now / 180) * 0.2 + 0.8;
      // Eye on the FORWARD side — toward opponent
      // f=1 (facing right): eye on right (+x); f=-1 (facing left): eye on left (-x)
      const eyeX = f * 8;
      c.shadowBlur = flash ? 0 : 20;
      c.shadowColor = "#cc99ff";
      c.fillStyle = flash ? "#ffccff" : "#cc99ff";
      c.globalAlpha = flash ? 1 : ep * 0.55;
      c.beginPath(); c.arc(eyeX, sd.head.y, 6, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#ffffff";
      c.globalAlpha = flash ? 1 : ep;
      c.shadowBlur = flash ? 0 : 14;
      c.shadowColor = "#ffffff";
      c.beginPath(); c.arc(eyeX, sd.head.y, 4, 0, Math.PI * 2); c.fill();
      c.globalAlpha = 1;
      c.shadowBlur = 0;
    }

    // ── Floating void particles orbiting body ──────────────────────────────
    if (!flash) {
      const pt = now / 600;
      c.shadowBlur = 8;
      c.shadowColor = "#9933ff";
      c.fillStyle = "#7700ff";
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + pt;
        const r   = 26 + Math.sin(pt * 2 + i) * 6;
        const ps  = 2.5 + Math.sin(pt + i * 1.3) * 1;
        c.globalAlpha = 0.55;
        c.beginPath();
        c.arc(Math.cos(ang) * r, -52 + Math.sin(ang) * r * 0.5, ps, 0, Math.PI * 2);
        c.fill();
      }
      c.shadowBlur = 0;
      c.globalAlpha = 1;
    }
    

  } else if (fighter.renderStyle === "redhoot") {
    // RED HOT — INFERNO WARDEN
    // Dark obsidian armor with gold-orange trim, fire erupting from joints,
    // fire crown head, glowing chest core, fire blade weapon.
    const rh    = design;
    const rhC   = rh.colors;
    const now   = performance.now();
    const f     = fighter.facing;
    const sp    = rh.spear;
    const ft    = now / 200;
    const pulse = Math.sin(ft) * 0.3 + 0.7;

    const armOY    = rh.limbs.armOriginY;
    const hipOY    = rh.limbs.hipOriginY;
    const armLen   = rh.limbs.armLength;
    const lw       = rh.limbs.limbWidth;
    const rhMoving = Math.abs(fighter.velocityX) > 0.5;
    const isRun    = rhMoving && pose === "idle";
    const walkT    = now / 130;

    // Color palette
    const obsidian  = flash ? "#ffffff" : "#1a0a00";
    const darkArmor = flash ? "#ffffff" : "#2d1200";
    const goldTrim  = flash ? "#ffffff" : "#cc6600";
    const goldBright= flash ? "#ffffff" : "#ffaa00";
    const fireCore  = flash ? "#ffffff" : rhC.fire4;
    const fireMid   = flash ? "#ffffff" : rhC.fire3;
    const fireDim   = flash ? "#ffffff" : rhC.fire2;

    // Spear/blade arm setup
    const spearSX = f * 10, spearSY = armOY;
    let spearAX = f * (10 + armLen * 0.8), spearAY = armOY + armLen * 0.35;
    let spearAngle = -Math.PI / 2, spearGripT = 0.55;
    let spearOX = 0, spearOY2 = 0, showSpin = false;
    const ap = activeAttack ? Math.min(1, 1 - fighter.attackTimer / Math.max(1, activeAttack.activeFrames)) : 0;
    if (pose === "spear-jab") {
      spearAX = f*(10+armLen); spearAY = armOY+4;
      spearAngle = f>0?0:Math.PI; spearGripT=0.32; spearOX=f*ap*22;
    } else if (pose === "spear-lunge") {
      spearAX = f*(10+armLen*0.9); spearAY = armOY+12;
      spearAngle = f>0?0.18:Math.PI-0.18; spearGripT=0.28; spearOX=f*ap*28; spearOY2=ap*6;
    } else if (pose === "spear-uppercut") {
      spearAX = f*(10+armLen*0.4); spearAY = armOY-armLen*0.9;
      spearAngle = f>0?-1.4:-(Math.PI-1.4); spearGripT=0.45; spearOY2=-ap*18;
    } else if (pose === "spear-spin") {
      const sa = ap*Math.PI*2*f;
      spearAX = f*10+Math.cos(sa)*armLen; spearAY = armOY+Math.sin(sa)*armLen;
      spearAngle = sa-Math.PI/2; showSpin = ap>0.15&&ap<0.92;
    }
    const gX = spearAX+spearOX, gY = spearAY+spearOY2;
    const tDist = sp.length*spearGripT, bDist = sp.length*(1-spearGripT);
    const sTipX = gX+Math.cos(spearAngle)*tDist, sTipY = gY+Math.sin(spearAngle)*tDist;
    const sButtX = gX-Math.cos(spearAngle)*bDist, sButtY = gY-Math.sin(spearAngle)*bDist;
    const freeSX = f*-10, freeSY = armOY;
    const freeEX = f*-(10+armLen*0.75), freeEY = armOY+armLen*0.3;

    // Helper: draw obsidian armor limb with gold trim
    const drawArmorLimb = (sx, sy, ex, ey, isBack) => {
      c.save(); c.lineCap = "round";
      c.globalAlpha = isBack ? 0.6 : 1;
      // Dark obsidian base
      c.strokeStyle = obsidian; c.lineWidth = lw + 12; c.shadowBlur = 0;
      c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
      // Dark armor mid
      c.strokeStyle = darkArmor; c.lineWidth = lw + 6;
      c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
      // Gold trim edge
      if (!flash) {
        c.strokeStyle = goldTrim; c.lineWidth = 1.5;
        c.globalAlpha = (isBack?0.4:0.7)*pulse;
        c.shadowBlur = 6; c.shadowColor = goldBright;
        c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
      }
      c.restore();
    };

    // Helper: draw glowing fire arm
    const drawFireArm = (sx, sy, ex, ey, isBack) => {
      c.save(); c.lineCap = "round";
      c.globalAlpha = isBack ? 0.6 : 1;
      c.strokeStyle = fireDim; c.lineWidth = lw+10;
      c.shadowBlur = flash?0:14; c.shadowColor = fireMid;
      c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
      c.strokeStyle = fireMid; c.lineWidth = lw+4;
      c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
      c.strokeStyle = fireCore; c.lineWidth = lw;
      c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
      // Glowing fist
      c.fillStyle = flash?"#ffffff":rhC.fire5;
      c.shadowBlur = flash?0:16; c.shadowColor = fireCore;
      c.beginPath(); c.arc(ex,ey,9,0,Math.PI*2); c.fill();
      c.restore();
    };

    // ── BACK LIMBS ───────────────────────────────────────────────────────────
    // Back leg — obsidian armor
    let bLX = f*-10, bLY = 46;
    if (rhMoving) { const sw=Math.sin(walkT)*14; bLX=f*-10-sw*0.5; bLY=46-Math.abs(sw)*0.25; }
    if (pose==="spear-lunge") bLX=f*-14;
    drawArmorLimb(f*-8, hipOY, bLX, bLY, true);
    // Back arm — fire arm
    drawFireArm(freeSX, freeSY, freeEX, freeEY, true);

    // ── TORSO — dark obsidian with glowing chest core ─────────────────────────
    c.save();
    // Outer fire aura
    if (!flash) {
      c.globalAlpha = 0.2*pulse;
      c.fillStyle = fireMid; c.shadowBlur = 22; c.shadowColor = fireMid;
      c.beginPath(); c.roundRect(rh.body.x-7, rh.body.y-7, rh.body.width+14, rh.body.height+14, rh.body.radius+5); c.fill();
      c.shadowBlur = 0;
    }
    // Obsidian base
    c.globalAlpha = 1;
    c.fillStyle = obsidian;
    c.beginPath(); c.roundRect(rh.body.x-2, rh.body.y-2, rh.body.width+4, rh.body.height+4, rh.body.radius+2); c.fill();
    // Dark armor body
    const bGrad = c.createLinearGradient(rh.body.x, rh.body.y, rh.body.x+rh.body.width, rh.body.y+rh.body.height);
    bGrad.addColorStop(0, flash?"#ffffff":darkArmor);
    bGrad.addColorStop(0.5, flash?"#ffffff":obsidian);
    bGrad.addColorStop(1, flash?"#ffffff":"#0d0500");
    c.fillStyle = bGrad;
    c.beginPath(); c.roundRect(rh.body.x, rh.body.y, rh.body.width, rh.body.height, rh.body.radius); c.fill();
    if (!flash) {
      // Gold trim on armor edges
      c.strokeStyle = goldTrim; c.lineWidth = 1.5; c.globalAlpha = 0.8;
      c.shadowBlur = 5; c.shadowColor = goldBright;
      c.beginPath(); c.roundRect(rh.body.x, rh.body.y, rh.body.width, rh.body.height, rh.body.radius); c.stroke();
      c.shadowBlur = 0; c.globalAlpha = 1;
      // Exposed chest — dark skin strip
      const cGrad = c.createLinearGradient(0, rh.body.y+4, 0, rh.body.y+rh.body.height*0.7);
      cGrad.addColorStop(0, "#3a1a08"); cGrad.addColorStop(1, "#1a0a04");
      c.fillStyle = cGrad;
      c.beginPath(); c.roundRect(-8, rh.body.y+4, 16, rh.body.height*0.65, 3); c.fill();
      // Glowing fire core emblem on chest
      const embY = rh.body.y + rh.body.height*0.38;
      const ep = Math.sin(ft*2.5)*0.3+0.7;
      c.globalAlpha = ep;
      c.fillStyle = rhC.fire4; c.shadowBlur = 20; c.shadowColor = rhC.fire5;
      c.beginPath(); c.arc(0, embY, 7, 0, Math.PI*2); c.fill();
      c.fillStyle = rhC.fire5; c.shadowBlur = 10; c.globalAlpha = ep*0.9;
      c.beginPath(); c.arc(0, embY, 4, 0, Math.PI*2); c.fill();
      c.fillStyle = "#ffffff"; c.globalAlpha = ep*0.7;
      c.beginPath(); c.arc(0, embY, 2, 0, Math.PI*2); c.fill();
      c.globalAlpha = 1; c.shadowBlur = 0;
      // Angular shoulder pauldrons with gold trim
      for (const [px, dir] of [[rh.body.x-1, -1], [rh.body.x+rh.body.width+1, 1]]) {
        // Pauldron base
        c.fillStyle = darkArmor;
        c.beginPath();
        c.moveTo(px, rh.body.y-2);
        c.lineTo(px+dir*16, rh.body.y-2);
        c.lineTo(px+dir*18, rh.body.y+8);
        c.lineTo(px+dir*14, rh.body.y+16);
        c.lineTo(px, rh.body.y+14);
        c.closePath(); c.fill();
        // Gold trim on pauldron
        c.strokeStyle = goldTrim; c.lineWidth = 1.5; c.globalAlpha = 0.85;
        c.shadowBlur = 5; c.shadowColor = goldBright;
        c.beginPath();
        c.moveTo(px, rh.body.y-2);
        c.lineTo(px+dir*16, rh.body.y-2);
        c.lineTo(px+dir*18, rh.body.y+8);
        c.lineTo(px+dir*14, rh.body.y+16);
        c.stroke();
        c.shadowBlur = 0; c.globalAlpha = 1;
        // Fire erupting from pauldron top
        for (let fi = 0; fi < 4; fi++) {
          const fang = -Math.PI/2 + (fi-1.5)*0.35 + Math.sin(ft*2+fi)*0.15;
          const flen = 12 + Math.sin(ft*3+fi)*5;
          const fflick = Math.sin(ft*4+fi)*0.3+0.7;
          c.globalAlpha = 0.7*fflick;
          c.strokeStyle = fi<2?rhC.fire5:rhC.fire4; c.lineWidth = 2.5-fi*0.4; c.lineCap="round";
          c.shadowBlur = 8; c.shadowColor = rhC.fire3;
          const px2 = px+dir*8;
          c.beginPath(); c.moveTo(px2, rh.body.y-2); c.lineTo(px2+Math.cos(fang)*flen, rh.body.y-2+Math.sin(fang)*flen); c.stroke();
        }
        c.shadowBlur = 0; c.globalAlpha = 1;
      }
    }
    c.restore();

    // ── FRONT LEG — obsidian armor with shin guard ────────────────────────────
    let fLX = f*10, fLY = 42;
    if (rhMoving) { const sw=Math.sin(walkT)*14; fLX=f*10+sw*0.5; fLY=42-Math.abs(sw)*0.25; }
    if (pose==="spear-lunge") fLX=f*20;
    drawArmorLimb(f*8, hipOY, fLX, fLY, false);
    // Shin guard plate
    if (!flash) {
      c.save();
      const shinMX = f*8+(fLX-f*8)*0.55, shinMY = hipOY+(fLY-hipOY)*0.55;
      c.fillStyle = darkArmor;
      c.beginPath();
      c.moveTo(shinMX-6, shinMY-8); c.lineTo(shinMX+6, shinMY-8);
      c.lineTo(shinMX+8, shinMY+10); c.lineTo(shinMX-8, shinMY+10);
      c.closePath(); c.fill();
      c.strokeStyle = goldTrim; c.lineWidth = 1.2; c.globalAlpha = 0.8;
      c.shadowBlur = 4; c.shadowColor = goldBright;
      c.beginPath();
      c.moveTo(shinMX-6, shinMY-8); c.lineTo(shinMX+6, shinMY-8);
      c.lineTo(shinMX+8, shinMY+10); c.lineTo(shinMX-8, shinMY+10);
      c.closePath(); c.stroke();
      c.shadowBlur = 0; c.globalAlpha = 1;
      c.restore();
    }

    // ── FIRE BLADE (replaces spear visually — pure fire sword) ───────────────
    if (!isRun) {
      if (showSpin && !flash) {
        c.save(); c.globalAlpha = 0.3+Math.sin(now/40)*0.1;
        c.strokeStyle = rhC.fire4; c.lineWidth = 3;
        c.shadowBlur = 14; c.shadowColor = rhC.fire3;
        c.beginPath(); c.arc(0, armOY-8, sp.length*0.52, 0, Math.PI*2); c.stroke();
        c.restore();
      }
      c.save(); c.lineCap = "round";
      // Blade shaft — dark obsidian core
      c.strokeStyle = flash?"#ffffff":"#1a0800"; c.lineWidth = sp.shaftWidth+2;
      c.shadowBlur = flash?0:8; c.shadowColor = rhC.fire3;
      c.beginPath(); c.moveTo(sButtX, sButtY); c.lineTo(sTipX, sTipY); c.stroke();
      // Fire gradient along blade
      const bladeGrad = c.createLinearGradient(sButtX, sButtY, sTipX, sTipY);
      bladeGrad.addColorStop(0, flash?"#ffffff":rhC.fire2);
      bladeGrad.addColorStop(0.4, flash?"#ffffff":rhC.fire3);
      bladeGrad.addColorStop(0.75, flash?"#ffffff":rhC.fire4);
      bladeGrad.addColorStop(1, flash?"#ffffff":rhC.fire5);
      c.strokeStyle = bladeGrad; c.lineWidth = sp.shaftWidth-1;
      c.shadowBlur = flash?0:16; c.shadowColor = rhC.fire4;
      c.beginPath(); c.moveTo(sButtX, sButtY); c.lineTo(sTipX, sTipY); c.stroke();
      // Bright core of blade
      if (!flash) {
        c.strokeStyle = "#ffdd88"; c.lineWidth = 2; c.globalAlpha = 0.7*pulse;
        c.shadowBlur = 10; c.shadowColor = "#ffffff";
        c.beginPath(); c.moveTo(sButtX, sButtY); c.lineTo(sTipX, sTipY); c.stroke();
        c.globalAlpha = 1;
      }
      // Blade tip — elongated fire point
      const tipNorm = spearAngle+Math.PI/2;
      c.fillStyle = flash?"#ffffff":rhC.fire5;
      c.shadowBlur = flash?0:24; c.shadowColor = flash?"#ffffff":rhC.fire4;
      c.beginPath();
      c.moveTo(sTipX+Math.cos(spearAngle)*sp.tipLength*1.4, sTipY+Math.sin(spearAngle)*sp.tipLength*1.4);
      c.lineTo(sTipX+Math.cos(tipNorm)*sp.tipWidth*0.35, sTipY+Math.sin(tipNorm)*sp.tipWidth*0.35);
      c.lineTo(sTipX-Math.cos(spearAngle)*sp.tipLength*0.2, sTipY-Math.sin(spearAngle)*sp.tipLength*0.2);
      c.lineTo(sTipX-Math.cos(tipNorm)*sp.tipWidth*0.35, sTipY-Math.sin(tipNorm)*sp.tipWidth*0.35);
      c.closePath(); c.fill();
      // Fire drips from blade during attack
      if (activeAttack && !flash) {
        for (let i=0;i<6;i++) {
          const fx=sTipX+Math.cos(spearAngle+0.3+i*0.2)*(6+i*7);
          const fy=sTipY+Math.sin(spearAngle+0.3+i*0.2)*(6+i*7);
          c.globalAlpha=(0.8-i*0.12)*(0.6+Math.sin(ft+i)*0.35);
          c.fillStyle=i<2?rhC.fire5:i<4?rhC.fire4:rhC.fire3;
          c.shadowBlur=10; c.shadowColor=rhC.fire4;
          c.beginPath(); c.arc(fx,fy,4-i*0.5,0,Math.PI*2); c.fill();
        }
        c.globalAlpha=1; c.shadowBlur=0;
      }
      c.restore();
      // Spear arm (fire arm) over grip
      drawFireArm(spearSX, spearSY, spearAX, spearAY, false);
    } else {
      const sw = Math.sin(walkT)*14;
      drawFireArm(f*10, armOY, f*(10+armLen*0.7)+sw*0.4, armOY+armLen*0.25-Math.abs(sw)*0.2, false);
    }

    // ── FLAME HAIR ───────────────────────────────────────────────────────────
    if (!flash && rh.flameHair) {
      c.save();
      for (const strand of rh.flameHair.strands) {
        const wave = Math.sin(ft*strand.waveSpeed*10+strand.x*0.1)*strand.waveAmp;
        const baseY = strand.baseY, tipY = baseY-strand.height+wave;
        const hGrad = c.createLinearGradient(strand.x, baseY, strand.x+wave*0.5, tipY);
        hGrad.addColorStop(0, rhC.fire3);
        hGrad.addColorStop(0.5, rhC.fire4);
        hGrad.addColorStop(1, "rgba(255,220,0,0)");
        c.fillStyle = hGrad; c.globalAlpha = 0.9;
        c.shadowBlur = 10; c.shadowColor = rhC.fire3;
        c.beginPath();
        c.moveTo(strand.x-3, baseY);
        c.quadraticCurveTo(strand.x+wave, baseY-strand.height*0.5, strand.x+wave*0.5, tipY);
        c.lineTo(strand.x+wave*0.5+3, tipY);
        c.quadraticCurveTo(strand.x+wave+3, baseY-strand.height*0.5, strand.x+3, baseY);
        c.closePath(); c.fill();
      }
      c.shadowBlur=0; c.restore();
    }

    // ── FIRE HEAD — skull face of pure flame ─────────────────────────────────
    const hx = rh.flameHead.x, hy = rh.flameHead.y;
    // Outer flame particles
    if (!flash) {
      for (let i=0;i<10;i++) {
        const fAng=(i/10)*Math.PI*2+ft*0.9;
        const fR=rh.flameHead.outerRadius+Math.sin(ft*1.6+i)*7;
        const fpx=hx+Math.cos(fAng)*fR;
        const fpy=hy+Math.sin(fAng)*fR*0.72-Math.abs(Math.sin(ft+i))*12;
        c.save();
        c.globalAlpha=0.55+Math.sin(ft*2+i)*0.3;
        c.fillStyle=i%3===0?rhC.fire5:i%3===1?rhC.fire4:rhC.fire3;
        c.shadowBlur=14; c.shadowColor=rhC.fire4;
        c.beginPath(); c.arc(fpx,fpy,4+Math.sin(ft+i)*2,0,Math.PI*2); c.fill();
        c.restore();
      }
    }
    // Fire ball head
    c.save();
    c.shadowBlur=flash?35:30; c.shadowColor=flash?"#ffffff":rhC.fire3;
    const hGrad2 = c.createRadialGradient(hx,hy-4,2,hx,hy,rh.flameHead.midRadius);
    hGrad2.addColorStop(0, flash?"#ffffff":rhC.fire5);
    hGrad2.addColorStop(0.25, flash?"#ffffff":rhC.fire4);
    hGrad2.addColorStop(0.6, flash?"#ffffff":rhC.fire3);
    hGrad2.addColorStop(1, flash?"#ffffff":rhC.fire2);
    c.fillStyle=hGrad2;
    c.beginPath(); c.arc(hx,hy,rh.flameHead.midRadius,0,Math.PI*2); c.fill();
    c.restore();
    // Dark skull face inside
    c.save();
    c.fillStyle=flash?"#ffffff":"#1a0400";
    c.beginPath(); c.arc(hx,hy,rh.flameHead.coreRadius*0.9,0,Math.PI*2); c.fill();
    c.restore();
    // Glowing slash eyes
    const flameEyeX2=f*rh.flameHead.eyeOffsetX, flameEyeY2=hy+rh.flameHead.eyeOffsetY;
    const flameEyeW2=rh.flameHead.eyeWidth, flameEyeH2=rh.flameHead.eyeHeight;
    c.save();
    c.shadowBlur=flash?20:18; c.shadowColor=flash?"#ffffff":rhC.fire5;
    c.fillStyle=flash?"#ffffff":rhC.fire5;
    c.beginPath();
    c.moveTo(flameEyeX2-f*flameEyeW2*0.5, flameEyeY2-flameEyeH2*0.5+2);
    c.lineTo(flameEyeX2+f*flameEyeW2*0.5, flameEyeY2-flameEyeH2*0.5);
    c.lineTo(flameEyeX2+f*flameEyeW2*0.5, flameEyeY2+flameEyeH2*0.5);
    c.lineTo(flameEyeX2-f*flameEyeW2*0.5, flameEyeY2+flameEyeH2*0.5+2);
    c.closePath(); c.fill();
    const flameE2X2=f*-rh.flameHead.eyeOffsetX*0.55;
    c.globalAlpha=0.7;
    c.beginPath();
    c.moveTo(flameE2X2-f*flameEyeW2*0.32, flameEyeY2-flameEyeH2*0.38+1);
    c.lineTo(flameE2X2+f*flameEyeW2*0.32, flameEyeY2-flameEyeH2*0.38);
    c.lineTo(flameE2X2+f*flameEyeW2*0.32, flameEyeY2+flameEyeH2*0.38);
    c.lineTo(flameE2X2-f*flameEyeW2*0.32, flameEyeY2+flameEyeH2*0.38+1);
    c.closePath(); c.fill();
    c.restore();

    // ── FIRE EFFECTS — erupting from all joints ───────────────────────────────
    if (!flash) {
      c.save();
      // Shoulder fire jets
      for (const [jx, jy] of [[f*10,armOY],[f*-10,armOY]]) {
        for (let i=0;i<5;i++) {
          const ang=-Math.PI/2+(Math.random()-0.5)*1.1;
          const len=10+Math.random()*16;
          const flick=Math.sin(ft*3+i+jx)*0.3+0.7;
          c.globalAlpha=0.6*flick;
          c.strokeStyle=i<2?rhC.fire5:i<3?rhC.fire4:rhC.fire3;
          c.lineWidth=3-i*0.4; c.lineCap="round";
          c.shadowBlur=10; c.shadowColor=rhC.fire3;
          c.beginPath(); c.moveTo(jx,jy); c.lineTo(jx+Math.cos(ang)*len,jy+Math.sin(ang)*len); c.stroke();
        }
      }
      // Hip fire jets
      for (const [jx, jy] of [[f*8,hipOY],[f*-8,hipOY]]) {
        for (let i=0;i<3;i++) {
          const ang=-Math.PI/2+(Math.random()-0.5)*0.7;
          const len=7+Math.random()*10;
          const flick=Math.sin(ft*2.5+i+jy)*0.3+0.7;
          c.globalAlpha=0.45*flick;
          c.strokeStyle=i<1?rhC.fire5:rhC.fire4;
          c.lineWidth=2.5-i*0.5;
          c.shadowBlur=7; c.shadowColor=rhC.fire3;
          c.beginPath(); c.moveTo(jx,jy); c.lineTo(jx+Math.cos(ang)*len,jy+Math.sin(ang)*len); c.stroke();
        }
      }
      c.shadowBlur=0; c.globalAlpha=1;
      c.restore();
    }

    {
    // ── FRONT LEG — obsidian armor with shin guard ────────────────────────────
    let fLX = f*10, fLY = 42;
    if (rhMoving) { const sw=Math.sin(walkT)*14; fLX=f*10+sw*0.5; fLY=42-Math.abs(sw)*0.25; }
    if (pose==="spear-lunge") fLX=f*20;
    drawArmorLimb(f*8, hipOY, fLX, fLY, false);

    // Shin guard plate
    if (!flash) {
      c.save();
      const shinMX = f*8+(fLX-f*8)*0.55, shinMY = hipOY+(fLY-hipOY)*0.55;
      c.fillStyle = darkArmor;
      c.beginPath();
      c.moveTo(shinMX-6, shinMY-8); c.lineTo(shinMX+6, shinMY-8);
      c.lineTo(shinMX+8, shinMY+10); c.lineTo(shinMX-8, shinMY+10);
      c.closePath(); c.fill();
      c.strokeStyle = goldTrim; c.lineWidth = 1.2; c.globalAlpha = 0.8;
      c.shadowBlur = 4; c.shadowColor = goldBright;
      c.beginPath();
      c.moveTo(shinMX-6, shinMY-8); c.lineTo(shinMX+6, shinMY-8);
      c.lineTo(shinMX+8, shinMY+10); c.lineTo(shinMX-8, shinMY+10);
      c.closePath(); c.stroke();
      c.shadowBlur = 0; c.globalAlpha = 1;
      c.restore();
    }

    // ── FIRE BLADE (replaces spear visually — pure fire sword) ───────────────
    if (!isRun) {
      if (showSpin && !flash) {
        c.save(); c.globalAlpha = 0.3+Math.sin(now/40)*0.1;
        c.strokeStyle = rhC.fire4; c.lineWidth = 3;
        c.shadowBlur = 14; c.shadowColor = rhC.fire3;
        c.beginPath(); c.arc(0, armOY-8, sp.length*0.52, 0, Math.PI*2); c.stroke();
        c.restore();
      }
      c.save(); c.lineCap = "round";
      // Blade shaft — dark obsidian core
      c.strokeStyle = flash?"#ffffff":"#050000"; c.lineWidth = sp.shaftWidth+2;
      c.shadowBlur = flash?0:8; c.shadowColor = rhC.fire3;
      c.beginPath(); c.moveTo(sButtX, sButtY); c.lineTo(sTipX, sTipY); c.stroke();
      // Fire gradient along blade
      const bladeGrad = c.createLinearGradient(sButtX, sButtY, sTipX, sTipY);
      bladeGrad.addColorStop(0, flash?"#ffffff":rhC.fire2);
      bladeGrad.addColorStop(0.4, flash?"#ffffff":rhC.fire3);
      bladeGrad.addColorStop(0.75, flash?"#ffffff":rhC.fire4);
      bladeGrad.addColorStop(1, flash?"#ffffff":rhC.fire5);
      c.strokeStyle = bladeGrad; c.lineWidth = sp.shaftWidth-1;
      c.shadowBlur = flash?0:16; c.shadowColor = rhC.fire4;
      c.beginPath(); c.moveTo(sButtX, sButtY); c.lineTo(sTipX, sTipY); c.stroke();
      // Bright core of blade
      if (!flash) {
        c.strokeStyle = "#ffdd88"; c.lineWidth = 2; c.globalAlpha = 0.7*pulse;
        c.shadowBlur = 10; c.shadowColor = "#ffffff";
        c.beginPath(); c.moveTo(sButtX, sButtY); c.lineTo(sTipX, sTipY); c.stroke();
        c.globalAlpha = 1;
      }
      // BATTLE SPEAR HEAD — wide blade with serrated edges
      const tipNorm = spearAngle+Math.PI/2;
      const tipLen = sp.tipLength*2.2;
      const tipW = sp.tipWidth*0.8;
      
      // Outer fire glow
      if (!flash) {
        c.fillStyle = rhC.fire2; c.globalAlpha = 0.35;
        c.shadowBlur = 35; c.shadowColor = rhC.fire3;
        c.beginPath();
        // Main blade shape with wider base
        c.moveTo(sTipX+Math.cos(spearAngle)*tipLen, sTipY+Math.sin(spearAngle)*tipLen);
        c.lineTo(sTipX+Math.cos(tipNorm)*tipW*0.7, sTipY+Math.sin(tipNorm)*tipW*0.7);
        c.lineTo(sTipX+Math.cos(tipNorm)*tipW*0.9-Math.cos(spearAngle)*tipLen*0.3, sTipY+Math.sin(tipNorm)*tipW*0.9-Math.sin(spearAngle)*tipLen*0.3);
        c.lineTo(sTipX-Math.cos(spearAngle)*tipLen*0.15, sTipY-Math.sin(spearAngle)*tipLen*0.15);
        c.lineTo(sTipX-Math.cos(tipNorm)*tipW*0.9-Math.cos(spearAngle)*tipLen*0.3, sTipY-Math.sin(tipNorm)*tipW*0.9-Math.sin(spearAngle)*tipLen*0.3);
        c.lineTo(sTipX-Math.cos(tipNorm)*tipW*0.7, sTipY-Math.sin(tipNorm)*tipW*0.7);
        c.closePath(); c.fill();
        c.globalAlpha = 1;
      }
      
      // Main blade - dark obsidian with fire edges
      c.fillStyle = flash?"#ffffff":"#0a0000";
      c.shadowBlur = 0;
      c.beginPath();
      c.moveTo(sTipX+Math.cos(spearAngle)*tipLen*0.95, sTipY+Math.sin(spearAngle)*tipLen*0.95);
      c.lineTo(sTipX+Math.cos(tipNorm)*tipW*0.6, sTipY+Math.sin(tipNorm)*tipW*0.6);
      c.lineTo(sTipX+Math.cos(tipNorm)*tipW*0.75-Math.cos(spearAngle)*tipLen*0.25, sTipY+Math.sin(tipNorm)*tipW*0.75-Math.sin(spearAngle)*tipLen*0.25);
      c.lineTo(sTipX-Math.cos(spearAngle)*tipLen*0.1, sTipY-Math.sin(spearAngle)*tipLen*0.1);
      c.lineTo(sTipX-Math.cos(tipNorm)*tipW*0.75-Math.cos(spearAngle)*tipLen*0.25, sTipY-Math.sin(tipNorm)*tipW*0.75-Math.sin(spearAngle)*tipLen*0.25);
      c.lineTo(sTipX-Math.cos(tipNorm)*tipW*0.6, sTipY-Math.sin(tipNorm)*tipW*0.6);
      c.closePath(); c.fill();
      
      // Fire gradient edges
      if (!flash) {
        c.strokeStyle = rhC.fire5; c.lineWidth = 3; c.lineCap = "round";
        c.shadowBlur = 18; c.shadowColor = rhC.fire5;
        c.beginPath();
        c.moveTo(sTipX+Math.cos(spearAngle)*tipLen*0.95, sTipY+Math.sin(spearAngle)*tipLen*0.95);
        c.lineTo(sTipX+Math.cos(tipNorm)*tipW*0.6, sTipY+Math.sin(tipNorm)*tipW*0.6);
        c.stroke();
        c.beginPath();
        c.moveTo(sTipX+Math.cos(spearAngle)*tipLen*0.95, sTipY+Math.sin(spearAngle)*tipLen*0.95);
        c.lineTo(sTipX-Math.cos(tipNorm)*tipW*0.6, sTipY-Math.sin(tipNorm)*tipW*0.6);
        c.stroke();
        
        // Central spine with lava glow
        c.strokeStyle = rhC.fire4; c.lineWidth = 2;
        c.shadowBlur = 12; c.shadowColor = rhC.fire5;
        c.beginPath();
        c.moveTo(sTipX+Math.cos(spearAngle)*tipLen*0.95, sTipY+Math.sin(spearAngle)*tipLen*0.95);
        c.lineTo(sTipX-Math.cos(spearAngle)*tipLen*0.1, sTipY-Math.sin(spearAngle)*tipLen*0.1);
        c.stroke();
        
        // Serrated edges (teeth)
        for (let tooth=0; tooth<4; tooth++) {
          const t = 0.3 + tooth*0.15;
          const tx = sTipX + Math.cos(spearAngle)*tipLen*(0.95-t);
          const ty = sTipY + Math.sin(spearAngle)*tipLen*(0.95-t);
          c.strokeStyle = rhC.fire5; c.lineWidth = 2;
          c.shadowBlur = 10; c.shadowColor = rhC.fire4;
          c.beginPath();
          c.moveTo(tx+Math.cos(tipNorm)*tipW*0.6, ty+Math.sin(tipNorm)*tipW*0.6);
          c.lineTo(tx+Math.cos(tipNorm)*tipW*0.75+Math.cos(spearAngle)*6, ty+Math.sin(tipNorm)*tipW*0.75+Math.sin(spearAngle)*6);
          c.stroke();
          c.beginPath();
          c.moveTo(tx-Math.cos(tipNorm)*tipW*0.6, ty-Math.sin(tipNorm)*tipW*0.6);
          c.lineTo(tx-Math.cos(tipNorm)*tipW*0.75+Math.cos(spearAngle)*6, ty-Math.sin(tipNorm)*tipW*0.75+Math.sin(spearAngle)*6);
          c.stroke();
        }
        
        // White-hot tip point
        c.fillStyle = "#ffffff"; c.globalAlpha = 0.9;
        c.shadowBlur = 16; c.shadowColor = "#ffff00";
        c.beginPath();
        c.moveTo(sTipX+Math.cos(spearAngle)*tipLen*0.95, sTipY+Math.sin(spearAngle)*tipLen*0.95);
        c.lineTo(sTipX+Math.cos(tipNorm)*tipW*0.25, sTipY+Math.sin(tipNorm)*tipW*0.25);
        c.lineTo(sTipX+Math.cos(spearAngle)*tipLen*0.7, sTipY+Math.sin(spearAngle)*tipLen*0.7);
        c.lineTo(sTipX-Math.cos(tipNorm)*tipW*0.25, sTipY-Math.sin(tipNorm)*tipW*0.25);
        c.closePath(); c.fill();
        c.globalAlpha = 1;
      }
      c.shadowBlur = 0;
      // MASSIVE fire drips and embers from blade
      if (!flash) {
        const dripCount = activeAttack ? 16 : 8;
        for (let i=0;i<dripCount;i++) {
          const fx=sTipX+Math.cos(spearAngle+0.2+i*0.15)*(8+i*6);
          const fy=sTipY+Math.sin(spearAngle+0.2+i*0.15)*(8+i*6);
          c.globalAlpha=(0.9-i*0.05)*(0.7+Math.sin(ft*2+i)*0.3);
          c.fillStyle=i<4?rhC.fire5:i<8?rhC.fire4:i<12?rhC.fire3:rhC.fire2;
          c.shadowBlur=14; c.shadowColor=rhC.fire5;
          c.beginPath(); c.arc(fx,fy,5-i*0.25,0,Math.PI*2); c.fill();
        }
        c.globalAlpha=1; c.shadowBlur=0;
      }
      c.restore();
      // Spear arm (fire arm) over grip
      drawArmoredArm(spearSX, spearSY, spearAX, spearAY, false);
    } else {
      const sw = Math.sin(walkT)*14;
      drawArmoredArm(f*10, armOY, f*(10+armLen*0.7)+sw*0.4, armOY+armLen*0.25-Math.abs(sw)*0.2, false);
    }

    // ── FLAME HAIR — MASSIVE INFERNO CROWN ───────────────────────────────────
    if (!flash && rh.flameHair) {
      c.save();
      for (const strand of rh.flameHair.strands) {
        const wave = Math.sin(ft*strand.waveSpeed*10+strand.x*0.1)*strand.waveAmp;
        const baseY = strand.baseY, tipY = baseY-strand.height*1.3+wave;
        // Outer glow
        const hGrad1 = c.createLinearGradient(strand.x, baseY, strand.x+wave*0.5, tipY);
        hGrad1.addColorStop(0, rhC.fire2);
        hGrad1.addColorStop(0.4, rhC.fire3);
        hGrad1.addColorStop(0.7, rhC.fire4);
        hGrad1.addColorStop(1, "rgba(255,170,0,0)");
        c.fillStyle = hGrad1; c.globalAlpha = 0.5;
        c.shadowBlur = 16; c.shadowColor = rhC.fire3;
        c.beginPath();
        c.moveTo(strand.x-5, baseY);
        c.quadraticCurveTo(strand.x+wave*1.2, baseY-strand.height*0.6, strand.x+wave*0.6, tipY);
        c.lineTo(strand.x+wave*0.6+5, tipY);
        c.quadraticCurveTo(strand.x+wave*1.2+5, baseY-strand.height*0.6, strand.x+5, baseY);
        c.closePath(); c.fill();
        // Main flame
        const hGrad2 = c.createLinearGradient(strand.x, baseY, strand.x+wave*0.5, tipY);
        hGrad2.addColorStop(0, rhC.fire3);
        hGrad2.addColorStop(0.4, rhC.fire4);
        hGrad2.addColorStop(0.75, rhC.fire5);
        hGrad2.addColorStop(1, "rgba(255,255,0,0)");
        c.fillStyle = hGrad2; c.globalAlpha = 0.95;
        c.shadowBlur = 14; c.shadowColor = rhC.fire4;
        c.beginPath();
        c.moveTo(strand.x-3, baseY);
        c.quadraticCurveTo(strand.x+wave, baseY-strand.height*0.5, strand.x+wave*0.5, tipY);
        c.lineTo(strand.x+wave*0.5+3, tipY);
        c.quadraticCurveTo(strand.x+wave+3, baseY-strand.height*0.5, strand.x+3, baseY);
        c.closePath(); c.fill();
        // White-hot core
        const hGrad3 = c.createLinearGradient(strand.x, baseY, strand.x+wave*0.5, tipY-10);
        hGrad3.addColorStop(0, rhC.fire4);
        hGrad3.addColorStop(0.5, "#ffffff");
        hGrad3.addColorStop(1, "rgba(255,255,255,0)");
        c.fillStyle = hGrad3; c.globalAlpha = 0.7*pulse;
        c.shadowBlur = 12; c.shadowColor = "#ffff00";
        c.beginPath();
        c.moveTo(strand.x-1.5, baseY);
        c.quadraticCurveTo(strand.x+wave*0.8, baseY-strand.height*0.4, strand.x+wave*0.4, tipY-10);
        c.lineTo(strand.x+wave*0.4+1.5, tipY-10);
        c.quadraticCurveTo(strand.x+wave*0.8+1.5, baseY-strand.height*0.4, strand.x+1.5, baseY);
        c.closePath(); c.fill();
      }
      c.shadowBlur=0; c.restore();
    }

    // ── FIRE HEAD — skull face of pure flame ─────────────────────────────────
    const hx = rh.flameHead.x, hy = rh.flameHead.y;
    // Flame particles around head - MODERATE
    if (!flash) {
      for (let i=0;i<12;i++) {
        const fAng=(i/12)*Math.PI*2+ft*0.9;
        const fR=rh.flameHead.outerRadius+Math.sin(ft*1.6+i)*8;
        const fpx=hx+Math.cos(fAng)*fR;
        const fpy=hy+Math.sin(fAng)*fR*0.72-Math.abs(Math.sin(ft+i))*12;
        c.save();
        c.globalAlpha=0.6+Math.sin(ft*2+i)*0.3;
        c.fillStyle=i%3===0?rhC.fire5:i%3===1?rhC.fire4:rhC.fire3;
        c.shadowBlur=14; c.shadowColor=rhC.fire4;
        c.beginPath(); c.arc(fpx,fpy,4+Math.sin(ft+i)*2,0,Math.PI*2); c.fill();
        c.restore();
      }
    }
    // Fire ball head
    c.save();
    c.shadowBlur=flash?35:30; c.shadowColor=flash?"#ffffff":rhC.fire3;
    const hGrad2 = c.createRadialGradient(hx,hy-4,2,hx,hy,rh.flameHead.midRadius);
    hGrad2.addColorStop(0, flash?"#ffffff":rhC.fire5);
    hGrad2.addColorStop(0.25, flash?"#ffffff":rhC.fire4);
    hGrad2.addColorStop(0.6, flash?"#ffffff":rhC.fire3);
    hGrad2.addColorStop(1, flash?"#ffffff":rhC.fire2);
    c.fillStyle=hGrad2;
    c.beginPath(); c.arc(hx,hy,rh.flameHead.midRadius,0,Math.PI*2); c.fill();
    c.restore();
    // Dark skull face inside - MORE VISIBLE
    c.save();
    c.fillStyle=flash?"#ffffff":"#0a0000";
    c.shadowBlur = 8; c.shadowColor = "#000000";
    c.beginPath(); c.arc(hx,hy,rh.flameHead.coreRadius*1.1,0,Math.PI*2); c.fill();
    c.shadowBlur = 0;
    c.restore();
    // Glowing slash eyes
    const flameEyeX3=f*rh.flameHead.eyeOffsetX, flameEyeY3=hy+rh.flameHead.eyeOffsetY;
    const flameEyeW3=rh.flameHead.eyeWidth, flameEyeH3=rh.flameHead.eyeHeight;
    c.save();
    c.shadowBlur=flash?20:18; c.shadowColor=flash?"#ffffff":rhC.fire5;
    c.fillStyle=flash?"#ffffff":rhC.fire5;
    c.beginPath();
    c.moveTo(flameEyeX3-f*flameEyeW3*0.5, flameEyeY3-flameEyeH3*0.5+2);
    c.lineTo(flameEyeX3+f*flameEyeW3*0.5, flameEyeY3-flameEyeH3*0.5);
    c.lineTo(flameEyeX3+f*flameEyeW3*0.5, flameEyeY3+flameEyeH3*0.5);
    c.lineTo(flameEyeX3-f*flameEyeW3*0.5, flameEyeY3+flameEyeH3*0.5+2);
    c.closePath(); c.fill();
    const flameE2X3=f*-rh.flameHead.eyeOffsetX*0.55;
    c.globalAlpha=0.7;
    c.beginPath();
    c.moveTo(flameE2X3-f*flameEyeW3*0.32, flameEyeY3-flameEyeH3*0.38+1);
    c.lineTo(flameE2X3+f*flameEyeW3*0.32, flameEyeY3-flameEyeH3*0.38);
    c.lineTo(flameE2X3+f*flameEyeW3*0.32, flameEyeY3+flameEyeH3*0.38);
    c.lineTo(flameE2X3-f*flameEyeW3*0.32, flameEyeY3+flameEyeH3*0.38+1);
    c.closePath(); c.fill();
    c.restore();

    // ── FIRE EFFECTS — erupting from all joints ───────────────────────────────
    if (!flash) {
      c.save();
      // Shoulder fire jets - MODERATE flames
      for (const [jx, jy] of [[f*10,armOY],[f*-10,armOY]]) {
        for (let i=0;i<6;i++) {
          const ang=-Math.PI/2+(Math.random()-0.5)*1.0;
          const len=12+Math.random()*16;
          const flick=Math.sin(ft*3+i+jx)*0.4+0.6;
          c.globalAlpha=0.6*flick;
          c.strokeStyle=i<2?rhC.fire5:i<4?rhC.fire4:rhC.fire3;
          c.lineWidth=3-i*0.4; c.lineCap="round";
          c.shadowBlur=12; c.shadowColor=rhC.fire4;
          c.beginPath(); c.moveTo(jx,jy); c.lineTo(jx+Math.cos(ang)*len,jy+Math.sin(ang)*len); c.stroke();
        }
      }
      // Hip fire jets - MODERATE
      for (const [jx, jy] of [[f*8,hipOY],[f*-8,hipOY]]) {
        for (let i=0;i<4;i++) {
          const ang=-Math.PI/2+(Math.random()-0.5)*0.8;
          const len=8+Math.random()*12;
          const flick=Math.sin(ft*2.5+i+jy)*0.4+0.6;
          c.globalAlpha=0.5*flick;
          c.strokeStyle=i<2?rhC.fire5:rhC.fire4;
          c.lineWidth=2.5-i*0.5;
          c.shadowBlur=10; c.shadowColor=rhC.fire3;
          c.beginPath(); c.moveTo(jx,jy); c.lineTo(jx+Math.cos(ang)*len,jy+Math.sin(ang)*len); c.stroke();
        }
      }
      c.shadowBlur=0; c.globalAlpha=1;
      c.restore();
    }


  }
  } else {
    c.beginPath();
    c.roundRect(design.body.x, design.body.y, design.body.width, design.body.height, design.body.radius);
    c.fill();

    c.beginPath();
    c.arc(design.head.x, design.head.y, design.head.radius, 0, Math.PI * 2);
    c.fill();
  }

  if (isHero) {
    const hd = design;
    const now = performance.now();
    const pulse = Math.sin(now / 400) * 0.3 + 0.7;
    const f = fighter.facing;

    // ── Special move visuals ──────────────────────────────────────────────
    if (fighter.specialActive) {
      if (fighter.specialPhase === 0) {
        const chargePulse = Math.sin(fighter.specialTimer * 0.3) * 0.5 + 0.5;
        c.save();
        c.globalAlpha = 0.3 + chargePulse * 0.4;
        c.strokeStyle = hd.energyColor; c.lineWidth = 3; c.shadowBlur = 20; c.shadowColor = hd.energyGlow;
        for (let r = 20; r <= 60; r += 20) {
          c.beginPath(); c.arc(0, -50, r + chargePulse * 8, 0, Math.PI * 2); c.stroke();
        }
        c.strokeStyle = "#ffffff"; c.lineWidth = 10; c.lineCap = "round";
        c.beginPath(); c.moveTo(frontArmX, armOriginY); c.lineTo(f * 60, -50); c.stroke();
        c.beginPath(); c.moveTo(backArmX, armOriginY); c.lineTo(f * -60, -50); c.stroke();
        c.restore();
      } else {
        c.save();
        const eyeY = hd.helmet.visorY;
        const lx = f * 6, rx = f * -4;
        [[lx],[rx]].forEach(([ex]) => {
          const g = c.createLinearGradient(ex, eyeY, f * 600, eyeY);
          g.addColorStop(0, "#ffffff"); g.addColorStop(0.15, hd.energyColor); g.addColorStop(1, "rgba(0,221,255,0)");
          c.fillStyle = g; c.globalAlpha = 0.95; c.shadowBlur = 40; c.shadowColor = hd.energyGlow;
          c.beginPath();
          c.moveTo(ex, eyeY - 8); c.lineTo(f * 600, eyeY - 12);
          c.lineTo(f * 600, eyeY + 4); c.lineTo(ex, eyeY); c.closePath(); c.fill();
        });
        c.globalAlpha = 1; c.fillStyle = "#ffffff"; c.shadowBlur = 20; c.shadowColor = hd.energyGlow;
        c.beginPath(); c.arc(lx, eyeY, 5, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(rx, eyeY, 4, 0, Math.PI * 2); c.fill();
        c.restore();
      }
    }

    // ── Massive pauldrons — angular shoulder armor ─────────────────────────
    const lP = hd.pauldrons.left, rP = hd.pauldrons.right;
    if (!flash) {
      // Glow layer
      c.globalAlpha = 0.3;
      c.fillStyle = hd.energyColor;
      c.shadowBlur = 14; c.shadowColor = hd.energyGlow;
      c.beginPath(); c.arc(lP.x, lP.y, lP.radius + 4, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(rP.x, rP.y, rP.radius + 4, 0, Math.PI * 2); c.fill();
      c.shadowBlur = 0;
    }
    c.globalAlpha = 1;
    c.fillStyle = flash ? "#ffffff" : hd.armorMid;
    c.beginPath(); c.arc(lP.x, lP.y, lP.radius, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(rP.x, rP.y, rP.radius, 0, Math.PI * 2); c.fill();
    // Pauldron face plates — angular dark overlay
    if (!flash) {
      c.fillStyle = hd.armorDark;
      c.beginPath(); c.arc(lP.x, lP.y, lP.radius - 3, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(rP.x, rP.y, rP.radius - 3, 0, Math.PI * 2); c.fill();
      // Energy rim on pauldrons
      c.strokeStyle = hd.energyColor; c.lineWidth = 1.5; c.globalAlpha = 0.6;
      c.shadowBlur = 6; c.shadowColor = hd.energyGlow;
      c.beginPath(); c.arc(lP.x, lP.y, lP.radius - 3, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.arc(rP.x, rP.y, rP.radius - 3, 0, Math.PI * 2); c.stroke();
      c.shadowBlur = 0; c.globalAlpha = 1;
    }

    // ── Main breastplate — dark segmented armor ────────────────────────────
    const ca = hd.chestArmor;
    // Glow behind plate
    if (!flash) {
      c.globalAlpha = 0.2;
      c.fillStyle = hd.energyColor;
      c.shadowBlur = 16; c.shadowColor = hd.energyGlow;
      c.beginPath(); c.roundRect(ca.plate.x - 2, ca.plate.y - 2, ca.plate.width + 4, ca.plate.height + 4, ca.plate.radius + 2); c.fill();
      c.shadowBlur = 0;
    }
    c.globalAlpha = 1;
    // Main plate
    c.fillStyle = flash ? "#ffffff" : ca.plateColor;
    c.beginPath(); c.roundRect(ca.plate.x, ca.plate.y, ca.plate.width, ca.plate.height, ca.plate.radius); c.fill();
    // Upper panel
    if (!flash) {
      c.fillStyle = ca.panelColor;
      c.beginPath(); c.roundRect(ca.upperPanel.x, ca.upperPanel.y, ca.upperPanel.width, ca.upperPanel.height, ca.upperPanel.radius); c.fill();
      // Lower panel
      c.beginPath(); c.roundRect(ca.lowerPanel.x, ca.lowerPanel.y, ca.lowerPanel.width, ca.lowerPanel.height, ca.lowerPanel.radius); c.fill();
    }
    // Shoulder pads on chest
    c.fillStyle = flash ? "#ffffff" : ca.shoulderColor;
    c.beginPath(); c.roundRect(ca.shoulderL.x, ca.shoulderL.y, ca.shoulderL.width, ca.shoulderL.height, ca.shoulderL.radius); c.fill();
    c.beginPath(); c.roundRect(ca.shoulderR.x, ca.shoulderR.y, ca.shoulderR.width, ca.shoulderR.height, ca.shoulderR.radius); c.fill();

    // ── V-shaped energy lines on chest ────────────────────────────────────
    if (!flash) {
      c.shadowBlur = 12 * pulse; c.shadowColor = hd.energyGlow;
      c.fillStyle = hd.energyColor;
      c.globalAlpha = 0.9 * pulse;
      // Left V line
      c.beginPath();
      ca.vLineL.forEach(([px,py], i) => i === 0 ? c.moveTo(px,py) : c.lineTo(px,py));
      c.closePath(); c.fill();
      // Right V line
      c.beginPath();
      ca.vLineR.forEach(([px,py], i) => i === 0 ? c.moveTo(px,py) : c.lineTo(px,py));
      c.closePath(); c.fill();
      // Horizontal energy line
      c.globalAlpha = 0.7 * pulse;
      c.strokeStyle = hd.energyColor;
      c.lineWidth = 2;
      c.beginPath();
      c.moveTo(ca.plate.x + 4, ca.energyLineY);
      c.lineTo(ca.plate.x + ca.plate.width - 4, ca.energyLineY);
      c.stroke();
      c.shadowBlur = 0; c.globalAlpha = 1;
    }

    // ── Abdominal plates ──────────────────────────────────────────────────
    if (!flash) {
      c.fillStyle = hd.armorMid;
      for (const ab of hd.abdomen) {
        c.beginPath(); c.roundRect(ab.x, ab.y, ab.width, ab.height, ab.radius); c.fill();
      }
      // Energy line between ab plates
      c.strokeStyle = hd.energyColor; c.lineWidth = 1; c.globalAlpha = 0.4;
      c.shadowBlur = 4; c.shadowColor = hd.energyGlow;
      c.beginPath(); c.moveTo(-8, -26); c.lineTo(8, -26); c.stroke();
      c.shadowBlur = 0; c.globalAlpha = 1;
    }

    // ── Armored boots — greaves drawn on legs above, just add energy line ──
    if (!flash) {
      c.strokeStyle = hd.energyColor; c.lineWidth = 1.2; c.globalAlpha = 0.4;
      c.shadowBlur = 4; c.shadowColor = hd.energyGlow;
      // Energy stripe across each boot toe cap
      c.beginPath(); c.moveTo(frontFootX - 4, frontFootY - 2); c.lineTo(frontFootX + 4, frontFootY - 2); c.stroke();
      c.beginPath(); c.moveTo(backFootX  - 4, backFootY  - 2); c.lineTo(backFootX  + 4, backFootY  - 2); c.stroke();
      c.shadowBlur = 0; c.globalAlpha = 1;
    }

    // ── Gauntlets — thick armored fists ───────────────────────────────────
    c.fillStyle = flash ? "#ffffff" : hd.gauntlets.color;
    c.shadowBlur = flash ? 0 : 8; c.shadowColor = hd.energyGlow;
    c.beginPath(); c.arc(frontHandX, frontHandY, hd.gauntlets.radius, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(backHandX,  backHandY,  hd.gauntlets.radius - 1, 0, Math.PI * 2); c.fill();
    if (!flash) {
      // Energy knuckle line
      c.strokeStyle = hd.energyColor; c.lineWidth = 1.5; c.globalAlpha = 0.6;
      c.shadowBlur = 6; c.shadowColor = hd.energyGlow;
      const gN = Math.PI / 2;
      c.beginPath(); c.moveTo(frontHandX - 5, frontHandY - 3); c.lineTo(frontHandX + 5, frontHandY - 3); c.stroke();
      c.shadowBlur = 0; c.globalAlpha = 1;
    }
    
    // ── Extended hand plasma glow (ranged attack) ─────────────────────────
    if (pose === "ranged" && !flash) {
      const pulseT = performance.now() / 80;
      const pulseSz = 14 + Math.sin(pulseT) * 4;
      // Outer glow ring
      c.globalAlpha = 0.5 + Math.sin(pulseT) * 0.2;
      c.fillStyle = hd.energyGlow;
      c.shadowBlur = 30; c.shadowColor = hd.energyGlow;
      c.beginPath(); c.arc(frontHandX, frontHandY, pulseSz + 6, 0, Math.PI * 2); c.fill();
      // Inner bright core
      c.globalAlpha = 0.9;
      c.fillStyle = "#ffffff";
      c.shadowBlur = 20; c.shadowColor = hd.energyColor;
      c.beginPath(); c.arc(frontHandX, frontHandY, pulseSz * 0.5, 0, Math.PI * 2); c.fill();
      // Energy beam trail from body to hand
      c.globalAlpha = 0.3;
      c.strokeStyle = hd.energyColor;
      c.lineWidth = 6;
      c.shadowBlur = 15; c.shadowColor = hd.energyGlow;
      c.beginPath();
      c.moveTo(frontArmX, armOriginY);
      c.lineTo(frontHandX, frontHandY);
      c.stroke();
      c.globalAlpha = 1; c.shadowBlur = 0;
    }
    
    // ── Kneeling beam charge glow (cyber beam special) ────────────────────
    if (pose === "kneeling" && !flash) {
      const pulseT = performance.now() / 60;
      const pulseSz = 12 + Math.sin(pulseT) * 5;
      // Upward energy charge at raised hand
      c.globalAlpha = 0.6 + Math.sin(pulseT) * 0.2;
      c.fillStyle = hd.energyGlow;
      c.shadowBlur = 35; c.shadowColor = hd.energyGlow;
      c.beginPath(); c.arc(frontHandX, frontHandY, pulseSz + 8, 0, Math.PI * 2); c.fill();
      c.globalAlpha = 0.95;
      c.fillStyle = "#ffffff";
      c.shadowBlur = 20; c.shadowColor = hd.energyColor;
      c.beginPath(); c.arc(frontHandX, frontHandY, pulseSz * 0.4, 0, Math.PI * 2); c.fill();
      // Vertical energy line going up
      c.globalAlpha = 0.4;
      c.strokeStyle = hd.energyColor;
      c.lineWidth = 4;
      c.shadowBlur = 20; c.shadowColor = hd.energyGlow;
      c.beginPath();
      c.moveTo(frontHandX, frontHandY);
      c.lineTo(frontHandX, frontHandY - 60);
      c.stroke();
      c.globalAlpha = 1; c.shadowBlur = 0;
    }
    c.shadowBlur = 0;

    // ── Helmet — angular with pointed crest and visor slit ────────────────
    const hm = hd.helmet;
    // Neck connector
    c.fillStyle = flash ? "#ffffff" : hd.armorMid;
    c.beginPath(); c.roundRect(-9, -82, 18, 12, 4); c.fill();

    // Helmet dome — dark armor
    if (!flash) {
      c.fillStyle = hd.armorMid;
      c.shadowBlur = 10; c.shadowColor = hd.energyGlow;
      c.beginPath(); c.arc(hm.dome.x, hm.dome.y, hm.dome.radius + 3, 0, Math.PI * 2); c.fill();
      c.shadowBlur = 0;
    }
    c.fillStyle = flash ? "#ffffff" : hd.armorDark;
    c.beginPath(); c.arc(hm.dome.x, hm.dome.y, hm.dome.radius, 0, Math.PI * 2); c.fill();

    // Helmet face plate — angular lower half
    c.fillStyle = flash ? "#ffffff" : hd.armorMid;
    c.beginPath(); c.roundRect(-16, -98, 32, 18, 4); c.fill();
    c.fillStyle = flash ? "#ffffff" : hd.armorDark;
    c.beginPath(); c.roundRect(-14, -96, 28, 14, 3); c.fill();

    // Cheek plates
    c.fillStyle = flash ? "#ffffff" : hd.armorMid;
    c.beginPath(); c.roundRect(hm.cheekL.x, hm.cheekL.y, hm.cheekL.width, hm.cheekL.height, hm.cheekL.radius); c.fill();
    c.beginPath(); c.roundRect(hm.cheekR.x, hm.cheekR.y, hm.cheekR.width, hm.cheekR.height, hm.cheekR.radius); c.fill();

    // Chin plate
    c.fillStyle = flash ? "#ffffff" : hd.armorMid;
    c.beginPath(); c.roundRect(hm.chin.x, hm.chin.y, hm.chin.width, hm.chin.height, hm.chin.radius); c.fill();

    // Pointed crest spike
    c.fillStyle = flash ? "#ffffff" : hd.armorLight;
    c.shadowBlur = flash ? 0 : 6; c.shadowColor = hd.energyGlow;
    c.beginPath();
    hm.crest.forEach(([px,py], i) => i === 0 ? c.moveTo(px,py) : c.lineTo(px,py));
    c.closePath(); c.fill();
    c.shadowBlur = 0;

    // Helmet rim highlights
    if (!flash) {
      c.strokeStyle = hd.energyColor; c.lineWidth = 1.2; c.globalAlpha = 0.45;
      c.shadowBlur = 4; c.shadowColor = hd.energyGlow;
      c.beginPath(); c.arc(hm.dome.x, hm.dome.y, hm.dome.radius, 0, Math.PI * 2); c.stroke();
      c.shadowBlur = 0; c.globalAlpha = 1;
    }

    // ── Visor slit — single glowing cyan line ─────────────────────────────
    {
      const vp = Math.sin(now / 200) * 0.15 + 0.85;
      const vY = hm.visorY;
      const vW = hm.visorW;
      const vH = hm.visorH;
      // Outer glow
      c.fillStyle = flash ? "#ffffff" : hd.energyColor;
      c.shadowBlur = flash ? 0 : 18;
      c.shadowColor = hd.energyGlow;
      c.globalAlpha = flash ? 1 : vp * 0.55;
      c.beginPath(); c.roundRect(-vW / 2, vY - vH / 2, vW, vH + 2, 2); c.fill();
      // Bright core
      c.fillStyle = "#ffffff";
      c.globalAlpha = flash ? 1 : vp;
      c.shadowBlur = flash ? 0 : 10;
      c.shadowColor = "#ffffff";
      c.beginPath(); c.roundRect(-vW / 2 + 2, vY - 1, vW - 4, 2, 1); c.fill();
      c.globalAlpha = 1; c.shadowBlur = 0;
    }
  }
  
  // Default eyes and legs removed - each character now defines their own complete sprite

  c.restore();
}

function clampFighter(fighter) {
  fighter.x = Math.max(40, Math.min(worldWidth - 40, fighter.x));
  if (fighter.y > floorY) {
    // Play land sound if falling fast enough
    if (fighter.velocityY > 4) playSound("land", fighter);
    fighter.y = floorY;
    fighter.velocityY = 0;
  }
}

function updateCamera() {
  const midpoint = (blue.x + red.x) / 2;
  const targetCamera = midpoint - canvas.width / 2;
  const maxCamera = Math.max(0, worldWidth - canvas.width);
  cameraX += (targetCamera - cameraX) * 0.08;
  cameraX = Math.max(0, Math.min(maxCamera, cameraX));
}

function isKeyDown(keyName) {
  return Boolean(keyState[keyName]);
}

function applyInput() {
  blue.velocityX = 0;
  red.velocityX = 0;

  // Aggressive freeze recovery: clear if no active special or ultimate, OR if frozen too long
  [blue, red].forEach((fighter) => {
    if (fighter.specialFrozen) {
      // Initialize freeze timeout if not present
      if (!fighter.freezeStartTime) {
        fighter.freezeStartTime = performance.now();
      }
      
      const freezeDuration = performance.now() - fighter.freezeStartTime;
      
      // Clear freeze if:
      // 1. No active specials or ultimates AND comboStunTimer is done, OR
      // 2. Frozen for more than 500ms (prevents infinite freeze)
      if ((!fighter.specialActive && !fighter.knightSpecialActive && !fighter.ultimateCutscene && fighter.comboStunTimer <= 0) || freezeDuration > 500) {
        fighter.specialFrozen = false;
        fighter.freezeStartTime = null;
      }
    } else {
      fighter.freezeStartTime = null;
    }
  });

  if (!roundLocked && !countdownActive && gameStarted) {
    if (blue.dashTimer <= 0 && !blue.specialFrozen && !blue.specialActive && !blue.knightSpecialActive && !blue.ultimateCutscene) {
      const movingLeft = isKeyDown(blueConfig.controls.left);
      const movingRight = isKeyDown(blueConfig.controls.right);
      
      if (movingLeft) blue.velocityX = -blue.speed;
      if (movingRight) blue.velocityX = blue.speed;
      
      // Hero movement animations
      if (blue.animationManager && blue.renderStyle === "hero" && blue.y >= floorY - 5) {
        if (movingLeft && blue.facing === -1) {
          // Moving forward (left while facing left)
          blue.animationManager.play('forwardRun');
        } else if (movingRight && blue.facing === 1) {
          // Moving forward (right while facing right)
          blue.animationManager.play('forwardRun');
        } else if (movingLeft && blue.facing === 1) {
          // Moving backward (left while facing right)
          blue.animationManager.play('backwardRetreat');
        } else if (movingRight && blue.facing === -1) {
          // Moving backward (right while facing left)
          blue.animationManager.play('backwardRetreat');
        } else if (!movingLeft && !movingRight && !blue.activeAttack) {
          // Return to idle when not moving
          blue.animationManager.play('idle');
        }
      }
    }

    if (red.dashTimer <= 0 && !red.specialFrozen && !red.specialActive && !red.knightSpecialActive && !red.ultimateCutscene) {
      const movingLeft = isKeyDown(redConfig.controls.left);
      const movingRight = isKeyDown(redConfig.controls.right);
      
      if (movingLeft) red.velocityX = -red.speed;
      if (movingRight) red.velocityX = red.speed;
      
      // Hero movement animations
      if (red.animationManager && red.renderStyle === "hero" && red.y >= floorY - 5) {
        if (movingLeft && red.facing === -1) {
          // Moving forward (left while facing left)
          red.animationManager.play('forwardRun');
        } else if (movingRight && red.facing === 1) {
          // Moving forward (right while facing right)
          red.animationManager.play('forwardRun');
        } else if (movingLeft && red.facing === 1) {
          // Moving backward (left while facing right)
          red.animationManager.play('backwardRetreat');
        } else if (movingRight && red.facing === -1) {
          // Moving backward (right while facing left)
          red.animationManager.play('backwardRetreat');
        } else if (!movingLeft && !movingRight && !red.activeAttack) {
          // Return to idle when not moving
          red.animationManager.play('idle');
        }
      }
    }
  }
}

function updateFacing() {
  // Don't flip facing during ultimates — it breaks cutscene visuals
  if (blue.ultimateCutscene || red.ultimateCutscene) return;
  if (blue.x < red.x) {
    blue.facing = 1;
    red.facing = -1;
  } else {
    blue.facing = -1;
    red.facing = 1;
  }
}

function drawPhantomBird(fighter) {
  const bird = fighter.phantomBird;
  if (!bird) return;
  const sx = toScreenX(bird.x);
  c.save();
  c.globalAlpha = Math.min(1, bird.life / 60);
  c.fillStyle = "#b366ff";
  c.shadowBlur = 16;
  c.shadowColor = "#b366ff";
  c.beginPath();
  c.ellipse(sx, bird.y, 16, 11, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#6622aa";
  c.beginPath();
  c.moveTo(sx - 20, bird.y);
  c.lineTo(sx - 8, bird.y - 8);
  c.lineTo(sx, bird.y - 4);
  c.fill();
  c.restore();
}

function updatePhantomBird(fighter, dt) {
  const bird = fighter.phantomBird;
  if (!bird) return;
  bird.y += bird.velocityY * dt;
  bird.life -= dt;
  const opponent = fighter === blue ? red : blue;
  if (!bird.hit && !opponent.isDead && Math.abs(bird.x - opponent.x) < 45 && bird.y > opponent.y - 100 && bird.y < opponent.y + 10) {
    bird.hit = true;
    opponent.health = Math.max(0, opponent.health - 28);
    opponent.hitFlash = 12;
    opponent.velocityY = Math.min(opponent.velocityY, -8);
    spawnHitParticles(fighter, opponent, { knockback: 6, lift: 4, pose: "uppercut" });
    updateHud();
    if (opponent.health === 0) endRound(fighter, opponent);
  }
  if (bird.life <= 0 || bird.y > floorY + 20) {
    fighter.phantomBird = null;
  }
}

function updateFighter(fighter, dt) {
  tickComboStun(fighter, dt);
  updatePhantomBird(fighter, dt);
  // Update animation manager if present
  if (fighter.animationManager) {
    fighter.animationManager.update();
  }

  // Update Neural Link window
  if (fighter.neuralLinkWindow > 0) {
    fighter.neuralLinkWindow -= dt;
    if (fighter.neuralLinkWindow <= 0) {
      fighter.neuralLinkReady = false;
      fighter.neuralLinkWindow = 0;
    }
  }

  // Update hologram afterimages
  if (fighter.hologramAfterimage) {
    for (let i = fighter.hologramAfterimage.length - 1; i >= 0; i--) {
      fighter.hologramAfterimage[i].life -= dt;
      if (fighter.hologramAfterimage[i].life <= 0) {
        fighter.hologramAfterimage.splice(i, 1);
      }
    }
  }

  // Handle death animation
  if (fighter.isDead) {
    fighter.deathTimer += dt;
    
    if (fighter.renderStyle === "hero") {
      // Hero death: lands and disintegrates
      // Phase 1 (0-30 frames): Descend to ground
      if (fighter.deathTimer < 30) {
        fighter.hoverHeight = Math.max(0, fighter.hoverHeight - dt * 0.6);
        fighter.velocityY = 0;
      }
      // Phase 2 (30-150 frames): Disintegrate into particles
      else if (fighter.deathTimer >= 30 && fighter.deathTimer < 150) {
        // Spawn particles continuously
        if (Math.random() < 0.3) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 0.5 + Math.random() * 2;
          fighter.deathParticles.push({
            x: fighter.x + (Math.random() - 0.5) * 40,
            y: fighter.y - Math.random() * 100,
            velocityX: Math.cos(angle) * speed,
            velocityY: Math.sin(angle) * speed - 1,
            life: 30 + Math.random() * 30,
            maxLife: 60,
            size: 2 + Math.random() * 4,
            color: fighter.color,
            alpha: 1
          });
        }
      }
      
      // Update death particles
      for (let i = fighter.deathParticles.length - 1; i >= 0; i--) {
        const p = fighter.deathParticles[i];
        p.x += p.velocityX * dt;
        p.y += p.velocityY * dt;
        p.velocityY += 0.15 * dt;
        p.life -= dt;
        p.alpha = p.life / p.maxLife;
        
        if (p.life <= 0) {
          fighter.deathParticles.splice(i, 1);
        }
      }
    } else if (fighter.renderStyle === "knight") {
      // Knight death: falls to knees then flat
      fighter.velocityY = 0;
      fighter.y = floorY;
    } else if (fighter.renderStyle === "shadow") {
      // Shadow death: portal opens below, pulls shadow in
      // Phase 1 (0-40): Shadow floats up slightly, portal grows
      // Phase 2 (40-120): Shadow gets sucked down into portal
      // Phase 3 (120-180): Portal closes
      fighter.velocityX = 0;
      fighter.velocityY = 0;
      if (fighter.deathTimer < 40) {
        // Float up
        fighter.y = Math.max(floorY - 30, fighter.y - 0.5 * dt);
      } else if (fighter.deathTimer < 120) {
        // Suck into portal - accelerate downward
        const suckProgress = (fighter.deathTimer - 40) / 80;
        fighter.y = (floorY - 30) + suckProgress * 60;
        // Spawn portal particles
        if (Math.random() < 0.4 && hitParticles.length < 200) {
          const angle = Math.random() * Math.PI * 2;
          const r = 20 + Math.random() * 60;
          hitParticles.push({
            x: fighter.x + Math.cos(angle) * r,
            y: floorY + 10 + Math.sin(angle) * 15,
            velocityX: -Math.cos(angle) * 2,
            velocityY: -Math.sin(angle) * 1.5,
            life: 20 + Math.random() * 15, maxLife: 35,
            size: 3 + Math.random() * 5,
            color: Math.random() > 0.5 ? "#b366ff" : "#6622aa",
            shape: "ember"
          });
        }
      } else {
        fighter.y = floorY + 30; // fully inside portal
      }
    }
    
    return; // Skip normal updates during death
  }
  
  // Update ranged cooldown
  fighter.rangedCooldown = Math.max(0, fighter.rangedCooldown - dt);
  fighter.rangedAttackTimer = Math.max(0, fighter.rangedAttackTimer - dt);
  if (fighter.rangedAttackTimer === 0) {
    fighter.rangedAttackPose = false;
    fighter.handExtended = false; // Clear extended hand flag
  }
  
  // Recharge ranged meter
  if (fighter.rangedMeter < 100) {
    const rechargeRate = 100 / (5 * 60); // 5 seconds to full
    fighter.rangedMeter = Math.min(100, fighter.rangedMeter + rechargeRate * dt);
  }
  
  fighter.dashCooldown = Math.max(0, fighter.dashCooldown - dt);
  fighter.dashTimer = Math.max(0, fighter.dashTimer - dt);
  if (fighter.dashTimer > 0) {
    fighter.velocityX = fighter.dashDirection * fighter.dashSpeed;
  } else {
    fighter.dashPose = null;
    fighter.dashHitLanded = false;
  }

  if (fighter.dashMeter < 100) {
    const rechargeRatePerFrame = 100 / (5.5 * 60);
    const prevDash = fighter.dashMeter;
    fighter.dashMeter = Math.min(100, fighter.dashMeter + rechargeRatePerFrame * dt);
    if (prevDash < 100 && fighter.dashMeter >= 100) {
      initAudioContext();
      playSound("dash-recharge", fighter);
    }
  }

  fighter.x += (fighter.velocityX + fighter.pushX) * dt;
  fighter.velocityY += gravity * dt;
  
  // Track if fighter was in air before update
  const wasInAir = fighter.y < floorY - 5;
  
  fighter.y += fighter.velocityY * dt;
  
  // Landing detection for Hero animations
  if (wasInAir && fighter.y >= floorY && fighter.animationManager && fighter.renderStyle === "hero") {
    // Determine landing type based on fall speed
    const fallSpeed = Math.abs(fighter.velocityY);
    if (fallSpeed > 8) {
      fighter.animationManager.play('landingHeavy', true);
    } else if (fallSpeed > 2) {
      fighter.animationManager.play('landingLight', true);
    }
  }
  
  fighter.pushX *= Math.pow(0.8, dt);
  if (Math.abs(fighter.pushX) < 0.08) {
    fighter.pushX = 0;
  }
  
  // Gain speed points when moving (max 1000)
  const moveSpeed = Math.abs(fighter.velocityX + fighter.pushX);
  if (moveSpeed > 0.5 && fighter.speedPoints < fighter.maxSpeedPoints) {
    const speedGain = moveSpeed * 0.5 * dt;
    fighter.speedPoints = Math.min(fighter.maxSpeedPoints, fighter.speedPoints + speedGain);
  }

  // Shadow sliding particles (spawned in update, not draw)
  if (fighter.renderStyle === "shadow" && moveSpeed > 0.45 && hitParticles.length < 120) {
    if (Math.random() < 0.35) {
      hitParticles.push({
        x: fighter.x - fighter.facing * (Math.random() * 15),
        y: fighter.y + 25 + Math.random() * 10,
        velocityX: -fighter.facing * (1 + Math.random() * 2),
        velocityY: Math.random() * 0.5,
        life: 15 + Math.random() * 10, maxLife: 25,
        size: 3 + Math.random() * 4,
        color: Math.random() > 0.5 ? "#b366ff" : "#8844cc",
        shape: "ember"
      });
    }
    if (Math.random() < 0.22) {
      hitParticles.push({
        x: fighter.x - fighter.facing * (10 + Math.random() * 20),
        y: fighter.y + 20 + Math.random() * 15,
        velocityX: -fighter.facing * (0.5 + Math.random()),
        velocityY: -Math.random() * 1.5,
        life: 20 + Math.random() * 15, maxLife: 35,
        size: 4 + Math.random() * 6,
        color: "#6633aa", shape: "ember"
      });
    }
  }

  fighter.attackCooldown = Math.max(0, fighter.attackCooldown - dt);
  // Passive fill: specialMeter2 fills in ~10 seconds (100 / (10*60) per frame)
  if (fighter.specialMeter2 < 100 && !fighter.specialMove2Active) {
    fighter.specialMeter2 = Math.min(100, fighter.specialMeter2 + (100 / (10 * 60)) * dt);
  }
  fighter.attackTimer = Math.max(0, fighter.attackTimer - dt);
  fighter.comboTimer = Math.max(0, fighter.comboTimer - dt);
  fighter.comboDisplayTimer = Math.max(0, fighter.comboDisplayTimer - dt);
  fighter.hitFlash = Math.max(0, fighter.hitFlash - dt);
  
  // Shadow hands timer
  if (fighter.shadowHandsTimer > 0) {
    fighter.shadowHandsTimer = Math.max(0, fighter.shadowHandsTimer - dt);
    if (fighter.shadowHandsTimer === 0) {
      fighter.shadowHandsActive = false;
    }
  }

  // Tentacle strike — stretch out then retract
  if (fighter.tentacleStrike && fighter.tentacleTarget) {
    fighter.tentacleTimer += dt * 0.055; // 0→2 over ~36 frames
    // At peak (timer ~1.0) deal damage to opponent
    if (fighter.tentacleTimer >= 0.9 && !fighter.tentacleDamageDealt) {
      fighter.tentacleDamageDealt = true;
      const opp = fighter === blue ? red : blue;
      const dx = Math.abs(fighter.x - opp.x);
      if (dx < 220) { // within reach
        opp.health = Math.max(0, opp.health - 28);
        opp.hitFlash = 10;
        opp.pushX = fighter.facing * 10;
        opp.velocityY = -4;
        impactFreezeFrames = 2;
        screenShakeX = (Math.random() - 0.5) * 10;
        screenShakeY = (Math.random() - 0.5) * 6;
        // Purple burst particles
        for (let i = 0; i < 18; i++) {
          const ang = (i / 18) * Math.PI * 2;
          hitParticles.push({
            x: opp.x, y: opp.y - 60,
            velocityX: Math.cos(ang) * 4,
            velocityY: Math.sin(ang) * 4 - 2,
            life: 20, maxLife: 20, size: 4,
            color: i % 2 === 0 ? "#b366ff" : "#7700ff",
            shape: "spark"
          });
        }
        updateHud();
      }
    }
    // Done after full stretch + retract
    if (fighter.tentacleTimer >= 2.0) {
      fighter.tentacleStrike = false;
      fighter.tentacleTimer  = 0;
      fighter.tentacleTarget = null;
      fighter.tentacleDamageDealt = false;
    }
  }
  
  // Burning effect (DOT damage)
  if (fighter.burningEffect && fighter.burningTimer > 0) {
    fighter.burningTimer = Math.max(0, fighter.burningTimer - dt);
    fighter.burningDamageInterval -= dt;
    
    // Deal damage every 0.5 seconds
    if (fighter.burningDamageInterval <= 0) {
      fighter.health = Math.max(0, fighter.health - 3); // 3 damage per tick
      fighter.burningDamageInterval = 30; // Reset to 0.5 seconds
      
      // Spawn fire particles
      for (let i = 0; i < 5; i++) {
        const angle = Math.random() * Math.PI * 2;
        hitParticles.push({
          x: fighter.x + (Math.random() - 0.5) * 30,
          y: fighter.y - 40 - Math.random() * 40,
          velocityX: Math.cos(angle) * 1.5,
          velocityY: Math.sin(angle) * 1.5 - 2,
          life: 15 + Math.random() * 10,
          maxLife: 25,
          size: 3 + Math.random() * 3,
          color: i % 2 === 0 ? "#ff5500" : "#ffaa00",
          shape: "spark"
        });
      }
      
      updateHud();
      if (fighter.health === 0 && !fighter.isDead) {
        const opponent = fighter === blue ? red : blue;
        endRound(opponent, fighter);
      }
    }

    if (fighter.burningTimer === 0) {
      fighter.burningEffect = false;
      fighter.burningDamageInterval = 30; // reset so it doesn't fire immediately next round
    }
  }

  tryConsumeAttackHit(fighter);

  if (fighter.attackTimer === 0) {
    if (fighter.activeAttack?.pose === "moon-kick" && (fighter.bloodMoonHitCount || 0) > 0) {
      fighter.comboTimer = fighter.comboResetFrames;
      fighter.comboIndex = (fighter.comboIndex + 1) % fighter.attackSet.length;
    }
    fighter.attackStretch = 0;
    fighter.activeAttack = null;
    fighter.bloodMoonHitCount = 0;
    fighter.attackHitConsumed = false;
  }

  if (fighter.renderStyle === "knight" && fighter.activeAttack && fighter.attackTimer > 0) {
    const atkProg = Math.min(1, 1 - fighter.attackTimer / Math.max(1, fighter.activeAttack.activeFrames));
    if (atkProg > 0.1 && atkProg < 0.9 && Math.random() < 0.14 && hitParticles.length < 200) {
      pushCombatParticle({
        x: fighter.x + fighter.facing * (28 + Math.random() * 36),
        y: fighter.y - 48 - Math.random() * 28,
        velocityX: (Math.random() - 0.5) * 4 + fighter.facing * 1.5,
        velocityY: (Math.random() - 0.5) * 4 - 1.5,
        life: 10 + Math.random() * 8,
        maxLife: 18,
        size: 1.5 + Math.random() * 3,
        color: Math.random() > 0.5 ? "#cc0022" : "#888888",
        shape: "spark"
      });
    }
  }

  // Continuous hit detection for Crimson Knight's Moon Vein Kick (multi-hit spin)
  if (fighter.renderStyle === "knight" && fighter.activeAttack && fighter.activeAttack.pose === "moon-kick") {
    const opponent = fighter === blue ? red : blue;
    const atkProg = Math.min(1, 1 - fighter.attackTimer / Math.max(1, fighter.activeAttack.activeFrames));
    
    // Initialize hit counter if not exists
    if (fighter.bloodMoonHitCount === undefined) {
      fighter.bloodMoonHitCount = 0;
    }
    
    // Hit at specific progress points during the arc (5 hits total throughout the animation)
    const hitPoints = [0.15, 0.35, 0.55, 0.75, 0.90];
    for (let i = 0; i < hitPoints.length; i++) {
      if (atkProg >= hitPoints[i] && fighter.bloodMoonHitCount === i && withinAttackRange(fighter, opponent)) {
        fighter.bloodMoonHitCount++;
        
        const moonHitDamage = Math.max(1, Math.round(fighter.activeAttack.damage / hitPoints.length));
        opponent.health = Math.max(0, opponent.health - moonHitDamage);
        opponent.hitFlash = 9;
        opponent.pushX = fighter.facing * fighter.activeAttack.knockback;
        opponent.velocityY = Math.min(opponent.velocityY, -fighter.activeAttack.lift);
        
        // Impact effects
        impactFreezeFrames = 1;
        screenShakeX = (Math.random() - 0.5) * 6;
        screenShakeY = (Math.random() - 0.5) * 4;
        
        // Spawn hit particles
        spawnHitParticles(fighter, opponent, fighter.activeAttack);
        
        updateHud();
        
        if (opponent.health === 0) {
          endRound(fighter, opponent);
          break;
        }
      }
    }
  }

  if (fighter.comboTimer === 0 && fighter.comboIndex !== 0) {
    fighter.comboIndex = 0;
  }
  
  // Reset combo count and inCombo state when not being hit
  if (fighter.hitFlash === 0) {
    fighter.inCombo = false;
  }
  
  if (fighter.comboDisplayTimer === 0 && fighter.comboCount > 0) {
    fighter.comboCount = 0;
  }

  clampFighter(fighter);
}

function tryDash(fighter) {
  const dashCost = 50;
  if (roundLocked || !gameStarted || fighter.dashTimer > 0 || fighter.dashCooldown > 0 || fighter.dashMeter < dashCost || fighter.specialFrozen) {
    return;
  }

  fighter.dashMeter = Math.max(0, fighter.dashMeter - 100);
  fighter.dashCooldown = Math.max(12, fighter.dashRecharge * 60);
  initAudioContext();
  playSound("dash", fighter);
  
  // Shadow teleports to opponent's back instead of dashing
  if (fighter.renderStyle === "shadow") {
    const opponent = fighter === blue ? red : blue;
    const teleportDistance = 80;
    const behindX = opponent.x + (opponent.facing * teleportDistance);
    
    // Create teleport particles at start position
    for (let i = 0; i < 25; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 5;
      hitParticles.push({
        x: fighter.x,
        y: fighter.y - 60,
        velocityX: Math.cos(angle) * speed,
        velocityY: Math.sin(angle) * speed,
        life: 15 + Math.random() * 15,
        maxLife: 30,
        size: 3 + Math.random() * 6,
        color: "#b366ff",
        shape: "spark"
      });
    }
    
    fighter.x = behindX;
    fighter.facing = -opponent.facing;
    clampFighter(fighter);

    // Create teleport particles at end position
    for (let i = 0; i < 25; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 5;
      hitParticles.push({
        x: fighter.x,
        y: fighter.y - 60,
        velocityX: Math.cos(angle) * speed,
        velocityY: Math.sin(angle) * speed,
        life: 15 + Math.random() * 15,
        maxLife: 30,
        size: 3 + Math.random() * 6,
        color: "#b366ff",
        shape: "spark"
      });
    }
    
    fighter.dashTimer = 8;
    fighter.dashPose = null;
    fighter.dashHitLanded = true;
  } else if (fighter.renderStyle === "redhoot") {
    // BIG FLAME BURST DASH - dashes past opponent with fire trails
    
    // Massive flame burst particles at start position
    for (let i = 0; i < 25; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 8;
      hitParticles.push({
        x: fighter.x, y: fighter.y - 60,
        velocityX: Math.cos(angle) * speed,
        velocityY: Math.sin(angle) * speed - 2,
        life: 20 + Math.random() * 20, maxLife: 40,
        size: 4 + Math.random() * 8,
        color: i % 3 === 0 ? "#ff5500" : i % 3 === 1 ? "#ff8800" : "#ffdd00",
        shape: i % 2 === 0 ? "spark" : "ember"
      });
    }
    
    // Create fire trail system
    if (!fighter.fireTrails) fighter.fireTrails = [];
    fighter.fireTrails.push({
      x: fighter.x,
      y: fighter.y - 60,
      life: 180, // 3 seconds at 60 FPS baseline
      maxLife: 180,
      damage: 8,
      radius: 35,
      owner: fighter,
      hit: [] // Track which fighters have been hit
    });
    
    fighter.dashTimer = 14;
    fighter.dashDirection = fighter.facing;
    fighter.dashPose = "spear-jab";
    fighter.dashHitLanded = false;
  } else {
    fighter.dashTimer = fighter.renderStyle === "hero" ? 13 : 18;
    fighter.dashDirection = fighter.facing;
    fighter.dashPose = fighter.renderStyle === "hero" ? "hero-kick" : "sword-drag";
    fighter.dashHitLanded = false;
    
    // Hero Phase Shift Dash - Digital particles and hologram
    if (fighter.renderStyle === "hero") {
      // Dissolve into digital particles at start position
      for (let i = 0; i < 30; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1 + Math.random() * 4;
        hitParticles.push({
          x: fighter.x + (Math.random() - 0.5) * 30,
          y: fighter.y - 60 + (Math.random() - 0.5) * 40,
          velocityX: Math.cos(angle) * speed,
          velocityY: Math.sin(angle) * speed,
          life: 20 + Math.random() * 15,
          maxLife: 35,
          size: 2 + Math.random() * 4,
          color: i % 3 === 0 ? "#42ddff" : (i % 3 === 1 ? "#00ddff" : "#88eeff"),
          shape: "spark"
        });
      }
      
      // Create hologram afterimage
      if (!fighter.hologramAfterimage) {
        fighter.hologramAfterimage = [];
      }
      fighter.hologramAfterimage.push({
        x: fighter.x,
        y: fighter.y,
        facing: fighter.facing,
        life: 30,
        maxLife: 30
      });
    }
    
    // Hero dash animation (Phase Shift Dash)
    if (fighter.animationManager && fighter.renderStyle === "hero") {
      if (isGrounded(fighter)) {
        fighter.animationManager.play('groundDashForward', true);
      } else {
        fighter.animationManager.play('airDash', true);
      }
    }
  }
  
  fighter.attackTimer = 0;
  fighter.attackStretch = 0;
  fighter.activeAttack = null;
}

function resolveDashImpact(attacker, defender) {
  if (attacker.dashTimer <= 0 || attacker.dashHitLanded || roundLocked || defender.isDead) {
    return;
  }

  const horizontalDistance = Math.abs(attacker.x - defender.x);
  const verticalDistance = Math.abs(attacker.y - defender.y);
  const hitRange = attacker.renderStyle === "hero" ? 86 : 96;
  if (horizontalDistance > hitRange || verticalDistance > 90) {
    return;
  }

  attacker.dashHitLanded = true;
  const dashDamage = attacker.renderStyle === "hero" ? 55 : 75;
  defender.health = Math.max(0, defender.health - dashDamage);
  defender.hitFlash = 10;
  defender.pushX = attacker.facing * (attacker.renderStyle === "hero" ? 8.2 : 9.4);
  
  // Hero: Enable Neural Link Follow-Up window
  if (attacker.renderStyle === "hero") {
    attacker.neuralLinkReady = true;
    attacker.neuralLinkWindow = 15; // 15 frames to input follow-up
  }
  
  // Impact freeze and screen shake for dash
  impactFreezeFrames = 1.5; // Reduced for smoother high FPS gameplay
  screenShakeX = (Math.random() - 0.5) * 8;
  screenShakeY = (Math.random() - 0.5) * 6;
  defender.velocityY = Math.min(defender.velocityY, attacker.renderStyle === "hero" ? -2.2 : -1.6);
  spawnHitParticles(attacker, defender, {
    pose: attacker.renderStyle === "hero" ? "hero-kick" : "spin-kick",
    knockback: attacker.renderStyle === "hero" ? 8 : 9,
    lift: attacker.renderStyle === "hero" ? 2.2 : 1.6
  });
  statusText.textContent = attacker.renderStyle === "hero" ? `${attacker.name} Dash Roundhouse!` : `${attacker.name} Sword Drag!`;
  updateHud();

  if (defender.health === 0) {
    endRound(attacker, defender);
  }
}

function isGrounded(fighter) {
  return fighter.y >= floorY;
}

function tryJump(fighter) {
  if (!roundLocked && isGrounded(fighter) && !fighter.specialFrozen) {
    fighter.velocityY = -fighter.jumpStrength;
    initAudioContext();
    playSound("jump", fighter);
    
    // Hero jump animations
    if (fighter.animationManager && fighter.renderStyle === "hero") {
      // Determine jump direction based on movement
      const movingForward = (fighter.velocityX * fighter.facing) > 0;
      const movingBackward = (fighter.velocityX * fighter.facing) < 0;
      
      if (movingForward) {
        fighter.animationManager.play('jumpForward', true);
      } else if (movingBackward) {
        fighter.animationManager.play('jumpBackward', true);
      } else {
        fighter.animationManager.play('jumpUp', true);
      }
    }
  }
}

function triggerNeuralLink(attacker, defender) {
  if (roundLocked || !attacker.neuralLinkReady) return;
  
  // Clear Neural Link state
  attacker.neuralLinkReady = false;
  attacker.neuralLinkWindow = 0;
  
  // Play Neural Link animation
  if (attacker.animationManager) {
    attacker.animationManager.play('neuralLink', true);
  }
  
  const teleportDistance = 60;
  const fromX = attacker.x;
  attacker.x = defender.x - (attacker.facing * teleportDistance);
  clampFighter(attacker);

  for (let i = 0; i < 20; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2 + Math.random() * 5;
    hitParticles.push({
      x: fromX,
      y: attacker.y - 60,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed,
      life: 15 + Math.random() * 15,
      maxLife: 30,
      size: 3 + Math.random() * 6,
      color: "#42ddff",
      shape: "spark"
    });
  }
  
  // Deal damage
  const neuralDamage = 20;
  defender.health = Math.max(0, defender.health - neuralDamage);
  defender.hitFlash = 12;
  defender.pushX = attacker.facing * 10;
  defender.velocityY = -5;
  
  // Electric burst particles
  for (let i = 0; i < 30; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 3 + Math.random() * 7;
    hitParticles.push({
      x: defender.x,
      y: defender.y - 60,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed - 2,
      life: 20 + Math.random() * 20,
      maxLife: 40,
      size: 4 + Math.random() * 7,
      color: i % 3 === 0 ? "#ffffff" : (i % 3 === 1 ? "#42ddff" : "#00ddff"),
      shape: "spark"
    });
  }
  
  // Impact effects
  impactFreezeFrames = 2;
  screenShakeX = (Math.random() - 0.5) * 14;
  screenShakeY = (Math.random() - 0.5) * 12;
  
  initAudioContext();
  playSound("hit-heavy", attacker);
  
  statusText.textContent = "Neural Link!";
  updateHud();
  
  if (defender.health === 0) {
    endRound(attacker, defender);
  }
}

function withinAttackRange(attacker, defender) {
  const horizontalDistance = Math.abs(attacker.x - defender.x);
  const verticalDistance = Math.abs(attacker.y - defender.y);
  return horizontalDistance < attacker.attackRange + defender.width / 2 && verticalDistance < 86;
}

function getAttackHitWindow(step) {
  const total = Math.max(1, step.activeFrames);
  return { start: total * 0.22, end: total * 0.88, total };
}

function applyAttackHit(attacker, defender, attackStep) {
  if (roundLocked || defender.isDead) return;

  const comboMultiplier = 1 + (attacker.comboCount * 0.3);
  const comboKnockback = attackStep.knockback * comboMultiplier;

  defender.health = Math.max(0, defender.health - attacker.attackDamage);
  defender.hitFlash = 9;
  defender.pushX = attacker.facing * comboKnockback;

  if (attackStep.pose === "spin-kick" || attackStep.pose === "hero-kick" || attackStep.pose === "moon-kick" || attackStep.pose === "crimson-sweep") {
    playSound("hit-heavy", attacker);
    if (Math.random() < 0.3) playVoiceLine(defender.renderStyle, "hit");
  } else {
    playSound("hit", attacker);
  }

  if (attackStep.pose === "spin-kick" || attackStep.pose === "hero-kick" || attackStep.pose === "moon-kick" || attackStep.pose === "crimson-sweep") {
    impactFreezeFrames = 1.5;
    screenShakeX = (Math.random() - 0.5) * 12;
    screenShakeY = (Math.random() - 0.5) * 10;
  } else if (attackStep.pose === "uppercut" || attackStep.pose === "shadow-elbow") {
    impactFreezeFrames = 1.5;
    screenShakeX = (Math.random() - 0.5) * 10;
    screenShakeY = (Math.random() - 0.5) * 8;
  } else {
    impactFreezeFrames = 1;
    screenShakeX = (Math.random() - 0.5) * 6;
    screenShakeY = (Math.random() - 0.5) * 4;
  }
  defender.velocityY = Math.min(defender.velocityY, -attackStep.lift * comboMultiplier);
  defender.inCombo = true;
  defender.comboCount = 0;

  attacker.pushX = attacker.facing * Math.max(1.8, attackStep.knockback * 0.45);
  spawnHitParticles(attacker, defender, attackStep);

  attacker.comboCount += 1;
  attacker.comboDisplayTimer = 60;

  if (attacker.renderStyle === "hero") {
    if (attacker.comboIndex === 0) {
      for (let i = 0; i < 12; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2 + Math.random() * 4;
        pushCombatParticle({
          x: defender.x + attacker.facing * 20,
          y: defender.y - 60,
          velocityX: Math.cos(angle) * speed,
          velocityY: Math.sin(angle) * speed,
          life: 12 + Math.random() * 10,
          maxLife: 22,
          size: 2 + Math.random() * 3,
          color: i % 2 === 0 ? "#42ddff" : "#ffffff",
          shape: "spark"
        });
      }
    } else if (attacker.comboIndex === 1) {
      for (let i = 0; i < 15; i++) {
        pushCombatParticle({
          x: defender.x + attacker.facing * (10 + i * 3),
          y: defender.y - 60 + (Math.random() - 0.5) * 20,
          velocityX: attacker.facing * (1 + Math.random() * 2),
          velocityY: (Math.random() - 0.5) * 3,
          life: 18 + Math.random() * 12,
          maxLife: 30,
          size: 3 + Math.random() * 4,
          color: i % 3 === 0 ? "#42ddff" : (i % 3 === 1 ? "#00ddff" : "#88eeff"),
          shape: "ember"
        });
      }
    } else if (attacker.comboIndex === 2) {
      for (let i = 0; i < 18; i++) {
        const angle = (i / 18) * Math.PI * 2;
        pushCombatParticle({
          x: defender.x,
          y: defender.y - 60,
          velocityX: Math.cos(angle) * 5,
          velocityY: Math.sin(angle) * 5,
          life: 15 + Math.random() * 10,
          maxLife: 25,
          size: 3 + Math.random() * 4,
          color: "#42ddff",
          shape: "spark"
        });
      }
      defender.frozenByComboStun = true;
      defender.comboStunTimer = 6;
      defender.specialFrozen = true;
    } else if (attacker.comboIndex === 3) {
      for (let ring = 0; ring < 4; ring++) {
        for (let i = 0; i < 12; i++) {
          const angle = (i / 12) * Math.PI * 2;
          const radius = 30 + ring * 20;
          pushCombatParticle({
            x: defender.x + Math.cos(angle) * radius,
            y: defender.y - 60 + Math.sin(angle) * radius,
            velocityX: Math.cos(angle) * (2 + ring),
            velocityY: Math.sin(angle) * (2 + ring),
            life: 20 + Math.random() * 15,
            maxLife: 35,
            size: 4 + Math.random() * 5,
            color: i % 2 === 0 ? "#42ddff" : "#ffffff",
            shape: "spark"
          });
        }
      }
    }
  }

  if (attacker.renderStyle === "hero") {
    if (attacker.comboCount === 3) {
      for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2;
        pushCombatParticle({
          x: defender.x,
          y: defender.y - 60,
          velocityX: Math.cos(angle) * 4,
          velocityY: Math.sin(angle) * 4,
          life: 20,
          maxLife: 20,
          size: 5,
          color: "#42ddff",
          shape: "spark"
        });
      }
      defender.health = Math.max(0, defender.health - 8);
      updateHud();
    } else if (attacker.comboCount === 5) {
      projectiles.push({
        x: attacker.x + attacker.facing * 30,
        y: attacker.y - 88,
        velocityX: attacker.facing * 18,
        velocityY: 0,
        owner: attacker,
        damage: 25,
        type: "hero-eye-laser",
        radius: 8,
        color: "#42ddff",
        glowColor: "#ffffff",
        trail: []
      });
      playSound("ranged");
    }
  }

  if (attacker.renderStyle === "shadow") {
    if (attacker.comboCount === 3) {
      attacker.tentacleStrike = true;
      attacker.tentacleTimer = 0;
      attacker.tentacleTarget = { x: defender.x, y: defender.y };
      attacker.tentacleDamageDealt = false;
      attacker.hitFlash = 6;
      playSound("ranged");
    } else if (attacker.comboCount === 4) {
      attacker.shadowHandsActive = true;
      attacker.shadowHandsTimer = 120;
    } else if (attacker.comboCount === 5) {
      defender.health = Math.max(0, defender.health - 10);
      for (let i = 0; i < 15; i++) {
        const angle = (i / 15) * Math.PI * 2;
        pushCombatParticle({
          x: defender.x, y: defender.y - 60,
          velocityX: Math.cos(angle) * 3.5,
          velocityY: Math.sin(angle) * 3.5,
          life: 18, maxLife: 18, size: 4,
          color: "#b366ff", shape: "spark"
        });
      }
      updateHud();
    }
  }

  if (attacker.renderStyle === "redhoot") {
    if (attacker.comboCount === 5) {
      projectiles.push({
        x: attacker.x + attacker.facing * 40,
        y: attacker.y - 60,
        velocityX: attacker.facing * 12,
        velocityY: 0,
        owner: attacker,
        damage: 20,
        type: "redhoot-combo-fireball",
        radius: 12,
        color: "#ff6600",
        glowColor: "#ffaa00",
        trail: []
      });
      playSound("ranged");
    } else if (attacker.comboCount === 6) {
      defender.burningEffect = true;
      defender.burningTimer = 180;
      defender.burningDamageInterval = 30;
      for (let i = 0; i < 20; i++) {
        const angle = (i / 20) * Math.PI * 2;
        pushCombatParticle({
          x: defender.x,
          y: defender.y - 60,
          velocityX: Math.cos(angle) * 3,
          velocityY: Math.sin(angle) * 3 - 2,
          life: 25,
          maxLife: 25,
          size: 4,
          color: i % 2 === 0 ? "#ff5500" : "#ffaa00",
          shape: "spark"
        });
      }
    } else if (attacker.comboCount === 7) {
      projectiles.push({
        x: attacker.x + attacker.facing * 50,
        y: attacker.y - 60,
        velocityX: attacker.facing * 14,
        velocityY: 0,
        owner: attacker,
        damage: 28,
        type: "redhoot-spear-slash",
        radius: 14,
        color: "#ff7700",
        glowColor: "#ffff00",
        trail: []
      });
      playSound("ranged");
    }
  }

  attacker.specialMeter2 = Math.min(100, attacker.specialMeter2 + 8);
  if (statusText) statusText.textContent = `${attacker.name} ${attackStep.status}`;
  updateHud();
  attacker.comboTimer = attacker.comboResetFrames;
  attacker.comboIndex = (attacker.comboIndex + 1) % attacker.attackSet.length;

  if (defender.health === 0) {
    endRound(attacker, defender);
  }
}

function tryConsumeAttackHit(fighter) {
  if (!fighter.activeAttack || fighter.attackTimer <= 0 || fighter.attackHitConsumed) return;
  if (fighter.activeAttack.pose === "moon-kick") return;

  const opponent = fighter === blue ? red : blue;
  if (opponent.isDead) return;

  const step = fighter.activeAttack;
  const win = getAttackHitWindow(step);
  const elapsed = win.total - fighter.attackTimer;
  if (elapsed < win.start || elapsed > win.end) return;
  if (!withinAttackRange(fighter, opponent)) return;

  fighter.attackHitConsumed = true;
  applyAttackHit(fighter, opponent, step);
}

function attack(attacker, defender) {
  if (roundLocked || attacker.attackCooldown > 0 || attacker.inCombo || defender.isDead) {
    return;
  }
  if (attacker.specialFrozen) return;

  const attackStep = attacker.attackSet[attacker.comboIndex];
  attacker.attackCooldown = attackStep.cooldown;
  attacker.attackTimer = attackStep.activeFrames;
  attacker.attackStretch = attackStep.stretch;
  attacker.activeAttack = attackStep;
  attacker.attackRange = attackStep.range;
  attacker.attackDamage = attackStep.damage;
  attacker.attackHitConsumed = false;

  // ── HERO ANIMATION SYSTEM ─────────────────────────────────────────────────
  if (attacker.animationManager && attacker.renderStyle === "hero") {
    // Map combo index to animation
    const animMap = {
      0: 'lightAttack1',  // Digital Strike
      1: 'lightAttack2',  // Photon Slice
      2: 'lightAttack3',  // Nexus Burst
      3: 'comboFinisher'  // Quantum Finisher
    };
    const animName = animMap[attacker.comboIndex] || 'lightAttack1';
    attacker.animationManager.play(animName, true); // Force play
  }

  // ── Play attack swing sound ───────────────────────────────────────────────
  initAudioContext();
  const _pose = attackStep.pose;
  if (_pose === "jab" || _pose === "scarlet-jab") playSound("jab", attacker);
  else if (_pose === "cross") playSound("cross", attacker);
  else if (_pose === "uppercut" || _pose === "spear-uppercut") playSound("uppercut", attacker);
  else if (_pose === "hero-kick" || _pose === "moon-kick") playSound("kick", attacker);
  else if (_pose === "spin-kick") playSound("spin-kick", attacker);
  else if (_pose === "shadow-elbow") playSound("shadow-elbow", attacker);
  else if (_pose === "crimson-sweep") playSound("crimson-sweep", attacker);
  else if (_pose === "spear-jab") playSound("spear-jab", attacker);
  else if (_pose === "spear-lunge") playSound("spear-lunge", attacker);
  else if (_pose === "spear-spin") playSound("spear-spin", attacker);
  else playSound("jab", attacker);
  
  // Shadow Strike teleport mechanic
  if (attacker.renderStyle === "shadow" && attackStep.name === "shadow strike") {
    // Teleport behind opponent
    const teleportDistance = 80;
    const behindX = defender.x + (defender.facing * teleportDistance);
    
    // Create teleport particles at start position
    for (let i = 0; i < 20; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 4;
      hitParticles.push({
        x: attacker.x,
        y: attacker.y - 60,
        velocityX: Math.cos(angle) * speed,
        velocityY: Math.sin(angle) * speed,
        life: 15 + Math.random() * 15,
        maxLife: 30,
        size: 3 + Math.random() * 5,
        color: "#b366ff",
        shape: "spark"
      });
    }
    
    attacker.x = behindX;
    attacker.facing = -defender.facing;
    clampFighter(attacker);

    // Create teleport particles at end position
    for (let i = 0; i < 20; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 4;
      hitParticles.push({
        x: attacker.x,
        y: attacker.y - 60,
        velocityX: Math.cos(angle) * speed,
        velocityY: Math.sin(angle) * speed,
        life: 15 + Math.random() * 15,
        maxLife: 30,
        size: 3 + Math.random() * 5,
        color: "#b366ff",
        shape: "spark"
      });
    }
  }
  
  // Phantom Uppercut - summon purple bird from sky
  if (attacker.renderStyle === "shadow" && attackStep.name === "phantom uppercut") {
    // Create phantom bird that dives from above
    if (!attacker.phantomBird) {
      attacker.phantomBird = {
        x: defender.x,
        y: -100,
        velocityY: 12,
        life: 60,
        hit: false
      };
    }
  }

  attacker.comboTimer = attacker.comboResetFrames;
  if (statusText) statusText.textContent = `${attacker.name} ${attackStep.status}`;
}

function showVictoryScreen(winner) {
  const screen   = document.getElementById("victoryScreen");
  if (!screen) return;
  const nameEl   = document.getElementById("victoryName");
  const scoreEl  = document.getElementById("victoryScore");
  const iconEl   = document.getElementById("victoryIcon");
  const cardEl   = screen.querySelector(".victory-card");
  if (!nameEl || !scoreEl || !iconEl) return;

  const charColors = {
    hero:    { color: "#42ddff", border: "#42ddff" },
    knight:  { color: "#ff4d6d", border: "#ff4d6d" },
    shadow:  { color: "#b366ff", border: "#b366ff" },
    redhoot: { color: "#ff5500", border: "#ff5500" }
  };
  const info = charColors[winner.renderStyle] || { color: "#ffffff", border: "#ffffff" };

  nameEl.textContent  = winner.label;
  nameEl.style.color  = winner.color;
  scoreEl.textContent = `${blueWins}  —  ${redWins}`;

  // Replace emoji with a live canvas preview of the winner
  iconEl.innerHTML = "";
  iconEl.style.background = `rgba(0,0,0,0)`;
  iconEl.style.border      = `2px solid ${info.border}`;
  iconEl.style.boxShadow   = `0 0 30px ${info.border}`;
  iconEl.style.overflow    = "hidden";
  iconEl.style.borderRadius = "16px";
  iconEl.style.width  = "120px";
  iconEl.style.height = "180px";
  iconEl.style.display = "flex";
  iconEl.style.alignItems = "flex-end";
  iconEl.style.justifyContent = "center";

  const previewCanvas = document.createElement("canvas");
  previewCanvas.width  = 120;
  previewCanvas.height = 180;
  previewCanvas.style.display = "block";
  iconEl.appendChild(previewCanvas);

  // Animate the preview
  let victoryAnimId = null;
  function animateVictoryPreview() {
    renderMainMenuFighter(previewCanvas, winner.renderStyle, 1);
    victoryAnimId = requestAnimationFrame(animateVictoryPreview);
  }
  animateVictoryPreview();

  // Stop animation when screen hides
  const rematchBtn = document.getElementById("victoryRematch");
  const stopAnim = () => { if (victoryAnimId) cancelAnimationFrame(victoryAnimId); };
  rematchBtn.addEventListener("click", stopAnim, { once: true });

  cardEl.style.borderColor = winner.color;
  cardEl.style.boxShadow   = `0 0 80px ${winner.color}44, 0 0 0 1px ${winner.color}22`;
  screen.classList.remove("hidden");
}

// --- ULTIMATE QUEUE SYSTEM ---------------------------------------------------
// Prevents two ultimates firing at the same time - queues the second one
let ultimateQueue = []; // [{attacker, defender, style}]
let ultimateActive = false;

function queueUltimate(attacker, defender) {
  if (ultimateActive) {
    // Queue it - will fire after current one ends
    ultimateQueue.push({ attacker, defender });
    return;
  }
  fireUltimate(attacker, defender);
}

function fireUltimate(attacker, defender) {
  ultimateActive = true;
  attacker.ultimateCutscene = true;
  attacker.ultimateCutsceneTimer = 0;
  attacker.specialMeter = 0;
  attacker.velocityX = 0;
  defender.velocityX = 0;

  // ── Ultimate sound + voice line ───────────────────────────────────────────
  initAudioContext();
  const _rs = attacker.renderStyle;
  if (_rs === "hero")    { playSound("ultimate-hero", attacker);    playVoiceLine("hero",    "ultimate"); }
  if (_rs === "knight")  { playSound("ultimate-knight", attacker);  playVoiceLine("knight",  "ultimate"); }
  if (_rs === "shadow")  { playSound("ultimate-shadow", attacker);  playVoiceLine("shadow",  "ultimate"); }
  if (_rs === "redhoot") { playSound("ultimate-redhoot", attacker); playVoiceLine("redhoot", "ultimate"); }

  if (attacker.renderStyle === "hero") {
    attacker.ultimateName = "HYPER VELOCITY BLITZ";
    attacker.hvbHits = 0;
    attacker.hvbNextHit = 30;
    attacker.hvbFinalHit = false;
    defender.specialFrozen = true;
    statusText.textContent = `${attacker.name} — HYPER VELOCITY BLITZ!`;
  } else if (attacker.renderStyle === "shadow") {
    attacker.ultimateName = "VOID COLLAPSE";
    attacker.vcHits = 0;
    attacker.vcNextHit = 90;
    attacker.vcFinalHit = false;
    defender.specialFrozen = true;
    statusText.textContent = `${attacker.name} — VOID COLLAPSE!`;
  } else if (attacker.renderStyle === "knight") {
    attacker.ultimateName = "BLOODMOON CLEAVE";
    attacker.bmcSlashes = 0;
    attacker.bmcNextSlash = 90;
    attacker.bmcFinalHit = false;
    attacker.bmcVanished = false;
    // Pre-generate lightning offsets for red lightning storms
    attacker.lightningOffsets = [];
    for (let i = 0; i < 8; i++) {
      const bolt = [];
      for (let s = 1; s <= 6; s++) bolt.push((Math.random() - 0.5) * 60);
      attacker.lightningOffsets.push(bolt);
    }
    defender.specialFrozen = true;
    statusText.textContent = `${attacker.name} — BLOODMOON CLEAVE!`;
  } else if (attacker.renderStyle === "redhoot") {
    attacker.ultimateName = "VOLCANIC JUDGMENT";
    attacker.vjHit = false;
    attacker.vjFinalHit = false;
    attacker.vjLavaSpawned = false;
    attacker.vjComboHits = 0;
    attacker.vjNextCombo = 150;
    attacker.vjSlamHit = false;
    attacker.vjLaunchHit = false;
    defender.specialFrozen = true;
    statusText.textContent = `${attacker.name} — VOLCANIC JUDGMENT!`;
  }
}

function endUltimate(attacker, defender) {
  attacker.ultimateCutscene = false;
  attacker.ultimateCutsceneTimer = 0;
  attacker.specialFrozen = false;
  attacker.specialActive = false;
  attacker.knightSpecialActive = false;
  defender.specialFrozen = false;
  defender.specialActive = false;
  defender.knightSpecialActive = false;
  defender.ultimateCutscene = false;
  // Clear new ultimate state
  attacker.hvbHits = 0; attacker.hvbFinalHit = false; attacker.hvbNextHit = 0;
  attacker.bmcSlashes = 0; attacker.bmcFinalHit = false; attacker.bmcNextSlash = 0; attacker.bmcVanished = false;
  attacker.vcHits = 0; attacker.vcFinalHit = false; attacker.vcNextHit = 0;
  attacker.vjHit = false; attacker.vjFinalHit = false; attacker.vjSlamHit = false;
  attacker.vjLaunchHit = false; attacker.vjComboHits = 0;
  // Clear legacy state
  attacker.laserFired = false; attacker.laserHit = false; attacker.blastStarted = false;
  attacker.blackHole = null; attacker.fallingSwords = []; attacker.swordsFired = false;
  attacker.blitzStrikes = []; attacker.blitzStrikeIndex = 0; attacker.blitzNextStrike = 0;
  ultimateActive = false;
  bgDirty = true;

  if (defender.health <= 0) {
    endRound(attacker, defender);
    ultimateQueue = [];
    return;
  }

  if (ultimateQueue.length > 0) {
    const next = ultimateQueue.shift();
    if (gameStarted && !roundLocked && next?.attacker?.health > 0 && next?.defender?.health > 0) {
      ultimateQueueDelay = 18;
      ultimateQueueNext = next;
    } else {
      ultimateQueue = [];
    }
  }
}

function triggerUltimate(attacker, defender) {
  if (attacker.renderStyle === "knight") {
    tryKnightSpecial(attacker, defender);
  } else {
    trySpecial(attacker, defender);
  }
}

function trySpecial(attacker, defender) {
  if (roundLocked || !gameStarted || attacker.specialMeter < 100 || attacker.ultimateCutscene) return;
  if (attacker.renderStyle !== "hero" && attacker.renderStyle !== "shadow" && attacker.renderStyle !== "redhoot") return;
  attacker.specialMeter = 0;
  queueUltimate(attacker, defender);
}

function tryKnightSpecial(attacker, defender) {
  if (roundLocked || !gameStarted || attacker.specialMeter < 100 || attacker.ultimateCutscene) return;
  if (attacker.renderStyle !== "knight") return;
  attacker.specialMeter = 0;
  queueUltimate(attacker, defender);
}

function updateSpecial(attacker, defender, dt) {
  if (attacker.renderStyle !== "hero" && attacker.renderStyle !== "shadow" && attacker.renderStyle !== "redhoot") return;
  if (!attacker.ultimateCutscene) return;

  attacker.ultimateCutsceneTimer += dt;
  attacker.velocityX = 0;
  defender.velocityX = 0;
  const t = attacker.ultimateCutsceneTimer;

  // ═══════════════════════════════════════════════════════════════════════
  // HERO — HYPER VELOCITY BLITZ
  // 0-30: Limiter-off charge  30-240: 14 rapid hits  240-300: rise
  // 300-360: rocket drill finisher  360-420: aftermath
  // ═══════════════════════════════════════════════════════════════════════
  if (attacker.renderStyle === "hero") {
    if (!attacker.hvbHits) attacker.hvbHits = 0;
    if (attacker.hvbNextHit === undefined) attacker.hvbNextHit = 180;

    // Blitz hits: t=180-390 (matches draw phase 3)
    if (t >= 180 && t < 390) {
      attacker.hvbNextHit -= dt;
      if (attacker.hvbNextHit <= 0 && attacker.hvbHits < 14) {
        attacker.hvbHits++;
        attacker.hvbNextHit = 15;
        defender.health = Math.max(0, defender.health - 10); // 14 × 10 = 140
        defender.hitFlash = 5;
        defender.pushX = attacker.facing * 1.2;
        updateHud();
        screenShakeX = (Math.random() - 0.5) * 10;
        screenShakeY = (Math.random() - 0.5) * 6;
        for (let i = 0; i < 14; i++) {
          const angle = Math.random() * Math.PI * 2;
          hitParticles.push({
            x: defender.x + (Math.random() - 0.5) * 30,
            y: defender.y - 40 - Math.random() * 80,
            velocityX: Math.cos(angle) * (3 + Math.random() * 8),
            velocityY: Math.sin(angle) * (3 + Math.random() * 8) - 2,
            life: 10 + Math.random() * 15, maxLife: 25,
            size: 2 + Math.random() * 6,
            color: Math.random() > 0.5 ? "#00ddff" : "#ffffff", shape: "spark"
          });
        }
        if (defender.health === 0) {
          endUltimate(attacker, defender); return;
        }
      }
    }

    // Railgun finisher: t=450-455 (matches draw phase 5 impact)
    if (t >= 450 && t < 455 && !attacker.hvbFinalHit) {
      attacker.hvbFinalHit = true;
      defender.health = Math.max(0, defender.health - 160); // 140 + 160 = 300 total
      defender.hitFlash = 35;
      defender.velocityY = -20;
      defender.pushX = attacker.facing * 10;
      updateHud();
      impactFreezeFrames = 5;
      screenShakeX = (Math.random() - 0.5) * 32;
      screenShakeY = -16;
      for (let i = 0; i < 70; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 6 + Math.random() * 16;
        hitParticles.push({
          x: defender.x, y: defender.y - 60,
          velocityX: Math.cos(angle) * speed,
          velocityY: Math.sin(angle) * speed - 5,
          life: 25 + Math.random() * 35, maxLife: 60,
          size: 4 + Math.random() * 10,
          color: i % 3 === 0 ? "#ffffff" : i % 3 === 1 ? "#00ddff" : "#42aaff",
          shape: i % 2 === 0 ? "spark" : "ember"
        });
      }
      if (defender.health === 0) {
        endUltimate(attacker, defender); return;
      }
    }

    if (t >= 540) {
      defender.specialFrozen = false;
      endUltimate(attacker, defender);
    }
  }

  // ═══════════════════════════════════════════════════════════════════════
  // SHADOW — VOID COLLAPSE
  // 0-60: lights flicker, black hole forms  60-90: sphere grows
  // 90-270: 12 rapid shadow strikes  270-330: tendrils wrap
  // 330-360: void implodes  360-420: reality repairs
  // ═══════════════════════════════════════════════════════════════════════
  else if (attacker.renderStyle === "shadow") {
    if (!attacker.vcHits) attacker.vcHits = 0;
    if (attacker.vcNextHit === undefined) attacker.vcNextHit = 90;

    if (t >= 90 && t < 270) {
      attacker.vcNextHit -= dt;
      if (attacker.vcNextHit <= 0 && attacker.vcHits < 12) {
        attacker.vcHits++;
        attacker.vcNextHit = 15;
        defender.health = Math.max(0, defender.health - 20);
        defender.hitFlash = 5;
        updateHud();
        screenShakeX = (Math.random() - 0.5) * 8;
        screenShakeY = (Math.random() - 0.5) * 5;
        for (let i = 0; i < 12; i++) {
          const angle = Math.random() * Math.PI * 2;
          hitParticles.push({
            x: defender.x + (Math.random() - 0.5) * 40,
            y: defender.y - 30 - Math.random() * 90,
            velocityX: Math.cos(angle) * (2 + Math.random() * 7),
            velocityY: Math.sin(angle) * (2 + Math.random() * 7) - 2,
            life: 10 + Math.random() * 14, maxLife: 24,
            size: 2 + Math.random() * 7,
            color: Math.random() > 0.5 ? "#b366ff" : "#6622aa", shape: "spark"
          });
        }
        if (defender.health === 0) {
          endUltimate(attacker, defender); return;
        }
      }
    }

    if (t >= 330 && t < 335 && !attacker.vcFinalHit) {
      attacker.vcFinalHit = true;
      defender.health = Math.max(0, defender.health - 160);
      defender.hitFlash = 45;
      defender.velocityY = -22;
      defender.pushX = 0;
      updateHud();
      impactFreezeFrames = 6;
      screenShakeX = (Math.random() - 0.5) * 40;
      screenShakeY = (Math.random() - 0.5) * 24;
      for (let i = 0; i < 90; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 4 + Math.random() * 18;
        hitParticles.push({
          x: defender.x, y: defender.y - 60,
          velocityX: Math.cos(angle) * speed,
          velocityY: Math.sin(angle) * speed - 6,
          life: 35 + Math.random() * 45, maxLife: 80,
          size: 4 + Math.random() * 12,
          color: i % 4 === 0 ? "#ffffff" : i % 4 === 1 ? "#b366ff" : i % 4 === 2 ? "#6622aa" : "#330066",
          shape: i % 2 === 0 ? "spark" : "ember"
        });
      }
      if (defender.health === 0) {
        endUltimate(attacker, defender); return;
      }
    }

    if (t >= 420) {
      defender.specialFrozen = false;
      endUltimate(attacker, defender);
    }
  }

  // ═══════════════════════════════════════════════════════════════════════
  // RED HOT — VOLCANIC JUDGMENT
  // 0-30: spear slams ground  30-90: lava cracks + volcano erupts
  // 90-150: coat spear in magma + dash  150-210: spear thrust + 3-hit combo
  // 210-270: sky-launch + appear above + molten spear forms
  // 270-300: hurl spear down — GIGANTIC volcanic explosion
  // 300-360: lava pools cover arena, aftermath
  // ═══════════════════════════════════════════════════════════════════════
  else if (attacker.renderStyle === "redhoot") {
    attacker.velocityX = 0;
    attacker.velocityY = 0;

    if (t < 1) {
      attacker.x = defender.x - attacker.facing * 100;
      attacker.facing = attacker.x < defender.x ? 1 : -1;
      attacker.vjHit = false; attacker.vjFinalHit = false;
      attacker.vjLavaSpawned = false; attacker.vjComboHits = 0;
      attacker.vjNextCombo = 150; attacker.vjSlamHit = false;
      attacker.vjLaunchHit = false;
    }

    if (t >= 28 && t < 32 && !attacker.vjSlamHit) {
      attacker.vjSlamHit = true;
      impactFreezeFrames = 2;
      screenShakeX = (Math.random() - 0.5) * 16; screenShakeY = 10;
      for (let i = 0; i < 20; i++) {
        const angle = Math.PI + (Math.random() - 0.5) * 1.4;
        hitParticles.push({
          x: attacker.x, y: attacker.y,
          velocityX: Math.cos(angle) * (3 + Math.random() * 6),
          velocityY: Math.sin(angle) * (2 + Math.random() * 4) - 1,
          life: 18 + Math.random() * 14, maxLife: 32,
          size: 3 + Math.random() * 6,
          color: Math.random() > 0.5 ? "#ff5500" : "#ff8800", shape: "spark"
        });
      }
    }

    if (t >= 30 && t < 90 && hitParticles.length < 200) {
      for (let i = 0; i < 2; i++) {
        hitParticles.push({
          x: attacker.x + (Math.random() - 0.5) * 200,
          y: floorY - Math.random() * 4,
          velocityX: (Math.random() - 0.5) * 1.5,
          velocityY: -Math.random() * 1.5,
          life: 20 + Math.random() * 20, maxLife: 40,
          size: 3 + Math.random() * 5,
          color: Math.random() > 0.5 ? "#ff4400" : "#ff8800", shape: "ember"
        });
      }
    }

    if (t >= 150 && t < 210) {
      attacker.vjNextCombo -= dt;
      if (attacker.vjNextCombo <= 0 && attacker.vjComboHits < 3) {
        attacker.vjComboHits++;
        attacker.vjNextCombo = 20;
        defender.health = Math.max(0, defender.health - 50);
        defender.hitFlash = 12;
        defender.pushX = attacker.facing * 2;
        updateHud();
        screenShakeX = (Math.random() - 0.5) * 16; screenShakeY = (Math.random() - 0.5) * 10;
        for (let i = 0; i < 22; i++) {
          const angle = Math.random() * Math.PI * 2;
          hitParticles.push({
            x: defender.x, y: defender.y - 50,
            velocityX: Math.cos(angle) * (5 + Math.random() * 9),
            velocityY: Math.sin(angle) * (5 + Math.random() * 9) - 4,
            life: 18 + Math.random() * 22, maxLife: 40,
            size: 5 + Math.random() * 8,
            color: i % 3 === 0 ? "#ff2200" : i % 3 === 1 ? "#ff6600" : "#ffaa00",
            shape: i % 2 === 0 ? "ember" : "spark"
          });
        }
        if (defender.health === 0) {
          endUltimate(attacker, defender); return;
        }
      }
    }

    if (t >= 210 && t < 215 && !attacker.vjLaunchHit) {
      attacker.vjLaunchHit = true;
      defender.health = Math.max(0, defender.health - 60);
      defender.hitFlash = 22;
      defender.velocityY = -22;
      defender.pushX = 0;
      updateHud();
      impactFreezeFrames = 3;
      screenShakeX = (Math.random() - 0.5) * 22; screenShakeY = -14;
      if (defender.health === 0) {
        endUltimate(attacker, defender); return;
      }
    }

    if (t >= 270 && t < 275 && !attacker.vjFinalHit) {
      attacker.vjFinalHit = true;
      defender.health = Math.max(0, defender.health - 220);
      defender.hitFlash = 55;
      defender.velocityY = 10;
      defender.pushX = 0;
      updateHud();
      impactFreezeFrames = 7;
      screenShakeX = (Math.random() - 0.5) * 45; screenShakeY = 24;
      for (let i = 0; i < 120; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 5 + Math.random() * 20;
        hitParticles.push({
          x: defender.x, y: defender.y - 40,
          velocityX: Math.cos(angle) * speed,
          velocityY: Math.sin(angle) * speed - 7,
          life: 40 + Math.random() * 50, maxLife: 90,
          size: 6 + Math.random() * 14,
          color: i % 4 === 0 ? "#ffffff" : i % 4 === 1 ? "#ff6600" : i % 4 === 2 ? "#ff2200" : "#ffaa00",
          shape: i % 2 === 0 ? "ember" : "spark"
        });
      }
      if (defender.health === 0) {
        endUltimate(attacker, defender); return;
      }
    }

    if (t >= 275 && !attacker.vjLavaSpawned) {
      attacker.vjLavaSpawned = true;
      if (!attacker.lavaPools) attacker.lavaPools = [];
      const poolOffsets = [-320, -190, -70, 70, 190, 320];
      for (const offset of poolOffsets) {
        attacker.lavaPools.push({
          x: attacker.x + offset, y: floorY,
          radius: 50 + Math.random() * 30,
          life: 420, maxLife: 420, damage: 0.5
        });
      }
    }

    if (t >= 360) {
      defender.specialFrozen = false;
      endUltimate(attacker, defender);
    }
  }
}

function updateKnightSpecial(attacker, defender, dt) {
  if (attacker.renderStyle !== "knight") return;
  if (!attacker.ultimateCutscene) return;

  attacker.ultimateCutsceneTimer += dt;
  attacker.velocityX = 0;
  defender.velocityX = 0;
  const t = attacker.ultimateCutsceneTimer;

  // ═══════════════════════════════════════════════════════════════════════
  // KNIGHT — BLOODMOON CLEAVE
  // 0-60: moon rises  60-90: vanish  90-270: 6 slashes
  // 270-300: time-freeze  300-360: all slashes explode  360-420: aftermath
  // ═══════════════════════════════════════════════════════════════════════
  if (!attacker.bmcSlashes) attacker.bmcSlashes = 0;
  if (attacker.bmcNextSlash === undefined) attacker.bmcNextSlash = 90;

  if (t >= 90 && t < 270) {
    attacker.bmcNextSlash -= dt;
    if (attacker.bmcNextSlash <= 0 && attacker.bmcSlashes < 6) {
      attacker.bmcSlashes++;
      attacker.bmcNextSlash = 30;
      defender.health = Math.max(0, defender.health - 40);
      defender.hitFlash = 8;
      updateHud();
      screenShakeX = (Math.random() - 0.5) * 14;
      screenShakeY = (Math.random() - 0.5) * 10;
      for (let i = 0; i < 14; i++) {
        hitParticles.push({
          x: defender.x + (Math.random() - 0.5) * 60,
          y: defender.y - 30 - Math.random() * 120,
          velocityX: attacker.facing * (3 + Math.random() * 7),
          velocityY: -Math.random() * 5,
          life: 14 + Math.random() * 14, maxLife: 28,
          size: 3 + Math.random() * 7,
          color: Math.random() > 0.5 ? "#ff0022" : "#ff6688", shape: "spark"
        });
      }
      if (defender.health === 0) { endUltimate(attacker, defender); return; }
    }
  }

  if (t >= 300 && t < 305 && !attacker.bmcFinalHit) {
    attacker.bmcFinalHit = true;
    defender.health = Math.max(0, defender.health - 160);
    defender.hitFlash = 50;
    defender.velocityY = -18;
    defender.pushX = attacker.facing * 8;
    updateHud();
    impactFreezeFrames = 6;
    screenShakeX = (Math.random() - 0.5) * 36;
    screenShakeY = -20;
    for (let i = 0; i < 90; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 5 + Math.random() * 16;
      hitParticles.push({
        x: defender.x, y: defender.y - 60,
        velocityX: Math.cos(angle) * speed,
        velocityY: Math.sin(angle) * speed - 4,
        life: 30 + Math.random() * 40, maxLife: 70,
        size: 4 + Math.random() * 11,
        color: i % 3 === 0 ? "#ff0022" : i % 3 === 1 ? "#ff4466" : "#ffffff",
        shape: i % 2 === 0 ? "spark" : "ember"
      });
    }
    if (defender.health === 0) { endUltimate(attacker, defender); return; }
  }

  if (t >= 420) {
    attacker.bmcSlashes = 0; attacker.bmcFinalHit = false;
    attacker.bmcNextSlash = 0; attacker.bmcVanished = false;
    endUltimate(attacker, defender);
  }
}

// -- SPECIAL MOVE 2 (Q / backslash) — character-specific quick specials ------

function trySpecialMove2(attacker, defender) {
  if (roundLocked || !gameStarted || attacker.specialMeter2 < 100 || attacker.specialMove2Active) return;
  attacker.specialMeter2 = 0;
  attacker.specialMove2Active = true;
  attacker.specialMove2Timer = 0;
  attacker.specialMove2Phase = 0;
  initAudioContext();

  if (attacker.renderStyle === "hero") {
    attacker.specialMove2Name = "PHOTON BLAST";
    defender.specialFrozen = true;
    attacker.photonBlastDashHit = false;
    attacker.photonBlastFired = false;
    attacker.photonBlastTurned = false;
    attacker.kneeling = false;
    statusText.textContent = `${attacker.name} — Photon Blast!`;
  } else if (attacker.renderStyle === "knight") {
    attacker.specialMove2Name = "RED MOON";
    attacker.redMoonSlashes = 0;
    attacker.redMoonNextSlash = 0;
    statusText.textContent = `${attacker.name} — Red Moon!`;
  } else if (attacker.renderStyle === "shadow") {
    attacker.specialMove2Name = "ABYSSAL CLAW";
    defender.specialFrozen = true;
    attacker.clawGrabbing = true;
    statusText.textContent = `${attacker.name} — Abyssal Claw!`;
  } else if (attacker.renderStyle === "redhoot") {
    attacker.specialMove2Name = "INCINERATE";
    attacker.incinerateHit = false;
    attacker.incinerateGeyserX = defender.x;
    statusText.textContent = `${attacker.name} — Incinerate!`;
  }
}

function updateSpecialMove2(attacker, defender, dt) {
  if (!attacker.specialMove2Active) return;
  attacker.specialMove2Timer += dt;
  const t = attacker.specialMove2Timer;

  // -- HERO: PHOTON BLAST --------------------------------------------------
  if (attacker.renderStyle === "hero") {
    attacker.photonBlastDashHit = attacker.photonBlastDashHit || false;
    attacker.photonBlastFired = attacker.photonBlastFired || false;

    if (t < 25) {
      // Charge phase - no movement
    } else if (t < 55) {
      // Dash through opponent phase - move fast through them
      const dashSpeed = 36 * dt;
      attacker.x += attacker.facing * dashSpeed;
      
      // Check if passed through opponent (at least 120 pixels beyond)
      const distanceBeyond = attacker.facing * (attacker.x - defender.x);
      if (!attacker.photonBlastDashHit && distanceBeyond > 0 && distanceBeyond < 130) {
        attacker.photonBlastDashHit = true;
        defender.health = Math.max(0, defender.health - 60);
        defender.hitFlash = 12;
        defender.pushX = attacker.facing * 6;
        updateHud();
        impactFreezeFrames = 1.2;
        screenShakeX = (Math.random() - 0.5) * 10;
        screenShakeY = (Math.random() - 0.5) * 6;
        spawnHitParticles(attacker, defender, { pose: "hero-kick", knockback: 5, lift: 1.5 });
        if (defender.health === 0) {
          attacker.specialMove2Active = false;
          defender.specialFrozen = false;
          endRound(attacker, defender);
          return;
        }
      }
    }

    if (t >= 55 && !attacker.photonBlastFired) {
      attacker.photonBlastFired = true;
      const blastDir = -attacker.facing;
      defender.health = Math.max(0, defender.health - 160);
      defender.hitFlash = 24;
      defender.pushX = blastDir * 10;
      defender.velocityY = -7;
      updateHud();
      impactFreezeFrames = 2.8;
      screenShakeX = (Math.random() - 0.5) * 20;
      screenShakeY = (Math.random() - 0.5) * 14;
      for (let i = 0; i < 50; i++) {
        const angle = (Math.random() * 0.5 - 0.25);
        const speed = 6 + Math.random() * 6;
        hitParticles.push({
          x: attacker.x - attacker.facing * 20,
          y: attacker.y - 56 + (Math.random() - 0.5) * 20,
          velocityX: blastDir * speed + (Math.random() - 0.5) * 2,
          velocityY: Math.sin(angle) * speed - 2.5,
          life: 20 + Math.random() * 20,
          maxLife: 40,
          size: 3.5 + Math.random() * 6,
          color: i % 2 === 0 ? "#00ddff" : "#88eeff",
          shape: "spark"
        });
      }
      if (defender.health === 0) {
        attacker.specialMove2Active = false;
        defender.specialFrozen = false;
        endRound(attacker, defender);
        return;
      }
    }

    if (t >= 120) {
      attacker.specialMove2Active = false;
      attacker.photonBlastDashHit = false;
      attacker.photonBlastFired = false;
      defender.specialFrozen = false;
      bgDirty = true;
    }
  }

  // -- KNIGHT: RED MOON ------------------------------------------------------
  else if (attacker.renderStyle === "knight") {
    if (!attacker.redMoonNextSlash) attacker.redMoonNextSlash = 0;
    if (t >= 60 && t < 300) {
      attacker.redMoonNextSlash -= dt;
      if (attacker.redMoonNextSlash <= 0 && attacker.redMoonSlashes < 8) {
        attacker.redMoonSlashes++;
        attacker.redMoonNextSlash = 28;
        defender.health = Math.max(0, defender.health - 10);
        defender.hitFlash = 6;
        defender.pushX = attacker.facing * 1.5;
        updateHud();
        for (let i = 0; i < 8; i++) {
          hitParticles.push({
            x: defender.x + (Math.random() - 0.5) * 40,
            y: defender.y - 40 - Math.random() * 60,
            velocityX: attacker.facing * (2 + Math.random() * 4),
            velocityY: -Math.random() * 3,
            life: 10 + Math.random() * 10, maxLife: 20,
            size: 2 + Math.random() * 4,
            color: "#ff2244", shape: "spark"
          });
        }
        if (defender.health === 0) {
          attacker.specialMove2Active = false;
          endRound(attacker, defender); return;
        }
      }
    }
    if (t >= 360) {
      attacker.specialMove2Active = false;
      attacker.redMoonSlashes = 0;
    }
  }

  // -- SHADOW: ABYSSAL CLAW --------------------------------------------------
  else if (attacker.renderStyle === "shadow") {
    if (t >= 30 && t < 300) {
      const dmgPerFrame = (20 / 270) * dt;
      defender.health = Math.max(0, defender.health - dmgPerFrame);
      defender.hitFlash = 3;
      defender.velocityX = 0; defender.velocityY = 0; defender.pushX = 0;
      if (Math.random() < 0.25 && hitParticles.length < 200) {
        hitParticles.push({
          x: defender.x + (Math.random() - 0.5) * 30,
          y: defender.y + Math.random() * 20,
          velocityX: (Math.random() - 0.5) * 2,
          velocityY: -Math.random() * 2,
          life: 12 + Math.random() * 10, maxLife: 22,
          size: 3 + Math.random() * 4,
          color: Math.random() > 0.5 ? "#b366ff" : "#6622aa", shape: "ember"
        });
      }
      updateHud();
      if (defender.health === 0) {
        attacker.specialMove2Active = false;
        attacker.clawGrabbing = false;
        defender.specialFrozen = false;
        endRound(attacker, defender); return;
      }
    }
    if (t >= 360) {
      attacker.specialMove2Active = false;
      attacker.clawGrabbing = false;
      defender.specialFrozen = false;
    }
  }

  // -- RED HOT: INCINERATE ---------------------------------------------------
  else if (attacker.renderStyle === "redhoot") {
    attacker.velocityX = 0; attacker.velocityY = 0;
    defender.velocityX = 0; defender.velocityY = 0;
    if (t < 1) {
      attacker.x = defender.x - attacker.facing * 90;
      attacker.facing = attacker.x < defender.x ? 1 : -1;
      attacker.incinerateHit = false;
      attacker.incinerateGeyserX = defender.x;
    }
    if (t >= 40 && t < 42 && !attacker.incinerateHit) {
      impactFreezeFrames = 2;
      screenShakeX = (Math.random() - 0.5) * 18; screenShakeY = 8;
      for (let i = 0; i < 20; i++) {
        const angle = Math.PI + (Math.random() - 0.5) * 1.2;
        hitParticles.push({
          x: attacker.x + attacker.facing * 20, y: attacker.y,
          velocityX: Math.cos(angle) * (3 + Math.random() * 5),
          velocityY: Math.sin(angle) * (2 + Math.random() * 4) - 2,
          life: 18 + Math.random() * 12, maxLife: 30,
          size: 3 + Math.random() * 5,
          color: Math.random() > 0.5 ? "#ff5500" : "#ff8800", shape: "spark"
        });
      }
    }
    if (t >= 60 && t < 62 && !attacker.incinerateHit) {
      attacker.incinerateHit = true;
      playSound("geyser", attacker);
      defender.health = Math.max(0, defender.health - 160);
      defender.hitFlash = 30; defender.velocityY = -14; defender.pushX = 0;
      updateHud();
      impactFreezeFrames = 3;
      screenShakeX = (Math.random() - 0.5) * 22; screenShakeY = -10;
      for (let i = 0; i < 50; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.0;
        const speed = 6 + Math.random() * 12;
        hitParticles.push({
          x: attacker.incinerateGeyserX, y: floorY,
          velocityX: Math.cos(angle) * speed, velocityY: Math.sin(angle) * speed,
          life: 25 + Math.random() * 20, maxLife: 45,
          size: 5 + Math.random() * 8,
          color: i % 3 === 0 ? "#ff2200" : i % 3 === 1 ? "#ff6600" : "#ffaa00",
          shape: i % 2 === 0 ? "ember" : "spark"
        });
      }
      if (defender.health === 0) {
        attacker.specialMove2Active = false;
        attacker.incinerateHit = false;
        endRound(attacker, defender); return;
      }
    }
    if (t >= 55 && t < 110 && hitParticles.length < 250) {
      const gx = attacker.incinerateGeyserX || defender.x;
      for (let i = 0; i < 3; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.8;
        const speed = 4 + Math.random() * 8;
        hitParticles.push({
          x: gx + (Math.random() - 0.5) * 20, y: floorY - Math.random() * 20,
          velocityX: Math.cos(angle) * speed, velocityY: Math.sin(angle) * speed,
          life: 20 + Math.random() * 15, maxLife: 35,
          size: 4 + Math.random() * 6,
          color: Math.random() > 0.5 ? "#ff4400" : "#ff8800", shape: "ember"
        });
      }
    }
    if (t >= 150) {
      attacker.specialMove2Active = false;
      attacker.incinerateHit = false;
    }
  }
}

function drawSpecialMove2(attacker, defender) {
  if (!attacker.specialMove2Active) return;
  const t = attacker.specialMove2Timer;

  // Move name flash
  if (t < 35) {
    const a = t < 20 ? t / 20 : 1 - (t - 20) / 15;
    c.save();
    c.globalAlpha = a;
    c.textAlign = "center"; c.textBaseline = "middle";
    c.font = "bold 52px 'Press Start 2P'";
    c.shadowBlur = 40; c.shadowColor = attacker.color;
    c.fillStyle = attacker.color;
    c.fillText(attacker.specialMove2Name || "", canvas.width / 2, canvas.height / 2 - 60);
    c.shadowBlur = 20; c.shadowColor = "#ffffff";
    c.fillStyle = "#ffffff";
    c.font = "bold 48px 'Press Start 2P'";
    c.fillText(attacker.specialMove2Name || "", canvas.width / 2, canvas.height / 2 - 60);
    c.restore();
  }

  // -- HERO: PHOTON BLAST --------------------------------------------------
  if (attacker.renderStyle === "hero") {
    const atkSX = toScreenX(attacker.x);
    const atkY = attacker.y;
    const handX = attacker.x - attacker.facing * 24;
    const handSX = toScreenX(handX);
    bgDirty = true;

    c.save();
    
    // Charge phase (0-25ms) - build up energy in hand
    if (t < 25) {
      const chargeP = t / 25;
      c.globalAlpha = 0.8 + chargeP * 0.2;
      c.fillStyle = "#00ddff";
      c.shadowBlur = 20 + chargeP * 30; 
      c.shadowColor = "#00ddff";
      c.beginPath(); 
      c.arc(handSX, atkY - 52, 8 + chargeP * 16, 0, Math.PI * 2); 
      c.fill();
      
      // Energy rings pulsing
      for (let ring = 0; ring < 3; ring++) {
        const rSize = 12 + ring * 18 + chargeP * 12;
        const rAlpha = Math.max(0, 0.6 - ring * 0.2 - chargeP * 0.3);
        c.globalAlpha = rAlpha;
        c.strokeStyle = "#42ddff";
        c.lineWidth = 2;
        c.beginPath();
        c.arc(handSX, atkY - 52, rSize, 0, Math.PI * 2);
        c.stroke();
      }
      
      // Glow effect
      c.globalAlpha = 0.3 + chargeP * 0.3;
      c.fillStyle = "rgba(0,221,255,0.2)";
      c.beginPath();
      c.arc(handSX, atkY - 52, 24 + chargeP * 30, 0, Math.PI * 2);
      c.fill();
    }
    
    // Dash phase (25-55ms) - movement with trail effects
    if (t >= 25 && t < 55) {
      const dashP = (t - 25) / 30;
      c.globalAlpha = 0.6 * (1 - dashP * 0.4);
      
      // Dash trails
      for (let i = 0; i < 6; i++) {
        const trailOffset = i * 16;
        const trailX = atkSX - attacker.facing * trailOffset;
        c.fillStyle = i % 2 === 0 ? "rgba(0,221,255,0.3)" : "rgba(66,221,255,0.2)";
        c.beginPath(); 
        c.ellipse(trailX, atkY - 56, 14 - i * 1.2, 28 - i * 2.8, 0, 0, Math.PI * 2); 
        c.fill();
      }
      
      // Glowing body during dash
      c.globalAlpha = 0.85 + dashP * 0.15;
      c.fillStyle = "#00ddff";
      c.shadowBlur = 40; c.shadowColor = "#00ddff";
      c.beginPath(); c.arc(atkSX, atkY - 56, 20, 0, Math.PI * 2); c.fill();
    }
    
    // Fire phase (55ms+) - large beam from hand
    if (t >= 55) {
      const fireP = Math.min(1, (t - 55) / 12);
      
      // Main beam from hand backward
      const beamLength = 200 * fireP;
      const beamEndX = handSX - attacker.facing * beamLength;
      
      // Outer beam
      c.globalAlpha = 0.8 * (1 - fireP * 0.4);
      c.strokeStyle = "#00ddff";
      c.lineWidth = 32 * fireP;
      c.shadowBlur = 50; 
      c.shadowColor = "#00ddff";
      c.beginPath();
      c.moveTo(handSX, atkY - 52);
      c.lineTo(beamEndX, atkY - 52);
      c.stroke();
      
      // Inner bright beam
      c.globalAlpha = 0.95 * (1 - fireP * 0.5);
      c.strokeStyle = "#88eeff";
      c.lineWidth = 18 * fireP;
      c.beginPath();
      c.moveTo(handSX, atkY - 52);
      c.lineTo(beamEndX, atkY - 52);
      c.stroke();
      
      // Core white beam
      c.globalAlpha = 0.9 * (1 - fireP * 0.3);
      c.strokeStyle = "#ffffff";
      c.lineWidth = 8 * fireP;
      c.beginPath();
      c.moveTo(handSX, atkY - 52);
      c.lineTo(beamEndX, atkY - 52);
      c.stroke();
      
      // Expanding rings from hand
      for (let ring = 0; ring < 4; ring++) {
        const rSize = (30 + ring * 40) * fireP;
        c.globalAlpha = Math.max(0, 0.7 - ring * 0.2 - fireP * 0.5);
        c.strokeStyle = "#42ddff";
        c.lineWidth = 3;
        c.beginPath();
        c.arc(handSX, atkY - 52, rSize, 0, Math.PI * 2);
        c.stroke();
      }
      
      // Blast impact point glow
      c.globalAlpha = fireP * 0.6;
      c.fillStyle = "rgba(0,221,255,0.4)";
      c.beginPath();
      c.arc(beamEndX, atkY - 52, 60 * fireP, 0, Math.PI * 2);
      c.fill();
    }

    c.restore();
  }

  // -- KNIGHT: RED MOON -----------------------------------------------------
  else if (attacker.renderStyle === "knight") {
    const moonRise = Math.min(1, t / 60);
    const moonFade = t > 300 ? 1 - (t - 300) / 60 : 1;
    const moonX = canvas.width / 2 + 200;
    const moonY = 80 + (1 - moonRise) * 60;
    if (moonRise > 0 && moonFade > 0) {
      c.save();
      c.globalAlpha = moonRise * moonFade * 0.4;
      c.fillStyle = "#660000"; c.fillRect(0, 0, canvas.width, canvas.height);
      c.restore();
    }
    c.save();
    c.globalAlpha = moonRise * moonFade * 0.95;
    c.shadowBlur = 35; c.shadowColor = "#ff2244"; c.fillStyle = "#cc0022";
    c.beginPath(); c.arc(moonX, moonY, 35, 0, Math.PI * 2); c.fill();
    c.globalAlpha = moonRise * moonFade * 0.45; c.fillStyle = "#880011"; c.shadowBlur = 0;
    c.beginPath(); c.arc(moonX - 8, moonY - 7, 8, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(moonX + 12, moonY + 8, 6, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(moonX - 5, moonY + 10, 4, 0, Math.PI * 2); c.fill();
    c.globalAlpha = moonRise * moonFade * 0.25; c.fillStyle = "#ff0000";
    c.beginPath(); c.arc(moonX, moonY, 80, 0, Math.PI * 2); c.fill();
    c.globalAlpha = moonRise * moonFade * 0.15; c.fillStyle = "#ff4444";
    c.beginPath(); c.arc(moonX, moonY, 120, 0, Math.PI * 2); c.fill();
    c.restore();
    if (t >= 60 && attacker.redMoonSlashes > 0) {
      const slashAge = (t - 60) % 28;
      if (slashAge < 12) {
        const defSX = toScreenX(defender.x);
        const sf = 1 - slashAge / 12;
        const slashDir = attacker.redMoonSlashes % 2 === 0 ? 1 : -1;
        c.save(); c.globalAlpha = sf; c.lineCap = "round";
        c.shadowBlur = 25; c.shadowColor = "#ff2244";
        for (let s = 0; s < 3; s++) {
          const offset = (s - 1) * 18;
          const sweepX = slashDir * 85;
          c.strokeStyle = s === 1 ? "#ffffff" : "#ff2244";
          c.lineWidth = s === 1 ? 5 : 4;
          c.globalAlpha = sf * (s === 1 ? 0.95 : 0.7);
          c.beginPath();
          c.moveTo(defSX - sweepX, defender.y - 130 + offset);
          c.quadraticCurveTo(defSX, defender.y - 65 + offset, defSX + sweepX, defender.y);
          c.stroke();
        }
        c.globalAlpha = sf * 0.5; c.strokeStyle = "#ff4466"; c.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          const lx = defSX + slashDir * (20 + i * 12);
          c.beginPath(); c.moveTo(lx, defender.y - 130); c.lineTo(lx - slashDir * 10, defender.y); c.stroke();
        }
        c.restore();
      }
    }
  }

  // -- SHADOW: ABYSSAL CLAW -------------------------------------------------
  else if (attacker.renderStyle === "shadow") {
    const defSX = toScreenX(defender.x);
    const riseP = Math.min(1, t / 40);
    const fadeP = t > 300 ? 1 - (t - 300) / 60 : 1;
    const clawH = riseP * 90;
    c.save();
    c.globalAlpha = riseP * fadeP * 0.7;
    c.shadowBlur = 30; c.shadowColor = "#b366ff"; c.fillStyle = "#b366ff";
    c.beginPath(); c.ellipse(defSX, floorY + 8, 50 * riseP, 12 * riseP, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#0a0515";
    c.beginPath(); c.ellipse(defSX, floorY + 8, 34 * riseP, 8 * riseP, 0, 0, Math.PI * 2); c.fill();
    const fingers = [{ox:-24,lean:-0.25},{ox:-8,lean:-0.08},{ox:8,lean:0.08},{ox:24,lean:0.25}];
    c.globalAlpha = riseP * fadeP; c.shadowBlur = 18; c.shadowColor = "#b366ff";
    for (const f of fingers) {
      const baseX = defSX + f.ox;
      const tipX = baseX + f.lean * clawH;
      const tipY = floorY - clawH;
      const baseY = floorY + 6;
      c.fillStyle = "#1a0d28"; c.strokeStyle = "#b366ff"; c.lineWidth = 2;
      c.beginPath();
      c.moveTo(baseX - 6, baseY); c.lineTo(baseX + 6, baseY);
      c.lineTo(tipX + 5, tipY + 10); c.lineTo(tipX, tipY); c.lineTo(tipX - 5, tipY + 10);
      c.closePath(); c.fill(); c.stroke();
    }
    if (t >= 40 && t < 300) {
      const pulse = Math.sin(t * 0.15) * 0.15 + 0.85;
      c.globalAlpha = fadeP * 0.4 * pulse;
      c.strokeStyle = "#b366ff"; c.lineWidth = 3;
      c.shadowBlur = 20; c.shadowColor = "#b366ff";
      c.beginPath(); c.ellipse(defSX, defender.y - 50, 30, 58, 0, 0, Math.PI * 2); c.stroke();
    }
    c.restore();
  }

  // -- RED HOT: INCINERATE --------------------------------------------------
  else if (attacker.renderStyle === "redhoot") {
    const atkSX = toScreenX(attacker.x);
    const geyserSX = toScreenX(attacker.incinerateGeyserX || defender.x);
    const floorScreenY = floorY;
    if (t >= 25 && t < 55) {
      const slamP = Math.min(1, (t - 25) / 20);
      c.save();
      c.globalAlpha = (1 - slamP) * 0.8;
      c.strokeStyle = "#ff6600"; c.lineWidth = 8; c.lineCap = "round";
      c.shadowBlur = 30; c.shadowColor = "#ff4400";
      c.beginPath();
      c.moveTo(atkSX + attacker.facing * 20, attacker.y - 100);
      c.quadraticCurveTo(atkSX + attacker.facing * 60, attacker.y - 60, atkSX + attacker.facing * 20, floorScreenY);
      c.stroke();
      c.strokeStyle = "#ffaa00"; c.lineWidth = 3; c.shadowBlur = 15;
      c.beginPath();
      c.moveTo(atkSX + attacker.facing * 20, attacker.y - 100);
      c.quadraticCurveTo(atkSX + attacker.facing * 60, attacker.y - 60, atkSX + attacker.facing * 20, floorScreenY);
      c.stroke(); c.restore();
    }
    if (t >= 40 && t < 80) {
      const crackP = Math.min(1, (t - 40) / 20);
      const crackFade = t > 60 ? 1 - (t - 60) / 20 : 1;
      c.save(); c.globalAlpha = crackFade * 0.9;
      c.strokeStyle = "#ff4400"; c.lineWidth = 3; c.shadowBlur = 20; c.shadowColor = "#ff6600";
      for (let i = 0; i < 5; i++) {
        const crackAngle = Math.PI + (i - 2) * 0.35;
        const crackLen = (40 + i * 15) * crackP;
        c.beginPath();
        c.moveTo(atkSX + attacker.facing * 20, floorScreenY);
        c.lineTo(atkSX + attacker.facing * 20 + Math.cos(crackAngle) * crackLen, floorScreenY + Math.sin(crackAngle) * crackLen * 0.3);
        c.stroke();
      }
      c.globalAlpha = crackFade * 0.7; c.fillStyle = "#ff6600";
      c.shadowBlur = 40; c.shadowColor = "#ff4400";
      c.beginPath(); c.arc(atkSX + attacker.facing * 20, floorScreenY, 18 * crackP, 0, Math.PI * 2); c.fill();
      c.restore();
    }
    if (t >= 55 && t < 110) {
      const geyserP = Math.min(1, (t - 55) / 20);
      const geyserFade = t > 90 ? 1 - (t - 90) / 20 : 1;
      const geyserHeight = 280 * geyserP;
      c.save();
      const geyserGrad = c.createLinearGradient(geyserSX, floorScreenY, geyserSX, floorScreenY - geyserHeight);
      geyserGrad.addColorStop(0, "rgba(255,100,0,0.9)");
      geyserGrad.addColorStop(0.4, "rgba(255,60,0,0.7)");
      geyserGrad.addColorStop(0.8, "rgba(255,40,0,0.4)");
      geyserGrad.addColorStop(1, "rgba(255,20,0,0)");
      c.globalAlpha = geyserFade; c.fillStyle = geyserGrad;
      c.shadowBlur = 50; c.shadowColor = "#ff4400";
      c.beginPath();
      c.moveTo(geyserSX - 35, floorScreenY);
      c.quadraticCurveTo(geyserSX - 50, floorScreenY - geyserHeight * 0.5, geyserSX - 20, floorScreenY - geyserHeight);
      c.lineTo(geyserSX + 20, floorScreenY - geyserHeight);
      c.quadraticCurveTo(geyserSX + 50, floorScreenY - geyserHeight * 0.5, geyserSX + 35, floorScreenY);
      c.closePath(); c.fill();
      c.globalAlpha = geyserFade * 0.9; c.fillStyle = "#ffaa00";
      c.shadowBlur = 30; c.shadowColor = "#ffcc00";
      c.beginPath();
      c.moveTo(geyserSX - 14, floorScreenY);
      c.quadraticCurveTo(geyserSX - 18, floorScreenY - geyserHeight * 0.5, geyserSX - 8, floorScreenY - geyserHeight);
      c.lineTo(geyserSX + 8, floorScreenY - geyserHeight);
      c.quadraticCurveTo(geyserSX + 18, floorScreenY - geyserHeight * 0.5, geyserSX + 14, floorScreenY);
      c.closePath(); c.fill();
      c.globalAlpha = geyserFade * 0.8; c.fillStyle = "#ffffff";
      c.shadowBlur = 20; c.shadowColor = "#ffffff";
      c.beginPath();
      c.moveTo(geyserSX - 6, floorScreenY); c.lineTo(geyserSX - 4, floorScreenY - geyserHeight * 0.7);
      c.lineTo(geyserSX + 4, floorScreenY - geyserHeight * 0.7); c.lineTo(geyserSX + 6, floorScreenY);
      c.closePath(); c.fill();
      if (geyserP > 0.5) {
        const burstP = (geyserP - 0.5) / 0.5;
        c.globalAlpha = geyserFade * burstP * 0.8; c.fillStyle = "#ff6600";
        c.shadowBlur = 60; c.shadowColor = "#ff4400";
        c.beginPath(); c.arc(geyserSX, floorScreenY - geyserHeight, 40 * burstP, 0, Math.PI * 2); c.fill();
        c.globalAlpha = geyserFade * burstP * 0.6; c.fillStyle = "#ffaa00";
        c.beginPath(); c.arc(geyserSX, floorScreenY - geyserHeight, 22 * burstP, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    }
  }
}

function fireRangedAttack(attacker, defender) {
  if (roundLocked || !gameStarted || attacker.rangedCooldown > 0 || attacker.rangedMeter < 100) return;
  
  attacker.rangedCooldown = 300; // 5 seconds at 60 FPS baseline (300 frames worth)
  attacker.rangedMeter = 0;
  attacker.rangedAttackPose = true;
  attacker.rangedAttackTimer = 30; // Animation duration (0.5 seconds)
  
  // Hero Plasma Blast animation
  if (attacker.animationManager && attacker.renderStyle === "hero") {
    attacker.animationManager.play('plasmaBlast', true);
  }
  
  if (attacker.renderStyle === "hero") {
    // Hero: Arm stretches out, fires 10 plasma orbs from the extended gauntlet tip
    attacker.handExtended = true;
    attacker.handExtendTimer = 30;
    // The gauntlet tip in ranged pose is at facing * ~80px from body (arm fully extended + scale 1.1)
    const gauntletOffsetX = attacker.facing * 82;
    const gauntletOffsetY = -48; // matches frontHandY in ranged pose
    for (let i = 0; i < 10; i++) {
      projectiles.push({
        owner: attacker,
        type: "hero-plasma",
        x: attacker.x + gauntletOffsetX,
        y: attacker.y + gauntletOffsetY,
        velocityX: attacker.facing * (9 + Math.random() * 2),
        velocityY: (Math.random() - 0.5) * 1.8,
        damage: 5,
        size: 13,
        color: "#42ddff",
        glowColor: "#00ddff",
        life: 110,
        maxLife: 110,
        hit: false,
        delay: i * 3,
        spin: Math.random() * Math.PI * 2 // rotation offset for visual variety
      });
    }
    statusText.textContent = "Plasma Blasts!";
  } else if (attacker.renderStyle === "shadow") {
    // Shadow: Fire single shadow ball (30 damage)
    projectiles.push({
      owner: attacker,
      type: "shadowball",
      x: attacker.x + attacker.facing * 30,
      y: attacker.y - 60,
      velocityX: attacker.facing * 10,
      velocityY: 0,
      damage: 30,
      size: 40,
      color: "#b366ff",
      accentColor: "#d4b3ff",
      life: 180,
      maxLife: 180,
      hit: false,
      delay: 0
    });
    statusText.textContent = "Shadow Ball!";
  } else if (attacker.renderStyle === "knight") {
    // Knight: Throw 10 knives (3 damage each = 30 total)
    const startY = attacker.y - 60;
    for (let i = 0; i < 10; i++) {
      projectiles.push({
        owner: attacker,
        type: "knife",
        x: attacker.x + attacker.facing * 25,
        y: startY,
        velocityX: attacker.facing * 9,
        velocityY: (Math.random() - 0.5) * 3,
        damage: 3,
        size: 18,
        color: "#cc1133",
        bladeColor: "#8a0d1f",
        handleColor: "#3d0509",
        life: 120,
        maxLife: 120,
        hit: false,
        rotation: 0,
        rotationSpeed: attacker.facing * 0.3,
        delay: i * 3
      });
    }
    statusText.textContent = "Throwing Knives!";
  } else if (attacker.renderStyle === "redhoot") {
    // Red Hot: 3 fireballs in a spread, 10 damage each = 30 total
    const offsets = [-18, 0, 18];
    for (let i = 0; i < 3; i++) {
      projectiles.push({
        owner: attacker,
        type: "rh-fireball",
        x: attacker.x + attacker.facing * 35,
        y: attacker.y - 60 + offsets[i],
        velocityX: attacker.facing * 13,
        velocityY: offsets[i] * 0.04,
        damage: 10,
        radius: 14,
        color: "#ff6600",
        accentColor: "#ffaa00",
        life: 140,
        maxLife: 140,
        hit: false,
        delay: i * 6,
        spin: 0
      });
    }
    statusText.textContent = "Fire Rockets!";
  }
}

function updateProjectiles(dt) {
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const proj = projectiles[i];
    
    // Handle delay
    if (proj.delay > 0) {
      proj.delay -= dt;
      continue;
    }
    
    // Move projectile
    proj.x += proj.velocityX * dt;
    proj.y += proj.velocityY * dt;
    proj.life -= dt;
    
    if (proj.type === "knife") {
      proj.rotation += proj.rotationSpeed * dt;
    }
    
    // Heatwave (Incinerate) — area damage, doesn't need direct hit
    if (proj.type === "rh-heatwave" && !proj.hit) {
      const opponent = proj.owner === blue ? red : blue;
      if (!opponent.isDead) {
        const waveAge = 1 - proj.life / proj.maxLife;
        const waveW = 60 + waveAge * 260;
        const distX = Math.abs(proj.x - opponent.x);
        const distY = Math.abs(proj.y - (opponent.y - 50));
        if ((distX * distX) / (waveW * waveW) + (distY * distY) / ((28 + waveAge * 55) * (28 + waveAge * 55)) < 1) {
          proj.hit = true;
          opponent.health = Math.max(0, opponent.health - proj.damage);
          opponent.hitFlash = 12;
          opponent.pushX = proj.owner.facing * 12;
          opponent.velocityY = -4;
          impactFreezeFrames = 2;
          screenShakeX = (Math.random() - 0.5) * 20;
          screenShakeY = (Math.random() - 0.5) * 16;
          for (let p = 0; p < 60; p++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 3 + Math.random() * 9;
            hitParticles.push({
              x: opponent.x, y: opponent.y - 50,
              velocityX: Math.cos(angle) * speed,
              velocityY: Math.sin(angle) * speed - 2,
              life: 20 + Math.random() * 25, maxLife: 45,
              size: 4 + Math.random() * 7,
              color: p % 3 === 0 ? "#ffee00" : (p % 3 === 1 ? "#ff6600" : "#ff2200"),
              shape: "spark"
            });
          }
          updateHud();
          if (opponent.health === 0) {
            endRound(proj.owner, opponent);
          }
          projectiles.splice(i, 1);
          continue;
        }
      }
    }
    
    // Check collision with opponent
    const opponent = proj.owner === blue ? red : blue;
    if (!proj.hit && !opponent.isDead) {
      const dist = Math.sqrt(Math.pow(proj.x - opponent.x, 2) + Math.pow(proj.y - (opponent.y - 50), 2));
      if (dist < 40) {
        proj.hit = true;
        opponent.health = Math.max(0, opponent.health - proj.damage);
        opponent.hitFlash = 6;

        // Hero Plasma: Enable Neural Link Follow-Up window
        if (proj.type === "hero-plasma" && proj.owner.renderStyle === "hero") {
          proj.owner.neuralLinkReady = true;
          proj.owner.neuralLinkWindow = 15; // 15 frames to input follow-up
        }

        // Knockback per projectile type
        if (proj.type === "blast") {
          opponent.pushX += proj.owner.facing * 3;
        } else if (proj.type === "knife") {
          opponent.velocityX = 0;
          opponent.pushX = 0;
        } else if (proj.type === "shadowball") {
          opponent.pushX = proj.owner.facing * 20;
          opponent.velocityX = proj.owner.facing * 8;
          opponent.velocityY = -5;
        } else if (proj.type === "rh-fireball" || proj.type === "redhoot-combo-fireball") {
          opponent.pushX = proj.owner.facing * 7;
          opponent.velocityY = -3;
        } else if (proj.type === "rh-dash-burst") {
          opponent.pushX = proj.owner.facing * 5;
          opponent.velocityY = -2;
        } else if (proj.type === "hero-eye-laser") {
          opponent.pushX = proj.owner.facing * 9;
          opponent.velocityY = -4;
        } else if (proj.type === "shadow-scarf-whip" || proj.type === "shadow-tentacle") {
          opponent.pushX = proj.owner.facing * 11;
          opponent.velocityY = -3.5;
        } else if (proj.type === "redhoot-spear-slash") {
          opponent.pushX = proj.owner.facing * 10;
          opponent.velocityY = -4.5;
        } else {
          opponent.pushX = proj.owner.facing * 2;
        }
        
        // Shadow ball explosion
        if (proj.type === "shadowball") {
          impactFreezeFrames = 1.5;
          screenShakeX = (Math.random() - 0.5) * 14;
          screenShakeY = (Math.random() - 0.5) * 12;
          for (let p = 0; p < 40; p++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 2 + Math.random() * 8;
            hitParticles.push({
              x: proj.x, y: proj.y,
              velocityX: Math.cos(angle) * speed,
              velocityY: Math.sin(angle) * speed,
              life: 20 + Math.random() * 20, maxLife: 40,
              size: 4 + Math.random() * 6, color: proj.color, shape: "spark"
            });
          }
        } else if (proj.type === "rh-fireball" || proj.type === "redhoot-combo-fireball" || proj.type === "rh-dash-burst") {
          // Fireball explosion — orange burst
          impactFreezeFrames = 1;
          screenShakeX = (Math.random() - 0.5) * 8;
          screenShakeY = (Math.random() - 0.5) * 6;
          for (let p = 0; p < 22; p++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 2 + Math.random() * 6;
            hitParticles.push({
              x: proj.x, y: proj.y,
              velocityX: Math.cos(angle) * speed,
              velocityY: Math.sin(angle) * speed - 1,
              life: 14 + Math.random() * 14, maxLife: 28,
              size: 3 + Math.random() * 5,
              color: p % 2 === 0 ? "#ff6600" : "#ffaa00",
              shape: "spark"
            });
          }
        } else if (proj.type === "hero-eye-laser") {
          // Eye laser explosion — blue energy burst
          impactFreezeFrames = 1.2;
          screenShakeX = (Math.random() - 0.5) * 10;
          screenShakeY = (Math.random() - 0.5) * 8;
          for (let p = 0; p < 28; p++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 2 + Math.random() * 7;
            hitParticles.push({
              x: proj.x, y: proj.y,
              velocityX: Math.cos(angle) * speed,
              velocityY: Math.sin(angle) * speed - 1.5,
              life: 16 + Math.random() * 16, maxLife: 32,
              size: 3 + Math.random() * 6,
              color: p % 3 === 0 ? "#ffffff" : (p % 3 === 1 ? "#42ddff" : "#88eeff"),
              shape: "spark"
            });
          }
        } else if (proj.type === "shadow-scarf-whip" || proj.type === "shadow-tentacle") {
          // Tentacle/scarf impact — purple void burst
          impactFreezeFrames = 1.1;
          screenShakeX = (Math.random() - 0.5) * 9;
          screenShakeY = (Math.random() - 0.5) * 7;
          for (let p = 0; p < 25; p++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 2 + Math.random() * 6.5;
            hitParticles.push({
              x: proj.x, y: proj.y,
              velocityX: Math.cos(angle) * speed,
              velocityY: Math.sin(angle) * speed - 1,
              life: 15 + Math.random() * 15, maxLife: 30,
              size: 3 + Math.random() * 5,
              color: p % 2 === 0 ? "#b366ff" : "#8855bb",
              shape: "spark"
            });
          }
        } else if (proj.type === "redhoot-spear-slash") {
          // Spear slash explosion — massive fire burst
          impactFreezeFrames = 1.5;
          screenShakeX = (Math.random() - 0.5) * 12;
          screenShakeY = (Math.random() - 0.5) * 10;
          for (let p = 0; p < 35; p++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 2 + Math.random() * 8;
            hitParticles.push({
              x: proj.x, y: proj.y,
              velocityX: Math.cos(angle) * speed,
              velocityY: Math.sin(angle) * speed - 2,
              life: 18 + Math.random() * 18, maxLife: 36,
              size: 4 + Math.random() * 7,
              color: p % 3 === 0 ? "#ffff00" : (p % 3 === 1 ? "#ff8800" : "#ff5500"),
              shape: "spark"
            });
          }
        } else {
          impactFreezeFrames = 0.5;
          screenShakeX = (Math.random() - 0.5) * 3;
          screenShakeY = (Math.random() - 0.5) * 2;
          for (let p = 0; p < 5; p++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 1 + Math.random() * 2;
            hitParticles.push({
              x: proj.x, y: proj.y,
              velocityX: Math.cos(angle) * speed,
              velocityY: Math.sin(angle) * speed - 1,
              life: 10 + Math.random() * 10, maxLife: 20,
              size: 2 + Math.random() * 2, color: proj.color, shape: "spark"
            });
          }
        }
        
        updateHud();
        
        if (opponent.health === 0) {
          endRound(proj.owner, opponent);
        }
        
        projectiles.splice(i, 1);
        continue;
      }
    }
    
    // Remove if expired or off screen
    if (proj.life <= 0 || proj.x < -100 || proj.x > worldWidth + 100) {
      projectiles.splice(i, 1);
    }
  }
}

function updateFireTrails(attacker, defender, dt) {
  if (!attacker.fireTrails) return;
  
  for (let i = attacker.fireTrails.length - 1; i >= 0; i--) {
    const trail = attacker.fireTrails[i];
    trail.life -= dt;
    
    // Check collision with defender
    if (!trail.hit.includes(defender)) {
      const dx = defender.x - trail.x;
      const dy = (defender.y - 60) - trail.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < trail.radius + 30) {
        trail.hit.push(defender);
        defender.health = Math.max(0, defender.health - trail.damage);
        defender.hitFlash = 8;
        defender.pushX = (defender.x - trail.x) * 0.15;
        defender.velocityY = -3;
        updateHud();
        
        // Fire hit particles
        for (let p = 0; p < 12; p++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 2 + Math.random() * 4;
          hitParticles.push({
            x: defender.x, y: defender.y - 60,
            velocityX: Math.cos(angle) * speed,
            velocityY: Math.sin(angle) * speed - 2,
            life: 12 + Math.random() * 12, maxLife: 24,
            size: 3 + Math.random() * 4,
            color: p % 2 === 0 ? "#ff6600" : "#ffaa00",
            shape: "spark"
          });
        }
        
        if (defender.health === 0) {
          endRound(attacker, defender);
        }
      }
    }
    
    // Spawn flame particles from trail
    if (Math.random() < 0.4 && hitParticles.length < 300) {
      const angle = Math.random() * Math.PI * 2;
      const r = Math.random() * trail.radius;
      hitParticles.push({
        x: trail.x + Math.cos(angle) * r,
        y: trail.y + Math.sin(angle) * r * 0.5,
        velocityX: (Math.random() - 0.5) * 2,
        velocityY: -Math.random() * 3 - 1,
        life: 15 + Math.random() * 15, maxLife: 30,
        size: 3 + Math.random() * 5,
        color: Math.random() > 0.5 ? "#ff6600" : "#ffaa00",
        shape: Math.random() > 0.5 ? "spark" : "ember"
      });
    }
    
    // Remove expired trails
    if (trail.life <= 0) {
      attacker.fireTrails.splice(i, 1);
    }
  }
}

function updateLavaPools(attacker, defender, dt) {
  if (!attacker.lavaPools) return;
  
  for (let i = attacker.lavaPools.length - 1; i >= 0; i--) {
    const pool = attacker.lavaPools[i];
    pool.life -= dt;
    
    // Check collision with defender
    if (!pool.hit.includes(defender) && !defender.isDead) {
      const dx = defender.x - pool.x;
      const dy = (defender.y - 40) - pool.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < pool.radius + 25) {
        pool.hit.push(defender);
        defender.health = Math.max(0, defender.health - pool.damage);
        defender.hitFlash = 15;
        defender.velocityY = -4;
        updateHud();
        
        // Lava burn particles
        for (let p = 0; p < 20; p++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 2 + Math.random() * 5;
          hitParticles.push({
            x: defender.x, y: defender.y - 40,
            velocityX: Math.cos(angle) * speed,
            velocityY: Math.sin(angle) * speed - 3,
            life: 15 + Math.random() * 15, maxLife: 30,
            size: 3 + Math.random() * 5,
            color: p % 2 === 0 ? "#ff3300" : "#ff8800",
            shape: "ember"
          });
        }
        
        // Only call endRound once when health reaches 0
        if (defender.health === 0 && !defender.isDead) {
          endRound(attacker, defender);
        }
      }
    }
    
    // Spawn lava bubble particles
    if (Math.random() < 0.3 && hitParticles.length < 300) {
      const angle = Math.random() * Math.PI * 2;
      const r = Math.random() * pool.radius;
      hitParticles.push({
        x: pool.x + Math.cos(angle) * r,
        y: pool.y + Math.sin(angle) * r * 0.3,
        velocityX: (Math.random() - 0.5) * 1,
        velocityY: -Math.random() * 2 - 1,
        life: 20 + Math.random() * 20, maxLife: 40,
        size: 3 + Math.random() * 4,
        color: Math.random() > 0.5 ? "#ff3300" : "#ff6600",
        shape: "ember"
      });
    }
    
    // Remove expired pools
    if (pool.life <= 0) {
      attacker.lavaPools.splice(i, 1);
    }
  }
}

function updateCharging(fighter, dt) {
  if (!fighter.isCharging) return;
  
  fighter.chargingTimer += dt;
  
  // Fill ultimate meter while charging (fills in ~3 seconds)
  if (fighter.specialMeter < 100) {
    const prevMeter = fighter.specialMeter;
    fighter.specialMeter = Math.min(100, fighter.specialMeter + (100 / (3 * 60)) * dt);
    // Play ready sound exactly when it hits 100
    if (prevMeter < 100 && fighter.specialMeter >= 100) {
      initAudioContext();
      playSound("special-ready", fighter);
    }
  }
  
  // Spawn aura particles based on character
  if (Math.random() < 0.6 && hitParticles.length < 300) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 30 + Math.random() * 20;
    const spiralSpeed = 2 + Math.random() * 1.5;
    
    // Character-specific aura colors
    let colors = [];
    if (fighter.renderStyle === "hero") {
      colors = ["#42ddff", "#6ee7ff", "#a0f0ff"];
    } else if (fighter.renderStyle === "shadow") {
      colors = ["#9d4edd", "#c77dff", "#e0aaff"];
    } else if (fighter.renderStyle === "knight") {
      colors = ["#ff4d6d", "#ff758f", "#ffa0b4"];
    } else if (fighter.renderStyle === "redhoot") {
      colors = ["#ff5500", "#ff8800", "#ffaa00"];
    } else {
      colors = [fighter.color, fighter.accent, "#ffffff"];
    }
    
    hitParticles.push({
      x: fighter.x + Math.cos(angle) * radius,
      y: fighter.y - 60 + Math.sin(angle) * radius * 0.5,
      velocityX: -Math.cos(angle) * spiralSpeed,
      velocityY: -Math.sin(angle) * spiralSpeed * 0.5 - 1,
      life: 20 + Math.random() * 15, maxLife: 35,
      size: 3 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      shape: "spark"
    });
  }
}

function drawChargingAura(fighter) {
  if (!fighter.isCharging) return;
  
  const screenX = toScreenX(fighter.x);
  const time = performance.now() / 100;
  const pulse = Math.sin(time * 2) * 0.3 + 0.7;
  
  c.save();
  c.translate(screenX, fighter.y - 60);
  
  // Character-specific aura colors
  let primaryColor, secondaryColor, tertiaryColor;
  if (fighter.renderStyle === "hero") {
    primaryColor = "#42ddff";
    secondaryColor = "#6ee7ff";
    tertiaryColor = "#a0f0ff";
  } else if (fighter.renderStyle === "shadow") {
    primaryColor = "#9d4edd";
    secondaryColor = "#c77dff";
    tertiaryColor = "#e0aaff";
  } else if (fighter.renderStyle === "knight") {
    primaryColor = "#ff4d6d";
    secondaryColor = "#ff758f";
    tertiaryColor = "#ffa0b4";
  } else if (fighter.renderStyle === "redhoot") {
    primaryColor = "#ff5500";
    secondaryColor = "#ff8800";
    tertiaryColor = "#ffaa00";
  } else {
    primaryColor = fighter.color;
    secondaryColor = fighter.accent;
    tertiaryColor = "#ffffff";
  }
  
  // Outer glow ring
  c.globalAlpha = 0.3 * pulse;
  c.strokeStyle = tertiaryColor;
  c.lineWidth = 3;
  c.shadowBlur = 20;
  c.shadowColor = primaryColor;
  c.beginPath();
  c.arc(0, 0, 50 + Math.sin(time * 3) * 5, 0, Math.PI * 2);
  c.stroke();
  
  // Middle glow ring
  c.globalAlpha = 0.4 * pulse;
  c.strokeStyle = secondaryColor;
  c.lineWidth = 2;
  c.shadowBlur = 15;
  c.beginPath();
  c.arc(0, 0, 35 + Math.sin(time * 2.5) * 4, 0, Math.PI * 2);
  c.stroke();
  
  // Inner glow ring
  c.globalAlpha = 0.5 * pulse;
  c.strokeStyle = primaryColor;
  c.lineWidth = 2;
  c.shadowBlur = 10;
  c.beginPath();
  c.arc(0, 0, 20 + Math.sin(time * 2) * 3, 0, Math.PI * 2);
  c.stroke();
  
  c.restore();
}

function updateBackgroundAnimations(dt) {
  // Tumbleweed on arid stages (sunset rooftops + desert dunes)
  if (selectedMap === "sunset" || selectedMap === "desert") {
    tumbleweedTimer += dt;
    if (tumbleweedTimer >= 1200) { // Every 20 seconds (1200 frames at 60 FPS baseline)
      tumbleweedTimer = 0;
      tumbleweedX = -100;
    }
    if (tumbleweedX < worldWidth + 100) {
      tumbleweedX += 2 * dt; // Roll speed
    }
  }
  
  // Snowflakes in ice map
  if (selectedMap === "ice") {
    for (const flake of snowflakes) {
      flake.y += flake.speed * dt;
      flake.x += Math.sin(flake.y * 0.01) * 0.5 * dt;
      if (flake.y > canvas.height + 10) {
        flake.y = -10;
        flake.x = Math.random() * worldWidth;
      }
    }
  }
  
  // Lava drops on volcano (center vent) and inferno (wide chasm glow)
  if (selectedMap === "volcano" || selectedMap === "inferno") {
    for (const drop of lavaDrops) {
      drop.y += drop.speed * dt;
      drop.life -= dt;
      if (drop.y > floorY + 42 || drop.life <= 0) {
        drop.y = floorY - 258 - Math.random() * 50;
        drop.x = selectedMap === "inferno"
          ? cameraX + canvas.width * 0.35 + Math.random() * canvas.width * 0.3
          : 540 + (Math.random() - 0.5) * 80;
        drop.life = 100;
      }
    }
  }
  
  // Rain and lightning in thunder map
  if (selectedMap === "thunder") {
    // Move rain drops
    for (const drop of rainDrops) {
      drop.y += drop.speed * dt;
      drop.x -= drop.speed * 0.3 * dt; // slight diagonal
      if (drop.y > canvas.height + 20) {
        drop.y = -20;
        drop.x = Math.random() * worldWidth;
      }
      if (drop.x < -20) drop.x += worldWidth;
    }
    // Lightning timer
    lightningTimer -= dt;
    if (lightningTimer <= 0) {
      lightningActive = true;
      lightningX = 150 + Math.random() * 780;
      lightningTimer = 120 + Math.random() * 240; // every 2-6 seconds (120-360 frames at 60 FPS baseline)
    }
    if (lightningActive) {
      bgDirty = true; // force redraw while lightning is flashing
      lightningTimer -= dt * 0.5; // count down the flash duration separately
      if (lightningTimer < -8) {
        lightningActive = false;
      }
    }
  }
  if (selectedMap === "neon") {
    // Neon sparks floating upward
    if (Math.random() < 0.3 * dt) {
      pushAmbientParticle({
        x: Math.random() * worldWidth,
        y: floorY + 60,
        velocityX: (Math.random() - 0.5) * 0.5,
        velocityY: -1 - Math.random() * 0.5,
        life: 60 + Math.random() * 40,
        maxLife: 80,
        size: 2 + Math.random() * 2,
        color: Math.random() > 0.5 ? "#ff00ff" : "#00ffff",
        shape: "spark"
      });
    }
  }
  
  if (selectedMap === "forest") {
    // Fireflies
    if (Math.random() < 0.2 * dt) {
      pushAmbientParticle({
        x: Math.random() * worldWidth,
        y: floorY - 50 - Math.random() * 100,
        velocityX: (Math.random() - 0.5) * 0.3,
        velocityY: (Math.random() - 0.5) * 0.3,
        life: 120 + Math.random() * 60,
        maxLife: 150,
        size: 3,
        color: "#00ff44",
        shape: "ember"
      });
    }
  }
  
  if (selectedMap === "alien") {
    // Alien spores
    if (Math.random() < 0.25 * dt) {
      const colors = ["#00ff88", "#ff00aa", "#00aaff", "#ffaa00"];
      pushAmbientParticle({
        x: Math.random() * worldWidth,
        y: floorY + 50,
        velocityX: (Math.random() - 0.5) * 0.4,
        velocityY: -0.5 - Math.random() * 0.5,
        life: 80 + Math.random() * 40,
        maxLife: 100,
        size: 2 + Math.random() * 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: "ember"
      });
    }
  }
  
  if (selectedMap === "crystal") {
    // Crystal sparkles
    if (Math.random() < 0.4 * dt) {
      const crystalColors = ["#00aaff", "#aa00ff", "#00ffcc", "#ff00aa"];
      pushAmbientParticle({
        x: Math.random() * worldWidth,
        y: floorY - Math.random() * 200,
        velocityX: (Math.random() - 0.5) * 0.2,
        velocityY: (Math.random() - 0.5) * 0.2,
        life: 100 + Math.random() * 50,
        maxLife: 120,
        size: 1 + Math.random() * 2,
        color: crystalColors[Math.floor(Math.random() * crystalColors.length)],
        shape: "spark"
      });
    }
  }

  if (selectedMap === "inferno") {
    // Bridge-of-embers: hotter yellow sparks (distinct from volcano ash)
    if (Math.random() < 0.45 * dt) {
      pushAmbientParticle({
        x: Math.random() * worldWidth,
        y: floorY + 48,
        velocityX: (Math.random() - 0.5) * 1.2,
        velocityY: -2 - Math.random() * 2,
        life: 40 + Math.random() * 35,
        maxLife: 70,
        size: 2 + Math.random() * 4,
        color: Math.random() > 0.5 ? "#ffea00" : "#ff3d00",
        shape: "spark"
      });
    }
  }

  if (selectedMap === "ocean") {
    // Sea spray particles
    if (Math.random() < 0.3 * dt) {
      pushAmbientParticle({
        x: Math.random() * worldWidth,
        y: floorY + 42,
        velocityX: (Math.random() - 0.5) * 1.5,
        velocityY: -2 - Math.random() * 2,
        life: 30 + Math.random() * 20,
        maxLife: 50,
        size: 1.5 + Math.random() * 2,
        color: "#88bbff",
        shape: "ember"
      });
    }
  }

  if (selectedMap === "castle") {
    // Floating dust motes
    if (Math.random() < 0.2 * dt) {
      pushAmbientParticle({
        x: Math.random() * worldWidth,
        y: floorY - Math.random() * 300,
        velocityX: (Math.random() - 0.5) * 0.3,
        velocityY: -0.3 - Math.random() * 0.3,
        life: 150 + Math.random() * 80,
        maxLife: 200,
        size: 1 + Math.random() * 1.5,
        color: "#ccbbaa",
        shape: "ember"
      });
    }
  }

  if (selectedMap === "arena") {
    // Dust and smoke particles
    if (Math.random() < 0.15 * dt) {
      pushAmbientParticle({
        x: Math.random() * worldWidth,
        y: floorY + 30,
        velocityX: (Math.random() - 0.5) * 0.4,
        velocityY: -0.5 - Math.random() * 0.5,
        life: 100 + Math.random() * 60,
        maxLife: 140,
        size: 2 + Math.random() * 3,
        color: "#666677",
        shape: "ember"
      });
    }
  }

  if (selectedMap === "sunset") {
    // Sand particles blowing in wind
    if (Math.random() < 0.25 * dt) {
      pushAmbientParticle({
        x: -50 + Math.random() * 100,
        y: floorY - Math.random() * 150,
        velocityX: 1 + Math.random() * 1.5,
        velocityY: (Math.random() - 0.5) * 0.3,
        life: 120 + Math.random() * 80,
        maxLife: 160,
        size: 1 + Math.random() * 2,
        color: "#d4a574",
        shape: "ember"
      });
    }
  }

  if (selectedMap === "ice") {
    // Snow crystals (in addition to existing snowflakes)
    if (Math.random() < 0.3 * dt) {
      pushAmbientParticle({
        x: Math.random() * worldWidth,
        y: -20,
        velocityX: (Math.random() - 0.5) * 0.5,
        velocityY: 0.8 + Math.random() * 0.7,
        life: 200 + Math.random() * 100,
        maxLife: 250,
        size: 1.5 + Math.random() * 2,
        color: "#ffffff",
        shape: "spark"
      });
    }
  }

  if (selectedMap === "volcano") {
    // Ash particles floating upward (in addition to existing lava drops)
    if (Math.random() < 0.4 * dt) {
      pushAmbientParticle({
        x: Math.random() * worldWidth,
        y: floorY + 50,
        velocityX: (Math.random() - 0.5) * 0.6,
        velocityY: -1 - Math.random() * 1,
        life: 80 + Math.random() * 60,
        maxLife: 120,
        size: 1.5 + Math.random() * 2.5,
        color: Math.random() > 0.7 ? "#ff6600" : "#444444",
        shape: "ember"
      });
    }
  }

  if (selectedMap === "jungle") {
    // Pollen and leaf particles
    if (Math.random() < 0.35 * dt) {
      const colors = ["#88ff44", "#ffaa22", "#44ff88", "#aaff44"];
      pushAmbientParticle({
        x: Math.random() * worldWidth,
        y: floorY - 100 - Math.random() * 200,
        velocityX: (Math.random() - 0.5) * 0.8,
        velocityY: 0.3 + Math.random() * 0.5,
        life: 150 + Math.random() * 100,
        maxLife: 200,
        size: 2 + Math.random() * 3,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: "ember"
      });
    }
  }

  if (selectedMap === "sky") {
    // Cloud wisps and wind particles
    if (Math.random() < 0.2 * dt) {
      pushAmbientParticle({
        x: Math.random() * worldWidth,
        y: floorY - 200 - Math.random() * 200,
        velocityX: 0.5 + Math.random() * 1,
        velocityY: (Math.random() - 0.5) * 0.2,
        life: 180 + Math.random() * 120,
        maxLife: 250,
        size: 3 + Math.random() * 4,
        color: "#ffffff",
        shape: "ember"
      });
    }
  }

  if (selectedMap === "desert") {
    // Sand grains swirling in sandstorm
    if (Math.random() < 0.4 * dt) {
      pushAmbientParticle({
        x: Math.random() * worldWidth,
        y: floorY - Math.random() * 300,
        velocityX: 1.5 + Math.random() * 2,
        velocityY: (Math.random() - 0.5) * 1.5,
        life: 60 + Math.random() * 40,
        maxLife: 90,
        size: 1 + Math.random() * 2,
        color: "#c8903a",
        shape: "ember"
      });
    }
  }

  // ENHANCED BACKGROUND ANIMATIONS FOR ALL MAPS
  
  if (selectedMap === "neon") {
    // Additional neon city effects - flickering signs
    if (Math.random() < 0.1 * dt) {
      pushAmbientParticle({
        x: Math.random() * worldWidth,
        y: floorY - 100 - Math.random() * 200,
        velocityX: 0,
        velocityY: 0,
        life: 5 + Math.random() * 10,
        maxLife: 15,
        size: 8 + Math.random() * 12,
        color: Math.random() > 0.5 ? "#ff00ff" : "#00ffff",
        shape: "ember"
      });
    }
  }

  if (selectedMap === "sunset") {
    // Heat shimmer effects
    if (Math.random() < 0.3 * dt) {
      pushAmbientParticle({
        x: Math.random() * worldWidth,
        y: floorY + 20,
        velocityX: (Math.random() - 0.5) * 0.2,
        velocityY: -0.8 - Math.random() * 0.5,
        life: 80 + Math.random() * 40,
        maxLife: 100,
        size: 1 + Math.random() * 2,
        color: "#ffaa44",
        shape: "ember"
      });
    }
  }

  if (selectedMap === "volcano") {
    // Volcanic smoke puffs (centered on fighters when in match)
    if (Math.random() < 0.2 * dt) {
      const ventX = gameStarted ? (blue.x + red.x) * 0.5 : worldWidth * 0.5;
      pushAmbientParticle({
        x: ventX + (Math.random() - 0.5) * 200,
        y: floorY - 258,
        velocityX: (Math.random() - 0.5) * 1.5,
        velocityY: -2 - Math.random() * 2,
        life: 120 + Math.random() * 80,
        maxLife: 150,
        size: 8 + Math.random() * 12,
        color: "#333333",
        shape: "ember"
      });
    }
  }

  if (selectedMap === "inferno") {
    // Chasm smoke along the bridge (wider than volcano vent)
    if (Math.random() < 0.14 * dt) {
      const chasmX = gameStarted ? (blue.x + red.x) * 0.5 : worldWidth * 0.5;
      pushAmbientParticle({
        x: chasmX + (Math.random() - 0.5) * 360,
        y: floorY - 40,
        velocityX: (Math.random() - 0.5) * 1.2,
        velocityY: -1.5 - Math.random() * 1.5,
        life: 90 + Math.random() * 60,
        maxLife: 130,
        size: 10 + Math.random() * 14,
        color: "#3a0808",
        shape: "ember"
      });
    }
  }

  if (selectedMap === "jungle") {
    // Falling leaves
    if (Math.random() < 0.15 * dt) {
      const leafColors = ["#228833", "#44aa22", "#66cc44", "#88dd66"];
      pushAmbientParticle({
        x: Math.random() * worldWidth,
        y: -20,
        velocityX: (Math.random() - 0.5) * 0.8,
        velocityY: 1 + Math.random() * 1.5,
        life: 200 + Math.random() * 100,
        maxLife: 250,
        size: 3 + Math.random() * 4,
        color: leafColors[Math.floor(Math.random() * leafColors.length)],
        shape: "ember"
      });
    }
  }

  if (selectedMap === "sky") {
    // Floating cloud particles
    if (Math.random() < 0.1 * dt) {
      pushAmbientParticle({
        x: -50,
        y: floorY - 300 - Math.random() * 200,
        velocityX: 0.8 + Math.random() * 1.2,
        velocityY: (Math.random() - 0.5) * 0.3,
        life: 300 + Math.random() * 200,
        maxLife: 400,
        size: 15 + Math.random() * 25,
        color: "#ffffff",
        shape: "ember"
      });
    }
  }

  if (selectedMap === "desert") {
    // Dust devils
    if (Math.random() < 0.08 * dt) {
      for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const radius = 20 + Math.random() * 30;
        pushAmbientParticle({
          x: Math.random() * worldWidth + Math.cos(angle) * radius,
          y: floorY + Math.sin(angle) * radius,
          velocityX: Math.cos(angle) * 2 + (Math.random() - 0.5) * 1,
          velocityY: Math.sin(angle) * 2 - 1,
          life: 60 + Math.random() * 40,
          maxLife: 80,
          size: 2 + Math.random() * 3,
          color: "#d4a574",
          shape: "ember"
        });
      }
    }
  }

  if (selectedMap === "forest") {
    // Fog wisps
    if (Math.random() < 0.12 * dt) {
      pushAmbientParticle({
        x: Math.random() * worldWidth,
        y: floorY + 20,
        velocityX: (Math.random() - 0.5) * 0.5,
        velocityY: -0.3 - Math.random() * 0.4,
        life: 180 + Math.random() * 120,
        maxLife: 250,
        size: 12 + Math.random() * 18,
        color: "#cccccc",
        shape: "ember"
      });
    }
  }

  if (selectedMap === "alien") {
    // Alien energy pulses
    if (Math.random() < 0.2 * dt) {
      const alienColors = ["#00ff88", "#ff00aa", "#00aaff", "#ffaa00", "#aa00ff"];
      pushAmbientParticle({
        x: Math.random() * worldWidth,
        y: floorY - Math.random() * 400,
        velocityX: (Math.random() - 0.5) * 0.6,
        velocityY: (Math.random() - 0.5) * 0.6,
        life: 100 + Math.random() * 80,
        maxLife: 150,
        size: 4 + Math.random() * 6,
        color: alienColors[Math.floor(Math.random() * alienColors.length)],
        shape: "spark"
      });
    }
  }

  if (selectedMap === "arena") {
    // Combat sparks from arena lights
    if (Math.random() < 0.08 * dt) {
      pushAmbientParticle({
        x: Math.random() * worldWidth,
        y: 50 + Math.random() * 100,
        velocityX: (Math.random() - 0.5) * 2,
        velocityY: 2 + Math.random() * 3,
        life: 30 + Math.random() * 20,
        maxLife: 40,
        size: 1 + Math.random() * 2,
        color: "#00eeff",
        shape: "spark"
      });
    }
  }
}

function drawProjectiles() {
  for (const proj of projectiles) {
    if (proj.delay > 0) continue;
    
    const screenX = toScreenX(proj.x);
    const alpha = Math.min(1, proj.life / 20);
    
    c.save();
    c.globalAlpha = alpha;
    c.shadowBlur = 0; // Disabled for performance
    c.shadowColor = proj.color;
    
    if (proj.type === "hero-plasma") {
      // LBH plasma orb — fired from extended gauntlet, cyan/white with electric arcs
      const now = performance.now();
      const spin = (proj.spin || 0) + now / 120;
      const sz = proj.size;

      // Outer glow halo
      c.globalAlpha = alpha * 0.35;
      c.shadowBlur = 22; c.shadowColor = proj.glowColor;
      c.fillStyle = proj.glowColor;
      c.beginPath(); c.arc(screenX, proj.y, sz * 2.0, 0, Math.PI * 2); c.fill();

      // Mid energy ring
      c.globalAlpha = alpha * 0.65;
      c.fillStyle = proj.color;
      c.shadowBlur = 14; c.shadowColor = proj.glowColor;
      c.beginPath(); c.arc(screenX, proj.y, sz * 1.3, 0, Math.PI * 2); c.fill();

      // Bright core
      c.globalAlpha = alpha * 0.95;
      c.fillStyle = "#ffffff";
      c.shadowBlur = 10; c.shadowColor = "#ffffff";
      c.beginPath(); c.arc(screenX, proj.y, sz * 0.55, 0, Math.PI * 2); c.fill();

      // Electric arc spokes (3 arcs rotating)
      c.globalAlpha = alpha * 0.7;
      c.strokeStyle = "#ffffff";
      c.lineWidth = 1.5;
      c.shadowBlur = 8; c.shadowColor = proj.color;
      for (let a = 0; a < 3; a++) {
        const ang = spin + (a / 3) * Math.PI * 2;
        const r1 = sz * 0.6, r2 = sz * 1.5;
        const midAng = ang + 0.3;
        c.beginPath();
        c.moveTo(screenX + Math.cos(ang) * r1, proj.y + Math.sin(ang) * r1);
        c.lineTo(screenX + Math.cos(midAng) * (r1 + r2) * 0.5, proj.y + Math.sin(midAng) * (r1 + r2) * 0.5);
        c.lineTo(screenX + Math.cos(ang) * r2, proj.y + Math.sin(ang) * r2);
        c.stroke();
      }
      c.shadowBlur = 0;

    } else if (proj.type === "blast") {
      // Circular energy blast - larger
      c.fillStyle = proj.color;
      c.beginPath();
      c.arc(screenX, proj.y, proj.size, 0, Math.PI * 2);
      c.fill();
      
      // Inner glow
      c.globalAlpha = alpha * 0.7;
      c.fillStyle = "#ffffff";
      c.beginPath();
      c.arc(screenX, proj.y, proj.size * 0.6, 0, Math.PI * 2);
      c.fill();
      
      // Outer ring
      c.globalAlpha = alpha * 0.4;
      c.strokeStyle = proj.color;
      c.lineWidth = 3;
      c.beginPath();
      c.arc(screenX, proj.y, proj.size * 1.3, 0, Math.PI * 2);
      c.stroke();
    } else if (proj.type === "rh-fireball" || proj.type === "redhoot-combo-fireball" || proj.type === "rh-dash-burst") {
      const sz = proj.type === "rh-dash-burst" ? 9 : (proj.type === "redhoot-combo-fireball" ? 11 : 14);
      const time2 = performance.now() / 80;
      
      // Outer flame glow
      c.save();
      c.globalAlpha = alpha * 0.5;
      c.shadowBlur = 18;
      c.shadowColor = "#ff7700";
      c.fillStyle = "#ff5500";
      c.beginPath();
      c.arc(screenX, proj.y, sz * 1.8, 0, Math.PI * 2);
      c.fill();
      c.restore();
      
      // Mid flame layer
      c.save();
      c.globalAlpha = alpha * 0.75;
      c.fillStyle = "#ff8800";
      c.shadowBlur = 12;
      c.shadowColor = "#ff8800";
      c.beginPath();
      c.arc(screenX, proj.y, sz * 1.3, 0, Math.PI * 2);
      c.fill();
      c.restore();
      
      // Core fireball with gradient
      c.save();
      c.globalAlpha = alpha;
      const fbGrad = c.createRadialGradient(screenX - sz * 0.3, proj.y - sz * 0.3, 1, screenX, proj.y, sz);
      fbGrad.addColorStop(0, "#ffff00");
      fbGrad.addColorStop(0.3, "#ffdd00");
      fbGrad.addColorStop(0.6, "#ff8800");
      fbGrad.addColorStop(1, "#ff3300");
      c.fillStyle = fbGrad;
      c.shadowBlur = 15;
      c.shadowColor = "#ffaa00";
      c.beginPath();
      c.arc(screenX, proj.y, sz, 0, Math.PI * 2);
      c.fill();
      c.restore();
      
      // Flame particles around fireball
      c.save();
      c.globalAlpha = alpha * 0.8;
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 + time2;
        const dist = sz * 1.2 + Math.sin(time2 * 2 + i) * 3;
        const px = screenX + Math.cos(angle) * dist;
        const py = proj.y + Math.sin(angle) * dist * 0.7;
        c.fillStyle = i % 2 === 0 ? "#ffdd00" : "#ff8800";
        c.shadowBlur = 8;
        c.shadowColor = "#ff8800";
        c.beginPath();
        c.arc(px, py, 2 + Math.sin(time2 + i) * 0.5, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    } else if (proj.type === "rh-heatwave") {
      const waveAge = 1 - proj.life / proj.maxLife;
      const waveW   = 60 + waveAge * 260;
      const waveH   = 28 + waveAge * 55;
      c.shadowBlur  = 0; // Disabled for performance
      c.shadowColor = "#ff7700";
      c.globalAlpha = alpha * (1 - waveAge * 0.5);
      c.strokeStyle = "#ffaa00";
      c.lineWidth   = Math.max(1, 6 - waveAge * 4);
      c.beginPath();
      c.ellipse(screenX, proj.y, waveW, waveH, 0, 0, Math.PI * 2);
      c.stroke();
      c.globalAlpha = alpha * 0.22 * (1 - waveAge);
      const hwGrad  = c.createRadialGradient(screenX, proj.y, 0, screenX, proj.y, waveW);
      hwGrad.addColorStop(0, "#ffdd00");
      hwGrad.addColorStop(0.5, "#ff5500");
      hwGrad.addColorStop(1, "rgba(255,50,0,0)");
      c.fillStyle = hwGrad;
      c.beginPath();
      c.ellipse(screenX, proj.y, waveW, waveH, 0, 0, Math.PI * 2);
      c.fill();
    } else if (proj.type === "shadowball") {
      c.shadowBlur = 0; // Disabled for performance
      c.shadowColor = proj.color;
      
      // Outer glow
      c.globalAlpha = alpha * 0.5;
      c.fillStyle = proj.accentColor;
      c.beginPath();
      c.arc(screenX, proj.y, proj.size * 1.4, 0, Math.PI * 2);
      c.fill();
      
      // Main ball
      c.globalAlpha = alpha;
      c.fillStyle = proj.color;
      c.beginPath();
      c.arc(screenX, proj.y, proj.size, 0, Math.PI * 2);
      c.fill();
      
      // Dark core
      c.globalAlpha = alpha * 0.8;
      c.fillStyle = "#1a0d28";
      c.beginPath();
      c.arc(screenX, proj.y, proj.size * 0.5, 0, Math.PI * 2);
      c.fill();
      
      // Swirling energy
      const time = performance.now() / 100;
      c.globalAlpha = alpha * 0.6;
      c.strokeStyle = "#ffffff";
      c.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.arc(screenX, proj.y, proj.size * 0.7, time + i * Math.PI / 1.5, time + i * Math.PI / 1.5 + Math.PI / 3);
        c.stroke();
      }
    } else if (proj.type === "knife") {
      // Throwing knife - larger and crimson
      c.translate(screenX, proj.y);
      c.rotate(proj.rotation);
      
      // Blade shadow
      c.globalAlpha = alpha * 0.3;
      c.fillStyle = "#000000";
      c.beginPath();
      c.moveTo(2, -proj.size + 2);
      c.lineTo(-1, proj.size * 0.3 + 2);
      c.lineTo(5, proj.size * 0.3 + 2);
      c.closePath();
      c.fill();
      
      // Main blade (crimson)
      c.globalAlpha = alpha;
      c.fillStyle = proj.color;
      c.beginPath();
      c.moveTo(0, -proj.size);
      c.lineTo(-4, proj.size * 0.3);
      c.lineTo(4, proj.size * 0.3);
      c.closePath();
      c.fill();
      
      // Blade edge highlight
      c.globalAlpha = alpha * 0.6;
      c.fillStyle = proj.bladeColor;
      c.beginPath();
      c.moveTo(0, -proj.size);
      c.lineTo(-2, proj.size * 0.1);
      c.lineTo(2, proj.size * 0.1);
      c.closePath();
      c.fill();
      
      // Handle (dark crimson)
      c.globalAlpha = alpha;
      c.fillStyle = proj.handleColor;
      c.fillRect(-3, proj.size * 0.3, 6, proj.size * 0.5);
      
      // Handle wrap
      c.strokeStyle = "#1a0000";
      c.lineWidth = 1;
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.moveTo(-3, proj.size * 0.3 + i * (proj.size * 0.15));
        c.lineTo(3, proj.size * 0.3 + i * (proj.size * 0.15));
        c.stroke();
      }
    } else if (proj.type === "hero-eye-laser") {
      // Blue Hero eye laser beam
      const time = performance.now() / 60;
      
      // Outer glow
      c.globalAlpha = alpha * 0.6;
      c.shadowBlur = 20;
      c.shadowColor = "#42ddff";
      c.fillStyle = "#42ddff";
      c.beginPath();
      c.arc(screenX, proj.y, proj.radius * 1.8, 0, Math.PI * 2);
      c.fill();
      
      // Mid layer
      c.globalAlpha = alpha * 0.85;
      c.fillStyle = "#88eeff";
      c.beginPath();
      c.arc(screenX, proj.y, proj.radius * 1.3, 0, Math.PI * 2);
      c.fill();
      
      // Core beam
      c.globalAlpha = alpha;
      const laserGrad = c.createRadialGradient(screenX - proj.radius * 0.3, proj.y - proj.radius * 0.3, 1, screenX, proj.y, proj.radius);
      laserGrad.addColorStop(0, "#ffffff");
      laserGrad.addColorStop(0.4, "#ccffff");
      laserGrad.addColorStop(1, "#42ddff");
      c.fillStyle = laserGrad;
      c.shadowBlur = 15;
      c.shadowColor = "#ffffff";
      c.beginPath();
      c.arc(screenX, proj.y, proj.radius, 0, Math.PI * 2);
      c.fill();
      
      // Energy particles
      c.globalAlpha = alpha * 0.9;
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2 + time;
        const dist = proj.radius * 1.1 + Math.sin(time * 2 + i) * 2;
        const px = screenX + Math.cos(angle) * dist;
        const py = proj.y + Math.sin(angle) * dist;
        c.fillStyle = "#ffffff";
        c.shadowBlur = 10;
        c.shadowColor = "#42ddff";
        c.beginPath();
        c.arc(px, py, 2, 0, Math.PI * 2);
        c.fill();
      }
    } else if (proj.type === "shadow-scarf-whip") {
      // Shadow Brawler scarf whip
      const time = performance.now() / 70;
      const whipLength = proj.radius * 3;
      
      // Whip trail effect
      c.globalAlpha = alpha * 0.4;
      c.strokeStyle = "#b366ff";
      c.lineWidth = proj.radius * 2;
      c.lineCap = "round";
      c.shadowBlur = 15;
      c.shadowColor = "#b366ff";
      c.beginPath();
      c.moveTo(screenX - proj.velocityX * 2, proj.y);
      c.lineTo(screenX, proj.y);
      c.stroke();
      
      // Main whip body
      c.globalAlpha = alpha;
      c.fillStyle = "#8855bb";
      c.shadowBlur = 12;
      c.shadowColor = "#b366ff";
      c.beginPath();
      c.ellipse(screenX, proj.y, whipLength, proj.radius, 0, 0, Math.PI * 2);
      c.fill();
      
      // Whip tip glow
      c.globalAlpha = alpha * 0.8;
      c.fillStyle = "#ffffff";
      c.shadowBlur = 18;
      c.shadowColor = "#b366ff";
      c.beginPath();
      c.arc(screenX + proj.owner.facing * whipLength * 0.8, proj.y, proj.radius * 0.6, 0, Math.PI * 2);
      c.fill();
      
      // Energy wisps
      c.globalAlpha = alpha * 0.7;
      for (let i = 0; i < 3; i++) {
        const wispX = screenX + (i - 1) * whipLength * 0.4;
        const wispY = proj.y + Math.sin(time + i) * 4;
        c.fillStyle = i % 2 === 0 ? "#b366ff" : "#8855bb";
        c.shadowBlur = 8;
        c.shadowColor = "#b366ff";
        c.beginPath();
        c.arc(wispX, wispY, 3, 0, Math.PI * 2);
        c.fill();
      }
    } else if (proj.type === "shadow-tentacle") {
      // Shadow Brawler tentacle strike — animated whipping scarf
      const tTime = performance.now() / 80;
      const tIdx  = proj.tentacleIndex;
      const tColor = tIdx === 0 ? "#9944cc" : tIdx === 1 ? "#8855bb" : "#6633aa";
      const tGlow  = tIdx === 0 ? "#cc66ff" : tIdx === 1 ? "#b366ff" : "#9933ff";
      const lifeRatio = proj.lifetime / 28;
      const tLen = 28 + (1 - lifeRatio) * 20;
      c.save();
      c.globalAlpha = alpha * 0.9;
      c.strokeStyle = tColor;
      c.lineWidth = 8 - tIdx * 1.5;
      c.lineCap = "round";
      c.shadowBlur = 14;
      c.shadowColor = tGlow;
      const waveAmp = 6 + tIdx * 2;
      c.beginPath();
      c.moveTo(screenX, proj.y);
      c.bezierCurveTo(
        screenX - proj.owner.facing * tLen * 0.3,
        proj.y + Math.sin(tTime + tIdx) * waveAmp,
        screenX - proj.owner.facing * tLen * 0.7,
        proj.y - Math.sin(tTime + tIdx + 1) * waveAmp,
        screenX - proj.owner.facing * tLen,
        proj.y + Math.sin(tTime + tIdx + 2) * waveAmp * 0.5
      );
      c.stroke();
      c.shadowBlur = 0;
      c.globalAlpha = alpha;
      c.fillStyle = "#ffffff";
      c.shadowBlur = 16; c.shadowColor = tGlow;
      c.beginPath(); c.arc(screenX, proj.y, 5 - tIdx * 0.5, 0, Math.PI * 2); c.fill();
      c.globalAlpha = alpha * 0.5;
      c.fillStyle = tColor;
      c.shadowBlur = 10;
      c.beginPath(); c.arc(screenX, proj.y, 9 - tIdx, 0, Math.PI * 2); c.fill();
      c.shadowBlur = 0;
      c.restore();
    } else if (proj.type === "redhoot-spear-slash") {
      // Red Hot spear slash projectile
      const time = performance.now() / 50;
      const slashW = proj.radius * 2.5;
      const slashH = proj.radius * 1.2;
      
      // Outer flame aura
      c.globalAlpha = alpha * 0.5;
      c.shadowBlur = 22;
      c.shadowColor = "#ff7700";
      const outerGrad = c.createRadialGradient(screenX, proj.y, 0, screenX, proj.y, slashW);
      outerGrad.addColorStop(0, "#ffaa00");
      outerGrad.addColorStop(0.6, "#ff5500");
      outerGrad.addColorStop(1, "rgba(255,85,0,0)");
      c.fillStyle = outerGrad;
      c.beginPath();
      c.ellipse(screenX, proj.y, slashW * 1.3, slashH * 1.3, proj.owner.facing > 0 ? -0.3 : 0.3, 0, Math.PI * 2);
      c.fill();
      
      // Main slash shape
      c.globalAlpha = alpha;
      const slashGrad = c.createLinearGradient(screenX - slashW, proj.y, screenX + slashW, proj.y);
      slashGrad.addColorStop(0, "#ff5500");
      slashGrad.addColorStop(0.5, "#ffff00");
      slashGrad.addColorStop(1, "#ff5500");
      c.fillStyle = slashGrad;
      c.shadowBlur = 18;
      c.shadowColor = "#ffaa00";
      c.beginPath();
      c.ellipse(screenX, proj.y, slashW, slashH, proj.owner.facing > 0 ? -0.3 : 0.3, 0, Math.PI * 2);
      c.fill();
      
      // Flame particles
      c.globalAlpha = alpha * 0.85;
      for (let i = 0; i < 6; i++) {
        const angle = (i / 6) * Math.PI * 2 + time;
        const dist = slashW * 0.9 + Math.sin(time * 2 + i) * 4;
        const px = screenX + Math.cos(angle) * dist;
        const py = proj.y + Math.sin(angle) * dist * 0.6;
        c.fillStyle = i % 2 === 0 ? "#ffff00" : "#ff8800";
        c.shadowBlur = 10;
        c.shadowColor = "#ff8800";
        c.beginPath();
        c.arc(px, py, 2.5, 0, Math.PI * 2);
        c.fill();
      }
    }
    
    c.restore();
  }
}

function drawFireTrails(fighter) {
  if (!fighter.fireTrails || fighter.fireTrails.length === 0) return;
  
  for (const trail of fighter.fireTrails) {
    const alpha = trail.life / trail.maxLife;
    const screenX = toScreenX(trail.x);
    
    c.save();
    
    // Outer flame glow
    c.globalAlpha = alpha * 0.4;
    c.shadowBlur = 25;
    c.shadowColor = "#ff7700";
    const outerGrad = c.createRadialGradient(screenX, trail.y, 0, screenX, trail.y, trail.radius * 1.5);
    outerGrad.addColorStop(0, "#ff8800");
    outerGrad.addColorStop(0.5, "#ff5500");
    outerGrad.addColorStop(1, "rgba(255,50,0,0)");
    c.fillStyle = outerGrad;
    c.beginPath();
    c.arc(screenX, trail.y, trail.radius * 1.5, 0, Math.PI * 2);
    c.fill();
    
    // Mid flame layer
    c.globalAlpha = alpha * 0.6;
    c.shadowBlur = 18;
    const midGrad = c.createRadialGradient(screenX, trail.y, 0, screenX, trail.y, trail.radius);
    midGrad.addColorStop(0, "#ffaa00");
    midGrad.addColorStop(0.5, "#ff6600");
    midGrad.addColorStop(1, "rgba(255,50,0,0)");
    c.fillStyle = midGrad;
    c.beginPath();
    c.arc(screenX, trail.y, trail.radius, 0, Math.PI * 2);
    c.fill();
    
    // Core flame
    c.globalAlpha = alpha * 0.8;
    c.shadowBlur = 15;
    c.shadowColor = "#ffaa00";
    const coreGrad = c.createRadialGradient(screenX, trail.y - 5, 0, screenX, trail.y, trail.radius * 0.6);
    coreGrad.addColorStop(0, "#ffdd00");
    coreGrad.addColorStop(0.5, "#ff8800");
    coreGrad.addColorStop(1, "#ff5500");
    c.fillStyle = coreGrad;
    c.beginPath();
    c.arc(screenX, trail.y, trail.radius * 0.6, 0, Math.PI * 2);
    c.fill();
    
    // Flickering flame wisps
    const time = performance.now() / 100;
    c.globalAlpha = alpha * 0.7;
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2 + time;
      const r = trail.radius * 0.7 + Math.sin(time * 2 + i) * 5;
      const px = screenX + Math.cos(angle) * r;
      const py = trail.y + Math.sin(angle) * r * 0.6;
      c.fillStyle = i % 2 === 0 ? "#ffdd00" : "#ff8800";
      c.shadowBlur = 8;
      c.shadowColor = "#ff8800";
      c.beginPath();
      c.arc(px, py, 3 + Math.sin(time + i) * 1, 0, Math.PI * 2);
      c.fill();
    }
    
    c.restore();
  }
}

function drawLavaPools(fighter) {
  if (!fighter.lavaPools || fighter.lavaPools.length === 0) return;
  
  for (const pool of fighter.lavaPools) {
    const alpha = pool.life / pool.maxLife;
    const screenX = toScreenX(pool.x);
    const time = performance.now() / 100;
    
    c.save();
    
    // Outer lava glow
    c.globalAlpha = alpha * 0.5;
    c.shadowBlur = 30;
    c.shadowColor = "#ff3300";
    const outerGrad = c.createRadialGradient(screenX, pool.y, 0, screenX, pool.y, pool.radius * 1.3);
    outerGrad.addColorStop(0, "#ff6600");
    outerGrad.addColorStop(0.5, "#ff3300");
    outerGrad.addColorStop(1, "rgba(255,30,0,0)");
    c.fillStyle = outerGrad;
    c.beginPath();
    c.ellipse(screenX, pool.y, pool.radius * 1.3, pool.radius * 0.4, 0, 0, Math.PI * 2);
    c.fill();
    
    // Main lava pool
    c.globalAlpha = alpha * 0.8;
    c.shadowBlur = 20;
    const mainGrad = c.createRadialGradient(screenX, pool.y, 0, screenX, pool.y, pool.radius);
    mainGrad.addColorStop(0, "#ff8800");
    mainGrad.addColorStop(0.4, "#ff3300");
    mainGrad.addColorStop(1, "#aa1100");
    c.fillStyle = mainGrad;
    c.beginPath();
    c.ellipse(screenX, pool.y, pool.radius, pool.radius * 0.35, 0, 0, Math.PI * 2);
    c.fill();
    
    // Bubbling lava spots
    c.globalAlpha = alpha * 0.9;
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2 + time;
      const r = pool.radius * 0.5 + Math.sin(time * 2 + i) * 8;
      const px = screenX + Math.cos(angle) * r;
      const py = pool.y + Math.sin(angle) * r * 0.3;
      const bubbleSize = 4 + Math.sin(time * 3 + i) * 2;
      c.fillStyle = i % 2 === 0 ? "#ffaa00" : "#ff5500";
      c.shadowBlur = 10;
      c.shadowColor = "#ff6600";
      c.beginPath();
      c.arc(px, py, bubbleSize, 0, Math.PI * 2);
      c.fill();
    }
    
    // Hot core spots
    c.globalAlpha = alpha;
    c.fillStyle = "#ffdd00";
    c.shadowBlur = 15;
    c.shadowColor = "#ffaa00";
    for (let i = 0; i < 3; i++) {
      const angle = (i / 3) * Math.PI * 2 + time * 1.5;
      const r = pool.radius * 0.3;
      const px = screenX + Math.cos(angle) * r;
      const py = pool.y + Math.sin(angle) * r * 0.25;
      c.beginPath();
      c.arc(px, py, 3 + Math.sin(time * 4 + i) * 1, 0, Math.PI * 2);
      c.fill();
    }
    
    c.restore();
  }
}

function endRound(winner, loser) {
  if (pendingRoundEnd) return;
  ultimateQueueDelay = 0;
  ultimateQueueNext = null;

  roundLocked = true;
  loser.isDead = true;
  loser.deathTimer = 0;
  loser.velocityX = 0;
  winner.velocityX = 0;

  // ── KO sound + voice line ─────────────────────────────────────────────────
  initAudioContext();
  playSound("ko");

  // Clean up any active ultimates immediately so they don't persist into next round
  blue.ultimateCutscene = false;
  blue.ultimateCutsceneTimer = 0;
  red.ultimateCutscene = false;
  red.ultimateCutsceneTimer = 0;
  ultimateActive = false;
  ultimateQueue = [];
  bgDirty = true; // force background redraw after cutscene overlay

  // Clean up special move 2 state so specialFrozen never gets stuck
  blue.specialMove2Active = false;
  blue.specialFrozen = false;
  blue.clawGrabbing = false;
  red.specialMove2Active = false;
  red.specialFrozen = false;
  red.clawGrabbing = false;
  
  // Clean up shadow ultimate state
  if (blue.blackHole) {
    blue.blackHole = null;
  }
  if (red.blackHole) {
    red.blackHole = null;
  }
  
  // Initialize death particles for hero
  if (loser.renderStyle === "hero") {
    loser.deathParticles = [];
  }
  
  if (statusText) {
    statusText.textContent = `${winner.label} wins the round!`;
    statusText.style.opacity = "1";
  }

  const deathWait = loser.renderStyle === "hero" ? 2500
    : loser.renderStyle === "shadow" ? 3000 : 2000;
  pendingRoundEnd = {
    token: matchGeneration,
    phase: "death_wait",
    timer: deathWait,
    winner,
    loser
  };
}

function drawKnightSpikes(fighter) {
  // Draw sword dropping from sky during phase 0
  if (fighter.knightSpecialActive && fighter.knightSpecialPhase === 0) {
    const t = fighter.knightSpecialTimer;
    const swordX = toScreenX(fighter.x + fighter.facing * 100);
    const swordY = -200 + (t / 40) * (floorY + 250); // drops to ground
    
    c.save();
    c.globalAlpha = Math.min(1, t / 10);
    c.shadowBlur = 20;
    c.shadowColor = "#ff2244";
    
    // giant sword blade
    c.fillStyle = "#f9edf1";
    c.beginPath();
    c.moveTo(swordX, swordY);
    c.lineTo(swordX - 15, swordY + 120);
    c.lineTo(swordX + 15, swordY + 120);
    c.closePath();
    c.fill();
    
    // sword handle
    c.fillStyle = "#54131e";
    c.fillRect(swordX - 8, swordY + 120, 16, 30);
    
    // crossguard
    c.fillStyle = "#cc1133";
    c.fillRect(swordX - 25, swordY + 115, 50, 8);
    
    c.restore();
  }
  
  // Draw GIGANTIC triangle spikes during phase 1
  if (!fighter.knightSpecialActive || fighter.knightSpecialPhase !== 1) return;
  for (const spike of fighter.knightSpikes) {
    if (spike.alpha <= 0) continue;
    const sx = toScreenX(spike.x);
    const sy = spike.y;
    const facing = spike.facing;
    c.save();
    c.globalAlpha = spike.alpha;
    c.shadowBlur = 30;
    c.shadowColor = "#ff2244";
    
    // GIGANTIC spike triangle pointing UPWARD from ground
    c.fillStyle = spike.hit ? "#ff6688" : "#cc1133";
    c.beginPath();
    // tip pointing up
    c.moveTo(sx, sy - spike.size * 3);
    // left base at ground
    c.lineTo(sx - spike.size * 0.8, sy);
    // right base at ground
    c.lineTo(sx + spike.size * 0.8, sy);
    c.closePath();
    c.fill();
    
    // bright glowing core
    c.fillStyle = "#ff4466";
    c.beginPath();
    c.moveTo(sx, sy - spike.size * 3);
    c.lineTo(sx - spike.size * 0.3, sy - spike.size * 1.2);
    c.lineTo(sx + spike.size * 0.3, sy - spike.size * 1.2);
    c.closePath();
    c.fill();
    
    // white hot tip
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.arc(sx, sy - spike.size * 3, spike.size * 0.2, 0, Math.PI * 2);
    c.fill();
    
    c.restore();
  }
}

let hudFrameCounter = 0;

function drawHologramAfterimages(fighter) {
  if (!fighter.hologramAfterimage || fighter.hologramAfterimage.length === 0) return;
  
  for (const hologram of fighter.hologramAfterimage) {
    const alpha = hologram.life / hologram.maxLife;
    const screenX = toScreenX(hologram.x);
    
    c.save();
    c.globalAlpha = alpha * 0.4;
    c.translate(Math.round(screenX), Math.round(hologram.y));
    c.scale(hologram.facing, 1);
    
    // Draw simplified hologram silhouette
    c.fillStyle = "#42ddff";
    c.shadowBlur = 20;
    c.shadowColor = "#42ddff";
    
    // Body
    c.beginPath();
    c.roundRect(-14, -80, 28, 60, 6);
    c.fill();
    
    // Head
    c.beginPath();
    c.arc(0, -88, 18, 0, Math.PI * 2);
    c.fill();
    
    // Scanline effect
    c.globalAlpha = alpha * 0.2;
    c.strokeStyle = "#00ddff";
    c.lineWidth = 1;
    for (let y = -100; y < 40; y += 4) {
      c.beginPath();
      c.moveTo(-20, y);
      c.lineTo(20, y);
      c.stroke();
    }
    
    c.restore();
  }
}

function gameLoop(timestamp) {
  try {
  // Calculate delta time in seconds for smooth 100+ FPS
  const deltaMs = timestamp - lastTime;
  const dt = deltaMs / 16.6667; // Normalize to 60 FPS baseline (1.0 = 60 FPS)
  lastTime = timestamp;

  if (gamePaused) {
    requestAnimationFrame(gameLoop);
    return;
  }

  updatePendingRoundEnd(dt);
  updateUltimateQueueDelay(dt);
  updateStatusFade(dt);

  if (!gameStarted) {
    requestAnimationFrame(gameLoop);
    return;
  }

  if (impactFreezeFrames > 0) {
    impactFreezeFrames -= dt;
    updateCountdown(dt);
    updateCamera();
    c.save();
    c.translate(screenShakeX, screenShakeY);
    drawBackground();
    drawArenaFrame();
    drawShadow(blue);
    drawShadow(red);
    drawFighter(blue);
    drawFighter(red);
    drawPhantomBird(blue);
    drawPhantomBird(red);
    drawChargingAura(blue);
    drawChargingAura(red);
    drawKnightSpikes(red);
    drawKnightSpikes(blue);
    drawSpecialMove2(blue, red);
    drawSpecialMove2(red, blue);
    drawMapParticles();
    drawParticles();
    drawAmbientParticles();
    drawComboCounters();
    drawUltimateCutscene();
    c.restore();
    requestAnimationFrame(gameLoop);
    return;
  }

  applyInput();
  updateFacing();
  updateCountdown(dt);
  updateCharging(blue, dt);
  updateCharging(red, dt);
  updateFighter(blue, dt);
  updateFighter(red, dt);
  updateSpecial(blue, red, dt);
  updateSpecial(red, blue, dt);
  updateKnightSpecial(red, blue, dt);
  updateKnightSpecial(blue, red, dt);
  updateSpecialMove2(blue, red, dt);
  updateSpecialMove2(red, blue, dt);
  updateProjectiles(dt);
  updateFireTrails(blue, red, dt);
  updateFireTrails(red, blue, dt);
  updateLavaPools(blue, red, dt);
  updateLavaPools(red, blue, dt);
  updateBackgroundAnimations(dt);
  // freeze locked fighters
  if (red.specialFrozen) { red.velocityX = 0; red.velocityY = 0; red.pushX = 0; }
  if (blue.specialFrozen) { blue.velocityX = 0; blue.velocityY = 0; blue.pushX = 0; }
  resolveDashImpact(blue, red);
  resolveDashImpact(red, blue);
  updateParticles(dt);
  updateAmbientParticles(dt);
  updateCamera();
  
  // FINAL SAFETY: Force unfreeze if no active special/ultimate running
  [blue, red].forEach((f) => {
    if (f.specialFrozen && !f.specialActive && !f.knightSpecialActive && !f.ultimateCutscene && f.comboStunTimer <= 0) {
      f.specialFrozen = false;
      f.frozenByComboStun = false;
      f.freezeStartTime = null;
    }
  });
  
  // Only update DOM HUD every 5 frames at high FPS - DOM writes are expensive
  hudFrameCounter++;
  if (hudFrameCounter >= 5) {
    updateHud();
    hudFrameCounter = 0;
  }
  
  // Update screen shake with delta time
  const shakeDecay = Math.pow(0.7, dt);
  screenShakeX *= shakeDecay;
  screenShakeY *= shakeDecay;
  if (Math.abs(screenShakeX) < 0.1) screenShakeX = 0;
  if (Math.abs(screenShakeY) < 0.1) screenShakeY = 0;

  c.save();
  c.translate(screenShakeX, screenShakeY);
  drawBackground();
  drawArenaFrame();
  drawHologramAfterimages(blue);
  drawHologramAfterimages(red);
  drawShadow(blue);
  drawShadow(red);
  drawFighter(blue);
  drawFighter(red);
  drawPhantomBird(blue);
  drawPhantomBird(red);
  drawChargingAura(blue);
  drawChargingAura(red);
  drawKnightSpikes(red);
  drawKnightSpikes(blue);
  drawProjectiles();
  drawFireTrails(blue);
  drawFireTrails(red);
  drawLavaPools(blue);
  drawLavaPools(red);
  drawMapParticles();
  drawSpecialMove2(blue, red);
  drawSpecialMove2(red, blue);
  drawParticles();
  drawAmbientParticles();
  drawComboCounters();
  drawCountdown();
  drawUltimateCutscene();
  c.restore();

  requestAnimationFrame(gameLoop);
  } catch(e) {
    console.error('gameLoop error:', e.message, e.stack);
    requestAnimationFrame(gameLoop);
  }
}

function drawMapParticles() {
  c.save();

  if (selectedMap === "ice") {
    c.fillStyle = "#ffffff";
    for (const flake of snowflakes) {
      const sx = flake.x - cameraX;
      if (sx < -10 || sx > canvas.width + 10) continue;
      c.globalAlpha = 0.55 + Math.sin(flake.y * 0.05) * 0.15;
      c.beginPath();
      c.arc(sx, flake.y, flake.size, 0, Math.PI * 2);
      c.fill();
    }
  }

  if (selectedMap === "thunder") {
    c.strokeStyle = "rgba(140, 180, 255, 0.55)";
    c.lineWidth = 1.5;
    c.lineCap = "round";
    for (const drop of rainDrops) {
      const sx = drop.x - cameraX;
      if (sx < -20 || sx > canvas.width + 20) continue;
      c.globalAlpha = 0.35 + (drop.length % 7) * 0.05;
      c.beginPath();
      c.moveTo(sx, drop.y);
      c.lineTo(sx - drop.length * 0.35, drop.y + drop.length);
      c.stroke();
    }
  }

  if (selectedMap === "volcano" || selectedMap === "inferno") {
    for (const drop of lavaDrops) {
      const sx = drop.x - cameraX;
      if (sx < -30 || sx > canvas.width + 30) continue;
      const glow = selectedMap === "inferno" ? "#ffea00" : "#ff5722";
      const core = selectedMap === "inferno" ? "#ff3d00" : "#ff8800";
      c.globalAlpha = 0.85;
      c.fillStyle = glow;
      c.shadowBlur = 14;
      c.shadowColor = glow;
      c.beginPath();
      c.arc(sx, drop.y, 5, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = core;
      c.beginPath();
      c.arc(sx, drop.y, 2.5, 0, Math.PI * 2);
      c.fill();
      c.shadowBlur = 0;
    }
  }

  if ((selectedMap === "sunset" || selectedMap === "desert") && tumbleweedX > -80) {
    const sx = tumbleweedX - cameraX;
    if (sx > -60 && sx < canvas.width + 60) {
      const ty = floorY + 18;
      const roll = (tumbleweedX * 0.08) % (Math.PI * 2);
      c.globalAlpha = 0.9;
      c.strokeStyle = selectedMap === "desert" ? "#a07840" : "#8a6048";
      c.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const a = roll + (i / 6) * Math.PI * 2;
        c.beginPath();
        c.moveTo(sx, ty);
        c.lineTo(sx + Math.cos(a) * 16, ty + Math.sin(a) * 10);
        c.stroke();
      }
      c.fillStyle = "rgba(120, 80, 40, 0.7)";
      c.beginPath();
      c.ellipse(sx, ty, 18, 12, 0, 0, Math.PI * 2);
      c.fill();
    }
  }

  c.restore();
}

function drawUltimateCutscene() {
  const blueCutscene = blue.ultimateCutscene;
  const redCutscene = red.ultimateCutscene;
  const blueBlast = blue.fightEndingBlast;
  const redBlast = red.fightEndingBlast;
  if (!blueCutscene && !redCutscene && !blueBlast && !redBlast) return;

  // Fight-ending arena explosion
  if (blueBlast || redBlast) {
    const fighter = blueBlast ? blue : red;
    const p = fighter.fightEndingBlastTimer / 60;
    c.save();
    c.globalAlpha = Math.max(0, 1 - p * 0.5);
    c.fillStyle = "#ffffff";
    c.fillRect(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < 6; i++) {
      const rp = Math.max(0, Math.min(1, (p - i * 0.12) / 0.5));
      if (rp > 0) {
        c.globalAlpha = (1 - rp) * 0.8;
        c.strokeStyle = i % 2 === 0 ? "#42ddff" : "#ffffff";
        c.lineWidth = 10;
        c.shadowBlur = 50; c.shadowColor = "#42ddff";
        c.beginPath();
        c.arc(canvas.width / 2, canvas.height / 2, rp * 700, 0, Math.PI * 2);
        c.stroke();
      }
    }
    c.restore();
    return;
  }

  // Pick whichever fighter is actually running their ultimate - based on character, not slot
  const fighter = blue.ultimateCutscene ? blue : red;
  const opponent = fighter === blue ? red : blue;
  const t = fighter.ultimateCutsceneTimer;

  c.save();
  // Dark cinematic overlay
  c.fillStyle = "rgba(0,0,0," + Math.min(0.82, t / 25) + ")";
  c.fillRect(0, 0, canvas.width, canvas.height);
  // Letterbox bars
  c.fillStyle = "#000000";
  c.fillRect(0, 0, canvas.width, 48);
  c.fillRect(0, canvas.height - 48, canvas.width, 48);

  function drawUltimateName(name, color, alpha, scale) {
    c.save();
    c.globalAlpha = alpha;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "bold " + Math.floor(72 * scale) + "px 'Press Start 2P'";
    c.shadowBlur = 60; c.shadowColor = color;
    c.fillStyle = color;
    c.fillText(name, canvas.width / 2, canvas.height / 2);
    c.shadowBlur = 30; c.shadowColor = "#ffffff";
    c.fillStyle = "#ffffff";
    c.font = "bold " + Math.floor(68 * scale) + "px 'Press Start 2P'";
    c.fillText(name, canvas.width / 2, canvas.height / 2);
    c.globalAlpha = alpha * 0.7;
    c.font = Math.floor(18 * scale) + "px 'Press Start 2P'";
    c.fillStyle = color;
    c.shadowBlur = 10; c.shadowColor = color;
    c.fillText("U L T I M A T E", canvas.width / 2, canvas.height / 2 + 52 * scale);
    c.restore();
  }

  // ══════════════════════════════════════════════════════════════════════
  // KNIGHT — BLOODMOON CLEAVE
  // ══════════════════════════════════════════════════════════════════════
  if (fighter.renderStyle === "knight") {
    const atkSX = toScreenX(fighter.x);
    const defSX = toScreenX(opponent.x);
    const moonRise = Math.min(1, t / 60);
    const moonFade = t > 360 ? 1 - (t - 360) / 60 : 1;
    const darkP = moonRise * moonFade;

    // Battlefield darkening — deep blood red
    c.globalAlpha = darkP * 0.6;
    c.fillStyle = "#1a0005";
    c.fillRect(0, 0, canvas.width, canvas.height);

    // MASSIVE crimson moon
    const moonX = canvas.width * 0.72;
    const moonY = 60 + (1 - moonRise) * 140;
    const moonR = 110;
    for (let a = 0; a < 4; a++) {
      c.globalAlpha = moonRise * moonFade * (0.14 - a * 0.03);
      c.fillStyle = "#ff0000"; c.shadowBlur = 0;
      c.beginPath(); c.arc(moonX, moonY, moonR * (2.8 + a * 0.9), 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = moonRise * moonFade * 0.95;
    c.shadowBlur = 70; c.shadowColor = "#ff2244"; c.fillStyle = "#cc0022";
    c.beginPath(); c.arc(moonX, moonY, moonR, 0, Math.PI * 2); c.fill();
    c.globalAlpha = moonRise * moonFade * 0.55; c.fillStyle = "#880011"; c.shadowBlur = 0;
    c.beginPath(); c.arc(moonX - 25, moonY - 22, 24, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(moonX + 36, moonY + 24, 18, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(moonX - 15, moonY + 34, 12, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(moonX + 18, moonY - 42, 10, 0, Math.PI * 2); c.fill();

    // Red lightning storms
    if (t > 20 && moonRise > 0.3) {
      const bolts = fighter.lightningOffsets || [];
      const lightningCount = Math.floor(t / 12) % 4;
      c.globalAlpha = moonFade * 0.8;
      c.strokeStyle = "#ff2244"; c.lineWidth = 2;
      c.shadowBlur = 18; c.shadowColor = "#ff0000";
      for (let l = 0; l < lightningCount + 1; l++) {
        const lx = 80 + l * 320 + (bolts[l] ? bolts[l][0] * 0.5 : 0);
        c.beginPath(); c.moveTo(lx, 0);
        let cx2 = lx, cy2 = 0;
        while (cy2 < 220) {
          cx2 += (bolts[l] ? bolts[l][Math.floor(cy2 / 40) % 6] * 0.4 : (Math.random() - 0.5) * 35);
          cy2 += 28 + (bolts[l] ? Math.abs(bolts[l][0]) * 0.3 : 15);
          c.lineTo(cx2, cy2);
        }
        c.stroke();
      }
    }

    // Name reveal (0-60)
    if (t < 60) {
      const a = Math.min(1, t / 20);
      const sc = 0.5 + (t / 60) * 0.5;
      drawUltimateName(fighter.ultimateName, fighter.color, a, sc);
    }

    // 60-90: Knight vanishes
    if (t >= 60 && t < 90) {
      const vanishP = (t - 60) / 30;
      c.globalAlpha = (1 - vanishP) * 0.7;
      c.fillStyle = "#ff0022"; c.shadowBlur = 40; c.shadowColor = "#ff2244";
      c.beginPath(); c.arc(atkSX, fighter.y - 60, 50 * vanishP, 0, Math.PI * 2); c.fill();
    }

    // 90-270: Giant crimson slashes
    if (t >= 90 && fighter.bmcSlashes > 0) {
      const slashAge = (t - 90) % 30;
      if (slashAge < 20) {
        const sf = 1 - slashAge / 20;
        const slashDir = fighter.bmcSlashes % 2 === 0 ? 1 : -1;
        c.save(); c.globalAlpha = sf; c.lineCap = "round";
        c.shadowBlur = 45; c.shadowColor = "#ff0022";
        for (let s = 0; s < 5; s++) {
          const offset = (s - 2) * 26;
          const sweepX = slashDir * 200;
          c.strokeStyle = s === 2 ? "#ffffff" : s === 1 || s === 3 ? "#ff4466" : "#ff0022";
          c.lineWidth = s === 2 ? 8 : s === 1 || s === 3 ? 5 : 3;
          c.globalAlpha = sf * (s === 2 ? 1.0 : s === 1 || s === 3 ? 0.8 : 0.55);
          c.beginPath();
          c.moveTo(defSX - sweepX, opponent.y - 180 + offset);
          c.quadraticCurveTo(defSX + slashDir * 30, opponent.y - 90 + offset, defSX + sweepX, opponent.y + 20 + offset);
          c.stroke();
        }
        // Speed lines
        c.globalAlpha = sf * 0.5; c.strokeStyle = "#ff4466"; c.lineWidth = 1.5;
        for (let i = 0; i < 10; i++) {
          const lx = defSX + slashDir * (12 + i * 22);
          c.beginPath(); c.moveTo(lx, opponent.y - 180); c.lineTo(lx - slashDir * 15, opponent.y + 20); c.stroke();
        }
        c.restore();
      }
    }

    // 270-300: Time-freeze — glowing cut marks
    if (t >= 270 && t < 300) {
      const freezeP = (t - 270) / 30;
      // Screen crack
      c.globalAlpha = freezeP * 0.5;
      c.strokeStyle = "#ff0022"; c.lineWidth = 2; c.shadowBlur = 12; c.shadowColor = "#ff2244";
      for (let cr = 0; cr < 6; cr++) {
        const crX = defSX + (cr - 2.5) * 28;
        c.beginPath(); c.moveTo(crX, opponent.y - 180); c.lineTo(crX + (cr % 2 === 0 ? 12 : -12), opponent.y + 30); c.stroke();
      }
      // Glowing cut marks on opponent
      c.globalAlpha = freezeP * 0.95;
      c.strokeStyle = "#ff4466"; c.lineWidth = 4; c.shadowBlur = 25; c.shadowColor = "#ff0022";
      for (let m = 0; m < 7; m++) {
        const mx = defSX + (m % 2 === 0 ? -1 : 1) * (10 + m * 8);
        const my = opponent.y - 20 - m * 24;
        c.beginPath(); c.moveTo(mx - 25, my); c.lineTo(mx + 25, my); c.stroke();
      }
    }

    // 300-360: ALL SLASHES EXPLODE — massive blood-red eruption, moon shatters
    if (t >= 300 && t < 360) {
      const explodeP = (t - 300) / 60;
      const moonShatterP = Math.min(1, (t - 310) / 30);
      for (let r = 0; r < 6; r++) {
        const rp = Math.min(1, explodeP * 3.5 - r * 0.4);
        if (rp <= 0) continue;
        c.globalAlpha = (1 - explodeP * 0.6) * (0.95 - r * 0.12);
        c.fillStyle = r === 0 ? "#ffffff" : r === 1 ? "#ff6688" : r === 2 ? "#ff2244" : r === 3 ? "#cc0022" : "#880011";
        c.shadowBlur = 80; c.shadowColor = "#ff0022";
        c.beginPath(); c.arc(defSX, opponent.y - 70, (60 + r * 65) * rp, 0, Math.PI * 2); c.fill();
      }
      c.globalAlpha = (1 - explodeP) * 0.9;
      c.strokeStyle = "#ff2244"; c.lineWidth = 6; c.shadowBlur = 30; c.shadowColor = "#ff0000";
      c.beginPath(); c.arc(defSX, opponent.y - 70, 240 * explodeP, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = "#ffffff"; c.lineWidth = 3;
      c.beginPath(); c.arc(defSX, opponent.y - 70, 340 * explodeP, 0, Math.PI * 2); c.stroke();
      // Moon shattering
      if (moonShatterP > 0) {
        for (let f = 0; f < 10; f++) {
          const fAngle = (f / 10) * Math.PI * 2 + moonShatterP * 1.5;
          const fDist = moonShatterP * 200;
          const fx = moonX + Math.cos(fAngle) * fDist;
          const fy = moonY + Math.sin(fAngle) * fDist;
          c.globalAlpha = (1 - moonShatterP) * 0.85;
          c.fillStyle = "#cc0022"; c.shadowBlur = 20; c.shadowColor = "#ff2244";
          c.beginPath(); c.arc(fx, fy, (moonR / 4.5) * (1 - moonShatterP * 0.6), 0, Math.PI * 2); c.fill();
        }
      }
    }

    // 360-420: Aftermath — dark battlefield, knight's eyes glow red
    if (t >= 360 && t < 420) {
      const afterP = 1 - (t - 360) / 60;
      c.globalAlpha = afterP * 0.4; c.fillStyle = "#1a0005";
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.globalAlpha = afterP * 0.95; c.fillStyle = "#ff0022";
      c.shadowBlur = 25; c.shadowColor = "#ff0000";
      c.beginPath(); c.arc(atkSX - 7, fighter.y - 100, 5, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(atkSX + 7, fighter.y - 100, 5, 0, Math.PI * 2); c.fill();
      // Voice line
      if (t >= 365 && t < 415) {
        const va = t < 375 ? (t - 365) / 10 : 1 - (t - 400) / 15;
        if (va > 0) {
          c.save(); c.globalAlpha = Math.max(0, va);
          c.textAlign = "center"; c.textBaseline = "middle";
          c.font = "bold 28px 'Press Start 2P'";
          c.shadowBlur = 25; c.shadowColor = "#ff0022"; c.fillStyle = "#ff2244";
          c.fillText("Your fate\u2026 was decided", canvas.width / 2, canvas.height / 2 + 80);
          c.shadowBlur = 10; c.shadowColor = "#ffffff"; c.fillStyle = "#ffffff";
          c.font = "bold 26px 'Press Start 2P'";
          c.fillText("Your fate\u2026 was decided", canvas.width / 2, canvas.height / 2 + 80);
          c.shadowBlur = 25; c.shadowColor = "#ff0022"; c.fillStyle = "#ff2244";
          c.font = "bold 28px 'Press Start 2P'";
          c.fillText("the moment I arrived.", canvas.width / 2, canvas.height / 2 + 114);
          c.shadowBlur = 10; c.shadowColor = "#ffffff"; c.fillStyle = "#ffffff";
          c.font = "bold 26px 'Press Start 2P'";
          c.fillText("the moment I arrived.", canvas.width / 2, canvas.height / 2 + 114);
          c.restore();
        }
      }
    }

    drawBackground(); drawFighter(opponent); drawFighter(fighter);
  }

  // ══════════════════════════════════════════════════════════════════════
  // SHADOW — VOID COLLAPSE
  // ══════════════════════════════════════════════════════════════════════
  else if (fighter.renderStyle === "shadow") {
    const atkSX = toScreenX(fighter.x);
    const defSX = toScreenX(opponent.x);

    // 0-60: Lights flicker — arena goes dark, only Shadow's glowing eyes visible
    if (t < 60) {
      const flickerP = t / 60;
      const flicker = Math.sin(t * 0.9) * 0.5 + 0.5;
      c.globalAlpha = flickerP * flicker * 0.8;
      c.fillStyle = "#050008"; c.fillRect(0, 0, canvas.width, canvas.height);
      if (flickerP > 0.3) {
        c.globalAlpha = flickerP * 0.95;
        c.fillStyle = "#b366ff"; c.shadowBlur = 25; c.shadowColor = "#b366ff";
        c.beginPath(); c.arc(atkSX - 8, fighter.y - 100, 6, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.arc(atkSX + 8, fighter.y - 100, 6, 0, Math.PI * 2); c.fill();
      }
      const a = Math.min(1, t / 20);
      const sc = 0.5 + (t / 60) * 0.5;
      drawUltimateName(fighter.ultimateName, fighter.color, a, sc);
    }

    // 0-90: Black hole forms and grows
    const bhSize = Math.min(1, t / 90);
    const bhX = atkSX + fighter.facing * 35;
    const bhY = fighter.y - 75;
    if (bhSize > 0) {
      for (let r = 0; r < 5; r++) {
        c.globalAlpha = bhSize * (0.35 - r * 0.06);
        c.strokeStyle = "#b366ff"; c.lineWidth = 2;
        c.shadowBlur = 18; c.shadowColor = "#6622aa";
        c.beginPath(); c.arc(bhX, bhY, (18 + r * 22) * bhSize, 0, Math.PI * 2); c.stroke();
      }
      c.globalAlpha = bhSize * 0.98;
      c.fillStyle = "#000000"; c.shadowBlur = 40; c.shadowColor = "#b366ff";
      c.beginPath(); c.arc(bhX, bhY, 22 * bhSize, 0, Math.PI * 2); c.fill();
      c.globalAlpha = bhSize * 0.85;
      c.strokeStyle = "#b366ff"; c.lineWidth = 4; c.shadowBlur = 25; c.shadowColor = "#b366ff";
      c.beginPath(); c.arc(bhX, bhY, 22 * bhSize, 0, Math.PI * 2); c.stroke();
    }

    // 60-90: Voice line + debris floating up
    if (t >= 60 && t < 90) {
      const growP = (t - 60) / 30;
      c.globalAlpha = growP * 0.55; c.fillStyle = "#330066"; c.shadowBlur = 10; c.shadowColor = "#b366ff";
      for (let d = 0; d < 7; d++) {
        const dx = defSX + Math.sin(t * 0.14 + d * 0.9) * 90;
        const dy = floorY - growP * (45 + d * 22);
        c.beginPath(); c.arc(dx, dy, 4 + d * 1.8, 0, Math.PI * 2); c.fill();
      }
      if (t >= 65) {
        const va = t < 72 ? (t - 65) / 7 : 1 - (t - 80) / 10;
        if (va > 0) {
          c.save(); c.globalAlpha = Math.max(0, va);
          c.textAlign = "center"; c.textBaseline = "middle";
          c.font = "bold 22px 'Press Start 2P'";
          c.shadowBlur = 22; c.shadowColor = "#b366ff"; c.fillStyle = "#b366ff";
          c.fillText("You can't fight the void\u2026", canvas.width / 2, canvas.height / 2 + 75);
          c.shadowBlur = 8; c.shadowColor = "#ffffff"; c.fillStyle = "#ffffff";
          c.font = "bold 20px 'Press Start 2P'";
          c.fillText("You can't fight the void\u2026", canvas.width / 2, canvas.height / 2 + 75);
          c.shadowBlur = 22; c.shadowColor = "#b366ff"; c.fillStyle = "#b366ff";
          c.font = "bold 22px 'Press Start 2P'";
          c.fillText("because the void already owns you.", canvas.width / 2, canvas.height / 2 + 105);
          c.shadowBlur = 8; c.shadowColor = "#ffffff"; c.fillStyle = "#ffffff";
          c.font = "bold 20px 'Press Start 2P'";
          c.fillText("because the void already owns you.", canvas.width / 2, canvas.height / 2 + 105);
          c.restore();
        }
      }
    }

    // 90-270: Rapid shadow strikes — teleport afterimages, dark-purple lightning
    if (t >= 90 && t < 270) {
      const strikeP = (t - 90) / 180;
      if (Math.floor(t / 8) % 2 === 0) {
        c.globalAlpha = 0.55; c.strokeStyle = "#b366ff"; c.lineWidth = 2;
        c.shadowBlur = 14; c.shadowColor = "#6622aa";
        c.beginPath(); c.moveTo(0, 45 + Math.sin(t * 0.18) * 28);
        for (let lx = 0; lx < canvas.width; lx += 45) {
          c.lineTo(lx, 45 + Math.sin(t * 0.18 + lx * 0.009) * 28 + (Math.sin(t * 0.5 + lx) * 12));
        }
        c.stroke();
      }
      const hitPhase = (t - 90) % 15;
      if (hitPhase < 9) {
        const ep = hitPhase / 9;
        c.globalAlpha = (1 - ep) * 0.65;
        c.fillStyle = "#330066"; c.shadowBlur = 22; c.shadowColor = "#b366ff";
        c.beginPath(); c.arc(defSX + fighter.facing * 22, fighter.y - 90, 15, 0, Math.PI * 2); c.fill();
        c.fillRect(defSX + fighter.facing * 14, fighter.y - 78, 18, 42);
        c.globalAlpha = (1 - ep) * 0.85;
        c.fillStyle = "#b366ff"; c.shadowBlur = 35; c.shadowColor = "#b366ff";
        c.beginPath(); c.arc(defSX, fighter.y - 65, 22 * (1 - ep), 0, Math.PI * 2); c.fill();
      }
    }

    // 270-330: Giant black hole fully opens — arena tears apart
    if (t >= 270 && t < 330) {
      const openP = (t - 270) / 60;
      const bhBigX = canvas.width / 2;
      const bhBigY = canvas.height / 2 - 55;
      const bhBigR = 90 + openP * 130;
      c.globalAlpha = openP * 0.45; c.fillStyle = "#050008";
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.globalAlpha = openP * 0.98; c.fillStyle = "#000000";
      c.shadowBlur = 100; c.shadowColor = "#b366ff";
      c.beginPath(); c.arc(bhBigX, bhBigY, bhBigR, 0, Math.PI * 2); c.fill();
      for (let r = 0; r < 6; r++) {
        c.globalAlpha = openP * (0.65 - r * 0.09);
        c.strokeStyle = r % 2 === 0 ? "#b366ff" : "#6622aa";
        c.lineWidth = 5 - r * 0.6; c.shadowBlur = 25; c.shadowColor = "#b366ff";
        c.beginPath();
        c.ellipse(bhBigX, bhBigY, bhBigR + 25 + r * 28, (bhBigR + 25 + r * 28) * 0.32, t * 0.022, 0, Math.PI * 2);
        c.stroke();
      }
      // Shadow tendrils wrapping opponent
      c.globalAlpha = openP * 0.85; c.strokeStyle = "#330066"; c.lineWidth = 6;
      c.shadowBlur = 18; c.shadowColor = "#b366ff";
      for (let td = 0; td < 5; td++) {
        const tdAngle = (td / 5) * Math.PI * 2 + t * 0.055;
        c.beginPath();
        c.moveTo(bhBigX + Math.cos(tdAngle) * bhBigR, bhBigY + Math.sin(tdAngle) * bhBigR * 0.32);
        c.quadraticCurveTo(
          (bhBigX + defSX) / 2 + Math.sin(t * 0.09 + td) * 45,
          (bhBigY + opponent.y - 65) / 2,
          defSX, opponent.y - 65
        );
        c.stroke();
      }
    }

    // 330-360: VOID IMPLODES — gigantic dark-purple explosion
    if (t >= 330 && t < 360) {
      const implodeP = (t - 330) / 30;
      if (implodeP < 0.12) {
        c.globalAlpha = (0.12 - implodeP) / 0.12;
        c.fillStyle = "#ffffff"; c.fillRect(0, 0, canvas.width, canvas.height);
      }
      for (let r = 0; r < 6; r++) {
        const rp = Math.min(1, implodeP * 3.5 - r * 0.4);
        if (rp <= 0) continue;
        c.globalAlpha = (1 - implodeP * 0.55) * (0.95 - r * 0.12);
        c.fillStyle = r === 0 ? "#ffffff" : r === 1 ? "#b366ff" : r === 2 ? "#6622aa" : r === 3 ? "#330066" : "#1a0033";
        c.shadowBlur = 80; c.shadowColor = "#b366ff";
        c.beginPath(); c.arc(defSX, opponent.y - 65, (70 + r * 65) * rp, 0, Math.PI * 2); c.fill();
      }
      c.globalAlpha = (1 - implodeP) * 0.75;
      c.strokeStyle = "#b366ff"; c.lineWidth = 5; c.shadowBlur = 30; c.shadowColor = "#b366ff";
      c.beginPath(); c.arc(defSX, opponent.y - 65, 280 * implodeP, 0, Math.PI * 2); c.stroke();
    }

    // 360-420: Reality repairs — Shadow lands calmly
    if (t >= 360 && t < 420) {
      const repairP = (t - 360) / 60;
      c.globalAlpha = (1 - repairP) * 0.35; c.fillStyle = "#050008";
      c.fillRect(0, 0, canvas.width, canvas.height);
      c.globalAlpha = (1 - repairP) * 0.8; c.fillStyle = "#b366ff";
      c.shadowBlur = 18; c.shadowColor = "#b366ff";
      c.beginPath(); c.arc(atkSX - 8, fighter.y - 100, 5, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(atkSX + 8, fighter.y - 100, 5, 0, Math.PI * 2); c.fill();
      if (t >= 365 && t < 410) {
        const va = t < 375 ? (t - 365) / 10 : 1 - (t - 395) / 15;
        if (va > 0) {
          c.save(); c.globalAlpha = Math.max(0, va);
          c.textAlign = "center"; c.textBaseline = "middle";
          c.font = "bold 44px 'Press Start 2P'";
          c.shadowBlur = 35; c.shadowColor = "#b366ff"; c.fillStyle = "#b366ff";
          c.fillText("\u2026Too late.", canvas.width / 2, canvas.height / 2 + 90);
          c.shadowBlur = 14; c.shadowColor = "#ffffff"; c.fillStyle = "#ffffff";
          c.font = "bold 42px 'Press Start 2P'";
          c.fillText("\u2026Too late.", canvas.width / 2, canvas.height / 2 + 90);
          c.restore();
        }
      }
    }

    drawBackground(); drawFighter(fighter); drawFighter(opponent);
  }


  // ══════════════════════════════════════════════════════════════════════
  // HERO — HYPER VELOCITY BLITZ  (Cinematic Anime Ultimate)
  // ══════════════════════════════════════════════════════════════════════
  else if (fighter.renderStyle === "hero") {
    const atkSX = toScreenX(fighter.x);
    const defSX = toScreenX(opponent.x);
    const atkY  = fighter.y;
    const defY  = opponent.y;
    const now   = performance.now();
    bgDirty = true;

    // ── PHASE 0 (0-60f): Arena lights flicker, electricity sparks ──────────
    if (t < 60) {
      const cp = t / 60;
      drawBackground(); drawFighter(opponent); drawFighter(fighter);
      c.save();
      // Flicker: alternate dark overlay
      if (Math.floor(t / 3) % 2 === 0) {
        c.globalAlpha = 0.45 * cp;
        c.fillStyle = "#000010";
        c.fillRect(0, 0, canvas.width, canvas.height);
      }
      // Electric sparks around hero
      c.shadowBlur = 20; c.shadowColor = "#00ddff";
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + now * 0.003;
        const r = 55 + Math.sin(now * 0.01 + i) * 18;
        const sx = atkSX + Math.cos(ang) * r;
        const sy = (atkY - 65) + Math.sin(ang) * r * 0.55;
        c.globalAlpha = cp * (0.5 + Math.random() * 0.5);
        c.strokeStyle = Math.random() > 0.5 ? "#00ddff" : "#ffffff";
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(sx, sy);
        c.lineTo(sx + (Math.random() - 0.5) * 22, sy + (Math.random() - 0.5) * 22);
        c.stroke();
      }
      // Visor glow intensifies
      c.globalAlpha = cp * 0.8;
      c.fillStyle = "#00ddff";
      c.shadowBlur = 40; c.shadowColor = "#00ddff";
      c.beginPath(); c.arc(atkSX, atkY - 95, 14 * cp, 0, Math.PI * 2); c.fill();
      c.restore();
    }

    // ── PHASE 1 (60-150f): "LIMITERS OFF" warning text + stance drop ──────
    if (t >= 60 && t < 150) {
      const pp = (t - 60) / 90;
      drawBackground(); drawFighter(opponent); drawFighter(fighter);
      c.save();
      // Dark vignette
      c.globalAlpha = pp * 0.5;
      c.fillStyle = "#000018";
      c.fillRect(0, 0, canvas.width, canvas.height);
      // Glitch scan lines
      c.globalAlpha = pp * 0.35;
      c.fillStyle = "#00ddff";
      for (let i = 0; i < canvas.height; i += 6) {
        if (Math.sin(i * 0.4 + now * 0.05) > 0.6) {
          c.fillRect(0, i, canvas.width, 1.5);
        }
      }
      // "LIMITERS OFF" — futuristic warning
      const flash = Math.sin(now * 0.025) > 0;
      if (flash || pp > 0.5) {
        c.globalAlpha = pp;
        c.textAlign = "center"; c.textBaseline = "middle";
        // Warning border boxes
        c.strokeStyle = "#00ddff"; c.lineWidth = 2;
        c.shadowBlur = 15; c.shadowColor = "#00ddff";
        c.strokeRect(canvas.width / 2 - 220, canvas.height / 2 - 45, 440, 90);
        c.strokeRect(canvas.width / 2 - 215, canvas.height / 2 - 40, 430, 80);
        // Main text
        c.font = "bold 52px 'Press Start 2P'";
        c.shadowBlur = 50; c.shadowColor = "#00ddff";
        c.fillStyle = "#00ddff";
        c.fillText("LIMITERS OFF", canvas.width / 2, canvas.height / 2);
        c.shadowBlur = 20; c.shadowColor = "#ffffff";
        c.fillStyle = "#ffffff";
        c.font = "bold 48px 'Press Start 2P'";
        c.fillText("LIMITERS OFF", canvas.width / 2, canvas.height / 2);
        // Sub-text
        c.globalAlpha = pp * 0.7;
        c.font = "bold 16px 'Press Start 2P'";
        c.fillStyle = "#00ddff";
        c.fillText("WARNING  ///  SPEED LIMITERS DISENGAGED  ///  MAXIMUM OUTPUT", canvas.width / 2, canvas.height / 2 + 55);
      }
      // Corner warning triangles
      const corners = [[20,20],[canvas.width-20,20],[20,canvas.height-20],[canvas.width-20,canvas.height-20]];
      c.globalAlpha = pp * 0.8;
      c.fillStyle = "#00ddff"; c.shadowBlur = 10; c.shadowColor = "#00ddff";
      for (const [cx, cy] of corners) {
        c.beginPath(); c.moveTo(cx, cy - 14); c.lineTo(cx - 10, cy + 7); c.lineTo(cx + 10, cy + 7); c.closePath(); c.fill();
      }
      c.restore();
    }

    // ── PHASE 2 (150-180f): Stance drop + SONIC BOOM vanish ─────────────
    if (t >= 150 && t < 180) {
      const vp = (t - 150) / 30;
      drawBackground(); drawFighter(opponent); drawFighter(fighter);
      c.save();
      // Ground crack beneath hero
      c.globalAlpha = vp * 0.9;
      c.strokeStyle = "#00ddff"; c.lineWidth = 2;
      c.shadowBlur = 18; c.shadowColor = "#00ddff";
      for (let i = 0; i < 8; i++) {
        const crackAng = (i / 8) * Math.PI * 2;
        const crackLen = (30 + i * 12) * vp;
        c.beginPath();
        c.moveTo(atkSX, atkY);
        c.lineTo(atkSX + Math.cos(crackAng) * crackLen, atkY + Math.sin(crackAng) * crackLen * 0.3);
        c.stroke();
      }
      // Sonic boom shockwave rings
      for (let r = 0; r < 4; r++) {
        const rp = Math.max(0, vp * 2 - r * 0.4);
        if (rp <= 0) continue;
        c.globalAlpha = (1 - rp) * 0.85;
        c.strokeStyle = r === 0 ? "#ffffff" : "#00ddff";
        c.lineWidth = 5 - r;
        c.shadowBlur = 25; c.shadowColor = "#00ddff";
        c.beginPath(); c.arc(atkSX, atkY - 65, (80 + r * 55) * rp, 0, Math.PI * 2); c.stroke();
      }
      // Hero fades out (vanish)
      c.globalAlpha = (1 - vp) * 0.6;
      c.fillStyle = "#00ddff";
      c.shadowBlur = 60; c.shadowColor = "#00ddff";
      c.beginPath(); c.arc(atkSX, atkY - 65, 40 * vp, 0, Math.PI * 2); c.fill();
      c.restore();
    }

    // ── PHASE 3 (180-390f): BLITZ — pure speed streaks, hero invisible ─────
    // Hero is NEVER drawn as a standing figure here — only as light-speed
    // attack lines, afterburn trails, and impact explosions.
    if (t >= 180 && t < 390) {
      const blitzP = (t - 180) / 210;
      const hitInterval = 15;
      const hitPhase = (t - 180) % hitInterval;
      const hitIndex = Math.floor((t - 180) / hitInterval);

      // Draw background and opponent only — NO hero fighter drawn
      drawBackground();
      drawFighter(opponent);
      c.save();

      // Cinematic dark overlay — pulses darker with each hit
      c.globalAlpha = 0.28 + blitzP * 0.22;
      c.fillStyle = "#000018";
      c.fillRect(0, 0, canvas.width, canvas.height);

      // ── Speed streak attack lines ──────────────────────────────────────
      // Each hit: a bright streak shoots FROM a random angle TOWARD the opponent
      // The streak fades quickly, leaving an afterburn trail
      const streakFade = hitPhase / hitInterval;
      const streakAlpha = 1 - streakFade;

      // Pre-defined attack angles so each hit comes from a different direction
      const attackAngles = [
        Math.PI * 0.15,   // upper-right
        Math.PI * 0.85,   // upper-left
        Math.PI * 1.1,    // lower-left
        Math.PI * 1.9,    // lower-right
        Math.PI * 0.5,    // straight down
        Math.PI * 0.0,    // straight right
        Math.PI * 1.5,    // straight up
        Math.PI * 0.3,    // diagonal upper-right
        Math.PI * 1.7,    // diagonal lower-left
        Math.PI * 0.65,   // diagonal upper-left
        Math.PI * 1.35,   // diagonal lower-right
        Math.PI * 0.1,    // near-horizontal right
        Math.PI * 1.0,    // straight left
        Math.PI * 0.45,   // steep upper-right
      ];
      const ang = attackAngles[hitIndex % attackAngles.length];
      const streakDist = 280 + (hitIndex % 3) * 60;
      const streakOriginX = defSX + Math.cos(ang) * streakDist;
      const streakOriginY = (defY - 65) + Math.sin(ang) * streakDist * 0.5;

      // Main streak — thick bright line from origin to impact point
      if (streakAlpha > 0) {
        // Outer glow streak
        const streakGrad = c.createLinearGradient(streakOriginX, streakOriginY, defSX, defY - 65);
        streakGrad.addColorStop(0, "rgba(0,221,255,0)");
        streakGrad.addColorStop(0.4, `rgba(0,221,255,${streakAlpha * 0.5})`);
        streakGrad.addColorStop(0.85, `rgba(66,221,255,${streakAlpha * 0.85})`);
        streakGrad.addColorStop(1, `rgba(255,255,255,${streakAlpha})`);
        c.strokeStyle = streakGrad;
        c.lineWidth = 18;
        c.lineCap = "round";
        c.shadowBlur = 35; c.shadowColor = "#00ddff";
        c.globalAlpha = streakAlpha * 0.7;
        c.beginPath(); c.moveTo(streakOriginX, streakOriginY); c.lineTo(defSX, defY - 65); c.stroke();

        // Bright white core streak
        const coreGrad = c.createLinearGradient(streakOriginX, streakOriginY, defSX, defY - 65);
        coreGrad.addColorStop(0, "rgba(255,255,255,0)");
        coreGrad.addColorStop(0.6, `rgba(255,255,255,${streakAlpha * 0.6})`);
        coreGrad.addColorStop(1, `rgba(255,255,255,${streakAlpha})`);
        c.strokeStyle = coreGrad;
        c.lineWidth = 6;
        c.shadowBlur = 20; c.shadowColor = "#ffffff";
        c.globalAlpha = streakAlpha * 0.95;
        c.beginPath(); c.moveTo(streakOriginX, streakOriginY); c.lineTo(defSX, defY - 65); c.stroke();

        // Afterburn particles along the streak path
        const steps = 8;
        for (let s = 0; s < steps; s++) {
          const sp = s / steps;
          const px = streakOriginX + (defSX - streakOriginX) * sp;
          const py = streakOriginY + ((defY - 65) - streakOriginY) * sp;
          c.globalAlpha = streakAlpha * (1 - sp) * 0.6;
          c.fillStyle = s % 2 === 0 ? "#00ddff" : "#ffffff";
          c.shadowBlur = 12; c.shadowColor = "#00ddff";
          c.beginPath(); c.arc(px, py, 3 + (1 - sp) * 4, 0, Math.PI * 2); c.fill();
        }
      }

      // ── Previous streak ghost (fading afterimage of last hit) ──────────
      const prevAng = attackAngles[(hitIndex - 1 + attackAngles.length) % attackAngles.length];
      const prevDist = 280 + ((hitIndex - 1) % 3) * 60;
      const prevOriginX = defSX + Math.cos(prevAng) * prevDist;
      const prevOriginY = (defY - 65) + Math.sin(prevAng) * prevDist * 0.5;
      const ghostAlpha = (1 - streakFade) * 0.25;
      if (ghostAlpha > 0) {
        c.globalAlpha = ghostAlpha;
        c.strokeStyle = "#00ddff"; c.lineWidth = 8; c.lineCap = "round";
        c.shadowBlur = 10; c.shadowColor = "#00ddff";
        c.beginPath(); c.moveTo(prevOriginX, prevOriginY); c.lineTo(defSX, defY - 65); c.stroke();
      }

      // ── Impact explosion at opponent ────────────────────────────────────
      if (hitPhase < 8) {
        const ep = hitPhase / 8;
        const impactX = defSX + Math.cos(ang + Math.PI) * 15; // slightly offset
        const impactY = defY - 65 + Math.sin(ang + Math.PI) * 10;

        // White core flash
        c.globalAlpha = (1 - ep) * 0.95;
        c.fillStyle = "#ffffff";
        c.shadowBlur = 70; c.shadowColor = "#00ddff";
        c.beginPath(); c.arc(impactX, impactY, 30 * (1 - ep * 0.5), 0, Math.PI * 2); c.fill();

        // Electric rings expanding outward
        for (let r = 0; r < 4; r++) {
          const rp = Math.max(0, (1 - ep) - r * 0.2);
          if (rp <= 0) continue;
          c.globalAlpha = rp * 0.85;
          c.strokeStyle = r === 0 ? "#ffffff" : r === 1 ? "#00ddff" : "#42aaff";
          c.lineWidth = 5 - r;
          c.shadowBlur = 25; c.shadowColor = "#00ddff";
          c.beginPath(); c.arc(impactX, impactY, (20 + r * 22) * (1 - ep * 0.3), 0, Math.PI * 2); c.stroke();
        }

        // Electric arc sparks radiating from impact
        c.globalAlpha = (1 - ep) * 0.75;
        c.strokeStyle = "#00ddff"; c.lineWidth = 1.5;
        c.shadowBlur = 8; c.shadowColor = "#00ddff";
        for (let a = 0; a < 10; a++) {
          const arcAng = (a / 10) * Math.PI * 2 + hitIndex * 0.6;
          const arcLen = (15 + Math.sin(a * 1.3) * 20) * (1 - ep);
          c.beginPath();
          c.moveTo(impactX, impactY);
          c.lineTo(impactX + Math.cos(arcAng) * arcLen, impactY + Math.sin(arcAng) * arcLen);
          c.stroke();
        }
      }

      // ── Persistent speed lines around opponent (all directions) ────────
      c.shadowBlur = 6; c.shadowColor = "#00ddff";
      for (let i = 0; i < 16; i++) {
        const lineAng = (i / 16) * Math.PI * 2 + blitzP * 0.8;
        const lineDist = 180 + Math.sin(t * 0.08 + i) * 40;
        const lx1 = defSX + Math.cos(lineAng) * lineDist;
        const ly1 = (defY - 65) + Math.sin(lineAng) * lineDist * 0.5;
        const lx2 = defSX + Math.cos(lineAng) * (lineDist * 0.6);
        const ly2 = (defY - 65) + Math.sin(lineAng) * (lineDist * 0.6) * 0.5;
        c.globalAlpha = 0.12 + blitzP * 0.18;
        c.strokeStyle = i % 3 === 0 ? "#ffffff" : "#00ddff";
        c.lineWidth = 1 + (i % 2) * 0.5;
        c.beginPath(); c.moveTo(lx1, ly1); c.lineTo(lx2, ly2); c.stroke();
      }

      // ── Glitch effect every 4th hit ─────────────────────────────────────
      if (hitIndex % 4 === 0 && hitPhase < 4) {
        c.globalAlpha = 0.2;
        c.fillStyle = "#00ddff";
        const gy = 50 + Math.floor(hitIndex * 37.3) % (canvas.height - 100);
        c.fillRect(0, gy, canvas.width, 3 + hitIndex % 5);
        c.globalAlpha = 0.08;
        c.fillStyle = "#ffffff";
        c.fillRect(0, gy + 8, canvas.width * 0.6, 2);
      }

      c.restore();
    }

    // ── PHASE 4 (390-450f): CINEMATIC SLOW-MO — time freezes ──────────────
    if (t >= 390 && t < 450) {
      const slowP = (t - 390) / 60;
      const heroAboveY = atkY - 200 * slowP;
      drawBackground(); drawFighter(opponent);
      c.save();

      // Desaturate / blue-tint the world
      c.globalAlpha = slowP * 0.55;
      c.fillStyle = "#000830";
      c.fillRect(0, 0, canvas.width, canvas.height);

      // Floating debris particles around opponent
      for (let d = 0; d < 16; d++) {
        const dAng = (d / 16) * Math.PI * 2 + slowP * 0.3;
        const dR = 60 + d * 8;
        const dx = defSX + Math.cos(dAng) * dR * slowP;
        const dy = (defY - 65) + Math.sin(dAng) * dR * 0.4 * slowP;
        c.globalAlpha = slowP * 0.6;
        c.fillStyle = d % 2 === 0 ? "#00ddff" : "#ffffff";
        c.shadowBlur = 8; c.shadowColor = "#00ddff";
        c.beginPath(); c.arc(dx, dy, 3 + (d % 3) * 2, 0, Math.PI * 2); c.fill();
      }

      // "TEMPORAL OVERRIDE" cinematic text
      if (slowP > 0.3) {
        const ta = Math.min(1, (slowP - 0.3) / 0.3);
        c.globalAlpha = ta * 0.7;
        c.textAlign = "left"; c.textBaseline = "bottom";
        c.font = "bold 14px 'Press Start 2P'";
        c.fillStyle = "#00ddff"; c.shadowBlur = 8; c.shadowColor = "#00ddff";
        c.fillText("/// TEMPORAL OVERRIDE ACTIVE ///", 20, canvas.height - 20);
      }

      // Hero rises above — spinning energy rings
      for (let r = 0; r < 5; r++) {
        const ringAng = now * 0.004 * (1 + r * 0.3) + r * (Math.PI * 2 / 5);
        c.globalAlpha = slowP * (0.8 - r * 0.12);
        c.strokeStyle = r === 0 ? "#ffffff" : r === 1 ? "#00ddff" : r === 2 ? "#42aaff" : "#0066cc";
        c.lineWidth = 4 - r * 0.6;
        c.shadowBlur = 25; c.shadowColor = "#00ddff";
        c.beginPath();
        c.ellipse(atkSX, heroAboveY - 65, (50 + r * 25) * slowP, (20 + r * 10) * slowP, ringAng, 0, Math.PI * 2);
        c.stroke();
      }
      // Lightning crackling around hero
      c.globalAlpha = slowP * 0.8;
      c.strokeStyle = "#ffffff"; c.lineWidth = 2;
      c.shadowBlur = 15; c.shadowColor = "#00ddff";
      for (let l = 0; l < 6; l++) {
        const lAng = (l / 6) * Math.PI * 2 + now * 0.008;
        const lR = 70 * slowP;
        c.beginPath();
        c.moveTo(atkSX + Math.cos(lAng) * lR, heroAboveY - 65 + Math.sin(lAng) * lR * 0.5);
        c.lineTo(atkSX + Math.cos(lAng + 0.3) * (lR * 0.5), heroAboveY - 65 + Math.sin(lAng + 0.3) * lR * 0.25);
        c.lineTo(atkSX + Math.cos(lAng + 0.6) * lR, heroAboveY - 65 + Math.sin(lAng + 0.6) * lR * 0.5);
        c.stroke();
      }
      // Armor overload — glows white-hot
      c.globalAlpha = slowP * 0.6;
      c.fillStyle = "#ffffff"; c.shadowBlur = 80; c.shadowColor = "#00ddff";
      c.beginPath(); c.arc(atkSX, heroAboveY - 65, 30 * slowP, 0, Math.PI * 2); c.fill();
      // Cybernetic particles
      c.shadowBlur = 10; c.shadowColor = "#00ddff";
      for (let p = 0; p < 14; p++) {
        const px = atkSX + Math.sin(now * 0.003 + p * 0.7) * 80;
        const py = heroAboveY - 30 + Math.cos(now * 0.004 + p) * 50;
        c.globalAlpha = slowP * (0.4 + Math.sin(now * 0.01 + p) * 0.3);
        c.fillStyle = p % 2 === 0 ? "#00ddff" : "#ffffff";
        c.beginPath(); c.arc(px, py, 2.5, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    }

    // ── PHASE 5 (450-510f): RAILGUN DIVE — hero rockets down ──────────────
    if (t >= 450 && t < 510) {
      const diveP = (t - 450) / 60;
      const impactP = Math.max(0, (t - 480) / 30);
      drawBackground(); drawFighter(opponent);
      c.save();

      // Sky darkens to near-black
      c.globalAlpha = 0.7 - impactP * 0.3;
      c.fillStyle = "#000010";
      c.fillRect(0, 0, canvas.width, canvas.height);

      if (impactP === 0) {
        // Dive trail — energy drill from above
        const trailTop = 0;
        const trailBot = defY - 65;
        const drillGrad = c.createLinearGradient(defSX, trailTop, defSX, trailBot);
        drillGrad.addColorStop(0, "rgba(0,221,255,0)");
        drillGrad.addColorStop(0.5, "rgba(0,221,255,0.3)");
        drillGrad.addColorStop(0.85, "rgba(66,221,255,0.7)");
        drillGrad.addColorStop(1, "rgba(255,255,255,1)");

        // Outer drill glow
        c.globalAlpha = diveP * 0.9;
        c.fillStyle = drillGrad;
        c.shadowBlur = 50; c.shadowColor = "#00ddff";
        c.fillRect(defSX - 28, trailTop, 56, trailBot - trailTop);

        // Inner bright core
        c.globalAlpha = diveP * 0.95;
        c.fillStyle = "#ffffff";
        c.shadowBlur = 30; c.shadowColor = "#42ddff";
        c.fillRect(defSX - 8, trailTop, 16, trailBot - trailTop);

        // Rotating drill rings along the trail
        for (let r = 0; r < 8; r++) {
          const ry = trailTop + (trailBot - trailTop) * (r / 8);
          const ringAng = now * 0.015 + r * 0.8;
          c.globalAlpha = diveP * 0.5;
          c.strokeStyle = "#00ddff"; c.lineWidth = 2;
          c.shadowBlur = 10; c.shadowColor = "#00ddff";
          c.beginPath();
          c.ellipse(defSX, ry, 22 * diveP, 8 * diveP, ringAng, 0, Math.PI * 2);
          c.stroke();
        }
      }

      // IMPACT — city-sized explosion
      if (impactP > 0) {
        // Screen white flash
        c.globalAlpha = Math.max(0, (1 - impactP * 3) * 0.9);
        c.fillStyle = "#ffffff";
        c.fillRect(0, 0, canvas.width, canvas.height);

        // Expanding explosion rings
        for (let r = 0; r < 7; r++) {
          const rp = Math.min(1, impactP * 3.5 - r * 0.35);
          if (rp <= 0) continue;
          c.globalAlpha = (1 - impactP * 0.6) * (0.95 - r * 0.11);
          c.fillStyle = r === 0 ? "#ffffff" : r === 1 ? "#42ddff" : r === 2 ? "#00aaff" : r === 3 ? "#0066cc" : "#001428";
          c.shadowBlur = 80; c.shadowColor = "#00ddff";
          c.beginPath(); c.arc(defSX, defY - 65, (55 + r * 65) * rp, 0, Math.PI * 2); c.fill();
        }

        // Shockwave rings
        c.globalAlpha = (1 - impactP) * 0.85;
        c.strokeStyle = "#00ddff"; c.lineWidth = 6;
        c.shadowBlur = 30; c.shadowColor = "#00ddff";
        c.beginPath(); c.arc(defSX, defY - 65, 220 * impactP, 0, Math.PI * 2); c.stroke();
        c.strokeStyle = "#ffffff"; c.lineWidth = 4;
        c.beginPath(); c.arc(defSX, defY - 65, 320 * impactP, 0, Math.PI * 2); c.stroke();

        // Ground crack lines
        c.globalAlpha = impactP * 0.75;
        c.strokeStyle = "#42ddff"; c.lineWidth = 3;
        c.shadowBlur = 15; c.shadowColor = "#00ddff";
        for (let cr = 0; cr < 12; cr++) {
          const crAng = (cr / 12) * Math.PI * 2;
          const crLen = (100 + Math.sin(cr * 1.3) * 50) * impactP;
          c.beginPath();
          c.moveTo(defSX, defY);
          c.lineTo(defSX + Math.cos(crAng) * crLen, defY + Math.sin(crAng) * crLen * 0.25);
          c.stroke();
        }
      }

      drawFighter(fighter);
      c.restore();
    }

    // ── PHASE 6 (510-540f): Aftermath — smoke, sparks, calm pose ───────────
    if (t >= 510 && t < 540) {
      const afterP = (t - 510) / 30;
      const fadeIn = Math.min(1, afterP * 3);
      drawBackground(); drawFighter(opponent); drawFighter(fighter);
      c.save();

      // Residual blue electricity on ground
      c.globalAlpha = (1 - afterP) * 0.6;
      c.strokeStyle = "#00ddff"; c.lineWidth = 2;
      c.shadowBlur = 12; c.shadowColor = "#00ddff";
      for (let e = 0; e < 8; e++) {
        const ex = defSX + (e - 4) * 45;
        c.beginPath();
        c.moveTo(ex, defY);
        c.lineTo(ex + (Math.random() - 0.5) * 30, defY - 20 - Math.random() * 30);
        c.stroke();
      }

      // Smoke wisps rising
      c.shadowBlur = 0;
      for (let s = 0; s < 6; s++) {
        const sx = defSX + (s - 3) * 55;
        const smokeH = 80 * afterP;
        c.globalAlpha = (1 - afterP) * 0.35;
        c.fillStyle = "#334455";
        c.beginPath();
        c.ellipse(sx, defY - smokeH / 2, 18 + s * 3, smokeH / 2, 0, 0, Math.PI * 2);
        c.fill();
      }

      // Voice line: "Speed isn't my power… it's my weapon."
      if (afterP > 0.2) {
        const va = Math.min(1, (afterP - 0.2) / 0.4);
        c.globalAlpha = va;
        c.textAlign = "center"; c.textBaseline = "middle";
        c.font = "bold 30px 'Press Start 2P'";
        c.shadowBlur = 25; c.shadowColor = "#00ddff"; c.fillStyle = "#00ddff";
        c.fillText("Speed isn\u2019t my power\u2026", canvas.width / 2, canvas.height / 2 + 80);
        c.shadowBlur = 10; c.shadowColor = "#ffffff"; c.fillStyle = "#ffffff";
        c.font = "bold 28px 'Press Start 2P'";
        c.fillText("Speed isn\u2019t my power\u2026", canvas.width / 2, canvas.height / 2 + 80);
        c.shadowBlur = 25; c.shadowColor = "#00ddff"; c.fillStyle = "#00ddff";
        c.font = "bold 34px 'Press Start 2P'";
        c.fillText("it\u2019s my weapon.", canvas.width / 2, canvas.height / 2 + 118);
        c.shadowBlur = 10; c.shadowColor = "#ffffff"; c.fillStyle = "#ffffff";
        c.font = "bold 32px 'Press Start 2P'";
        c.fillText("it\u2019s my weapon.", canvas.width / 2, canvas.height / 2 + 118);
      }
      c.restore();
    }
  }

  // ══════════════════════════════════════════════════════════════════════
  // RED HOT — VOLCANIC JUDGMENT
  // ══════════════════════════════════════════════════════════════════════
  else if (fighter.renderStyle === "redhoot") {
    const atkSX = toScreenX(fighter.x);
    const defSX = toScreenX(opponent.x);
    bgDirty = true;

    // ── PHASE 0 (0-60f): Battlefield trembles — lava cracks, volcano erupts ─
    if (t < 60) {
      const cp = t / 60;
      drawBackground(); drawFighter(opponent); drawFighter(fighter);
      c.save();
      // Name reveal
      const a = Math.min(1, t / 20);
      const sc = 0.5 + (t / 60) * 0.5;
      drawUltimateName(fighter.ultimateName, fighter.color, a, sc);
      // Screen tremor — orange heat overlay
      c.globalAlpha = cp * 0.22;
      c.fillStyle = "#ff3300";
      c.fillRect(0, 0, canvas.width, canvas.height);
      // Lava cracks spreading from center
      c.globalAlpha = cp * 0.85;
      c.shadowBlur = 20; c.shadowColor = "#ff6600";
      const crackAngles = [0, 0.52, 1.05, 1.57, 2.09, 2.62, 3.14, 3.67, 4.19, 4.71, 5.24, 5.76];
      for (const ang of crackAngles) {
        const crackLen = (60 + Math.sin(ang * 2.3) * 30) * cp;
        c.strokeStyle = "#ff4400"; c.lineWidth = 3;
        c.beginPath(); c.moveTo(atkSX, floorY);
        c.lineTo(atkSX + Math.cos(ang) * crackLen, floorY + Math.sin(ang) * crackLen * 0.22);
        c.stroke();
        c.strokeStyle = "#ffaa00"; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(atkSX, floorY);
        c.lineTo(atkSX + Math.cos(ang) * crackLen * 0.7, floorY + Math.sin(ang) * crackLen * 0.15);
        c.stroke();
      }
      // Glowing lava at crack center
      c.globalAlpha = cp * 0.8;
      c.fillStyle = "#ff6600"; c.shadowBlur = 40; c.shadowColor = "#ff4400";
      c.beginPath(); c.arc(atkSX, floorY, 20 * cp, 0, Math.PI * 2); c.fill();
      // Ash and smoke rising
      for (let s = 0; s < 8; s++) {
        const sx = atkSX + (s - 4) * 60;
        const smokeH = 80 * cp;
        c.globalAlpha = cp * (0.3 - s * 0.02);
        c.fillStyle = "#331100"; c.shadowBlur = 0;
        c.beginPath();
        c.ellipse(sx, floorY - smokeH / 2, 14 + s * 2, smokeH / 2, 0, 0, Math.PI * 2);
        c.fill();
      }
      // Volcano eruption in background (starts at t=30)
      if (t >= 30) {
        const volcP = (t - 30) / 30;
        const volcX = atkSX - fighter.facing * 250;
        const volcH = 320 * volcP;
        const volcGrad = c.createLinearGradient(volcX, floorY, volcX, floorY - volcH);
        volcGrad.addColorStop(0, "rgba(255,80,0,0.95)");
        volcGrad.addColorStop(0.35, "rgba(255,50,0,0.75)");
        volcGrad.addColorStop(0.7, "rgba(255,30,0,0.45)");
        volcGrad.addColorStop(1, "rgba(255,10,0,0)");
        c.globalAlpha = volcP; c.fillStyle = volcGrad;
        c.shadowBlur = 60; c.shadowColor = "#ff4400";
        c.beginPath();
        c.moveTo(volcX - 50, floorY);
        c.quadraticCurveTo(volcX - 70, floorY - volcH * 0.5, volcX - 28, floorY - volcH);
        c.lineTo(volcX + 28, floorY - volcH);
        c.quadraticCurveTo(volcX + 70, floorY - volcH * 0.5, volcX + 50, floorY);
        c.closePath(); c.fill();
        // Bright core
        c.globalAlpha = volcP * 0.9; c.fillStyle = "#ffaa00";
        c.shadowBlur = 30; c.shadowColor = "#ffcc00";
        c.beginPath();
        c.moveTo(volcX - 16, floorY);
        c.quadraticCurveTo(volcX - 20, floorY - volcH * 0.5, volcX - 9, floorY - volcH);
        c.lineTo(volcX + 9, floorY - volcH);
        c.quadraticCurveTo(volcX + 20, floorY - volcH * 0.5, volcX + 16, floorY);
        c.closePath(); c.fill();
        // White-hot core
        c.globalAlpha = volcP * 0.8; c.fillStyle = "#ffffff";
        c.beginPath();
        c.moveTo(volcX - 5, floorY); c.lineTo(volcX - 3, floorY - volcH * 0.6);
        c.lineTo(volcX + 3, floorY - volcH * 0.6); c.lineTo(volcX + 5, floorY);
        c.closePath(); c.fill();
        // Eruption top burst
        c.globalAlpha = volcP * 0.7; c.fillStyle = "#ff6600";
        c.shadowBlur = 50; c.shadowColor = "#ff4400";
        c.beginPath(); c.arc(volcX, floorY - volcH, 35 * volcP, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    }

    // ── PHASE 1 (60-120f): Spear SLAMS ground — fiery shockwave erupts ──────
    if (t >= 60 && t < 120) {
      const sp = (t - 60) / 60;
      drawBackground(); drawFighter(opponent); drawFighter(fighter);
      c.save();
      // Orange sky tint intensifies
      c.globalAlpha = sp * 0.35;
      c.fillStyle = "#ff2200";
      c.fillRect(0, 0, canvas.width, canvas.height);
      // Spear slam arc (first 20f)
      if (t < 80) {
        const slamP = (t - 60) / 20;
        c.globalAlpha = (1 - slamP) * 0.9;
        c.strokeStyle = "#ff6600"; c.lineWidth = 14; c.lineCap = "round";
        c.shadowBlur = 60; c.shadowColor = "#ff4400";
        c.beginPath();
        c.moveTo(atkSX, fighter.y - 140);
        c.quadraticCurveTo(atkSX + fighter.facing * 60, fighter.y - 60, atkSX, floorY);
        c.stroke();
        c.strokeStyle = "#ffffff"; c.lineWidth = 6; c.shadowBlur = 30;
        c.beginPath();
        c.moveTo(atkSX, fighter.y - 140);
        c.quadraticCurveTo(atkSX + fighter.facing * 60, fighter.y - 60, atkSX, floorY);
        c.stroke();
      }
      // Shockwave rings expanding from impact
      for (let r = 0; r < 5; r++) {
        const rp = Math.max(0, sp * 2.5 - r * 0.4);
        if (rp <= 0) continue;
        c.globalAlpha = (1 - rp) * 0.85;
        c.strokeStyle = r === 0 ? "#ffffff" : r === 1 ? "#ffcc00" : r === 2 ? "#ff6600" : "#ff2200";
        c.lineWidth = 6 - r;
        c.shadowBlur = 30; c.shadowColor = "#ff4400";
        c.beginPath(); c.arc(atkSX, floorY, (60 + r * 50) * rp, 0, Math.PI * 2); c.stroke();
      }
      // Molten lava bursting upward
      for (let l = 0; l < 10; l++) {
        const lAng = -Math.PI / 2 + (l - 5) * 0.28;
        const lLen = (80 + l * 20) * sp;
        const lx = atkSX + Math.cos(lAng) * lLen;
        const ly = floorY + Math.sin(lAng) * lLen;
        c.globalAlpha = sp * (0.7 - l * 0.04);
        c.fillStyle = l % 3 === 0 ? "#ffffff" : l % 3 === 1 ? "#ffaa00" : "#ff4400";
        c.shadowBlur = 20; c.shadowColor = "#ff6600";
        c.beginPath(); c.arc(lx, ly, 6 + l * 1.5, 0, Math.PI * 2); c.fill();
      }
      // Ground crack glow
      c.globalAlpha = sp * 0.9;
      c.fillStyle = "#ff6600"; c.shadowBlur = 50; c.shadowColor = "#ff4400";
      c.beginPath(); c.arc(atkSX, floorY, 30 * sp, 0, Math.PI * 2); c.fill();
      // Flames spiral into sky
      for (let f2 = 0; f2 < 6; f2++) {
        const fAng = (f2 / 6) * Math.PI * 2 + sp * 3;
        const fR = 40 + f2 * 15;
        const fH = 120 * sp;
        c.globalAlpha = sp * (0.6 - f2 * 0.08);
        c.strokeStyle = f2 % 2 === 0 ? "#ff6600" : "#ffaa00";
        c.lineWidth = 4 - f2 * 0.5; c.lineCap = "round";
        c.shadowBlur = 15; c.shadowColor = "#ff4400";
        c.beginPath();
        c.moveTo(atkSX + Math.cos(fAng) * fR, floorY);
        c.quadraticCurveTo(
          atkSX + Math.cos(fAng + 0.5) * fR * 0.7, floorY - fH * 0.5,
          atkSX + Math.cos(fAng + 1.0) * fR * 0.4, floorY - fH
        );
        c.stroke();
      }
      c.restore();
    }

    // 150-210: Spear thrust + spinning combo — fire explosions on each hit
    if (t >= 150 && t < 210) {
      drawBackground(); drawFighter(opponent); drawFighter(fighter);
      const comboPhase = (t - 150) % 20;
      if (comboPhase < 11) {
        const ep = comboPhase / 11;
        c.save();
        c.globalAlpha = (1 - ep) * 0.9; c.fillStyle = "#ffffff";
        c.shadowBlur = 60; c.shadowColor = "#ff6600";
        c.beginPath(); c.arc(defSX, opponent.y - 65, 28 * (1 - ep), 0, Math.PI * 2); c.fill();
        for (let r = 0; r < 4; r++) {
          c.globalAlpha = (1 - ep) * (0.75 - r * 0.18);
          c.strokeStyle = r === 0 ? "#ffffff" : r === 1 ? "#ffcc00" : r === 2 ? "#ff6600" : "#ff2200";
          c.lineWidth = 5 - r; c.shadowBlur = 25; c.shadowColor = "#ff6600";
          c.beginPath(); c.arc(defSX, opponent.y - 65, (22 + r * 22) * (1 - ep * 0.5), 0, Math.PI * 2); c.stroke();
        }
        c.restore();
      }
    }

    // 210-270: Enemy launched up, Red Hot appears above with GIANT MOLTEN SPEAR
    if (t >= 210 && t < 270) {
      const aboveP = (t - 210) / 60;
      const heroAboveY = fighter.y - 210 * aboveP;
      drawBackground(); drawFighter(opponent); drawFighter(fighter);
      c.save();
      const spearSize = aboveP;
      const spearX = atkSX;
      const spearY = heroAboveY - 90;
      const spearGrad2 = c.createLinearGradient(spearX, spearY + 130, spearX, spearY - 90);
      spearGrad2.addColorStop(0, "#ff2200"); spearGrad2.addColorStop(0.4, "#ff6600");
      spearGrad2.addColorStop(0.8, "#ffaa00"); spearGrad2.addColorStop(1, "#ffffff");
      c.globalAlpha = spearSize * 0.92; c.fillStyle = spearGrad2;
      c.shadowBlur = 60; c.shadowColor = "#ff4400";
      c.fillRect(spearX - 9 * spearSize, spearY - 90 * spearSize, 18 * spearSize, 220 * spearSize);
      c.beginPath();
      c.moveTo(spearX, spearY - 90 * spearSize - 50 * spearSize);
      c.lineTo(spearX - 18 * spearSize, spearY - 90 * spearSize);
      c.lineTo(spearX + 18 * spearSize, spearY - 90 * spearSize);
      c.closePath(); c.fill();
      for (let r = 0; r < 4; r++) {
        c.globalAlpha = spearSize * (0.55 - r * 0.12);
        c.strokeStyle = r === 0 ? "#ffffff" : r === 1 ? "#ffcc00" : r === 2 ? "#ff6600" : "#ff4400";
        c.lineWidth = 4; c.shadowBlur = 22; c.shadowColor = "#ff6600";
        c.beginPath();
        c.ellipse(spearX, spearY, (35 + r * 22) * spearSize, (14 + r * 9) * spearSize, t * 0.055, 0, Math.PI * 2);
        c.stroke();
      }
      c.restore();
    }

    // 270-300: HURL SPEAR DOWN — gigantic volcanic explosion covers screen
    if (t >= 270 && t < 300) {
      const hurlP = (t - 270) / 30;
      const impactP = Math.max(0, (t - 282) / 18);
      drawBackground(); drawFighter(opponent); drawFighter(fighter);
      c.save();
      if (hurlP < 0.45) {
        const fallP = hurlP / 0.45;
        const fallGrad = c.createLinearGradient(defSX, 0, defSX, opponent.y - 65);
        fallGrad.addColorStop(0, "rgba(255,200,0,0)");
        fallGrad.addColorStop(0.7, "rgba(255,100,0,0.75)");
        fallGrad.addColorStop(1, "#ffffff");
        c.globalAlpha = fallP * 0.95; c.fillStyle = fallGrad;
        c.shadowBlur = 50; c.shadowColor = "#ff4400";
        c.fillRect(defSX - 12, 0, 24, opponent.y - 65);
      }
      if (impactP > 0) {
        c.globalAlpha = impactP * 0.4; c.fillStyle = "#ff2200";
        c.fillRect(0, 0, canvas.width, canvas.height);
        for (let r = 0; r < 7; r++) {
          const rp = Math.min(1, impactP * 3.5 - r * 0.38);
          if (rp <= 0) continue;
          c.globalAlpha = (1 - impactP * 0.45) * (0.95 - r * 0.11);
          c.fillStyle = r === 0 ? "#ffffff" : r === 1 ? "#ffee00" : r === 2 ? "#ffaa00" : r === 3 ? "#ff6600" : r === 4 ? "#ff2200" : "#aa1100";
          c.shadowBlur = 80; c.shadowColor = "#ff4400";
          c.beginPath(); c.arc(defSX, opponent.y - 50, (70 + r * 75) * rp, 0, Math.PI * 2); c.fill();
        }
        c.globalAlpha = impactP * 0.7; c.strokeStyle = "#ffaa00"; c.lineWidth = 6;
        c.shadowBlur = 30; c.shadowColor = "#ff6600";
        c.beginPath(); c.arc(defSX, opponent.y - 50, 200 * impactP, 0, Math.PI * 2); c.stroke();
        c.strokeStyle = "#ffffff"; c.lineWidth = 4;
        c.beginPath(); c.arc(defSX, opponent.y - 50, 300 * impactP, 0, Math.PI * 2); c.stroke();
      }
      c.restore();
    }

    // 300-360: Lava pools cover arena — aftermath + voice line
    if (t >= 300 && t < 360) {
      const afterP = 1 - (t - 300) / 60;
      drawBackground(); drawFighter(opponent); drawFighter(fighter);
      c.save();
      c.globalAlpha = afterP * 0.18; c.fillStyle = "#ff2200";
      c.fillRect(0, 0, canvas.width, canvas.height);
      if (t >= 305 && t < 355) {
        const va = t < 315 ? (t - 305) / 10 : 1 - (t - 340) / 15;
        if (va > 0) {
          c.globalAlpha = Math.max(0, va);
          c.textAlign = "center"; c.textBaseline = "middle";
          c.font = "bold 30px 'Press Start 2P'";
          c.shadowBlur = 28; c.shadowColor = "#ff4400"; c.fillStyle = "#ff6600";
          c.fillText("Burn with the world", canvas.width / 2, canvas.height / 2 + 80);
          c.shadowBlur = 12; c.shadowColor = "#ffffff"; c.fillStyle = "#ffffff";
          c.font = "bold 28px 'Press Start 2P'";
          c.fillText("Burn with the world", canvas.width / 2, canvas.height / 2 + 80);
          c.shadowBlur = 28; c.shadowColor = "#ff4400"; c.fillStyle = "#ff6600";
          c.font = "bold 30px 'Press Start 2P'";
          c.fillText("that created me.", canvas.width / 2, canvas.height / 2 + 116);
          c.shadowBlur = 12; c.shadowColor = "#ffffff"; c.fillStyle = "#ffffff";
          c.font = "bold 28px 'Press Start 2P'";
          c.fillText("that created me.", canvas.width / 2, canvas.height / 2 + 116);
        }
      }
      c.restore();
    }
  }

  c.restore();
}

function drawComboCounters() {
  const drawCombo = (fighter, align) => {
    const alpha = Math.min(1, fighter.comboDisplayTimer / 20);
    const label = `${fighter.comboCount} HIT COMBO!`;
    
    // Position under the health/dash bars (roughly 100px from top)
    const textY = 110;
    
    // Position left for blue (P1), right for red (P2)
    let sx, comboColor;
    if (align === "left") {
      sx = 50;
      comboColor = "#4de6ff"; // Blue character color
    } else {
      sx = canvas.width - 50;
      comboColor = "#ff3f8f"; // Red character color
    }

    c.save();
    c.globalAlpha = alpha;
    c.font = "24px 'Press Start 2P', 'Pixelify Sans', monospace";
    c.fillStyle = comboColor;
    c.shadowBlur = 10;
    c.shadowColor = comboColor;
    c.textAlign = align;
    c.textBaseline = "top";
    c.fillText(label, sx, textY);
    c.restore();
  };

  if (blue.comboCount > 1 && blue.comboDisplayTimer > 0) {
    drawCombo(blue, "left");
  }

  if (red.comboCount > 1 && red.comboDisplayTimer > 0) {
    drawCombo(red, "right");
  }
}

window.addEventListener("keydown", (event) => {
  if (pendingControlBinding) {
    event.preventDefault();
    const nextKey = normalizeInputKey(event);
    config.fighters[pendingControlBinding.fighter].controls[pendingControlBinding.control] = nextKey;
    pendingControlBinding = null;
    updateControlButtons();
    saveControls();
    return;
  }

  if (!gameStarted) {
    return;
  }
  const normalizedKey = normalizeInputKey(event);
  keyState[normalizedKey] = true;
  keyState[event.code] = true;
  keyState[event.key] = true;
  if (event.key && typeof event.key === "string") {
    keyState[event.key.toLowerCase()] = true;
  }

  if (matchesInputKey(event, blueConfig.controls.jump)) {
    tryJump(blue);
  }

  if (matchesInputKey(event, redConfig.controls.jump)) {
    tryJump(red);
  }

  if (matchesInputKey(event, blueConfig.controls.attack)) {
    // Check for Neural Link Follow-Up
    if (blue.neuralLinkReady && blue.renderStyle === "hero") {
      triggerNeuralLink(blue, red);
    } else {
      attack(blue, red);
    }
  }

  if (matchesInputKey(event, redConfig.controls.attack)) {
    // Check for Neural Link Follow-Up
    if (red.neuralLinkReady && red.renderStyle === "hero") {
      triggerNeuralLink(red, blue);
    } else {
      attack(red, blue);
    }
  }

  if (matchesInputKey(event, blueConfig.controls.dash)) {
    tryDash(blue);
  }

  // P1 Charge Ultimate (Left Shift)
  if (event.code === "ShiftLeft" && !blue.isCharging && !blue.ultimateCutscene) {
    blue.isCharging = true;
    blue.chargingTimer = 0;
  }

  if (event.key === "x" || event.key === "X") {
    triggerUltimate(blue, red);
  }

  if (event.key === "q" || event.key === "Q") {
    trySpecialMove2(blue, red);
  }
  
  if (event.key === "c" || event.key === "C") {
    fireRangedAttack(blue, red);
  }

  if (matchesInputKey(event, redConfig.controls.dash)) {
    tryDash(red);
  }

  // P2 Charge Ultimate (Enter)
  if (event.code === "Enter" && !red.isCharging && !red.ultimateCutscene) {
    red.isCharging = true;
    red.chargingTimer = 0;
  }

  if (event.key === "Control" || event.code === "ControlLeft" || event.code === "ControlRight") {
    triggerUltimate(red, blue);
  }

  if (event.key === "\\" || event.code === "Backslash" || event.code === "IntlBackslash") {
    trySpecialMove2(red, blue);
  }
  
  if (event.key === "." || event.key === ">") {
    fireRangedAttack(red, blue);
  }
});

window.addEventListener("keyup", (event) => {
  if (!gameStarted) {
    return;
  }
  const normalizedKey = normalizeInputKey(event);
  keyState[normalizedKey] = false;
  keyState[event.code] = false;
  keyState[event.key] = false;
  if (event.key && typeof event.key === "string") {
    keyState[event.key.toLowerCase()] = false;
  }
  
  // Stop charging when key is released
  if (event.code === "ShiftLeft") {
    blue.isCharging = false;
  }
  if (event.code === "Enter") {
    red.isCharging = false;
  }
});

// load saved controls from localStorage
(function loadSavedControls() {
  const saved = localStorage.getItem("gameControls");
  if (!saved) return;
  try {
    const parsed = JSON.parse(saved);
    for (const fighter of ["blue", "red"]) {
      if (parsed[fighter]) {
        Object.assign(config.fighters[fighter].controls, parsed[fighter]);
      }
    }
  } catch (e) {}
})();

function saveControls() {
  const data = {
    blue: { ...config.fighters.blue.controls },
    red: { ...config.fighters.red.controls }
  };
  localStorage.setItem("gameControls", JSON.stringify(data));
}

function updateAudioButtons() {
  if (musicToggle) {
    musicToggle.textContent = musicEnabled ? "On" : "Off";
    musicToggle.classList.toggle("off", !musicEnabled);
  }
  if (soundToggle) {
    soundToggle.textContent = soundEnabled ? "On" : "Off";
    soundToggle.classList.toggle("off", !soundEnabled);
  }
  // Also update pause menu toggles if present (use DOM lookup to avoid TDZ)
  const pm = document.getElementById('pauseMusicToggle');
  const ps = document.getElementById('pauseSoundToggle');
  if (pm) {
    pm.textContent = musicEnabled ? "On" : "Off";
    pm.classList.toggle("off", !musicEnabled);
  }
  if (ps) {
    ps.textContent = soundEnabled ? "On" : "Off";
    ps.classList.toggle("off", !soundEnabled);
  }
}

updateHud();
setMenuView("title");
updateControlButtons();
updateAudioButtons();
updateCurrencyDisplay();
statusText.textContent = "Press Start";

function updateMapSelection() {
  for (const option of mapOptions) {
    const mapId = option.dataset.map;
    option.classList.toggle("selected", mapId === selectedMap);
    const def = maps[mapId];
    if (def?.previewAccent) {
      option.style.setProperty("--preview-accent", def.previewAccent);
    }
  }
}

function selectMap(mapId) {
  if (!maps[mapId]) {
    mapId = "arena";
  }
  selectedMap = mapId;
  bgDirty = true;
  updateMapSelection();
  localStorage.setItem("selectedMap", mapId);
  if (typeof window.setSelectedMap === "function") {
    window.setSelectedMap(mapId);
  }
  if (!isLavaStageMap()) {
    stopVolcanoMusic();
  } else if (musicEnabled && gameStarted) {
    maybeStartLavaStageMusic();
  }
}

// Load saved map
const savedMap = localStorage.getItem("selectedMap");
if (savedMap && maps[savedMap]) {
  selectedMap = savedMap;
  updateMapSelection();
} else if (savedMap) {
  localStorage.removeItem("selectedMap");
}
if (typeof window.setSelectedMap === "function") {
  window.setSelectedMap(selectedMap);
}

function startGame() {
  setMenuView("title");
  try { initAudioContext(); } catch(e) {}
  try { preloadVoices(); } catch(e) {}
  updateAudioButtons();
}

startButton.addEventListener("click", startMatch);
playButton.addEventListener("click", startMatch);
mapsButton.addEventListener("click", () => setMenuView("maps"));
shopButton.addEventListener("click", () => setMenuView("shop"));
settingsButton.addEventListener("click", () => setMenuView("settings"));

// Export game functions to window for global access
window.startMatch = startMatch;
window.startGame = startGame;
window.updateAudioButtons = updateAudioButtons;

// Unified Spectrum Clash hub buttons.
const versusButton = document.getElementById("versusButton");
const trainingButton = document.getElementById("trainingButton");
const spectrumLabButton = document.getElementById("spectrumLabButton");
const optionsMenuButton = document.getElementById("optionsMenuButton");
const titleExitButton = document.getElementById("titleExitButton");
if (versusButton) {
  versusButton.addEventListener("click", startMatch);
}
if (trainingButton) {
  trainingButton.addEventListener("click", () => setMenuView("maps"));
}
if (spectrumLabButton) {
  spectrumLabButton.addEventListener("click", () => setMenuView("shop"));
}
if (optionsMenuButton) {
  optionsMenuButton.addEventListener("click", () => setMenuView("settings"));
}
if (titleExitButton) {
  titleExitButton.addEventListener("click", requestExit);
}

// Legacy hidden main menu buttons
const exitButton = document.getElementById("exitButton");
if (exitButton) {
  exitButton.addEventListener("click", requestExit);
}
const playButton2 = document.getElementById("playButton2");
if (playButton2) {
  playButton2.addEventListener("click", startMatch);
}
musicToggle.addEventListener("click", () => {
  musicEnabled = !musicEnabled;
  updateAudioButtons();
  
  // Stop music if disabled
  if (!musicEnabled) {
    stopVolcanoMusic();
  } else {
    maybeStartLavaStageMusic();
  }
});
soundToggle.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  updateAudioButtons();
});
for (const button of controlButtons) {
  button.addEventListener("click", () => {
    pendingControlBinding = {
      fighter: button.dataset.fighter,
      control: button.dataset.control
    };
    updateControlButtons();
  });
}
for (const button of backButtons) {
  button.addEventListener("click", () => {
    pendingControlBinding = null;
    updateControlButtons();
    setMenuView(button.dataset.back || "main");
  });
}
for (const option of mapOptions) {
  option.addEventListener("click", () => {
    selectMap(option.dataset.map);
  });
}

// -- VICTORY SCREEN -----------------------------------------------------------
document.getElementById("victoryRematch").addEventListener("click", () => {
  const screen = document.getElementById("victoryScreen");
  screen.classList.add("hidden");
  // Reset card animation so it pops again next time
  const card = screen.querySelector(".victory-card");
  card.style.animation = "none";
  requestAnimationFrame(() => { card.style.animation = ""; });
  blueWins = 0;
  redWins = 0;
  currentRound = 1;
  gameStarted = true;
  resetRound("Fight!");
  updateHud();
  maybeStartLavaStageMusic();
});

// -- PAUSE SYSTEM -------------------------------------------------------------
const pauseMenu    = document.getElementById("pauseMenu");
const pauseButton  = document.getElementById("pauseButton");
const pauseResume  = document.getElementById("pauseResume");
const pauseMainMenu = document.getElementById("pauseMainMenu");
const pauseMusicToggle    = document.getElementById("pauseMusicToggle");
const pauseSoundToggle    = document.getElementById("pauseSoundToggle");
const pauseParticlesToggle = document.getElementById("pauseParticlesToggle");

function openPause() {
  if (!gameStarted) return;
  gamePaused = true;
  pauseMenu.classList.remove("hidden");
  pauseButton.textContent = "▶"; // Change to play icon when paused
  stopVolcanoMusic();
  updatePauseButtons();
}

function closePause() {
  gamePaused = false;
  pauseMenu.classList.add("hidden");
  pauseButton.textContent = "⏸"; // Change back to pause icon when resumed
  lastTime = performance.now(); // reset to now so dt doesn't spike on first resumed frame
  maybeStartLavaStageMusic();
}

function updatePauseButtons() {
  pauseMusicToggle.textContent = musicEnabled ? "On" : "Off";
  pauseMusicToggle.classList.toggle("off", !musicEnabled);
  pauseSoundToggle.textContent = soundEnabled ? "On" : "Off";
  pauseSoundToggle.classList.toggle("off", !soundEnabled);
  const labels = { full: "Full", low: "Low", off: "Off" };
  pauseParticlesToggle.textContent = labels[particleLevel];
  pauseParticlesToggle.classList.toggle("off", particleLevel === "off");
}

pauseButton.addEventListener("click", openPause);

pauseResume.addEventListener("click", closePause);

pauseMusicToggle.addEventListener("click", () => {
  musicEnabled = !musicEnabled;
  updateAudioButtons();
  updatePauseButtons();
});

pauseSoundToggle.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  updateAudioButtons();
  updatePauseButtons();
});

pauseParticlesToggle.addEventListener("click", () => {
  if (particleLevel === "full") particleLevel = "low";
  else if (particleLevel === "low") particleLevel = "off";
  else particleLevel = "full";
  updatePauseButtons();
});

pauseMainMenu.addEventListener("click", () => {
  gamePaused = false;
  gameStarted = false;
  animationStarted = false;
  matchGeneration += 1;
  cancelPendingRoundEnd();
  ultimateQueueDelay = 0;
  ultimateQueueNext = null;
  pauseMenu.classList.add("hidden");
  stopVolcanoMusic();
  // Reset game state
  currentRound = 1;
  ultimateQueue = [];
  ultimateActive = false;
  while (hitParticles.length) releaseParticle(hitParticles.pop());
  while (ambientParticles.length) releaseParticle(ambientParticles.pop());
  projectiles.length = 0;
  startScreen.classList.remove("hidden");
  document.querySelector(".shell").style.visibility = "hidden";
  setMenuView("title");
  updateHud();
});

// Escape key also toggles pause
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && gameStarted) {
    if (gamePaused) closePause();
    else openPause();
  }
});

// Character preview rendering
function renderCharacterPreview(canvasId, fighterConfig, renderStyle) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  
  // Clear canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Create a temporary fighter for preview (adjusted for larger canvas to show full body)
  const previewFighter = {
    x: 70,
    y: 155,
    facing: 1,
    renderStyle: renderStyle,
    hoverHeight: fighterConfig.hoverHeight || 0,
    color: renderStyle === "hero" ? "#42ddff" : renderStyle === "knight" ? "#ff4d6d" : renderStyle === "redhoot" ? "#ff5500" : "#b366ff",
    accent: renderStyle === "hero" ? "#dffbff" : renderStyle === "knight" ? "#ffe0e6" : renderStyle === "redhoot" ? "#ffaa00" : "#d4b3ff",
    hitFlash: 0,
    attackTimer: 0,
    dashPose: null,
    rangedAttackPose: false
  };
  
  // Draw background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bgGrad.addColorStop(0, "rgba(10, 15, 20, 0.8)");
  bgGrad.addColorStop(1, "rgba(5, 8, 12, 0.9)");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Draw floor line (adjusted for larger canvas)
  ctx.strokeStyle = "rgba(255, 255, 255, 0.15)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 157);
  ctx.lineTo(canvas.width, 157);
  ctx.stroke();
  
  // Draw shadow
  const design = getDesign(previewFighter);
  const hoverOffset = renderStyle === "hero"
    ? previewFighter.hoverHeight + Math.sin(performance.now() / 180) * 5
    : 0;
  
  ctx.save();
  ctx.fillStyle = "rgba(0, 0, 0, 0.3)";
  ctx.beginPath();
  ctx.ellipse(previewFighter.x, 163, design.shadowWidth, design.shadowHeight, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  
  // Draw the fighter
  const base = previewFighter.color;
  const isHero = renderStyle === "hero";
  const isKnight = renderStyle === "knight";
  
  ctx.save();
  ctx.translate(Math.round(previewFighter.x), Math.round(previewFighter.y - hoverOffset));
  if (isHero) {
    ctx.scale(1.1, 1.1);
  }
  ctx.shadowBlur = 0; // Disabled for performance
  ctx.shadowColor = previewFighter.color;
  
  // Draw cape for hero
  if (isHero) {
    const cape = design.cape;
    const hair = design.hair;
    const now  = performance.now();
    ctx.save();
    ctx.scale(previewFighter.facing, 1);

    // Outer glow layer
    ctx.globalAlpha = 0.25;
    ctx.shadowBlur = 30; ctx.shadowColor = "#42ddff";
    ctx.fillStyle = "#42ddff";
    ctx.beginPath();
    ctx.moveTo(cape.startX - 6, cape.startY);
    ctx.quadraticCurveTo(cape.controlX - 10, cape.controlY, cape.endX - 16, cape.endY + 6);
    ctx.quadraticCurveTo(cape.tailControlX - 4, cape.tailControlY, cape.tailEndX + 4, cape.tailEndY);
    ctx.closePath(); ctx.fill();

    // Mid glow layer
    ctx.globalAlpha = 0.55;
    ctx.shadowBlur = 18; ctx.shadowColor = "#42ddff";
    ctx.fillStyle = "#72f2ff";
    ctx.beginPath();
    ctx.moveTo(cape.startX, cape.startY);
    ctx.quadraticCurveTo(cape.controlX, cape.controlY, cape.endX - 10, cape.endY);
    ctx.quadraticCurveTo(cape.tailControlX - 2, cape.tailControlY, cape.tailEndX, cape.tailEndY);
    ctx.closePath(); ctx.fill();

    // Bright inner edge
    ctx.globalAlpha = 0.85;
    ctx.shadowBlur = 12; ctx.shadowColor = "#ffffff";
    ctx.strokeStyle = "#b8f8ff"; ctx.lineWidth = 2.5; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cape.startX, cape.startY);
    ctx.quadraticCurveTo(cape.controlX, cape.controlY, cape.endX - 10, cape.endY);
    ctx.stroke();

    // Hair
    if (hair) {
      ctx.shadowBlur = 10; ctx.shadowColor = hair.glowColor;
      hair.strands.forEach(strand => {
        const grad = ctx.createLinearGradient(strand.x, strand.startY, strand.x, strand.endY);
        grad.addColorStop(0, hair.glowColor);
        grad.addColorStop(0.5, hair.color);
        grad.addColorStop(1, "rgba(66,221,255,0)");
        ctx.fillStyle = grad; ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.moveTo(strand.x - strand.width / 2, strand.startY);
        ctx.quadraticCurveTo(strand.x - strand.width / 2, (strand.startY + strand.endY) / 2, strand.x - strand.width / 2, strand.endY);
        ctx.lineTo(strand.x + strand.width / 2, strand.endY);
        ctx.quadraticCurveTo(strand.x + strand.width / 2, (strand.startY + strand.endY) / 2, strand.x + strand.width / 2, strand.startY);
        ctx.closePath(); ctx.fill();
      });
    }

    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    ctx.restore();
  }
  
  // Draw limbs (glow) — only for hero/knight/shadow
  const isRedhootPreview = renderStyle === "redhoot";
  ctx.globalAlpha = 0.28;
  ctx.strokeStyle = previewFighter.color;
  ctx.fillStyle = previewFighter.color;
  ctx.lineCap = "round";
  ctx.lineWidth = isHero ? 20 : isKnight ? 18 : 18;
  
  const frontArmX = isHero ? 12 : 20;
  const backArmX = isHero ? -12 : 12;
  const armOriginY = isHero ? -50 : isKnight ? -52 : -44;
  const frontHipX = isHero ? 11 : 13;
  const backHipX = isHero ? -11 : -13;
  const hipOriginY = isHero ? -10 : isKnight ? -6 : -8;
  const frontHandX = isHero ? 26 : 22;
  const frontHandY = isHero ? -28 : -34;
  const backHandX = isHero ? -26 : 10;
  const backHandY = isHero ? -28 : -36;
  const frontFootX = isHero ? 10 : 16;
  const frontFootY = isHero ? 30 : 20;
  const backFootX = isHero ? -10 : -16;
  const backFootY = isHero ? 34 : 20;

  if (!isRedhootPreview) {
    ctx.beginPath();
    ctx.moveTo(backHipX, hipOriginY);
    ctx.lineTo(backFootX, backFootY);
    ctx.moveTo(frontHipX, hipOriginY);
    ctx.lineTo(frontFootX, frontFootY);
    ctx.stroke();
    
    if (isHero) {
      ctx.beginPath();
      ctx.moveTo(backArmX, armOriginY);
      ctx.lineTo(backHandX, backHandY);
      ctx.moveTo(frontArmX, armOriginY);
      ctx.lineTo(frontHandX, frontHandY);
      ctx.stroke();
    }
    
    ctx.beginPath();
    ctx.roundRect(design.glowBody.x, design.glowBody.y, design.glowBody.width, design.glowBody.height, design.glowBody.radius);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(design.glowHead.x, design.glowHead.y, design.glowHead.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  
  ctx.globalAlpha = 1;
  
  // Draw solid limbs — only for hero/knight/shadow
  ctx.strokeStyle = base;
  ctx.fillStyle = base;
  ctx.lineWidth = isHero ? 13 : isKnight ? 12 : 11;
  if (!isRedhootPreview) {
    ctx.beginPath();
    ctx.moveTo(backHipX, hipOriginY);
    ctx.lineTo(backFootX, backFootY);
    ctx.moveTo(frontHipX, hipOriginY);
    ctx.lineTo(frontFootX, frontFootY);
    ctx.stroke();
    
    ctx.lineWidth = isHero ? 14 : isKnight ? 13 : 12;
    ctx.beginPath();
    ctx.moveTo(backArmX, armOriginY);
    ctx.lineTo(backHandX, backHandY);
    ctx.moveTo(frontArmX, armOriginY);
    ctx.lineTo(frontHandX, frontHandY);
    ctx.stroke();
  }
  
  // Draw hands
  if (isHero) {
    ctx.fillStyle = "#ffffff";
    ctx.shadowBlur = 16;
    ctx.shadowColor = "#72d4ff";
    ctx.beginPath();
    ctx.arc(frontHandX, frontHandY, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(backHandX, backHandY, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  } else if (isKnight) {
    ctx.arc(frontHandX, frontHandY, design.gauntlets.radius + 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(backHandX, backHandY, design.gauntlets.radius + 1, 0, Math.PI * 2);
    ctx.fill();
  }
  
  // Draw body
  if (isKnight) {
    const kd = design;

    // ── Pauldrons ──────────────────────────────────────────────────────────
    ctx.fillStyle = kd.armorMid;
    ctx.shadowBlur = 8; ctx.shadowColor = kd.armorRim;
    ctx.beginPath(); ctx.arc(kd.pauldrons.left.x,  kd.pauldrons.left.y,  kd.pauldrons.left.radius,  0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(kd.pauldrons.right.x, kd.pauldrons.right.y, kd.pauldrons.right.radius, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;

    // ── Body / breastplate ─────────────────────────────────────────────────
    ctx.fillStyle = kd.armorDark;
    ctx.beginPath(); ctx.roundRect(kd.body.x, kd.body.y, kd.body.width, kd.body.height, kd.body.radius); ctx.fill();
    ctx.fillStyle = kd.armorMid;
    ctx.beginPath(); ctx.roundRect(kd.body.x + 4, kd.body.y + 4, kd.body.width - 8, kd.body.height - 8, 8); ctx.fill();
    // Center ridge
    ctx.strokeStyle = kd.armorRim; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, kd.body.y + 6); ctx.lineTo(0, kd.body.y + kd.body.height - 8); ctx.stroke();

    // ── Fauld plates ──────────────────────────────────────────────────────
    ctx.fillStyle = kd.armorDark;
    for (const plate of kd.fauld) {
      ctx.beginPath(); ctx.roundRect(plate.x, plate.y, plate.width, plate.height, plate.radius); ctx.fill();
    }

    // ── Tassets ────────────────────────────────────────────────────────────
    ctx.fillStyle = kd.armorDark;
    ctx.beginPath();
    ctx.moveTo(kd.tassets.left[0][0], kd.tassets.left[0][1]);
    for (const p of kd.tassets.left.slice(1)) ctx.lineTo(p[0], p[1]);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(kd.tassets.right[0][0], kd.tassets.right[0][1]);
    for (const p of kd.tassets.right.slice(1)) ctx.lineTo(p[0], p[1]);
    ctx.closePath(); ctx.fill();

    // ── Greaves ────────────────────────────────────────────────────────────
    ctx.fillStyle = kd.armorMid;
    ctx.beginPath(); ctx.roundRect(kd.greaves.left.x,  kd.greaves.left.y,  kd.greaves.left.width,  kd.greaves.left.height,  kd.greaves.left.radius);  ctx.fill();
    ctx.beginPath(); ctx.roundRect(kd.greaves.right.x, kd.greaves.right.y, kd.greaves.right.width, kd.greaves.right.height, kd.greaves.right.radius); ctx.fill();

    // ── Sabatons ───────────────────────────────────────────────────────────
    ctx.fillStyle = kd.armorDark;
    ctx.beginPath(); ctx.roundRect(kd.sabatons.left.x,  kd.sabatons.left.y,  kd.sabatons.left.width,  kd.sabatons.left.height,  3); ctx.fill();
    ctx.beginPath(); ctx.roundRect(kd.sabatons.right.x, kd.sabatons.right.y, kd.sabatons.right.width, kd.sabatons.right.height, 3); ctx.fill();

    // ── Helm ───────────────────────────────────────────────────────────────
    const hm = kd.helm;
    ctx.fillStyle = kd.armorDark;
    ctx.beginPath(); ctx.arc(hm.dome.x, hm.dome.y, hm.dome.radius, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(hm.topPlate.x, hm.topPlate.y, hm.topPlate.width, hm.topPlate.height);
    // Visor
    ctx.fillStyle = "#0a0002";
    ctx.beginPath(); ctx.roundRect(hm.visor.x, hm.visor.y, hm.visor.width, hm.visor.height, hm.visor.radius); ctx.fill();
    // Eye slit glow
    ctx.fillStyle = kd.eyeGlow.color;
    ctx.shadowBlur = 12; ctx.shadowColor = kd.eyeGlow.glowColor;
    ctx.beginPath(); ctx.roundRect(-hm.slitW / 2, hm.slitY - hm.slitH / 2, hm.slitW, hm.slitH, 2); ctx.fill();
    ctx.shadowBlur = 0;
    // Cheek plates
    ctx.fillStyle = kd.armorDark;
    ctx.beginPath(); ctx.roundRect(hm.cheekL.x, hm.cheekL.y, hm.cheekL.width, hm.cheekL.height, 3); ctx.fill();
    ctx.beginPath(); ctx.roundRect(hm.cheekR.x, hm.cheekR.y, hm.cheekR.width, hm.cheekR.height, 3); ctx.fill();

    // ── Gauntlets ──────────────────────────────────────────────────────────
    ctx.fillStyle = kd.gauntlets.color;
    ctx.shadowBlur = 6; ctx.shadowColor = kd.armorRim;
    ctx.beginPath(); ctx.arc(-26, -28, kd.gauntlets.radius, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc( 26, -28, kd.gauntlets.radius, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;

    // ── Armor rim highlights ───────────────────────────────────────────────
    ctx.strokeStyle = kd.armorRim; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.5;
    ctx.beginPath(); ctx.roundRect(kd.body.x, kd.body.y, kd.body.width, kd.body.height, kd.body.radius); ctx.stroke();
    ctx.globalAlpha = 1;

  } else if (renderStyle === "shadow") {
    // ── Shadow Brawler preview — Living Darkness ──────────────────────────
    const pvNow = performance.now();
    const pvT   = pvNow / 200;

    // Void aura ring
    ctx.save();
    ctx.globalAlpha = 0.28;
    ctx.strokeStyle = "#5500bb";
    ctx.lineWidth = 6;
    ctx.shadowBlur = 20;
    ctx.shadowColor = "#7700ff";
    ctx.beginPath();
    ctx.ellipse(0, -50, 30, 56, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.restore();

    // Void cloak
    const pvCs = Math.sin(pvT * 0.9) * 5;
    ctx.save();
    // Glow
    ctx.globalAlpha = 0.28;
    ctx.shadowBlur = 18;
    ctx.shadowColor = "#9933ff";
    ctx.fillStyle = "#7700ff";
    ctx.beginPath();
    ctx.moveTo(-16, -74);
    ctx.bezierCurveTo(-30, -52 + pvCs, -44, -6, -36, 28 + pvCs);
    ctx.lineTo(-20, 36); ctx.lineTo(-6, 20); ctx.lineTo(0, 32);
    ctx.lineTo(6, 18);   ctx.lineTo(20, 34); ctx.lineTo(16, -74);
    ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
    // Main cloak
    ctx.globalAlpha = 0.94;
    ctx.fillStyle = "#07000f";
    ctx.beginPath();
    ctx.moveTo(-16, -74);
    ctx.bezierCurveTo(-28, -50 + pvCs, -40, -4, -32, 26 + pvCs);
    ctx.lineTo(-18, 34); ctx.lineTo(-5, 18); ctx.lineTo(0, 30);
    ctx.lineTo(5, 16);   ctx.lineTo(18, 32); ctx.lineTo(16, -74);
    ctx.closePath(); ctx.fill();
    // Hood cowl
    ctx.globalAlpha = 0.96;
    ctx.fillStyle = "#06000e";
    ctx.beginPath();
    ctx.moveTo(16, -76);
    ctx.bezierCurveTo(22, -88, 20, -114, 0, -116);
    ctx.bezierCurveTo(-20, -114, -22, -88, -16, -76);
    ctx.closePath(); ctx.fill();
    // Hood inner shadow
    ctx.globalAlpha = 0.82;
    ctx.fillStyle = "#030008";
    ctx.beginPath();
    ctx.moveTo(13, -78);
    ctx.bezierCurveTo(18, -90, 16, -110, 0, -112);
    ctx.bezierCurveTo(-16, -110, -18, -90, -13, -78);
    ctx.closePath(); ctx.fill();
    // Rim
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = "#6600cc";
    ctx.lineWidth = 1.5;
    ctx.shadowBlur = 6; ctx.shadowColor = "#9933ff";
    ctx.beginPath();
    ctx.moveTo(14, -78);
    ctx.bezierCurveTo(20, -90, 18, -112, 0, -114);
    ctx.bezierCurveTo(-18, -112, -20, -90, -14, -78);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.restore();

    // Back arm
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = "#2a0050"; ctx.lineWidth = 16; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(10, -44); ctx.lineTo(16, -34); ctx.stroke();
    // Back leg
    ctx.lineWidth = 18;
    ctx.beginPath(); ctx.moveTo(-13, -8); ctx.lineTo(-16, 24); ctx.stroke();

    // Body
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#060010";
    // Neck
    ctx.beginPath();
    ctx.roundRect(-6, -84, 12, 14, 4);
    ctx.fill();
    // Body
    ctx.beginPath();
    ctx.roundRect(design.body.x, design.body.y, design.body.width, design.body.height, design.body.radius);
    ctx.fill();
    ctx.globalAlpha = 0.4;
    ctx.strokeStyle = "#5500aa"; ctx.lineWidth = 1.5;
    ctx.shadowBlur = 5; ctx.shadowColor = "#9933ff";
    ctx.beginPath();
    ctx.roundRect(design.body.x, design.body.y, design.body.width, design.body.height, design.body.radius);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Chest cracks
    ctx.globalAlpha = 0.8;
    ctx.strokeStyle = "#9933ff"; ctx.lineWidth = 1.2;
    ctx.shadowBlur = 7; ctx.shadowColor = "#cc66ff";
    ctx.beginPath(); ctx.moveTo(-7,-66); ctx.lineTo(-3,-56); ctx.lineTo(-8,-48); ctx.stroke();
    ctx.beginPath(); ctx.moveTo( 7,-64); ctx.lineTo( 3,-54); ctx.lineTo( 6,-46); ctx.stroke();
    ctx.shadowBlur = 0;

    // Front arm
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#2a0050"; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(-10, -44); ctx.lineTo(-18, -34); ctx.stroke();
    // Front leg
    ctx.lineWidth = 18;
    ctx.beginPath(); ctx.moveTo(13, -8); ctx.lineTo(16, 24); ctx.stroke();

    // Void hands
    ctx.fillStyle = "#080014";
    ctx.shadowBlur = 12; ctx.shadowColor = "#7700ff";
    ctx.beginPath(); ctx.arc(-18, -34, 9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(16, -34, 7, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;

    // Head — void orb
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#050010";
    ctx.shadowBlur = 8; ctx.shadowColor = "#7700ff";
    ctx.beginPath();
    ctx.arc(design.head.x, design.head.y, design.head.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = "#9933ff"; ctx.lineWidth = 1.2;
    ctx.shadowBlur = 5; ctx.shadowColor = "#cc66ff";
    ctx.beginPath();
    ctx.arc(design.head.x, design.head.y, design.head.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    // Hood — proper cowl over head
    const pvHR = design.head.radius;
    const pvHx = design.head.x, pvHy = design.head.y;
    // Outer dome
    ctx.globalAlpha = 0.97;
    ctx.fillStyle = "#06000e";
    ctx.shadowBlur = 8; ctx.shadowColor = "#5500aa";
    ctx.beginPath(); ctx.arc(pvHx, pvHy - 2, pvHR + 6, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    // Face opening (shifted right = forward for preview facing right)
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = "#020006";
    ctx.beginPath(); ctx.ellipse(pvHx + 5, pvHy, pvHR * 0.55, pvHR * 0.72, 0, 0, Math.PI * 2); ctx.fill();
    // Hood rim
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = "#6600cc"; ctx.lineWidth = 1.8;
    ctx.shadowBlur = 6; ctx.shadowColor = "#9933ff";
    ctx.beginPath(); ctx.arc(pvHx, pvHy - 2, pvHR + 6, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0;
    // Single forward eye (right side = forward when facing right)
    ctx.fillStyle = "#cc99ff"; ctx.globalAlpha = 0.55;
    ctx.shadowBlur = 14; ctx.shadowColor = "#cc99ff";
    ctx.beginPath(); ctx.arc(8, pvHy, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.globalAlpha = 1;
    ctx.shadowBlur = 12; ctx.shadowColor = "#ffffff";
    ctx.beginPath(); ctx.arc(8, pvHy, 4, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    
  } else if (renderStyle === "redhoot") {
    // Red Hot preview — FULL FIRE BEING
    const rhC2 = design.colors;
    const sp2  = design.spear;
    const pt   = performance.now();
    const lw2  = design.limbs.limbWidth;
    const aOY  = design.limbs.armOriginY;
    const hOY  = design.limbs.hipOriginY;
    const aLen = design.limbs.armLength;
    const lLen = design.limbs.legLength;
    const ft2  = pt / 90;

    // GLOWING FIRE LEGS
    ctx.save();
    ctx.lineCap = "round";
    ctx.shadowBlur = 16;
    ctx.shadowColor = rhC2.fire3;
    
    // Back leg (glowing)
    ctx.globalAlpha = 0.7;
    ctx.strokeStyle = rhC2.fire4; ctx.lineWidth = lw2 + 10;
    ctx.beginPath(); ctx.moveTo(-8, hOY); ctx.lineTo(-10, hOY + lLen); ctx.stroke();
    ctx.strokeStyle = rhC2.fire3; ctx.lineWidth = lw2 + 5;
    ctx.stroke();
    ctx.strokeStyle = rhC2.fire2; ctx.lineWidth = lw2;
    ctx.stroke();
    
    // Front leg (glowing)
    ctx.globalAlpha = 1;
    ctx.strokeStyle = rhC2.fire4; ctx.lineWidth = lw2 + 10;
    ctx.beginPath(); ctx.moveTo(8, hOY); ctx.lineTo(10, hOY + lLen); ctx.stroke();
    ctx.strokeStyle = rhC2.fire3; ctx.lineWidth = lw2 + 5;
    ctx.stroke();
    ctx.strokeStyle = rhC2.fire2; ctx.lineWidth = lw2;
    ctx.stroke();
    ctx.restore();

    // GLOWING FIRE ARM (left)
    ctx.save();
    ctx.lineCap = "round";
    ctx.shadowBlur = 14;
    ctx.shadowColor = rhC2.fire3;
    ctx.strokeStyle = rhC2.fire4; ctx.lineWidth = lw2 + 8;
    ctx.beginPath(); ctx.moveTo(-10, aOY); ctx.lineTo(-16, aOY + aLen); ctx.stroke();
    ctx.strokeStyle = rhC2.fire3; ctx.lineWidth = lw2 + 4;
    ctx.stroke();
    ctx.strokeStyle = rhC2.fire2; ctx.lineWidth = lw2;
    ctx.stroke();
    // Glowing fist
    ctx.fillStyle = rhC2.fire5;
    ctx.shadowBlur = 12;
    ctx.shadowColor = rhC2.fire4;
    ctx.beginPath(); ctx.arc(-16, aOY + aLen, 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // GLOWING FIRE BODY
    ctx.save();
    ctx.shadowBlur = 18;
    ctx.shadowColor = rhC2.fire3;
    // Outer glow
    const bodyGrad2 = ctx.createRadialGradient(0, design.body.y + design.body.height/2, 5, 0, design.body.y + design.body.height/2, design.body.width/2 + 8);
    bodyGrad2.addColorStop(0, rhC2.fire5);
    bodyGrad2.addColorStop(0.5, rhC2.fire3);
    bodyGrad2.addColorStop(1, rhC2.fire2);
    ctx.fillStyle = bodyGrad2;
    ctx.beginPath();
    ctx.roundRect(design.body.x - 3, design.body.y - 3, design.body.width + 6, design.body.height + 6, design.body.radius + 2);
    ctx.fill();
    // Core body
    const bodyCoreGrad2 = ctx.createRadialGradient(0, design.body.y + design.body.height/2, 2, 0, design.body.y + design.body.height/2, design.body.width/2);
    bodyCoreGrad2.addColorStop(0, rhC2.bodyCore);
    bodyCoreGrad2.addColorStop(0.6, rhC2.body);
    bodyCoreGrad2.addColorStop(1, rhC2.secondary);
    ctx.fillStyle = bodyCoreGrad2;
    ctx.beginPath();
    ctx.roundRect(design.body.x, design.body.y, design.body.width, design.body.height, design.body.radius);
    ctx.fill();
    ctx.restore();

    // FIRE SPEAR (vertical, tip up)
    const pGripX = 14 + 6;
    const pGripY = aOY + aLen;
    const pTipX  = pGripX;
    const pTipY  = pGripY - sp2.length * 0.55;
    const pButtX = pGripX;
    const pButtY = pGripY + sp2.length * 0.45;
    ctx.save();
    ctx.shadowBlur = 16; ctx.shadowColor = sp2.glowColor; ctx.lineCap = "round";
    const sg2 = ctx.createLinearGradient(pButtX, pButtY, pTipX, pTipY);
    sg2.addColorStop(0, sp2.shaftColor); sg2.addColorStop(0.7, rhC2.fire3); sg2.addColorStop(1, sp2.tipColor);
    ctx.strokeStyle = sg2; ctx.lineWidth = sp2.shaftWidth;
    ctx.beginPath(); ctx.moveTo(pButtX, pButtY); ctx.lineTo(pTipX, pTipY); ctx.stroke();
    // tip
    ctx.fillStyle = sp2.tipColor; ctx.shadowBlur = 18; ctx.shadowColor = rhC2.fire5;
    ctx.beginPath();
    ctx.moveTo(pTipX, pTipY - sp2.tipLength);
    ctx.lineTo(pTipX - sp2.tipWidth * 0.5, pTipY);
    ctx.lineTo(pTipX, pTipY + sp2.tipLength * 0.3);
    ctx.lineTo(pTipX + sp2.tipWidth * 0.5, pTipY);
    ctx.closePath(); ctx.fill();
    ctx.restore();

    // GLOWING FIRE ARM (right/spear arm)
    ctx.save();
    ctx.lineCap = "round";
    ctx.shadowBlur = 14;
    ctx.shadowColor = rhC2.fire3;
    ctx.strokeStyle = rhC2.fire4; ctx.lineWidth = lw2 + 8;
    ctx.beginPath(); ctx.moveTo(10, aOY); ctx.lineTo(pGripX, pGripY); ctx.stroke();
    ctx.strokeStyle = rhC2.fire3; ctx.lineWidth = lw2 + 4;
    ctx.stroke();
    ctx.strokeStyle = rhC2.fire2; ctx.lineWidth = lw2;
    ctx.stroke();
    // Glowing fist
    ctx.fillStyle = rhC2.fire5; ctx.shadowBlur = 12; ctx.shadowColor = rhC2.fire4;
    ctx.beginPath(); ctx.arc(pGripX, pGripY, 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // FLAME HAIR (animated)
    if (design.flameHair) {
      ctx.save();
      for (const strand of design.flameHair.strands) {
        const waveOffset = Math.sin(ft2 * strand.waveSpeed * 10 + strand.x * 0.1) * strand.waveAmp;
        const hairX = strand.x;
        const hairBaseY = strand.baseY;
        const hairTipY = hairBaseY - strand.height + waveOffset;
        
        for (let p = 0; p < 4; p++) {
          const t2 = p / 3;
          const px = hairX;
          const py = hairBaseY + (hairTipY - hairBaseY) * t2;
          const flicker = Math.sin(ft2 * 2 + p + strand.x) * 0.25 + 0.75;
          ctx.globalAlpha = (0.8 - t2 * 0.4) * flicker;
          ctx.fillStyle = p < 2 ? rhC2.fire5 : rhC2.fire4;
          ctx.shadowBlur = 6;
          ctx.shadowColor = rhC2.fire4;
          ctx.beginPath();
          ctx.arc(px, py, 3 - t2 * 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }

    // FULL FIRE BALL HEAD
    const hx2 = design.flameHead.x;
    const hy2 = design.flameHead.y;
    
    // Outer flame particles
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const fa = (i / 6) * Math.PI * 2 + ft2 * 0.9;
      const fr = design.flameHead.outerRadius + Math.sin(ft2 * 1.6 + i) * 4;
      const fpx = hx2 + Math.cos(fa) * fr;
      const fpy = hy2 + Math.sin(fa) * fr * 0.72 - Math.abs(Math.sin(ft2 + i)) * 6;
      ctx.globalAlpha = 0.6 + Math.sin(ft2 * 2 + i) * 0.3;
      ctx.fillStyle = i % 3 === 0 ? rhC2.fire5 : i % 3 === 1 ? rhC2.fire4 : rhC2.fire3;
      ctx.shadowBlur = 8;
      ctx.shadowColor = rhC2.fire4;
      ctx.beginPath();
      ctx.arc(fpx, fpy, 3 + Math.sin(ft2 + i) * 1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    
    // Fire ball head (radial gradient)
    ctx.save();
    ctx.shadowBlur = 22;
    ctx.shadowColor = rhC2.fire3;
    const hg2 = ctx.createRadialGradient(hx2, hy2 - 3, 2, hx2, hy2, design.flameHead.midRadius);
    hg2.addColorStop(0, rhC2.fire5);
    hg2.addColorStop(0.3, rhC2.fire4);
    hg2.addColorStop(0.7, rhC2.fire3);
    hg2.addColorStop(1, rhC2.fire2);
    ctx.fillStyle = hg2;
    ctx.beginPath();
    ctx.arc(hx2, hy2, design.flameHead.midRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    
    // Bright core
    ctx.save();
    const coreGrad2 = ctx.createRadialGradient(hx2, hy2 - 2, 0, hx2, hy2, design.flameHead.coreRadius);
    coreGrad2.addColorStop(0, rhC2.fire5);
    coreGrad2.addColorStop(0.5, rhC2.bodyCore);
    coreGrad2.addColorStop(1, rhC2.body);
    ctx.fillStyle = coreGrad2;
    ctx.shadowBlur = 14;
    ctx.shadowColor = rhC2.fire5;
    ctx.beginPath();
    ctx.arc(hx2, hy2, design.flameHead.coreRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    
    // Glowing slash eyes
    ctx.save();
    ctx.shadowBlur = 12;
    ctx.shadowColor = rhC2.fire5;
    ctx.fillStyle = rhC2.fire5;
    const ex2 = design.flameHead.eyeOffsetX;
    const ey2 = hy2 + design.flameHead.eyeOffsetY;
    const ew2 = design.flameHead.eyeWidth;
    const eh2 = design.flameHead.eyeHeight;
    ctx.beginPath();
    ctx.moveTo(ex2 - ew2 * 0.5, ey2 - eh2 * 0.5 + 2);
    ctx.lineTo(ex2 + ew2 * 0.5, ey2 - eh2 * 0.5);
    ctx.lineTo(ex2 + ew2 * 0.5, ey2 + eh2 * 0.5);
    ctx.lineTo(ex2 - ew2 * 0.5, ey2 + eh2 * 0.5 + 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

  } else {
    ctx.beginPath();
    ctx.roundRect(design.body.x, design.body.y, design.body.width, design.body.height, design.body.radius);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(design.head.x, design.head.y, design.head.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  
  // Draw hero-specific features
  if (isHero) {
    const hd = design;
    const now = performance.now();
    const pulse = Math.sin(now / 400) * 0.3 + 0.7;
    const mask  = hd.mask;
    const ca    = hd.chestArmor;
    const belt  = hd.belt;
    const boots = hd.boots;

    // Mask band
    const bfY = hd.head.y + 4;
    ctx.fillStyle = mask.color;
    ctx.shadowBlur = 6; ctx.shadowColor = mask.glowColor;
    ctx.beginPath();
    ctx.moveTo(-18, bfY - 3);
    ctx.bezierCurveTo(-12, bfY - 6, -6, bfY, 0, bfY - 2);
    ctx.bezierCurveTo(6, bfY - 4, 12, bfY + 1, 18, bfY - 2);
    ctx.lineTo(18, bfY + 4);
    ctx.bezierCurveTo(12, bfY + 7, 6, bfY + 3, 0, bfY + 5);
    ctx.bezierCurveTo(-6, bfY + 3, -12, bfY + 7, -18, bfY + 4);
    ctx.closePath();
    ctx.fill();

    // Glowing eyes through mask
    ctx.fillStyle = hd.eyes.color;
    ctx.shadowBlur = 10; ctx.shadowColor = hd.eyes.color;
    drawPolygon(hd.eyes.left);  ctx.fill();
    drawPolygon(hd.eyes.right); ctx.fill();
    ctx.shadowBlur = 0;

    // Shoulder pads
    ctx.fillStyle = ca.shoulderColor;
    ctx.shadowBlur = 6; ctx.shadowColor = "#42ddff";
    ctx.beginPath(); ctx.roundRect(ca.shoulderL.x, ca.shoulderL.y, ca.shoulderL.width, ca.shoulderL.height, ca.shoulderL.radius); ctx.fill();
    ctx.beginPath(); ctx.roundRect(ca.shoulderR.x, ca.shoulderR.y, ca.shoulderR.width, ca.shoulderR.height, ca.shoulderR.radius); ctx.fill();

    // Chest plate
    ctx.fillStyle = ca.plateColor;
    ctx.shadowBlur = 8; ctx.shadowColor = "#42ddff";
    ctx.beginPath(); ctx.roundRect(ca.plate.x, ca.plate.y, ca.plate.width, ca.plate.height, ca.plate.radius); ctx.fill();

    // Energy core
    ctx.fillStyle = ca.coreColor;
    ctx.shadowBlur = 20 * pulse; ctx.shadowColor = "#42ddff";
    ctx.beginPath();
    ca.core.forEach(([px,py], i) => i === 0 ? ctx.moveTo(px,py) : ctx.lineTo(px,py));
    ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;

    // Belt
    ctx.fillStyle = belt.color;
    ctx.fillRect(-belt.width / 2, belt.y, belt.width, belt.height);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(-belt.buckleWidth / 2, belt.y + 1, belt.buckleWidth, belt.height - 2);

    // Boots
    ctx.fillStyle = boots.color;
    ctx.shadowBlur = 5; ctx.shadowColor = "#42ddff";
    ctx.beginPath(); ctx.roundRect(boots.left.x,  boots.left.y,  boots.left.width,  boots.left.height,  3); ctx.fill();
    ctx.beginPath(); ctx.roundRect(boots.right.x, boots.right.y, boots.right.width, boots.right.height, 3); ctx.fill();
    ctx.fillStyle = boots.finColor;
    ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.roundRect(boots.finL.x, boots.finL.y, boots.finL.width, boots.finL.height, 2); ctx.fill();
    ctx.beginPath(); ctx.roundRect(boots.finR.x, boots.finR.y, boots.finR.width, boots.finR.height, 2); ctx.fill();
    ctx.shadowBlur = 0;
  }
  
  ctx.restore();
}

// Animate character previews (main menu only)
let previewAnimationId = null;
let lastPreviewRender = 0;
const PREVIEW_FPS = 30;
const PREVIEW_FRAME_TIME = 1000 / PREVIEW_FPS;

function renderMainMenuCanvases() {
  const heroCanvas = document.getElementById("mmHeroCanvas");
  const knightCanvas = document.getElementById("mmKnightCanvas");
  if (heroCanvas) renderMainMenuFighter(heroCanvas, "hero", 1);
  if (knightCanvas) renderMainMenuFighter(knightCanvas, "knight", -1);
}

function renderMainMenuFighter(canvas, renderStyle, facing) {
  if (!canvas) return;
  try {
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const cx = canvas.width / 2;
  const isShopPreview = canvas.width <= 140 || canvas.height <= 180;
  const floorLine = canvas.height - (isShopPreview ? 10 : 20);

  // Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bgGrad.addColorStop(0, "rgba(8, 12, 20, 0.0)");
  bgGrad.addColorStop(1, "rgba(4, 8, 14, 0.0)");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const design = designs[renderStyle] || designs.default;
  const isHero = renderStyle === "hero";
  const isKnight = renderStyle === "knight";
  const isShadow = renderStyle === "shadow";
  const isRedhoot = renderStyle === "redhoot";

  const color = isHero ? "#42ddff" : isKnight ? "#ff4d6d" : isShadow ? "#b366ff" : "#ff5500";
  const now = performance.now();

  // Shadow ellipse
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(cx, floorLine + 4, design.shadowWidth * 1.8, design.shadowHeight * 1.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Use a smaller scale for shop cards so full fighter fits.
  const scale = isShopPreview ? 1.2 : 1.85;
  const hoverOffset = isHero ? (isShopPreview ? 6 + Math.sin(now / 240) * 2 : 18 + Math.sin(now / 180) * 5) : 0;

  ctx.save();
  ctx.translate(cx, floorLine - hoverOffset);
  ctx.scale(facing * scale, scale);

  // ── HERO ──
  if (isHero) {
    const cape = design.cape;
    // Cape glow
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = "#42ddff";
    ctx.beginPath();
    ctx.moveTo(cape.startX, cape.startY);
    ctx.quadraticCurveTo(cape.controlX, cape.controlY, cape.endX - 10, cape.endY);
    ctx.quadraticCurveTo(cape.tailControlX - 2, cape.tailControlY, cape.tailEndX, cape.tailEndY);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.7;
    ctx.strokeStyle = "#b8f8ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cape.startX, cape.startY);
    ctx.quadraticCurveTo(cape.controlX, cape.controlY, cape.endX - 10, cape.endY);
    ctx.stroke();
    ctx.restore();

    // Glow body
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = "#42ddff";
    ctx.beginPath();
    ctx.roundRect(design.glowBody.x, design.glowBody.y, design.glowBody.width, design.glowBody.height, design.glowBody.radius);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(design.glowHead.x, design.glowHead.y, design.glowHead.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Legs
    ctx.strokeStyle = design.armorMid;
    ctx.lineWidth = 13;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-11, -10); ctx.lineTo(-10, 30);
    ctx.moveTo(11, -10); ctx.lineTo(10, 30);
    ctx.stroke();

    // Arms
    ctx.beginPath();
    ctx.moveTo(-12, -50); ctx.lineTo(-26, -28);
    ctx.moveTo(12, -50); ctx.lineTo(26, -28);
    ctx.stroke();

    // Body
    ctx.fillStyle = design.armorMid;
    ctx.beginPath();
    ctx.roundRect(design.body.x, design.body.y, design.body.width, design.body.height, design.body.radius);
    ctx.fill();

    // Chest armor
    const ca = design.chestArmor;
    ctx.fillStyle = ca.plateColor;
    ctx.beginPath(); ctx.roundRect(ca.plate.x, ca.plate.y, ca.plate.width, ca.plate.height, ca.plate.radius); ctx.fill();
    ctx.fillStyle = ca.shoulderColor;
    ctx.beginPath(); ctx.roundRect(ca.shoulderL.x, ca.shoulderL.y, ca.shoulderL.width, ca.shoulderL.height, ca.shoulderL.radius); ctx.fill();
    ctx.beginPath(); ctx.roundRect(ca.shoulderR.x, ca.shoulderR.y, ca.shoulderR.width, ca.shoulderR.height, ca.shoulderR.radius); ctx.fill();

    // Energy core glow
    const pulse = Math.sin(now / 400) * 0.3 + 0.7;
    ctx.fillStyle = ca.energyColor;
    ctx.shadowBlur = 16 * pulse;
    ctx.shadowColor = "#42ddff";
    ctx.beginPath();
    ca.vLineL.forEach(([px,py], i) => i === 0 ? ctx.moveTo(px,py) : ctx.lineTo(px,py));
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ca.vLineR.forEach(([px,py], i) => i === 0 ? ctx.moveTo(px,py) : ctx.lineTo(px,py));
    ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;

    // Pauldrons
    ctx.fillStyle = design.armorLight;
    ctx.beginPath(); ctx.arc(design.pauldrons.left.x, design.pauldrons.left.y, design.pauldrons.left.radius, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(design.pauldrons.right.x, design.pauldrons.right.y, design.pauldrons.right.radius, 0, Math.PI * 2); ctx.fill();

    // Head
    ctx.fillStyle = design.armorMid;
    ctx.beginPath();
    ctx.arc(design.head.x, design.head.y, design.head.radius, 0, Math.PI * 2);
    ctx.fill();

    // Helmet
    const helm = design.helmet;
    ctx.fillStyle = design.armorDark;
    ctx.beginPath(); ctx.arc(helm.dome.x, helm.dome.y, helm.dome.radius, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = design.armorMid;
    ctx.beginPath(); ctx.roundRect(helm.cheekL.x, helm.cheekL.y, helm.cheekL.width, helm.cheekL.height, helm.cheekL.radius); ctx.fill();
    ctx.beginPath(); ctx.roundRect(helm.cheekR.x, helm.cheekR.y, helm.cheekR.width, helm.cheekR.height, helm.cheekR.radius); ctx.fill();
    // Visor glow
    ctx.fillStyle = "#00ddff";
    ctx.shadowBlur = 10; ctx.shadowColor = "#42ddff";
    ctx.fillRect(-helm.visorW / 2, helm.visorY - helm.visorH / 2, helm.visorW, helm.visorH);
    ctx.shadowBlur = 0;

    // Boots
    const boots = design.boots;
    ctx.fillStyle = boots.color;
    ctx.beginPath(); ctx.roundRect(boots.left.x, boots.left.y, boots.left.width, boots.left.height, 4); ctx.fill();
    ctx.beginPath(); ctx.roundRect(boots.right.x, boots.right.y, boots.right.width, boots.right.height, 4); ctx.fill();

    // Gauntlets
    ctx.fillStyle = design.gauntlets.color;
    ctx.beginPath(); ctx.arc(-26, -28, design.gauntlets.radius, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(26, -28, design.gauntlets.radius, 0, Math.PI * 2); ctx.fill();

  // ── KNIGHT ──
  } else if (isKnight) {
    // Glow body
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = "#ff4d6d";
    ctx.beginPath();
    ctx.roundRect(design.glowBody.x, design.glowBody.y, design.glowBody.width, design.glowBody.height, design.glowBody.radius);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Legs / greaves
    ctx.strokeStyle = design.armorMid;
    ctx.lineWidth = 14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-13, -6); ctx.lineTo(-16, 22);
    ctx.moveTo(13, -6); ctx.lineTo(16, 22);
    ctx.stroke();

    // Arms / rerebraces
    ctx.beginPath();
    ctx.moveTo(-22, -62); ctx.lineTo(-22, -34);
    ctx.moveTo(22, -62); ctx.lineTo(22, -34);
    ctx.stroke();

    // Body
    ctx.fillStyle = design.armorMid;
    ctx.beginPath();
    ctx.roundRect(design.body.x, design.body.y, design.body.width, design.body.height, design.body.radius);
    ctx.fill();

    // Breastplate
    const bp = design.breastplate;
    ctx.fillStyle = design.armorLight;
    ctx.beginPath(); ctx.roundRect(bp.x, bp.y, bp.width, bp.height, bp.radius); ctx.fill();

    // Ridge line
    ctx.strokeStyle = design.armorRim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bp.ridgeTop.x, bp.ridgeTop.y);
    ctx.lineTo(bp.ridgeBottom.x, bp.ridgeBottom.y);
    ctx.stroke();

    // Fauld
    design.fauld.forEach(f => {
      ctx.fillStyle = design.armorMid;
      ctx.beginPath(); ctx.roundRect(f.x, f.y, f.width, f.height, f.radius); ctx.fill();
    });

    // Tassets
    ctx.fillStyle = design.armorDark;
    [design.tassets.left, design.tassets.right].forEach(pts => {
      ctx.beginPath();
      pts.forEach(([px,py], i) => i === 0 ? ctx.moveTo(px,py) : ctx.lineTo(px,py));
      ctx.closePath(); ctx.fill();
    });

    // Pauldrons
    ctx.fillStyle = design.armorLight;
    ctx.beginPath(); ctx.arc(design.pauldrons.left.x, design.pauldrons.left.y, design.pauldrons.left.radius, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(design.pauldrons.right.x, design.pauldrons.right.y, design.pauldrons.right.radius, 0, Math.PI * 2); ctx.fill();

    // Greaves
    ctx.fillStyle = design.armorMid;
    const gr = design.greaves;
    ctx.beginPath(); ctx.roundRect(gr.left.x, gr.left.y, gr.left.width, gr.left.height, gr.left.radius); ctx.fill();
    ctx.beginPath(); ctx.roundRect(gr.right.x, gr.right.y, gr.right.width, gr.right.height, gr.right.radius); ctx.fill();

    // Sabatons
    ctx.fillStyle = design.armorDark;
    const sb = design.sabatons;
    ctx.beginPath(); ctx.roundRect(sb.left.x, sb.left.y, sb.left.width, sb.left.height, sb.left.radius); ctx.fill();
    ctx.beginPath(); ctx.roundRect(sb.right.x, sb.right.y, sb.right.width, sb.right.height, sb.right.radius); ctx.fill();

    // Head
    ctx.fillStyle = design.armorMid;
    ctx.beginPath(); ctx.arc(design.head.x, design.head.y, design.head.radius, 0, Math.PI * 2); ctx.fill();

    // Helm
    const helm = design.helm;
    ctx.fillStyle = design.armorDark;
    ctx.beginPath(); ctx.arc(helm.dome.x, helm.dome.y, helm.dome.radius, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = design.armorMid;
    ctx.fillRect(helm.topPlate.x, helm.topPlate.y, helm.topPlate.width, helm.topPlate.height);
    ctx.fillStyle = design.armorLight;
    ctx.beginPath(); ctx.roundRect(helm.visor.x, helm.visor.y, helm.visor.width, helm.visor.height, helm.visor.radius); ctx.fill();
    // Eye glow
    ctx.fillStyle = design.eyeGlow.color;
    ctx.shadowBlur = 12; ctx.shadowColor = design.eyeGlow.glowColor;
    ctx.fillRect(-helm.slitW / 2, helm.slitY - helm.slitH / 2, helm.slitW, helm.slitH);
    ctx.shadowBlur = 0;

    // Gauntlets
    ctx.fillStyle = design.gauntlets.color;
    ctx.beginPath(); ctx.arc(-22, -34, design.gauntlets.radius, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(22, -34, design.gauntlets.radius, 0, Math.PI * 2); ctx.fill();

  // ── SHADOW ──
  } else if (isShadow) {
    // Glow body
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = "#9933ff";
    ctx.beginPath();
    ctx.roundRect(design.glowBody.x, design.glowBody.y, design.glowBody.width, design.glowBody.height, design.glowBody.radius);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Cloak
    ctx.fillStyle = design.cloak.color;
    ctx.beginPath();
    ctx.moveTo(design.cloak.shoulderL.x, design.cloak.shoulderL.y);
    ctx.lineTo(-32, 30);
    ctx.lineTo(32, 30);
    ctx.lineTo(design.cloak.shoulderR.x, design.cloak.shoulderR.y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = design.cloak.edgeColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Body
    ctx.fillStyle = "#1a0030";
    ctx.beginPath();
    ctx.roundRect(design.body.x, design.body.y, design.body.width, design.body.height, design.body.radius);
    ctx.fill();

    // Head
    ctx.fillStyle = "#0d0010";
    ctx.beginPath();
    ctx.arc(design.head.x, design.head.y, design.head.radius, 0, Math.PI * 2);
    ctx.fill();

    // Mask
    const mask = design.mask;
    ctx.fillStyle = mask.color;
    ctx.beginPath();
    mask.points.forEach(([px,py], i) => i === 0 ? ctx.moveTo(px,py) : ctx.lineTo(px,py));
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = mask.edgeColor;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Eyes
    const pulse = Math.sin(now / 300) * 0.3 + 0.7;
    ctx.fillStyle = design.eyes.color;
    ctx.shadowBlur = 14 * pulse; ctx.shadowColor = design.eyes.glowColor;
    ctx.fillRect(design.eyes.left.x - design.eyes.left.w/2, design.eyes.left.y - design.eyes.left.h/2, design.eyes.left.w, design.eyes.left.h);
    ctx.fillRect(design.eyes.right.x - design.eyes.right.w/2, design.eyes.right.y - design.eyes.right.h/2, design.eyes.right.w, design.eyes.right.h);
    ctx.shadowBlur = 0;

    // Tendrils
    ctx.strokeStyle = design.cloak.edgeColor;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    design.tendrils.forEach(t => {
      const wave = Math.sin(now / 400 + t.wavePhase) * 8;
      ctx.beginPath();
      ctx.moveTo(t.baseX, t.baseY);
      ctx.quadraticCurveTo(t.baseX + wave, t.baseY + t.len * 0.5, t.baseX + wave * 0.5, t.baseY + t.len);
      ctx.stroke();
    });

  // ── REDHOOT — Red Inferno preview ──
  } else if (isRedhoot) {
    const rh    = design;
    const sp    = rh.spear;
    const limbs = rh.limbs;
    const ft    = now / 200;
    const pulse = Math.sin(ft) * 0.3 + 0.7;

    const sDark   = "#0d0500";
    const sMid    = "#2a0e00";
    const sOrange = "#8b2200";
    const sBright = "#cc4400";
    const lGlow   = "#ff4400";
    const lHot    = "#ff8800";
    const lBright = "#ffcc00";

    // Tattered cape (behind)
    ctx.save(); ctx.scale(1, 1);
    ctx.globalAlpha = 0.88; ctx.fillStyle = "#1a0600";
    ctx.shadowBlur = 8; ctx.shadowColor = lGlow;
    ctx.beginPath();
    ctx.moveTo(-12, -72); ctx.bezierCurveTo(-24, -50, -38, -8, -32, 38);
    ctx.lineTo(-18, 50); ctx.lineTo(-8, 26); ctx.lineTo(0, 42); ctx.lineTo(8, 24); ctx.lineTo(12, -72);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#cc3300"; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.6;
    ctx.beginPath(); ctx.moveTo(-12, -72); ctx.bezierCurveTo(-24, -50, -38, -8, -32, 38); ctx.lineTo(-18, 50); ctx.stroke();
    ctx.shadowBlur = 0; ctx.restore();

    // Back leg
    ctx.save(); ctx.lineCap = "round";
    ctx.strokeStyle = sDark; ctx.lineWidth = 18;
    ctx.beginPath(); ctx.moveTo(-8, limbs.hipOriginY); ctx.lineTo(-10, limbs.hipOriginY + limbs.legLength); ctx.stroke();
    ctx.strokeStyle = sMid; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(-8, limbs.hipOriginY); ctx.lineTo(-10, limbs.hipOriginY + limbs.legLength); ctx.stroke();
    ctx.strokeStyle = lGlow; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.4 * pulse;
    ctx.shadowBlur = 5; ctx.shadowColor = lHot;
    ctx.beginPath(); ctx.moveTo(-8, limbs.hipOriginY); ctx.lineTo(-10, limbs.hipOriginY + limbs.legLength); ctx.stroke();
    ctx.shadowBlur = 0; ctx.globalAlpha = 1; ctx.restore();

    // Back arm (free)
    ctx.save(); ctx.lineCap = "round";
    ctx.strokeStyle = sDark; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(-10, limbs.armOriginY); ctx.lineTo(-24, limbs.armOriginY + limbs.armLength * 0.8); ctx.stroke();
    ctx.strokeStyle = sMid; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(-10, limbs.armOriginY); ctx.lineTo(-24, limbs.armOriginY + limbs.armLength * 0.8); ctx.stroke();
    ctx.restore();

    // Body — dark volcanic armor with exposed chest
    ctx.save();
    ctx.globalAlpha = 0.2 * pulse; ctx.fillStyle = lGlow; ctx.shadowBlur = 18; ctx.shadowColor = lGlow;
    ctx.beginPath(); ctx.roundRect(rh.body.x - 6, rh.body.y - 6, rh.body.width + 12, rh.body.height + 12, rh.body.radius + 4); ctx.fill();
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    ctx.fillStyle = sDark;
    ctx.beginPath(); ctx.roundRect(rh.body.x - 2, rh.body.y - 2, rh.body.width + 4, rh.body.height + 4, rh.body.radius + 2); ctx.fill();
    const bGrad = ctx.createLinearGradient(rh.body.x, rh.body.y, rh.body.x + rh.body.width, rh.body.y + rh.body.height);
    bGrad.addColorStop(0, sOrange); bGrad.addColorStop(0.5, sMid); bGrad.addColorStop(1, sDark);
    ctx.fillStyle = bGrad; ctx.shadowBlur = 8; ctx.shadowColor = lGlow;
    ctx.beginPath(); ctx.roundRect(rh.body.x, rh.body.y, rh.body.width, rh.body.height, rh.body.radius); ctx.fill();
    ctx.shadowBlur = 0;
    // Exposed chest strip
    const cGrad = ctx.createLinearGradient(0, rh.body.y + 4, 0, rh.body.y + rh.body.height * 0.7);
    cGrad.addColorStop(0, "#3a1a0a"); cGrad.addColorStop(1, "#1a0a04");
    ctx.fillStyle = cGrad;
    ctx.beginPath(); ctx.roundRect(-6, rh.body.y + 4, 12, rh.body.height * 0.65, 3); ctx.fill();
    // Lava diamond emblem
    const embY = rh.body.y + rh.body.height * 0.35;
    const ep = Math.sin(ft * 2) * 0.3 + 0.7;
    ctx.fillStyle = lGlow; ctx.globalAlpha = ep; ctx.shadowBlur = 14; ctx.shadowColor = lHot;
    ctx.beginPath(); ctx.moveTo(0, embY - 8); ctx.lineTo(5, embY); ctx.lineTo(0, embY + 8); ctx.lineTo(-5, embY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lHot; ctx.globalAlpha = ep * 0.8; ctx.shadowBlur = 8;
    ctx.beginPath(); ctx.moveTo(0, embY - 4); ctx.lineTo(3, embY); ctx.lineTo(0, embY + 4); ctx.lineTo(-3, embY); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    // Armor side plates
    ctx.fillStyle = sMid;
    ctx.beginPath(); ctx.roundRect(rh.body.x, rh.body.y + 2, 7, rh.body.height - 4, 2); ctx.fill();
    ctx.beginPath(); ctx.roundRect(rh.body.x + rh.body.width - 7, rh.body.y + 2, 7, rh.body.height - 4, 2); ctx.fill();
    // Lava cracks
    const cp = Math.sin(ft * 1.5) * 0.25 + 0.75;
    ctx.strokeStyle = lGlow; ctx.lineWidth = 1.5; ctx.globalAlpha = cp * 0.7;
    ctx.shadowBlur = 5; ctx.shadowColor = lHot;
    ctx.beginPath(); ctx.moveTo(rh.body.x + 3, rh.body.y + 6); ctx.lineTo(rh.body.x + 5, rh.body.y + 22); ctx.lineTo(rh.body.x + 2, rh.body.y + 36); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(rh.body.x + rh.body.width - 3, rh.body.y + 8); ctx.lineTo(rh.body.x + rh.body.width - 5, rh.body.y + 24); ctx.stroke();
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    // Spiked pauldrons
    for (const [px, dir] of [[rh.body.x - 2, -1], [rh.body.x + rh.body.width + 2, 1]]) {
      ctx.fillStyle = sOrange; ctx.shadowBlur = 6; ctx.shadowColor = lGlow;
      ctx.beginPath(); ctx.roundRect(px + dir * -2, rh.body.y - 4, 13, 14, 2); ctx.fill();
      ctx.fillStyle = sBright;
      for (let s = 0; s < 3; s++) {
        const sx2 = px + dir * -1 + s * 4;
        ctx.beginPath(); ctx.moveTo(sx2, rh.body.y - 2); ctx.lineTo(sx2 + 2, rh.body.y - 9 - s * 2); ctx.lineTo(sx2 + 4, rh.body.y - 2); ctx.closePath(); ctx.fill();
      }
      ctx.shadowBlur = 0;
    }
    ctx.restore();

    // Front leg
    ctx.save(); ctx.lineCap = "round";
    ctx.strokeStyle = sDark; ctx.lineWidth = 18;
    ctx.beginPath(); ctx.moveTo(8, limbs.hipOriginY); ctx.lineTo(10, limbs.hipOriginY + limbs.legLength); ctx.stroke();
    ctx.strokeStyle = sOrange; ctx.lineWidth = 12; ctx.shadowBlur = 6; ctx.shadowColor = lGlow;
    ctx.beginPath(); ctx.moveTo(8, limbs.hipOriginY); ctx.lineTo(10, limbs.hipOriginY + limbs.legLength); ctx.stroke();
    ctx.shadowBlur = 0; ctx.restore();

    // Spear
    ctx.save(); ctx.lineCap = "round";
    const spX1 = 10, spY1 = limbs.armOriginY - 8;
    const spX2 = 10 + sp.length * 0.65, spY2 = spY1;
    const shGrad = ctx.createLinearGradient(spX1, 0, spX2, 0);
    shGrad.addColorStop(0, sp.shaftColor); shGrad.addColorStop(0.7, sp.shaftMid); shGrad.addColorStop(1, sp.tipColor);
    ctx.strokeStyle = shGrad; ctx.lineWidth = sp.shaftWidth; ctx.shadowBlur = 8; ctx.shadowColor = lGlow;
    ctx.beginPath(); ctx.moveTo(spX1, spY1); ctx.lineTo(spX2, spY2); ctx.stroke();
    ctx.strokeStyle = lGlow; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.55 * pulse;
    ctx.beginPath(); ctx.moveTo(spX1, spY1); ctx.lineTo(spX2, spY2); ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = sp.tipColor; ctx.shadowBlur = 18; ctx.shadowColor = sp.tipGlow;
    ctx.beginPath(); ctx.moveTo(spX2 + sp.tipLength, spY2); ctx.lineTo(spX2, spY2 - sp.tipWidth * 0.5); ctx.lineTo(spX2 - sp.tipLength * 0.3, spY2); ctx.lineTo(spX2, spY2 + sp.tipWidth * 0.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = lHot; ctx.globalAlpha = 0.85; ctx.shadowBlur = 10; ctx.shadowColor = "#ffcc00";
    ctx.beginPath(); ctx.moveTo(spX2 + sp.tipLength * 0.65, spY2); ctx.lineTo(spX2, spY2 - sp.tipWidth * 0.2); ctx.lineTo(spX2, spY2 + sp.tipWidth * 0.2); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    // Spear arm
    ctx.strokeStyle = sDark; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(10, limbs.armOriginY); ctx.lineTo(spX1, spY1 + 8); ctx.stroke();
    ctx.strokeStyle = sOrange; ctx.lineWidth = 10; ctx.shadowBlur = 6; ctx.shadowColor = lGlow;
    ctx.beginPath(); ctx.moveTo(10, limbs.armOriginY); ctx.lineTo(spX1, spY1 + 8); ctx.stroke();
    ctx.shadowBlur = 0; ctx.restore();

    // Head — human face with wild dark spiky hair
    const hx = rh.flameHead.x, hy = rh.flameHead.y, hr = rh.flameHead.midRadius;
    ctx.save();
    // Glow
    ctx.globalAlpha = 0.18 * pulse; ctx.fillStyle = lGlow; ctx.shadowBlur = 14; ctx.shadowColor = lGlow;
    ctx.beginPath(); ctx.arc(hx, hy, hr + 7, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    // Neck
    ctx.fillStyle = "#2a1008";
    ctx.beginPath(); ctx.roundRect(hx - 5, hy + hr - 4, 10, 9, 2); ctx.fill();
    // Head
    const hGrad = ctx.createRadialGradient(hx - 3, hy - 3, 2, hx, hy, hr);
    hGrad.addColorStop(0, "#3a1a0a"); hGrad.addColorStop(0.6, "#2a1008"); hGrad.addColorStop(1, "#1a0a04");
    ctx.fillStyle = hGrad; ctx.shadowBlur = 5; ctx.shadowColor = lGlow;
    ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
    // Wild spiky hair
    const hairSpikes = [
      { x: hx - 13, baseY: hy - hr * 0.5, h: 20, w: 5 },
      { x: hx - 7,  baseY: hy - hr * 0.7, h: 26, w: 5 },
      { x: hx - 1,  baseY: hy - hr * 0.85, h: 30, w: 6 },
      { x: hx + 5,  baseY: hy - hr * 0.8, h: 28, w: 5 },
      { x: hx + 11, baseY: hy - hr * 0.6, h: 22, w: 4 },
    ];
    for (const spk of hairSpikes) {
      const wave = Math.sin(ft * 0.8 + spk.x * 0.1) * 2;
      ctx.fillStyle = "#0a0500";
      ctx.beginPath(); ctx.moveTo(spk.x - spk.w * 0.5, spk.baseY); ctx.lineTo(spk.x + wave, spk.baseY - spk.h); ctx.lineTo(spk.x + spk.w * 0.5, spk.baseY); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 0.65 + Math.sin(ft * 2 + spk.x) * 0.2;
      ctx.fillStyle = lGlow; ctx.shadowBlur = 7; ctx.shadowColor = lHot;
      ctx.beginPath(); ctx.moveTo(spk.x - 2, spk.baseY - spk.h * 0.6); ctx.lineTo(spk.x + wave, spk.baseY - spk.h - 5); ctx.lineTo(spk.x + 2, spk.baseY - spk.h * 0.6); ctx.closePath(); ctx.fill();
      ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    }
    ctx.fillStyle = "#0a0500";
    ctx.beginPath(); ctx.ellipse(hx, hy - hr * 0.55, hr * 0.82, hr * 0.42, 0, Math.PI, Math.PI * 2); ctx.fill();
    // Glowing eyes
    const eyeP = Math.sin(now / 180) * 0.2 + 0.8;
    ctx.fillStyle = lGlow; ctx.shadowBlur = 12; ctx.shadowColor = lHot; ctx.globalAlpha = eyeP;
    ctx.beginPath(); ctx.ellipse(hx + 5, hy - 3, 4.5, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = eyeP * 0.7;
    ctx.beginPath(); ctx.ellipse(hx - 3, hy - 3, 3, 2.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = lBright; ctx.shadowBlur = 6; ctx.shadowColor = "#ffffff"; ctx.globalAlpha = eyeP * 0.9;
    ctx.beginPath(); ctx.ellipse(hx + 5, hy - 3, 2, 1.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    ctx.restore();

    // Back leg
    ctx.save(); ctx.lineCap = "round";
    ctx.strokeStyle = sDark; ctx.lineWidth = 18;
    ctx.beginPath(); ctx.moveTo(-8, limbs.hipOriginY); ctx.lineTo(-10, limbs.hipOriginY + limbs.legLength); ctx.stroke();
    ctx.strokeStyle = sMid; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(-8, limbs.hipOriginY); ctx.lineTo(-10, limbs.hipOriginY + limbs.legLength); ctx.stroke();
    ctx.restore();

  }  // end isRedhoot
  ctx.restore();
  } catch(e) { /* preview render error - fail silently */ }
}

// Main menu canvas animation
let mmCanvasAnimId = null;

function animateMainMenuCanvases(timestamp) {
  renderMainMenuCanvases();
  mmCanvasAnimId = requestAnimationFrame(animateMainMenuCanvases);
}

// Start/stop main menu canvas animation when entering/leaving main view
let shopCanvasAnimId = null;
const shopCharacters = ['hero', 'knight', 'shadow', 'redhoot'];

function animateShopCanvases() {
  shopCharacters.forEach(ch => {
    const cv = document.getElementById(`shopCanvas_${ch}`);
    if (cv) renderMainMenuFighter(cv, ch, 1);
  });
  shopCanvasAnimId = requestAnimationFrame(animateShopCanvases);
}

const originalSetMenuView = setMenuView;
setMenuView = function(viewName) {
  const normalizedViewName = viewName === "main" ? "title" : viewName;
  originalSetMenuView(normalizedViewName);

  if (normalizedViewName === "main") {
    if (!mmCanvasAnimId) {
      setTimeout(() => { animateMainMenuCanvases(); }, 100);
    }
    if (shopCanvasAnimId) { cancelAnimationFrame(shopCanvasAnimId); shopCanvasAnimId = null; }
  } else if (normalizedViewName === "shop") {
    if (mmCanvasAnimId) { cancelAnimationFrame(mmCanvasAnimId); mmCanvasAnimId = null; }
    if (!shopCanvasAnimId) {
      setTimeout(() => { animateShopCanvases(); }, 80);
    }
  } else {
    if (mmCanvasAnimId) { cancelAnimationFrame(mmCanvasAnimId); mmCanvasAnimId = null; }
    if (shopCanvasAnimId) { cancelAnimationFrame(shopCanvasAnimId); shopCanvasAnimId = null; }
  }
};

// ── CHARACTER SHOP — new .char-card system ───────────────────────────────────
const characterNames = {
  hero:    'Light Blue Hero',
  knight:  'Crimson Knight',
  shadow:  'Shadow Brawler',
  redhoot: 'Red Hot'
};

// Wire up each character card's Select button
document.querySelectorAll('.char-card').forEach(card => {
  const btn = card.querySelector('.char-card-select-btn');
  if (!btn) return;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const character = card.dataset.character;
    selectedCharacterForAssignment = character;
    // Update the characterSelectName label and navigate to assign view
    const nameEl = document.getElementById('characterSelectName');
    if (nameEl) nameEl.textContent = `Assign ${characterNames[character]} to which player?`;
    setMenuView('characterSelect');
  });
  // Also allow clicking the whole card
  card.addEventListener('click', () => {
    const character = card.dataset.character;
    selectedCharacterForAssignment = character;
    const nameEl = document.getElementById('characterSelectName');
    if (nameEl) nameEl.textContent = `Assign ${characterNames[character]} to which player?`;
    setMenuView('characterSelect');
  });
});

// Player assignment buttons
document.getElementById('selectP1').addEventListener('click', () => {
  if (!selectedCharacterForAssignment) return;
  p1Character = selectedCharacterForAssignment;
  localStorage.setItem('p1Character', p1Character);
  updatePlayerCharacterDisplay();
  blue = createPlayerFighter('blue', blue.x, blue.facing);
  updateHud();
  if (gameStarted) resetRound("Character Changed!");
  setMenuView('shop');
});

document.getElementById('selectP2').addEventListener('click', () => {
  if (!selectedCharacterForAssignment) return;
  p2Character = selectedCharacterForAssignment;
  localStorage.setItem('p2Character', p2Character);
  updatePlayerCharacterDisplay();
  red = createPlayerFighter('red', red.x, red.facing);
  updateHud();
  if (gameStarted) resetRound("Character Changed!");
  setMenuView('shop');
});

function updatePlayerCharacterDisplay() {
  const p1El = document.getElementById('p1CurrentChar');
  const p2El = document.getElementById('p2CurrentChar');
  if (p1El) p1El.textContent = characterNames[p1Character] || p1Character;
  if (p2El) p2El.textContent = characterNames[p2Character] || p2Character;
}

// Initialize character display on load
updatePlayerCharacterDisplay();
