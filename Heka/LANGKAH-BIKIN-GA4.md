# Langkah Bikin GA4 Baru — 2 Property (LombaLink & KantinKilat)

Struktur yang dipakai:

```
Akun Google kamu
└── GA4 Account: "Kelompok 2 AI 2026"
    ├── Property 1: "LombaLink"   → Data Stream "LombaLink Web"   → ID: G-XXXXXXXXXX
    └── Property 2: "KantinKilat" → Data Stream "KantinKilat Web" → ID: G-YYYYYYYYYY
```

Hasil akhir: kamu dapat **2 Measurement ID**, satu per web. Data tidak tercampur.

**Total waktu: ±15 menit.** Gratis, tidak perlu kartu kredit.

---

## Sebelum mulai

Siapkan:
- Akun Google yang aktif (yang biasa kamu pakai)
- 2 tab browser (atau gampangnya, kerjakan property 1 dulu sampai dapat ID, baru property 2)

---

# BAGIAN A — Buat Account + Property "LombaLink"

## A1. Masuk & buat account

1. Buka **https://analytics.google.com**
2. Login pakai akun Google kamu
3. Kalau ini pertama kali: akan muncul tombol **"Mulai mengukur"** / **"Start measuring"**
   → klik
4. Kalau sudah pernah pakai GA4: klik **Admin** (ikon gerigi ⚙ di kiri bawah),
   lalu **+ Create** → **Account**

## A2. Isi data Account

| Field | Isi |
|---|---|
| Nama akun | `Kelompok 2 AI 2026` |
| Centang | semua kotak persetujuan data (Data Sharing Settings) — **boleh dicentang semua**, tidak berbahaya |
| Klik | **Next / Berikutnya** |

## A3. Isi data Property

| Field | Isi | Kenapa |
|---|---|---|
| Nama properti | `LombaLink` | ← **wajib jelas**, biar nanti tidak tertukar |
| Zona waktu | **(GMT+07:00) Jakarta** | supaya tanggal laporan sesuai hari di Indonesia |
| Mata uang | **Rupiah (IDR)** | biar angka tidak dalam dolar |
| Klik | **Next** | |

> ⚠️ **Zona waktu tidak bisa diubah setelah dibuat.** Kalau salah pilih,
> kamu harus bikin property baru. Jadi pastikan **Jakarta / GMT+7**.

## A4. Isi data Bisnis

| Field | Isi |
|---|---|
| Industri | **Technology** (atau Other) |
| Ukuran bisnis | **Small — 1 to 10** |
| Cara pakai | pilih yang mana saja, misal **"Examine user behavior"** |
| Klik | **Create / Buat** |

## A5. Pilih platform → dapat Measurement ID

1. Muncul pilihan platform: **Web**, Android, iOS
   → pilih **Web**
2. Isi form:
   - **Website URL**: `https://lombalink.vercel.app`
     *(kalau belum deploy, isi apa saja asal berawalan https:// — nanti bisa diganti)*
   - **Stream name**: `LombaLink Web`
3. Klik **Create stream / Buat aliran data**

## A6. COPY Measurement ID 👈 ini yang penting

Setelah stream dibuat, akan muncul panel **Web stream details**.

Di **kanan atas** ada kotak bertuliskan **MEASUREMENT ID**, isinya seperti:

```
G-1A2B3C4D5E
```

📋 **Copy ID ini, tempel ke sini:**

```
LombaLink : G-_________________
```

> Bentuknya selalu `G-` + 10 karakter alfanumerik. Kalau yang kamu lihat
> bukan bentuk itu (misal angka 9 digit semua), itu **bukan** Measurement ID
> — mungkin itu Stream ID. Cari yang ada huruf `G-` di depannya.

---

# BAGIAN B — Buat Property "KantinKilat"

## B1. Masuk ke Account yang sama

1. Klik **Admin** (⚙ kiri bawah)
2. Pastikan di kolom paling kiri (**ACCOUNT**) sudah terpilih
   **"Kelompok 2 AI 2026"**
3. Di kolom kedua (**PROPERTY**) klik **+ Create** → **Property**
   *(JANGAN buat Account baru — harus di account yang sama)*

## B2. Ulangi persis seperti A3–A6, dengan nama berbeda

| Field | Isi |
|---|---|
| Nama properti | `KantinKilat` |
| Zona waktu | **(GMT+07:00) Jakarta** |
| Mata uang | **Rupiah** |
| Industri | **Technology** / Other |
| Platform | **Web** |
| Website URL | `https://kantinkilat.vercel.app` |
| Stream name | `KantinKilat Web` |

📋 **Copy Measurement ID kedua:**

```
KantinKilat : G-_________________
```

---

# BAGIAN C — Cek hasilnya (30 detik, jangan dilewat)

1. Klik **Admin** ⚙
2. Pastikan kolom **PROPERTY** sekarang berisi **dua nama**:
   - LombaLink
   - KantinKilat
3. Klik satu-satu → **Data streams** → pastikan masing-masing punya 1 stream

Kalau dua-duanya ada dan ID-nya **beda** → ✅ berhasil.
Kalau ID-nya **sama** → kamu tidak sengaja membuat 2 stream di 1 property.
Ulangi Bagian B dari B1.

---

# BAGIAN D — Kirim ke aku

Tempel di chat:

```
LombaLink   : G-__________
KantinKilat : G-__________
```

Aku langsung ganti:
- `web-lombalink/index.html` → baris **13** dan **18**
- `web-kantinkilat/index.html` → baris **13** dan **18**

---

# Masalah yang sering muncul

| Masalah | Penyebab & solusi |
|---|---|
| Tombol "Create" tidak muncul | Kamu bukan admin account. Pastikan login akun pembuat. |
| Muncul "You've reached the limit" | Batas GA4: max 100 property per akun. Buat account baru. |
| Tidak ada pilihan "Measurement ID" | Kamu memilih platform Android/iOS. Harus **Web**. |
| Diminta verifikasi nomor HP | Normal untuk akun baru, ikuti saja. |
| ID kelihatan sama untuk 2 web | Kamu bikin 2 stream dalam 1 property. Ulangi Bagian B. |
| Lupa ID-nya | Admin → pilih property → Data streams → klik stream → ID di kanan atas. |

---

# Setelah ID terpasang — jangan langsung share

Urutan yang benar:

```
1. Deploy Vercel        → dapat URL asli
2. Pasang GA4 ID        ← (aku kerjakan setelah kamu kirim ID)
3. Pasang Formspree     → baris 532 (LombaLink) / 557 (KantinKilat)
4. Tes GA4 Realtime     → pastikan form_success MUNCUL
5. Baru posting IG
```

Detail langkah 3–5 ada di `Heka/PANDUAN-GA4-FORMSPREE-VERCEL.md`.

> **Kenapa tidak boleh dibalik?** Kalau posting sebelum langkah 4,
> traffic pertama hangus dan tidak bisa diputar ulang. Minggu depan kamu
> harus lapor angka ke Rizki — tanpa ini, kamu tidak punya angka.
