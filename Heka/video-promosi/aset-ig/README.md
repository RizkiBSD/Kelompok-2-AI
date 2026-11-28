# Aset Visual Instagram (4 file, siap upload)

Semua aset ada di folder ini. Ukuran **1080 × 1920 px** (9:16, standar IG Feed & Story).

| File | Untuk | Isi |
|---|---|---|
| `lombalink-feed-80persen.png` | Feed IG | Statistik 80% + sumber riset |
| `kantinkilat-feed-12menit.png` | Feed IG | Angka 12 menit + 3 langkah |
| `lombalink-story.png` | Story IG | Hook + area kosong untuk stiker |
| `kantinkilat-story.png` | Story IG | Hook + area kosong untuk stiker |

File `.html` adalah sumbernya (bisa diedit & di-render ulang, lihat bawah).

---

## Kenapa pakai HTML + render, bukan AI image generator?

Tiga alasan:

1. **Teksnya 100% akurat.** AI image generator sering salah ngeja
   ("LombaLink" jadi "LombaLlnk"). Di sini teksnya Guaranteed.
2. **Angka riset nggak mungkin keliru.** 80% dan 350 mahasiswa itu
   hasil riset sungguhan — harus presisi, bukan output gambar generik.
3. **Bisa diedit sendiri.** Ubah teks → buka di browser → screenshot.
   Nggak perlu tooling desain.

Bonus: warnanya sama persis dengan web (`#2563eb` dan `#ea580c`),
jadi feed IG dan web kelihatan satu brand.

---

## Cara pakai

### Pakai PNG langsung
PNG-nya sudah jadi. Upload langsung ke IG. Beres.

### Mau edit (ganti teks/angka/warna)
1. Buka file `.html` yang sesuai di browser (double-click)
2. Edit teksnya di notepad / VS Code
3. Render ulang jadi PNG:

```powershell
$edge = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
$dir  = "Heka\video-promosi\aset-ig"
& $edge --headless --disable-gpu --screenshot="$PWD\$dir\lombalink-feed-80persen.png" `
        --window-size=1080,1920 "file:///$PWD/$dir/lombalink-feed-80persen.html"
```

Atau tanpa render — buka di browser lalu screenshot manual (F12 → Device
Toolbar → set 1080×1920 → Ctrl+Shift+P → "Capture screenshot").

### Kalau mau dipakai di Canva / Figma
PNG-nya bisa langsung diimpor, lalu diedit warna atau ditambah elemen.

---

## Cara pakai di Story

Area **tengah** sengaja dikosongkan. Langkah di IG:

1. Upload `*-story.png` sebagai foto
2. Tap **Tambah stiker** → **Tautan** → tempel URL dengan UTM
3. Taruh stiker di area tengah
4. Tambahkan stiker **Teks** untuk CTA kalau mau

## Cara pakai di Feed

1. Upload `*-feed-*.png` sebagai foto
2. Tempel caption dari `caption-ig.md`
3. Link di caption memakai UTM (bukan link di bio, supaya bisa diukur per feed)

---

## Jangan lupa

- [ ] Angka di gambar = 80% / 350 / 48% / 12 menit. **Jangan diganti.**
- [ ] Caption + UTM sudah benar (lihat `caption-ig.md`)
- [ ] Link sudah dites → `form_success` muncul di GA4 Realtime
- [ ] Kalau masih ada bagian bawah gambar yang kosong, itu normal untuk
      IG — feed IG memotong sedikit bagian atas/bawah tampilan. Angka
      utama sudah aman di tengah.
