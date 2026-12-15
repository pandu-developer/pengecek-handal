# PROMPT UI-04: Naskah Bertanda dan Panel Data

**Lampirkan/baca:** `docs/spesifikasi-layout.md`, `docs/brief-desain.md`, `docs/konteks-kode.md`, `docs/qa-anti-slop.md`, `PROGRESS-UI.md`

---

Tujuan: panel kiri menjadi tempat menulis sekaligus tempat melihat letak masalah. Ini yang membuat hasil pemeriksaan terasa seperti lembar koreksi, bukan daftar abstrak.

## Langkah 0
Branch `ui-redesign`, `git pull`, baca `PROGRESS-UI.md` (ui-03 ✅). Baca hasil audit tentang cara `ArticleInput.tsx` menerima tempelan dan cara `parse.ts` menyimpan indeks elemen.

## Tugas

### A. `NaskahView.tsx` (baru): mode Periksa
- Menampilkan artikel **hasil bacaan parser** sebagai teks baca (Source Serif 4, 16,5px, line-height 1,7, lebar baris maks 68 karakter, rata kiri), lengkap dengan heading, paragraf, daftar, dan gambar (lebar penuh kolom, tanpa bingkai).
- Sumber isi: struktur dari `lib/parse.ts` (bukan HTML mentah tempelan) agar indeks paragraf/heading/gambar sama dengan yang dipakai aturan. Bersihkan HTML sebelum dirender (hanya tag aman: `h1-h6, p, ul, ol, li, strong, em, a, img, br, figure, figcaption`; hapus atribut `on*`, `style`, dan skrip). Jangan memakai `dangerouslySetInnerHTML` pada teks yang belum dibersihkan.
- **Tanda di tepi kiri** pada elemen yang dirujuk temuan (via `lokasi`): garis 3px berwarna sesuai status (merah-rm untuk gagal, kuning-aman bergaris tepi baja untuk peringatan, biru-manual untuk manual), dan catatan margin singkat di sebelah kiri teks (Archivo 12px, `baja-sedang`), contoh: "Paragraf 4: 1 baris, minimal 2". Catatan ditumpuk bila ada beberapa temuan pada elemen yang sama.
- Tanpa kotak sorot berwarna di belakang teks dan tanpa ikon dekoratif.
- Setiap elemen yang bisa ditandai punya `data-lokasi` (jenis dan indeks) untuk pencarian dan penggulungan.

### B. Hubungan dengan panel detail
- Prop/callback: `onLihatDiNaskah(lokasi)` dari `ResultPanel` menggulir `NaskahView` ke elemen tersebut (`scrollIntoView({ block: "center" })`, `behavior: "auto"` bila reduced-motion) dan memberi kilatan sorot satu kali (600ms, latar `kuning-aman` 25% yang memudar). Pastikan tab Naskah aktif dan mode Periksa tampil.
- Memilih satu standar di tabel menebalkan tanda tepi semua lokasi temuannya (3px menjadi 5px), dan menonaktifkan penebalan untuk lainnya.
- Klik pada tanda tepi atau catatan margin memilih standar terkait di tabel.

### C. Mode Tulis dan Periksa pada `ArticleInput.tsx`
- Setelah hasil keluar, tab Naskah otomatis ke mode Periksa. Tombol teks "Ubah naskah" (di atas panel) kembali ke mode Tulis dengan isi tempelan **tetap utuh** (tidak hilang).
- Bila naskah atau data diubah setelah hasil keluar: set `usang = true` (kirim ke `ScoreCard` dan header). Tombol "Periksa artikel" berubah menjadi "Periksa ulang". Hasil lama tidak dihapus sampai pemeriksaan ulang berhasil.
- `Ctrl/Cmd + Enter` pada area tempel menjalankan pemeriksaan.
- Menu **Contoh**: memuat fixture ke area tempel dan menjalankan mode Tulis (tidak otomatis memeriksa).

### D. `DataPanel.tsx` (baru bila data masih satu file dengan `ArticleInput`)
Pisahkan isi tab Data ke komponen sendiri, dengan tata letak ringkas:
- Tag: area teks dengan penghitung "21 dari minimal 15" (teks biasa; angka diberi warna hijau-lampu bila terpenuhi, merah-rm bila belum). Tidak perlu pil hitung.
- Kategori: chip pilihan sebagai tombol toggle persegi 3px dengan kotak centang nyata (bukan hanya warna); penghitung seperti tag.
- Unggah gambar: area seret-letak bergaris putus tipis; setelah diunggah tampilkan daftar file (nama, ukuran KB, lampu lulus/gagal terhadap 150KB) sebagai tabel kecil, bukan kartu.
- Centang "Gambar unggulan sudah sesuai ...": satu kotak centang dengan label lengkap.
- Label tab Data: "Data" bila lengkap, "Data (n belum)" bila ada yang belum, dihitung dari field yang dipakai aturan (S09, S10, S11, S12).
- **Perilaku dan perhitungan harus sama persis seperti sebelumnya**; yang berubah hanya tampilan dan penempatan.

### E. Keadaan awal dan galat
- Awal: area tempel menampilkan petunjuk "Tempel artikel di sini. Format HTML dan markdown diterima." Tanpa ilustrasi.
- Naskah kosong saat Periksa: pesan di atas tabel "Naskah kosong. Tempel artikel di panel kiri." dan fokus kembali ke area tempel.
- Galat parser: tampilkan pesan yang menyebut apa yang gagal dibaca (bila ada informasi) dan cara memperbaikinya.

## Aturan
- Jangan mengubah status hasil. Jangan mengubah logika `lib/*` lagi (selain bila benar-benar perlu data `lokasi` tambahan secara aditif dan dilaporkan).
- Kebersihan HTML: tulis fungsi pembersih kecil sendiri, dengan uji sederhana untuk `<script>`, `onerror=`, dan `javascript:` pada `href`.
- Ikuti `docs/qa-anti-slop.md` bagian B dan C.

## Verifikasi
- Build, lint, skrip uji, perbandingan baseline.
- Uji alur lengkap di fixture bermasalah: tempel, periksa, pilih standar gagal, "Lihat di naskah", ubah naskah (muncul "Periksa ulang"), periksa ulang.
- Uji data: tag di bawah 15, kategori kurang, gambar di atas 150KB. Hasilnya sama seperti sebelum redesign.
- Uji keamanan pembersih HTML dengan input jahat sederhana.
- Tangkapan layar bila bisa; tinjau; perbaiki.

## Selesai bila
- Dari standar yang gagal, satu klik membawa ke letak masalah di naskah, dan sebaliknya.
- Mengubah naskah setelah hasil keluar menandai hasil usang dengan jelas.
- Panel Data berfungsi sama seperti sebelumnya dengan tampilan baru.

## Catat dan commit
Perbarui `PROGRESS-UI.md` (ui-04 ✅). Commit: `feat(ui): naskah bertanda dan panel data`. Push.

## Laporan akhir
Yang dikerjakan, hasil verifikasi (jujur), langkah uji manual, keterbatasan (misalnya temuan tanpa lokasi), dan berikutnya: `prompts/ui-05-header-dialog-validasi.md`.
