# PROMPT UI-07: Skor Kembali, Plat Inspeksi, Panel Lampu, dan Perbaikan Satu Layar

**Lampirkan/baca:** `docs/revisi-ui-2.md` (utama), `docs/brief-desain.md`, `docs/spesifikasi-layout.md`, `docs/konteks-kode.md`, `docs/qa-anti-slop.md`, `PROGRESS-UI.md`

> Jika `revisi-ui-2.md` bertentangan dengan dokumen lain, `revisi-ui-2.md` yang menang.
> **Hanya UI.** Dilarang mengubah, menambah, atau menghapus file di `lib/` dan `scripts/`.

---

Konteks: pengguna menilai tampilan saat ini "masih terlalu polos" dan "tidak ada jumlah skornya seperti di awal UI". Prompt ini mengembalikan skor, membangun blok vonis yang berbobot, menambah panel lampu, dan memperbaiki layar yang masih scroll. Prompt berikutnya (UI-08) memperkaya sisanya.

## Langkah 0
`git status` bersih, `git checkout ui-redesign`, `git pull`, baca `PROGRESS-UI.md` (minimal UI-04 sudah ✅; UI-05 dan UI-06 boleh belum). Baca `docs/revisi-ui-2.md` sampai habis.

## Tugas

### A. Prioritas 1: layar masih scroll
Pengguna masih melihat scrollbar halaman. Diagnosis dan perbaiki:
1. Ukur dengan skrip: buka `/` dengan fixture terpanjang, tekan Periksa, lalu cek `document.documentElement.scrollHeight` terhadap `window.innerHeight` di 1920x900, 1440x900, 1280x720 (gunakan Playwright bila tersedia; jika tidak, tulis cuplikan konsol untuk pengguna).
2. Perbaiki penyebabnya (lihat `revisi-ui-2.md` bagian M). Hasil: halaman tidak scroll; hanya panel naskah, tabel, dan detail yang scroll sendiri.
3. Catat penyebab dan perbaikannya di `PROGRESS-UI.md`.

### B. Skor
1. Temukan rumus skor UI awal: `git show main:components/ScoreCard.tsx`, lalu telusuri fungsi yang dipanggilnya (juga `lib/report.ts`, `lib/rules.ts`). Jelaskan dalam 2 kalimat bagaimana skor dihitung dan dari mana asalnya.
2. Jika nilai/fungsi skor sudah ada di `lib/`, impor dan pakai. Jika tidak, salin rumus yang sama persis ke `components/util/skor.ts`, dengan komentar yang menyebut file dan commit asalnya. **Dilarang membuat rumus baru atau menyetel ulang.**
3. Verifikasi: untuk setiap fixture, skor baru harus sama dengan skor yang ditampilkan UI awal di `main`. Cara: jalankan versi `main` (misalnya `git worktree add ../pengecek-main main` lalu jalankan di port lain) atau baca rumusnya dan tulis tabel perbandingan. Titik rujukan wajib: artikel dengan 12 Lulus, 0 Peringatan, 0 Gagal, 1 Manual = **100 dari 100**. Hapus worktree setelah selesai.

### C. `ScoreCard.tsx` menjadi plat inspeksi
Bangun sesuai `revisi-ui-2.md` bagian 2B dan 2E: blok berwarna solid sesuai kategori vonis yang **sudah ada**, kolom skor (angka 72px + "dari 100" + label "Skor"), kolom vonis (kalimat 26px + keterangan), dua data lembar "Artikel" dan "Diperiksa", serta baris hasil usang di dalam plat dengan tombol "Periksa ulang" (aksi yang sama dengan tombol di dasar panel kiri; jangan menggandakan logikanya, panggil fungsi yang sama).
- Pindahkan tulisan "Hasil usang" **keluar dari header**. Periksa dulu apa fungsinya di header: bila hanya indikator, hapus dari header (kini ada di plat); bila ia tombol aksi, jadikan tombol "Periksa ulang" di plat dan hapus dari header.
- Ukur kontras teks di atas tiap warna plat dan catat nilainya.
- Pindahkan baris ringkasan kecil (Kata, H2, H3, Gambar) ke tempat sementara di bawah legenda; UI-08 memindahkannya ke bilah status.

### D. `LampStrip.tsx` dan `CountLegend.tsx`
Bangun panel lampu 13 titik dan legenda hitungan sesuai bagian 2C dan 2D. Komponen menerima daftar hasil dan standar terpilih, serta callback `onPilih(nomor)`. Hubungkan dengan state pilihan yang sudah ada di `ResultPanel`/`page.tsx` (satu sumber kebenaran; jangan membuat state ganda). Aksesibilitas: `aria-label` lengkap, dapat difokuskan dengan keyboard, panah kiri/kanan berpindah antar sel.

### E. Pilihan dan filter awal
Terapkan bagian 2K: pilihan otomatis dan filter bawaan, serta aturan bahwa filter tidak berpindah sendiri setelah pengguna mencentang Manual.

### F. Gerak
Terapkan bagian 2L (panel lampu menyala berurutan, lalu angka skor menghitung naik). Matikan bila `prefers-reduced-motion`. Pastikan animasi hanya berjalan sekali saat hasil **baru** keluar, bukan setiap render.

## Aturan
- Tidak ada cincin atau lingkaran progres, gradasi, bayangan, atau ubin berlatar warna.
- Warna plat hanya dari token yang sudah ada.
- Tidak menambah dependensi.
- Jangan menambah dekorasi di luar yang tertulis di `revisi-ui-2.md`.
- Semua teks Bahasa Indonesia.

## Verifikasi
- `npm run build`, lint, skrip uji di `scripts/`.
- `git diff main -- lib scripts` **kosong** (tempel hasilnya).
- Status 13 standar untuk setiap fixture identik dengan baseline; skor identik dengan UI awal.
- Tangkapan layar (bila bisa) di 1920x900, 1440x900, 1280x720, 768x1024, 390x844 untuk keadaan: belum diperiksa, siap terbit, belum siap terbit (fixture bermasalah), dan hasil usang. Tinjau sendiri dan perbaiki sebelum melapor.
- Responsif: di 768 dan 390, plat tidak meluber, panel lampu tetap terbaca (13 sel masih muat; label tersembunyi secara visual bila sempit), legenda boleh membungkus baris.

## Selesai bila
- Skor tampil besar di plat dan sama dengan UI awal untuk semua fixture.
- Halaman tidak scroll di 1920x900, 1440x900, dan 1280x720.
- Panel lampu dan legenda berfungsi, dan memilih sel memilih baris tabel.
- Tidak ada area kosong besar di panel tengah saat semua lulus (filter bawaan Semua).
- "Hasil usang" tidak lagi berada di header.

## Catat dan commit
Perbarui `PROGRESS-UI.md` (UI-07 ✅, sumber rumus skor, penyebab scroll, kontras plat). Commit: `feat(ui): skor, plat inspeksi, panel lampu, perbaikan satu layar`. Push ke `ui-redesign`.

## Laporan akhir
Yang dikerjakan (maks 5 butir), tabel perbandingan skor, bukti `git diff` kosong, hasil verifikasi (jujur mana yang diuji), langkah uji manual di URL pratinjau, dan berikutnya: `prompts/ui-08-pengayaan-visual.md`.
