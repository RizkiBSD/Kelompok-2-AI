# Deploy ulang lewat Microsoft Edge (tanpa terminal)

## Kenapa harus deploy ulang?

Dua URL yang sudah live:
- https://lombalink-ten.vercel.app
- https://kantinkilat.vercel.app

Masih menayangkan **kode lama** (GA4 & Formspree placeholder), karena deploy-nya
dulu lewat CLI. Kode sudah diperbaiki & sudah di-push, tapi belum ikut tayang.

**Jangan bagikan link ke IG/WA sebelum selesai.**

---

## ⚠️ Penting: pakai FORK kamu, bukan repo Rizki

Kamu **sudah punya akses** ke repo itu dalam bentuk fork:

> **`cera-tine/Kelompok-2-AI`** — Forked from `RizkiBSD/Kelompok-2-AI`

Fork itu tadinya masih berisi kode placeholder (terakhir di-push 23 Nov).
Branch perbaikan sudah kupush ke fork kamu:

| Item | Nilai |
|---|---|
| Repo di Vercel | **`cera-tine/Kelompok-2-AI`** ✅ |
| Branch | **`heka-fix-ga4-formspree`** ⚠️ |
| Root Directory (LombaLink) | `Heka/web-lombalink` |
| Root Directory (KantinKilat) | `Heka/web-kantinkilat` |
| Framework Preset | **Other** |
| Build Command | *(kosong)* |
| Output Directory | *(kosong)* |

Kenapa bukan `RizkiBSD/Kelompok-2-AI`: Vercel GitHub App belum diberi izin
untuk repo itu (milik akun Rizki). Sedangkan fork kamu owned by `cera-tine`,
dijamin bisa di-import.

---

## Langkah 1 — Login

1. Buka Microsoft Edge
2. Ke **https://vercel.com**
3. Klik **Log In** → **Continue with GitHub**
4. Pastikan akun GitHub yang login adalah **`cera-tine`**
5. Kalau diminta izin, klik **Authorize**

---

## Langkah 2 — LombaLink

1. Dashboard → **Add New...** → **Project**
2. Import repo **`cera-tine/Kelompok-2-AI`**
3. Isi:

| Field | Isi |
|---|---|
| Project Name | `lombalink` |
| Production Branch | **`heka-fix-ga4-formspree`** ⚠️ |
| Root Directory | **`Heka/web-lombalink`** |
| Framework Preset | **Other** |
| Build Command | *(kosong)* |
| Output Directory | *(kosong)* |

4. Klik **Deploy**

> ⚠️ Kalau Production Branch-nya `main`, web tetap placeholder.
> Perbaikan ada di branch `heka-fix-ga4-formspree`.

## Langkah 3 — KantinKilat

Ulangi Langkah 2, beda cuma:

| Field | Isi |
|---|---|
| Project Name | `kantinkilat` |
| Root Directory | **`Heka/web-kantinkilat`** |

---

## Kalau repo tidak muncul di daftar import

1. Vercel → foto profil kanan atas → cek akun GitHub-nya harus **`cera-tine`**
2. **Settings → Git** → **Adjust GitHub App Permissions**
3. Centang **`cera-tine/Kelompok-2-AI`** → Save
4. Kembali ke **Add New → Project**

Kalau tetap tidak ada, pakai repo cadangan `cera-tine/AI-24-2026`
(di folder ini file web sudah jadi file biasa, bukan gitlink rusak) dengan
Root Directory **`web-lombalink`** / **`web-kantinkilat`** dan branch **`main`**.

---

## Setelah deploy — tes wajib

### 1. Cek kode sudah tayang

Buka web → **Ctrl+U** → **Ctrl+F**, cari:
- LombaLink: `G-SPZGCQJBNF` dan `myewvvlq`
- KantinKilat: `G-CMEZGER79N` dan `mqpqjjwj`

Kalau ketemu → ✅ perbaikan sudah live.
Kalau masih `G-XXXXXXXXXX` → branch atau Root Directory salah, ulangi.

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

## Bonus: auto-deploy

Setelah tersambung ke GitHub, setiap push ke `heka-fix-ga4-formspree`
web otomatis update. Nggak perlu deploy manual lagi.

Kalau nanti perbaikan di-merge ke `main`, ganti Production Branch di
Settings → Git ke `main`.

---

## Kalau tetap ingin akses langsung ke repo Rizki

Fork sudah cukup untuk deploy. Tapi kalau mau write access ke repo aslinya,
Rizki harus menambahkan kamu sebagai collaborator:

> Riz, tolong add `cera-tine` sebagai collaborator di `RizkiBSD/Kelompok-2-AI`
> ya. Aku perlu push perbaikan GA4 & Formspree langsung ke repo-mu.

Atau kirim PR dari fork:
https://github.com/cera-tine/Kelompok-2-AI/pull/new/heka-fix-ga4-formspree

---

## Ringkasan angka

| Web | GA4 | Formspree |
|---|---|---|
| LombaLink | `G-SPZGCQJBNF` | `/f/myewvvlq` |
| KantinKilat | `G-CMEZGER79N` | `/f/mqpqjjwj` |
| Survei | 80% dari 350 mahasiswa, 48% | Antri 12 menit |
