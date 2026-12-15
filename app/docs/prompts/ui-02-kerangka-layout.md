# PROMPT UI-02: Kerangka Layout Satu Layar

**Lampirkan/baca:** `docs/spesifikasi-layout.md`, `docs/brief-desain.md`, `docs/konteks-kode.md`, `PROGRESS-UI.md`

---

Tujuan: memindahkan semua yang sudah ada ke dalam kerangka satu layar (header, panel kiri bertab, panel kanan), **tanpa** mendesain ulang isi dalamnya dulu. Ini menyelesaikan keluhan utama (scroll panjang) lebih awal, sehingga kemajuannya bisa langsung dinilai.

## Langkah 0
Branch `ui-redesign`, `git pull`, baca `PROGRESS-UI.md` (ui-01 harus ✅).

## Tugas

### A. Kerangka di `app/page.tsx`
Buat tata letak desktop sesuai `spesifikasi-layout.md` bagian 2:
- Wadah setinggi `100dvh`, `overflow: hidden` pada level halaman di ≥1024px. Grid tiga zona: header 48px, lalu area kerja.
- Area kerja: kolom kiri (`minmax(380px, 40%)`) dan kolom kanan. Di kolom kanan: baris vonis di atas, lalu dua kolom (tabel dan detail).
- Setiap panel punya `overflow: auto` sendiri dan `min-height: 0` (penting agar scroll internal bekerja pada grid/flex).
- Pemisah antar panel: garis 1px `garis`. Latar di balik panel: `rangka`; permukaan panel: `lembar`. Bingkai panel tanpa radius dan tanpa bayangan.
- Di bawah 1024px, sementara biarkan kolom bertumpuk dan halaman boleh scroll (responsif lengkap dikerjakan di UI-06).

### B. Header (`SiteHeader.tsx`)
Rangka `baja` setinggi 48px: logo RM (kotak merah-rm kecil dengan huruf RM putih, radius 3px) dan "Pengecek Artikel" di kiri, navigasi (Pengecekan, Validasi Mesin; yang aktif bergaris bawah 2px) di tengah-kiri. Tautan aksi di kanan: Acuan standar, Salin laporan, Unduh .txt, Cetak. Pada tahap ini tiga aksi laporan bisa memanggil fungsi yang sama seperti tombol lama; tombol lama di `ResultPanel` dipindahkan, bukan digandakan. "Acuan standar" sementara menggulir/membuka konten acuan lama (dialog dibuat di UI-05).

### C. Panel kiri: tab Naskah dan Data
- Tab sebagai `role="tablist"`. Tab aktif ditandai garis bawah 2px `baja`, bukan pil. Label Data memuat jumlah yang belum lengkap bila bisa dihitung dari state yang ada (tag < 15, kategori < 2, dsb.).
- Tab **Naskah**: isi lama `ArticleInput` (area tempel dan dropdown contoh). Tab **Data**: isi lama "2. Data Pendukung" (tag, kategori, gambar, centang). Pindahkan apa adanya; hapus pembungkus kartu lama (judul "1." dan "2.", bayangan, radius).
- Dasar panel (tetap terlihat, tidak ikut scroll): tombol **Periksa artikel** (merah-rm, 36px tinggi, lebar sesuai isi, radius 3px), **Bersihkan**, dan menu **Contoh** (dropdown yang sama dengan "Muat artikel contoh").

### D. Panel kanan (sementara)
- Vonis: ubah `ScoreCard.tsx` menjadi satu baris: kalimat ("Siap terbit" atau "Belum siap terbit: 2 gagal, 3 peringatan") dalam Archivo 26px, ditambah baris kecil berisi hitungan kata/H2/H3/gambar sebagai daftar kecil (label dan nilai berdampingan, tanpa titik tengah). Sebelum ada hasil: "Belum diperiksa".
- Tabel: tampilkan `ChecklistList` yang ada di dalam panel tengah dengan scroll sendiri. Sebelum ada hasil, tampilkan 13 baris dengan lampu padam dan nama standar (ambil dari `lib/config.ts` bila ada daftar standar di sana; jika tidak, dari hasil terakhir/fixture).
- Panel detail: sementara tampilkan `StructurePreview` (isi "Cara tool membaca artikel") dan `IssueList`. Detail interaktif dikerjakan di UI-03.
- Hapus dari halaman: lingkaran skor, empat ubin, blok "Prioritas Perbaikan" dalam bentuk kartu, "Cara Tool Membaca Artikel" di dasar halaman, dan blok acuan 13 poin di dasar halaman (acuan dipindah ke dialog di UI-05; sementara boleh diakses dari "Acuan standar" di header).

## Aturan
- **Fungsi tidak boleh hilang.** Setiap tombol, input, dan perhitungan yang ada sekarang harus tetap dapat dipakai di tempat barunya.
- Jangan mengubah `lib/*`.
- Ikuti `docs/qa-anti-slop.md` bagian B. Tidak ada kartu bersudut bulat bertumpuk.

## Verifikasi
- `npm run build`, lint, skrip uji.
- Bandingkan status 13 standar untuk setiap fixture dengan baseline di `PROGRESS-UI.md`. Harus identik.
- Uji 5 detik (`qa-anti-slop.md` bagian A) di 1280x720: halaman tidak boleh scroll, panel boleh. Ambil tangkapan layar jika bisa.

## Selesai bila
- Desktop: satu layar penuh, tidak ada scroll halaman, tiap panel scroll sendiri.
- Semua fungsi lama masih ada dan berjalan.

## Catat dan commit
Perbarui `PROGRESS-UI.md` (ui-02 ✅). Commit: `feat(ui): kerangka layout satu layar`. Push.

## Laporan akhir
Yang dikerjakan, hasil verifikasi (jujur), langkah uji manual di URL pratinjau, hal yang sengaja ditunda ke UI-03/04/05, dan berikutnya: `prompts/ui-03-daftar-dan-detail.md`.
