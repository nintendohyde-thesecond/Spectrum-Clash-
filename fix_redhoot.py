#!/usr/bin/env python3
# Fix the duplicate code in game.js

with open('game.js', 'r', encoding='utf-8') as f:
    lines = f.readlines()

# Remove lines 5533-5559 (0-indexed: 5532-5558)
# These are the duplicate } else { block and flame hair code
del lines[5532:5559]

with open('game.js', 'w', encoding='utf-8') as f:
    f.writelines(lines)

print("Fixed! Removed duplicate code.")
