"""Generate musik latar dan efek suara Sifela.id (upbeat explainer, 110 BPM).

Output:
  public/bgm.mp3       — instrumental ceria, progresi C–G–Am–F, durasi mengikuti video
  public/sfx-pop.mp3   — pop gelembung lembut 0,15 detik
  public/sfx-whoosh.mp3— whoosh angin 0,3 detik

Semua disintesis dengan numpy (tanpa sample eksternal), lalu di-encode ke MP3
memakai ffmpeg bawaan Remotion.
"""

import json
import os
import subprocess
import sys
import tempfile
import wave

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC_DIR = os.path.join(ROOT, "public")
SRC_DIR = os.path.join(ROOT, "src")
NARRATION_PATH = os.path.join(SRC_DIR, "narration.json")
BGM_PATH = os.path.join(PUBLIC_DIR, "bgm.mp3")
POP_PATH = os.path.join(PUBLIC_DIR, "sfx-pop.mp3")
WHOOSH_PATH = os.path.join(PUBLIC_DIR, "sfx-whoosh.mp3")

SR = 44100
BPM = 110
BEAT = 60.0 / BPM
BAR = BEAT * 4
FPS = 30

# Progresi akor ceria: C – G – Am – F.
# bass = MIDI nada dasar oktaf rendah, melody = 8 nada seperdelapan per bar.
CHORDS = [
    {"name": "C", "bass": 36, "melody": [72, 76, 79, 84, 79, 76, 74, 72]},
    {"name": "G", "bass": 43, "melody": [71, 74, 79, 83, 79, 74, 76, 74]},
    {"name": "Am", "bass": 45, "melody": [72, 76, 81, 84, 81, 76, 74, 72]},
    {"name": "F", "bass": 41, "melody": [72, 77, 81, 84, 81, 77, 76, 74]},
]

RNG = np.random.default_rng(20261201)


# --------------------------------------------------------------------------- #
# Util
# --------------------------------------------------------------------------- #
def midi_to_freq(note):
    return 440.0 * (2.0 ** ((note - 69) / 12.0))


def find_binary(name):
    candidate = os.path.join(
        ROOT,
        "node_modules",
        "@remotion",
        "compositor-win32-x64-msvc",
        f"{name}.exe",
    )
    if os.path.exists(candidate):
        return candidate
    return name


def audio_duration(path):
    output = subprocess.check_output(
        [
            find_binary("ffprobe"),
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=nw=1:nk=1",
            path,
        ]
    )
    return float(output.decode("utf-8").strip())


def write_wav(path, stereo):
    data = np.clip(stereo, -1.0, 1.0)
    pcm = (data * 32767.0).astype("<i2")
    with wave.open(path, "wb") as handle:
        handle.setnchannels(2)
        handle.setsampwidth(2)
        handle.setframerate(SR)
        handle.writeframes(pcm.tobytes())


def encode_mp3(wav_path, mp3_path, bitrate="192k"):
    subprocess.check_call(
        [
            find_binary("ffmpeg"),
            "-y",
            "-hide_banner",
            "-loglevel",
            "error",
            "-i",
            wav_path,
            "-codec:a",
            "libmp3lame",
            "-b:a",
            bitrate,
            mp3_path,
        ]
    )


def export(name, stereo, mp3_path, bitrate="192k"):
    os.makedirs(PUBLIC_DIR, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        wav_path = os.path.join(tmp, f"{name}.wav")
        write_wav(wav_path, stereo)
        encode_mp3(wav_path, mp3_path, bitrate)
    peak = float(np.max(np.abs(stereo)))
    print(f"{name:<12}: {mp3_path}  ({audio_duration(mp3_path):.3f} detik, peak {peak:.3f})")


def biquad(x, b, a):
    """Filter biquad langsung (a[0] == 1)."""
    y = np.zeros_like(x)
    x1 = x2 = y1 = y2 = 0.0
    for index, sample in enumerate(x):
        out = b[0] * sample + b[1] * x1 + b[2] * x2 - a[1] * y1 - a[2] * y2
        y[index] = out
        x2, x1 = x1, sample
        y2, y1 = y1, out
    return y


def highpass(x, cutoff, q=0.7071):
    w0 = 2.0 * np.pi * cutoff / SR
    cos_w0 = np.cos(w0)
    alpha = np.sin(w0) / (2.0 * q)
    b = [(1.0 + cos_w0) / 2.0, -(1.0 + cos_w0), (1.0 + cos_w0) / 2.0]
    a = [1.0 + alpha, -2.0 * cos_w0, 1.0 - alpha]
    return biquad(x, [v / a[0] for v in b], [1.0, a[1] / a[0], a[2] / a[0]])


def add(buf, start_seconds, mono, pan, gain=1.0):
    """Campur sinyal mono ke buffer stereo dengan panning equal-power."""
    start = int(round(start_seconds * SR))
    if start >= len(buf):
        return
    end = min(start + len(mono), len(buf))
    if end <= start:
        return
    chunk = mono[: end - start] * gain
    angle = pan * np.pi / 2.0
    buf[start:end, 0] += chunk * np.cos(angle)
    buf[start:end, 1] += chunk * np.sin(angle)


# --------------------------------------------------------------------------- #
# Instrumen
# --------------------------------------------------------------------------- #
def marimba_note(freq, duration, amp=1.0):
    """Marimba/bell pluck hangat: partial 1–4 dengan peluruhan lembut."""
    count = max(1, int(duration * SR))
    t = np.arange(count) / SR
    partials = [
        (1.00, 1.00, 0.62),
        (2.00, 0.30, 0.40),
        (3.00, 0.11, 0.28),
        (4.02, 0.06, 0.18),
    ]
    signal = np.zeros(count)
    for ratio, gain, tau in partials:
        signal += gain * np.sin(2.0 * np.pi * freq * ratio * t) * np.exp(-t / tau)
    signal *= 1.0 - np.exp(-t / 0.0035)  # attack halus, tidak "tik"
    fade = min(count, int(0.012 * SR))
    if fade > 1:
        signal[-fade:] *= np.linspace(1.0, 0.0, fade)
    return signal * amp


def bass_note(freq, duration, amp=1.0):
    count = max(1, int(duration * SR))
    t = np.arange(count) / SR
    signal = (
        np.sin(2.0 * np.pi * freq * t)
        + 0.26 * np.sin(2.0 * np.pi * 2.0 * freq * t)
        + 0.07 * np.sin(2.0 * np.pi * 3.0 * freq * t)
    )
    signal *= (1.0 - np.exp(-t / 0.010)) * np.exp(-t / 0.55)
    fade = min(count, int(0.015 * SR))
    if fade > 1:
        signal[-fade:] *= np.linspace(1.0, 0.0, fade)
    return signal * amp


def kick(amp=1.0):
    duration = 0.24
    count = int(duration * SR)
    t = np.arange(count) / SR
    freq = 48.0 + 92.0 * np.exp(-t / 0.034)
    phase = 2.0 * np.pi * np.cumsum(freq) / SR
    body = np.sin(phase) * np.exp(-t / 0.115)
    click = RNG.standard_normal(count) * np.exp(-t / 0.0035) * 0.06
    return np.tanh(1.6 * (body + click)) * amp


def hihat(amp=1.0):
    duration = 0.10
    count = int(duration * SR)
    t = np.arange(count) / SR
    noise = RNG.standard_normal(count)
    bright = highpass(noise, 7200.0, q=0.8)
    bright /= max(1e-6, np.max(np.abs(bright)))
    signal = bright * np.exp(-t / 0.030)
    fade = min(count, int(0.006 * SR))
    if fade > 1:
        signal[-fade:] *= np.linspace(1.0, 0.0, fade)
    return signal * amp


# --------------------------------------------------------------------------- #
# Musik latar
# --------------------------------------------------------------------------- #
def render_bgm(duration):
    total = int(round(duration * SR)) + int(0.5 * SR)
    buffer = np.zeros((total, 2))
    bars = int(np.ceil(duration / BAR)) + 1

    for bar_index in range(bars):
        chord = CHORDS[bar_index % len(CHORDS)]
        bar_start = bar_index * BAR

        # Melodi marimba: 8 nada seperdelapan, aksen di ketukan kuat.
        for step, midi in enumerate(chord["melody"]):
            start = bar_start + step * (BEAT / 2.0)
            if start > duration:
                continue
            accent = 1.0 if step % 2 == 0 else 0.66
            humanize = RNG.uniform(-0.004, 0.004)
            note = marimba_note(
                midi_to_freq(midi),
                BEAT * 0.92,
                amp=0.44 * accent * RNG.uniform(0.94, 1.06),
            )
            add(buffer, start + humanize, note, pan=0.56)

        # Bassline hangat mengikuti ketukan akor.
        root = chord["bass"]
        bass_pattern = [
            (0.0, root, 0.80),
            (1.0, root + 12, 0.42),
            (2.0, root, 0.68),
            (3.0, root + 7, 0.44),
        ]
        for beat_pos, midi, gain in bass_pattern:
            start = bar_start + beat_pos * BEAT
            if start > duration:
                continue
            note = bass_note(midi_to_freq(midi), BEAT * 0.9, amp=gain)
            add(buffer, start, note, pan=0.5)

        # Soft kick di ketukan 1 & 3.
        for beat_pos in (0.0, 2.0):
            start = bar_start + beat_pos * BEAT
            if start > duration:
                continue
            add(buffer, start, kick(0.52), pan=0.5)

        # Hi-hat halus di ketukan genap (2 & 4).
        for beat_pos in (1.0, 3.0):
            start = bar_start + beat_pos * BEAT
            if start > duration:
                continue
            add(buffer, start, hihat(0.16), pan=0.44)

    buffer = buffer[: int(round(duration * SR))]
    # Bus glue lembut + normalisasi peak.
    buffer = np.tanh(buffer * 0.95)
    peak = float(np.max(np.abs(buffer)))
    if peak > 0:
        buffer *= 0.95 / peak
    # Hindari klik di ujung file (fade-out detail ditangani di Remotion).
    edge = min(len(buffer), int(0.02 * SR))
    buffer[-edge:] *= np.linspace(1.0, 0.0, edge)[:, None]
    return buffer


# --------------------------------------------------------------------------- #
# Efek suara
# --------------------------------------------------------------------------- #
def render_pop(duration=0.15):
    count = int(duration * SR)
    t = np.arange(count) / SR
    freq = 250.0 + 880.0 * np.exp(-t / 0.018)
    phase = 2.0 * np.pi * np.cumsum(freq) / SR
    env = (1.0 - np.exp(-t / 0.0015)) * np.exp(-t / 0.034)
    body = np.sin(phase) * env + 0.30 * np.sin(2.0 * phase) * (env ** 1.4)
    click = RNG.standard_normal(count) * np.exp(-t / 0.0012) * 0.12
    signal = body + click
    signal *= np.exp(-t / 0.11)  # pastikan benar-benar senyap di ujung
    peak = float(np.max(np.abs(signal)))
    if peak > 0:
        signal *= 0.88 / peak
    return np.stack([signal, signal], axis=1)


def render_whoosh(duration=0.30):
    count = int(duration * SR)
    t = np.arange(count) / SR
    u = t / max(duration, 1e-9)

    # Noise dasar dengan sedikit gerak agar terasa seperti angin.
    noise = RNG.standard_normal(count)
    # Bandpass time-varying: 400 Hz -> ~2,4 kHz -> 320 Hz.
    centre = 380.0 + 2050.0 * (np.sin(np.pi * u) ** 1.25)
    filtered = np.zeros(count)
    x1 = x2 = y1 = y2 = 0.0
    q = 1.1
    for index in range(count):
        w0 = 2.0 * np.pi * centre[index] / SR
        alpha = np.sin(w0) / (2.0 * q)
        cos_w0 = np.cos(w0)
        a0 = 1.0 + alpha
        b0 = alpha / a0
        b2 = -alpha / a0
        a1 = (-2.0 * cos_w0) / a0
        a2 = (1.0 - alpha) / a0
        sample = noise[index]
        out = b0 * sample + b2 * x2 - a1 * y1 - a2 * y2
        filtered[index] = out
        x2, x1 = x1, sample
        y2, y1 = y1, out

    env = np.sin(np.pi * u) ** 1.6
    signal = filtered * env
    # Sedikit udara tambahan di frekuensi rendah supaya tidak tipis.
    signal += 0.18 * highpass(noise, 180.0, q=0.7) * env * 0.35
    peak = float(np.max(np.abs(signal)))
    if peak > 0:
        signal *= 0.85 / peak

    delay = int(0.004 * SR)
    left = signal
    right = np.concatenate([np.zeros(delay), signal[:-delay]]) * 0.92
    return np.stack([left, right], axis=1)


# --------------------------------------------------------------------------- #
# Main
# --------------------------------------------------------------------------- #
def main():
    os.makedirs(PUBLIC_DIR, exist_ok=True)

    with open(NARRATION_PATH, "r", encoding="utf-8") as handle:
        narration = json.load(handle)
    duration = narration["durationInFrames"] / narration.get("fps", FPS)
    print(f"Durasi video : {duration:.3f} detik ({narration['durationInFrames']} frame)")

    bgm = render_bgm(duration)
    export("bgm", bgm, BGM_PATH, bitrate="192k")

    pop = render_pop()
    export("sfx-pop", pop, POP_PATH, bitrate="160k")

    whoosh = render_whoosh()
    export("sfx-whoosh", whoosh, WHOOSH_PATH, bitrate="160k")

    print("Selesai: bgm + 2 SFX siap dipakai Remotion.")


if __name__ == "__main__":
    try:
        main()
    except Exception as error:  # pragma: no cover
        print(f"Gagal generate audio: {error}", file=sys.stderr)
        raise
