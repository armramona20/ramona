"""Original horror sound bed for the แม่นาค short, synthesized with numpy only.
Mixes the voiceover on top with ducking. Usage: python3 sound.py voice.wav out.wav
"""
import sys, subprocess
import numpy as np

SR = 44100
DUR = 48.8
N = int(SR * DUR)
rng = np.random.default_rng(13)
bed = np.zeros(N)


def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X[(f < lo) | (f > hi)] = 0
    return np.fft.irfft(X, len(x))


def at(t0, sig, gain=1.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if i < N: bed[i:j] += sig[: j - i] * gain


def tt(d): return np.arange(int(SR * d)) / SR


def env(d, a=0.01, r=None):
    t = tt(d); e = np.minimum(1, t / max(a, 1e-4))
    return e * (np.exp(-t / r) if r else np.clip((d - t) / max(d * 0.3, 1e-3), 0, 1))


T = np.arange(N) / SR
# 1) low drone + wind under everything
drone = (np.sin(2 * np.pi * 55 * T) + .7 * np.sin(2 * np.pi * 55.6 * T) + .4 * np.sin(2 * np.pi * 82.6 * T + 1)) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * T))
wind = band(rng.standard_normal(N), 120, 700) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.11 * T + 2))
bed += drone * 0.035 + wind / np.abs(wind).max() * 0.05

# 2) night insects on the exterior shots
for a, b in [(8.9, 13.6), (19.9, 31.1)]:
    t = tt(b - a)
    chirp = np.sin(2 * np.pi * 4700 * t) * (np.sin(2 * np.pi * 32 * t) > 0.2) * ((np.sin(2 * np.pi * 2.3 * t) > 0.1))
    fade = np.minimum(1, np.minimum(t / .4, (b - a - t) / .4))
    at(a, chirp * fade, 0.012)
    at(a, np.sin(2 * np.pi * 5300 * t) * (np.sin(2 * np.pi * 41 * t + 1) > .4) * (np.sin(2 * np.pi * 1.7 * t + 2) > .3) * fade, 0.008)

# 3) whooshes on the blur-whips
for c in [4.45, 8.9, 13.6, 17.3, 19.9, 25.2, 27.7, 31.1, 33.2, 37.9, 42.9]:
    d = 0.45; n = band(rng.standard_normal(int(SR * d)), 300, 3500)
    t = tt(d); e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    at(c - 0.2, n / np.abs(n).max() * e, 0.1)

# 4) lime: rolling rumble, then a knock as it drops
d = 3.2; n = band(rng.standard_normal(int(SR * d)), 60, 400); at(0.2, n / np.abs(n).max() * np.minimum(1, tt(d) / .3) * np.exp(-tt(d) / 3), 0.05)
t = tt(0.6); at(3.85, np.sin(2 * np.pi * (220 - 120 * t) * t) * np.exp(-t / .07), 0.35)
at(4.0, np.sin(2 * np.pi * 150 * t) * np.exp(-t / .05), 0.2)

# 5) arm stretching: creak glide + dissonant string sting
d = 2.2; t = tt(d)
saw = 2 * ((t * (70 + 40 * t)) % 1) - 1
at(6.0, band(saw, 80, 1500) * (0.5 + 0.5 * np.sin(2 * np.pi * 11 * t)) * np.minimum(1, t / .3) * np.clip((d - t) / .4, 0, 1), 0.08)
def sting(d, freqs, a=.05, r=.9):
    t = tt(d); s = sum(np.sin(2 * np.pi * f * t + 0.004 * f * np.sin(2 * np.pi * 5.5 * t)) for f in freqs)
    return s / len(freqs) * np.minimum(1, t / a) * np.exp(-t / r)
at(6.55, sting(2.4, [880, 932, 1244, 1318]), 0.16)
t = tt(0.5); at(7.95, np.sin(2 * np.pi * 70 * t) * np.exp(-t / .12), 0.3)

# 5b) bone cracks as each joint of the arm snaps out (under-house shot, then quieter in the POV shot)
def crack():
    d = 0.12; t = tt(d); n = band(rng.standard_normal(len(t)), 900, 7000) * np.exp(-t / .012)
    return n / np.abs(n).max() * .8 + np.sin(2 * np.pi * 130 * t) * np.exp(-t / .035) * .6
# (snake arm: no bone cracks) slow creak/slither under the POV shot
d = 2.6; t = tt(d); saw = 2 * ((t * (60 + 30 * t)) % 1) - 1
at(33.3, band(saw, 70, 1300) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t)) * np.minimum(1, t / .4) * np.clip((d - t) / .4, 0, 1), 0.07)

# 6) heartbeat building through "he didn't believe it... until that night"
beats = []; tb = 31.2; per = 0.85
while tb < 35.8:
    beats.append(tb); tb += per; per = max(0.42, per * 0.9)
for b in beats:
    for k, g in [(0, 0.45), (0.16, 0.3)]:
        t = tt(0.3); at(b + k, np.sin(2 * np.pi * 52 * t) * np.exp(-t / .07), g)

# 7) shock hit
t = tt(1.6); boom = np.sin(2 * np.pi * (60 - 20 * t) * t) * np.exp(-t / .5)
nz = band(rng.standard_normal(len(t)), 200, 6000) * np.exp(-t / .12)
at(35.9, boom * .5 + nz / np.abs(nz).max() * .25, 1.0)
at(35.9, sting(2.0, [740, 784, 1046, 1108], a=.01, r=.7), 0.18)

# 8) flashback: soft airy pad, candle blown out
t = tt(5.0); pad = sum(np.sin(2 * np.pi * f * t) for f in [220, 261.6, 329.6]) / 3 * np.minimum(1, t / 1.0) * np.clip((5 - t) / 1.0, 0, 1)
at(37.9, pad, 0.035)
d = 0.5; n = band(rng.standard_normal(int(SR * d)), 400, 2500); at(42.1, n / np.abs(n).max() * np.exp(-tt(d) / .15), 0.12)

# 9) rising tension under the back shot, cut dead before the scare
d = 3.05; t = tt(d)
riser = band(rng.standard_normal(len(t)), 500, 7000) * (t / d) ** 2
tone = np.sin(2 * np.pi * (180 * t + 300 * t ** 2 / d)) * (t / d) ** 1.5
at(42.9, riser / np.abs(riser).max() * .12 + tone * .07, 1.0)

# 10) the scare: boom + shriek cluster, then silence on black
d = 1.6; t = tt(d)
shriek = sum(2 * ((t * f * (1 + .25 * t)) % 1) - 1 for f in [610, 655, 930, 1390]) / 4
shriek = band(shriek, 300, 6000) * np.minimum(1, t / .015) * np.exp(-t / .55)
boom = np.sin(2 * np.pi * (55 - 25 * t) * t) * np.exp(-t / .6)
nz = band(rng.standard_normal(len(t)), 150, 8000) * np.exp(-t / .2)
at(45.95, shriek * .22 + boom * .55 + nz / np.abs(nz).max() * .3, 1.0)
i = int(47.4 * SR); bed[i:] *= np.exp(-np.arange(N - i) / SR / .25)

# voice + ducking
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout
voice = np.frombuffer(raw, np.float32).astype(float)
v = np.zeros(N); v[: min(N, len(voice))] = voice[:N]
k = int(SR * 0.08); envv = np.convolve(np.abs(v), np.ones(k) / k, mode='same'); envv = np.clip(envv / (envv.max() * 0.35), 0, 1)
mix = v * 1.0 + bed * (1 - 0.45 * envv)
mix = mix / np.abs(mix).max() * 0.9
st = np.stack([mix, mix], 1)
import wave
with wave.open(sys.argv[2], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
print('wrote', sys.argv[2])
