// Use globals from constants.js
function getMaxHealth(renderStyle) {
  return window.HEALTH_VALUES[renderStyle] || window.HEALTH_VALUES.default;
}

function createFighter(options) {
  return {
    name: options.name,
    label: options.label,
    renderStyle: options.renderStyle || "default",
    hoverHeight: options.hoverHeight || 0,
    color: options.color,
    accent: options.accent,
    attackSet: options.attackSet,
    comboResetFrames: options.comboResetFrames,
    x: options.x,
    y: FLOOR_Y,
    width: 52,
    height: 120,
    velocityX: 0,
    velocityY: 0,
    pushX: 0,
    speed: options.speed || 5.35,
    jumpStrength: 12.5,
    dashSpeed: options.dashSpeed || 10.5,
    dashRecharge: options.dashRecharge || 0.8,
    health: getMaxHealth(options.renderStyle),
    maxHealth: getMaxHealth(options.renderStyle),
    facing: options.facing,
    attackRange: options.attackSet[0].range,
    attackDamage: options.attackSet[0].damage,
    attackCooldown: 0,
    attackTimer: 0,
    attackStretch: 0,
    activeAttack: null,
    attackHitConsumed: false,
    dashTimer: 0,
    dashCooldown: 0,
    dashMeter: 100,
    dashDirection: options.facing,
    dashPose: null,
    dashHitLanded: false,
    comboTimer: 0,
    comboIndex: 0,
    comboCount: 0,
    comboDisplayTimer: 0,
    inCombo: false,
    hitFlash: 0,
    wins: 0,
    specialMeter: 0,
    specialMeter2: 0,
    specialMove2Active: false,
    specialMove2Timer: 0,
    specialMove2Phase: 0,
    specialActive: false,
    specialTimer: 0,
    specialPhase: 0,
    specialFrozen: false,
    comboStunTimer: 0,
    frozenByComboStun: false,
    knightSpecialActive: false,
    knightSpecialTimer: 0,
    knightSpecialPhase: 0,
    knightSpikes: [],
    ultimateCutscene: false,
    ultimateCutsceneTimer: 0,
    ultimateName: "",
    isCharging: false,
    chargingTimer: 0,
    isDead: false,
    deathTimer: 0,
    deathParticles: [],
    rangedCooldown: 0,
    rangedMeter: 100,
    rangedAttackPose: false,
    rangedAttackTimer: 0,
    speedPoints: options.baseSpeedPoints || 0,
    maxSpeedPoints: 1000,
    fightEndingBlast: false,
    fightEndingBlastTimer: 0,
    shadowHandsActive: false,
    shadowHandsTimer: 0,
    tentacleStrike: false,
    tentacleTimer: 0,
    tentacleTarget: null,
    tentacleDamageDealt: false,
    burningEffect: false,
    burningTimer: 0,
    burningDamageInterval: 0,
    animationManager: null,
    neuralLinkReady: false,
    neuralLinkWindow: 0
  };
}

function spawnHitParticles(attacker, defender, attackStep, hitParticles) {
  if (!hitParticles) return;
  const burstX = defender.x + attacker.facing * 16;
  const burstY = defender.y - 48;
  const count = attackStep.pose === "spin-kick" || attackStep.pose === "hero-kick" || attackStep.pose === "moon-kick" ? 16 : attackStep.pose === "uppercut" || attackStep.pose === "shadow-elbow" ? 14 : 10;

  for (let index = 0; index < count; index += 1) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.75;
    const speed = 1.8 + Math.random() * (attackStep.knockback * 0.8);
    hitParticles.push({
      x: burstX,
      y: burstY,
      velocityX: Math.cos(angle) * speed * 0.7 + (Math.random() - 0.5) * 0.6,
      velocityY: Math.sin(angle) * speed - Math.random() * (attackStep.lift + 1.8),
      life: 18 + Math.random() * 10,
      maxLife: 26 + Math.random() * 8,
      size: 3 + Math.random() * ((attackStep.pose === "spin-kick" || attackStep.pose === "hero-kick" || attackStep.pose === "moon-kick") ? 5 : 3),
      color: "#ffffff",
      shape: "spark"
    });
  }

  for (let index = 0; index < Math.max(6, Math.floor(count * 0.7)); index += 1) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 0.9;
    const speed = 1.3 + Math.random() * (attackStep.knockback * 0.45);
    hitParticles.push({
      x: burstX,
      y: burstY + Math.random() * 12 - 6,
      velocityX: Math.cos(angle) * speed * 0.75 + (Math.random() - 0.5) * 0.5,
      velocityY: Math.sin(angle) * speed - Math.random() * (attackStep.lift + 0.8),
      life: 16 + Math.random() * 12,
      maxLife: 22 + Math.random() * 10,
      size: 2 + Math.random() * 3,
      color: defender.color,
      shape: "ember"
    });
  }
}

// Expose for browser global use
window.getMaxHealth = getMaxHealth;
window.createFighter = createFighter;
window.spawnHitParticles = spawnHitParticles;
window.__actualSpawnHitParticles = spawnHitParticles; // For game.js to avoid circular reference
