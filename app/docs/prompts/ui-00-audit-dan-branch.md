# PROMPT UI-00: Audit, Branch, dan Baseline

**Lampirkan/baca:** `ui-redesign/docs/` (semua 4 file) dan `ui-redesign/PROGRESS-UI.md`

> Prompt ini TIDAK mengubah kode aplikasi. Hasilnya adalah pemahaman dan catatan baseline.

---

Kamu adalah engineer front-end senior. Kita akan mendesain ulang tampilan aplikasi `pengecek-handal` (Next.js) agar sesuai tema pemeriksa artikel dan tidak terlihat seperti template AI. Ini prompt pertama dari tujuh (UI-00 sampai UI-06).

## Langkah 1: Baca dokumen
Baca berurutan: `docs/brief-desain.md`, `docs/spesifikasi-layout.md`, `docs/konteks-kode.md`, `docs/qa-anti-slop.md`, `PROGRESS-UI.md`. Tulis ringkasan 6 baris: tujuan, konsep desain, tata letak utama, pembatasan kode, alur git. Jangan menyalin isi dokumen.

## Langkah 2: Siapkan git
1. `git status`: satu-satunya perubahan yang diharapkan adalah folder baru `ui-redesign/` (belum di-track). Jika ada perubahan lain, berhenti dan tanyakan.
2. `git checkout -b ui-redesign` (jika sudah ada, `git checkout ui-redesign`). Folder `ui-redesign/` ikut terbawa ke branch ini.
3. Jangan menyentuh `main`.

## Langkah 3: Audit kode (hanya membaca)
Baca seluruh isi: `app/` (termasuk `validasi/`), `components/`, `lib/` (termasuk `fixtures/`), `scripts/`, `package.json`, `postcss.config.mjs`, `next.config.ts`, `README.md`. Lalu jawab, dengan menyebut nama file dan fungsi:

1. Versi Next.js, React, dan Tailwind. Cara Tailwind dikonfigurasi (v3 atau v4).
2. Di mana state berikut disimpan dan bagaimana mengalir antar komponen: teks naskah, data pendukung (tag, kategori, gambar, centang), hasil pemeriksaan.
3. Cara `ArticleInput.tsx` menerima tempelan (contentEditable, textarea, atau handler paste) dan mengubahnya menjadi input untuk `lib/parse.ts`.
4. Bentuk tipe hasil di `lib/types.ts`. Khusus dua pertanyaan: (a) apakah tiap temuan sudah membawa **lokasi** (indeks paragraf, teks heading, indeks gambar)? (b) apakah tiap standar sudah membawa **angka ukur** (nilai, min, maks)?
5. Untuk standar 4 (panjang paragraf): apakah `rules.ts` menyimpan jumlah baris **per paragraf**, atau hanya rata-rata? Bagaimana "perkiraan 75 karakter/baris" dihitung?
6. Untuk standar 10 (kategori): apa persisnya yang dicek?
7. Apa isi dan tujuan `app/validasi` dan setiap file di `scripts/`.
8. Peta komponen: untuk tiap file di `components/`, satu kalimat tentang tugasnya dan komponen mana yang memakainya.
9. Apakah ada gaya kustom di `globals.css`, dan font apa yang dipakai sekarang.

## Langkah 4: Baseline fungsi
1. `npm install` (jika `node_modules` belum ada), lalu `npm run build`. Catat hasilnya.
2. `npm run lint` (jika ada skrip lint). Catat.
3. Jalankan setiap skrip uji di `scripts/` yang berupa pengujian. Catat hasilnya.
4. Untuk **setiap artikel di `lib/fixtures`**: jalankan `rules.ts` (lewat skrip kecil sementara di luar folder proyek yang diimpor, atau dengan menjalankan aplikasi dan membaca hasilnya) dan catat **status 13 standar** dalam tabel (nomor, status, ringkasan). Tabel ini menjadi acuan regresi untuk seluruh redesign. Hapus skrip sementara setelah selesai.

## Langkah 5: Catat hasil
Isi `PROGRESS-UI.md`: bagian "Hasil Audit", "Baseline Fungsi", dan "Temuan untuk Pengguna" (khusus butir 5 dan 6 di atas jika memang bermasalah; **jangan memperbaikinya**). Jika kenyataan kode berbeda dari `docs/konteks-kode.md`, perbarui dokumen itu seperlunya dan sebutkan perubahannya.

Tulis juga **rencana penyesuaian**: apa saja dari `docs/spesifikasi-layout.md` yang tidak bisa diterapkan apa adanya karena struktur kode (misalnya state masih di `page.tsx`), dan usulan jalan keluarnya. Maksimal 3 pertanyaan untuk pengguna bila benar-benar menentukan; selain itu ambil keputusan dan catat.

## Langkah 6: Commit
1. Commit seluruh folder `ui-redesign/` (dokumen, prompt, dan `PROGRESS-UI.md` yang sudah terisi): `docs(ui): tambah paket redesign, audit kode, dan baseline`. Tidak ada file kode aplikasi di commit ini.
2. `git push -u origin ui-redesign`. Beri tahu pengguna bahwa Vercel akan membuat URL pratinjau untuk branch ini.

## Aturan
- Jangan mengubah file kode aplikasi di prompt ini.
- Jangan `push --force`, `reset --hard`, atau mengubah `main`.
- Jujur: tulis "tidak bisa dipastikan" bila sesuatu tidak bisa diverifikasi.

## Laporan akhir
1. Ringkasan audit (maksimal 10 butir).
2. Tabel baseline status 13 standar per fixture (ringkas).
3. Temuan untuk pengguna di luar tugas UI.
4. Penyesuaian rencana dan pertanyaan (jika ada).
5. Berikutnya: `prompts/ui-01-fondasi-desain.md`.
