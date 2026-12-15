# TEMPLATE LANJUTAN: Kerjakan Prompt UI Berikutnya

> Pakai untuk UI-01 sampai UI-06. Cukup ganti dua baris di bagian atas lalu tempel ke AI. Varian untuk revisi dan perbaikan ada di bagian bawah.

## Prompt yang dikerjakan (isi dulu)
```
Nomor    : [GANTI: 01]
File     : [GANTI: ui-redesign/prompts/ui-01-fondasi-desain.md]
```
Daftar: 01 `ui-01-fondasi-desain.md`, 02 `ui-02-kerangka-layout.md`, 03 `ui-03-daftar-dan-detail.md`, 04 `ui-04-naskah-dan-data.md`, 05 `ui-05-header-dialog-validasi.md`, 06 `ui-06-responsif-cetak-qa.md`.

---

Kita melanjutkan redesign UI `pengecek-handal`. Kerjakan prompt di atas dengan urutan berikut dan jangan melompat.

## Langkah 1: Cek repository
`git status` (harus bersih; jika ada perubahan yang bukan dari kamu, berhenti dan tanyakan), `git checkout ui-redesign`, `git pull`, `git log --oneline -n 5`.

## Langkah 2: Baca
1. `ui-redesign/PROGRESS-UI.md`. **Prompt sebelumnya harus ✅.** Jika tidak, berhenti dan beri tahu.
2. Semua file di `ui-redesign/docs/`.
3. File prompt yang tertulis di atas. Itu spesifikasi pekerjaanmu.
4. Kode yang disebut prompt tersebut.
Tulis rencana singkat (maks 8 butir) dan risikonya. Tanyakan (maks 3 pertanyaan) hanya bila benar-benar menentukan; selain itu putuskan sendiri dan catat.

## Langkah 3: Kerjakan
Ikuti seluruh isi prompt, termasuk "Aturan", "Verifikasi", dan "Selesai bila". Ubah hanya file yang perlu. Keputusan desain mengikuti `docs/brief-desain.md`; jika kamu ingin menyimpang, jelaskan alasannya dan tanyakan dulu.

## Langkah 4: Verifikasi (jujur)
`npm run build`, lint, skrip uji di `scripts/`, perbandingan status 13 standar terhadap baseline untuk setiap fixture, serta butir `docs/qa-anti-slop.md` yang relevan. Bila bisa menjalankan browser, ambil tangkapan layar, **lihat sendiri**, dan perbaiki sebelum melapor. Jangan menyatakan "sudah diuji" untuk sesuatu yang tidak kamu jalankan.

## Langkah 5: Catat dan commit
Perbarui `PROGRESS-UI.md`. Tambahkan file per nama (periksa `git status`), commit dengan format `jenis(ui): deskripsi` (Bahasa Indonesia), `git push`, lalu verifikasi `git status` bersih.

## Aturan Git
Dilarang `push --force`, `reset --hard`, rebase pada commit yang sudah di-push, menyentuh `main`, atau commit rahasia/`.env`. Jangan mengubah `docs/` dan `prompts/` kecuali diminta. Jika push gagal karena autentikasi, berhenti dan jelaskan cara memperbaikinya tanpa meminta token di chat.

## Jika tidak punya akses terminal/git
Tampilkan seluruh isi file yang baru atau berubah dengan nama file jelas, isi baru `PROGRESS-UI.md`, dan perintah git siap salin. Jangan berpura-pura sudah commit.

## Laporan akhir
1. Status git (hash singkat + pesan). 2. Yang dikerjakan (maks 5 butir). 3. Hasil verifikasi, mana yang diuji dan mana yang tidak. 4. Langkah uji manual untuk saya di URL pratinjau. 5. Berikutnya.

---

## VARIAN A: Saya tidak puas dengan tampilannya
```
Tampilan di [bagian: contoh tabel inspeksi] belum sesuai. Yang saya lihat: [deskripsi atau lampirkan tangkapan layar].
Yang saya harapkan: [deskripsi singkat].
```
Lakukan: baca `docs/brief-desain.md` dan `docs/qa-anti-slop.md`, bandingkan tangkapan layar dengan brief, **sebutkan butir yang dilanggar** sebelum mengubah apa pun, perbaiki seminimal mungkin, verifikasi, catat di "Catatan Keputusan", commit `fix(ui): ...`. Jangan menambah elemen dekoratif untuk "memperbaiki" tampilan; pecahkan lewat tipografi, jarak, dan garis.

## VARIAN B: Ada bug
```
Ada bug di [bagian]. Gejala: [apa yang terjadi]. Seharusnya: [apa yang diharapkan].
Langkah: [singkat]. Pesan error di console (jika ada): [salin].
```
Lakukan: cek repository, baca bagian terkait, jelaskan **akar masalah** dalam 2 sampai 3 kalimat sebelum mengubah, perbaiki seminimal mungkin, tambahkan pengecekan agar tidak terulang bila wajar, verifikasi regresi terhadap baseline, commit `fix(ui): ...`. Jangan menambah fitur.
