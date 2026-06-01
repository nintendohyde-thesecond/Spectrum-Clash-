/**
 * Procedural stage backgrounds — sky, parallax, floor, foreground, atmosphere.
 */
(function () {
  const neon = window.drawNeonStroke;
  const ground = window.drawGroundContact;

  function scroll(cameraX, speed, span) {
    return ((cameraX * speed) % span + span) % span;
  }

  function poly(ctx, points) {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fill();
  }

  function band(ctx, state, y, height, alpha, speed, color, count, drawItem) {
    const { cameraX, canvasWidth: W } = state;
    const span = W / count + 80;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    for (let i = -1; i < count + 2; i++) {
      const x = i * span - scroll(cameraX, speed, span);
      drawItem(x, y, height, i);
    }
    ctx.restore();
  }

  function drawCrystal(ctx, x, baseY, height, color, width) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.shadowBlur = 16;
    ctx.shadowColor = color;
    poly(ctx, [
      [x, baseY - height - 14],
      [x - width, baseY],
      [x + width * 0.35, baseY - 7],
      [x + width, baseY]
    ]);
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = "#ffffff";
    poly(ctx, [
      [x - 2, baseY - height - 5],
      [x - width * 0.35, baseY - 10],
      [x + 2, baseY - 16]
    ]);
    ctx.restore();
  }

  function drawSky(ctx, map, state) {
    const { canvasWidth: W, canvasHeight: H } = state;
    const t = map.theme;
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, t.back);
    grad.addColorStop(0.45, t.mood);
    grad.addColorStop(1, map.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    const halo = ctx.createRadialGradient(W * 0.5, H * 0.22, 20, W * 0.5, H * 0.28, Math.max(W, H) * 0.55);
    halo.addColorStop(0, `${map.accent}44`);
    halo.addColorStop(0.5, `${map.accent2}18`);
    halo.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);
  }

  function drawCelestial(ctx, map, state) {
    const { mapId, canvasWidth: W, floorY } = state;
    const cx = W * 0.78;
    const cy = floorY * 0.18;

    if (mapId === "sunset" || mapId === "desert") {
      const sun = ctx.createRadialGradient(cx, cy, 8, cx, cy, 90);
      sun.addColorStop(0, "#fff8e1");
      sun.addColorStop(0.35, map.accent);
      sun.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = sun;
      ctx.beginPath();
      ctx.arc(cx, cy, 88, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,200,120,0.35)";
      ctx.lineWidth = 2;
      for (let r = 0; r < 12; r++) {
        const a = (r / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * 52, cy + Math.sin(a) * 52);
        ctx.lineTo(cx + Math.cos(a) * 110, cy + Math.sin(a) * 110);
        ctx.stroke();
      }
    } else if (mapId === "neon") {
      ctx.fillStyle = "rgba(220,230,255,0.85)";
      ctx.shadowBlur = 40;
      ctx.shadowColor = "#ffffff";
      ctx.beginPath();
      ctx.arc(W - 70, 55, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    } else if (mapId === "sky") {
      const cloudBands = [
        { y: 30, count: 10, alpha: 0.88, speed: 0.03, scale: 1.0 },
        { y: 58, count: 8, alpha: 0.45, speed: 0.02, scale: 0.82 },
        { y: 90, count: 6, alpha: 0.28, speed: 0.015, scale: 0.7 }
      ];
      cloudBands.forEach(({ y, count, alpha, speed, scale }, bandIndex) => {
        const span = W / Math.max(6, count - 2);
        ctx.fillStyle = `rgba(255,255,255,${alpha})`;
        for (let i = -1; i < count + 2; i++) {
          const x = i * span + bandIndex * 42 - scroll(state.cameraX, speed, span);
          const baseY = y + ((i + bandIndex) % 3) * 10;
          const mainRadius = 18 * scale + (i % 2 ? 6 : 0);
          ctx.beginPath();
          ctx.arc(x, baseY, mainRadius, 0, Math.PI * 2);
          ctx.arc(x + 28 * scale, baseY + 14, 16 * scale, 0, Math.PI * 2);
          ctx.arc(x + 54 * scale, baseY + 6, 14 * scale, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    } else if (mapId === "alien") {
      ctx.fillStyle = "rgba(200,120,255,0.7)";
      ctx.beginPath();
      ctx.arc(90, 50, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(0,230,180,0.55)";
      ctx.beginPath();
      ctx.arc(W - 100, 70, 14, 0, Math.PI * 2);
      ctx.fill();
    } else if (mapId === "ice") {
      ctx.save();
      ctx.globalAlpha = 0.35;
      const aur = ctx.createLinearGradient(0, 40, W, 120);
      aur.addColorStop(0, "rgba(0,255,200,0)");
      aur.addColorStop(0.5, "rgba(120,255,255,0.5)");
      aur.addColorStop(1, "rgba(200,100,255,0)");
      ctx.fillStyle = aur;
      ctx.fillRect(0, 30, W, 90);
      ctx.restore();
    } else if (mapId === "thunder") {
      ctx.fillStyle = "rgba(30,40,80,0.9)";
      for (let i = 0; i < 6; i++) {
        const x = i * 180 - scroll(state.cameraX, 0.06, 180);
        ctx.beginPath();
        ctx.ellipse(x + 60, 55, 70, 28, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawParallax(ctx, map, state) {
    const { floorY, mapId } = state;
    const mid = map.theme.mid;
    const accent = map.accent;
    const accent2 = map.accent2;
    const scene = map.scene;

    if (scene === "cyber") {
      band(ctx, state, floorY - 320, 280, 0.35, 0.09, "#06061a", 10, (x, y, h, i) => {
        const w = 70 + (i % 4) * 24;
        const top = y + (i % 5) * 18;
        ctx.fillRect(x, top, w, floorY - top - 40);
        ctx.fillStyle = i % 2 ? accent : accent2;
        for (let wy = top + 16; wy < floorY - 70; wy += 28) {
          for (let wx = x + 10; wx < x + w - 8; wx += 22) {
            if ((wx + wy + i) % 4 !== 0) ctx.fillRect(wx, wy, 8, 12);
          }
        }
        ctx.fillStyle = "#06061a";
        neon(ctx, x, top, x + w, top, i % 2 ? accent2 : accent, 1.5, 10, 0.5);
      });
      ctx.save();
      ctx.globalAlpha = 0.15;
      ctx.fillStyle = accent2;
      ctx.fillRect(0, floorY - 90, state.canvasWidth, 4);
      ctx.restore();
    } else if (scene === "coliseum") {
      band(ctx, state, floorY - 200, 180, 0.4, 0.1, mid, 8, (x, y, h, i) => {
        ctx.fillRect(x + 20, y + 40, 100, h);
        for (let a = 0; a < 3; a++) {
          ctx.fillRect(x + 10 + a * 36, y + 10, 28, 36);
          poly(ctx, [
            [x + 10 + a * 36, y + 10],
            [x + 24 + a * 36, y - 8],
            [x + 38 + a * 36, y + 10]
          ]);
        }
      });
      ctx.save();
      ctx.globalAlpha = 0.12;
      for (let i = 0; i < 20; i++) {
        const px = (i * 47 - scroll(state.cameraX, 0.15, 47)) % state.canvasWidth;
        ctx.fillStyle = i % 3 ? accent : "#333";
        ctx.fillRect(px, floorY - 120 - (i % 5) * 8, 4, 6);
      }
      ctx.restore();
    } else if (scene === "rooftop") {
      band(ctx, state, floorY - 160, 140, 0.38, 0.11, "#3a2030", 7, (x, y, h, i) => {
        ctx.fillRect(x, y + 30, 130, h);
        ctx.fillStyle = accent2;
        ctx.fillRect(x + 40, y + 8, 24, 28);
        ctx.fillStyle = "#3a2030";
      });
    } else if (scene === "glacier" || scene === "crystal") {
      band(ctx, state, floorY - 150, 170, 0.36, 0.11, mid, 11, (x, y, h, i) => {
        const peak = y - (i % 4) * 30;
        poly(ctx, [
          [x, floorY - 36],
          [x + 50, peak],
          [x + 100, floorY - 36]
        ]);
        ctx.globalAlpha = 0.25;
        ctx.fillStyle = "#fff";
        poly(ctx, [
          [x + 38, floorY - 50],
          [x + 50, peak + 20],
          [x + 58, floorY - 48]
        ]);
        ctx.globalAlpha = 1;
        ctx.fillStyle = mid;
      });
    } else if (scene === "volcano" || scene === "inferno") {
      band(ctx, state, floorY - 200, 200, 0.42, 0.09, mid, 6, (x, y, h, i) => {
        poly(ctx, [
          [x - 30, floorY - 32],
          [x + 70, y - (i % 2) * 50],
          [x + 200, floorY - 32]
        ]);
        if (scene === "volcano") {
          ctx.fillStyle = accent2;
          poly(ctx, [
            [x + 58, y + 10],
            [x + 72, floorY - 28],
            [x + 48, floorY - 28]
          ]);
          ctx.fillStyle = mid;
        }
      });
      if (mapId === "volcano") {
        const vg = ctx.createRadialGradient(state.canvasWidth * 0.5, floorY - 280, 10, state.canvasWidth * 0.5, floorY - 200, 120);
        vg.addColorStop(0, "rgba(255,100,40,0.5)");
        vg.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = vg;
        ctx.fillRect(0, floorY - 400, state.canvasWidth, 200);
      }
    } else if (scene === "temple" || scene === "enchanted") {
      band(ctx, state, floorY - 260, 250, 0.38, 0.12, mid, 11, (x, y, h, i) => {
        ctx.fillRect(x + 38, y + 70, 16, 190);
        ctx.beginPath();
        ctx.arc(x + 46, y + 55, 48 + (i % 3) * 14, 0, Math.PI * 2);
        ctx.fill();
        if (scene === "enchanted") {
          ctx.fillStyle = accent2;
          ctx.globalAlpha = 0.5;
          ctx.beginPath();
          ctx.ellipse(x + 80, y + 120, 12, 18, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
          ctx.fillStyle = mid;
        }
      });
    } else if (scene === "floating") {
      band(ctx, state, floorY - 220, 120, 0.45, 0.08, mid, 7, (x, y, h, i) => {
        ctx.fillStyle = "rgba(70,120,80,0.95)";
        poly(ctx, [
          [x + 20, floorY - 20],
          [x + 90, floorY + 50],
          [x + 160, floorY - 20]
        ]);
        ctx.fillStyle = mid;
      });
    } else if (scene === "desert") {
      band(ctx, state, floorY - 130, 120, 0.4, 0.1, mid, 6, (x, y, h, i) => {
        poly(ctx, [
          [x - 50, floorY - 28],
          [x + 60, y - (i % 2) * 35],
          [x + 180, floorY - 28]
        ]);
      });
      band(ctx, state, floorY - 100, 80, 0.25, 0.14, "#8a6030", 5, (x, y, h, i) => {
        ctx.beginPath();
        ctx.moveTo(x, y + 60);
        ctx.lineTo(x + 30, y);
        ctx.lineTo(x + 60, y + 60);
        ctx.fill();
      });
    } else if (scene === "storm") {
      band(ctx, state, floorY - 240, 220, 0.35, 0.1, mid, 8, (x, y, h, i) => {
        ctx.fillRect(x + 70, y + 50, 18, 190);
        poly(ctx, [
          [x + 50, y + 50],
          [x + 79, y + 10],
          [x + 108, y + 50]
        ]);
      });
    } else if (scene === "xeno") {
      band(ctx, state, floorY - 180, 160, 0.35, 0.11, mid, 10, (x, y, h, i) => {
        ctx.beginPath();
        ctx.ellipse(x + 50, y + 80, 35, 55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = i % 2 ? accent : accent2;
        ctx.beginPath();
        ctx.arc(x + 50, y + 30, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = mid;
      });
    } else if (scene === "bastion") {
      band(ctx, state, floorY - 280, 260, 0.42, 0.09, mid, 7, (x, y, h, i) => {
        ctx.fillRect(x + 10, y + 80, 140, 200);
        for (let t = 0; t < 4; t++) {
          poly(ctx, [
            [x + 20 + t * 32, y + 80],
            [x + 36 + t * 32, y + 50],
            [x + 52 + t * 32, y + 80]
          ]);
        }
        ctx.fillStyle = accent2;
        ctx.fillRect(x + 55, y + 20, 12, 40);
        ctx.fillStyle = mid;
      });
    } else if (scene === "shore") {
      band(ctx, state, floorY - 160, 130, 0.32, 0.1, mid, 9, (x, y, h, i) => {
        ctx.beginPath();
        ctx.moveTo(x, y + 70);
        ctx.quadraticCurveTo(x + 70, y + (i % 2) * 16, x + 140, y + 68);
        ctx.lineTo(x + 140, floorY - 28);
        ctx.lineTo(x, floorY - 28);
        ctx.fill();
      });
    }
  }

  function drawThunderBolt(ctx, map, state) {
    if (state.mapId !== "thunder" || !state.lightningActive) return;
    const { lightningX, floorY } = state;
    ctx.save();
    ctx.globalAlpha = 0.92;
    ctx.strokeStyle = map.accent2;
    ctx.lineWidth = 5;
    ctx.shadowBlur = 28;
    ctx.shadowColor = map.accent2;
    ctx.beginPath();
    ctx.moveTo(lightningX, 0);
    ctx.lineTo(lightningX - 38, 140);
    ctx.lineTo(lightningX + 22, 230);
    ctx.lineTo(lightningX - 12, floorY - 60);
    ctx.stroke();
    ctx.restore();
  }

  function drawFloor(ctx, map, state) {
    const { canvasWidth: W, canvasHeight: H, cameraX, floorY } = state;
    const surfaceY = floorY + 42;
    const accent = map.accent;
    const accent2 = map.accent2;
    const style = map.floorStyle;

    const floorGrad = ctx.createLinearGradient(0, surfaceY, 0, H);
    floorGrad.addColorStop(0, map.floorFill);
    floorGrad.addColorStop(0.5, map.floorFill);
    floorGrad.addColorStop(1, map.floorDeep);
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, surfaceY, W, H - surfaceY);

    ctx.save();
    if (style === "sand") {
      for (let i = -1; i < 12; i++) {
        const x = i * 100 - scroll(cameraX, 0.2, 100);
        ctx.fillStyle = "rgba(255,200,100,0.08)";
        ctx.beginPath();
        ctx.ellipse(x + 50, surfaceY + 40 + (i % 3) * 20, 80, 18, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (style === "ice") {
      ctx.globalAlpha = 0.2;
      ctx.strokeStyle = "#fff";
      for (let x = -scroll(cameraX, 0.3, 80); x < W + 80; x += 80) {
        ctx.beginPath();
        ctx.moveTo(x, surfaceY);
        ctx.lineTo(x + 40, H);
        ctx.stroke();
      }
    } else if (style === "wet") {
      ctx.globalAlpha = 0.35;
      const wet = ctx.createLinearGradient(0, surfaceY, 0, surfaceY + 80);
      wet.addColorStop(0, "rgba(150,180,255,0.4)");
      wet.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = wet;
      ctx.fillRect(0, surfaceY, W, 80);
    } else if (style === "ember" || style === "obsidian") {
      ctx.globalAlpha = 0.25;
      const lava = ctx.createLinearGradient(0, surfaceY + 60, 0, H);
      lava.addColorStop(0, "rgba(255,80,20,0)");
      lava.addColorStop(0.4, "rgba(255,60,10,0.35)");
      lava.addColorStop(1, "rgba(80,20,0,0.6)");
      ctx.fillStyle = lava;
      ctx.fillRect(0, surfaceY + 40, W, H);
    }
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = style === "neon" ? 0.22 : 0.14;
    ctx.strokeStyle = map.gridColor;
    ctx.lineWidth = 1;
    const gridOff = scroll(cameraX, 1, 48);
    for (let x = -gridOff - 80; x <= W + 120; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, surfaceY);
      ctx.lineTo(x + (style === "sand" ? 18 : 28), H);
      ctx.stroke();
    }
    for (let y = surfaceY + 28; y < H; y += 28) {
      ctx.globalAlpha = Math.max(0.04, 0.22 - (y - surfaceY) / 280);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.restore();

    neon(ctx, 0, surfaceY, W, surfaceY, accent, style === "neon" ? 5 : 3.5, 20, 0.9);
    neon(ctx, 0, surfaceY + 6, W, surfaceY + 6, accent2, 1.5, 10, 0.4);

    if (style === "marble" || style === "stone" || style === "tile") {
      ctx.save();
      ctx.globalAlpha = 0.18;
      ctx.strokeStyle = accent;
      const panelOff = scroll(cameraX, 0.5, 128);
      for (let x = -panelOff; x < W + 128; x += 128) {
        ctx.beginPath();
        ctx.roundRect(x + 8, surfaceY + 14, 90, 24, 5);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawForeground(ctx, map, state) {
    const { mapId, cameraX, canvasWidth: W, floorY } = state;
    const surfaceY = floorY + 42;
    const accent = map.accent;
    const accent2 = map.accent2;
    const drift = scroll(cameraX, 0.45, 180);

    ctx.save();
    switch (mapId) {
      case "arena":
        for (let i = -1; i < 10; i++) {
          const x = i * 175 - drift;
          ground(ctx, x + 70, surfaceY + 4, 50, accent, 0.25);
          ctx.fillStyle = "rgba(30,22,38,0.94)";
          ctx.fillRect(x + 54, surfaceY - 58, 32, 58);
          ctx.fillStyle = accent;
          ctx.fillRect(x + 60, surfaceY - 62, 20, 6);
          neon(ctx, x + 70, surfaceY - 56, x + 70, surfaceY - 4, i % 2 ? accent2 : accent, 3, 14, 0.8);
        }
        break;
      case "neon":
        for (let i = -1; i < 9; i++) {
          const x = i * 185 - drift;
          ctx.fillStyle = "rgba(4,6,22,0.96)";
          ctx.fillRect(x + 24, surfaceY - 78, 58, 78);
          ctx.fillRect(x + 108, surfaceY - 48, 44, 48);
          neon(ctx, x + 20, surfaceY - 78, x + 88, surfaceY - 78, i % 2 ? accent : accent2, 2, 14, 0.85);
          neon(ctx, x + 104, surfaceY - 48, x + 158, surfaceY - 48, i % 2 ? accent2 : accent, 2, 14, 0.85);
        }
        neon(ctx, 0, surfaceY - 24, W, surfaceY - 24, accent2, 2, 12, 0.5);
        break;
      case "sunset":
      case "desert": {
        const sand = mapId === "sunset" ? "rgba(72,38,32,0.94)" : "rgba(92,58,24,0.94)";
        ctx.fillStyle = sand;
        ctx.fillRect(0, surfaceY - 26, W, 26);
        neon(ctx, 0, surfaceY - 26, W, surfaceY - 26, accent, 2.5, 12, 0.55);
        for (let i = -1; i < 8; i++) {
          const x = i * 200 - scroll(cameraX, 0.25, 200);
          ctx.fillStyle = "rgba(255,190,100,0.18)";
          ctx.beginPath();
          ctx.ellipse(x + 110, surfaceY - 2, 100, 22, 0, 0, Math.PI * 2);
          ctx.fill();
          if (mapId === "sunset" && i % 2 === 0) {
            ctx.fillStyle = "rgba(180,60,50,0.85)";
            ctx.fillRect(x + 88, surfaceY - 70, 8, 70);
            ctx.fillRect(x + 72, surfaceY - 48, 18, 6);
            ctx.fillRect(x + 94, surfaceY - 36, 16, 6);
          }
        }
        break;
      }
      case "ice":
        for (let i = -1; i < 12; i++) {
          const x = i * 108 - scroll(cameraX, 0.32, 108);
          drawCrystal(ctx, x + 44, surfaceY, 36 + (i % 3) * 16, i % 2 ? "#fff" : accent, 12);
          ground(ctx, x + 44, surfaceY + 2, 36, "#fff", 0.2);
        }
        break;
      case "volcano":
      case "inferno":
        for (let i = -1; i < 10; i++) {
          const x = i * 145 - scroll(cameraX, 0.42, 145);
          ctx.fillStyle = "rgba(28,8,6,0.92)";
          poly(ctx, [
            [x + 28, surfaceY],
            [x + 52, surfaceY - 42],
            [x + 86, surfaceY]
          ]);
          neon(ctx, x + 42, surfaceY - 8, x + 68, surfaceY - 34, accent, 3, 18, 0.85);
          ground(ctx, x + 58, surfaceY + 4, 44, accent, 0.3);
        }
        if (mapId === "inferno") {
          ctx.fillStyle = "rgba(255,60,20,0.35)";
          ctx.fillRect(0, surfaceY + 50, W, 120);
        }
        break;
      case "jungle":
      case "forest":
        for (let i = -1; i < 9; i++) {
          const x = i * 165 - scroll(cameraX, 0.35, 165);
          ctx.fillStyle = "rgba(18,48,24,0.93)";
          ctx.fillRect(x + 50, surfaceY - 92, 28, 92);
          ctx.fillStyle = mapId === "forest" ? "rgba(80,160,90,0.5)" : "rgba(60,150,70,0.48)";
          ctx.beginPath();
          ctx.ellipse(x + 64, surfaceY - 96, 58, 32, 0, 0, Math.PI * 2);
          ctx.fill();
          if (mapId === "jungle") {
            ctx.strokeStyle = accent2;
            ctx.globalAlpha = 0.4;
            ctx.beginPath();
            ctx.moveTo(x + 20, surfaceY - 20);
            ctx.quadraticCurveTo(x + 50, surfaceY - 40, x + 100, surfaceY - 8);
            ctx.stroke();
          }
        }
        break;
      case "sky":
        ctx.fillStyle = "rgba(100,180,120,0.95)";
        ctx.fillRect(0, surfaceY - 20, W, 20);
        neon(ctx, 0, surfaceY - 20, W, surfaceY - 20, accent2, 3, 14, 0.65);
        for (let i = -1; i < 7; i++) {
          const x = i * 200 - scroll(cameraX, 0.28, 200);
          ctx.fillStyle = "rgba(72,58,42,0.95)";
          poly(ctx, [
            [x + 28, surfaceY],
            [x + 100, surfaceY + 62],
            [x + 172, surfaceY]
          ]);
        }
        break;
      case "thunder":
        for (let i = -1; i < 8; i++) {
          const x = i * 200 - scroll(cameraX, 0.4, 200);
          ctx.fillStyle = "rgba(12,16,36,0.93)";
          ctx.fillRect(x + 82, surfaceY - 78, 14, 78);
          neon(ctx, x + 89, surfaceY - 78, x + 108, surfaceY - 112, accent2, 2, 20, 0.75);
          ground(ctx, x + 89, surfaceY + 2, 52, accent, 0.28);
        }
        break;
      case "alien":
        for (let i = -1; i < 11; i++) {
          const x = i * 125 - scroll(cameraX, 0.34, 125);
          drawCrystal(ctx, x + 42, surfaceY, 40 + (i % 4) * 8, i % 2 ? accent : accent2, 10);
          ctx.fillStyle = "rgba(24,8,48,0.88)";
          ctx.beginPath();
          ctx.ellipse(x + 88, surfaceY - 14, 20, 28, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      case "crystal":
        for (let i = -1; i < 12; i++) {
          const x = i * 100 - scroll(cameraX, 0.36, 100);
          drawCrystal(ctx, x + 36, surfaceY, 54 + (i % 3) * 14, i % 2 ? accent : accent2, 14);
          if (i % 3 === 0) drawCrystal(ctx, x + 68, surfaceY, 30, accent2, 8);
        }
        break;
      case "castle":
        for (let i = -1; i < 10; i++) {
          const x = i * 148 - scroll(cameraX, 0.34, 148);
          ctx.fillStyle = "rgba(72,68,82,0.96)";
          ctx.fillRect(x + 20, surfaceY - 38, 108, 38);
          ctx.fillStyle = "rgba(48,44,52,0.96)";
          for (let b = 0; b < 4; b++) ctx.fillRect(x + 26 + b * 24, surfaceY - 52, 14, 14);
          ctx.fillStyle = accent2;
          ctx.fillRect(x + 58, surfaceY - 68, 10, 18);
          neon(ctx, x + 20, surfaceY - 38, x + 128, surfaceY - 38, accent, 2, 10, 0.4);
        }
        break;
      case "ocean":
        ctx.fillStyle = "rgba(58,42,28,0.96)";
        ctx.fillRect(0, surfaceY - 26, W, 26);
        for (let i = -1; i < 11; i++) {
          const x = i * 105 - scroll(cameraX, 0.48, 105);
          ctx.strokeStyle = "rgba(30,20,12,0.55)";
          ctx.lineWidth = 2;
          ctx.strokeRect(x, surfaceY - 24, 92, 22);
          if (i % 3 === 0) {
            ctx.fillStyle = "rgba(40,28,18,0.92)";
            ctx.fillRect(x + 38, surfaceY - 88, 12, 64);
            ctx.fillStyle = accent;
            ctx.beginPath();
            ctx.moveTo(x + 44, surfaceY - 72);
            ctx.lineTo(x + 94, surfaceY - 48);
            ctx.lineTo(x + 44, surfaceY - 44);
            ctx.fill();
          }
        }
        neon(ctx, 0, surfaceY - 26, W, surfaceY - 26, accent, 2, 12, 0.5);
        break;
      default:
        break;
    }
    ctx.restore();
  }

  function drawAtmosphere(ctx, map, state) {
    const { canvasWidth: W, canvasHeight: H, cameraX, floorY } = state;
    ctx.save();
    ctx.globalAlpha = 0.1;
    for (let y = 0; y < H; y += 8) {
      ctx.fillStyle = y % 16 === 0 ? "rgba(255,255,255,0.15)" : "rgba(0,0,0,0.18)";
      ctx.fillRect(0, y, W, 4);
    }
    ctx.globalAlpha = 0.18;
    const chipOff = scroll(cameraX, 0.5, 32);
    for (let x = -chipOff; x < W; x += 32) {
      ctx.fillStyle = x % 64 === 0 ? map.accent : map.accent2;
      ctx.fillRect(Math.round(x), Math.round(floorY - 16), 16, 5);
      ctx.fillRect(Math.round(x + 8), Math.round(floorY + 30), 16, 5);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(0,0,0,0.55)";
    ctx.lineWidth = 4;
    ctx.strokeRect(0, Math.round(floorY - 2), W, 46);

    const vignette = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.75);
    vignette.addColorStop(0, "rgba(0,0,0,0)");
    vignette.addColorStop(1, "rgba(0,0,0,0.35)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  window.MapRenderer = {
    drawScene(ctx, options) {
      const map = options.map;
      const state = {
        mapId: options.mapId,
        map,
        cameraX: options.cameraX,
        floorY: options.floorY,
        canvasWidth: options.canvasWidth,
        canvasHeight: options.canvasHeight,
        lightningActive: options.lightningActive,
        lightningX: options.lightningX
      };
      drawSky(ctx, map, state);
      drawCelestial(ctx, map, state);
      drawParallax(ctx, map, state);
      drawThunderBolt(ctx, map, state);
      drawFloor(ctx, map, state);
      drawForeground(ctx, map, state);
      drawAtmosphere(ctx, map, state);
    }
  };
})();
