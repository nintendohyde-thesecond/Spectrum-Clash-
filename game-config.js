window.GAME_CONFIG = {
  fighters: {
    blue: {
      label: "Light Blue Hero",
      renderStyle: "hero",
      hoverHeight: 18,
      speed: 9.2,
      dashSpeed: 17.0,
      dashRecharge: 0.55,
      controls: {
        left: "a",
        right: "d",
        jump: "w",
        attack: "Space",
        dash: "z"
      },
      comboResetFrames: 42,
      attacks: [
        {
          name: "digital strike",
          damage: 11,
          range: 100,
          cooldown: 12,
          activeFrames: 14,
          stretch: 12,
          knockback: 4.5,
          lift: 0.8,
          status: "Digital Strike!",
          pose: "jab",
          hitLimb: "lead-hand"
        },
        {
          name: "photon slice",
          damage: 13,
          range: 110,
          cooldown: 15,
          activeFrames: 16,
          stretch: 22,
          knockback: 5.5,
          lift: 1.2,
          status: "Photon Slice!",
          pose: "cross",
          hitLimb: "rear-hand"
        },
        {
          name: "nexus burst",
          damage: 14,
          range: 105,
          cooldown: 18,
          activeFrames: 19,
          stretch: 20,
          knockback: 6.0,
          lift: 2.8,
          status: "Nexus Burst!",
          pose: "uppercut",
          hitLimb: "knee"
        },
        {
          name: "quantum finisher",
          damage: 18,
          range: 125,
          cooldown: 26,
          activeFrames: 30,
          stretch: 34,
          knockback: 9.5,
          lift: 3.5,
          status: "Quantum Finisher!",
          pose: "hero-kick",
          hitLimb: "lead-hand"
        }
      ]
    },
    red: {
      label: "Crimson Knight",
      renderStyle: "knight",
      hoverHeight: 0,
      speed: 5.2,
      dashSpeed: 13.5,
      dashRecharge: 0.48,
      controls: {
        left: "ArrowLeft",
        right: "ArrowRight",
        jump: "ArrowUp",
        attack: "/",
        dash: "ShiftRight"
      },
      comboResetFrames: 42,
      attacks: [
        {
          name: "piercing stab",
          damage: 14,
          range: 125,
          cooldown: 13,
          activeFrames: 8,
          stretch: 16,
          knockback: 4.8,
          lift: 0.7,
          status: "Piercing Stab!",
          pose: "scarlet-jab",
          hitLimb: "lead-hand"
        },
        {
          name: "crimson slash",
          damage: 18,
          range: 165,
          cooldown: 26,
          activeFrames: 16,
          stretch: 30,
          knockback: 7.5,
          lift: 1.6,
          status: "Crimson Slash!",
          pose: "moon-kick",
          hitLimb: "kick"
        },
        {
          name: "overhead smash",
          damage: 20,
          range: 115,
          cooldown: 24,
          activeFrames: 11,
          stretch: 16,
          knockback: 6.2,
          lift: 4.6,
          status: "Overhead Smash!",
          pose: "shadow-elbow",
          hitLimb: "lead-hand"
        },
        {
          name: "spinning reaver",
          damage: 16,
          range: 175,
          cooldown: 38,
          activeFrames: 20,
          stretch: 34,
          knockback: 9.2,
          lift: 0.5,
          status: "Spinning Reaver!",
          pose: "crimson-sweep",
          hitLimb: "kick"
        }
      ]
    },
    shadow: {
      label: "Shadow Brawler",
      renderStyle: "shadow",
      hoverHeight: 0,
      speed: 7.0,
      dashSpeed: 15.0,
      dashRecharge: 0.5,
      controls: {
        left: "ArrowLeft",
        right: "ArrowRight",
        jump: "ArrowUp",
        attack: "/",
        dash: "ShiftRight"
      },
      comboResetFrames: 38,
      attacks: [
        {
          name: "shadow strike",
          damage: 17,
          range: 95,
          cooldown: 14,
          activeFrames: 7,
          stretch: 16,
          knockback: 5.2,
          lift: 1.0,
          status: "Shadow Strike!",
          pose: "jab",
          hitLimb: "lead-hand"
        },
        {
          name: "void punch",
          damage: 17,
          range: 108,
          cooldown: 17,
          activeFrames: 8,
          stretch: 20,
          knockback: 6.0,
          lift: 1.4,
          status: "Void Punch!",
          pose: "cross",
          hitLimb: "rear-hand"
        },
        {
          name: "phantom uppercut",
          damage: 17,
          range: 100,
          cooldown: 20,
          activeFrames: 10,
          stretch: 22,
          knockback: 6.5,
          lift: 3.4,
          status: "Phantom Uppercut!",
          pose: "uppercut",
          hitLimb: "rear-hand"
        },
        {
          name: "dark sweep",
          damage: 17,
          range: 130,
          cooldown: 28,
          activeFrames: 13,
          stretch: 36,
          knockback: 9.2,
          lift: 2.2,
          status: "Dark Sweep!",
          pose: "spin-kick",
          hitLimb: "kick"
        }
      ]
    },
    redhoot: {
      label: "Red Inferno",
      renderStyle: "redhoot",
      hoverHeight: 0,
      speed: 8.2,
      dashSpeed: 16.0,
      dashRecharge: 0.55,
      controls: {
        left: "ArrowLeft",
        right: "ArrowRight",
        jump: "ArrowUp",
        attack: "/",
        dash: "ShiftRight"
      },
      comboResetFrames: 40,
      attacks: [
        {
          name: "Flame Spear Jab",
          damage: 10,
          range: 130,
          cooldown: 14,
          activeFrames: 7,
          stretch: 28,
          knockback: 4.8,
          lift: 0.8,
          status: "Flame Spear Jab!",
          pose: "spear-jab",
          hitLimb: "lead-hand"
        },
        {
          name: "Burning Lunge",
          damage: 16,
          range: 155,
          cooldown: 20,
          activeFrames: 9,
          stretch: 38,
          knockback: 7.0,
          lift: 1.5,
          status: "Burning Lunge!",
          pose: "spear-lunge",
          hitLimb: "lead-hand"
        },
        {
          name: "Scorching Uppercut",
          damage: 20,
          range: 110,
          cooldown: 22,
          activeFrames: 10,
          stretch: 20,
          knockback: 6.5,
          lift: 4.5,
          status: "Scorching Uppercut!",
          pose: "spear-uppercut",
          hitLimb: "lead-hand"
        },
        {
          name: "Spinning Inferno",
          damage: 26,
          range: 145,
          cooldown: 32,
          activeFrames: 14,
          stretch: 44,
          knockback: 10.0,
          lift: 2.5,
          status: "Spinning Inferno!",
          pose: "spear-spin",
          hitLimb: "lead-hand"
        }
      ]
    }
  }
};
