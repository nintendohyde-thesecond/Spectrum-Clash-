#!/usr/bin/env python3
# Redesign the torso to have proper angular armor plates like the reference image

with open('game.js', 'r', encoding='utf-8') as f:
    content = f.read()

# Replace the entire torso section with proper angular armor
old_torso = '''    // ── TORSO — dark obsidian with glowing chest core ─────────────────────────
    c.save();
    // Subtle fire glow (not massive aura)
    if (!flash) {
      c.globalAlpha = 0.15*pulse;
      c.fillStyle = rhC.fire3; c.shadowBlur = 18; c.shadowColor = rhC.fire4;
      c.beginPath(); c.roundRect(rh.body.x-5, rh.body.y-5, rh.body.width+10, rh.body.height+10, rh.body.radius+3); c.fill();
      c.shadowBlur = 0;
    }
    // Obsidian base
    c.globalAlpha = 1;
    c.fillStyle = obsidian;
    c.beginPath(); c.roundRect(rh.body.x-2, rh.body.y-2, rh.body.width+4, rh.body.height+4, rh.body.radius+2); c.fill();
    // Dark armor body
    const bGrad = c.createLinearGradient(rh.body.x, rh.body.y, rh.body.x+rh.body.width, rh.body.y+rh.body.height);
    bGrad.addColorStop(0, flash?"#ffffff":darkArmor);
    bGrad.addColorStop(0.5, flash?"#ffffff":obsidian);
    bGrad.addColorStop(1, flash?"#ffffff":"#0d0500");
    c.fillStyle = bGrad;
    c.beginPath(); c.roundRect(rh.body.x, rh.body.y, rh.body.width, rh.body.height, rh.body.radius); c.fill();
    if (!flash) {
      // Gold trim on armor edges
      c.strokeStyle = goldTrim; c.lineWidth = 1.5; c.globalAlpha = 0.8;
      c.shadowBlur = 5; c.shadowColor = goldBright;
      c.beginPath(); c.roundRect(rh.body.x, rh.body.y, rh.body.width, rh.body.height, rh.body.radius); c.stroke();
      c.shadowBlur = 0; c.globalAlpha = 1;
      // Exposed chest — dark skin strip (human skin, not fire)
      const cGrad = c.createLinearGradient(0, rh.body.y+4, 0, rh.body.y+rh.body.height*0.7);
      cGrad.addColorStop(0, "#4a2a18"); cGrad.addColorStop(1, "#2a1508");
      c.fillStyle = cGrad;
      c.beginPath(); c.roundRect(-8, rh.body.y+4, 16, rh.body.height*0.65, 3); c.fill();
      // Glowing fire core emblem on chest - ENHANCED
      const embY = rh.body.y + rh.body.height*0.38;
      const ep = Math.sin(ft*2.5)*0.3+0.7;
      // Outer pulse
      c.globalAlpha = ep*0.4;
      c.fillStyle = rhC.fire3; c.shadowBlur = 28; c.shadowColor = rhC.fire4;
      c.beginPath(); c.arc(0, embY, 12, 0, Math.PI*2); c.fill();
      // Mid layer
      c.globalAlpha = ep*0.7;
      c.fillStyle = rhC.fire4; c.shadowBlur = 22; c.shadowColor = rhC.fire5;
      c.beginPath(); c.arc(0, embY, 8, 0, Math.PI*2); c.fill();
      // Inner core
      c.fillStyle = rhC.fire5; c.shadowBlur = 16; c.globalAlpha = ep*0.9;
      c.beginPath(); c.arc(0, embY, 5, 0, Math.PI*2); c.fill();
      // White-hot center
      c.fillStyle = "#ffffff"; c.globalAlpha = ep*0.85;
      c.shadowBlur = 12; c.shadowColor = "#ffff00";
      c.beginPath(); c.arc(0, embY, 2.5, 0, Math.PI*2); c.fill();
      // Fire rays from core
      for (let ray=0; ray<8; ray++) {
        const rayAngle = (ray/8)*Math.PI*2 + ft*0.5;
        const rayLen = 8 + Math.sin(ft*2+ray)*4;
        c.globalAlpha = ep*0.6;
        c.strokeStyle = ray%2===0?rhC.fire5:rhC.fire4;
        c.lineWidth = 2; c.lineCap = "round";
        c.shadowBlur = 10; c.shadowColor = rhC.fire5;
        c.beginPath();
        c.moveTo(Math.cos(rayAngle)*5, embY+Math.sin(rayAngle)*5);
        c.lineTo(Math.cos(rayAngle)*rayLen, embY+Math.sin(rayAngle)*rayLen);
        c.stroke();
      }
      c.globalAlpha = 1; c.shadowBlur = 0;
      // Angular shoulder pauldrons with gold trim
      for (const [px, dir] of [[rh.body.x-1, -1], [rh.body.x+rh.body.width+1, 1]]) {
        // Pauldron base
        c.fillStyle = darkArmor;
        c.beginPath();
        c.moveTo(px, rh.body.y-2);
        c.lineTo(px+dir*16, rh.body.y-2);
        c.lineTo(px+dir*18, rh.body.y+8);
        c.lineTo(px+dir*14, rh.body.y+16);
        c.lineTo(px, rh.body.y+14);
        c.closePath(); c.fill();
        // Gold trim on pauldron
        c.strokeStyle = goldTrim; c.lineWidth = 1.5; c.globalAlpha = 0.85;
        c.shadowBlur = 5; c.shadowColor = goldBright;
        c.beginPath();
        c.moveTo(px, rh.body.y-2);
        c.lineTo(px+dir*16, rh.body.y-2);
        c.lineTo(px+dir*18, rh.body.y+8);
        c.lineTo(px+dir*14, rh.body.y+16);
        c.stroke();
        c.shadowBlur = 0; c.globalAlpha = 1;
        // Fire erupting from pauldron top - MODERATE
        for (let fi = 0; fi < 5; fi++) {
          const fang = -Math.PI/2 + (fi-2)*0.3 + Math.sin(ft*2+fi)*0.15;
          const flen = 14 + Math.sin(ft*3+fi)*6;
          const fflick = Math.sin(ft*4+fi)*0.3+0.7;
          c.globalAlpha = 0.7*fflick;
          c.strokeStyle = fi<2?rhC.fire5:fi<3?rhC.fire4:rhC.fire3; 
          c.lineWidth = 2.8-fi*0.4; c.lineCap="round";
          c.shadowBlur = 10; c.shadowColor = rhC.fire3;
          const px2 = px+dir*8;
          c.beginPath(); c.moveTo(px2, rh.body.y-2); c.lineTo(px2+Math.cos(fang)*flen, rh.body.y-2+Math.sin(fang)*flen); c.stroke();
        }
        c.shadowBlur = 0; c.globalAlpha = 1;
      }
    }
    c.restore();'''

new_torso = '''    // ── TORSO — ANGULAR DARK ARMOR with orange/gold trim ─────────────────────
    c.save();
    // Subtle fire glow behind body
    if (!flash) {
      c.globalAlpha = 0.12*pulse;
      c.fillStyle = rhC.fire3; c.shadowBlur = 20; c.shadowColor = rhC.fire4;
      c.beginPath(); c.roundRect(rh.body.x-6, rh.body.y-6, rh.body.width+12, rh.body.height+12, rh.body.radius+4); c.fill();
      c.shadowBlur = 0;
    }

    // ── MAIN BODY — pure black base ──────────────────────────────────────────
    c.globalAlpha = 1;
    c.fillStyle = obsidian;
    c.beginPath(); c.roundRect(rh.body.x-2, rh.body.y-2, rh.body.width+4, rh.body.height+4, rh.body.radius+2); c.fill();

    // ── CHEST ARMOR PLATES — angular dark panels ─────────────────────────────
    if (!flash) {
      // Left chest plate
      c.fillStyle = "#0a0300";
      c.beginPath();
      c.moveTo(-14, rh.body.y+2);
      c.lineTo(-2,  rh.body.y+2);
      c.lineTo(-2,  rh.body.y+28);
      c.lineTo(-6,  rh.body.y+34);
      c.lineTo(-16, rh.body.y+30);
      c.lineTo(-16, rh.body.y+8);
      c.closePath(); c.fill();
      // Right chest plate
      c.beginPath();
      c.moveTo(14,  rh.body.y+2);
      c.lineTo(2,   rh.body.y+2);
      c.lineTo(2,   rh.body.y+28);
      c.lineTo(6,   rh.body.y+34);
      c.lineTo(16,  rh.body.y+30);
      c.lineTo(16,  rh.body.y+8);
      c.closePath(); c.fill();

      // Orange/gold trim on chest plates
      c.strokeStyle = goldTrim; c.lineWidth = 1.8; c.globalAlpha = 0.9;
      c.shadowBlur = 7; c.shadowColor = goldBright;
      // Left plate trim
      c.beginPath();
      c.moveTo(-14, rh.body.y+2);
      c.lineTo(-2,  rh.body.y+2);
      c.lineTo(-2,  rh.body.y+28);
      c.lineTo(-6,  rh.body.y+34);
      c.lineTo(-16, rh.body.y+30);
      c.stroke();
      // Right plate trim
      c.beginPath();
      c.moveTo(14,  rh.body.y+2);
      c.lineTo(2,   rh.body.y+2);
      c.lineTo(2,   rh.body.y+28);
      c.lineTo(6,   rh.body.y+34);
      c.lineTo(16,  rh.body.y+30);
      c.stroke();
      c.shadowBlur = 0; c.globalAlpha = 1;

      // ── EXPOSED CHEST CENTER — dark skin ─────────────────────────────────
      const cGrad = c.createLinearGradient(0, rh.body.y+2, 0, rh.body.y+rh.body.height*0.7);
      cGrad.addColorStop(0, "#3d2010"); cGrad.addColorStop(0.5, "#2a1508"); cGrad.addColorStop(1, "#1a0d04");
      c.fillStyle = cGrad;
      c.beginPath();
      c.moveTo(-2, rh.body.y+2);
      c.lineTo(2,  rh.body.y+2);
      c.lineTo(6,  rh.body.y+34);
      c.lineTo(0,  rh.body.y+38);
      c.lineTo(-6, rh.body.y+34);
      c.closePath(); c.fill();

      // ── GLOWING CHEST CORE ────────────────────────────────────────────────
      const embY = rh.body.y + rh.body.height*0.35;
      const ep = Math.sin(ft*2.5)*0.3+0.7;
      c.globalAlpha = ep*0.35;
      c.fillStyle = rhC.fire3; c.shadowBlur = 22; c.shadowColor = rhC.fire4;
      c.beginPath(); c.arc(0, embY, 10, 0, Math.PI*2); c.fill();
      c.globalAlpha = ep*0.7;
      c.fillStyle = rhC.fire4; c.shadowBlur = 16; c.shadowColor = rhC.fire5;
      c.beginPath(); c.arc(0, embY, 6, 0, Math.PI*2); c.fill();
      c.globalAlpha = ep*0.9;
      c.fillStyle = rhC.fire5; c.shadowBlur = 10;
      c.beginPath(); c.arc(0, embY, 3.5, 0, Math.PI*2); c.fill();
      c.globalAlpha = ep*0.8;
      c.fillStyle = "#ffffff"; c.shadowBlur = 8; c.shadowColor = "#ffff00";
      c.beginPath(); c.arc(0, embY, 1.8, 0, Math.PI*2); c.fill();
      c.globalAlpha = 1; c.shadowBlur = 0;

      // ── ABDOMINAL ARMOR PLATES ────────────────────────────────────────────
      const abdY = rh.body.y + 36;
      for (let ab=0; ab<3; ab++) {
        const ay = abdY + ab*9;
        const aw = 22 - ab*3;
        c.fillStyle = "#0a0300";
        c.beginPath(); c.roundRect(-aw/2, ay, aw, 7, 2); c.fill();
        c.strokeStyle = goldTrim; c.lineWidth = 1.2; c.globalAlpha = 0.6;
        c.shadowBlur = 4; c.shadowColor = goldBright;
        c.beginPath(); c.roundRect(-aw/2, ay, aw, 7, 2); c.stroke();
        c.shadowBlur = 0; c.globalAlpha = 1;
      }

      // ── MASSIVE ANGULAR PAULDRONS ─────────────────────────────────────────
      for (const [px, dir] of [[rh.body.x-1, -1], [rh.body.x+rh.body.width+1, 1]]) {
        // Outer pauldron plate
        c.fillStyle = "#050200";
        c.beginPath();
        c.moveTo(px,        rh.body.y-4);
        c.lineTo(px+dir*20, rh.body.y-4);
        c.lineTo(px+dir*24, rh.body.y+6);
        c.lineTo(px+dir*22, rh.body.y+18);
        c.lineTo(px+dir*16, rh.body.y+24);
        c.lineTo(px,        rh.body.y+20);
        c.closePath(); c.fill();
        // Inner pauldron plate (slightly lighter)
        c.fillStyle = "#0d0500";
        c.beginPath();
        c.moveTo(px,        rh.body.y-2);
        c.lineTo(px+dir*16, rh.body.y-2);
        c.lineTo(px+dir*19, rh.body.y+6);
        c.lineTo(px+dir*17, rh.body.y+16);
        c.lineTo(px+dir*12, rh.body.y+20);
        c.lineTo(px,        rh.body.y+17);
        c.closePath(); c.fill();
        // Orange/gold trim on pauldron edges
        c.strokeStyle = goldTrim; c.lineWidth = 2; c.globalAlpha = 0.9;
        c.shadowBlur = 8; c.shadowColor = goldBright;
        c.beginPath();
        c.moveTo(px,        rh.body.y-4);
        c.lineTo(px+dir*20, rh.body.y-4);
        c.lineTo(px+dir*24, rh.body.y+6);
        c.lineTo(px+dir*22, rh.body.y+18);
        c.lineTo(px+dir*16, rh.body.y+24);
        c.stroke();
        // Bright accent line on pauldron
        c.strokeStyle = goldBright; c.lineWidth = 1; c.globalAlpha = 0.6;
        c.shadowBlur = 5; c.shadowColor = goldBright;
        c.beginPath();
        c.moveTo(px+dir*4,  rh.body.y);
        c.lineTo(px+dir*18, rh.body.y);
        c.lineTo(px+dir*20, rh.body.y+8);
        c.stroke();
        c.shadowBlur = 0; c.globalAlpha = 1;
        // Fire erupting from pauldron top
        for (let fi = 0; fi < 5; fi++) {
          const fang = -Math.PI/2 + (fi-2)*0.28 + Math.sin(ft*2+fi)*0.12;
          const flen = 14 + Math.sin(ft*3+fi)*6;
          const fflick = Math.sin(ft*4+fi)*0.3+0.7;
          c.globalAlpha = 0.7*fflick;
          c.strokeStyle = fi<2?rhC.fire5:fi<3?rhC.fire4:rhC.fire3;
          c.lineWidth = 2.5-fi*0.35; c.lineCap="round";
          c.shadowBlur = 10; c.shadowColor = rhC.fire3;
          const px2 = px+dir*10;
          c.beginPath(); c.moveTo(px2, rh.body.y-4); c.lineTo(px2+Math.cos(fang)*flen, rh.body.y-4+Math.sin(fang)*flen); c.stroke();
        }
        c.shadowBlur = 0; c.globalAlpha = 1;
      }

      // ── WAIST/BELT ARMOR ─────────────────────────────────────────────────
      c.fillStyle = "#050200";
      c.beginPath();
      c.moveTo(-16, rh.body.y+54);
      c.lineTo(16,  rh.body.y+54);
      c.lineTo(18,  rh.body.y+62);
      c.lineTo(-18, rh.body.y+62);
      c.closePath(); c.fill();
      c.strokeStyle = goldTrim; c.lineWidth = 1.5; c.globalAlpha = 0.8;
      c.shadowBlur = 5; c.shadowColor = goldBright;
      c.beginPath();
      c.moveTo(-16, rh.body.y+54);
      c.lineTo(16,  rh.body.y+54);
      c.lineTo(18,  rh.body.y+62);
      c.lineTo(-18, rh.body.y+62);
      c.closePath(); c.stroke();
      // Belt buckle
      c.fillStyle = goldBright; c.globalAlpha = 0.9;
      c.shadowBlur = 8; c.shadowColor = goldBright;
      c.beginPath(); c.roundRect(-5, rh.body.y+55, 10, 6, 2); c.fill();
      c.shadowBlur = 0; c.globalAlpha = 1;
    } else {
      // Flash state — simple fill
      c.fillStyle = "#ffffff";
      c.beginPath(); c.roundRect(rh.body.x, rh.body.y, rh.body.width, rh.body.height, rh.body.radius); c.fill();
    }
    c.restore();'''

content = content.replace(old_torso, new_torso)

with open('game.js', 'w', encoding='utf-8') as f:
    f.write(content)

print("✓ Redesigned armor body:")
print("  - Angular chest plates (left + right) with orange trim")
print("  - Exposed dark skin center strip")
print("  - Glowing fire core emblem")
print("  - 3 abdominal armor plates with gold trim")
print("  - Massive angular pauldrons (2-layer) with bright trim")
print("  - Waist/belt armor with gold buckle")
print("  - Fire erupting from pauldron tops")
print("")
print("NOW: Looks like the reference image!")
