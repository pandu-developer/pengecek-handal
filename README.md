# Pengecek Artikel — Standar Konten Artikel Pendukung (Produk) Rumah Mesin

Web app untuk memeriksa apakah sebuah artikel pendukung produk sudah sesuai dengan **13 poin Standar Konten Artikel Pendukung (Produk)** Rumah Mesin.

Semua analisis berjalan **di browser** — tanpa server aplikasi, tanpa database, tanpa API berbayar.

---

## 1. Cara menjalankan

```bash
npm install
npm run dev
```

Buka http://localhost:3000

Perintah lain:

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Jalankan mode pengembangan |
| `npm run build` | Build produksi (sekaligus type-check) |
| `npm start` | Jalankan hasil build |
| `npm run verify` | Uji akurasi mesin terhadap 2 artikel contoh + uji negatif |
| `npm run fixtures` | Ambil ulang artikel contoh dari rumahmesin.com |

Halaman:

- `/` — halaman pengecekan
- `/validasi` — bukti akurasi (hasil uji otomatis terhadap artikel yang sudah lolos)

---

## 2. Alur pemakaian

1. **Paste artikel** ke area editor. Salin langsung dari Google Docs atau Word agar heading, link, dan gambar ikut terbaca.
2. **Isi data pendukung** yang tidak ada di dalam teks artikel:
   - Tag (minimal 15)
   - Kategori (minimal 2). Pilih dari daftar, atau tambahkan sendiri lewat kolom
     **“Tambah kategori sendiri…”**. Kategori buatan sendiri tersimpan otomatis di browser
     (`localStorage`) dan bisa dihapus lewat tombol **×** pada chip-nya.
   - Upload gambar (opsional) untuk mengukur ukuran file ≤ 150 KB
   - Centang konfirmasi gambar unggulan (manual)
3. Klik **Periksa Artikel**.
4. Hasil: skor 0–100, status, rincian 13 poin, dan daftar masalah dengan potongan kalimatnya.
5. Ekspor: **Salin laporan**, **Unduh .txt**, atau **Cetak / PDF**.

Klik **Muat artikel contoh** untuk demo instan memakai artikel yang sudah lolos standar.

---

## 3. Peta 13 standar → cara pengecekan

| No | Standar | Cara cek |
| --- | --- | --- |
| 1 | Jumlah kata 1200–1500 | Otomatis (hanya teks paragraf) |
| 2 | 2–3 paragraf per H2/H3 | Otomatis (heading CTA dikecualikan) |
| 3 | H3 bernomor bila lebih dari 1 | Otomatis |
| 4 | Paragraf 2–3,5 baris | Otomatis (perkiraan karakter/baris + toleransi) |
| 5 | Struktur konten | Otomatis |
| 6 | CTA: H3 Rekomendasi + foto + 1 paragraf | Otomatis |
| 7 | Anchor text pada heading CTA | Otomatis |
| 8 | Outbound link ke rumahmesin.com | Otomatis |
| 9 | Minimal 15 tag | Input manual (dihitung otomatis) |
| 10 | Minimal 2 kategori | Input manual (dihitung otomatis) |
| 11 | Gambar 3–5, maks 150 KB | Jumlah otomatis; ukuran dari file yang di-upload |
| 12 | Gambar unggulan (watermark RM, background) | **Manual** (checkbox konfirmasi) |
| 13 | Gambar di bawah H2 | Otomatis |

### Skor dan status

| Bobot | Aturan |
| --- | --- |
| 10 | Jumlah kata *(wajib)* |
| 12 | Paragraf per heading *(wajib)* |
| 6 | Numbering H3 |
| 8 | Panjang paragraf |
| 8 | Struktur konten *(wajib)* |
| 12 | CTA *(wajib)* |
| 8 | Anchor heading CTA *(wajib)* |
| 10 | Outbound link *(wajib)* |
| 6 | Tag |
| 4 | Kategori |
| 8 | Jumlah gambar *(wajib)* |
| 4 | Gambar unggulan *(manual — tidak dihitung bila belum dikonfirmasi)* |
| 4 | Posisi gambar |

- **Siap Terbit** — skor ≥ 90 **dan** semua poin wajib lulus
- **Perlu Revisi** — skor 70–89, atau ada poin wajib yang gagal
- **Belum Memenuhi** — skor < 70

Nilai `lulus = bobot penuh`, `peringatan = setengah bobot`, `gagal = 0`.

---

## 4. Struktur file

```
app/
  layout.tsx               shell + header/footer
  page.tsx                 halaman pengecekan + acuan standar
  validasi/page.tsx        halaman bukti akurasi
  globals.css              Tailwind + gaya editor + gaya cetak
components/
  ArticleInput.tsx         editor paste, tag, kategori, upload gambar
  ResultPanel.tsx          tombol ekspor + susunan hasil
  ScoreCard.tsx            skor & status
  ChecklistList.tsx        rincian 13 poin
  IssueList.tsx            prioritas perbaikan
  StructurePreview.tsx     cara tool membaca artikel (H2/H3 & paragraf)
  StatusBadge.tsx
lib/
  config.ts                ⭐ SEMUA ANGKA STANDAR
  parse.ts                 HTML/markdown → struktur artikel
  rules.ts                 13 aturan + skoring
  report.ts                laporan teks
  types.ts
  fixtures/                artikel contoh (JSON)
scripts/
  build-fixtures.mjs       ambil artikel contoh dari web
  verify.ts                uji akurasi + uji negatif
```

### Mengubah standar

Cukup ubah `lib/config.ts`. Contoh:

```ts
wordCount: { min: 1200, max: 1500 },
tags: { min: 15 },
images: { min: 3, max: 5, maxKb: 150 },
```

UI dan perhitungan skor ikut menyesuaikan otomatis.

---

## 5. Hasil validasi (`npm run verify`)

Dua artikel yang **sudah lolos** standar perusahaan diuji ke mesin:

| Artikel | Kata (tool / manual) | Struktur | Skor | Status |
| --- | --- | --- | --- | --- |
| Cara Memilih Hand Sprayer Elektrik | 1.386 / 1.386 | 4 H2, 14 H3, 3 gambar | 96 | Siap Terbit |
| Jenis Jenis Komposter | 1.394 / 1.394 | 5 H2, 15 H3, 4 gambar | 96 | Siap Terbit |

**Uji negatif:** heading CTA dihapus dari artikel pertama → status turun menjadi *Belum Memenuhi* dengan 3 poin wajib gagal. Artinya tool benar-benar mendeteksi kerusakan, bukan selalu memberi nilai tinggi.

Skor 96 (bukan 100) karena **kategori di kedua artikel live memang hanya 1** (“Artikel Proses”), sedangkan standar meminta minimal 2 kategori. Ini temuan nyata dari tool, bukan kesalahan hitung.

---

## 6. Batasan (jujur untuk laporan)

1. **Gambar unggulan** (watermark RM, background relevan) tidak bisa dinilai otomatis — hanya checklist manual.
2. **Ukuran gambar** hanya terukur bila file di-upload; gambar hasil paste tidak membawa ukuran byte-nya.
3. **Panjang paragraf “baris”** adalah perkiraan dari jumlah karakter (75 karakter/baris) dengan toleransi ±0,5 baris, karena lebar baris di WordPress berbeda dari asumsi.
4. **Semantik “topik pembahasan / topik pelengkap”** tidak bisa dibedakan oleh mesin; yang dicek adalah keberadaan dan urutan bagian (opening, H2 topik, kesimpulan, CTA).
5. **Struktur heading bergantung pada format paste.** Bila heading hilang, tool menampilkan peringatan; sebagai cadangan, baris yang seluruhnya tebal dianggap heading.
6. Tool tidak mengecek plagiarisme, kualitas SEO off-page, atau orisinalitas gambar.

---

## 7. Catatan teknis

- Next.js 15 (App Router) + TypeScript + Tailwind CSS v4
- Parser memakai `DOMParser` bawaan browser; tidak ada library parsing tambahan di runtime
- Uji CLI memakai `tsx` + `linkedom` (devDependency saja)
- Cetak PDF memakai stylesheet `@media print` — tidak perlu library PDF

---

## 8. Tampilan dan desain

- **Konsep & token:** Lembar inspeksi mutu (`app/globals.css` blok `@theme`: `baja`, `rangka`, `lembar`, `garis`, `merah-rm`, `hijau-lampu`, `kuning-aman`, `kuning-teks`, `biru-manual`).
- **Font:** `Archivo` (`--font-ui`) untuk antarmuka & tabel, `Source Serif 4` (`--font-naskah`) untuk naskah artikel (dimuat via `next/font/google` di `app/layout.tsx`).
- **Komponen utama:** `SiteHeader.tsx` + `StandardDialog.tsx` (header & dialog acuan), `ArticleInput.tsx` + `NaskahView.tsx` + `DataPanel.tsx` (panel kiri), `ResultPanel.tsx` + `ChecklistList.tsx` + `ToleranceGauge.tsx` + `StatusBadge.tsx` (panel kanan).
