# Caption Instagram + Link UTM

Tujuan: setelah video diposting, kamu bisa **lapor ke Rizki dengan angka**
— bukan cuma "rame kayaknya". Angka penentu = **`form_success`** di GA4
= jumlah pendaftar nyata yang berhasil masuk ke Formspree.

---

## 1. Link yang dipakai (WAJIB pakai UTM)

Jangan pernah share link telanjang. Tanpa UTM, kamu tidak bisa membedakan
traffic dari IG vs WA vs grup, dan laporan kamu jadi lemah.

### LombaLink
```
https://lombalink.vercel.app/?utm_source=instagram&utm_medium=social&utm_campaign=lombalink
```

### KantinKilat
```
https://kantinkilat.vercel.app/?utm_source=instagram&utm_medium=social&utm_campaign=kantinkilat
```

> Ganti domain di atas dengan URL Vercel asli setelah deploy.

### Variasi UTM yang perlu kamu buat

| Kanal | utm_source | utm_medium | utm_campaign |
|---|---|---|---|
| Feed IG LombaLink | `instagram` | `social` | `lombalink` |
| Story IG LombaLink | `instagram` | `story` | `lombalink` |
| Feed IG KantinKilat | `instagram` | `social` | `kantinkilat` |
| Story IG KantinKilat | `instagram` | `story` | `kantinkilat` |
| Broadcast WA | `whatsapp` | `social` | `lombalink` |
| Broadcast WA | `whatsapp` | `social` | `kantinkilat` |
| Grup kelas / BEM | `whatsapp` | `referral` | `lombalink` |

**Kenapa dipisah?** Supaya minggu depan kamu bisa bilang:
"LombaLink 47 pendaftar, dari IG 34 dan WA 13" — itu laporan yang bisa
dipertanggungjawabkan, bukan tebakan.

---

## 2. Caption — LombaLink

### Versi A (data-driven, untuk feed)

```
80% dari 350 mahasiswa pernah bingung cari partner lomba. 🙋

Kamu mungkin salah satunya. Info lombanya udah ketemu, tapi yang
lain di tim? Kosong.

LombaLink menyatukan:
🏆 Info lomba
🎓 Beasiswa
💼 Magang relevan jurusan
🤝 Partner tim yang skill-nya LENGKAPI skill kamu

Survei ini nyata — dari riset 350 mahasiswa FILKOM UB.
Bukan asumsi kami sendiri.

Kalau kamu pernah ngerasa sendirian nyari tim,
komen "PARTNER" atau daftar di link bio. 💙

#LombaLink #Mahasiswa #LombaMahasiswa #Kuliah #AI2026
#Kelompok2 #ProdukMahasiswa #InfoLomba
```

### Versi B (pendek, untuk Reels/Story)

```
Info lomba ada. Timnya nggak. 😩

80% dari 350 mahasiswa ngalamin hal yang sama.

LombaLink = info lomba + partner yang skill-nya nyambung.
Daftar gratis, link di bio 🔗
```

---

## 3. Caption — KantinKilat

### Versi A (relatable, untuk feed)

```
Jam istirahat 30 menit. Antri 12 menit. Sisa 18 menit buat makan
dan balik ke kelas. 🏃

KantinKilat bikin antri itu hilang:
📱 Scan QR di meja
🍚 Pesan dari HP
✅ Ambil saat pesanan udah siap

Nggak perlu lagi berdiri 12 menit cuma buat pesen nasi.

Mahasiswa? Daftar biar tahu kapan KantinKilat hadir di kampusmu.
Pemilik kantin? Daftar juga — antrian jadi lebih rapi, pesanan nggak
lagi numpuk. ⚡

Link di bio 👆

#KantinKilat #MakananKampus #Mahasiswa #KantinKampus
#AI2026 #Kelompok2 #ProdukMahasiswa
```

### Versi B (pendek, untuk Reels/Story)

```
Antri 12 menit cuma buat pesen makan? 🥲

KantinKilat: scan QR → pesan dari HP → ambil saat siap.
Nggak ada lagi antri.

Daftar di link bio ⚡
```

---

## 4. Cara lapor ke Rizki dengan angka (akhir minggu)

Ambil datanya dari **GA4 → Reports → Engagement → Events**, cari baris
`form_success`. Note: jangan pakai `form_submit_attempt` — itu count klik,
bisa dobel dan belum tentu berhasil.

Format laporan:

```
Halo Rizki, laporan respons konsumen minggu ini:

LombaLink:
- Pendaftar berhasil (form_success): XX
- Kunjungan: XX
- Sumber: IG XX, WA XX
- Konversi: XX%

KantinKilat:
- Pendaftar berhasil (form_success): XX
- Kunjungan: XX
- Sumber: IG XX, WA XX
- Konversi: XX%

Pemenang: [LombaLink / KantinKilat], selisih XX pendaftar.
Data mentah GA4 + screenshot ada di folder Heka/.
```

---

## 5. Urutan posting yang benar (jangan dibalik)

1. Deploy Vercel dulu → dapat URL asli
2. Pasang GA4 ID → tes **Realtime** sampai event terkirim
3. Pasang Formspree → **submit form test sendiri**, cek email masuk
4. Baru posting video + caption
5. Besoknya cek GA4 apakah event `form_success` bertambah

> Kalau kamu posting sebelum langkah 2–3, traffic-nya hangus —
> tidak tercatat, dan tidak bisa dipakai buat laporan.
