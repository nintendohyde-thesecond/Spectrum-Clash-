#!/usr/bin/env python3
# Add EVEN MORE fire effects to Red Hot

with open('game.js', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Enhance fire arms with MORE flames
old_fire_arm = '''    // Helper: draw glowing fire arm
    const drawFireArm = (sx, sy, ex, ey, isBack) => {
      c.save(); c.lineCap = "round";
      c.globalAlpha = isBack ? 0.6 : 1;
      c.strokeStyle = fireDim; c.lineWidth = lw+10;
      c.shadowBlur = flash?0:14; c.shadowColor = fireMid;
      c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
      c.strokeStyle = fireMid; c.lineWidth = lw+4;
      c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
      c.strokeStyle = fireCore; c.lineWidth = lw;
      c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
      // Glowing fist
      c.fillStyle = flash?"#ffffff":rhC.fire5;
      c.shadowBlur = flash?0:16; c.shadowColor = fireCore;
      c.beginPath(); c.arc(ex,ey,9,0,Math.PI*2); c.fill();
      c.restore();
    };'''

new_fire_arm = '''    // Helper: draw glowing fire arm with INTENSE flames
    const drawFireArm = (sx, sy, ex, ey, isBack) => {
      c.save(); c.lineCap = "round";
      c.globalAlpha = isBack ? 0.6 : 1;
      // Outer fire glow
      c.strokeStyle = rhC.fire2; c.lineWidth = lw+18;
      c.shadowBlur = flash?0:20; c.shadowColor = rhC.fire3;
      c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
      // Mid fire layer
      c.strokeStyle = fireDim; c.lineWidth = lw+12;
      c.shadowBlur = flash?0:16; c.shadowColor = fireMid;
      c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
      // Inner fire
      c.strokeStyle = fireMid; c.lineWidth = lw+6;
      c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
      // Core
      c.strokeStyle = fireCore; c.lineWidth = lw+2;
      c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
      // White-hot center
      if (!flash) {
        c.strokeStyle = "#ffffff"; c.lineWidth = lw*0.5; c.globalAlpha = (isBack?0.4:0.7)*pulse;
        c.shadowBlur = 12; c.shadowColor = "#ffff00";
        c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
        c.globalAlpha = isBack ? 0.6 : 1;
      }
      // Fire wisps along arm
      if (!flash) {
        const midX = (sx+ex)/2, midY = (sy+ey)/2;
        for (let w=0; w<6; w++) {
          const wt = w/6;
          const wx = sx+(ex-sx)*wt, wy = sy+(ey-sy)*wt;
          const wAngle = Math.atan2(ey-sy, ex-sx) + Math.PI/2 + (Math.random()-0.5)*0.6;
          const wLen = 8 + Math.random()*12;
          const wFlick = Math.sin(ft*3+w+wx)*0.4+0.6;
          c.globalAlpha = (isBack?0.3:0.5)*wFlick;
          c.strokeStyle = w%3===0?rhC.fire5:w%3===1?rhC.fire4:rhC.fire3;
          c.lineWidth = 2.5-w*0.3;
          c.shadowBlur = 10; c.shadowColor = rhC.fire4;
          c.beginPath(); c.moveTo(wx,wy); c.lineTo(wx+Math.cos(wAngle)*wLen, wy+Math.sin(wAngle)*wLen); c.stroke();
        }
      }
      // Glowing fist with fire burst
      c.globalAlpha = isBack ? 0.6 : 1;
      c.fillStyle = flash?"#ffffff":rhC.fire5;
      c.shadowBlur = flash?0:20; c.shadowColor = rhC.fire5;
      c.beginPath(); c.arc(ex,ey,11,0,Math.PI*2); c.fill();
      if (!flash) {
        c.fillStyle = "#ffffff"; c.globalAlpha = (isBack?0.4:0.7)*pulse;
        c.shadowBlur = 14; c.shadowColor = "#ffff00";
        c.beginPath(); c.arc(ex,ey,6,0,Math.PI*2); c.fill();
      }
      c.restore();
    };'''

content = content.replace(old_fire_arm, new_fire_arm)

# 2. Add fire particles from feet when moving
old_back_limbs = '''    // ── BACK LIMBS ───────────────────────────────────────────────────────────
    // Back leg — obsidian armor
    let bLX = f*-10, bLY = 46;
    if (rhMoving) { const sw=Math.sin(walkT)*14; bLX=f*-10-sw*0.5; bLY=46-Math.abs(sw)*0.25; }
    if (pose==="spear-lunge") bLX=f*-14;
    drawArmorLimb(f*-8, hipOY, bLX, bLY, true);
    // Back arm — fire arm
    drawFireArm(freeSX, freeSY, freeEX, freeEY, true);'''

new_back_limbs = '''    // ── BACK LIMBS ───────────────────────────────────────────────────────────
    // Back leg — obsidian armor
    let bLX = f*-10, bLY = 46;
    if (rhMoving) { const sw=Math.sin(walkT)*14; bLX=f*-10-sw*0.5; bLY=46-Math.abs(sw)*0.25; }
    if (pose==="spear-lunge") bLX=f*-14;
    drawArmorLimb(f*-8, hipOY, bLX, bLY, true);
    // Fire particles from back foot when moving
    if (rhMoving && !flash) {
      c.save();
      for (let fp=0; fp<5; fp++) {
        const fpAngle = Math.PI + (Math.random()-0.5)*1.2;
        const fpDist = 8 + Math.random()*12;
        const fpx = bLX + Math.cos(fpAngle)*fpDist;
        const fpy = bLY + Math.sin(fpAngle)*fpDist;
        const fpFlick = Math.sin(ft*4+fp)*0.4+0.6;
        c.globalAlpha = 0.5*fpFlick;
        c.fillStyle = fp<2?rhC.fire5:fp<3?rhC.fire4:rhC.fire3;
        c.shadowBlur = 12; c.shadowColor = rhC.fire4;
        c.beginPath(); c.arc(fpx, fpy, 4-fp*0.6, 0, Math.PI*2); c.fill();
      }
      c.restore();
    }
    // Back arm — fire arm
    drawFireArm(freeSX, freeSY, freeEX, freeEY, true);'''

content = content.replace(old_back_limbs, new_back_limbs)

# 3. Add fire particles from front foot
old_front_leg = '''    // ── FRONT LEG — obsidian armor with shin guard ────────────────────────────
    let fLX = f*10, fLY = 42;
    if (rhMoving) { const sw=Math.sin(walkT)*14; fLX=f*10+sw*0.5; fLY=42-Math.abs(sw)*0.25; }
    if (pose==="spear-lunge") fLX=f*20;
    drawArmorLimb(f*8, hipOY, fLX, fLY, false);'''

new_front_leg = '''    // ── FRONT LEG — obsidian armor with shin guard ────────────────────────────
    let fLX = f*10, fLY = 42;
    if (rhMoving) { const sw=Math.sin(walkT)*14; fLX=f*10+sw*0.5; fLY=42-Math.abs(sw)*0.25; }
    if (pose==="spear-lunge") fLX=f*20;
    drawArmorLimb(f*8, hipOY, fLX, fLY, false);
    // Fire particles from front foot when moving
    if (rhMoving && !flash) {
      c.save();
      for (let fp=0; fp<6; fp++) {
        const fpAngle = Math.PI + (Math.random()-0.5)*1.4;
        const fpDist = 10 + Math.random()*14;
        const fpx = fLX + Math.cos(fpAngle)*fpDist;
        const fpy = fLY + Math.sin(fpAngle)*fpDist;
        const fpFlick = Math.sin(ft*4+fp+1)*0.4+0.6;
        c.globalAlpha = 0.6*fpFlick;
        c.fillStyle = fp<2?rhC.fire5:fp<4?rhC.fire4:rhC.fire3;
        c.shadowBlur = 14; c.shadowColor = rhC.fire5;
        c.beginPath(); c.arc(fpx, fpy, 5-fp*0.6, 0, Math.PI*2); c.fill();
      }
      c.restore();
    }'''

content = content.replace(old_front_leg, new_front_leg)

# 4. Add fire erupting from elbows
old_fire_effects = '''    // ── FIRE EFFECTS — erupting from all joints ───────────────────────────────
    if (!flash) {
      c.save();
      // Shoulder fire jets - ENHANCED WITH MORE FLAMES'''

new_fire_effects = '''    // ── FIRE EFFECTS — erupting from all joints ───────────────────────────────
    if (!flash) {
      c.save();
      // Elbow fire jets - NEW!
      for (const [jx, jy] of [[freeEX,freeEY],[spearAX,spearAY]]) {
        for (let i=0;i<8;i++) {
          const ang=-Math.PI/2+(Math.random()-0.5)*1.3;
          const len=8+Math.random()*16;
          const flick=Math.sin(ft*3.5+i+jx)*0.4+0.6;
          c.globalAlpha=0.55*flick;
          c.strokeStyle=i<2?rhC.fire5:i<4?rhC.fire4:i<6?rhC.fire3:rhC.fire2;
          c.lineWidth=3-i*0.3; c.lineCap="round";
          c.shadowBlur=12; c.shadowColor=rhC.fire4;
          c.beginPath(); c.moveTo(jx,jy); c.lineTo(jx+Math.cos(ang)*len,jy+Math.sin(ang)*len); c.stroke();
        }
      }
      // Knee fire jets - NEW!
      const kneeY = hipOY + (fLY-hipOY)*0.5;
      for (const [jx, jy] of [[f*8+(fLX-f*8)*0.5,kneeY],[f*-8+(bLX-f*-8)*0.5,hipOY+(bLY-hipOY)*0.5]]) {
        for (let i=0;i<6;i++) {
          const ang=-Math.PI/2+(Math.random()-0.5)*1.0;
          const len=6+Math.random()*12;
          const flick=Math.sin(ft*3+i+jy)*0.4+0.6;
          c.globalAlpha=0.5*flick;
          c.strokeStyle=i<2?rhC.fire5:i<3?rhC.fire4:rhC.fire3;
          c.lineWidth=2.5-i*0.35;
          c.shadowBlur=10; c.shadowColor=rhC.fire3;
          c.beginPath(); c.moveTo(jx,jy); c.lineTo(jx+Math.cos(ang)*len,jy+Math.sin(ang)*len); c.stroke();
        }
      }
      // Shoulder fire jets - ENHANCED WITH MORE FLAMES'''

content = content.replace(old_fire_effects, new_fire_effects)

# 5. Add fire trail when dashing
old_chest_core = '''      // Glowing fire core emblem on chest
      const embY = rh.body.y + rh.body.height*0.38;
      const ep = Math.sin(ft*2.5)*0.3+0.7;
      c.globalAlpha = ep;
      c.fillStyle = rhC.fire4; c.shadowBlur = 20; c.shadowColor = rhC.fire5;
      c.beginPath(); c.arc(0, embY, 7, 0, Math.PI*2); c.fill();
      c.fillStyle = rhC.fire5; c.shadowBlur = 10; c.globalAlpha = ep*0.9;
      c.beginPath(); c.arc(0, embY, 4, 0, Math.PI*2); c.fill();
      c.fillStyle = "#ffffff"; c.globalAlpha = ep*0.7;
      c.beginPath(); c.arc(0, embY, 2, 0, Math.PI*2); c.fill();
      c.globalAlpha = 1; c.shadowBlur = 0;'''

new_chest_core = '''      // Glowing fire core emblem on chest - ENHANCED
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
      c.globalAlpha = 1; c.shadowBlur = 0;'''

content = content.replace(old_chest_core, new_chest_core)

# 6. Enhance flame hair to be more dramatic
old_flame_hair = '''    // ── FLAME HAIR ───────────────────────────────────────────────────────────
    if (!flash && rh.flameHair) {
      c.save();
      for (const strand of rh.flameHair.strands) {
        const wave = Math.sin(ft*strand.waveSpeed*10+strand.x*0.1)*strand.waveAmp;
        const baseY = strand.baseY, tipY = baseY-strand.height+wave;
        const hGrad = c.createLinearGradient(strand.x, baseY, strand.x+wave*0.5, tipY);
        hGrad.addColorStop(0, rhC.fire3);
        hGrad.addColorStop(0.5, rhC.fire4);
        hGrad.addColorStop(1, "rgba(255,220,0,0)");
        c.fillStyle = hGrad; c.globalAlpha = 0.9;
        c.shadowBlur = 10; c.shadowColor = rhC.fire3;
        c.beginPath();
        c.moveTo(strand.x-3, baseY);
        c.quadraticCurveTo(strand.x+wave, baseY-strand.height*0.5, strand.x+wave*0.5, tipY);
        c.lineTo(strand.x+wave*0.5+3, tipY);
        c.quadraticCurveTo(strand.x+wave+3, baseY-strand.height*0.5, strand.x+3, baseY);
        c.closePath(); c.fill();
      }
      c.shadowBlur=0; c.restore();
    }'''

new_flame_hair = '''    // ── FLAME HAIR — MASSIVE INFERNO CROWN ───────────────────────────────────
    if (!flash && rh.flameHair) {
      c.save();
      for (const strand of rh.flameHair.strands) {
        const wave = Math.sin(ft*strand.waveSpeed*10+strand.x*0.1)*strand.waveAmp;
        const baseY = strand.baseY, tipY = baseY-strand.height*1.3+wave;
        // Outer glow
        const hGrad1 = c.createLinearGradient(strand.x, baseY, strand.x+wave*0.5, tipY);
        hGrad1.addColorStop(0, rhC.fire2);
        hGrad1.addColorStop(0.4, rhC.fire3);
        hGrad1.addColorStop(0.7, rhC.fire4);
        hGrad1.addColorStop(1, "rgba(255,170,0,0)");
        c.fillStyle = hGrad1; c.globalAlpha = 0.5;
        c.shadowBlur = 16; c.shadowColor = rhC.fire3;
        c.beginPath();
        c.moveTo(strand.x-5, baseY);
        c.quadraticCurveTo(strand.x+wave*1.2, baseY-strand.height*0.6, strand.x+wave*0.6, tipY);
        c.lineTo(strand.x+wave*0.6+5, tipY);
        c.quadraticCurveTo(strand.x+wave*1.2+5, baseY-strand.height*0.6, strand.x+5, baseY);
        c.closePath(); c.fill();
        // Main flame
        const hGrad2 = c.createLinearGradient(strand.x, baseY, strand.x+wave*0.5, tipY);
        hGrad2.addColorStop(0, rhC.fire3);
        hGrad2.addColorStop(0.4, rhC.fire4);
        hGrad2.addColorStop(0.75, rhC.fire5);
        hGrad2.addColorStop(1, "rgba(255,255,0,0)");
        c.fillStyle = hGrad2; c.globalAlpha = 0.95;
        c.shadowBlur = 14; c.shadowColor = rhC.fire4;
        c.beginPath();
        c.moveTo(strand.x-3, baseY);
        c.quadraticCurveTo(strand.x+wave, baseY-strand.height*0.5, strand.x+wave*0.5, tipY);
        c.lineTo(strand.x+wave*0.5+3, tipY);
        c.quadraticCurveTo(strand.x+wave+3, baseY-strand.height*0.5, strand.x+3, baseY);
        c.closePath(); c.fill();
        // White-hot core
        const hGrad3 = c.createLinearGradient(strand.x, baseY, strand.x+wave*0.5, tipY-10);
        hGrad3.addColorStop(0, rhC.fire4);
        hGrad3.addColorStop(0.5, "#ffffff");
        hGrad3.addColorStop(1, "rgba(255,255,255,0)");
        c.fillStyle = hGrad3; c.globalAlpha = 0.7*pulse;
        c.shadowBlur = 12; c.shadowColor = "#ffff00";
        c.beginPath();
        c.moveTo(strand.x-1.5, baseY);
        c.quadraticCurveTo(strand.x+wave*0.8, baseY-strand.height*0.4, strand.x+wave*0.4, tipY-10);
        c.lineTo(strand.x+wave*0.4+1.5, tipY-10);
        c.quadraticCurveTo(strand.x+wave*0.8+1.5, baseY-strand.height*0.4, strand.x+1.5, baseY);
        c.closePath(); c.fill();
      }
      c.shadowBlur=0; c.restore();
    }'''

content = content.replace(old_flame_hair, new_flame_hair)

with open('game.js', 'w', encoding='utf-8') as f:
    f.write(content)

print("✓ Added EVEN MORE fire effects:")
print("  - Enhanced fire arms with wisps and white-hot cores")
print("  - Fire particles from feet when moving")
print("  - Fire erupting from elbows (8 flames each)")
print("  - Fire erupting from knees (6 flames each)")
print("  - Enhanced chest core with fire rays")
print("  - Massive flame hair with triple-layer gradient")
print("  - White-hot cores throughout")
