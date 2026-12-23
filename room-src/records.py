"""python3 room-src/records.py OUTDIR — the three records on the player, written and synthesised here (no samples, nothing to license).
   Each is a loop that ends where it starts. Needs numpy and ffmpeg."""
import numpy as np, subprocess, sys
SR = 44100; rng = np.random.default_rng(4); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def lp(x, fc, q=2):                                                          # gentle low-pass, done in the frequency domain
    X = np.fft.rfft(x, axis=0); f = np.fft.rfftfreq(len(x), 1 / SR); g = 1 / np.sqrt(1 + (f / fc) ** (2 * q)); return np.fft.irfft(X * (g[:, None] if x.ndim == 2 else g), len(x), axis=0)
def hp(x, fc): return x - lp(x, fc, 1)
def env(n, a, d, s=0., r=.05, hold=0):
    t = np.arange(n) / SR; e = np.minimum(1, t / a) * (s + (1 - s) * np.exp(-np.maximum(0, t - a) / d)); k = int(r * SR); e[-k:] *= np.linspace(1, 0, k); return e
def rhodes(m, n, v=.5):                                                      # tine piano: one sine bending another, bell on the attack
    t = np.arange(n) / SR; f = hz(m); d = 2.4 * (60 / m) ** 1.5; body = np.sin(2 * np.pi * f * t + (1.1 * v + .25) * np.exp(-t / .55) * np.sin(2 * np.pi * f * t)); bell = .13 * v * np.exp(-t / .11) * np.sin(2 * np.pi * f * 7.03 * t); return (body + bell) * env(n, .004, d, r=.09) * v
def pluck(m, n, v=.5):                                                       # nylon string, by layering decaying partials
    t = np.arange(n) / SR; f = hz(m); return sum(np.sin(2 * np.pi * f * k * t * (1 + .00025 * k * k) + k) / k ** 1.55 * np.exp(-t * (1.3 + .75 * k) * (f / 220) ** .4) * abs(np.sin(k * .62)) for k in range(1, 12)) * env(n, .002, 9, r=.05) * v * 1.2
def bass(m, n, v=.6): t = np.arange(n) / SR; f = hz(m); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t) * np.exp(-t / .25)) * env(n, .008, .9, .25, .04) * v
def pad(m, n, v=.1): t = np.arange(n) / SR; f = hz(m); x = sum(np.sin(2 * np.pi * f * (1 + dt) * t * k + rng.uniform(0, 6)) / k ** 1.8 for k in (1, 2, 3) for dt in (-.0022, .0019)); a = int(min(.9, n / SR * .4) * SR); e = np.ones(n); e[:a] = np.sin(np.linspace(0, np.pi / 2, a)); e[-a:] *= np.cos(np.linspace(0, np.pi / 2, a)); return x * e * v
def kick(): n = int(.34 * SR); t = np.arange(n) / SR; return np.sin(2 * np.pi * (46 * t + 3.4 * (1 - np.exp(-t / .034)))) * np.exp(-t / .12) * .95
def snare(brush=False):
    n = int((.3 if brush else .2) * SR); t = np.arange(n) / SR; z = hp(lp(rng.normal(0, 1, n), 5200 if brush else 7000), 900); return z * np.minimum(1, t / (.02 if brush else .001)) * np.exp(-t / (.085 if brush else .055)) * .32 + (0 if brush else np.sin(2 * np.pi * 188 * t) * np.exp(-t / .05) * .3)
def hat(o=False): n = int((.16 if o else .05) * SR); t = np.arange(n) / SR; return hp(rng.normal(0, 1, n), 7000) * np.exp(-t / (.05 if o else .013)) * .13
class Tape:
    def __init__(s, bpm, bars, beats=4): s.b = 60 / bpm; s.n = int(round(bars * beats * s.b * SR)); s.x = np.zeros((s.n, 2)); s.beats = beats; s.wet = np.zeros((s.n, 2))
    def put(s, beat, snd, pan=0., wet=.0, late=0.):
        i = int((beat * s.b + late) * SR) % s.n; k = (np.arange(len(snd)) + i) % s.n; l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4); st = snd[:, None] * [l, r]
        np.add.at(s.x, k, st) if len(snd) > s.n else s.x.__setitem__(k, s.x[k] + st)
        if wet: s.wet[k] += st * wet
    def L(s, beats): return int(beats * s.b * SR)
    def done(s, path, tone=6500, room=1.4, wow=.0011):
        n = int(2.6 * SR); t = np.arange(n) / SR; ir = rng.normal(0, 1, (n, 2)) * np.exp(-t / (room / 3.2))[:, None]; ir = lp(ir, 3400); ir /= np.sqrt((ir ** 2).sum(0)); N = s.n; pad_ = np.zeros((N, 2)); pad_[:n] = ir[:N]
        y = s.x + np.fft.irfft(np.fft.rfft(s.wet, axis=0) * np.fft.rfft(pad_, axis=0), N, axis=0) * .55
        t = np.arange(N) / N; w = t * N + wow * SR * (np.sin(2 * np.pi * t * round(N / SR * .55)) + .35 * np.sin(2 * np.pi * t * round(N / SR * 3.1))); i = np.floor(w).astype(int); fr = (w - i)[:, None]; y = y[i % N] * (1 - fr) + y[(i + 1) % N] * fr          # the platter is never quite steady
        y = lp(y, tone, 1); y = np.tanh(y / np.abs(y).max() * 1.5) * .8
        c = np.zeros((N, 2))                                                 # dust in the groove
        for _ in range(int(N / SR * 5)): q = rng.integers(0, N - 90); c[q:q + 60] += (rng.normal(0, 1, 60) * np.exp(-np.arange(60) / rng.uniform(3, 14)))[:, None] * rng.exponential(.018) * rng.uniform(.3, 1, 2)
        y += lp(c, 7000) + lp(rng.normal(0, 1, (N, 2)), 2600) * .0022 + lp(rng.normal(0, 1, (N, 2)), 60) * .02
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '112k', path], input=(np.clip(y, -1, 1) * 32000).astype('<i2').tobytes(), check=True); print(path, round(N / SR, 1), 's')
out = sys.argv[1]
# 1 — 74 bpm, tine piano over brushed drums
T = Tape(74, 16); ch = [(50, [60, 64, 65, 69]), (43, [59, 62, 65, 69]), (48, [59, 62, 64, 67]), (45, [58, 61, 64, 67]), (50, [60, 65, 69, 72]), (46, [57, 62, 65, 69]), (48, [58, 62, 64, 69]), (41, [57, 60, 64, 67])]
mel = {0: [(1.5, 76, 1), (2.5, 74, .5), (3, 72, 1)], 1: [(1, 71, .5), (1.66, 74, 1.5)], 2: [(.5, 79, 1), (1.66, 76, .5), (2.5, 74, 1.4)], 3: [(1, 73, 1), (2.5, 76, 1)], 4: [(1.5, 77, .5), (2, 76, .5), (2.66, 72, 1.3)], 5: [(.5, 74, 1.5), (3, 69, 1)], 6: [(1.5, 70, .6), (2.66, 74, 1.2)], 7: [(1, 72, 2.4)]}
for bar in range(16):
    r, c = ch[bar % 8]; b0 = bar * 4
    for st, le, v in ((0, 1.6, .3), (1.66, 2.2, .24)): [T.put(b0 + st, rhodes(m, T.L(le + .5), v * rng.uniform(.85, 1.1)), -.25 + .12 * k, .5, k * .009) for k, m in enumerate(c)]
    [T.put(b0 + st, bass(r - 12 + o, T.L(le), .5), 0) for st, le, o in ((0, 1.4, 0), (2.66, 1.1, 7 if bar % 2 else 0))]
    if bar >= 4: [T.put(b0 + st, rhodes(m, T.L(le + .7), .27), .3, .8) for st, m, le in mel[bar % 8]]
    for st in (0, 2.66) if bar % 4 != 3 else (0, 1.66, 2.66): T.put(b0 + st, kick() * .7)
    for st in (1, 3): T.put(b0 + st, snare(True), .1, .3, .012)
    for q in range(4): T.put(b0 + q, hat() * .8, .35); T.put(b0 + q + .66, hat() * rng.uniform(.35, .7), .35, 0, .006)
T.done(out + '/side-1.mp3', 5200)
# 2 — 92 bpm in three, nylon string and strings
T = Tape(92, 32, 3); ch = [[45, 57, 60, 64, 69], [41, 57, 60, 65, 69], [48, 55, 60, 64, 72], [43, 55, 59, 62, 71], [45, 57, 60, 64, 76], [38, 57, 62, 65, 74], [40, 56, 59, 62, 71], [40, 56, 59, 64, 68]]
for bar in range(32):
    c = ch[bar % 8]; b0 = bar * 3; T.put(b0, pluck(c[0], T.L(3.6), .5), -.1, .35)
    for q, k in enumerate([1, 2, 3, 4, 3] if bar % 2 == 0 else [2, 3, 4, 3, 2]): T.put(b0 + .5 + q * .5, pluck(c[k], T.L(2.2), .3 * rng.uniform(.8, 1.1)), .15, .45, rng.uniform(0, .012))
    if bar >= 8: [T.put(b0, pad(m, T.L(3.6), .024), p, .9) for m, p in ((c[1] + 12, -.5), (c[3], .5), (c[0], 0))]
    if 16 <= bar < 30: 
        for st, m, le in [[(0, c[4] + 12, 1.5), (1.5, c[3] + 12, 1.5)], [(0, c[3] + 12, 1), (1, c[4] + 12, 2)]][bar % 2]: T.put(b0 + st, pluck(m, T.L(le + 1), .34), .35, .8)
T.done(out + '/side-2.mp3', 7000, 2.2, .0008)
# 3 — 104 bpm, night-drive synth
T = Tape(104, 24); ch = [(45, [57, 60, 64, 71]), (41, [57, 60, 64, 69]), (48, [55, 60, 64, 67]), (43, [55, 59, 62, 69])]
for bar in range(24):
    r, c = ch[(bar // 2) % 4]; b0 = bar * 4
    for q in range(8): T.put(b0 + q * .5, lp(bass(r - 12 + (12 if q % 4 == 3 else 0), T.L(.48), .5 if q % 2 == 0 else .38), 900), 0)
    if bar % 2 == 0: [T.put(b0, pad(m, T.L(8.4), .05), p, .8) for m, p in zip(c, (-.6, -.2, .2, .6))]
    if bar >= 4: [T.put(b0 + q * .5 + .25 * (q % 2 == 7), rhodes(c[[0, 2, 3, 1, 2, 3, 1, 2][q]] + 12, T.L(.9), .15), .5 * (-1) ** q, .9) for q in range(8)]
    if bar >= 8: [T.put(b0 + st, kick() * .8) for st in (0, 1.75 if bar % 2 else 2, 2.5)]; [T.put(b0 + st, snare(), 0, .5) for st in (1, 3)]; [T.put(b0 + q * .5, hat(q == 7) * (1 if q % 2 else .6), .3) for q in range(8)]
    if bar >= 16: [T.put(b0 + st, pluck(m + 12, T.L(2), .3), -.3, 1.) for st, m in ([(0, 76), (1.5, 74), (2.5, 71)] if bar % 2 == 0 else [(.5, 72), (2, 69)])]
T.done(out + '/side-3.mp3', 8200, 1.8, .0006)
