"""
Generate voice lines for Spectrum Clash characters using ElevenLabs TTS.
Run: python generate_voices.py
Requires: ELEVENLABS_API_KEY environment variable
"""
import os, json, urllib.request, urllib.error, ssl

API_KEY = os.environ.get("ELEVENLABS_API_KEY", "")
if not API_KEY:
    print("ERROR: Set ELEVENLABS_API_KEY environment variable")
    exit(1)

# Bypass SSL issues
ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

os.makedirs("assets/voices", exist_ok=True)

# Voice IDs from ElevenLabs (free tier voices)
VOICES = {
    "hero":    "pNInz6obpgDQGcFmaJgB",  # Adam — confident, heroic
    "knight":  "VR6AewLTigWG4xSOukaG",  # Arnold — deep, commanding
    "shadow":  "onwK4e9ZLuTAKqWW03F9",  # Daniel — dark, mysterious
    "redhoot": "N2lVS1w4EtoT3dr4eOWO",  # Callum — intense, fiery
}

LINES = {
    "hero": {
        "intro":    "Speed is everything. Try to keep up.",
        "win":      "Too slow. Way too slow.",
        "ultimate": "Hyper velocity blitz!",
        "hit":      "Ugh!",
    },
    "knight": {
        "intro":    "Your blood will paint this arena crimson.",
        "win":      "Kneel before the Crimson Knight.",
        "ultimate": "Blade storm!",
        "hit":      "Argh!",
    },
    "shadow": {
        "intro":    "You cannot fight what you cannot see.",
        "win":      "You never stood a chance in the dark.",
        "ultimate": "Void collapse!",
        "hit":      "Hmph.",
    },
    "redhoot": {
        "intro":    "I am the fire that never dies.",
        "win":      "Everything burns. Everything.",
        "ultimate": "Blaze from above!",
        "hit":      "Rgh!",
    },
}

def tts(voice_id, text, out_path):
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}"
    payload = json.dumps({
        "text": text,
        "model_id": "eleven_turbo_v2",
        "voice_settings": {"stability": 0.4, "similarity_boost": 0.8, "style": 0.3, "use_speaker_boost": True}
    }).encode()
    req = urllib.request.Request(url, data=payload, method="POST")
    req.add_header("xi-api-key", API_KEY)
    req.add_header("Content-Type", "application/json")
    req.add_header("Accept", "audio/mpeg")
    try:
        with urllib.request.urlopen(req, context=ctx, timeout=30) as resp:
            with open(out_path, "wb") as f:
                f.write(resp.read())
        print(f"  ✓ {out_path}")
    except Exception as e:
        print(f"  ✗ {out_path}: {e}")

for char, lines in LINES.items():
    voice_id = VOICES[char]
    print(f"\n{char.upper()}:")
    for key, text in lines.items():
        out = f"assets/voices/{char}_{key}.mp3"
        if os.path.exists(out):
            print(f"  skip {out} (exists)")
            continue
        print(f"  Generating: \"{text}\"")
        tts(voice_id, text, out)

print("\nDone! Voice files saved to assets/voices/")
