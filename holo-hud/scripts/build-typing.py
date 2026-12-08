# Builds sounds/typing.wav: two seconds of soft digital key ticks that loop.
import math, random, struct, wave
random.seed(3)
RATE, SECONDS = 22050, 2.0
n = int(RATE * SECONDS)
buf = [0.0] * n
t = 0.02
while t < SECONDS - 0.05:
    start = int(t * RATE)
    pitch = random.choice([1800, 2200, 2600, 3100])
    amp = random.uniform(0.18, 0.32)
    length = int(0.018 * RATE)
    prev = 0.0
    for i in range(length):
        env = math.exp(-i / (0.003 * RATE))
        noise = random.uniform(-1, 1)
        prev = prev * 0.6 + noise * 0.4  # soften the click
        tone = math.sin(2 * math.pi * pitch * i / RATE)
        buf[start + i] += amp * env * (0.6 * prev + 0.4 * tone)
    t += random.uniform(0.055, 0.14)
with wave.open('sounds/typing.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
    w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, s)) * 32767)) for s in buf))
