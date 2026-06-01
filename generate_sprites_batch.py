# Hero Sprite Generation Script
# Run this with Bria AI to generate all 120 sprite frames

import bria_api  # Placeholder - replace with actual Bria API

# Base configuration
BASE_CONFIG = {
    'character': 'cybernetic hero',
    'style': 'light blue armor with cyan glowing accents',
    'view': 'side view profile',
    'size': '120x140',
    'background': 'transparent'
}

# IDLE - 8 frames
# Frame 0: standing in idle floating stance, arms relaxed at sides, neutral pose
generate_sprite('idle', 0, 'standing in idle floating stance, arms relaxed at sides, neutral pose')
# Frame 1: floating up slightly, arms still relaxed, subtle upward movement
generate_sprite('idle', 1, 'floating up slightly, arms still relaxed, subtle upward movement')
# Frame 2: floating higher, arms beginning to drift slightly
generate_sprite('idle', 2, 'floating higher, arms beginning to drift slightly')
# Frame 3: at peak float height, arms slightly raised
generate_sprite('idle', 3, 'at peak float height, arms slightly raised')
# Frame 4: floating back down, arms drifting back
generate_sprite('idle', 4, 'floating back down, arms drifting back')
# Frame 5: returning to base height, arms settling
generate_sprite('idle', 5, 'returning to base height, arms settling')
# Frame 6: back at base position, slight lean forward
generate_sprite('idle', 6, 'back at base position, slight lean forward')
# Frame 7: neutral stance, completing idle cycle
generate_sprite('idle', 7, 'neutral stance, completing idle cycle')

# LIGHTATTACK1 - 6 frames
# Frame 0: wind-up pose, right fist pulled back near shoulder, body coiled
generate_sprite('lightAttack1', 0, 'wind-up pose, right fist pulled back near shoulder, body coiled')
# Frame 1: starting punch motion, fist beginning to extend forward
generate_sprite('lightAttack1', 1, 'starting punch motion, fist beginning to extend forward')
# Frame 2: fist extending rapidly, body rotating into punch
generate_sprite('lightAttack1', 2, 'fist extending rapidly, body rotating into punch')
# Frame 3: full extension, right fist fully extended forward with electric spark effect
generate_sprite('lightAttack1', 3, 'full extension, right fist fully extended forward with electric spark effect')
# Frame 4: holding extended pose, fist still forward with energy glow
generate_sprite('lightAttack1', 4, 'holding extended pose, fist still forward with energy glow')
# Frame 5: pulling back to neutral, fist retracting to idle position
generate_sprite('lightAttack1', 5, 'pulling back to neutral, fist retracting to idle position')

# LIGHTATTACK2 - 6 frames
# Frame 0: wind-up, left hand pulled back across body, preparing backhand
generate_sprite('lightAttack2', 0, 'wind-up, left hand pulled back across body, preparing backhand')
# Frame 1: starting backhand motion, left arm swinging across
generate_sprite('lightAttack2', 1, 'starting backhand motion, left arm swinging across')
# Frame 2: mid-swing, left hand crossing in front with blue energy trail
generate_sprite('lightAttack2', 2, 'mid-swing, left hand crossing in front with blue energy trail')
# Frame 3: full backhand extension, left hand fully extended with bright energy trail
generate_sprite('lightAttack2', 3, 'full backhand extension, left hand fully extended with bright energy trail')
# Frame 4: follow-through, hand continuing past center with fading trail
generate_sprite('lightAttack2', 4, 'follow-through, hand continuing past center with fading trail')
# Frame 5: recovery, pulling back to neutral stance
generate_sprite('lightAttack2', 5, 'recovery, pulling back to neutral stance')

# LIGHTATTACK3 - 7 frames
# Frame 0: crouching slightly, preparing for knee strike
generate_sprite('lightAttack3', 0, 'crouching slightly, preparing for knee strike')
# Frame 1: beginning to rise, right knee starting to lift
generate_sprite('lightAttack3', 1, 'beginning to rise, right knee starting to lift')
# Frame 2: knee rising rapidly, body lifting off ground
generate_sprite('lightAttack3', 2, 'knee rising rapidly, body lifting off ground')
# Frame 3: knee at maximum height, electric pop effect at knee
generate_sprite('lightAttack3', 3, 'knee at maximum height, electric pop effect at knee')
# Frame 4: holding knee strike pose, energy crackling around knee
generate_sprite('lightAttack3', 4, 'holding knee strike pose, energy crackling around knee')
# Frame 5: knee beginning to lower, energy fading
generate_sprite('lightAttack3', 5, 'knee beginning to lower, energy fading')
# Frame 6: returning to standing position, knee back down
generate_sprite('lightAttack3', 6, 'returning to standing position, knee back down')

# COMBOFINISHER - 10 frames
# Frame 0: deep crouch, both hands pulled back, gathering energy
generate_sprite('comboFinisher', 0, 'deep crouch, both hands pulled back, gathering energy')
# Frame 1: starting to spin, body rotating, hands beginning to extend
generate_sprite('comboFinisher', 1, 'starting to spin, body rotating, hands beginning to extend')
# Frame 2: spinning faster, body at 45 degrees, hands glowing
generate_sprite('comboFinisher', 2, 'spinning faster, body at 45 degrees, hands glowing')
# Frame 3: mid-spin, body at 90 degrees, energy building
generate_sprite('comboFinisher', 3, 'mid-spin, body at 90 degrees, energy building')
# Frame 4: continuing spin, body at 135 degrees, bright energy
generate_sprite('comboFinisher', 4, 'continuing spin, body at 135 degrees, bright energy')
# Frame 5: full spin, body at 180 degrees, right palm extended forward
generate_sprite('comboFinisher', 5, 'full spin, body at 180 degrees, right palm extended forward')
# Frame 6: palm strike impact, shock wave ripple emanating from palm
generate_sprite('comboFinisher', 6, 'palm strike impact, shock wave ripple emanating from palm')
# Frame 7: holding strike pose, shock wave expanding outward
generate_sprite('comboFinisher', 7, 'holding strike pose, shock wave expanding outward')
# Frame 8: beginning recovery, body unwinding from spin
generate_sprite('comboFinisher', 8, 'beginning recovery, body unwinding from spin')
# Frame 9: returning to neutral, energy dissipating
generate_sprite('comboFinisher', 9, 'returning to neutral, energy dissipating')

# FORWARDRUN - 8 frames
# Frame 0: left foot forward, right foot back, leaning into run
generate_sprite('forwardRun', 0, 'left foot forward, right foot back, leaning into run')
# Frame 1: pushing off right foot, body moving forward
generate_sprite('forwardRun', 1, 'pushing off right foot, body moving forward')
# Frame 2: both feet off ground, mid-stride, leaning forward
generate_sprite('forwardRun', 2, 'both feet off ground, mid-stride, leaning forward')
# Frame 3: right foot landing forward, left foot trailing
generate_sprite('forwardRun', 3, 'right foot landing forward, left foot trailing')
# Frame 4: right foot planted, left foot swinging forward
generate_sprite('forwardRun', 4, 'right foot planted, left foot swinging forward')
# Frame 5: pushing off left foot, body continuing forward
generate_sprite('forwardRun', 5, 'pushing off left foot, body continuing forward')
# Frame 6: both feet off ground, mid-stride, speed lines
generate_sprite('forwardRun', 6, 'both feet off ground, mid-stride, speed lines')
# Frame 7: left foot landing, right foot trailing, cycle complete
generate_sprite('forwardRun', 7, 'left foot landing, right foot trailing, cycle complete')

# BACKWARDRETREAT - 6 frames
# Frame 0: right foot back, left foot forward, leaning back slightly
generate_sprite('backwardRetreat', 0, 'right foot back, left foot forward, leaning back slightly')
# Frame 1: pushing off left foot, moving backward
generate_sprite('backwardRetreat', 1, 'pushing off left foot, moving backward')
# Frame 2: both feet moving, body leaning back
generate_sprite('backwardRetreat', 2, 'both feet moving, body leaning back')
# Frame 3: left foot landing back, right foot forward
generate_sprite('backwardRetreat', 3, 'left foot landing back, right foot forward')
# Frame 4: left foot planted, right foot moving back
generate_sprite('backwardRetreat', 4, 'left foot planted, right foot moving back')
# Frame 5: right foot landing, completing backward step
generate_sprite('backwardRetreat', 5, 'right foot landing, completing backward step')

# JUMPUP - 8 frames
# Frame 0: crouching low, knees bent, preparing to jump
generate_sprite('jumpUp', 0, 'crouching low, knees bent, preparing to jump')
# Frame 1: pushing off ground, legs extending, arms down
generate_sprite('jumpUp', 1, 'pushing off ground, legs extending, arms down')
# Frame 2: leaving ground, legs straight, arms beginning to rise
generate_sprite('jumpUp', 2, 'leaving ground, legs straight, arms beginning to rise')
# Frame 3: rising upward, legs bent, arms at sides
generate_sprite('jumpUp', 3, 'rising upward, legs bent, arms at sides')
# Frame 4: at apex of jump, legs tucked, arms raised
generate_sprite('jumpUp', 4, 'at apex of jump, legs tucked, arms raised')
# Frame 5: beginning descent, legs still tucked
generate_sprite('jumpUp', 5, 'beginning descent, legs still tucked')
# Frame 6: descending, legs extending downward
generate_sprite('jumpUp', 6, 'descending, legs extending downward')
# Frame 7: preparing to land, legs bent, arms lowering
generate_sprite('jumpUp', 7, 'preparing to land, legs bent, arms lowering')

# JUMPFORWARD - 8 frames
# Frame 0: crouching, leaning forward, preparing forward jump
generate_sprite('jumpForward', 0, 'crouching, leaning forward, preparing forward jump')
# Frame 1: pushing off, legs extending, body angled forward
generate_sprite('jumpForward', 1, 'pushing off, legs extending, body angled forward')
# Frame 2: airborne, legs bent, body leaning forward 45 degrees
generate_sprite('jumpForward', 2, 'airborne, legs bent, body leaning forward 45 degrees')
# Frame 3: mid-air, legs tucked, arms forward for balance
generate_sprite('jumpForward', 3, 'mid-air, legs tucked, arms forward for balance')
# Frame 4: continuing forward arc, body horizontal
generate_sprite('jumpForward', 4, 'continuing forward arc, body horizontal')
# Frame 5: beginning descent, legs extending forward
generate_sprite('jumpForward', 5, 'beginning descent, legs extending forward')
# Frame 6: descending at angle, preparing to land
generate_sprite('jumpForward', 6, 'descending at angle, preparing to land')
# Frame 7: landing pose, legs bent, body still leaning forward
generate_sprite('jumpForward', 7, 'landing pose, legs bent, body still leaning forward')

# JUMPBACKWARD - 8 frames
# Frame 0: crouching, leaning back, preparing backflip
generate_sprite('jumpBackward', 0, 'crouching, leaning back, preparing backflip')
# Frame 1: pushing off, legs extending, body tilting back
generate_sprite('jumpBackward', 1, 'pushing off, legs extending, body tilting back')
# Frame 2: airborne, body rotating backward, legs tucking
generate_sprite('jumpBackward', 2, 'airborne, body rotating backward, legs tucking')
# Frame 3: mid-backflip, body upside down, legs tucked
generate_sprite('jumpBackward', 3, 'mid-backflip, body upside down, legs tucked')
# Frame 4: continuing rotation, body at 270 degrees
generate_sprite('jumpBackward', 4, 'continuing rotation, body at 270 degrees')
# Frame 5: completing flip, body upright again, legs extending
generate_sprite('jumpBackward', 5, 'completing flip, body upright again, legs extending')
# Frame 6: descending, body straight, preparing to land
generate_sprite('jumpBackward', 6, 'descending, body straight, preparing to land')
# Frame 7: landing pose, knees bent, arms out for balance
generate_sprite('jumpBackward', 7, 'landing pose, knees bent, arms out for balance')

# LANDINGLIGHT - 4 frames
# Frame 0: feet touching ground, knees bending to absorb impact
generate_sprite('landingLight', 0, 'feet touching ground, knees bending to absorb impact')
# Frame 1: knees bent, body lowering, tech cushion effect at feet
generate_sprite('landingLight', 1, 'knees bent, body lowering, tech cushion effect at feet')
# Frame 2: lowest point of crouch, energy dissipating
generate_sprite('landingLight', 2, 'lowest point of crouch, energy dissipating')
# Frame 3: rising back to standing, returning to neutral
generate_sprite('landingLight', 3, 'rising back to standing, returning to neutral')

# LANDINGHEAVY - 6 frames
# Frame 0: falling fast, legs extended downward, bracing for impact
generate_sprite('landingHeavy', 0, 'falling fast, legs extended downward, bracing for impact')
# Frame 1: feet hitting ground hard, knees bending deeply
generate_sprite('landingHeavy', 1, 'feet hitting ground hard, knees bending deeply')
# Frame 2: deep crouch, body compressed, shock wave at feet
generate_sprite('landingHeavy', 2, 'deep crouch, body compressed, shock wave at feet')
# Frame 3: holding low position, ground impact effect
generate_sprite('landingHeavy', 3, 'holding low position, ground impact effect')
# Frame 4: beginning to rise, knees extending
generate_sprite('landingHeavy', 4, 'beginning to rise, knees extending')
# Frame 5: returning to standing, impact effects fading
generate_sprite('landingHeavy', 5, 'returning to standing, impact effects fading')

# GROUNDDASHFORWARD - 6 frames
# Frame 0: starting dash, body dissolving into blue digital particles
generate_sprite('groundDashForward', 0, 'starting dash, body dissolving into blue digital particles')
# Frame 1: half-dissolved, body becoming transparent with particle trail
generate_sprite('groundDashForward', 1, 'half-dissolved, body becoming transparent with particle trail')
# Frame 2: fully dissolved, only particles and hologram outline visible
generate_sprite('groundDashForward', 2, 'fully dissolved, only particles and hologram outline visible')
# Frame 3: reappearing, particles coalescing forward, hologram solidifying
generate_sprite('groundDashForward', 3, 'reappearing, particles coalescing forward, hologram solidifying')
# Frame 4: mostly solid, particles still swirling, forward momentum
generate_sprite('groundDashForward', 4, 'mostly solid, particles still swirling, forward momentum')
# Frame 5: fully solid, dash complete, particles dissipating
generate_sprite('groundDashForward', 5, 'fully solid, dash complete, particles dissipating')

# GROUNDDASHBACKWARD - 6 frames
# Frame 0: starting backward dash, body beginning to phase out
generate_sprite('groundDashBackward', 0, 'starting backward dash, body beginning to phase out')
# Frame 1: half-phased, digital particles forming
generate_sprite('groundDashBackward', 1, 'half-phased, digital particles forming')
# Frame 2: fully phased, teleporting backward
generate_sprite('groundDashBackward', 2, 'fully phased, teleporting backward')
# Frame 3: reappearing behind, particles reforming
generate_sprite('groundDashBackward', 3, 'reappearing behind, particles reforming')
# Frame 4: mostly solid, backward momentum
generate_sprite('groundDashBackward', 4, 'mostly solid, backward momentum')
# Frame 5: fully solid, dash complete
generate_sprite('groundDashBackward', 5, 'fully solid, dash complete')

# AIRDASH - 5 frames
# Frame 0: in air, body horizontal, preparing to dash
generate_sprite('airDash', 0, 'in air, body horizontal, preparing to dash')
# Frame 1: phasing out, body becoming transparent
generate_sprite('airDash', 1, 'phasing out, body becoming transparent')
# Frame 2: fully phased, digital particles in air
generate_sprite('airDash', 2, 'fully phased, digital particles in air')
# Frame 3: reappearing forward, particles coalescing
generate_sprite('airDash', 3, 'reappearing forward, particles coalescing')
# Frame 4: solid again, continuing forward momentum
generate_sprite('airDash', 4, 'solid again, continuing forward momentum')

# PLASMABLAST - 15 frames
# Frame 0: standing, right arm beginning to raise
generate_sprite('plasmaBlast', 0, 'standing, right arm beginning to raise')
# Frame 1: right arm rising, palm facing forward
generate_sprite('plasmaBlast', 1, 'right arm rising, palm facing forward')
# Frame 2: arm extended forward, palm open, energy gathering
generate_sprite('plasmaBlast', 2, 'arm extended forward, palm open, energy gathering')
# Frame 3: energy building in palm, blue glow intensifying
generate_sprite('plasmaBlast', 3, 'energy building in palm, blue glow intensifying')
# Frame 4: bright energy sphere forming in palm
generate_sprite('plasmaBlast', 4, 'bright energy sphere forming in palm')
# Frame 5: energy sphere fully charged, crackling with power
generate_sprite('plasmaBlast', 5, 'energy sphere fully charged, crackling with power')
# Frame 6: beginning to fire, energy compressing
generate_sprite('plasmaBlast', 6, 'beginning to fire, energy compressing')
# Frame 7: firing plasma beam, straight line from palm
generate_sprite('plasmaBlast', 7, 'firing plasma beam, straight line from palm')
# Frame 8: full beam firing, bright blue plasma stream
generate_sprite('plasmaBlast', 8, 'full beam firing, bright blue plasma stream')
# Frame 9: beam at maximum intensity, screen brightening
generate_sprite('plasmaBlast', 9, 'beam at maximum intensity, screen brightening')
# Frame 10: beam continuing, sustained fire
generate_sprite('plasmaBlast', 10, 'beam continuing, sustained fire')
# Frame 11: beam beginning to fade, energy depleting
generate_sprite('plasmaBlast', 11, 'beam beginning to fade, energy depleting')
# Frame 12: beam dissipating, hand still extended
generate_sprite('plasmaBlast', 12, 'beam dissipating, hand still extended')
# Frame 13: beam gone, arm still forward, smoke from palm
generate_sprite('plasmaBlast', 13, 'beam gone, arm still forward, smoke from palm')
# Frame 14: lowering arm, returning to neutral stance
generate_sprite('plasmaBlast', 14, 'lowering arm, returning to neutral stance')

# NEURALLINK - 8 frames
# Frame 0: neutral stance, preparing for teleport strike
generate_sprite('neuralLink', 0, 'neutral stance, preparing for teleport strike')
# Frame 1: body phasing out, digital particles forming
generate_sprite('neuralLink', 1, 'body phasing out, digital particles forming')
# Frame 2: fully phased, teleporting forward
generate_sprite('neuralLink', 2, 'fully phased, teleporting forward')
# Frame 3: reappearing instantly, right fist already extended
generate_sprite('neuralLink', 3, 'reappearing instantly, right fist already extended')
# Frame 4: teleport punch impact, electric burst at fist
generate_sprite('neuralLink', 4, 'teleport punch impact, electric burst at fist')
# Frame 5: holding impact pose, electricity crackling
generate_sprite('neuralLink', 5, 'holding impact pose, electricity crackling')
# Frame 6: pulling back fist, energy dissipating
generate_sprite('neuralLink', 6, 'pulling back fist, energy dissipating')
# Frame 7: returning to neutral, teleport complete
generate_sprite('neuralLink', 7, 'returning to neutral, teleport complete')
