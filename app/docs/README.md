# Paket Prompt Redesign UI: Pengecek Artikel (pengecek-handal)

Paket ini berisi dokumen acuan dan prompt bertahap untuk meminta AI mendesain ulang tampilan aplikasi Next.js `pengecek-handal`, supaya bertema pemeriksa artikel dan tidak terlihat seperti template AI.

## Dua masalah yang diselesaikan
1. **Scroll terlalu jauh.** Hasil kini tampil sebagai induk-detail dalam satu layar: tabel 13 standar di tengah, detail standar yang dipilih di kanan, naskah bertanda di kiri. Halaman tidak scroll di desktop.
2. **Tampilan generik.** Diganti konsep "lembar inspeksi mutu" dari dunia mesin: rangka baja, lampu indikator berbentuk, dan pengukur toleransi untuk angka.

## Letakkan di repository
Salin folder ini ke akar repository `pengecek-handal` dengan nama `ui-redesign/` (sejajar dengan `app/`, `components/`, `lib/`). Jangan masukkan ke dalam `app/` agar tidak terbaca sebagai rute.
```
pengecek-handal/
├── app/  components/  lib/  scripts/  ...        (kode yang sudah ada)
└── ui-redesign/
    ├── README.md
    ├── PROGRESS-UI.md                (catatan kemajuan, diperbarui AI)
    ├── docs/
    │   ├── brief-desain.md           (warna, font, lampu, gauge, gerak, suara tulisan)
    │   ├── spesifikasi-layout.md     (wireframe desktop/tablet/ponsel, interaksi, peta komponen)
    │   ├── konteks-kode.md           (struktur kode, pembatasan, alur git)
    │   └── qa-anti-slop.md           (daftar periksa)
    └── prompts/
        ├── ui-00-audit-dan-branch.md
        ├── ui-01-fondasi-desain.md
        ├── ui-02-kerangka-layout.md
        ├── ui-03-daftar-dan-detail.md
        ├── ui-04-naskah-dan-data.md
        ├── ui-05-header-dialog-validasi.md
        ├── ui-06-responsif-cetak-qa.md
        └── ui-lanjut-template.md
```

## Cara pakai
1. Salin folder ke akar repository. Tidak perlu di-commit dulu: UI-00 membuat branch `ui-redesign` dan meng-commit folder ini di branch itu, jadi `main` tetap tidak tersentuh.
2. **UI-00:** tempel isi `prompts/ui-00-audit-dan-branch.md` ke AI yang punya akses terminal/git (misalnya Claude Code di VS Code). Prompt ini membuat branch `ui-redesign`, membaca seluruh kode, dan mencatat baseline. Tidak ada kode yang berubah.
3. **UI-01 sampai UI-06:** tempel `prompts/ui-lanjut-template.md`, ganti nomor dan nama file di bagian atasnya. Satu prompt per sesi kerja.
4. Setelah tiap prompt, buka URL pratinjau Vercel untuk branch `ui-redesign` dan periksa hasilnya sebelum lanjut.
5. Jika tampilan belum pas atau ada bug, pakai Varian A atau B di bawah `ui-lanjut-template.md`. Sertakan tangkapan layar.
6. **Produksi aman:** semua kerja ada di branch `ui-redesign`. Situs yang dipakai tim tetap berjalan dari `main` sampai kamu setuju menggabungkannya.

## Rencana waktu (perkiraan)
| Prompt | Isi | Waktu |
|--------|-----|-------|
| UI-00 | Audit dan baseline | 15 sampai 20 menit |
| UI-01 | Font, token, lampu, gauge | 30 menit |
| UI-02 | Kerangka satu layar | 30 sampai 45 menit |
| UI-03 | Tabel inspeksi + detail | 45 sampai 60 menit |
| UI-04 | Naskah bertanda + Data | 45 sampai 60 menit |
| UI-05 | Header, dialog, validasi | 30 menit |
| UI-06 | Responsif, cetak, QA | 45 menit |

Jika waktu terbatas, **UI-00 sampai UI-03** sudah menyelesaikan keluhan scroll dan mengganti tampilan. UI-04 sampai UI-06 menyusul.

## Yang perlu kamu ketahui
- Prompt melarang AI mengubah logika pemeriksaan. Status 13 standar dibandingkan dengan baseline di setiap tahap.
- Dua hal di aplikasi sekarang akan dicatat AI sebagai **temuan, bukan diperbaiki**: standar 4 memakai rata-rata baris dan perkiraan 75 karakter per baris (paragraf 1 baris bisa lolos), dan standar 10 hanya mengecek "minimal 2 kategori" bukan nama kategorinya. Keputusannya di kamu.
