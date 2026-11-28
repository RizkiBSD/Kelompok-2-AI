# Catatan GA4 — Status Terpasang

**Status: ✅ SUDAH TERPASANG**

| Web | Measurement ID | Property GA4 |
|---|---|---|
| LombaLink | `G-SPZGCQJBNF` | property "LombaLink" |
| KantinKilat | `G-CMEZGER79N` | property "KantinKilat" |

Keduanya di dalam **Account: Bantu Gambar (41708633)**.
Property lama **"Jasa Gam..."** tidak disentuh dan tetap terpisah.

---

## Posisi kode sekarang

Setelah komentar diperpendek, nomor barisnya **bergeser** dari 13/18 → **12/17**.
Ini posisi yang benar sekarang:

### `web-lombalink/index.html`
```
baris 12: <script async src="https://www.googletagmanager.com/gtag/js?id=G-SPZGCQJBNF"></script>
baris 17:   gtag('config', 'G-SPZGCQJBNF');
```

### `web-kantinkilat/index.html`
```
baris 12: <script async src="https://www.googletagmanager.com/gtag/js?id=G-CMEZGER79N"></script>
baris 17:   gtag('config', 'G-CMEZGER79N');
```

> Kalau nanti ada yang menyuruh ganti "baris 13 & 18" — itu info lama.
> Cari saja `G-` dengan Ctrl+F, lebih aman daripada mengandalkan nomor baris.

---

## Hasil validasi

Kedua file lolos 9 pemeriksaan:

| Cek | LombaLink | KantinKilat |
|---|---|---|
| Loader `gtag.js` benar | ✅ | ✅ |
| `gtag('config', ...)` benar | ✅ | ✅ |
| ID tidak tertukar antar-web | ✅ | ✅ |
| Tidak ada `G-XXXXXXXXXX` sisa | ✅ | ✅ |
| Tidak ada karakter rusak | ✅ | ✅ |
| Tag `<script>` seimbang | ✅ | ✅ |
| Fungsi `track()` ada | ✅ | ✅ |
| Event `form_success` ada | ✅ | ✅ |

---

## Yang BELUM: Formspree

Form masih placeholder — sengaja menolak submit.

| Web | File | Baris |
|---|---|---|
| LombaLink | `web-lombalink/index.html` | **531** |
| KantinKilat | `web-kantinkilat/index.html` | **556** |

Cari `GANTI-DENGAN-ENDPOINT-KAMU`. Setelah diganti endpoint asli,
form otomatis bisa submit (pengecekan di baris ~663 akan lolos).

---

## Tes GA4 setelah deploy (WAJIB sebelum share IG)

**Catatan:** tidak bisa dites lewat `file://` — GA4 hanya mengirim data
dari domain http/https. Jadi **harus deploy Vercel dulu**.

1. Buka URL Vercel di HP atau laptop
2. Login GA4 → pilih property **LombaLink** → **Reports** → **Realtime**
3. Kamu harus muncul sebagai **1 user** dalam ~10 detik
4. Klik tombol CTA di web → cek event muncul di Realtime
5. Scroll ke bawah → cek `scroll_25/50/75/100` muncul

Kalau **tidak muncul**: cek apakah browser pakai ad blocker (matikan),
atau coba mode incognito. Ad blocker memblokir gtag.

---

## Jangan lupa

- [ ] Formspree belum dipasang → form masih menolak submit
- [ ] Belum deploy Vercel
- [ ] Belum tes Realtime
- [ ] **Jangan share link sebelum Realtime terbukti jalan**

Urutan lengkap ada di `PANDUAN-GA4-FORMSPREE-VERCEL.md`.
