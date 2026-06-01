#!/usr/bin/env python3
"""
Animation Generator for Complete Fighting Game System
Generates remaining Hero animations and all other character animations
"""

def generate_hero_landing_animations():
    """Generate Hero landing animations"""
    return """
  // ══════════════════════════════════════════════════════════════════════════
  // LANDING LIGHT (Tech-cushioned landing)
  // ══════════════════════════════════════════════════════════════════════════
  landingLight: {
    duration: 12,
    priority: 2,
    cancellable: true,
    poses: [
      // Impact (frames 0-3)
      { bodyY: 6, bodyLean: 0, armL: {x: -14, y: -48}, armR: {x: 14, y: -48}, legL: {x: -14, y: 26}, legR: {x: 14, y: 26}, headY: 2, effect: 'techCushion' },
      { bodyY: 4, bodyLean: 0, armL: {x: -13, y: -49}, armR: {x: 13, y: -49}, legL: {x: -13, y: 27}, legR: {x: 13, y: 27}, headY: 1 },
      { bodyY: 2, bodyLean: 0, armL: {x: -12, y: -50}, armR: {x: 12, y: -50}, legL: {x: -12, y: 28}, legR: {x: 12, y: 28}, headY: 0 },
      { bodyY: 1, bodyLean: 0, armL: {x: -12, y: -50}, armR: {x: 12, y: -50}, legL: {x: -11, y: 29}, legR: {x: 11, y: 29}, headY: 0 },
      // Recovery (frames 4-12)
      { bodyY: 0, bodyLean: 0, armL: {x: -12, y: -50}, armR: {x: 12, y: -50}, legL: {x: -10, y: 30}, legR: {x: 10, y: 30}, headY: 0 },
      { bodyY: 0, bodyLean: 0, armL: {x: -12, y: -50}, armR: {x: 12, y: -50}, legL: {x: -10, y: 30}, legR: {x: 10, y: 30}, headY: 0 },
      { bodyY: 0, bodyLean: 0, armL: {x: -12, y: -50}, armR: {x: 12, y: -50}, legL: {x: -10, y: 30}, legR: {x: 10, y: 30}, headY: 0 },
      { bodyY: 0, bodyLean: 0, armL: {x: -12, y: -50}, armR: {x: 12, y: -50}, legL: {x: -10, y: 30}, legR: {x: 10, y: 30}, headY: 0 },
      { bodyY: 0, bodyLean: 0, armL: {x: -12, y: -50}, armR: {x: 12, y: -50}, legL: {x: -10, y: 30}, legR: {x: 10, y: 30}, headY: 0 },
      { bodyY: 0, bodyLean: 0, armL: {x: -12, y: -50}, armR: {x: 12, y: -50}, legL: {x: -10, y: 30}, legR: {x: 10, y: 30}, headY: 0 },
      { bodyY: 0, bodyLean: 0, armL: {x: -12, y: -50}, armR: {x: 12, y: -50}, legL: {x: -10, y: 30}, legR: {x: 10, y: 30}, headY: 0 },
      { bodyY: 0, bodyLean: 0, armL: {x: -12, y: -50}, armR: {x: 12, y: -50}, legL: {x: -10, y: 30}, legR: {x: 10, y: 30}, headY: 0 },
    ]
  },

  // ══════════════════════════════════════════════════════════════════════════
  // LANDING HEAVY (Impact landing with screen shake)
  // ══════════════════════════════════════════════════════════════════════════
  landingHeavy: {
    duration: 16,
    priority: 3,
    cancellable: false,
    poses: [
      // Heavy impact (frames 0-5)
      { bodyY: 10, bodyLean: 0, armL: {x: -18, y: -44}, armR: {x: 18, y: -44}, legL: {x: -16, y: 22}, legR: {x: 16, y: 22}, headY: 6, effect: 'heavyImpact' },
      { bodyY: 8, bodyLean: 0, armL: {x: -17, y: -46}, armR: {x: 17, y: -46}, legL: {x: -15, y: 24}, legR: {x: 15, y: 24}, headY: 4 },
      { bodyY: 6, bodyLean: 0, armL: {x: -16, y: -48}, armR: {x: 16, y: -48}, legL: {x: -14, y: 26}, legR: {x: 14, y: 26}, headY: 3 },
      { bodyY: 4, bodyLean: 0, armL: {x: -15, y: -49}, armR: {x: 15, y: -49}, legL: {x: -13, y: 27}, legR: {x: 13, y: 27}, headY: 2 },
      { bodyY: 2, bodyLean: 0, armL: {x: -14, y: -50}, armR: {x: 14, y: -50}, legL: {x: -12, y: 28}, legR: {x: 12, y: 28}, headY: 1 },
      { bodyY: 1, bodyLean: 0, armL: {x: -13, y: -50}, armR: {x: 13, y: -50}, legL: {x: -11, y: 29}, legR: {x: 11, y: 29}, headY: 0 },
      // Recovery (frames 6-16)
      { bodyY: 0, bodyLean: 0, armL: {x: -12, y: -50}, armR: {x: 12, y: -50}, legL: {x: -10, y: 30}, legR: {x: 10, y: 30}, headY: 0 },
      { bodyY: 0, bodyLean: 0, armL: {x: -12, y: -50}, armR: {x: 12, y: -50}, legL: {x: -10, y: 30}, legR: {x: 10, y: 30}, headY: 0 },
      { bodyY: 0, bodyLean: 0, armL: {x: -12, y: -50}, armR: {x: 12, y: -50}, legL: {x: -10, y: 30}, legR: {x: 10, y: 30}, headY: 0 },
      { bodyY: 0, bodyLean: 0, armL: {x: -12, y: -50}, armR: {x: 12, y: -50}, legL: {x: -10, y: 30}, legR: {x: 10, y: 30}, headY: 0 },
      { bodyY: 0, bodyLean: 0, armL: {x: -12, y: -50}, armR: {x: 12, y: -50}, legL: {x: -10, y: 30}, legR: {x: 10, y: 30}, headY: 0 },
      { bodyY: 0, bodyLean: 0, armL: {x: -12, y: -50}, armR: {x: 12, y: -50}, legL: {x: -10, y: 30}, legR: {x: 10, y: 30}, headY: 0 },
      { bodyY: 0, bodyLean: 0, armL: {x: -12, y: -50}, armR: {x: 12, y: -50}, legL: {x: -10, y: 30}, legR: {x: 10, y: 30}, headY: 0 },
      { bodyY: 0, bodyLean: 0, armL: {x: -12, y: -50}, armR: {x: 12, y: -50}, legL: {x: -10, y: 30}, legR: {x: 10, y: 30}, headY: 0 },
      { bodyY: 0, bodyLean: 0, armL: {x: -12, y: -50}, armR: {x: 12, y: -50}, legL: {x: -10, y: 30}, legR: {x: 10, y: 30}, headY: 0 },
      { bodyY: 0, bodyLean: 0, armL: {x: -12, y: -50}, armR: {x: 12, y: -50}, legL: {x: -10, y: 30}, legR: {x: 10, y: 30}, headY: 0 },
    ]
  },
"""


def generate_hero_dash_animations():
    """Generate Hero dash animations"""
    return """
  // ══════════════════════════════════════════════════════════════════════════
  // GROUND DASH FORWARD (Cyber boost with blue streak)
  // ══════════════════════════════════════════════════════════════════════════
  dashForward: {
    duration: 14,
    priority: 2,
    cancellable: true,
    poses: [
      // Startup (frames 0-2)
      { bodyY: 0, bodyLean: 6, armL: {x: -16, y: -52}, armR: {x: 16, y: -52}, legL: {x: -12, y: 28}, legR: {x: 12, y: 32}, headY: 0 },
      { bodyY: 0, bodyLean: 10, armL: {x: -20, y: -54}, armR: {x: 20, y: -54}, legL: {x: -14, y: 26}, legR: {x: 14, y: 34}, headY: 0 },
      // Dash motion (frames 2-10)
      { bodyY: 0, bodyLean: 16, armL: {x: -26, y: -56}, armR: {x: 26, y: -56}, legL: {x: -18, y: 24}, legR: {x: 18, y: 36}, headY: -2, effect: 'cyberBoost' },
      { bodyY: 0, bodyLean: 18, armL: {x: -28, y: -58}, armR: {x: 28, y: -58}, legL: {x: -20, y: 22}, legR: {x: 20, y: 38}, headY: -3 },
      { bodyY: 0, bodyLean: 18, armL: {x: -28, y: -58}, armR: {x: 28, y: -58}, legL: {x: -20, y: 22}, legR: {x: 20, y: 38}, headY: -3 },
      { bodyY: 0, bodyLean: 18, armL: {x: -28, y: -58}, armR: {x: 28, y: -58}, legL: {x: -20, y: 22}, legR: {x: 20, y: 38}, headY: -3 },
      { bodyY: 0, bodyLean: 16, armL: {x: -26, y: -56}, armR: {x: 26, y: -56}, legL: {x: -18, y: 24}, legR: {x: 18, y: 36}, headY: -2 },
      { bodyY: 0, bodyLean: 14, armL: {x: -24, y: -54}, armR: {x: 24, y: -54}, legL: {x: -16, y: 26}, legR: {x: 16, y: 34}, headY: -1 },
      { bodyY: 0, bodyLean: 12, armL: {x: -22, y: -52}, armR: {x: 22, y: -52}, legL: {x: -14, y: 28}, legR: {x: 14, y: 32}, headY: 0 },
      // Recovery (frames 10-14)
      { bodyY: 0, bodyLean: 10, armL: {x: -20, y: -50}, armR: {x: 20, y: -50}, legL: {x: -12, y: 30}, legR: {x: 12, y: 30}, headY: 0 },
      { bodyY: 0, bodyLean: 8, armL: {x: -18, y: -50}, armR: {x: 18, y: -50}, legL: {x: -11, y: 30}, legR: {x: 11, y: 30}, headY: 0 },
      { bodyY: 0, bodyLean: 4, armL: {x: -14, y: -50}, armR: {x: 14, y: -50}, legL: {x: -10, y: 30}, legR: {x: 10, y: 30}, headY: 0 },
      { bodyY: 0, bodyLean: 2, armL: {x: -12, y: -50}, armR: {x: 12, y: -50}, legL: {x: -10, y: 30}, legR: {x: 10, y: 30}, headY: 0 },
      { bodyY: 0, bodyLean: 0, armL: {x: -12, y: -50}, armR: {x: 12, y: -50}, legL: {x: -10, y: 30}, legR: {x: 10, y: 30}, headY: 0 },
    ]
  },

  // ══════════════════════════════════════════════════════════════════════════
  // GROUND DASH BACKWARD (Quick phase-back)
  // ══════════════════════════════════════════════════════════════════════════
  dashBackward: {
    duration: 12,
    priority: 2,
    cancellable: true,
    poses: [
      // Startup (frames 0-2)
      { bodyY: 0, bodyLean: -6, armL: {x: -16, y: -52}, armR: {x: 16, y: -52}, legL: {x: -12, y: 28}, legR: {x: 12, y: 32}, headY: 0 },
      { bodyY: 0, bodyLean: -10, armL: {x: -20, y: -54}, armR: {x: 20, y: -54}, legL: {x: -14, y: 26}, legR: {x: 14, y: 34}, headY: 0 },
      // Dash motion (frames 2-8)
      { bodyY: 0, bodyLean: -14, armL: {x: -24, y: -56}, armR: {x: 24, y: -56}, legL: {x: -16, y: 24}, legR: {x: 16, y: 36}, headY: 0, effect: 'phaseBack' },
      { bodyY: 0, bodyLean: -16, armL: {x: -26, y: -58}, armR: {x: 26, y: -58}, legL: {x: -18, y: 22}, legR: {x: 18, y: 38}, headY: 0 },
      { bodyY: 0, bodyLean: -16, armL: {x: -26, y: -58}, armR: {x: 26, y: -58}, legL: {x: -18, y: 22}, legR: {x: 18, y: 38}, headY: 0 },
      { bodyY: 0, bodyLean: -14, armL: {x: -24, y: -56}, armR: {x: 24, y: -56}, legL: {x: -16, y: 24}, legR: {x: 16, y: 36}, headY: 0 },
      { bodyY: 0, bodyLean: -12, armL: {x: -22, y: -54}, armR: {x: 22, y: -54}, legL: {x: -14, y: 26}, legR: {x: 14, y: 34}, headY: 0 },
      // Recovery (frames 8-12)
      { bodyY: 0, bodyLean: -10, armL: {x: -20, y: -52}, armR: {x: 20, y: -52}, legL: {x: -12, y: 28}, legR: {x: 12, y: 32}, headY: 0 },
      { bodyY: 0, bodyLean: -6, armL: {x: -16, y: -50}, armR: {x: 16, y: -50}, legL: {x: -11, y: 30}, legR: {x: 11, y: 30}, headY: 0 },
      { bodyY: 0, bodyLean: -3, armL: {x: -14, y: -50}, armR: {x: 14, y: -50}, legL: {x: -10, y: 30}, legR: {x: 10, y: 30}, headY: 0 },
      { bodyY: 0, bodyLean: -1, armL: {x: -12, y: -50}, armR: {x: 12, y: -50}, legL: {x: -10, y: 30}, legR: {x: 10, y: 30}, headY: 0 },
      { bodyY: 0, bodyLean: 0, armL: {x: -12, y: -50}, armR: {x: 12, y: -50}, legL: {x: -10, y: 30}, legR: {x: 10, y: 30}, headY: 0 },
    ]
  },

  // ══════════════════════════════════════════════════════════════════════════
  // AIR DASH (Horizontal boost with trail)
  // ══════════════════════════════════════════════════════════════════════════
  airDash: {
    duration: 16,
    priority: 2,
    cancellable: true,
    poses: [
      // Startup (frames 0-3)
      { bodyY: -6, bodyLean: 8, armL: {x: -16, y: -56}, armR: {x: 16, y: -56}, legL: {x: -10, y: 34}, legR: {x: 10, y: 34}, headY: -2 },
      { bodyY: -6, bodyLean: 12, armL: {x: -20, y: -58}, armR: {x: 20, y: -58}, legL: {x: -12, y: 36}, legR: {x: 12, y: 36}, headY: -3 },
      { bodyY: -6, bodyLean: 16, armL: {x: -24, y: -60}, armR: {x: 24, y: -60}, legL: {x: -14, y: 38}, legR: {x: 14, y: 38}, headY: -4 },
      // Boost (frames 3-11)
      { bodyY: -6, bodyLean: 20, armL: {x: -28, y: -62}, armR: {x: 28, y: -62}, legL: {x: -16, y: 40}, legR: {x: 16, y: 40}, headY: -4, effect: 'airBoost' },
      { bodyY: -6, bodyLean: 22, armL: {x: -30, y: -64}, armR: {x: 30, y: -64}, legL: {x: -18, y: 42}, legR: {x: 18, y: 42}, headY: -4 },
      { bodyY: -6, bodyLean: 22, armL: {x: -30, y: -64}, armR: {x: 30, y: -64}, legL: {x: -18, y: 42}, legR: {x: 18, y: 42}, headY: -4 },
      { bodyY: -6, bodyLean: 22, armL: {x: -30, y: -64}, armR: {x: 30, y: -64}, legL: {x: -18, y: 42}, legR: {x: 18, y: 42}, headY: -4 },
      { bodyY: -6, bodyLean: 20, armL: {x: -28, y: -62}, armR: {x: 28, y: -62}, legL: {x: -16, y: 40}, legR: {x: 16, y: 40}, headY: -4 },
      { bodyY: -6, bodyLean: 18, armL: {x: -26, y: -60}, armR: {x: 26, y: -60}, legL: {x: -14, y: 38}, legR: {x: 14, y: 38}, headY: -3 },
      { bodyY: -6, bodyLean: 16, armL: {x: -24, y: -58}, armR: {x: 24, y: -58}, legL: {x: -12, y: 36}, legR: {x: 12, y: 36}, headY: -2 },
      { bodyY: -6, bodyLean: 14, armL: {x: -22, y: -56}, armR: {x: 22, y: -56}, legL: {x: -10, y: 34}, legR: {x: 10, y: 34}, headY: -2 },
      // Recovery (frames 11-16)
      { bodyY: -6, bodyLean: 12, armL: {x: -20, y: -54}, armR: {x: 20, y: -54}, legL: {x: -10, y: 34}, legR: {x: 10, y: 34}, headY: -2 },
      { bodyY: -6, bodyLean: 10, armL: {x: -18, y: -52}, armR: {x: 18, y: -52}, legL: {x: -10, y: 34}, legR: {x: 10, y: 34}, headY: -2 },
      { bodyY: -6, bodyLean: 8, armL: {x: -16, y: -50}, armR: {x: 16, y: -50}, legL: {x: -10, y: 34}, legR: {x: 10, y: 34}, headY: -2 },
      { bodyY: -6, bodyLean: 6, armL: {x: -14, y: -50}, armR: {x: 14, y: -50}, legL: {x: -10, y: 34}, legR: {x: 10, y: 34}, headY: -2 },
      { bodyY: -6, bodyLean: 4, armL: {x: -12, y: -50}, armR: {x: 12, y: -50}, legL: {x: -10, y: 34}, legR: {x: 10, y: 34}, headY: -2 },
    ]
  },
"""


def main():
    print("=" * 70)
    print("ANIMATION SYSTEM GENERATOR")
    print("=" * 70)
    print()
    print("This script generates the remaining animations for the fighting game.")
    print()
    print("PROGRESS:")
    print("  ✅ Animation Framework (100%)")
    print("  ✅ Hero Combat System (100%)")
    print("  ✅ Hero Movement (50%)")
    print("  ⏳ Hero Landing (Ready to generate)")
    print("  ⏳ Hero Dash (Ready to generate)")
    print("  ⏳ Hero Charging (Pending)")
    print("  ⏳ Hero Specials (Pending)")
    print("  ⏳ Hero Ultimate (Pending)")
    print()
    print("=" * 70)
    print()
    
    # Generate landing animations
    landing_code = generate_hero_landing_animations()
    print("✓ Generated Hero Landing animations (28 frames)")
    
    # Generate dash animations
    dash_code = generate_hero_dash_animations()
    print("✓ Generated Hero Dash animations (42 frames)")
    
    print()
    print("=" * 70)
    print("NEXT STEPS:")
    print("  1. Copy generated code to animation_system.js")
    print("  2. Generate charging system (5 animations)")
    print("  3. Generate special moves (2 animations)")
    print("  4. Generate ultimate (1 animation)")
    print("  5. Move to next character (Crimson Knight)")
    print("=" * 70)
    
    # Save to file
    with open("hero_animations_part2.js", "w") as f:
        f.write("// HERO ANIMATIONS - PART 2: Landing & Dash\n")
        f.write("// Add these to HERO_ANIMATIONS object in animation_system.js\n\n")
        f.write(landing_code)
        f.write(dash_code)
    
    print()
    print("✓ Saved to: hero_animations_part2.js")
    print()


if __name__ == "__main__":
    main()
