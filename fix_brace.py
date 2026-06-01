f = open('game.js', 'r', encoding='utf-8')
src = f.read()
f.close()

rh_start = src.find('} else if (fighter.renderStyle === "redhoot")')
rh_end = src.find('  } else {', rh_start)
section = src[rh_start:rh_end]

# Show the area around the last drawFireArm call
last_fa = section.rfind('drawFireArm(spearSX')
print('Last drawFireArm context:')
print(repr(section[last_fa-20:last_fa+200]))
print()

# Show what comes after
print('After last drawFireArm:')
print(repr(section[last_fa+100:last_fa+400]))
