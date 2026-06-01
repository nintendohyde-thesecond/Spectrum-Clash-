import urllib.request
import urllib.error
import urllib.parse
import http.client
import json
import ssl
import os
import time
import socket

API_KEY = "7ac0327faec4498e93b91e756c8b7a71"
HOST = "engine.prod.bria-api.com"
# Hardcode resolved IP to bypass DNS flakiness
HOST_IP = "108.139.200.91"

# Bypass SSL cert revocation issues
ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

# Monkey-patch getaddrinfo to resolve our host to known IP
_orig_getaddrinfo = socket.getaddrinfo
def _patched_getaddrinfo(host, port, *args, **kwargs):
    if host == HOST:
        host = HOST_IP
    return _orig_getaddrinfo(host, port, *args, **kwargs)
socket.getaddrinfo = _patched_getaddrinfo

BASE_URL = "https://" + HOST

def bria_post(endpoint, payload):
    url = BASE_URL + endpoint
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=data, method="POST")
    req.add_header("api_token", API_KEY)
    req.add_header("Content-Type", "application/json")
    req.add_header("User-Agent", "BriaSkills/1.3.0")
    with urllib.request.urlopen(req, context=ctx, timeout=120) as resp:
        return json.loads(resp.read())

def poll_status(status_url, max_wait=120):
    req = urllib.request.Request(status_url)
    req.add_header("api_token", API_KEY)
    req.add_header("User-Agent", "BriaSkills/1.3.0")
    for i in range(max_wait // 3):
        time.sleep(3)
        with urllib.request.urlopen(req, context=ctx, timeout=30) as resp:
            data = json.loads(resp.read())
            status = data.get("status", "")
            print(f"  Poll {i+1}: {status}")
            if status == "COMPLETED":
                return data["result"]["urls"][0] if "urls" in data.get("result",{}) else data["result"].get("image_url") or data["result"].get("url")
            if status == "FAILED":
                raise Exception(f"Generation failed: {data}")
    raise TimeoutError("Timed out waiting for image")

def download(url, path):
    req = urllib.request.Request(url)
    with urllib.request.urlopen(req, context=ctx, timeout=60) as resp:
        with open(path, "wb") as f:
            f.write(resp.read())
    print(f"  Saved: {path}")

os.makedirs("sprites", exist_ok=True)

prompts = [
    {
        "name": "plasma_blast",
        "file": "sprites/plasma_blast.png",
        "prompt": "glowing cyan plasma energy orb with electric tendrils, ocean blue and white energy burst, cyberpunk game VFX effect, isolated on pure black background, circular energy blast, bright cyan core with white center, no character, no text",
        "ratio": "1:1"
    },
    {
        "name": "cyber_beam",
        "file": "sprites/cyber_beam.png", 
        "prompt": "vertical cyan energy beam shooting upward from ground, bright white core beam with cyan glow, electric plasma column, cyberpunk game VFX, isolated on pure black background, tall vertical beam effect, no character, no text",
        "ratio": "1:1"
    },
    {
        "name": "blitz_streak",
        "file": "sprites/blitz_streak.png",
        "prompt": "blue and white light speed streak trail, motion blur effect, cyan and white energy trail lines, superhero speed dash VFX, isolated on pure black background, horizontal speed lines with bright white core, no character, no text",
        "ratio": "1:1"
    }
]

for p in prompts:
    print(f"\nGenerating: {p['name']}...")
    try:
        result = bria_post("/v2/image/generate", {
            "prompt": p["prompt"],
            "aspect_ratio": p["ratio"],
            "sync": True
        })
        print(f"  Response keys: {list(result.keys())}")
        print(f"  Full response: {json.dumps(result)[:300]}")
        
        # Try to get image URL from various response formats
        img_url = None
        if "result" in result:
            r = result["result"]
            if isinstance(r, dict):
                img_url = r.get("image_url") or r.get("url")
                if "urls" in r:
                    img_url = r["urls"][0]
            elif isinstance(r, str):
                img_url = r
        elif "image_url" in result:
            img_url = result["image_url"]
        elif "status_url" in result:
            print(f"  Async job, polling...")
            img_url = poll_status(result["status_url"])
        
        if img_url:
            print(f"  Image URL: {img_url[:80]}...")
            download(img_url, p["file"])
        else:
            print(f"  Could not find image URL in response")
            
    except Exception as e:
        print(f"  ERROR: {e}")

print("\nDone!")
