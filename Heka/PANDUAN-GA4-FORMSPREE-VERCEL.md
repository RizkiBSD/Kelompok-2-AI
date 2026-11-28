# Panduan Lengkap: GA4 + Formspree + Vercel (LombaLink & KantinKilat)

Semua nomor baris di sini **sudah dicek** dan cocok dengan file asli
di `Kelompok-2-AI/Heka/web-lombalink/index.html` dan
`Kelompok-2-AI/Heka/web-kantinkilat/index.html`.

---

## BAGIAN 1 — Bikin GA4 (kamu lakukan sendiri, butuh login Google)

### 1.1 Buat property

1. Buka **https://analytics.google.com**
2. Login pakai akun Google kamu
3. **Admin** (ikon gerigi kiri bawah) → **Create** → **Property**
4. Nama property: `LombaLink` (bikin dua kali, nanti satu lagi `KantinKilat`)
5. Time zone: **Indonesia (GMT+7)**, Currency: **Rupiah**
6. Industry: **Technology** → Business size: **Small**

### 1.2 Buat Data Stream → dapat Measurement ID

1. Di dalam property, pilih **Data streams** → **Add stream** → **Web**
2. Website URL: sementara isi `https://lombalink.vercel.app`
   (boleh diganti nanti setelah deploy, tidak masalah)
3. Stream name: `LombaLink Web`
4. Klik **Create stream**
5. Di kanan atas muncul **MEASUREMENT ID** — formatnya `G-` + 10 karakter,
   contoh bentuk: `G-1A2B3C4D5E`
   → **copy ini**

### 1.3 Ulangi untuk KantinKilat

Bikin property kedua `KantinKilat` + stream-nya → dapat ID kedua.

> ### ⚠️ Penting: pakai 2 ID TERPISAH
>
> Jangan pakai satu ID untuk dua web. Alasannya:
> - Tujuan project ini membandingkan **web mana yang responsnya paling banyak**
> - Kalau satu ID, datanya tercampur. Kamu harus repot filter per-hostname
> - Laporan ke Rizki jadi rawan salah
>
> Kalau karena suatu hal kamu harus pakai 1 ID (misal Rizki cuma punya 1),
> itu masih bisa, tapi **wajib** filter berdasarkan `page_hostname` di GA4.
> Lebih ribet. Dua ID jauh lebih aman.

**Dua ID-nya taruh di sini biar aku ganti:**
```
LombaLink   : G-__________
KantinKilat  : G-__________
```

---

## BAGIAN 2 — Yang aku ganti setelah kamu kirim ID

### LombaLink — `web-lombalink/index.html`

| Baris | Sebelum | Sesudah |
|---|---|---|
| 13 | `<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>` | `...?id=G-XXXXXXXXXX` → ID Lombalink |
| 18 | `gtag('config', 'G-XXXXXXXXXX');` | `gtag('config', 'G-XXXXXXXXXX');` → ID Lombalink |

### KantinKilat — `web-kantinkilat/index.html`

Sama, baris **13** dan **18** → ID KantinKilat.

> Baris 10 di kedua file cuma **komentar** (`<!-- GA4 — GANTI ... -->`).
> Itu tidak perlu diganti, tapi aku rapikan supaya tidak bikin bingung.

**Jangan pakai Ctrl+H "replace all"** di editor. Kalau ada dua ID berbeda
dan kamu replace all, dua-duanya bisa ketuker. Ganti per baris.

---

## BAGIAN 3 — Formspree

### 3.1 Bikin form

1. Buka **https://formspree.io** → **Sign up** (pakai Google, gratis)
2. **+ New form**
3. Name: `LombaLink` → email tujuan: email kamu
4. Copy endpoint, bentuknya: `https://formspree.io/f/abcdwxyz`
5. Ulangi → bikin form kedua `KantinKilat` → copy endpoint

> Pakai **2 form terpisah**, jangan satu. Alasannya sama: supaya kamu bisa
> hitung pendaftar per web dengan gampang, tanpa nyari di dalam satu inbox.

### 3.2 Baris yang diganti

| Web | File | Baris | Yang diganti |
|---|---|---|---|
| LombaLink | `web-lombalink/index.html` | **532** | `action="https://formspree.io/f/GANTI-DENGAN-ENDPOINT-KAMU"` |
| KantinKilat | `web-kantinkilat/index.html` | **557** | sama |

**Catatan:** baris **523** (LombaLink) dan **552** (KantinKilat) cuma
komentar instruksi, tidak perlu diubah. Tapi **hati-hati**: jangan ubah
string di komentar, karena kode di baris 664 mengecek:

```js
if (form.action.indexOf('GANTI-DENGAN-ENDPOINT') !== -1) {
```

Kalau di `action` masih ada `GANTI-DENGAN-ENDPOINT`, form **sengaja
menolak submit** dan menampilkan "Form belum tersambung". Ini safety net,
bukan bug. Setelah endpoint asli dipasang, pengecekan ini otomatis lolos.

### 3.3 Tes Formspree

Setelah diganti:
1. Buka web lewat Vercel (bukan `file://`)
2. Isi form → klik **Daftar Sekarang**
3. Harus muncul "Berhasil! Kami akan hubungi kamu lewat email."
4. Cek inbox email kamu → harus ada notifikasi Formspree

Kalau tidak ada email masuk, cek **spam** dan cek **Formspree → Submissions**.

**Batas gratis Formspree: 50 kiriman/bulan per akun.** Dua web = 50 total.
Kalau lewat, kiriman berikutnya diam-diam gagal — sementara `form_success`
bisa tetap terkirim. Jadi kalau responsnya bagus, jangan panik:
naik ke paket berbayar atau ganti ke Google Form (opsi B ada di komentar HTML).

---

## BAGIAN 4 — Deploy Vercel

### 4.1 Import repo Rizki

1. Buka **https://vercel.com** → login **pakai GitHub**
2. **Add New** → **Project** → **Import Git Repository**
3. Cari **`RizkiBSD/Kelompok-2-AI`** → **Import**
   (kalau tidak muncul, klik **Adjust GitHub App Permissions** dan beri akses)
4. Isi konfigurasi:

| Setting | Nilai |
|---|---|
| Project Name | `lombalink` |
| **Root Directory** | `Heka/web-lombalink` |
| Framework Preset | **Other** |
| Build Command | *(kosongkan)* |
| Output Directory | *(kosongkan)* |
| Install Command | *(kosongkan)* |

5. **Deploy** → tunggu ~20 detik → dapat URL

### 4.2 Deploy web kedua

Ulangi langkah di atas dengan:
- Project Name: `kantinkilat`
- Root Directory: `Heka/web-kantinkilat`

Satu repo boleh dipakai dua project Vercel — itu normal dan aman.

### 4.3 Kenapa harus dari repo Rizki?

Karena file asli ada di sana. Repo `cera-tine/AI-24-2026` itu folder
**dokumentasi** (konteks + prompt), bukan sumber kode yang di-deploy.

Seandainya kamu deploy dari repo sendiri lalu nanti Rizki mengubah file
di repo-nya, dua versi web bisa beda. Satu sumber kebenaran = satu repo.

---

## BAGIAN 5 — Tes GA4 sebelum share link

### 5.1 Tes Realtime

1. Buka URL Vercel kamu
2. GA4 → **Reports** → **Realtime**
3. Kamu harusnya muncul sebagai **1 user** dalam ~10 detik

### 5.2 Tes event

Di halaman Realtime, klik event untuk lihat detail. Lakukan ini:

| Aksi | Event yang harus muncul |
|---|---|
| Buka halaman | `page_view` (otomatis) |
| Klik tombol "Daftar" di nav | `nav_daftar` |
| Klik CTA di tengah | `cta_daftar` |
| Scroll sampai bawah | `scroll_25`, `50`, `75`, `100` |
| Mulai isi form | `form_start` |
| Klik submit | `form_submit_attempt` → lalu `form_success` |

### 5.3 Tes paling penting

**Isi form beneran dan klik submit.** Event `form_success` **harus** muncul.
Itu satu-satunya angka yang kamu laporkan ke Rizki.

- `form_submit_attempt` muncul tapi `form_success` tidak?
  → Formspree-nya gagal. Cek endpoint / kuota.
- Keduanya tidak muncul?
  → GA4 ID salah, atau pakai `adb`/blocker. Coba mode incognito.

### 5.4 Jangan share sebelum

- [ ] `form_success` terbukti muncul di Realtime
- [ ] Email dari Formspree benar-benar masuk inbox
- [ ] Web sudah dicek di HP (traffic kamu dari IG = mobile)

Kalau share dulu baru tes, traffic pertama hangus dan **tidak bisa diputar ulang**.

---

## BAGIAN 6 — Catatan kecil yang perlu kamu tahu

1. **GA4 ada delay.** Realtime instan, tapi angka di **Reports** standar bisa
   telat 24–48 jam. Jangan panik lihat "0" sehari setelah posting.
2. **`form_success` ≠ pasti orang baru.** Satu orang bisa submit 2x. Cek
   juga **Submissions** di Formspree untuk angka bersih. Untuk laporan,
   sebutkan sumbernya (GA4 atau Formspree) supaya jujur.
3. **Jangan buka web sendiri terlalu banyak kali** sebelum posting —
   bisa mengacaukan angka kunjungan. Tes sekali, cukup.
4. **Video dan hasil prompting** tetap perlu kamu push ke folder `Heka/` di
   repo Rizki (sudah kusiapkan di `Heka/video-promosi/`).
