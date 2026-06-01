// Game Constants
// Centralized magic numbers for better maintainability

// Game constants attached to window for non-module environment
// Physics
window.GRAVITY = 0.55;
window.FLOOR_Y = 580;

// Canvas dimensions
window.CANVAS_WIDTH = 1440;
window.CANVAS_HEIGHT = 720;
window.WORLD_WIDTH = 2400;

// Character health values
window.HEALTH_VALUES = {
  hero: 1500,      // Light Blue Hero
  knight: 2000,    // Crimson Knight
  shadow: 1600,    // Shadow Brawler
  default: 1000
};

// Audio volume defaults
window.AUDIO_VOLUME = {
  DEFAULT: 0.14,
  SOUND_EFFECT: 0.6,
  VOICE_LINE: 0.85,
  MIN_GAIN: 0.0001
};

// Audio timing (in seconds)
window.AUDIO_TIMING = {
  GAIN_RAMP_UP: 0.02,
  GAIN_RAMP_DOWN: 0.05,
  DRUM_DURATION: 0.18,
  DRUM_STOP: 0.22,
  MUSIC_START_DELAY: 0.05,
  VOICE_LINE_COOLDOWN: 3000, // milliseconds
  MUSIC_LOOP_BUFFER: 200 // milliseconds
};

// Audio frequencies (Hz)
window.AUDIO_FREQUENCIES = {
  D2: 73.42,
  F2: 87.31,
  G2: 98.00,
  A2: 110.00,
  C3: 130.81,
  D3: 146.83,
  F3: 174.61,
  A3: 220.00,
  C4: 261.63,
  D4: 293.66,
  DRUM_START: 100,
  DRUM_END: 30,
  ACCENT_440: 440,
  ACCENT_660: 660
};

// Music pattern values
window.MUSIC_PATTERN = {
  BEAT_DURATIONS: [0.45, 0.35, 0.30, 0.60, 0.28],
  INTENSITIES: [0.8, 1.0, 1.25, 0.6, 1.4],
  LOOP_COUNTS: [40, 50, 55, 30, 65],
  BASS_INTENSITY: 0.4,
  LEAD_INTENSITY: 0.11,
  ACCENT_INTENSITY: 0.18,
  ACCENT_2_INTENSITY: 0.12,
  SPECIAL_LOOP: 8
};

// Particle settings
window.PARTICLE_SETTINGS = {
  LEVELS: {
    FULL: 'full',
    LOW: 'low',
    OFF: 'off'
  },
  DEFAULT_LEVEL: 'low'
};

// Camera
window.CAMERA = {
  INITIAL_X: 0,
  INVALID_X: -1
};

// Game state
window.GAME_STATE = {
  INITIAL_TIME: 0,
  INITIAL_CAMERA_X: 0
};
