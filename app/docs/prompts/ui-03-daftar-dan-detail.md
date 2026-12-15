# PROMPT UI-03: Tabel Inspeksi dan Panel Detail

**Lampirkan/baca:** `docs/spesifikasi-layout.md`, `docs/brief-desain.md`, `docs/konteks-kode.md`, `docs/qa-anti-slop.md`, `PROGRESS-UI.md`

---

Ini inti dari keluhan pengguna: detail hasil harus terlihat tanpa scroll jauh. Kita membuat tampilan induk-detail.

## Langkah 0
Branch `ui-redesign`, `git pull`, baca `PROGRESS-UI.md` (ui-02 ✅). Baca bagian "Hasil Audit" tentang bentuk tipe hasil, lokasi temuan, dan angka ukur.

## Tugas

### A. Data tambahan (hanya aditif, commit terpisah)
Periksa hasil audit. Jika belum ada:
1. Tambahkan di `lib/types.ts` field **opsional**:
   - `ukur?: { nilai: number; min?: number; maks?: number; satuan: string }` pada hasil standar.
   - `lokasi?: { jenis: "paragraf" | "heading" | "gambar" | "link" | "bagian"; indeks?: number; teks?: string }` pada tiap temuan.
2. Isi field itu di `lib/rules.ts` **hanya** dari nilai yang sudah dihitung aturan (jangan menghitung ulang dengan cara berbeda). `ukur` untuk S01 (kata), S04 (rata-rata baris), S09 (tag), S10 (kategori), S11 (gambar). `lokasi` untuk temuan yang memang tahu letaknya.
3. **Status lulus/gagal tidak boleh berubah.** Jalankan perbandingan baseline dan laporkan tabel perbandingannya.
4. Commit terpisah: `feat(lib): data ukur dan lokasi temuan (aditif)`. Catat di bagian "Perubahan pada lib/" di `PROGRESS-UI.md`.

Jika `parse.ts` tidak menyimpan indeks yang cukup untuk `lokasi`, jangan memaksakan: isi `lokasi` seadanya (misalnya teks heading) dan catat batasannya. Tampilan harus tetap bekerja tanpa lokasi (tombol "Lihat di naskah" disembunyikan untuk temuan tanpa lokasi).

### B. `ChecklistList.tsx`: tabel inspeksi
- Elemen semantik: `table` (atau `role="grid"`/`listbox` yang konsisten), baris dapat difokuskan.
- Kolom: lampu (`StatusBadge` ukuran sm), nomor (Archivo 600, tabular), nama standar, penanda "Wajib" (teks kecil biasa berbobot 600 berwarna `merah-rm`, bukan pil), ringkasan nilai singkat, dan `ToleranceGauge` mode `ringkas` bila `ukur` ada.
- Tinggi baris 40px (baris dengan gauge boleh 52px). Pemisah garis 1px. Baris terpilih: garis kiri 3px `baja` dan latar `rangka` 40%.
- Filter di atas tabel: dua tab teks "Perlu diperbaiki (n)" dan "Semua (13)" (gaya sama dengan tab panel kiri: garis bawah, bukan pil). Bawaan setelah hasil: Perlu diperbaiki bila n > 0, jika tidak Semua. "Perlu diperbaiki" = Gagal + Peringatan + Manual yang belum dicentang.
- Keyboard: panah atas/bawah memindahkan pilihan, `Home`/`End`, `Enter` memindahkan fokus ke panel detail.
- **Momen gerak:** saat hasil baru muncul, lampu menyala berurutan (jeda 30ms per baris, total ≈ 450ms). Terapkan dengan CSS `animation-delay` dari indeks baris. Matikan bila `prefers-reduced-motion`.

### C. `ScoreCard.tsx`: baris vonis
Sudah kasar dikerjakan di UI-02. Finalisasi: kalimat vonis + daftar kecil ringkasan teks (kata, H2, H3, gambar) + keterangan "Hasil ini dari naskah sebelumnya" bila hasil sudah usang (state usang disediakan di UI-04; di sini cukup menyediakan prop `usang?: boolean`).

### D. `ResultPanel.tsx`: panel detail
Komponen ini sekarang menyusun induk-detail (tabel + detail). Isi detail:
- **Tanpa pilihan:** judul "Struktur artikel" dan isi `StructurePreview` (direstyle: daftar heading berindentasi dengan jumlah paragraf berupa angka tabular di kanan; heading dengan jumlah di luar 2 sampai 3 diberi lampu peringatan kecil).
- **Dengan pilihan:**
  1. Judul: nomor + nama standar, lampu + status di kanan.
  2. Ringkasan hasil (teks dari aturan).
  3. `ToleranceGauge` ukuran penuh bila ada.
  4. **Temuan (n)**: `IssueList.tsx` direstyle sebagai daftar bergaris: lokasi (Archivo 600, contoh "Paragraf 4 di bawah Langkah-Langkah Merawat..."), pesan, saran, dan tombol teks "Lihat di naskah" (3px radius, garis tepi, 32px tinggi). Tombol memanggil callback `onLihatDiNaskah(lokasi)` yang akan disambungkan di UI-04 (di sini sediakan propnya dan, bila `NaskahView` belum ada, cukup panggil `console.debug`).
  5. **Standar**: kutipan aturan dari `lib/config.ts`, teks kecil `baja-sedang`.
  6. Untuk item Manual: kotak centang "Sudah saya periksa" yang memakai state centang yang sudah ada.
- Detail punya scroll sendiri; judulnya (nomor, nama, status) **menempel di atas** panel (`position: sticky`).

### E. Hapus sisa kartu lama
Pastikan blok Prioritas Perbaikan versi kartu sudah tidak ada. Fungsinya digantikan filter "Perlu diperbaiki" dan daftar Temuan.

## Aturan
- Ikuti `docs/qa-anti-slop.md` bagian B dan C.
- Jangan mengubah status hasil. Jangan mengubah logika selain penambahan aditif di langkah A.
- Hormati `prefers-reduced-motion`.

## Verifikasi
- Build, lint, skrip uji, dan perbandingan baseline (status identik).
- Uji 5 detik di 1280x720 dengan fixture yang bermasalah: vonis, standar yang gagal, dan detailnya terlihat tanpa scroll halaman.
- Uji keyboard: panah, Enter, Tab.
- Tangkapan layar bila bisa; tinjau terhadap brief; perbaiki sebelum melapor.

## Selesai bila
- Memilih satu baris menampilkan detailnya di sebelah tabel dalam layar yang sama.
- Gauge muncul pada S01, S04, S09, S10, S11 dan benar secara nilai.
- Lampu menyala berurutan sekali saat hasil keluar.

## Catat dan commit
Perbarui `PROGRESS-UI.md` (ui-03 ✅). Commit UI: `feat(ui): tabel inspeksi dan panel detail`. Push.

## Laporan akhir
Yang dikerjakan, tabel perbandingan baseline, hasil verifikasi (jujur), langkah uji manual, dan berikutnya: `prompts/ui-04-naskah-dan-data.md`.
