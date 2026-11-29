-- ============================================================================
-- Bersihkan sisa rujukan "sumber"/kompetitor dari deskripsi lowongan.
-- Aman dijalankan ulang; source_url tetap disimpan internal untuk keperluan kurasi.
-- ============================================================================

UPDATE public.jobs
SET description = replace(
  replace(
  replace(
  replace(
  replace(
  replace(
  replace(
  replace(
  replace(
    description,
    'Detail pengalaman dan kualifikasi tersedia pada tautan sumber.',
    'Detail pengalaman dan kualifikasi dapat ditanyakan saat pendaftaran.'
  ),
    'Detail kualifikasi tersedia pada tautan sumber.',
    'Detail kualifikasi dapat ditanyakan saat pendaftaran.'
  ),
    'Syarat dan detail jadwal tersedia pada tautan sumber.',
    'Syarat dan detail jadwal dapat ditanyakan saat pendaftaran.'
  ),
    'Gaji: tidak disebutkan di sumber; tanyakan langsung saat kontak.',
    'Gaji belum disebutkan; tanyakan langsung saat pendaftaran.'
  ),
    'Gaji: tidak disebutkan di halaman sumber.',
    'Gaji belum disebutkan; tanyakan saat pendaftaran.'
  ),
    'Gaji: dapat dinegosiasikan (nominal tidak disebut di sumber).',
    'Gaji: dapat dinegosiasikan.'
  ),
    'Gaji: kompetitif, nominal tidak disebut di sumber.',
    'Gaji: kompetitif.'
  ),
    'Estimasi gaji: hingga Rp2.500.000/bulan (sesuai unggahan sumber).',
    'Estimasi gaji: hingga Rp2.500.000/bulan.'
  ),
    'Syarat: tidak dirinci di halaman pencarian; lamar melalui Indeed untuk detail seleksi.',
    'Syarat dan detail seleksi dapat ditanyakan saat pendaftaran.'
  )
WHERE description IS NOT NULL;
