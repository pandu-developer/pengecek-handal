# PROMPT UI-01: Fondasi Desain (Font, Token, Lampu, Pengukur)

**Lampirkan/baca:** `docs/brief-desain.md`, `docs/konteks-kode.md`, `docs/qa-anti-slop.md`, `PROGRESS-UI.md`

---

Prompt 1 dari 6 setelah audit. Tujuan: membangun fondasi visual dan dua komponen kunci **tanpa** mengubah tata letak halaman utama. Hasil akhir prompt ini: aplikasi lama masih bekerja, tetapi font, warna dasar, `StatusBadge`, dan komponen pengukur sudah baru.

## Langkah 0: Persiapan
Pastikan di branch `ui-redesign`, `git pull`, baca `PROGRESS-UI.md` (ui-00 harus ✅). Baca ulang `docs/brief-desain.md` bagian 3 sampai 6.

## Tugas

### A. Font
- Muat **Archivo** (bobot 500/600/700, sumbu `wdth` bila didukung) dan **Source Serif 4** lewat `next/font/google` di `app/layout.tsx`. Pasang sebagai CSS variable (`--font-ui`, `--font-naskah`) di `<html>`.
- Hapus font lama dari `globals.css` dan `layout.tsx`.

### B. Token di `app/globals.css`
- Tulis semua token warna, font, radius, dan skala teks dari `brief-desain.md` bagian 3. Ikuti gaya Tailwind yang dipakai proyek (v4: blok `@theme`; v3: perluas konfigurasi). Nama token Indonesia: `baja`, `baja-sedang`, `rangka`, `lembar`, `garis`, `merah-rm`, `hijau-lampu`, `kuning-aman`, `biru-manual`.
- Atur dasar: `body` memakai `--font-ui`, ukuran 14px, warna `baja`, latar `rangka`. `font-variant-numeric: tabular-nums` untuk elemen angka (sediakan kelas `.angka`).
- Fokus terlihat: `:focus-visible` garis 2px `baja` dengan offset 2px (di atas rangka gelap: warna terang). 
- Sediakan blok `@media (prefers-reduced-motion: reduce)` yang mematikan animasi/transisi global.
- Jangan membuat kelas komponen besar di CSS global. Gaya komponen tetap di komponennya.

### C. `StatusBadge.tsx` menjadi lampu
- Pertahankan nama file dan props yang sudah dipakai komponen lain (agar tidak merusak). Ubah tampilan menjadi lampu sesuai `brief-desain.md` bagian 4: bentuk + warna + kata. Status: lulus, peringatan, gagal, manual, belum.
- Prop tambahan: `ukuran` (`"sm"` 10px | `"md"` 14px) dan `tampilkanKata` (boolean, bila false kata tetap ada sebagai `sr-only`).
- SVG inline untuk bentuk. Tanpa pustaka ikon.
- Peringatan (segitiga kuning) wajib punya garis tepi `baja` 1px agar terbaca di atas putih.

### D. `ToleranceGauge.tsx` (baru)
Props: `nilai: number`, `min?: number`, `maks?: number`, `satuan?: string`, `format?: (n:number)=>string`, `ringkas?: boolean`.
- Gambar sesuai `brief-desain.md` bagian 5: batang 6px, pita toleransi hijau 20% opasitas, penanda nilai 2px setinggi 14px, label nilai di kiri dan rentang di kanan.
- Skala otomatis: domain = [min - 20% rentang, maks + 20% rentang]; untuk batas terbuka (tanpa `maks`), domain diperluas ke kanan dan pita memudar di ujung kanan (opasitas turun, bukan gradasi dekoratif).
- Nilai di luar rentang: warna `merah-rm` dan teks selisih ("kurang 46", "lebih 12").
- Aksesibel: `role="img"` dengan `aria-label` lengkap, contoh: "1.254 kata, dalam rentang 1.200 sampai 1.500".
- Murni SVG/HTML+CSS, tanpa pustaka grafik.

### E. Halaman sementara untuk meninjau: `app/gaya/page.tsx`
Tampilkan semua lampu (5 status, 2 ukuran), contoh `ToleranceGauge` (dalam rentang, di bawah, di atas, batas terbuka, mode ringkas), dan contoh tipografi (vonis 26px, tabel 14px, naskah serif 16,5px). **Halaman ini dihapus di prompt UI-06.** Beri komentar di bagian atas file bahwa ia sementara.

## Aturan
- Jangan mengubah `lib/*` dan tata letak `page.tsx` di prompt ini.
- Tidak ada pustaka baru selain `next/font`.
- Periksa kontras semua kombinasi warna teks/latar yang dipakai dan catat dua nilai terendah.
- Ikuti `docs/qa-anti-slop.md` bagian B.

## Verifikasi
`npm run build`, lint, skrip uji. Buka `/` (harus masih berfungsi dengan font dan warna baru) dan `/gaya`. Ambil tangkapan layar `/gaya` bila bisa, tinjau terhadap brief, dan perbaiki sebelum melapor.

## Selesai bila
- `/` masih bisa memeriksa artikel contoh dengan hasil sama seperti baseline.
- `/gaya` menampilkan lampu dan gauge sesuai brief, termasuk keadaan di luar rentang.
- Tidak ada font selain Archivo dan Source Serif 4.

## Catat dan commit
Perbarui `PROGRESS-UI.md` (ui-01 ✅, tanggal, kontras terendah, keputusan). Commit: `feat(ui): fondasi desain, lampu indikator, pengukur toleransi`. Push ke `ui-redesign`.

## Laporan akhir
Yang dikerjakan (maks 5 butir), hasil verifikasi (jujur mana yang diuji), langkah uji manual singkat untuk pengguna di URL pratinjau, dan berikutnya: `prompts/ui-02-kerangka-layout.md`.
