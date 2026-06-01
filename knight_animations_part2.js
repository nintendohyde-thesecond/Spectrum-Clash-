Object.assign(KNIGHT_ANIMATIONS, {
  comboFinisher: {
    duration: 32,
    priority: 3,
    cancellable: false,
    poses: [
      // Crimson Sweep - Low sweeping leg attack
      // Wind-up (frames 0-8)
      { bodyY: 2, bodyLean: -10, bodyRotation: -0.2, armL: {x: -20, y: -54}, armR: {x: 20, y: -54}, legL: {x: -16, y: 26}, legR: {x: 16, y: 30}, headY: 2 },
      { bodyY: 3, bodyLean: -12, bodyRotation: -0.25, armL: {x: -22, y: -56}, armR: {x: 22, y: -56}, legL: {x: -18, y: 24}, legR: {x: 18, y: 32}, headY: 3 },
      { bodyY: 4, bodyLean: -14, bodyRotation: -0.3, armL: {x: -24, y: -58}, armR: {x: 24, y: -58}, legL: {x: -20, y: 22}, legR: {x: 20, y: 34}, headY: 4 },
      { bodyY: 5, bodyLean: -16, bodyRotation: -0.35, armL: {x: -26, y: -60}, armR: {x: 26, y: -60}, legL: {x: -22, y: 20}, legR: {x: 22, y: 36}, headY: 5 },
      { bodyY: 6, bodyLean: -18, bodyRotation: -0.4, armL: {x: -28, y: -62}, armR: {x: 28, y: -62}, legL: {x: -24, y: 18}, legR: {x: 24, y: 38}, headY: 6 },
      { bodyY: 7, bodyLean: -20, bodyRotation: -0.45, armL: {x: -30, y: -64}, armR: {x: 30, y: -64}, legL: {x: -26, y: 16}, legR: {x: 26, y: 40}, headY: 7 },
      { bodyY: 8, bodyLean: -22, bodyRotation: -0.5, armL: {x: -32, y: -66}, armR: {x: 32, y: -66}, legL: {x: -28, y: 14}, legR: {x: 28, y: 42}, headY: 8 },
      { bodyY: 9, bodyLean: -24, bodyRotation: -0.55, armL: {x: -34, y: -68}, armR: {x: 34, y: -68}, legL: {x: -30, y: 12}, legR: {x: 30, y: 44}, headY: 9 },
      // Sweep strike (frames 8-18)
      { bodyY: 8, bodyLean: 16, bodyRotation: 0.5, armL: {x: -32, y: -70}, armR: {x: 32, y: -70}, legL: {x: -12, y: 20}, legR: {x: 40, y: 10, extend: 38}, headY: -4, effect: 'crimsonSweep' },
      { bodyY: 7, bodyLean: 18, bodyRotation: 0.6, armL: {x: -30, y: -72}, armR: {x: 30, y: -72}, legL: {x: -10, y: 18}, legR: {x: 44, y: 8, extend: 42}, headY: -5, effect: 'groundShake' },
      { bodyY: 6, bodyLean: 20, bodyRotation: 0.65, armL: {x: -28, y: -74}, armR: {x: 28, y: -74}, legL: {x: -8, y: 16}, legR: {x: 46, y: 6, extend: 44}, headY: -6 },
      { bodyY: 5, bodyLean: 20, bodyRotation: 0.65, armL: {x: -28, y: -74}, armR: {x: 28, y: -74}, legL: {x: -8, y: 16}, legR: {x: 46, y: 6, extend: 44}, headY: -6 },
      { bodyY: 4, bodyLean: 18, bodyRotation: 0.6, armL: {x: -28, y: -72}, armR: {x: 28, y: -72}, legL: {x: -10, y: 18}, legR: {x: 44, y: 8, extend: 40}, headY: -5 },
      { bodyY: 3, bodyLean: 16, bodyRotation: 0.5, armL: {x: -28, y: -70}, armR: {x: 28, y: -70}, legL: {x: -12, y: 20}, legR: {x: 40, y: 10, extend: 36}, headY: -4 },
      { bodyY: 2, bodyLean: 14, bodyRotation: 0.4, armL: {x: -26, y: -68}, armR: {x: 26, y: -68}, legL: {x: -14, y: 22}, legR: {x: 36, y: 12, extend: 32}, headY: -3 },
      { bodyY: 2, bodyLean: 12, bodyRotation: 0.3, armL: {x: -24, y: -66}, armR: {x: 24, y: -66}, legL: {x: -14, y: 24}, legR: {x: 32, y: 14, extend: 28}, headY: -2 },
      { bodyY: 2, bodyLean: 10, bodyRotation: 0.2, armL: {x: -22, y: -64}, armR: {x: 22, y: -64}, legL: {x: -14, y: 26}, legR: {x: 28, y: 16, extend: 24}, headY: -1 },
      { bodyY: 2, bodyLean: 8, bodyRotation: 0.1, armL: {x: -20, y: -62}, armR: {x: 20, y: -62}, legL: {x: -14, y: 26}, legR: {x: 24, y: 18, extend: 20}, headY: 0 },
      { bodyY: 2, bodyLean: 6, bodyRotation: 0.05, armL: {x: -18, y: -60}, armR: {x: 18, y: -60}, legL: {x: -14, y: 26}, legR: {x: 20, y: 20, extend: 16}, headY: 0 },
      { bodyY: 2, bodyLean: 4, bodyRotation: 0, armL: {x: -16, y: -58}, armR: {x: 16, y: -58}, legL: {x: -14, y: 26}, legR: {x: 16, y: 22, extend: 12}, headY: 0 },
      // Recovery (frames 18-32)
      { bodyY: 2, bodyLean: 2, bodyRotation: 0, armL: {x: -16, y: -56}, armR: {x: 16, y: -56}, legL: {x: -14, y: 26}, legR: {x: 14, y: 24, extend: 8}, headY: 0 },
      { bodyY: 2, bodyLean: 1, bodyRotation: 0, armL: {x: -16, y: -54}, armR: {x: 16, y: -54}, legL: {x: -14, y: 26}, legR: {x: 14, y: 26, extend: 4}, headY: 0 },
      { bodyY: 2, bodyLean: 0, bodyRotation: 0, armL: {x: -16, y: -52}, armR: {x: 16, y: -52}, legL: {x: -14, y: 26}, legR: {x: 14, y: 27}, headY: 0 },
      { bodyY: 2, bodyLean: 0, bodyRotation: 0, armL: {x: -16, y: -50}, armR: {x: 16, y: -50}, legL: {x: -14, y: 26}, legR: {x: 14, y: 28}, headY: 0 },
      { bodyY: 2, bodyLean: 0, bodyRotation: 0, armL: {x: -14, y: -48}, armR: {x: 14, y: -48}, legL: {x: -12, y: 28}, legR: {x: 12, y: 28}, headY: 0 },
      { bodyY: 2, bodyLean: 0, bodyRotation: 0, armL: {x: -14, y: -48}, armR: {x: 14, y: -48}, legL: {x: -12, y: 28}, legR: {x: 12, y: 28}, headY: 0 },
      { bodyY: 2, bodyLean: 0, bodyRotation: 0, armL: {x: -14, y: -48}, armR: {x: 14, y: -48}, legL: {x: -12, y: 28}, legR: {x: 12, y: 28}, headY: 0 },
      { bodyY: 2, bodyLean: 0, bodyRotation: 0, armL: {x: -14, y: -48}, armR: {x: 14, y: -48}, legL: {x: -12, y: 28}, legR: {x: 12, y: 28}, headY: 0 },
      { bodyY: 2, bodyLean: 0, bodyRotation: 0, armL: {x: -14, y: -48}, armR: {x: 14, y: -48}, legL: {x: -12, y: 28}, legR: {x: 12, y: 28}, headY: 0 },
      { bodyY: 2, bodyLean: 0, bodyRotation: 0, armL: {x: -14, y: -48}, armR: {x: 14, y: -48}, legL: {x: -12, y: 28}, legR: {x: 12, y: 28}, headY: 0 },
      { bodyY: 2, bodyLean: 0, bodyRotation: 0, armL: {x: -14, y: -48}, armR: {x: 14, y: -48}, legL: {x: -12, y: 28}, legR: {x: 12, y: 28}, headY: 0 },
      { bodyY: 2, bodyLean: 0, bodyRotation: 0, armL: {x: -14, y: -48}, armR: {x: 14, y: -48}, legL: {x: -12, y: 28}, legR: {x: 12, y: 28}, headY: 0 },
    ]
  },

  // backwardRetreat moved earlier in file
  // ── MOVEMENT ───────────────────────────────────────────────────────────────
  forwardRun: {
    duration: 16,
    priority: 1,
    cancellable: true,
    loop: true,
    poses: [
      // Heavy armored march
      { bodyY: 2, bodyLean: 6, armL: {x: -18, y: -46}, armR: {x: 18, y: -50}, legL: {x: -16, y: 26}, legR: {x: 16, y: 30}, headY: 0, effect: 'armorMarch' },
      { bodyY: 3, bodyLean: 7, armL: {x: -20, y: -44}, armR: {x: 20, y: -52}, legL: {x: -18, y: 24}, legR: {x: 18, y: 32}, headY: 0 },
      { bodyY: 4, bodyLean: 8, armL: {x: -22, y: -42}, armR: {x: 22, y: -54}, legL: {x: -20, y: 22}, legR: {x: 20, y: 34}, headY: 0 },
      { bodyY: 4, bodyLean: 8, armL: {x: -22, y: -42}, armR: {x: 22, y: -54}, legL: {x: -20, y: 22}, legR: {x: 20, y: 34}, headY: 0 },
      { bodyY: 3, bodyLean: 7, armL: {x: -20, y: -44}, armR: {x: 20, y: -52}, legL: {x: -18, y: 24}, legR: {x: 18, y: 32}, headY: 0 },
      { bodyY: 2, bodyLean: 6, armL: {x: -18, y: -46}, armR: {x: 18, y: -50}, legL: {x: -16, y: 26}, legR: {x: 16, y: 30}, headY: 0 },
      { bodyY: 2, bodyLean: 6, armL: {x: 18, y: -50}, armR: {x: -18, y: -46}, legL: {x: 16, y: 30}, legR: {x: -16, y: 26}, headY: 0 },
      { bodyY: 3, bodyLean: 7, armL: {x: 20, y: -52}, armR: {x: -20, y: -44}, legL: {x: 18, y: 32}, legR: {x: -18, y: 24}, headY: 0 },
      { bodyY: 4, bodyLean: 8, armL: {x: 22, y: -54}, armR: {x: -22, y: -42}, legL: {x: 20, y: 34}, legR: {x: -20, y: 22}, headY: 0 },
      { bodyY: 4, bodyLean: 8, armL: {x: 22, y: -54}, armR: {x: -22, y: -42}, legL: {x: 20, y: 34}, legR: {x: -20, y: 22}, headY: 0 },
      { bodyY: 3, bodyLean: 7, armL: {x: 20, y: -52}, armR: {x: -20, y: -44}, legL: {x: 18, y: 32}, legR: {x: -18, y: 24}, headY: 0 },
      { bodyY: 2, bodyLean: 6, armL: {x: 18, y: -50}, armR: {x: -18, y: -46}, legL: {x: 16, y: 30}, legR: {x: -16, y: 26}, headY: 0 },
      { bodyY: 2, bodyLean: 6, armL: {x: -18, y: -46}, armR: {x: 18, y: -50}, legL: {x: -16, y: 26}, legR: {x: 16, y: 30}, headY: 0 },
      { bodyY: 3, bodyLean: 7, armL: {x: -20, y: -44}, armR: {x: 20, y: -52}, legL: {x: -18, y: 24}, legR: {x: 18, y: 32}, headY: 0 },
      { bodyY: 4, bodyLean: 8, armL: {x: -22, y: -42}, armR: {x: 22, y: -54}, legL: {x: -20, y: 22}, legR: {x: 20, y: 34}, headY: 0 },
      { bodyY: 3, bodyLean: 7, armL: {x: -20, y: -44}, armR: {x: 20, y: -52}, legL: {x: -18, y: 24}, legR: {x: 18, y: 32}, headY: 0 },
    ]
  },
 

  backwardRetreat: {
    duration: 14,
    priority: 1,
    cancellable: true,
    loop: true,
    poses: [
      // Defensive step back
      { bodyY: 2, bodyLean: -5, armL: {x: -18, y: -50}, armR: {x: 18, y: -50}, legL: {x: -14, y: 26}, legR: {x: 14, y: 30}, headY: 0 },
      { bodyY: 3, bodyLean: -6, armL: {x: -20, y: -52}, armR: {x: 20, y: -52}, legL: {x: -16, y: 24}, legR: {x: 16, y: 32}, headY: 0 },
      { bodyY: 4, bodyLean: -7, armL: {x: -22, y: -54}, armR: {x: 22, y: -54}, legL: {x: -18, y: 22}, legR: {x: 18, y: 34}, headY: 0 },
      { bodyY: 4, bodyLean: -7, armL: {x: -22, y: -54}, armR: {x: 22, y: -54}, legL: {x: -18, y: 22}, legR: {x: 18, y: 34}, headY: 0 },
      { bodyY: 3, bodyLean: -6, armL: {x: -20, y: -52}, armR: {x: 20, y: -52}, legL: {x: -16, y: 24}, legR: {x: 16, y: 32}, headY: 0 },
      { bodyY: 2, bodyLean: -5, armL: {x: -18, y: -50}, armR: {x: 18, y: -50}, legL: {x: -14, y: 26}, legR: {x: 14, y: 30}, headY: 0 },
      { bodyY: 2, bodyLean: -5, armL: {x: 18, y: -50}, armR: {x: -18, y: -50}, legL: {x: 14, y: 30}, legR: {x: -14, y: 26}, headY: 0 },
      { bodyY: 3, bodyLean: -6, armL: {x: 20, y: -52}, armR: {x: -20, y: -52}, legL: {x: 16, y: 32}, legR: {x: -16, y: 24}, headY: 0 },
      { bodyY: 4, bodyLean: -7, armL: {x: 22, y: -54}, armR: {x: -22, y: -54}, legL: {x: 18, y: 34}, legR: {x: -18, y: 22}, headY: 0 },
      { bodyY: 4, bodyLean: -7, armL: {x: 22, y: -54}, armR: {x: -22, y: -54}, legL: {x: 18, y: 34}, legR: {x: -18, y: 22}, headY: 0 },
      { bodyY: 3, bodyLean: -6, armL: {x: 20, y: -52}, armR: {x: -20, y: -52}, legL: {x: 16, y: 32}, legR: {x: -16, y: 24}, headY: 0 },
      { bodyY: 2, bodyLean: -5, armL: {x: 18, y: -50}, armR: {x: -18, y: -50}, legL: {x: 14, y: 30}, legR: {x: -14, y: 26}, headY: 0 },
      { bodyY: 2, bodyLean: -5, armL: {x: -18, y: -50}, armR: {x: 18, y: -50}, legL: {x: -14, y: 26}, legR: {x: 14, y: 30}, headY: 0 },
      { bodyY: 2, bodyLean: -5, armL: {x: -18, y: -50}, armR: {x: 18, y: -50}, legL: {x: -14, y: 26}, legR: {x: 14, y: 30}, headY: 0 },
    ]
  },

});
