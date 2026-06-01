f = open('game.js', 'r', encoding='utf-8')
src = f.read()
f.close()

rh_start = src.find('} else if (fighter.renderStyle === "redhoot")')
rh_end = src.find('  } else {', rh_start)
section = src[rh_start:rh_end]

# Check for roundRect - might not be supported
rr_count = section.count('roundRect')
print('roundRect calls:', rr_count)

# Check for any syntax that could cause issues
# Look for unclosed brackets
opens = section.count('{')
closes = section.count('}')
print('{ count:', opens, '} count:', closes, 'balance:', opens - closes)

# Check for any for...of loops that might fail
import re
for_of = re.findall(r'for \(const .+ of .+\)', section)
print('for...of loops:', len(for_of))
for f2 in for_of[:5]:
    print(' ', f2[:80])

# Check for any property access that might be undefined
# Look for rh.magmaCracks usage
print('magmaCracks usage:', section.count('magmaCracks'))
print('rh.body.x usage:', section.count('rh.body.x'))

# Check the new head section for any issues
head_start = section.find('HEAD')
if head_start != -1:
    print('Head section found at:', head_start)
    print('Head context:', repr(section[head_start:head_start+200]))
