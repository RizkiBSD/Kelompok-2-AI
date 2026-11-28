# ⚠️ WAJIB: Deploy Ulang Vercel

## Kenapa?

Dua URL yang sudah live:
- https://lombalink-ten.vercel.app
- https://kantinkilat.vercel.app

...**masih menayangkan kode lama** (GA4 & Formspree placeholder). Hasil perbaikan
sudah di GitHub, tapi Vercel kamu deploy lewat **CLI**, bukan Git integration —
jadi push ke GitHub **tidak otomatis** mengubah web yang live.

**Jangan bagikan link ke IG/WA sebelum deploy ulang selesai.**

---

## Cara 1 — Deploy ulang dari folder lokal (paling cepat)

Prasyarat: sudah login (`npx vercel login` kalau belum).

Buka PowerShell di folder kerja, lalu jalankan:

```powershell
cd "C:\Users\anccy\OneDrive\Documents\Default Project\Kelompok-2-AI\Heka\web-lombalink"
npx vercel deploy --prod --yes
```

Lalu yang kedua:

```powershell
cd "C:\Users\anccy\OneDrive\Documents\Default Project\Kelompok-2-AI\Heka\web-kantinkilat"
npx vercel deploy --prod --yes
```

Setelah selesai, Vercel akan kasih URL baru. Kemudian:

1. Cek URL baru: harus sama domainnya (`lombalink-ten.vercel.app` /
   `kantinkilat.vercel.app`), beda cuma hash di akhir — ini normal.
2. Cek salah satu URL lama masih bisa diakses atau tidak. Kalau Swiss, pakai URL baru.
3. Cek isi halaman: Ctrl+F cari `G-SPZGCQJBNF` / `G-CMEZGER79N`.
   Kalau ketemu → perbaikan sudah tayang ✅

> **`--prod` penting.** Tanpa itu, deploy masuk ke preview URL, bukan production.

---

## Cara 2 — Pasang auto-deploy (biar nggak repot lagi)

Kalau mau cukup push ke GitHub lalu web otomatis berubah:

1. Buka https://vercel.com/dashboard
2. Pilih project **lombalink-ten** → **Settings** → **Git**
3. Klik **Connect Git Repository** → pilih `RizkiBSD/Kelompok-2-AI`
4. Setting:
   - Root Directory: `Heka/web-lombalink`
   - Framework Preset: **Other**
   - Build Command: *(kosong)*
   - Output Directory: *(kosong)*
5. Save → **Deploy** sekali manual
6. Ulangi untuk project **kantinkilat** dengan Root Directory `Heka/web-kantinkilat`

Sekarang setiap push ke branch `heka-fix-ga4-formspree` (atau setelah di-merge ke
`heka` / `main`) otomatis redeploy.

---

## Setelah deploy ulang — tes WAJIB

### 1. Cek GA4 Realtime

1. Buka URL yang sudah di-deploy ulang
2. GA4 → pilih property **LombaLink** → **Reports** → **Realtime**
3. Harus muncul **1 user** dalam ~5–10 detik
4. Klik tombol "Daftar" → cek event `nav_daftar` / `hero_daftar` muncul
5. Scroll ke bawah → cek `scroll_25`, `scroll_50`, dll.

Ulangi dengan property **KantinKilat** di URL KantinKilat.

> Harus 1 user, bukan 2. Kalau property LombaLink muncul di web KantinKilat,
> ada ID yang tertukar.

### 2. Cek Formspree beneran jalan

1. Isi form di web yang sudah di-deploy ulang
2. Klik **Daftar Sekarang**
3. Harus muncul pesan hijau: "Berhasil! Kami akan hubungi kamu..."
4. Cek email → harus ada notifikasi Formspree

Kalau masih muncul "Form belum tersambung", berarti deploy-nya belum update.

### 3. Cek HP

Karena traffic dari IG = mobile:
- Buka di HP, cek tombol "Daftar" di navbar (versi mobile)
- Pastikan form tidak terlalu lebar / terpotong

---

## Kalau deploy gagal

| Error | Solusi |
|---|---|
| "Not authorized" | `npx vercel login`, lalu ulangi |
| "Project not found" | `npx vercel link` dari folder web, pilih project yang benar |
| "Build failed" | Tidak seharusnya terjadi (tanpa build). Cek `vercel.json` masih ada |
| URL berubah total | Pakai URL baru, update link di caption + `LINK-WEB.md` |
| Web masih placeholder | Deploy masuk ke preview. Tambahkan `--prod` |

---

## Checklist akhir

- [ ] Deploy ulang LombaLink selesai
- [ ] Deploy ulang KantinKilat selesai
- [ ] Ctrl+F `G-SPZGCQJBNF` & `G-CMEZGER79N` ketemu di masing-masing web
- [ ] GA4 Realtime: 1 user muncul, event klik muncul
- [ ] Form bisa submit, email masuk
- [ ] Cek tampilan HP
- [ ] Baru posting video + caption IG pakai UTM
