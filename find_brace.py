f = open('game.js', 'r', encoding='utf-8')
src = f.read()
f.close()

rh_start = src.find('} else if (fighter.renderStyle === "redhoot")')
rh_end = src.find('  } else {', rh_start)
section = src[rh_start:rh_end]

# Track brace depth to find the unclosed one
depth = 0
last_open = -1
for i, ch in enumerate(section):
    if ch == '{':
        depth += 1
        last_open = i
    elif ch == '}':
        depth -= 1

print('Final depth:', depth)
print('Last open brace at:', last_open)
print('Context around last open:', repr(section[max(0,last_open-50):last_open+80]))

# Find all { positions and their context
opens = []
for i, ch in enumerate(section):
    if ch == '{':
        opens.append(i)

closes = []
for i, ch in enumerate(section):
    if ch == '}':
        closes.append(i)

print('Total opens:', len(opens), 'Total closes:', len(closes))
# The unclosed one is the last open that has no matching close
# Walk through and find which one is unmatched
depth2 = 0
unmatched = []
for i, ch in enumerate(section):
    if ch == '{':
        depth2 += 1
        unmatched.append(i)
    elif ch == '}':
        depth2 -= 1
        if unmatched:
            unmatched.pop()

print('Unmatched opens:', len(unmatched))
for pos in unmatched:
    print('  At pos', pos, ':', repr(section[max(0,pos-30):pos+60]))
