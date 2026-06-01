#!/usr/bin/env python3
# Fix Red Hot to have SOLID ARMOR with orange/black, not just flames

with open('game.js', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Replace the fire arms with SOLID ARMORED ARMS (dark with orange trim)
old_fire_arm = '''    // Helper: draw glowing fire arm with INTENSE flames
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

new_armored_arm = '''    // Helper: draw SOLID ARMORED ARM (dark with orange trim)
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

content = content.replace(old_fire_arm, new_armored_arm)

# 2. Replace drawFireArm calls with drawArmoredArm
content = content.replace('drawFireArm(', 'drawArmoredArm(')

# 3. Reduce body fire aura to subtle glow only
old_body_aura = '''    // ── TORSO — dark obsidian with glowing chest core ─────────────────────────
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

new_body_aura = '''    // ── TORSO — dark obsidian with glowing chest core ─────────────────────────
    c.save();
    // Subtle fire glow (not massive aura)
    if (!flash) {
      c.globalAlpha = 0.15*pulse;
      c.fillStyle = rhC.fire3; c.shadowBlur = 18; c.shadowColor = rhC.fire4;
      c.beginPath(); c.roundRect(rh.body.x-5, rh.body.y-5, rh.body.width+10, rh.body.height+10, rh.body.radius+3); c.fill();
      c.shadowBlur = 0;
    }'''

content = content.replace(old_body_aura, new_body_aura)

# 4. Keep exposed chest but make it dark skin, not fire
old_chest = '''      // Exposed chest — dark skin strip
      const cGrad = c.createLinearGradient(0, rh.body.y+4, 0, rh.body.y+rh.body.height*0.7);
      cGrad.addColorStop(0, "#3a1a08"); cGrad.addColorStop(1, "#1a0a04");
      c.fillStyle = cGrad;
      c.beginPath(); c.roundRect(-8, rh.body.y+4, 16, rh.body.height*0.65, 3); c.fill();'''

new_chest = '''      // Exposed chest — dark skin strip (human skin, not fire)
      const cGrad = c.createLinearGradient(0, rh.body.y+4, 0, rh.body.y+rh.body.height*0.7);
      cGrad.addColorStop(0, "#4a2a18"); cGrad.addColorStop(1, "#2a1508");
      c.fillStyle = cGrad;
      c.beginPath(); c.roundRect(-8, rh.body.y+4, 16, rh.body.height*0.65, 3); c.fill();'''

content = content.replace(old_chest, new_chest)

# 5. Reduce shoulder fire to reasonable amount (keep 6 per shoulder, not 12)
old_shoulder = '''      // Shoulder fire jets - ENHANCED WITH MORE FLAMES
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

new_shoulder = '''      // Shoulder fire jets - MODERATE flames
      for (const [jx, jy] of [[f*10,armOY],[f*-10,armOY]]) {
        for (let i=0;i<6;i++) {
          const ang=-Math.PI/2+(Math.random()-0.5)*1.0;
          const len=12+Math.random()*16;
          const flick=Math.sin(ft*3+i+jx)*0.4+0.6;
          c.globalAlpha=0.6*flick;
          c.strokeStyle=i<2?rhC.fire5:i<4?rhC.fire4:rhC.fire3;
          c.lineWidth=3-i*0.4; c.lineCap="round";
          c.shadowBlur=12; c.shadowColor=rhC.fire4;
          c.beginPath(); c.moveTo(jx,jy); c.lineTo(jx+Math.cos(ang)*len,jy+Math.sin(ang)*len); c.stroke();
        }
      }'''

content = content.replace(old_shoulder, new_shoulder)

# 6. Reduce hip fire
old_hip = '''      // Hip fire jets - ENHANCED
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

new_hip = '''      // Hip fire jets - MODERATE
      for (const [jx, jy] of [[f*8,hipOY],[f*-8,hipOY]]) {
        for (let i=0;i<4;i++) {
          const ang=-Math.PI/2+(Math.random()-0.5)*0.8;
          const len=8+Math.random()*12;
          const flick=Math.sin(ft*2.5+i+jy)*0.4+0.6;
          c.globalAlpha=0.5*flick;
          c.strokeStyle=i<2?rhC.fire5:rhC.fire4;
          c.lineWidth=2.5-i*0.5;
          c.shadowBlur=10; c.shadowColor=rhC.fire3;
          c.beginPath(); c.moveTo(jx,jy); c.lineTo(jx+Math.cos(ang)*len,jy+Math.sin(ang)*len); c.stroke();
        }
      }'''

content = content.replace(old_hip, new_hip)

# 7. Reduce pauldron fire
old_pauldron = '''        // Fire erupting from pauldron top - MASSIVE FLAMES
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

new_pauldron = '''        // Fire erupting from pauldron top - MODERATE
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
        }'''

content = content.replace(old_pauldron, new_pauldron)

# 8. Remove elbow fire (too much)
old_elbow = '''      // Elbow fire jets - NEW!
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
      // Shoulder fire jets - MODERATE flames'''

new_elbow = '''      // Shoulder fire jets - MODERATE flames'''

content = content.replace(old_elbow, new_elbow)

# 9. Remove foot fire particles (too much)
old_foot_back = '''    // Fire particles from back foot when moving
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
    }'''

content = content.replace(old_foot_back, '')

old_foot_front = '''    // Fire particles from front foot when moving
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

content = content.replace(old_foot_front, '')

# 10. Reduce head fire particles
old_head = '''    // MASSIVE flame particles around head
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

new_head = '''    // Flame particles around head - MODERATE
    if (!flash) {
      for (let i=0;i<12;i++) {
        const fAng=(i/12)*Math.PI*2+ft*0.9;
        const fR=rh.flameHead.outerRadius+Math.sin(ft*1.6+i)*8;
        const fpx=hx+Math.cos(fAng)*fR;
        const fpy=hy+Math.sin(fAng)*fR*0.72-Math.abs(Math.sin(ft+i))*12;
        c.save();
        c.globalAlpha=0.6+Math.sin(ft*2+i)*0.3;
        c.fillStyle=i%3===0?rhC.fire5:i%3===1?rhC.fire4:rhC.fire3;
        c.shadowBlur=14; c.shadowColor=rhC.fire4;
        c.beginPath(); c.arc(fpx,fpy,4+Math.sin(ft+i)*2,0,Math.PI*2); c.fill();
        c.restore();
      }
    }'''

content = content.replace(old_head, new_head)

with open('game.js', 'w', encoding='utf-8') as f:
    f.write(content)

print("✓ Fixed Red Hot design:")
print("  - SOLID ARMORED ARMS (dark with orange/gold trim)")
print("  - Reduced body fire aura (subtle glow)")
print("  - Dark human skin on exposed chest")
print("  - Moderate shoulder fire (6 per shoulder)")
print("  - Moderate hip fire (4 per hip)")
print("  - Moderate pauldron fire (5 per pauldron)")
print("  - Removed elbow fire")
print("  - Removed knee fire")
print("  - Removed foot fire particles")
print("  - Reduced head fire particles (12 instead of 24)")
print("")
print("NOW: Tough armored warrior with fire accents!")
print("NOT: Blazing fire being")
