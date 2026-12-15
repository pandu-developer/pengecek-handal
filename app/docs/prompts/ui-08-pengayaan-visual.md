# PROMPT UI-08: Pengayaan Visual (Tabel, Detail, Naskah, Bilah Status)

**Lampirkan/baca:** `docs/revisi-ui-2.md` (utama), `docs/brief-desain.md`, `docs/spesifikasi-layout.md`, `docs/konteks-kode.md`, `docs/qa-anti-slop.md`, `PROGRESS-UI.md`

> Jika `revisi-ui-2.md` bertentangan dengan dokumen lain, `revisi-ui-2.md` yang menang.
> **Hanya UI.** Dilarang mengubah, menambah, atau menghapus file di `lib/` dan `scripts/`.

---

Tujuan: menghilangkan kesan "polos" dengan **struktur dan fungsi**, bukan hiasan. Setiap tambahan di bawah memuat informasi atau menolong navigasi. Jangan menambah apa pun di luar daftar ini.

## Langkah 0
`git status` bersih, `git checkout ui-redesign`, `git pull`, baca `PROGRESS-UI.md` (UI-07 harus ✅). Ambil tangkapan layar **sebelum** (1440x900, keadaan hasil lengkap) untuk dibandingkan di akhir.

## Tugas

### A. Header dan pita (bagian 2J)
- Garis 2px `merah-rm` di bawah `SiteHeader`.
- Baris tab panel kiri dan baris filter tabel berada di pita `rangka` 45% dengan garis bawah `garis`. Tab aktif berlatar `lembar` dengan garis atas 2px `baja` (tab fisik), tanpa garis bawah tab.

### B. Tabel inspeksi (bagian 2F)
`ChecklistList.tsx`: baris judul kolom ("No", "Titik inspeksi", "Hasil ukur", "Status"), baris dua tingkat minimal 52px (nama + penanda Wajib, lalu ringkasan satu baris terpotong dengan `title`), kolom hasil ukur dengan `ToleranceGauge` ringkas bila ada datanya, kolom status (lampu 14px + kata) rata kanan, keadaan hover dan terpilih. Keyboard dan perilaku pilihan dari UI-03 tetap berfungsi.

### C. Detail dua zona (bagian 2G)
`ResultPanel.tsx`: zona atas untuk detail standar terpilih (tinggi mengikuti isi, maksimal 60%), zona bawah "Struktur artikel" selalu terlihat (mengisi sisa, minimal 35%, pita judul 32px). Masing-masing scroll sendiri. Jumlah paragraf di luar 2 sampai 3 diberi lampu peringatan kecil. Judul zona atas (nomor, nama, status) tetap menempel di atas zona itu.

### D. Naskah sebagai lembar koreksi (bagian 2H)
`NaskahView.tsx`:
1. Periksa ukuran terhitung teks naskah di DevTools; harus **16,5px** dengan line-height 1,7 dan lebar maksimal 68 karakter. Perbaiki bila berbeda (kemungkinan ukuran diwarisi dari kelas lain).
2. Gutter kiri 44px berisi penomoran blok (P, H2/H3, Gbr) sesuai bagian 2H. **Pastikan penomoran sama dengan teks lokasi di temuan.** Jika berbeda basis indeks, ikuti data temuan dan jangan mengubah `lib/`; catat di `PROGRESS-UI.md`.
3. Catatan temuan satu baris tepat di atas blok bermasalah (lampu 8px + teks 12px berwarna status), garis 3px berwarna status di tepi gutter. Hapus pendekatan catatan margin yang lama bila masih ada.
4. Sorot kilat "Lihat di naskah" dan penebalan tanda saat standar dipilih tetap berfungsi.

### E. Bilah status (bagian 2I)
Komponen baru `StatusBar.tsx`, 28px, lebar penuh di dasar halaman, sel dipisah garis tegak 1px: Kata, H2, H3, Gambar, Video, dan "Diperiksa hh.mm" di kanan. Angka dari ringkasan hasil yang sudah ada. Hapus baris ringkasan sementara yang ditinggalkan UI-07 di bawah legenda. Bilah status tidak menampilkan "Hasil usang" (itu sudah ada di plat).
- Tinggi area kerja = `100dvh` dikurangi header dan bilah status. Pastikan halaman tetap tidak scroll.

### F. Keadaan awal (belum diperiksa)
Tampilan harus tetap berbobot sebelum ada hasil: plat berlatar `rangka` bertuliskan "Belum diperiksa" dengan skor "dari 100" bertanda "-", panel lampu 13 sel padam, legenda berisi angka "-", tabel 13 baris dengan nama standar dan lampu padam, zona Struktur artikel menampilkan "Belum ada naskah yang diperiksa." Naskah mode Tulis dengan petunjuk singkat. Bilah status berisi "-" pada nilai.

### G. Peninjauan "polos"
Bandingkan tangkapan layar sebelum dan sesudah. Tuliskan dalam tabel apa yang berubah dari daftar berikut, dan pastikan semuanya ada: plat berwarna dengan skor, panel lampu, legenda hitungan, judul kolom tabel, baris dua tingkat, zona Struktur artikel selalu terlihat, gutter penomoran, catatan temuan di atas blok, bilah status, garis merek di header, pita tab. Jika setelah itu sebuah area masih terasa kosong, **jangan menambah hiasan**; laporkan areanya dan usulkan isi yang berfungsi.

## Aturan
- Tanpa gradasi, bayangan, cincin progres, emoji, pustaka ikon, atau ubin berlatar warna.
- Warna hanya dari token yang ada. Font hanya Archivo dan Source Serif 4.
- Tidak menambah dependensi.
- Semua teks Bahasa Indonesia, kalimat biasa, tanpa titik tengah dan tanda panah.
- Fungsi yang sudah ada (periksa, ubah naskah, data, unggah gambar, salin/unduh/cetak, pilihan baris, "Lihat di naskah") harus tetap bekerja.

## Verifikasi
- `npm run build`, lint, skrip uji di `scripts/`.
- `git diff main -- lib scripts` **kosong** (tempel hasilnya).
- Status 13 standar dan skor untuk setiap fixture identik dengan baseline.
- Halaman tidak scroll di 1920x900, 1440x900, 1280x720 (bukti ukuran).
- Jalankan `docs/qa-anti-slop.md` bagian B, C, dan D yang relevan; cari di kode bukti bahwa `gradient`, `shadow-`, `rounded-2xl`, `uppercase`, `→`, dan `·` tidak ada di UI (kecuali dialog yang boleh bayangan).
- Responsif: tangkapan layar 768x1024 dan 390x844; bilah status menyembunyikan sel yang tidak muat (urutan prioritas: Diperiksa, Kata, Gambar) dan tidak meluber; gutter naskah menyempit ke 32px di ponsel.
- Tangkapan layar (bila bisa) untuk lima ukuran dan empat keadaan (belum diperiksa, siap terbit, belum siap, usang); tinjau dan perbaiki sebelum melapor.

## Selesai bila
- Tampilan sesudah jelas lebih berstruktur daripada sebelum, dan setiap elemen baru punya fungsi yang bisa disebutkan.
- Tidak ada ruang kosong besar di panel tengah maupun kanan pada keadaan hasil lengkap.
- Penomoran di gutter cocok dengan teks lokasi temuan.

## Catat dan commit
Perbarui `PROGRESS-UI.md` (UI-08 ✅, tabel sebelum/sesudah, catatan penomoran). Commit: `feat(ui): pengayaan visual tabel, detail, naskah, bilah status`. Push.

## Laporan akhir
Tabel sebelum/sesudah, bukti `git diff` kosong, hasil verifikasi (jujur), langkah uji manual di URL pratinjau, area yang masih terasa kosong (jika ada) beserta usulan isinya, dan berikutnya: lanjut `ui-05` dan `ui-06` bila belum dikerjakan (pastikan 06 memeriksa ulang responsif dengan plat, panel lampu, dan bilah status yang baru).
