"""Original sound bed synthesized with numpy only, mixed under the voiceover with ducking.
Usage: python3 sound.py voice.wav sfx.json out.wav
sfx.json = { "duration": 48.8,
  "beds":  [{"type": "drone"}, {"type": "insects", "from": 8.9, "to": 13.6}],
  "cues":  [{"type": "whoosh", "t": 4.45}, {"type": "sting", "t": 6.55, "gain": 0.16}, ...],
  "silence_from": 47.4 }                       # optional: everything fades out fast from here (cut to black)
cue types: whoosh (blur-whip cuts), knock, creak (dur), sting (dissonant strings), hit (low thump), heartbeat (dur: speeds up),
           boom (shock hit), shriek (jump scare), pad (dur: soft flashback chord), puff (candle out), riser (dur: tension, cut dead after),
           crack (bone/branch snap), rumble (dur: rolling object)
Place one cue per on-screen event, peaking on the impact frame; about 8 per 10 seconds, always under the voice.
"""
import sys, json, subprocess, wave
import numpy as np

SR = 44100
cfg = json.load(open(sys.argv[2]))
DUR = cfg['duration']; N = int(SR * DUR)
rng = np.random.default_rng(13)
bed = np.zeros(N)

def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))
def tt(d): return np.arange(int(SR * d)) / SR
def at(t0, sig, gain=1.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if 0 <= i < N: bed[i:j] += sig[: j - i] * gain
def norm(x): return x / (np.abs(x).max() or 1)
def sting_sig(d, freqs, a=.05, r=.9):
    t = tt(d); s = sum(np.sin(2 * np.pi * f * t + 0.004 * f * np.sin(2 * np.pi * 5.5 * t)) for f in freqs)
    return s / len(freqs) * np.minimum(1, t / a) * np.exp(-t / r)

def cue(c):
    k, t0, g = c['type'], c['t'], c.get('gain'); d = c.get('dur')
    if k == 'whoosh':
        d = .45; t = tt(d); at(t0 - .2, norm(band(rng.standard_normal(len(t)), 300, 3500)) * np.sin(np.pi * t / d) ** 2, g or .1)
    elif k == 'knock':
        t = tt(.6); at(t0, np.sin(2 * np.pi * (220 - 120 * t) * t) * np.exp(-t / .07), g or .35)
    elif k == 'creak':
        d = d or 2.2; t = tt(d); saw = 2 * ((t * (70 + 40 * t)) % 1) - 1
        at(t0, band(saw, 80, 1500) * (.5 + .5 * np.sin(2 * np.pi * 11 * t)) * np.minimum(1, t / .3) * np.clip((d - t) / .4, 0, 1), g or .08)
    elif k == 'sting':
        at(t0, sting_sig(2.4, c.get('freqs', [880, 932, 1244, 1318])), g or .16)
    elif k == 'hit':
        t = tt(.5); at(t0, np.sin(2 * np.pi * 70 * t) * np.exp(-t / .12), g or .3)
    elif k == 'heartbeat':
        d = d or 4.5; b = t0; per = .85
        while b < t0 + d:
            for off, gg in [(0, .45), (.16, .3)]: t = tt(.3); at(b + off, np.sin(2 * np.pi * 52 * t) * np.exp(-t / .07), (g or 1) * gg)
            b += per; per = max(.42, per * .9)
    elif k == 'boom':
        t = tt(1.6); at(t0, np.sin(2 * np.pi * (60 - 20 * t) * t) * np.exp(-t / .5) * .5 + norm(band(rng.standard_normal(len(t)), 200, 6000)) * np.exp(-t / .12) * .25, g or 1)
        at(t0, sting_sig(2.0, [740, 784, 1046, 1108], a=.01, r=.7), .18)
    elif k == 'shriek':
        t = tt(1.6); sh = sum(2 * ((t * f * (1 + .25 * t)) % 1) - 1 for f in [610, 655, 930, 1390]) / 4
        sh = band(sh, 300, 6000) * np.minimum(1, t / .015) * np.exp(-t / .55)
        at(t0, sh * .22 + np.sin(2 * np.pi * (55 - 25 * t) * t) * np.exp(-t / .6) * .55 + norm(band(rng.standard_normal(len(t)), 150, 8000)) * np.exp(-t / .2) * .3, g or 1)
    elif k == 'pad':
        d = d or 5; t = tt(d); at(t0, sum(np.sin(2 * np.pi * f * t) for f in [220, 261.6, 329.6]) / 3 * np.minimum(1, t) * np.clip(d - t, 0, 1), g or .035)
    elif k == 'puff':
        t = tt(.5); at(t0, norm(band(rng.standard_normal(len(t)), 400, 2500)) * np.exp(-t / .15), g or .12)
    elif k == 'riser':
        d = d or 3; t = tt(d); at(t0, norm(band(rng.standard_normal(len(t)), 500, 7000)) * (t / d) ** 2 * .12 + np.sin(2 * np.pi * (180 * t + 300 * t ** 2 / d)) * (t / d) ** 1.5 * .07, g or 1)
    elif k == 'crack':
        t = tt(.12); at(t0, norm(band(rng.standard_normal(len(t)), 900, 7000)) * np.exp(-t / .012) * .8 + np.sin(2 * np.pi * 130 * t) * np.exp(-t / .035) * .6, g or .25)
    elif k == 'rumble':
        d = d or 3; t = tt(d); at(t0, norm(band(rng.standard_normal(len(t)), 60, 400)) * np.minimum(1, t / .3) * np.exp(-t / 3), g or .05)
    else:
        sys.exit(f'unknown cue type {k}')

T = np.arange(N) / SR
for b in cfg.get('beds', []):
    if b['type'] == 'drone':
        bed += (np.sin(2 * np.pi * 55 * T) + .7 * np.sin(2 * np.pi * 55.6 * T) + .4 * np.sin(2 * np.pi * 82.6 * T + 1)) * (.6 + .4 * np.sin(2 * np.pi * .07 * T)) * b.get('gain', .035)
        bed += norm(band(rng.standard_normal(N), 120, 700)) * (.5 + .5 * np.sin(2 * np.pi * .11 * T + 2)) * b.get('wind', .05)
    elif b['type'] == 'insects':
        a, z = b['from'], b['to']; t = tt(z - a); fade = np.minimum(1, np.minimum(t / .4, (z - a - t) / .4))
        at(a, np.sin(2 * np.pi * 4700 * t) * (np.sin(2 * np.pi * 32 * t) > .2) * (np.sin(2 * np.pi * 2.3 * t) > .1) * fade, b.get('gain', .012))
        at(a, np.sin(2 * np.pi * 5300 * t) * (np.sin(2 * np.pi * 41 * t + 1) > .4) * (np.sin(2 * np.pi * 1.7 * t + 2) > .3) * fade, b.get('gain', .012) * .7)
for c in cfg.get('cues', []): cue(c)
if 'silence_from' in cfg:
    i = int(cfg['silence_from'] * SR); bed[i:] *= np.exp(-np.arange(N - i) / SR / .25)

raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
v = np.zeros(N); vo = np.frombuffer(raw, np.float32).astype(float); v[: min(N, len(vo))] = vo[:N]
k = int(SR * .08); env = np.convolve(np.abs(v), np.ones(k) / k, mode='same'); env = np.clip(env / ((env.max() or 1) * .35), 0, 1)
mix = v + bed * (1 - .45 * env); mix = mix / (np.abs(mix).max() or 1) * .9
with wave.open(sys.argv[3], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.stack([mix, mix], 1) * 32767).astype('<i2').tobytes())
print('wrote', sys.argv[3])
