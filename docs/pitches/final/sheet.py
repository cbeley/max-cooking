# Joins the pictures into sheet.jpg. python3 docs/pitches/final/sheet.py (needs Pillow; takes the pictures itself)
import subprocess, tempfile, os
from PIL import Image
d = tempfile.mkdtemp(); here = os.path.dirname(os.path.abspath(__file__)); W = 1800
shots = {'a': 'f=moods&z=.68&w=450&h=560&halo=1', 'b': 'f=extras&z=.36&w=225&h=285&cols=8&ghost=0', 'c': 'f=dare,neutral,angry&sauce=5&z=.8&w=600&h=560&cols=3&t=3&run=1.4',
         'd': 'f=neutral,happy,love,smug&look=apron&z=.66&w=450&h=560&ghost=0', 'e': 'f=neutral,happy,wink,laugh&look=stage&z=.66&w=450&h=560&ghost=0'}
subprocess.run(['node', here + '/shot.mjs', *[x for k, q in shots.items() for x in (f'{d}/{k}.png', q)]], check=True)
bits = [f'f=neutral&bit={b}&run={r}&z=.55&w=450&h=420&halo=1' for b, r in (('slow', .7), ('toss', .8), ('watch', 1.8), ('goose', 1.35))]
subprocess.run(['node', here + '/shot.mjs', *[x for i, q in enumerate(bits) for x in (f'{d}/i{i}.png', q)]], check=True)
spec = '''[{"at":[0.8]},{"seed":5,"round":1,"at":[2,"tell+.4","pull+.5","end+.4","end+1.6"],"pull":"tell+.5"},{"seed":6,"round":2,"at":["end+.4"],"pull":"4.5","gag":"eat"},{"seed":6,"round":2,"at":["end+1.2"],"pull":"4.5","gag":"specs"},
{"seed":8,"round":2,"at":["end+.9"],"pull":"4.5","gag":"geese"},{"seed":4,"round":4,"learned":1,"sauce":5,"at":[3,"tell+.3","end+.5"],"pull":"tell+.4"}]'''
subprocess.run(['node', here + '/duel.mjs', f'{d}/z.png', '3', '0.375', spec], check=True)
row = Image.new('RGB', (W, 420)); [row.paste(Image.open(f'{d}/i{i}.png'), (i * 450, 0)) for i in range(4)]
parts = [Image.open(f'{d}/{k}.png').convert('RGB') for k in 'a'] + [row] + [Image.open(f'{d}/{k}.png').convert('RGB') for k in 'bcdez']
out = Image.new('RGB', (W, sum(p.height for p in parts)), '#2a1430'); y = 0
for p in parts: out.paste(p, (0, y)); y += p.height
out.save(here + '/sheet.jpg', quality=76, optimize=True); print(out.size)
