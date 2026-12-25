#!/usr/bin/env python3
"""Fuel gauge: estimates how much of the 5-hour usage window the studio has burned, from Claude Code's own logs.

usage: python3 tools/fuel.py [--json] [--real N] [--reset] [--watch]      exit code: 0 GREEN, 1 AMBER (start nothing new), 2 RED (everyone saves and stops)

It learns the tank size from the times we really hit the limit, so it is an ESTIMATE, not an official number.
It sees only this project on this machine: usage from other sessions on the same account is invisible to it.
"""
import datetime as dt, glob, json, os, re, sys

ROOT = os.path.expanduser('~/.claude/projects/-Users-cbeley-projects-max-cooking')
WINDOW = dt.timedelta(hours=5)
WEIGHT = {'in': 1, 'write': 2, 'read': 0.1, 'out': 5}          # relative cost of each kind of token
MODEL = (('haiku', 0.2), ('sonnet', 0.6), ('', 1.0))           # relative cost of each model
AMBER, RED = 0.70, 0.88                                         # raised 18 Dec: the client's real meter read 50% when this gauge read 62%
CAL = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fuel-tank.json')   # client readings: python3 tools/fuel.py --real 50

def when(s): return dt.datetime.fromisoformat(s.replace('Z', '+00:00'))
calls, hits = {}, []
for f in glob.glob(ROOT + '/**/*.jsonl', recursive=True):
    for line in open(f, errors='ignore'):
        if '"usage"' not in line and 'hit your 5-hour limit' not in line: continue
        try: o = json.loads(line)
        except ValueError: continue
        t, m = o.get('timestamp'), o.get('message')
        if not t or not isinstance(m, dict): continue
        if o.get('isApiErrorMessage'):
            if 'hit your 5-hour limit' in json.dumps(m): hits.append(when(t))
            continue
        u = m.get('usage')
        if not isinstance(u, dict): continue
        k = next(w for n, w in MODEL if n in (m.get('model') or ''))
        cost = k * (WEIGHT['in'] * u.get('input_tokens', 0) + WEIGHT['write'] * u.get('cache_creation_input_tokens', 0) + WEIGHT['read'] * u.get('cache_read_input_tokens', 0) + WEIGHT['out'] * u.get('output_tokens', 0))
        calls[m.get('id') or t] = (when(t), cost)                # streamed messages repeat: the last record wins
calls = sorted(calls.values())
RESETS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fuel-resets.json')   # early resets the client triggered: python3 tools/fuel.py --reset
if '--reset' in sys.argv:
    old = json.load(open(RESETS)) if os.path.exists(RESETS) else []
    old.append(dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds'))
    json.dump(old, open(RESETS, 'w'), indent=1)
resets = sorted(when(r) for r in json.load(open(RESETS))) if os.path.exists(RESETS) else []
windows = []                                                    # a window opens with the first call after the previous one ended, or after an early reset
for t, c in calls:
    early = windows and any(windows[-1]['start'] < r <= t for r in resets)
    if not windows or early or t >= windows[-1]['start'] + WINDOW: windows.append({'start': t, 'cost': 0, 'hit': False})
    windows[-1]['cost'] += c
for h in hits:
    for w in windows:
        if w['start'] <= h < w['start'] + WINDOW: w['hit'] = True
full = sorted(w['cost'] for w in windows if w['hit'])
now = dt.datetime.now(dt.timezone.utc)
cur = windows[-1] if windows and now < windows[-1]['start'] + WINDOW else {'start': now, 'cost': 0, 'hit': False}
tank = full[len(full) // 2] if full else 12e6                  # the median tank we emptied; the margins below 100% cover the spread
if '--real' in sys.argv:                                        # the client read their real usage meter: learn the tank from it
    pct = float(sys.argv[sys.argv.index('--real') + 1]) / 100
    old = json.load(open(CAL)) if os.path.exists(CAL) else []
    old.append({'at': now.isoformat(timespec='minutes'), 'real': pct, 'cost': round(cur['cost'])})
    json.dump(old, open(CAL, 'w'), indent=1)
if os.path.exists(CAL):
    seen = [r['cost'] / r['real'] for r in json.load(open(CAL)) if r['real'] >= 0.2]
    if seen: tank = sorted(seen)[len(seen) // 2]                # the client's own meter beats our guess
used = cur['cost'] / tank
rate = sum(c for t, c in calls if now - t < dt.timedelta(minutes=10)) / 10
left = max(0, RED * tank - cur['cost']) / rate if rate else None
state = 'RED' if used >= RED or cur['hit'] else 'AMBER' if used >= AMBER else 'GREEN'
reset = (cur['start'] + WINDOW).astimezone()
if '--watch' in sys.argv:                                       # sleep until the colour gets worse, then exit (run it in the background: its end wakes the manager)
    import subprocess, time
    start = {'GREEN': 0, 'AMBER': 1, 'RED': 2}[state]
    while True:
        time.sleep(60); r = subprocess.run([sys.executable, __file__], capture_output=True, text=True)
        if r.returncode > start or start == 2: print(r.stdout); sys.exit(0)
if '--json' in sys.argv: print(json.dumps({'state': state, 'used': round(used, 3), 'minutes_to_red': left and round(left), 'resets': reset.isoformat()}))
else:
    print(f"{state}  {'█' * min(20, round(used * 20)):░<20} {used:.0%} of the tank (estimate)  resets about {reset:%H:%M}" + (f"  at this pace RED in {left:.0f} min" if left is not None else ''))
    if '-v' in sys.argv:
        for w in windows: print(f"  window {w['start'].astimezone():%a %H:%M}  cost {w['cost'] / 1e6:5.1f}M  {'HIT THE LIMIT' if w['hit'] else ''}")
sys.exit({'GREEN': 0, 'AMBER': 1, 'RED': 2}[state])
