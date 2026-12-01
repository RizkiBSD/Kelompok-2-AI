# Sifela.id — Remotion Instagram Reels

Video promosi Sifela.id bergaya **animasi edukasi kartun 2D** (referensi: @pahammedis):
karakter mahasiswa konsisten, narasi AI berbahasa Indonesia, 4 scene sinematik dengan
kamera zoom/pan/shake, dan subtitle karaoke per frasa.

## Spesifikasi
- Resolusi: **1080×1920** (9:16, Instagram Reels)
- FPS: **30**
- Durasi: **24,43 detik** (**733 frame**) — mengikuti panjang asli `public/narasi.mp3` (24,312 detik)
- Komposisi default: `SifelaReels`
- Audio: narasi `id-ID-ArdiNeural` (edge-tts, rate `+5%`) + BGM upbeat 110 BPM + SFX pop/whoosh

## Struktur scene
Batas scene dihitung otomatis dari timing frasa narasi (`SCENE_BOUNDS` di `src/theme.js`).

| Scene | Waktu | Isi |
|---|---|---|
| 1. Masalah jadwal | 0–6,3s | Kamar belajar malam, karakter stres memegang kepala, blok KULIAH vs SHIFT KERJA bertabrakan & berkedip, camera shake |
| 2. Masalah biaya & jarak | 6,3–10,3s | Persimpangan saat senja, dompet kosong, tanda tanya melayang, koin samar, rute peta panjang ke kampus |
| 3. Solusi Sifela.id | 10,3–17,1s | Wipe biru cerah, karakter tersenyum membawa smartphone berisi UI Sifela.id (jadwal sinkron, upah transparan, 0,8 km dari kampus) |
| 4. Hasil & CTA | 17,1–24,4s | Kafe modern hangat, karakter barista percaya diri, kartu promosi + tombol pulse “Daftar Gratis Sekarang” + `sifela-id.vercel.app` |

## Karakter
`src/StudentCharacter.jsx` — SVG flat-vector, mahasiswa Indonesia 20 tahun:
rambut hitam pendek rapi, kacamata bulat tipis, kaus biru muda + hoodie biru dongker.
Ekspresi `stress | confused | happy | proud`, pose `head | wallet | phone | hip`,
outfit `hoodie | apron`, plus blink/bob/tilt halus per frame.

## Subtitle karaoke
`src/Subtitles.jsx`:
- satu frasa per waktu, dipetakan dari `src/narration.json` (WordBoundary edge-tts),
- kata muncul dengan animasi `spring`, kata yang belum diucapkan diredupkan,
- kata kunci diberi highlight kuning/biru,
- font tebal rounded **Baloo 2**, kotak latar kontras, posisi bawah-tengah safe-zone IG.

## Musik latar & efek suara
`scripts/generate_audio.py` menyintesis semua audio secara offline (numpy, tanpa sample eksternal):

- `public/bgm.mp3` — instrumental upbeat 110 BPM: marimba/bell pluck hangat dengan progresi
  **C–G–Am–F**, bassline oktaf rendah mengikuti ketukan akor, soft kick di ketukan 1 & 3,
  hi-hat halus di ketukan genap. Durasi mengikuti video (≈24,4 dtk).
- `public/sfx-pop.mp3` — pop gelembung lembut 0,15 dtk (munculnya kartu/tombol CTA).
- `public/sfx-whoosh.mp3` — whoosh angin bandpass 0,3 dtk (pergantian scene).

Mixing di `src/SifelaReels.jsx`:
- BGM volume dinamis lewat `interpolate`: fade-in 0,8 dtk → **0,15** selama narasi →
  **0,25** di bagian CTA → fade-out 1,5 dtk terakhir.
- Whoosh volume **0,25** di transisi Scene 2, 3, dan 4.
- Pop volume **0,3** saat tombol CTA muncul.

```powershell
py scripts/generate_audio.py   # atau: npm run audio
```

## Safe zone IG Reels
Konten utama dijaga di dalam `x 88–992`, `y 180–1640`; subtitle di area bawah-tengah
(`bottom: 296`, di atas caption/tombol Instagram). Layout sudah diverifikasi otomatis
lewat DOM harness pada 13 frame kunci: **0 pelanggaran safe-zone**.

## Regenerasi narasi
Naskah ada di `scripts/generate_voice.py`. Script ini memanggil edge-tts, mengukur durasi
MP3, lalu menulis `src/narration.json` (timing 7 frasa / 55 kata + `durationInFrames`).

```powershell
cd "Rizki-1\sifela\reels"
py scripts/generate_voice.py
```

> Jika naskah diubah, jalankan ulang script ini agar durasi komposisi dan timing subtitle ikut menyesuaikan.

## Jalankan
```powershell
cd "Rizki-1\sifela\reels"
& "C:\Program Files\nodejs\npm.cmd" install
& "C:\Program Files\nodejs\npm.cmd" run studio
```

`SifelaReels` adalah satu-satunya komposisi dan otomatis terbuka sebagai default di Remotion Studio.

## Render MP4
```powershell
cd "Rizki-1\sifela\reels"
& "C:\Program Files\nodejs\npm.cmd" run render
```
Output: `out/sifela-reels.mp4` (H.264, `yuv420p`, BT.709, audio AAC 48 kHz stereo).

## Render cover
```powershell
& "C:\Program Files\nodejs\npm.cmd" run still
```
Output: `out/sifela-cover.png` (frame 690, scene CTA).

## Catatan
- Font Google (`Baloo 2`, `Plus Jakarta Sans`, `Space Grotesk`) di-bundle via `@remotion/google-fonts`.
- Narasi, BGM, dan SFX sudah menyatu di MP4 dengan headroom aman. Menambahkan musik trending dari Instagram bersifat opsional dan sebaiknya volumenya direndahkan agar tidak menutupi narasi.
- Proyek ini terpisah dari app Vite utama Sifela agar tidak memengaruhi deploy Vercel produksi.

## Upload ke Instagram
1. Render `out/sifela-reels.mp4`.
2. Upload sebagai **Reels** (9:16, 1080×1920).
3. Tambahkan musik dari Instagram (opsional, volumenya direndahkan agar narasi tetap jelas).
4. Caption contoh: *Cari kerja sampingan yang nggak bikin kuliah berantakan? Cek lowongan fleksibel di Sifela.id — daftar gratis.*
5. Tambahkan link di bio atau sticker link menuju `https://sifela-id.vercel.app/`.
