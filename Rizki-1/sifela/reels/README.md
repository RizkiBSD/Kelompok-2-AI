# Sifela.id — Remotion Instagram Reels

Video promosi Sifela.id dengan storytelling **Problem → Agitation → Solution**.

## Spesifikasi
- Resolusi: **1080×1920** (9:16, Instagram Reels)
- FPS: **30**
- Durasi: **18 detik** (**540 frame**)
- Komposisi: `SifelaReels`

## Struktur scene
| Scene | Waktu | Frame | Isi |
|---|---:|---:|---|
| 1. Hook Masalah | 0–4s | 0–120 | "Mau kerja part-time pas kuliah, tapi..." + 3 bubble penolakan |
| 2. Agitasi | 4–7s | 120–210 | Transisi wipe cerah + pesan titik balik |
| 3. Solusi/Brand | 7–11s | 210–330 | Logo Sifela.id spring + subjudul |
| 4. Bukti/Fitur | 11–15s | 330–450 | 3 kartu fitur menjawab masalah awal |
| 5. CTA | 15–18s | 450–540 | Tombol pulse + `sifela-id.vercel.app • Daftar Gratis` |

## Safe zone IG Reels
Semua konten utama dibungkus `SafeScene` dengan padding:
- atas: `180px`
- bawah: `280px`
- kiri/kanan: `88px`

## Jalankan
```powershell
cd "Rizki-1\sifela\reels"
& "C:\Program Files\nodejs\npm.cmd" install
& "C:\Program Files\nodejs\npm.cmd" run studio
```

## Render MP4
```powershell
cd "Rizki-1\sifela\reels"
& "C:\Program Files\nodejs\npm.cmd" run render
```
Output: `out/sifela-reels.mp4`

## Catatan
- Font Google (`Plus Jakarta Sans`, `Space Grotesk`) di-bundle via `@remotion/google-fonts`.
- Video ini **tanpa audio**. Tambahkan musik trending langsung dari aplikasi Instagram saat upload Reels.
- Proyek ini terpisah dari app Vite utama Sifela agar tidak memengaruhi deploy Vercel produksi.
- Layout sudah diverifikasi otomatis: semua teks berada di dalam safe-zone `x 88–992`, `y 180–1640` pada frame kunci 105, 195, 315, 435, dan 525.

## Upload ke Instagram
1. Render `out/sifela-reels.mp4`.
2. Upload sebagai **Reels** (9:16, 1080×1920).
3. Tambahkan musik dari Instagram (opsional, disarankan).
4. Caption contoh: *Cari kerja sampingan yang nggak bikin kuliah berantakan? Cek lowongan fleksibel di Sifela.id — daftar gratis.*
5. Tambahkan link di bio atau sticker link menuju `https://sifela-id.vercel.app/`.
