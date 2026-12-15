# PROMPT UI-05: Header, Dialog Acuan, dan Halaman Validasi

**Lampirkan/baca:** `docs/spesifikasi-layout.md`, `docs/brief-desain.md`, `docs/konteks-kode.md`, `docs/qa-anti-slop.md`, `PROGRESS-UI.md`

---

Tujuan: menyelesaikan bagian pelengkap supaya seluruh aplikasi satu bahasa visual.

## Langkah 0
Branch `ui-redesign`, `git pull`, baca `PROGRESS-UI.md` (ui-04 ✅). Baca hasil audit tentang `app/validasi`.

## Tugas

### A. `SiteHeader.tsx` final
- Rangka `baja`, tinggi 48px, teks terang. Tautan nav aktif dengan garis bawah 2px (merah-rm varian terang `#FF6B7D`), tanpa pil.
- Aksi di kanan: Acuan standar, Salin laporan, Unduh .txt, Cetak. Tiga aksi laporan nonaktif (`disabled`, kontras tetap terbaca, ada `title` yang menjelaskan "Periksa artikel dulu") sampai ada hasil.
- "Salin laporan" memberi umpan balik pada tombolnya sendiri: teks berubah menjadi "Tersalin" selama 1,5 detik, lalu kembali. Bila clipboard gagal, tampilkan pesan singkat di bawah tombol: "Salin gagal. Pakai Unduh .txt."
- Nama aksi konsisten dengan `brief-desain.md` bagian 7. Fungsi laporan tetap memakai `lib/report.ts` tanpa perubahan isi.

### B. `StandardDialog.tsx` (baru): Acuan standar
- Elemen `<dialog>` bawaan, dibuka dengan `showModal()`, fokus terkurung, `Esc` menutup, fokus kembali ke tombol pemicu.
- Lebar maks 880px, tinggi maks 80dvh dengan scroll di dalam. Satu-satunya bayangan di aplikasi boleh dipakai di sini (`0 8px 32px` pada baja 25%).
- Isi: tabel 13 poin (No, Bagian, Keterangan) mengambil teks dari `lib/config.ts` (sumber yang sama dengan panel detail), kolom nomor tabular, baris bergaris tipis. Tanpa kartu di dalam kartu.
- Tombol Tutup teks biasa di kanan atas.
- Hapus blok acuan lama dari halaman utama (jika masih tersisa).

### C. Halaman `/validasi`
- Audit fungsinya terlebih dulu (lihat `PROGRESS-UI.md`). **Jangan mengubah logika atau data**.
- Terapkan bahasa visual yang sama: rangka baja + panel lembar putih, garis 1px, Archivo, lampu berbentuk untuk status, `ToleranceGauge` bila ada angka yang cocok. Tata letak satu layar bila isinya memungkinkan; jika isinya memang daftar panjang, gunakan scroll di dalam panel, bukan halaman.
- Gunakan kembali komponen yang sudah ada (header, lampu). Jangan menggandakan gaya.
- Jika fungsi `/validasi` ternyata tidak jelas atau tampak rusak, laporkan ke pengguna dan **jangan menebak**; terapkan gaya dasar saja.

### D. Keadaan awal dan galat tingkat halaman
- `app/not-found.tsx` dan `app/error.tsx` sederhana dengan gaya yang sama: kalimat apa yang terjadi dan satu tindakan ("Kembali ke Pengecekan" / "Coba lagi"). Tanpa ilustrasi.

## Aturan
- Tidak ada pustaka dialog. `<dialog>` bawaan saja.
- Ikuti `docs/qa-anti-slop.md` bagian B, C, D.
- Jangan mengubah `lib/*`.

## Verifikasi
- Build, lint, skrip uji, perbandingan baseline.
- Uji keyboard pada dialog (buka, Tab berputar di dalam, Esc, fokus kembali).
- `/validasi`: fungsi sama seperti sebelum redesign (catat apa yang diuji).
- Tangkapan layar bila bisa; tinjau; perbaiki.

## Selesai bila
- Header, dialog, dan `/validasi` memakai bahasa visual yang sama dengan halaman utama.
- Tidak ada blok acuan atau tombol laporan ganda di halaman utama.

## Catat dan commit
Perbarui `PROGRESS-UI.md` (ui-05 ✅). Commit: `feat(ui): header, dialog acuan standar, halaman validasi`. Push.

## Laporan akhir
Yang dikerjakan, hasil verifikasi (jujur), langkah uji manual, dan berikutnya: `prompts/ui-06-responsif-cetak-qa.md`.
