// ═══════════════════════════════════════════════════════════════════════════
// CRIMSON KNIGHT ANIMATIONS
// ═══════════════════════════════════════════════════════════════════════════
// Theme: Heavy armored tank fighter - slow, powerful, deliberate movements
// Visual: Crimson glow, armor clanks, blood moon effects

const KNIGHT_ANIMATIONS = {
  // ── IDLE ───────────────────────────────────────────────────────────────────
  idle: {
    duration: 60,
    priority: 0,
    cancellable: true,
    poses: [
      // Heavy defensive stance with armor weight
      { bodyY: 2, armL: {x: -14, y: -48}, armR: {x: 14, y: -48}, legL: {x: -12, y: 28}, legR: {x: 12, y: 28}, headY: 0 },
    ]
  },

  // ── COMBO SYSTEM ───────────────────────────────────────────────────────────
  lightAttack1: {
    duration: 18,
    priority: 2,
    cancellable: true,
    poses: [
      // Scarlet Jab - Heavy armored punch
      // Wind-up (frames 0-4)
      { bodyY: 2, bodyLean: -3, armL: {x: -16, y: -50}, armR: {x: 12, y: -46}, headY: 0 },
      { bodyY: 2, bodyLean: -4, armL: {x: -18, y: -52}, armR: {x: 10, y: -44}, headY: 0 },
      { bodyY: 2, bodyLean: -5, armL: {x: -20, y: -54}, armR: {x: 8, y: -42}, headY: 0 },
      { bodyY: 2, bodyLean: -6, armL: {x: -22, y: -56}, armR: {x: 6, y: -40}, headY: 0 },
      // Strike (frames 4-10)
      { bodyY: 2, bodyLean: 5, armL: {x: 30, y: -48, extend: 20}, armR: {x: -10, y: -52}, headY: 0, effect: 'armorClank' },
      { bodyY: 2, bodyLean: 7, armL: {x: 34, y: -48, extend: 24}, armR: {x: -12, y: -54}, headY: 0, effect: 'crimsonSpark' },
      { bodyY: 2, bodyLean: 8, armL: {x: 36, y: -48, extend: 26}, armR: {x: -14, y: -56}, headY: 0 },
      { bodyY: 2, bodyLean: 7, armL: {x: 34, y: -48, extend: 22}, armR: {x: -12, y: -54}, headY: 0 },
      { bodyY: 2, bodyLean: 6, armL: {x: 32, y: -48, extend: 18}, armR: {x: -10, y: -52}, headY: 0 },
      { bodyY: 2, bodyLean: 5, armL: {x: 30, y: -48, extend: 14}, armR: {x: -8, y: -50}, headY: 0 },
      // Recovery (frames 10-18)
      { bodyY: 2, bodyLean: 3, armL: {x: 26, y: -48, extend: 10}, armR: {x: -6, y: -50}, headY: 0 },
      { bodyY: 2, bodyLean: 2, armL: {x: 22, y: -48, extend: 6}, armR: {x: -4, y: -50}, headY: 0 },
      { bodyY: 2, bodyLean: 1, armL: {x: 18, y: -48, extend: 3}, armR: {x: -2, y: -50}, headY: 0 },
      { bodyY: 2, bodyLean: 0, armL: {x: 16, y: -48}, armR: {x: -14, y: -48}, headY: 0 },
      { bodyY: 2, bodyLean: 0, armL: {x: 14, y: -48}, armR: {x: -14, y: -48}, headY: 0 },
      { bodyY: 2, bodyLean: 0, armL: {x: 14, y: -48}, armR: {x: -14, y: -48}, headY: 0 },
      { bodyY: 2, bodyLean: 0, armL: {x: 14, y: -48}, armR: {x: -14, y: -48}, headY: 0 },
      { bodyY: 2, bodyLean: 0, armL: {x: 14, y: -48}, armR: {x: -14, y: -48}, headY: 0 },
    ]
  },

  lightAttack2: {
    duration: 22,
    priority: 2,
    cancellable: true,
    poses: [
      // Moon Vein Kick - Multi-hit spinning kick
      // Wind-up (frames 0-5)
      { bodyY: 2, bodyLean: -5, bodyRotation: -0.1, armL: {x: -16, y: -50}, armR: {x: 16, y: -50}, legL: {x: -14, y: 26}, legR: {x: 14, y: 30}, headY: 0 },
      { bodyY: 2, bodyLean: -6, bodyRotation: -0.15, armL: {x: -18, y: -52}, armR: {x: 18, y: -52}, legL: {x: -16, y: 24}, legR: {x: 16, y: 32}, headY: 0 },
      { bodyY: 2, bodyLean: -7, bodyRotation: -0.2, armL: {x: -20, y: -54}, armR: {x: 20, y: -54}, legL: {x: -18, y: 22}, legR: {x: 18, y: 34}, headY: 0 },
      { bodyY: 2, bodyLean: -8, bodyRotation: -0.25, armL: {x: -22, y: -56}, armR: {x: 22, y: -56}, legL: {x: -20, y: 20}, legR: {x: 20, y: 36}, headY: 0 },
      { bodyY: 2, bodyLean: -9, bodyRotation: -0.3, armL: {x: -24, y: -58}, armR: {x: 24, y: -58}, legL: {x: -22, y: 18}, legR: {x: 22, y: 38}, headY: 0 },
      // Spin kick (frames 5-14)
      { bodyY: 2, bodyLean: 10, bodyRotation: 0.35, armL: {x: -26, y: -60}, armR: {x: 26, y: -60}, legL: {x: -10, y: 24}, legR: {x: 32, y: -20, extend: 30}, headY: -2, effect: 'moonVein' },
      { bodyY: 2, bodyLean: 12, bodyRotation: 0.4, armL: {x: -28, y: -62}, armR: {x: 28, y: -62}, legL: {x: -8, y: 22}, legR: {x: 36, y: -25, extend: 34}, headY: -3, effect: 'crimsonTrail' },
      { bodyY: 2, bodyLean: 13, bodyRotation: 0.45, armL: {x: -30, y: -64}, armR: {x: 30, y: -64}, legL: {x: -6, y: 20}, legR: {x: 38, y: -30, extend: 36}, headY: -4 },
      { bodyY: 2, bodyLean: 13, bodyRotation: 0.45, armL: {x: -30, y: -64}, armR: {x: 30, y: -64}, legL: {x: -6, y: 20}, legR: {x: 38, y: -30, extend: 36}, headY: -4 },
      { bodyY: 2, bodyLean: 12, bodyRotation: 0.4, armL: {x: -28, y: -62}, armR: {x: 28, y: -62}, legL: {x: -8, y: 22}, legR: {x: 36, y: -25, extend: 32}, headY: -3 },
      { bodyY: 2, bodyLean: 10, bodyRotation: 0.3, armL: {x: -26, y: -60}, armR: {x: 26, y: -60}, legL: {x: -10, y: 24}, legR: {x: 32, y: -20, extend: 28}, headY: -2 },
      { bodyY: 2, bodyLean: 8, bodyRotation: 0.2, armL: {x: -24, y: -58}, armR: {x: 24, y: -58}, legL: {x: -12, y: 26}, legR: {x: 28, y: -15, extend: 24}, headY: -1 },
      { bodyY: 2, bodyLean: 6, bodyRotation: 0.1, armL: {x: -22, y: -56}, armR: {x: 22, y: -56}, legL: {x: -14, y: 28}, legR: {x: 24, y: -10, extend: 20}, headY: 0 },
      { bodyY: 2, bodyLean: 4, bodyRotation: 0.05, armL: {x: -20, y: -54}, armR: {x: 20, y: -54}, legL: {x: -14, y: 28}, legR: {x: 20, y: -5, extend: 16}, headY: 0 },
      // Recovery (frames 14-22)
      { bodyY: 2, bodyLean: 2, bodyRotation: 0, armL: {x: -18, y: -52}, armR: {x: 18, y: -52}, legL: {x: -14, y: 28}, legR: {x: 16, y: 0, extend: 12}, headY: 0 },
      { bodyY: 2, bodyLean: 1, bodyRotation: 0, armL: {x: -16, y: -50}, armR: {x: 16, y: -50}, legL: {x: -14, y: 28}, legR: {x: 14, y: 10}, headY: 0 },
      { bodyY: 2, bodyLean: 0, bodyRotation: 0, armL: {x: -14, y: -48}, armR: {x: 14, y: -48}, legL: {x: -14, y: 28}, legR: {x: 14, y: 20}, headY: 0 },
      { bodyY: 2, bodyLean: 0, bodyRotation: 0, armL: {x: -14, y: -48}, armR: {x: 14, y: -48}, legL: {x: -12, y: 28}, legR: {x: 12, y: 26}, headY: 0 },
      { bodyY: 2, bodyLean: 0, bodyRotation: 0, armL: {x: -14, y: -48}, armR: {x: 14, y: -48}, legL: {x: -12, y: 28}, legR: {x: 12, y: 28}, headY: 0 },
      { bodyY: 2, bodyLean: 0, bodyRotation: 0, armL: {x: -14, y: -48}, armR: {x: 14, y: -48}, legL: {x: -12, y: 28}, legR: {x: 12, y: 28}, headY: 0 },
      { bodyY: 2, bodyLean: 0, bodyRotation: 0, armL: {x: -14, y: -48}, armR: {x: 14, y: -48}, legL: {x: -12, y: 28}, legR: {x: 12, y: 28}, headY: 0 },
      { bodyY: 2, bodyLean: 0, bodyRotation: 0, armL: {x: -14, y: -48}, armR: {x: 14, y: -48}, legL: {x: -12, y: 28}, legR: {x: 12, y: 28}, headY: 0 },
    ]
  },

  lightAttack3: {
    duration: 20,
    priority: 2,
    cancellable: true,
    poses: [
      // Shadow Elbow - Close-range elbow strike
      // Wind-up (frames 0-5)
      { bodyY: 2, bodyLean: -6, armL: {x: -18, y: -52}, armR: {x: 16, y: -50}, headY: 0 },
      { bodyY: 2, bodyLean: -7, armL: {x: -20, y: -54}, armR: {x: 18, y: -52}, headY: 0 },
      { bodyY: 2, bodyLean: -8, armL: {x: -22, y: -56}, armR: {x: 20, y: -54}, headY: 0 },
      { bodyY: 2, bodyLean: -9, armL: {x: -24, y: -58}, armR: {x: 22, y: -56}, headY: 0 },
      { bodyY: 2, bodyLean: -10, armL: {x: -26, y: -60}, armR: {x: 24, y: -58}, headY: 0 },
      // Elbow strike (frames 5-12)
      { bodyY: 2, bodyLean: 12, armL: {x: 32, y: -44, extend: 18}, armR: {x: -20, y: -60}, headY: -3, effect: 'shadowElbow' },
      { bodyY: 2, bodyLean: 14, armL: {x: 36, y: -42, extend: 22}, armR: {x: -22, y: -62}, headY: -4, effect: 'armorImpact' },
      { bodyY: 2, bodyLean: 15, armL: {x: 38, y: -40, extend: 24}, armR: {x: -24, y: -64}, headY: -5 },
      { bodyY: 2, bodyLean: 14, armL: {x: 36, y: -42, extend: 20}, armR: {x: -22, y: -62}, headY: -4 },
      { bodyY: 2, bodyLean: 12, armL: {x: 34, y: -44, extend: 16}, armR: {x: -20, y: -60}, headY: -3 },
      { bodyY: 2, bodyLean: 10, armL: {x: 30, y: -46, extend: 12}, armR: {x: -18, y: -58}, headY: -2 },
      { bodyY: 2, bodyLean: 8, armL: {x: 26, y: -48, extend: 8}, armR: {x: -16, y: -56}, headY: -1 },
      // Recovery (frames 12-20)
      { bodyY: 2, bodyLean: 6, armL: {x: 22, y: -48, extend: 4}, armR: {x: -14, y: -54}, headY: 0 },
      { bodyY: 2, bodyLean: 4, armL: {x: 20, y: -48}, armR: {x: -14, y: -52}, headY: 0 },
      { bodyY: 2, bodyLean: 2, armL: {x: 18, y: -48}, armR: {x: -14, y: -50}, headY: 0 },
      { bodyY: 2, bodyLean: 1, armL: {x: 16, y: -48}, armR: {x: -14, y: -48}, headY: 0 },
      { bodyY: 2, bodyLean: 0, armL: {x: 14, y: -48}, armR: {x: -14, y: -48}, headY: 0 },
      { bodyY: 2, bodyLean: 0, armL: {x: 14, y: -48}, armR: {x: -14, y: -48}, headY: 0 },
      { bodyY: 2, bodyLean: 0, armL: {x: 14, y: -48}, armR: {x: -14, y: -48}, headY: 0 },
      { bodyY: 2, bodyLean: 0, armL: {x: 14, y: -48}, armR: {x: -14, y: -48}, headY: 0 },
    ]
  },
};
