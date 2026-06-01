window.toScreenX = function toScreenX(worldX, cameraX) {
  return worldX - cameraX;
}

window.drawNeonStroke = function drawNeonStroke(ctx, x1, y1, x2, y2, color, width = 2, blur = 12, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

window.drawGroundContact = function drawGroundContact(ctx, x, y, w, color, alpha = 0.35) {
  const glow = ctx.createRadialGradient(x, y, 4, x, y, w);
  glow.addColorStop(0, color);
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.ellipse(x, y, w, w * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

window.drawParticles = function drawParticles(ctx, hitParticles, particleLevel, cameraX = 0) {
  if (!hitParticles.length || particleLevel === "off") return;

  const toScreenX = (worldX) => worldX - cameraX;

  // Draw all sparks in one batch (no per-particle save/restore or shadowBlur)
  ctx.save();
  for (const p of hitParticles) {
    if (p.shape === "spark") {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.life / p.maxLife;
      ctx.beginPath();
      ctx.arc(toScreenX(p.x), p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Draw all embers in one batch
  ctx.save();
  for (const p of hitParticles) {
    if (p.shape === "ember") {
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.life / p.maxLife;
      ctx.beginPath();
      ctx.arc(toScreenX(p.x), p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
