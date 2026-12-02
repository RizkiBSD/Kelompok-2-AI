# Link website

| Web | URL live | Status |
|---|---|---|
| **LombaLink** | https://lombalink-ten.vercel.app | ✅ Live — GA4 + Formspree asli |
| **KantinKilat** | https://kantinkilat.vercel.app | ✅ Live — GA4 + Formspree asli |

Mode monetisasi sekarang: **daftar minat** (paket berbayar "segera hadir",
tanpa pembayaran). Midtrans ditunda sampai diminta lagi.

**Aman dibagikan setelah tes form + GA4 Realtime lolos.**

---

## Deploy ulang dari repo ini (cara paling mudah)

Repo milik sendiri: **`cera-tine/AI-24-2026`**, branch **`main`**

| Project Vercel | Root Directory |
|---|---|
| LombaLink | `web-lombalink` |
| KantinKilat | `web-kantinkilat` |

- Framework Preset: **Other**
- Build Command: *(kosong)*
- Output Directory: *(kosong)*

Langkah lengkap ada di `PANDUAN-DEPLOY-ULANG.md`.

Alternatif: fork `cera-tine/Kelompok-2-AI`, branch `heka-fix-ga4-formspree`,
Root Directory `Heka/web-lombalink` dan `Heka/web-kantinkilat`.

---

## Setelah deploy

1. Buka web → **Ctrl+U** → **Ctrl+F**, cari:
   - LombaLink: `G-SPZGCQJBNF` dan `myewvvlq`
   - KantinKilat: `G-CMEZGER79N` dan `mqpqjjwj`
2. GA4 → Realtime → harus muncul **1 user** + event klik
3. Isi form → pesan hijau + email notifikasi masuk
4. Update tabel URL di atas kalau alamatnya berubah
5. Baru posting caption IG dengan UTM (lihat `video-promosi/caption-ig.md`)

---

## Catatan domain

- `https://lombalink.vercel.app` **bukan** web kita — domain itu dipakai
  project React/Vite lain yang tidak ada di akun `cera-tine`.
- Kalau project lama itu dihapus pemiliknya, domain bisa di-alias ke deployment kita.
- Detail GA4 & Formspree: `STATUS-GA4.md`.
