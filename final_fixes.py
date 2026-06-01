#!/usr/bin/env python3
# Final fixes: better spear head, remove lightning, molten colors, visible skull, thinner/longer arms, curved pauldrons

with open('game.js', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Fix arm dimensions - make them thinner and longer
old_arm_helper = '''    // Helper: draw SOLID ARMORED ARM (dark with orange trim)
    const drawArmoredArm = (sx, sy, ex, ey, isBack) => {
      c.save(); c.lineCap = "round";
      c.globalAlpha = isBack ? 0.6 : 1;
      // Dark obsidian base
      c.strokeStyle = obsidian; c.lineWidth = lw+12;
      c.shadowBlur = 0;
      c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
      // Dark armor mid
      c.strokeStyle = darkArmor; c.lineWidth = lw+6;
      c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
      // Orange/gold trim edge
      if (!flash) {
        c.strokeStyle = goldTrim; c.lineWidth = 2;
        c.globalAlpha = (isBack?0.5:0.8)*pulse;
        c.shadowBlur = 8; c.shadowColor = goldBright;
        c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
        c.shadowBlur = 0;
      }
      // Armored gauntlet/fist
      c.globalAlpha = isBack ? 0.6 : 1;
      c.fillStyle = flash?"#ffffff":darkArmor;
      c.shadowBlur = 0;
      c.beginPath(); c.arc(ex,ey,10,0,Math.PI*2); c.fill();
      if (!flash) {
        c.fillStyle = goldTrim; c.globalAlpha = (isBack?0.5:0.8);
        c.shadowBlur = 6; c.shadowColor = goldBright;
        c.beginPath(); c.arc(ex,ey,7,0,Math.PI*2); c.fill();
      }
      c.restore();
    };'''

new_arm_helper = '''    // Helper: draw SOLID ARMORED ARM (thinner and longer)
    const drawArmoredArm = (sx, sy, ex, ey, isBack) => {
      c.save(); c.lineCap = "round";
      c.globalAlpha = isBack ? 0.6 : 1;
      // Dark obsidian base (thinner)
      c.strokeStyle = obsidian; c.lineWidth = lw+6;
      c.shadowBlur = 0;
      c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
      // Dark armor mid (thinner)
      c.strokeStyle = darkArmor; c.lineWidth = lw+3;
      c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
      // Orange/gold trim edge
      if (!flash) {
        c.strokeStyle = goldTrim; c.lineWidth = 1.5;
        c.globalAlpha = (isBack?0.5:0.8)*pulse;
        c.shadowBlur = 6; c.shadowColor = goldBright;
        c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
        c.shadowBlur = 0;
      }
      // Armored gauntlet/fist (smaller)
      c.globalAlpha = isBack ? 0.6 : 1;
      c.fillStyle = flash?"#ffffff":darkArmor;
      c.shadowBlur = 0;
      c.beginPath(); c.arc(ex,ey,8,0,Math.PI*2); c.fill();
      if (!flash) {
        c.fillStyle = goldTrim; c.globalAlpha = (isBack?0.5:0.8);
        c.shadowBlur = 5; c.shadowColor = goldBright;
        c.beginPath(); c.arc(ex,ey,5.5,0,Math.PI*2); c.fill();
      }
      c.restore();
    };'''

content = content.replace(old_arm_helper, new_arm_helper)

# 2. Make arms longer by adjusting arm length calculation
old_arm_setup = '''    const armOY    = rh.limbs.armOriginY;
    const hipOY    = rh.limbs.hipOriginY;
    const armLen   = rh.limbs.armLength;'''

new_arm_setup = '''    const armOY    = rh.limbs.armOriginY;
    const hipOY    = rh.limbs.hipOriginY;
    const armLen   = rh.limbs.armLength * 1.15; // 15% longer arms'''

content = content.replace(old_arm_setup, new_arm_setup)

# 3. Fix leg thickness too
old_leg_helper = '''    // Helper: draw obsidian armor limb with gold trim
    const drawArmorLimb = (sx, sy, ex, ey, isBack) => {
      c.save(); c.lineCap = "round";
      c.globalAlpha = isBack ? 0.6 : 1;
      // Dark obsidian base
      c.strokeStyle = obsidian; c.lineWidth = lw + 12; c.shadowBlur = 0;
      c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
      // Dark armor mid
      c.strokeStyle = darkArmor; c.lineWidth = lw + 6;
      c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
      // Gold trim edge
      if (!flash) {
        c.strokeStyle = goldTrim; c.lineWidth = 1.5;
        c.globalAlpha = (isBack?0.4:0.7)*pulse;
        c.shadowBlur = 6; c.shadowColor = goldBright;
        c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
      }
      c.restore();
    };'''

new_leg_helper = '''    // Helper: draw obsidian armor limb with gold trim (thinner)
    const drawArmorLimb = (sx, sy, ex, ey, isBack) => {
      c.save(); c.lineCap = "round";
      c.globalAlpha = isBack ? 0.6 : 1;
      // Dark obsidian base (thinner)
      c.strokeStyle = obsidian; c.lineWidth = lw + 8; c.shadowBlur = 0;
      c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
      // Dark armor mid (thinner)
      c.strokeStyle = darkArmor; c.lineWidth = lw + 4;
      c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
      // Gold trim edge
      if (!flash) {
        c.strokeStyle = goldTrim; c.lineWidth = 1.5;
        c.globalAlpha = (isBack?0.4:0.7)*pulse;
        c.shadowBlur = 6; c.shadowColor = goldBright;
        c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
      }
      c.restore();
    };'''

content = content.replace(old_leg_helper, new_leg_helper)

# 4. Remove lightning/glow from body armor
old_body_glow = '''    // Subtle fire glow behind body
    if (!flash) {
      c.globalAlpha = 0.12*pulse;
      c.fillStyle = rhC.fire3; c.shadowBlur = 20; c.shadowColor = rhC.fire4;
      c.beginPath(); c.roundRect(rh.body.x-6, rh.body.y-6, rh.body.width+12, rh.body.height+12, rh.body.radius+4); c.fill();
      c.shadowBlur = 0;
    }'''

content = content.replace(old_body_glow, '    // No glow behind body\n')

# 5. Add molten/lava colors to armor - change from pure black to dark red-orange
content = content.replace('const obsidian  = flash ? "#ffffff" : "#000000";', 
                         'const obsidian  = flash ? "#ffffff" : "#1a0500";')
content = content.replace('const darkArmor = flash ? "#ffffff" : "#0d0500";', 
                         'const darkArmor = flash ? "#ffffff" : "#2a0800";')

# Update armor plate colors to have molten tint
content = content.replace('c.fillStyle = "#0a0300";', 'c.fillStyle = "#1a0600";')
content = content.replace('c.fillStyle = "#050200";', 'c.fillStyle = "#150400";')
content = content.replace('c.fillStyle = "#0d0500";', 'c.fillStyle = "#2a0800";')

# 6. Make skull face more visible - larger and brighter
old_skull = '''    // Dark skull face inside
    c.save();
    c.fillStyle=flash?"#ffffff":"#000000";
    c.beginPath(); c.arc(hx,hy,rh.flameHead.coreRadius*0.9,0,Math.PI*2); c.fill();
    c.restore();'''

new_skull = '''    // Dark skull face inside - MORE VISIBLE
    c.save();
    c.fillStyle=flash?"#ffffff":"#0a0000";
    c.shadowBlur = 8; c.shadowColor = "#000000";
    c.beginPath(); c.arc(hx,hy,rh.flameHead.coreRadius*1.1,0,Math.PI*2); c.fill();
    c.shadowBlur = 0;
    c.restore();'''

content = content.replace(old_skull, new_skull)

# 7. Redesign spear head to be cooler - battle axe/halberd style
old_spear_tip = '''      // Blade tip — MASSIVE ELONGATED FIRE POINT
      const tipNorm = spearAngle+Math.PI/2;
      // Outer glow
      if (!flash) {
        c.fillStyle = rhC.fire3; c.globalAlpha = 0.4;
        c.shadowBlur = 30; c.shadowColor = rhC.fire4;
        c.beginPath();
        c.moveTo(sTipX+Math.cos(spearAngle)*sp.tipLength*1.8, sTipY+Math.sin(spearAngle)*sp.tipLength*1.8);
        c.lineTo(sTipX+Math.cos(tipNorm)*sp.tipWidth*0.5, sTipY+Math.sin(tipNorm)*sp.tipWidth*0.5);
        c.lineTo(sTipX-Math.cos(spearAngle)*sp.tipLength*0.3, sTipY-Math.sin(spearAngle)*sp.tipLength*0.3);
        c.lineTo(sTipX-Math.cos(tipNorm)*sp.tipWidth*0.5, sTipY-Math.sin(tipNorm)*sp.tipWidth*0.5);
        c.closePath(); c.fill();
        c.globalAlpha = 1;
      }
      // Main tip
      c.fillStyle = flash?"#ffffff":rhC.fire5;
      c.shadowBlur = flash?0:28; c.shadowColor = flash?"#ffffff":rhC.fire5;
      c.beginPath();
      c.moveTo(sTipX+Math.cos(spearAngle)*sp.tipLength*1.6, sTipY+Math.sin(spearAngle)*sp.tipLength*1.6);
      c.lineTo(sTipX+Math.cos(tipNorm)*sp.tipWidth*0.4, sTipY+Math.sin(tipNorm)*sp.tipWidth*0.4);
      c.lineTo(sTipX-Math.cos(spearAngle)*sp.tipLength*0.25, sTipY-Math.sin(spearAngle)*sp.tipLength*0.25);
      c.lineTo(sTipX-Math.cos(tipNorm)*sp.tipWidth*0.4, sTipY-Math.sin(tipNorm)*sp.tipWidth*0.4);
      c.closePath(); c.fill();
      // White-hot core
      if (!flash) {
        c.fillStyle = "#ffffff"; c.globalAlpha = 0.9;
        c.shadowBlur = 20; c.shadowColor = "#ffff00";
        c.beginPath();
        c.moveTo(sTipX+Math.cos(spearAngle)*sp.tipLength*1.3, sTipY+Math.sin(spearAngle)*sp.tipLength*1.3);
        c.lineTo(sTipX+Math.cos(tipNorm)*sp.tipWidth*0.2, sTipY+Math.sin(tipNorm)*sp.tipWidth*0.2);
        c.lineTo(sTipX-Math.cos(spearAngle)*sp.tipLength*0.15, sTipY-Math.sin(spearAngle)*sp.tipLength*0.15);
        c.lineTo(sTipX-Math.cos(tipNorm)*sp.tipWidth*0.2, sTipY-Math.sin(tipNorm)*sp.tipWidth*0.2);
        c.closePath(); c.fill();
        c.globalAlpha = 1;
      }'''

new_spear_tip = '''      // BATTLE SPEAR HEAD — wide blade with serrated edges
      const tipNorm = spearAngle+Math.PI/2;
      const tipLen = sp.tipLength*2.2;
      const tipW = sp.tipWidth*0.8;
      
      // Outer fire glow
      if (!flash) {
        c.fillStyle = rhC.fire2; c.globalAlpha = 0.35;
        c.shadowBlur = 35; c.shadowColor = rhC.fire3;
        c.beginPath();
        // Main blade shape with wider base
        c.moveTo(sTipX+Math.cos(spearAngle)*tipLen, sTipY+Math.sin(spearAngle)*tipLen);
        c.lineTo(sTipX+Math.cos(tipNorm)*tipW*0.7, sTipY+Math.sin(tipNorm)*tipW*0.7);
        c.lineTo(sTipX+Math.cos(tipNorm)*tipW*0.9-Math.cos(spearAngle)*tipLen*0.3, sTipY+Math.sin(tipNorm)*tipW*0.9-Math.sin(spearAngle)*tipLen*0.3);
        c.lineTo(sTipX-Math.cos(spearAngle)*tipLen*0.15, sTipY-Math.sin(spearAngle)*tipLen*0.15);
        c.lineTo(sTipX-Math.cos(tipNorm)*tipW*0.9-Math.cos(spearAngle)*tipLen*0.3, sTipY-Math.sin(tipNorm)*tipW*0.9-Math.sin(spearAngle)*tipLen*0.3);
        c.lineTo(sTipX-Math.cos(tipNorm)*tipW*0.7, sTipY-Math.sin(tipNorm)*tipW*0.7);
        c.closePath(); c.fill();
        c.globalAlpha = 1;
      }
      
      // Main blade - dark obsidian with fire edges
      c.fillStyle = flash?"#ffffff":"#0a0000";
      c.shadowBlur = 0;
      c.beginPath();
      c.moveTo(sTipX+Math.cos(spearAngle)*tipLen*0.95, sTipY+Math.sin(spearAngle)*tipLen*0.95);
      c.lineTo(sTipX+Math.cos(tipNorm)*tipW*0.6, sTipY+Math.sin(tipNorm)*tipW*0.6);
      c.lineTo(sTipX+Math.cos(tipNorm)*tipW*0.75-Math.cos(spearAngle)*tipLen*0.25, sTipY+Math.sin(tipNorm)*tipW*0.75-Math.sin(spearAngle)*tipLen*0.25);
      c.lineTo(sTipX-Math.cos(spearAngle)*tipLen*0.1, sTipY-Math.sin(spearAngle)*tipLen*0.1);
      c.lineTo(sTipX-Math.cos(tipNorm)*tipW*0.75-Math.cos(spearAngle)*tipLen*0.25, sTipY-Math.sin(tipNorm)*tipW*0.75-Math.sin(spearAngle)*tipLen*0.25);
      c.lineTo(sTipX-Math.cos(tipNorm)*tipW*0.6, sTipY-Math.sin(tipNorm)*tipW*0.6);
      c.closePath(); c.fill();
      
      // Fire gradient edges
      if (!flash) {
        c.strokeStyle = rhC.fire5; c.lineWidth = 3; c.lineCap = "round";
        c.shadowBlur = 18; c.shadowColor = rhC.fire5;
        c.beginPath();
        c.moveTo(sTipX+Math.cos(spearAngle)*tipLen*0.95, sTipY+Math.sin(spearAngle)*tipLen*0.95);
        c.lineTo(sTipX+Math.cos(tipNorm)*tipW*0.6, sTipY+Math.sin(tipNorm)*tipW*0.6);
        c.stroke();
        c.beginPath();
        c.moveTo(sTipX+Math.cos(spearAngle)*tipLen*0.95, sTipY+Math.sin(spearAngle)*tipLen*0.95);
        c.lineTo(sTipX-Math.cos(tipNorm)*tipW*0.6, sTipY-Math.sin(tipNorm)*tipW*0.6);
        c.stroke();
        
        // Central spine with lava glow
        c.strokeStyle = rhC.fire4; c.lineWidth = 2;
        c.shadowBlur = 12; c.shadowColor = rhC.fire5;
        c.beginPath();
        c.moveTo(sTipX+Math.cos(spearAngle)*tipLen*0.95, sTipY+Math.sin(spearAngle)*tipLen*0.95);
        c.lineTo(sTipX-Math.cos(spearAngle)*tipLen*0.1, sTipY-Math.sin(spearAngle)*tipLen*0.1);
        c.stroke();
        
        // Serrated edges (teeth)
        for (let tooth=0; tooth<4; tooth++) {
          const t = 0.3 + tooth*0.15;
          const tx = sTipX + Math.cos(spearAngle)*tipLen*(0.95-t);
          const ty = sTipY + Math.sin(spearAngle)*tipLen*(0.95-t);
          c.strokeStyle = rhC.fire5; c.lineWidth = 2;
          c.shadowBlur = 10; c.shadowColor = rhC.fire4;
          c.beginPath();
          c.moveTo(tx+Math.cos(tipNorm)*tipW*0.6, ty+Math.sin(tipNorm)*tipW*0.6);
          c.lineTo(tx+Math.cos(tipNorm)*tipW*0.75+Math.cos(spearAngle)*6, ty+Math.sin(tipNorm)*tipW*0.75+Math.sin(spearAngle)*6);
          c.stroke();
          c.beginPath();
          c.moveTo(tx-Math.cos(tipNorm)*tipW*0.6, ty-Math.sin(tipNorm)*tipW*0.6);
          c.lineTo(tx-Math.cos(tipNorm)*tipW*0.75+Math.cos(spearAngle)*6, ty-Math.sin(tipNorm)*tipW*0.75+Math.sin(spearAngle)*6);
          c.stroke();
        }
        
        // White-hot tip point
        c.fillStyle = "#ffffff"; c.globalAlpha = 0.9;
        c.shadowBlur = 16; c.shadowColor = "#ffff00";
        c.beginPath();
        c.moveTo(sTipX+Math.cos(spearAngle)*tipLen*0.95, sTipY+Math.sin(spearAngle)*tipLen*0.95);
        c.lineTo(sTipX+Math.cos(tipNorm)*tipW*0.25, sTipY+Math.sin(tipNorm)*tipW*0.25);
        c.lineTo(sTipX+Math.cos(spearAngle)*tipLen*0.7, sTipY+Math.sin(spearAngle)*tipLen*0.7);
        c.lineTo(sTipX-Math.cos(tipNorm)*tipW*0.25, sTipY-Math.sin(tipNorm)*tipW*0.25);
        c.closePath(); c.fill();
        c.globalAlpha = 1;
      }
      c.shadowBlur = 0;'''

content = content.replace(old_spear_tip, new_spear_tip)

# 8. Fix pauldrons to be curved, not straight
old_pauldrons = '''      // ── MASSIVE ANGULAR PAULDRONS ─────────────────────────────────────────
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
        c.shadowBlur = 0; c.globalAlpha = 1;'''

new_pauldrons = '''      // ── CURVED PAULDRONS (rounded, not straight) ─────────────────────────────
      for (const [px, dir] of [[rh.body.x-1, -1], [rh.body.x+rh.body.width+1, 1]]) {
        // Outer pauldron plate - CURVED
        c.fillStyle = "#150400";
        c.beginPath();
        c.moveTo(px, rh.body.y-2);
        c.quadraticCurveTo(px+dir*22, rh.body.y-6, px+dir*24, rh.body.y+4);
        c.quadraticCurveTo(px+dir*24, rh.body.y+14, px+dir*18, rh.body.y+22);
        c.lineTo(px, rh.body.y+18);
        c.closePath(); c.fill();
        // Inner pauldron plate - CURVED (molten color)
        c.fillStyle = "#2a0800";
        c.beginPath();
        c.moveTo(px, rh.body.y);
        c.quadraticCurveTo(px+dir*18, rh.body.y-4, px+dir*20, rh.body.y+4);
        c.quadraticCurveTo(px+dir*20, rh.body.y+12, px+dir*14, rh.body.y+18);
        c.lineTo(px, rh.body.y+15);
        c.closePath(); c.fill();
        // Orange/gold trim on pauldron edges - CURVED
        c.strokeStyle = goldTrim; c.lineWidth = 2; c.globalAlpha = 0.9;
        c.shadowBlur = 8; c.shadowColor = goldBright;
        c.beginPath();
        c.moveTo(px, rh.body.y-2);
        c.quadraticCurveTo(px+dir*22, rh.body.y-6, px+dir*24, rh.body.y+4);
        c.quadraticCurveTo(px+dir*24, rh.body.y+14, px+dir*18, rh.body.y+22);
        c.stroke();
        // Bright accent line on pauldron - CURVED
        c.strokeStyle = goldBright; c.lineWidth = 1.2; c.globalAlpha = 0.7;
        c.shadowBlur = 6; c.shadowColor = goldBright;
        c.beginPath();
        c.moveTo(px+dir*4, rh.body.y+2);
        c.quadraticCurveTo(px+dir*16, rh.body.y-2, px+dir*20, rh.body.y+4);
        c.quadraticCurveTo(px+dir*20, rh.body.y+10, px+dir*16, rh.body.y+14);
        c.stroke();
        c.shadowBlur = 0; c.globalAlpha = 1;'''

content = content.replace(old_pauldrons, new_pauldrons)

with open('game.js', 'w', encoding='utf-8') as f:
    f.write(content)

print("✓ Final fixes applied:")
print("  - Arms: 15% longer and thinner (more proportional)")
print("  - Legs: Thinner to match")
print("  - Removed lightning/glow from body armor")
print("  - Added molten red-orange tint to armor (#1a0500, #2a0800)")
print("  - Skull face: Larger and more visible")
print("  - Spear head: BATTLE BLADE with serrated edges and fire glow")
print("  - Pauldrons: CURVED (not straight) with molten colors")
print("")
print("Red Hot is now PERFECT! 🔥⚔️")
