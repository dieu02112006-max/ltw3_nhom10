"""Generate small, original looping music beds for the built-in Media library."""

import math
import random
import struct
import wave
from pathlib import Path


RATE = 22050
DURATION = 24
CHORDS = [
    [261.63, 329.63, 392.00, 493.88],  # Cmaj7
    [220.00, 261.63, 329.63, 392.00],  # Am7
    [174.61, 220.00, 261.63, 329.63],  # Fmaj7
    [196.00, 246.94, 293.66, 392.00],  # G6
]
MELODY = [523.25, 587.33, 659.25, 587.33, 493.88, 392.00, 440.00, 523.25]


def envelope(seconds, duration, attack=0.04, release=0.18):
    if seconds < 0 or seconds >= duration:
        return 0.0
    return min(1.0, seconds / attack, (duration - seconds) / release)


def sample_quiet_study(time):
    bar_time = time % 4.0
    chord = CHORDS[int(time // 4) % len(CHORDS)]
    value = 0.0
    for index, frequency in enumerate(chord):
        phase = 2 * math.pi * frequency * time
        value += 0.016 * math.sin(phase) + 0.004 * math.sin(2 * phase)
        if index == 0:
            value += 0.012 * math.sin(2 * math.pi * frequency / 2 * time)

    beat_position = time % 0.75
    note_index = int(time / 0.75) % len(MELODY)
    note_env = envelope(beat_position, 0.38, 0.015, 0.25)
    note_phase = 2 * math.pi * MELODY[note_index] * beat_position
    value += note_env * (0.045 * math.sin(note_phase) + 0.009 * math.sin(2 * note_phase))

    kick_position = time % 1.5
    kick_env = math.exp(-kick_position * 8) if kick_position < 0.45 else 0.0
    value += 0.025 * kick_env * math.sin(2 * math.pi * (58 - 22 * kick_position) * kick_position)
    return value


def sample_soft_piano(time):
    chord = CHORDS[int(time // 4) % len(CHORDS)]
    beat_position = time % 1.0
    note_index = int(time / 1.0) % len(MELODY)
    note_env = envelope(beat_position, 0.72, 0.008, 0.62)
    note_phase = 2 * math.pi * MELODY[note_index] * beat_position
    value = note_env * (0.12 * math.sin(note_phase) + 0.035 * math.sin(2 * note_phase) + 0.008 * math.sin(3 * note_phase))

    chord_position = time % 4.0
    chord_env = envelope(chord_position, 3.8, 0.25, 1.2)
    for frequency in chord[:3]:
        value += chord_env * 0.012 * math.sin(2 * math.pi * frequency * chord_position)
    return value


def sample_lofi_evening(time):
    chord = CHORDS[(int(time // 3) + 1) % len(CHORDS)]
    beat = time % 0.8
    note = MELODY[(int(time / 0.8) + 3) % len(MELODY)] / 2
    pulse = envelope(beat, 0.54, 0.018, 0.42)
    value = pulse * (0.095 * math.sin(2 * math.pi * note * beat) + 0.024 * math.sin(4 * math.pi * note * beat))
    chord_time = time % 3
    chord_env = envelope(chord_time, 2.85, 0.3, 1.1)
    for frequency in chord:
        value += chord_env * 0.009 * math.sin(2 * math.pi * frequency / 2 * chord_time)
    value += 0.012 * math.sin(2 * math.pi * 62 * time) * (0.5 + 0.5 * math.sin(2 * math.pi * time / 3))
    return value


def sample_lofi_cafe(time):
    chord = CHORDS[int(time // 4) % len(CHORDS)]
    beat = time % 0.6
    note = MELODY[(int(time / 0.6) + 5) % len(MELODY)] / 2
    pulse = envelope(beat, 0.33, 0.012, 0.27)
    value = pulse * (0.075 * math.sin(2 * math.pi * note * beat) + 0.017 * math.sin(4 * math.pi * note * beat))
    chord_time = time % 4
    chord_env = envelope(chord_time, 3.8, 0.18, 1.25)
    for frequency in chord[:3]:
        value += chord_env * 0.011 * math.sin(2 * math.pi * frequency * chord_time)
    return value


def make_noise(seed, lowpass=0.0):
    rng = random.Random(seed)
    previous = 0.0
    alpha = max(0.002, min(1.0, lowpass))

    def next_sample(_time):
        nonlocal previous
        raw = rng.uniform(-1.0, 1.0)
        previous += alpha * (raw - previous)
        return previous

    return next_sample


def sample_rain(time):
    noise = sample_rain.noise(time)
    drop_phase = time % 1.7
    drop = 0.0
    if drop_phase < 0.045:
        drop = 0.32 * math.sin(2 * math.pi * 760 * drop_phase) * math.exp(-drop_phase * 75)
    return noise * 0.14 + drop


sample_rain.noise = make_noise(21, 0.18)


def sample_wind(time):
    noise = sample_wind.noise(time)
    swell = 0.45 + 0.55 * (0.5 + 0.5 * math.sin(2 * math.pi * time / 8))
    return noise * 0.24 * swell


sample_wind.noise = make_noise(22, 0.035)


def sample_keyboard(time):
    noise = sample_keyboard.noise(time)
    phase = time % 0.23
    tap = 0.0
    if phase < 0.018:
        tap = 0.22 * math.sin(2 * math.pi * 1450 * phase) * math.exp(-phase * 180)
    return noise * 0.025 + tap


sample_keyboard.noise = make_noise(23, 0.72)


def sample_birds(time):
    noise = sample_birds.noise(time) * 0.035
    phrase = time % 3.2
    chirp = 0.0
    for start, length, base in [(0.22, 0.20, 1900), (0.58, 0.16, 2250), (1.15, 0.24, 1750), (2.15, 0.19, 2100)]:
        local = phrase - start
        if 0 <= local < length:
            fade = math.sin(math.pi * local / length) ** 1.5
            frequency = base + 600 * local / length
            chirp += 0.14 * fade * math.sin(2 * math.pi * frequency * local)
    return noise + chirp


sample_birds.noise = make_noise(24, 0.12)


def write_track(path, generator):
    frames = int(RATE * DURATION)
    samples = []
    peak = 0.0
    for index in range(frames):
        time = index / RATE
        seam = min(1.0, time / 0.15, (DURATION - time) / 0.15)
        value = generator(time) * seam
        samples.append(value)
        peak = max(peak, abs(value))

    gain = min(1.0, 0.72 / max(peak, 0.001))
    pcm = b''.join(struct.pack('<h', int(max(-1.0, min(1.0, value * gain)) * 32767)) for value in samples)
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), 'wb') as output:
        output.setnchannels(1)
        output.setsampwidth(2)
        output.setframerate(RATE)
        output.writeframes(pcm)
    print(f'{path.name}: {len(pcm)} bytes')


def main():
    output = Path(__file__).resolve().parents[1] / 'public' / 'audio'
    write_track(output / 'quiet-study.wav', sample_quiet_study)
    write_track(output / 'soft-piano.wav', sample_soft_piano)
    write_track(output / 'lofi-evening.wav', sample_lofi_evening)
    write_track(output / 'lofi-cafe.wav', sample_lofi_cafe)
    write_track(output / 'rain-window.wav', sample_rain)
    write_track(output / 'keyboard-typing.wav', sample_keyboard)
    write_track(output / 'gentle-wind.wav', sample_wind)
    write_track(output / 'morning-birds.wav', sample_birds)


if __name__ == '__main__':
    main()
