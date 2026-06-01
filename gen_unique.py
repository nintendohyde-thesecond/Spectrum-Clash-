"""
Generate unique character-specific sounds and voices using ElevenLabs.
Each character gets their own distinct voice and hit/dash sounds.
"""
import urllib.request, json, ssl, time, os

API_KEY = "sk_eeaa5eb6e311015fa1058e3d0d7e1b094a995bc82230a625"
ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

os.makedirs("assets/sounds", exist_ok=True)
os.makedirs("assets/voices", exist_ok=True)

def sfx(prompt, name, dur=0.5, inf=0.8, force=False):
    path = f"assets/sounds/{name}.mp3"
    if os.path.exists(path) and not force:
        print(f"  skip {name}")
        return
    if os.path.exists(path): os.remove(path)
    url = "https://api.elevenlabs.io/v1/sound-generation"
    payload = json.dumps({"text": prompt, "duration_seconds": max(0.5, dur), "prompt_influence": inf}).encode()
    req = urllib.request.Request(url, data=payload, method="POST")
    req.add_header("xi-api-key", API_KEY)
    req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req, context=ctx, timeout=30) as r:
            with open(path, "wb") as f: f.write(r.read())
        print(f"  ✓ {name}")
    except urllib.error.HTTPError as e:
        print(f"  ✗ {name}: {e.code} {e.read().decode()[:80]}")
    time.sleep(0.5)

def tts(voice_id, text, name, stability=0.45, style=0.4, force=True):
    path = f"assets/voices/{name}.mp3"
    if os.path.exists(path) and not force:
        print(f"  skip {name}")
        return
    if os.path.exists(path): os.remove(path)
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}"
    payload = json.dumps({
        "text": text, "model_id": "eleven_turbo_v2",
        "voice_settings": {"stability": stability, "similarity_boost": 0.9, "style": style, "use_speaker_boost": True}
    }).encode()
    req = urllib.request.Request(url, data=payload, method="POST")
    req.add_header("xi-api-key", API_KEY)
    req.add_header("Content-Type", "application/json")
    req.add_header("Accept", "audio/mpeg")
    try:
        with urllib.request.urlopen(req, context=ctx, timeout=30) as r:
            with open(path, "wb") as f: f.write(r.read())
        print(f"  ✓ {name}: \"{text}\"")
    except urllib.error.HTTPError as e:
        print(f"  ✗ {name}: {e.code} {e.read().decode()[:80]}")
    time.sleep(0.5)

# ═══════════════════════════════════════════════════════════════════════════════
# CHARACTER-SPECIFIC HIT SOUNDS
# Each character has a completely different hit sound texture
# ═══════════════════════════════════════════════════════════════════════════════
print("\n=== CHARACTER HIT SOUNDS ===")

# LBH — high-energy plasma/electric impact, futuristic
sfx("high-pitched electric plasma impact, sci-fi energy burst, sharp cyan zap", "hit_hero", 0.5, 0.85, True)
# Crimson Knight — deep heavy metal armor impact, bone-crushing thud
sfx("massive heavy metal armor impact, deep bone-crushing thud, medieval war hammer hit", "hit_knight", 0.5, 0.85, True)
# Shadow Brawler — dark void energy impact, eerie resonant thud with echo
sfx("dark void energy impact, eerie resonant thud with supernatural echo, purple energy burst", "hit_shadow", 0.5, 0.85, True)
# Red Inferno — fire explosion impact, lava burst, volcanic eruption hit
sfx("fire explosion impact on flesh, volcanic lava burst, intense heat shockwave", "hit_redhoot", 0.5, 0.85, True)

# Heavy hits per character
sfx("massive electric plasma explosion, superhero devastating impact, energy shockwave", "hit_heavy_hero", 0.5, 0.85, True)
sfx("earth-shattering heavy armor slam, ground-shaking metal impact, devastating war hit", "hit_heavy_knight", 0.5, 0.85, True)
sfx("void collapse impact, dark energy implosion, reality-tearing hit with deep resonance", "hit_heavy_shadow", 0.5, 0.85, True)
sfx("volcanic eruption impact, massive fire explosion, lava shockwave devastating hit", "hit_heavy_redhoot", 0.5, 0.85, True)

# ═══════════════════════════════════════════════════════════════════════════════
# CHARACTER-SPECIFIC DASH SOUNDS
# ═══════════════════════════════════════════════════════════════════════════════
print("\n=== CHARACTER DASH SOUNDS ===")

# LBH — sonic boom, hyper speed, cyan energy trail
sfx("hyper speed sonic boom, cyan energy trail whoosh, superhero breaking sound barrier", "dash_hero", 0.5, 0.85, True)
# Knight — heavy armor charge, metal scraping ground, war cry momentum
sfx("heavy armored knight charging forward, metal armor scraping, powerful momentum rush", "dash_knight", 0.5, 0.85, True)
# Shadow — void teleport, dark energy displacement, eerie blink
sfx("void teleport blink, dark energy displacement, eerie supernatural whoosh with echo", "dash_shadow", 0.5, 0.85, True)
# Red Inferno — fire explosion propulsion, flame burst dash
sfx("fire explosion propulsion, volcanic flame burst dash, intense heat trail whoosh", "dash_fire", 0.5, 0.85, True)

# ═══════════════════════════════════════════════════════════════════════════════
# CHARACTER-SPECIFIC JUMP SOUNDS
# ═══════════════════════════════════════════════════════════════════════════════
print("\n=== CHARACTER JUMP SOUNDS ===")

sfx("sci-fi thruster boost upward, cyan energy propulsion, futuristic jump launch", "jump_hero", 0.5, 0.85, True)
sfx("heavy armored knight leaping, metal armor clank, powerful ground push-off", "jump_knight", 0.5, 0.85, True)
sfx("shadow void step upward, dark energy lift, eerie supernatural jump", "jump_shadow", 0.5, 0.85, True)
sfx("fire burst upward launch, flame propulsion jump, volcanic energy leap", "jump_fire", 0.5, 0.85, True)

# ═══════════════════════════════════════════════════════════════════════════════
# VOICE LINES — Using different ElevenLabs voices per character
# LBH: Adam (confident young hero)
# Knight: Arnold (deep commanding warrior)  
# Shadow: Daniel (dark mysterious)
# Red Inferno: Callum (intense aggressive)
# ═══════════════════════════════════════════════════════════════════════════════
HERO   = "pNInz6obpgDQGcFmaJgB"  # Adam
KNIGHT = "VR6AewLTigWG4xSOukaG"  # Arnold
SHADOW = "onwK4e9ZLuTAKqWW03F9"  # Daniel
FIRE   = "N2lVS1w4EtoT3dr4eOWO"  # Callum

print("\n=== LIGHT BLUE HERO (fast, cocky, energetic) ===")
tts(HERO, "You're already behind.", "hero_intro", stability=0.3, style=0.55)
tts(HERO, "Did you even see me move?", "hero_win", stability=0.3, style=0.55)
tts(HERO, "HYPER VELOCITY BLITZ!", "hero_ultimate", stability=0.25, style=0.65)
tts(HERO, "That actually hurt.", "hero_hit", stability=0.35, style=0.45)

print("\n=== CRIMSON KNIGHT (slow, deep, menacing) ===")
tts(KNIGHT, "I have crushed armies. You are nothing.", "knight_intro", stability=0.65, style=0.25)
tts(KNIGHT, "The arena is mine. It always was.", "knight_win", stability=0.65, style=0.25)
tts(KNIGHT, "BLADE STORM!", "knight_ultimate", stability=0.45, style=0.5)
tts(KNIGHT, "Hmm.", "knight_hit", stability=0.75, style=0.15)

print("\n=== SHADOW BRAWLER (quiet, eerie, cryptic) ===")
tts(SHADOW, "The dark remembers every move you make.", "shadow_intro", stability=0.6, style=0.3)
tts(SHADOW, "You fought a shadow. You lost to nothing.", "shadow_win", stability=0.6, style=0.3)
tts(SHADOW, "Void collapse.", "shadow_ultimate", stability=0.5, style=0.4)
tts(SHADOW, "...", "shadow_hit", stability=0.85, style=0.05)

print("\n=== RED INFERNO (aggressive, raw, volcanic rage) ===")
tts(FIRE, "Everything you love will burn.", "redhoot_intro", stability=0.35, style=0.6)
tts(FIRE, "Ash. That is all you are now.", "redhoot_win", stability=0.35, style=0.6)
tts(FIRE, "BLAZE FROM ABOVE!", "redhoot_ultimate", stability=0.3, style=0.7)
tts(FIRE, "RAAAGH!", "redhoot_hit", stability=0.25, style=0.75)

print("\nAll done!")
