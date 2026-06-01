window.CHARACTER_DESIGNS = {
  hero: {
    shadowWidth: 32,
    shadowHeight: 8,
    hoverGlowWidth: 32,
    hoverGlowHeight: 6,
    glowBody: { x: -20, y: -80, width: 40, height: 68, radius: 14 },
    glowHead: { x: 0, y: -98, radius: 21 },
    body: { x: -16, y: -76, width: 32, height: 62, radius: 12 },
    head: { x: 0, y: -94, radius: 17 },
    // Energy cape — ocean blue with cyan edge
    cape: {
      startX: -16, startY: -74,
      controlX: -54, controlY: -40,
      endX: -46, endY: 24,
      tailControlX: -12, tailControlY: 18,
      tailEndX: 14, tailEndY: -26,
      color: "#0a3a5c"
    },
    // Helmet — angular with pointed crest
    helmet: {
      // Main dome
      dome: { x: 0, y: -96, radius: 17 },
      // Pointed crest spike on top
      crest: [[-4,-110],[4,-110],[2,-130],[-2,-130]],
      // Visor slit — single horizontal glowing line
      visorY: -92,
      visorW: 22,
      visorH: 4,
      // Cheek plates
      cheekL: { x: -18, y: -100, width: 8, height: 16, radius: 3 },
      cheekR: { x:  10, y: -100, width: 8, height: 16, radius: 3 },
      // Chin plate
      chin: { x: -12, y: -84, width: 24, height: 8, radius: 3 }
    },
    // Massive angular pauldrons
    pauldrons: {
      left:  { x: -26, y: -70, radius: 14 },
      right: { x:  26, y: -70, radius: 14 }
    },
    // Chest armor — segmented dark plates with V energy line
    chestArmor: {
      // Main breastplate
      plate: { x: -15, y: -72, width: 30, height: 36, radius: 8 },
      // Upper chest panel
      upperPanel: { x: -13, y: -70, width: 26, height: 14, radius: 5 },
      // Lower chest panel
      lowerPanel: { x: -11, y: -56, width: 22, height: 16, radius: 4 },
      // Shoulder pads (smaller, angular)
      shoulderL: { x: -22, y: -74, width: 14, height: 12, radius: 4 },
      shoulderR: { x:   8, y: -74, width: 14, height: 12, radius: 4 },
      // V-shaped energy core lines
      vLineL: [[-2,-68],[-10,-50],[-6,-50],[-2,-62]],
      vLineR: [[ 2,-68],[ 10,-50],[ 6,-50],[ 2,-62]],
      // Horizontal energy line across chest
      energyLineY: -62,
      // Colors
      plateColor:   "#0e5080",
      panelColor:   "#0a3a5c",
      shoulderColor:"#1a6fa0",
      energyColor:  "#00ddff",
      coreGlow:     "#42ddff"
    },
    // Abdominal plates
    abdomen: [
      { x: -12, y: -34, width: 24, height: 8, radius: 3 },
      { x: -10, y: -26, width: 20, height: 7, radius: 3 }
    ],
    // Gauntlets — ocean blue armored fists
    gauntlets: { radius: 9, color: "#0e5080" },
    // Armored boots — ocean blue greaves
    boots: {
      left:  { x: -14, y: 26, width: 12, height: 20, radius: 4 },
      right: { x:   2, y: 26, width: 12, height: 20, radius: 4 },
      finL:  { x: -17, y: 30, width: 4, height: 12 },
      finR:  { x:  13, y: 30, width: 4, height: 12 },
      color:    "#0e5080",
      finColor: "#1a6fa0"
    },
    // Color palette — ocean blue armor with cyan energy
    armorDark:   "#0a3a5c",   // deep ocean blue base
    armorMid:    "#0e5080",   // mid ocean blue
    armorLight:  "#1a6fa0",   // bright ocean blue highlight
    energyColor: "#00ddff",
    energyGlow:  "#42ddff",
    // Speed trail
    trail: { width: 80, height: 22, color: "rgba(0, 200, 255, 0.25)" }
  },
  knight: {
    shadowWidth: 38,
    shadowHeight: 10,
    // Bulky armored knight — wide, imposing, and tall
    glowBody: { x: -22, y: -82, width: 44, height: 70, radius: 14 },
    glowHead: { x: 0, y: -106, radius: 22 },
    body: { x: -18, y: -78, width: 36, height: 64, radius: 12 },
    head: { x: 0, y: -102, radius: 18 },
    // Full great helm
    helm: {
      dome:     { x: 0, y: -106, radius: 18 },
      topPlate: { x: -18, y: -122, width: 36, height: 10 },
      visor:    { x: -16, y: -104, width: 32, height: 20, radius: 3 },
      slitY: -98,
      slitW: 22,
      slitH: 3.5,
      cheekL: { x: -18, y: -108, width: 8, height: 18, radius: 3 },
      cheekR: { x:  10, y: -108, width: 8, height: 18, radius: 3 }
    },
    // Massive pauldrons
    pauldrons: {
      left:  { x: -24, y: -72, radius: 13 },
      right: { x:  24, y: -72, radius: 13 }
    },
    // Rerebraces
    rerebraces: {
      left:  { x: -22, y: -62, width: 12, height: 18, radius: 5 },
      right: { x:  10, y: -62, width: 12, height: 18, radius: 5 }
    },
    // Gauntlets
    gauntlets: {
      radius: 9,
      color: "#2a0008"
    },
    // Chest plate
    breastplate: {
      x: -16, y: -76, width: 32, height: 38, radius: 8,
      ridgeTop:    { x: 0, y: -74 },
      ridgeBottom: { x: 0, y: -40 }
    },
    // Fauld
    fauld: [
      { x: -16, y: -38, width: 32, height: 10, radius: 3 },
      { x: -14, y: -30, width: 28, height: 8,  radius: 3 }
    ],
    // Tassets
    tassets: {
      left:  [[-18,-24],[-22, 4],[-12,12],[-8,-20]],
      right: [[ 18,-24],[ 22, 4],[ 12,12],[ 8,-20]]
    },
    // Greaves (shin armor) — longer legs
    greaves: {
      left:  { x: -16, y: 22, width: 12, height: 28, radius: 4 },
      right: { x:   4, y: 22, width: 12, height: 28, radius: 4 }
    },
    // Sabatons (foot armor) — at ground level
    sabatons: {
      left:  { x: -18, y: 48, width: 18, height: 8, radius: 3 },
      right: { x:   0, y: 48, width: 18, height: 8, radius: 3 }
    },
    // Crimson eye glow through visor
    eyeGlow: { color: "#ff3355", glowColor: "#ff8888" },
    // Color palette — more red, less near-black
    armorDark:    "#2a0008",   // deep red-black base
    armorMid:     "#550010",   // strong dark red
    armorLight:   "#880020",   // mid red
    armorRim:     "#dd1133",   // bright red rim/edge
    armorAccent:  "#ff2244",   // glowing red accent
    trim:         "#ff4466"    // bright trim
  },
  shadow: {
    shadowWidth: 40,
    shadowHeight: 9,
    // Bulked-up silhouette — wide torso, bigger head
    body: { x: -18, y: -76, width: 36, height: 62, radius: 12 },
    head: { x: 0, y: -100, radius: 18 },
    glowBody: { x: -24, y: -82, width: 48, height: 74, radius: 14 },
    glowHead: { x: 0, y: -100, radius: 23 },
    eyes: {
      left:  { x: -7, y: -101, w: 8, h: 3 },
      right: { x:  7, y: -101, w: 8, h: 3 },
      color: "#ffffff",
      glowColor: "#cc99ff"
    },
    cloak: {
      shoulderL: { x: -20, y: -78 },
      shoulderR: { x:  20, y: -78 },
      color: "#0d0010",
      edgeColor: "#6600cc",
      glowColor: "#9933ff"
    },
    tendrils: [
      { baseX: -28, baseY: 26, len: 32, wavePhase: 0.0 },
      { baseX: -12, baseY: 30, len: 26, wavePhase: 1.1 },
      { baseX:   5, baseY: 28, len: 30, wavePhase: 2.2 },
      { baseX:  22, baseY: 24, len: 24, wavePhase: 3.3 }
    ],
    mask: {
      points: [[-15,-110],[15,-110],[20,-93],[11,-87],[0,-85],[-11,-87],[-20,-93]],
      crackL: [[-11,-106],[-6,-96],[-13,-89]],
      crackR: [[ 11,-106],[ 6,-96],[ 13,-89]],
      color: "#0a0010",
      edgeColor: "#5500aa",
      crackColor: "#9933ff"
    }
  },
  default: {
    shadowWidth: 28,
    shadowHeight: 8,
    glowBody: { x: -21, y: -66, width: 42, height: 66, radius: 16 },
    glowHead: { x: 0, y: -88, radius: 24 },
    body: { x: -17, y: -62, width: 34, height: 58, radius: 13 },
    head: { x: 0, y: -86, radius: 18 }
  }
};
