// Use globals from constants.js (browser environment)
// AUDIO_VOLUME, AUDIO_TIMING, AUDIO_FREQUENCIES, MUSIC_PATTERN are expected on window

// Volcanic Fury - Volcano Map Music
const AudioContextClass = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;
let currentMusicLoop = null;
let audioMusicEnabled = true;
let audioSoundEnabled = true;

function initAudioContext() {
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

function tone(freq, start, duration, type, vol) {
  if (!audioCtx) return;
  type = type || "sawtooth";
  vol  = vol  || AUDIO_VOLUME.DEFAULT;
  const osc  = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(AUDIO_VOLUME.MIN_GAIN, start);
  gain.gain.linearRampToValueAtTime(vol, start + AUDIO_TIMING.GAIN_RAMP_UP);
  gain.gain.linearRampToValueAtTime(AUDIO_VOLUME.MIN_GAIN, start + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(start);
  osc.stop(start + duration + AUDIO_TIMING.GAIN_RAMP_DOWN);
}

function drum(start, power) {
  if (!audioCtx) return;
  power = power || MUSIC_PATTERN.BASS_INTENSITY;
  const osc  = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(AUDIO_FREQUENCIES.DRUM_START, start);
  osc.frequency.linearRampToValueAtTime(AUDIO_FREQUENCIES.DRUM_END, start + AUDIO_TIMING.DRUM_DURATION);
  gain.gain.setValueAtTime(power, start);
  gain.gain.linearRampToValueAtTime(AUDIO_VOLUME.MIN_GAIN, start + AUDIO_TIMING.DRUM_DURATION);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(start);
  osc.stop(start + AUDIO_TIMING.DRUM_STOP);
}

const volcanoNotes = AUDIO_FREQUENCIES;

function playPattern(start, bass, lead, loops, beat, intensity) {
  let t = start;
  for (let l = 0; l < loops; l++) {
    for (let i = 0; i < bass.length; i++) {
      drum(t, MUSIC_PATTERN.BASS_INTENSITY * intensity);
      tone(volcanoNotes[bass[i]], t, beat * 2, "square",   MUSIC_PATTERN.LEAD_INTENSITY * intensity);
      tone(volcanoNotes[lead[i % lead.length]], t, beat, "sawtooth", MUSIC_PATTERN.LEAD_INTENSITY * intensity);
      if (l % MUSIC_PATTERN.SPECIAL_LOOP === MUSIC_PATTERN.SPECIAL_LOOP - 1 && i === bass.length - 1) {
        tone(AUDIO_FREQUENCIES.ACCENT_440, t,       0.6, "triangle", MUSIC_PATTERN.ACCENT_INTENSITY * intensity);
        tone(AUDIO_FREQUENCIES.ACCENT_660, t + 0.1, 0.5, "sawtooth", MUSIC_PATTERN.ACCENT_2_INTENSITY * intensity);
      }
      t += beat;
    }
  }
  return t;
}

function playVolcanicFury() {
  if (!audioCtx || !audioMusicEnabled) return;
  const startTime = audioCtx.currentTime + AUDIO_TIMING.MUSIC_START_DELAY;
  let t = startTime;

  // Section 1 - Molten Awakening
  t = playPattern(t, ["D2","F2","G2","A2"], ["D3","F3","A3","C4"], MUSIC_PATTERN.LOOP_COUNTS[0], MUSIC_PATTERN.BEAT_DURATIONS[0], MUSIC_PATTERN.INTENSITIES[0]);
  // Section 2 - Rising Pressure
  t = playPattern(t, ["D2","A2","F2","G2"], ["C4","D4","A3","F3"], MUSIC_PATTERN.LOOP_COUNTS[1], MUSIC_PATTERN.BEAT_DURATIONS[1], MUSIC_PATTERN.INTENSITIES[1]);
  // Section 3 - Lava Storm
  t = playPattern(t, ["D2","G2","A2","F2"], ["D4","C4","A3","F3"], MUSIC_PATTERN.LOOP_COUNTS[2], MUSIC_PATTERN.BEAT_DURATIONS[2], MUSIC_PATTERN.INTENSITIES[2]);
  // Section 4 - Ashen Silence (breakdown)
  t = playPattern(t, ["D2","F2"],           ["D3","C3"],           MUSIC_PATTERN.LOOP_COUNTS[3], MUSIC_PATTERN.BEAT_DURATIONS[3], MUSIC_PATTERN.INTENSITIES[3]);
  // Section 5 - Final Eruption
  t = playPattern(t, ["D2","A2","G2","F2"], ["D4","A3","C4","F3"], MUSIC_PATTERN.LOOP_COUNTS[4], MUSIC_PATTERN.BEAT_DURATIONS[4], MUSIC_PATTERN.INTENSITIES[4]);

  // Loop: schedule next play just before this one ends
  const durationMs = (t - startTime) * 1000;
  if (audioMusicEnabled && isLavaAudioMap()) {
    currentMusicLoop = setTimeout(() => {
      if (audioMusicEnabled && isLavaAudioMap()) playVolcanicFury();
    }, durationMs - AUDIO_TIMING.MUSIC_LOOP_BUFFER);
  }
}

let audioSelectedMap = "arena";

function isLavaAudioMap() {
  return audioSelectedMap === "volcano" || audioSelectedMap === "inferno";
}

function startVolcanoMusic() {
  if (!isLavaAudioMap() || !audioMusicEnabled) return;
  initAudioContext();
  stopVolcanoMusic();
  audioCtx.resume().then(() => playVolcanicFury());
}

function stopVolcanoMusic() {
  if (currentMusicLoop) {
    clearTimeout(currentMusicLoop);
    currentMusicLoop = null;
  }
}

function setSelectedMap(map) {
  audioSelectedMap = map;
}

// Sound effects
const AUDIO_SOUND_FILES = {
  "hero-punch":      "assets/sounds/hero_punch.mp3",
  "hero-kick":       "assets/sounds/hero_kick.mp3",
  "hero-uppercut":   "assets/sounds/hero_uppercut.mp3",
  "hero-spin-kick":  "assets/sounds/hero_spin-kick.mp3",
  "hero-ultimate":   "assets/sounds/hero_ultimate.mp3",
  "knight-punch":    "assets/sounds/knight_punch.mp3",
  "knight-kick":     "assets/sounds/knight_kick.mp3",
  "knight-uppercut": "assets/sounds/knight_uppercut.mp3",
  "knight-spin-kick":"assets/sounds/knight_spin-kick.mp3",
  "knight-ultimate": "assets/sounds/knight_ultimate.mp3",
  "shadow-punch":    "assets/sounds/shadow_punch.mp3",
  "shadow-kick":     "assets/sounds/shadow_kick.mp3",
  "shadow-uppercut": "assets/sounds/shadow_uppercut.mp3",
  "shadow-spin-kick":"assets/sounds/shadow_spin-kick.mp3",
  "shadow-ultimate": "assets/sounds/shadow_ultimate.mp3",
  "moon-kick":       "assets/sounds/moon_kick.mp3",
  "shadow-elbow":    "assets/sounds/shadow_elbow.mp3",
  "crimson-sweep":   "assets/sounds/crimson_sweep.mp3"
};

const audioSoundCache = {};

function loadSound(name, path) {
  if (audioSoundCache[name]) return audioSoundCache[name];
  const audio = new Audio(path);
  audio.preload = "auto";
  audioSoundCache[name] = audio;
  return audio;
}

function playSound(type, fighter) {
  if (!audioSoundEnabled) return;
  let key = type;
  if (fighter) {
    const renderStyle = fighter.renderStyle;
    if (renderStyle === "hero") {
      if (type === "punch")      key = "hero-punch";
      if (type === "kick")       key = "hero-kick";
      if (type === "uppercut")   key = "hero-uppercut";
      if (type === "spin-kick")  key = "hero-spin-kick";
      if (type === "ultimate")   key = "hero-ultimate";
    }
    if (renderStyle === "knight") {
      if (type === "punch")      key = "knight-punch";
      if (type === "kick")       key = "knight-kick";
      if (type === "uppercut")   key = "knight-uppercut";
      if (type === "spin-kick")  key = "knight-spin-kick";
      if (type === "ultimate")   key = "knight-ultimate";
    }
    if (renderStyle === "shadow") {
      if (type === "punch")      key = "shadow-punch";
      if (type === "kick")       key = "shadow-kick";
      if (type === "uppercut")   key = "shadow-uppercut";
      if (type === "spin-kick")  key = "shadow-spin-kick";
      if (type === "ultimate")   key = "shadow-ultimate";
    }
  }
  const path = AUDIO_SOUND_FILES[key] || AUDIO_SOUND_FILES[type];
  if (!path) return;
  try {
    const base = loadSound(key || type, path);
    const clone = base.cloneNode();
    clone.volume = AUDIO_VOLUME.SOUND_EFFECT;
    clone.play().catch(() => {});
  } catch(e) {}
}

// Voice lines
const AUDIO_VOICE_FILES = {
  hero:    { intro: "assets/voices/hero_intro.mp3",    win: "assets/voices/hero_win.mp3",    ultimate: "assets/voices/hero_ultimate.mp3",    hit: "assets/voices/hero_hit.mp3" },
  knight:  { intro: "assets/voices/knight_intro.mp3",  win: "assets/voices/knight_win.mp3",  ultimate: "assets/voices/knight_ultimate.mp3",  hit: "assets/voices/knight_hit.mp3" },
  shadow:  { intro: "assets/voices/shadow_intro.mp3",  win: "assets/voices/shadow_win.mp3",  ultimate: "assets/voices/shadow_ultimate.mp3",  hit: "assets/voices/shadow_hit.mp3" },
};

const audioVoiceAudio = {};

function preloadVoices() {
  for (const [char, lines] of Object.entries(AUDIO_VOICE_FILES)) {
    audioVoiceAudio[char] = {};
    for (const [key, src] of Object.entries(lines)) {
      try { const a = new Audio(); a.preload = "none"; a.src = src; audioVoiceAudio[char][key] = a; } catch(e) {}
    }
  }
}

let audioLastVoiceLine = {};

function playVoiceLine(renderStyle, lineKey) {
  if (!audioSoundEnabled) return;
  const now = Date.now();
  const key = renderStyle + "_" + lineKey;
  if (audioLastVoiceLine[key] && now - audioLastVoiceLine[key] < AUDIO_TIMING.VOICE_LINE_COOLDOWN) return;
  audioLastVoiceLine[key] = now;
  const audio = audioVoiceAudio[renderStyle]?.[lineKey];
  if (!audio) return;
  try { audio.currentTime = 0; audio.volume = AUDIO_VOLUME.VOICE_LINE; audio.play().catch(() => {}); } catch(e) {}
}

function setMusicEnabled(enabled) {
  audioMusicEnabled = enabled;
  if (!enabled) stopVolcanoMusic();
}

function setSoundEnabled(enabled) {
  audioSoundEnabled = enabled;
}

function getMusicEnabled() {
  return audioMusicEnabled;
}

function getSoundEnabled() {
  return audioSoundEnabled;
}

// Expose functions on window for browser usage
window.initAudioContext = initAudioContext;
window.tone = tone;
window.drum = drum;
window.startVolcanoMusic = startVolcanoMusic;
window.stopVolcanoMusic = stopVolcanoMusic;
window.setSelectedMap = setSelectedMap;
window.loadSound = loadSound;
window.playSound = playSound;
window.preloadVoices = preloadVoices;
window.playVoiceLine = playVoiceLine;
window.setMusicEnabled = setMusicEnabled;
window.setSoundEnabled = setSoundEnabled;
window.getMusicEnabled = getMusicEnabled;
window.getSoundEnabled = getSoundEnabled;
