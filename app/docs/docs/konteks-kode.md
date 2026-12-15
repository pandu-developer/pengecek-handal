# Konteks Kode: pengecek-handal

> Lampirkan di setiap prompt UI. Isi ini diturunkan dari tangkapan layar struktur folder dan tampilan yang diberikan pengguna. Prompt 00 (audit) wajib memverifikasinya terhadap kode sebenarnya dan memperbarui bagian yang salah.

## 1. Teknologi (terverifikasi audit ui-00)
- Next.js 15.5.29 (App Router: `app/layout.tsx`, `app/page.tsx`), TypeScript 5.9.3, React 19.3.1.
- Tailwind CSS v4.3.5 lewat `postcss.config.mjs`, gaya global di `app/globals.css` (`@import "tailwindcss"` + blok `@theme`).
- **Tidak ada skrip `lint` dan tidak ada konfigurasi ESLint.** Verifikasi memakai `npm run build` (type-check) dan `npm run verify`.
- Hosting di Vercel (`pengecek-handal.vercel.app`). Setiap branch mendapat URL pratinjau sendiri.

## 2. Struktur folder
```
pengecek-handal/
├── app/
│   ├── docs/                (paket redesign ini; .md, bukan rute)
│   ├── validasi/            (halaman "Validasi Mesin")
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx             (halaman utama, satu halaman)
├── components/
│   ├── ArticleInput.tsx
│   ├── ChecklistList.tsx
│   ├── IssueList.tsx
│   ├── ResultPanel.tsx
│   ├── ScoreCard.tsx
│   ├── SiteHeader.tsx
│   ├── StatusBadge.tsx
│   └── StructurePreview.tsx
├── lib/
│   ├── fixtures/            (artikel contoh)
│   ├── config.ts            (angka dan batas standar)
│   ├── parse.ts             (baca artikel HTML/markdown)
│   ├── report.ts            (laporan teks)
│   ├── rules.ts             (aturan 13 standar)
│   └── types.ts
├── scripts/
│   ├── build-fixtures.mjs   (ambil ulang fixture dari rumahmesin.com)
│   └── verify.ts            (uji CLI: kata, status, uji negatif)
├── package.json  next.config.ts  postcss.config.mjs  tsconfig.json  README.md
```
Tidak ada `app/not-found.tsx` atau `app/error.tsx` kustom saat ini (dibuat di UI-05).

## 3. Fungsi yang sudah jalan (jangan dirusak)
- Tempel artikel (HTML kaya atau markdown) dan pilih contoh dari menu "Muat artikel contoh".
- Data pendukung: tag (penghitung "21 / min 15"), kategori (chip, "2 / min 2"), unggah gambar untuk cek 150KB, kotak centang gambar unggulan.
- Tombol "Periksa artikel" menghasilkan hasil 13 standar dengan status Lulus, Peringatan, Gagal, Manual, dengan penanda "Wajib".
- Ringkasan: skor, jumlah per status, hitungan kata/H2/H3/gambar.
- Salin laporan, Unduh .txt, Cetak / PDF.
- Halaman `/validasi` (fungsi belum diketahui; audit dulu).

## 4. Pembatasan (WAJIB)
1. **Logika bukan tugas redesign.** Jangan mengubah hasil lulus/gagal di `lib/rules.ts`, `lib/parse.ts`, `lib/config.ts`. Izin terbatas: menambah **field opsional** di `lib/types.ts` dan mengisinya di `lib/rules.ts` untuk dua hal, yaitu `ukur` (angka untuk gauge) dan `lokasi` (penunjuk ke bagian naskah). Perubahan ini harus aditif, tidak mengubah status, dibuat di commit terpisah, dan dilaporkan.
2. Tidak menambah dependensi baru kecuali benar-benar perlu dan dijelaskan (diizinkan tanpa tanya: `next/font`). Tidak memakai pustaka komponen (shadcn, MUI, Chakra, dsb.) dan pustaka ikon. Ikon dibuat SVG inline sederhana, dan seperlunya saja.
3. Semua teks antarmuka Bahasa Indonesia.
4. Fitur yang ada harus tetap bekerja setelah tiap tahap. Jalankan `npm run build`, `npm run lint` (jika ada), dan semua skrip uji di `scripts/` sebelum dan sesudah perubahan.
5. Aksesibilitas: fokus keyboard terlihat, elemen semantik (`button`, `table`/`role`, `dialog`), status tidak hanya dengan warna.

## 5. Alur git dan Vercel
- Semua pekerjaan di branch **`ui-redesign`**. **Jangan menyentuh `main`** sampai pengguna menyetujui di URL pratinjau Vercel.
- Satu prompt = satu commit utama dengan format `jenis(ui): deskripsi singkat` (Bahasa Indonesia).
- Dilarang: `push --force`, `reset --hard`, mengubah riwayat, commit rahasia/`.env`.
- Gabung ke `main` hanya setelah pengguna berkata setuju.

## 6. Hal yang perlu dicek saat audit (jawaban dicatat di PROGRESS-UI.md)
- Di mana state hasil, naskah, dan data pendukung disimpan (satu komponen atau beberapa)?
- Bagaimana `ArticleInput` menerima tempelan (contentEditable, textarea, atau paste handler)? Bagaimana teksnya diteruskan ke `parse.ts`?
- Bentuk hasil di `types.ts`: apakah tiap temuan punya lokasi (indeks paragraf, teks heading, indeks gambar)? Apakah tiap standar membawa angka ukur?
- **Standar 4 (panjang paragraf):** layar menunjukkan "Rata-rata 2.9 baris/paragraf (perkiraan 75 karakter/baris)". Rata-rata bisa menyembunyikan paragraf 1 baris, dan 75 karakter/baris adalah perkiraan. Catat apakah `rules.ts` menyimpan data per paragraf. **Jangan memperbaikinya diam-diam**; laporkan sebagai temuan untuk pengguna.
- **Standar 10 (kategori):** layar menunjukkan "Minimal 2 kategori", sedangkan standar perusahaan menyebut kategori Proses + Wawasan Produk. Catat saja; jangan diubah.
- Isi dan tujuan `app/validasi` dan `scripts/`.

> **Hasil audit ui-00:** semua pertanyaan di atas sudah dijawab. Ringkasnya: state input ada di `ArticleInput` (teks di contentEditable, sisanya state React) dan hasil di `page.tsx`; tempelan lewat `onPaste` → `sanitizePastedHtml` → `execCommand`; `RuleResult` belum punya `lokasi`/`ukur`; S04 menghitung baris per paragraf tetapi hanya menyimpan rata-rata + detail string; S10 hanya mengecek jumlah ≥2 tanpa nama kategori. Detail lengkap ada di `app/docs/PROGRESS-UI.md` bagian "Hasil Audit".
