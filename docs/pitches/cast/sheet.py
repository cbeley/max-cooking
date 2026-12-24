# Joins the pictures into sheet.jpg. python3 docs/pitches/cast/sheet.py [name ...] (needs Pillow; takes the pictures itself)
import subprocess, sys, tempfile, os
from PIL import Image
d = tempfile.mkdtemp(); here = os.path.dirname(os.path.abspath(__file__)); who = sys.argv[1:] or ['rosa', 'max', 'minnie', 'colette']; W = 1800; shots = [('who=' + ','.join([who[0], 'encora'] + who[1:]) + f'&f=neutral&z=.93&w={W // (len(who) + 1)}&h=560&cols={len(who) + 1}&bare=1')]
for w in who: shots += [f'who={w}&f=moods&z=.74&w=450&h=440&cols=4', f'who={w}&f=extras&z=.5&w=300&h=300&cols=6'] + ([f'who={w}&f=neutral,smug,love,smoulder&look=evening&z=.74&w=450&h=440&cols=4'] if w == 'rosa' else [f'who={w}&f=neutral,happy,love,foodgasp&look=blouse&z=.74&w=450&h=440&cols=4'] if w == 'colette' else [])
for i, t in enumerate((.1, .25, .45, 1, 1.8, 3.2) if 'minnie' in who else ()): shots.append(f'who=minnie&from=neutral&f=love&run={t}&z=.5&w=300&h=300&bare=1')
files = [f'{d}/{i}.png' for i in range(len(shots))]; subprocess.run(['node', here + '/shot.mjs', *[x for f, q in zip(files, shots) for x in (f, q)]], check=True, stdout=subprocess.DEVNULL)
P = [Image.open(f).convert('RGB') for f in files]; row = Image.new('RGB', (W, 300)); [row.paste(p, (i * 300, 0)) for i, p in enumerate(P[-6:])]; P = P[:-6] + [row] if 'minnie' in who else P
out = Image.new('RGB', (W, sum(p.height for p in P)), '#2a1430'); y = 0
for p in P: out.paste(p, (0, y)); y += p.height
out.save(os.environ.get('OUT') or here + '/sheet.jpg', quality=78, optimize=True); print(out.size)
