# Sifela.id — Portal Lowongan Berbasis Supabase

Sifela.id adalah portal lowongan kerja paruh waktu, shift, freelance kecil, dan gig harian
untuk mahasiswa serta pemilik usaha. Aplikasi ini tidak lagi memakai data fiktif: seluruh
akun, lowongan, profil usaha, dokumen legalitas, dan lamaran disimpan di **Supabase**.

Lowongan yang tampil untuk publik hanya yang berstatus `approved`. Mitra wajib
mengunggah dokumen legalitas dan diverifikasi admin sebelum dapat memasang lowongan.
Lowongan baru selalu berstatus `pending` sampai admin menyetujuinya.

> Chat dan notifikasi berjalan langsung di Sifela. Pembayaran paket Sifela Plus dan Mitra Pro
> dikonfirmasi manual oleh admin: pengguna mengirim bukti, admin memeriksa lalu menyetujui
> atau menolak. Paket aktif hanya setelah persetujuan admin.

---

## Arsitektur

| Lapisan | Teknologi |
| --- | --- |
| UI | HTML, CSS, JavaScript ES module |
| Build/dev | Vite |
| Auth & database | Supabase Auth + PostgreSQL |
| Berkas privat | Supabase Storage: bucket `cvs`, `company_docs`, dan `payment_proofs` |
| Berkas publik | Supabase Storage: bucket `payment_qris` (QRIS sekali pakai dari admin) |
| Akses data | Row Level Security (RLS) + trigger validasi |
| Analitik web | Google Analytics 4 via `gtag.js`, opsional |
| Deploy | Vercel, root directory `Rizki-1/sifela` |

Tabel utama:

- `profiles` — profil pengguna dengan `role` (`pelamar`, `mitra`, `admin`) dan `is_verified`.
- `jobs` — lowongan dengan `status` (`pending`, `approved`, `rejected`) dan `employer_id`.
- `applications` — lamaran beserta `cv_url` dan `cv_file_name`.
- `payment_confirmations` — bukti pembayaran, metode, nominal, dan status
  (`pending`, `approved`, `rejected`).
- `payment_settings` — nomor SeaBank, nomor e-wallet, catatan, dan versi QRIS aktif.

Aturan penting:

- Publik/pelamar hanya dapat membaca lowongan `approved`.
- Mitra hanya dapat mengubah dan menghapus lowongannya sendiri.
- Status lowongan dan verifikasi mitra hanya dapat diubah admin.
- CV dan dokumen legalitas disimpan pada bucket privat; tautan diakses lewat
  signed URL yang berlaku 1 jam.
- Bukti pembayaran disimpan privat di `payment_proofs`; hanya pemiliknya dan admin
  yang dapat membukanya lewat signed URL.
- Pengguna hanya dapat mengirim pembayaran berstatus `pending`; perubahan status
  dan aktivasi paket hanya dapat dilakukan admin lewat trigger database.
- Klien browser tidak pernah memakai service role key.

Skema lengkap ada di [`supabase/schema.sql`](supabase/schema.sql) dan migration di
[`supabase/migrations/`](supabase/migrations/).

---

## Menjalankan secara lokal

1. Pastikan Node.js terpasang.
2. Salin `.env.example` menjadi `.env`, lalu isi:

   ```env
   VITE_SUPABASE_URL=https://PROJECT_ID.supabase.co
   VITE_SUPABASE_ANON_KEY=ANON_PUBLIC_KEY
   VITE_GA4_MEASUREMENT_ID=G-XXXXXXXXXX
   ```

   `VITE_GA4_MEASUREMENT_ID` boleh dikosongkan bila belum punya GA4. Selama kosong,
   tidak ada skrip Google yang dimuat dan tidak ada event yang dikirim.

3. Pasang dependency:

   ```bash
   npm install
   ```

4. Jalankan dev server:

   ```bash
   npm run dev
   ```

5. Build produksi:

   ```bash
   npm run build
   ```

Hasil build ada di folder `dist/`. Untuk mencoba hasil build:

```bash
npm run preview
```

File `.env` tidak boleh di-commit. Gunakan `.env.example` sebagai template.

---

## Supabase CLI

Proyek yang dipakai: `sifela-id` dengan project ref `ymqqxgubfyzpsguextco`.

Di Windows, jika `npx.ps1` diblokir execution policy, gunakan `npx.cmd`:

```powershell
& "C:\Program Files\nodejs\npx.cmd" --yes supabase login --token ACCESS_TOKEN
& "C:\Program Files\nodejs\npx.cmd" --yes supabase link --project-ref ymqqxgubfyzpsguextco
```

Untuk menerapkan migration ke database remote:

```powershell
$env:SUPABASE_DB_PASSWORD = 'DB_PASSWORD'
$env:SUPABASE_YES = '1'
& "C:\Program Files\nodejs\npx.cmd" --yes supabase db push --remote --yes
```

Untuk menjalankan query SQL remote:

```powershell
$env:SUPABASE_DB_PASSWORD = 'DB_PASSWORD'
& "C:\Program Files\nodejs\npx.cmd" --yes supabase db query --remote --read-only --output json \
  "select id, full_name, role, is_verified from public.profiles order by created_at desc"
```

---

## Akun admin

Akun admin awal: **admin@sifela.id**.

Kata sandi admin dibuat saat bootstrap dan harus disimpan aman. Jika perlu menggantinya,
lakukan lewat Supabase Dashboard → Authentication → Users, lalu pastikan profilnya
ber-role admin:

```sql
UPDATE public.profiles
SET role = 'admin', is_verified = true
WHERE id IN (
  SELECT id FROM auth.users WHERE email = 'admin@sifela.id'
);
```

Klik menu **Moderasi Admin** setelah login untuk:

- melihat mitra yang menunggu verifikasi beserta dokumen legalitasnya;
- menyetujui atau menolak lowongan yang masuk;
- memastikan hanya lowongan disetujui yang tampil di pencarian publik;
- membuka bukti pembayaran, lalu menyetujui atau menolak pembayaran (alasan penolakan
  dikirim sebagai notifikasi);
- memperbarui nomor SeaBank, nomor e-wallet, catatan, dan mengunggah QRIS baru.

QRIS yang ditampilkan di halaman pembayaran berlaku sekali pakai. Unggah QRIS baru
untuk setiap transaksi melalui panel **Pengaturan pembayaran** pada Moderasi Admin.

---

## Alur pengguna

### Mitra

1. Daftar sebagai **Pemilik Usaha** dan konfirmasi email.
2. Buka **Ubah profil & dokumen**, isi data usaha, lalu unggah legalitas/NIB.
3. Tunggu verifikasi admin.
4. Setelah terverifikasi, buka **Pasang lowongan**.
5. Lowongan berstatus `pending` sampai admin menyetujuinya.
6. Di dashboard mitra, lihat pelamar dan buka CV melalui signed URL.

### Pelamar

1. Daftar sebagai **Pencari Kerja** dan konfirmasi email.
2. Lengkapi profil, keahlian, jadwal, kota, dan CV pada **Akun & Profil**.
3. Cari lowongan approved, lalu kirim lamaran dengan CV asli.
4. Pantau status lamaran pada menu **Lamaran**.

### Paket berbayar (Sifela Plus / Mitra Pro)

1. Pilih paket di halaman **Paket** (pelamar) atau **Mitra Pro** (pemilik usaha).
2. Bayar dengan QRIS yang ditampilkan, e-wallet (SPay/DANA/GoPay ke nomor yang
   tertera), atau transfer ke rekening SeaBank yang tertera.
3. Unggah bukti pembayaran pada halaman pembayaran, lalu kirim.
   Jika belum masuk, daftar/masuk dulu — halaman pembayaran akan kembali setelah login.
4. Tunggu verifikasi admin. Status pembayaran dapat dilihat di **Riwayat pembayaran**
   pada halaman paket.
5. Setelah disetujui, paket aktif otomatis. Jika ditolak, alasan muncul di notifikasi
   dan bukti baru dapat dikirim ulang.

Sifela Plus memberikan lowongan tanpa batas, skor kecocokan, notifikasi lowongan
sesuai kota/minat secara otomatis (dikirim database tanpa perlu membuka web), dan
pesan yang ditandai prioritas di kotak masuk mitra agar balasan lebih cepat.
Mitra Pro menaikkan batas lowongan aktif dan membuka fitur boost lowongan.

### Admin

1. Login dengan akun admin.
2. Buka **Moderasi Admin**.
3. Periksa dokumen mitra, lalu verifikasi atau tolak.
4. Setujui atau tolak lowongan yang menunggu moderasi.
5. Periksa bukti pembayaran yang masuk, lalu setujui atau tolak. Persetujuan
   mengaktifkan paket pengguna secara otomatis.
6. Perbarui QRIS sekali pakai dan kontak pembayaran bila diperlukan.

---

## Deployment Vercel

Konfigurasi sudah ada di [`vercel.json`](vercel.json):

- **Root Directory:** `Rizki-1/sifela`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

Tambahkan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` sebagai environment
variables di Vercel (Project Settings → Environment Variables), lalu deploy ulang
setelah perubahan kode atau `vercel.json`.

Untuk mengaktifkan pelacakan web, tambahkan juga `VITE_GA4_MEASUREMENT_ID` dengan
Measurement ID dari GA4 → Admin → Data Streams → Web (format `G-XXXXXXXXXX`), lalu
deploy ulang. Karena Vite menyisipkan nilai ini saat build, perubahan environment
variable perlu diikuti redeploy. Jika variabel kosong atau belum diisi, GA4 tidak
aktif dan tidak ada permintaan ke Google.

Sebagai cadangan agar deploy otomatis tetap berjalan tanpa konfigurasi dashboard,
`assets/supabase.js` memiliki nilai default untuk URL dan anon key proyek ini.
Keduanya adalah data publik dan aksesnya tetap dibatasi RLS. Nilai dari environment
variable selalu didahulukan daripada nilai default. Jangan pernah
menyimpan service role key atau DB password di kode, `vercel.json`, atau `.env`.

---

## Google Analytics 4

GA4 dipakai untuk melihat pelacakan kunjungan dan perilaku web, bukan sebagai
tempat menyimpan data pribadi. Skrip `gtag.js` hanya dimuat bila
`VITE_GA4_MEASUREMENT_ID` berisi ID yang valid.

Event yang dikirim:

- `page_view` — setiap perpindahan halaman/ tampilan aplikasi (landing, auth, app, pembayaran).
- `login`, `logout`, `sign_up` — autentikasi, tanpa email atau nama.
- `search` — sumber pencarian, kota, kategori, dan apakah kata kunci diisi (tanpa kata kuncinya).
- `view_item` — detail lowongan, berisi ID lowongan, kategori, kota, dan jenis pekerjaan.
- `submit_application` — lamaran berhasil, tanpa isi CV atau surat.
- `job_posted`, `partner_profile_saved` — aktivitas mitra, tanpa dokumen legalitas.
- `message_sent` — pesan berhasil dikirim, tanpa isi pesan atau ID pengguna.
- `begin_checkout`, `select_payment_method`, `payment_proof_submitted` — alur pembayaran,
  tanpa nama file bukti, nomor rekening, atau identitas pengguna.
- `paywall_view`, `notification_open`, `admin_payment_decision` — interaksi tambahan.

Semua parameter dibersihkan di `assets/analytics.js`: kunci seperti `email`,
`name`, `phone`, `password`, `user_id`, `file`, `path`, `cv`, `cover`, `proof`,
`query`, dan `search_term` tidak pernah diteruskan ke GA4.

Untuk verifikasi cepat setelah deploy, buka situs dengan ID GA4 aktif lalu cek
**GA4 → Realtime**. Jika belum muncul, pastikan variabel sudah diisi, sudah
diredeploy, dan Measurement ID berasal dari web data stream yang benar.

---

## Catatan

- Semua lowongan, organisasi, rating, dan ulasan fiktif sudah dihapus dari aplikasi
  dan database produksi.
- Session login disimpan oleh Supabase Auth di browser; data aplikasi tidak lagi
  disimpan di `localStorage`.
- Navigasi selalu menyediakan tombol kembali ke Beranda.
- Chat dan notifikasi memakai tabel `messages`/`notifications` serta Realtime Supabase.
- Pembayaran memakai konfirmasi manual (QRIS sekali pakai, e-wallet, atau transfer);
  aktivasi paket hanya terjadi setelah admin menyetujui bukti pembayaran.
- Notifikasi lowongan Plus dan penanda prioritas pesan dijalankan oleh trigger
  PostgreSQL, sehingga tetap bekerja walau pengguna tidak sedang membuka web.
- GA4 hanya dipakai untuk analitik kunjungan; data pribadi dan berkas privat tidak
  dikirim ke Google Analytics.
