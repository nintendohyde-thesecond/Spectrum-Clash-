#!/usr/bin/env python3
# Enhance Red Hot with MORE FIRE, darker blacks, and redesigned spear

with open('game.js', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Make blacks MUCH darker
content = content.replace('const obsidian  = flash ? "#ffffff" : "#1a0a00";', 
                         'const obsidian  = flash ? "#ffffff" : "#000000";')
content = content.replace('const darkArmor = flash ? "#ffffff" : "#2d1200";', 
                         'const darkArmor = flash ? "#ffffff" : "#0d0500";')
content = content.replace('c.fillStyle=flash?"#ffffff":"#1a0400";', 
                         'c.fillStyle=flash?"#ffffff":"#000000";')
content = content.replace('c.strokeStyle = flash?"#ffffff":"#1a0800";', 
                         'c.strokeStyle = flash?"#ffffff":"#050000";')

# 2. Enhance fire effects - MORE FIRE PARTICLES
old_shoulder_fire = '''      // Shoulder fire jets
      for (const [jx, jy] of [[f*10,armOY],[f*-10,armOY]]) {
        for (let i=0;i<5;i++) {
          const ang=-Math.PI/2+(Math.random()-0.5)*1.1;
          const len=10+Math.random()*16;
          const flick=Math.sin(ft*3+i+jx)*0.3+0.7;
          c.globalAlpha=0.6*flick;
          c.strokeStyle=i<2?rhC.fire5:i<3?rhC.fire4:rhC.fire3;
          c.lineWidth=3-i*0.4; c.lineCap="round";
          c.shadowBlur=10; c.shadowColor=rhC.fire3;
          c.beginPath(); c.moveTo(jx,jy); c.lineTo(jx+Math.cos(ang)*len,jy+Math.sin(ang)*len); c.stroke();
        }
      }'''

new_shoulder_fire = '''      // Shoulder fire jets - ENHANCED WITH MORE FLAMES
      for (const [jx, jy] of [[f*10,armOY],[f*-10,armOY]]) {
        for (let i=0;i<12;i++) {
          const ang=-Math.PI/2+(Math.random()-0.5)*1.4;
          const len=14+Math.random()*24;
          const flick=Math.sin(ft*3+i+jx)*0.4+0.6;
          c.globalAlpha=0.7*flick;
          c.strokeStyle=i<3?rhC.fire5:i<6?rhC.fire4:i<9?rhC.fire3:rhC.fire2;
          c.lineWidth=4-i*0.25; c.lineCap="round";
          c.shadowBlur=16; c.shadowColor=rhC.fire4;
          c.beginPath(); c.moveTo(jx,jy); c.lineTo(jx+Math.cos(ang)*len,jy+Math.sin(ang)*len); c.stroke();
        }
      }'''

content = content.replace(old_shoulder_fire, new_shoulder_fire)

# 3. Enhance hip fire
old_hip_fire = '''      // Hip fire jets
      for (const [jx, jy] of [[f*8,hipOY],[f*-8,hipOY]]) {
        for (let i=0;i<3;i++) {
          const ang=-Math.PI/2+(Math.random()-0.5)*0.7;
          const len=7+Math.random()*10;
          const flick=Math.sin(ft*2.5+i+jy)*0.3+0.7;
          c.globalAlpha=0.45*flick;
          c.strokeStyle=i<1?rhC.fire5:rhC.fire4;
          c.lineWidth=2.5-i*0.5;
          c.shadowBlur=7; c.shadowColor=rhC.fire3;
          c.beginPath(); c.moveTo(jx,jy); c.lineTo(jx+Math.cos(ang)*len,jy+Math.sin(ang)*len); c.stroke();
        }
      }'''

new_hip_fire = '''      // Hip fire jets - ENHANCED
      for (const [jx, jy] of [[f*8,hipOY],[f*-8,hipOY]]) {
        for (let i=0;i<8;i++) {
          const ang=-Math.PI/2+(Math.random()-0.5)*1.0;
          const len=10+Math.random()*18;
          const flick=Math.sin(ft*2.5+i+jy)*0.4+0.6;
          c.globalAlpha=0.6*flick;
          c.strokeStyle=i<2?rhC.fire5:i<4?rhC.fire4:rhC.fire3;
          c.lineWidth=3.5-i*0.35;
          c.shadowBlur=12; c.shadowColor=rhC.fire3;
          c.beginPath(); c.moveTo(jx,jy); c.lineTo(jx+Math.cos(ang)*len,jy+Math.sin(ang)*len); c.stroke();
        }
      }'''

content = content.replace(old_hip_fire, new_hip_fire)

# 4. Add MORE fire to pauldrons
old_pauldron_fire = '''        // Fire erupting from pauldron top
        for (let fi = 0; fi < 4; fi++) {
          const fang = -Math.PI/2 + (fi-1.5)*0.35 + Math.sin(ft*2+fi)*0.15;
          const flen = 12 + Math.sin(ft*3+fi)*5;
          const fflick = Math.sin(ft*4+fi)*0.3+0.7;
          c.globalAlpha = 0.7*fflick;
          c.strokeStyle = fi<2?rhC.fire5:rhC.fire4; c.lineWidth = 2.5-fi*0.4; c.lineCap="round";
          c.shadowBlur = 8; c.shadowColor = rhC.fire3;
          const px2 = px+dir*8;
          c.beginPath(); c.moveTo(px2, rh.body.y-2); c.lineTo(px2+Math.cos(fang)*flen, rh.body.y-2+Math.sin(fang)*flen); c.stroke();
        }'''

new_pauldron_fire = '''        // Fire erupting from pauldron top - MASSIVE FLAMES
        for (let fi = 0; fi < 10; fi++) {
          const fang = -Math.PI/2 + (fi-4.5)*0.25 + Math.sin(ft*2+fi)*0.2;
          const flen = 18 + Math.sin(ft*3+fi)*10;
          const fflick = Math.sin(ft*4+fi)*0.4+0.6;
          c.globalAlpha = 0.8*fflick;
          c.strokeStyle = fi<3?rhC.fire5:fi<6?rhC.fire4:rhC.fire3; 
          c.lineWidth = 3.5-fi*0.3; c.lineCap="round";
          c.shadowBlur = 14; c.shadowColor = rhC.fire4;
          const px2 = px+dir*8;
          c.beginPath(); c.moveTo(px2, rh.body.y-2); c.lineTo(px2+Math.cos(fang)*flen, rh.body.y-2+Math.sin(fang)*flen); c.stroke();
        }'''

content = content.replace(old_pauldron_fire, new_pauldron_fire)

# 5. Redesign spear - make it more elaborate with segments and fire effects
old_spear_section = '''      c.save(); c.lineCap = "round";
      // Blade shaft — dark obsidian core
      c.strokeStyle = flash?"#ffffff":"#1a0800"; c.lineWidth = sp.shaftWidth+2;
      c.shadowBlur = flash?0:8; c.shadowColor = rhC.fire3;
      c.beginPath(); c.moveTo(sButtX, sButtY); c.lineTo(sTipX, sTipY); c.stroke();
      // Fire gradient along blade
      const bladeGrad = c.createLinearGradient(sButtX, sButtY, sTipX, sTipY);
      bladeGrad.addColorStop(0, flash?"#ffffff":rhC.fire2);
      bladeGrad.addColorStop(0.4, flash?"#ffffff":rhC.fire3);
      bladeGrad.addColorStop(0.75, flash?"#ffffff":rhC.fire4);
      bladeGrad.addColorStop(1, flash?"#ffffff":rhC.fire5);
      c.strokeStyle = bladeGrad; c.lineWidth = sp.shaftWidth-1;
      c.shadowBlur = flash?0:16; c.shadowColor = rhC.fire4;
      c.beginPath(); c.moveTo(sButtX, sButtY); c.lineTo(sTipX, sTipY); c.stroke();
      // Bright core of blade
      if (!flash) {
        c.strokeStyle = "#ffdd88"; c.lineWidth = 2; c.globalAlpha = 0.7*pulse;
        c.shadowBlur = 10; c.shadowColor = "#ffffff";
        c.beginPath(); c.moveTo(sButtX, sButtY); c.lineTo(sTipX, sTipY); c.stroke();
        c.globalAlpha = 1;
      }'''

new_spear_section = '''      c.save(); c.lineCap = "round";
      // REDESIGNED SPEAR - Segmented obsidian with lava cracks
      // Dark obsidian core - PURE BLACK
      c.strokeStyle = flash?"#ffffff":"#000000"; c.lineWidth = sp.shaftWidth+4;
      c.shadowBlur = 0;
      c.beginPath(); c.moveTo(sButtX, sButtY); c.lineTo(sTipX, sTipY); c.stroke();
      
      // Segmented armor plates along shaft
      if (!flash) {
        const segments = 8;
        for (let seg=0; seg<segments; seg++) {
          const t1 = seg/segments, t2 = (seg+0.7)/segments;
          const sx1 = sButtX+(sTipX-sButtX)*t1, sy1 = sButtY+(sTipY-sButtY)*t1;
          const sx2 = sButtX+(sTipX-sButtX)*t2, sy2 = sButtY+(sTipY-sButtY)*t2;
          c.strokeStyle = "#0d0500"; c.lineWidth = sp.shaftWidth+2;
          c.beginPath(); c.moveTo(sx1,sy1); c.lineTo(sx2,sy2); c.stroke();
          // Gold trim on each segment
          c.strokeStyle = goldTrim; c.lineWidth = 1.2; c.globalAlpha = 0.7;
          c.shadowBlur = 4; c.shadowColor = goldBright;
          c.beginPath(); c.moveTo(sx1,sy1); c.lineTo(sx2,sy2); c.stroke();
          c.shadowBlur = 0; c.globalAlpha = 1;
        }
      }
      
      // Lava cracks running through shaft
      if (!flash) {
        const cracks = 6;
        for (let cr=0; cr<cracks; cr++) {
          const t = (cr+0.5)/cracks;
          const cx = sButtX+(sTipX-sButtX)*t, cy = sButtY+(sTipY-sButtY)*t;
          const crackPulse = Math.sin(ft*2+cr)*0.3+0.7;
          c.strokeStyle = rhC.fire4; c.lineWidth = 1.5; c.globalAlpha = 0.8*crackPulse;
          c.shadowBlur = 8; c.shadowColor = rhC.fire5;
          const perpAngle = spearAngle + Math.PI/2;
          const crackLen = 4;
          c.beginPath(); 
          c.moveTo(cx-Math.cos(perpAngle)*crackLen, cy-Math.sin(perpAngle)*crackLen);
          c.lineTo(cx+Math.cos(perpAngle)*crackLen, cy+Math.sin(perpAngle)*crackLen);
          c.stroke();
        }
        c.shadowBlur = 0; c.globalAlpha = 1;
      }
      
      // Fire gradient along blade - INTENSE
      const bladeGrad = c.createLinearGradient(sButtX, sButtY, sTipX, sTipY);
      bladeGrad.addColorStop(0, flash?"#ffffff":"rgba(255,34,0,0.4)");
      bladeGrad.addColorStop(0.3, flash?"#ffffff":"rgba(255,68,0,0.6)");
      bladeGrad.addColorStop(0.6, flash?"#ffffff":"rgba(255,102,0,0.8)");
      bladeGrad.addColorStop(0.85, flash?"#ffffff":rhC.fire4);
      bladeGrad.addColorStop(1, flash?"#ffffff":rhC.fire5);
      c.strokeStyle = bladeGrad; c.lineWidth = sp.shaftWidth;
      c.shadowBlur = flash?0:20; c.shadowColor = rhC.fire4;
      c.beginPath(); c.moveTo(sButtX, sButtY); c.lineTo(sTipX, sTipY); c.stroke();
      
      // Bright white-hot core
      if (!flash) {
        c.strokeStyle = "#ffffff"; c.lineWidth = 2.5; c.globalAlpha = 0.8*pulse;
        c.shadowBlur = 16; c.shadowColor = "#ffff00";
        c.beginPath(); c.moveTo(sButtX, sButtY); c.lineTo(sTipX, sTipY); c.stroke();
        c.globalAlpha = 1;
      }
      
      // Fire wisps along shaft
      if (!flash) {
        for (let w=0; w<12; w++) {
          const wt = w/12;
          const wx = sButtX+(sTipX-sButtX)*wt, wy = sButtY+(sTipY-sButtY)*wt;
          const wAngle = spearAngle + Math.PI/2 + (Math.random()-0.5)*0.8;
          const wLen = 6 + Math.random()*10;
          const wFlick = Math.sin(ft*4+w)*0.4+0.6;
          c.globalAlpha = 0.5*wFlick;
          c.strokeStyle = w%3===0?rhC.fire5:w%3===1?rhC.fire4:rhC.fire3;
          c.lineWidth = 2-w*0.1; c.lineCap = "round";
          c.shadowBlur = 8; c.shadowColor = rhC.fire3;
          c.beginPath(); c.moveTo(wx,wy); c.lineTo(wx+Math.cos(wAngle)*wLen, wy+Math.sin(wAngle)*wLen); c.stroke();
        }
        c.shadowBlur = 0; c.globalAlpha = 1;
      }'''

content = content.replace(old_spear_section, new_spear_section)

# 6. Enhance blade tip with more dramatic fire
old_blade_tip = '''      // Blade tip — elongated fire point
      const tipNorm = spearAngle+Math.PI/2;
      c.fillStyle = flash?"#ffffff":rhC.fire5;
      c.shadowBlur = flash?0:24; c.shadowColor = flash?"#ffffff":rhC.fire4;
      c.beginPath();
      c.moveTo(sTipX+Math.cos(spearAngle)*sp.tipLength*1.4, sTipY+Math.sin(spearAngle)*sp.tipLength*1.4);
      c.lineTo(sTipX+Math.cos(tipNorm)*sp.tipWidth*0.35, sTipY+Math.sin(tipNorm)*sp.tipWidth*0.35);
      c.lineTo(sTipX-Math.cos(spearAngle)*sp.tipLength*0.2, sTipY-Math.sin(spearAngle)*sp.tipLength*0.2);
      c.lineTo(sTipX-Math.cos(tipNorm)*sp.tipWidth*0.35, sTipY-Math.sin(tipNorm)*sp.tipWidth*0.35);
      c.closePath(); c.fill();'''

new_blade_tip = '''      // Blade tip — MASSIVE ELONGATED FIRE POINT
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

content = content.replace(old_blade_tip, new_blade_tip)

# 7. Enhance fire drips
old_fire_drips = '''      // Fire drips from blade during attack
      if (activeAttack && !flash) {
        for (let i=0;i<6;i++) {
          const fx=sTipX+Math.cos(spearAngle+0.3+i*0.2)*(6+i*7);
          const fy=sTipY+Math.sin(spearAngle+0.3+i*0.2)*(6+i*7);
          c.globalAlpha=(0.8-i*0.12)*(0.6+Math.sin(ft+i)*0.35);
          c.fillStyle=i<2?rhC.fire5:i<4?rhC.fire4:rhC.fire3;
          c.shadowBlur=10; c.shadowColor=rhC.fire4;
          c.beginPath(); c.arc(fx,fy,4-i*0.5,0,Math.PI*2); c.fill();
        }
        c.globalAlpha=1; c.shadowBlur=0;
      }'''

new_fire_drips = '''      // MASSIVE fire drips and embers from blade
      if (!flash) {
        const dripCount = activeAttack ? 16 : 8;
        for (let i=0;i<dripCount;i++) {
          const fx=sTipX+Math.cos(spearAngle+0.2+i*0.15)*(8+i*6);
          const fy=sTipY+Math.sin(spearAngle+0.2+i*0.15)*(8+i*6);
          c.globalAlpha=(0.9-i*0.05)*(0.7+Math.sin(ft*2+i)*0.3);
          c.fillStyle=i<4?rhC.fire5:i<8?rhC.fire4:i<12?rhC.fire3:rhC.fire2;
          c.shadowBlur=14; c.shadowColor=rhC.fire5;
          c.beginPath(); c.arc(fx,fy,5-i*0.25,0,Math.PI*2); c.fill();
        }
        c.globalAlpha=1; c.shadowBlur=0;
      }'''

content = content.replace(old_fire_drips, new_fire_drips)

# 8. Add ambient fire aura around entire body
old_torso_start = '''    // ── TORSO — dark obsidian with glowing chest core ─────────────────────────
    c.save();
    // Outer fire aura
    if (!flash) {
      c.globalAlpha = 0.2*pulse;
      c.fillStyle = fireMid; c.shadowBlur = 22; c.shadowColor = fireMid;
      c.beginPath(); c.roundRect(rh.body.x-7, rh.body.y-7, rh.body.width+14, rh.body.height+14, rh.body.radius+5); c.fill();
      c.shadowBlur = 0;
    }'''

new_torso_start = '''    // ── TORSO — dark obsidian with glowing chest core ─────────────────────────
    c.save();
    // MASSIVE ambient fire aura around entire body
    if (!flash) {
      // Outer aura layer
      c.globalAlpha = 0.15*pulse;
      c.fillStyle = rhC.fire2; c.shadowBlur = 35; c.shadowColor = rhC.fire3;
      c.beginPath(); c.roundRect(rh.body.x-18, rh.body.y-18, rh.body.width+36, rh.body.height+36, rh.body.radius+10); c.fill();
      // Mid aura layer
      c.globalAlpha = 0.25*pulse;
      c.fillStyle = rhC.fire3; c.shadowBlur = 28; c.shadowColor = rhC.fire4;
      c.beginPath(); c.roundRect(rh.body.x-12, rh.body.y-12, rh.body.width+24, rh.body.height+24, rh.body.radius+7); c.fill();
      // Inner aura layer
      c.globalAlpha = 0.3*pulse;
      c.fillStyle = fireMid; c.shadowBlur = 22; c.shadowColor = fireMid;
      c.beginPath(); c.roundRect(rh.body.x-7, rh.body.y-7, rh.body.width+14, rh.body.height+14, rh.body.radius+5); c.fill();
      c.shadowBlur = 0;
    }'''

content = content.replace(old_torso_start, new_torso_start)

# 9. Enhance head flame particles
old_head_particles = '''    // Outer flame particles
    if (!flash) {
      for (let i=0;i<10;i++) {
        const fAng=(i/10)*Math.PI*2+ft*0.9;
        const fR=rh.flameHead.outerRadius+Math.sin(ft*1.6+i)*7;
        const fpx=hx+Math.cos(fAng)*fR;
        const fpy=hy+Math.sin(fAng)*fR*0.72-Math.abs(Math.sin(ft+i))*12;
        c.save();
        c.globalAlpha=0.55+Math.sin(ft*2+i)*0.3;
        c.fillStyle=i%3===0?rhC.fire5:i%3===1?rhC.fire4:rhC.fire3;
        c.shadowBlur=14; c.shadowColor=rhC.fire4;
        c.beginPath(); c.arc(fpx,fpy,4+Math.sin(ft+i)*2,0,Math.PI*2); c.fill();
        c.restore();
      }
    }'''

new_head_particles = '''    // MASSIVE flame particles around head
    if (!flash) {
      for (let i=0;i<24;i++) {
        const fAng=(i/24)*Math.PI*2+ft*0.9;
        const fR=rh.flameHead.outerRadius+Math.sin(ft*1.6+i)*10;
        const fpx=hx+Math.cos(fAng)*fR;
        const fpy=hy+Math.sin(fAng)*fR*0.72-Math.abs(Math.sin(ft+i))*16;
        c.save();
        c.globalAlpha=0.65+Math.sin(ft*2+i)*0.35;
        c.fillStyle=i%4===0?rhC.fire5:i%4===1?"#ffff00":i%4===2?rhC.fire4:rhC.fire3;
        c.shadowBlur=18; c.shadowColor=rhC.fire5;
        c.beginPath(); c.arc(fpx,fpy,5+Math.sin(ft+i)*3,0,Math.PI*2); c.fill();
        c.restore();
      }
    }'''

content = content.replace(old_head_particles, new_head_particles)

with open('game.js', 'w', encoding='utf-8') as f:
    f.write(content)

print("✓ Enhanced Red Hot with:")
print("  - MUCH darker blacks (#000000)")
print("  - 3x more fire particles on shoulders")
print("  - 2.5x more fire on hips")
print("  - 2.5x more fire on pauldrons")
print("  - Redesigned segmented spear with lava cracks")
print("  - Fire wisps along spear shaft")
print("  - Massive elongated blade tip")
print("  - 2x more fire drips/embers")
print("  - Triple-layer ambient fire aura")
print("  - 2.4x more flame particles around head")
