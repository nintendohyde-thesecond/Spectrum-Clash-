Object.assign(KNIGHT_ANIMATIONS, {
  // Jump animations for Crimson Knight
  jumpUp: {
    duration: 24,
    priority: 2,
    cancellable: true,
    poses: [
      // Heavy crouch
      { bodyY: 5, bodyLean: 0, armL: {x: -16, y: -46}, armR: {x: 16, y: -46}, legL: {x: -14, y: 24}, legR: {x: 14, y: 24}, headY: 3 },
      { bodyY: 7, bodyLean: 0, armL: {x: -18, y: -44}, armR: {x: 18, y: -44}, legL: {x: -16, y: 22}, legR: {x: 16, y: 22}, headY: 4 },
      { bodyY: 9, bodyLean: 0, armL: {x: -20, y: -42}, armR: {x: 20, y: -42}, legL: {x: -18, y: 20}, legR: {x: 18, y: 20}, headY: 5 },
      { bodyY: 10, bodyLean: 0, armL: {x: -22, y: -40}, armR: {x: 22, y: -40}, legL: {x: -20, y: 18}, legR: {x: 20, y: 18}, headY: 6 },
      // Launch
      { bodyY: 6, bodyLean: 0, armL: {x: -16, y: -54}, armR: {x: 16, y: -54}, legL: {x: -12, y: 30}, legR: {x: 12, y: 30}, headY: 2, effect: 'armorLaunch' },
      { bodyY: 2, bodyLean: 0, armL: {x: -14, y: -58}, armR: {x: 14, y: -58}, legL: {x: -10, y: 32}, legR: {x: 10, y: 32}, headY: 0 },
      { bodyY: -2, bodyLean: 0, armL: {x: -14, y: -60}, armR: {x: 14, y: -60}, legL: {x: -10, y: 34}, legR: {x: 10, y: 34}, headY: -2 },
      { bodyY: -4, bodyLean: 0, armL: {x: -14, y: -62}, armR: {x: 14, y: -62}, legL: {x: -10, y: 36}, legR: {x: 10, y: 36}, headY: -3 },
      // Apex
      { bodyY: -6, bodyLean: 0, armL: {x: -14, y: -62}, armR: {x: 14, y: -62}, legL: {x: -10, y: 36}, legR: {x: 10, y: 36}, headY: -3 },
      { bodyY: -7, bodyLean: 0, armL: {x: -14, y: -62}, armR: {x: 14, y: -62}, legL: {x: -10, y: 36}, legR: {x: 10, y: 36}, headY: -3 },
      { bodyY: -7, bodyLean: 0, armL: {x: -14, y: -62}, armR: {x: 14, y: -62}, legL: {x: -10, y: 36}, legR: {x: 10, y: 36}, headY: -3 },
      { bodyY: -7, bodyLean: 0, armL: {x: -14, y: -62}, armR: {x: 14, y: -62}, legL: {x: -10, y: 36}, legR: {x: 10, y: 36}, headY: -3 },
      { bodyY: -7, bodyLean: 0, armL: {x: -14, y: -62}, armR: {x: 14, y: -62}, legL: {x: -10, y: 36}, legR: {x: 10, y: 36}, headY: -3 },
      { bodyY: -6, bodyLean: 0, armL: {x: -14, y: -62}, armR: {x: 14, y: -62}, legL: {x: -10, y: 36}, legR: {x: 10, y: 36}, headY: -3 },
      { bodyY: -4, bodyLean: 0, armL: {x: -14, y: -60}, armR: {x: 14, y: -60}, legL: {x: -10, y: 34}, legR: {x: 10, y: 34}, headY: -2 },
      { bodyY: -2, bodyLean: 0, armL: {x: -14, y: -58}, armR: {x: 14, y: -58}, legL: {x: -10, y: 32}, legR: {x: 10, y: 32}, headY: 0 },
      // Descent
      { bodyY: 0, bodyLean: 0, armL: {x: -14, y: -56}, armR: {x: 14, y: -56}, legL: {x: -12, y: 30}, legR: {x: 12, y: 30}, headY: 0 },
      { bodyY: 2, bodyLean: 0, armL: {x: -14, y: -54}, armR: {x: 14, y: -54}, legL: {x: -12, y: 28}, legR: {x: 12, y: 28}, headY: 0 },
      { bodyY: 3, bodyLean: 0, armL: {x: -14, y: -52}, armR: {x: 14, y: -52}, legL: {x: -12, y: 28}, legR: {x: 12, y: 28}, headY: 0 },
      { bodyY: 4, bodyLean: 0, armL: {x: -14, y: -50}, armR: {x: 14, y: -50}, legL: {x: -12, y: 28}, legR: {x: 12, y: 28}, headY: 0 },
      { bodyY: 3, bodyLean: 0, armL: {x: -14, y: -48}, armR: {x: 14, y: -48}, legL: {x: -12, y: 28}, legR: {x: 12, y: 28}, headY: 0 },
      { bodyY: 2, bodyLean: 0, armL: {x: -14, y: -48}, armR: {x: 14, y: -48}, legL: {x: -12, y: 28}, legR: {x: 12, y: 28}, headY: 0 },
      { bodyY: 2, bodyLean: 0, armL: {x: -14, y: -48}, armR: {x: 14, y: -48}, legL: {x: -12, y: 28}, legR: {x: 12, y: 28}, headY: 0 },
      { bodyY: 2, bodyLean: 0, armL: {x: -14, y: -48}, armR: {x: 14, y: -48}, legL: {x: -12, y: 28}, legR: {x: 12, y: 28}, headY: 0 },
    ]
  },
});
