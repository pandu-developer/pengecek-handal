# QA: Daftar Periksa Desain dan Fungsi

> Dipakai di setiap prompt (bagian yang relevan) dan wajib dijalankan penuh di prompt 06.
> Jika AI bisa menjalankan browser (Playwright atau sejenisnya), ambil tangkapan layar di 1440x900, 1280x720, 1024x768, 768x1024, dan 390x844, lalu tinjau sendiri sebelum melapor. Jika tidak bisa, tulis langkah uji manual untuk pengguna.

## A. Uji 5 detik (tujuan utama)
Dengan artikel contoh yang punya masalah, pengguna harus bisa menjawab **tanpa scroll halaman** di 1280x720:
1. Apakah artikel siap terbit?
2. Standar mana yang gagal?
3. Bagian naskah mana yang bermasalah?
Jika salah satu butuh scroll halaman, tata letak belum selesai.

## B. Anti-template (tiap butir harus "tidak ada")
- [ ] Lingkaran skor atau cincin progres.
- [ ] Baris ubin statistik berwarna.
- [ ] Gradasi di mana pun.
- [ ] Kartu putih bersudut bulat bayangan lembut yang berulang sama rata.
- [ ] Satu radius untuk semua elemen.
- [ ] Pil berwarna sebagai status.
- [ ] Emoji atau ikon dekoratif.
- [ ] Label huruf kapital semua di atas judul (eyebrow).
- [ ] Rangkaian teks dengan titik tengah (`a · b · c`) sebagai pengganti struktur.
- [ ] Label "KATA — fragmen" atau tanda `→` pada tombol/tautan.
- [ ] Animasi masuk pada tiap bagian, hover yang mengangkat elemen.
- [ ] Font bawaan sistem atau Inter/Roboto/Poppins/Space Grotesk.
- [ ] Latar krem/beige atau aksen terakota.
- [ ] Tombol utama selebar panel.
- [ ] Teks rata tengah di luar keadaan kosong.

## C. Wajib ada
- [ ] Rangka baja gelap dan lembar putih sesuai token di `brief-desain.md`.
- [ ] Lampu berbentuk (lingkaran, segitiga, persegi, lingkaran berlubang) + kata.
- [ ] `ToleranceGauge` pada S01, S04, S09, S10, S11.
- [ ] Naskah berfont serif; antarmuka Archivo; angka tabular.
- [ ] Satu momen gerak: lampu menyala berurutan; hilang bila `prefers-reduced-motion`.
- [ ] Penomoran 1 sampai 13 sesuai standar perusahaan.

## D. Aksesibilitas
- [ ] Kontras teks ≥ 4,5:1 (ukur dengan alat, catat dua nilai terendah).
- [ ] Semua aksi bisa dicapai dengan keyboard; fokus terlihat jelas (garis 2px `baja` dengan offset).
- [ ] Status tidak hanya dengan warna.
- [ ] Dialog memakai `<dialog>` dengan fokus terkurung dan Esc menutup.
- [ ] Target sentuh ≥ 40px di ponsel.
- [ ] Zoom 200% tidak merusak tata letak.

## E. Fungsi (regresi)
- [ ] `npm run build` sukses tanpa galat tipe; `npm run lint` bersih (jika ada).
- [ ] Semua skrip uji di `scripts/` lulus seperti sebelum redesign.
- [ ] Artikel contoh menghasilkan **status yang sama persis** seperti sebelum redesign untuk ke-13 standar (bandingkan dengan catatan baseline dari prompt 00).
- [ ] Salin laporan, Unduh .txt, dan Cetak menghasilkan isi yang sama dengan sebelum redesign.
- [ ] Unggah gambar, tag, kategori, dan kotak centang tetap mempengaruhi hasil seperti semula.
- [ ] `/validasi` tetap berfungsi.

## F. Cetak
- [ ] Cetak menampilkan vonis, tabel 13 baris, dan temuan; tanpa panel naskah, tombol, atau rangka gelap. Muat di 1 sampai 2 halaman A4.
