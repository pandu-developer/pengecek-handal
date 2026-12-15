# PROMPT UI-06: Responsif, Cetak, dan QA Akhir

**Lampirkan/baca:** semua `docs/`, `PROGRESS-UI.md`

---

Prompt terakhir. Fokus: tablet, ponsel, cetak, aksesibilitas, pembersihan, dan pemeriksaan akhir terhadap daftar anti-template.

## Langkah 0
Branch `ui-redesign`, `git pull`, baca `PROGRESS-UI.md` (ui-05 ✅).

## Tugas

### A. Tablet (768 sampai 1279px)
Sesuai `spesifikasi-layout.md` bagian 3: dua kolom (kiri naskah/data, kanan tabel). Detail menjadi **panel geser dari kanan** yang menutup sebagian kanan saat baris dipilih; ada tombol Tutup, `Esc` menutup, fokus dikembalikan ke baris. Panel geser memakai `role="dialog"` non-modal atau elemen `<dialog>` sesuai kebutuhan fokus.

### B. Ponsel (< 768px)
Sesuai bagian 4: header 44px dengan menu "⋯" (tombol berlabel teks "Menu", bukan hanya ikon) berisi Acuan standar, Salin laporan, Unduh .txt, Cetak. Tab bawah 52px: Naskah, Data, Hasil. Tombol Periksa artikel menempel di atas tab bawah pada tab Naskah dan Data. Detail standar tampil sebagai **bottom sheet** (tinggi maks 80dvh, tutup dengan tombol dan `Esc`); "Lihat di naskah" menutup sheet dan berpindah ke tab Naskah pada lokasi. Target sentuh ≥ 40px. Tabel di ponsel: lampu + nomor + nama + nilai (gauge ringkas di baris kedua).

Gunakan `100dvh` dan perhatikan area aman (`env(safe-area-inset-bottom)`) untuk tab bawah.

### C. Cetak (`@media print`)
- Sembunyikan header, tab, tombol, panel naskah, dan rangka gelap.
- Cetak: judul, tanggal, vonis, tabel 13 baris (lampu tetap berbentuk; di cetak hitam-putih bentuk dan kata tetap membedakan), lalu daftar temuan per standar (lokasi, pesan, saran).
- Latar putih, teks `baja`, ukuran 11pt, tanpa bayangan. Hindari pemotongan baris di tengah halaman (`break-inside: avoid`). Muat 1 sampai 2 halaman A4 untuk fixture bermasalah.
- Isi cetak harus sama dengan isi laporan teks (`lib/report.ts`) dalam hal fakta.

### D. Aksesibilitas
Jalankan butir D di `qa-anti-slop.md`: kontras (ukur dan catat dua terendah), keyboard menyeluruh, fokus terlihat, status bukan hanya warna, zoom 200%, label form, urutan tab logis, `aria-live="polite"` pada vonis agar pembaca layar mengumumkan hasil baru.

### E. Pembersihan
- Hapus `app/gaya/` (halaman sementara).
- Hapus kelas, komponen, dan gaya lama yang tak terpakai; hapus `console.debug` sementara; pastikan tidak ada peringatan lint baru.
- Perbarui `README.md` proyek: bagian singkat "Tampilan dan desain" yang menjelaskan token, font, dan lokasi komponen utama. Maksimal 20 baris.

### F. QA akhir
Jalankan **seluruh** `docs/qa-anti-slop.md` (A sampai F), ambil tangkapan layar di lima ukuran bila bisa, dan isi tabel hasil:

| Butir | Hasil | Bukti |
|-------|-------|-------|
(satu baris per butir; tulis "tidak bisa diuji" bila memang tidak bisa, jangan mengarang)

Perbaiki semua yang gagal. Untuk setiap butir anti-template, cari di kode bukti bahwa ia tidak ada (misalnya pencarian `gradient`, `rounded-2xl`, `shadow-`, `uppercase`, `→`, `·`).

## Aturan
- Jangan menambah fitur baru.
- Jangan mengubah `lib/*`.
- Jangan menggabung ke `main`.

## Catat dan commit
Perbarui `PROGRESS-UI.md` (ui-06 ✅, tabel QA, daftar keterbatasan). Commit: `feat(ui): responsif, cetak, aksesibilitas, pembersihan`. Push.

## Laporan akhir
1. Tabel QA (ringkas) dan butir yang belum bisa diuji.
2. Keterbatasan yang tersisa (jujur).
3. Langkah uji manual terakhir untuk pengguna di URL pratinjau Vercel, termasuk uji di HP sungguhan.
4. **Jangan gabung ke `main` sendiri.** Tunggu pengguna menyatakan setuju; jika setuju, buat Pull Request `ui-redesign` ke `main` (atau tawarkan perintah merge yang aman) dan lampirkan ringkasan perubahan.
