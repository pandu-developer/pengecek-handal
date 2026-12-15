# Brief Desain: Pengecek Artikel Rumah Mesin

> Lampirkan file ini di SETIAP prompt UI. Ini keputusan desain yang sudah final. Jangan diganti dengan selera default.

## 1. Subjek dan tugas utama
- **Produk:** alat internal untuk memeriksa artikel pendukung produk Rumah Mesin terhadap 13 poin standar perusahaan.
- **Pengguna:** penulis konten yang mengecek artikel berulang kali sebelum terbit, sering setelah revisi dari reviewer.
- **Tugas utama:** dalam hitungan detik tahu (1) apakah artikel siap terbit, (2) apa yang harus diperbaiki lebih dulu, (3) di bagian naskah mana masalahnya. Tanpa scroll panjang.

## 2. Konsep: lembar inspeksi mutu
Rumah Mesin menjual mesin. Dunia mesin punya bahasa visualnya sendiri untuk "layak atau tidak": pemeriksaan mutu (QC). Artikel diperlakukan seperti unit yang diinspeksi:
- 13 standar = **titik inspeksi** (nomor mengikuti nomor standar perusahaan, jadi penomoran ini memang bermakna).
- Hasil = **ukuran terhadap toleransi**, bukan sekadar centang. Contoh: 1.254 kata dalam rentang 1.200 sampai 1.500.
- Status = **lampu indikator**, bukan pil berwarna.
- Rangka aplikasi = **casing baja** gelap. Area kerja = **lembar putih** di dalamnya.

Satu elemen dibuat paling berkesan: **pengukur toleransi** (lihat bagian 5). Semua yang lain tenang dan disiplin.

## 3. Token

### Warna (nama dipakai di kode sebagai CSS variable, contoh `--baja`)
| Nama | Hex | Peran |
|------|-----|-------|
| baja | `#24313B` | Rangka atas, teks utama |
| baja-sedang | `#5B6B78` | Teks sekunder, garis kuat |
| rangka | `#D9DFE3` | Latar di belakang panel kerja |
| lembar | `#FFFFFF` | Permukaan kerja (naskah, tabel, detail) |
| garis | `#C4CCD2` | Garis tipis 1px |
| merah-rm | `#C8102E` | Merek, status Gagal, tombol utama |
| hijau-lampu | `#1B7F4C` | Status Lulus |
| kuning-aman | `#F2B705` | Lampu Peringatan (teks peringatan di atas putih pakai `#8A6500`) |
| biru-manual | `#2F6F94` | Status Manual (perlu dicek sendiri) |

Aturan warna:
- Di atas rangka gelap, merah merek memakai varian terang `#FF6B7D`.
- Semua teks wajib kontras minimal 4,5:1. Ukur, jangan ditebak.
- Warna **tidak boleh** satu-satunya pembeda status. Selalu ada bentuk dan kata (bagian 4).
- Dilarang: gradasi, warna krem/beige, aksen terakota, hitam pekat `#000`/`#111`, abu-abu "SaaS" `#F3F4F6`/`#EEF1F5` sebagai latar.

### Tipografi
| Peran | Font | Catatan |
|-------|------|---------|
| Antarmuka (judul, label, tabel, tombol) | **Archivo** (`next/font/google`) | Bobot 500/600/700. Gunakan sumbu lebar (`wdth`) sekitar 90 untuk label dan judul bila tersedia; jika tidak, bobot saja. Angka selalu `font-variant-numeric: tabular-nums` |
| Naskah artikel (panel kiri) | **Source Serif 4** (`next/font/google`) | Ukuran 16,5px, line-height 1,7, lebar baris maksimal 68 karakter |

Naskah memakai serif agar terasa seperti lembar cetak yang sedang diperiksa, berbeda jelas dari instrumen (Archivo). Dua keluarga saja, tidak ada yang lain.

Skala (px): 12 / 13 / 14 / 16 / 20 / 26. Teks antarmuka dasar 14. Vonis 26 (Archivo 700). Huruf kapital semua **tidak dipakai** untuk label. Gunakan sentence case.

### Bentuk dan ruang
- Radius: bingkai panel **0**, kontrol (tombol, input, chip filter) **3px**, lampu bulat penuh. Tidak ada satu radius untuk semua.
- Pemisah memakai **garis 1px** (`garis`), bukan kartu bertumpuk. Tidak ada bayangan, kecuali dialog dan bottom sheet (satu bayangan saja).
- Jarak berbasis 4px. Baris tabel 40px, padat tapi tidak sesak.
- Rata kiri di mana-mana. Tidak ada teks di tengah kecuali keadaan kosong.

## 4. Lampu indikator (pengganti StatusBadge)
Setiap status = bentuk + warna + kata, selalu bertiga:
| Status | Bentuk | Warna | Kata |
|--------|--------|-------|------|
| Lulus | lingkaran penuh | hijau-lampu | Lulus |
| Peringatan | segitiga | kuning-aman (garis tepi baja agar terbaca di putih) | Peringatan |
| Gagal | persegi | merah-rm | Gagal |
| Manual | lingkaran berlubang | biru-manual | Manual |
| Belum diperiksa | lingkaran abu pucat | garis | (kosong) |

Ukuran lampu 10px di baris tabel, kata di sebelahnya pada lebar cukup; pada ruang sempit kata disembunyikan secara visual tetapi tetap ada untuk pembaca layar (`sr-only`).

## 5. Pengukur toleransi (elemen yang berkesan)
Komponen `ToleranceGauge` untuk standar yang punya angka:
- Sebuah batang tipis (6px) dengan **pita toleransi** (rentang diizinkan) berwarna `hijau-lampu` pada 20% opasitas, dan **penanda nilai** berupa garis vertikal 2px setinggi 14px pada posisi nilai aktual.
- Label kecil: nilai aktual tebal di kiri, rentang standar di kanan (contoh: `1.254` dan `1.200 sampai 1.500`).
- Nilai di luar pita: penanda dan angka berwarna `merah-rm`, ditambah selisihnya dalam kata, misalnya "kurang 46" atau "lebih 12". Tanpa ikon panah.
- Batas terbuka (misalnya tag minimal 15 tanpa maksimum): pita memanjang sampai ujung kanan dengan ujung kanan memudar rata (tanpa gradasi dekoratif, cukup opasitas turun di 12px terakhir).
- Dipakai pada: S01 jumlah kata, S04 rata-rata baris, S09 jumlah tag, S10 kategori, S11 jumlah gambar. Standar lain tidak punya gauge.

## 6. Gerak
- **Satu momen saja:** setelah "Periksa artikel", lampu di 13 baris menyala berurutan dari atas ke bawah (total sekitar 450ms, jeda 30ms per baris). Itu merepresentasikan inspeksi berjalan.
- Interaksi lain hanya merespons aksi pengguna: buka/tutup dialog, geser detail, sorot naskah saat "Lihat di naskah" (kilatan satu kali, 600ms).
- Hormati `prefers-reduced-motion`: semua gerak dimatikan, lampu langsung menyala.
- Dilarang: fade-slide pada tiap bagian, hover mengangkat kartu, skeleton berkilau.

## 7. Suara tulisan (Bahasa Indonesia, kalimat biasa, kata kerja aktif)
- Tombol: "Periksa artikel", "Periksa ulang", "Salin laporan", "Unduh .txt", "Cetak", "Lihat di naskah", "Bersihkan". Satu aksi = satu nama di seluruh aplikasi.
- Vonis: "Siap terbit" atau "Belum siap terbit: 2 gagal, 3 peringatan". Tanpa tanda seru, tanpa emoji.
- Keadaan kosong: "Tempel artikel di panel kiri, lalu klik Periksa artikel." Keadaan galat: sebut apa yang salah dan cara memperbaikinya.
- Dilarang: label huruf kapital semua di atas judul (eyebrow), rangkaian meta dengan titik tengah (`a · b · c`), label bentuk "KATA — fragmen", tanda panah `→` di tombol, kalimat promosi.

## 8. Yang harus dibuang dari UI sekarang (dan alasannya)
| Sekarang | Masalah | Gantinya |
|----------|---------|----------|
| Lingkaran skor "100 dari 100" | Pola template dashboard, dan skor angka menyembunyikan apa yang harus diperbaiki | Satu baris vonis berisi kalimat dan hitungan |
| Empat ubin berwarna (Lulus/Peringatan/Gagal/Manual) | Hitungan dekoratif | Hitungan di dalam filter (tab) tabel |
| Semua blok berupa kartu putih bersudut bulat dengan bayangan | Hierarki rata, tidak ada yang menonjol | Bingkai panel dan garis tipis |
| Pil hijau "Lulus" di tiap baris | Pil di mana-mana | Lampu berbentuk |
| Tombol merah selebar panel | Tombol terbesar di halaman untuk aksi yang sudah jelas | Tombol ukuran normal, menempel di dasar panel kiri |
| Hasil panjang ke bawah (Prioritas, Rincian, Cara membaca, Acuan) | Detail baru terlihat setelah scroll jauh | Tampilan induk-detail dalam satu layar |

## 9. Catatan keputusan
Rencana pertama (latar krem + serif + aksen merah hangat) ditolak karena itu gaya bawaan "buatan AI". Diganti ke: rangka baja, lembar putih, lampu berbentuk, dan pengukur toleransi, yang berasal dari dunia mesin dan inspeksi mutu. Warna merah tetap karena itu warna merek Rumah Mesin (logo RM), bukan pilihan gaya.
