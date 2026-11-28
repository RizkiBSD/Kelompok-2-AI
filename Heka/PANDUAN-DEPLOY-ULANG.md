# Deploy ulang lewat Microsoft Edge (tanpa terminal)

## Kenapa harus deploy ulang?

Dua URL yang sudah live:
- https://lombalink-ten.vercel.app
- https://kantinkilat.vercel.app

Masih menayangkan **kode lama** (GA4 & Formspree placeholder), karena deploy-nya
dulu lewat CLI. Kode sudah diperbaiki & sudah di GitHub, tapi belum ikut tayang.

**Jangan bagikan link ke IG/WA sebelum selesai.**

---

## Yang perlu disiapkan

- Akun Vercel yang dipakai deploy sebelumnya
- Branch GitHub: **`heka-fix-ga4-formspree`** ← ini yang berisi perbaikan
  (bukan `main`, bukan `heka` — dua branch itu masih placeholder)

---

## Langkah 1 — Login

1. Buka Microsoft Edge
2. Ke **https://vercel.com**
3. Klik **Log In** → **Continue with GitHub**
4. Kalau diminta izin, klik **Authorize**

---

## Langkah 2 — LombaLink

1. Di Dashboard, klik project **lombalink-ten**
2. Buka tab **Settings** → **Git** (di menu kiri)
3. Klik **Connect Git Repository**
4. Pilih repo **`RizkiBSD/Kelompok-2-AI`**
5. Isi:

| Field | Isi |
|---|---|
| Production Branch | **`heka-fix-ga4-formspree`** ⚠️ |
| Root Directory | **`Heka/web-lombalink`** |
| Framework Preset | **Other** |
| Build Command | *(kosongkan)* |
| Output Directory | *(kosongkan)* |

6. Klik **Connect** / **Deploy**

> ⚠️ Kalau Production Branch-nya `main`, web tetap placeholder.
> Harus benar-benar `heka-fix-ga4-formspree`.

---

## Langkah 3 — KantinKilat

1. Klik logo Vercel → Dashboard → project **kantinkilat**
2. **Settings** → **Git** → **Connect Git Repository**
3. Repo **`RizkiBSD/Kelompok-2-AI`**
4. Isi:

| Field | Isi |
|---|---|
| Production Branch | **`heka-fix-ga4-formspree`** |
| Root Directory | **`Heka/web-kantinkilat`** |
| Framework Preset | **Other** |
| Build Command | *(kosongkan)* |
| Output Directory | *(kosongkan)* |

5. **Connect** / **Deploy**

---

## Kalau project-nya tidak ada di Dashboard

Berarti akun Vercel yang kamu login **bukan** yang dulu deploy, atau project-nya
di team lain. Coba:

1. Klik dropdown nama akun di kanan atas → **Switch Team**
2. Cari team yang punya project itu
3. Kalau tetap tidak ada, buat project baru:
   - **Add New...** → **Project**
   - Import `RizkiBSD/Kelompok-2-AI`
   - Isi seperti tabel di atas
   - Akan dapat URL baru — pakai URL ini, dan update `LINK-WEB.md` + caption

---

## Setelah deploy — tes wajib

### 1. Cek kode sudah tayang

Buka web → tekan **Ctrl+U** (lihat source) → **Ctrl+F**, cari:
- LombaLink: `G-SPZGCQJBNF` dan `myewvvlq`
- KantinKilat: `G-CMEZGER79N` dan `mqpqjjwj`

Kalau ketemu → ✅ perbaikan sudah live.
Kalau masih `G-XXXXXXXXXX` → branch-nya salah, ulangi Langkah 2.

### 2. Cek GA4 Realtime

1. Buka web
2. GA4 → property **LombaLink** → **Reports** → **Realtime**
3. Harus muncul **1 user** dalam ~10 detik
4. Klik tombol "Daftar" → event muncul
5. Ulangi dengan property **KantinKilat**

### 3. Cek form

1. Isi form → klik **Daftar Sekarang**
2. Harus muncul pesan hijau "Berhasil!..."
3. Cek email → notifikasi Formspree masuk

---

## Bonus: sekarang auto-deploy

Setelah tersambung ke GitHub, **setiap push ke branch itu web otomatis update**.
Nggak perlu deploy manual lagi.

Kalau nanti perbaikan di-merge ke `main`, jangan lupa ganti Production Branch
di Settings → Git ke `main`.

---

## Ringkasan angka

| Web | URL | GA4 | Formspree |
|---|---|---|---|
| LombaLink | lombalink-ten.vercel.app | `G-SPZGCQJBNF` | `/f/myewvvlq` |
| KantinKilat | kantinkilat.vercel.app | `G-CMEZGER79N` | `/f/mqpqjjwj` |
