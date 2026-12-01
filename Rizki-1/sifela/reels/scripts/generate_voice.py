"""Generate narasi Sifela.id dengan edge-tts + data timing kata untuk subtitle karaoke."""

import asyncio
import json
import os
import re
import subprocess
import sys

import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC_DIR = os.path.join(ROOT, "public")
SRC_DIR = os.path.join(ROOT, "src")
MP3_PATH = os.path.join(PUBLIC_DIR, "narasi.mp3")
JSON_PATH = os.path.join(SRC_DIR, "narration.json")

VOICE = "id-ID-ArdiNeural"
RATE = "+5%"
FPS = 30

TEXT = (
    "Kuliah makin padat, kebutuhan makin banyak... tapi tiap mau daftar part-time, "
    "jadwalnya selalu bentrok! Belum lagi gaji yang nggak jelas, dan jaraknya jauh "
    "dari kampus. Tenang! Sekarang ada Sifela dot id. Sistemnya otomatis menyaring "
    "shift yang cocok sama jadwal kuliahmu. Upah transparan, dekat kampus, dan "
    "tinggal lamar. Cek sekarang di sifela-id dot vercel dot app!"
)

# Frasa subtitle. Urutannya mengikuti narasi.
PHRASES = [
    "Kuliah makin padat, kebutuhan makin banyak...",
    "Tapi tiap mau daftar part-time, jadwalnya selalu bentrok!",
    "Belum lagi gaji yang nggak jelas, dan jaraknya jauh dari kampus.",
    "Tenang! Sekarang ada Sifela dot id.",
    "Sistemnya otomatis menyaring shift yang cocok sama jadwal kuliahmu.",
    "Upah transparan, dekat kampus, dan tinggal lamar.",
    "Cek sekarang di sifela-id dot vercel dot app!",
]

# Kata kunci yang selalu diberi aksen biru/kuning di subtitle.
KEYWORDS = {
    "padat",
    "banyak",
    "bentrok",
    "gaji",
    "nggak",
    "jelas",
    "jaraknya",
    "jauh",
    "kampus",
    "tenang",
    "sifela",
    "otomatis",
    "menyaring",
    "shift",
    "cocok",
    "jadwal",
    "kuliahmu",
    "upah",
    "transparan",
    "dekat",
    "lamar",
    "cek",
    "sekarang",
    "gratis",
}


def normalize(text):
    return re.sub(r"[^a-z0-9]+", "", text.lower())


def tokenize(text):
    return [normalize(word) for word in text.split() if normalize(word)]


def find_ffprobe():
    candidate = os.path.join(
        ROOT,
        "node_modules",
        "@remotion",
        "compositor-win32-x64-msvc",
        "ffprobe.exe",
    )
    if os.path.exists(candidate):
        return candidate
    return "ffprobe"


def get_audio_duration(path):
    output = subprocess.check_output(
        [
            find_ffprobe(),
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


async def generate():
    os.makedirs(PUBLIC_DIR, exist_ok=True)
    os.makedirs(SRC_DIR, exist_ok=True)

    communicate = edge_tts.Communicate(
        TEXT, VOICE, rate=RATE, boundary="WordBoundary"
    )
    audio = bytearray()
    words = []

    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            audio.extend(chunk["data"])
        elif chunk["type"] == "WordBoundary":
            start = chunk["offset"] / 10_000_000
            duration = chunk["duration"] / 10_000_000
            words.append(
                {
                    "text": chunk["text"],
                    "start": round(start, 4),
                    "end": round(start + duration, 4),
                    "duration": round(duration, 4),
                }
            )

    with open(MP3_PATH, "wb") as handle:
        handle.write(audio)

    audio_duration = get_audio_duration(MP3_PATH)

    # Bagi word-boundary ke frasa berdasarkan jumlah kata pada tiap frasa.
    # Bila jumlahnya berbeda (mis. "part-time" dipecah), pakai rasio posisi kata.
    phrase_tokens = [tokenize(phrase) for phrase in PHRASES]
    total_tokens = sum(len(tokens) for tokens in phrase_tokens)
    phrases = []

    if len(words) == total_tokens:
        cursor = 0
        for phrase, tokens in zip(PHRASES, phrase_tokens):
            chunk_words = words[cursor : cursor + len(tokens)]
            cursor += len(tokens)
            phrases.append(
                {
                    "text": phrase,
                    "start": chunk_words[0]["start"],
                    "end": chunk_words[-1]["end"],
                    "words": chunk_words,
                }
            )
    else:
        # Fallback: petakan frasa secara proporsional terhadap jumlah kata.
        cursor = 0
        for phrase, tokens in zip(PHRASES, phrase_tokens):
            count = max(1, round(len(words) * len(tokens) / total_tokens))
            chunk_words = words[cursor : cursor + count]
            if not chunk_words:
                chunk_words = [words[-1]]
            cursor += count
            phrases.append(
                {
                    "text": phrase,
                    "start": chunk_words[0]["start"],
                    "end": chunk_words[-1]["end"],
                    "words": chunk_words,
                }
            )

    # Pastikan akhir frasa menyambung ke awal frasa berikutnya agar tidak ada jeda subtitle.
    for index, phrase in enumerate(phrases):
        if index + 1 < len(phrases):
            phrase["end"] = max(phrase["end"], phrases[index + 1]["start"])

    duration_in_frames = int(audio_duration * FPS) + 4  # 4 frame ekor agar audio selesai penuh

    data = {
        "text": TEXT,
        "voice": VOICE,
        "rate": RATE,
        "fps": FPS,
        "audioDuration": round(audio_duration, 4),
        "durationInFrames": duration_in_frames,
        "phrases": phrases,
        "words": words,
        "keywords": sorted(KEYWORDS),
    }

    with open(JSON_PATH, "w", encoding="utf-8") as handle:
        json.dump(data, handle, ensure_ascii=False, indent=2)

    print(f"Audio      : {MP3_PATH}")
    print(f"Durasi     : {audio_duration:.3f} detik")
    print(f"Frame      : {duration_in_frames}")
    print(f"Kata       : {len(words)} (frasa token: {total_tokens})")
    print(f"Frasa      : {len(phrases)}")
    print(f"JSON       : {JSON_PATH}")


if __name__ == "__main__":
    try:
        asyncio.run(generate())
    except Exception as error:
        print(f"Gagal generate narasi: {error}", file=sys.stderr)
        raise
