# PROGRESS-UI: Redesign Pengecek Artikel

> Dibaca AI di awal setiap prompt, diperbarui di akhir setiap prompt.
> Status: ⬜ belum | 🔄 sedang | ✅ selesai | ⚠️ selesai dengan catatan

| Prompt | Isi | Status | Tanggal | Commit |
|--------|-----|--------|---------|--------|
| ui-00 | Audit, branch, baseline | ✅ | 2026-12-15 | (commit ini) |
| ui-01 | Fondasi desain (font, token, lampu, gauge) | ✅ | 2026-12-15 | (commit ini) |
| ui-02 | Kerangka layout satu layar | ✅ | 2026-12-15 | (commit ini) |
| ui-03 | Tabel inspeksi dan panel detail | ✅ | 2026-12-15 | (commit ini) |
| ui-04 | Naskah bertanda dan panel Data | ✅ | 2026-12-15 | (commit ini) |
| ui-05 | Header, dialog acuan, halaman validasi | ✅ | 2026-12-15 | (commit ini) |
| ui-06 | Responsif, cetak, QA akhir | ✅ | 2026-12-15 | (commit ini) |
| ui-07 | Skor, plat inspeksi, panel lampu, perbaikan satu layar | ✅ | 2026-12-15 | (commit ini) |
| ui-08 | Pengayaan visual tabel, detail, naskah, bilah status | ✅ | 2026-12-15 | (commit ini) |

## Hasil Audit (diisi ui-00)

### 1. Versi teknologi
- Next.js 15.5.29 (App Router), React 19.3.1, TypeScript 5.9.3.
- Tailwind CSS v4.3.5 (`@import "tailwindcss"` + blok `@theme` di `app/globals.css`, plugin `@tailwindcss/postcss`).
- Tidak ada skrip `lint` dan tidak ada konfigurasi ESLint. `next build` tetap menjalankan pemeriksaan tipe.

### 2. Penyimpanan state dan alurnya
- `app/page.tsx` hanya menyimpan `result: AnalysisResult | null` lewat `useState`.
- Semua state input ada di `components/ArticleInput.tsx`: teks artikel disimpan di DOM `contentEditable` (`editorRef`), sedangkan `tags`, `categories`, `uploads`, `featured`, `error`, `fixtureSlug`, `customCategories` disimpan sebagai state React. Kategori kustom juga disimpan di `localStorage` (`pengecek:kategori-tambahan`).
- Alur: `ArticleInput` memanggil `parseArticle(el.innerHTML)` lalu `analyze(parsed, input)` dan meneruskan hasilnya ke `page.tsx` via prop `onResult`. Setelah itu `ResultPanel` menerima `result`.

### 3. Cara `ArticleInput` menerima tempelan
- Area tempel adalah `<div contentEditable>` dengan `onPaste` (`handlePaste`) dan `onInput` (`refreshEmpty`).
- `handlePaste` mengambil `event.clipboardData.getData("text/html")`, membersihkannya dengan `sanitizePastedHtml` (dari `lib/parse.ts`), lalu menyisipkannya dengan `document.execCommand("insertHTML")` atau `insertAdjacentHTML`.
- Saat "Periksa artikel", `handleAnalyze` membaca `el.innerHTML`, memanggil `parseArticle`, lalu `analyze`.
- Fixture dimuat lewat `handleLoadFixture` → `sanitizePastedHtml(fixture.html)` → `fillEditor`.

### 4. Bentuk hasil di `lib/types.ts`
- `RuleResult`: `id, no, title, standard, status ("ok"|"warn"|"fail"|"info"), weight, blocking, summary, detail?: string[]`.
- **Belum ada `lokasi` terstruktur** pada temuan; detail hanya string bebas di `detail`. Parser menyimpan `parsed.paragraphs`, `parsed.sections` (heading, level, paragraphs), `parsed.images` (src, alt, section, underH2), tetapi `RuleResult` tidak membawa indeks.
- **Belum ada `ukur`** (nilai/min/maks) pada `RuleResult`. Angka hanya muncul sebagai teks di `summary`/`detail`.
- Kesimpulan: field aditif `ukur` dan `lokasi` perlu ditambahkan di UI-03 (sesuai prompt), tanpa mengubah status.

### 5. Standar 4 (panjang paragraf)
- `lib/rules.ts` menghitung `lines = text.length / 75` per paragraf (data per paragraf tersedia sementara di array `measured`), tetapi yang disimpan ke hasil hanya rata-rata di `summary` dan maksimal 5 pelanggaran sebagai string di `detail`.
- "Perkiraan 75 karakter/baris" berasal dari `STANDARD.paragraphLength.charsPerLine` (`lib/config.ts`), dengan toleransi ±0,5 baris (`low = 1.5`, `high = 4.0`).
- Tidak diperbaiki di UI-00; dicatat sebagai temuan.

### 6. Standar 10 (kategori)
- Yang dicek hanya `input.categories.length >= 2` (`STANDARD.categories.min`). Nama kategori tidak dicek; pesan saran menyebut "Artikel Proses + Wawasan Produk", tetapi tidak memverifikasi nama tersebut.
- Tidak diperbaiki di UI-00; dicatat sebagai temuan.

### 7. `app/validasi` dan `scripts/`
- `app/validasi/page.tsx`: halaman bukti akurasi. Di browser, mem-parse dan menganalisis kedua fixture, memastikan keduanya "Siap Terbit" dengan jumlah kata sesuai `expectedWords`, menampilkan tabel per aturan, dan uji negatif (menghapus heading CTA dari fixture pertama harus menurunkan status).
- `scripts/verify.ts`: uji CLI (tsx + linkedom) untuk hal yang sama; memeriksa kata, status "Siap Terbit", 0 poin wajib gagal, uji negatif, lalu mencetak contoh laporan. Skrip ini yang dipakai untuk baseline.
- `scripts/build-fixtures.mjs`: mengambil ulang artikel contoh dari rumahmesin.com dan menulis JSON ke `lib/fixtures/` (tidak dijalankan saat baseline karena butuh jaringan).

### 8. Peta komponen
- `SiteHeader.tsx`: header logo + nav Pengecekan/Validasi Mesin; dipakai `app/layout.tsx`.
- `ArticleInput.tsx`: editor paste + data pendukung + tombol Periksa; dipakai `app/page.tsx`.
- `ResultPanel.tsx`: susun ScoreCard, IssueList, ChecklistList, StructurePreview + tombol Salin/Unduh/Cetak; dipakai `app/page.tsx`.
- `ScoreCard.tsx`: lingkaran skor, status, 4 ubin hitungan; dipakai `ResultPanel.tsx`.
- `IssueList.tsx`: daftar prioritas perbaikan (fail/warn); dipakai `ResultPanel.tsx`.
- `ChecklistList.tsx`: rincian 13 poin; dipakai `ResultPanel.tsx`.
- `StructurePreview.tsx`: ringkasan struktur + daftar H2/H3; dipakai `ResultPanel.tsx`.
- `StatusBadge.tsx`: pil status; dipakai `ChecklistList.tsx`, `IssueList.tsx`, `app/validasi/page.tsx`.

### 9. `globals.css` dan font
- Ada gaya kustom: `.editor` (gaya konten contentEditable) dan `@media print` (`.no-print`, `.print-area`, `@page`).
- Font saat ini: stack sistem `ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif` lewat token `--font-sans`. Belum ada `next/font`.

## Baseline Fungsi (diisi ui-00)

- `npm install`: berhasil (148 paket; 2 vulnerability dilaporkan, tidak mengganggu).
- `npm run build`: berhasil tanpa galat tipe. Rute: `/`, `/validasi`, `/_not-found`.
- `npm run lint`: **tidak tersedia** (tidak ada skrip lint / ESLint di proyek).
- `npm run verify`: **SEMUA VALIDASI LULUS**. Kedua fixture skor 96/100 "Siap Terbit", 0 poin wajib gagal; uji negatif "Belum Memenuhi" (67/100, 3 poin wajib gagal).

### Baseline status 13 standar per fixture (acuan regresi)

| No | Standar | hand-sprayer | komposter |
|----|---------|--------------|-----------|
| 1 | Jumlah Kata | Lulus (1.386) | Lulus (1.394) |
| 2 | Paragraf dalam Heading 2 & 3 | Lulus (17 sub-judul) | Lulus (19 sub-judul) |
| 3 | Numbering Heading 3 | Lulus | Lulus |
| 4 | Panjang Paragraf | Lulus (rata-rata 2.7) | Lulus (rata-rata 2.6) |
| 5 | Struktur Konten | Lulus (5/5) | Lulus (5/5) |
| 6 | Call To Action (CTA) | Lulus | Lulus |
| 7 | Anchor Text 1 (Link Produk) | Lulus | Lulus |
| 8 | Anchor Text 2 (Link Homepage) | Lulus | Lulus |
| 9 | Tag | Lulus (18) | Lulus (19) |
| 10 | Kategori Artikel | **Gagal** (1 kategori) | **Gagal** (1 kategori) |
| 11 | Gambar Dalam Konten | Lulus (3) | Lulus (4) |
| 12 | Gambar Unggulan | Manual | Manual |
| 13 | Posisi Gambar | Lulus | Lulus |

Skor akhir keduanya: 96/100 — Siap Terbit.

## Temuan untuk Pengguna (di luar tugas UI)
- **S04 (panjang paragraf):** memakai rata-rata baris di ringkasan dan perkiraan `karakter / 75`; paragraf pendek 1 baris bisa lolos bila rata-rata keseluruhan masih dalam rentang. Data per paragraf dihitung di `rules.ts` tetapi tidak disimpan di hasil.
- **S10 (kategori):** hanya mengecek jumlah minimal 2 kategori, bukan nama kategori yang diwajibkan (Artikel Proses + Wawasan Produk).
- **Skrip lint** tidak ada di proyek; verifikasi mengandalkan `next build` + `npm run verify`.

## Perubahan pada lib/ (hanya aditif)
- **ui-03:** `lib/types.ts` menambah `RuleLocation`, `RuleMeasurement`, `RuleFinding`, serta field opsional `ukur` dan `temuan` pada `RuleResult`. Semua aditif; `detail` dan `status` dipertahankan.
- `lib/rules.ts` mengisi `ukur` untuk S01 (kata), S04 (baris), S09 (tag), S10 (kategori), S11 (gambar) dan `temuan` ber-lokasi untuk S02–S08 serta S13. Semua nilai diambil dari perhitungan yang sudah ada—tidak ada aturan yang dihitung ulang dengan cara berbeda.
- Tidak ada perubahan status/skor: `npm run verify` tetap identik baseline (96/100 "Siap Terbit" untuk kedua fixture, uji negatif 67/100).
- Batasan lokasi: `parse.ts` belum menyimpan indeks blok global, jadi `lokasi` memakai `jenis` + `teks`; `indeks` hanya diisi untuk paragraf (`parsed.paragraphs`) dan gambar (`parsed.images`). Temuan tanpa lokasi tidak menampilkan tombol "Lihat di naskah".

## Catatan Keputusan
- Paket dokumen berada di `app/docs/` (bukan `ui-redesign/` seperti di README); seluruh rujukan path disesuaikan ke `app/docs/`.
- Branch `ui-redesign` dibuat dari branch `UI` (bukan `main`) karena branch itulah yang berisi kode terkini (commit category management) dan tempat folder `app/docs/` berada. `main` tidak disentuh.
- Machine tidak punya akses browser untuk tangkapan layar; verifikasi UI di tahap berikutnya akan memakai langkah uji manual dan/atau skrip.
- Rencana penyesuaian: state saat ini terpusat di `ArticleInput` dan `page.tsx`; di UI-02/UI-04 perlu memindahkan/mengangkat state agar tab Naskah, Data, dan hasil bisa berbagi (usul: state diangkat ke `page.tsx` atau komponen klien bersama, tanpa mengubah `lib/*`).

## Catatan ui-01 (Fondasi Desain)
- Font: Archivo (`--font-ui`, sumbu `wdth`) dan Source Serif 4 (`--font-naskah`) dimuat via `next/font/google` di `app/layout.tsx`. Font sistem lama dihapus.
- Token di `app/globals.css` memakai blok `@theme` Tailwind v4: warna (`baja`, `baja-sedang`, `rangka`, `lembar`, `garis`, `merah-rm`, `hijau-lampu`, `kuning-aman`, `kuning-teks`, `biru-manual`, `merah-rm-terang`), skala teks 12–26, radius kontrol 3px. Nama `brand`/`brand-dark` dipertahankan agar komponen lama tidak rusak.
- `StatusBadge.tsx` menjadi lampu berbentuk (lingkaran, segitiga, persegi, cincin, lingkaran pucat) + kata; prop baru `ukuran` (`sm` 10px, `md` 14px) dan `tampilkanKata` (sr-only bila false). Mendukung status tambahan `belum`.
- `ToleranceGauge.tsx` dibuat murni HTML/CSS: pita toleransi hijau 20%, penanda 2×14px, skala otomatis 20%, batas terbuka dengan pita memudar 12px, nilai di luar rentang merah + teks selisih, `role="img"` + `aria-label`.
- Halaman sementara `app/gaya/page.tsx` menampilkan 5 lampu × 2 ukuran, 6 contoh gauge, dan contoh tipografi. Akan dihapus di UI-06.
- **Kontras terukur** (WCAG): `hijau-lampu` di `lembar` **5,02:1** dan `kuning-teks` di `lembar` **5,33:1** adalah dua kombinasi teks terendah yang dipakai. Semua teks ≥ 4,5:1. Catatan: `baja-sedang` di `rangka` 4,09:1 dan `merah-rm` di `rangka` 4,37:1 **tidak dipakai sebagai teks**.
- Verifikasi: `npm run build` sukses (6 rute termasuk `/gaya`), `npm run verify` tetap lulus dengan status 13 standar identik baseline. Tidak ada skrip lint. Tangkapan layar tidak bisa diambil (tanpa browser).

## Catatan ui-02 (Kerangka Layout Satu Layar)
- **State bersama:** `components/checker-context.tsx` (`CheckerProvider` + `useChecker`) membungkus layout. `result` kini dipakai `app/page.tsx` dan `SiteHeader`; hilangnya prop-drilling tombol laporan.
- **Header:** `SiteHeader` jadi rangka `baja` 48px, logo RM kotak kecil radius 3px, nav aktif bergaris bawah 2px, aksi laporan (Salin/Unduh/Cetak) pindah dari `ResultPanel` ke header dan nonaktif bila belum ada hasil. "Acuan standar" membuka `<dialog>` sementara (final di UI-05). Nav/aksi disembunyikan di bawah `md`/`lg` sementara — menu ponsel dibuat di UI-06.
- **Layout:** `app/page.tsx` memakai grid `minmax(380px,40%) 1fr` + `100dvh` efektif dengan `lg:min-h-0 lg:overflow-hidden`; tiap panel `overflow-auto` sendiri (scroll internal). Di bawah 1024px kolom bertumpuk dan halaman boleh scroll.
- **Panel kiri:** `ArticleInput` dipecah jadi tab `Naskah`/`Data` (`role=tablist`), konten tab tetap ter-mount via `hidden` agar teks `contentEditable` tidak hilang. Footer tetap terlihat: `Periksa artikel` (36px), `Bersihkan`, menu `Contoh`. Label `Data (n belum)` dihitung dari tag/kategori/gambar unggulan.
- **Panel kanan:** `ScoreCard` jadi satu baris vonis 26px + ringkasan kecil (Kata/H2/H3/Gambar), tanpa lingkaran skor/ubin. `ResultPanel` menyusun vonis → grid tabel (`ChecklistList`) + detail (`StructurePreview` + `IssueList`). Sebelum hasil: 13 baris lampu padam + placeholder detail.
- **Dihapus:** lingkaran skor, 4 ubin, kartu Prioritas Perbaikan, blok acuan & "Cara Tool Membaca" di dasar halaman, tombol ekspor ganda.
- Verifikasi: `npm run build` sukses; `npm run verify` lulus dengan status 13 standar identik baseline; render `/` dan `/validasi` (HTTP 200) dicek via `next start` + `Invoke-WebRequest`. Interaksi klik/tab belum diuji di browser (tidak tersedia).

## Catatan ui-03 (Tabel Inspeksi dan Panel Detail)
- **Data aditif (commit `593631e`):** `RuleResult.ukur` diisi untuk S01, S04, S09, S10, S11 dan `RuleResult.temuan` ber-lokasi untuk S02–S08, S13. Semua diambil dari perhitungan yang sudah ada; `detail`, status, dan skor tidak berubah.
- **Tabel:** `ChecklistList` menjadi `<table>` dengan baris dapat difokuskan; kolom lampu, nomor, nama (+ penanda "Wajib" teks merah), dan nilai/gauge. Filter tab "Perlu diperbaiki (n)" / "Semua (13)" memakai garis bawah; default "Perlu diperbaiki" bila n > 0. Baris 40px (52px bila ada gauge), pemisah 1px, baris terpilih bergaris kiri 3px `baja` + latar `rangka/40`.
- **Keyboard:** panah atas/bawah, Home/End memindahkan pilihan; Enter memindahkan fokus ke panel detail. Fokus terlihat (ring 2px `baja`).
- **Animasi:** lampu menyala berurutan 30ms per baris hanya saat `checkedAt` hasil berubah; kelas `lampu-nyala` (120ms, total ±480ms) dimatikan total pada `prefers-reduced-motion`.
- **Panel detail:** tanpa pilihan menampilkan "Struktur artikel" (heading berindentasi, jumlah paragraf tabular, lampu peringatan bila di luar 2–3). Dengan pilihan: nomor/nama/status sticky, ringkasan, gauge penuh, Temuan berstruktur (lokasi, pesan, saran, tombol "Lihat di naskah"), kutipan Standar dari `lib/config.ts`, dan centang "Sudah saya periksa" untuk S12.
- **State:** `featuredImageConfirmed` diangkat ke `CheckerProvider` agar tab Data dan panel detail memakai centang yang sama. `ScoreCard` menerima prop `usang?` (belum diaktifkan; disambungkan di UI-04). "Lihat di naskah" masih `console.debug` sampai `NaskahView` dibuat di UI-04.
- **Verifikasi:** `npm run build` sukses (`/`, `/validasi`, `/gaya`); `npm run verify` identik baseline (96/100 kedua fixture, uji negatif 67/100); `/` dan `/validasi` HTTP 200 via `next start`. Tidak ada browser/tangkapan layar.
- **Uji manual yang disarankan:** buka `/`, pilih Contoh → hand-sprayer, klik Periksa artikel; cek vonis + filter bawaan; pilih S10 lalu S12; coba panah, Home/End, Enter; centang "Sudah saya periksa"; ganti ke "Semua (13)"; klik "Lihat di naskah" dan cek `console.debug`; pastikan gauge S01, S04, S09, S10, S11 tampil dengan nilai benar.

## Catatan ui-04 (Naskah Bertanda dan Panel Data)
- **NaskahView (`components/NaskahView.tsx`):** menampilkan artikel hasil bacaan parser (Source Serif 4) dengan tanda tepi kiri dan catatan margin singkat per temuan, `data-lokasi`, serta gulir + kilatan sorot saat "Lihat di naskah" diklik dari panel detail.
- **Pembersih HTML (`lib/sanitize.ts`):** `sanitizeNaskahHtml` dan `safeUrl` membatasi tag aman dan membersihkan atribut berbahaya (`on*`, `style`, `javascript:` pada `href`).
- **Mode Tulis/Periksa (`components/ArticleInput.tsx`) & `DataPanel` (`components/DataPanel.tsx`):** tab Naskah otomatis ke mode Periksa setelah analisis dengan tombol "Ubah naskah", `Ctrl/Cmd + Enter` untuk memeriksa, status `usang` ("Periksa ulang") saat naskah/data berubah, dan isi tab Data dipisah ke `DataPanel.tsx`.
- **Verifikasi:** `npm run build` sukses (6 rute: `/`, `/_not-found`, `/gaya`, `/validasi`) dan `npm run verify` lulus dengan skor 96/100 "Siap Terbit" untuk kedua fixture (uji negatif 67/100), identik baseline.

## Catatan ui-05 (Header, Dialog Acuan, Halaman Validasi)
- **Dialog Acuan (`components/StandardDialog.tsx`):** dipisah dari `SiteHeader.tsx`, memakai `<dialog>` bawaan (`showModal()`), bayangan tunggal `0 8px 32px` pada baja 25%, tombol "Tutup" teks biasa, dan mengembalikan fokus ke tombol pemicu saat ditutup.
- **Header (`components/SiteHeader.tsx`):** tombol "Salin laporan" menampilkan pesan `"Salin gagal. Pakai Unduh .txt."` bila clipboard gagal; tombol laporan nonaktif memiliki `title="Periksa artikel dulu"`.
- **Halaman `/validasi` (`app/validasi/page.tsx`):** diperbarui ke bahasa visual rangka baja + panel lembar putih, garis 1px, angka tabular, dan `StatusBadge` lampu berbentuk tanpa mengubah logika validasi.
- **Galat & 404 (`app/not-found.tsx`, `app/error.tsx`):** halaman sederhana dengan gaya yang sama dan satu aksi utama ("Kembali ke Pengecekan" / "Coba lagi").
- **Verifikasi:** `npm run build` sukses dan `npm run verify` lulus (96/100 "Siap Terbit" kedua fixture, uji negatif 67/100), identik baseline.

## Catatan ui-06 (Responsif, Cetak, Aksesibilitas, Pembersihan)
- **Header & Menu Ponsel (`components/SiteHeader.tsx`):** tinggi 44px di ponsel (`md:h-12` 48px di tablet/desktop), tombol "Menu" (target sentuh ≥ 40px) dengan dropdown berisi navigasi, Acuan standar, Salin laporan, Unduh .txt, dan Cetak.
- **Cetak (`app/globals.css`):** `@media print` menyembunyikan `.no-print`, latar putih, teks `baja`, ukuran 11pt, tanpa bayangan, dan `break-inside: avoid` pada baris tabel dan `.print-item`.
- **Pembersihan & Dokumentasi:** folder sementara `app/gaya/` dihapus; `README.md` diperbarui dengan bagian singkat "Tampilan dan desain".
- **QA & Keterbatasan:** `npm run build` (5 rute) dan `npm run verify` (96/100 "Siap Terbit" kedua fixture, uji negatif 67/100) lulus. Uji visual browser/tangkapan layar di 5 ukuran, zoom 200%, dan cetak fisik belum dijalankan karena tidak ada browser di lingkungan ini.

## Catatan ui-07 (Skor, Plat Inspeksi, Panel Lampu, Perbaikan Satu Layar)
- **Perbaikan satu layar (`app/layout.tsx`, `components/ResultPanel.tsx`, `app/page.tsx`):** `body` memakai `lg:h-dvh lg:overflow-hidden` (sebelumnya `min-h-screen`). Penyebab sisa scroll di 1280x720: isi tabel 13 baris yang meluber di dalam wadah `lg:overflow-auto` masih dihitung ke `scrollHeight` akar; ditutup dengan `lg:[contain:paint]` pada wadah tabel/detail. Overflow horizontal 390px berasal dari track grid satu kolom yang mengikuti min-content panel kiri; diperbaiki dengan `grid-cols-1` dan `min-w-0` pada kedua panel serta pembatasan lebar `select` Contoh.
- **Sumber skor:** `result.score` sudah dihitung di `lib/rules.ts` (skor = `round(earned / totalWeight * 100)`; `totalWeight` menjumlah bobot aturan non-`info`, `earned` memberi bobot penuh untuk `ok`, setengah bobot untuk `warn`, dan 0 untuk `fail`). UI awal (`main`, `ScoreCard.tsx`) juga membaca `result.score` yang sama; tidak ada perubahan pada `lib/` atau `scripts/`.
- **Perbandingan skor:** hand-sprayer **96/100** (UI awal 96, UI baru 96); komposter **96/100** (96/96); uji negatif **67/100** (67/67); titik rujukan 12 Lulus + 0 Peringatan + 0 Gagal + 1 Manual = `96/96 = 100/100`. Semua cocok dengan baseline.
- **Plat Inspeksi (`components/ScoreCard.tsx`):** blok berwarna solid sesuai status (`hijau-lampu`, `kuning-aman`, `merah-rm`), skor 72px dengan animasi hitung naik setelah lampu menyala (dimatikan pada `prefers-reduced-motion`), metadata Artikel/Diperiksa, serta baris "Hasil usang" dan tombol "Periksa ulang" di dalam plat (memanggil fungsi pemeriksaan yang sama lewat `periksaUlang` di context). "Hasil usang" dihapus dari `SiteHeader.tsx`.
- **Kontras plat (WCAG, terukur):** teks utama putih di `hijau-lampu` **5,02:1**, teks redup putih 95% **4,71:1**; `baja` di `kuning-aman` **7,32:1**, teks redup 80% **4,83:1**; putih di `merah-rm` **5,88:1**, teks redup 95% **5,40:1**. Semua ≥ 4,5:1.
- **Panel Lampu & Legenda (`components/LampStrip.tsx`, `components/CountLegend.tsx`):** 13 sel lampu menyala berurutan saat hasil baru, navigasi panah kiri/kanan/Home/End, memilih sel memilih baris tabel (dan membuka filter Semua bila baris tersembunyi); legenda hitungan Lulus/Peringatan/Gagal/Manual di `ResultPanel.tsx`. Baris ringkasan sementara (Kata/H2/H3/Gambar) diletakkan di bawah legenda.
- **Pilihan dan filter awal:** hasil baru otomatis memilih baris pertama yang perlu diperbaiki (atau baris pertama bila semua lulus); filter bawaan "Perlu diperbaiki" bila ada, "Semua" bila tidak; filter tidak berpindah sendiri saat centang Manual diubah.
- **Verifikasi:** `npm run build` sukses (5 rute), `npm run verify` lulus (96/100 kedua fixture, uji negatif 67/100), dan pengujian Edge headless: `scrollHeight = innerHeight` di 1920x900, 1440x900, 1280x720 (keadaan awal, hasil, Semua 13 baris); 390x844 tanpa overflow horizontal (`scrollWidth = 390`), 13 sel lampu satu baris, legenda membungkus rapi; 768x1024 tanpa overflow. Tombol Periksa ulang, centang Manual, dan pemilihan lampu diuji berfungsi.

## Catatan ui-08 (Pengayaan Visual: Tabel, Detail, Naskah, Bilah Status)
- **Lingkup:** hanya `app/` dan `components/`. Tidak ada perubahan pada `lib/` atau `scripts/` dari UI-08 (`git diff -- lib scripts` kosong). `git diff main -- lib scripts` tetap nonkosong karena perubahan aditif yang sudah ada sebelumnya di branch (`lib/rules.ts`, `lib/sanitize.ts`, `lib/types.ts`; commit `593631e`), bukan bagian UI-08.
- **A. Header dan pita:** `SiteHeader.tsx` memakai `border-b-2 border-merah-rm`; pita `bg-rangka/45` dengan `border-b border-garis` untuk tab panel kiri dan filter tabel; tab aktif `bg-lembar` dengan `border-t-2 border-t-baja` tanpa garis bawah. Bayangan dropdown menu ponsel dihapus.
- **B. Tabel inspeksi (`ChecklistList.tsx`):** baris judul kolom No, Titik inspeksi, Hasil ukur, Status; baris minimal 52px dua tingkat (nama + Wajib, ringkasan satu baris `truncate` dengan `title`); kolom hasil ukur memakai `ToleranceGauge` ringkas; kolom status lampu 14px + kata rata kanan; hover, terpilih (latar rangka 40% + garis kiri baja), dan keyboard UI-03 dipertahankan.
- **C. Detail dua zona (`ResultPanel.tsx`):** zona atas mengikuti isi maksimal 60% (terukur 349px dari 581px = 60%), gulir sendiri, judul detail sticky dari `DetailStandar`; zona bawah "Struktur artikel" selalu tampil, mengisi sisa minimal 35% (terukur 232px = 40%), pita judul 32px, gulir sendiri. Saat belum ada hasil zona bawah menampilkan "Belum ada naskah yang diperiksa." Lampu peringatan jumlah paragraf di luar 2-3 sudah ada di `StructurePreview`.
- **D. Naskah (`NaskahView.tsx`):** teks terukur 16.5px / line-height 28.05px (1.7) / `max-w-[68ch]`; gutter 44px di desktop dan 32px di ponsel berisi label P1, P2, H2/H3, Gbr1; catatan temuan satu baris di atas blok (lampu 8px + teks 12px berwarna status, `title`/`aria-label` lengkap); garis status 3px di tepi gutter dan menebal menjadi 5px saat standar dipilih; catatan margin lama dihapus; sorot kilat "Lihat di naskah" tetap bekerja.
  - **Catatan penomoran:** P1 = `parsed.paragraphs` indeks + 1, Gbr1 = `parsed.images` indeks + 1, H2/H3 = level heading. Basis ini sama dengan teks lokasi di `IssueList` ("Paragraf n", "Gambar n", "Heading ..."); tidak diperlukan perubahan `lib/`.
- **E. Bilah status (`components/StatusBar.tsx`):** tinggi 28px, lebar penuh di dasar halaman, sel dipisah garis 1px: Kata, H2, H3, Gambar, Video, dan Diperiksa hh.mm di kanan; tidak menampilkan "Hasil usang"; ringkasan sementara di bawah legenda dihapus; footer lama di `app/layout.tsx` diganti bilah ini. Responsif: 390px hanya Kata, Gambar, Diperiksa; 768px ke atas semua sel; tidak meluber.
- **F. Keadaan awal:** plat latar `rangka` "Belum diperiksa" dengan skor "dari 100" bertanda "-"; panel lampu 13 sel padam; legenda berisi "-"; tabel 13 baris nama standar + lampu padam; zona Struktur artikel "Belum ada naskah yang diperiksa."; Naskah mode Tulis dengan petunjuk singkat; bilah status "-" pada nilai.
- **G. Sebelum/sesudah (1440x900):**

| Elemen | Sebelum (UI-07) | Sesudah (UI-08) |
|--------|-----------------|-----------------|
| Plat berwarna dengan skor | Ada saat hasil; keadaan awal abu tanpa "dari 100" | Ada saat hasil; keadaan awal `rangka` dengan "Belum diperiksa", "dari 100", dan "-" |
| Panel lampu | 13 sel hanya saat hasil | 13 sel selalu ada; padam saat awal, menyala berurutan saat hasil |
| Legenda hitungan | Angka hanya saat hasil | "-" saat awal, angka saat hasil |
| Judul kolom tabel | Tidak ada | No, Titik inspeksi, Hasil ukur, Status |
| Baris dua tingkat | Satu tingkat 40px | Minimal 52px: nama + Wajib, ringkasan terpotong, gauge ringkas, status kanan |
| Zona Struktur artikel | Hanya tampil bila tidak ada detail terpilih | Selalu tampil di bawah detail, pita 32px, gulir sendiri, pesan keadaan awal |
| Gutter penomoran | Kolom catatan margin 88px | Gutter 44px/32px dengan P, H2/H3, Gbr |
| Catatan temuan | Di margin kiri, hingga 3 baris | Satu baris di atas blok, lampu 8px + teks 12px warna status, garis 3px di gutter |
| Bilah status | Ringkasan sementara di bawah legenda + footer PKL | Bilah status 28px dengan sel Kata/H2/H3/Gambar/Video/Diperiksa |
| Garis merek di header | Garis bawah 1px baja | Garis bawah 2px merah-rm |
| Pita tab | Tab dengan garis bawah | Pita rangka 45%, tab aktif lembar + garis atas 2px baja, tanpa garis bawah |

- **QA anti-slop:** pencarian di `app/` dan `components/` untuk `gradient`, `shadow-`, `rounded-2xl`, `uppercase`, `→`, `·` hanya menyisakan `shadow-` pada `StandardDialog.tsx` (dialog, diizinkan). `ToleranceGauge.tsx` tidak lagi memakai gradient mask; efek pudar 12px dibuat dari enam segmen 2px. Tanda tengah dan tanda pisah panjang pada teks UI yang terlihat diganti koma/tanda hubung; warna aksen checkbox memakai token `merah-rm`.
- **Verifikasi:** `npm run build` sukses (5 rute); tidak ada skrip lint di proyek (sesuai audit UI-00); `npm run verify` lulus (96/100 kedua fixture, uji negatif 67/100, status 13 standar identik baseline). Edge headless: `scrollHeight = innerHeight` di 1920x900, 1440x900, 1280x720 untuk keadaan awal, hasil, Semua 13 baris, dan usang; 768x1024 dan 390x844 tanpa overflow horizontal; bilah status 28px tanpa overflow; teks naskah 16.5px/28.05px; keyboard panah bawah memindahkan fokus baris; "Lihat di naskah" memicu kelas `kilat-sorot`; tangkapan layar lima ukuran dan empat keadaan (belum diperiksa, siap terbit, belum memenuhi, usang) sudah ditinjau.
- **Area yang masih kosong dan usulan:** pada filter "Perlu diperbaiki" yang hanya berisi 2 baris (misalnya komposter sebelum centang Manual), panel tabel menyisakan ruang putih besar karena baris tidak direntangkan. Usulan isi yang berfungsi: baris penutup tabel "Tidak ada lagi yang perlu diperbaiki" atau tautan "Lihat semua 13 standar". Pada keadaan awal, panel kanan di bawah pesan "Belum ada naskah yang diperiksa." juga masih lapang; usulan: petunjuk singkat cara memuat contoh, tetapi belum ditambahkan agar tidak menambah elemen di luar daftar UI-08.
