# Spesifikasi Layout: Satu Halaman, Tanpa Scroll Panjang

> Lampirkan di setiap prompt UI. Masalah utama dari pengguna: untuk melihat detail hasil analisis harus scroll sangat jauh ke bawah. Solusinya: tampilan induk-detail dalam satu layar.

## 1. Prinsip
1. Di layar 1024px ke atas, **halaman tidak scroll**. Tinggi aplikasi = tinggi layar (`100dvh`). Yang scroll hanya isi di dalam panel (naskah, daftar, detail).
2. Hasil dan naskah terlihat **bersamaan**. Memilih satu poin menyorot lokasinya di naskah.
3. Sebelum ada hasil, tata letak sudah utuh: 13 titik inspeksi tampil dengan lampu padam. Tidak ada layar kosong yang kemudian melompat.
4. Tetap satu halaman di `/`. Halaman `/validasi` tetap terpisah.

## 2. Wireframe desktop (≥ 1280px)
```
┌──────────────────────────────────────────────────────────────────────────────┐
│ RM  Pengecek Artikel   Pengecekan  Validasi Mesin     Acuan standar  Salin laporan  Unduh .txt  Cetak │  rangka baja, 48px
├─────────────────────────────┬────────────────────────────────────────────────┤
│ Naskah  Data (2 belum)      │ Belum siap terbit: 2 gagal, 3 peringatan       │  vonis 26px
│ ─────────────────────────── │ [Perlu diperbaiki 5] [Semua 13]  Cari poin...  │  filter
│                             ├───────────────────────────┬────────────────────┤
│  Naskah (serif) dengan      │ ● 1  Jumlah kata   1.254  │ 4  Panjang paragraf│
│  tanda di tepi kiri pada    │      ▭▭▮▭▭ 1.200–1.500    │ ■ Gagal            │
│  paragraf bermasalah        │ ■ 4  Panjang paragraf     │                    │
│                             │      ▭▭▭▮▭ 2–3,5          │ Hasil: 3 paragraf  │
│                             │ ▲ 9  Tag           21     │ hanya 1 baris.     │
│                             │ ○ 12 Gambar unggulan      │ [gauge]            │
│                             │ ...13 baris...            │ Temuan (3)         │
│                             │                           │  Paragraf 4  Lihat │
│ [Periksa artikel] Bersihkan │                           │  di naskah         │
│ Contoh ▾                    │                           │ Standar: ...       │
└─────────────────────────────┴───────────────────────────┴────────────────────┘
   kiri ± 40%                    tengah ± 32%                 kanan ± 28%
```
- Lebar: kiri `minmax(380px, 40%)`, kanan sisanya; di dalam kanan, tabel `minmax(340px, 1fr)` dan detail `minmax(300px, 0.8fr)`.
- Pemisah antar panel: garis 1px. Tidak ada jarak (gap) berwarna dengan kartu mengambang.

## 3. Tablet (768 sampai 1279px)
- Dua kolom: kiri naskah/data, kanan tabel. **Detail muncul sebagai panel geser dari kanan** (menutup separuh kanan) saat satu baris dipilih, dengan tombol Tutup. Esc menutup.

## 4. Ponsel (< 768px)
```
┌──────────────────────┐
│ RM Pengecek     ⋯    │  header 44px, menu "⋯" berisi Acuan, Salin, Unduh, Cetak
├──────────────────────┤
│ (isi tab aktif,      │
│  scroll di dalam)    │
├──────────────────────┤
│ Naskah | Data | Hasil│  tab bawah, 52px
└──────────────────────┘
```
- Hasil: daftar 13 baris. Memilih baris membuka **bottom sheet** berisi detail (tinggi maksimal 80%), "Lihat di naskah" menutup sheet dan berpindah ke tab Naskah pada lokasi tersebut.
- Tombol Periksa artikel menempel di atas tab bawah pada tab Naskah dan Data.

## 5. Isi tiap zona

### Header (`SiteHeader.tsx`)
Logo RM + nama. Navigasi: Pengecekan, Validasi Mesin. Aksi di kanan: Acuan standar (membuka dialog), Salin laporan, Unduh .txt, Cetak. Tiga aksi laporan nonaktif sampai ada hasil.

### Panel kiri: tab Naskah dan Data
- **Naskah** punya dua mode:
  - *Tulis:* area tempel (menerima HTML kaya dan markdown seperti sekarang).
  - *Periksa:* setelah hasil keluar, naskah ditampilkan sebagai teks baca dengan **tanda di tepi kiri** pada paragraf/heading/gambar yang bermasalah. Tombol "Ubah naskah" kembali ke mode Tulis. Jika naskah diubah, hasil diberi tanda "perlu diperiksa ulang".
- **Data** memuat tag, kategori, unggahan gambar, dan kotak centang gambar unggulan. Label tab menampilkan jumlah yang belum lengkap, misalnya "Data (2 belum)".
- Dasar panel: tombol **Periksa artikel** (utama, merah-rm, ukuran normal), tombol **Bersihkan**, dan menu **Contoh**.

### Panel tengah: tabel inspeksi (`ChecklistList.tsx`)
- Atas: vonis (`ScoreCard.tsx` direstyle) lalu filter: "Perlu diperbaiki (n)", "Semua (13)". Setelah pemeriksaan, filter bawaan = Perlu diperbaiki bila ada, jika tidak ada maka Semua.
- Baris: lampu, nomor standar, nama, nilai ukur singkat, dan `ToleranceGauge` bila ada angka. Urutan mengikuti nomor standar.
- Baris terpilih ditandai garis kiri 3px `baja` dan latar `rangka` 40% opasitas.

### Panel kanan: detail (`ResultPanel.tsx`)
- **Tanpa pilihan:** tampil *Struktur artikel* (isi `StructurePreview.tsx`: heading H2/H3 dan jumlah paragraf). Ini menggantikan blok "Cara Tool Membaca Artikel" di dasar halaman.
- **Dengan pilihan:** nomor dan nama standar, lampu + status, ringkasan hasil, `ToleranceGauge`, daftar **Temuan** (`IssueList.tsx`) berisi lokasi, pesan, saran, dan tombol "Lihat di naskah", lalu teks **Standar** (kutipan aturan). Untuk item Manual: kotak centang "Sudah saya periksa".

### Dialog "Acuan standar"
Tabel 13 poin (menggantikan blok "Lihat acuan 13 poin standar perusahaan" di dasar halaman). Dibuka dari header. Pakai elemen `<dialog>` bawaan.

## 6. Interaksi
- Klik atau panah atas/bawah memilih baris. Tombol `Enter` pada baris memindahkan fokus ke detail.
- "Lihat di naskah": gulung panel naskah ke lokasi, kilat sorot satu kali.
- Memilih baris juga menyorot semua lokasi temuannya di naskah (tanda tepi menebal).
- `Ctrl/Cmd + Enter` di naskah = Periksa artikel.
- `Esc` menutup dialog, panel geser, atau bottom sheet.
- Pilihan filter, tab aktif, dan baris terpilih tidak perlu disimpan antar kunjungan (cukup state sesi).

## 7. Keadaan
| Keadaan | Tampilan |
|---------|----------|
| Awal | Tabel 13 baris, lampu padam, nilai kosong; vonis: "Belum diperiksa"; naskah mode Tulis dengan petunjuk |
| Memeriksa | Tombol berubah "Memeriksa..." dan nonaktif; lampu menyala berurutan |
| Hasil | Vonis, filter, detail default Struktur |
| Perlu diperiksa ulang | Naskah atau data diubah setelah hasil: vonis diberi keterangan "Hasil ini dari naskah sebelumnya" dan tombol berganti "Periksa ulang" |
| Galat | Pesan di atas tabel: apa yang salah dan cara memperbaikinya (contoh: "Naskah kosong. Tempel artikel di panel kiri.") |

## 8. Peta komponen (lama menjadi baru)
| Dulu (tampilan) | Komponen | Sekarang |
|-----------------|----------|----------|
| Kartu "1. Paste Artikel" | `ArticleInput.tsx` | Tab Naskah (mode Tulis); mode Periksa dibuat di `NaskahView.tsx` (baru) |
| Kartu "2. Data Pendukung" | (di `ArticleInput.tsx` atau `page.tsx`, cek saat audit) | Tab Data, dipisah ke `DataPanel.tsx` (baru) bila perlu |
| Lingkaran skor + 4 ubin | `ScoreCard.tsx` | Baris vonis + filter |
| Prioritas Perbaikan | `IssueList.tsx` | Filter "Perlu diperbaiki" + daftar Temuan di detail |
| Rincian 13 Poin | `ChecklistList.tsx` | Tabel inspeksi |
| Pil Lulus/Gagal | `StatusBadge.tsx` | Lampu berbentuk |
| Cara Tool Membaca Artikel | `StructurePreview.tsx` | Detail default "Struktur artikel" |
| Acuan 13 poin | (di `page.tsx`) | `StandardDialog.tsx` (baru) |
| Salin/Unduh/Cetak | `ResultPanel.tsx` | `SiteHeader.tsx` |
| Pengukur angka | (belum ada) | `ToleranceGauge.tsx` (baru) |
